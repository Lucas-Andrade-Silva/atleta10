"use client";
// Guia de posicionamento da câmera antes e durante a gravação.
// Confere, ao vivo e no próprio aparelho: celular na horizontal, nivelado e em pé
// (acelerômetro), atleta inteiro, centralizado na mira e em bom tamanho (pose do
// MediaPipe), linhas da quadra (visão computacional clássica) e o aro, a rede ou o
// alvo que a pessoa marca com um toque (conferidos pela cor ou pela textura).
// O vídeo gravado fica só no aparelho.
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { Camera, CameraRotate, Check as CheckIcon, Crosshair, DownloadSimple, Microphone, MicrophoneSlash, Stop, Timer, WarningCircle, X } from "@phosphor-icons/react";
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { createPoseModel } from "@/engine/pose/mediapipe-adapter";
import { protocolFor } from "@/engine/protocols/training-protocol.mjs";
import CoachPanel from "@/components/voice/coach-panel";
import TrainingResultPanel from "@/components/training-result";
import { useVoiceCoach } from "@/hooks/use-voice-coach";
import {
  HOOP_MIN_SCORE, LEVEL_MAX_PITCH, LEVEL_MAX_ROLL, NET_MIN_SCORE,
  framingFromPose, hoopColorScore, netTextureScore, tiltFromGravity, type Check,
} from "@/lib/camera-checks";
import { TARGET_LABEL, type Exercise, type Target } from "@/lib/catalog";
import { canStart } from "@/engine/voice/coach.mjs";
import { captureGuidance, pointInCamera, timestampCountdown } from "@/lib/capture-ui.mjs";

type Phase = "idle" | "loading" | "live" | "recording" | "done";
type Mark = { x: number; y: number; ok: boolean; score: number };

