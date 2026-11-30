"use client";
import {useCallback,useEffect,useRef,useState} from "react";import {useParams} from "next/navigation";import Link from "next/link";
import Gate from "@/components/gate";import {AppShell} from "@/components/ui";import PlayerAvatar from "@/components/avatar/player-avatar";
import {arenaState,ARENA_LABELS} from "@/lib/arena";import {supabase} from "@/lib/supabase";import {useAuth} from "@/lib/auth";import type {ArenaRoom} from "@/contracts/duel";
function Room({id}:{id:string}){
 const [room,setRoom]=useState<ArenaRoom|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[tick,setTick]=useState(Date.now()),[copied,setCopied]=useState(false);
 const offset=useRef(0),inflight=useRef(false),active=useRef(true),seq=useRef(0),latest=useRef(0);
 const reload=useCallback(async(action="read",fixture:string|null=null)=>{
 if(action==="read"&&inflight.current)return;inflight.current=true;const ticket=++seq.current,t0=Date.now();
 if(action!=="read"){setBusy(true);setError("")}
 try{const r=await arenaState(id,action,fixture);if(!active.current||ticket<latest.current)return;latest.current=ticket;offset.current=Date.parse(r.server_now)-(t0+Date.now())/2;setRoom(r);setTick(Date.now());setError("")}
 catch{if(active.current&&ticket>=latest.current)setError("Não foi possível atualizar a partida. Verifique a conexão ou o acesso.")}
 finally{inflight.current=false;if(action!=="read"&&active.current)setBusy(false)}
 },[id]);
 useEffect(()=>{active.current=true;void reload();const sb=supabase();const channel=sb?.channel("arena-"+id).on("postgres_changes",{event:"UPDATE",schema:"public",table:"duels",filter:"id=eq."+id},()=>void reload()).subscribe();const timer=setInterval(()=>void reload(),2000);const clock=setInterval(()=>setTick(Date.now()),250);return()=>{active.current=false;clearInterval(timer);clearInterval(clock);if(channel)void sb?.removeChannel(channel)}},[id,reload]);
 if(!room)return <AppShell><Link href="/arena">Voltar</Link><p role="status">{error||"Carregando sala..."}</p></AppShell>;
 const me=room.players.find(p=>p.is_me),terminal=["finished","cancelled","invalid"].includes(room.state);
 const deadline=room.state==="countdown"?room.starts_at:room.state==="active"?room.ends_at:room.deadline;
 const remain=deadline?Math.max(0,Math.ceil((Date.parse(deadline)-tick-offset.current)/1000)):0;
 const winner=room.players.find(p=>p.id===room.winner_id);
 return <AppShell><Link href="/arena" className="link-btn">← Arena</Link><div className="game-arena-hero"><p className="t-caps">PARTIDA SINTÉTICA · {room.sport==="volleyball"?"BLOQUEIO":"REBOTE"}</p><h1>{ARENA_LABELS[room.state]}</h1>{!terminal&&deadline&&<p className="game-clock" aria-label="Segundos restantes">{remain}s</p>}<p>Sem câmera, nota esportiva real ou recompensa. Cenários de teste conhecidos.</p></div><div className="game-grid">{room.players.map(p=><article className="game-card" key={p.id}><PlayerAvatar skin={p.skin} hair={p.hair} loadout={p.loadout} size={120}/><b>{p.name||"Atleta"}{p.is_me?" (você)":""}</b><span>{p.submitted?"Enviou cenário":p.ready?"Pronto":"Aguardando"}</span>{room.results.filter(r=>r.user_id===p.id).map(r=><strong key={r.user_id}>{r.height_cm===null?"Rejeitado":r.height_cm.toLocaleString("pt-BR")+" cm"}</strong>)}</article>)}{room.players.length===1&&<article className="game-card"><p>Aguardando adversário...</p></article>}</div>
 {room.state==="waiting"&&<div className="game-card">{room.mode==="private"&&<><label htmlFor="room-invite">Convite privado</label><input id="room-invite" className="game-input" readOnly value={room.code}/><button className="btn btn-ghost" onClick={async()=>{try{await navigator.clipboard.writeText(room.code);setCopied(true)}catch{setCopied(false)}}}>{copied?"Copiado":"Copiar convite"}</button></>}<button className="btn btn-lime" disabled={busy||me?.ready} onClick={()=>void reload("ready")}>{me?.ready?"Você está pronto":"Estou pronto"}</button></div>}
 {room.state==="active"&&<p role="status">Janela sincronizada de 20 segundos. Nesta sala de teste não é necessário executar exercício real.</p>}
 {room.state==="processing"&&!me?.submitted&&<div className="game-card"><h2>Escolha uma fixture</h2><p>Cada opção é uma trajetória sintética fixa; isto não compara habilidade real.</p>{(room.sport==="volleyball"?["block-base","block-next","feet-cut"]:["rebound-base","rebound-next"]).map((f,i)=><button key={f} className="btn btn-lime" disabled={busy} onClick={()=>void reload("submit",f)}>{i===0?"Cenário A":i===1?"Cenário B":"Cenário inválido"}</button>)}</div>}
 {room.state==="processing"&&me?.submitted&&<p>Aguardando envio do parceiro...</p>}
 {terminal&&<section className="game-card"><h2>{room.state==="finished"?winner?"Vitória sintética: "+(winner.name||"Atleta"):"Empate sintético":room.state==="invalid"?"Sem resultado válido":"Cancelada"}</h2><p>Nenhuma moeda ou classificação real foi alterada.</p><Link href="/arena" className="btn btn-lime">Voltar à Arena</Link></section>}
 {!terminal&&<button className="btn btn-ghost" disabled={busy} onClick={()=>void reload("cancel")}>Cancelar partida</button>}{error&&<p role="alert">{error}</p>}</AppShell>
}
export default function ArenaRoomPage(){const {id}=useParams<{id:string}>();const {session}=useAuth();return <Gate>{()=> <Room key={(session?.user.id??"")+id} id={id}/>}</Gate>}
