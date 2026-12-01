// Catálogo do app: esportes, trilhas (categorias) de exercícios com níveis,
// perguntas do onboarding, divisões da liga e conquistas. Pontuações de
// referência são metas internas do Atleta10 para motivar, não recordes de
// atletas reais. Desenho e motivos: docs/documentacao.md, seções 4.3 e 5.5

// Esporte de um exercício, e a escolha do atleta, que pode incluir os dois esportes.
export type Sport = "volleyball" | "basketball";
export type SportChoice = Sport | "both";
// Tipo de movimento de cada exercício, usado para escolher a animação de referência.
export type Motion =
  | "jump" | "block" | "approach" | "lateral" | "sprint" | "dribble"
  | "shot" | "set" | "bump" | "serve" | "squat" | "spike" | "dig"
  | "pass" | "rebound" | "plank" | "balance" | "layup";
// Espaço que o exercício exige: pequeno, como em casa, ou amplo, como uma quadra.
export type Space = "small" | "large";
/** O que o app precisa enxergar para dar nota: corpo, bola, aro/zona, ou só treino guiado. */
export type Needs = "pose" | "ball" | "target" | "guided";

// Um exercício do catálogo, com a trilha e o nível, os textos, o que é medido, o tempo, a nota
// mínima para a tentativa valer, a marca de referência, as moedas, o espaço e a habilidade treinada.
export type Exercise = {
  id: string;
  sport: Sport;
  group: string;
  /** Posição na trilha: 1 = sempre liberado. */
  level: number;
  title: string;
  summary: string;
  steps: string[];
  measures: string;
  motion: Motion;
  minutes: number;
  minScore: number;
  referenceScore: number;
  /** Nota mínima NESTE exercício para liberar o próximo nível da trilha. */
  unlockScore: number;
  coins: number;
  space: Space;
  skill: string;
  needs: Needs;
};

/** Personagem fictício de referência da trilha (desenho 2D original; não representa atleta real). */
export type Coach = {
  name: string; role: string; skin: string; hairColor: string;
  hair: "short" | "bun" | "curly" | "buzz" | "braids" | "ponytail";
};

// Uma trilha de exercícios, com o personagem fictício que a representa.
export type ExerciseGroup = { id: string; sport: Sport; title: string; tagline: string; motion: Motion; coach: Coach };

// Nome de cada esporte em português.
export const SPORT_LABEL: Record<Sport, string> = { volleyball: "Vôlei", basketball: "Basquete" };

// Tentativas permitidas por exercício a cada dia.
export const ATTEMPTS_PER_DAY = 3;
/** Nota padrão para liberar o próximo nível. */
export const DEFAULT_UNLOCK = 60;

const SKIN = ["#F2C9A5", "#D9A27A", "#B87A52", "#8D5A3B", "#5E3B26"] as const;

// As 22 trilhas do app, onze de vôlei e onze de basquete, cada uma com o seu personagem.
export const GROUPS: ExerciseGroup[] = [
  { id: "v-impulsao", sport: "volleyball", title: "Impulsão", tagline: "Salto, bloqueio e ataque", motion: "block",
    coach: { name: "Rafa", role: "O Paredão", skin: SKIN[3], hair: "buzz", hairColor: "#1B1B1F" } },
  { id: "v-agilidade", sport: "volleyball", title: "Agilidade", tagline: "Deslocamento de rede e defesa", motion: "lateral",
    coach: { name: "Lia", role: "A Ligeira", skin: SKIN[1], hair: "ponytail", hairColor: "#3B2416" } },
  { id: "v-explosao", sport: "volleyball", title: "Explosão", tagline: "Força que vira salto", motion: "squat",
    coach: { name: "Caio", role: "O Mola", skin: SKIN[0], hair: "short", hairColor: "#6B4423" } },
  { id: "v-toque", sport: "volleyball", title: "Toque", tagline: "Levantamento com a ponta dos dedos", motion: "set",
    coach: { name: "Duda", role: "A Levantadora", skin: SKIN[2], hair: "bun", hairColor: "#24160E" } },
  { id: "v-manchete", sport: "volleyball", title: "Manchete", tagline: "Recepção firme e na medida", motion: "bump",
    coach: { name: "Nina", role: "A Líbero", skin: SKIN[4], hair: "braids", hairColor: "#141014" } },
  { id: "v-saque", sport: "volleyball", title: "Saque", tagline: "Por baixo, por cima e viagem", motion: "serve",
    coach: { name: "Theo", role: "O Sacador", skin: SKIN[1], hair: "curly", hairColor: "#2A1A10" } },
  { id: "v-cortada", sport: "volleyball", title: "Ataque", tagline: "Cortada com força e direção", motion: "spike",
    coach: { name: "Malu", role: "A Ponteira", skin: SKIN[3], hair: "ponytail", hairColor: "#1A1110" } },
  { id: "v-bloqueios", sport: "volleyball", title: "Bloqueio", tagline: "Mãos firmes na rede", motion: "block",
    coach: { name: "Davi", role: "O Central", skin: SKIN[2], hair: "short", hairColor: "#16100C" } },
  { id: "v-defesa", sport: "volleyball", title: "Defesa", tagline: "Base baixa e reação", motion: "dig",
    coach: { name: "Iara", role: "A Muralha", skin: SKIN[0], hair: "bun", hairColor: "#8A5A2B" } },
  { id: "v-preparo", sport: "volleyball", title: "Preparação", tagline: "Core, mobilidade e aterrissagem", motion: "plank",
    coach: { name: "Enzo", role: "O Preparador", skin: SKIN[4], hair: "buzz", hairColor: "#0E0B0B" } },
  { id: "v-resistencia", sport: "volleyball", title: "Resistência", tagline: "O mesmo nível até o fim do set", motion: "sprint",
    coach: { name: "Ana", role: "A Incansável", skin: SKIN[1], hair: "curly", hairColor: "#2B1B12" } },

  { id: "b-impulsao", sport: "basketball", title: "Impulsão", tagline: "Rebote, alcance e salto", motion: "rebound",
    coach: { name: "Léo", role: "O Voador", skin: SKIN[4], hair: "short", hairColor: "#0E0B0B" } },
  { id: "b-agilidade", sport: "basketball", title: "Agilidade", tagline: "Defesa e mudança de direção", motion: "lateral",
    coach: { name: "Jade", role: "A Relâmpago", skin: SKIN[2], hair: "ponytail", hairColor: "#1F140E" } },
  { id: "b-explosao", sport: "basketball", title: "Explosão", tagline: "Força para subir e arrancar", motion: "squat",
    coach: { name: "Bruno", role: "O Motor", skin: SKIN[1], hair: "buzz", hairColor: "#3A2618" } },
  { id: "b-drible", sport: "basketball", title: "Controle de bola", tagline: "Drible com as duas mãos", motion: "dribble",
    coach: { name: "Kaio", role: "O Armador", skin: SKIN[3], hair: "braids", hairColor: "#120D0B" } },
  { id: "b-passe", sport: "basketball", title: "Passe", tagline: "Bola na mão certa, na hora certa", motion: "pass",
    coach: { name: "Lara", role: "A Maestra", skin: SKIN[0], hair: "bun", hairColor: "#4A2E1A" } },
  { id: "b-arremesso", sport: "basketball", title: "Arremesso", tagline: "Mecânica e acerto", motion: "shot",
    coach: { name: "Tito", role: "O Atirador", skin: SKIN[2], hair: "curly", hairColor: "#1C120C" } },
  { id: "b-finalizacao", sport: "basketball", title: "Finalização", tagline: "Bandejas e jogo perto do aro", motion: "layup",
    coach: { name: "Maya", role: "A Infiltradora", skin: SKIN[4], hair: "braids", hairColor: "#0F0B0A" } },
  { id: "b-rebote", sport: "basketball", title: "Rebote", tagline: "Posição e tempo de bola", motion: "rebound",
    coach: { name: "Juca", role: "O Pivô", skin: SKIN[1], hair: "short", hairColor: "#22160F" } },
  { id: "b-defesa", sport: "basketball", title: "Defesa", tagline: "Base, deslize e contestação", motion: "lateral",
    coach: { name: "Isa", role: "A Marcadora", skin: SKIN[3], hair: "ponytail", hairColor: "#130E0C" } },
  { id: "b-preparo", sport: "basketball", title: "Preparação", tagline: "Core, tornozelo e aterrissagem", motion: "balance",
    coach: { name: "Gabi", role: "A Preparadora", skin: SKIN[0], hair: "curly", hairColor: "#5A3A22" } },
  { id: "b-resistencia", sport: "basketball", title: "Resistência", tagline: "Ritmo de jogo até o último quarto", motion: "sprint",
    coach: { name: "Noah", role: "O Fôlego", skin: SKIN[2], hair: "buzz", hairColor: "#17100C" } },
];

