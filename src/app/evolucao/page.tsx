"use client";
import Link from "next/link";
import { CheckCircle, XCircle, CoinVertical } from "@phosphor-icons/react";
import Gate from "@/components/gate";
import {PageHeading,Stats,SectionHeading,VerificationNote} from "@/components/career/career-ui";
import { ClipFrame, MediaOrArt } from "@/components/exercise-media";
import { CLIPS, clipFor } from "@/lib/clips";
import { AppShell, Coins } from "@/components/ui";
import { SPORT_LABEL, findExercise } from "@/lib/catalog";
import { practiceDays, useAuth, type Profile } from "@/lib/auth";

function Evolution({ profile }: { profile: Profile }) {
  const { activities } = useAuth();
  const days = practiceDays(activities);
  const passed = activities.filter(a => a.passed).length;

  return (
    <AppShell>
      <PageHeading eyebrow="DESEMPENHO" title="Sua evolução" description="Acompanhe a consistência e os resultados registrados no seu histórico."/>
      <Stats items={[{value:activities.length,label:"Atividades"},{value:passed,label:"Aprovações"},{value:days.size,label:"Dias registrados"}]}/>
      <Link href="/portfolio" className="career-action career-action-secondary">Preparar apresentação esportiva →</Link>
      <SectionHeading title="Histórico de treinos" description="Resultados registrados, não certificações de desempenho."/>
      {!activities.length ? (
        <section className="empty">
          <div className="empty-art"><ClipFrame clip={CLIPS["b-drible-alternado"]} alt="Atleta driblando" /></div>
          <h2>Sua história começa no primeiro treino</h2>
          <p>As atividades aprovadas pelo sistema aparecerão aqui. As análises locais experimentais não geram registros verificados.</p>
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
