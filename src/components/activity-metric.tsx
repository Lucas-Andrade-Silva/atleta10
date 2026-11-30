"use client";
import {useEffect,useRef,useState} from "react";
import {useAuth} from "@/lib/auth";
import {decodeClip,inferBuffered} from "@/engine/pose/frame-buffer";
import {scoreActivity,QUALITY_HELP} from "@/engine/protocols/activity-score.mjs";
import {pilotCoins,PILOT_PASS} from "@/engine/protocols/practice-economy.mjs";
import {savePractice,syncPractice,practiceError,type PracticeRecord} from "@/lib/practice-history";
import type {Measurement} from "@/contracts/attempt";
import type {Exercise} from "@/lib/catalog";
import Link from "next/link";
type Result={exerciseId:string;measurement:Measurement;score:number|null;scoreVersion:string;rankingEligible:false;coinsAwarded:0};
const help=QUALITY_HELP as Record<string,string>;
export default function ActivityMetric({exercise,clipUrl,synthetic=false}:{exercise:Exercise;clipUrl:string;synthetic?:boolean}){
 const {session}=useAuth();const [result,setResult]=useState<Result|null>(null),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[saved,setSaved]=useState(false),[error,setError]=useState(""),[record,setRecord]=useState<PracticeRecord|null>(null),[syncing,setSyncing]=useState(false),[synced,setSynced]=useState(false);
 const decoder=useRef<HTMLVideoElement>(null),abort=useRef<AbortController|null>(null),attempt=useRef("");
 useEffect(()=>{const stop=()=>{if(document.hidden)abort.current?.abort()};document.addEventListener("visibilitychange",stop);return()=>{document.removeEventListener("visibilitychange",stop);abort.current?.abort()}},[]);
 async function analyze(){
 if(abort.current||!decoder.current)return;const ctrl=new AbortController();abort.current=ctrl;setBusy(true);setResult(null);setError("");setStatus("Lendo quadros do vídeo…");
 const v=decoder.current;
 try{v.pause();if(v.currentTime>0)v.currentTime=0;const pixels=await decodeClip(v,ctrl.signal,320);if(ctrl.signal.aborted)return;setStatus("Analisando postura…");const {frames}=await inferBuffered(pixels,ctrl.signal,(_,i,total)=>setStatus("Analisando postura · "+i+"/"+total));if(ctrl.signal.aborted)return;const r=scoreActivity(exercise.id,frames) as Result;attempt.current ||=crypto.randomUUID();setResult(r);setStatus("Análise concluída")}
 catch(e){setError(ctrl.signal.aborted?"Análise cancelada.": "Não foi possível analisar o vídeo ("+(e instanceof Error?e.message:"ERRO") +"). Tente novamente com uma gravação curta.");setStatus("")}
 finally{if(abort.current===ctrl)abort.current=null;setBusy(false)}
 }
 function save(){if(!result||result.score===null||!session?.user.id||synthetic||saved)return;const m=result.measurement;try{const r:PracticeRecord={id:attempt.current,exerciseId:exercise.id,createdAt:new Date().toISOString(),score:result.score,heightCm:m.value!,flightMs:m.diagnostics?.flightDurationMs??null,fps:m.effectiveFps,scoreVersion:result.scoreVersion,algorithmVersion:m.algorithmVersion,rankingEligible:false,source:"authorized_capture"};savePractice(session.user.id,r);setRecord(r);setSaved(true);setError("")}catch(e){setError(practiceError(e instanceof Error?e.message:"INVALID_PRACTICE"))}}
 async function sync(){if(!record||!session||syncing)return;setSyncing(true);setError("");try{await syncPractice(session.user.id,session.access_token,record);setSynced(true)}catch(e){setError(practiceError(e instanceof Error?e.message:"PILOT_SYNC_UNAVAILABLE"))}finally{setSyncing(false)}}
 const m=result?.measurement;
 return <section className="activity-metric" aria-label="Resultado da atividade"><h3 className="t-title2">Avaliação do salto</h3><p className="t-foot muted">Experimental · processamento no aparelho. Sem envio de vídeo ou landmarks. A pontuação vale apenas moedas de teste e progressão do piloto; nunca o ranking ou saldo competitivo.</p><video ref={decoder} src={clipUrl} muted playsInline preload="auto" aria-hidden style={{position:"absolute",width:1,height:1,opacity:0,pointerEvents:"none"}}/>
 {!result&&!busy&&<button className="btn btn-lime" onClick={()=>void analyze()}>Calcular métricas e nota</button>}{busy&&<><p role="status">{status}</p><button className="btn btn-ghost-dark" onClick={()=>abort.current?.abort()}>Cancelar análise</button></>}
 {result&&m&&<><div className="activity-metric-grid"><div><small>Nota de treino</small><b data-testid="practice-score">{result.score===null?"—":result.score+" pts"}</b></div><div><small>Altura estimada</small><b>{m.value===null?"—":m.value.toFixed(1)+" cm"}</b></div><div><small>Tempo de voo</small><b>{m.diagnostics?Math.round(m.diagnostics.flightDurationMs)+" ms":"—"}</b></div><div><small>Taxa de quadros</small><b>{m.effectiveFps===null?"—":m.effectiveFps+" fps"}</b></div></div>
 <p className="t-foot muted">Nota provisória: 2 pontos por centímetro, arredondados, máximo 200. Não é uma escala validada de habilidade. {m.diagnostics&&"Intervalo de amostragem: "+m.diagnostics.timingBracketCm.join("–")+" cm (não é intervalo de confiança)."}</p>
 {result.score===null?<p className="notice error" role="status">Sem nota: {m.qualityFlags.map(f=>help[f]).filter(Boolean).join(" ")||"A qualidade do movimento não permite atribuir uma nota."} Grave novamente, com um único salto.</p>:<p role="status">Resultado experimental calculado. Compare somente tentativas no mesmo exercício e com a mesma configuração de câmera.</p>}
 {synthetic&&<p className="notice">Fonte de teste: não será registrada no histórico do atleta.</p>}
 {result.score!==null&&!synthetic&&<button className="btn btn-lime" onClick={save} disabled={saved||!session}>{saved?"Atividade salva neste aparelho":"Salvar atividade experimental"}</button>}{saved&&record&&<><p role="status">{record.score>=PILOT_PASS?"Meta experimental atingida · +"+pilotCoins(record)+" moedas de teste":"Atividade registrada · meta experimental de 40 pontos não atingida"}</p><p className="t-foot muted">Opcional: sincronize apenas altura, tempo de voo, FPS, exercício e nota derivada com sua conta. Vídeo e landmarks ficam no aparelho.</p><button className="btn btn-ghost-dark" disabled={syncing||synced} onClick={()=>void sync()}>{synced?"Sincronizado na conta":syncing?"Sincronizando…":"Sincronizar com minha conta"}</button><Link className="btn btn-ghost-dark" href="/treino-piloto">Ver progresso e moedas de teste</Link><Link className="btn btn-ghost-dark" href="/evolucao">Ver minha evolução</Link></>}</>}
 {error&&<p className="notice error" role="alert">{error}</p>}</section>
}
