---
name: ce-debug
description: Investigar causa raiz, corrigir falha e verificar regressões com limite de tentativas.
---

# ce-debug

Argumentos: $ARGUMENTS. Reproduza comando mínimo, leia erro/log/stack, versões, mudanças recentes e contrato; isole fronteira que falha. Formule hipótese e teste uma de cada vez. Faça menor correção autorizada; execute teste que falhou e regressões. Não suprimir asserção, erro, segurança ou trocar stack por impulso. Duas tentativas malsucedidas por problema → BLOCKED e handoff com evidências e fallback. Retornar para review após alteração.
