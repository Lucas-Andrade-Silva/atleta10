"use client";
// Tela de revisão dos personagens 2D das trilhas, disponível só em desenvolvimento (ver src/app/dev/layout.tsx).
import { Athlete2D } from "@/components/athlete-2d";
import { LegendBust } from "@/components/legend-bust";
import { legendOf } from "@/lib/legends";
import { signatureOf } from "@/lib/legend-motion";
import { GROUPS, SPORT_LABEL, exercisesOf, type Motion } from "@/lib/catalog";

// Mostra os 22 personagens com a assinatura de animação de cada um e, abaixo, todas as poses
// do personagem 2D, para conferir o desenho.
export default function Personagens() {
  return (
    <main style={{ padding: 12, background: "#0b0b0f", color: "#fff", minHeight: "100dvh" }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 12 }}>Personagens das trilhas ({GROUPS.length})</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 10 }}>
        {GROUPS.map(g => (
          <section key={g.id} style={{ background: "#1B1530", borderRadius: 16, padding: 10, textAlign: "center" }}>
            <LegendBust coach={g.coach} size={130} />
            <p style={{ fontSize: 13, fontWeight: 700 }}>{g.coach.name}, {legendOf(g.id)?.nickname}</p>
            <p style={{ fontSize: 11, color: "#aaa" }}>{SPORT_LABEL[g.sport]} · {g.title} · {exercisesOf(g.id).length} níveis</p>
            <p style={{ fontSize: 10, color: "#8b7fb8", marginTop: 4 }}>{(({ mouthA, mouthB, eye, brow, body, arm, d }) => `${mouthA}+${mouthB} · ${eye} · ${brow} · ${body} · ${arm} · ${d}s`)(signatureOf(GROUPS.indexOf(g)))}</p>
          </section>
        ))}
      </div>
      <h2 style={{ fontSize: 16, fontWeight: 800, margin: "18px 0 8px" }}>Todas as poses</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 8 }}>
        {(["jump", "block", "approach", "spike", "set", "bump", "serve", "squat", "lateral", "sprint", "dribble", "shot", "pass", "rebound", "dig", "plank", "balance", "layup"] as Motion[]).map(m => (
          <div key={m} style={{ background: "#1B1530", borderRadius: 12, padding: 6, textAlign: "center" }}>
            <Athlete2D coach={GROUPS[6].coach} motion={m} size={96} />
            <p style={{ fontSize: 11, color: "#aaa" }}>{m}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
