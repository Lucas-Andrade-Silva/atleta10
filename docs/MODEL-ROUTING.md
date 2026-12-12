# Seleção automática de modelos e esforço
Objetivo: resultado verificado por minuto, não tokens ou uso indiscriminado do modelo mais forte. Ganho esperado, não benchmark comprovado.

A configuração usa campos nativos model e effort nos 17 subagentes e sete comandos manuais competition-*, e Sonnet/medium como padrão em .claude/settings.json. O agente delega por tipo de tarefa, e a CLI compatível usa os valores definidos. Quando o humano invoca /nome, a skill pode selecionar modelo para aquele turno; se invocada pelo próprio modelo, normalmente não troca o modelo da sessão. Não prometer troca automática dentro de todo turno. Effort pode ser sobrescrito por ambiente, versão ou limite da organização. Em repo separado, --add-dir não garante carregamento das configurações; confirme no runtime.

| Tipo | Modelo | Effort | Rota |
|---|---|---|---|
| Busca mecânica no repo | Haiku | low | ce-explorer |
| Pesquisa de domínio/benchmark | Sonnet | medium | pesquisadores |
| Pesquisa técnica difícil | Sonnet | high | ce-method-researcher |
| Interpretar enunciado | Sonnet | high | competition-start / ce-challenge-analyst |
| Estratégia, arquitetura | Opus | high | competition-plan / ce-architect / ce-strategist |
| Implementação, UI, testes comuns | Sonnet | medium | competition-loop / sessão principal |
| Debug difícil/algoritmo complexo | Opus se disponível | high | sessão auxiliar isolada ou análise especializada |
| Revisões de código/spec/dados/release | Sonnet | high | revisores |
| Segurança crítica e avaliação adversarial | Opus | high | ce-security-reviewer / ce-judge |
| Sincronização, otimização corrente, demo | Sonnet | medium | competition-sync / optimize / demo |
| Entrega | Sonnet | high | competition-delivery |

## Decisão dinâmica
Identifique requisito, tipo, risco, janela de execução, quota e capacidade disponível. Delegue ao agente correspondente; WIP=1 por humano. Escalone uma vez diante de incerteza decisiva ou erro difícil; se houver poucos minutos até checkpoint, faça handoff ou tarefa estreita no modelo atual. Não usar Opus para localizar arquivos ou comandos rotineiros. Após 195 somente correções críticas. Não reduzir rigor de teste por prazo.
Se Opus/Haiku indisponível, use Sonnet/medium ou high conforme criticidade; se versão não aceitar flags/effort, use sessão já funcional. Não instalar atualização no meio da prova. Codex opcional como alternativa, não presumir equivalência de esforço. Use /status, /model, /effort e /tasks para confirmar o modelo/esforço efetivos, se suportados. Não force CLAUDE_CODE_EFFORT_LEVEL ou modelo global se quiser preservar seleção nativa. Registre resultado/tempo, não invente modelo efetivo.
Para sessão crítica isolada no Orca, se autorizado: `claude --model opus --effort high --add-dir /caminho/kit`. Padrão: `claude --model sonnet --effort medium --add-dir /caminho/kit`. Em CLI incompatível, remova flags não suportadas. Sem permissão para kit/IA, não use.

Fontes: https://code.claude.com/docs/en/sub-agents ; https://code.claude.com/docs/en/skills ; https://code.claude.com/docs/en/model-config ; https://code.claude.com/docs/en/settings . Valide na conta instalada antes de depender do roteamento. Não há scheduler ou hook novo.

Se uma invocação explícita de competition-plan com Opus falhar por disponibilidade, leia o SKILL.md diretamente e aplique o fluxo na sessão Sonnet autorizada. Para analisar um bug crítico em Opus, use prompt P12 ou ce-debug sem invocar competition-loop (o comando manual pode selecionar Sonnet novamente). Não trocar o modelo a cada chamada nem presumir que o launcher aplica settings de outro repo.