// Um exercício como é escrito no catálogo. Os campos opcionais herdam o padrão da trilha.
type Item = {
  id: string; title: string; summary: string; steps: string[]; measures: string;
  motion?: Motion; minutes?: number; minScore?: number; referenceScore?: number; unlockScore?: number;
  coins?: number; space?: Space; skill?: string; needs?: Needs;
};
// Valores padrão de uma trilha, aplicados a todos os seus exercícios.
type TrackDefaults = {
  motion: Motion; minutes: number; space: Space; skill: string; needs: Needs;
  coins: number; minScore: number; referenceScore: number;
};

/** Monta uma trilha: o nível vem da ordem; moedas sobem 5 por nível. */
function track(sport: Sport, group: string, d: TrackDefaults, items: Item[]): Exercise[] {
  return items.map((it, i) => ({
    sport, group, level: i + 1,
    motion: d.motion, minutes: d.minutes, space: d.space, skill: d.skill, needs: d.needs,
    minScore: d.minScore, referenceScore: d.referenceScore, unlockScore: DEFAULT_UNLOCK,
    coins: d.coins + 5 * i,
    ...it,
  }));
}

/** Padrões de trilha medida só com o corpo (P) ou com bola (B). */
const P = (motion: Motion, skill: string, space: Space = "small", minutes = 1): TrackDefaults =>
  ({ motion, skill, space, minutes, needs: "pose", coins: 30, minScore: 40, referenceScore: 120 });
// Padrão para trilhas medidas com bola: nota mínima de 30 e moedas a partir de 35.
const B = (motion: Motion, skill: string, space: Space = "small", minutes = 2): TrackDefaults =>
  ({ motion, skill, space, minutes, needs: "ball", coins: 35, minScore: 30, referenceScore: 100 });

