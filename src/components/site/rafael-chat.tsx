"use client";
// Chat do Rafael no site público: um botão flutuante com o rosto do treinador abre a conversa.
// As respostas vêm da base pública em rafael-knowledge.mjs; nada é enviado a servidor ou IA.
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { LegendBust } from "@/components/legend-bust";
import { GROUPS, type Coach } from "@/lib/catalog";
import { answer, GREETING, SUGGESTIONS } from "@/lib/rafael-knowledge.mjs";
import styles from "./rafael-chat.module.css";

type Link = { label: string; href: string };
type Message = { id: number; from: "rafael" | "user"; text: string; links?: Link[]; suggestions?: string[] };

// O Rafael usa o rosto do personagem da trilha de impulsão, com o nome completo.
const base = GROUPS.find(g => g.id === "v-impulsao")?.coach ?? GROUPS[0].coach;
export const RAFAEL: Coach = { ...base, name: "Rafael", role: "Treinador virtual" };

/** Evento para abrir o chat de qualquer ponto da página, com uma pergunta opcional. */
export const OPEN_EVENT = "rafael:open";
export function openRafael(question?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { question } }));
}

export function RafaelFace({ size }: { size: number }) {
  return <LegendBust coach={RAFAEL} size={size} mood="grin" />;
}

export default function RafaelChat() {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, from: "rafael", text: GREETING, suggestions: SUGGESTIONS },
  ]);
  const nextId = useRef(1);
  const listRef = useRef<HTMLOListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const ask = useCallback((question: string) => {
    const text = question.trim().slice(0, 300);
    if (!text) return;
    setMessages(list => [...list.map(m => ({ ...m, suggestions: undefined })), { id: nextId.current++, from: "user", text }]);
    setDraft("");
    setTyping(true);
    const reply = answer(text);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      setTyping(false);
      setMessages(list => [...list, { id: nextId.current++, from: "rafael", text: reply.text, links: reply.links, suggestions: reply.suggestions }]);
    }, reduce ? 0 : 550);
  }, []);

  // Abre o chat quando outro botão da página dispara o evento.
  useEffect(() => {
    const onOpen = (event: Event) => {
      setOpen(true);
      const question = (event as CustomEvent<{ question?: string }>).detail?.question;
      if (question) ask(question);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [ask]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, typing]);

  const close = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask(draft);
  };

  return (
    <>
      {open && (
        <section className={styles.panel} role="dialog" aria-modal="false" aria-labelledby={titleId}
          onKeyDown={e => { if (e.key === "Escape") close(); }}>
          <header className={styles.head}>
            <span className={styles.face}><RafaelFace size={44} /><i className={styles.online} aria-hidden="true" /></span>
            <div>
              <strong id={titleId}>Rafael</strong>
              <small>Treinador virtual do Atleta10</small>
            </div>
            <button className={styles.close} onClick={close} aria-label="Fechar conversa com o Rafael">×</button>
          </header>

          <ol className={styles.messages} ref={listRef} aria-live="polite" aria-label="Conversa">
            {messages.map(message => (
              <li key={message.id} className={message.from === "user" ? styles.user : styles.bot}>
                {message.from === "rafael" && <span className={styles.mini} aria-hidden="true"><RafaelFace size={28} /></span>}
                <div>
                  <p><span className={styles.srOnly}>{message.from === "user" ? "Você: " : "Rafael: "}</span>{message.text}</p>
                  {!!message.links?.length && (
                    <div className={styles.links}>
                      {message.links.map(link => (
                        <a key={link.href} href={link.href} onClick={() => { if (link.href.startsWith("#")) setOpen(false); }}>
                          {link.label} <span aria-hidden="true">→</span>
                        </a>
                      ))}
                    </div>
                  )}
                  {!!message.suggestions?.length && (
                    <div className={styles.chips} aria-label="Sugestões de perguntas">
                      {message.suggestions.map(s => <button key={s} type="button" onClick={() => ask(s)}>{s}</button>)}
                    </div>
                  )}
                </div>
              </li>
            ))}
            {typing && (
              <li className={styles.bot} aria-label="Rafael está digitando">
                <span className={styles.mini} aria-hidden="true"><RafaelFace size={28} /></span>
                <div><p className={styles.typing}><i /><i /><i /></p></div>
              </li>
            )}
          </ol>

          <form className={styles.form} onSubmit={submit}>
            <label className={styles.srOnly} htmlFor={`${titleId}-q`}>Sua pergunta para o Rafael</label>
            <input id={`${titleId}-q`} ref={inputRef} value={draft} maxLength={300} autoComplete="off"
              placeholder="Pergunte sobre treinos, planos, câmera..." onChange={e => setDraft(e.target.value)} />
            <button type="submit" disabled={!draft.trim()} aria-label="Enviar pergunta">↑</button>
          </form>
          <p className={styles.note}>Respostas automáticas sobre o Atleta10. Não compartilhe senha nem dados pessoais.</p>
        </section>
      )}

      <button ref={launcherRef} className={styles.launcher} onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open} aria-label={open ? "Fechar conversa com o Rafael" : "Tirar dúvidas com o Rafael, treinador virtual"}>
        <span className={styles.face}><RafaelFace size={56} /><i className={styles.online} aria-hidden="true" /></span>
        {!open && <span className={styles.bubble} aria-hidden="true">Dúvidas? <b>Fala com o Rafael</b></span>}
      </button>
    </>
  );
}
