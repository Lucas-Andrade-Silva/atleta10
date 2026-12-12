import { PRIORITY } from "../engine/voice/coach.mjs";

const phone = {
  horizontal: "Vire o celular de lado",
  nivel: "Endireite o celular",
  angulo: "Mantenha o celular em pé",
};
const equipment = { aro: "o aro", rede: "a rede", alvo: "o alvo" };

/** @param {import("./camera-checks").Check[]} checks @param {boolean} ready @param {boolean} [automatic] @param {string | null} [marking] */
export function captureGuidance(checks, ready, automatic = false, marking = null) {
  // A orientação e a presença de uma pessoa precedem ajustes finos.
  const failures = checks.filter(check => check.ok === false);
  const blocked = failures.find(check => check.id === "horizontal") ?? failures.find(check => check.id === "pessoa");
  const check = blocked ?? PRIORITY.map(id => failures.find(check => check.id === id)).find(Boolean) ?? failures[0];
  if (!check) {
    const text = ready ? (automatic ? "Mantenha a posição" : "Pode gravar") : "Mantenha a posição";
    return { id: ready ? "ready" : "checking", text, stage: ready ? 4 : 3, tone: ready ? "ready" : "neutral", points: [], target: null };
  }

  const { id, hint } = check;
  const actions = {
    pessoa: hint.startsWith("Só") ? "Deixe só uma pessoa no quadro" : "Entre no quadro",
    corpo: "Mostre seu corpo inteiro",
    centro: "Centralize seu corpo",
    tamanho: hint.startsWith("Afaste") ? "Afaste-se da câmera" : "Aproxime-se da câmera",
    linhas: "Mostre as linhas da quadra",
  };
  const target = Object.hasOwn(equipment, id) ? id : null;
  const text = target
    ? (marking === target ? "Toque sobre " : "Marque ") + equipment[target]
    : phone[id] ?? actions[id] ?? hint;
  const points = id === "corpo" ? [0, 11, 12, 23, 24, 27, 28] : id === "centro" ? [23, 24] : id === "tamanho" ? [11, 12, 27, 28] : [];
  return {
    id: check.id + (id === "pessoa" || id === "tamanho" ? ":" + hint : marking === target && target ? ":touch" : ""),
    text,
    stage: Object.hasOwn(phone, id) ? 2 : 3,
    tone: blocked || id === "corpo" ? "blocked" : "adjust",
    points,
    target,
  };
}

export function timestampCountdown(deadline, now) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function pointInCamera(x, y, width, height, videoWidth, videoHeight, mirrored) {
  if (!(width > 0 && height > 0 && videoWidth > 0 && videoHeight > 0)) return null;
  const scale = Math.min(width / videoWidth, height / videoHeight);
  const imageWidth = videoWidth * scale;
  const imageHeight = videoHeight * scale;
  const px = (x - (width - imageWidth) / 2) / imageWidth;
  const py = (y - (height - imageHeight) / 2) / imageHeight;
  if (px < 0 || px > 1 || py < 0 || py > 1) return null;
  return { x: mirrored ? 1 - px : px, y: py };
}