// Todos os exercícios do app, trilha por trilha, na ordem dos níveis.
export const EXERCISES: Exercise[] = [
  // ===================== VÔLEI =====================
  ...track("volleyball", "v-impulsao", P("jump", "impulsao"), [
    { id: "v-salto-parado", title: "Salto parado",
      summary: "Salte o mais alto que puder a partir de pé, com contramovimento.",
      steps: ["Pés na largura do quadril", "Desça rápido e suba com os braços", "Aterrisse no mesmo lugar"],
      measures: "Altura do salto pelo tempo de voo" },
    { id: "v-bloqueio", title: "Bloqueio parado", motion: "block",
      summary: "Salte o mais alto que puder com os braços estendidos, como num bloqueio na rede.",
      steps: ["Pés paralelos, na largura do quadril", "Flexione os joelhos e suba com os braços estendidos", "Aterrisse no mesmo lugar, com os joelhos macios"],
      measures: "Altura do salto pelo tempo de voo" },
    { id: "v-alcance", title: "Alcance de bloqueio", motion: "block", referenceScore: 130,
      summary: "Mostre onde sua mão chega: primeiro em pé, depois no ponto mais alto do salto.",
      steps: ["Em pé, estenda o braço o mais alto possível", "Salte e toque o ponto mais alto que alcançar", "Mantenha a mão visível na câmera"],
      measures: "Altura máxima da mão" },
    { id: "v-ataque-2p", title: "Salto de ataque em 2 passos", motion: "approach", space: "large", minutes: 2, minScore: 50, referenceScore: 140,
      summary: "Passada curta de dois passos e salto vertical, como numa bola rápida.",
      steps: ["Comece um metro atrás da marca", "Passo direito, passo esquerdo (canhotos invertem)", "Braços para trás e explosão para cima"],
      measures: "Altura do salto com aproximação curta" },
    { id: "v-ataque", title: "Salto de ataque em 3 passos", motion: "approach", space: "large", minutes: 2, minScore: 50, referenceScore: 150,
      summary: "Faça a passada de ataque em três passos e salte como se fosse cortar a bola.",
      steps: ["Comece dois metros atrás da marca", "Passada esquerda, direita, esquerda (canhotos invertem)", "Braços para trás no penúltimo passo e explosão para cima"],
      measures: "Altura do salto com aproximação" },
    { id: "v-bloqueios-repetidos", title: "Cinco bloqueios seguidos", motion: "block",
      summary: "Cinco saltos de bloqueio sem pausa, mantendo a altura do primeiro ao último.",
      steps: ["Braços sempre prontos acima dos ombros", "Contato curto com o chão", "Conte os cinco saltos em voz alta"],
      measures: "Altura média e queda do 1º para o 5º salto" },
  ]),
  ...track("volleyball", "v-agilidade", P("lateral", "agilidade", "large"), [
    { id: "v-deslocamento", title: "Deslocamento de bloqueio",
      summary: "Desloque-se de lado entre duas marcas, sem cruzar as pernas, como na rede.",
      steps: ["Marque duas linhas a três metros", "Passos laterais rápidos, mãos na altura dos ombros", "Toque cada linha e volte, por 20 segundos"],
      measures: "Idas e voltas em 20 segundos" },
    { id: "v-passo-cruzado", title: "Passo cruzado de bloqueio",
      summary: "Desloque-se com o passo cruzado do central e pare em posição de bloqueio.",
      steps: ["Primeiro passo curto para o lado", "Cruze a perna de trás pela frente", "Termine de frente para a rede, braços prontos"],
      measures: "Tempo de deslocamento e base final" },
    { id: "v-sprint", title: "Sprint de defesa", motion: "sprint", referenceScore: 110,
      summary: "Saia da posição de defesa e chegue o mais rápido possível à marca de três metros.",
      steps: ["Base baixa, peso na ponta dos pés", "Ao sinal, arranque para a frente", "Freie na marca com o corpo equilibrado"],
      measures: "Tempo de reação e chegada" },
    { id: "v-deslocamento-m", title: "Deslocamento em M", motion: "sprint",
      summary: "Percorra cinco marcas em forma de M, como cobrindo a quadra na defesa.",
      steps: ["Monte as cinco marcas a três metros", "Frente, trás em diagonal, frente de novo", "Toque cada marca com a mão"],
      measures: "Tempo total do percurso" },
    { id: "v-reacao", title: "Reação ao sinal",
      summary: "O app indica o lado na tela e você sai o mais rápido possível para ele.",
      steps: ["Base de defesa no centro", "Espere a seta aparecer na tela", "Dois passos rápidos para o lado indicado"],
      measures: "Tempo de reação e acerto do lado" },
  ]),
  ...track("volleyball", "v-explosao", P("squat", "explosao"), [
    { id: "v-agachamento-livre", title: "Agachamento livre",
      summary: "Agache com controle até a coxa ficar paralela ao chão, por 20 segundos.",
      steps: ["Pés na largura dos ombros", "Joelhos na direção dos pés", "Suba sem tirar o calcanhar do chão"],
      measures: "Repetições válidas e profundidade" },
    { id: "v-agachamento", title: "Agachamento com salto",
      summary: "Agache e salte em sequência, sem pausa, mantendo a técnica.",
      steps: ["Pés na largura dos ombros", "Desça até a coxa ficar paralela ao chão", "Exploda para cima e repita por 20 segundos"],
      measures: "Repetições válidas e altura média" },
    { id: "v-saltos", title: "Saltos contínuos", motion: "jump",
      summary: "Dez saltos seguidos com o menor tempo possível no chão.",
      steps: ["Braços ajudam no impulso", "Contato curto com o chão", "Aterrisse sempre no mesmo lugar"],
      measures: "Altura e tempo de contato" },
    { id: "v-salto-lateral", title: "Salto lateral sobre a linha", motion: "lateral",
      summary: "Salte de um lado para o outro de uma linha, o mais rápido possível, por 20 segundos.",
      steps: ["Pés juntos ao lado da linha", "Saltos curtos e rápidos", "Não pise na linha"],
      measures: "Saltos válidos em 20 segundos" },
    { id: "v-afundo-salto", title: "Afundo com salto alternado",
      summary: "Do afundo, salte e troque as pernas no ar, aterrissando no outro afundo.",
      steps: ["Joelho de trás perto do chão", "Salte e troque as pernas", "Tronco reto o tempo todo"],
      measures: "Repetições válidas e equilíbrio" },
  ]),
  ...track("volleyball", "v-toque", B("set", "toque"), [
    { id: "v-toque-parede", title: "Toque na parede",
      summary: "Toque a bola contra a parede, sempre na mesma altura, sem deixar cair.",
      steps: ["Fique a um metro da parede", "Mãos em concha acima da testa", "Conte os toques seguidos"],
      measures: "Toques seguidos e ritmo" },
    { id: "v-toque", title: "Toque contínuo",
      summary: "Mantenha a bola no ar só com toques, acima da testa, sem deixar cair.",
      steps: ["Mãos em concha acima da testa", "Empurre com dedos e punhos, junto com as pernas", "Conte quantos toques seguidos consegue"],
      measures: "Toques seguidos e altura da bola" },
    { id: "v-toque-alto-baixo", title: "Toque alto e baixo",
      summary: "Alterne um toque alto e um baixo, controlando a altura da bola.",
      steps: ["Toque alto: estenda bem os braços", "Toque baixo: só os punhos", "Alterne sem deixar cair"],
      measures: "Toques seguidos e diferença de altura" },
    { id: "v-toque-deslocamento", title: "Toque com deslocamento", space: "large",
      summary: "Toque a bola para cima e dê um passo lateral antes de cada toque.",
      steps: ["Toque um pouco à frente", "Passo lateral para chegar embaixo da bola", "Mantenha as mãos acima da testa"],
      measures: "Toques seguidos em movimento" },
    { id: "v-levantamento-alvo", title: "Levantamento no alvo", space: "large", needs: "target", minutes: 3,
      summary: "Levante a bola para cair numa marca no chão a três metros.",
      steps: ["Marque um alvo a três metros", "Corpo de frente para o alvo", "Dez levantamentos por tentativa"],
      measures: "Acertos no alvo" },
  ]),
  ...track("volleyball", "v-manchete", B("bump", "manchete"), [
    { id: "v-manchete-parede", title: "Manchete na parede",
      summary: "Faça manchetes contra a parede, mantendo a bola na mesma altura.",
      steps: ["Braços estendidos e unidos", "Fique a dois metros da parede", "Use as pernas, não os braços"],
      measures: "Manchetes seguidas e ritmo" },
    { id: "v-manchete", title: "Manchete contínua",
      summary: "Faça manchetes seguidas com a bola subindo sempre na mesma altura.",
      steps: ["Braços estendidos e unidos, polegares juntos", "Joelhos flexionados, a força vem das pernas", "Mantenha a bola à sua frente"],
      measures: "Manchetes seguidas e estabilidade" },
    { id: "v-toque-manchete", title: "Toque e manchete alternados", motion: "set",
      summary: "Alterne um toque e uma manchete sem deixar a bola cair.",
      steps: ["Manchete à frente da cintura", "Toque acima da testa", "Troque de fundamento a cada contato"],
      measures: "Contatos seguidos e troca correta" },
    { id: "v-manchete-deslocamento", title: "Manchete com deslocamento", space: "large",
      summary: "Faça manchetes dando um passo lateral entre os contatos.",
      steps: ["Plataforma dos braços sempre pronta", "Chegue antes da bola", "Contato à frente do corpo"],
      measures: "Manchetes seguidas em movimento" },
    { id: "v-recepcao-alvo", title: "Recepção no alvo", space: "large", needs: "target", minutes: 3,
      summary: "Receba a bola lançada por um parceiro e mande para uma marca no chão.",
      steps: ["Parceiro lança de seis metros", "Ângulo dos braços aponta o alvo", "Dez recepções por tentativa"],
      measures: "Acertos no alvo" },
  ]),
  ...track("volleyball", "v-saque", { ...B("serve", "saque", "large", 3), coins: 40 }, [
    { id: "v-saque-baixo", title: "Saque por baixo", needs: "target",
      summary: "Saque por baixo e passe a bola por cima da rede.",
      steps: ["Bola na mão de apoio, na altura da cintura", "Braço em pêndulo", "Contato com a base da mão"],
      measures: "Saques que passam a rede" },
    { id: "v-saque-cima", title: "Saque por cima parado",
      summary: "Saque por cima com o braço estendido no contato.",
      steps: ["Lançamento à frente do ombro de ataque", "Cotovelo alto, braço em arco", "Contato no ponto mais alto"],
      measures: "Altura do contato e braço estendido" },
    { id: "v-saque", title: "Saque na zona", needs: "target",
      summary: "Saque por cima e acerte a zona marcada na quadra.",
      steps: ["Lançamento à frente do ombro de ataque", "Braço em arco, contato com a mão firme", "Dez saques por tentativa"],
      measures: "Acertos na zona" },
    { id: "v-saque-viagem", title: "Saque viagem",
      summary: "Saque com salto, batendo na bola no ponto mais alto.",
      steps: ["Lançamento alto e à frente", "Passada de ataque atrás da linha", "Bata na bola no ar"],
      measures: "Altura do salto e do contato" },
    { id: "v-saque-flutuante", title: "Saque flutuante na zona", needs: "target",
      summary: "Saque firme, sem girar a bola, e acerte a zona marcada.",
      steps: ["Contato no centro da bola", "Punho firme, sem acompanhar", "Dez saques por tentativa"],
      measures: "Acertos na zona" },
  ]),
  ...track("volleyball", "v-cortada", { ...B("spike", "ataque", "large"), coins: 40 }, [
    { id: "v-ataque-sem-bola", title: "Movimento de ataque", needs: "pose",
      summary: "Faça o movimento de braço do ataque sem bola, com o cotovelo alto.",
      steps: ["Braço de ataque puxado para trás", "Cotovelo acima do ombro", "Golpe à frente, punho solto"],
      measures: "Altura do cotovelo e amplitude do braço" },
    { id: "v-ataque-parede", title: "Ataque contra a parede",
      summary: "Bata a bola no chão em direção à parede e continue atacando o rebote.",
      steps: ["Lance a bola acima da cabeça", "Bata de cima para baixo", "Ataque de novo o rebote"],
      measures: "Ataques seguidos e altura do contato" },
    { id: "v-ataque-lancado", title: "Ataque de bola lançada",
      summary: "Com passada, ataque uma bola lançada por um parceiro.",
      steps: ["Parceiro lança alto, perto da rede", "Passada de três passos", "Contato no ponto mais alto"],
      measures: "Altura do contato e do salto" },
    { id: "v-ataque-direcao", title: "Ataque na diagonal e na paralela", needs: "target", minutes: 3,
      summary: "Ataque alternando diagonal e paralela, acertando as zonas marcadas.",
      steps: ["Marque as duas zonas na quadra", "Gire o tronco para a diagonal", "Punho para a paralela"],
      measures: "Acertos por direção" },
    { id: "v-ataque-velocidade", title: "Ataque com força",
      summary: "Ataque a bola com o máximo de força mantendo a técnica.",
      steps: ["Câmera fixa de lado", "Passada completa", "Golpe firme no ponto mais alto"],
      measures: "Velocidade da bola após o contato" },
  ]),
  ...track("volleyball", "v-bloqueios", P("block", "bloqueio"), [
    { id: "v-maos-bloqueio", title: "Mãos de bloqueio",
      summary: "Posição de bloqueio sem salto: mãos firmes, abertas e à frente da testa.",
      steps: ["Braços estendidos acima da cabeça", "Dedos abertos e firmes", "Ombros encolhidos para a frente"],
      measures: "Posição dos braços e das mãos" },
    { id: "v-bloqueio-tempo", title: "Bloqueio no tempo da bola",
      summary: "Salte no bloqueio no tempo certo, ao sinal do app.",
      steps: ["Base de frente para a rede", "Espere o sinal na tela", "Suba com as mãos estendidas"],
      measures: "Tempo de reação e altura do salto" },
    { id: "v-bloqueio-deslocamento", title: "Bloqueio com deslocamento", space: "large",
      summary: "Desloque-se lateralmente e salte no bloqueio sem perder a base.",
      steps: ["Dois passos laterais", "Pare equilibrado", "Salte com as mãos estendidas"],
      measures: "Altura do salto após o deslocamento" },
    { id: "v-bloqueio-duplo", title: "Bloqueio duplo", space: "large",
      summary: "Bloqueie junto com um parceiro, saltando ao mesmo tempo.",
      steps: ["Lado a lado, ombro com ombro", "Mesmo ritmo de passos", "Saltem juntos"],
      measures: "Sincronia dos dois saltos" },
  ]),
  ...track("volleyball", "v-defesa", P("dig", "defesa"), [
    { id: "v-base-defesa", title: "Base de defesa",
      summary: "Fique na base de defesa por 20 segundos, baixa e equilibrada.",
      steps: ["Pés mais abertos que os ombros", "Quadril baixo, peso à frente", "Braços prontos à frente"],
      measures: "Altura do quadril e estabilidade" },
    { id: "v-defesa-frente", title: "Defesa de bola à frente", needs: "ball",
      summary: "Defenda bolas lançadas à sua frente com a manchete.",
      steps: ["Parceiro lança à sua frente", "Passo à frente e braços unidos", "Bola alta e no centro"],
      measures: "Defesas que sobem" },
    { id: "v-defesa-lateral", title: "Defesa com deslocamento", needs: "ball", space: "large",
      summary: "Defenda bolas lançadas para os lados com passo lateral.",
      steps: ["Base baixa no centro", "Passo lateral antes do contato", "Plataforma virada para o alvo"],
      measures: "Defesas que sobem em movimento" },
    { id: "v-mergulho", title: "Mergulho e rolamento", needs: "guided", space: "large",
      summary: "Treino guiado de queda segura: mergulho e rolamento, com colchonete.",
      steps: ["Use colchonete e espaço livre", "Rolamento sobre o ombro", "Faça devagar antes de acelerar"],
      measures: "Treino guiado, sem nota automática" },
  ]),
  ...track("volleyball", "v-preparo", P("plank", "preparo"), [
    { id: "v-prancha", title: "Prancha",
      summary: "Segure a prancha com o corpo alinhado o maior tempo possível.",
      steps: ["Cotovelos embaixo dos ombros", "Corpo reto da cabeça ao calcanhar", "Respire sem prender o ar"],
      measures: "Tempo e alinhamento do corpo" },
    { id: "v-mobilidade-ombro", title: "Mobilidade de ombro", motion: "block",
      summary: "Eleve os braços pela frente e pelo lado, o máximo que conseguir sem dor.",
      steps: ["Em pé, de lado para a câmera", "Braço estendido sobe devagar", "Cinco repetições de cada lado"],
      measures: "Amplitude do braço" },
    { id: "v-equilibrio", title: "Equilíbrio em uma perna", motion: "balance",
      summary: "Fique em uma perna só por 20 segundos, de cada lado.",
      steps: ["Olhar fixo à frente", "Joelho de apoio levemente flexionado", "Troque de perna"],
      measures: "Oscilação do quadril" },
    { id: "v-aterrissagem", title: "Aterrissagem segura", motion: "jump",
      summary: "Salte e aterrisse com os joelhos alinhados, sem fechar para dentro.",
      steps: ["Salto vertical moderado", "Aterrisse com os dois pés", "Joelhos na direção dos pés"],
      measures: "Alinhamento do joelho na queda" },
  ]),
  ...track("volleyball", "v-resistencia", P("sprint", "preparo", "large"), [
    { id: "v-circuito", title: "Circuito de 30 segundos", motion: "jump",
      summary: "Alterne saltos e deslocamentos por 30 segundos sem parar.",
      steps: ["Três saltos de bloqueio", "Dois deslocamentos laterais", "Repita até o tempo acabar"],
      measures: "Queda de desempenho ao longo do tempo" },
    { id: "v-sprints-repetidos", title: "Sprints repetidos",
      summary: "Seis sprints de três metros com pausa curta entre eles.",
      steps: ["Base de defesa na largada", "Sprint até a marca", "Volte andando e repita"],
      measures: "Índice de fadiga entre o 1º e o 6º sprint" },
    { id: "v-toque-60", title: "Toque por 60 segundos", motion: "set", needs: "ball", space: "small", minutes: 2, skill: "toque",
      summary: "Toque contínuo por um minuto inteiro, mantendo a altura da bola.",
      steps: ["Mãos em concha acima da testa", "Ritmo constante", "Não pare até o minuto acabar"],
      measures: "Toques em 60 segundos e queda de altura" },
  ]),

  // ===================== BASQUETE =====================
  ...track("basketball", "b-impulsao", P("rebound", "impulsao"), [
    { id: "b-salto-parado", title: "Salto parado", motion: "jump",
      summary: "Salte o mais alto que puder a partir de pé, com contramovimento.",
      steps: ["Pés na largura do quadril", "Desça rápido e suba com os braços", "Aterrisse no mesmo lugar"],
      measures: "Altura do salto pelo tempo de voo" },
    { id: "b-rebote", title: "Rebote parado",
      summary: "Salte com as duas mãos para cima, como se fosse pegar o rebote no ponto mais alto.",
      steps: ["Pés paralelos, braços prontos", "Flexione e suba estendendo as duas mãos", "Aterrisse equilibrado, no mesmo lugar"],
      measures: "Altura do salto pelo tempo de voo" },
    { id: "b-alcance", title: "Alcance no aro", motion: "block", referenceScore: 130,
      summary: "Mostre até onde sua mão chega no salto, em direção ao aro.",
      steps: ["Braço estendido em pé, depois salte", "Toque o ponto mais alto que alcançar", "Mão sempre visível na câmera"],
      measures: "Altura máxima da mão" },
    { id: "b-salto-2p", title: "Salto com dois passos", motion: "layup", space: "large", minutes: 2, minScore: 50, referenceScore: 140,
      summary: "Dois passos de aproximação e salto vertical máximo.",
      steps: ["Comece dois metros atrás da marca", "Dois passos rápidos", "Suba com os dois braços"],
      measures: "Altura do salto com aproximação" },
    { id: "b-rebotes-repetidos", title: "Cinco rebotes seguidos",
      summary: "Cinco saltos de rebote sem pausa, mantendo a altura.",
      steps: ["Mãos acima da cabeça", "Contato curto com o chão", "Conte os cinco saltos"],
      measures: "Altura média e queda do 1º para o 5º salto" },
  ]),
  ...track("basketball", "b-agilidade", P("lateral", "agilidade", "large"), [
    { id: "b-deslize", title: "Deslize defensivo",
      summary: "Deslize de lado entre duas marcas, base baixa, sem cruzar os pés.",
      steps: ["Marque duas linhas a três metros", "Base baixa, braços abertos", "Toque cada linha por 20 segundos"],
      measures: "Idas e voltas em 20 segundos" },
    { id: "b-5105", title: "Sprint 5-10-5", motion: "sprint", referenceScore: 110,
      summary: "Corra cinco metros, volte dez e termine com mais cinco, mudando de direção rápido.",
      steps: ["Comece no meio, entre dois cones", "Toque a linha com a mão a cada troca", "Cruze o meio na volta final"],
      measures: "Tempo total e mudança de direção" },
    { id: "b-t-drill", title: "Corrida em T", motion: "sprint",
      summary: "Frente, lado, outro lado e de volta, desenhando um T.",
      steps: ["Monte o T com quatro marcas", "Frente correndo, lados deslizando", "Volte de costas ao início"],
      measures: "Tempo total do percurso" },
    { id: "b-closeout", title: "Fechamento de espaço", motion: "sprint",
      summary: "Sprint curto até a marca e pare em base de defesa, com a mão alta.",
      steps: ["Sprint de quatro metros", "Passos curtos na chegada", "Pare equilibrado, mão na direção do arremesso"],
      measures: "Tempo e equilíbrio na parada" },
    { id: "b-reacao", title: "Reação ao sinal",
      summary: "O app indica o lado e você muda de direção o mais rápido possível.",
      steps: ["Base defensiva no centro", "Espere a seta na tela", "Dois deslizes para o lado indicado"],
      measures: "Tempo de reação e acerto do lado" },
  ]),
  ...track("basketball", "b-explosao", P("squat", "explosao"), [
    { id: "b-agachamento", title: "Agachamento livre",
      summary: "Agache com controle até a coxa ficar paralela ao chão, por 20 segundos.",
      steps: ["Pés na largura dos ombros", "Joelhos na direção dos pés", "Suba sem tirar o calcanhar do chão"],
      measures: "Repetições válidas e profundidade" },
    { id: "b-agachamento-salto", title: "Agachamento com salto",
      summary: "Agache e salte em sequência, sem pausa.",
      steps: ["Desça até a coxa ficar paralela", "Exploda para cima", "Repita por 20 segundos"],
      measures: "Repetições válidas e altura média" },
    { id: "b-saltos-continuos", title: "Saltos contínuos", motion: "jump",
      summary: "Dez saltos seguidos com o menor tempo possível no chão.",
      steps: ["Braços ajudam no impulso", "Contato curto com o chão", "Aterrisse sempre no mesmo lugar"],
      measures: "Altura e tempo de contato" },
    { id: "b-salto-unipodal", title: "Salto em uma perna", motion: "balance",
      summary: "Salte com uma perna só, cinco vezes de cada lado.",
      steps: ["Apoio em uma perna", "Suba com o joelho livre", "Aterrisse na mesma perna"],
      measures: "Altura por perna e diferença entre lados" },
    { id: "b-salto-lateral", title: "Salto lateral sobre a linha", motion: "lateral",
      summary: "Salte de um lado para o outro de uma linha por 20 segundos.",
      steps: ["Pés juntos ao lado da linha", "Saltos curtos e rápidos", "Não pise na linha"],
      measures: "Saltos válidos em 20 segundos" },
  ]),
  ...track("basketball", "b-drible", { ...B("dribble", "drible", "small", 1), coins: 30 }, [
    { id: "b-drible-forte", title: "Drible com a mão forte",
      summary: "Drible parado com a mão dominante, forte e na altura da cintura.",
      steps: ["Base baixa, olhar à frente", "Empurre a bola com os dedos", "20 segundos sem parar"],
      measures: "Dribles por segundo" },
    { id: "b-drible-fraca", title: "Drible com a mão fraca",
      summary: "O mesmo drible parado, agora com a mão não dominante.",
      steps: ["Base baixa, olhar à frente", "Dedos, não a palma", "20 segundos sem parar"],
      measures: "Dribles por segundo com a mão fraca" },
    { id: "b-drible-alternado", title: "Drible alternado", minScore: 40, referenceScore: 120,
      summary: "Alterne a mão a cada quique, com a bola abaixo da cintura e o olhar para a frente.",
      steps: ["Base baixa, bola ao lado do corpo", "Troque de mão a cada quique", "Mantenha o ritmo por 20 segundos"],
      measures: "Dribles por segundo e troca de mão" },
    { id: "b-drible-baixo", title: "Drible baixo", minScore: 40, referenceScore: 120,
      summary: "Drible o mais rápido possível com a bola abaixo do joelho.",
      steps: ["Joelhos flexionados", "Use só os dedos, não a palma", "Uma mão por vez, 15 segundos cada"],
      measures: "Dribles por segundo e altura do quique" },
    { id: "b-entre-pernas", title: "Drible entre as pernas",
      summary: "Passe a bola entre as pernas de uma mão para a outra.",
      steps: ["Base aberta, uma perna à frente", "Quique entre os pés", "Troque a perna da frente"],
      measures: "Passagens seguidas e ritmo" },
    { id: "b-costas", title: "Drible por trás das costas",
      summary: "Troque a bola de mão por trás do corpo sem olhar para ela.",
      steps: ["Bola ao lado do quadril", "Empurre por trás, na altura da cintura", "Receba com a outra mão"],
      measures: "Trocas seguidas e ritmo" },
    { id: "b-zigue-zague", title: "Drible em zigue-zague", space: "large", needs: "target",
      summary: "Drible entre marcas em zigue-zague, trocando de mão em cada uma.",
      steps: ["Cinco marcas em zigue-zague", "Troque de mão em cada marca", "Cabeça erguida"],
      measures: "Tempo do percurso e trocas de mão" },
    { id: "b-combo", title: "Combinação de dribles",
      summary: "Sequência: mão forte, alternado, entre as pernas e por trás, sem parar.",
      steps: ["Dois dribles de cada tipo", "Sem perder o ritmo", "Repita a sequência por 30 segundos"],
      measures: "Sequências completas e ritmo" },
  ]),
  ...track("basketball", "b-passe", B("pass", "passe"), [
    { id: "b-passe-peito", title: "Passe de peito na parede",
      summary: "Passe de peito contra a parede e receba de volta, sem parar.",
      steps: ["Dois metros da parede", "Polegares para baixo na saída", "Receba com as mãos prontas"],
      measures: "Passes seguidos e ritmo" },
    { id: "b-passe-picado", title: "Passe picado na parede",
      summary: "Passe quicando a bola no chão antes da parede.",
      steps: ["Quique a dois terços do caminho", "Bola sobe até a cintura", "Receba e repita"],
      measures: "Passes seguidos e ritmo" },
    { id: "b-passe-cabeca", title: "Passe por cima da cabeça",
      summary: "Passe com as duas mãos por cima da cabeça, contra a parede.",
      steps: ["Bola acima da cabeça", "Passo à frente na saída", "Punhos fazem o passe"],
      measures: "Passes seguidos e altura" },
    { id: "b-passe-drible", title: "Passe após o drible",
      summary: "Dois dribles e um passe de uma mão contra a parede.",
      steps: ["Dois dribles fortes", "Passe com a mão do drible", "Receba já em base"],
      measures: "Sequências completas" },
    { id: "b-passe-alvo", title: "Passe no alvo", needs: "target", space: "large", minutes: 3,
      summary: "Acerte um alvo marcado na parede com passes de peito.",
      steps: ["Marque um quadrado na parede", "Três metros de distância", "Dez passes por tentativa"],
      measures: "Acertos no alvo" },
  ]),
  ...track("basketball", "b-arremesso", { ...B("shot", "arremesso", "large", 3), needs: "target", coins: 40 }, [
    { id: "b-mecanica", title: "Mecânica do arremesso", needs: "pose", space: "small", minutes: 1,
      summary: "Faça o movimento do arremesso sem bola, devagar, com o cotovelo alinhado.",
      steps: ["Cotovelo embaixo da mão", "Extensão completa do braço", "Punho cai para a frente no final"],
      measures: "Alinhamento do cotovelo e extensão do braço" },
    { id: "b-perto", title: "Arremesso de perto",
      summary: "Arremessos a um metro do aro, só com a mão de arremesso.",
      steps: ["De frente para o aro", "Uma mão, a outra de lado", "Dez arremessos"],
      measures: "Acertos e mecânica" },
    { id: "b-lance-livre", title: "Lance livre",
      summary: "Dez lances livres com a mesma rotina antes de cada arremesso.",
      steps: ["Pés atrás da linha, alinhados com o aro", "Cotovelo embaixo da bola", "Siga o movimento com o punho"],
      measures: "Acertos e consistência do movimento" },
    { id: "b-media", title: "Arremesso de meia distância",
      summary: "Dez arremessos parados da meia distância.",
      steps: ["Pés alinhados com o aro", "Pernas dão a força", "Siga o movimento com o punho"],
      measures: "Acertos e tempo de soltura" },
    { id: "b-arremesso-salto", title: "Arremesso com salto",
      summary: "Arremesse no ponto mais alto do salto, da meia distância.",
      steps: ["Receba a bola já em base", "Suba reto, solte no topo", "Aterrisse no mesmo lugar"],
      measures: "Acertos, altura e tempo de soltura" },
    { id: "b-tres", title: "Arremesso de três",
      summary: "Dez arremessos da linha de três pontos.",
      steps: ["Pés atrás da linha", "Mais perna, mesmo braço", "Mesma rotina em todos"],
      measures: "Acertos da linha de três" },
    { id: "b-pull-up", title: "Arremesso após o drible",
      summary: "Dois dribles para o lado e arremesso com salto.",
      steps: ["Dois dribles fortes", "Pare em base equilibrada", "Suba e solte no topo"],
      measures: "Acertos e equilíbrio na parada" },
  ]),
  ...track("basketball", "b-finalizacao", { ...B("layup", "finalizacao", "large", 2), needs: "target", coins: 40 }, [
    { id: "b-bandeja", title: "Bandeja sem bola", needs: "pose", minScore: 50, referenceScore: 150,
      summary: "Faça os dois passos da bandeja e suba com o joelho, no ritmo do jogo.",
      steps: ["Dois passos, direita e esquerda", "Joelho do lado da mão sobe junto", "Estenda o braço no ponto mais alto"],
      measures: "Altura do salto com aproximação" },
    { id: "b-bandeja-dir", title: "Bandeja pela direita",
      summary: "Bandeja com a mão direita, usando a tabela.",
      steps: ["Último passo com a esquerda", "Joelho direito sobe", "Bola no quadrado da tabela"],
      measures: "Acertos e ritmo dos passos" },
    { id: "b-bandeja-esq", title: "Bandeja pela esquerda",
      summary: "Bandeja com a mão esquerda, usando a tabela.",
      steps: ["Último passo com a direita", "Joelho esquerdo sobe", "Bola no quadrado da tabela"],
      measures: "Acertos e ritmo dos passos" },
    { id: "b-reversa", title: "Bandeja reversa",
      summary: "Passe por baixo do aro e finalize do outro lado.",
      steps: ["Entre pela linha de fundo", "Passe por baixo do aro", "Proteja a bola com o aro"],
      measures: "Acertos" },
    { id: "b-gancho", title: "Gancho de perto",
      summary: "Gancho com o braço estendido, de lado para o aro.",
      steps: ["Ombro de fora para o aro", "Braço estendido em arco", "Solte no topo"],
      measures: "Acertos de cada lado" },
    { id: "b-contato", title: "Finalização com contato", needs: "guided",
      summary: "Treino guiado com parceiro: finalizar mantendo o equilíbrio com contato.",
      steps: ["Parceiro com um escudo ou bola grande", "Contato leve no corpo", "Finalize protegendo a bola"],
      measures: "Treino guiado, sem nota automática" },
  ]),
  ...track("basketball", "b-rebote", P("rebound", "rebote", "large"), [
    { id: "b-box-out", title: "Bloqueio de rebote",
      summary: "Posição de bloqueio de rebote: base larga, costas para o adversário, braços abertos.",
      steps: ["Gire e encoste no adversário", "Base larga e baixa", "Braços abertos para cima"],
      measures: "Base e posição dos braços" },
    { id: "b-rebote-tabela", title: "Rebote na tabela", needs: "target",
      summary: "Jogue a bola na tabela e pegue no ponto mais alto.",
      steps: ["Bola na tabela, acima do aro", "Salte com as duas mãos", "Proteja a bola na queda"],
      measures: "Rebotes pegos e altura" },
    { id: "b-rebote-saida", title: "Rebote e passe de saída", needs: "ball",
      summary: "Pegue o rebote e faça o passe de saída rápido para o lado.",
      steps: ["Rebote com as duas mãos", "Gire para fora", "Passe de peito para o lado"],
      measures: "Tempo do rebote ao passe" },
  ]),
  ...track("basketball", "b-defesa", P("lateral", "defesa"), [
    { id: "b-base-def", title: "Base defensiva",
      summary: "Fique na base defensiva por 20 segundos, baixa e equilibrada.",
      steps: ["Pés mais abertos que os ombros", "Quadril baixo, costas retas", "Mãos ativas à frente"],
      measures: "Altura do quadril e estabilidade" },
    { id: "b-deslize-bracos", title: "Deslize com braços ativos", space: "large",
      summary: "Deslize entre duas marcas com um braço alto e o outro na linha do passe.",
      steps: ["Base baixa", "Um braço alto, outro baixo", "Troque os braços a cada mudança de direção"],
      measures: "Idas e voltas e posição dos braços" },
    { id: "b-contestacao", title: "Contestação de arremesso", motion: "block",
      summary: "Chegue e salte com a mão estendida contestando o arremesso.",
      steps: ["Dois passos curtos", "Salto vertical, sem ir para a frente", "Mão alta na direção da bola"],
      measures: "Altura da mão e equilíbrio" },
    { id: "b-recuperacao", title: "Recuperação na defesa", needs: "guided", space: "large",
      summary: "Treino guiado com parceiro: recuperar a posição depois de ser batido no drible.",
      steps: ["Parceiro ataca com drible", "Vire o quadril e corra", "Recupere a frente dele"],
      measures: "Treino guiado, sem nota automática" },
  ]),
  ...track("basketball", "b-preparo", P("balance", "preparo"), [
    { id: "b-prancha", title: "Prancha", motion: "plank",
      summary: "Segure a prancha com o corpo alinhado o maior tempo possível.",
      steps: ["Cotovelos embaixo dos ombros", "Corpo reto da cabeça ao calcanhar", "Respire sem prender o ar"],
      measures: "Tempo e alinhamento do corpo" },
    { id: "b-tornozelo", title: "Mobilidade de tornozelo", motion: "squat",
      summary: "Leve o joelho à frente do pé sem tirar o calcanhar do chão.",
      steps: ["Pé a um palmo da parede", "Joelho vai em direção à parede", "Calcanhar sempre no chão"],
      measures: "Ângulo do tornozelo" },
    { id: "b-equilibrio", title: "Equilíbrio em uma perna",
      summary: "Fique em uma perna só por 20 segundos, de cada lado.",
      steps: ["Olhar fixo à frente", "Joelho de apoio levemente flexionado", "Troque de perna"],
      measures: "Oscilação do quadril" },
    { id: "b-aterrissagem", title: "Aterrissagem segura", motion: "jump",
      summary: "Salte e aterrisse com os joelhos alinhados, sem fechar para dentro.",
      steps: ["Salto vertical moderado", "Aterrisse com os dois pés", "Joelhos na direção dos pés"],
      measures: "Alinhamento do joelho na queda" },
  ]),
  ...track("basketball", "b-resistencia", P("sprint", "preparo", "large"), [
    { id: "b-suicide", title: "Sprints de quadra", needs: "target",
      summary: "Linha de fundo, lance livre, meio da quadra e volta, sem parar.",
      steps: ["Toque cada linha com a mão", "Volte sempre à linha de fundo", "Ritmo máximo"],
      measures: "Tempo total e índice de fadiga" },
    { id: "b-drible-60", title: "Drible por 60 segundos", motion: "dribble", needs: "ball", space: "small", skill: "drible",
      summary: "Drible alternado por um minuto inteiro, sem perder o ritmo.",
      steps: ["Base baixa", "Troque de mão a cada quique", "Não pare até o minuto acabar"],
      measures: "Dribles em 60 segundos e queda de ritmo" },
    { id: "b-arremessos-60", title: "Dez arremessos em 60 segundos", motion: "shot", needs: "target", minutes: 2, skill: "arremesso",
      summary: "Dez arremessos de meia distância em um minuto, buscando o próprio rebote.",
      steps: ["Arremesse e corra para o rebote", "Volte à marca", "Mantenha a mecânica cansado"],
      measures: "Acertos sob fadiga" },
  ]),
];

