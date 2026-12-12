# R5 — replanejamento orientado pelos pareceres recebidos (12/12/2026 13:05 BRT, T+185)
Estado: produção = main @a1b1796 (/api/version, 12:54). dev @f76f098 (só docs à frente). PRs abertos: nenhum. Deck avaliado = v3 `1e22318db106`, o mesmo arquivo em dev/main. Fim informado 14:00 (prazo, canal e formato oficiais seguem NÃO confirmados em RUN.md). Pareceres registrados em [FEEDBACK-OFICIAL-R5.md](../evaluation/FEEDBACK-OFICIAL-R5.md).
Fontes de evidência: **oficial** = critérios do BRIEF/RUBRIC; **feedback** = pareceres recebidos (qualitativos, sem nota); **medido** = RESULTS (T17/T19); **proxy** = T11/T12; **hipótese** = ganhos abaixo.

Revisões independentes do plano (13:08–13:10): ce-architect NEEDS_REVISION (5 correções) e ce-strategist NEEDS_REVISION (5 correções), aplicadas: escopo de T26 cortado, texto alinhado a documentacao.md e ao site (R$ 0,50 = verificação e suporte; sem nova promessa de cobrança; agências numa segunda etapa; PNAD "praticavam em 2015"; receita R$ 540 mil–2,0 mi; My Jump "focado em medir o salto"), offer só gratuita, llms.txt no teste de guarda, envs reais em T28. Contribuições do slide 10 conferidas por `git log` (13:06).

## 1. Triagem das críticas
| # | Origem | Crítica | Critério | Ainda vale? | Classe | Tarefa |
|---|---|---|---|---|---|---|
| F1 | Gemini | Slide 7: cartões sobrepostos escondem "Recrutadores: próximo passo", eixo e nota do TryoutPlayers | P (execução visual) | sim (render a 70 dpi confirma) | ACTIONABLE P0 | T25 |
| F2 | Gemini/Nemotron | "Mede pelo celular Android" (slide 7) e "no Android" | P, C04 | sim: o produto é web/PWA no navegador | ACTIONABLE P0 | T25 |
| F3 | Gemini | Datas nov./dez. 2026 lidas como futuras | P credibilidade | a data é real (12/12/2026) | INVALID (mitigar com "final em 12/12/2026" na capa) | T25 |
| F4 | Gemini | Valor do Atleta Pro indefinido; grátis já cobre tudo | P modelo | sim | ACTIONABLE (texto) | T26 |
| F5 | Gemini | Margem R$ 10,41 sem custos explicados; LTV 14 meses; CAC R$ 45 com 2% = R$ 0,90 por ativo gratuito | P modelo | sim | PARTIAL: explicitar premissas e a consequência (aquisição orgânica); sem dado real | T26 |
| F6 | Gemini | Agências criticadas no slide 2 e escolhidas no slide 9; atléticas × persona | P GTM | sim | ACTIONABLE (texto) | T26 |
| F7 | Gemini/Nemotron | Fórmula conhecida; apps de salto vertical e substitutos gratuitos (YouTube, Instagram, apps de treino) não citados; cold-start | P concorrência | sim | ACTIONABLE (texto) | T26 |
| F8 | Gemini/Nemotron | PNAD 2015, handebol incluído, teto R$ 2 mi, B2B não dimensionado | P mercado | sim | PARTIAL: qualificar; não inventar B2B | T26 |
| F9 | Gemini/Nemotron | Time sem domínio esportivo; "Documentação" como papel | P time | sim | PARTIAL: contribuições reais (git) + advisor como próximo passo; experiência não se cria | T26 |
| F10 | Gemini/Nemotron | Sem usuários, retenção, recrutadores, LOIs; medição só sintética; n=17 conveniência | P tração/validação | sim | POST_EVENT (o deck já declara; reforçar a separação intenção × uso) | T26 (só rótulos) |
| F11 | Site | Sem JSON-LD (SoftwareApplication, Organization, FAQPage) | S SEO/GEO | sim (0 blocos em a1b1796) | ACTIONABLE | T27 |
| F12 | Site | llms.txt 404 | S GEO (opcional) | sim | ACTIONABLE | T27 |
| F13 | Site | Sem prova social verificável | S Gemini | sim | POST_EVENT (não fabricar); PARTIAL só se houver teste real de uso hoje (decisão humana H3) | T29 |
| F14 | Devin | Arquivos de agentes internos no repo público | C organização | sim | PARTIAL: explicar a separação no README; remoção ampla rejeitada (a documentação foi elogiada; os Kit checks dependem dela). BRIEF.md: decisão humana H4 | T28 |
| F15 | Devin | Rotas dependem de env do Supabase/APIs com configuração manual | C reprodutibilidade | sim | ACTIONABLE: tabela de variáveis obrigatórias/opcionais e comportamento sem integrações | T28 |

