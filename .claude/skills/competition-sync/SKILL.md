---
name: competition-sync
description: Sincronizar as quatro frentes, integrar mudanças autorizadas e ajustar prioridades pela rubrica.
disable-model-invocation: true
model: sonnet
effort: medium
---

# competition-sync

**Atleta10:** revise site/repo/pitch separadamente, critérios sem evidência, claims e correspondência do deploy. Use RESULTS como status único; donos enviam handoff. Se dev vermelha, pause merges; main estável. Repriorize pelo bloco mais fraco com evidência e P0; deck não pode ficar para o fim. Não inventar nota. Confirme relógio, canal, ref oficial e envio antecipado.

Argumento: $ARGUMENTS (minuto real). Líder + Dev 4: consulte RUN, RUBRIC, TASKS, progress, reviews, RESULTS e git status/log; solicite SHA/contrato/evidências de cada dono. Arquivos de clone remoto não atualizam sozinhos; sincronize Git somente autorizado. Liste obrigatórios FAIL/NOT_VERIFIED, riscos, caminho crítico, bloqueios, mudanças de contrato e oportunidades. Integre apenas PRs revisados e autorizados, de forma incremental; execute ce-verify no SHA integrado, compare baseline. Não confunda teste de branch com integrado. Se vermelho, encaminhar dono ou reversão aprovada. Atualize TASKS/RUN/RESULTS e próximos comandos. Gate 80 primeiro fluxo, 120 baseline (cortar extras se não verde), 195 freeze, 220 candidato. Limite reunião 2–3 min, não aguarde todo mundo se tarefa pronta.

reunião de 2 min: verificar WIP, dependências, SHA e contrato, fila de revisão, dev verde, riscos; se integração quebrada, pausar merges e recuperar versão conhecida. No gate 80, verificar fluxo fino; 120, matriz de obrigatórios; 195, proteção da baseline. Reatribuir pessoas a caminho crítico, não iniciar mais WIP. Verificação de versão conforme docs/GATES.md quando pertinente.
