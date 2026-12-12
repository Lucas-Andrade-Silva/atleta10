---
name: ce-review
description: Revisão independente de especificação seguida por qualidade, ou crítica do plano.
---

# ce-review

Argumentos: $ARGUMENTS (Txx BASE_SHA HEAD_SHA ou PLAN). Use outro integrante/sessão nova ou subagente de leitura; fornecer diff, requisitos, contrato e evidência. Para PLAN: identificar requisito ausente, decisão não validada, caminho crítico, conflitos, riscos e falta de avaliação; pré-mortem e GO/NEEDS_REVISION/BLOCKED. Para tarefa: ce-spec-reviewer compara cada Rxx com código/evidência (PASS/FAIL/NOT_VERIFIED); somente após aprovado, ce-code-reviewer avalia lógica, segurança, regressões, desempenho e simplicidade. Não confiar em relatório do implementador nem editar código. Classificar CRITICAL/IMPORTANT/MINOR com arquivo/linha, evidência e correção; ignorar preferências cosméticas. Relatório via templates/REVIEW, SHA, revisor. NEEDS_FIXES retorna para ce-debug/ce-build e re-review. Duas tentativas sem convergência → BLOCKED. Sem revisor independente, NOT_VERIFIED.

Forneça ao revisor um pacote mínimo: requisito original, versão de contrato, base/head, diff real, comandos e resultados. Se precisar validar comportamento, um segundo humano/sessão autorizada roda os testes no clone limpo ou worktree do HEAD; o subagente read-only não executa Bash. Conformidade não aprovada bloqueia revisão de qualidade como gate final; após fix reavalie ambas no SHA novo. Não ancore o revisor na conclusão do implementador.
