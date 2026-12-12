# Folha de operação — quatro pessoas / quatro horas

**Final Atleta10:** [Central](../.engineering/README.md) e [cronograma específico](../.engineering/EXECUTION.md) prevalecem sobre exemplos genéricos. Site/repo/pitch 1/3 cada; C04 divergência penalizada; deck começa agora; empate por envio anterior. Não repetir fases passadas. 

**Objetivo:** atender todos os obrigatórios e maximizar a rubrica com evidências; não maximizar número de skills. T0 é o início real informado pela organização. Se kit, IA, pesquisa ou material prévio não estiverem autorizados, não os utilize. Não tocar no FilasOff congelado. Esta é a folha única de operação do dia; não substitui enunciado nem regulamento.

## Antes da prova
Somente em repo de treino: `python scripts/kit.py doctor`, `python -m unittest discover -s tests -v`, Claude autenticado, uma sessão por pessoa e smoke das ferramentas necessárias. Ler [SETUP](SETUP.md) e decidir perfil. No dia, seguir regras; se kit/IA/material prévio forem proibidos, não usar. Antes de qualquer loop, escolher o modo em [WORKSPACE](WORKSPACE.md), declarar as duas raízes e confirmar que todos receberam a mesma versão do contrato e a mesma base do produto.

Relógio único com T0 informado no local. Quatro pessoas × 4h são 16 pessoa-horas brutas, não 16h de prazo. Todos podem implementar, pesquisar e avaliar em paralelo; contratos, requisitos e integração são pontos de sincronização.

| Min | Dev 1 | Dev 2 | Dev 3 | Dev 4 | Marco |
|---:|---|---|---|---|---|
| 0–10 | start, rubrica | jornada | restrições técnicas | relógio/envio | requisitos |
| 10–25 | domínio/estratégia | benchmark/design | métodos/spike | eval/riscos | solução + fallback |
| 25–40 | contrato, plano | fixture/protótipo | motor independente | testes/ambiente | contrato e donos |
| 40–80 | núcleo | fluxo real | dados/método | smoke/integração | fluxo fino |
| 80–120 | obrigatórios | estados/fluxo | limites/API | regressões | baseline |
| 120–160 | diferencial | refinamento | benchmark | validação | ganho medido |
| 160–195 | estabilidade | UX/demo útil | otimização | candidato/demo | freeze opcionais |
| 195–220 | fix crítico | browser final | regressão | clean run | SHA candidato |
| 220–240 | aprovar | demonstrar | evidências | submeter/recibo | entrega |

## Sete comandos (na sessão Claude, se permitido)
- Líder `/competition-start` (BRIEF/RUN preenchidos).
- Todos em paralelo: `/competition-research DEV-1 domain`, `/competition-research DEV-2 benchmark-design`, `/competition-research DEV-3 methods`, `/competition-research DEV-4 evaluation`.
- Líder `/competition-plan`; aprovar contrato, base e donos, compartilhar e confirmar recebimento.
- Todos `/competition-loop DEV-n Txx 25` (substituir identificação, tarefa e minutos); uma tarefa ativa por pessoa. Pesquisa/PRP/eval/build/review/fix/checkpoint em cada rodada; acionar capacidades pertinentes em paralelo. Se bloqueado por 5 min, avisar; duas tentativas falhas, parar.
- Líder e Dev 4 `/competition-sync 80` (minuto real) em gates e a cada 20–30 min; integração cedo. Se versão vermelha, interromper merges e recuperar.
- Baseline verde e antes de 195: `/competition-optimize DEV-n 15` (escolher melhoria medida). Se baseline incompleta em 120, cortar extras, vídeo e experimentos arriscados.
- `/competition-delivery` (195–240): SHA exato, evidência, revisão humana, enviar cedo, recibo. Nenhuma nova feature opcional.

