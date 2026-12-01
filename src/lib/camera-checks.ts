// Verificações do posicionamento da câmera, em funções puras (testáveis sem navegador).
// Tudo roda no aparelho: sensores do celular, pose do MediaPipe e visão computacional
// clássica nos pixels (sem servidor e sem OCR: aro, rede e linhas não são texto).

// Resultado de uma checagem na tela: código, texto, situação (certa, errada ou ainda sem leitura)
// e a dica que aparece para o atleta corrigir a posição.
export type Check = { id: string; label: string; ok: boolean | null; hint: string };

// ------------------------------------------------------------------ sensores
/**
 * Inclinação a partir do vetor gravidade do acelerômetro (DeviceMotion).
 * - roll: quanto a borda de baixo da tela está fora do horizonte (graus, 0 = nivelado)
 * - pitch: quanto a tela está deitada para cima/baixo (graus, 0 = tela em pé)
 * Usa só valores absolutos, então funciona com a convenção de sinal do Android e do iOS.
 */
export function tiltFromGravity(gx: number, gy: number, gz: number, landscape: boolean) {
  const g = Math.hypot(gx, gy, gz) || 1;
  const pitch = (Math.asin(Math.min(1, Math.abs(gz) / g)) * 180) / Math.PI;
  // em paisagem, o "para baixo" da tela é o eixo x do aparelho; em retrato, o eixo y
  const along = landscape ? Math.abs(gx) : Math.abs(gy);
  const across = landscape ? Math.abs(gy) : Math.abs(gx);
  const roll = (Math.atan2(across, along) * 180) / Math.PI;
  return { roll, pitch };
}

// Inclinação máxima aceita para o celular ser considerado nivelado.
export const LEVEL_MAX_ROLL = 3;    // graus fora do horizonte
export const LEVEL_MAX_PITCH = 12;  // graus de tela deitada

// ------------------------------------------------------------------ pose
type Lm = { x: number; y: number; visibility?: number };
// Um ponto do corpo conta como visível com pelo menos 50% de visibilidade, e como dentro do
// quadro quando está a uma margem m das bordas da imagem.
const vis = (p?: Lm) => (p?.visibility ?? 0) >= 0.5;
const inside = (p: Lm, m: number) => p.x > m && p.x < 1 - m && p.y > m && p.y < 1 - m;

/** Enquadramento do atleta a partir dos 33 pontos do MediaPipe (coordenadas 0..1). */
export function framingFromPose(people: Lm[][]) {
  if (people.length === 0) return { people: 0, fullBody: false, centered: false, sizeOk: false, height: 0, offsetX: 0 };
  const p = people[0];
  const key = [0, 11, 12, 23, 24, 27, 28]; // nariz, ombros, quadris, tornozelos
  const feet = [27, 28, 29, 30, 31, 32].filter(i => vis(p[i]));
  const fullBody = key.every(i => vis(p[i]) && inside(p[i], 0.03)) && feet.length >= 2;
  const ys = p.filter(vis).map(q => q.y);
  const top = Math.min(...ys), bottom = Math.max(...ys);
  const height = bottom - top;
  const hipX = (p[23].x + p[24].x) / 2;
  const offsetX = hipX - 0.5;
  return {
    people: people.length,
    fullBody,
    centered: Math.abs(offsetX) <= 0.12,
    sizeOk: height >= 0.3 && height <= 0.85,
    height,
    offsetX,
  };
}

// ------------------------------------------------------------------ linhas da quadra
/**
 * Detecta linhas retas longas e claras (marcações da quadra) numa imagem em tons de
 * cinza pequena (ex.: 160x90). Sobel + transformada de Hough. Retorna as linhas
 * fortes com ângulo (0 = horizontal) e se há pelo menos uma na metade de baixo.
 */
