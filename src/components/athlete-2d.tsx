// Personagem 2D de referência das trilhas. Desenho vetorial original, em estilo
// plano, com a camisa do Atleta10: não representa nenhum atleta real (uso de
// imagem de pessoa real exige autorização; ver docs/research/catalogo-progressao-exercicios.md).
import type { Coach, Motion } from "@/lib/catalog";

// Um ponto do desenho, em coordenadas x e y.
type Pt = [number, number];
// Pose do personagem: posição do pescoço, quadril, cotovelos, mãos, joelhos e pés, além da bola
// e de se o personagem está no ar.
type Pose = {
  neck: Pt; hip: Pt;
  lElbow: Pt; lHand: Pt; rElbow: Pt; rHand: Pt;
  lKnee: Pt; lFoot: Pt; rKnee: Pt; rFoot: Pt;
  ball?: Pt; air?: boolean;
};

// Coordenadas num quadro de 200 x 220, chão em y = 205. "l" fica atrás, "r" na frente.
const POSES: Record<Motion, Pose> = {
  jump: { neck: [100, 70], hip: [100, 120], lElbow: [82, 48], lHand: [78, 22], rElbow: [118, 48], rHand: [122, 22], lKnee: [92, 150], lFoot: [90, 182], rKnee: [108, 150], rFoot: [112, 182], air: true },
  block: { neck: [100, 68], hip: [100, 118], lElbow: [84, 46], lHand: [80, 18], rElbow: [116, 46], rHand: [120, 18], lKnee: [96, 150], lFoot: [95, 184], rKnee: [105, 150], rFoot: [106, 184], air: true },
  approach: { neck: [110, 85], hip: [95, 128], lElbow: [80, 112], lHand: [66, 128], rElbow: [92, 110], rHand: [78, 124], lKnee: [112, 160], lFoot: [128, 200], rKnee: [82, 160], rFoot: [70, 198] },
  spike: { neck: [100, 68], hip: [98, 118], lElbow: [80, 60], lHand: [70, 40], rElbow: [124, 52], rHand: [128, 26], lKnee: [90, 148], lFoot: [80, 172], rKnee: [108, 146], rFoot: [118, 176], ball: [142, 18], air: true },
  set: { neck: [100, 72], hip: [100, 122], lElbow: [84, 58], lHand: [93, 38], rElbow: [116, 58], rHand: [107, 38], lKnee: [90, 162], lFoot: [86, 203], rKnee: [110, 162], rFoot: [114, 203], ball: [100, 22] },
  bump: { neck: [100, 82], hip: [96, 130], lElbow: [108, 108], lHand: [124, 122], rElbow: [112, 106], rHand: [126, 120], lKnee: [110, 165], lFoot: [100, 203], rKnee: [84, 165], rFoot: [80, 203], ball: [134, 106] },
  serve: { neck: [100, 72], hip: [100, 122], lElbow: [84, 90], lHand: [80, 110], rElbow: [118, 50], rHand: [120, 26], lKnee: [92, 162], lFoot: [86, 203], rKnee: [108, 162], rFoot: [114, 203], ball: [124, 13] },
  squat: { neck: [96, 100], hip: [90, 148], lElbow: [112, 108], lHand: [132, 110], rElbow: [116, 104], rHand: [136, 106], lKnee: [112, 162], lFoot: [100, 203], rKnee: [118, 160], rFoot: [108, 203] },
  lateral: { neck: [100, 92], hip: [100, 138], lElbow: [76, 104], lHand: [58, 96], rElbow: [124, 104], rHand: [142, 96], lKnee: [78, 165], lFoot: [62, 203], rKnee: [122, 165], rFoot: [138, 203] },
  sprint: { neck: [112, 78], hip: [96, 124], lElbow: [84, 104], lHand: [78, 124], rElbow: [124, 100], rHand: [134, 82], lKnee: [88, 160], lFoot: [74, 198], rKnee: [118, 150], rFoot: [110, 178] },
  dribble: { neck: [98, 90], hip: [96, 136], lElbow: [82, 112], lHand: [74, 126], rElbow: [116, 118], rHand: [122, 140], lKnee: [84, 166], lFoot: [74, 203], rKnee: [112, 166], rFoot: [118, 203], ball: [124, 178] },
  shot: { neck: [100, 70], hip: [100, 120], lElbow: [92, 50], lHand: [100, 30], rElbow: [112, 48], rHand: [108, 26], lKnee: [95, 152], lFoot: [94, 186], rKnee: [106, 152], rFoot: [108, 186], ball: [106, 15], air: true },
  pass: { neck: [100, 76], hip: [98, 124], lElbow: [118, 96], lHand: [136, 94], rElbow: [118, 92], rHand: [136, 90], lKnee: [88, 162], lFoot: [80, 203], rKnee: [112, 162], rFoot: [120, 203], ball: [148, 92] },
  rebound: { neck: [100, 66], hip: [100, 116], lElbow: [84, 46], lHand: [90, 22], rElbow: [116, 46], rHand: [110, 22], lKnee: [90, 146], lFoot: [86, 176], rKnee: [110, 146], rFoot: [114, 176], ball: [100, 13], air: true },
  dig: { neck: [110, 108], hip: [92, 146], lElbow: [126, 128], lHand: [140, 140], rElbow: [128, 126], rHand: [142, 138], lKnee: [76, 180], lFoot: [56, 203], rKnee: [124, 170], rFoot: [132, 203], ball: [152, 128] },
  plank: { neck: [132, 160], hip: [86, 168], lElbow: [130, 196], lHand: [154, 198], rElbow: [134, 196], rHand: [158, 198], lKnee: [60, 180], lFoot: [32, 196], rKnee: [62, 182], rFoot: [34, 198] },
  balance: { neck: [100, 74], hip: [100, 124], lElbow: [80, 96], lHand: [64, 104], rElbow: [120, 96], rHand: [136, 104], lKnee: [98, 164], lFoot: [98, 203], rKnee: [118, 148], rFoot: [108, 172] },
  layup: { neck: [102, 68], hip: [98, 118], lElbow: [86, 90], lHand: [80, 108], rElbow: [116, 46], rHand: [122, 24], lKnee: [94, 154], lFoot: [86, 186], rKnee: [116, 138], rFoot: [112, 166], ball: [126, 13], air: true },
};

