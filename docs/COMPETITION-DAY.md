# Dia da competição — quatro pessoas, 240 minutos

**Atleta10:** KIT_ROOT = PRODUCT_ROOT = raiz da worktree. Após integração do kit, atualizar origin/dev e criar branches de tarefa a partir dela; PR somente dev. Abra claude na raiz, sem --add-dir. Não recrie o produto. [Fluxo Git específico](GIT-WORKFLOW.md) prevalece sobre exemplos genéricos. T0 informado: 10h BRT; confirme prazo e formato.
**Para a final em andamento:** leia [Central de competição](../.engineering/README.md) e [EXECUTION](../.engineering/EXECUTION.md) primeiro. A distribuição específica dos três blocos substitui exemplos genéricos abaixo. T01–T04 em paralelo; deck começa agora. Não reiniciar relógio nem repetir descoberta. Toda melhoria cita critério, ganho e evidência. Roteiro complementar de [CARD-240](CARD-240.md), sem fases extras. T0 = início oficial da prova, não 8h automaticamente. Formato conhecido: melhorar o mesmo Atleta10; site, repo e pitch com pesos iguais. Detalhes de envio ainda a confirmar. Regras oficiais prevalecem. Se IA, kit, material prévio, internet ou transferência de enunciado forem proibidos, não usar. Se só consulta permitida, humano consulta somente o permitido. Não alterar FilasOff congelado; preparar pitch conforme instruções.

## Antes de T0
DEV-4 confirma regras de IA/modelos, internet, material prévio, ferramentas, dados, repo, entregáveis, avaliação, apresentação, prazo e envio. Todos conhecem relógio e canal. Verificar energia, autenticação, quota, mesma versão do kit e fallback. Em ambiente de treino autorizado: `python scripts/kit.py doctor` e `python -m unittest discover -s tests -v`. Não instalar novas ferramentas durante a prova.
Orca opcional: Add Repo (kit e produto autorizado), `orca status --json`, `orca skills list` se CLI suportada; sessão principal por pessoa e auxiliar sob demanda. Não depender de orquestração experimental. Em produto separado, abrir terminal na raiz/worktree e `claude --add-dir /caminho/kit`. Leia AGENTS.md do kit e regras do produto explicitamente; confira /skills, /agents, /permissions, /status. Declare KIT_ROOT, PRODUCT_ROOT, DEV-n, escopo e T0. O kit já está no Atleta10; não recopie. Git/canal autorizado sincroniza contexto, não Orca. Se Orca falhar, terminal normal. Modelos: [MODEL-ROUTING](MODEL-ROUTING.md).
DEV-1 integrador/núcleo; DEV-2 produto/UX; DEV-3 métodos/dados; DEV-4 avaliação/release/envio; todos implementam. Adaptar ao formato.

## T+0–10: interpretar
DEV-1 preenche BRIEF com enunciado original autorizado e /competition-start. DEV-4 registra RUN (T0, prazo, permissões, formato, repo, envio). DEV-2 identifica jornada; DEV-3 entradas/saídas e limites. Saída: CHALLENGE/RUBRIC/RISKS, Rxx e aceitação; não inventar pesos.

## T+10–25: quatro pesquisas simultâneas
DEV-1 /competition-research DEV-1 domain (case-frame na mesma janela se pertinente); DEV-2 /competition-research DEV-2 benchmark-design; DEV-3 /competition-research DEV-3 methods + spikes; DEV-4 /competition-research DEV-4 evaluation. Fontes primárias, 3–5 referências úteis, alternativas, métrica, hipótese e fallback. Context7/Firecrawl, referências visuais e Find Skills só se autorizados e testados; busca adicional <=5 min. Pesquisadores web apenas se rede/transferência permitidas. Arquivos de pesquisa por dono. T+25: síntese, proposta e fallback aprovados.

## T+25–40: plano e contratos
DEV-1 /competition-plan; reaproveitar pesquisas/spikes, não repetir. DEV-2 DESIGN e fixture; DEV-3 método e contratos; DEV-4 EVALS e /ce-review PLAN independente. Aprovar estratégia, baseline, arquitetura, contratos, base SHA, tarefas, donos, paths, testes, dependências. Stack conhecida [STACK](STACK.md) se web novo e autorizada, banco só se necessário, preserve repo fornecido. Independentes podem começar antes; não escrever integração dependente de contrato não aprovado.

