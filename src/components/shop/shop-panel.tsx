"use client";
import {useState} from "react";
import {Coins} from "@/components/ui";
import {SLOT_LABEL,type Item,type Loadout,type Slot} from "@/lib/cosmetics";
export default function ShopPanel({items,owned,loadout,balance,buy,equip}:{items:Item[];owned:string[];loadout:Loadout;balance:number;buy:(id:string)=>Promise<void>;equip:(slot:Slot,id:string|null)=>Promise<void>}){
 const [filter,setFilter]=useState<Slot|"all">("all"),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function run(fn:()=>Promise<void>){if(busy)return;setBusy(true);setError("");try{await fn()}catch(e){setError(e instanceof Error?e.message:"Operação indisponível")}finally{setBusy(false)}}
 return <section><div className="row-between"><h1 className="t-title1">Loja</h1><Coins value={balance}/></div><p className="muted">Personalize seu atleta. Cosméticos não dão vantagem esportiva.</p><label className="game-filter">Categoria <select value={filter} onChange={e=>setFilter(e.target.value as Slot|"all")}><option value="all">Todos os itens</option>{Object.entries(SLOT_LABEL).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 {error&&<p role="alert" className="error-text">{error}</p>}<div className="game-grid">{items.filter(i=>filter==="all"||i.slot===filter).map(i=>{
 const has=owned.includes(i.id),on=loadout[i.slot]?.id===i.id;
 return <article className="game-card" key={i.id}><div className="game-art" style={{background:i.color+"22",color:i.color}}><svg viewBox="0 0 100 70" width="100%" aria-hidden><g fill={i.color} stroke="#252535" strokeWidth="2">{i.slot==="shirt"?<path d="M32 7L7 20 18 41 30 34V64H70V34L82 41 93 20 68 7Q50 25 32 7Z"/>:i.slot==="shorts"?<path d="M20 8H80L90 63H57L50 38 43 63H10Z"/>:i.slot==="shoes"?<path d="M12 40L25 12 49 21 58 37 88 48Q98 54 93 63H9Z"/>:i.slot==="theme"?<rect x="31" y="4" width="38" height="62" rx="8"/>:<path d="M50 4L86 19V48L50 66 14 48V19Z"/>}</g></svg></div><b>{i.name}</b><small>{SLOT_LABEL[i.slot]}</small>{!has&&<Coins value={i.price}/>}<button className="btn btn-lime" disabled={busy||(!has&&balance<i.price)} onClick={()=>void run(()=>has?equip(i.slot,on?null:i.id):buy(i.id))}>{on?"Desequipar":has?"Equipar":balance<i.price?"Saldo insuficiente":"Comprar"}</button></article>
 })}</div></section>
}
