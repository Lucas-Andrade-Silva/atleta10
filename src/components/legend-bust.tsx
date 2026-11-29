// Retrato 2D (busto) das lendas fictícias do Atleta10, no estilo de mascote de app:
// rosto, ombros e a camisa 10. Desenho vetorial original; não representa pessoa real.
import type { Coach } from "@/lib/catalog";

const LILAC = "#7B3FF2";
const LIME = "#CFF500";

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

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/**
 * Busto da lenda: da barriga para cima, com rosto. `mood` muda a expressão base.
 * `animated` liga uma animação lenta que sempre volta à pose padrão: piscar,
 * balançar de leve para os lados, mexer a sobrancelha, fazer uma expressão e
 * acenar. Cada personagem tem ritmo e expressão próprios (derivados do nome) e
 * a animação respeita "reduzir movimento" do aparelho.
 */
export function LegendBust({ coach, size = 120, mood = "smile", bg = true, animated = true }:
  { coach: Coach; size?: number; mood?: "smile" | "grin" | "focus"; bg?: boolean; animated?: boolean }) {
  const skin = coach.skin;
  const shade = "rgba(0,0,0,.12)";
  const h = hash(coach.name);
  const variant = ["grin", "wink", "wow"][h % 3];
  const dur = 8 + (h % 5);                 // 8 a 12 s por ciclo (lento)
  const delay = -((h >> 3) % dur);         // cada um começa num ponto diferente
  const cls = animated ? `lb lb-${variant}` : "lb";
  const id = `clip-${coach.name}`;
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" className={cls}
      style={{ ["--d" as string]: `${dur}s`, ["--dl" as string]: `${delay}s` }}
      aria-label={`${coach.name}, ${coach.role}: personagem fictício do Atleta10`}>
      {bg && <circle cx={100} cy={100} r={100} fill="#2A1A55" />}
      <clipPath id={id}><circle cx={100} cy={100} r={100} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {/* braço que acena: fica para fora do quadro e sobe de vez em quando */}
        <g className="lb-arm">
          <line x1={160} y1={176} x2={160} y2={150} stroke={LILAC} strokeWidth={22} strokeLinecap="round" />
          <line x1={160} y1={156} x2={160} y2={126} stroke={skin} strokeWidth={14} strokeLinecap="round" />
          <circle cx={160} cy={118} r={9} fill={skin} />
        </g>
        <g className="lb-body">
          {/* camisa */}
          <path d="M 14 210 Q 18 150 70 140 L 130 140 Q 182 150 186 210 Z" fill={LILAC} />
          <path d="M 76 140 Q 100 168 124 140 Z" fill={LIME} />
          <path d="M 82 140 Q 100 160 118 140 Z" fill={LILAC} />
          <text x={100} y={192} textAnchor="middle" fontSize={34} fontWeight={900} fill={LIME}
            fontFamily="system-ui, -apple-system, sans-serif">10</text>
          {/* pescoço */}
          <path d="M 86 118 L 86 146 Q 100 160 114 146 L 114 118 Z" fill={skin} />
          <path d="M 86 130 Q 100 142 114 130 L 114 140 Q 100 152 86 140 Z" fill={shade} />
          <g className="lb-head">
            {/* orelhas e cabeça */}
            <ellipse cx={61} cy={94} rx={8} ry={11} fill={skin} />
            <ellipse cx={139} cy={94} rx={8} ry={11} fill={skin} />
            <Hair c={coach} />
            <ellipse cx={100} cy={92} rx={39} ry={44} fill={skin} />
            {/* cabelo da frente (franja) */}
            {coach.hair === "buzz"
              ? <path d="M 64 78 Q 100 50 136 78 Q 136 66 100 58 Q 64 66 64 78 Z" fill={coach.hairColor} opacity={0.9} />
              : <path d="M 62 84 Q 70 56 100 54 Q 132 56 138 84 Q 126 66 100 66 Q 76 66 62 84 Z" fill={coach.hairColor} />}
            {/* faixa de cabeça */}
            <rect x={62} y={70} width={76} height={9} rx={4.5} fill={LIME} />
            {/* olhos */}
            <ellipse className="lb-eye lb-eye-l" cx={84} cy={96} rx={5} ry={mood === "focus" ? 4 : 6} fill="#16111F" />
            <ellipse className="lb-eye lb-eye-r" cx={116} cy={96} rx={5} ry={mood === "focus" ? 4 : 6} fill="#16111F" />
            <circle cx={85.5} cy={94} r={1.7} fill="#fff" />
            <circle cx={117.5} cy={94} r={1.7} fill="#fff" />
            {/* sobrancelhas */}
            <path className="lb-brows" d={mood === "focus" ? "M 76 84 L 92 87 M 124 84 L 108 87" : "M 76 85 Q 84 80 92 85 M 108 85 Q 116 80 124 85"}
              stroke={coach.hairColor} strokeWidth={3.5} strokeLinecap="round" fill="none" />
            <path d="M 99 98 Q 96 108 101 110" stroke="rgba(0,0,0,.22)" strokeWidth={2.5} strokeLinecap="round" fill="none" />
            {/* boca: a base e uma expressão que aparece por alguns segundos */}
            <g className="lb-mouth-base">
              {mood === "grin"
                ? <path d="M 82 114 Q 100 134 118 114 Z" fill="#fff" stroke="#16111F" strokeWidth={2.5} strokeLinejoin="round" />
                : mood === "focus"
                  ? <path d="M 90 120 L 110 120" stroke="#16111F" strokeWidth={3.5} strokeLinecap="round" />
                  : <path d="M 86 116 Q 100 128 114 116" stroke="#16111F" strokeWidth={3.5} strokeLinecap="round" fill="none" />}
            </g>
            {animated && (
              <g className="lb-mouth-alt">
                {variant === "wow"
                  ? <ellipse cx={100} cy={120} rx={7} ry={9} fill="#16111F" />
                  : <path d="M 82 114 Q 100 134 118 114 Z" fill="#fff" stroke="#16111F" strokeWidth={2.5} strokeLinejoin="round" />}
              </g>
            )}
            <circle cx={76} cy={110} r={6} fill="#FF7A8A" opacity={0.28} />
            <circle cx={124} cy={110} r={6} fill="#FF7A8A" opacity={0.28} />
          </g>
        </g>
      </g>
    </svg>
  );
}