## 2. Estratégias
| | A Conservadora | **B Equilibrada (escolhida)** | C Agressiva |
|---|---|---|---|
| Conteúdo | T25, T28, T30 | A + T26 (por ordem de corte), T27, T29 | B + funcionalidade do Pro, validação real de medição, novo produto |
| Pessoa·min | ~60 | ~110 (4 pessoas × ~27 min) | inviável antes de 13:40 |
| Ganho (hipótese, proxy 0–5) | pitch +0,3, repo +0,2, site 0 | pitch +0,6, repo +0,3, site +0,3 | — |
| Risco | baixo | baixo: deck tem dono único; código em arquivos separados | alto, e cria divergência C04 |
Justificativa: as críticas convergentes de Gemini e Nemotron são de texto e diagramação (F1, F2, F4–F9), que cabem em 30 min. F10 e F13 não se resolvem com texto. C rejeitada pelo prazo.

## 3. Tarefas (IDs novos; T24 foi cortada no R4)
| ID | Pri | Dono | Críticas | Escopo / não escopo | Arquivos | Branch | Min | Modelo |
|---|---|---|---|---|---|---|---|---|
| **T25** | P0 | DEV-4 Jéssica | F1, F2, F3 (D05: manter referências verdadeiras ao Android; corrigir só o que soa exclusivo) | Corrigir a sobreposição do slide 7 (cartões em grade 2×2 sem sobrepor; eixo legível); "mede pelo celular Android" → "grátis, no navegador do celular, sem instalar"; capa com "Final Hack Brasil · 12/12/2026"; contagem de testes = a do candidato (perguntar a DEV-1). **Não:** mudar a narrativa ou a identidade visual | docs/pitch/atleta10-pitch.pdf | docs/t25-deck-v4 | 15 | Sonnet/medium |
| **T26** | P1 | DEV-4 Jéssica | F4–F9 | Corte aplicado na revisão: **só slide 6 (Pro e premissas), slide 7 (substitutos e diferencial, junto com T25) e 1 linha no slide 9 (GTM)**, dentro da mesma janela de T25. Slides 5, 8 e 10 ficam fora; vão só se sobrar tempo antes de 13:28. Pré-requisito: confirmar às 13:10 que existe a fonte editável do deck (Canva/Slides; o repo só tem o PDF). **Não:** números novos sem fonte | docs/pitch/atleta10-pitch.pdf (mesmo commit de T25) | docs/t25-deck-v4 | 15 (dentro da janela de T25) | Sonnet/medium |
| **T27** | P1 | DEV-1 | F11, F12 | JSON-LD em componente separado: SoftwareApplication (gratuito, pt-BR, web), Organization (só nome, URL, GitHub) e FAQPage gerado do **mesmo array** `questions` exibido no FAQ; `public/llms.txt` factual (o mesmo texto da landing, com os rótulos experimental/planejado). **Não:** conteúdo diferente para robôs, avaliações, instruções a modelos | src/components/site/structured-data.tsx (novo), 2 linhas em src/app/page.tsx (import + `<StructuredData questions={questions}/>`), public/llms.txt, tests/unit/contract-claims.test.mjs (incluir public/llms.txt em PUBLIC_FILES; combinar com DEV-3). Offer só com price 0 (nada do Pro em pré-lançamento); operatingSystem "Web". Parar às 13:28 | feat/t27-dados-estruturados | 20 | Sonnet/medium |
| **T28** | P1 | DEV-3 João Paulo | F14, F15 | README (mantendo "106 exercícios" e "22 trilhas", exigidos por contract-claims.test.mjs:50): tabela "Variáveis de ambiente" (NEXT_PUBLIC_SUPABASE_URL/ANON_KEY: sem elas o app roda sem login; SUPABASE_URL + SERVICE_ROLE_KEY: as duas ou nenhuma, senão INCOMPLETE_DATABASE_CONFIG; voz: VOICE_*, OPENAI_*, ELEVENLABS_*; Android: ANDROID_APK_VERSION, ANDROID_CERT_SHA256, que falta no .env.example; ENABLE_PRIVATE_CAPTURE não é lido em src/) (obrigatória/opcional, o que acontece sem ela, verificado lendo o código), ordem de migrations, seção "Estrutura do repositório" (produto em src/, supabase/, tests/; processo de engenharia em .engineering/, .claude/, docs/COMPETITION-*, scripts/kit.py). **Não:** apagar diretórios, mexer em código | README.md, .env.example (só comentários) | docs/t28-readme-config | 20 | Haiku/low para levantar envs; Sonnet/medium para escrever |
| **T29** | P2 | DEV-2 Lucas | F13 + revisão | (a) revisão visual e textual independente do deck v4 (render dos 12 slides + pdftotext) antes do merge de T25; (b) somente se H3 for aprovada: registrar teste de uso real feito hoje (n, data, tarefa, resultado), sem dado pessoal, em .engineering/local/ e no README; nunca no site sem prova | sem código de produto | — | 15 | Sonnet/medium |
| **T30** | P0 | DEV-1 | gate | 13:32 freeze de código; promover dev→main (H1); clone limpo no SHA (npm ci, test, typecheck, build); /api/version; frases proibidas; Lighthouse 1×; sha256 do PDF na main; DELIVERY.md; envio por DEV-4 | .engineering/DELIVERY.md, RESULTS.md | docs/t30-candidato | 10 | Sonnet/medium |
Aceite/testes: T25/T26: `pdftotext` sem "Android" nem "usariam"; render 70 dpi dos 12 slides sem sobreposição (revisão T29a). T27: `curl /` com 3 blocos `application/ld+json` válidos (json.loads); nº de Question no FAQPage = nº de perguntas visíveis; `curl /llms.txt` 200; npm test/typecheck/build verdes; Lighthouse SEO 100 mantido. T28: build verde; revisão por subagente comparando a tabela com `process.env` em src/. Revisão independente obrigatória (subagente em contexto novo ou colega) para T25–T28.
Paralelismo: T25/T26 (deck), T27 (site, novos arquivos + 1 linha), T28 (README) e T29 (revisão) não compartilham arquivos.
Condições de parada: 13:32, nenhuma mudança nova; o que não tiver CI verde fica fora. Duas falhas de CI → abandonar. Se T25 não ficar pronto, o candidato leva o v3, e a sobreposição é registrada como limitação.