/** Exercício anterior na trilha (o que precisa ser concluído para liberar este). */
export function prerequisiteOf(ex: Exercise): Exercise | undefined {
  if (ex.level <= 1) return undefined;
  return EXERCISES.find(e => e.group === ex.group && e.level === ex.level - 1);
}

/** Melhor nota por exercício a partir das tentativas registradas. A melhor nota vale para sempre. */
export function bestScores(activities: { exercise_id: string; score: number | string }[]) {
  const best: Record<string, number> = {};
  activities.forEach(a => { best[a.exercise_id] = Math.max(best[a.exercise_id] ?? 0, Number(a.score) || 0); });
  return best;
}

/** Liberado = nível 1, ou melhor nota no anterior >= nota de desbloqueio dele. */
export function isUnlocked(ex: Exercise, best: Record<string, number>): boolean {
  const prev = prerequisiteOf(ex);
  return !prev || (best[prev.id] ?? 0) >= prev.unlockScore;
}

/** Exercícios de uma trilha, do nível 1 ao último. */
export function exercisesOf(groupId: string) {
  return EXERCISES.filter(e => e.group === groupId).sort((a, b) => a.level - b.level);
}

// Texto que explica ao atleta como cada exercício é avaliado.
export const NEEDS_LABEL: Record<Needs, string> = {
  pose: "Mede pelo corpo",
  ball: "Mede corpo e bola",
  target: "Mede bola e alvo (aro, rede ou zona)",
  guided: "Treino guiado, sem nota",
};

