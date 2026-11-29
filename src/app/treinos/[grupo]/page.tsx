"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CaretLeft, CoinVertical, Timer, House, CourtBasketball, LockSimple } from "@phosphor-icons/react";
import Gate from "@/components/gate";
import { LegendBust } from "@/components/legend-bust";
import { legendOf } from "@/lib/legends";
import { MediaOrArt } from "@/components/exercise-media";
import { clipFor } from "@/lib/clips";
import { Coins, TabBar } from "@/components/ui";
import { SPORT_LABEL, bestScores, exercisesOf, findGroup, isUnlocked, prerequisiteOf } from "@/lib/catalog";
import { useAuth } from "@/lib/auth";

export default function GroupPage() {
  const { grupo } = useParams<{ grupo: string }>();
  const { activities } = useAuth();
  const group = findGroup(grupo);
  const best = bestScores(activities);
  const list = group ? exercisesOf(group.id) : [];
  const open = list.filter(e => isUnlocked(e, best)).length;
  return (
    <Gate>{profile => (
      <div className="dark">
        <main className="dark-shell">
          <header className="topbar">
            <Link href="/" className="icon-btn" aria-label="Voltar aos treinos"><CaretLeft size={22} weight="bold" /></Link>
            <Coins value={profile.coins} dark />
          </header>
          {!group ? <p className="muted">Trilha não encontrada.</p> : (
            <>
              <section className="group-hero">
                <p className="ex-kicker">{SPORT_LABEL[group.sport]} · {list.length} níveis</p>
                <h1 className="t-large">{group.title}</h1>
                <p className="muted" style={{ marginTop: 6 }}>{group.tagline}</p>
                <div className="track-progress" role="progressbar" aria-label="Níveis liberados"
                  aria-valuemin={0} aria-valuemax={list.length} aria-valuenow={open}>
                  <i style={{ width: `${(open / Math.max(1, list.length)) * 100}%` }} />
                </div>
                <p className="t-foot muted" style={{ marginTop: 6 }}>{open} de {list.length} níveis liberados</p>
              </section>

              <div className="coach-row">
                <div className="coach-face" aria-hidden><LegendBust coach={group.coach} size={64} bg={false} /></div>
                <div>
                  <b>{group.coach.name}, {legendOf(group.id)?.nickname ?? group.coach.role}</b>
                  <span>{legendOf(group.id)?.story} <i>Personagem fictício do Atleta10.</i></span>
                </div>
              </div>

              <div className="ex-list">
                {list.map(e => {
                  const unlocked = isUnlocked(e, best);
                  const prev = prerequisiteOf(e);
                  return (
                    <Link key={e.id} href={`/exercicio/${e.id}`} className={`ex-card${unlocked ? "" : " locked"}`}
                      aria-label={`Nível ${e.level}: ${e.title}${unlocked ? "" : ", bloqueado"}`}>
                      <div className="ex-thumb">
                        <MediaOrArt clip={clipFor(e.id)} groupId={group.id} motion={e.motion} />
                        {!unlocked && <span className="lock-badge" aria-hidden><LockSimple size={30} weight="fill" /></span>}
                      </div>
                      <div>
                        <span className="level-chip">Nível {e.level}</span>
                        <h3>{e.title}</h3>
                        <p>{e.summary}</p>
                        {unlocked ? (
                          <div className="ex-tags">
                            <span><Timer size={13} /> {e.minutes} min</span>
                            <span className="tag-coins"><CoinVertical size={13} weight="fill" /> +{e.coins}</span>
                            <span aria-label={e.space === "small" ? "Cabe em casa" : "Precisa de espaço amplo"}>
                              {e.space === "small" ? <House size={13} /> : <CourtBasketball size={13} />}
                            </span>
                          </div>
                        ) : prev && (
                          <span className="unlock-hint"><LockSimple size={13} weight="bold" /> Faça {prev.unlockScore} pontos em {prev.title}</span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </main>
        <TabBar />
      </div>
    )}</Gate>
  );
}
