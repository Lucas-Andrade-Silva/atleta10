# DEV-1 — progresso (dono único)
- Base/head: origin/dev@bd7add1 (sync 12/12 11:36 BRT, T+96)
- Integrado em dev: #29, #30, #31, #32, #33, #34 (deck HackBrasil), #37. Abertos: #36 (landing B), #35 (treinador IA, base main).
- Evidências: RESULTS E01–E09; CONSISTENCY seção T10.
- Decisões pendentes (humano): promover dev→main; deck oficial; destino de #36/#35; Lighthouse; migration em produção.
- Bloqueios: SHA/branch de produção sem acesso à Vercel; Supabase sem acesso; Firecrawl/Lighthouse não executados.
- Próxima ação: após autorização, promoção e medição da produção; T11 leitura cega.

## Sync T+96 (11:36 BRT)
- Verificado no SHA integrado (dev@bd7add1 + só docs): npm test 83/83, typecheck e build ok; CI dev verde (CI, database, browser, kit).
- Novo: #38 (João Paulo, README × nota experimental) — spec OK contra training-result.tsx:32, training-history.ts, use-training-scores.ts; CI browser pendente; não integrado.
- #35 e #36 sem commits novos desde 14:15Z; #36 CONFLICTING; #35 base main.
- Publicado (produção): nada novo; main@e0228e2 de 30/11 (cache de produção construído 3 min após esse merge). SHA/branch de produção e migrations Supabase: NOT_VERIFIED.
- Baseline: site dev PASS local / produção FAIL; repo dev verde, main desatualizada; pitch existe mas PDF≠PPTX≠roteiro.

## Promoção T+115 (11:55 BRT) — autorizada pelo humano
- #38, #39, #41, #40 integrados; main fast-forward para f73275e (11:38) e 6ee8297 (11:51); produção confirmada em main.
- Evidência: RESULTS E12–E15. Pendentes: deck único (DEV-4), #35/#36, migrations em produção.
