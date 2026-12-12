<div align="center">

<img src="public/brand/icon-lime-192.png" alt="Atleta10" width="76" height="76">

# Atleta10

### O jogo que acontece fora da tela. Salta. Evolui. Aparece.

**App gratuito de treino de vôlei e basquete** para atletas amadores que treinam sozinhos: trilhas de exercícios com vídeo de referência, guia de câmera no celular e ranking em ligas pequenas ou grupos de amigos. A análise de movimento por câmera é experimental: mostra uma nota de treino que fica só no aparelho e ainda não gera nota oficial, moedas nem ranking. Projeto do **Hack Brasil 2026**, trilha Saúde & bem-estar.

<br>

<p>
  <a href="https://github.com/Lucas-Andrade-Silva/atleta10/actions/workflows/ci.yml"><img src="https://github.com/Lucas-Andrade-Silva/atleta10/actions/workflows/ci.yml/badge.svg" alt="CI" height="20"></a>&nbsp;
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js&style=flat-square" alt="Next.js 16" height="20">&nbsp;
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black&style=flat-square" alt="React 19" height="20">&nbsp;
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&style=flat-square" alt="TypeScript" height="20">&nbsp;
  <img src="https://img.shields.io/badge/Node-%E2%89%A522-339933?logo=node.js&style=flat-square" alt="Node 22+" height="20">&nbsp;
  <img src="https://img.shields.io/badge/Supabase-Postgres%2017-3ECF8E?logo=supabase&style=flat-square" alt="Supabase" height="20">&nbsp;
  <img src="https://img.shields.io/badge/Hack%20Brasil-2026-CFF500?style=flat-square" alt="Hack Brasil 2026" height="20">
</p>

<br>

<p>
  <a href="https://atleta10-app.vercel.app"><strong>Demo ao vivo</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="#quick-start"><strong>Quick Start</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="docs/documentacao.md"><strong>Documentação</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://github.com/Lucas-Andrade-Silva/atleta10/issues"><strong>Issues</strong></a>
</p>

</div>

---

## Overview

Cadastro com onboarding guiado → trilhas de exercícios por grupo muscular/técnico → vídeo de referência → gravação com guia de câmera → ranking por liga ou grupo de amigos → evolução no perfil. A gravação mostra uma nota experimental de treino, guardada só no aparelho, que pode liberar níveis de prática. Ela ainda não gera nota oficial, moedas nem ranking, porque a medição por vídeo está em validação.

![atleta10 — o app por fora; motor, dados & privacidade por dentro](docs/images/atleta10-features.svg)

- **106 exercícios em 22 trilhas** (vôlei e basquete): a maioria com nota mínima, limite de 3 tentativas por dia e marca de referência interna; 3 são treinos guiados, sem nota.
- **Economia de moedas preparada, ganho desativado**: saldo e loja existem no app, mas nenhum exercício concede moedas enquanto a medição por vídeo é validada.
- **Progressão travada no banco**: o nível 1 de cada trilha está sempre livre; os seguintes exigem nota mínima no anterior — validado por trigger, não só no cliente.
- **Ranking sem estranhos**: ligas de até 20 pessoas por divisão, e grupos privados por código de 6 caracteres. Nome, moedas e endereço da foto de terceiros só saem pelas funções de ranking (as fotos ficam em bucket de leitura pública).
- **A API de demo recalcula, nunca confia**: na rota de demonstração, score ou landmarks enviados pelo cliente são rejeitados; o servidor gera o salto sintético e calcula a métrica com o motor compartilhado. A captura real é processada no aparelho e ainda é experimental.

## Aplicação

<div align="center">
<table>
<tr>
  <td><img src="docs/images/screens/05-home.webp" width="210" alt="Home"><br><sub><b>Home + missão do dia</b></sub></td>
  <td><img src="docs/images/screens/06-trilha-impulsao.webp" width="210" alt="Trilha"><br><sub><b>Trilha com níveis</b></sub></td>
  <td><img src="docs/images/screens/07-exercicio-bloqueio.webp" width="210" alt="Exercício"><br><sub><b>Exercício + clipe</b></sub></td>
</tr>
<tr>
  <td><img src="docs/images/screens/08-ranking.webp" width="210" alt="Ranking"><br><sub><b>Liga de ranking</b></sub></td>
  <td><img src="docs/images/screens/09-evolucao.webp" width="210" alt="Evolução"><br><sub><b>Evolução</b></sub></td>
  <td><img src="docs/images/screens/10-perfil.webp" width="210" alt="Perfil"><br><sub><b>Perfil + habilidades</b></sub></td>
</tr>
</table>
</div>

## Quick start

Node 22.15+ na série 22 ou Node 24, npm. Na raiz:

