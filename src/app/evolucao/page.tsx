"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {pilotSummary} from "@/engine/protocols/practice-economy.mjs";
import {readPractice,clearPractice,type PracticeRecord} from "@/lib/practice-history";
import { CheckCircle, XCircle, CoinVertical } from "@phosphor-icons/react";
import Gate from "@/components/gate";
import { ClipFrame, MediaOrArt } from "@/components/exercise-media";
import { CLIPS, clipFor } from "@/lib/clips";
import { AppShell, Coins } from "@/components/ui";
import { SPORT_LABEL, findExercise } from "@/lib/catalog";
import { practiceDays, useAuth, type Profile } from "@/lib/auth";

function Evolution({ profile }: { profile: Profile }) {
  const { activities } = useAuth();
  const [practice,setPractice]=useState<PracticeRecord[]>([]);
  useEffect(()=>{setPractice(readPractice(profile.id))},[profile.id]);
  const days = practiceDays(activities);
  const passed = activities.filter(a => a.passed).length;

  return (
    <AppShell>
      <header className="topbar">
        <h1 className="t-large">Evolução</h1>
        <Coins value={profile.coins} />
      </header>

      <div className="quick" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginTop: 8 }}>
        <div><b>{activities.length}</b><span>atividades</span></div>
        <div><b>{passed}</b><span>aprovadas</span></div>
        <div><b>{days.size}</b><span>dias treinados</span></div>
      </div>

      <Link href="/treino-piloto" className="btn btn-primary" style={{marginTop:12}}>Treino piloto · {pilotSummary(practice).coins} moedas de teste</Link>
      {practice.length>0&&<section className="practice-history"><h2 className="t-title2">Treinos experimentais</h2><p className="t-foot muted">Histórico pessoal neste aparelho · moedas de teste, sem ranking competitivo.</p>{practice.map(a=><Link key={a.id} href={`/exercicio/${a.exerciseId}`} className="activity"><span><b>{findExercise(a.exerciseId)?.title??a.exerciseId}</b><small className="t-foot muted" style={{display:"block"}}>{new Date(a.createdAt).toLocaleString("pt-BR")} · {a.heightCm.toFixed(1)} cm</small></span><span/><b>{a.score} pts</b></Link>)}<button className="btn btn-ghost" onClick={()=>{if(window.confirm("Apagar seus treinos experimentais deste aparelho?")){clearPractice(profile.id);setPractice([])}}}>Limpar histórico experimental</button></section>}
      {!activities.length ? (
        <section className="empty">
          <div className="empty-art"><ClipFrame clip={CLIPS["b-drible-alternado"]} alt="Atleta driblando" /></div>
          <h2>Seu histórico competitivo</h2>
          <p>Atividades verificadas, aprovações e moedas aparecem aqui. Os resultados experimentais são separados.</p>
          <Link href="/" className="btn btn-primary">Ver treinos</Link>
        </section>
      ) : (
        <section style={{ marginTop: 16 }}>
          {activities.map(a => {
            const e = findExercise(a.exercise_id);
            const date = new Date(a.created_at);
            return (
              <Link key={a.id} href={`/exercicio/${a.exercise_id}`} className="activity">
                <span className="activity-thumb">{e && <MediaOrArt clip={clipFor(e.id)} groupId={e.group} motion={e.motion} />}</span>
                <span>
                  <span className="t-headline" style={{ display: "block" }}>{e?.title ?? a.exercise_id}</span>
                  <span className="t-foot muted">
                    {e ? SPORT_LABEL[e.sport] + " · " : ""}
                    {date.toLocaleDateString("pt-BR", { day: "numeric", month: "short" })} às {date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </span>
                <span style={{ textAlign: "right" }}>
                  <span className="t-headline row" style={{ gap: 4, justifyContent: "flex-end" }}>
                    {a.passed ? <CheckCircle size={18} weight="fill" className="lilac" aria-label="Passou" /> : <XCircle size={18} weight="fill" style={{ color: "var(--danger)" }} aria-label="Não passou" />}
                    {Number(a.score)} pts
                  </span>
                  {a.coins_awarded > 0 && <span className="t-foot muted row" style={{ gap: 3, justifyContent: "flex-end" }}><CoinVertical size={13} weight="fill" />+{a.coins_awarded}</span>}
                </span>
              </Link>
            );
          })}
        </section>
      )}
    </AppShell>
  );
}

export default function Page() {
  return <Gate>{profile => <Evolution profile={profile} />}</Gate>;
}
