import type { Metadata } from "next";
import Link from "next/link";
import { EXERCISES, GROUPS, SPACE_LABEL, SPORT_LABEL, exercisesOf, type Exercise, type Sport } from "@/lib/catalog";
import { protocolFor } from "@/engine/protocols/training-protocol.mjs";
import styles from "./trilhas.module.css";

// Catálogo público: as trilhas e os exercícios vêm de src/lib/catalog.ts, a mesma fonte
// que o app usa. Página estática, gerada no servidor, sem conta e sem JavaScript extra.
const SPORTS: Sport[] = ["volleyball", "basketball"];
const total = EXERCISES.length;
const title = `${GROUPS.length} trilhas e ${total} exercícios de vôlei e basquete`;
const description = `Catálogo aberto do Atleta10: ${GROUPS.length} trilhas e ${total} exercícios de vôlei e basquete por nível, com passos, duração e espaço necessário.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://atleta10-app.vercel.app/trilhas" },
  openGraph: { title: `${title} | Atleta10`, description, url: "https://atleta10-app.vercel.app/trilhas", siteName: "Atleta10", locale: "pt_BR", type: "website" },
};

// Três situações, iguais às do motor (training-protocol.mjs): treino guiado; nota experimental
// (saltos, agachamentos, deslocamentos, extensões e pranchas); e análise só descritiva, sem nota.
type Kind = "guided" | "scored" | "descriptive";
function kindOf(ex: Exercise): Kind {
  if (ex.needs === "guided") return "guided";
  return protocolFor(ex.id).scorable ? "scored" : "descriptive";
}
const KIND_SHORT: Record<Kind, string> = { guided: "guiado", scored: "nota experimental", descriptive: "sem nota" };
const KIND_LONG: Record<Kind, string> = {
  guided: "Treino guiado, sem nota.",
  scored: "Nota experimental calculada no celular a partir do movimento do corpo. Ainda não validada com atletas.",
  descriptive: "Análise descritiva experimental, sem nota.",
};
const scoredCount = EXERCISES.filter(e => kindOf(e) === "scored").length;

export default function TrailsPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.back}>Atleta10</Link>
        <h1>{title}</h1>
        <p>
          Este é o catálogo completo do app, aberto para consulta. Cada trilha começa no nível 1, já liberado. Em {scoredCount}{" "}
          exercícios o app calcula uma nota experimental no próprio celular, e atingir a meta de prática libera o nível
          seguinte neste aparelho. Os demais são guiados ou recebem só uma análise descritiva, sem nota.
        </p>
        <nav aria-label="Esportes" className={styles.jump}>
          {SPORTS.map(s => <a key={s} href={`#${s}`}>{SPORT_LABEL[s]}: {GROUPS.filter(g => g.sport === s).length} trilhas</a>)}
        </nav>
      </header>

      {SPORTS.map(sport => {
        const groups = GROUPS.filter(g => g.sport === sport);
        const count = EXERCISES.filter(e => e.sport === sport).length;
        return (
          <section key={sport} id={sport} className={styles.sport} aria-labelledby={`${sport}-titulo`}>
            <h2 id={`${sport}-titulo`}>{SPORT_LABEL[sport]}: {groups.length} trilhas, {count} exercícios</h2>
            {groups.map(group => {
              const list = exercisesOf(group.id);
              return (
                <article key={group.id} id={group.id} className={styles.group}>
                  <h3>{group.title}</h3>
                  <p className={styles.tagline}>{group.tagline} · {list.length} níveis</p>
                  <ol className={styles.levels}>
                    {list.map(ex => (
                      <li key={ex.id}>
                        <details>
                          <summary>
                            <span className={styles.level}>Nível {ex.level}</span> {ex.title}
                            <span className={styles.meta}>{ex.minutes} min · {KIND_SHORT[kindOf(ex)]}</span>
                          </summary>
                          <p>{ex.summary}</p>
                          <ol className={styles.steps}>{ex.steps.map((step, i) => <li key={`${ex.id}-${i}`}>{step}</li>)}</ol>
                          <dl className={styles.facts}>
                            <div><dt>Foco do exercício</dt><dd>{ex.measures}</dd></div>
                            <div><dt>Como é conferido</dt><dd>{KIND_LONG[kindOf(ex)]}</dd></div>
                            <div><dt>Espaço</dt><dd>{SPACE_LABEL[ex.space]}</dd></div>
                            <div><dt>Duração</dt><dd>{ex.minutes} min</dd></div>
                          </dl>
                        </details>
                      </li>
                    ))}
                  </ol>
                </article>
              );
            })}
          </section>
        );
      })}

      <footer className={styles.footer}>
        <p>Para treinar, gravar e acompanhar sua evolução, crie uma conta grátis (maiores de 18 anos).</p>
        <Link href="/onboarding" className={styles.cta}>Começar grátis</Link>
      </footer>
    </main>
  );
}
