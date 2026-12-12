# Biblioteca de prompts copiáveis
Use somente quando autorizado. Os sete comandos principais são o fluxo primário; prompts complementam tarefas ou servem como fallback portátil. Não rodar todos. Substitua [campos]. Em cada tarefa informe DEV, Txx/Rxx, KIT_ROOT, PRODUCT_ROOT, base/head, prazo, permissões e escopo. Fonte de verdade = enunciado e regras; não inventar evidência, não executar ação externa sem autorização. [MODEL-ROUTING](MODEL-ROUTING.md).

## P00 — Inicialização
> Sou [DEV-n], papel [papel]. KIT_ROOT=[...], PRODUCT_ROOT=[...], T0=[...], prazo=[...], permissões=[...]. Leia AGENTS.md do kit, instruções do produto, BRIEF, RUN, RUBRIC. Confirme Git, branch, SHA, ferramentas e escopo. V4 orquestra; Orca é ambiente. Não implementar sem tarefa autorizada. Se skill/modelo indisponível, fallback permitido.

## P01 — Enunciado e rubrica
> Extraia requisitos Rxx obrigatórios, opcionais, proibidos, restrições, I/O, entregáveis e critérios publicados. Defina aceitação verificável e riscos. Separe fato, informação da equipe e hipótese; não invente pesos. Registre CHALLENGE/RUBRIC/RISKS. Perguntas essenciais e quatro frentes. Sem código.

## P02 — Domínio/case
> Investigue dor, público, causas, processo e dados do case com fontes permitidas. Compare 2–3 alternativas, baseline, diferencial, impacto mensurável, viabilidade, riscos e fallback. Cite evidência e limites; rotule métricas estimadas/simuladas. Entregue síntese até 25. Não alterar contrato sozinho.

## P03 — Benchmark/design
> Compare 3–5 produtos/projetos/referências por jornada, método, UX, evidência, licença e limitação. Use Mobbin/Refero, Frontend Design/UI UX Pro Max quando autorizados e pertinentes. Proponha diferencial e direção visual com fallback. Não copie projetos. DESIGN.md curto após aprovação.

## P04 — Métodos e spike
> Compare baseline simples e até duas alternativas por correção, complexidade, dados, dependências, custo/latência e tempo. Documentação oficial/Context7 se permitido. Teste hipótese decisiva em ambiente isolado, mesmas entradas/métrica, cutoff [min]. Registre comando, versão, resultado, limites e fallback. Não inventar benchmark.

## P05 — Avaliação e risco
> Defina critérios de aceitação por Rxx e EVALS: entradas, saídas esperadas, testes positivos/negativos/extremos, integração, regressão, E2E e métricas pertinentes. Separe avaliação reservada. Identifique risco de permissão, dados, licenças, execução, entrega e contingência. Sem pesos inventados.

## P06 — Estratégia/arquitetura/plano
> Consolide pesquisas e spikes sem repetir. Elimine violações de regras/obrigatórios. Compare potencial, confiança, risco, esforço e integração; selecione baseline, diferencial, stretch e fallback. SPEC, contratos, módulos, stack, erros, segurança, testes, deploy condicional e decisões. Tarefas com dono, paths, base, dependências, aceitação e orçamento. Baseline 120, freeze 195. Aprovação humana.

## P07 — Revisão de plano
> Em contexto independente, confronte enunciado, RUBRIC, SPEC, ARCHITECTURE, CONTRACTS, TASKS, EVALS e prazo. Procure obrigatório omitido, conflito, dependência, tarefa sem dono/teste, hipótese não validada, complexidade e risco. Bloqueador/importante/opcional, evidência e correção. GO/NEEDS_REVISION/BLOCKED. Não editar.

## P08 — PRP e build
> Execute competition-loop [DEV-n] [Txx] [min]. Recupere apenas requisito, contrato, paths, base SHA, documentação, exemplos, dependências e aceitação. PRP curto; RED válido → GREEN mínimo → refatoração segura → testes reais. Não mudar contratos/outros donos. Delegar análise, não edição concorrente. Registrar diff, comandos, resultados, bloqueios.

## P09 — Delegação/capacidades
> Questão [Q], Rxx, orçamento [min]. Selecione capacidade instalada, autorizada e testada conforme CAPABILITY-ROUTING e MODEL-ROUTING. Pesquisador/explorador/revisor adequado; Find Skills só lacuna crítica <=5 min, sem instalar automaticamente. Fontes/evidência/recomendação curta. Não editar worktree principal; experimento em worktree isolada autorizada.

## P10 — Design/UX
> Leia DESIGN e jornada. Referências permitidas, Frontend Design/UI UX Pro Max para direção, Impeccable para crítica. Renderize interface real, screenshot antes/depois, Orca Design Mode/Playwright quando disponível. Corrija hierarquia, contraste, responsividade, loading/erro/vazio e teclado. Teste fluxo real, preserve contratos. Outro integrante tenta sem instrução.

