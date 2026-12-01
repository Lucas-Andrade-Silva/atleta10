// Retrato 2D (busto) das lendas fictícias do Atleta10, no estilo de mascote de app:
// rosto, ombros e a camisa 10. Desenho vetorial original; não representa pessoa real.
import { GROUPS, type Coach } from "@/lib/catalog";
import { ARMS, MOUTHS, motionCss, signatureOf } from "@/lib/legend-motion";

// Cores da camisa do Atleta10 usadas no busto.
const LILAC = "#7B3FF2";
const LIME = "#CFF500";

// Desenha o cabelo da lenda conforme o estilo e a cor definidos na trilha.
function Hair({ c }: { c: Coach }) {
  const f = c.hairColor;
  switch (c.hair) {
    case "buzz":
      return <path d="M 62 78 Q 62 40 100 40 Q 138 40 138 78 Q 124 58 100 58 Q 76 58 62 78 Z" fill={f} opacity={0.9} />;
    case "short":
      return <path d="M 60 84 Q 56 36 100 34 Q 144 36 140 84 Q 132 56 100 54 Q 68 56 60 84 Z" fill={f} />;
    case "curly":
      return (
        <g fill={f}>
          {[[66, 56], [80, 42], [100, 36], [120, 42], [134, 56], [60, 74], [140, 74]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} />)}
        </g>
      );
    case "bun":
      return (
        <g fill={f}>
          <path d="M 60 84 Q 58 38 100 36 Q 142 38 140 84 Q 130 58 100 56 Q 70 58 60 84 Z" />
          <circle cx={100} cy={26} r={15} />
        </g>
      );
    case "ponytail":
      return (
        <g fill={f}>
          <path d="M 60 84 Q 58 38 100 36 Q 142 38 140 84 Q 130 58 100 56 Q 70 58 60 84 Z" />
          <path d="M 138 70 Q 168 78 160 120 Q 150 96 134 88 Z" />
        </g>
      );
    case "braids":
      return (
        <g fill={f} stroke={f} strokeLinecap="round">
          <path d="M 60 86 Q 56 36 100 34 Q 144 36 140 86 Q 130 56 100 54 Q 70 56 60 86 Z" />
          <line x1={62} y1={84} x2={54} y2={142} strokeWidth={9} />
          <line x1={138} y1={84} x2={146} y2={142} strokeWidth={9} />
          <line x1={70} y1={90} x2={66} y2={138} strokeWidth={7} />
          <line x1={130} y1={90} x2={134} y2={138} strokeWidth={7} />
        </g>
      );
  }
}

// Cor escura usada nos traços do rosto, como olhos e boca.
const DARK = "#16111F";

/** Bocas disponíveis; cada personagem usa duas delas, em momentos diferentes do ciclo. */
function Mouth({ kind }: { kind: (typeof MOUTHS)[number] }) {
  switch (kind) {
    case "grin":
      return <path d="M 82 114 Q 100 134 118 114 Z" fill="#fff" stroke={DARK} strokeWidth={2.5} strokeLinejoin="round" />;
    case "wow":
      return <ellipse cx={100} cy={121} rx={7} ry={9} fill={DARK} />;
    case "smirk":
      return (
        <g fill="none" stroke={DARK} strokeWidth={3.5} strokeLinecap="round">
          <path d="M 86 120 Q 104 126 118 112" />
          <path d="M 121 109 L 123 114" strokeWidth={2.5} />
        </g>
      );
    case "tongue":
      return (
        <g>
          <path d="M 84 114 Q 100 130 116 114 Z" fill={DARK} stroke={DARK} strokeWidth={2.5} strokeLinejoin="round" />
          <ellipse cx={100} cy={123} rx={8} ry={6} fill="#FF6B81" />
        </g>
      );
    case "laugh":
      return (
        <g>
          <path d="M 80 111 Q 100 144 120 111 Z" fill={DARK} stroke={DARK} strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M 85 112 Q 100 118 115 112 L 113 117 Q 100 121 87 117 Z" fill="#fff" />
        </g>
      );
    case "flat":
      return <path d="M 88 121 L 112 121 M 112 121 L 115 118" stroke={DARK} strokeWidth={3.5} strokeLinecap="round" fill="none" />;
  }
}

// Contorno leve das mãos e dos braços.
const OUTLINE = "rgba(0,0,0,.28)";

// Formatos de mão usados nos gestos: aberta, fechada, polegar para cima e sinal de paz.
type HandKind = "open" | "fist" | "thumbs" | "peace";
const HAND_FOR: Record<(typeof ARMS)[number], HandKind> = { wave: "open", thumbs: "thumbs", flex: "fist", pump: "fist", peace: "peace" };

