---
name: competition-loop
description: Executar uma tarefa com pesquisa, contexto, implementação, testes, revisão e handoff em loop limitado.
disable-model-invocation: true
model: sonnet
effort: medium
---

# competition-loop

**Atleta10:** toda tarefa autorizada precisa de IDs Sxx/Cxx/Pxx, ganho esperado, teste comparável e impacto C04. Leia protocolo correspondente em `.engineering/evaluation/`, PRP e RESULTS; não refatore fora do objetivo. T01–T04 são diagnóstico sem edição de produto. Registre fato/hipótese, evidência antes/depois e versão; valide impacto nos outros blocos. Para deck, evidência é versão/hash do artefato; para site, URL/deploy. Revisor diferente do autor; PR base dev.

Argumentos: $ARGUMENTS (DEV-n Txx minutos). Confirme tarefa/dono/branch/base/contrato e tempo real informado. Consulte docs/LOOPS.md e docs/TEAM.md. Acione as skills ce-* necessárias pela ferramenta Skill, com argumentos explícitos; se não disponível, leia `.claude/skills/<nome>/SKILL.md` e aplique as instruções com o contexto desta rodada. Nunca carregue todas. As 7 skills competition-* e ce-drill são manuais.

1. SELECT: selecionar tarefa autorizada com dependências satisfeitas e maior prioridade. Não duplicar dono.
2. CONTEXT: ce-context → PRP; ce-research/ce-capability apenas lacuna que altera execução; se necessário, spike.
3. EVAL FIRST: ce-eval / testes RED quando aplicável; separar casos reservados.
4. BUILD: ce-build → solução mínima e green; ce-synthetic-data se precisar de dados de demo/teste; ce-design se UI; ce-demo só se autorizada e baseline protegida.
5. VERIFY: ce-verify e comandos reais; falhou → ce-debug.
6. REVIEW: fixe o diff/base/HEAD a revisar (commit local autorizado antes da aprovação final; se ainda dirty, trate como revisão preliminar e revalide o commit); ce-review spec antes de quality; delegar subagente independente ou colega em sessão nova. Se indisponível, NOT_VERIFIED, solicitar.
7. FIX: reproduzir, alterar mínimo, verificar e re-revisar; após 2 tentativas malsucedidas por problema, BLOCKED.
8. CHECKPOINT: ce-checkpoint, resultado por Rxx, SHA/diff, review, progresso. READY_FOR_MERGE só após validação; solicitar integração humana.

Repetir somente tarefas autorizadas dentro da janela. Interromper para contrato novo, dependência, falta de permissão, bloqueio, orçamento ou freeze. Não invente tempo restante nem execute loop infinito. A cada checkpoint, envie handoff; sem push/merge/deploy sem autorização. Preserve baseline. Se recomeçar sessão, ce-resume. Não faça pesquisa por pesquisar.

**Handoff de execução real:** anote a hora de início, deadline da rodada e gate global mais próximo; orçamento efetivo = menor entre prazo da rodada e gate aplicável. Antes de cada tentativa consulte relógio real. Delegue pesquisa/avaliação a um agente independente somente se não bloquear caminho crítico. Para pesquisa externa delegada, use ce-domain-researcher, ce-benchmark-researcher ou ce-method-researcher (têm WebSearch/WebFetch, só se internet permitida); os demais agentes do kit são somente leitura e precisam receber as fontes já coletadas. Nunca presuma que `ce-review` executa testes por si. Use `docs/CAPABILITY-ROUTING.md` para escolher ferramenta e fallback.

antes de cada rodada, consulte relógio oficial e `round` se T0 registrado (docs/GATES.md). WIP=1 por humano. Se problema fechado, ce-algorithm; dados/IA, ce-data-ai; API/falhas, ce-reliability; risco/integração externa, ce-security; UI, ce-design + ce-ux-eval; entrega/primeiro fluxo, ce-release. São ramificações da etapa atual, não novas filas. Use outro subagente para revisão pertinente e devolva evidência. Se bloqueado >5 min, comunique; não desperdice tempo em agente preso. Faça handoff em templates/HANDOFF.md ou progresso existente.

Roteamento: mantenha implementação corrente Sonnet/medium; delegue análise ao subagente adequado conforme docs/MODEL-ROUTING.md. Escalone decisão crítica, bug difícil ou segurança para Opus/high somente se tempo e quota permitirem. Não reduza rigor de testes ou autorizações; não crie sessões extras por rotina. Registre modelo/esforço efetivos se observados.