export function detectCourtLines(gray: Uint8ClampedArray | number[], w: number, h: number, opts: { minFrac?: number } = {}) {
  const minVotes = Math.round((opts.minFrac ?? 0.3) * w);
  const mag = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = -gray[i - w - 1] - 2 * gray[i - 1] - gray[i + w - 1] + gray[i - w + 1] + 2 * gray[i + 1] + gray[i + w + 1];
      const gy = -gray[i - w - 1] - 2 * gray[i - w] - gray[i - w + 1] + gray[i + w - 1] + 2 * gray[i + w] + gray[i + w + 1];
      mag[i] = Math.hypot(gx, gy);
    }
  }
  // limiar adaptativo: percentil alto do gradiente
  const sorted = Array.from(mag).sort((a, b) => a - b);
  const thr = Math.max(60, sorted[Math.floor(sorted.length * 0.92)]);
  const nTheta = 90;
  const diag = Math.ceil(Math.hypot(w, h));
  const acc = new Uint16Array(nTheta * 2 * diag);
  const cos = new Float32Array(nTheta), sin = new Float32Array(nTheta);
  for (let t = 0; t < nTheta; t++) { const a = (t * Math.PI) / nTheta; cos[t] = Math.cos(a); sin[t] = Math.sin(a); }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (mag[y * w + x] < thr) continue;
      for (let t = 0; t < nTheta; t++) {
        const r = Math.round(x * cos[t] + y * sin[t]) + diag;
        acc[t * 2 * diag + r]++;
      }
    }
  }
  const lines: { angle: number; rho: number; votes: number; lowerHalf: boolean }[] = [];
  for (let t = 0; t < nTheta; t++) {
    for (let r = 0; r < 2 * diag; r++) {
      const v = acc[t * 2 * diag + r];
      if (v < minVotes) continue;
      // máximo local simples para não contar a mesma linha várias vezes
      let peak = true;
      for (let dt = -2; dt <= 2 && peak; dt++) for (let dr = -3; dr <= 3; dr++) {
        const tt = (t + dt + nTheta) % nTheta, rr = r + dr;
        if ((dt || dr) && rr >= 0 && rr < 2 * diag && acc[tt * 2 * diag + rr] > v) { peak = false; break; }
      }
      if (!peak) continue;
      const theta = (t * 180) / nTheta;            // ângulo da normal (0..180)
      const angle = theta - 90;                    // direção da linha: 0 = horizontal, ±90 = vertical
      const rho = r - diag;
      // altura da linha no meio da imagem, para saber se está na metade de baixo
      const yMid = Math.abs(sin[t]) > 0.3 ? (rho - (w / 2) * cos[t]) / sin[t] : h / 2;
      lines.push({ angle, rho, votes: v, lowerHalf: yMid >= h * 0.5 });
    }
  }
  lines.sort((a, b) => b.votes - a.votes);
  const top = lines.slice(0, 6);
  return { lines: top, floorLine: top.some(l => l.lowerHalf && Math.abs(l.angle) < 35) };
}

// ------------------------------------------------------------------ aro e rede (marcados com toque)
function rgbToHsv(r: number, g: number, b: number) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max / 255 };
}

/** Fração de pixels laranja/vermelho saturados numa região (aro de basquete). */
export function hoopColorScore(rgba: Uint8ClampedArray | number[]) {
  let hits = 0, n = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    const { h, s, v } = rgbToHsv(rgba[i], rgba[i + 1], rgba[i + 2]);
    n++;
    if ((h <= 35 || h >= 345) && s >= 0.45 && v >= 0.3) hits++;
  }
  return n ? hits / n : 0;
}

/** Textura de malha (rede): muitas transições claro/escuro em linha e em coluna. */
export function netTextureScore(gray: Uint8ClampedArray | number[], w: number, h: number) {
  let flips = 0, total = 0;
  const step = (a: number, b: number) => Math.abs(a - b) > 28;
  for (let y = 0; y < h; y++) for (let x = 1; x < w; x++) { total++; if (step(gray[y * w + x], gray[y * w + x - 1])) flips++; }
  for (let x = 0; x < w; x++) for (let y = 1; y < h; y++) { total++; if (step(gray[y * w + x], gray[(y - 1) * w + x])) flips++; }
  return total ? flips / total : 0;
}

// Notas mínimas para considerar que o aro (pela cor) e a rede (pela textura) foram encontrados
// no ponto que o atleta marcou.
export const HOOP_MIN_SCORE = 0.06;
export const NET_MIN_SCORE = 0.12;
