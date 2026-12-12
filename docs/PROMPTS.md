# Prompts em ordem — comandos e fallback portátil
As skills são os prompts completos, não nomes fictícios. No Claude Code abra a raiz autorizada conforme WORKSPACE.md e use comandos abaixo. Os sete comandos competition-* e ce-drill são manuais; as skills auxiliares ce-* podem ser invocadas pelo modelo quando pertinentes ao escopo autorizado. Se o recurso Skill não estiver disponível, leia o SKILL.md pelo caminho completo e aplique os argumentos explicitamente. Nos agentes alternativos, peça leitura do caminho e execução. Subagentes de análise não editam nem executam comandos; os três pesquisadores podem usar a web se permitida. Browser e testes ficam na sessão principal autorizada, que fornece evidências aos revisores.

## Primeiros 40 minutos (4 pessoas)
| Ordem | Quem | Prompt |
|---|---|---|
| 1 | líder | `/competition-start` — brief, regras, matriz |
| 2a | Dev 1 | `/competition-research DEV-1 domain` |
| 2b | Dev 2 | `/competition-research DEV-2 benchmark-design` |
| 2c | Dev 3 | `/competition-research DEV-3 methods` |
| 2d | Dev 4 | `/competition-research DEV-4 evaluation` |
| 3 | todos | `/ce-strategy DEV-n` — propostas independentes |
| 4 | líder | `/competition-plan` — convergência, spikes, spec, arquitetura, avaliações, tasks, revisão |
| 5 | todos | `/competition-loop DEV-n Txx 25` — rodadas de tarefa |

Ações 2a–2d simultâneas, 3 pode começar com evidência suficiente. Spikes e protótipos/testes independentes em paralelo. Líder compartilha contratos e base; sem isso, não escrever integração dependente. Não executar 20 comandos manualmente se loop já cobre.

## Prompts copiáveis (sem plugin)
**Orquestrador líder:**
> Leia AGENTS.md, BRIEF.md, .engineering/RUN.md e docs/CARD-240.md. Execute .claude/skills/competition-start/SKILL.md. Distribua quatro pesquisas simultâneas e diga próximos comandos por pessoa. Consolide em competition-plan, com revisão independente. A cada checkpoint, execute competition-sync com o minuto informado. Priorize rubrica, baseline e entrega; nunca supor visibilidade dos outros computadores, prazo ou autorização.

**Dev 1**: `Leia .claude/skills/competition-loop/SKILL.md. DEV-1 Txx 25. Meu escopo é núcleo/contratos aprovados. Priorize caminho crítico. Não alterar contratos sem aprovação; registre decisão e evidência. Siga o PRP e handoff.`

**Dev 2**: `Leia .claude/skills/competition-loop/SKILL.md. DEV-2 Txx 25. Acione ce-design quando a UI contribuir à rubrica; compare referências, DESIGN.md, render real, testes de jornada, crítica e correção. Mocks identificados. Preserve contrato, baseline e freeze.`

**Dev 3**: `Leia .claude/skills/competition-loop/SKILL.md. DEV-3 Txx 25. Compare métodos e baseline, valide hipótese com spike se preciso, implemente dados/motor/integração, teste limites e meça resultados. Não mude contratos sem decisão aprovada.`

**Dev 4**: `Leia .claude/skills/competition-loop/SKILL.md. DEV-4 Txx 25. Defina avaliação independente, implemente tarefas atribuídas, valide integração, evidências e riscos. Prepare demo e entrega no prazo; não invente métricas ou execute deploy/envio sem aprovação.`

**Revisor cruzado (sessão separada)**: `Leia .claude/skills/ce-review/SKILL.md. Txx BASE_SHA HEAD_SHA. Receba brief, requisitos e diff. Revise conformidade antes de qualidade; não edite. Relate PASS/FAIL/NOT_VERIFIED por Rxx com evidência, severidade e correções.`

**Retomada**: `Leia .claude/skills/ce-resume/SKILL.md. DEV-n Txx. Reconstrua estado pelo Git, tarefa, PRP, progresso e reviews. Retome etapa correta; não repita trabalho verificado.`

**Otimização**: `Leia .claude/skills/competition-optimize/SKILL.md. DEV-n 15. Use rubrica, baseline e evidências atuais; escolha uma melhoria medível; medir novamente e preservar regressões.`

**Entrega**: `Leia .claude/skills/competition-delivery/SKILL.md. Valide commit candidato e obrigatórios no estado atual. Prepare demo e arquivos exigidos; liste pendências; aguarde aprovação humana de envio.`

