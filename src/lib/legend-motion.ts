// Movimento das lendas: cada personagem tem uma "assinatura" única (expressões da
// boca, efeito nos olhos, sobrancelhas, movimento do corpo e gesto do braço) e um
// ritmo próprio. Tudo gera CSS puro (keyframes) e sempre volta à pose padrão.

// Opções de cada parte da animação: bocas, efeitos nos olhos, sobrancelhas, movimentos do corpo
// e gestos do braço. A combinação delas forma a assinatura de cada personagem.
export const MOUTHS = ["grin", "wow", "smirk", "tongue", "laugh", "flat"] as const;
export const EYE_FX = ["wink-l", "wink-r", "happy", "wide", "look-l", "look-r", "squint"] as const;
export const BROWS = ["raise", "furrow", "skeptic", "wiggle"] as const;
export const BODIES = ["sway", "bounce", "nod", "lean", "shimmy"] as const;
export const ARMS = ["wave", "thumbs", "flex", "pump", "peace"] as const;

// Assinatura de um personagem: duas bocas, efeito nos olhos, sobrancelha, corpo, braço, o lado
// do gesto, a duração de cada ciclo e o atraso inicial.
export type Signature = {
  mouthA: (typeof MOUTHS)[number];
  mouthB: (typeof MOUTHS)[number];
  eye: (typeof EYE_FX)[number];
  brow: (typeof BROWS)[number];
  body: (typeof BODIES)[number];
  arm: (typeof ARMS)[number];
  side: "r" | "l";
  /** segundos por ciclo */
  d: number;
  /** início deslocado (s, negativo) para ninguém se mexer em sincronia */
  phase: number;
};

/** Assinatura do personagem de posição `i` na lista de trilhas. Para i < 42 a dupla (boca, olho) nunca se repete. */
export function signatureOf(i: number): Signature {
  const mouthA = MOUTHS[i % 6];
  let mouthB = MOUTHS[(i * 5 + 2) % 6];
  if (mouthB === mouthA) mouthB = MOUTHS[(i * 5 + 3) % 6];
  const d = 5 + (i % 4) * 0.7;                     // 5 a 7,1 s: ritmo vivo, sem ser agitado
  return {
    mouthA, mouthB,
    eye: EYE_FX[i % 7],
    brow: BROWS[(i * 3 + Math.floor(i / 4)) % 4],
    body: BODIES[(i + Math.floor(i / 5)) % 5],
    arm: ARMS[(i * 2 + Math.floor(i / 5)) % 5],
    side: i % 2 === 0 ? "r" : "l",
    d,
    phase: -((i * 0.83) % d),
  };
}

// Resume uma assinatura num texto, usado pelos testes para garantir que nenhuma se repete.
export const signatureKey = (s: Signature) => [s.mouthA, s.mouthB, s.eye, s.brow, s.body, s.arm, s.side].join("|");

// Um trecho da animação: começo e fim, em porcentagem do ciclo, e o estilo aplicado nesse trecho.
type Beat = { from: number; to: number; css: string };

/** keyframes com `rest` fora dos "beats" e rampas curtas de entrada/saída. */
function kf(name: string, rest: string, beats: Beat[], ramp = 2.5) {
  const stops: string[] = [`0% { ${rest} }`];
  [...beats].sort((a, b) => a.from - b.from).forEach(b => {
    stops.push(`${Math.max(0, b.from - ramp).toFixed(1)}% { ${rest} }`);
    stops.push(`${b.from.toFixed(1)}% { ${b.css} }`);
    stops.push(`${b.to.toFixed(1)}% { ${b.css} }`);
    stops.push(`${Math.min(100, b.to + ramp).toFixed(1)}% { ${rest} }`);
  });
  stops.push(`100% { ${rest} }`);
  return `@keyframes ${name} { ${stops.join(" ")} }`;
}

/** Janelas (em % do ciclo) das expressões, deslocadas por personagem para variar a ordem. */
function windows(i: number) {
  const o = (i % 3) * 4;
  return {
    mouthA: { from: 14 + o, to: 30 + o },
    eye: { from: 36 + o, to: 50 + o },
    brow: { from: 54 + o, to: 66 + o },
    mouthB: { from: 70 + o / 2, to: 84 + o / 2 },
    arm: { from: 8 + o, to: 62 + o },
  };
}

// Posição do braço em repouso, para onde todo gesto volta.
const ARM_REST = "transform: rotate(112deg)";

