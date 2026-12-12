"use client";
// Perguntas frequentes com filtro por tema. Só a lista filtrada fica no HTML, sem perguntas duplicadas.
import { useState } from "react";
import styles from "@/app/landing.module.css";
import { openRafael } from "./rafael-chat";

export type Question = { topic: string; question: string; answer: string };

export default function Faq({ topics, questions }: { topics: string[]; questions: Question[] }) {
  const [topic, setTopic] = useState("Todas");
  const shown = topic === "Todas" ? questions : questions.filter(q => q.topic === topic);
  return (
    <div>
      <div className={styles.filters} role="group" aria-label="Filtrar perguntas por tema">
        {["Todas", ...topics].map(t => (
          <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)}>{t}</button>
        ))}
      </div>
      <div className={styles.questions}>
        {shown.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}<span aria-hidden="true">+</span></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      <button type="button" className={styles.askMore} onClick={() => openRafael()}>
        Não achou sua resposta? <b>Pergunte ao Rafael</b> <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