/** Objeto ou marcação que precisa aparecer na câmera para o exercício valer. */
export type Target = "aro" | "rede" | "linhas" | "alvo";

// Nome de cada objeto que a câmera precisa encontrar, como aparece no guia de câmera.
export const TARGET_LABEL: Record<Target, string> = {
  aro: "Aro de basquete", rede: "Rede de vôlei", linhas: "Linhas ou marcas no chão", alvo: "Alvo marcado",
};

// Objetos que a câmera precisa encontrar em cada exercício, além do atleta.
const TARGETS: Record<string, Target[]> = {
  // vôlei
  "v-deslocamento": ["linhas"], "v-sprint": ["linhas"], "v-deslocamento-m": ["linhas"], "v-salto-lateral": ["linhas"],
  "v-levantamento-alvo": ["alvo"], "v-recepcao-alvo": ["alvo"],
  "v-saque-baixo": ["rede"], "v-saque": ["rede", "linhas"], "v-saque-flutuante": ["rede", "linhas"],
  "v-ataque-direcao": ["rede", "linhas"],
  // basquete
  "b-deslize": ["linhas"], "b-5105": ["linhas"], "b-t-drill": ["linhas"], "b-closeout": ["linhas"],
  "b-salto-lateral": ["linhas"], "b-deslize-bracos": ["linhas"], "b-zigue-zague": ["linhas"], "b-suicide": ["linhas"],
  "b-passe-alvo": ["alvo"],
  "b-perto": ["aro"], "b-lance-livre": ["aro", "linhas"], "b-media": ["aro"], "b-arremesso-salto": ["aro"],
  "b-tres": ["aro", "linhas"], "b-pull-up": ["aro"], "b-bandeja-dir": ["aro"], "b-bandeja-esq": ["aro"],
  "b-reversa": ["aro"], "b-gancho": ["aro"], "b-rebote-tabela": ["aro"], "b-arremessos-60": ["aro"],
};

