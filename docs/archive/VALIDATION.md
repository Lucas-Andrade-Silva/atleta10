# Validação do pacote
Executado no ambiente de geração (Python 3.13.5, Linux):
- `python scripts/kit.py doctor` — estrutura PASS, 25 skills e 14 subagentes.
- `python -m unittest discover -s tests -v` — 5 testes passaram (estrutura, relógio, exportação, rejeição de configuração vazia/cwd externo, execução PASS/FAIL/TIMEOUT).
- Verificação adicional de frontmatter YAML e destinos de links Markdown locais dos guias — PASS.

Claude Code, Codex e GitHub CLI não estavam instalados neste ambiente. Não houve execução real de skills pelo modelo, validação de login, benchmark das ferramentas externas, teste em Windows ou simulado com quatro máquinas. Os comandos seguem a estrutura da documentação, mas a equipe deve testar a versão local. Nenhuma alteração no repositório FilasOff e nenhum plugin externo foi instalado. Este documento comprova o teste do kit, não o funcionamento do produto futuro.

## Revisão de 10/12/2026 (segunda versão)
- `python scripts/kit.py doctor`: PASS (25 skills, 14 subagentes; 8 skills manuais, 17 auxiliares).
- `python -m unittest discover -s tests -v`: 9 testes aprovados, incluindo os 5 anteriores. Novos testes: relógio antes do início, configuração de exemplo recusada, orçamento não finito recusado e candidato Git limpo/dirty/SHA incorreto/mutação durante check.
- Parser YAML real (PyYAML no ambiente de validação, não dependência do kit): frontmatter dos 39 arquivos PASS. Links Markdown locais de README e docs principais: PASS.
- O executor candidato verifica SHA e working tree antes/depois, e hash do arquivo de checks. Não detecta toda mutação transitória ou artefatos ignorados pelo Git; não é sandbox, não garante semântica dos testes e não mede desempenho do agente.
- [AUDIT-REFERENCES](AUDIT-REFERENCES.md) registra práticas e limites; [READINESS](READINESS.md) registra os testes em máquina/CLI ainda necessários.

## V3 — 10/12/2026
- Base V2 `d1b983835f54fa50e629af9aa66a945d77dfc2a8` preservada. Foram adicionadas seis skills e três agentes de leitura, fontes, rotas, templates e gate local.
- `python scripts/kit.py doctor`: PASS (31 skills, 17 subagentes; 8 manuais e 23 auxiliares).
- `python -m unittest discover -s tests -v`: 14/14 testes (9 anteriores + 5 novos grupos de teste), incluindo limites de rodada, gate com relatório real de fixture Git, SHA obsoleto, requisito ausente/duplicado, revisão pelo próprio dono, relatório falho, JSON inválido, configuração de checks ignorada/externa, links locais.
- Verificações são do kit, com fixtures sintéticas. Não são resultados de Claude/Codex, da solução da prova ou das ferramentas externas. Gate não comprova autenticidade ou completude semântica da rubrica; depende de revisão humana. Timeout não controla toda sessão nem todos subprocessos descendentes. Nenhuma integração externa foi instalada.

## V4 — revisão final (10/12/2026)
- Base f672c39 preservada; nenhum agente ou skill novo. 31 skills, 17 agentes, 8 manuais / 23 auxiliares. `doctor`: PASS de estrutura; Claude, Codex e gh não encontrados.
- `python -m unittest discover -s tests -v`: 18/18 grupos de teste passaram. V4: execução em checkout separado sem modificar candidato, gate confronta hash/caminho/nomes/argv/cwd de checks com config versionada, rejeita omissão/alteração de checks e caminho inválido, raiz Git exata, quatro clones e integração incremental contra remoto bare local, roteamento das skills e política de leitura dos agentes. Os quatro clones são fixtures, não quatro humanos ou modelos.
- Parser YAML real, 49 frontmatters (31 skills, 17 agentes, 1 regra com frontmatter), links locais nos guias e `git diff --check`: PASS.
- Limites anteriores preservados; teste real de CLI e capacidades externas continua pendente. Nenhuma instalação externa, publicação remota ou alteração do FilasOff. Ver FINAL-AUDIT e WORKSPACE.
