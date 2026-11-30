// Contratos de dados compartilhados pelo app, pelo servidor, pelo motor e pelos testes.
// Qualquer mudança no formato de um dado aparece como erro de tipo antes de o código ser publicado.
export type Sport = "volleyball" | "basketball";
// Estado de uma tentativa: aceita, experimental (não conta no ranking) ou rejeitada (sem medida).
export type AttemptStatus = "accepted" | "experimental" | "rejected";
// Um ponto do corpo: posição de 0 a 1 na imagem, com y crescendo para baixo, confiança de 0 a 1
// e se o ponto foi visto de fato ou apenas estimado pelo modelo.
export type Landmark = { x: number; y: number; confidence: number; estimated: boolean };
// Um quadro do vídeo: momento da captura em milissegundos, tamanho da imagem, quantas pessoas
// apareceram e os pontos do corpo encontrados, identificados pelo nome.
export type PoseFrame = {
  timestampMs: number; width: number; height: number; athleteCount: number;
  landmarks: Record<string, Landmark>;
};
// Resultado de uma medida. Traz o protocolo e as versões que a calcularam, o valor e a unidade,
// a incerteza (vazia até haver validação com pessoas), o estado, a taxa de quadros real, os
// motivos de alerta, os dados de diagnóstico do cálculo e os momentos de saída, topo e volta ao chão.
export type Measurement = {
  protocolId: string; protocolVersion: string; algorithmVersion: string;
  sport: Sport; metric: "jump_height" | "squat_repetitions";
  unit: "cm" | "repetitions"; value: number | null;
  uncertainty: number | null; uncertaintyMethod: string | null;
  status: AttemptStatus; effectiveFps: number | null; qualityFlags: string[];
  diagnostics?: { flightDurationMs:number; timingBracketCm:[number,number]; parabolaHeightCm:number|null; fitR2:number|null; fitRmseNormalized:number|null; contactMethod:string; sampleCount:number } | null;
  events: { name: "takeoff" | "apex" | "landing"; timestampMs: number }[];
};
// Formato que qualquer protocolo de exercício deve seguir: recebe quadros e devolve uma medida.
export interface ExerciseProtocol {
  id: string; version: string;
  evaluate(frames: PoseFrame[]): Measurement;
}
// Origem dos dados de uma tentativa: vídeo gerado por computador, salto gerado por computador
// ou captura real autorizada.
export type AttemptSource = "synthetic_video" | "synthetic_pose_replay" | "authorized_capture";
// Tudo o que foi enviado para uma tentativa, com a sessão, o desafio, as versões, a origem,
// a chave única contra registros duplicados e os quadros.
export type AttemptEvidence = {
  schemaVersion: string; sessionId: string; challengeId: string; protocolId: string;
  protocolVersion: string; algorithmVersion: string; source: AttemptSource;
  fixtureId?: string; idempotencyKey: string; frames: PoseFrame[];
};
// Resposta do servidor a uma tentativa, dizendo se ela pode entrar no ranking e o nível de verificação.
export type AttemptResponse = {
  attemptId: string; measurement: Measurement; rankingEligible: boolean;
  verificationLevel: "recorded" | "engine_checked";
};
// Tentativa guardada pela rota de demonstração, sempre com um salto gerado por computador.
export type DemoAttempt = {
  id: string; fixtureId: string; createdAt: string; measurement: Measurement;
  rankingEligible: boolean; source: "synthetic_pose_replay";
};
// Pedido aceito pela rota de demonstração: o salto escolhido e a chave única da tentativa.
export type DemoRequest = { fixtureId: string; idempotencyKey: string };
// Estado da demonstração: se as tentativas ficam só na memória (local) ou no banco (supabase).
export type DemoState = { persistence: "local" | "supabase"; attempts: DemoAttempt[] };
