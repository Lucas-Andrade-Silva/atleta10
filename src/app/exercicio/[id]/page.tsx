"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CaretLeft, Play, Pause, Lightning, LockSimple } from "@phosphor-icons/react";
import Gate from "@/components/gate";
import { LegendBust } from "@/components/legend-bust";
import { legendOf } from "@/lib/legends";
import { MediaOrArt } from "@/components/exercise-media";
import { ClipCredit, YouTubeClip, type ClipHandle } from "@/components/youtube-clip";
import { clipFor } from "@/lib/clips";
import { Avatar, Coins, initials } from "@/components/ui";
import {
  ATTEMPTS_PER_DAY, MISSION_BONUS, NEEDS_LABEL, SPORT_LABEL, bestScores, findExercise, findGroup, isUnlocked, prerequisiteOf,
} from "@/lib/catalog";
import { attemptsToday, useAuth } from "@/lib/auth";

export default function ExercisePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { activities } = useAuth();
  const exercise = findExercise(id);
  const [playing, setPlaying] = useState(true);
  const [mission, setMission] = useState(false);
  const video = useRef<ClipHandle>(null);
  const toggle = () => {
    if (playing) video.current?.pause(); else video.current?.play();
  };
  useEffect(() => { setMission(new URLSearchParams(window.location.search).get("missao") === "1"); }, []);

  if (!exercise) {
    return <main className="dark"><div className="dark-shell"><p className="muted">Exercício não encontrado.</p><Link className="link-btn" href="/">Voltar</Link></div></main>;
  }
  const group = findGroup(exercise.group);
  const clip = clipFor(exercise.id);
  const reward = mission ? Math.round(exercise.coins * MISSION_BONUS) : exercise.coins;
  const used = attemptsToday(activities, exercise.id);
  const scores = bestScores(activities);
  const best = scores[exercise.id] ?? 0;
  const unlocked = isUnlocked(exercise, scores);
  const prev = prerequisiteOf(exercise);
  const guided = exercise.needs === "guided";

  return (
    <Gate>{profile => (
      <div className="dark">
        <main className="dark-shell">
          <section className="ex-hero">
            <MediaOrArt clip={clip} groupId={exercise.group} motion={exercise.motion} alt={exercise.title} align="right" />
            <div className="ex-hero-top">
              <button className="icon-btn" onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))} aria-label="Voltar">
                <CaretLeft size={22} weight="bold" />
              </button>
              <Coins value={profile.coins} dark />
            </div>
            <div className="ex-hero-text">
              <p className="ex-kicker">
                {mission && <><Lightning size={12} weight="fill" /> Missão do dia · </>}
                {SPORT_LABEL[exercise.sport]} · {group?.title} · Nível {exercise.level}
              </p>
              <h1 className="ex-title">{exercise.title}</h1>
              <p className="ex-meta">{exercise.minutes} min · +{reward} moedas{mission ? " (bônus da missão)" : ""}</p>
            </div>
          </section>

          <p className="ex-summary">{exercise.summary}</p>
          <ol className="ex-steps">{exercise.steps.map(s => <li key={s}>{s}</li>)}</ol>

          {clip && (
            <>
              <div className="player">
                <YouTubeClip ref={video} clip={clip} label={`Demonstração: ${exercise.title}`} onPlaying={setPlaying} />
                <span className="player-badge">Demonstração</span>
                <button className="icon-btn player-ctrl" onClick={toggle} aria-label={playing ? "Pausar demonstração" : "Tocar demonstração"}>
                  {playing ? <Pause size={20} weight="fill" /> : <Play size={20} weight="fill" />}
                </button>
              </div>
              <ClipCredit clip={clip} />
            </>
          )}

          {!unlocked && prev && (
            <div className="locked-banner" role="status">
              <LockSimple size={20} weight="fill" style={{ flex: "none", marginTop: 1 }} />
              <span>Este é o nível {exercise.level} da trilha. Faça <b>{prev.unlockScore} pontos</b> em{" "}
                <Link href={`/exercicio/${prev.id}`}>{prev.title}</Link> para liberar a gravação e o envio de vídeo.</span>
            </div>
          )}

          {!unlocked ? (
            <button className="btn start is-locked" disabled aria-describedby="start-note" aria-label="Iniciar, bloqueado">
              <LockSimple size={22} weight="fill" /> Bloqueado
            </button>
          ) : (
            guided ? (
              <button className="btn btn-lime start" disabled aria-describedby="start-note">
                <Play size={22} weight="fill" /> Treino guiado
              </button>
            ) : (
              <Link className="btn btn-lime start" href={`/gravar/${exercise.id}`} aria-describedby="start-note">
                <Play size={22} weight="fill" /> Iniciar
              </Link>
            )
          )}
          <p className="start-note" id="start-note">
            {guided
              ? "Treino guiado: siga os passos, sem nota automática."
              : <>{NEEDS_LABEL[exercise.needs]}: {exercise.measures.toLowerCase()}. A câmera confere a posição antes de gravar; a nota automática chega na próxima versão.</>}
          </p>

          <div className="rules">
            <div className="rule"><b>{exercise.minScore}</b><span>mínimo para valer</span></div>
            <div className="rule"><b>{Math.max(0, ATTEMPTS_PER_DAY - used)}/{ATTEMPTS_PER_DAY}</b><span>tentativas hoje</span></div>
            <div className="rule"><b style={{ color: "var(--lime)" }}>+{reward}</b><span>moedas ao passar</span></div>
          </div>

          <section className="battle" aria-label="Desafio de pontuação">
            <p className="ex-kicker" style={{ marginTop: 0 }}>Desafio</p>
            <h2 className="t-title2" style={{ marginTop: 4 }}>Supere {group ? group.coach.name : "a marca Atleta10"}</h2>
            <div className="battle-row">
              <div>
                <div className="battle-face coach" aria-hidden>
                  {group ? <LegendBust coach={group.coach} size={76} bg={false} mood="grin" /> : <img src="/brand/icon-192.png" alt="" />}
                </div>
                <div className="battle-name">{group ? group.coach.name : "Referência"}</div>
                {group && <div className="battle-nick">{legendOf(group.id)?.nickname}</div>}
                <div className="battle-score">{exercise.referenceScore}</div>
              </div>
              <span className="battle-vs">VS</span>
              <div>
                <div className="battle-face you" aria-hidden>
                  {profile.avatar_path
                    ? <Avatar name={profile.display_name} path={profile.avatar_path} version={profile.updated_at} size={76} />
                    : initials(profile.display_name)}
                </div>
                <div className="battle-name">Você</div>
                <div className="battle-score">{best}</div>
              </div>
            </div>
            <p>{group ? `${group.coach.name}, ${legendOf(group.id)?.nickname}, é um personagem fictício do Atleta10 (${legendOf(group.id)?.feat.toLowerCase()}); ` : ""}a referência é uma meta do Atleta10 para este exercício, não a marca de um atleta real. Abaixo de {exercise.minScore} pontos a tentativa não vale e você pode refazer, até {ATTEMPTS_PER_DAY} vezes por dia. Com {exercise.unlockScore} pontos você libera o próximo nível.</p>
          </section>
        </main>
      </div>
    )}</Gate>
  );
}
