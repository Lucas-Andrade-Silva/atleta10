"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CaretLeft, LockSimple } from "@phosphor-icons/react";
import Gate from "@/components/gate";
import CameraGuide from "@/components/camera-guide";
import { findExercise, isUnlocked, prerequisiteOf, targetsOf } from "@/lib/catalog";
import { useTrainingScores } from "@/hooks/use-training-scores";

// Tela de gravação de um exercício. Confere se o nível está liberado pelas melhores notas do
// atleta e, se estiver, abre o guia de câmera com os objetos que a câmera precisa encontrar.
// Exercícios só guiados não têm gravação. A gravação pode gerar nota experimental, sem crédito competitivo.
export default function RecordPage() {
  const { id } = useParams<{ id: string }>();
  const practiceScores = useTrainingScores();
  const exercise = findExercise(id);
  return (
    <Gate>{() => {
      if (!exercise) return <main className="dark"><div className="dark-shell"><p className="muted">Exercício não encontrado.</p></div></main>;
      // A liberação também é conferida pelo banco quando uma tentativa for registrada.
      const unlocked = isUnlocked(exercise, practiceScores);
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
              <CameraGuide key={exercise.id} exercise={exercise} targets={targetsOf(exercise.id)} />
            )}
          </main>
        </div>
      );
    }}</Gate>
  );
}