/** Mão com dedos, desenhada acima do pulso (160, 127) com os dedos para cima. */
function Hand({ kind, skin, big = false }: { kind: HandKind; skin: string; big?: boolean }) {
  const line = { stroke: OUTLINE, strokeWidth: 1.2, strokeLinejoin: "round" as const };
  // dedo: retângulo arredondado que nasce em (x, y) e sobe h, inclinado a graus a partir da base
  const finger = (x: number, h: number, a = 0, w = 4.4) => (
    <rect key={`${x}-${h}`} x={x} y={110 - h} width={w} height={h + 4} rx={w / 2} fill={skin} {...line}
      transform={`rotate(${a} ${x + w / 2} 112)`} />
  );
  const knuckles = [154.4, 158.8, 163.2, 167.4].map(x => <circle key={x} cx={x} cy={112} r={2.6} fill={skin} {...line} />);
  const creases = <path d="M 156.8 114 L 156.8 121 M 161.2 114 L 161.2 121 M 165.4 114 L 165.4 121" stroke={OUTLINE} strokeWidth={1} strokeLinecap="round" fill="none" />;
  const palm = <rect x={151.5} y={109} width={17} height={19} rx={6} fill={skin} {...line} />;
  const scale = big ? 1.18 : 1;
  const wrap = (children: React.ReactNode) => <g transform={`translate(160 127) scale(${scale}) translate(-160 -127)`}>{children}</g>;
  switch (kind) {
    case "open":
      return wrap(
        <g>
          {finger(152, 10, -9)}{finger(156.4, 13, -3)}{finger(160.8, 14.5, 2)}{finger(165.2, 12.5, 8)}
          {palm}
          {/* polegar aberto para o lado */}
          <rect x={167.5} y={114} width={4.8} height={12} rx={2.4} fill={skin} {...line} transform="rotate(38 170 124)" />
        </g>,
      );
    case "fist":
      return wrap(
        <g>
          {palm}{knuckles}{creases}
          {/* polegar cruzado na frente dos dedos */}
          <rect x={153.5} y={118} width={14} height={5.4} rx={2.7} fill={skin} {...line} />
        </g>,
      );
    case "thumbs":
      return wrap(
        <g>
          {/* punho visto de lado: quatro dedos enrolados em faixas, com o polegar grosso para cima */}
          <rect x={151.5} y={111} width={18} height={18} rx={6} fill={skin} {...line} />
          {[113.5, 118, 122.5, 127].map(y => <rect key={y} x={152.5} y={y - 2} width={16} height={4.4} rx={2.2} fill={skin} {...line} />)}
          <rect x={153.5} y={95.5} width={8.4} height={20} rx={4.2} fill={skin} {...line} />
          <path d="M 155.5 104 Q 157.7 106 160 104" stroke={OUTLINE} strokeWidth={1} fill="none" strokeLinecap="round" />
        </g>,
      );
    case "peace":
      return wrap(
        <g>
          {finger(157.6, 15, -10)}{finger(163.2, 15, 10)}
          {palm}
          <circle cx={154.4} cy={112} r={2.6} fill={skin} {...line} /><circle cx={167.8} cy={112} r={2.6} fill={skin} {...line} />
          <rect x={153.5} y={118} width={14} height={5.4} rx={2.7} fill={skin} {...line} />
        </g>,
      );
  }
}

/**
 * Busto da lenda: da barriga para cima, com rosto. mood muda a expressão base.
 * animated liga a animação própria do personagem (assinatura em lib/legend-motion.ts):
 * duas expressões de boca, um efeito nos olhos (piscadinha, olhar de lado, olhos
 * arregalados, sorriso nos olhos...), sobrancelhas, balanço do corpo e um gesto
 * do braço. Ritmo de 5 a 7 s por ciclo, sempre voltando à pose padrão; respeita
 * "reduzir movimento" do aparelho.
 */