## T+40–80: fluxo fino
Cada dono cria worktree Orca + ou branch em clone próprio (`git switch -c feat/dev-n-txx BASE`, substituir campos). Verificar status, base e escopo. /competition-loop DEV-n Txx 25 (orçamento efetivo <= próximo checkpoint menos 3 min). Sessão auxiliar pesquisa/experimento/revisão sem editar mesma worktree. Dev 1 núcleo, Dev 2 frontend real, Dev 3 motor, Dev 4 smoke/integração e módulos. Deploy preview cedo somente se contribuir e autorizado; testar URL e fluxo, não presumir nota. README rascunho por volta de 80 se pertinente. /competition-sync 80: primeiro fluxo completo ou todos no caminho crítico.

## T+80–120: baseline
Repetir competition-loop: PRP → avaliação → build → teste → revisão spec → revisão qualidade → fix → checkpoint. Commit autorizado, /ce-review Txx BASE_SHA HEAD_SHA independente, push/merge humano autorizado; Dev 4 testa versão integrada. Se dev vermelha, pausar merges. /competition-sync 120: obrigatórios faltando = cortar opcionais, vídeo e experimentos arriscados; todos no caminho crítico. Verde = registrar SHA baseline.

## T+120–160: diferenciais
/competition-optimize DEV-n 15 só baseline verde. 1–2 melhorias por rubrica, confiança, esforço e risco. Dev 2 ce-design/ce-ux-eval, Orca Design Mode ou browser/Playwright, screenshots reais; Dev 3 ce-algorithm/ce-data-ai com oráculo/avaliação reservada; Dev 1 integra, Dev 4 avalia. Comparar resultados equivalentes, descartar regressões. /competition-sync 160.

## T+160–195: robustez, comunicação e release
Segurança, falhas API, UX e performance conforme critério. Dev 4 ce-release e ce-demo se pertinente; vídeo/3D só se pré-testado e baseline protegida. Dev 2 demo real, Dev 3 métricas/limitações, Dev 1 dev verde. Finalizar README até 195, dados sintéticos rotulados e casos negativos separados. Preparar canal de envio e fallback local. /competition-sync 195: freeze opcionais.

## T+195–220: candidato
Finalizar documentação antes de fixar SHA. Dev 4 e revisor independente /ce-judge, /ce-security, /ce-release final, /ce-verify. git rev-parse HEAD e árvore limpa. Se autorizado, da raiz do kit:
```sh
python scripts/kit.py verify --repo /caminho/produto --config /caminho/produto/checks.json --task final --budget 120 --candidate-sha SHA_COMPLETO
```
Config real rastreada no produto, orçamento em segundos. Gate opcional [GATES](GATES.md); matriz humana Rxx PASS/FAIL/NOT_VERIFIED sempre. Mudou SHA? Revalidar. Sem executor autorizado, testes nativos e revisão manual. Dev 2 testa jornada, Dev 3 métricas, Dev 1 aprova. Não expor segredos ou resultados fictícios.

## T+220–240: entrega
/competition-delivery; conferir canal, arquivos, URLs, SHA, formato e limitações. Dev 1 autoriza, Dev 4 envia e confirma recibo/horário; Dev 2/3 conferem demo/evidências. Enviar 220–230 se possível, margem para falhas. Não perder entrega válida por ferramenta interna. Sem alteração posterior sem nova validação. Se avançar ao pitch, seguir instruções oficiais.

## Controles durante toda prova
Sync verbal 2–3 min a cada 20–30 min e marcos: DEV, Txx, branch, SHA, Rxx, teste, evidência, bloqueio, próxima ação. Bloqueio >5 min comunica; duas tentativas sem progresso param. Reserve 3 min para checkpoint, `python scripts/kit.py round --start T0_ISO_COM_FUSO --requested 25 --minutes 240`. Relógio humano prevalece. Memória/grafo/skills somente quando úteis. Algoritmo: comprimir descoberta, dividir problemas, oráculo/I/O, sem frontend desnecessário. IA/rede proibida: manual conforme regras. Falha de modelo: fallback autorizado. [PROMPT-LIBRARY](PROMPT-LIBRARY.md) complementa os comandos, não cria etapas.
