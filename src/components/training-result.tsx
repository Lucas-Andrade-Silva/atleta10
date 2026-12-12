"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { analyzeRecordedVideo } from "@/engine/pose/analyze-video";
import { analyzeTraining } from "@/engine/protocols/training-metrics.mjs";
import { protocolFor } from "@/engine/protocols/training-protocol.mjs";
import { useAuth } from "@/lib/auth";
import type { Exercise } from "@/lib/catalog";
import { saveTraining, type TrainingMetric, type TrainingResult } from "@/lib/training-history";

const featuredIds = new Set([
  "jumpHeight", "jumpMean", "jumpCount", "flight", "reps", "depth",
  "traversals", "hold", "alignment", "handReach", "ballCoverage",
]);

type Course = { a: number; b: number };
const format = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

function MetricValue({ metric }: { metric: TrainingMetric }) {
  return <strong>{metric.value === null ? "Não observado" : [format.format(metric.value), metric.unit].filter(Boolean).join(" ")}</strong>;
}

export default function TrainingResultPanel({ exercise, clipUrl, synthetic }: {
  exercise: Exercise;
  clipUrl: string;
  synthetic?: boolean;
}) {
  const protocol = protocolFor(exercise.id);
  const { session } = useAuth();
  const video = useRef<HTMLVideoElement>(null);
  const recordId = useRef<string | null>(null);
  const analysisJob = useRef<AbortController | null>(null);
  const [result, setResult] = useState<TrainingResult>();
  const [progress, setProgress] = useState("Preparando análise…");
  const [failure, setFailure] = useState("");
  const [saved, setSaved] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [zones, setZones] = useState<number[]>([]);
  const [course, setCourse] = useState<Course | null>();
  const waiting = protocol.requiresCalibration && course === undefined;

  const userId = session?.user.id;
  function saveResult(out: TrainingResult, user: string) {
    try {
      recordId.current ??= crypto.randomUUID();
      saveTraining(user, {
        id: recordId.current, exerciseId: exercise.id, createdAt: new Date().toISOString(), result: out,
      });
      setSaved(true);
    } catch {
      setSaveFailed(true);
    }
  }

  useEffect(() => {
    const source = video.current;
    if (waiting || !source) return;
    const job = new AbortController();
    analysisJob.current = job;
    let active = true;
    const onVisibility = () => { if (document.hidden) job.abort(); };
    document.addEventListener("visibilitychange", onVisibility);
    setSaved(false);
    setSaveFailed(false);
    setFailure("");
    setResult(undefined);
    setProgress("Preparando análise…");
    void (async () => {
      try {
        const analysis = await analyzeRecordedVideo(
          source, job.signal, exercise.needs === "ball" || exercise.needs === "target",
          message => { if (active) setProgress(message); }, protocol.playbackRate, protocol.durationSeconds,
        );
        if (!active) return;
        job.signal.throwIfAborted();
        const out = analyzeTraining(
          exercise, analysis.frames, analysis.balls, { incomplete: analysis.incomplete, course },
        ) as TrainingResult;
        out.warnings.push("Modelo de postura: " + analysis.poseQuality + " · vídeo " + analysis.videoWidth + "×" + analysis.videoHeight + ".");
        if (analysis.windowed) out.warnings.push(`A janela de análise deste exercício cobre os primeiros ${protocol.durationSeconds} s do vídeo.`);
        if (analysis.ballUnavailable) out.warnings.push("O detector de bola ficou indisponível nesta análise.");
        setResult(out);
        if (userId && !synthetic && out.status !== "rejected") saveResult(out, userId);
      } catch (error) {
        if (active) setFailure(job.signal.aborted
          ? "A análise foi interrompida. Mantenha o app aberto para tentar novamente."
          : "Não foi possível analisar o vídeo: " + (error instanceof Error ? error.message : "ERRO"));
      } finally {
        document.removeEventListener("visibilitychange", onVisibility);
      }
    })();
    return () => {
      active = false;
      job.abort();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [clipUrl, course, exercise, protocol.durationSeconds, protocol.playbackRate, retry, synthetic, userId, waiting]);

  const featured = result?.metrics.filter(metric => featuredIds.has(metric.id) && metric.value !== null) ?? [];
  const details = result?.metrics.filter(metric => !featured.includes(metric)) ?? [];
  const warnings = result?.warnings ?? [];
  return (
    <section className="cg-training" aria-label="Análise do treino">
      <h3>Análise do treino</h3>
      {!waiting && <video key={retry} ref={video} src={clipUrl} muted playsInline preload="auto" aria-hidden className="cg-analysis-video" />}
      {waiting && (
        <div className="cg-calibration">
          <h3>Marque as extremidades do percurso</h3>
          <p className="cg-result-tip">Toque onde o quadril chega em cada lado do percurso.</p>
          <button type="button" className="cg-calibration-image" aria-label="Marcar zona no vídeo" onClick={event => {
            if (event.detail === 0) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
            setZones(current => current.length === 2 ? [x] : [...current, x]);
          }}>
            <video src={clipUrl} muted playsInline preload="auto" aria-hidden />
            {zones.map((x, i) => <i key={i} style={{ left: `${x * 100}%` }} />)}
          </button>
          {[0, 1].map(i => <label key={i}>
            Zona {i === 0 ? "A" : "B"}
            <input type="range" min={0} max={100} value={Math.round((zones[i] ?? (i === 0 ? .2 : .8)) * 100)}
              onChange={event => {
                const value = Number(event.target.value) / 100;
                setZones(current => i === 0 ? [value, current[1] ?? .8] : [current[0] ?? .2, value]);
              }} />
          </label>)}
          <div className="cg-result-actions">
            <button type="button" className="btn btn-lime" disabled={zones.length !== 2 || Math.abs(zones[0] - zones[1]) < .12}
              onClick={() => setCourse({ a: zones[0], b: zones[1] })}>Analisar percurso</button>
            <button type="button" className="btn btn-ghost-dark" onClick={() => setCourse(null)}>Pular marcação</button>
          </div>
        </div>
      )}
      {!waiting && !result && !failure && <div className="cg-metric">
        <p className="cg-metric-note" role="status" data-testid="training-progress">{progress}</p>
        <button type="button" className="btn btn-ghost-dark" onClick={() => analysisJob.current?.abort()}>Cancelar análise</button>
      </div>}
      {failure && <div className="cg-metric bad">
        <p className="cg-result-tip" role="alert">{failure}</p>
        <button type="button" className="btn btn-ghost-dark" onClick={() => { setFailure(""); setRetry(value => value + 1); }}>Tentar análise novamente</button>
      </div>}
      {result && (
        <div className={result.score === null ? "cg-metric bad" : "cg-metric"}>
          <h3>Pontuação do treino</h3>
          {result.score === null ? (
            <p className="cg-result-tip">{protocol.scorable ? "Sem pontuação nesta tentativa" : "Este exercício tem análise descritiva"}</p>
          ) : (
            <>
              <div className="cg-metric-value" data-testid="training-score">{format.format(result.score)}<small>pts</small></div>
              <p className="cg-metric-note">Pontuação experimental, sem valor oficial. O vídeo é analisado no aparelho, sem envio. A nota não gera moedas nem altera o ranking.</p>
            </>
          )}
          {featured.length > 0 && <dl className="cg-training-metrics">{featured.map(metric => (
            <div key={metric.id}><dt>{metric.label}</dt><dd><MetricValue metric={metric} /></dd></div>
          ))}</dl>}
          {result.score === null && warnings[0] && <p className="cg-result-tip">{warnings[0]}</p>}
          <details className="cg-details">
            <summary>Ver cálculos e detalhes</summary>
            {result.scores.map(score => <p key={score.id}>{score.note}</p>)}
            {details.map(metric => <p key={metric.id}>{metric.label} <MetricValue metric={metric} />{metric.note && <small> · {metric.note}</small>}</p>)}
            {(result.score === null ? warnings.slice(1) : warnings).map((warning, index) => <p key={index}>{warning}</p>)}
            <button type="button" className="btn btn-ghost-dark" onClick={() => {
              void navigator.clipboard?.writeText(JSON.stringify({ exercise: exercise.id, ...result }, null, 2));
            }}>Copiar diagnóstico (sem vídeo)</button>
          </details>
          {protocol.requiresCalibration && <button type="button" className="btn btn-ghost-dark" onClick={() => {
            setResult(undefined); setCourse(undefined); setZones([]);
          }}>Remarcar percurso</button>}
          {synthetic && <p className="cg-metric-note">Fonte de desenvolvimento: não salva no histórico.</p>}
          {saveFailed && <p className="cg-result-tip" role="status">A análise foi concluída, mas o aparelho não conseguiu salvar o resultado.</p>}
          {saved && <Link href="/evolucao" className="cg-history-link">Ver em Evolução</Link>}
        </div>
      )}
    </section>
  );
}
