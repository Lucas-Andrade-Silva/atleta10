# Mapa de acionamento — escolha uma capacidade por necessidade

Não é lista de instalações. Use apenas ferramentas autorizadas e com teste local PASS; caso contrário, use fallback. O workflow competition-* governa o trabalho. Plugins externos são complementos, não segundo orquestrador. Não importar skill por nome sem verificar origem, versão, licença e comportamento. Sem IA/internet, seguir regras da prova.

| Gatilho real | Skill interna | Capacidade externa possível | Evidência mínima / fallback | Dono e limite |
|---|---|---|---|---|
| Case de negócio ou produto aberto | ce-case-frame | dados do enunciado, fontes públicas | dor, usuário, 2–3 soluções, métrica de impacto e escolha / leitura humana | Dev 1, 5–10 min durante T+10–25 |
| README do produto | ce-readme | prints reais, URL de produção | README com problema, solução, impacto, como rodar e limites / README mínimo | Dev 4, rascunho T+80, final até T+195 |
| Dados para demo ou teste | ce-synthetic-data | script com seed fixa | dados fictícios rotulados e reproduzíveis / poucos registros escritos à mão | Dev 3, 10 min |
| Critérios novos ou ambíguos | ce-challenge | documentação oficial | requisito numerado e dúvida registrada / leitura humana | Dev 1, 10 min |
| Decisão de domínio ou referência | ce-research | Firecrawl, GitHub, Scholar | 3–5 fontes e comparação útil / docs públicas permitidas | cada dono, 5–15 min |
| API ou versão desconhecida | ce-context | Context7 | trecho docs para versão instalada + exemplo / docs oficiais locais | dono, 5 min |
| Falta de capacidade | ce-capability | Find Skills / Skills CLI | candidato com fonte, revisão e teste / solução existente | dono, 5 min |
| Skill falha ou aciona indevidamente | ce-capability (treino) | Skill Creator | testes representativos com e sem skill / corrigir prompt | Dev 1 + dono, pré-prova |
| Repositório existente difícil de entender | ce-context | Graphify OU GitNexus; Serena quando necessário | caminho e símbolo checados no SHA / grep e Read | Dev 3, 5 min |
| Saída de ferramentas excessiva | ce-context, ce-checkpoint | Context Mode | resumo e referência verificável / limitar output, subagente | cada dono |
| Perda de contexto | ce-resume | Auto Memory OU Claude-Mem | retomar tarefa certa e SHA sem refazer / checkpoint Git | cada dono, 3 min |
| Tarefa com hipótese de método | ce-spike | docs, benchmark, bibliotecas adequadas | mesmo input, métrica e fallback / baseline simples | Dev 3, 5–10 min |
| Plano ou contrato | ce-strategy, ce-architecture, ce-review | Spec Kit, Superpowers, ECC como referência | comparação, contrato, tarefa e revisão / plano manual | Dev 1, gate 40 |
| Implementar | competition-loop | Superpowers TDD / ECC workflow escolhido | RED correto quando aplicável, GREEN, regressão / comandos locais | dono, 15–40 min |
| Tarefa independente em mesma máquina | competition-loop | worktree, subagente implementador opcional, Agent Teams | escopos distintos e base fixa / quatro clones | dono, não bloquear |
| Falha recorrente com teste determinístico | ce-debug | Ralph Loop (opt-in, limite e cancelamento testados) | comando/exit code, duas tentativas, regressão / correção manual | dono, janela de rodada |
| UI aberta ou jornada complexa | ce-design | Mobbin/Refero/Page Flows, Frontend Design, UI UX Pro Max | 3–5 referências + DESIGN.md / referências autorizadas | Dev 2, 10–15 min |
| Componentes, protótipo | ce-design | shadcn, 21st, Stitch ou Figma MCP | interface licenciada renderizada / biblioteca familiar | Dev 2, só se economizar tempo |
| Refinar aparência | ce-design, ce-review | Impeccable, Web Interface Guidelines, Taste Skill (alternativa de direção) | screenshot antes/depois e jornada / crítica humana | Dev 2, 1–2 rodadas |
| Avaliar UI | ce-ux-eval, ce-verify, ce-eval | Playwright CLI/MCP OU Agent Browser, axe-core | execução real, console, viewport, teclado / navegador manual | Dev 2/4 |
| Revisão do diff | ce-review | PR Review Toolkit, ECC reviewers | spec primeiro; qualidade depois; revisão independente / outro dev | revisores, 5–10 min |
| Medição de IA/dados | ce-data-ai, ce-eval, competition-optimize | Promptfoo/DeepEval; pandas/DuckDB/OR-Tools conforme problema | casos reservados, baseline e métrica / teste pequeno | Dev 3/4 |
| Demo visual relevante | ce-demo | Motion, Remotion OU HyperFrames; Three.js/R3F se espacial | preview real e reprodução; 2D ou gravação fallback | Dev 2/4, 10–25 min |
| Projeto web novo | competition-plan | Next.js, Supabase e Vercel conforme [STACK](STACK.md) | build local e URL no ar até T+80 / build local e gravação | Dev 1 cria, Dev 4 publica |
| Entrega | competition-delivery | Git, CLI, deploy somente se exigido | SHA, execução limpa, matriz e recibo oficial | Dev 4, até T+240 |