```bash
npm ci              # instala exatamente o package-lock.json
npm test            # suíte unitária (node --test tests/unit/*.test.mjs)
npm run typecheck
npm run build
npm run dev         # http://localhost:3000
```

Suítes adicionais, as mesmas usadas pelos workflows em `.github/workflows/`:

```bash
node benchmarks/synthetic-jump.mjs        # benchmark sintético de salto (ci.yml)
# Playwright não é dependência do projeto; o browser-qa.yml o instala sem salvar no lock:
npm install --no-save --package-lock=false @playwright/test@1.56.1
npx playwright install chromium
npm run build && npx playwright test --config tests/e2e/playwright.config.ts
# Banco: as suítes de tests/database/, na mesma ordem do database-qa.yml, contra um PostgreSQL 17 descartável (exige psql)
DATABASE_URL=postgres://postgres:senha@localhost:5432/postgres npm run test:db
```

Sem variáveis de ambiente, a API de demo roda em **modo local** (sem persistência remota). Com `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY` (login) e `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` (somente servidor) no projeto dedicado, sessões usam cookie HttpOnly e persistência idempotente — veja [`.env.example`](.env.example) e [`supabase/README.md`](supabase/README.md). A lista completa de variáveis está na seção 5.10 da [documentação](docs/documentacao.md).

## Variáveis de ambiente

Nenhuma variável é obrigatória para instalar, rodar npm test e fazer o build. Sem elas, o site público, o catálogo e os treinos guiados funcionam, o cadastro e o login mostram um aviso pedindo a configuração do Supabase e a voz natural fica desligada, com o treino usando a voz do próprio aparelho e as legendas. A tabela lista cada variável lida pelo código, onde ela é lida e o que acontece sem ela. Os valores reais ficam só na Vercel e nunca no repositório; o arquivo .env.example traz os nomes vazios.

| Variável | Onde é lida | Sem ela |
|---|---|---|
| NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY | src/lib/supabase.ts, rotas de voz e next.config.mjs | o app roda sem login, ranking e perfil, com aviso na tela, e a política de conteúdo libera o domínio geral do Supabase |
| SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY, só no servidor | src/lib/demo-store.ts e rotas de voz | a rota /api/demo roda em modo local, sem persistência, e definir só uma das duas gera o erro INCOMPLETE_DATABASE_CONFIG; sem a chave de serviço, as rotas de voz respondem VOICE_NOT_CONFIGURED |
| VOICE_REALTIME_ENABLED, OPENAI_API_KEY e OPENAI_REALTIME_MODEL | src/app/api/voice/session/route.ts | a voz pela OpenAI responde VOICE_DISABLED; o modelo padrão é gpt-realtime-2.1 |
| NEXT_PUBLIC_VOICE_PROVIDER | src/hooks/use-voice-coach.ts | usa a OpenAI; com eleven, usa a ElevenLabs |
| VOICE_ELEVENLABS_ENABLED, ELEVENLABS_API_KEY e ELEVENLABS_AGENT_ID | src/app/api/voice/eleven/route.ts e src/engine/voice | a voz pela ElevenLabs responde ELEVEN_NOT_CONFIGURED |
| ELEVENLABS_VOICE_ID | src/engine/voice/eleven-config.mjs e scripts/create-eleven-agent.mjs | opcional no app: se definida, a voz do agente precisa ser essa; obrigatória para o script que cria o agente |
| VOICE_DEMO_LOCAL_ENABLED | scripts/check-eleven-env.mjs, pela função de src/engine/voice/eleven-env.mjs | o script de checagem local marca a demonstração como pendente; não muda o app |
| ANDROID_APK_VERSION | src/app/download/page.tsx | a página de download não oferece o APK |
| ANDROID_CERT_SHA256 | src/app/.well-known/assetlinks.json/route.ts | o assetlinks.json sai vazio e o app Android abre como navegador comum |
| VERCEL_GIT_COMMIT_SHA, VERCEL_GIT_COMMIT_REF e VERCEL_ENV, preenchidas pela Vercel | src/app/api/version/route.ts | /api/version mostra o commit nulo e o ambiente local |
| DATABASE_URL, só para testes | scripts/test-db.mjs | npm run test:db não roda |

Em banco novo, aplique primeiro supabase/schema-draft.sql e supabase/demo-hardening.sql e depois as 8 migrations de supabase/migrations, na ordem do nome (que começa pela data): de 20261128120000_atleta10_app_v2.sql até 20261212150000_activities_check_unlocked_search_path.sql. Não reaplique sobre um banco existente. O supabase/README.md explica a configuração do projeto dedicado.

## Instalar no celular

