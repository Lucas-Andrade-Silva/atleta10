"use client";
// Botão que abre o chat do Rafael a partir de qualquer seção, opcionalmente já com uma pergunta.
import type { ReactNode } from "react";
import { openRafael } from "./rafael-chat";

export default function AskRafael({ question, className, children }: { question?: string; className?: string; children: ReactNode }) {
  return <button type="button" className={className} onClick={() => openRafael(question)}>{children}</button>;
}
