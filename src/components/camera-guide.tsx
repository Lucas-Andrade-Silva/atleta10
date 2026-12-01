"use client";
// Guia de posicionamento da câmera antes e durante a gravação.
// Confere, ao vivo e no próprio aparelho: celular na horizontal, nivelado e em pé
// (acelerômetro), atleta inteiro, centralizado na mira e em bom tamanho (pose do
// MediaPipe), linhas da quadra (visão computacional clássica) e o aro, a rede ou o
// alvo que a pessoa marca com um toque (conferidos pela cor ou pela textura).
// O vídeo gravado fica só no aparelho.
import { useCallback, useEffect, useRef, useState } from "react";
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { createPoseModel } from "@/engine/pose/mediapipe-adapter";
import TrainingResultPanel from "@/components/training-result";
import CoachPanel from "@/components/voice/coach-panel";
import { useVoiceCoach } from "@/hooks/use-voice-coach";
import { protocolFor } from "@/engine/protocols/training-protocol.mjs";
import {
  HOOP_MIN_SCORE, LEVEL_MAX_PITCH, LEVEL_MAX_ROLL, NET_MIN_SCORE,
  framingFromPose, hoopColorScore, netTextureScore, tiltFromGravity, type Check,
} from "@/lib/camera-checks";
import { TARGET_LABEL, type Exercise, type Target } from "@/lib/catalog";

// Etapas do guia: parado, carregando, câmera ao vivo, gravando e gravação pronta.
type Phase = "idle" | "loading" | "live" | "recording" | "done";
// Ponto marcado pelo atleta com um toque, como o aro ou a rede, e se ele foi encontrado na imagem.
type Mark = { x: number; y: number; ok: boolean; score: number };

