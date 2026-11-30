"use client";
import type { Answers } from "./catalog";

// As respostas ficam no aparelho até o cadastro, que as envia ao banco.
const KEY = "atleta10-onboarding-v1";

// Lê as respostas guardadas no aparelho. Se não houver nada ou o conteúdo estiver estragado,
// começa do zero.
export function loadAnswers(): Answers {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
    return raw && typeof raw === "object" ? raw as Answers : {};
  } catch { return {}; }
}

// Guarda as respostas no aparelho a cada passo, para não perder nada se a pessoa voltar uma tela.
export function saveAnswers(a: Answers) {
  localStorage.setItem(KEY, JSON.stringify(a));
}

// Apaga as respostas do aparelho depois que o cadastro as enviou ao banco.
export function clearAnswers() {
  localStorage.removeItem(KEY);
}

// As perguntas estão completas quando todas as sete foram respondidas, inclusive a confirmação de 18 anos.
export function isComplete(a: Answers) {
  return !!(a.sport && a.position && a.years_playing && a.weekly_sessions && a.goal && a.recording_space && a.adult_confirmed);
}
