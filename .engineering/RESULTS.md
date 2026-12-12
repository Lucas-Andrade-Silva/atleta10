# Resultados integrados — DEV-4
Fonte de status vivo. Todos inicialmente NOT_VERIFIED; nenhuma nota medida. Donos enviam evidência; DEV-4 consolida. PASS/FAIL/NOT_VERIFIED internos; N/A só com justificativa para critério condicional.
| Critério | Dono proposto | Status | Evidência / versão / medição |
|---|---|---|---|
| S01 | DEV-2 | PASS (build local; produção pendente) | raiz anônima: 0 → 417 palavras no HTML inicial (PR #31, dev@a33a34e) |
| S02 | DEV-2 | PASS local; produção FAIL | produção: 5 palavras visíveis, 0 H1; dev build: 417 palavras, 1 H1, robots/sitemap 200 (produção 404). Firecrawl NÃO rodado (indisponível) |
| S03 | DEV-2 | PASS (build local; produção pendente) | title descritivo, description, OG, H1+6 H2; robots/sitemap 404 → 200 |
| S04 | DEV-2 | PARCIAL | oferta em texto direto na landing; leitura cega pendente (T11) |
| S05 | DEV-2 | PASS proxy | TTFB produção 0,13–0,17 s (3×, 12/12 11:35); /bem-vindo 0,11–0,58 s; Lighthouse não rodado |
| S06 | DEV-2 | PARCIAL (medido) | produção: HTML 9 KB, 15 assets, ~1,10 MB; dev local: HTML 17 KB, 19 assets, ~1,39 MB (+0,29 MB: landing, wordmark 134 KB). JS ~0,76 MB nos dois |
| S07 | DEV-2 | NOT_VERIFIED | Lighthouse mobile pendente (requer aprovação de pacote externo) |
| S08 | DEV-2 | NOT_VERIFIED | textos alinhados ao contrato v1; teste cego pendente |
| S09 | DEV-2 | N/A justificado | sem usuários/depoimentos reais; declarado na landing e no deck |
| C01 | DEV-3 | PASS | npm ci/test 83/83/typecheck/build verdes; CI verify/browser/database verdes em #29–#31 |
| C02 | DEV-3 | PARCIAL | sem segredos no HEAD, RLS em todas as tabelas; P2 em T08 |
| C03 | DEV-3 | PASS proxy | README com mapa da arquitetura (PR #30); #38 corrige nota experimental (não integrado) |
| C04 | DEV-1 | FAIL em produção; PARCIAL em dev | produção ainda serve "ganhe moedas" em /bem-vindo; dev alinhado ao contrato; deck PDF cita moedas como retenção e "75 testes"; #36 e #35 trazem frases fora do contrato |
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
| E06 | S02/S05/S06 | produção 12/12 11:35 vs dev@bd7add1 build local | curl + extração de texto (meas.py) | tabela acima | Lighthouse/Firecrawl não rodados | — |
| E07 | C04 | #36 origin/feat/site | ce-judge (proxy) | manter landing de dev; portar FAQ/âncoras com correções | leitura de código | ce-judge |
| E08 | C01/C04 | #35 codex/treinador-ia-gravacao | ce-code-reviewer | MERGE-AFTER-FIXES; textos do contrato removidos | sem câmera/ElevenLabs reais | ce-code-reviewer |
| E09 | P0x | deck dev@bd7add1 | pdftotext + sha256 | PDF ac99ea2a… ≠ PPTX 15ec6222…/roteiro b056542c…; 12 págs | PPTX nunca renderizado | — |
| E10 | C01 | dev@bd7add1 + docs | npm test, typecheck, build | 83/83, ok, ok | Node 26 local; CI Node 22 verde | CI |
| E11 | C04 | #38 c6f1476 | leitura de código | README passa a descrever a nota experimental corretamente | CI browser pendente | DEV-1 (leitura) |
