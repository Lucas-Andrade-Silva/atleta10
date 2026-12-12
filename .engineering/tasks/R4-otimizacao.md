# R4 — plano de otimização competitiva (12/12 12:15 BRT, T+135)
Base: dev @dc4ee72 (CI, browser QA, database QA verdes); produção = main @ce90840. Insumos: T11 (simulação de jurados) e T12 (gap analysis) em RESULTS.md. Notas são proxy interno, não oficiais.
Prioridade (STRATEGY.md): P0 antes da fórmula; P1 ordenado por ((Δsite+Δrepo+Δpitch)/3) × confiança ÷ minutos.

## Fato novo que muda o plano
Às 12:02–12:10 a equipe integrou #35 (voz), #36 (nova landing), #42 (deck v3), #45 e #46 em dev, e abriu **#49 dev→main**. A nova landing (`src/app/page.tsx`, `src/components/site/pricing.tsx`, `src/lib/rafael-knowledge.mjs`) anuncia o Pro com "perfil visível para recrutadores verificados", "Campeonatos Pro", "selo verificado", "busca por posição/idade/altura", e o FAQ diz "Moedas de atividades oficiais contam para sua divisão" e "Experimente a demo" (que leva a /entrar com conta). Nada disso existe no código (grep: nenhuma ocorrência de recrutador fora do site). Em produção isso seria divergência C04 (penalidade expressa). **#49 fica retido até T16 passar.** O resto da nova landing (FAQ, abas, chat roteirizado local, seções) é ganho de S01/S04 e deve ser mantido.

## Estratégias
| | A Conservadora | **B Equilibrada (recomendada)** | C Agressiva |
|---|---|---|---|
| Conteúdo | T16, T17, T18, T21 | A + T19, T20, T22, T23 | B + gravação oficial de activities via RPC, duelo real, perfil para recrutador |
| Esforço | ~55 pessoa·min | ~150 pessoa·min (4 pessoas × 60 min) | +180 pessoa·min |
| Ganho proxy | site +0,2, repo +0,6, pitch +0,1 | site +0,6, repo +0,9, pitch +0,5 | potencial +1 repo, mas não cabe antes de 13:15 |
| Risco | baixo | baixo–médio (cada tarefa isolada, PR pequeno) | alto: banco de produção sem acesso, fraude de pontuação, C04 novo, sem teste em aparelho |
Revisão independente do plano (ce-architect, 12:17): NEEDS_REVISION, 6 correções aplicadas (escopo de T16, ordem T16→T18, prazo de T17, capture.tsx preservado, /bem-vindo fora do sitemap, carga de DEV-3). Decisão: B. C rejeitada: as migrations de produção estão NOT_VERIFIED e não há tempo de validar pontuação em aparelho real.

