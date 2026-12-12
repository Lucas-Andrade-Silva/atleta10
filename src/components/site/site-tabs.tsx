"use client";
// Guias acessíveis do site público: setas do teclado trocam de guia, e todos os painéis
// ficam no HTML (os inativos com `hidden`), para buscadores e leitores de tela.
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import styles from "@/app/landing.module.css";

export type TabItem = { id: string; label: string; content: ReactNode };

export default function SiteTabs({ label, items, tone = "light" }: { label: string; items: TabItem[]; tone?: "light" | "dark" }) {
  const [active, setActive] = useState(items[0]?.id);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();

  const onKey = (event: KeyboardEvent, index: number) => {
    const last = items.length - 1;
    const next = event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0 : event.key === "End" ? last : -1;
    if (next < 0) return;
    event.preventDefault();
    setActive(items[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div className={tone === "dark" ? `${styles.tabs} ${styles.tabsDark}` : styles.tabs}>
      <div className={styles.tabList} role="tablist" aria-label={label}>
        {items.map((item, i) => (
          <button key={item.id} ref={el => { refs.current[i] = el; }} role="tab" type="button"
            id={`${uid}-${item.id}-tab`} aria-controls={`${uid}-${item.id}`} aria-selected={active === item.id}
            tabIndex={active === item.id ? 0 : -1} onClick={() => setActive(item.id)} onKeyDown={e => onKey(e, i)}>
            {item.label}
          </button>
        ))}
      </div>
      {items.map(item => (
        <div key={item.id} role="tabpanel" id={`${uid}-${item.id}`} aria-labelledby={`${uid}-${item.id}-tab`}
          hidden={active !== item.id} className={styles.tabPanel}>
          {item.content}
        </div>
      ))}
    </div>
  );
}
