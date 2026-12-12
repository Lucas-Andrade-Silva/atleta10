"use client";
import Link from "next/link";
import { useState } from "react";
import { Lightning, Timer } from "@phosphor-icons/react";
import Gate from "@/components/gate";
import Landing from "@/components/landing";
import { CoachArt } from "@/components/exercise-media";
import { YouTubeClip } from "@/components/youtube-clip";
import { clipFor } from "@/lib/clips";
import { AppShell, Avatar, Coins, Segmented, SectionTitle, Wordmark } from "@/components/ui";
import {
  SPORT_LABEL, categoryPhoto, dailyMission, groupsFor, sportsOf, type Sport,
} from "@/lib/catalog";
import { type Profile } from "@/lib/auth";
import { useTrainingScores } from "@/hooks/use-training-scores";

// Tela inicial: cumprimenta o atleta pelo primeiro nome, mostra a missão do dia e as trilhas do
// esporte escolhido, ordenadas pelo objetivo dele. Quem joga os dois esportes alterna entre eles.
function Home({ profile }: { profile: Profile }) {
  const sports = sportsOf(profile.sport);
  const [sport, setSport] = useState<Sport>(sports[0]);
  // As melhores notas definem quais exercícios estão liberados e entram no sorteio da missão do dia.
  const best = useTrainingScores();
  const mission = dailyMission(profile.id, profile.sport, profile.recording_space ?? undefined, profile.goal ?? undefined, best);
  const missionClip = clipFor(mission.id);
  const firstName = profile.display_name.split(" ")[0] || "atleta";
  const groups = groupsFor(sport, profile.goal ?? undefined);

  return (
    <AppShell>
      <header className="topbar">
        <Wordmark />
        <div className="row">
          <Coins value={profile.coins} />
          <Link href="/perfil" aria-label="Abrir perfil">
            <Avatar name={profile.display_name} path={profile.avatar_path} version={profile.updated_at} size={36} />
          </Link>
        </div>
      </header>

      <section className="home-hello">
        <p className="t-caps">{new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="t-large">Bora treinar,<br /><span>{firstName}.</span></h1>
      </section>

      <Link href={`/exercicio/${mission.id}?missao=1`} className="mission" aria-label={`Missão do dia: ${mission.title}`}>
        {missionClip ? <YouTubeClip clip={missionClip} label={mission.title} /> : <CoachArt groupId={mission.group} motion={mission.motion} align="right" />}
        <span className="mission-num" aria-hidden>{new Date().getDate().toString().padStart(2, "0")}</span>
        <div className="mission-body">
          <span className="mission-tag"><Lightning size={14} weight="fill" /> Missão do dia</span>
          <h2 className="mission-title">{mission.title}</h2>
          <p className="t-foot" style={{ color: "#C7C7CC" }}>{SPORT_LABEL[mission.sport]} · {mission.measures}</p>
          <div className="mission-meta">
            <span className="row" style={{ gap: 4 }}><Timer size={16} /> {mission.minutes} min</span>
            <b>Prática experimental</b>
          </div>
        </div>
      </Link>

      <SectionTitle>Treinos</SectionTitle>
      {sports.length > 1 && (
        <div style={{ marginBottom: 14 }}>
          <Segmented label="Esporte" value={sport} onChange={setSport}
            options={sports.map(s => ({ value: s, label: SPORT_LABEL[s] }))} />
        </div>
      )}
      <div className="groups">
        {groups.map(g => (
          <Link key={g.id} href={`/treinos/${g.id}`} className="group-card">
            <img className="media-fill" src={categoryPhoto(g.id)} alt="" loading="lazy" decoding="async" />
            <h3>{g.title}</h3>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}

// A tela só aparece com o atleta logado e o perfil carregado.
export default function Page() {
  // Quem não entrou vê a apresentação pública do Atleta10 na própria raiz, sem redirecionamento.
  return <Gate anonymous={<Landing />}>{profile => <Home profile={profile} />}</Gate>;
}
