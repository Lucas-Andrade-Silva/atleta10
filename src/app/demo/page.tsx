"use client";
import Link from "next/link";
import {ArrowRight,IdentificationCard,ChartLineUp,Sword,Storefront,ShieldCheck} from "@phosphor-icons/react";
import {PageHeading,SectionHeading,Stats,VerificationNote} from "@/components/career/career-ui";
import {Wordmark} from "@/components/ui";
import {useEffect,useRef,useState} from "react";
import ShopPanel from "@/components/shop/shop-panel";
import AvatarEditor from "@/components/avatar/avatar-editor";
import PlayerAvatar from "@/components/avatar/player-avatar";
import CoachDemo from "@/components/voice/coach-demo";
import SyntheticInference from "@/components/synthetic-inference";
import {DEFAULT_AVATAR,DEMO_ITEMS,type Hair,type Loadout,type Slot} from "@/lib/cosmetics";
import type {Measurement} from "@/contracts/attempt";
type DemoData={coins:number;owned:string[];loadout:Loadout;avatar:{skin:string;hair:Hair};rounds:number};
const initial=():DemoData=>({coins:600,owned:[],loadout:{},avatar:DEFAULT_AVATAR,rounds:0});
export default function Demo(){const [data,setData]=useState<DemoData>(initial),[tab,setTab]=useState("career"),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[result,setResult]=useState<{you:Measurement;other:Measurement}|null>(null),[error,setError]=useState(""),[sport,setSport]=useState("volleyball");const guard=useRef(false);
 useEffect(()=>{try{const raw=sessionStorage.getItem("atleta10-demo-cosmetics-v1");if(raw){const d=JSON.parse(raw) as DemoData;if(Number.isInteger(d.coins)&&d.coins>=0&&Array.isArray(d.owned)&&d.loadout&&d.avatar)setData(d)}}catch{}setLoaded(true)},[]);
 useEffect(()=>{if(loaded)try{sessionStorage.setItem("atleta10-demo-cosmetics-v1",JSON.stringify(data))}catch{}},[data,loaded]);
 async function buy(id:string){const item=DEMO_ITEMS.find(i=>i.id===id);if(!item)throw Error("Item indisponível");if(data.owned.includes(id))return;if(data.coins<item.price)throw Error("Saldo insuficiente");setData(d=>d.owned.includes(id)||d.coins<item.price?d:{...d,coins:d.coins-item.price,owned:[...d.owned,id]})}
 async function equip(slot:Slot,id:string|null){const item=DEMO_ITEMS.find(i=>i.id===id&&i.slot===slot);if(id&&(!item||!data.owned.includes(id)))throw Error("Item não adquirido");setData(d=>{const next={...d.loadout};if(item)next[slot]=item;else delete next[slot];return {...d,loadout:next}})}
 async function save(skin:string,hair:Hair){setData(d=>({...d,avatar:{skin,hair}}))}
 async function duel(invalid=false){if(guard.current)return;guard.current=true;setBusy(true);setError("");setResult(null);
 try{const r=await fetch("/api/arena-demo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sport,invalid})});if(!r.ok)throw Error();
 const {you,other,virtualReward}=await r.json() as {you:Measurement;other:Measurement;virtualReward:number};setResult({you,other});if(virtualReward>0)setData(d=>({...d,coins:d.coins+virtualReward,rounds:d.rounds+1}));
 }catch{setError("Não foi possível calcular os cenários sintéticos. Tente novamente.")}finally{guard.current=false;setBusy(false)}}
 return <main className="shell career-demo">
 <header className="topbar"><Wordmark/><Link href="/bem-vindo" className="career-text-link">Entrar no app</Link></header>
 <PageHeading eyebrow="EXPERIÊNCIA DEMONSTRATIVA" title="Demonstração Atleta10" description="Do treino à apresentação esportiva."/>
 <p className="demo-disclaimer"><ShieldCheck size={17}/> Sem login · dados fictícios · sem câmera</p>
 <nav className="demo-navigation" aria-label="Seções da demonstração">{[["career","Carreira"],["arena","Arena"],["shop","Loja"],["avatar","Avatar"],["lab","Motor"],["voice","Voz"]].map(([id,title])=><button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{title}</button>)}</nav>
 {tab==="career"&&<section aria-label="Carreira demonstrativa">
 <div className="career-home-hero"><p className="career-kicker">JORNADA DO ATLETA</p><h1>Treine para ser visto.</h1><p>Construa um histórico esportivo e prepare sua apresentação para treinadores e clubes. A visibilidade depende de resultados confiáveis e da sua iniciativa.</p><button className="career-action career-action-primary" onClick={()=>setTab("arena")}>Experimentar um desafio <ArrowRight size={19}/></button></div>
 <SectionHeading title="Sua evolução demonstrativa" description="Resultados artificiais, separados de desempenho humano."/>
 <Stats items={[{value:data.rounds,label:"Duelos sintéticos válidos"},{value:result?.you.status==="accepted"&&result.you.value!==null?result.you.value.toLocaleString("pt-BR")+" cm":"—",label:"Última marca sintética"}]}/>
 <section className="portfolio-sheet"><div className="portfolio-identity"><div className="demo-portfolio-icon"><IdentificationCard size={32}/></div><div><p className="career-kicker">EXEMPLO FICTÍCIO · PRIVADO</p><h2>Portfólio esportivo</h2><p>Atleta demonstração · Vôlei e basquete</p></div></div><p className="career-description">Apresente modalidade, posição e melhores resultados registrados. Sem certificados ou seleção automática de clubes.</p><div className="portfolio-mark"><span>Resultados reais verificados</span><strong>—</strong></div><small>Este exemplo não divulga dados e não inclui notas inventadas.</small></section>
 <SectionHeading title="Explore a experiência" description="Competição e personalização ajudam a manter a rotina de treino."/>
 <button className="career-link demo-link" onClick={()=>setTab("arena")}><span className="career-link-icon"><Sword size={23}/></span><span><strong>Arena</strong><small>Desafios sintéticos e recompensas fictícias</small></span><ArrowRight size={18}/></button>
 <button className="career-link demo-link" onClick={()=>setTab("lab")}><span className="career-link-icon"><ChartLineUp size={23}/></span><span><strong>Como medimos</strong><small>Inferência experimental por vídeo</small></span><ArrowRight size={18}/></button>
 </section>}
 {tab==="arena"&&<section><div className="career-feature"><p className="career-kicker">ARENA · TESTE SINTÉTICO</p><h2>Desafie uma lenda fictícia.</h2><p>O servidor recalcula dois cenários conhecidos de salto. Nenhuma medida ou pontuação real é atribuída.</p></div><label className="game-filter">Modalidade<select value={sport} onChange={e=>{setSport(e.target.value);setResult(null)}}><option value="volleyball">Vôlei · bloqueio</option><option value="basketball">Basquete · rebote</option></select></label>
 <div className="demo-versus"><div><PlayerAvatar {...data.avatar} loadout={data.loadout} size={115}/><b>Você (demo)</b><strong>{result?.you.value?.toLocaleString("pt-BR")??"—"} <small>cm</small></strong></div><span className="demo-vs">VS</span><div><PlayerAvatar skin="#8D5A3B" hair="curly" size={115}/><b>Lenda fictícia</b><strong>{result?.other.value?.toLocaleString("pt-BR")??"—"} <small>cm</small></strong></div></div>
 <button className="career-action career-action-primary" disabled={busy} onClick={()=>void duel()}>{busy?"Calculando...":"Executar duelo sintético"}</button>
 {result&&<section className="demo-result" role="status"><p className="career-kicker">RESULTADO DA SIMULAÇÃO</p><h2>{result.you.status!=="accepted"||result.other.status!=="accepted"?"Partida inconclusiva":(result.you.value??0)>(result.other.value??0)?"Vitória sintética":result.you.value===result.other.value?"Empate sintético":"Derrota sintética"}</h2><p>Você: {result.you.value?.toLocaleString("pt-BR")??"Rejeitado"} cm · Lenda: {result.other.value?.toLocaleString("pt-BR")??"Rejeitado"} cm</p><p>Saldo de demonstração: {data.coins} moedas.</p><button className="career-action career-action-secondary" onClick={()=>setTab("shop")}>Ir à loja <ArrowRight size={18}/></button><button className="career-text-link" onClick={()=>setTab("career")}>Ver minha evolução demonstrativa</button></section>}
 {sport==="volleyball"&&<button className="career-text-link" disabled={busy} onClick={()=>void duel(true)}>Testar tentativa inválida</button>}
 </section>}
 {tab==="shop"&&<><SectionHeading title="Loja" description="Cosméticos fictícios, sem vantagem esportiva."/><ShopPanel items={DEMO_ITEMS} owned={data.owned} loadout={data.loadout} balance={data.coins} buy={buy} equip={equip}/></>}
 {tab==="avatar"&&<><SectionHeading title="Meu avatar" description="Personagem do jogo, separado do portfólio."/><AvatarEditor avatar={data.avatar} loadout={data.loadout} items={DEMO_ITEMS} owned={data.owned} save={save} equip={equip}/></>}
 {tab==="voice"&&<><SectionHeading title="Treinador por voz" description="Orientação contextual da gravação, com eventos sintéticos."/><CoachDemo/></>}
 {tab==="lab"&&<><SectionHeading title="Tecnologia de medição" description="Teste de inferência real do modelo sobre um clipe sintético."/><VerificationNote>Detectar a pose não equivale a uma medida esportiva aprovada.</VerificationNote><SyntheticInference/></>}
 {error&&<p role="alert">{error}</p>}<footer className="demo-footer"><p>Dados e moedas fictícios, isolados das contas reais.</p><button className="career-text-link" disabled={busy} onClick={()=>{setData(initial());setResult(null)}}>Reiniciar demonstração</button></footer></main>
}