## Como aplicar sem instalar plugins demais
- ECC e Superpowers: os conceitos essenciais já estão no kit. Se instalados, verifique a descoberta e use skills específicas para uma tarefa; não execute dois planejadores globais nem aceite refatorações extras ditadas por outro workflow. Escolha um complemento, desative sobreposições e hooks que atrasem os checkpoints.
- Skills com `disable-model-invocation: true` são comandos manuais: competition-* e ce-drill. As auxiliares `ce-*` podem ser acionadas sob demanda; quando a CLI não oferecer Skill, leia o caminho explícito. Não confunda ler um arquivo com invocação nativa ou permissão de ferramentas.
- Subagentes do kit têm Read/Grep/Glob; os três pesquisadores (ce-domain-researcher, ce-benchmark-researcher, ce-method-researcher) também têm WebSearch/WebFetch, para usar só se internet for permitida. Nenhum subagente edita ou executa comandos; o agente principal autorizado executa testes e produz screenshots. Outro desenvolvedor ou sessão autorizada verifica de modo independente. Não atribua rede, edição ou Bash a agente que não as possui.
- Uma ferramenta marcada no catálogo não é instalada. Teste acesso, limite de conta, permissões, tempo e fallback antes da prova. Não gere `skills-lock.json` fictício; use o do gerenciador real e fixe o commit de origem quando possível.
- Leia somente o procedimento acionado e referências pertinentes. Não carregue todos os docs e memória histórica em cada sessão.

## Rotas V3
| Necessidade | Skill interna | Ferramenta complementar / fallback |
|---|---|---|
| Judge ou algoritmo de alto risco | ce-algorithm | CP-Algorithms permitido, Hypothesis/fast-check; oráculo stdlib |
| Dados/IA/RAG | ce-data-ai | Promptfoo/DeepEval, pandas; casos simples com validação de schema |
| Fonte/plugin/MCP/segredo | ce-security | revisão local, Gitleaks/Semgrep se aprovados; nenhuma execução desconhecida |
| API instável/latência | ce-reliability | curl, logs, testes de falha; fallback rotulado |
| UX real e acessibilidade | ce-ux-eval | Playwright/axe/Impeccable; ensaio com colega |
| Candidato e entrega | ce-release | clean clone, verify; matriz manual se formato diferente |
| Prazo curto/WIP | competition-sync | round e relógio humano; cortar opcionais |
Consultar [playbook](PLAYBOOK-ADJACENTE.md). Novas skills podem ser acionadas pelo agente somente em tarefa aprovada.

[Roteamento de modelos](MODEL-ROUTING.md) e [operação Orca/terminal](COMPETITION-DAY.md). Web e MCP somente se autorização real de rede e transferência de contexto.