export function LegendBust({ coach, size = 120, mood = "smile", bg = true, animated = true }:
  { coach: Coach; size?: number; mood?: "smile" | "grin" | "focus"; bg?: boolean; animated?: boolean }) {
  const skin = coach.skin;
  const shade = "rgba(0,0,0,.12)";
  const idx = Math.max(0, GROUPS.findIndex(g => g.coach.name === coach.name));
  const sig = signatureOf(idx);
  const css = animated ? motionCss(idx) : "";
  const id = `clip-${coach.name}`;
  const eyeRy = mood === "focus" ? 4 : 6;
  const browsFocus = mood === "focus";
  const browL = browsFocus ? "M 76 84 L 92 87" : "M 76 85 Q 84 80 92 85";
  const browR = browsFocus ? "M 124 84 L 108 87" : "M 108 85 Q 116 80 124 85";
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" className={animated ? `lb lbm-${idx}` : "lb"}
      aria-label={`${coach.name}, ${coach.role}: personagem fictício do Atleta10`}>
      {animated && <style>{css}</style>}
      {bg && <circle cx={100} cy={100} r={100} fill="#2A1A55" />}
      <clipPath id={id}><circle cx={100} cy={100} r={100} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {/* braço do gesto: fica fora do quadro e sobe de vez em quando */}
        <g className="lb-arm-wrap">
          <g className="lb-arm">
            {/* antebraço afinando para o pulso, com contorno leve */}
            <path d="M 151 158 L 169 158 L 166 127 L 154 127 Z" fill={skin} stroke={OUTLINE} strokeWidth={1.2} strokeLinejoin="round" />
            {/* manga da camisa com punho limão */}
            <rect x={147} y={150} width={26} height={30} rx={10} fill={LILAC} />
            <rect x={148} y={150} width={24} height={5} rx={2.5} fill={LIME} />
            <Hand kind={HAND_FOR[sig.arm]} skin={skin} big={sig.arm === "flex"} />
          </g>
        </g>
        <g className="lb-body">
          {/* camisa */}
          <path d="M 14 210 Q 18 150 70 140 L 130 140 Q 182 150 186 210 Z" fill={LILAC} />
          <path d="M 76 140 Q 100 168 124 140 Z" fill={LIME} />
          <path d="M 82 140 Q 100 160 118 140 Z" fill={LILAC} />
          <text x={100} y={192} textAnchor="middle" fontSize={34} fontWeight={800} fill={LIME}
            style={{ fontFamily: "var(--font)" }}>10</text>
          {/* pescoço */}
          <path d="M 86 118 L 86 146 Q 100 160 114 146 L 114 118 Z" fill={skin} />
          <path d="M 86 130 Q 100 142 114 130 L 114 140 Q 100 152 86 140 Z" fill={shade} />
          <g className="lb-head">
            {/* orelhas e cabeça */}
            <ellipse cx={61} cy={94} rx={8} ry={11} fill={skin} />
            <ellipse cx={139} cy={94} rx={8} ry={11} fill={skin} />
            <Hair c={coach} />
            <ellipse cx={100} cy={92} rx={39} ry={44} fill={skin} />
            {coach.hair === "buzz"
              ? <path d="M 64 78 Q 100 50 136 78 Q 136 66 100 58 Q 64 66 64 78 Z" fill={coach.hairColor} opacity={0.9} />
              : <path d="M 62 84 Q 70 56 100 54 Q 132 56 138 84 Q 126 66 100 66 Q 76 66 62 84 Z" fill={coach.hairColor} />}
            <rect x={62} y={70} width={76} height={9} rx={4.5} fill={LIME} />
            {/* olhos: piscar (lb-eye), efeito do personagem (lb-eyes-g e lb-wk) */}
            <g className="lb-eyes-g">
              <g className="lb-eye lb-eye-l"><g className="lb-wk-l">
                <ellipse cx={84} cy={96} rx={5} ry={eyeRy} fill={DARK} /><circle cx={85.5} cy={94} r={1.7} fill="#fff" />
              </g></g>
              <g className="lb-eye lb-eye-r"><g className="lb-wk-r">
                <ellipse cx={116} cy={96} rx={5} ry={eyeRy} fill={DARK} /><circle cx={117.5} cy={94} r={1.7} fill="#fff" />
              </g></g>
            </g>
            {/* olhos felizes (aparecem no lugar dos olhos) */}
            <path className="lb-happy" d="M 76 99 Q 84 89 92 99 M 108 99 Q 116 89 124 99" stroke={DARK} strokeWidth={4} strokeLinecap="round" fill="none" />
            {/* sobrancelhas, cada uma por conta própria */}
            <path className="lb-brow-l" d={browL} stroke={coach.hairColor} strokeWidth={3.5} strokeLinecap="round" fill="none" />
            <path className="lb-brow-r" d={browR} stroke={coach.hairColor} strokeWidth={3.5} strokeLinecap="round" fill="none" />
            <path d="M 99 98 Q 96 108 101 110" stroke="rgba(0,0,0,.22)" strokeWidth={2.5} strokeLinecap="round" fill="none" />
            {/* boca: a base e duas expressões que aparecem em momentos diferentes */}
            <g className="lb-mouth-base">
              {mood === "grin"
                ? <Mouth kind="grin" />
                : mood === "focus"
                  ? <Mouth kind="flat" />
                  : <path d="M 86 116 Q 100 128 114 116" stroke={DARK} strokeWidth={3.5} strokeLinecap="round" fill="none" />}
            </g>
            {animated && <g className="lb-m lb-m-a"><Mouth kind={sig.mouthA} /></g>}
            {animated && <g className="lb-m lb-m-b"><Mouth kind={sig.mouthB} /></g>}
            <circle cx={76} cy={110} r={6} fill="#FF7A8A" opacity={0.28} />
            <circle cx={124} cy={110} r={6} fill="#FF7A8A" opacity={0.28} />
          </g>
        </g>
      </g>
    </svg>
  );
}