// Gera a animação do gesto do braço dentro da janela de tempo do personagem.
function armKeyframes(name: string, arm: Signature["arm"], w: { from: number; to: number }) {
  const span = w.to - w.from;
  const at = (k: number) => w.from + span * k;
  const r = (deg: number) => `transform: rotate(${deg}deg)`;
  const beats: Record<Signature["arm"], [number, string][]> = {
    wave: [[0.12, r(24)], [0.3, r(8)], [0.45, r(34)], [0.6, r(10)], [0.75, r(30)]],
    thumbs: [[0.15, r(20)], [0.4, r(14)], [0.6, r(22)], [0.8, r(16)]],
    flex: [[0.15, r(58)], [0.3, r(52)], [0.45, r(60)], [0.6, r(50)], [0.75, r(58)]],
    pump: [[0.12, r(30)], [0.25, r(6)], [0.38, r(34)], [0.5, r(6)], [0.62, r(34)], [0.75, r(8)]],
    peace: [[0.15, r(4)], [0.3, r(-6)], [0.45, r(4)], [0.6, r(-6)], [0.75, r(2)]],
  };
  const stops = [`0% { ${ARM_REST} }`, `${w.from.toFixed(1)}% { ${ARM_REST} }`];
  beats[arm].forEach(([k, css]) => stops.push(`${at(k).toFixed(1)}% { ${css} }`));
  stops.push(`${w.to.toFixed(1)}% { ${ARM_REST} }`, `100% { ${ARM_REST} }`);
  return `@keyframes ${name} { ${stops.join(" ")} }`;
}