## P11 — Algoritmos/dados/IA
> Defina I/O, limites, métrica. Oráculo simples e comparação em casos aleatórios/extremos, complexidade, desempate, precisão. Para IA compare baseline/alternativa em avaliação reservada, schema/proveniência, latência/custo/falhas. Dados sintéticos seed fixa, demo válida separada de casos negativos. Não confundir simulação com impacto observado.

## P12 — Debug/resiliência
> Reproduza falha, examine evidência/diff, uma hipótese por vez, patch mínimo, teste original + regressões. API: schema, timeout, retries limitados, idempotência, fallback permitido. Após duas tentativas sem progresso ou >5 min bloqueado, avise equipe e proponha alternativa.

## P13 — Revisão de spec
> Você não é implementador. Rxx, PRP, contrato, BASE_SHA, HEAD_SHA, diff e evidências. PASS/FAIL/NOT_VERIFIED por requisito com prova e arquivo/linha. Mocks identificados. Não confiar no autor nem editar. Testes independentes por sessão autorizada. Aprovar só com obrigatórios demonstrados.

## P14 — Revisão técnica
> Após spec aprovada, revise mesmo SHA por lógica, regressão, erros, concorrência, segurança, segredos, dependências, desempenho e simplicidade. CRITICAL/IMPORTANT/MINOR com prova e correção mínima. Não editar. SHA novo exige revisão pertinente; sem evidência não aprovar.

## P15 — Checkpoint/resume/integração
> DEV, Txx, Rxx, branch, SHA, arquivos, comandos/resultados, revisão, bloqueio, próxima ação, prazo. Nova sessão lê progresso/PRP/contratos e confere Git real. Integrador confere review, conflitos, dependências e testes integrados; se main vermelha, pausar merges. Sem push/merge sem autorização.

## P16 — Otimização
> Rubrica real e versão integrada. Obrigatórios primeiro; depois ganho provável por critério, confiança, risco e esforço incluindo revisão/teste. Escolha 1–2 melhorias com baseline protegida. Medir antes/depois comparável, descartar sem ganho ou com regressão. Pare antes de 195. Sem inventar nota.

## P17 — README/demo
> Se pertinente, descreva problema, solução real, jornada, método, impacto medido/calculado/estimado, limites, URL, comandos testados e equipe. Screenshots reais, mocks/dados sintéticos rotulados. Sem segredos. Finalizar antes do SHA candidato. Demo simples primeiro; Remotion/Motion/Three.js só se testado e relevante.

## P18 — Juízo final/entrega
> Avalie independentemente SHA integrado: Rxx e critérios, testes, clone limpo, build/run, segurança, licenças, evidências, formato, links, limitações. PASS/FAIL/NOT_VERIFIED. Correções críticas dentro do prazo. Verify --candidate-sha se autorizado, gate opcional. Não editar candidato aprovado. READY_FOR_SUBMISSION/BLOCKED. Humano decide, envia e confirma recibo.

## P19 — Contingência
> Siga somente regras e recursos permitidos. Não carregar material prévio proibido. Manualmente organize requisitos, donos, contratos, testes, integração, revisão, prazo e entrega. Não invente acesso, resultados ou autorização.

## P20 — Diagnóstico Firecrawl/Gemini (site)
> Leia BRIEF, RUBRIC e evaluation/SITE.md. Teste URL anônima, extração Firecrawl se disponível, HTML, metadata, mobile, TTFB/bytes. Avalie S01–S09; S08 clareza/comunicação/valor separados. Cite conteúdo extraído, medições, versão e limitações; sem nota oficial. Proponha 3 melhorias por ganho/risco. Não contornar auth.

## P21 — Diagnóstico Devin (repo)
> Leia REPOSITORY e CONSISTENCY. No SHA indicado, avalie C01–C04: build/teste/execução, segurança, arquitetura e relação com URL. Evidências arquivo/linha e comando real, severidade, correção mínima, risco e esforço. Não editar código; não acessar dados de terceiros. Não atribuir resultado ao Devin sem execução real.

## P22 — Avaliação de pitch independente
> Leia PITCH e RUBRIC. Avalie somente o deck fornecido, P01–P08, slide/trecho, legibilidade, credibilidade e consistência. Nota interna opcional 0–5 por critério observado, pontos positivos/negativos e próximos passos. Distingua simulado/real/estimado; não invente tração. Gemini/Nemotron em execuções independentes se disponíveis; registrar modelo, versão, hash; fallback identificado.

## P23 — Otimização por bloco e consistência
> Leia RESULTS/STRATEGY/CONSISTENCY. Compare site, repo e deck; priorize P0 e C04. Para melhorias P1, estime ganho por bloco, confiança, minutos totais e risco. Defina teste antes/depois, dono e paths; não editar fora de tarefa. Preserve SHA, URL e claims; envio antecipado após três entregáveis válidos.
