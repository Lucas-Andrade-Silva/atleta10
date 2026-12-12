---
name: competition-plan
description: Convergir pesquisas, validar hipóteses, consolidar especificação, arquitetura, avaliações e plano.
disable-model-invocation: true
model: opus
effort: high
---

# competition-plan

**Atleta10:** comece em `.engineering/README.md`, STRATEGY e RESULTS. Converta T01–T04 em melhorias T05+ com prioridade P0/P1/P2, IDs S/C/P, dono, paths, ganho esperado por bloco, confiança, esforço total, baseline, teste e risco C04. Preserve arquitetura e contratos existentes; atualize somente mudanças necessárias. Deck começa imediatamente, não espere código. Sem reiniciar pesquisa ou planejamento completo. Se tempo curto, 5 min para decidir. Verifique equilíbrio dos três blocos e compatibilidade da URL/deploy/claim.

Líder lê CHALLENGE, RUBRIC, relatórios research e relógio. Se for case, reutilize ce-case-frame e spikes da pesquisa T+10–25; só investigue lacunas críticas. Use ce-strategy para convergir propostas existentes, sem repetir descoberta. Confirme solução e fallback em STRATEGY com aprovação humana. Não bloqueie atividades independentes. Aplique ce-architecture e ce-eval; atualize SPEC, ARCHITECTURE, CONTRACTS, DESIGN (Dev 2), EVALS (Dev 4), DECISIONS e EXECUTION. Divida quatro frentes por módulo/fatia/problema/experimento, priorize caminho crítico, dono único de arquivos, baseline até 120. Crie TASKS e tasks/Txx.md usando template. Solicite ce-review de PLANO em contexto independente (reviewer recebe brief, rubrica e artefatos); corrija bloqueadores, no máximo duas rodadas; aprovar contrato e base SHA humana até 40 min. Se tempo apertado, documente mínimo útil e corte extras; não gastar 72 min planejando. Compartilhe via Git/PR autorizado. Retorne GO/NEEDS_REVISION/BLOCKED e próximos comandos por dono.

Faça revisão cruzada SPEC → CONTRACTS → TASKS → EVALS e volte ao documento dono da decisão se houver conflito (não “corrigir” apenas o código). Teste se a tarefa tem arquivos exatos, comando de verificação com resultado esperado, requisito e dono. Se a baseline já existir, registre somente lacunas e mudanças; não reescreva a especificação inteira.

escolha primeiro fluxo fino ponta a ponta, com comando run/test e smoke. Registre hipóteses que podem mudar a decisão em RISKS.md e experimentos em templates/EXPERIMENT.md. Se algoritmo, acione ce-algorithm; se dados/IA, ce-data-ai; se API/deploy, ce-reliability; se extensão/dado sensível, ce-security. Limite WIP a uma tarefa implementadora por humano, PRs pequenos, contrato com fixture/schema. Dev 4 define conjunto completo de Rxx para gate e plano de evidência; sem duplicar documentos. Leia docs/PLAYBOOK-ADJACENTE.md por necessidade.