/** O que a câmera precisa enxergar além do atleta. */
export const targetsOf = (exerciseId: string): Target[] => TARGETS[exerciseId] ?? [];

// Habilidades exibidas no perfil de cada esporte.
export const SKILLS: Record<Sport, { id: string; label: string }[]> = {
  volleyball: [
    { id: "impulsao", label: "Impulsão" }, { id: "agilidade", label: "Agilidade" },
    { id: "explosao", label: "Explosão" }, { id: "toque", label: "Toque" },
    { id: "manchete", label: "Manchete" }, { id: "saque", label: "Saque" },
    { id: "ataque", label: "Ataque" }, { id: "bloqueio", label: "Bloqueio" },
    { id: "defesa", label: "Defesa" }, { id: "preparo", label: "Preparo" },
  ],
  basketball: [
    { id: "impulsao", label: "Impulsão" }, { id: "agilidade", label: "Agilidade" },
    { id: "explosao", label: "Explosão" }, { id: "drible", label: "Drible" },
    { id: "passe", label: "Passe" }, { id: "arremesso", label: "Arremesso" },
    { id: "finalizacao", label: "Finalização" }, { id: "rebote", label: "Rebote" },
    { id: "defesa", label: "Defesa" }, { id: "preparo", label: "Preparo" },
  ],
};