## 4. Cronograma e caminho crítico
13:10–13:25 T25 + T26 cortada (fonte editável confirmada às 13:10) → 13:25–13:30 T29a revisa → 13:30 merge do PDF; senão, o candidato leva o v3. Em paralelo, 13:10–13:30: T27 e T28, com PRs → CI → merge. 13:32 freeze. 13:33 promoção (H1). 13:35–13:42 T30 gate. **Envio até 13:45** (empate favorece envio anterior). Caminho crítico: T25 → revisão → merge → promoção → gate → envio.

## 5. Matriz de rastreabilidade
| Avaliador | Crítica | Critério | Tarefa | Alteração | Teste | Evidência | Reavaliação |
|---|---|---|---|---|---|---|---|
| Gemini | F1 | P execução | T25 | slide 7 2×2 | render 12 slides | PNG + sha256 v4 | T29a |
| Gemini/Nemotron | F2 | P, C04 | T25 | "no navegador" | pdftotext | grep "Android" = 0 | T29a |
| Gemini | F4–F9 | P modelo/mercado/GTM/concorrência/time | T26 | Apêndice A | pdftotext | trechos no PDF | proxy ce-judge pós-merge |
| Site | F11, F12 | S SEO/GEO | T27 | JSON-LD + llms.txt | json.loads + contagem | curl produção | proxy pós-promoção |
| Devin | F14, F15 | C organização/reprodutibilidade | T28 | README | revisão por subagente | diff | — |
| Site | F13 | S prova social | T29b | só se H3 | — | registro real | — |

