"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {readPractice,type PracticeRecord} from "@/lib/practice-history";
import {pilotUnlocked} from "@/engine/protocols/practice-economy.mjs";
import { useParams } from "next/navigation";
import { CaretLeft, LockSimple } from "@phosphor-icons/react";
import Gate from "@/components/gate";
import CameraGuide from "@/components/camera-guide";
import { bestScores, findExercise, isUnlocked, prerequisiteOf, targetsOf } from "@/lib/catalog";
import { useAuth } from "@/lib/auth";

export default function RecordPage() {
  const { id } = useParams<{ id: string }>();
  const { activities,profile } = useAuth();
  const [pilot,setPilot]=useState(false),[practice,setPractice]=useState<PracticeRecord[]>([]);
  useEffect(()=>{setPilot(new URLSearchParams(window.location.search).get("piloto")==="1");if(profile)setPractice(readPractice(profile.id))},[profile?.id,id]);
  const exercise = findExercise(id);
  return (
    <Gate>{() => {
      if (!exercise) return <main className="dark"><div className="dark-shell"><p className="muted">Exercício não encontrado.</p></div></main>;
      const unlocked = isUnlocked(exercise, bestScores(activities)) || (pilot&&pilotUnlocked(exercise.id,practice));
      const prev = prerequisiteOf(exercise);
      return (
        <div className="dark">
          <main className="dark-shell cg-shell">
            <header className="topbar">
              <Link href={`/exercicio/${exercise.id}`} className="icon-btn" aria-label="Voltar ao exercício"><CaretLeft size={22} weight="bold" /></Link>
              <div style={{ textAlign: "right" }}>
                <p className="ex-kicker" style={{ margin: 0 }}>Nível {exercise.level}</p>
                <b>{exercise.title}</b>
              </div>
            </header>
            {!unlocked ? (
              <div className="locked-banner" role="status">
                <LockSimple size={20} weight="fill" style={{ flex: "none" }} />
                <span>Exercício bloqueado. Faça {prev?.unlockScore} pontos em {prev?.title} para liberar a gravação.</span>
              </div>
            ) : exercise.needs === "guided" ? (
              <p className="notice">Treino guiado: siga os passos do exercício, sem gravação.</p>
            ) : (
              <CameraGuide exercise={exercise} targets={targetsOf(exercise.id)} />
            )}
          </main>
        </div>
      );
    }}</Gate>
  );
}
