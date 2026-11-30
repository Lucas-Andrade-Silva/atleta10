// Lendas fictícias do Atleta10, uma por trilha. Nomes, histórias e marcas são
// inventados para a demonstração: não representam nenhuma pessoa real, e as
// marcas de referência são metas internas do app, não recordes de atletas.

// Cada lenda tem um apelido, uma pequena história e a façanha que serve de desafio na trilha.
export type Legend = { nickname: string; story: string; feat: string };

// Uma lenda para cada trilha, identificada pelo código da trilha (v para vôlei, b para basquete).
export const LEGENDS: Record<string, Legend> = {
  "v-impulsao": { nickname: "O Paredão", story: "Começou bloqueando bola de feijão na quadra do bairro e hoje ninguém passa por ele na rede.", feat: "Bloqueio mais alto da liga fictícia" },
  "v-agilidade": { nickname: "A Ligeira", story: "Chega na bola antes de ela cair. Dizem que treinou correndo atrás de ônibus.", feat: "Cobre a quadra em dois passos" },
  "v-explosao": { nickname: "O Mola", story: "Tem molas nas pernas desde criança. Agacha, salta e a plateia perde a conta.", feat: "Mais saltos em 20 segundos" },
  "v-toque": { nickname: "A Levantadora", story: "Mãos de seda: a bola sobe sempre na mesma altura, no mesmo ponto.", feat: "Toques seguidos sem deixar cair" },
  "v-manchete": { nickname: "A Líbero", story: "Pequena e incansável, recebe saque de qualquer força e devolve na medida.", feat: "Recepção perfeita no alvo" },
  "v-saque": { nickname: "O Sacador", story: "O saque viagem dele tem hora marcada para virar ponto direto.", feat: "Mais pontos de saque na temporada" },
  "v-cortada": { nickname: "A Ponteira", story: "Passada em três tempos e braço em chicote. A diagonal é a especialidade.", feat: "Cortada mais rápida do campeonato" },
  "v-bloqueios": { nickname: "O Central", story: "Fecha a rede com as mãos firmes e o tempo certo. Bloqueio duplo é com ele.", feat: "Bloqueios seguidos sem perder a base" },
  "v-defesa": { nickname: "A Muralha", story: "Mergulha, rola e levanta já pronta para a próxima. Nada cai no chão dela.", feat: "Defesas que sobem para a levantadora" },
  "v-preparo": { nickname: "O Preparador", story: "Cuida do corpo de todo mundo: prancha, mobilidade e aterrissagem sem lesão.", feat: "Prancha mais longa do time" },
  "v-resistencia": { nickname: "A Incansável", story: "Joga o quinto set como se fosse o primeiro.", feat: "Mesma altura de salto no último minuto" },
  "b-impulsao": { nickname: "O Voador", story: "Pega rebote onde os outros nem alcançam. A tabela já se acostumou.", feat: "Alcance mais alto no salto" },
  "b-agilidade": { nickname: "A Relâmpago", story: "Muda de direção antes do atacante terminar o drible.", feat: "Melhor tempo no 5-10-5" },
  "b-explosao": { nickname: "O Motor", story: "Arranca como se tivesse turbo e sobe com a mesma força no quarto período.", feat: "Mais agachamentos com salto em 20 s" },
  "b-drible": { nickname: "O Armador", story: "A bola parece amarrada na mão dele: por trás, entre as pernas, sem olhar.", feat: "Mais dribles por segundo" },
  "b-passe": { nickname: "A Maestra", story: "Enxerga o jogo dois lances à frente e entrega a bola na mão certa.", feat: "Passes seguidos no alvo" },
  "b-arremesso": { nickname: "O Atirador", story: "Mesma rotina em todo arremesso. A rede nem balança de tão limpo.", feat: "Mais lances livres seguidos" },
  "b-finalizacao": { nickname: "A Infiltradora", story: "Entra pela linha de fundo e finaliza dos dois lados com a mesma classe.", feat: "Bandejas certas pelos dois lados" },
  "b-rebote": { nickname: "O Pivô", story: "Dono do garrafão: bloqueia, sobe e já faz o passe de saída.", feat: "Mais rebotes por jogo" },
  "b-defesa": { nickname: "A Marcadora", story: "Base baixa e braços ativos. O atacante desiste antes de arremessar.", feat: "Mais contestações de arremesso" },
  "b-preparo": { nickname: "A Preparadora", story: "Tornozelos de aço e aterrissagem perfeita. Joga anos sem se lesionar.", feat: "Equilíbrio mais firme em uma perna" },
  "b-resistencia": { nickname: "O Fôlego", story: "Quando o jogo aperta, é ele quem ainda está correndo.", feat: "Mesmo ritmo de drible no 60º segundo" },
};

// Devolve a lenda de uma trilha, ou nada se a trilha não tiver uma.
export const legendOf = (groupId: string): Legend | undefined => LEGENDS[groupId];
