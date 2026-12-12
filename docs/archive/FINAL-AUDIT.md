# Auditoria final V4 — 10/12/2026

Base: versão Git f672c39 (V3), arquivos efetivos, dossiê histórico, pesquisas V1–V3 e documentação oficial reconferida. Não foi feita nova expansão indiscriminada do catálogo. O objetivo é uso em 240 minutos, quatro pessoas, desafio desconhecido. Esta auditoria não equivale a teste com Claude Code real ou certificação do produto.

## Matriz de rastreabilidade final
| Referências e práticas | Aplicação verificável no repositório | Estado |
|---|---|---|
| Claude Code, Agent Skills, AGENTS.md | .claude/skills (31), agents (17), rules, CLAUDE.md importa AGENTS.md; 8 manuais / 23 auxiliares | estrutura validada; descoberta real pendente |
| Everything Claude Code, Superpowers | competition-loop, ce-build/debug/review/verify, ce-checkpoint, trabalho isolado | workflow; teste humano/modelo pendente |
| Context Engineering, PRPs, memória e grafos | ce-context/resume, tasks/prps/progress, CAPABILITY-ROUTING, CLAUDE-OPERATIONS | workflow; ferramentas externas opcionais |
| Double Diamond, Design Sprint, GOV.UK, benchmark, OST | competition-research, ce-research/strategy, RESEARCH e STRATEGY | workflow |
| Shape Up, RICE, Spec Kit, C4, ADR | competition-plan/optimize, ce-architecture, rubrica, contratos, DECISIONS, TASKS | workflow |
| Skills CLI/Find Skills/Skill Creator | ce-capability, READINESS, TOOLS-LOCAL, routing com versão, licença e teste comparativo | workflow; não instalados |
| Anthropic/OpenAI harness/context/agents, Ralph | clock/round/verify/gate, loop limitado, estado, avaliação independente | código local + workflow; Ralph/hooks opcionais |
| DORA, Kanban, CI, Google review | TEAM, competition-sync, handoff, WIP=1, base/HEAD e PR curto | workflow; smoke de colaboração local |
| CP-Algorithms, Hypothesis, fast-check, OR-Tools | ce-algorithm, oráculo/complexidade/invariantes e evidência | workflow, sem solução prévia |
| Google ML, evals Anthropic/OpenAI, Promptfoo | ce-data-ai/eval, casos reservados, schema, custo/latência e segurança | workflow |
| OWASP, MCP, GitHub secret scanning, licença | ce-security, rules, SECURITY, não executar fonte externa | workflow, não sandbox |
| AWS reliability, SRE, OpenTelemetry | ce-reliability, RISKS, fallback e teste negativo | workflow |
| Frontend Design, Mobbin, UI UX Pro Max, Impeccable, Stitch/Figma, shadcn/21st | ce-design, DESIGN, CAPABILITY-ROUTING, TOOLS | workflow, ferramentas opcionais |
| Playwright/Agent Browser, WCAG, NN/g, Web Vitals | ce-ux-eval/verify, revisão de screenshot e jornada | workflow, teste real pendente |
| Remotion/HyperFrames, Motion, Three.js, SimPy, Manim | ce-demo, DEMO, motor separado de visualização | workflow; só com baseline segura e setup pronto |
| Release, Devpost, comunicação | ce-release/judge/delivery, DELIVERY, gate SHA, fallback e recibo | código local + workflow |
| Hack Brasil vigente | HACK-BRASIL, RUN, BRIEF, autorização, WORKSPACE | regras públicas reconferidas; desafio específico desconhecido |

A pesquisa detalhada anterior permanece em RESEARCH-V3, SOURCES, TOOLS, AUDIT-REFERENCES, PLAYBOOK-ADJACENTE e arquivo histórico. Não significa que todas as fontes secundárias foram reabertas nesta revisão nem que seus plugins foram executados. Catálogo é referência, não lista de instalações. Escolher conforme critério, risco e prazo.

## Achados e correções
1. Estado/código podiam ser confundidos quando o kit não pode estar no produto: WORKSPACE, raízes explícitas, `--repo` para verify/gate e logs no kit. Não usar nenhuma opção se material não autorizado.
2. Gate V3 verificava a afirmação de PASS mas não confrontava a lista real dos checks com o arquivo rastreado: agora reconfere caminho, bytes/hash, argv, cwd e nomes. Não prova autenticidade do relatório; exige revisão humana.
3. Revisão/handoff/recibo em arquivo rastreado depois da aprovação invalidava o SHA: revisão no PR/chat/ledger, fechar documentação antes do candidato e repetir após mudanças.
4. Contagem de auxiliares desatualizada e margem de checkpoint divergente: 23 auxiliares e 3 minutos de reserva; escalada após bloqueio de 5 minutos permanece distinta.
5. Catálogo amplo não precisa ser carregado: folha CARD-240, rotas específicas V3 mantidas nos mesmos sete comandos. Todas as práticas novas têm gatilho; os processos não são garantias de execução por modelo.
6. Atualização de regras: cronograma, ajuste de equipe em 10/12, documento com foto, proteção de dados e distinção entre entrega online e presencial.

## Fontes diretamente reconferidas nesta última revisão
- https://hackbrasil.com/regulamento (09/12, consulta 10/12)
- https://code.claude.com/docs/en/skills
- https://code.claude.com/docs/en/sub-agents
- https://code.claude.com/docs/en/memory
- https://agentskills.io/specification

## Limites e decisão de prontidão
Sem Claude/Codex instalados ou quatro pessoas conectadas, não alegar execução de skills, integração de MCP, quota, login, render ou prova completa. O código auxilia; não impõe permissões nem encerra sessão, não verifica arquivos ignorados pelo Git ou processos descendentes. Testes do kit não provam produto. Só use em prova se permitido; se não, recursos autorizados. Não foram feitas alterações remotas ou no FilasOff. Preservar histórico anterior. A última etapa de prontidão é READINESS com as quatro máquinas, sem instalar ferramentas durante a prova. Não esperar gate interno ao custo de perder prazo.

## Resultado local
18/18 testes passaram; 49 frontmatters YAML analisados, links locais válidos, doctor e diff sem erros. O smoke Git usa quatro clones sintéticos e remoto bare local. Ver [VALIDATION](VALIDATION.md).
