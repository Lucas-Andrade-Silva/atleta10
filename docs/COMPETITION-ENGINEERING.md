# Competition Engineering — referência original
**Quatro pessoas • 240 minutos • uma entrega orientada à rubrica**

Framework de treinamento e operação supervisionada para um desafio desconhecido. Une pesquisa, benchmarking, estratégia, design, engenharia, avaliação, integração e demonstração em ciclos simultâneos. Não contém solução da prova nem pressupõe stack específica.

> **Regra de ouro:** o enunciado e as instruções da organização prevalecem. Não altere o FilasOff congelado; use o kit na prova apenas se expressamente permitido. Não confunda este repositório de preparação com o repositório de submissão. Leia [contexto e regras](HACK-BRASIL.md).

## Comece aqui (antes da final)
1. Abra um terminal com Git, Python 3.10+ e Claude Code já autenticado. Clone o repositório privado de treinamento (ou extraia o ZIP). Execute `python scripts/kit.py doctor` (Windows: `py -3 scripts/kit.py doctor`). O teste do kit funciona sem Claude ou internet: `python -m unittest discover -s tests -v`.
2. Cada integrante usa sua própria conta, clone e terminal. Configure apenas as ferramentas do seu perfil; veja [SETUP](SETUP.md) e [catálogo](TOOLS.md). Leia [TEAM](TEAM.md) e combine quem será líder/integrador (Dev 1) e responsável pelo relógio/entrega (Dev 4).
3. Na raiz do laboratório execute `claude`. Confirme `/doctor`, `/agents`, `/context`, `/memory` e a presença de `/competition-start`, `/competition-loop`, `/competition-sync` e `/competition-delivery`. Não instale pacotes durante a prova sem uma necessidade aprovada.
4. Faça um simulado de 120 minutos com os quatro usando [TRAINING](TRAINING.md). Fixe a configuração que funcionou; remova redundâncias.

## No início da prova: somente se permitido
- O líder confirma regras sobre IA, internet, código prévio, templates, contas, quantidade de máquinas e formato de entrega. Se o kit não for permitido, **não o use**; siga apenas os recursos autorizados. Se for um repo fornecido, não o substitua: adote só instruções autorizadas, mesclando manualmente sem sobrescrever regras existentes.
- Copie o enunciado exato para `BRIEF.md` (sem segredos). Defina início, fim e permissões em `.engineering/RUN.md`. Utilize o mesmo relógio de referência; `python scripts/kit.py clock --start "2026-12-12T09:00:00-03:00" --minutes 240` é apenas EXEMPLO — troque pelo início real. O líder cria a base aprovada e sincroniza os quatro clones no mesmo commit.

## Comandos no Claude Code — o roteiro mínimo
| Quando | Quem | Comando |
|---|---|---|
| 0–10 | Dev 1 | `/competition-start` |
| 5–25 | Dev 1/2/3/4 | `/competition-research DEV-1 domain`, `DEV-2 benchmark-design`, `DEV-3 methods`, `DEV-4 evaluation` (cada um usa o comando completo) |
| 20–40 | Dev 1 + todos | `/competition-plan` (propostas, spikes, contratos, tarefas e revisão) |
| 25–195 | Todos | `/competition-loop DEV-2 T03 25` (exemplo; substitua ID e orçamento) |
| 40, 80, 120, 160, 195, 220 | Dev 1 + Dev 4 | `/competition-sync 80` (minuto real; integrar somente com aprovação) |
| Baseline verde até 195 | Todos | `/competition-optimize DEV-3 15` (melhoria medida e limitada) |
| 195–240 | Dev 4 + todos | `/competition-delivery` (validar commit exato, demo, enviar manualmente) |

Se o Claude não reconhecer um comando, peça `Leia .claude/skills/<nome>/SKILL.md e execute as instruções para [argumentos]`. Para Codex, use o mesmo AGENTS.md e leia as skills explicitamente (não presuma detecção da pasta .claude).

**Leitura rápida no sábado:** [roteiro de 240 minutos](CARD-240.md) → [perfis](TEAM.md) → [prompts](PROMPTS.md) → [loops](LOOPS.md). O catálogo de ferramentas não é uma lista de instalações obrigatórias.

