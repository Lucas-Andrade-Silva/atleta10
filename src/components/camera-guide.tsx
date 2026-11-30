"use client";
// Guia de posicionamento da câmera antes e durante a gravação.
// Confere, ao vivo e no próprio aparelho: celular na horizontal, nivelado e em pé
// (acelerômetro), atleta inteiro, centralizado na mira e em bom tamanho (pose do
// MediaPipe), linhas da quadra (visão computacional clássica) e o aro, a rede ou o
// alvo que a pessoa marca com um toque (conferidos pela cor ou pela textura).
// O vídeo gravado fica só no aparelho.
import { useEffect, useRef, useState } from "react";
import { Microphone, SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react";
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { adaptPose, createPoseModel } from "@/engine/pose/mediapipe-adapter";
import { inferBuffered, snapshot, type PixelFrame } from "@/engine/pose/frame-buffer";
import { measureJump } from "@/engine/protocols/segment.mjs";
import type { Measurement, PoseFrame } from "@/contracts/attempt";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { useVoiceCoach } from "@/hooks/use-voice-coach";
import {
  HOOP_MIN_SCORE, LEVEL_MAX_PITCH, LEVEL_MAX_ROLL, NET_MIN_SCORE,
  framingFromPose, hoopColorScore, netTextureScore, tiltFromGravity, type Check,
} from "@/lib/camera-checks";
import { TARGET_LABEL, type Exercise, type Target } from "@/lib/catalog";

type Phase = "idle" | "loading" | "live" | "recording" | "processing" | "done";
type Mark = { x: number; y: number; ok: boolean; score: number };

const FLAG_PT: Record<string, string> = {
  NO_JUMP: "Nenhum salto detectado — grave o momento do salto",
  MULTIPLE_JUMPS: "Vários saltos no vídeo — grave apenas um",
  MULTIPLE_ATHLETES: "Mais de uma pessoa apareceu no quadro",
  CLIP_TOO_LONG: "Trecho muito longo — salte logo após começar",
  MISSING_OR_ESTIMATED_CRITICAL_LANDMARKS: "Corpo fora do quadro ou mal iluminado",
  MISSING_STABLE_WINDOWS: "Fique parado no início e no fim do vídeo",
  UNSTABLE_CONTACT: "Os pés se moveram antes ou depois do salto",
  LANDING_NOT_OBSERVED: "A aterrissagem não apareceu no vídeo",
  FLIGHT_DURATION_OUT_OF_PROTOCOL: "Tempo de voo fora do esperado",
  INSUFFICIENT_TIMING: "Câmera lenta — feche outros apps e tente de novo",
  INVALID_SEQUENCE: "Poucos quadros — grave alguns segundos",
  INVALID_FRAME: "Quadros inválidos",
  INVALID_TIMESTAMP: "Tempo de quadros inválido",
  FRAME_GEOMETRY_CHANGED: "A câmera girou durante a gravação",
  BODY_TOO_SMALL: "Atleta pequeno no quadro — aproxime o celular",
  LOW_OR_IRREGULAR_FPS: "FPS irregular — mais luz ajuda a câmera",
  APEX_UNCERTAIN: "Ponto mais alto incerto",
  PERSPECTIVE_OR_BODY_CHANGE: "Câmera ou corpo se moveram demais",
  TRAJECTORY_FIT_UNRELIABLE: "Trajetória pouco clara",
  ESTIMATORS_DIVERGE: "Medidas divergentes",
};
const WARN_FLAGS = new Set(["LOW_OR_IRREGULAR_FPS", "APEX_UNCERTAIN", "PERSPECTIVE_OR_BODY_CHANGE", "TRAJECTORY_FIT_UNRELIABLE", "ESTIMATORS_DIVERGE"]);

export default function CameraGuide({ exercise, targets }: { exercise: Exercise; targets: Target[] }) {
  const video = useRef<HTMLVideoElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const work = useRef<HTMLCanvasElement | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const model = useRef<PoseLandmarker | null>(null);
  const raf = useRef(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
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

  // -------------------------------------------------------------- medição do salto
  const { refresh } = useAuth();
  const measurable = exercise.needs === "pose" && ["jump", "block", "approach", "rebound", "squat"].includes(exercise.motion);
  const pixelRing = useRef<PixelFrame[]>([]);
  const poseRing = useRef<PoseFrame[]>([]);
  const measureCanvas = useRef<HTMLCanvasElement | null>(null);
  const rvcHandle = useRef(0);
  const recordingPose = useRef(false);
  const processingJob = useRef<AbortController | null>(null);
  const [measurement, setMeasurement] = useState<Measurement | null>(null);
  const [awarded, setAwarded] = useState<number | null>(null);

  // -------------------------------------------------------------- voz do treinador
  const coachRef = useRef<ReturnType<typeof useVoiceCoach> | null>(null);
  function closeCamera() { coachRef.current?.stop(); stopAll(); setMarks({}); setPhase("idle"); }
  const coach = useVoiceCoach(exercise, checks, phase, ready, false, closeCamera);
  coachRef.current = coach;
  const voiceAuto = useRef(false);
  // Liga a orientação por voz (TTS local) na primeira vez que a câmera abre.
  useEffect(() => {
    if (phase === "live" && !voiceAuto.current) { voiceAuto.current = true; coachRef.current?.toggle(); }
  }, [phase]);
  // Comando de voz "pode começar" dispara a gravação quando tudo está ok.
  useEffect(() => {
    if (coach.requestStart && phase === "live" && ready) { coach.clearRequest(); record(); }
  }, [coach, phase, ready]);

  // ---------------------------------------------------------------- ciclo de vida
  function stopAll() {
    cancelAnimationFrame(raf.current);
    recordingPose.current = false;
    video.current?.cancelVideoFrameCallback?.(rvcHandle.current);
    processingJob.current?.abort();
    if (recorder.current?.state === "recording") recorder.current.stop();
    stream.current?.getTracks().forEach(t => t.stop());
    stream.current = null;
    model.current?.close();
    model.current = null;
    window.removeEventListener("devicemotion", onMotion);
  }
  useEffect(() => () => { stopAll(); if (clipUrl) URL.revokeObjectURL(clipUrl); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function onMotion(e: DeviceMotionEvent) {
    const g = e.accelerationIncludingGravity;
    if (g && g.x != null && g.y != null && g.z != null) gravity.current = { x: g.x, y: g.y, z: g.z };
  }

  async function start() {
    setError(""); setPhase("loading");
    try {
      // iOS pede permissão para o acelerômetro, e só a partir de um toque
      const DM = (window as unknown as { DeviceMotionEvent?: { requestPermission?: () => Promise<string> } }).DeviceMotionEvent;
      if (DM?.requestPermission) { try { await DM.requestPermission(); } catch { /* segue sem sensor */ } }
      window.addEventListener("devicemotion", onMotion);
      const v = video.current!;
      // Só em desenvolvimento: ?fonte=/arquivo.mp4 usa um vídeo no lugar da câmera (testes e demo sintética)
      const fonte = process.env.NODE_ENV !== "production" ? new URLSearchParams(window.location.search).get("fonte") : null;
      if (fonte) {
        v.srcObject = null; v.src = fonte; v.loop = true; v.muted = true; await v.play();
        const cap = (v as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream?.();
        if (!cap) throw new Error("Este navegador não grava a partir de um vídeo.");
        stream.current = cap;
      } else {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("Câmera indisponível neste navegador (é preciso HTTPS).");
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, audio: false,
        });
        stream.current = s;
        v.srcObject = s; await v.play();
      }
      model.current = await createPoseModel();
      setPhase("live");
      loop();
    } catch (e) {
      stopAll(); setPhase("idle");
      const name = e instanceof DOMException ? e.name : "";
      setError(name === "NotAllowedError" ? "A câmera foi bloqueada. Libere o acesso à câmera nas permissões do navegador e tente de novo."
        : name === "NotFoundError" ? "Nenhuma câmera encontrada neste aparelho."
          : name === "NotReadableError" ? "A câmera está em uso por outro app. Feche-o e tente de novo."
            : e instanceof Error && /[áéíóúãõç]/i.test(e.message) ? e.message : "Não foi possível abrir a câmera. Confira a permissão e tente de novo.");
    }
  }

  // ---------------------------------------------------------------- análise ao vivo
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
    if (recordingPose.current && v.videoWidth) {
      const ring = poseRing.current;
      if (ring.length >= 240) ring.shift();
      ring.push(adaptPose(people, now, Math.round(v.videoWidth), Math.round(v.videoHeight)));
    }
    const f = framingFromPose(people);
    list.push({ id: "pessoa", label: "Uma pessoa no quadro", ok: f.people === 1, hint: f.people > 1 ? "Só o atleta no quadro" : "Entre no quadro" });
    list.push({ id: "corpo", label: "Corpo inteiro, pés visíveis", ok: f.people === 1 && f.fullBody, hint: "Afaste o celular ou mostre os pés" });
    list.push({ id: "centro", label: "Atleta na mira", ok: f.people === 1 && f.centered, hint: f.offsetX < 0 ? "Atleta à esquerda da mira: centralize" : "Atleta à direita da mira: centralize" });
    list.push({ id: "tamanho", label: "Distância boa", ok: f.people === 1 && f.sizeOk, hint: f.height > 0.85 ? "Afaste o celular" : "Chegue mais perto" });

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
    setReady(allOk && now - okSince.current > 800);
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
  function finishMeasurement(frames: PoseFrame[]) {
    const { measurement: m } = measureJump(frames, exercise.sport, { source: "authorized_capture" }) as { measurement: Measurement };
    setMeasurement(m);
    if (m.status !== "rejected" && m.value != null) {
      const passed = m.value >= exercise.minScore;
      void supabase()?.rpc("atleta10_record_activity", { p_exercise: exercise.id, p_score: m.value, p_passed: passed, p_coins: exercise.coins })
        .then(({ data, error }) => { if (!error) { setAwarded((data as { coins_awarded?: number } | null)?.coins_awarded ?? 0); void refresh(); } });
    }
  }

  function record() {
    if (!stream.current) return;
    chunks.current = [];
    const type = ["video/webm;codecs=vp9", "video/webm", "video/mp4"].find(t => MediaRecorder.isTypeSupported?.(t)) ?? "";
    const rec = new MediaRecorder(stream.current, type ? { mimeType: type } : undefined);
    rec.ondataavailable = ev => { if (ev.data.size) chunks.current.push(ev.data); };
    rec.onstop = () => {
      recordingPose.current = false;
      video.current?.cancelVideoFrameCallback?.(rvcHandle.current);
      const blob = new Blob(chunks.current, { type: rec.mimeType || "video/webm" });
      setClipUrl(URL.createObjectURL(blob));
      const pixels = pixelRing.current; pixelRing.current = [];
      const livePoses = poseRing.current; poseRing.current = [];
      if (measurable && (pixels.length || livePoses.length)) {
        setPhase("processing");
        stopAll();
        if (pixels.length) {
          const job = processingJob.current = new AbortController();
          inferBuffered(pixels, job.signal)
            .then(out => { if (!job.signal.aborted) finishMeasurement(out.frames); })
            .catch(() => { if (!job.signal.aborted && livePoses.length) finishMeasurement(livePoses); })
            .finally(() => { if (processingJob.current === job) processingJob.current = null; if (!job.signal.aborted) setPhase("done"); });
        } else { finishMeasurement(livePoses); setPhase("done"); }
      } else {
        stopAll();
        setPhase("done");
      }
    };
    recorder.current = rec;
    poseRing.current = [];
    pixelRing.current = [];
    setMeasurement(null);
    setAwarded(null);
    recordingPose.current = measurable;
    rec.start(1000);
    setPhase("recording");
    // Pixels em ritmo de quadro de vídeo real (~30 fps estáveis): a inferência
    // roda depois do stop, então a cadência de captura não compete com o modelo.
    if (measurable && video.current?.requestVideoFrameCallback) {
      const capture = (_t: number, meta?: VideoFrameCallbackMetadata) => {
        const v = video.current;
        if (!v || !recordingPose.current) return;
        try {
          if (pixelRing.current.length >= 240) pixelRing.current.shift();
          snapshot(v, (measureCanvas.current ??= document.createElement("canvas")), (meta?.mediaTime ?? v.currentTime) * 1000, pixelRing.current, 320);
        } catch { /* quadro descartado */ }
        rvcHandle.current = v.requestVideoFrameCallback(capture);
      };
      rvcHandle.current = video.current.requestVideoFrameCallback(capture);
    }
    const t0 = Date.now();
    const limit = Math.max(20, exercise.minutes * 60) * 1000;
    const tick = setInterval(() => {
      const ms = Date.now() - t0;
      setElapsed(Math.floor(ms / 1000));
      if (ms >= limit || rec.state !== "recording") { clearInterval(tick); if (rec.state === "recording") rec.stop(); }
    }, 250);
  }

  // ---------------------------------------------------------------- tela
  const firstProblem = checks.find(c => c.ok === false);
  const markable = targets.filter(t => t !== "linhas");
  const moldOk = ["pessoa", "corpo", "centro", "tamanho"]
    .every(id => checks.find(c => c.id === id)?.ok === true);

  if (phase === "idle") {
    return (
      <section className="cg-intro">
        <h2 className="t-title2">Antes de gravar</h2>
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
        {error && <p className="notice error" role="alert">{error}</p>}
      </section>
    );
  }

  if (phase === "processing") {
    return (
      <section className="cg-intro">
        <h2 className="t-title2">Analisando vídeo…</h2>
        <p className="muted">Extraindo a medição do salto no seu aparelho. Leva alguns segundos.</p>
      </section>
    );
  }

  if (phase === "done") {
    const measured = measurement && measurement.status !== "rejected" && measurement.value != null;
    const passed = measured && (measurement.value ?? 0) >= exercise.minScore;
    const warnings = measured ? measurement.qualityFlags.filter(f => WARN_FLAGS.has(f)) : [];
    const reasons = measurement && !measured ? measurement.qualityFlags.map(f => FLAG_PT[f] ?? f).filter(Boolean).slice(0, 3) : [];
    return (
      <section className="cg-intro">
        <h2 className="t-title2">Vídeo gravado</h2>
        <video className="cg-review" src={clipUrl} controls playsInline />
        {measurable && measurement && (
          <section className={`cg-metric${measured ? "" : " bad"}`}>
            {measured ? (
              <>
                <div className="cg-metric-value">{measurement.value!.toLocaleString("pt-BR")}<small>cm</small></div>
                <div className="cg-metric-row">
                  <span className={`tag ${passed ? "tag-lime" : "tag-gold"}`}>{passed ? `Passou · mín. ${exercise.minScore}` : `Abaixo de ${exercise.minScore}`}</span>
                  {passed && awarded !== null && <span className="tag tag-lime">+{awarded} moedas</span>}
                </div>
                <div className="cg-metric-row muted">
                  <span>{measurement.effectiveFps ?? "—"} fps</span>
                  <span>voo {measurement.diagnostics?.flightDurationMs ?? "—"} ms</span>
                  <span>{measurement.diagnostics?.sampleCount ?? "—"} quadros</span>
                </div>
                {warnings.length > 0 && <p className="cg-metric-why muted">{warnings.map(f => FLAG_PT[f] ?? f).join(" · ")}</p>}
              </>
            ) : (
              <>
                <div className="cg-metric-value">—</div>
                <p className="cg-metric-why">{reasons.join(" · ") || "Salto não identificado neste trecho."}</p>
              </>
            )}
          </section>
        )}
        {measurable && !measurement && <p className="muted">Analisando o vídeo…</p>}
        {!measurable && <p className="muted">Este exercício ainda não tem medição automática. O vídeo ficou só no seu aparelho.</p>}
        <div className="cg-row">
          <a className="btn btn-lime" href={clipUrl} download={`${exercise.id}.webm`}>Salvar vídeo</a>
          <button className="btn btn-ghost-dark" onClick={() => { URL.revokeObjectURL(clipUrl); setClipUrl(""); setMarks({}); setMeasurement(null); setAwarded(null); setPhase("idle"); }}>Gravar de novo</button>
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
          {coach.notice || coach.caption
            || (phase === "loading" ? "Abrindo câmera e modelo…"
            : phase === "recording" ? (ready ? `● Gravando ${elapsed}s · posição OK` : `● Gravando ${elapsed}s · ${firstProblem?.hint ?? "ajuste a câmera"}`)
              : marking ? `Toque em cima do ${marking}`
                : ready ? "✓ Tudo certo. Pode gravar." : firstProblem ? firstProblem.hint : "Conferindo…")}
        </div>

        <div className="cg-controls">
          {phase === "live" && (
            <div className="cg-voice-row">
              <button type="button" className="icon-btn" aria-pressed={coach.preferences.enabled}
                aria-label={coach.preferences.enabled ? "Desativar orientação por voz" : "Ativar orientação por voz"}
                onClick={coach.toggle}>
                {coach.preferences.enabled ? <SpeakerHigh size={20} weight="fill" /> : <SpeakerSlash size={20} />}
              </button>
              {coach.naturalState === "connected" ? (
                <button type="button" className="btn btn-ghost-dark cg-voice-btn" onClick={coach.talk}>
                  {coach.talking ? "Pausar conversa" : "Conversar"}
                </button>
              ) : (
                <button type="button" className="btn btn-ghost-dark cg-voice-btn"
                  disabled={coach.naturalState === "connecting"} onClick={() => void coach.natural()}>
                  <Microphone size={17} weight="fill" /> {coach.naturalState === "connecting" ? "Conectando…" : "Voz natural"}
                </button>
              )}
            </div>
          )}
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
            {phase === "live" && <button className="btn btn-lime" disabled={!ready} onClick={record}>● Gravar</button>}
            {phase === "recording" && <button className="btn btn-lime" onClick={() => recorder.current?.stop()}>■ Parar</button>}
            <button className="btn btn-ghost-dark" onClick={closeCamera}>Fechar</button>
          </div>
        </div>
      </div>
    </section>
  );
}
