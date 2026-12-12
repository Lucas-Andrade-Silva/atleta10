# Operação da equipe

| Perfil | Pesquisa inicial | Implementação | Avaliação/entrega |
|---|---|---|---|
| Dev 1 | Rubrica, domínio e estratégia | Arquitetura, núcleo, contratos | Integração e decisões finais |
| Dev 2 | Benchmark de produto e referências visuais | Jornada, frontend, design system | Browser, acessibilidade, demo |
| Dev 3 | Métodos, algoritmos, dados, APIs | Motor, persistência, integração | Benchmark, precisão, performance |
| Dev 4 | Rubrica, risco, avaliação, ambiente | Testes + módulo independente/infra | Regressão, evidências e submissão |

Adapte à prova: fatias verticais quando independentes; módulos horizontais quando interfaces claras; por problemas para judge; por experimentos para otimização. Não deixe QA sem programar. Cada pessoa tem um Claude Code principal; subagentes de leitura/revisão sob demanda. Agent Teams, se usado, é opcional e local; não conecta os quatro notebooks.

## Git — padrão simples
1. Líder cria base autorizada (contratos, arquivos e testes mínimos quando possível), commit e push aprovado. Todos sincronizam `git fetch origin` e verificam `git log -1 --oneline origin/dev` (dev é a base do Atleta10).
2. Cada pessoa: `git switch -c feat/dev-2-t03 origin/dev` (troque ID). Um dono por módulo, uma tarefa por branch curta. Não editar a mesma migration/lockfile/roteador/contrato em paralelo; líder integra alterações nesses arquivos. Usar mocks contratuais marcados e substituir por real na integração.
3. Revisar `git status`, `git diff`, `git diff --check`; commit somente arquivos atribuídos (`git add <arquivos>`, `git commit -m "feat(T03): ..."`), push aprovado `git push -u origin HEAD`. Compartilhar SHA, PR, evidências e bloqueios. Evitar `git add .` sem conferir.
4. Revisor independente: abrir diff e critérios no clone atualizado, executar `/ce-review T03 BASE_SHA HEAD_SHA` ou ler a skill manualmente. Não alterar branch alheia. Se testar, usar worktree/clone descartável para não misturar mudanças. Relatório compartilhado por comentário no PR ou arquivo com dono único; implementador consolida resultado no arquivo de tarefa.
5. Líder integra PR pequeno aprovado exclusivamente em dev, roda smoke e regressões no SHA integrado. Se vermelho, corrigir ou reverter via commit aprovado; sem force push/reset. Donos atualizam `git fetch origin; git merge origin/dev` somente com working tree limpo; revisar conflitos manualmente. Revalidar após alteração de contrato/base.
6. Checkpoint a cada 20–30 min. Compartilhar **commit/push** do estado, não apenas editar Markdown no clone. Status durante a rodada via mensagem/PR para evitar merge de documentos em excesso. Líder atualiza TASKS.md (índice), donos atualizam `.engineering/tasks/Txx.md` e `progress/dev-x.md`. Dono único de documento global.

## Worktrees
Para dois implementadores na MESMA máquina e tarefas independentes: `git worktree add ../lab-t05 -b feat/t05 origin/dev`. Cada agente abre sua pasta; verificar cwd. Não necessário para quatro clones distintos. Nunca permitir dois escritores no mesmo arquivo/branch. Remover worktree apenas após salvar e integrar trabalho; não use `--force`.

## Handoff compacto (chat da equipe / PR)
```
DEV-2 | T03 | READY_FOR_MERGE | base abc... | head def...
R02/C01: PASS (comando e resultado, link para evidência)
Spec review: PASS (revisor, SHA); quality review: PASS (revisor, SHA)
Arquivos: ... | Contrato v1 | Bloqueios: ... | Próximo: T06
```
Status: PENDING → CONTEXT_READY → IN_PROGRESS → VERIFYING → SPEC_REVIEW → QUALITY_REVIEW → READY_FOR_MERGE → INTEGRATED. Falha → NEEDS_FIXES ou BLOCKED; repetir review após correção. Não integrar obrigatório NOT_VERIFIED como se aprovado; exceção explícita registrada pelo líder com risco, nunca esconder.

## Revisão cruzada
Dev 1 → Dev 2, Dev 2 → Dev 3, Dev 3 → Dev 4, Dev 4 → Dev 1, adaptável à especialidade. Use sessões limpas com diff, base, head, requisito e evidência; não confie em relatório do implementador. Revisão rápida para mudanças triviais, duas passagens para partes críticas.

## Mudança de contrato
Abrir proposta com motivo, critério, arquivos afetados, versão nova e impacto. Líder + donos aprovam; atualizar CONTRACTS.md e DECISIONS.md; anunciar no chat e compartilhar commit. Replanejar tarefas dependentes e revalidar testes. Se tarde, prefira compatibilidade retroativa.

## V3 — fluxo humano e comunicação
Uma tarefa implementadora ativa por humano; se bloqueado por mais de cinco minutos, sinalize e procure desbloquear o caminho crítico. Revisão de outra pessoa ou contexto separado, com SHA/diff; nenhum agente read-only executa testes. PRs pequenos e integração contínua. Mudança de contrato é evento explícito: versão, consumidores, impacto, decisão, teste e aceite. Use template HANDOFF ou arquivo de progresso, sem duplicar estado. Dev 4 protege relógio e release, não vira gargalo único de revisão. Não aumentar agentes sem provar produtividade.

## Compartilhamento sem alterar o candidato
No modo separado, os quatro clones do kit guardam estado; os quatro clones do produto guardam código (somente se ambos os fluxos autorizados). Leia [WORKSPACE](WORKSPACE.md). Informe base e head do **produto** em cada tarefa, nunca o SHA do kit. Pesquisas iniciais e contratos aprovados devem chegar aos quatro por commit/PR autorizado ou mensagem no canal permitido até T+40; confirme versão e recepção. Se acesso remoto proibido, use coordenação local/verbal conforme regras. A integração de um produto não exige publicar a pesquisa.
No mesmo repo, o relatório de revisão do head vai para PR/chat, não para um commit posterior no mesmo head. Se for necessário commitar documentação, finalize-a antes de congelar o candidato, faça novo SHA e revalide. Após T+220, somente registro externo ao candidato; recibo não altera a versão entregue.
