"use client";
import {useEffect,useRef,useState} from "react";
import {decodeClip,inferBuffered} from "@/engine/pose/frame-buffer";
import {evaluateJump} from "@/engine/protocols/jump.mjs";
import type {Measurement,Sport} from "@/contracts/attempt";
export const SUPPORTED_JUMPS=["v-salto-parado","v-bloqueio","b-salto-parado","b-rebote"];
export default function ExperimentalJump({url,sport}:{url:string;sport:Sport}){
 const v=useRef<HTMLVideoElement>(null),job=useRef<AbortController|null>(null);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[result,setResult]=useState<Measurement|null>(null);
 useEffect(()=>()=>job.current?.abort(),[]);
 async function run(){if(job.current||!v.current)return;const abort=new AbortController();job.current=abort;setBusy(true);setMessage("Decodificando vídeo local...");setResult(null);const video=v.current;
 try{video.src=url;video.currentTime=0;const frames=await decodeClip(video,abort.signal,320);setMessage("Executando MediaPipe...");const out=await inferBuffered(frames,abort.signal,(_f,i,n)=>setMessage("Analisando "+i+"/"+n+" quadros"));if(abort.signal.aborted)return;setResult(evaluateJump(out.frames,sport,{source:"authorized_capture"}) as Measurement);setMessage("Análise experimental concluída.")}
 catch{if(!abort.signal.aborted)setMessage("Não foi possível analisar. Grave um único salto em até 5 segundos, com contatos e corpo inteiro visíveis.")}
 finally{video.pause();video.removeAttribute("src");video.load();job.current=null;setBusy(false)}
 }
 return <section className="game-card"><h2 className="t-title2">Análise experimental de salto</h2><p>Somente neste aparelho. Um salto, câmera fixa, pés visíveis antes e depois. Nenhuma moeda, nota de progressão ou ranking será atribuída.</p><video ref={v} muted playsInline hidden/><button className="btn btn-lime" disabled={busy} onClick={()=>void run()}>Analisar vídeo local</button>{busy&&<button className="btn btn-ghost-dark" onClick={()=>{job.current?.abort();setMessage("Cancelado.")}}>Cancelar análise</button>}<p role="status">{message}</p>{result&&<div><b>{result.status==="rejected"?"Tentativa rejeitada":"Estimativa experimental"}</b><h3>{result.value===null?"Sem altura":result.value.toLocaleString("pt-BR")+" cm"}</h3><p>{result.effectiveFps??"—"} FPS observados. Incerteza empírica não disponível.</p><p>{result.qualityFlags.join(" · ")}</p></div>}</section>
}
