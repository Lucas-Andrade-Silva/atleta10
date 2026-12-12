# Central de competição — Atleta10
**Comece aqui.** Modo PROVA, avaliação conhecida, diagnóstico inicial. Não refazer descoberta nem ler todo o arquivo histórico. Nenhuma nota oficial ou interna medida ainda.

## Contexto mínimo
Leia [AGENTS](../AGENTS.md), [BRIEF](../BRIEF.md), [RUN](RUN.md), [RUBRIC](RUBRIC.md) e sua tarefa em [TASKS](TASKS.md). Consulte [STRATEGY](STRATEGY.md) para priorizar e [EVALS](EVALS.md) para medir. Leia somente protocolo da frente e código relevante.
| Frente | Dono proposto | Contexto | Resultado |
|---|---|---|---|
| Integração e consistência | DEV-1 | [claims](evaluation/CONSISTENCY.md) | contrato de comunicação e release |
| Site | DEV-2 | [site](evaluation/SITE.md) | Firecrawl, clareza, SEO/GEO, desempenho |
| Código | DEV-3 | [repo](evaluation/REPOSITORY.md) | completude, segurança, arquitetura, testes |
| Pitch | DEV-4 | [pitch](evaluation/PITCH.md) | mercado, modelo, evidências, deck |

## Fonte única de cada informação
BRIEF = transcrição e lacunas; RUBRIC = critérios estáveis; RUN = relógio/regras; evaluation/ = protocolos; research/ = fontes e hipóteses ([pesquisa dos jurados](research/DEV-4-judges.md)); TASKS/tasks = fila e escopo; progress/ = handoff; RESULTS = status vivo; evidence/ = resumos sanitizados; DELIVERY = manifesto final. STRATEGY/EXECUTION = decisões e cronograma. Contratos, arquitetura e design só quando necessários. Logs brutos e dados sensíveis fora do Git público. Não duplicar estado.

## Próximo passo
Atualize origin/dev após merge, abra Claude na raiz. Confirmar donos T01–T04; pesquisar/medir em paralelo. Se já passou T+25, comprimir diagnóstico a 5–10 min, sem reiniciar relógio. /competition-plan consolida somente lacunas e melhorias; /competition-loop DEV-n Txx 15 para tarefas autorizadas; /competition-sync no minuto real. PR exclusivamente dev. [Roteiro](../docs/COMPETITION-DAY.md), [prompts](../docs/PROMPT-LIBRARY.md), [Git](../docs/GIT-WORKFLOW.md), [modelos](../docs/MODEL-ROUTING.md).
