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

## T11 — avaliação competitiva independente (12/12 ~12:10 BRT, produção = main = dev @ce90840)
Tecnologias oficiais NÃO executadas: Firecrawl, Gemini, Nemotron, Devin (indisponíveis). Tudo abaixo é **proxy interno** por subagentes isolados (cada um viu só o entregável do seu bloco), exceto a linha "medido".
**Medido (real):** clone limpo @ce90840: npm ci/test 83/83/typecheck/build exit 0; `npm audit --omit=dev` 0 vulnerabilidades; produção: HSTS, X-Frame DENY, nosniff, Referrer/Permissions-Policy, CSP só report-only; /api/voice/* sem token = 401; /api/demo de outra origem = 403; /dev/cortes = 404; /api/version = ce90840/main/production; Lighthouse mobile mediana perf 90, a11y 100, BP 100, SEO 100, LCP 2,6 s, TBT 300 ms, CLS 0, 460 KiB.

### Site (proxy Firecrawl+Gemini)
| Critério | Nota proxy | Perda principal |
|---|---|---|
| Conteúdo S01 | 4 | /bem-vindo pobre; H1 "Salta.Evolui.Aparece." sem espaços na extração |
| Rastreamento IA S02 | 3 | /onboarding no sitemap com HTML vazio (só JS); sem JSON-LD |
| SEO S03 | 3 | mesmo title em /, /bem-vindo, /entrar, /onboarding; sem canonical; og:url sempre raiz |
| GEO S04 | 4 | sem FAQ/dados estruturados |
| TTFB S05 | 4 | páginas secundárias 0,49–0,79 s (amostra única) |
| Tamanho S06 | 4 | pôster YouTube externo em /bem-vindo |
| Mobile S07 | 4 | TBT 270–440 ms |
| Clareza S08a | 4 | ranking sem dizer o que mede hoje |
| Comunicação S08b | 3 | jargão ("a economia está pronta", "medição ser validada") |
| Proposta de valor S08c | 3 | problema promete "ser visto", nenhuma funcionalidade entrega |
| Prova social S09 | 1 | nenhuma (honesto); só "Hack Brasil" + GitHub |

### Repo (proxy Devin; code-reviewer + security-reviewer)
| Critério | Nota proxy | Perda principal |
|---|---|---|
| Completude/instruções C01 | 3,5 | setup do banco espalhado (docs/supabase README) |
| Reprodutibilidade | 4,5 | Playwright fora do lock |
| Qualidade | 3 | código morto (capture.tsx, synthetic-inference.tsx); estilo minificado em api/demo e training-history |
| Segurança C02 | 4 | CSP report-only + unsafe-inline; código de grupo com random() sem limite; cotas globais |
| Arquitetura C03 | 2,5 | **ninguém grava `activities`**: trigger de progressão, moedas e ranking desconectados; progressão real em localStorage |
| Integrações | 3 | voz não verificável sem env |
| Testes | 3,5 | sem teste de 106/22, nem de training-history/landing |
| Incompletas | 2,5 | **1X1 "Duelar" é stub** exposto no Ranking; moedas só diminuem |
| Documentação | 3,5 | README mistura material da prova; "o que existe, está testado" exagerado |
| Aderência site C04 | 3,5 | 106 não testado; "histórico" é só local |

### Pitch (proxy Gemini-like, Nemotron-like, visual) — A = PDF em main (ac99ea2a), B = v2 #42 (047ea697)
| Critério | A Gem/Nem | B Gem/Nem | Observação |
|---|---|---|---|
| Problema | 4/3 | 4/4 | B: dado próprio sem método |
| Mercado | 3/3 | 3/3 | só Pro dimensionado; "até R$ 2 mi" sem base líquida |
| Modelo | 3/4 | 3/4 | B removeu LTV/CAC |
| Concorrência | 3/3 | 3/3 | eixo rotacionado extrai invertido ("serodaturcer éta aveL") |
| Diferencial | 3/2 | 3/2 | recrutadores é roadmap |
| Solução | 4/4 | 4/4 | telas ilegíveis no S4 |
| Tração | 2/3 | 3/2 | A honesto "sem usuários"; B removeu essa frase |
| Validação | 1/2 | 3/3 | B depende da pesquisa n=17 **sem fonte verificável**; título "76% usariam" exagera "nota 7+" |
| Time | 2/3 | 3/3 | B tem fotos e cursos |
| Próximos passos | 3/3 | 3/3 | B: cronograma inconsistente (recrutadores mês 1–3 × card 4–6) |
| Visual | 3,5 | 4,3 | B mais escaneável; S6/S8 densos |
| Geral | ~3,0 | ~3,1 | B > A **somente se** a pesquisa for real e rotulada como intenção declarada; extração do S8 de B troca rótulos dos % |

## T12 — gap analysis (12/12 12:08 BRT, @ce90840; proxies independentes + verificação no código)
Verificado: catálogo = 106 exercícios / 22 trilhas (`src/lib/catalog.ts`, contagem real); landing.tsx:52 promete "Para ser visto, depende de peneiras" sem funcionalidade correspondente; nenhuma página pública mostra produto (rotas de app redirecionam para /bem-vindo; /onboarding vazio no HTML); nada grava `activities`; 1X1 é busca infinita com fantasmas; vídeos de referência são cortes de terceiros no YouTube ("uso temporário"); repo público versiona BRIEF.md, .engineering/RUBRIC/STRATEGY/CHALLENGE e docs/COMPETITION-*. Mercado: teto "R$ 197 mi" = 1,1 mi × R$ 179 (não 4,6 mi); "até R$ 2 mi" é bruto e misto (Pro = R$ 1,79 mi); 8.800 assinantes a 2% exigem 440 mil ativos (40% dos praticantes); SOM baixo (R$ 22,9 mil/mês de margem) não cobre R$ 28 mil fixos; pesquisa n=17 sem dados no repo e contraditada por documentacao.md:263.

| # | Oportunidade | Bloco/critérios | Sev. | Conf. | Esforço | Risco | Ganho |
|---|---|---|---|---|---|---|---|
| G1 | Página pública `/trilhas` server-side a partir de catalog.ts (22 trilhas, 106 exercícios) + link na landing/bem-vindo + sitemap | Site S01/S02/S04/S08, C04 | alta | alta | 35 min | baixo | alto |
| G2 | Deck v2: título "nota 7+" em vez de "76% usariam", método da pesquisa ou retirada, rótulos do S8, eixo S7, cronograma S11, 83 testes, mercado ativo 1,1 mi, receita bruta Pro explícita | Pitch P02/P03/P06 | alta | alta | 30 min | médio | alto |
| G3 | Trocar promessa "ser visto/peneiras" e jargão ("economia está pronta") por dor entregue hoje | S08, C04, P01 | alta | alta | 10 min | baixo | alto |
| G4 | 1X1: aviso honesto "em breve" no lugar da busca infinita | C01, C04 | alta | alta | 10 min | baixo | médio |
| G5 | Metadata/title por rota, canonical, sitemap sem /onboarding e /entrar, JSON-LD SoftwareApplication | S02/S03 | média | alta | 15 min | baixo | médio |
| G6 | Decisão humana: BRIEF/RUBRIC/STRATEGY/kit no repo público (risco de enunciado reservado e leitura de "instrução ao jurado") | C01/C02, conformidade | alta | média | 10 min | médio | médio |
| G7 | README: arquitetura honesta (progressão experimental local; banco/trigger prontos para pontuação oficial desligada) e sem seção "final" | C03/C04 | alta | média | 10 min | baixo | médio |
| G8 | Testes: 106/22, training-history, landing sem frases proibidas | C01/C04 | média | alta | 15 min | baixo | médio |
| G9 | Código morto (synthetic-inference.tsx; capture.tsx após conferir attempt.ts) | qualidade | média | média | 10 min | baixo | baixo |
| G10 | Crédito visível dos vídeos de terceiros | C02 licença | baixa | alta | 5 min | baixo | baixo |
Não fazer: gravar activities/moedas pelo cliente; conta demo com senha pública; CSP enforce; merge #35/#36 antes do freeze; otimizar TBT; inventar prova social.
Preservar e comunicar: transparência "funciona hoje / em validação"; vídeo não sai do aparelho; guia de câmera ao vivo; 106 exercícios progressivos grátis; engenharia verificável (83 testes, audit 0, /api/version, headers, Lighthouse 90/100/100/100).

## T17/T19 — promoção e produção (12/12 12:53 BRT)
- 12:30: #49 (dev→main) foi integrado por DEV-3, fora da política de fast-forward. Produção ficou em 3ca0d7e (T16 + T18), sem frases proibidas no texto visível.
- 12:53:17: **fast-forward main 3ca0d7e→a1b1796 autorizado pelo humano ("Autorizo")**. CI, browser QA, database QA e Kit checks estavam verdes em a1b1796. Às 12:54:40, /api/version = a1b1796/main/production.
- Produção a1b1796: `/`, `/trilhas`, `/download`, robots e sitemap = 200; /dev/cortes = 404. Sitemap = `/`, `/trilhas`, `/download`. /trilhas: 22 `<h3>`, 106 `<details>`, canonical próprio, e a landing aponta para /trilhas. Busca de frases proibidas do contrato em `/` e `/trilhas`: nenhuma.
- Lighthouse mobile, 1 execução cada (a1b1796):
  - /trilhas: perf 97, a11y 100, BP 100, SEO 100, LCP 1,3 s, TBT 190 ms, CLS 0, 377 KiB.
  - /: perf 93, a11y 100, BP 100, SEO 100, LCP 2,0 s, TBT 300 ms, CLS 0, 530 KiB.
- TTFB logo após o deploy (cache frio, 1 amostra): 0,27–0,99 s.
- T19: revisão independente pediu correções (rótulos seguem `protocolFor().scorable`: 21 com nota experimental, 82 descritivos, 3 guiados); corrigido e revalidado (#56, #57).
- Pendente para o candidato: clone limpo em a1b1796, sha256 do PDF final, migrations Supabase (NOT_VERIFIED), prazo/canal oficial.
