"use client";
import {useEffect,useRef,useState} from "react";
import {analyzeRecordedVideo} from "@/engine/pose/analyze-video";
import {analyzeTraining} from "@/engine/protocols/training-metrics.mjs";
import {protocolFor} from "@/engine/protocols/training-protocol.mjs";
import {saveTraining,type TrainingResult} from "@/lib/training-history";
import {useAuth} from "@/lib/auth";
import type {Exercise} from "@/lib/catalog";
import Link from "next/link";
type Course={a:number;b:number};
export default function TrainingResultPanel({exercise,clipUrl,synthetic=false}:{exercise:Exercise;clipUrl:string;synthetic?:boolean}){
 const protocol=protocolFor(exercise.id);
 const {session}=useAuth();
 const [result,setResult]=useState<TrainingResult|null>(null),[progress,setProgress]=useState("Preparando análise…"),[error,setError]=useState(""),[saved,setSaved]=useState(false),[retry,setRetry]=useState(0);
 const [marks,setMarks]=useState<number[]>([]),[course,setCourse]=useState<Course|null|undefined>(undefined);
 const video=useRef<HTMLVideoElement>(null),ctrl=useRef<AbortController|null>(null),id=useRef("");
 const waiting=protocol.requiresCalibration&&course===undefined;
 useEffect(()=>{if(waiting)return;const c=new AbortController();ctrl.current=c;let active=true;const v=video.current;const user=session?.user.id;setError("");setResult(null);setSaved(false);setProgress("Preparando análise…");
 async function run(){if(!v)return;try{const raw=await analyzeRecordedVideo(v,c.signal,exercise.needs==="ball"||exercise.needs==="target",s=>{if(active)setProgress(s)},protocol.playbackRate,protocol.durationSeconds);if(!active||c.signal.aborted)return;const r=analyzeTraining(exercise,raw.frames,raw.balls,{incomplete:raw.incomplete,course}) as TrainingResult;r.warnings.push("Modelo de postura: "+raw.poseQuality+" · vídeo "+raw.videoWidth+"×"+raw.videoHeight+".");if(raw.windowed)r.warnings.push("Somente os primeiros "+protocol.durationSeconds+" s foram analisados, conforme o protocolo.");if(raw.ballUnavailable)r.warnings.push("Detector de bola não carregou ou foi interrompido.");setResult(r);if(user&&!synthetic&&r.status!=="rejected"){try{id.current ||=crypto.randomUUID();saveTraining(user,{id:id.current,exerciseId:exercise.id,createdAt:new Date().toISOString(),result:r});setSaved(true)}catch{setError("Resultado calculado, mas não foi possível salvar neste aparelho.")}}}catch(e){if(active)setError(c.signal.aborted?"Análise cancelada.":"Não foi possível analisar o vídeo: "+(e instanceof Error?e.message:"ERRO"))}}
 const hide=()=>{if(document.hidden)c.abort()};document.addEventListener("visibilitychange",hide);void run();return()=>{active=false;c.abort();document.removeEventListener("visibilitychange",hide)}},[clipUrl,exercise.id,retry,session?.user.id,synthetic,waiting,course,protocol.playbackRate,protocol.durationSeconds]);
 const diagnosis=result?JSON.stringify({exercise:exercise.id,...result},null,2):"";
 const duration=result?.metrics.find(m=>m.id==="duration")?.value;
 return <section className="training-result" aria-label="Resultado do treino"><h2 className="t-title2">Análise do treino</h2>
 <video key={`${clipUrl}:${retry}:${waiting}:${course?.a}:${course?.b}`} ref={video} src={clipUrl} muted playsInline preload="auto" aria-hidden style={{position:"absolute",width:1,height:1,opacity:0,pointerEvents:"none"}}/>
 <p className="t-foot muted">Métrica do exercício: {exercise.measures}. Avaliação experimental no aparelho, sem envio de vídeo, moedas ou ranking. São analisados até os primeiros {protocol.durationSeconds} segundos.</p>
 {!protocol.scorable&&<p className="notice">Este exercício dispõe apenas de métricas descritivas, sem nota específica.</p>}
 {waiting&&<div className="training-calibration"><p>Com a câmera fixa, marque as duas posições horizontais onde o quadril chega às extremidades do percurso. Não é uma calibração física nem comprova toque na linha.</p><div style={{position:"relative"}}><video src={clipUrl} muted playsInline preload="auto" style={{width:"100%",display:"block"}} onClick={e=>{const b=e.currentTarget.getBoundingClientRect();const x=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width));setMarks(old=>old.length===2?[x]:[...old,x])}}/>{marks.map((x,i)=><span key={i} aria-hidden style={{position:"absolute",left:(x*100)+"%",top:0,bottom:0,borderLeft:"3px solid #CFF500",pointerEvents:"none"}}/>)}</div>
 <p>Toque nas duas posições na imagem ou ajuste as zonas pelos controles abaixo; revise ambas antes de analisar.</p>{[0,1].map(i=><label key={i} style={{display:"block"}}>Zona {i===0?"A":"B"} <input type="range" min="0" max="100" value={Math.round((marks[i]??(i===0?.2:.8))*100)} onChange={e=>setMarks(old=>{const next=[old[0]??.2,old[1]??.8];next[i]=Number(e.target.value)/100;return next})}/></label>)}
 <p>{marks.length} de 2 zonas marcadas.</p><button className="btn btn-lime" disabled={marks.length!==2||Math.abs(marks[0]-marks[1])<.12} onClick={()=>setCourse({a:marks[0],b:marks[1]})}>Analisar percurso</button> <button className="btn btn-ghost-dark" onClick={()=>setCourse(null)}>Analisar sem marcação</button></div>}
 {!waiting&&!result&&!error&&<><p role="status" data-testid="training-progress">{progress}</p><button className="btn btn-ghost-dark" onClick={()=>ctrl.current?.abort()}>Cancelar análise</button></>}
 {error&&<p className="notice error" role="alert">{error}</p>}{error&&!result&&<button className="btn btn-lime" onClick={()=>setRetry(n=>n+1)}>Tentar análise novamente</button>}
 {result&&<><div className="training-score"><small>Nota específica de treino</small><b data-testid="training-score">{result.score===null?"Não disponível":result.score+" pts"}</b><span>{result.status==="experimental"?"Experimental · escala provisória":result.status==="partial"?"Resultado parcial":"Captura insuficiente"}</span>{duration!=null&&<small>{duration.toLocaleString("pt-BR")} s analisados · janela de {protocol.durationSeconds} s</small>}</div>
 {result.status!=="experimental"&&<p className="notice">As métricas disponíveis são preservadas. Confira os avisos antes de repetir a avaliação.</p>}
 {result.scores.map(s=><p key={s.id}><b>{s.label}: {s.value} pts</b><br/><small>{s.note}</small></p>)}
 <div className="training-metrics">{result.metrics.map(m=><div key={m.id}><small>{m.label}</small><b>{m.value===null?"Não observado":m.value.toLocaleString("pt-BR")+" "+m.unit}</b>{m.note&&<small>{m.note}</small>}</div>)}</div>
 {result.warnings.map((w,i)=><p key={i} className="t-foot muted">{w}</p>)}
 <details><summary>Diagnóstico detalhado</summary><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:12}}>{diagnosis}</pre><button className="btn btn-ghost-dark" onClick={()=>{void navigator.clipboard?.writeText(diagnosis)}}>Copiar diagnóstico (sem vídeo)</button></details>
 {saved&&<p role="status">Resultado salvo em Evolução neste aparelho.</p>}{synthetic&&<p>Fonte de desenvolvimento: não salva no histórico.</p>}
 {protocol.requiresCalibration&&<button className="btn btn-ghost-dark" onClick={()=>{setResult(null);setError("");setCourse(undefined);setMarks([])}}>Remarcar percurso</button>}
 <Link href="/evolucao" className="btn btn-ghost-dark">Ver evolução</Link></>}
 </section>
}
