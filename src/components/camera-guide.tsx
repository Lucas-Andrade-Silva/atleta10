"use client";
// Guia de posicionamento da câmera antes e durante a gravação.
// Confere, ao vivo e no próprio aparelho: celular na horizontal, nivelado e em pé
// (acelerômetro), atleta inteiro, centralizado na mira e em bom tamanho (pose do
// MediaPipe), linhas da quadra (visão computacional clássica) e o aro, a rede ou o
// alvo que a pessoa marca com um toque (conferidos pela cor ou pela textura).
// O vídeo gravado fica só no aparelho.
import { useEffect, useRef, useState } from "react";
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { createPoseModel } from "@/engine/pose/mediapipe-adapter";
import {
  HOOP_MIN_SCORE, LEVEL_MAX_PITCH, LEVEL_MAX_ROLL, NET_MIN_SCORE,
  framingFromPose, hoopColorScore, netTextureScore, tiltFromGravity, type Check,
} from "@/lib/camera-checks";
import CoachPanel from "@/components/voice/coach-panel";
import {useVoiceCoach} from "@/hooks/use-voice-coach";
import {cameraReady,canStart} from "@/engine/voice/coach.mjs";

import { TARGET_LABEL, type Exercise, type Target } from "@/lib/catalog";

type Phase = "idle" | "loading" | "live" | "countdown" | "recording" | "done";
type Mark = { x: number; y: number; ok: boolean; score: number };


