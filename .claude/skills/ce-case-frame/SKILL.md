---
name: ce-case-frame
description: Enquadrar um case de negócio ou produto aberto — dor, afetados, dados, soluções candidatas, impacto mensurável e escolha — antes da estratégia e da arquitetura.
---

# ce-case-frame

Argumentos: $ARGUMENTS (opcional: DEV-n e pergunta específica). Use quando o enunciado for um case (problema de negócio, social ou de produto) e não um algoritmo com saída exata. Duração alvo: 5–10 minutos dentro de T+10–25, em paralelo às pesquisas; não substitui ce-challenge nem estende o plano.

Leia BRIEF.md, .engineering/RUN.md, CHALLENGE.md e RUBRIC.md. Responda, separando o que está escrito no enunciado do que é hipótese:

1. Dor: qual problema concreto o case descreve, em uma frase, e qual evidência o enunciado dá (números, relatos, dados anexos).
2. Afetados: quem sofre a dor, quem decide, quem paga e quem vai usar a solução. Um usuário principal; os outros entram só se o enunciado pedir.
3. Dados e restrições: quais dados o case fornece ou permite, o que é proibido (dados pessoais reais, item 6.9) e quais limites técnicos ou de tempo existem.
4. Soluções candidatas: 2 ou 3 alternativas materialmente diferentes (uma conservadora que cabe com folga em 4 horas, uma equilibrada e uma ambiciosa). Para cada uma: o que o usuário faz, o que o sistema faz, o que é demonstrável funcionando, esforço estimado e maior risco.
5. Impacto mensurável: para cada alternativa, uma métrica antes/depois que dá para mostrar na demo (tempo economizado, erros evitados, custo, alcance). Diga se o número será medido, calculado a partir dos dados do case ou é estimativa; nunca invente valor como se fosse medido.
6. Escolha: recomende uma alternativa e um fallback, ligando a escolha aos critérios (execução técnica, implementação, impacto e o que mais a rubrica específica trouxer). O que fica fora do escopo, por escrito.

Grave em .engineering/STRATEGY.md, nas seções existentes, de forma curta (no máximo uma página). A decisão final é humana: apresente a recomendação ao líder e não comece a implementar. Em seguida o fluxo segue para competition-plan, ce-architecture e ce-eval. A frase de dor, o usuário principal e a métrica de impacto serão reutilizados por ce-readme na entrega.
