# Fluxo Git — Atleta10 / final

main = estável; dev = única integração de PRs; feat/fix/chore/docs = tarefas de um dono, criadas de origin/dev. Todo PR de desenvolvimento aponta para dev, nunca main. Histórico anterior preservado, novos commits com data real a partir de 12/12/2026 10h BRT (13h UTC), inclusive merges. Sem force push, alteração de datas ou importação de histórico de outro repo.

Origem do kit: https://github.com/pablo-marchina/competition-engineering/tree/0ad2ced9a2dc4413136112ca3175b699b05f37e9. Arquivos importados sem histórico de origem, conforme autorização informada pela equipe. Repositório público: não publicar segredos, dados pessoais ou material reservado.

## Começar após integrar PR do kit em dev
```sh
git status
git fetch origin
git switch dev
git pull --ff-only origin dev
git switch -c feat/dev-2-t03 origin/dev
claude
```
Se dev local não existe: git switch --track origin/dev. No Orca, criar worktree a partir de origin/dev. Uma tarefa principal por integrante.

## Entregar
```sh
git status
git diff
git diff --check
# executar testes reais e adicionar arquivos atribuídos
git add CAMINHO_DO_ARQUIVO
git commit -m "feat(T03): descricao"
git push -u origin HEAD
gh pr create --base dev --head feat/dev-2-t03
```
Substituir IDs e caminhos; sem gh, selecionar dev na interface GitHub. Revisão independente do SHA, integrador autoriza merge em dev; DEV-4 verifica integrado. Atualizar branch com árvore limpa: git fetch origin; git merge origin/dev. Pausar merges se dev quebrar. Não reescrever histórico.

## Promoção final
Apenas integrador autorizado após validar SHA de dev e confirmar formato oficial pode promover dev para main (fast-forward quando possível). Não promover automaticamente, nem criar PR para main. Se não exigida, entregar ref autorizada.

## Proteção
Kit checks valida base dev e datas de autor/committer dos commits novos. Proprietário precisa configurar rulesets/proteções para tornar check PR policy obrigatório e restringir push direto. CI isolada não impede merge ou push. 
