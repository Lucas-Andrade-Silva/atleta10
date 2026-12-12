@AGENTS.md

## Claude Code
Use as skills do projeto em `.claude/skills/` e os subagentes em `.claude/agents/` conforme necessário. Carregue referências sob demanda; não leia todo o catálogo ou arquivo histórico no início. Antes de `/compact` ou `/clear`, salve checkpoint. Use sessão independente para revisão; Auto Memory é local, não fonte de verdade da equipe. Não execute todos os plugins juntos por padrão.

Os comandos competition-* e ce-drill são iniciados pelo humano. Skills ce-* auxiliares podem ser acionadas sob demanda, apenas dentro da fase e tarefa autorizadas. Use o mapa de capacidades em `docs/CAPABILITY-ROUTING.md` quando houver lacuna concreta; não habilite todos os plugins.

Seleção nativa por tarefa via model/effort nos agentes e comandos principais; veja docs/MODEL-ROUTING.md e confirme /status e /tasks. Em produto separado leia AGENTS.md explicitamente; --add-dir não garante carregamento de settings.

No Atleta10, abra Claude na raiz da worktree: KIT_ROOT = PRODUCT_ROOT. Não precisa --add-dir. Leia docs/GIT-WORKFLOW.md; PR somente para dev. As instruções do produto em AGENTS.md prevalecem sobre exemplos genéricos de laboratório.

Modo final: `.engineering/README.md` é índice único; leia protocolo da frente e tarefa atual. IDs S/C/P e evidência em toda tarefa. Status vivo em RESULTS, não copiar rubrica em prompts. Não repetir descoberta já feita.
