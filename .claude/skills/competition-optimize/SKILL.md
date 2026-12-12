---
name: competition-optimize
description: Otimizar resultado da baseline usando critérios oficiais e comparação medida.
disable-model-invocation: true
model: sonnet
effort: medium
---

# competition-optimize

**Atleta10:** use STRATEGY para ganho esperado por bloco, confiança, custo completo e risco. Corrija P0 primeiro; escolha melhoria verificável sem prejudicar outro bloco, comparar antes/depois sob mesmas condições. Não usar métricas internas como nota oficial nem dobrar contagem; preservar C04. Priorize envio assim que os três entregáveis estiverem válidos, empate favorece envio anterior.

Argumentos: $ARGUMENTS (DEV-n minutos). Leia RUBRIC, RESULTS, RUN, estratégia e evidência atual. Se obrigatório/regressão falhar, priorize correção, não extras. Estime ganhos por critério, confiança, risco e esforço completo (incluindo integração); use docs/LOOPS.md. Escolha uma melhoria aprovada que caiba antes do freeze. Registre métrica/baseline antes. Execute competition-loop na tarefa, compare mesmos inputs e condições, preserve casos reservados, verificar regressões e revisão independente. Mantenha se evidência de benefício e risco aceitável; reverta mudança aprovada se piorar. Não invente métricas/nota. Pare no 195 ou ganho insuficiente.

métricas comparáveis no mesmo ambiente, dados e método. Se experimento altera hipótese, registrar baseline, seed, limitações; para UI comparar viewport e tarefa, para IA preservar casos reservados. Não tratar score estimado como nota oficial. Se ganho incerto e tempo curto, mantenha versão funcional.