## Organização
```
.claude/agents/       # especialistas de análise e revisão
.claude/skills/       # comandos /competition-* e capacidades /ce-*
.claude/rules/        # regras pequenas por assunto/caminho
.engineering/         # estado compartilhado da prova; preenchido no dia
  research/           # relatórios independentes e fontes
  prps/               # contexto por tarefa
  tasks/              # um dono por arquivo de tarefa
  progress/           # um arquivo por pessoa
  reviews/            # evidências de revisão por tarefa
  evidence/           # relatórios selecionados, sem segredos
  templates/          # modelos para tarefas, PRPs, ADR e avaliação
docs/                 # operação, ferramentas, fontes, treinamento
scripts/              # doctor, relógio e executor de verificações
tests/               # testes do próprio kit (não os testes do desafio)
AGENTS.md             # regras compartilhadas entre CLIs
CLAUDE.md             # importação do AGENTS.md e orientação Claude
BRIEF.md              # enunciado original (vazio)
```
O Atleta10 já possui src/ e stack própria; preserve-as. Os exemplos de laboratório são históricos.

## Publicar para a equipe
Crie um repo **privado de treinamento**, separado do FilasOff. Se recebeu o bundle, clone com `git clone competition-engineering-final.bundle competition-engineering-final`; se recebeu o ZIP, extraia inclusive diretórios ocultos e inicialize Git. Para criar remoto, autentique o GitHub CLI e rode, na raiz do repo local, `gh repo create competition-engineering --private --source=. --remote=origin --push` (se já existir origin, use outro nome de remoto ou configure manualmente). Convide os outros três como colaboradores. Não envie arquivos de prova, dados privados ou tokens a um remoto não autorizado.

## Estado do kit
Skills e agentes são originais, baseados nas referências em [SOURCES](archive/SOURCES.md). Não vendorizamos plugins de terceiros e não instalamos nada automaticamente. Scripts são auxiliares, não um scheduler de quatro máquinas: relógio, autorização, handoffs e merge continuam sob supervisão humana. [Matriz de cobertura](archive/COVERAGE.md) distingue capacidade incluída, opcional e não implementada.

## Revisão de 10/12 — versão auditada
Leia [auditoria de referências](archive/AUDIT-REFERENCES.md), [mapa de acionamento](CAPABILITY-ROUTING.md) e [pré-flight](archive/READINESS.md). Esta revisão separa capacidade nativa, procedimento orientado por prompt e integração externa não instalada. A validação final roda `verify` num checkout limpo do commit entregue. Não há motivo para adicionar todas as ferramentas à prova.

## V3 — expansão de pesquisa e correções de operação
- [Pesquisa ampliada](archive/RESEARCH-V3.md): fontes novas e antigas reconferidas, decisões e limites.
- [Playbook adjacente](PLAYBOOK-ADJACENTE.md): fluxos condicionais de algoritmo, dados/IA, segurança, resiliência, UX e release.
- [Cobertura V3](archive/COVERAGE-V3.md): código vs workflow vs integração externa.
- [Gates](GATES.md): orçamento efetivo por rodada e consistência estrutural de evidência final. Os sete comandos principais não mudam.
- [Folha rápida](CARD-240.md): única página operacional de referência no dia. Leia o catálogo antes, não durante a prova. Não utilizar sem autorização.

**Atenção ao item 6.2:** confirmar reutilização de código/material prévio. Este repositório é para treinamento separado, não deve ser copiado automaticamente para o repositório entregue.

[Claude Code — operação avançada](CLAUDE-OPERATIONS.md) reúne seleção de contexto, subagentes, memória, grafos, custos, worktrees, hooks, sandbox e prompts curtos de delegação. Use somente capacidades já testadas.

## Revisão final — V4
Comece pela [folha única de 240 minutos](CARD-240.md) e pelo [modo de workspace](WORKSPACE.md). O kit continua com os mesmos sete comandos, 34 skills e 17 agentes. O [relatório de auditoria final](archive/FINAL-AUDIT.md) reúne cobertura, ajustes e limites. O executor aceita `--repo` para validar o produto separado. Não é um controlador autônomo. Não há necessidade de instalar todos os plugins.

## Dia da final — entrada operacional
[Passo a passo (Orca ou terminal)](COMPETITION-DAY.md) · [Folha rápida 240 min](CARD-240.md) · [Biblioteca de prompts](PROMPT-LIBRARY.md) · [Modelos por tarefa](MODEL-ROUTING.md). Gate e export-codex opcionais preservados; verificação estrita de SHA disponível. 34 skills, 17 agentes. Nenhuma instalação externa automática; usar apenas se autorizado.