## Acione somente se contribuir para a rubrica
| Tipo | Rota |
|---|---|
| Algoritmo/judge | ce-algorithm + ce-eval, I/O, oráculo, limites; sem UI |
| Repo existente | ce-context/resume, grafo ou grep, baseline |
| Dados/IA | ce-data-ai, split, métrica, ce-security |
| Integração | ce-reliability, schema, timeout, fallback |
| Web/produto | [STACK](STACK.md) (Next.js, Supabase, Vercel), ce-design + ce-ux-eval, screenshot/browser real |
| Demonstração | ce-demo, gravação/2D primeiro; 3D/vídeo só se setup testado e útil |
| Case / produto aberto | ce-case-frame durante pesquisa T+10–25; ce-synthetic-data para dados de demo |
| Entrega | ce-readme (rascunho T+80, final até T+195), ce-release, ce-security, verify ou testes nativos |

## Gates e regras de corte
- 10: requisitos/regras identificados; se ambíguo, pergunte e registre hipótese provisória.
- 25: decisão principal + fallback; se spike falhar, pivotar. Não gastar >5 min buscando ferramenta; não repetir pesquisa sem uma decisão a alterar.
- 40: contratos mínimos congelados, tarefas com dono, testes e base SHA. Sem contrato, trabalhe só em pesquisa, testes e protótipos descartáveis.
- 80: fluxo mínimo ponta a ponta, mesmo simples. Se não funcionar, todos ajudam no caminho crítico; nada de vídeo/3D.
- 120: todos obrigatórios em baseline ou lacunas explícitas; se vermelho, cortar extras e priorizar conformidade, não refinamento.
- 160: selecionar 1–2 diferenciais medíveis. Sem baseline verde, nenhum stretch goal.
- 195: freeze de opcionais. Só correções de obrigatórios, regressões ou blockers, aprovadas pelo líder.
- 220: SHA candidato, validação atual, materiais prontos. Submeter assim que pronto; reservar margem para upload, confirmação e falhas.

Cada checkpoint dura 2–3 min: donos informam SHA, status, evidência e bloqueio; líder lê rubrica, decide próxima prioridade e atualiza contrato/tarefa quando necessário. Integre cedo, não espere o checkpoint se tarefa pronta. A cada 20–30 min, sync verbal. O tempo é instrução supervisionada: use relógio real, não dependa do modelo para saber a hora.

## Se o formato for diferente
- Algoritmos/judge: 0–15 regras, limites, exemplos e distribuição; 15–180 ciclos por problema com oráculo/brute force pequeno, casos extremos, complexidade, testes aleatórios e submissões autorizadas; 180–240 otimizar, validar I/O e enviar. Sem UI, benchmark de mercado, vídeo ou infraestrutura desnecessária. Dividir por problema e dificuldade, não por camadas.
- Repo desconhecido: exploração sem edição, baseline de testes e mapa de símbolos; primeiro corrigir requisitos do repo. Não fazer scaffold novo.
- API/dados/IA: spike real de acesso, schema, dados, baseline e métricas antes de depender do serviço; fallback explícito permitido. Verificar limites, timeout, idempotência, privacidade.
- Produto aberto ou case: usar a tabela principal. Design, avaliação e README evoluem junto ao código.
- Sem IA/sem internet: seguir regras; trabalhar manualmente, documentação local só se permitida.

## Parada e recuperação
3 min antes de gate: checkpoint/handoff. Não iniciar tarefa fora do escopo ou orçamento. Revisor diferente do dono; não confundir relatório de branch com produto integrado. Sem ferramenta pré-testada, fallback. Sem evidência, NOT_VERIFIED. Relógio humano e canal oficial prevalecem; não perder prazo por gate interno. Referências detalhadas: [TEAM](TEAM.md), [PROMPTS](PROMPTS.md), [CAPABILITY-ROUTING](CAPABILITY-ROUTING.md), [GATES](GATES.md).

Passos exatos: [COMPETITION-DAY](COMPETITION-DAY.md). [Biblioteca de prompts](PROMPT-LIBRARY.md) e [roteamento de modelos](MODEL-ROUTING.md).