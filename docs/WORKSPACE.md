# Atleta10 — modo combinado autorizado
KIT_ROOT = PRODUCT_ROOT = raiz da worktree do Atleta10. Abra `claude` na raiz, sem --add-dir. Cada integrante parte de origin/dev, PR somente para dev; veja [GIT-WORKFLOW](GIT-WORKFLOW.md). Não recrie o produto nem recopie o kit. O restante é referência para outros ambientes.

# Workspace autorizado — duas raízes, uma operação

Antes de abrir agentes, confirme o regulamento do dia. Este kit não é código da solução e não está automaticamente autorizado na prova. Não copie para outros repos sem autorização. Atleta10 foi autorizado pela equipe. Não use um diretório global ou `--add-dir` para contornar uma proibição.

| Modo | KIT_ROOT | PRODUCT_ROOT | Como trabalhar |
|---|---|---|---|
| Treino combinado | clone do kit | mesmo clone de laboratório | abrir Claude na raiz; criar produto fictício e usar sete comandos |
| Treino separado ou prova expressamente autorizada | clone privado de coordenação | clone autorizado do produto | sessão com acesso autorizado às duas raízes, estado no kit, código no produto |
| Apenas consulta permitida | kit separado | repo autorizado | humano consulta somente material permitido; não carregar skills do kit no agente se não permitido |
| Kit/material prévio proibido ou autorização ausente | não carregar | repo indicado pela organização | seguir regras e ferramentas autorizadas, sem kit |

## Configurar cada integrante (somente nos modos autorizados)
1. Defina os caminhos absolutos e modo em `.engineering/local/WORKSPACE.md` no kit (arquivo local ignorado). Registre DEV-n, T0, autorização e caminhos; não guardar segredos. Líder publica apenas estado autorizado. Não misture SHAs dos dois repositórios.
2. Em modo combinado, `cd KIT_ROOT` e `claude`. Em modo separado, se for permitido carregar as skills e dar acesso ao produto, abra o Claude na raiz do **produto** com `claude --add-dir /caminho/kit` (confirme versão e descoberta em `/skills`, `/agents` e `/memory`; preserve regras do produto). O Claude Code atual carrega skills/agentes de diretório adicional; isso não implica que todas as instruções e regras do kit foram carregadas. Leia explicitamente o AGENTS.md do kit e declare KIT_ROOT/PRODUCT_ROOT. Alternativa em treino: iniciar na raiz do kit com `claude --add-dir /caminho/produto`; ler regras do produto explicitamente. Em caso de incompatibilidade, ler o SKILL.md por caminho absoluto apenas se autorizado. Não configure permissões amplas.
3. Resolva referências `.engineering/`, `BRIEF.md`, `docs/`, `.claude/skills/` e `scripts/` do kit relativamente a KIT_ROOT. Código, Git, testes, dependências, contratos executáveis e build pertencem ao PRODUCT_ROOT. Se houver nomes conflitantes, não sobrescreva. `git -C /caminho/produto status`, `git -C /caminho/produto rev-parse HEAD`. Confirme cwd antes de comandos de escrita.
4. Se pesquisa/brief puderem ser compartilhados, use commits/PRs aprovados no remoto de coordenação ou mensagens no canal autorizado. Todos devem receber requisitos, relatório de pesquisa, contrato e base do produto antes de tarefas dependentes. Se não puder compartilhar em remoto, coordene verbalmente ou conforme regra; não envie dados para terceiros.
5. Cada pessoa tem uma tarefa de implementação ativa; revisões e pesquisas read-only isoladas. Use WORKSPACE + TEAM + CARD-240; arquivos globais pelo líder, pesquisa/progresso/tarefa pelo dono, revisão por outra pessoa. Revisor recebe SHA/diff do produto e evidência, não o SHA do kit.

## Verificação em produto separado
A partir do kit, sem copiar scripts para o produto:

```sh
python scripts/kit.py verify --repo /caminho/produto --config /caminho/produto/checks.json --task final --budget 120
```

Substituir os caminhos. A configuração de checks deve ser permitida no produto. Se não for permitida, use os comandos de teste nativos e revisão manual, sem mudar código para satisfazer o kit. Logs ficam no kit, não contaminam o candidato. O relatório é local e não é atestado de correção. No modo combinado, todo documento rastreado que mudar exige novo SHA e verificação; use PR/chat para evidências e recibo após freeze. Em qualquer modo, preservar versão submetível e prazo.

Referência: [Claude Code skills — diretórios adicionais](https://code.claude.com/docs/en/skills), [memória e regras](https://code.claude.com/docs/en/memory). A operação real deve ser testada na CLI instalada antes do dia.

Para candidato, acrescente --candidate-sha SHA_COMPLETO; gate opcional com mesmo --repo. Veja [GATES](GATES.md). Worktree não isola portas, processos e banco. Não compartilhar segredos.
