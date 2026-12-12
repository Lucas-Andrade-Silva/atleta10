// Análise de discretização temporal do tempo de voo. Mostra quanto erro a taxa de quadros, sozinha,
// pode causar na altura do salto, quando a decolagem e a aterrissagem só são vistas no quadro seguinte
// ao evento. Não usa o motor, a pose, a interpolação nem câmera: é só a aritmética do quadro.
// Combina 31 tempos de voo (300 a 600 ms, de 10 em 10) com 100 fases de amostragem, em 30, 60 e 120 fps.
// Roda com: node benchmarks/temporal-discretization.mjs
const G = 9.81;
// Altura do salto, em centímetros, a partir do tempo de voo em milissegundos: h = g t² / 8.
const heightCm = (ms) => (G * (ms / 1000) ** 2) / 8 * 100;
const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

const groups = [30, 60, 120].map((fps) => {
  const dt = 1000 / fps;
  const errors = [];
  for (let duration = 300; duration <= 600; duration += 10) {
    for (let i = 0; i < 100; i++) {
      const phase = ((i + 0.5) / 100) * dt;
      // O evento real acontece em `phase`; a câmera só o registra no próximo quadro.
      const first = Math.ceil(phase / dt) * dt;
      const last = Math.ceil((phase + duration) / dt) * dt;
      errors.push(heightCm(last - first) - heightCm(duration));
    }
  }
  const abs = errors.map(Math.abs).sort((a, b) => a - b);
  return {
    fps,
    n: errors.length,
    maeCm: mean(abs),
    p95AbsCm: abs[Math.ceil(0.95 * abs.length) - 1],
    maxAbsCm: abs[abs.length - 1],
    biasCm: mean(errors),
  };
});

console.log(JSON.stringify({ kind: "temporal_discretization_math_only", groups }, null, 2));