// Cores da camisa, dos detalhes e do short do uniforme do Atleta10.
const LILAC = "#7B3FF2";
const LIME = "#CFF500";
const SHORTS = "#1E1B2E";

// Funções de geometria do desenho: direção entre dois pontos, soma e ponto intermediário.
function unit(a: Pt, b: Pt): Pt {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const n = Math.hypot(dx, dy) || 1;
  return [dx / n, dy / n];
}
const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const line = (...pts: Pt[]) => pts.map(p => p.join(",")).join(" ");

// Desenha o cabelo do personagem conforme o estilo e a cor definidos na trilha.
function Hair({ c, head, dir }: { c: Coach; head: Pt; dir: Pt }) {
  const [x, y] = head;
  const back: Pt = [-dir[0], -dir[1]]; // para trás da cabeça (oposto ao "para cima" do tronco)
  const cap = <path d={`M ${x - 13} ${y - 1} A 13 13 0 0 1 ${x + 13} ${y - 1} Q ${x} ${y - 9} ${x - 13} ${y - 1} Z`} fill={c.hairColor} />;
  switch (c.hair) {
    case "buzz":
      return <path d={`M ${x - 12.5} ${y - 2} A 12.5 12.5 0 0 1 ${x + 12.5} ${y - 2} Q ${x} ${y - 6} ${x - 12.5} ${y - 2} Z`} fill={c.hairColor} opacity={0.85} />;
    case "short":
      return cap;
    case "curly":
      return <g fill={c.hairColor}>{[-11, -5.5, 0, 5.5, 11].map((dx, i) => <circle key={i} cx={x + dx} cy={y - 8 - (i % 2) * 3} r={6} />)}{cap}</g>;
    case "bun":
      return <g fill={c.hairColor}>{cap}<circle cx={x - 1} cy={y - 17} r={6.5} /></g>;
    case "ponytail":
      return <g fill={c.hairColor}>{cap}<path d={`M ${x - 10} ${y - 6} Q ${x - 24 + back[0] * 4} ${y + 2} ${x - 18} ${y + 20} Q ${x - 14} ${y + 6} ${x - 6} ${y - 2} Z`} /></g>;
    case "braids":
      return <g fill={c.hairColor} stroke={c.hairColor} strokeLinecap="round">{cap}
        <line x1={x - 11} y1={y} x2={x - 13} y2={y + 22} strokeWidth={4} /><line x1={x + 11} y1={y} x2={x + 13} y2={y + 22} strokeWidth={4} /></g>;
  }
}