// Divisões da liga e o mínimo de moedas para chegar a cada uma.
export const LEAGUE_TIERS = [
  { name: "Bronze", min: 0, color: "#B87333" },
  { name: "Prata", min: 100, color: "#9CA3AF" },
  { name: "Ouro", min: 300, color: "#E0B300" },
  { name: "Platina", min: 600, color: "#5AC8C8" },
  { name: "Diamante", min: 1000, color: "#7B3FF2" },
  { name: "Elite", min: 1500, color: "#0B0B0F" },
];

// Descobre a divisão de um atleta pelo saldo de moedas.
export function tierFor(coins: number) {
  let tier = 0;
  LEAGUE_TIERS.forEach((t, i) => { if (coins >= t.min) tier = i; });
  return tier;
}

// Posições em quadra que o atleta pode escolher em cada esporte.
export const POSITIONS: Record<Sport, string[]> = {
  volleyball: ["Levantador(a)", "Ponteiro(a)", "Oposto(a)", "Central", "Líbero"],
  basketball: ["Armador(a)", "Ala", "Ala-pivô", "Pivô"],
};

// Respostas das perguntas iniciais, guardadas no aparelho até o cadastro.
export type Answers = {
  sport?: SportChoice;
  position?: string;
  years_playing?: "lt1" | "1to3" | "gt3";
  weekly_sessions?: "0to1" | "2to3" | "4plus";
  goal?: "jump" | "agility" | "skills" | "friends" | "visibility";
  recording_space?: Space;
  adult_confirmed?: boolean;
};

