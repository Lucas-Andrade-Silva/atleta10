# Atleta10 — pitch deck v1 (roteiro texto, slide a slide)

Gerado do mesmo conteúdo de `atleta10-pitch.pptx` e `atleta10-pitch.pdf`. Fontes detalhadas em `docs/documentacao.md`.

## Slide 1 — Atleta10

Atleta10 é um app gratuito de treino de vôlei e basquete para atletas amadores que treinam sozinhos: trilhas de exercícios com vídeo de referência, guia de câmera no celular e ranking em ligas pequenas ou grupos de amigos.

No ar em atleta10.vercel.app (PWA) e app Android 1.0.0

Equipe FilasOff · Hack Brasil 2026

_Imagem: Tela inicial real do Atleta10 com a missão do dia e as trilhas de treino_

## Slide 2 — Quem treina vôlei ou basquete sozinho não tem como medir a evolução nem ser visto sem pagar caro

3,5 mi

pessoas deixaram de jogar vôlei, basquete ou handebol (84,4% mulheres).

Sem acompanhamento nem medida, muita gente desiste no caminho.

Sozinho

Em quadras públicas, atléticas e times de amigos, o treino acontece sem treinador por perto.

Sem forma simples de medir a própria evolução, continuar depende só da disciplina.

R$ 8–10 mil

taxa única que agências cobram para buscar bolsa esportiva no exterior (cerca de 3 mil bolsas em 2018).

Peneiras presenciais exigem viagem e dinheiro.

Fontes: IBGE, Práticas de esporte e atividade física 2015 (PNAD), 2017; IstoÉ, 31 mar. 2019, citando a associação das agências de intercâmbio.

## Slide 3 — Começamos pelo atleta amador adulto que treina sozinho, com apenas um celular

Público no Brasil, 15 anos ou mais

38,8 mi

praticavam algum esporte

≈ 1,1 mi

jogavam vôlei, basquete ou handebol (2,9%)

8,8%

dos esportistas de 15 a 17 anos jogam essas modalidades: 3x a média

57%

dos praticantes dessas modalidades são mulheres

Agora: amador 18+

Treina por conta própria, quer evoluir e comparar-se com gente do mesmo nível. Usa o app grátis.

Depois: atleta que quer carreira ou bolsa

Precisa de vitrine padronizada. Possível assinante Pro (hipótese).

Depois: recrutador e jovens de 15 a 17

Clubes, universidades e agências; menores só com autorização dos responsáveis.

Fonte: IBGE, Práticas de esporte e atividade física 2015 (PNAD), 2017. ≈ 1,1 mi = 38,8 mi × 2,9%. Hoje o cadastro exige 18 anos.

## Slide 4 — O app já guia o atleta da missão do dia até o exercício com vídeo de referência

Hoje: treino guiado, guia de câmera e ligas. Medição oficial: após validação (slide 10).

1. Missão do dia

2. Trilha por níveis

3. Exercício guiado

106

exercícios de vôlei e basquete

22

trilhas por fundamento

≤ 20

pessoas por liga, ou grupo privado de amigos por código

Telas reais do app publicado (conta de demonstração). As moedas exibidas ainda não são creditadas pelo uso: ganho desativado até validar a medição.

_Imagem: Tela real do Atleta10: 1. Missão do dia_

_Imagem: Tela real do Atleta10: 2. Trilha por níveis_

_Imagem: Tela real do Atleta10: 3. Exercício guiado_

## Slide 5 — A câmera orienta o treino no próprio celular, e o vídeo nunca sai do aparelho

1

Guia de câmera ao vivo

Nível do celular, enquadramento do corpo e alvos na tela antes de gravar.

2

Análise de pose no aparelho

EXPERIMENTAL: ainda não gera nota oficial, moedas nem ranking.

3

Resposta explicada

Cada tentativa sai como experimental, parcial ou recusada, com os avisos que explicam o motivo.

Privacidade e segurança

- Vídeo processado e mantido só no celular
- Regras de acesso por linha (RLS) em todas as tabelas do banco
- Ranking sem estranhos: ligas pequenas e grupos por código
- Treinador por voz experimental, só para adultos
- Funciona como PWA e app Android
Fonte: documentação do produto (regra RN16: o vídeo gravado nunca sai do aparelho) e testes de banco de dados no CI.

## Slide 6 — De 1,1 milhão de praticantes de vôlei, basquete e handebol, miramos 2.200 a 8.800 assinantes em 3 anos

TAM 1,1 mi

SAM 110–220 mil

SOM

2.200–8.800

TAM · plano grátis

38,8 mi esportistas × 2,9% ≈ 1,1 mi praticantes (IBGE). Potencial adicional: 3,5 mi ex-praticantes

SAM · Pro (hipótese)

10% a 20% × 1,1 mi praticantes = 110 a 220 mil que competem e querem carreira ou bolsa → R$ 19,7 a 39,4 mi/ano a R$ 179

SOM · 3 anos (hipótese)

2% a 4% do SAM = 2.200 a 8.800 assinantes Pro → R$ 540 mil a 2,0 mi/ano com Pro, recrutadores e patrocínio

Fonte: IBGE, Práticas de esporte e atividade física 2015 (2017), que agrupa vôlei, basquete e handebol. SAM e SOM são hipóteses: não há número público de atletas federados.

## Slide 7 — Os concorrentes atendem iPhone, times ou analistas; o amador brasileiro de vôlei e basquete ficou de fora

Atleta10

HomeCourt

TryoutPlayers

Scouting4U

Para quem

Amador que treina sozinho

Jogador de basquete

Equipes universitárias dos EUA (vôlei)

