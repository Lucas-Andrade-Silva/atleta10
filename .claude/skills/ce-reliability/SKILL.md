---
name: ce-reliability
description: Validar resiliência de API, infraestrutura, falhas, latência e fallback.
---

# ce-reliability

Argumentos: $ARGUMENTS. Só executar no escopo autorizado e dentro da rodada. Use quando tarefa depende de serviço externo, deploy, persistência ou tempo de resposta. Spike real de acesso, schema e limites. Defina timeout, retries limitados somente quando seguros, backoff, idempotência e fallback identificado. Teste timeout, 429/5xx, duplicidade, dados inválidos; preserve erro visível. Logs sanitizados com contexto/latência, sem dados pessoais. Meça cenário comparável, não generalize amostra pequena. Confira config, lockfile e seed; serviço indisponível >5 min: alternativa pretestada ou escalonar. Registre risco, resultado, dono e próximo passo. Referência: docs/PLAYBOOK-ADJACENTE.md seção 5.
