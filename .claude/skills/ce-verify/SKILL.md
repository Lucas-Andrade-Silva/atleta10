---
name: ce-verify
description: Executar testes e verificações reais no estado atual e registrar evidência.
---

# ce-verify

Argumentos: $ARGUMENTS (Txx ou integrated/final). Descobrir scripts reais da stack. Rodar direcionados, lint/typecheck/build/smoke/E2E conforme requisitos. Se checks.json autorizado, usar `python scripts/kit.py verify --config .engineering/checks.json --task Txx --budget 120` ajustando ID e segundos. Registrar SHA e working tree, comando/exit code, entrada, saída/limitações sanitizadas. Browser se UI: testar jornada, estados e responsividade; algoritmo: I/O, limites e stress/oráculo. Mapear Rxx PASS/FAIL/NOT_VERIFIED; logs de outro SHA não comprovam candidato atual. Nunca usar resultado de unittest do kit como evidência de produto. Não aprovar próprio trabalho como independente.

Para a versão final, rode `python scripts/kit.py verify --config .engineering/checks.json --task final --budget 120` em clone/worktree limpo do commit realmente submetido; confira no relatório que o SHA é esse e que a árvore não estava suja. Configure comandos do produto, não os do kit.

Candidato final autorizado: verify --candidate-sha SHA_COMPLETO com configuração rastreada no produto; ambos candidate_status e command_status PASS. Gate opcional em docs/GATES.md.