Equipes e analistas de basquete

Esportes

Vôlei e basquete

Basquete

Vôlei

Basquete

Aparelho / idioma

Android e navegador, em português

Só iPhone e iPad; sem português na loja BR

Vídeos de treino filmados pela equipe

Plataforma para equipes

Preço

Treino grátis; Pro R$ 19,90/mês (hipótese)

R$ 23,90/mês ou R$ 204,90/ano

Não divulgado

€ 2.000 por temporada (plano de equipe mais simples)

Diferencial: grátis, em Android e navegador, em português, vídeo no celular. Pro R$ 19,90 < HomeCourt R$ 23,90. Defesa futura: rede de atletas e recrutadores.

Fontes: App Store Brasil, HomeCourt (2022) e Global Scout FAQ; Lance!, 27 fev. 2019 (TryoutPlayers); Scouting4U, Basketball analytics pricing. Acesso: 30 nov. 2026.

## Slide 8 — O treino segue grátis; a receita viria do Pro, de recrutadores e de patrocínio, ainda como hipótese

Pro

R$ 19,90/mês ou R$ 179/ano

Abaixo do HomeCourt (R$ 23,90/mês). Atleta que quer carreira é visto por recrutadores verificados.

Recrutadores

Grátis por 12 meses, depois R$ 490/mês

Bem abaixo do Scouting4U (€ 2.000 por temporada). Encontram atletas com dados padronizados.

Patrocínio

Marcas patrocinam campeonatos

Financia as seletivas presenciais, o custo que mais cresce.

Unit economics (hipóteses)

- Receita média: R$ 16,91/mês por assinante
- Margem de contribuição: R$ 10,41/mês
- LTV ≈ R$ 146 (14 meses); CAC até R$ 45; LTV/CAC 3,2
- Equilíbrio: ≈ 2.700 assinantes Pro, ou ≈ 1.750 com 20 recrutadores pagantes
Fontes: plano de negócio (docs/documentacao.md, 3.1.5); App Store BR HomeCourt (2022); Scouting4U pricing. Custo fixo estimado R$ 28 mil/mês. Nada foi testado com clientes; a área profissional ainda não foi construída.

## Slide 9 — O produto está no ar e testado, mas ainda não temos usuários pagantes nem pilotos

106 / 22

exercícios e trilhas publicados no app web e no Android 1.0.0

CI verde

testes automatizados (unidade, integração, navegador, banco) e CI verdes em 12/12/2026

RLS

regras de acesso por linha em todas as tabelas, testadas em Postgres

36 / 36

saltos sintéticos aceitos; erro médio 0,71 cm a 30 fps e 0,04 cm a 60 fps

O que ainda não provamos

- Sem usuários pagantes nem pilotos ainda
- Medição pela câmera real não comparada com referência: segue experimental
- O benchmark usa o mesmo modelo físico do motor: prova consistência do cálculo, não precisão
Fontes: GitHub Actions do repositório (Atleta10 CI, browser QA, database QA); benchmark sintético node benchmarks/synthetic-jump.mjs (dados gerados por computador).

## Slide 10 — Cada etapa só começa quando a anterior estiver provada, a começar pela medição

1. Validar medição

Próximos 90 dias

8 a 12 adultos, 3 a 5 saltos cada, 3 celulares (um Android de entrada). Meta: erro médio ≤ 3 cm a 30 fps.

2. Ativar nota e moedas

Após a meta de medição

Gravação vira nota que libera níveis e moedas. Meta: 1.000 ativos/mês, 25% ativos na 4ª semana.

3. Abrir para recrutadores

Com números verificados

Perfil verificado e Pro. Metas: 15 recrutadores ativos/mês, 30 assinaturas anuais antecipadas.

4. Patrocínio

Até 3 anos

Marcas financiam seletivas. Meta: equilíbrio com ≈ 2.700 assinantes Pro.

Fonte: metas de validação do plano (docs/documentacao.md, seções 3.1.10, 6.4 e 8). São metas, não resultados.

## Slide 11 — Um time de quatro pessoas publicou app web, Android e CI em duas semanas (17–30 nov. 2026)

Pablo Marchina

Plano de desenvolvimento, primeira versão do app, motor de medição do salto e versão Android

Lucas Andrade

Segunda versão do app (trilhas, ranking, guia de câmera), publicação e repositório

Jessica Ferreira Alves

Plano de negócio, públicos, riscos, metas de validação e personas

João Paulo

Documentação geral e comentários que explicam o código

Repositório criado em 17 nov.; app publicado e Android 1.0.0 em 30 nov. 2026. Frentes: medição · interface · servidor e banco · produto e negócio.

Equipe FilasOff. Fonte: docs/documentacao.md, seções 2.1, 2.2 e 7.

## Slide 12 — Pedimos parceiros para validar a medição com atletas reais nos próximos 90 dias

Referência de medição

Acesso a plataforma de força ou vídeo de alta velocidade para comparar o salto medido pelo app.

8 a 12 voluntários adultos

De clubes, atléticas ou universidades, para o teste físico em 3 celulares.

5 a 10 pessoas no teste de uso

Usando o app no próprio celular, sem ajuda, enquanto observamos.

Treinadores e recrutadores

Conversas para validar o lado profissional antes de construí-lo.

Decisão: se o erro médio ficar em até 3 cm a 30 fps (meta do plano), ativamos nota e moedas; senão, ajustamos o método e repetimos. Em troca: resultados agregados e anônimos. atleta10.vercel.app

Plano descrito em docs/documentacao.md, seção 6.4 (protocolo, consentimento e anonimização). Ainda não há parceiros confirmados.