Acesse [/download](https://atleta10-app.vercel.app/download) para as opções de instalação. O Android usa Trusted Web Activity (Bubblewrap) e a mesma aplicação web; o APK assinado depende da configuração de distribuição. Consulte [docs/android.md](docs/android.md).

## Estrutura do repositório

```
src/            App Next.js (rotas, componentes, motor JS em src/engine/, lib)
public/         Marca, imagens de categorias, página offline e service worker
android/        Configuração da Trusted Web Activity (Bubblewrap)
docs/           documentacao.md (documentação geral), images/ e research/cv-benchmark/ (scripts da pesquisa)
supabase/       Schema, hardening e migrations do banco dedicado
tests/          unit (node --test), integration, e2e (Playwright), database (SQL)
scripts/        Geradores auxiliares (ex.: SQL da progressão) e checagem da associação Android
benchmarks/     Runner do benchmark sintético de salto
```

O produto está em src, public, android, supabase, tests, benchmarks e nos scripts do app. O restante registra o processo de engenharia da equipe na final do Hack Brasil e não é usado pelo app nem pelo build: .engineering guarda o plano, as tarefas, as evidências e as decisões; .claude, AGENTS.md e CLAUDE.md guardam as instruções e os agentes usados no desenvolvimento assistido; BRIEF.md resume o desafio; docs/COMPETITION-*.md, docs/CARD-240.md, docs/GATES.md, docs/PROMPT-LIBRARY.md e scripts/kit.py fazem parte do mesmo kit, e o workflow kit-checks.yml confere esse processo. Nenhum desses arquivos tem segredo ou dado pessoal.

## Mapa da arquitetura

O diagrama mostra como as partes se ligam. O celular roda o app Next.js e analisa o vídeo no próprio aparelho; o Supabase guarda contas, ligas, grupos e colecionáveis com segurança por linha; as rotas de servidor cuidam da voz, da demonstração para testes e da versão publicada; e os testes do CI cobrem o motor, o banco e as páginas.

```mermaid
flowchart LR
  subgraph Celular["Celular do atleta (navegador ou app Android)"]
    UI["App Next.js<br/>src/app, src/components"]
    Pose["Motor de pose no aparelho<br/>src/engine/pose, src/engine/protocols<br/>MediaPipe"]
    Hist["Histórico de treino local<br/>src/lib/training-history.ts"]
    UI -->|vídeo da câmera| Pose --> Hist
  end
  subgraph Servidor["Servidor Next.js na Vercel"]
    Voz["/api/voice/session e /api/voice/eleven"]
    Demo["/api/demo<br/>salto sintético para testes"]
    Ver["/api/version<br/>commit publicado"]
  end
  DB[("Supabase Postgres<br/>RLS, RPCs e migrations<br/>supabase/migrations")]
  IA["OpenAI Realtime ou ElevenLabs"]
  UI -->|login, ligas, grupos, colecionáveis| DB
  UI --> Voz
  Voz -->|cota diária| DB
  Voz --> IA
  Demo --> DB
  UI --> Ver
  CI["GitHub Actions<br/>tests/unit, tests/database, tests/e2e"] -.-> Pose
  CI -.-> DB
  CI -.-> Demo
```

| Caminho | Papel |
|---|---|
| `src/app/` | Rotas Next.js (App Router): `bem-vindo`, `entrar`, `cadastro`, `onboarding`, `treinos`, `exercicio`, `gravar`, `ranking`, `evolucao`, `perfil`, `download`, `dev`; APIs em `src/app/api/demo` e `src/app/api/voice` |
| `src/components/` | Guia de câmera (`camera-guide.tsx`), captura, clipes de referência, voz e UI compartilhada |
| `src/engine/` | Motor JS: `pose` (MediaPipe no aparelho), `protocols` (protocolos experimentais), `replay`, `voice` |
| `src/lib/` | Catálogo de exercícios, cliente Supabase, autenticação, checagens de câmera, onboarding, histórico |
| `supabase/migrations/` | Migrations do banco (perfis, atividades, ligas, grupos, progressão, colecionáveis, quota de voz) com RLS |
| `tests/unit/` | Testes unitários (`node --test`) |
| `tests/integration/` | Teste da API de demo |
| `tests/e2e/`, `tests/flow/` | Playwright (páginas públicas e fluxo autenticado com fixture sintética) |
| `tests/database/` | Testes SQL de schema, RLS, grants e progressão |

## Site ao vivo × código

O site em [atleta10-app.vercel.app](https://atleta10-app.vercel.app) é o build deste repositório. O endereço [atleta10-app.vercel.app/api/version](https://atleta10-app.vercel.app/api/version) mostra o commit que gerou o deploy em produção, para conferir que ele corresponde a este repositório. Rotas públicas, acessíveis sem login: `/` (para quem não entrou, a raiz mostra a apresentação pública), `/bem-vindo`, `/entrar`, `/cadastro`, `/onboarding` e `/download`. As demais rotas (`/treinos`, `/exercicio`, `/gravar`, `/ranking`, `/evolucao`, `/perfil`) exigem sessão. O que o site promete segue o que o código faz: guia de câmera ao vivo, análise de movimento experimental e local (o vídeo não sai do aparelho), ligas de até 20 pessoas e grupos privados por código, economia de moedas sem ganho ativo e treinador por voz experimental, apenas para adultos.

## Fluxo demonstrável

O botão "Iniciar" dos exercícios abre a gravação com o guia de câmera, que confere ao vivo nível do celular, enquadramento e alvos marcados; o vídeo fica só no aparelho e 21 dos 106 exercícios podem gerar nota experimental de treino, guardada no aparelho, sem efeito na nota oficial, nas moedas ou no ranking. A rota `/api/demo` continua disponível para os testes automáticos: ela gera landmarks matematicamente e calcula a métrica no servidor, e caso inválido (ex.: pés cortados) não recebe marca. Não há mais tela pública de demo.

O MediaPipe processa o vídeo no aparelho e precisa de rede para baixar modelos e arquivos de execução. Os outros 85 exercícios ficam sem nota. A detecção de bola não confirma acertos. Consulte o [guia de validação da câmera](docs/validacao-camera.md) para reproduzir o teste com WebM e MediaPipe no Chromium, conferir a cobertura por exercício e comparar saltos com referências independentes. A precisão com atletas permanece sem validação.

## CI e qualidade

| Workflow | O que cobre |
|---|---|
| `ci.yml` | `npm ci`, testes unitários, benchmark sintético, typecheck, build, smoke da API e páginas |
| `browser-qa.yml` | Playwright em Chromium desktop + emulação Pixel 7 |
| `database-qa.yml` | schema, hardening e migrations (incluindo rename idempotente) em Postgres 17 descartável: RLS, grants, idempotência, isolamento entre contas e trava de progressão |
| `android-release.yml` | acionado manualmente na `main`: gera APK e AAB assinados com Bubblewrap e, quando autorizado, publica a release com checksums |

## Documentação

A documentação completa do projeto está em **[`docs/documentacao.md`](docs/documentacao.md)**, o documento central do Atleta10. Ela reúne contexto e problema, objetivos e justificativa, metodologia e histórico de decisões, modelo de negócios e personas, jornada e telas, requisitos e regras de negócio, arquitetura, motor de medição, banco de dados, API, privacidade e LGPD, como rodar o projeto, testes e validação, resultados, próximos passos, referências, anexos e a declaração do uso de IA.

- Geral: [`docs/documentacao.md`](docs/documentacao.md) — documento central, descrito acima.
- Banco: [`supabase/README.md`](supabase/README.md) — estado aplicado no projeto dedicado e exceções conhecidas.

## Status e limitações

Projeto de hackathon em desenvolvimento. Sem benchmark empírico com atletas reais, medição por vídeo não homologada, sem entrevistas de validação. O que existe, está testado; o que está pendente, está documentado — ver as seções 6.4 e 7 de [`docs/documentacao.md`](docs/documentacao.md).

## Dependências e atribuições

O código do Atleta10 está sob a licença MIT, no arquivo [LICENSE](LICENSE). Next.js, React, MediaPipe e Supabase são projetos externos. Inventário completo de terceiros em [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

## Treinador por voz e análise de treinos

Veja [docs/recuperacao-voz-metricas.md](docs/recuperacao-voz-metricas.md) para configuração dos provedores, quotas e critérios de homologação. Voz natural requer credenciais, migrações e consentimento; a orientação local funciona sem chamadas pagas. A análise usa vídeo local e não foi homologada fisicamente.

## Desenvolvimento da final — 12/12/2026
Kit de engenharia autorizado, importado como arquivos sem histórico Git de origem. Consulte [roteiro de 240 minutos](docs/COMPETITION-DAY.md), [prompts](docs/PROMPT-LIBRARY.md), [modelos](docs/MODEL-ROUTING.md) e [fluxo Git](docs/GIT-WORKFLOW.md). Código e stack existentes preservados. PRs de desenvolvimento exclusivamente para dev; main estável.

Origem: [Competition Engineering 0ad2ced](https://github.com/pablo-marchina/competition-engineering/tree/0ad2ced9a2dc4413136112ca3175b699b05f37e9). [Referência original](docs/COMPETITION-ENGINEERING.md).

Para trabalho interno da final, comece pela [central de competição](.engineering/README.md) e [rubrica](.engineering/RUBRIC.md). Site, código e pitch são avaliados em três blocos iguais; toda mudança deve ter evidência real e preservar a aplicação existente.
