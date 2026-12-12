# Setup das quatro máquinas (pré-prova)

## 1. Base comum — 15 min
- Git, Python 3.10+, editor e terminal; GitHub CLI opcional; Node/Python/compiladores conforme experiência. Verificar `git --version`, `python --version`, `claude --version` e `gh auth status` se instalado. Windows: `py -3` em vez de `python`, Git Bash ou PowerShell.
- Cada integrante autentica Claude Code em sua própria conta. Testar um pedido de leitura e um teste local, verificar `/usage`, `/doctor`, `/context`, `/agents`, `/memory`. Ter agente alternativo autorizado e fallback manual. Não compartilhar login ou chaves.
- Clonar repo de treino privado, confirmar branch e executar `python scripts/kit.py doctor` e `python -m unittest discover -s tests -v`. Validar skills com um desafio fictício. Se instalação de Claude não estiver disponível, usar os prompts diretamente.
- Para outro agente (Codex, por exemplo), AGENTS.md é a base; leia SKILL.md pelo caminho completo ou use exportação opcional: python scripts/kit.py export-codex, somente se autorizada. Não precisa habilitar duas ferramentas ao mesmo tempo.

## 2. Pacotes opcionais — distribuir teste por perfil
Não instale tudo. Use [TOOLS](TOOLS.md) para escolher. Para cada candidato: ler README, licença, scripts, dependências e permissões; registrar versão/commit; instalar em ambiente de treino, testar uma tarefa; comparar tempo/qualidade; desabilitar se redundante. Não baixar e executar código opaco. Não use `--dangerously-skip-permissions`. O kit não traz MCP ativo, hooks de terceiros ou permissões amplas.

| Dono | Preparar | Teste mínimo |
|---|---|---|
| Dev 1 | Context7, Firecrawl, Find Skills, Skill Creator; escolher ECC ou Superpowers como complemento | buscar doc da versão certa, pesquisar com fonte, chamar skill e verificar plano |
| Dev 2 | Frontend Design, UI UX Pro Max, Impeccable, fonte visual, Playwright ou Agent Browser | renderizar UI local, capturar screenshot, verificar formulário e responsividade |
| Dev 3 | ferramentas da stack, grafo ou Serena para repo existente, API de teste | navegar símbolo/referência, spike com dados reais e teste |
| Dev 4 | testes, GitHub, ferramenta de demo se relevante | clone limpo, build, smoke, gravação/render de 10s, fallback |