/** CSS completo (keyframes + regras) do personagem `i`; escopo na classe `.lbm-${i}`. */
export function motionCss(i: number): string {
  const s = signatureOf(i);
  const w = windows(i);
  const n = `lbm${i}`;
  const scope = `.lbm-${i}`;
  const bd = (s.d * 0.7).toFixed(2);       // corpo um pouco mais rápido que o rosto
  const blink = (3.2 + (i % 5) * 0.28).toFixed(2); // piscar a cada 3,2 a 4,3 s

  const mouthWin = (which: "mouthA" | "mouthB") => w[which];
  const mouthShow = (name: string, wins: { from: number; to: number }[]) =>
    kf(name, "opacity: 0", wins.map(x => ({ ...x, css: "opacity: 1" })));
  const baseWins = [mouthWin("mouthA"), mouthWin("mouthB")];

  const css: string[] = [];
  css.push(`${scope} { --d: ${s.d}s; }`);
  css.push(`${scope} .lb-mouth-base { opacity: 1; }`);
  css.push(`${scope} .lb-m { opacity: 0; }`);
  css.push(`${scope} .lb-happy { opacity: 0; }`);
  css.push(`${scope} .lb-arm-wrap { transform: ${s.side === "l" ? "translate(200px, 0) scale(-1, 1)" : "none"}; }`);

  css.push(mouthShow(`${n}-mA`, [mouthWin("mouthA")]));
  css.push(mouthShow(`${n}-mB`, [mouthWin("mouthB")]));
  css.push(kf(`${n}-base`, "opacity: 1", baseWins.map(x => ({ ...x, css: "opacity: 0" }))));

  // olhos: efeito único no meio do ciclo
  const e = w.eye;
  const eyeCss: Record<Signature["eye"], string> = {
    "wink-l": `${kf(`${n}-el`, "transform: scaleY(1)", [{ ...e, css: "transform: scaleY(.08)" }])}`,
    "wink-r": `${kf(`${n}-er`, "transform: scaleY(1)", [{ ...e, css: "transform: scaleY(.08)" }])}`,
    happy: `${kf(`${n}-happy`, "opacity: 0", [{ ...e, css: "opacity: 1" }])} ${kf(`${n}-eyes-hide`, "opacity: 1", [{ ...e, css: "opacity: 0" }])}`,
    wide: kf(`${n}-eyes`, "transform: scale(1)", [{ ...e, css: "transform: scale(1.3)" }]),
    "look-l": kf(`${n}-eyes`, "transform: translateX(0)", [{ ...e, css: "transform: translateX(-4px)" }]),
    "look-r": kf(`${n}-eyes`, "transform: translateX(0)", [{ ...e, css: "transform: translateX(4px)" }]),
    squint: kf(`${n}-eyes`, "transform: scaleY(1)", [{ ...e, css: "transform: scaleY(.5)" }]),
  };
  css.push(eyeCss[s.eye]);

  // sobrancelhas
  const b = w.brow;
  const bw = (up: string) => ({ ...b, css: up });
  const L = "transform: translateY(0) rotate(0)";
  const browCss: Record<Signature["brow"], string> = {
    raise: `${kf(`${n}-bl`, L, [bw("transform: translateY(-6px)")])} ${kf(`${n}-br`, L, [bw("transform: translateY(-6px)")])}`,
    furrow: `${kf(`${n}-bl`, L, [bw("transform: translateY(3px) rotate(14deg)")])} ${kf(`${n}-br`, L, [bw("transform: translateY(3px) rotate(-14deg)")])}`,
    skeptic: `${kf(`${n}-bl`, L, [bw("transform: translateY(3px) rotate(6deg)")])} ${kf(`${n}-br`, L, [bw("transform: translateY(-8px) rotate(-10deg)")])}`,
    wiggle: `${kf(`${n}-bl`, L, [{ from: b.from, to: b.from + 3, css: "transform: translateY(-6px)" }, { from: b.from + 6, to: b.from + 9, css: "transform: translateY(-6px)" }], 1.2)} ${kf(`${n}-br`, L, [{ from: b.from + 3, to: b.from + 6, css: "transform: translateY(-6px)" }, { from: b.from + 9, to: b.from + 12, css: "transform: translateY(-6px)" }], 1.2)}`,
  };
  css.push(browCss[s.brow]);

  // corpo e cabeça (ritmo próprio)
  const bodyKf: Record<Signature["body"], string> = {
    sway: `@keyframes ${n}-body { 0%,100% { transform: translateX(0) rotate(0) } 25% { transform: translateX(-5px) rotate(-1.4deg) } 75% { transform: translateX(5px) rotate(1.4deg) } }`,
    bounce: `@keyframes ${n}-body { 0%,100% { transform: translateY(0) } 20% { transform: translateY(-5px) } 40% { transform: translateY(0) } 60% { transform: translateY(-5px) } 80% { transform: translateY(0) } }`,
    nod: `@keyframes ${n}-body { 0%,100% { transform: translateY(0) } 50% { transform: translateY(2px) } }`,
    lean: `@keyframes ${n}-body { 0%,100% { transform: rotate(0) translateX(0) } 30% { transform: rotate(-3.5deg) translateX(-3px) } 70% { transform: rotate(3.5deg) translateX(3px) } }`,
    shimmy: `@keyframes ${n}-body { 0%,100% { transform: translateX(0) } 12% { transform: translateX(-3px) } 24% { transform: translateX(3px) } 36% { transform: translateX(-3px) } 48% { transform: translateX(0) } }`,
  };
  css.push(bodyKf[s.body]);
  const dir = i % 2 ? 1 : -1;
  const nodAmt = s.body === "nod" ? 5 : 2.5;
  css.push(`@keyframes ${n}-head { 0%,100% { transform: rotate(0) translateY(0) } 35% { transform: rotate(${dir * 3}deg) translateY(${s.body === "nod" ? 3 : 0}px) } 70% { transform: rotate(${-dir * nodAmt}deg) translateY(0) } }`);
  css.push(`@keyframes ${n}-blink { 0%, 88%, 100% { transform: scaleY(1) } 92% { transform: scaleY(.08) } }`);
  css.push(armKeyframes(`${n}-arm`, s.arm, w.arm));

  const dl = `${s.phase.toFixed(2)}s`;
  css.push(`@media (prefers-reduced-motion: no-preference) {
    ${scope} .lb-body { animation: ${n}-body ${bd}s ease-in-out ${dl} infinite; }
    ${scope} .lb-head { animation: ${n}-head ${(s.d * 1.25).toFixed(2)}s ease-in-out ${dl} infinite; }
    ${scope} .lb-eye { animation: ${n}-blink ${blink}s ease-in-out ${dl} infinite; }
    ${scope} .lb-m-a { animation: ${n}-mA ${s.d}s ease-in-out ${dl} infinite; }
    ${scope} .lb-m-b { animation: ${n}-mB ${s.d}s ease-in-out ${dl} infinite; }
    ${scope} .lb-mouth-base { animation: ${n}-base ${s.d}s ease-in-out ${dl} infinite; }
    ${scope} .lb-brow-l { animation: ${n}-bl ${s.d}s ease-in-out ${dl} infinite; }
    ${scope} .lb-brow-r { animation: ${n}-br ${s.d}s ease-in-out ${dl} infinite; }
    ${scope} .lb-arm { animation: ${n}-arm ${s.d}s ease-in-out ${dl} infinite; }
    ${s.eye === "wink-l" ? `${scope} .lb-wk-l { animation: ${n}-el ${s.d}s ease-in-out ${dl} infinite; }` : ""}
    ${s.eye === "wink-r" ? `${scope} .lb-wk-r { animation: ${n}-er ${s.d}s ease-in-out ${dl} infinite; }` : ""}
    ${s.eye === "happy" ? `${scope} .lb-happy { animation: ${n}-happy ${s.d}s ease-in-out ${dl} infinite; } ${scope} .lb-eyes-g { animation: ${n}-eyes-hide ${s.d}s ease-in-out ${dl} infinite; }` : ""}
    ${["wide", "look-l", "look-r", "squint"].includes(s.eye) ? `${scope} .lb-eyes-g { animation: ${n}-eyes ${s.d}s ease-in-out ${dl} infinite; }` : ""}
  }`);
  return css.join("\n");
}
