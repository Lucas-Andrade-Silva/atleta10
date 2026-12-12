# Resultados integrados — DEV-4
Fonte de status vivo. Todos inicialmente NOT_VERIFIED; nenhuma nota medida. Donos enviam evidência; DEV-4 consolida. PASS/FAIL/NOT_VERIFIED internos; N/A só com justificativa para critério condicional.
| Critério | Dono proposto | Status | Evidência / versão / medição |
|---|---|---|---|
| S01 | DEV-2 | PASS (produção) | produção main@6ee8297: 508 palavras no HTML inicial, H1 + H2 por seção |
| S02 | DEV-2 | PASS proxy (produção) | HTML estático com landing; robots/sitemap 200; Firecrawl não executado (indisponível) |
| S03 | DEV-2 | PASS (produção) | title/description descritivos; Lighthouse SEO 100/100/100 |
| S04 | DEV-2 | PASS proxy | leitura cega do texto extraído: S04 4,5/5 (proxy interno, ce-judge) |
| S05 | DEV-2 | PASS proxy | TTFB produção 0,13–0,14 s (3×, 11:55); Lighthouse server response 30–40 ms |
| S06 | DEV-2 | PASS proxy | Lighthouse: 727 → 460 KiB (mediana 3×); imagens da landing ~344 → ~70 KB |
| S07 | DEV-2 | PARCIAL | Lighthouse mobile perf 90 (89/90/92), LCP 2,6 s mediana (ref. 2,5 s), CLS 0, TBT 300 ms; a11y 100 |
| S08 | DEV-2 | PARCIAL | leitura cega: clareza 4, linguagem 4, proposta de valor 3 → texto de benefício adicionado (#41); não reavaliado |
| S09 | DEV-2 | N/A justificado | sem usuários/depoimentos reais; declarado na landing e no deck |
| C01 | DEV-3 | PASS | npm ci/test 83/83/typecheck/build verdes; CI verify/browser/database verdes em #29–#31 |
| C02 | DEV-3 | PARCIAL | sem segredos no HEAD, RLS em todas as tabelas; P2 em T08 |
| C03 | DEV-3 | PASS proxy | README com mapa da arquitetura (PR #30); #38 corrige nota experimental (não integrado) |
| C04 | DEV-1 | PASS proxy no site/repo; PARCIAL no deck | produção = main@6ee8297 = dev (fast-forward 11:51); landing com legenda de moedas ilustrativas; deck PDF ainda cita moedas como retenção |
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
| E12 | S01–S07 | produção main@f73275e (11:41) | Lighthouse 12 mobile 3× | perf 91/96/88, a11y 96, BP 100, SEO 100, LCP 2,9 s, 727 KiB | laboratório, sem INP de campo | — |
| E13 | S01–S07 | produção main@6ee8297 (11:55) | Lighthouse 12 mobile 3× + curl | perf 90/89/92, a11y 100, BP 100, SEO 100, LCP 2,6 s, 460 KiB; 508 palavras; TTFB 0,13 s | mesmas condições de E12 | ce-code-reviewer (#41) |
| E14 | S04/S08 | produção 11:47 | ce-judge leitura cega (proxy) | S01 4, S04 4,5, S08 4/4/3, S09 N/A | não é nota oficial | ce-judge |
| E15 | C02 | #40 0bbd388 | ce-security-reviewer + CI | APPROVE; /dev/* 404 em produção (verificado curl) | migrations não aplicadas em produção | ce-security-reviewer |
