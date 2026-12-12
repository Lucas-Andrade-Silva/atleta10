"use client";
// Tela de revisão dos cortes do YouTube, disponível só em desenvolvimento (ver src/app/dev/layout.tsx).
// ?scan=<id>&from=<s>&to=<s> mostra 9 pontos do vídeo ao mesmo tempo.
import { useEffect, useState } from "react";
import { EXERCISES as ALL } from "@/lib/catalog";
import { CLIPS, watchUrl, type Clip } from "@/lib/clips";
import { YouTubeClip } from "@/components/youtube-clip";

// Só os exercícios que já têm corte de vídeo.
const EXERCISES = ALL.filter(e => CLIPS[e.id]);

// Mostra nove trechos de 4 segundos de um mesmo vídeo, igualmente espaçados entre from e to,
// para escolher o melhor ponto de corte.
function Scan({ id, from, to }: { id: string; from: number; to: number }) {
  const step = (to - from) / 9;
  const points = Array.from({ length: 9 }, (_, i) => Math.round(from + i * step));
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
      {points.map(s => {
        const clip: Clip = { id, start: s, end: s + 4, channel: "", title: "" };
        return (
          <div key={s}>
            <div style={{ position: "relative", aspectRatio: "16/9" }}><YouTubeClip clip={clip} label={`${s}s`} /></div>
            <p style={{ fontSize: 12, fontWeight: 700 }}>{s}s</p>
          </div>
        );
      })}
    </div>
  );
}

/** ?multi=ID:t1:t2:t3,ID:t1:t2:t3 — vários vídeos lado a lado, um por linha, três instantes cada. */
// Mostra vários trechos escolhidos à mão, no formato ?multi=video:segundo:segundo,outro:segundo.
function Multi({ spec }: { spec: string }) {
  const rows = spec.split(",").map(r => { const [id, ...ts] = r.split(":"); return { id, ts: ts.map(Number) }; });
  return (
    <div style={{ display: "grid", gap: 6 }}>
      {rows.map(r => (
        <div key={r.id + r.ts.join()} style={{ display: "grid", gridTemplateColumns: `repeat(${r.ts.length}, 1fr)`, gap: 6 }}>
          {r.ts.map(t => (
            <div key={t}>
              <div style={{ position: "relative", aspectRatio: "16/9" }}><YouTubeClip clip={{ id: r.id, start: t, end: t + 4, channel: "", title: "" }} label={`${r.id} ${t}s`} /></div>
              <p style={{ fontSize: 11, fontWeight: 700 }}>{r.id} · {t}s</p>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// Lista os cortes de todos os exercícios em páginas, ou abre um dos modos de busca pelo endereço.
export default function Cortes() {
  const [page, setPage] = useState(0);
  const [scan, setScan] = useState<{ id: string; from: number; to: number } | null>(null);
  const [multi, setMulti] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setMulti(q.get("multi") ?? "");
    const id = q.get("scan");
    if (id) setScan({ id, from: Number(q.get("from") ?? 0), to: Number(q.get("to") ?? 90) });
  }, []);
  if (multi) return <main style={{ padding: 8, background: "#0b0b0f", color: "#fff", minHeight: "100dvh" }}><Multi spec={multi} /></main>;
  if (scan) return <main style={{ padding: 8, background: "#0b0b0f", color: "#fff", minHeight: "100dvh" }}><Scan {...scan} /></main>;

  const per = 4;
  const list = EXERCISES.slice(page * per, page * per + per);
  return (
    <main style={{ padding: 12, background: "#0b0b0f", color: "#fff", minHeight: "100dvh" }}>
      <div className="row" style={{ marginBottom: 8 }}>
        {Array.from({ length: Math.ceil(EXERCISES.length / per) }, (_, i) => (
          <button key={i} className="pill" onClick={() => setPage(i)} style={{ background: i === page ? "#CFF500" : "#26242e", color: i === page ? "#000" : "#fff" }}>{i + 1}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {list.map(e => {
          const c = CLIPS[e.id];
          return (
            <section key={e.id}>
              <p style={{ fontSize: 13, fontWeight: 700 }}>{e.id} · {e.title}</p>
              <div style={{ position: "relative", aspectRatio: "16/9" }}>
                <YouTubeClip clip={c} label={e.title} />
              </div>
              <p style={{ fontSize: 11, color: "#aaa" }}>{c.channel} · {c.start}s–{c.end}s · <a href={watchUrl(c)} target="_blank" rel="noreferrer">abrir</a></p>
            </section>
          );
        })}
      </div>
    </main>
  );
}
