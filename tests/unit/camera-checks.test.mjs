// Testes das checagens do guia de câmera: nível do celular pelos sensores, enquadramento do
// atleta pela pose, linhas da quadra e reconhecimento do aro pela cor e da rede pela textura.
import test from "node:test";
import assert from "node:assert/strict";
import {
  detectCourtLines, framingFromPose, hoopColorScore, netTextureScore, tiltFromGravity,
} from "../../src/lib/camera-checks.ts";

const W = 160, H = 90;
const blank = () => new Uint8ClampedArray(W * H).fill(60);
const hline = (img, y, x0 = 10, x1 = 150) => { for (let x = x0; x < x1; x++) { img[y * W + x] = 230; img[(y + 1) * W + x] = 230; } };
const vline = (img, x) => { for (let y = 5; y < 85; y++) { img[y * W + x] = 230; img[y * W + x + 1] = 230; } };

test("nível: celular em pé na horizontal, nivelado", () => {
  const t = tiltFromGravity(9.8, 0.1, 0.2, true);
  assert.ok(t.roll < 1 && t.pitch < 2, JSON.stringify(t));
});
test("nível: sinal invertido (iOS) dá o mesmo resultado", () => {
  assert.deepEqual(tiltFromGravity(-9.8, -0.1, -0.2, true), tiltFromGravity(9.8, 0.1, 0.2, true));
});
test("nível: torto 10 graus e deitado 30 graus são detectados", () => {
  const r = (10 * Math.PI) / 180;
  assert.ok(Math.abs(tiltFromGravity(9.8 * Math.cos(r), 9.8 * Math.sin(r), 0, true).roll - 10) < 0.5);
  const p = (30 * Math.PI) / 180;
  assert.ok(Math.abs(tiltFromGravity(9.8 * Math.cos(p), 0, 9.8 * Math.sin(p), true).pitch - 30) < 0.5);
});

test("linha da quadra horizontal na metade de baixo é encontrada", () => {
  const img = blank(); hline(img, 70);
  const r = detectCourtLines(img, W, H);
  assert.equal(r.floorLine, true);
  assert.ok(Math.abs(r.lines[0].angle) < 5, `ângulo ${r.lines[0].angle}`);
});
test("só linha vertical (poste) ou linha no alto não contam como chão", () => {
  const a = blank(); vline(a, 80);
  assert.equal(detectCourtLines(a, W, H).floorLine, false);
  const b = blank(); hline(b, 15);
  assert.equal(detectCourtLines(b, W, H).floorLine, false);
});
test("imagem lisa não tem linhas", () => {
  assert.equal(detectCourtLines(blank(), W, H).lines.length, 0);
});

const person = (cx = 0.5, top = 0.15, bottom = 0.85) => {
  const p = Array.from({ length: 33 }, () => ({ x: cx, y: (top + bottom) / 2, visibility: 0.9 }));
  p[0] = { x: cx, y: top, visibility: 0.9 };
  for (const i of [11, 12]) p[i] = { x: cx + (i === 11 ? -0.05 : 0.05), y: top + 0.12, visibility: 0.9 };
  for (const i of [23, 24]) p[i] = { x: cx + (i === 23 ? -0.04 : 0.04), y: (top + bottom) / 2, visibility: 0.9 };
  for (const i of [27, 28, 29, 30, 31, 32]) p[i] = { x: cx + (i % 2 ? -0.04 : 0.04), y: bottom, visibility: 0.9 };
  return p;
};
test("enquadramento: corpo inteiro, centralizado e de bom tamanho", () => {
  const f = framingFromPose([person()]);
  assert.deepEqual([f.fullBody, f.centered, f.sizeOk], [true, true, true]);
});
test("enquadramento: pés cortados, fora do centro, pequeno demais", () => {
  assert.equal(framingFromPose([person(0.5, 0.2, 0.995)]).fullBody, false);
  assert.equal(framingFromPose([person(0.8)]).centered, false);
  assert.equal(framingFromPose([person(0.5, 0.45, 0.6)]).sizeOk, false);
  assert.equal(framingFromPose([]).people, 0);
});

test("aro: região laranja pontua, parede bege não", () => {
  const orange = new Uint8ClampedArray(4 * 100); for (let i = 0; i < 400; i += 4) { orange[i] = 230; orange[i + 1] = 90; orange[i + 2] = 30; orange[i + 3] = 255; }
  const beige = new Uint8ClampedArray(4 * 100); for (let i = 0; i < 400; i += 4) { beige[i] = 200; beige[i + 1] = 185; beige[i + 2] = 160; beige[i + 3] = 255; }
  assert.ok(hoopColorScore(orange) > 0.9);
  assert.ok(hoopColorScore(beige) < 0.05);
});
test("rede: malha quadriculada pontua, parede lisa não", () => {
  const n = 40, grid = new Uint8ClampedArray(n * n), flat = new Uint8ClampedArray(n * n).fill(120);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) grid[y * n + x] = (x % 5 === 0 || y % 5 === 0) ? 240 : 40;
  assert.ok(netTextureScore(grid, n, n) > 0.2);
  assert.ok(netTextureScore(flat, n, n) < 0.01);
});