## 3. Comandos de referência (executar somente após revisão e autorização)
`npx skills find "frontend design"` / `npx skills list` / `npx skills add vercel-labs/skills --skill find-skills` / `npx skills add anthropics/skills --skill skill-creator` / `npx skills add anthropics/skills --skill frontend-design`. Confirme versões no [Skills CLI](https://github.com/vercel-labs/skills); fixar revisão no processo real. Esses exemplos consultam pacotes externos, não fazem parte do teste offline. Use instalação seletiva e evite duplicar skill entre plugin e pasta local.

Context7 (verifique autenticação e docs): `claude mcp add --transport http context7 https://mcp.context7.com/mcp`. Playwright MCP (revise versão e código antes): `claude mcp add playwright -- npx @playwright/mcp`. Alternativa: Playwright CLI ou Agent Browser e skill correspondente, com navegador instalado. Não ativar os dois se um basta. Firecrawl: seguir https://github.com/firecrawl/skills e https://docs.firecrawl.dev/; guardar credencial apenas no ambiente local.

ECC, Superpowers, Ralph Loop, Graphify, Claude-Mem, GitNexus, Serena, UI UX Pro Max, Impeccable, Stitch, Remotion: consultar links do catálogo e verificar compatibilidade; não há script massivo de instalação. Revise plugins que alteram hooks; não confunda plugin de Claude com formato de skill portátil. Se já tem Superpowers/ECC globais, faça um smoke das skills do kit e desative instruções que conflitem com prazos/escopo. O workflow Competition-* é o principal, não três workflows simultâneos concorrentes.

## 4. Contexto e permissões
`.claude/settings.local.json`, `.mcp.json`, `.env` ficam fora do Git. Exemplo inativo em `config/mcp.example.json`; nenhum token incluído. Configure servidor com escopo local de treinamento e acesso mínimo; inspect `/mcp`. Não dê acesso a produção. Auto Memory é local; use checkpoints versionados e não compartilhe memórias de outros projetos. Ao trocar de sessão: `/ce-resume DEV-2 T03` depois de sincronizar Git.

## 5. Antes de sair para a final
Cada pessoa registra ferramenta/versão, teste feito, fallback e responsável em `.engineering/TOOLS-LOCAL.example.md` (copiar para local ignorado); teste conexão alternativa, fonte de energia, documento oficial, limites de modelo e conta. Se kit ou IA não forem autorizados, não carregue nenhum material. Não dependa de deploy remoto, render de vídeo ou indexador sem validação anterior.

## 6. Executor de verificações na prova
Em ambiente autorizado, copie `.engineering/checks.example.json` para `.engineering/checks.json` (por exemplo `cp` no Git Bash ou `Copy-Item` no PowerShell). Substitua o exemplo de teste do kit por comandos da stack do produto e confirme diretório, timeout e argumentos. Use argv como lista, não string de shell: por exemplo `["python", "-m", "pytest", "-q"]` se pytest já for parte da stack. Execute `python scripts/kit.py verify --config .engineering/checks.json --task T03 --budget 120`. Budget e timeout são segundos. Confira o `report.json` e o log local; exporte apenas resultados sanitizados para a matriz. Um check verde do kit não comprova a solução da prova.

## 7. Pré-flight de capacidades e teste de skills
Leia [CAPABILITY-ROUTING](CAPABILITY-ROUTING.md); o pré-flight detalhado antigo está em [archive/READINESS](archive/READINESS.md). Cada integrante registra a versão e o teste real, inclusive resultado negativo, em `.engineering/local/TOOLS.md`. Preserve lockfile gerado pelo instalador real (quando permitido e sem segredos); não use instalações flutuantes no dia. Se o repo fornecido já possui instruções, preserve-as e adote apenas o subconjunto permitido. Se houver conflito ECC/Superpowers/kit, use o workflow competition-* como orquestrador e uma única implementação de cada capacidade; desabilite hooks/skills conflitantes. Não instale tudo.

## V3 — preparação mínima e contingência
Teste uma sessão por humano, uma revisão separada, um ciclo browser se UI, troca de sessão, clone limpo e integração. Verifique versões e quota, energia e conexão alternativa, conta de deploy só se necessário. Não use --dangerously-skip-permissions. Pré-teste cenário sem API/rede, export de vídeo somente se relevante. Use `round` e `verify` conforme [GATES](GATES.md). `doctor` não valida autenticação, e `verify` não certifica o produto. Veja [PLAYBOOK-ADJACENTE](PLAYBOOK-ADJACENTE.md) para novas rotas e [RESEARCH-V3](archive/RESEARCH-V3.md) para evidência.

Para operação específica da CLI e prompts curtos de delegação, leia [CLAUDE-OPERATIONS](CLAUDE-OPERATIONS.md). Não utilizar todas as extensões simultaneamente; confirmar descoberta e permissões na versão instalada.

V4: [WORKSPACE](WORKSPACE.md) explica operação separada e modo sem kit. Teste a opção `--repo` em laboratório e a descoberta de skills com `/skills`. Não confunda carregamento de instruções com permissão de executar. Não instale ou utilize capacidades ainda não validadas durante a prova; fallback manual é suficiente.

## Permissões conservadoras
.claude/settings.json usa modo default e aprova somente consultas exatas. Instalações, staging, ações Git externas e deploy pedem confirmação. Não pré-aprovar npm run genérico, npx ou verify arbitrário: scripts podem executar código. Após inspecionar scripts, aprove testes/build específicos localmente. Read deny não impede leitura indireta pelo shell; use sandbox testado, sem credenciais no contexto. Confira /permissions e /status. Se rede proibida, desabilite ferramentas web e MCP efetivamente. Não copie settings para configuração global ou produto sem autorização. Sonnet/medium é padrão; os modelos por tarefa são configurados nas skills/agentes.

[MODEL-ROUTING](MODEL-ROUTING.md) explica seleção nativa e fallback. [COMPETITION-DAY](COMPETITION-DAY.md) e [PROMPT-LIBRARY](PROMPT-LIBRARY.md) são o roteiro e biblioteca de contingência.