/** Desenho do personagem da trilha na pose do exercício. */
export function Athlete2D({ coach, motion, size = 120, ring = true }: { coach: Coach; motion: Motion; size?: number; ring?: boolean }) {
  const p = POSES[motion] ?? POSES.jump;
  const up = unit(p.hip, p.neck);            // direção do tronco
  const side: Pt = [-up[1], up[0]];          // perpendicular (largura do corpo)
  const head = add(p.neck, up, 17);
  const lSh = add(p.neck, side, 13), rSh = add(p.neck, side, -13);
  const lHip = add(p.hip, side, 9), rHip = add(p.hip, side, -9);
  const skin = coach.skin;
  const chest = lerp(p.neck, p.hip, 0.42);
  // camisa um pouco mais larga que os ombros/quadril
  const torso = line(add(lSh, side, 3), add(rSh, side, -3), add(rHip, side, -4), add(lHip, side, 4));

  const arm = (sh: Pt, el: Pt, hand: Pt, back: boolean) => (
    <g opacity={back ? 0.92 : 1}>
      <polyline points={line(sh, el, hand)} fill="none" stroke={skin} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={sh[0]} y1={sh[1]} x2={lerp(sh, el, 0.45)[0]} y2={lerp(sh, el, 0.45)[1]} stroke={LILAC} strokeWidth={13} strokeLinecap="round" />
    </g>
  );
  const leg = (hp: Pt, knee: Pt, foot: Pt, back: boolean) => {
    const toe = add(foot, unit(knee, foot)[0] >= 0 || p.air ? [1, 0] : [1, 0], 6);
    return (
      <g opacity={back ? 0.92 : 1}>
        <polyline points={line(hp, knee, foot)} fill="none" stroke={skin} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={hp[0]} y1={hp[1]} x2={lerp(hp, knee, 0.55)[0]} y2={lerp(hp, knee, 0.55)[1]} stroke={SHORTS} strokeWidth={17} strokeLinecap="round" />
        <line x1={lerp(knee, foot, 0.62)[0]} y1={lerp(knee, foot, 0.62)[1]} x2={foot[0]} y2={foot[1]} stroke="#FFFFFF" strokeWidth={11} strokeLinecap="round" />
        <line x1={foot[0] - 3} y1={foot[1] + 2} x2={toe[0]} y2={toe[1] + 2} stroke="#111014" strokeWidth={8} strokeLinecap="round" />
      </g>
    );
  };

  const shadowW = p.air ? 26 : 40;
  const ballColor = motion === "dribble" || motion === "shot" || motion === "pass" || motion === "rebound" || motion === "layup" ? "#E8742A" : "#F5F3EE";

  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} role="img"
      aria-label={`${coach.name}, ${coach.role}: personagem fictício do Atleta10`}>
      {ring && <circle cx={100} cy={110} r={98} fill={LILAC} opacity={0.28} />}
      <ellipse cx={100} cy={208} rx={shadowW} ry={5} fill="#000" opacity={0.18} />
      {leg(lHip, p.lKnee, p.lFoot, true)}
      {arm(lSh, p.lElbow, p.lHand, true)}
      <polygon points={torso} fill={LILAC} stroke={LILAC} strokeWidth={6} strokeLinejoin="round" />
      <text x={chest[0]} y={chest[1] + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill={LIME}
        style={{ fontFamily: "var(--font)" }}
        transform={`rotate(${(Math.atan2(up[1], up[0]) * 180) / Math.PI + 90} ${chest[0]} ${chest[1]})`}>10</text>
      {leg(rHip, p.rKnee, p.rFoot, false)}
      <line x1={p.neck[0]} y1={p.neck[1]} x2={add(p.neck, up, 6)[0]} y2={add(p.neck, up, 6)[1]} stroke={skin} strokeWidth={9} strokeLinecap="round" />
      <circle cx={head[0]} cy={head[1]} r={13} fill={skin} />
      <Hair c={coach} head={head} dir={up} />
      {arm(rSh, p.rElbow, p.rHand, false)}
      {p.ball && (
        <g>
          <circle cx={p.ball[0]} cy={p.ball[1]} r={9} fill={ballColor} stroke="#1E1B2E" strokeWidth={1.5} />
          {ballColor === "#F5F3EE"
            ? <path d={`M ${p.ball[0] - 9} ${p.ball[1]} Q ${p.ball[0]} ${p.ball[1] - 6} ${p.ball[0] + 9} ${p.ball[1]} M ${p.ball[0]} ${p.ball[1] - 9} Q ${p.ball[0] + 5} ${p.ball[1]} ${p.ball[0]} ${p.ball[1] + 9}`} fill="none" stroke={LILAC} strokeWidth={1.5} />
            : <path d={`M ${p.ball[0] - 9} ${p.ball[1]} H ${p.ball[0] + 9} M ${p.ball[0]} ${p.ball[1] - 9} V ${p.ball[1] + 9}`} stroke="#1E1B2E" strokeWidth={1.2} />}
        </g>
      )}
    </svg>
  );
}