export default function CameraGuide({ exercise, targets }: { exercise: Exercise; targets: Target[] }) {
  const video = useRef<HTMLVideoElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const work = useRef<HTMLCanvasElement | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const model = useRef<PoseLandmarker | null>(null);
  const raf = useRef(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const clipRef=useRef("");const recordingTimer=useRef<ReturnType<typeof setInterval>|null>(null);const mounted=useRef(true);
  const gravity = useRef<{ x: number; y: number; z: number } | null>(null);
  const okSince = useRef(0);
  const observation=useRef<{checks:Check[];ready:boolean;at:number}>({checks:[],ready:false,at:-Infinity});
  const generation=useRef(0),discard=useRef(false),countTimer=useRef<ReturnType<typeof setInterval>|null>(null),lastUI=useRef(0),lastMediaTime=useRef(-1);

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
  const [count,setCount]=useState(3);
  const [voiceDrawer,setVoiceDrawer]=useState(false);
  const coach=useVoiceCoach(exercise,checks,phase,ready,false,closeCamera);
  const coachRef=useRef(coach);coachRef.current=coach;
  function closeCamera(){discard.current=true;coachRef.current.stop();stopAll();setMarks({});setMarking(null);setChecks([]);setReady(false);setPhase("idle");}
  function cancelCountdown(){coachRef.current.silence();if(countTimer.current)clearInterval(countTimer.current);countTimer.current=null;coachRef.current.clearRequest();setPhase("live");}
  useEffect(()=>{if(phase==="countdown")coachRef.current.countdown(count);if(phase==="recording")coachRef.current.startCue();},[phase,count]);
  function panel(){return <><CoachPanel cue={coach.cue} caption={coach.caption} coachName={coach.coachName} steps={exercise.steps} onExplain={coach.explain} preferences={coach.preferences} onEnable={coach.toggle} onRepeat={coach.repeat} onPreferences={coach.update} mode={coach.mode} naturalState={coach.naturalState} onNatural={()=>void coach.natural()} onTalk={coach.talk} talking={coach.talking} canNatural={phase!=="recording"&&phase!=="countdown"} requestStart={coach.requestStart&&phase==="live"&&ready} onConfirmStart={beginCountdown}/>{coach.notice&&<p className="voice-notice" role="status">{coach.notice}</p>}</>;}
  const marksRef = useRef(marks); marksRef.current = marks;
  const lastMarkCheck = useRef(0);

  // ---------------------------------------------------------------- ciclo de vida
  function stopAll() {
    generation.current++;cancelAnimationFrame(raf.current);
    if(countTimer.current){clearInterval(countTimer.current);countTimer.current=null;}
    observation.current={checks:[],ready:false,at:-Infinity};okSince.current=0;
    if(recordingTimer.current){clearInterval(recordingTimer.current);recordingTimer.current=null;}
    if (recorder.current?.state === "recording") recorder.current.stop();
    stream.current?.getTracks().forEach(t => t.stop());
    stream.current = null;
    model.current?.close();
    model.current = null;
    window.removeEventListener("devicemotion", onMotion);
  }
  useEffect(() => {mounted.current=true;return()=>{mounted.current=false;discard.current=true;stopAll();if(clipRef.current)URL.revokeObjectURL(clipRef.current)}}, []); // eslint-disable-line react-hooks/exhaustive-deps

  function onMotion(e: DeviceMotionEvent) {
    const g = e.accelerationIncludingGravity;
    if (g && g.x != null && g.y != null && g.z != null) gravity.current = { x: g.x, y: g.y, z: g.z };
  }

  async function start() {
    if(!consent)return;
    const gen=++generation.current;discard.current=false;gravity.current=null;lastMarkCheck.current=0;lastMediaTime.current=-1;okSince.current=0;observation.current={checks:[],ready:false,at:-Infinity};setReady(false);setChecks([]);setError(""); setPhase("loading");
    try {
      // iOS pede permissão para o acelerômetro, e só a partir de um toque
      const DM = (window as unknown as { DeviceMotionEvent?: { requestPermission?: () => Promise<string> } }).DeviceMotionEvent;
      if (DM?.requestPermission) { try { await DM.requestPermission(); } catch { /* segue sem sensor */ } }
      if(!mounted.current||gen!==generation.current)return;
      window.addEventListener("devicemotion", onMotion);
      await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
      if(!mounted.current||gen!==generation.current||!video.current)return;
      const v = video.current;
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
        if(!mounted.current||gen!==generation.current){s.getTracks().forEach(t=>t.stop());return}
        stream.current = s;
        v.srcObject = s; await v.play();
      }
      const pose=await createPoseModel();if(!mounted.current||gen!==generation.current){pose.close();return}model.current=pose;
      setPhase("live");
      loop();
    } catch (e) {
      if(gen!==generation.current||!mounted.current)return;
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
    if(v.readyState<2||!v.videoWidth||!v.videoHeight){observation.current={checks:[],ready:false,at:-Infinity};setReady(false);raf.current=requestAnimationFrame(loop);return;}
    if(v.currentTime===lastMediaTime.current){if(now-observation.current.at>1200){okSince.current=0;setReady(false);observation.current.ready=false;}raf.current=requestAnimationFrame(loop);return;}
    lastMediaTime.current=v.currentTime;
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
    list.push({ id: "centro", label: "Atleta na mira", ok: f.people === 1 && f.centered, hint: f.offsetX < 0 ? "Atleta à esquerda da mira: centralize" : "Atleta à direita da mira: centralize" });
    list.push({ id: "tamanho", label: "Distância boa", ok: f.people === 1 && f.sizeOk, hint: f.height > 0.85 ? "Afaste o celular" : "Chegue mais perto" });

    // 5. aro, rede, alvo marcados com toque (reconfere a cada 1 s: se a câmera mexer, cai)
    const recheck = now - lastMarkCheck.current > 1000;
    if (recheck) lastMarkCheck.current = now;
    for (const t of targets.filter(t => t !== "linhas")) {
      const m = marksRef.current[t];
      let observed=m?.ok??false;
      if (m && recheck) {
        const r = scoreMark(t, m);observed=r.ok;
        if (r.ok !== m.ok || Math.abs(r.score - m.score) > 0.02) setMarks(prev => ({ ...prev, [t]: { ...m, ...r } }));
      }
      list.push({
        id: t, label: TARGET_LABEL[t], ok: observed,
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

    const allOk = cameraReady(list);
    if (allOk) { if (!okSince.current) okSince.current = now; } else okSince.current = 0;
    const stable=allOk && now - okSince.current > 1000;
    observation.current={checks:list,ready:stable,at:performance.now()};
    if(now-lastUI.current>160){lastUI.current=now;setReady(stable);setChecks(list);}
    raf.current = requestAnimationFrame(loop);
  }

  // ---------------------------------------------------------------- marcação por toque
  function onTap(e: React.PointerEvent<HTMLDivElement>) {
    if (!marking || !video.current) return;
    if ((e.target as HTMLElement).closest("button, input, select, summary, .cg-voice-drawer")) return;
    const r = e.currentTarget.getBoundingClientRect();
    const tx = (e.clientX - r.left) / r.width;
    // com a câmera frontal a imagem aparece espelhada: guarda a posição em coordenadas do vídeo
    const m = { x: facing === "user" ? 1 - tx : tx, y: (e.clientY - r.top) / r.height };
    const res = scoreMark(marking, m);
    setMarks(prev => ({ ...prev, [marking]: { ...m, ...res } }));
    setMarking(null);
  }

  // ---------------------------------------------------------------- gravação (local)
  function eligible(){const o=observation.current;return canStart(o.checks,o.ready,performance.now()-o.at,consent);}
  function beginCountdown(){
    if(countTimer.current||phase!=="live"||!eligible()||!stream.current)return;
    coachRef.current.stop();setCount(3);setPhase("countdown");
    const start=performance.now();let previous=3;
    countTimer.current=setInterval(()=>{if(!eligible()||document.hidden){cancelCountdown();return;}const n=Math.max(0,3-Math.floor((performance.now()-start)/1000));if(n===0){clearInterval(countTimer.current!);countTimer.current=null;record();return;}if(n!==previous){previous=n;setCount(n);}},100);
  }
  function record() {
    if (!stream.current||!eligible()||document.hidden){cancelCountdown();return;}
    if(typeof MediaRecorder==="undefined"){setError("Este navegador não oferece gravação de vídeo.");setPhase("live");return;}
    discard.current=false;setElapsed(0);
    chunks.current = [];
    const type = ["video/webm;codecs=vp9", "video/webm", "video/mp4"].find(t => MediaRecorder.isTypeSupported?.(t)) ?? "";
    let rec:MediaRecorder;try{rec=new MediaRecorder(stream.current,type?{mimeType:type}:undefined)}catch{setError("Não foi possível iniciar a gravação.");setPhase("live");return;}
    rec.ondataavailable = ev => { if (ev.data.size) chunks.current.push(ev.data); };
    rec.onstop = () => {
      const blob = new Blob(chunks.current, { type: rec.mimeType || "video/webm" });
      if(!mounted.current||discard.current||recorder.current!==rec)return;
      if(!blob.size){setError("O vídeo ficou vazio. Tente novamente.");stopAll();setPhase("idle");return;}
      if(clipRef.current)URL.revokeObjectURL(clipRef.current);clipRef.current=URL.createObjectURL(blob);setClipUrl(clipRef.current);
      setPhase("done");
      stopAll();
    };
    recorder.current = rec;
    rec.onerror=()=>{discard.current=true;stopAll();setError("Falha na gravação. Tente novamente.");setPhase("idle")};
    try{rec.start(1000)}catch{setError("Não foi possível gravar.");setPhase("live");return;}
    setPhase("recording");
    const t0 = Date.now();
    const limit = Math.max(20, exercise.minutes * 60) * 1000;
    const tick = setInterval(() => {
      const ms = Date.now() - t0;
      setElapsed(Math.floor(ms / 1000));
      if (ms >= limit || rec.state !== "recording") { clearInterval(tick); if (rec.state === "recording") rec.stop(); }
    }, 250);recordingTimer.current=tick;
  }

  // ---------------------------------------------------------------- tela
  const moldOk = ["pessoa","corpo","centro","tamanho"].every(id=>checks.find(c=>c.id===id)?.ok===true);
  const firstProblem = checks.find(c => c.ok === false);
  const markable = targets.filter(t => t !== "linhas");
  useEffect(()=>{const hide=()=>{if(document.hidden&&["loading","live","countdown","recording"].includes(phase))closeCamera()};document.addEventListener("visibilitychange",hide);return()=>document.removeEventListener("visibilitychange",hide)},[phase]);

  if (phase === "idle") {
    return (
      <section className="cg-intro">
        <h2 className="t-title2">Antes de gravar</h2>
        {panel()}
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

  if (phase === "done") {
    return (
      <section className="cg-intro">
        <h2 className="t-title2">Vídeo gravado</h2>
        {panel()}
        <video className="cg-review" src={clipUrl} controls playsInline />
        <p className="muted">O vídeo ficou só no seu aparelho. A nota automática deste exercício chega na próxima versão.</p>
        <div className="cg-row">
          <a className="btn btn-lime" href={clipUrl} download={`${exercise.id}.webm`}>Salvar vídeo</a>
          <button className="btn btn-ghost-dark" onClick={() => { URL.revokeObjectURL(clipUrl);clipRef.current=""; setClipUrl(""); setMarks({}); setPhase("idle"); }}>Gravar de novo</button>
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
          {phase === "loading" ? "Abrindo câmera e modelo…"
            : phase === "countdown" ? "Começando em "+count : phase === "recording" ? (ready ? `● Gravando ${elapsed}s · posição OK` : `● Gravando ${elapsed}s · ${firstProblem?.hint ?? "ajuste a câmera"}`)
              : marking ? `Toque em cima do ${marking}`
                : ready ? "✓ Tudo certo. Pode gravar." : firstProblem ? firstProblem.hint : "Conferindo…"}
        </div>
        {phase==="live"&&voiceDrawer&&<aside className="cg-voice-drawer"><button className="btn btn-ghost-dark" onClick={()=>setVoiceDrawer(false)}>Fechar painel de voz</button>{panel()}</aside>}
        <div className="cg-controls">
          {phase==="live"&&<><p className="voice-live-caption" aria-live="polite">{coach.caption||coach.cue?.text}</p><div className="voice-live-tools"><button className="btn btn-ghost-dark" onClick={()=>setVoiceDrawer(v=>!v)}>Treinador por voz</button>{coach.naturalState==="connected"&&<button className="btn btn-ghost-dark" onClick={coach.talk}>{coach.talking?"Silenciar microfone":"Conversar"}</button>}{coach.requestStart&&ready&&<button className="btn btn-lime" onClick={beginCountdown}>Confirmar início</button>}</div></>}
          {markable.length>0&&phase==="live"&&<div className="cg-row">{markable.map(t=><button key={t} className={`btn btn-ghost-dark${marking===t?" active":""}`} onClick={()=>setMarking(m=>m===t?null:t)}>{marks[t]?`Remarcar ${t}`:`Marcar ${t}`}</button>)}</div>}
          <div className="cg-row">
            {phase==="live"&&<button className="btn btn-lime" disabled={!ready} onClick={beginCountdown}>● Gravar</button>}
            {phase==="countdown"&&<button className="btn btn-ghost-dark" onClick={cancelCountdown}>Cancelar contagem</button>}
            {phase==="recording"&&<button className="btn btn-lime" onClick={()=>recorder.current?.stop()}>■ Parar</button>}
            <button className="btn btn-ghost-dark" onClick={closeCamera}>Fechar</button>
          </div>{error&&<p className="notice error" role="alert">{error}</p>}
        </div>
      </div>
    </section>
  );
}
