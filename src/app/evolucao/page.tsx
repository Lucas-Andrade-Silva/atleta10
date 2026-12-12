"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {trainingHistory,clearTraining,TRAINING_CHANGED,type TrainingRecord} from "@/lib/training-history";
import { CheckCircle, XCircle, CoinVertical } from "@phosphor-icons/react";
import Gate from "@/components/gate";
import { ClipFrame, MediaOrArt } from "@/components/exercise-media";
import { CLIPS, clipFor } from "@/lib/clips";
import { AppShell, Coins } from "@/components/ui";
import { SPORT_LABEL, findExercise } from "@/lib/catalog";
import { practiceDays, useAuth, type Profile } from "@/lib/auth";

// Aba de evolução: resume quantas tentativas o atleta fez, quantas foram aprovadas e em quantos
// dias ele treinou, e lista cada tentativa com a nota, o resultado e as moedas ganhas.
function Evolution({ profile }: { profile: Profile }) {
  const { activities } = useAuth();
  const [training,setTraining]=useState<TrainingRecord[]>([]);
  useEffect(()=>{const read=()=>setTraining(trainingHistory(profile.id));read();window.addEventListener(TRAINING_CHANGED,read);window.addEventListener("storage",read);return()=>{window.removeEventListener(TRAINING_CHANGED,read);window.removeEventListener("storage",read)}},[profile.id]);
  const days = practiceDays(activities);
  // Aprovada é a tentativa que alcançou a nota mínima do exercício.
  const passed = activities.filter(a => a.passed).length;

  return (
    <AppShell>
      <header className="topbar">
        <h1 className="t-large">Evolução</h1>
        <Coins value={profile.coins} />
      </header>

      <div className="quick" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginTop: 8 }}>
        <div><b>{activities.length}</b><span>atividades oficiais</span></div>
        <div><b>{passed}</b><span>aprovadas</span></div>
        <div><b>{days.size}</b><span>dias treinados</span></div>
      </div>

      {training.length>0&&<section className="training-history"><h2 className="t-title2">Resultados dos meus treinos</h2><p className="t-foot muted">{training.length} análises experimentais salvas neste aparelho, separadas do ranking. As notas da versão atual podem liberar níveis de prática.</p>{training.map(a=><details key={a.id} className="training-history-entry"><summary><b>{findExercise(a.exerciseId)?.title??a.exerciseId}</b> · {a.result.score===null?"Parcial":a.result.score+" pts"} · {new Date(a.createdAt).toLocaleDateString("pt-BR")}</summary>{a.result.metrics.map(m=><p key={m.id}>{m.label}: <b>{m.value===null?"Não observado":m.value+" "+m.unit}</b></p>)}{a.result.warnings.map((w,i)=><p className="muted" key={i}>{w}</p>)}</details>)}<button className="btn btn-ghost" onClick={()=>{if(window.confirm("Apagar análises locais deste aparelho?")){clearTraining(profile.id);setTraining([])}}}>Limpar análises locais</button></section>}
      {!activities.length && training.length===0 ? (
        <section className="empty">
          <div className="empty-art"><ClipFrame clip={CLIPS["b-drible-alternado"]} alt="Atleta driblando" /></div>
          <h2>Sua história começa no primeiro treino</h2>
          <p>As análises de prática aparecem aqui neste aparelho. As atividades oficiais e suas recompensas são registradas separadamente.</p>
          <Link href="/treinos" className="btn btn-primary">Ver treinos</Link>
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
