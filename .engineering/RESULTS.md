# Resultados integrados — DEV-4
Fonte de status vivo. Todos inicialmente NOT_VERIFIED; nenhuma nota medida. Donos enviam evidência; DEV-4 consolida. PASS/FAIL/NOT_VERIFIED internos; N/A só com justificativa para critério condicional.
| Critério | Dono proposto | Status | Evidência / versão / medição |
|---|---|---|---|
| S01 | DEV-2 | PASS (build local; produção pendente) | raiz anônima: 0 → 417 palavras no HTML inicial (PR #31, dev@a33a34e) |
| S02 | DEV-2 | PASS (build local; produção pendente) | landing no HTML estático, sem redirect; e2e browser CI verde (desktop+Pixel 7) |
| S03 | DEV-2 | PASS (build local; produção pendente) | title descritivo, description, OG, H1+6 H2; robots/sitemap 404 → 200 |
| S04 | DEV-2 | PARCIAL | oferta em texto direto na landing; leitura cega pendente (T11) |
| S05 | DEV-2 | PASS proxy | TTFB produção 0,11–0,58 s (curl 3×, 12/12 10:56); local 0,065 s |
| S06 | DEV-2 | NOT_VERIFIED | HTML 9 → 17 KB; 3 webp lazy ≈ 210 KB; JS total não medido |
| S07 | DEV-2 | NOT_VERIFIED | Lighthouse mobile pendente (requer aprovação de pacote externo) |
| S08 | DEV-2 | NOT_VERIFIED | textos alinhados ao contrato v1; teste cego pendente |
| S09 | DEV-2 | N/A justificado | sem usuários/depoimentos reais; declarado na landing e no deck |
| C01 | DEV-3 | PASS | npm ci/test 83/83/typecheck/build verdes; CI verify/browser/database verdes em #29–#31 |
| C02 | DEV-3 | PARCIAL | sem segredos no HEAD, RLS em todas as tabelas; P2 em T08 |
| C03 | DEV-3 | PASS proxy | README com mapa da arquitetura e comandos reais (PR #30) |
| C04 | DEV-1 | PARCIAL | site/README alinhados ao contrato em dev@1d475e3; produção ainda antiga (deploy pendente); deck em revisão (#32) |
| P01 | DEV-4 | PARCIAL | deck v1 #32; ce-judge proxy 4/5; revisão em andamento |
| P02 | DEV-4 | PARCIAL | proxy 3/5 |
| P03 | DEV-4 | PARCIAL | proxy 3/5 |
| P04 | DEV-4 | PARCIAL | proxy 3/5 |
| P05 | DEV-4 | PARCIAL | proxy 4/5 |
| P06 | DEV-4 | PARCIAL | proxy 2/5 — sem usuários; declarado honestamente |
| P07 | DEV-4 | PARCIAL | proxy 1/5 → corrigindo time |
| P08 | DEV-4 | PARCIAL | proxy 3/5 |
## Evidência detalhada
| Eval ID | Critério | SHA/URL/hash | Comando/modelo | Resultado | Limite | Revisor |
|---|---|---|---|---|---|---|
| E01 | S01–S03 | produção 12/12 10:56 | curl 3× / extração de texto | raiz só <title>; robots/sitemap 404 | antes | — |
| E02 | S01–S03 | feat/t06 c6a0c7e build local | next start + curl | 417 palavras, H1+6 H2, robots/sitemap 200 | local, não produção | ce-code-reviewer (sem blocker) |
| E03 | C01 | dev@0a62718 | npm ci, test, typecheck, build | 83/83, verdes | Node 26 local | CI Node 22 verde |
| E04 | C04 | dev@0a62718 | leitura estática | moedas sem ganho no código; site prometia | — | ce-explorer |
| E05 | P01–P08 | #32 9d8880e | ce-judge (proxy interno) | 4/3/3/3/4/2/1/3 | não é nota oficial | ce-judge |
Logs brutos em local/ protegido; resumos sanitizados em evidence/ se permitido. Não alterar candidato rastreado após fixar SHA; evidências finais em PR/canal autorizado/local.
