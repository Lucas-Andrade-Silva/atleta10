# Sistema de loops integrados
Todos os loops operam sobre rubrica, estado e contratos compartilhados. Não são uma fila linear de quinze fases. Inicie pesquisas e avaliações independentes cedo, faça spikes antes de compromisso irreversível, integre continuamente, mantenha a decisão de produto estável até uma evidência justificar mudança. Desenvolvimento por tarefa acontece em paralelo nos quatro clones.

| Loop | Entrada → operação → saída | Gate / limite |
|---|---|---|
| Challenge intelligence | Brief → extrair regras e critérios → RUBRIC | 10 min; hipóteses explícitas |
| Research / benchmark | pergunta → 3–5 fontes → síntese acionável | 5–15 min por investigação, pare se não alterar decisão |
| Capability | lacuna → Find Skills → auditar/testar/adaptar → usar ou rejeitar | 5 min em prova; Skill Creator antes da prova |
| Strategy | alternativas → comparação → crítica → decisão | 25 min; fallback e aprovação |
| Experiment | hipótese → spike → baseline → decisão | 5–10 min por risco crítico, descarte seguro |
| Architecture | spec → alternativas/ADR → contratos → review | até 40 min; dono e versão de contrato |
| Context | tarefa → busca dirigida → PRP → revisão → checkpoint | somente fontes relevantes, compactar/resetar após salvar |
| Engineering | teste RED → implementação GREEN → refactor mínimo → verificar | 15–40 min por rodada, 2 correções malsucedidas por problema |
| Design | benchmark → DESIGN.md → implementação → render → crítica → nova tela | 1–2 iterações por jornada; foco funcional |
| Review | spec review → quality review → correção → re-revisão | dois revisores/passes quando crítico, sem autoaprovação |
| Integration | PR aprovado → merge → testes reais → atualizar SHA | integração frequente, vermelho bloqueia extras |
| Evaluation | medir → evidência → requisito PASS/FAIL/NOT_VERIFIED | usar mesmo conjunto/condição de teste |
| Optimization | lacuna de rubrica → priorizar → implementar → medir → manter/reverter | só baseline verde para opcionais; antes do 195 |
| Demo | storyboard → captura real → validar → fallback | só se pertinente; cap de 15–25 min para vídeo |
| Delivery | juiz independente → corrigir bloqueadores → executar no SHA final → enviar | freeze 195; candidato 220; envio humano até 240 |

## Priorização competitiva
Obrigatórios, regras e regressões são gates (não se compensam por estética). Para melhorias opcionais, estime ganho por critério em uma escala consistente, confiança, esforço total incluindo integração e teste: prioridade = soma(peso normalizado × ganho estimado) × confiança / minutos. Se ganhos já representam pontos totais, não reaplique peso. Use faixas e evidências, não trate nota estimada como oficial. Rejeite se risco de regressão alto ou falta tempo para validar. Compare com baseline e casos reservados (não vazar testes ocultos). Mantenha melhoria só se medida ou justificadamente verificada sem regressão; reverta com commit aprovado se necessário.

## Modo de revisão
1. Revisor de especificação olha enunciado e critérios antes da explicação do implementador; lista Rxx PASS/FAIL/NOT_VERIFIED com evidência.
2. Revisor de qualidade olha diff, testes, segurança, complexidade e impacto; não exige melhorias cosméticas fora do escopo.
3. Implementador reproduz achado, formula hipótese, altera mínimo, verifica; duas tentativas malsucedidas → BLOCKED. Revisão nova após mudança, no SHA/diff correspondente. Se só há autoavaliação, não a chame independente.

## Controle e memória
Arquivos compartilhados são fatos aprovados, não todo histórico. Auto Memory/Claude-Mem são locais; graph/semantic search são índices, não fonte de verdade. Registre decisão em DECISIONS.md, PRP por tarefa, progresso individual e evidências; depois `/compact`, `/clear` ou sessão nova. Consulte mapa atualizado do código (commit indexado) somente se necessário. Confirme sempre no fonte.

## Harness: o que é real neste kit
`python scripts/kit.py clock --start <ISO-com-fuso> --minutes 240` mostra tempo e gate. `python scripts/kit.py verify --config .engineering/checks.json --task T03 --budget 120` executa comandos de verificação definidos pela equipe, sem shell implícito, com timeout, logs e SHA. Copie o exemplo e substitua pela stack aprovada. Um PASS de comando não significa PASS de todos requisitos; a matriz e revisão independente continuam necessárias. Não é um sistema distribuído, não inicia Claude, não faz merge, não força loop infinito nem valida automaticamente semântica de requisitos. Sem hooks ativos por padrão. Ralph Loop é opcional para tarefas locais mensuráveis; use limite de iterações, tempo humano, isolamento, parada e aprovação. Não use para plano inteiro, ações externas ou antes da baseline.

### Limites do executor local
`verify` executa os comandos exatos definidos pela equipe com as permissões do usuário (não é sandbox). Revise o JSON e execute apenas comandos de teste confiáveis, sem tokens em argumentos e sem side effects externos. Timeout limita o processo principal; dependendo do sistema e ferramenta, subprocessos descendentes podem exigir interrupção manual. O orçamento vale para checks, não para o tempo de Git/relatório ou para a sessão Claude. Não confie no script como única barreira de segurança ou prazo.

### Versão final
Rode `verify` num checkout limpo do commit entregue; o relatório registra SHA e árvore suja antes e depois. Um teste de branch ou árvore suja nunca prova a versão final. O executor recusa configuração vazia e o check ilustrativo `EXEMPLO-*`. Não há garantia de que a configuração cobre todos requisitos: leia EVALS e RUBRIC e execute verificações independentes. O prazo da rodada permanece supervisionado.

Validação estrita com --candidate-sha disponível; gate estrutural opcional, não substitui revisão humana. Veja [GATES](GATES.md).