## Tarefas (todas com PR para dev; revisão por subagente independente ou colega; merge após CI verde)
| ID | Pri | Dono | Escopo | Arquivos permitidos | Δsite/Δrepo/Δpitch | Conf | Min | Score | Depende | Paralelo |
|---|---|---|---|---|---|---|---|---|---|---|
| T16 | P0 | DEV-2 (Lucas, autor do #36); fallback DEV-1 se não houver PR às 12:35 | Alinhar a nova landing ao código. Linhas verificadas na revisão: page.tsx:62 "Missão do dia com bônus de moedas"; :108 "Prévia do modo 1X1" e "Moedas de atividades oficiais definem sua divisão"; :161-181 abas recrutador/patrocinador com filtros e "Campeonatos dentro do app" como existentes; :191,205,206,209 recrutadores vendo perfis no presente; FAQ "Moedas de atividades oficiais contam"; seção "Experimente a demo" (leva a /entrar) vira "Crie sua conta grátis"; pricing.tsx:14-16 "Moedas, missão do dia" e listas do Pro/recrutador como disponíveis → "planejado, ainda não disponível"; rafael-knowledge.mjs:193 "você desafia outra pessoa" (1X1 = "em breve", igual a T21) e :199 "Você ganha moedas". Aceite: nenhuma linha diz que moedas são ganhas, que o 1X1 é usável, ou lista recursos do Pro/recrutador como disponíveis; `tests/unit/rafael-knowledge.test.mjs` verde sem editar o teste | src/app/page.tsx, src/components/site/pricing.tsx, src/lib/rafael-knowledge.mjs | 0,3/0,8/0,1 | 0,8 | 35 | P0 | — | sim |
| T17 | P0 | DEV-1 | Reter #49; após T16 + T18 verdes em dev: confirmar a autorização humana de promoção (registrar hora e SHA em RESULTS), fast-forward dev→main, aguardar deploy Vercel, medir produção (/api/version, frases proibidas, robots/sitemap, Lighthouse 1 run). **Prazo duro: promoção até 13:05**; se perder, main fica @ce90840 | — (Git/medição) | 0,2/0,3/0 | 0,9 | 15 | P0 | T16, T18 | não |
| T18 | P0 | DEV-3 (João Paulo) | Teste de guarda C04: catálogo = 106/22; textos de page.tsx, pricing.tsx e rafael-knowledge.mjs sem "ganhe moedas", "ganha moedas", "bônus de moedas", "vale moedas", "desafie", "desafia", "Moedas de atividades oficiais". Construir sobre a branch de T16 ou fazer merge logo depois dela (antes, deixaria dev vermelha) | tests/unit/contract-claims.test.mjs (novo) | 0/0,4/0 | 0,8 | 15 | P0 | T16 (merge depois) | sim (escrita) |
| T21 | P1 | DEV-3 | 1X1: trocar busca infinita com fantasmas por aviso honesto "em breve" | src/components/duel/duel-view.tsx | 0/0,4/0 | 0,8 | 10 | 0,0107 | — | sim |
| T19 | P1 | DEV-1 | Página pública /trilhas (server component a partir de src/lib/catalog.ts: 22 trilhas, 106 exercícios, passos/medidas) + link na landing + sitemap sem /onboarding e /entrar | src/app/trilhas/page.tsx (novo), src/app/sitemap.ts (tirar também /bem-vindo, que agora só redireciona), 1 link em src/app/page.tsx após T16 | 0,5/0,1/0 | 0,7 | 35 | 0,0040 | T16 (link) | sim |
| T20 | P1 | DEV-4 (Jéssica); decisão sobre a pesquisa: humano que a conduziu | Deck: título "76% dariam nota 7+" (não "usariam"); mercado ativo 1,1 mi; "R$ 1,8 mi bruto só Pro; ~R$ 2 mi com recrutadores e patrocínio (hipótese)"; recrutadores/Pro marcados como próximo passo, igual ao site; conferir "83 testes"; confirmar que a pesquisa n=17 é real (senão retirar) | docs/pitch/atleta10-pitch.pdf | 0/0/0,5 | 0,6 | 25 | 0,0040 | — | sim |
| T22 | P1 | DEV-2 (depois de T16) | README: arquitetura honesta (progressão e notas experimentais no aparelho; tabela activities e trigger prontos para a pontuação oficial, desligada); remover seção de desenvolvimento da final | README.md | 0/0,4/0 | 0,7 | 10 | 0,0093 | — | sim |
| T23 | P2 | DEV-3 | Remover código morto: src/components/landing.tsx (não importado após #36) e synthetic-inference.tsx. **Não** remover capture.tsx (citado como evidência em CONTRACTS.md:21-22) | esses arquivos | 0/0,2/0 | 0,6 | 10 | 0,0040 | T21 | sim |
T24 (metadata por rota) cortada na revisão: /bem-vindo redireciona e /entrar é login. Cortar nesta ordem se 13:15 se aproximar: T23 → T19 (fallback: só link "22 trilhas" para /bem-vindo).

## Evidência esperada por tarefa
T16/T18: `npm test` verde com o novo teste; grep sem "Moedas de atividades oficiais" e sem recursos do Pro listados como disponíveis. T17: /api/version = SHA de dev; curl de / sem frases proibidas. T19: curl /trilhas com 22 H2 e 106 itens no HTML do servidor; sitemap 200. T20: sha256 novo do PDF + pdftotext sem "usariam". T21: e2e/visual do Ranking sem "procurando". T22/T23: build/typecheck verdes.

## Condições de parada
Duas falhas de CI por tarefa → abandonar e registrar. 13:15: nenhuma tarefa nova; só correção de P0. 13:40: candidato = main com /api/version e envio. Se T16 não estiver verde às 13:15: promover main sem a nova landing não é possível sem reverter (sem reset), então manter main @ce90840 e registrar.

## Não fazer
Gravar activities/moedas pelo cliente; RPC nova de pontuação; conta demo com senha pública; CSP em modo enforce; otimizar TBT; reverter #35/#36 inteiros; inventar prova social; apagar .engineering sem decisão humana; merge de #49 como PR (a política exige base dev; promoção é fast-forward pelo integrador).

## Situação 12:32 BRT (após #50)
#50 integrou este plano em dev (12:16). T21 (#51) e T23 (#52) entraram em dev às 12:29. Às 12:30 o #49 (dev→main) foi integrado antes de T16/T18, com "PR policy" falhando: a produção recebeu 71fd84e com as frases que T16 deveria corrigir (RESULTS E16/E17). T18 está em #53, vermelho até T16. Plano mantido sem reverter nada: T16 → #53 → nova promoção T17 até 13:05; T20/T22 em paralelo; T19 é o primeiro corte. Estado por tarefa em TASKS.md.
