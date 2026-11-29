<div align="center">

<img src="public/brand/icon-lime-192.png" alt="Atleta10" width="76" height="76">

# Atleta10

### O jogo que acontece fora da tela. Salta. Evolui. Aparece.

**App de desafios de vôlei e basquete** — trilhas de exercícios com progressão por nota, moedas, ligas de ranking e grupos de amigos, com motor de medição por visão computacional em validação. Projeto do **Hack Brasil 2026**, trilha Saúde & bem-estar.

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
  <a href="https://hackasesporte.vercel.app"><strong>Demo ao vivo</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="#quick-start"><strong>Quick Start</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="docs/"><strong>Docs</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="pessoal/"><strong>Docs internos</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://github.com/Lucas-Andrade-Silva/atleta10/issues"><strong>Issues</strong></a>
</p>

</div>

---

## Overview

Cadastro com onboarding guiado → trilhas de exercícios por grupo muscular/técnico → vídeo de referência → tentativa → resultado com moedas → ranking por liga ou grupo de amigos → evolução no perfil.

![atleta10 — o app por fora; motor, dados & privacidade por dentro](docs/images/atleta10-features.svg)

- **19 exercícios em 8 grupos** (vôlei e basquete): cada um com nota mínima, 3 tentativas por dia, moedas de recompensa e marca de referência interna.
- **Progressão travada no banco**: o nível 1 de cada trilha está sempre livre; os seguintes exigem nota mínima no anterior — validado por trigger, não só no cliente.
- **Ranking sem estranhos**: ligas de até 20 pessoas por divisão de moedas, e grupos privados por código de 6 caracteres. Nome, foto e moedas de terceiros só saem pelas funções de ranking.
- **A API recalcula, nunca confia**: score enviado pelo cliente é rejeitado; a métrica sai do motor compartilhado no servidor.

## Aplicação

<div align="center">
<table>
<tr>
  <td><img src="docs/images/screens/01-boas-vindas.webp" width="190" alt="Boas-vindas"><br><sub><b>Boas-vindas</b></sub></td>
  <td><img src="docs/images/screens/02-onboarding.webp" width="190" alt="Onboarding"><br><sub><b>Onboarding (1/7)</b></sub></td>
  <td><img src="docs/images/screens/05-home.webp" width="190" alt="Home"><br><sub><b>Home + missão do dia</b></sub></td>
  <td><img src="docs/images/screens/06-trilha-impulsao.webp" width="190" alt="Trilha"><br><sub><b>Trilha com níveis</b></sub></td>
</tr>
<tr>
  <td><img src="docs/images/screens/07-exercicio-bloqueio.webp" width="190" alt="Exercício"><br><sub><b>Exercício + clipe</b></sub></td>
  <td><img src="docs/images/screens/08-ranking.webp" width="190" alt="Ranking"><br><sub><b>Liga de ranking</b></sub></td>
  <td><img src="docs/images/screens/09-evolucao.webp" width="190" alt="Evolução"><br><sub><b>Evolução</b></sub></td>
  <td><img src="docs/images/screens/10-perfil.webp" width="190" alt="Perfil"><br><sub><b>Perfil + habilidades</b></sub></td>
</tr>
</table>
</div>

<details>
<summary><strong>Mais telas</strong> — posição no onboarding, entrar e personagens fictícios das trilhas</summary>
<br>
<div align="center">
<table>
<tr>
  <td><img src="docs/images/screens/03-onboarding-posicao.webp" width="190" alt="Posição"><br><sub><b>Escolha de posição</b></sub></td>
  <td><img src="docs/images/screens/04-entrar.webp" width="190" alt="Entrar"><br><sub><b>Entrar</b></sub></td>
  <td><img src="docs/images/screens/11-dev-personagens.webp" width="190" alt="Personagens"><br><sub><b>Lendas 2D das trilhas</b></sub></td>
</tr>
</table>
</div>
</details>

## Quick start

Node 22+, npm. Na raiz:

```bash
npm install
npm test        # 47 testes unitários (node --test)
npm run typecheck
npm run build
npm run dev     # http://localhost:3000
```

Sem variáveis de ambiente, a API de demo roda em **modo local** (sem persistência remota). Com `NEXT_PUBLIC_SUPABASE_URL`/`ANON_KEY` + `SUPABASE_URL`/`SERVICE_ROLE_KEY` no projeto dedicado, sessões usam cookie HttpOnly e persistência idempotente — veja [`.env.example`](.env.example) e [`supabase/README.md`](supabase/README.md).

## Estrutura

```
src/            App Next.js (rotas, componentes, motor JS em src/engine/, lib)
public/         Marca e imagens de categorias
docs/           Documentação técnica: protocols/, research/, validation/, decisions/, images/
supabase/       Schema, hardening e migrations do banco dedicado
tests/          unit (node --test), integration, e2e (Playwright), database (SQL)
scripts/        Geradores auxiliares (ex.: SQL da progressão)
benchmarks/     Runner do benchmark sintético de salto
pessoal/        Documentos internos: plano, divisão de tarefas e decisões
                (pessoal/decisions/) + pessoal/legacy/ com os engines
                experimentais em Python (não usados pelo app)
```

## Fluxo demonstrável

O replay da demo usa landmarks gerados matematicamente e o motor compartilhado calcula a métrica na API — **sem inferência de vídeo na demo principal**. Caso inválido (ex.: pés cortados) não recebe marca. O botão "Iniciar" dos exercícios mostra "em breve" até o sistema de vídeo existir.

Captura real por câmera existe em modo **experimental e privado** (`ENABLE_PRIVATE_CAPTURE=true`, só localhost/preview protegido): MediaPipe Lite processa localmente, sem upload de pixels. Não homologada em aparelho real.

## CI e qualidade

| Workflow | O que cobre |
|---|---|
| `ci.yml` | testes unitários, benchmark sintético, typecheck, build, smoke da API e páginas |
| `browser-qa.yml` | Playwright em Chromium desktop + emulação Pixel 7 |
| `database-qa.yml` | schema, hardening e migrations (incluindo rename idempotente) em Postgres 17 descartável: RLS, grants, idempotência, isolamento entre contas e trava de progressão |

## Documentação

- Técnica: [`docs/`](docs/) — protocolo de salto, pesquisa de modelos de CV, validação e decisões do produto.
- Interna da equipe: [`pessoal/`](pessoal/) — plano mestre, projeto completo, design, divisão de tarefas e `legacy/` com os engines de pesquisa.
- Banco: [`supabase/README.md`](supabase/README.md) — estado aplicado no projeto dedicado e exceções conhecidas.

## Status e limitações

Projeto de hackathon em desenvolvimento. Sem benchmark empírico com atletas reais, medição por vídeo não homologada, sem entrevistas de validação. O que existe, está testado; o que está pendente, está documentado — ver [`pessoal/decisions/`](pessoal/decisions/) e [`docs/validation/`](docs/validation/).

## Dependências e atribuições

Next.js, React, MediaPipe e Supabase são projetos externos. Inventário completo de terceiros em [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
