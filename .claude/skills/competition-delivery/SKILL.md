---
name: competition-delivery
description: Verificar versão candidata, realizar julgamento adversarial e preparar submissão.
disable-model-invocation: true
model: sonnet
effort: high
---

# competition-delivery

**Atleta10:** use manifesto `.engineering/DELIVERY.md` e `evaluation/CONSISTENCY.md`. Três entregáveis: URL pública acessível, repo/ref/SHA correspondente e deck no formato oficial (hash). Validar SITE/REPOSITORY/PITCH, R01–R05, claims, segurança, evidências e revisão independente. Só atribuir nota a modelo executado. Finalize artefatos rastreados antes de fixar SHA; logs/recibo fora do candidato. Enviar cedo com aprovação humana; não promover main automaticamente.

Dev 4 com líder: leia RUN, BRIEF, RUBRIC, SPEC, RESULTS, DEMO, DELIVERY. Aplique ce-judge, ce-verify, ce-readme (finalizar antes de fixar SHA; depois apenas revisar sem editar) e ce-demo se pertinente; congelar extras. Validar SHA final e ambiente limpo (clone isolado), comandos reais, formato de saída, instalação, build, teste, smoke/E2E, licenças, segredo, links e documentação. Classificar todos os obrigatórios PASS/FAIL/NOT_VERIFIED. Correções críticas autorizadas exigem nova validação. Preparar demonstração real, limites e fallback; nunca apresentar mock como produto real. Atualizar DELIVERY e evidências sanitizadas. Retorne READY_FOR_SUBMISSION/BLOCKED. Se pendências, informe explicitamente ao líder para decisão dentro do prazo; não alegue pronto. Submissão humana no canal oficial, confirmar recibo e horário. Não faça ações externas sem autorização.

Na validação final autorizada, use verify --candidate-sha SHA_COMPLETO; candidate_status e command_status PASS. Gate de evidências opcional; matriz humana sempre. Isso não substitui a matriz de aceitação independente. Se o formato não usar Git/CLI, registre alternativa exigida pela organização.

aplicar ce-release e ce-security quando pertinentes. Antes de enviar, o líder confere a matriz de obrigatórios com outro integrante (docs/GATES.md); PASS de comandos não substitui essa revisão. Submeter cedo e confirmar recibo; não perder prazo por gate interno. Se correção alterar SHA, repetir evidências afetadas e clean run. Backup permitido, sem dados sensíveis.