## 6. Não faremos
Nova funcionalidade do Pro; validação "científica" da medição; métricas, usuários, depoimentos ou parcerias inventados; remover .engineering/.claude em massa; mudar datas verdadeiras; reescrever o histórico; refatorar; CSP enforce; otimizar TBT; estimar o mercado B2B sem fonte; conteúdo só para robôs.

## 7. Decisões humanas
H1: promover dev→main às 13:33 (fast-forward). H2: estender o freeze de opcionais de 13:15 para 13:32, só para T25–T28. H3: fazer hoje um teste de uso real com pessoas presentes (consentimento, sem dado pessoal)? H4: remover BRIEF.md do repo público? H5: canal, formato e prazo oficiais de envio e quem envia (RUN.md: DEV-4). H6: a pesquisa n=17 é real e a Jéssica tem o método (Forms, data, canal)?

## Apêndice A — texto pronto para o deck (verdadeiro; tudo que é hipótese vem rotulado)
- **Slide 6, título:** "Treinar é grátis; o Pro (planejado) vende vitrine verificada para quem busca clube, liga ou bolsa". **Corpo:** "Hoje: trilhas, guia de câmera, análise experimental, ligas, tudo grátis. Pro, em pré-lançamento e sem cobrança: perfil verificado para recrutadores e relatório de evolução. Sem cobrança por enquanto." **Premissas (hipóteses do plano, sem dado real):** "R$ 16,91 por assinante; menos loja/pagamento 15% (R$ 2,54), imposto 6% (R$ 1,01), verificação e suporte (R$ 0,50) e custo dos usuários gratuitos (R$ 2,45) = margem de R$ 10,41. Retenção de 14 meses e conversão de 2% a medir no piloto. Com CAC de R$ 45 e 2% de conversão, cabem R$ 0,90 por usuário gratuito: a aquisição precisa ser orgânica (atléticas, projetos sociais, ligas)."
- **Slide 7:** cartões 2×2 sem sobreposição. Acrescentar um cartão ou linha "Apps de salto vertical (ex.: My Jump): focados em medir o salto" e "YouTube, Instagram e apps de treino: grátis, sem progressão nem medida comparável". Atleta10: "Grátis, em português, no navegador do celular; guia de câmera, trilha por nível e análise no próprio aparelho (o vídeo não sai do celular). Recrutadores: próximo passo." Tirar o tempo de voo como propriedade exclusiva: "usamos um método publicado (tempo de voo); o diferencial é a integração".
- **Slide 9:** separar em 4 trilhas: (1) atletas, grátis e orgânico, via atléticas, ligas adultas e projetos sociais com maiores de 18; (2) validação da medição com 8 a 12 atletas; (3) recrutadores: técnicos de clubes e universidades, com 12 meses grátis; agências numa segunda etapa (o site já lista clubes, universidades e agências no plano de recrutador); (4) monetização: o Pro só depois de (2) e (3). Cold-start: "o treino tem valor sozinho; a vitrine só abre quando houver atletas medidos num nicho (vôlei feminino adulto)".
- **Slide 5:** "4,6 mi já praticaram vôlei, basquete ou handebol (PNAD 2015, dado oficial mais recente encontrado; inclui handebol, fora do app); 1,1 mi praticavam em 2015." "Receita em 3 anos (R$ 540 mil–2,0 mi, hipótese do plano, como em docs/documentacao.md) não é o teto do mercado. Lado B2B ainda não dimensionado."
- **Slide 10 (contribuições verificáveis no Git):** Jéssica: modelo de negócios, pesquisa e deck. João Paulo: segurança (SECURITY.md), testes de banco, rota de versão do deploy, testes de guarda das frases públicas. Lucas: site, app, treinador por voz, validação da câmera. Pablo: motor de medição, integração e catálogo público. Próximo passo: "buscar advisor de vôlei e de ciência do esporte".
- **Slide 8:** separar "intenção declarada (17 respostas, amostra de conveniência, Google Forms, dez./2026)", "contatos (4 e-mails)", "usuários ativos: ainda não medidos" e "medição: 0,71 cm só em saltos sintéticos".
