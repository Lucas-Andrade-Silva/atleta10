"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import ShopPanel from "@/components/shop/shop-panel";
import AvatarEditor from "@/components/avatar/avatar-editor";
import PlayerAvatar from "@/components/avatar/player-avatar";
import SyntheticInference from "@/components/synthetic-inference";
import {DEFAULT_AVATAR,DEMO_ITEMS,type Hair,type Loadout,type Slot} from "@/lib/cosmetics";
import type {Measurement} from "@/contracts/attempt";
type DemoData={coins:number;owned:string[];loadout:Loadout;avatar:{skin:string;hair:Hair};rounds:number};
const initial=():DemoData=>({coins:600,owned:[],loadout:{},avatar:DEFAULT_AVATAR,rounds:0});
export default function Demo(){const [data,setData]=useState<DemoData>(initial),[tab,setTab]=useState("arena"),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[result,setResult]=useState<{you:Measurement;other:Measurement}|null>(null),[error,setError]=useState(""),[sport,setSport]=useState("volleyball");const guard=useRef(false);
 useEffect(()=>{try{const raw=sessionStorage.getItem("atleta10-demo-cosmetics-v1");if(raw){const d=JSON.parse(raw) as DemoData;if(Number.isInteger(d.coins)&&d.coins>=0&&Array.isArray(d.owned)&&d.loadout&&d.avatar)setData(d)}}catch{}setLoaded(true)},[]);
 useEffect(()=>{if(loaded)try{sessionStorage.setItem("atleta10-demo-cosmetics-v1",JSON.stringify(data))}catch{}},[data,loaded]);
 async function buy(id:string){const item=DEMO_ITEMS.find(i=>i.id===id);if(!item)throw Error("Item indisponível");if(data.owned.includes(id))return;if(data.coins<item.price)throw Error("Saldo insuficiente");setData(d=>d.owned.includes(id)||d.coins<item.price?d:{...d,coins:d.coins-item.price,owned:[...d.owned,id]})}
 async function equip(slot:Slot,id:string|null){const item=DEMO_ITEMS.find(i=>i.id===id&&i.slot===slot);if(id&&(!item||!data.owned.includes(id)))throw Error("Item não adquirido");setData(d=>{const next={...d.loadout};if(item)next[slot]=item;else delete next[slot];return {...d,loadout:next}})}
 async function save(skin:string,hair:Hair){setData(d=>({...d,avatar:{skin,hair}}))}
 async function duel(invalid=false){if(guard.current)return;guard.current=true;setBusy(true);setError("");setResult(null);
 try{const request=async(id:string)=>{const r=await fetch("/api/demo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({fixtureId:id,idempotencyKey:crypto.randomUUID()})});if(!r.ok)throw Error();return (await r.json()).attempt.measurement as Measurement};
 const [you,other]=await Promise.all([request(invalid?"feet-cut":sport==="volleyball"?"block-next":"rebound-next"),request(sport==="volleyball"?"block-base":"rebound-base")]);
 setResult({you,other});if(you.status==="accepted"&&other.status==="accepted"&&you.value!==null&&other.value!==null){setData(d=>({...d,coins:d.coins+(you.value>other.value?45:15),rounds:d.rounds+1}))}
 }catch{setError("Não foi possível calcular os cenários sintéticos. Tente novamente.")}finally{guard.current=false;setBusy(false)}}
 return <main className="shell"><Link href="/bem-vindo">← Atleta10</Link><h1 className="t-title1">Demonstração Atleta10</h1><p className="notice">Sem login · dados e moedas fictícios · sem câmera. Não interfere nas contas ou rankings reais.</p><div className="game-tabs">{[["arena","Arena"],["shop","Loja"],["avatar","Avatar"],["lab","Motor"]].map(([id,title])=><button key={id} className="btn btn-ghost" aria-pressed={tab===id} onClick={()=>setTab(id)}>{title}</button>)}</div>
 {tab==="arena"&&<section><div className="game-arena-hero"><h2>Duelo contra lenda fictícia</h2><p>O servidor recalcula dois cenários conhecidos de salto.</p></div><div className="game-grid"><div className="game-card"><PlayerAvatar {...data.avatar} loadout={data.loadout} size={120}/><b>Você (demo)</b></div><div className="game-card"><PlayerAvatar skin="#8D5A3B" hair="curly" size={120}/><b>Lenda fictícia</b></div></div><label className="game-filter">Modalidade<select value={sport} onChange={e=>{setSport(e.target.value);setResult(null)}}><option value="volleyball">Vôlei · bloqueio</option><option value="basketball">Basquete · rebote</option></select></label><button className="btn btn-lime" disabled={busy} onClick={()=>void duel()}>Executar duelo sintético</button>{sport==="volleyball"&&<button className="btn btn-ghost" disabled={busy} onClick={()=>void duel(true)}>Testar tentativa inválida</button>}{result&&<div className="game-card" role="status"><h2>{result.you.status!=="accepted"||result.other.status!=="accepted"?"Partida inconclusiva":(result.you.value??0)>(result.other.value??0)?"Vitória sintética":result.you.value===result.other.value?"Empate sintético":"Derrota sintética"}</h2><p>Você: {result.you.value?.toLocaleString("pt-BR")??"Rejeitado"} cm · Lenda: {result.other.value?.toLocaleString("pt-BR")??"Rejeitado"} cm</p><p>Saldo de demonstração: {data.coins} moedas.</p><button className="btn btn-ghost" onClick={()=>setTab("shop")}>Ir à loja</button></div>}</section>}
 {tab==="shop"&&<ShopPanel items={DEMO_ITEMS} owned={data.owned} loadout={data.loadout} balance={data.coins} buy={buy} equip={equip}/>}
 {tab==="avatar"&&<AvatarEditor avatar={data.avatar} loadout={data.loadout} items={DEMO_ITEMS} owned={data.owned} save={save} equip={equip}/>}
 {tab==="lab"&&<SyntheticInference/>}{error&&<p role="alert">{error}</p>}<button className="btn btn-ghost" disabled={busy} onClick={()=>{setData(initial());setResult(null)}}>Reiniciar demonstração</button></main>
}
