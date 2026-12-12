# Contrato de mensagem v1 — fonte única de texto público (T05, 12/12 11:12 BRT)
Vale para site, README, deck e textos do app. Decisão D01: texto ajustado à realidade do código. Mudança exige nova versão aqui.

## Oferta (frase única)
Atleta10 é um app gratuito de treino de vôlei e basquete para atletas amadores que treinam sozinhos: trilhas de exercícios com vídeo de referência, guia de câmera no celular e ranking em ligas pequenas ou grupos de amigos.

## Público e dor
Atletas amadores brasileiros de vôlei e basquete, sem técnico ou time estruturado, que querem evoluir e ser vistos; peneiras presenciais custam viagem e dinheiro e vídeos caseiros não têm padrão (docs/documentacao.md, fontes citadas lá).

## Como funciona (4 passos)
1. Onboarding: esporte, objetivo, espaço de treino.
2. Trilhas: 106 exercícios em 22 trilhas (src/lib/catalog.ts), cada um com vídeo de referência.
3. Gravação com guia de câmera: confere ao vivo nível do celular, enquadramento e alvos (src/components/camera-guide.tsx).
4. Ranking em ligas de até 20 pessoas ou grupos privados por código (supabase/migrations/20261128120000_atleta10_app_v2.sql) e evolução no perfil.

## Estado real (usar exatamente estas qualificações)
| Item | Estado | Evidência |
|---|---|---|
| Catálogo 106/22, trilhas com níveis | funciona | src/lib/catalog.ts |
| Guia de câmera ao vivo | funciona | src/components/camera-guide.tsx |
| Análise de movimento por pose | experimental, roda no aparelho; não gera nota oficial, moedas nem ranking | src/components/capture.tsx, training-result.tsx:25 |
| Vídeo | não sai do aparelho | capture.tsx (sem upload) |
| Ligas e grupos privados | funcionam; pontuação por moedas ainda não é concedida | app_v2.sql |
| Moedas | economia preparada (saldo, loja); ganho desativado até a medição ser validada | app_v2.sql:80-98 |
| Coach de voz | experimental, só para maiores de 18 confirmados | src/app/api/voice/* |
| Instalação | PWA e Android (TWA) | src/app/download, android/ |
| Segurança | RLS em todas as tabelas; cliente não altera moedas | migrations, tests/database |

## Proibido
"ganhe moedas" / "cada exercício vale moedas"; "medido(s) pela câmera" sem "experimental"; "desafie seus amigos"; precisão, usuários, tração, depoimentos ou parcerias não comprovados.