export default function CameraGuide({ exercise, targets }: { exercise: Exercise; targets: Target[] }) {
  const video = useRef<HTMLVideoElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const work = useRef<HTMLCanvasElement | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const model = useRef<PoseLandmarker | null>(null);
  const raf = useRef(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const recordingTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const gravity = useRef<{ x: number; y: number; z: number } | null>(null);
  const okSince = useRef<number | null>(null);
  const lastFrame = useRef<{ checks: Check[]; ready: boolean; at: number } | null>(null);
  const cameraRun = useRef(0);
  const lastPoseAt = useRef(-Infinity);

  const [phase, setPhase] = useState<Phase>("idle");
  const [consent, setConsent] = useState(false);
  const [voiceConsent, setVoiceConsent] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);
  const [synthetic, setSynthetic] = useState(false);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [error, setError] = useState("");
  const [checks, setChecks] = useState<Check[]>([]);
  const [autoStart, setAutoStart] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [roll, setRoll] = useState<number | null>(null);
  const [marking, setMarking] = useState<Target | null>(null);
  const [clipUrl, setClipUrl] = useState("");
  const [clipName, setClipName] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const marksRef = useRef<Partial<Record<Target, Mark>>>({});
  const lastMarkCheck = useRef(0);

  const protocol = protocolFor(exercise.id);

  // -------------------------------------------------------------- voz do treinador
  const coachRef = useRef<ReturnType<typeof useVoiceCoach> | null>(null);
  const guidance = captureGuidance(checks, ready, autoStart, marking);
  const inCountdown = phase === "live" && autoStart && ready && !coachOpen && countdown !== null;
  function closeCamera() {
    coachRef.current?.stop();
    stopAll();
    setCoachOpen(false);
    setAutoStart(false);
    setChecks([]);
    setReady(false);
    marksRef.current = {};
    setMarking(null);
    setCountdown(null);
    setPhase("idle");
  }
  const visualCue = phase === "live" || phase === "recording"
    ? (phase === "recording" && guidance.tone === "ready" ? null : guidance) : undefined;
  const coach = useVoiceCoach(exercise, checks, inCountdown ? "countdown" : phase, ready, protocol.type === "jump" && protocol.minJumps === 1, closeCamera, visualCue);
  coachRef.current = coach;
  const finishCountdown = useEffectEvent(() => {
    if (!record()) setAutoStart(false);
  });
  useEffect(() => {
    if (!autoStart || phase !== "live" || !ready || coachOpen) { setCountdown(null); return; }
    const deadline = performance.now() + 3000;
    setCountdown(3);
    const timer = window.setInterval(() => {
      const frame = lastFrame.current;
      if (!frame || !canStart(frame.checks, frame.ready, performance.now() - frame.at, consent) || document.hidden) {
        window.clearInterval(timer);
        setCountdown(null);
        setReady(false);
        okSince.current = null;
        return;
      }
      const next = timestampCountdown(deadline, performance.now());
      if (next > 0) { setCountdown(next); return; }
      window.clearInterval(timer);
      finishCountdown();
    }, 50);
    return () => window.clearInterval(timer);
  }, [autoStart, coachOpen, consent, phase, ready]);
  useEffect(() => {
    if (inCountdown && countdown !== null) coachRef.current?.countdown(countdown);
  }, [countdown, inCountdown]);

  // ---------------------------------------------------------------- ciclo de vida
  const onMotion = useCallback((e: DeviceMotionEvent) => {
    const g = e.accelerationIncludingGravity;
    if (g && g.x != null && g.y != null && g.z != null) gravity.current = { x: g.x, y: g.y, z: g.z };
  }, []);

  const stopAll = useCallback(() => {
    cameraRun.current++;
    cancelAnimationFrame(raf.current);
    lastFrame.current = null;
    lastPoseAt.current = -Infinity;
    okSince.current = null;
    gravity.current = null;
    if (recordingTimer.current !== null) clearInterval(recordingTimer.current);
    recordingTimer.current = null;
    const activeRecorder = recorder.current;
    recorder.current = null;
    if (activeRecorder && activeRecorder.state !== "inactive") activeRecorder.stop();
    stream.current?.getTracks().forEach(t => t.stop());
    stream.current = null;
    model.current?.close();
    model.current = null;
    window.removeEventListener("devicemotion", onMotion);
  }, [onMotion]);
  useEffect(() => () => { stopAll(); }, [stopAll]);
  useEffect(() => () => { if (clipUrl) URL.revokeObjectURL(clipUrl); }, [clipUrl]);

  const onHide = useEffectEvent(() => {
    if (document.hidden) {
      if (phase === "idle" || phase === "done") coachRef.current?.stop();
      else closeCamera();
    }
  });
  useEffect(() => {
    const hide = () => onHide();
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);

  async function start() {
    if (!consent) return;
    const run = ++cameraRun.current;
    setCoachOpen(false);
    setAutoStart(false);
    setCountdown(null);
    setSynthetic(false);
    setElapsed(0);
    setReady(false);
    setChecks([]);
    setRoll(null);
    setError("");
    setPhase("loading");
    try {
      // iOS pede permissão para o acelerômetro, e só a partir de um toque
      const DM = (window as unknown as { DeviceMotionEvent?: { requestPermission?: () => Promise<string> } }).DeviceMotionEvent;
      if (DM?.requestPermission) { try { await DM.requestPermission(); } catch { /* segue sem sensor */ } }
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      const v = video.current;
      if (cameraRun.current !== run || !v) return;
      window.addEventListener("devicemotion", onMotion);
      // Só em desenvolvimento: ?fonte=/arquivo.mp4 usa um vídeo no lugar da câmera (testes e demo sintética)
      const fonte = process.env.NODE_ENV !== "production" ? new URLSearchParams(window.location.search).get("fonte") : null;
      if (fonte) {
        setSynthetic(true);
        v.srcObject = null; v.src = fonte; v.loop = true; v.muted = true; await v.play();
        if (cameraRun.current !== run) return;
        const cap = (v as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream?.();
        if (!cap) throw new Error("Este navegador não grava a partir de um vídeo.");
        cap.getAudioTracks().forEach(track => { track.stop(); cap.removeTrack(track); });
        stream.current = cap;
      } else {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("Câmera indisponível neste navegador (é preciso HTTPS).");
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, audio: false,
        });
        if (cameraRun.current !== run) { s.getTracks().forEach(track => track.stop()); return; }
        stream.current = s;
        v.srcObject = s; await v.play();
      }
      if (cameraRun.current !== run) return;
      const poseModel = await createPoseModel();
      if (cameraRun.current !== run) { poseModel.close(); return; }
      model.current = poseModel;
      setPhase("live");
      loop();
    } catch (e) {
      if (cameraRun.current !== run) return;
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
    raf.current = requestAnimationFrame(loop);
    // A cadência menor durante a gravação deixa mais recursos para o codificador.
    if (v.readyState < 2 || now - lastPoseAt.current < (recorder.current ? 250 : 33)) return;
    lastPoseAt.current = now;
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
        if (r.ok !== m.ok || Math.abs(r.score - m.score) > 0.02) {
          marksRef.current = { ...marksRef.current, [t]: { ...m, ...r } };
        }
      }
      const observed = marksRef.current[t];
      list.push({
        id: t, label: TARGET_LABEL[t], ok: observed ? observed.ok : false,
        hint: observed ? (observed.ok ? "" : t === "aro" ? "Não parece um aro: toque de novo em cima dele" : "Não parece uma rede: toque de novo") : `Toque em "Marcar ${t}"`,
      });
    }

    const allOk = list.every(check => check.ok !== false);
    okSince.current = allOk ? okSince.current ?? now : null;
    const stable = okSince.current !== null && now - okSince.current > 800;
    lastFrame.current = { checks: list, ready: stable, at: now };
    setReady(stable);

    if (c.width !== v.videoWidth || c.height !== v.videoHeight) {
      c.width = v.videoWidth;
      c.height = v.videoHeight;
    }
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, c.width, c.height);
      const correction = captureGuidance(list, stable);
      ctx.lineWidth = Math.max(2, c.width / 500);
      ctx.strokeStyle = correction.tone === "blocked" ? "#ff6969" : "#ffda65";
      for (const index of correction.points) {
        const point = people[0]?.[index];
        if (!point || (point.visibility ?? 0) < .5) continue;
        if (correction.id === "corpo" && point.x > .03 && point.x < .97 && point.y > .03 && point.y < .97) continue;
        ctx.beginPath();
        ctx.arc(point.x * c.width, point.y * c.height, Math.max(4, c.width / 180), 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const mark of Object.values(marksRef.current)) {
        if (!mark) continue;
        ctx.strokeStyle = mark.ok ? "#cbfa24" : "#ffda65";
        ctx.beginPath();
        ctx.arc(mark.x * c.width, mark.y * c.height, Math.max(7, c.width / 100), 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    setChecks(list);
  }

  // ---------------------------------------------------------------- marcação por toque
  function onTap(e: React.PointerEvent<HTMLDivElement>) {
    const v = video.current;
    if (!marking || guidance.target !== marking || !v) return;
    if ((e.target as HTMLElement).closest("button")) return;
    const r = e.currentTarget.getBoundingClientRect();
    const m = pointInCamera(e.clientX - r.left, e.clientY - r.top, r.width, r.height, v.videoWidth, v.videoHeight, facing === "user");
    if (!m) return;
    const res = scoreMark(marking, m);
    marksRef.current = { ...marksRef.current, [marking]: { ...m, ...res } };
    setMarking(null);
  }

  // ---------------------------------------------------------------- gravação (local)
  function record() {
    const frame = lastFrame.current;
    if (phase !== "live" || !frame || document.hidden || window.innerWidth < window.innerHeight || !canStart(frame.checks, frame.ready, performance.now() - frame.at, consent)) return false;
    const camera = stream.current;
    if (!camera?.getVideoTracks().some(track => track.readyState === "live")) {
      setError("A câmera foi desconectada. Feche a câmera e abra novamente.");
      return;
    }
    if (recorder.current) return;
    setError("");
    if (typeof MediaRecorder === "undefined") {
      setError("Este navegador não oferece gravação de vídeo.");
      return;
    }
    let rec: MediaRecorder;
    try {
      const type = ["video/webm;codecs=vp8", "video/mp4", "video/webm"].find(mime => MediaRecorder.isTypeSupported?.(mime));
      rec = new MediaRecorder(camera, type ? { mimeType: type } : undefined);
      rec.start(1000);
    } catch {
      setError("Não foi possível iniciar a gravação. Feche a câmera e tente novamente.");
      return;
    }
    const chunks: Blob[] = [];
    rec.onerror = () => {
      if (recorder.current !== rec) return;
      stopAll();
      setPhase("idle");
      setError("A gravação foi interrompida. Abra a câmera e tente novamente.");
    };
    rec.ondataavailable = ev => { if (ev.data.size) chunks.push(ev.data); };
    rec.onstop = () => {
      if (recorder.current !== rec) return;
      recorder.current = null;
      const [firstChunk] = chunks;
      if (!firstChunk) {
        stopAll();
        setPhase("idle");
        setError("Nenhum quadro foi gravado. Abra a câmera e tente novamente.");
        return;
      }
      const blob = new Blob(chunks, { type: rec.mimeType || firstChunk.type });
      setClipName(exercise.id + (blob.type.startsWith("video/mp4") ? ".mp4" : ".webm"));
      coachRef.current?.stop();
      setClipUrl(URL.createObjectURL(blob));
      stopAll();
      setPhase("done");
    };
    recorder.current = rec;
    setCoachOpen(false);
    coach.clearRequest();
    setElapsed(0);
    setPhase("recording");
    const t0 = performance.now();
    const limit = protocol.durationSeconds * 1000;
    recordingTimer.current = setInterval(() => {
      const ms = performance.now() - t0;
      setElapsed(Math.floor(ms / 1000));
      if (ms >= limit && rec.state === "recording") rec.stop();
    }, 250);
    return true;
  }


  function selectVideo(file: File | undefined) {
    if (!file || !consent) return;
    if ((!file.type.startsWith("video/") && !/\.(mp4|webm|mov|m4v)$/i.test(file.name)) || file.size > 150 * 1024 * 1024) {
      setError("Selecione um vídeo de até 150 MB.");
      return;
    }
    coach.stop();
    setClipName(file.name);
    setClipUrl(URL.createObjectURL(file));
    setSynthetic(false);
    setError("");
    setPhase("done");
  }

  function coachPanel() {
    return <div className="cg-coach-panel">
      <CoachPanel cue={coach.cue} caption={coach.caption} coachName={coach.coachName} steps={exercise.steps}
        onExplain={coach.explain} preferences={coach.preferences} onEnable={coach.toggle} onRepeat={coach.repeat}
        onPreferences={coach.update} mode={coach.mode} naturalState={coach.naturalState}
        onNatural={() => { if (voiceConsent) void coach.natural(); }}
        onTalk={coach.talk} talking={coach.talking} canNatural={voiceConsent}
        requestStart={phase === "live" && ready && coach.requestStart} onConfirmStart={record} />
      <label className="check cg-consent"><input type="checkbox" checked={voiceConsent} onChange={event => {
        setVoiceConsent(event.target.checked);
        if (!event.target.checked) coach.stop();
      }} /> Autorizo o envio de contexto do exercício e, se ativar a conversa, áudio do microfone ao provedor de IA.</label>
      {coach.notice && <p role="status" className="notice">{coach.notice}</p>}
    </div>;
  }

  if (phase === "idle") {
    return (
      <section className="cg-setup">
        <span className="cg-setup-icon" aria-hidden><Camera size={27} /></span>
        <h2>Prepare o treino</h2>
        <p>Apoie o celular na horizontal e deixe espaço para se movimentar.</p>
        {protocol.scorable && <p>A análise considera os primeiros {protocol.durationSeconds} segundos da gravação.</p>}
        <label className="check cg-consent">
          <input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} />
          Tenho 18 anos ou mais e autorizo a câmera. O vídeo fica no aparelho.
        </label>
        {error && <p className="cg-error" role="alert">{error}</p>}
        <div className="cg-setup-actions">
          <button type="button" className="btn btn-lime" disabled={!consent} onClick={start}><Camera size={20} /> Abrir câmera</button>
          <button type="button" className="cg-icon" onClick={() => setFacing(value => value === "environment" ? "user" : "environment")}
            aria-label={facing === "environment" ? "Usar câmera frontal" : "Usar câmera traseira"} title={facing === "environment" ? "Câmera traseira" : "Câmera frontal"}>
            <CameraRotate size={22} />
          </button>
        </div>
        <label className="cg-upload"><span>Selecionar vídeo local</span>
          <input type="file" aria-label="Selecionar vídeo local" accept="video/*" disabled={!consent}
            onChange={event => selectVideo(event.currentTarget.files?.[0])} />
        </label>
        {coachPanel()}
      </section>
    );
  }

  if (phase === "done") {
    return (
      <section className="cg-result" aria-label="Revisão do treino">
        <video className="cg-review" src={clipUrl} controls playsInline aria-label="Vídeo do exercício" />
        <div className="cg-summary">
          <h2>Revisão do treino</h2>
          <TrainingResultPanel key={clipUrl} exercise={exercise} clipUrl={clipUrl} synthetic={synthetic} />
          <div className="cg-result-actions">
            <a className="btn btn-lime" href={clipUrl} download={clipName}><DownloadSimple size={19} /> Salvar vídeo</a>
            <button type="button" className="btn btn-ghost-dark" onClick={() => {
              coach.stop(); setClipUrl(""); marksRef.current = {}; setMarking(null); setPhase("idle");
            }}>Gravar de novo</button>
          </div>
        </div>
      </section>
    );
  }

  const live = phase === "live";
  const recording = phase === "recording";
  const target = guidance.target as Target | null;
  const isMarking = live && marking !== null && marking === target;
  const showFrame = phase !== "loading" && !isMarking && (guidance.tone === "ready" || guidance.points.length > 0);
  const levelling = guidance.id === "nivel" && roll !== null;
  const timer = [Math.floor(elapsed / 60), elapsed % 60].map(value => String(value).padStart(2, "0")).join(":");
  const voiceActive = coach.voiceActive;
  const voiceConnecting = coach.naturalState === "connecting";
  const voiceLabel = recording ? "Silenciar treinador" : "Treinador por voz";
  const status = error || (phase === "loading" ? "Abrindo câmera…" : recording && ready ? "Gravando" : guidance.text);
  const tone = error ? "blocked" : phase === "loading" ? "neutral" : guidance.tone;
  const feedClass = facing === "user" ? "cg-feed mirror" : "cg-feed";

  return (
    <section className={isMarking ? "cg-stage is-marking" : "cg-stage"} onPointerDown={onTap} aria-label="Câmera do exercício">
      <video ref={video} muted playsInline className={feedClass} />
      <canvas ref={overlay} aria-hidden className={feedClass} />
      <div className="cg-shade" aria-hidden />
      {showFrame && <div className={guidance.tone === "ready" ? "cg-frame is-ready" : "cg-frame"} aria-hidden><i /><i /><i /><i /></div>}
      {levelling && <div className="cg-horizon" style={{ transform: "translate(-50%, -50%) rotate(" + roll + "deg)" }} aria-hidden />}

      <div className="cg-top">
        <div className="cg-session">
          <button type="button" className="cg-icon" aria-label="Fechar câmera" title="Fechar câmera" onClick={closeCamera}><X size={21} /></button>
          <div className="cg-session-title">
            <strong>{exercise.title}</strong>
            {recording && <span className="cg-time" aria-label="Tempo de gravação"><i />{timer}</span>}
          </div>
        </div>
        {(live || recording) && (
          <div className="cg-tools">
            {live && <button type="button" className="cg-icon cg-auto" aria-pressed={autoStart} aria-label="Início automático" title="Início automático após 3 segundos"
              onClick={() => setAutoStart(active => !active)}><Timer size={20} /><span>Auto</span></button>}
            <button type="button" className="cg-icon" aria-pressed={voiceActive} aria-label={voiceLabel} aria-describedby={coach.notice ? "cg-voice-notice" : undefined}
              title={coach.notice || voiceLabel} disabled={inCountdown || (recording && !voiceActive)}
              aria-expanded={recording ? undefined : coachOpen}
              onClick={() => {
                if (recording) { coach.toggle(); return; }
                setMarking(null);
                setCoachOpen(open => !open);
              }}>
              {voiceConnecting ? <span className="cg-spinner" /> : voiceActive ? <Microphone size={21} weight="fill" /> : <MicrophoneSlash size={21} />}
              {coach.notice && <i className="cg-voice-dot" aria-hidden />}
            </button>
            {coach.notice && <span role="status" id="cg-voice-notice" className="cg-visually-hidden">{coach.notice}</span>}
          </div>
        )}
      </div>

      {live && coachOpen && <aside className="cg-voice-drawer" aria-label="Configurações do treinador" onPointerDown={event => event.stopPropagation()}>
        <button type="button" className="btn btn-ghost-dark" onClick={() => setCoachOpen(false)}>Voltar à câmera</button>
        {coachPanel()}
      </aside>}

      {inCountdown && <div className="cg-countdown" role="timer" aria-label={"Início em " + countdown + " segundos"}><b key={countdown}>{countdown}</b></div>}

      <div className="cg-cue" data-tone={tone} role={error ? "alert" : "status"}>
        {tone === "ready" ? <CheckIcon weight="bold" size={17} /> : tone === "blocked" ? <WarningCircle weight="fill" size={19} /> : <i />}
        <span>{status}</span>
      </div>
      {live && target && (
        <button type="button" className="cg-icon cg-target" aria-pressed={isMarking}
          onClick={() => setMarking(isMarking ? null : target)}><Crosshair size={20} /><span>{isMarking ? "Cancelar" : "Marcar " + target}</span></button>
      )}
      {(live || recording) && (
        <div className="cg-shutter">
          <button type="button" className="cg-shutter-button" aria-label={recording ? "Parar gravação" : coach.requestStart ? "Confirmar gravação" : "Gravar"}
            disabled={!recording && (!ready || inCountdown || coachOpen)}
            onClick={recording ? () => { if (recorder.current?.state === "recording") recorder.current.stop(); } : record}>
            {recording ? <Stop size={24} weight="fill" /> : <i />}
          </button>
          <span aria-hidden>{recording ? "Parar" : coach.requestStart ? "Confirmar" : "Gravar"}</span>
        </div>
      )}
    </section>
  );
}