## Índice de comandos especializados
- `/competition-start` — Iniciar o desafio, interpretar critérios oficiais e organizar as quatro frentes.. [Prompt completo](../.claude/skills/competition-start/SKILL.md)
- `/competition-research` — Conduzir pesquisa paralela por integrante, com evidências e decisão acionável.. [Prompt completo](../.claude/skills/competition-research/SKILL.md)
- `/competition-plan` — Convergir pesquisas, validar hipóteses, consolidar especificação, arquitetura, avaliações e plano.. [Prompt completo](../.claude/skills/competition-plan/SKILL.md)
- `/competition-loop` — Executar uma tarefa com pesquisa, contexto, implementação, testes, revisão e handoff em loop limitado.. [Prompt completo](../.claude/skills/competition-loop/SKILL.md)
- `/competition-sync` — Sincronizar as quatro frentes, integrar mudanças autorizadas e ajustar prioridades pela rubrica.. [Prompt completo](../.claude/skills/competition-sync/SKILL.md)
- `/competition-optimize` — Otimizar resultado da baseline usando critérios oficiais e comparação medida.. [Prompt completo](../.claude/skills/competition-optimize/SKILL.md)
- `/competition-delivery` — Verificar versão candidata, realizar julgamento adversarial e preparar submissão.. [Prompt completo](../.claude/skills/competition-delivery/SKILL.md)
- `/ce-challenge` — Extrair requisitos e critérios do enunciado, sem escolher solução.. [Prompt completo](../.claude/skills/ce-challenge/SKILL.md)
- `/ce-research` — Pesquisar domínio, benchmark, métodos ou avaliação com fontes confiáveis.. [Prompt completo](../.claude/skills/ce-research/SKILL.md)
- `/ce-capability` — Encontrar e avaliar skills, MCPs ou ferramentas para uma necessidade concreta.. [Prompt completo](../.claude/skills/ce-capability/SKILL.md)
- `/ce-strategy` — Divergir e convergir propostas com benchmarking, rubrica e viabilidade.. [Prompt completo](../.claude/skills/ce-strategy/SKILL.md)
- `/ce-spike` — Validar hipótese crítica com experimento pequeno e baseline.. [Prompt completo](../.claude/skills/ce-spike/SKILL.md)
- `/ce-architecture` — Consolidar especificação, arquitetura e contratos com decisões justificadas.. [Prompt completo](../.claude/skills/ce-architecture/SKILL.md)
- `/ce-context` — Gerar PRP por tarefa e recuperar código/documentação relevante sem excesso de contexto.. [Prompt completo](../.claude/skills/ce-context/SKILL.md)
- `/ce-eval` — Projetar avaliação, baseline e testes antes de implementar.. [Prompt completo](../.claude/skills/ce-eval/SKILL.md)
- `/ce-build` — Implementar fatia pequena de tarefa autorizada com TDD e contratos.. [Prompt completo](../.claude/skills/ce-build/SKILL.md)
- `/ce-debug` — Investigar causa raiz, corrigir falha e verificar regressões com limite de tentativas.. [Prompt completo](../.claude/skills/ce-debug/SKILL.md)
- `/ce-verify` — Executar testes e verificações reais no estado atual e registrar evidência.. [Prompt completo](../.claude/skills/ce-verify/SKILL.md)
- `/ce-review` — Revisão independente de especificação seguida por qualidade, ou crítica do plano.. [Prompt completo](../.claude/skills/ce-review/SKILL.md)
- `/ce-design` — Pesquisar referências visuais, definir design system e iterar interface real.. [Prompt completo](../.claude/skills/ce-design/SKILL.md)
- `/ce-demo` — Criar demonstração, visualização, animação ou simulação se contribuir aos critérios.. [Prompt completo](../.claude/skills/ce-demo/SKILL.md)
- `/ce-checkpoint` — Salvar estado e handoff reproduzível antes de compactar, trocar tarefa ou integrar.. [Prompt completo](../.claude/skills/ce-checkpoint/SKILL.md)
- `/ce-resume` — Retomar sessão com contexto atualizado sem refazer tarefas prontas.. [Prompt completo](../.claude/skills/ce-resume/SKILL.md)
- `/ce-judge` — Simular banca ou judge independente a partir da rubrica e versão integrada.. [Prompt completo](../.claude/skills/ce-judge/SKILL.md)
- `/ce-case-frame` — Enquadrar um case: dor, afetados, soluções, impacto e escolha. [Prompt completo](../.claude/skills/ce-case-frame/SKILL.md)
- `/ce-readme` — Escrever ou revisar o README do produto entregue. [Prompt completo](../.claude/skills/ce-readme/SKILL.md)
- `/ce-synthetic-data` — Gerar dados fictícios reproduzíveis para demo e testes. [Prompt completo](../.claude/skills/ce-synthetic-data/SKILL.md)
- `/ce-drill` — Gerar desafio surpresa de treinamento, sem solução antecipada.. [Prompt completo](../.claude/skills/ce-drill/SKILL.md)

## Rotas V3 (sob demanda, não alteram a sequência de sete comandos)
- `/ce-algorithm Txx` — oráculo, complexidade e I/O. [Skill](../.claude/skills/ce-algorithm/SKILL.md)
- `/ce-data-ai Txx` — baseline, dados e avaliações. [Skill](../.claude/skills/ce-data-ai/SKILL.md)
- `/ce-security Txx` — ameaça, licença, segredo e permissões. [Skill](../.claude/skills/ce-security/SKILL.md)
- `/ce-reliability Txx` — falhas, retries e fallback. [Skill](../.claude/skills/ce-reliability/SKILL.md)
- `/ce-ux-eval Txx` — browser, tarefa, acessibilidade e screenshots. [Skill](../.claude/skills/ce-ux-eval/SKILL.md)
- `/ce-release final` — candidato, evidência, reprodução e envio. [Skill](../.claude/skills/ce-release/SKILL.md)
O competition-loop usa as rotas automaticamente conforme necessidade. O humano mantém WIP=1 e tempo real. Em sessões alternativas leia o SKILL.md explícito. Consulte [GATES](GATES.md).

**Prefixo de sessão para todos os comandos:** informe `KIT_ROOT=[raiz do kit]; PRODUCT_ROOT=[raiz Git do produto]; DEV-n; modo TREINO/PROVA; autorização; T0; prazo`. Confirme instruções nativas do produto e leia WORKSPACE. Se nenhuma autorização para kit na prova, não use os prompts preparados. Em laboratório, as duas raízes podem ser iguais.

[Biblioteca de prompts copiáveis](PROMPT-LIBRARY.md) e [roteamento de modelos](MODEL-ROUTING.md). Use apenas o necessário; não são novas etapas.
