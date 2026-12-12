# Matriz de cobertura V3 — prática versus implementação
Ler com RESEARCH-V3.md e auditoria V2. C = código local testável; W = workflow/prompt, depende do comportamento do modelo/humano; O = ferramenta externa opcional, não instalada. Nenhuma linha W/O é resultado de teste real em Claude Code.

| Frente | Implementação | Tipo | Aceitação no simulado |
|---|---|---|---|
| Regras, rubrica, requisitos | competition-start, RUN, RUBRIC | W | lista obrigatória conferida por dois humanos |
| Descoberta, benchmarking e métodos | competition-research, ce-research, ce-strategy | W/O | fontes válidas, 2–3 alternativas, decisão antes do gate 25 |
| Spikes e análise de risco | ce-spike, RISKS, EXPERIMENT | W | hipótese medida e fallback claro |
| Spec, arquitetura e contrato | competition-plan, ce-architecture, PRP | W | integração por fixture/schema e dono por arquivo |
| Memória e grafo | ce-context/resume, progresso, Auto Memory/Graphify opcional | W/O | sessão nova retoma mesmo estado; grafo atualizado ou busca nativa |
| Skills e routing | ce-capability, READINESS, CAPABILITY-ROUTING | W/O | teste com/sem, versão e fallback registrados |
| Agentes e revisão | 17 agentes read-only, ce-review | W | outro integrante/subagente revisa diff exato; executor roda testes independentes |
| TDD e debugging | ce-eval/build/debug | W | RED válido quando aplicável, GREEN e regressão, escalonar após duas falhas |
| WIP, small batches, integração | TEAM, competition-sync, HANDOFF | W | tarefa única por humano, merges curtos, main verde |
| Algoritmos | ce-algorithm | W/O | I/O, oráculo/seed e limites medidos |
| Dados/IA | ce-data-ai, ce-eval | W/O | baseline comparável, split e dados identificados, ações/outputs reais |
| Segurança e supply chain | ce-security, SECURITY | W/O | ameaça concreta, teste negativo, licença e segredos revisados |
| Resiliência | ce-reliability | W/O | serviço falha controladamente, retry limitado e fallback |
| Design/UI | ce-design, ce-ux-eval, DESIGN | W/O | browser, viewport, teclado e tarefa independente |
| Avaliação e otimização | ce-eval, competition-optimize | W | ganho medido no mesmo cenário, regressão, limites |
| Demo | ce-demo | W/O | fluxo real, claims rastreáveis, fallback e mídia só se útil |
| Release | ce-release, competition-delivery, DELIVERY | W | candidato clean run, links/formato e recibo |
| Harness | doctor, clock, round, verify, gate, export-codex | C | testes unitários do kit e execução de exemplo em sandbox local |
| Coordenação distribuída | Git + sync humano | W | nenhum sistema automático entre notebooks |
| Hooks, Ralph, Agent Teams, CI remota | configuração opcional, não ativada | O | somente se pré-testados, permitidos, sem duplicar fluxo |

Não adicionamos um framework externo de orquestração, ferramentas de produção, telemetria remota ou renderizador obrigatório. O valor depende do desafio e da prontidão medida. As sete skills principais permanecem a interface de operação.
