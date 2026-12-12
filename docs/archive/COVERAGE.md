# Auditoria de cobertura e decisões
| Pesquisa anterior | Implementação no kit | Estado |
|---|---|---|
| Kit inicial hack-start/build/debug/verify/handoff/drill | competition-start/plan/loop, ce-debug/verify/checkpoint/drill, delivery | incorporado e expandido |
| ECC: agents, skills, commands, rules | .claude/agents, skills, rules | nativo |
| ECC: orchestration, checkpoints, eval-harness, verification | competition-loop, sync, ce-eval, ce-verify, script de comandos e registros | operacional supervisionado; não distribuído |
| ECC: strategic compact, token optimization, model routing | ce-resume/checkpoint, setup, prompts | política; sem roteador automático |
| ECC: continuous learning/memory/hooks | ce-capability, Auto Memory, memória em Git, exemplo de práticas | manual/opcional; hooks não ativos |
| Superpowers: brainstorming/design/plan | ce-strategy, ce-architecture, competition-plan | integrado |
| Superpowers: TDD, independent spec + quality review, receiving review, debugging, finishing | competition-loop, ce-build, ce-review, ce-debug, ce-verify, ce-checkpoint, sync | integrado |
| Superpowers: parallel agents/worktrees | TEAM, regras, perfis, isolamento por tarefas | manual; não swarm |
| Context engineering: PRPs, pesquisa, documentação, isolamento, reset | ce-context, competition-research, templates, ce-resume | integrado |
| Product discovery, benchmarking, métodos, hipóteses | ce-research, ce-strategy, ce-spike | integrado |
| Spec Kit, C4, ADR, contratos, critical path | competition-plan, ce-architecture, templates | integrado, sem instalar Spec Kit |
| Critérios da competição e otimização | competition-start, RUBRIC, competition-optimize, ce-eval | integrado |
| Find Skills / Skill Creator | ce-capability, setup, catálogo | workflow; ferramentas externas opcionais |
| Memória, grafos de código, semantic search | ce-context, ce-resume, setup, catálogo | escolha opcional, não vendorizados |
| Design references, frontend, browser, critique | ce-design, DESIGN, visual-reviewer, catálogo | workflow; MCPs externos opcionais |
| Motion, simulação 3D e vídeo | ce-demo, DEMO, demo-engineer | condicional; sem template de solução |
| Ralph Loop / harness | loops limitados, script verify/clock | auxiliares determinísticos, sem loop autônomo infinito |
| Entrega e juiz adversarial | competition-delivery, ce-judge, delivery/evidence | integrado |

A infraestrutura original foi lida e substituída por um fluxo único. Nomes de comandos antigos mapeados acima; não há duplicação de plugins nem necessidade de executar todos. O kit não inclui código prévio de produto, templates de UI específicos, MCP ativo, credenciais, gestão de cloud, CI do projeto ainda desconhecido, sincronização automática de quatro máquinas ou garantia de resultado. Não é uma distribuição completa do ECC/Superpowers; práticas foram adaptadas à prova de 4h. Teste real do Claude Code, login, browser e ferramentas externas depende das máquinas da equipe.

## Atualização auditada
A política de invocação foi refinada (8 manuais, 17 auxiliares); `verify --candidate-sha` exige SHA e árvore limpa; há mapa de acionamento e casos de teste de skills no treino. Ver [AUDIT-REFERENCES](AUDIT-REFERENCES.md), [CAPABILITY-ROUTING](../CAPABILITY-ROUTING.md) e [READINESS](READINESS.md). Não há novos plugins instalados nem teste de agente realizado.