// Textos em português de cada resposta possível das perguntas iniciais.
export const YEARS_LABEL = { lt1: "Menos de 1 ano", "1to3": "1 a 3 anos", gt3: "Mais de 3 anos" } as const;
export const WEEKLY_LABEL = { "0to1": "0 a 1 treino", "2to3": "2 a 3 treinos", "4plus": "4 ou mais" } as const;
export const GOAL_LABEL = {
  jump: "Saltar mais alto", agility: "Ganhar agilidade", skills: "Melhorar fundamentos",
  friends: "Competir com amigos", visibility: "Ser visto",
} as const;
export const SPACE_LABEL = { small: "Espaço pequeno, em casa", large: "Quadra ou espaço amplo" } as const;

// Lista os esportes de um atleta. Quem joga os dois recebe vôlei e basquete.
export function sportsOf(choice: SportChoice | undefined): Sport[] {
  if (choice === "both") return ["volleyball", "basketball"];
  return [choice ?? "volleyball"];
}

// Habilidades ligadas a cada objetivo, usadas para mostrar primeiro as trilhas mais úteis.
const GOAL_SKILLS: Record<string, string[]> = {
  jump: ["impulsao", "explosao"], agility: ["agilidade", "defesa"],
  skills: ["toque", "manchete", "saque", "ataque", "bloqueio", "drible", "passe", "arremesso", "finalizacao", "rebote"],
  friends: [], visibility: [],
};

/** Grupos na ordem do objetivo da pessoa. */
export function groupsFor(sport: Sport, goal?: string) {
  const wanted = GOAL_SKILLS[goal ?? ""] ?? [];
  const score = (g: ExerciseGroup) =>
    EXERCISES.some(e => e.group === g.id && wanted.includes(e.skill)) ? 0 : 1;
  return GROUPS.filter(g => g.sport === sport).sort((a, b) => score(a) - score(b));
}

// Transforma um texto num número sempre igual para o mesmo texto (hash FNV-1a). Serve para
// sortear a missão do dia de forma estável para cada pessoa.
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/**
 * Missão do dia: sorteio estável por pessoa e por dia, puxado pelo objetivo.
 * Só entra exercício liberado e com nota automática (`best` = melhores notas da pessoa).
 */
export function dailyMission(userId: string, choice: SportChoice | undefined, space: Space | undefined, goal: string | undefined,
  best: Record<string, number> = {}, date = new Date()) {
  const sports = sportsOf(choice);
  let pool = EXERCISES.filter(e => sports.includes(e.sport) && (space !== "small" || e.space === "small")
    && e.needs !== "guided" && isUnlocked(e, best));
  // O nível 1 de toda trilha está liberado; isto só protege contra filtro de espaço vazio.
  if (!pool.length) pool = EXERCISES.filter(e => sports.includes(e.sport) && e.level === 1 && e.needs !== "guided");
  const wanted = GOAL_SKILLS[goal ?? ""] ?? [];
  const preferred = pool.filter(e => wanted.includes(e.skill));
  if (preferred.length) pool = [...pool, ...preferred, ...preferred];
  const day = date.toISOString().slice(0, 10);
  return pool[hash(userId + day) % pool.length];
}

// A missão do dia rende 50% a mais de moedas.
export const MISSION_BONUS = 1.5;

// Procura um exercício ou uma trilha pelo código.
export function findExercise(id: string) { return EXERCISES.find(e => e.id === id); }
export function findGroup(id: string) { return GROUPS.find(g => g.id === id); }

// Conquistas que aparecem no perfil e o que é preciso para ganhar cada uma.
export const BADGES = [
  { id: "first", title: "Primeiro treino", hint: "Complete um exercício" },
  { id: "streak3", title: "3 dias seguidos", hint: "Treine três dias seguidos" },
  { id: "streak7", title: "Semana cheia", hint: "Treine sete dias seguidos" },
  { id: "coins100", title: "100 moedas", hint: "Acumule 100 moedas" },
  { id: "mission", title: "Missão cumprida", hint: "Complete a missão do dia" },
  { id: "allgroups", title: "Atleta completo", hint: "Treine em todas as trilhas do seu esporte" },
  { id: "track", title: "Trilha completa", hint: "Libere o último nível de uma trilha" },
];

/**
 * Foto de capa de cada categoria: banco gratuito Pexels (licença Pexels, uso livre,
 * sem atribuição obrigatória). Número = id da foto em pexels.com/photo/<id>.
 */
export const CATEGORY_PHOTO_SOURCE: Record<string, number> = {
  "v-impulsao": 15741339, "v-agilidade": 6203501, "v-explosao": 7688862, "v-toque": 6180428,
  "v-manchete": 15149190, "v-saque": 6203671, "v-cortada": 6203515, "v-bloqueios": 6180408,
  "v-defesa": 6203648, "v-preparo": 3768901, "v-resistencia": 5961848,
  "b-impulsao": 5274824, "b-agilidade": 8337486, "b-explosao": 1552248, "b-drible": 13620960,
  "b-passe": 20615481, "b-arremesso": 1905009, "b-finalizacao": 5274485, "b-rebote": 5274822,
  "b-defesa": 5274994, "b-preparo": 2247179, "b-resistencia": 27948294,
};
// Endereço da foto de capa de uma trilha.
export const categoryPhoto = (groupId: string) => `/categorias/${groupId}.webp`;