export default function CameraGuide({ exercise, targets }: { exercise: Exercise; targets: Target[] }) {
  const protocol = protocolFor(exercise.id);
  const prepTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [synthetic, setSynthetic] = useState(false);
  const [voiceConsent, setVoiceConsent] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const work = useRef<HTMLCanvasElement | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const model = useRef<PoseLandmarker | null>(null);
  const raf = useRef(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const generation = useRef(0);
  const recordTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const clipRef = useRef("");
  const clipMime = useRef("");
  const clipName = useRef("");
  const fresh = useRef({ ready: false, at: 0 });
  const gravity = useRef<{ x: number; y: number; z: number } | null>(null);
  const okSince = useRef(0);

  const [phase, setPhase] = useState<Phase>("idle");
  const [consent, setConsent] = useState(false);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [error, setError] = useState("");
  const [checks, setChecks] = useState<Check[]>([]);
  const [ready, setReady] = useState(false);
  const [roll, setRoll] = useState<number | null>(null);
  const [marking, setMarking] = useState<Target | null>(null);
  const [marks, setMarks] = useState<Partial<Record<Target, Mark>>>({});
  const [clipUrl, setClipUrl] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const marksRef = useRef(marks); marksRef.current = marks;
  const lastMarkCheck = useRef(0);

  // ---------------------------------------------------------------- ciclo de vida
  // Guarda a direção da gravidade lida pelo acelerômetro, usada para saber se o celular está nivelado.
  const onMotion = useCallback((e: DeviceMotionEvent) => {
    const g = e.accelerationIncludingGravity;
    if (g && g.x != null && g.y != null && g.z != null) gravity.current = { x: g.x, y: g.y, z: g.z };
  }, []);

  // Invalida aberturas pendentes e descarta callbacks de gravações encerradas.
  const stopAll = useCallback(() => {
    generation.current++;
    if (prepTimer.current !== null) { clearInterval(prepTimer.current); prepTimer.current = null; }
    fresh.current = { ready: false, at: 0 };
    cancelAnimationFrame(raf.current);
    if (recordTimer.current !== null) { clearInterval(recordTimer.current); recordTimer.current = null; }
    const rec = recorder.current;
    recorder.current = null;
    if (rec && rec.state !== "inactive") rec.stop();
    stream.current?.getTracks().forEach(t => t.stop());
    stream.current = null;
    model.current?.close();
    model.current = null;
    window.removeEventListener("devicemotion", onMotion);
  }, [onMotion]);
  useEffect(() => () => {
    stopAll();
    if (clipRef.current) { URL.revokeObjectURL(clipRef.current); clipRef.current = ""; }
  }, [stopAll]);

  const closeCamera = () => { stopAll(); setCoachOpen(false); setCountdown(0); setMarks({}); setPhase("idle"); };
  const coach = useVoiceCoach(exercise, checks, countdown > 0 ? "countdown" : phase, ready, protocol.type === "jump" && protocol.minJumps === 1, closeCamera);
  const coachRef = useRef(coach); coachRef.current = coach;
  useEffect(() => { const hide = () => { if (document.hidden) { coachRef.current.stop(); stopAll(); setCountdown(0); setPhase(p => p === "done" ? p : "idle"); } }; document.addEventListener("visibilitychange", hide); return () => document.removeEventListener("visibilitychange", hide); }, [stopAll]);

  async function start() {
    if (!consent) return;
    const token = ++generation.current;
    setError(""); setCoachOpen(false); setReady(false); setChecks([]); setElapsed(0); setCountdown(0); setSynthetic(false);
    fresh.current = { ready: false, at: 0 };
    okSince.current = 0; gravity.current = null;
    setPhase("loading");
    try {
      // iOS pede permissão para o acelerômetro, e só a partir de um toque
      const DM = (window as unknown as { DeviceMotionEvent?: { requestPermission?: () => Promise<string> } }).DeviceMotionEvent;
      if (DM?.requestPermission) { try { await DM.requestPermission(); } catch { /* segue sem sensor */ } }
      // A tela de gravação precisa estar montada antes de acessar o elemento.
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      if (token !== generation.current) return;
      const v = video.current;
      if (!v) throw new Error("Câmera indisponível.");
      window.addEventListener("devicemotion", onMotion);
      // Só em desenvolvimento: ?fonte=/arquivo.mp4 usa um vídeo no lugar da câmera (testes e demo sintética)
      const fonte = process.env.NODE_ENV !== "production" ? new URLSearchParams(window.location.search).get("fonte") : null;
      if (fonte) {
        setSynthetic(true);
        v.srcObject = null; v.src = fonte; v.loop = true; v.muted = true; await v.play();
        const cap = (v as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream?.();
        if (!cap) throw new Error("Este navegador não grava a partir de um vídeo.");
        if (token !== generation.current) { cap.getTracks().forEach(t => t.stop()); return; }
        stream.current = cap;
      } else {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("Câmera indisponível neste navegador (é preciso HTTPS).");
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, audio: false,
        });
        if (token !== generation.current) { s.getTracks().forEach(t => t.stop()); return; }
        stream.current = s;
        v.srcObject = s; await v.play();
      }
      if (token !== generation.current) return;
      const loaded = await createPoseModel();
      if (token !== generation.current) { loaded.close(); return; }
      model.current = loaded;
      setPhase("live");
      loop();
    } catch (e) {
      if (token !== generation.current) return;
      stopAll(); setPhase("idle");
      const name = e instanceof DOMException ? e.name : "";
      setError(name === "NotAllowedError" ? "A câmera foi bloqueada. Libere o acesso à câmera nas permissões do navegador e tente de novo."
        : name === "NotFoundError" ? "Nenhuma câmera encontrada neste aparelho."
          : name === "NotReadableError" ? "A câmera está em uso por outro app. Feche-o e tente de novo."
            : e instanceof Error && /[áéíóúãõç]/i.test(e.message) ? e.message : "Não foi possível abrir a câmera. Confira a permissão e tente de novo.");
    }
  }

  // ---------------------------------------------------------------- análise ao vivo
  // Copia um pedaço da imagem atual da câmera para analisar os pixels.
  function grab(w: number, h: number, sx = 0, sy = 0, sw?: number, sh?: number) {
    const v = video.current!;
    if (!work.current) work.current = document.createElement("canvas");
    const c = work.current; c.width = w; c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(v, sx, sy, sw ?? v.videoWidth, sh ?? v.videoHeight, 0, 0, w, h);
    return ctx.getImageData(0, 0, w, h).data;
  }
  const toGray = (rgba: Uint8ClampedArray) => {
    const g = new Uint8ClampedArray(rgba.length / 4);
    for (let i = 0, j = 0; i < rgba.length; i += 4, j++) g[j] = (rgba[i] * 0.299 + rgba[i + 1] * 0.587 + rgba[i + 2] * 0.114) | 0;
    return g;
  };

  // Confere se o objeto marcado aparece no ponto tocado: o aro pela cor, a rede pela textura.
  function scoreMark(t: Target, m: { x: number; y: number }) {
    const v = video.current!;
    const size = Math.round(Math.min(v.videoWidth, v.videoHeight) * 0.09);
    const sx = Math.max(0, Math.min(v.videoWidth - size, m.x * v.videoWidth - size / 2));
    const sy = Math.max(0, Math.min(v.videoHeight - size, m.y * v.videoHeight - size / 2));
    const px = grab(40, 40, sx, sy, size, size);
    if (t === "aro") { const s = hoopColorScore(px); return { score: s, ok: s >= HOOP_MIN_SCORE }; }
    if (t === "rede") { const s = netTextureScore(toGray(px), 40, 40); return { score: s, ok: s >= NET_MIN_SCORE }; }
    return { score: 1, ok: true }; // alvo: basta estar marcado e dentro do quadro
  }

  // Roda a cada quadro e atualiza todas as checagens e o desenho por cima da câmera.
  function loop() {
    const v = video.current, c = overlay.current, p = model.current;
    if (!v || !c || !p || !stream.current) return;
    const now = performance.now();
    const landscape = v.videoWidth >= v.videoHeight && window.innerWidth >= window.innerHeight;
    const list: Check[] = [];

    // 1. orientação
    list.push({ id: "horizontal", label: "Celular na horizontal", ok: landscape, hint: "Gire o celular de lado" });

    // 2. nível (acelerômetro)
    const g = gravity.current;
    if (g) {
      const t = tiltFromGravity(g.x, g.y, g.z, window.innerWidth >= window.innerHeight);
      setRoll(t.roll);
      list.push({ id: "nivel", label: "Câmera reta", ok: t.roll <= LEVEL_MAX_ROLL, hint: `Endireite ${t.roll.toFixed(0)}°` });
      list.push({ id: "angulo", label: "Celular em pé", ok: t.pitch <= LEVEL_MAX_PITCH, hint: t.pitch > LEVEL_MAX_PITCH ? "Não incline a tela para cima ou para baixo" : "" });
    } else {
      setRoll(null);
      list.push({ id: "nivel", label: "Câmera reta", ok: null, hint: "Sem sensor: use as linhas da tela" });
    }

    // 3. atleta (pose)
    let people: { x: number; y: number; visibility?: number }[][] = [];
    try { people = p.detectForVideo(v, now).landmarks; } catch { /* quadro perdido */ }
    const f = framingFromPose(people);
    list.push({ id: "pessoa", label: "Uma pessoa no quadro", ok: f.people === 1, hint: f.people > 1 ? "Só o atleta no quadro" : "Entre no quadro" });
    list.push({ id: "corpo", label: "Corpo inteiro, pés visíveis", ok: f.people === 1 && f.fullBody, hint: "Afaste o celular ou mostre os pés" });
    list.push({ id: "centro", label: protocol.requiresCalibration ? "Atleta visível no percurso" : "Atleta na mira", ok: f.people === 1 && (protocol.requiresCalibration || f.centered), hint: f.offsetX < 0 ? "Atleta à esquerda da mira: centralize" : "Atleta à direita da mira: centralize" });
    list.push({ id: "tamanho", label: "Distância boa", ok: f.people === 1 && (protocol.requiresCalibration ? f.height >= .2 && f.height <= .85 : f.sizeOk), hint: f.height > 0.85 ? "Afaste o celular" : "Chegue mais perto" });

    // 4. aro, rede, alvo marcados com toque (reconfere a cada 1 s: se a câmera mexer, cai)
    const recheck = now - lastMarkCheck.current > 1000;
    if (recheck) lastMarkCheck.current = now;
    for (const t of targets.filter(t => t !== "linhas")) {
      const m = marksRef.current[t];
      if (m && recheck) {
        const r = scoreMark(t, m);
        if (r.ok !== m.ok || Math.abs(r.score - m.score) > 0.02) setMarks(prev => ({ ...prev, [t]: { ...m, ...r } }));
      }
      list.push({
        id: t, label: TARGET_LABEL[t], ok: m ? m.ok : false,
        hint: m ? (m.ok ? "" : t === "aro" ? "Não parece um aro: toque de novo em cima dele" : "Não parece uma rede: toque de novo") : `Toque em "Marcar ${t}"`,
      });
    }

    // desenho: pose
    c.width = v.videoWidth; c.height = v.videoHeight;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    if (people.length) {
      ctx.fillStyle = "#CFF500";
      for (const q of people[0]) if ((q.visibility ?? 0) >= 0.5) { ctx.beginPath(); ctx.arc(q.x * c.width, q.y * c.height, 4, 0, Math.PI * 2); ctx.fill(); }
    }

    const allOk = list.every(x => x.ok !== false);
    if (allOk) { if (!okSince.current) okSince.current = now; } else okSince.current = 0;
    const stable = allOk && now - okSince.current > 800;
    fresh.current = { ready: stable, at: performance.now() };
    setReady(stable);
    setChecks(list);
    raf.current = requestAnimationFrame(loop);
  }

  // ---------------------------------------------------------------- marcação por toque
  function onTap(e: React.PointerEvent<HTMLDivElement>) {
    if (!marking || !video.current) return;
    if ((e.target as HTMLElement).closest("button")) return; // toques nos controles não marcam
    const r = e.currentTarget.getBoundingClientRect();
    const tx = (e.clientX - r.left) / r.width;
    // com a câmera frontal a imagem aparece espelhada: guarda a posição em coordenadas do vídeo
    const m = { x: facing === "user" ? 1 - tx : tx, y: (e.clientY - r.top) / r.height };
    const res = scoreMark(marking, m);
    setMarks(prev => ({ ...prev, [marking]: { ...m, ...res } }));
    setMarking(null);
  }

  // ---------------------------------------------------------------- gravação (local)
  function prepareRecording() {
    if (!stream.current || !consent || phase !== "live" || prepTimer.current !== null || !fresh.current.ready || performance.now() - fresh.current.at > 1200) return;
    setCoachOpen(false); coach.clearRequest(); coach.stop();
    const token = generation.current;
    let left = 3; setCountdown(left); coach.countdown(left);
    prepTimer.current = setInterval(() => {
      if (token !== generation.current) { if (prepTimer.current !== null) clearInterval(prepTimer.current); prepTimer.current = null; setCountdown(0); return; }
      left--; setCountdown(left);
      if (left > 0) { coach.countdown(left); return; }
      if (prepTimer.current !== null) clearInterval(prepTimer.current); prepTimer.current = null;
      if (!fresh.current.ready || performance.now() - fresh.current.at > 1200) { setError("Enquadramento mudou. Ajuste a câmera e tente novamente."); return; }
      coach.startCue(); record();
    }, 1000);
  }
  function record() {
    if (!stream.current || !consent || phase !== "live" || recorder.current ||
        !fresh.current.ready || performance.now() - fresh.current.at > 1200) return;
    const chunks: Blob[] = [];
    let rec: MediaRecorder;
    try {
      const type = ["video/webm;codecs=vp8", "video/mp4", "video/webm"].find(t => MediaRecorder.isTypeSupported?.(t)) ?? "";
      rec = new MediaRecorder(stream.current, type ? { mimeType: type } : undefined);
    } catch {
      stopAll(); setError("Gravação indisponível neste navegador."); setPhase("idle"); return;
    }
    rec.ondataavailable = ev => { if (ev.data.size) chunks.push(ev.data); };
    rec.onstop = () => {
      if (recorder.current !== rec) return;
      const mime = rec.mimeType || chunks[0]?.type || "video/webm";
      const blob = new Blob(chunks, { type: mime });
      stopAll();
      if (!blob.size) { setError("Vídeo vazio. Tente gravar novamente."); setPhase("idle"); return; }
      if (clipRef.current) URL.revokeObjectURL(clipRef.current);
      clipMime.current = mime;
      clipName.current = `${exercise.id}.${mime.startsWith("video/mp4") ? "mp4" : "webm"}`;
      clipRef.current = URL.createObjectURL(blob);
      setClipUrl(clipRef.current);
      setPhase("done");
    };
    rec.onerror = () => {
      if (recorder.current !== rec) return;
      stopAll(); setError("Não foi possível gravar o vídeo. Tente novamente."); setPhase("idle");
    };
    recorder.current = rec;
    try { rec.start(1000); }
    catch { stopAll(); setError("Não foi possível iniciar a gravação."); setPhase("idle"); return; }
    // Evita competição da inferência ao vivo com o MediaRecorder; a análise é feita depois.
    cancelAnimationFrame(raf.current); model.current?.close(); model.current = null;
    setElapsed(0); setPhase("recording");
    const t0 = Date.now();
    // A janela vem do protocolo experimental 0.2, não da duração total do treino.
    const limit = protocol.durationSeconds * 1000;
    recordTimer.current = setInterval(() => {
      if (recorder.current !== rec || rec.state !== "recording") {
        if (recordTimer.current !== null) { clearInterval(recordTimer.current); recordTimer.current = null; }
        return;
      }
      const ms = Date.now() - t0;
      setElapsed(Math.floor(ms / 1000));
      if (ms >= limit) rec.stop();
    }, 250);
  }

  // ---------------------------------------------------------------- tela
  const firstProblem = checks.find(c => c.ok === false);
  const markable = targets.filter(t => t !== "linhas");
  const moldOk = ["pessoa", "corpo", "centro", "tamanho"]
    .every(id => checks.find(c => c.id === id)?.ok === true);

  function coachPanel() {
    return <div className="cg-coach-panel"><CoachPanel cue={coach.cue} caption={coach.caption} coachName={coach.coachName} steps={exercise.steps} onExplain={coach.explain} preferences={coach.preferences} onEnable={coach.toggle} onRepeat={coach.repeat} onPreferences={coach.update} mode={coach.mode} naturalState={coach.naturalState} onNatural={() => { if (voiceConsent) void coach.natural(); }} onTalk={coach.talk} talking={coach.talking} canNatural={voiceConsent} requestStart={phase === "live" && coach.requestStart} onConfirmStart={prepareRecording}/><label className="check"><input type="checkbox" checked={voiceConsent} onChange={e => { setVoiceConsent(e.target.checked); if (!e.target.checked) coach.stop(); }}/> Autorizo o envio de contexto do exercício e, se ativar a conversa, áudio do microfone ao provedor de IA. Nenhum vídeo é enviado.</label>{coach.notice && <p role="status" className="notice">{coach.notice}</p>}</div>;
  }
  if (phase === "idle") {
    return (
      <section className="cg-intro">
        <h2 className="t-title2">Antes de gravar</h2>
        <p className="t-foot muted">Janela de análise: {protocol.durationSeconds} s. {protocol.requiresCalibration ? "Mostre as duas extremidades do percurso na câmera fixa." : "Prepare-se antes de iniciar."}</p>
        <ul className="cg-tips">
          <li>Apoie o celular <b>na horizontal</b>, parado, na altura da cintura.</li>
          <li>Afaste até aparecer o <b>corpo inteiro</b>, com os pés.</li>
          {targets.map(t => <li key={t}>Deixe <b>{TARGET_LABEL[t].toLowerCase()}</b> à vista.</li>)}
        </ul>
        <label className="check"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
          Tenho 18 anos ou mais e autorizo o uso da câmera. O vídeo fica só neste aparelho.</label>
        <div className="cg-row">
          <button className="btn btn-lime" disabled={!consent} onClick={start}>Abrir câmera</button>
          <button className="btn btn-ghost-dark" onClick={() => setFacing(f => (f === "environment" ? "user" : "environment"))}>
            Câmera {facing === "environment" ? "traseira" : "frontal"}
          </button>
        </div>
        <label className="cg-upload"><span>Selecionar vídeo local</span><input type="file" aria-label="Selecionar vídeo local" accept="video/*" disabled={!consent} onChange={e => { const file=e.currentTarget.files?.[0]; if(!file || !consent) return; if ((!file.type.startsWith("video/") && !/\.(mp4|webm|mov|m4v)$/i.test(file.name)) || file.size > 150*1024*1024) { setError("Selecione um vídeo de até 150 MB."); return; } coach.stop(); stopAll(); if(clipRef.current) URL.revokeObjectURL(clipRef.current); clipMime.current=file.type || "video/webm"; clipName.current=file.name; clipRef.current=URL.createObjectURL(file); setClipUrl(clipRef.current); setSynthetic(false); setError(""); setPhase("done"); }}/></label>
        {coachPanel()}
        {error && <p className="notice error" role="alert">{error}</p>}
      </section>
    );
  }

  if (phase === "done") {
    return (
      <section className="cg-intro">
        <h2 className="t-title2">Vídeo gravado</h2>
        <video className="cg-review" src={clipUrl} controls playsInline />
        <p className="muted">O vídeo fica só neste aparelho. A análise é experimental e não altera moedas ou ranking.</p>
        <TrainingResultPanel key={clipUrl} exercise={exercise} clipUrl={clipUrl} synthetic={synthetic} />
        {coachPanel()}
        <div className="cg-row">
          <a className="btn btn-lime" href={clipUrl} download={clipName.current}>Salvar vídeo</a>
          <button className="btn btn-ghost-dark" onClick={() => { coach.stop(); URL.revokeObjectURL(clipUrl); clipRef.current = ""; setClipUrl(""); setMarks({}); setPhase("idle"); }}>Gravar de novo</button>
        </div>
      </section>
    );
  }

  return (
    <section className="cg">
      <div className={`cg-stage${ready ? " is-ready" : ""}${marking ? " is-marking" : ""}`} onPointerDown={onTap}>
        <video ref={video} muted playsInline className={facing === "user" ? "mirror" : ""} />
        <canvas ref={overlay} aria-hidden className={facing === "user" ? "mirror" : ""} />
        {/* grade de terços e mira no centro */}
        <div className="cg-grid" aria-hidden />
        <div className="cg-cross" aria-hidden><i /><b /></div>
        {/* molde de posição: silhueta de onde o atleta deve ficar */}
        <svg className={`cg-mold${moldOk ? " ok" : ""}`} viewBox="0 0 120 300" aria-hidden>
          <g className="cg-mold-shape">
            <circle cx="60" cy="30" r="17" />
            <rect x="40" y="52" width="40" height="76" rx="20" />
            <rect x="24" y="58" width="11" height="58" rx="5.5" />
            <rect x="85" y="58" width="11" height="58" rx="5.5" />
            <rect x="41" y="128" width="16" height="142" rx="8" />
            <rect x="63" y="128" width="16" height="142" rx="8" />
          </g>
        </svg>
        {/* horizonte: gira com a inclinação real do celular */}
        {roll !== null && (
          <div className={`cg-horizon${roll <= LEVEL_MAX_ROLL ? " ok" : ""}`} aria-hidden
            style={{ transform: `translate(-50%, -50%) rotate(${roll}deg)` }} />
        )}
        {Object.entries(marks).map(([t, m]) => m && (
          <span key={t} className={`cg-mark${m.ok ? " ok" : ""}`} style={{ left: `${(facing === "user" ? 1 - m.x : m.x) * 100}%`, top: `${m.y * 100}%` }}>{t}</span>
        ))}

        {/* conferências ao vivo na lateral: círculo verde = ok, cinza = pendente */}
        <ul className="cg-live" aria-label="Conferências da câmera">
          {checks.map(c => (
            <li key={c.id} className={c.ok === true ? "ok" : "off"}>
              <i aria-hidden />{c.label}
            </li>
          ))}
        </ul>

        <div className="cg-status" role="status" aria-live="polite">
          {countdown > 0 ? `Prepare-se: ${countdown}` : phase === "loading" ? "Abrindo câmera e modelo…"
            : phase === "recording" ? (ready ? `● Gravando ${elapsed}/${protocol.durationSeconds}s` : `● Gravando ${elapsed}/${protocol.durationSeconds}s`)
              : marking ? `Toque em cima do ${marking}`
                : ready ? "✓ Tudo certo. Pode gravar." : firstProblem ? firstProblem.hint : "Conferindo…"}
        </div>

        <div className="cg-controls">
          {phase === "live" && countdown === 0 && <button className="btn btn-ghost-dark" aria-expanded={coachOpen} onClick={() => {setMarking(null);setCoachOpen(v=>!v)}}>Treinador por voz</button>}
          {phase === "live" && error && <p className="notice error" role="alert">{error}</p>}
          {markable.length > 0 && phase !== "recording" && (
            <div className="cg-row">
              {markable.map(t => (
                <button key={t} className={`btn btn-ghost-dark${marking === t ? " active" : ""}`} onClick={() => setMarking(m => (m === t ? null : t))}>
                  {marks[t] ? `Remarcar ${t}` : `Marcar ${t}`}
                </button>
              ))}
            </div>
          )}
          <div className="cg-row">
            {phase === "live" && <button className="btn btn-lime" disabled={!ready || countdown > 0} onClick={prepareRecording}>{countdown > 0 ? `Prepare-se: ${countdown}` : coach.requestStart ? "Confirmar gravação" : "● Gravar"}</button>}
            {phase === "recording" && <button className="btn btn-lime" onClick={() => { if (recorder.current?.state === "recording") recorder.current.stop(); }}>■ Parar</button>}
            <button className="btn btn-ghost-dark" onClick={() => { coach.stop(); closeCamera(); }}>Fechar</button>
          </div>
        </div>
        {phase === "live" && countdown === 0 && coachOpen && <aside className="cg-voice-drawer" aria-label="Configurações do treinador" onPointerDown={e=>e.stopPropagation()}><button className="btn btn-ghost-dark" onClick={()=>setCoachOpen(false)}>Voltar à câmera</button>{coachPanel()}</aside>}
      </div>
    </section>
  );
}
