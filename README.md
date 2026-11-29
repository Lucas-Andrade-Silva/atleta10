# Atleta10

O jogo que acontece fora da tela. Salta. Evolui. Aparece.

App de desafios de vôlei e basquete para o Hack Brasil 2026, trilha Saúde & bem-estar: trilhas de exercícios com progressão, ranking por ligas e grupos de amigos, e motor de medição por visão computacional em validação.

## Executar localmente

Node 22+, npm. Na raiz:

```bash
npm install
npm test
npm run typecheck
npm run build
npm run dev
```

Abra http://localhost:3000. Sem credenciais a API de demo roda em modo local (sem persistência remota).

## Estrutura

```
src/            App Next.js (rotas, componentes, motor JS em src/engine/, lib)
public/         Marca e imagens de categorias
docs/           Documentação técnica: protocols/, research/, validation/, decisions/
supabase/       Schema, hardening e migrations do banco dedicado
tests/          unit (node --test), integration, e2e (Playwright), database (SQL)
scripts/        Geradores auxiliares (ex.: SQL da progressão)
benchmarks/     Runner do benchmark sintético de salto
pessoal/        Documentos internos da equipe: plano, divisão de tarefas e
                decisões (pessoal/decisions/), mais pessoal/legacy/ com os
                engines experimentais em Python (não usados pelo app)
```

## Fluxo demonstrável

Início → onboarding → Treinos → exercício → resultado → Ranking / Evolução / Perfil. O replay da demo usa landmarks gerados matematicamente e o motor compartilhado calcula a métrica na API — sem inferência de vídeo na demo principal. Caso inválido (ex.: pés cortados) não recebe marca. O botão "Iniciar" dos exercícios mostra "em breve" até o sistema de vídeo existir. Nunca enviar score do cliente: a API recalcula fixtures conhecidas.

## Câmera e captura privada

Em ambiente privado protegido ou localhost, defina `ENABLE_PRIVATE_CAPTURE=true` em `.env.local`. Captura exige confirmação adulta; MediaPipe Lite processa o vídeo localmente, sem upload de pixels. Experimental e não homologada em aparelho real.

## Supabase e Vercel

Veja [supabase/README.md](supabase/README.md) e `.env.example`. Sem env, a API usa persistência local; com env e schema aplicado, sessão usa cookie HttpOnly e persistência idempotente. Nunca expor service role. No Vercel, usar Node 22+ e não promover sem build, testes e licenças aprovados.

## Documentação

- Técnica: [docs/](docs/) — protocolos, pesquisa de CV, validação e decisões do produto.
- Interna da equipe: [pessoal/](pessoal/) — plano mestre, projeto completo, design, divisão de tarefas e legacy.

## Status e limitações

Projeto em desenvolvimento para hackathon. Sem benchmark empírico com atletas reais, sem medição por vídeo homologada, sem deploy público de produção. Ver [registro de decisões](pessoal/decisions/) e [docs/validation/](docs/validation/).

## Dependências e atribuições

Next.js, React e MediaPipe são projetos externos. Inventário de terceiros em [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Engines experimentais em Python ficam em `pessoal/legacy/` e não são dependência do app.
