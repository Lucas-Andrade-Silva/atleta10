---
name: competition-research
description: Conduzir pesquisa paralela por integrante, com evidências e decisão acionável.
disable-model-invocation: true
model: sonnet
effort: medium
---

# competition-research

Argumentos: $ARGUMENTS (DEV-n e domain|benchmark-design|methods|evaluation, opcional pergunta específica). Acione ce-research com os argumentos da rodada ou leia `.claude/skills/ce-research/SKILL.md`, CHALLENGE/RUBRIC e template RESEARCH. Use modo indicado, 3–5 fontes realmente pertinentes, dados/licença/versões. Se rede vedada, use somente fontes permitidas. Gravar research/DEV-n-<modo>.md, dono único. Se achar capacidade essencial, aplique ce-capability por no máximo 5 min. Não alterar estratégia/contrato sozinho. Informar achados, alternativas, hipótese crítica, ação e limite. Entregar até T+25 ou janela combinada; continue pesquisas dirigidas em paralelo durante implementação.

Em case, DEV-1 aplica ce-case-frame nesta mesma janela; DEV-3 executa spikes autorizados em paralelo. Reaproveitar resultados no plano sem repetir. Apenas líder modifica STRATEGY compartilhado.

Quando delegar, use ce-domain-researcher para domain, ce-benchmark-researcher para benchmark-design, ce-method-researcher para methods e ce-test-designer para evaluation. A sessão principal consolida e grava; se rede vedada, forneça apenas fontes permitidas e desative WebSearch/WebFetch efetivamente. Não envie material reservado em consultas externas.
