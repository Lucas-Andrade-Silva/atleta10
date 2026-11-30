"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import Gate from "@/components/gate";
import {PageHeading,SectionHeading,CareerLink,VerificationNote} from "@/components/career/career-ui";
import {Ranking,Sword,UsersThree} from "@phosphor-icons/react";import {AppShell} from "@/components/ui";
import {arenaEnter,arenaHistory,ARENA_LABELS} from "@/lib/arena";
import type {ArenaSport,ArenaHistory} from "@/contracts/duel";
import {useAuth} from "@/lib/auth";
export default function ArenaPage(){const router=useRouter(),{profile}=useAuth();const [sport,setSport]=useState<ArenaSport>("volleyball"),[code,setCode]=useState(""),[busy,setBusy]=useState(false),[err,setErr]=useState(""),[history,setHistory]=useState<ArenaHistory[]>([]);
 useEffect(()=>{if(profile)void arenaHistory().then(setHistory).catch(()=>setErr("Arena indisponível. Confira as migrações."))},[profile?.id]);
 async function enter(match:boolean,join:boolean){if(busy)return;setBusy(true);setErr("");try{const id=await arenaEnter(sport,join?code.trim():null,match);router.push("/arena/"+id)}catch{setErr("Não foi possível entrar. Confira o convite ou tente novamente.")}finally{setBusy(false)}}
 return <Gate>{()=> <AppShell>
 <PageHeading eyebrow="COMPETIÇÃO" title="Teste seus limites" description="Compare desafios com amigos e acompanhe sua classificação no aplicativo."/>
 <CareerLink href="/ranking" title="Ligas e ranking" description="Classificação por progresso acumulado" icon={<Ranking size={25}/>}/>
 <section className="career-feature arena-feature"><p className="career-kicker">ARENA 1 × 1 · MODO DE TESTE</p><h2>Desafie outro atleta.</h2><p>Experimente uma sala sincronizada. Os resultados são sintéticos e não representam sua habilidade esportiva.</p><label className="arena-sport-label">Escolha a modalidade<select className="game-input" value={sport} onChange={e=>setSport(e.target.value as ArenaSport)}><option value="volleyball">Vôlei · Bloqueio</option><option value="basketball">Basquete · Rebote</option></select></label><button className="career-action career-action-primary" disabled={busy} onClick={()=>void enter(false,false)}><Sword size={21}/> Criar duelo privado</button><button className="career-action career-action-secondary" disabled={busy} onClick={()=>void enter(true,false)}>Encontrar parceiro de teste</button></section>
 <details className="career-details"><summary>Tenho um código de convite</summary><div className="career-panel"><label htmlFor="arena-code">Código da sala</label><input id="arena-code" className="game-input" value={code} onChange={e=>setCode(e.target.value)} placeholder="Cole o código completo" maxLength={36}/><button className="career-action career-action-primary" disabled={busy||!code.trim()} onClick={()=>void enter(false,true)}>Entrar por código</button></div></details>
 {err&&<p role="alert" className="error-text">{err}</p>}
 <VerificationNote>Treinos reais competitivos e recompensas dependem de validação do motor. Nenhuma partida sintética gera ranking esportivo real.</VerificationNote>
 <SectionHeading title="Suas partidas" description="Histórico e retorno às salas."/>
 {history.length===0?<p className="career-empty">Nenhuma partida registrada ainda.</p>:<div className="career-list">{history.map(h=><CareerLink key={h.id} href={"/arena/"+h.id} title={h.sport==="volleyball"?"Bloqueio":"Rebote"} description={ARENA_LABELS[h.state]+" · "+new Date(h.created_at).toLocaleDateString("pt-BR")} icon={<UsersThree size={23}/>}/>)}</div>}
 <Link className="career-text-link" href="/demo">Ver demonstração sem conta</Link>
 </AppShell>}</Gate>
}
