# Roteiro do vídeo de submissão — Atleta10 (Hack Brasil 2026)

**Limite do edital:** 3 minutos no máximo, vídeo acessível sem login (Regulamento §7.1–2, conferido em `pessoal/claims-and-pitch.md` e Plano Mestre §11). Prazo de submissão: 30/11/2026 às 23h59 BRT.
**Meta de duração:** 2:50 (10 s de margem). Publicar como "não listado" no YouTube ou equivalente, sem exigir login.

**Estratégia:** abrir na quadra, com gente, som de bola e energia. Depois cortar para o produto real e ficar nele a maior parte do tempo. A banca avalia 4 critérios com o mesmo peso, e o desempate é execução e impacto, então a demo funcionando tem de dominar o vídeo.

---

## Cena 1 — Quadra (0:00–0:20) · GANCHO
**Imagem:** câmera baixa, quadra vazia, som de bola quicando. Um integrante entra e quica a bola. Corte seco para um salto de bandeja ou arremesso em câmera lenta. Um segundo integrante olha o celular, que está apoiado no chão.
**Locução (voz firme, sem pressa):**
> "Toda quadra tem a mesma cena: alguém treina sozinho e ninguém sabe se melhorou. Em 2019, 40,3% dos adultos brasileiros eram insuficientemente ativos (IBGE, PNS). Falta motivo para voltar amanhã."

**Texto na tela:** fonte e ano (IBGE PNS 2019). Sem outro número.

## Cena 2 — A ideia (0:20–0:35)
**Imagem:** o logo Atleta10 em lima entra sobre a quadra. Corte para a tela de boas-vindas do app, no celular em mãos.
**Locução:**
> "Esse é o Atleta10. Desafios de vôlei e basquete no celular, no seu ritmo, com nota, moeda e ranking entre amigos. O jogo que acontece fora da tela."

## Cena 3 — Demo: da missão à nota (0:35–1:25) · NÚCLEO
**Imagem:** gravação de tela do app real (https://atleta10.vercel.app), dentro de um celular. Intercalar com 2 ou 3 planos curtos de quadra para dar ritmo. Fluxo:
1. Home com a missão do dia. Toque em uma trilha (ex.: Impulsão).
2. Níveis da trilha: o 1 é livre e o seguinte está travado pela nota mínima.
3. Exercício com vídeo de referência. Toque em tentar.
4. Câmera em tela cheia com o molde de posição, os checks e o Rafa, o treinador por voz, orientando.
5. Resultado: nota, moedas, marca calculada.
**Locução:**
> "Cada trilha tem níveis e só avança com nota mínima. Antes de saltar, a câmera confere o enquadramento, e o Rafa, nosso treinador por voz, guia você em frases curtas. O resultado vem com nota e moedas. E a conta não é confiada ao celular: a API recalcula a métrica, e um score forjado é rejeitado."

> ⚠️ **Honestidade (regra do plano):** na demo pública a medição usa replay sintético com landmarks gerados e cálculo real na API (§6.9). Dizer isso em uma frase ("nesta demo, o movimento é sintético; o cálculo é real"). Mostrar a captura por câmera só como experimental. Ver aviso final.

## Cena 4 — Rejeição e qualidade (1:25–1:40)
**Imagem:** tentativa inválida (pés cortados) e a tela dizendo que não gerou marca.
**Locução:**
> "Quando o vídeo não permite medir direito, o app não inventa número. Prefere dizer que a tentativa não valeu."

## Cena 5 — Social: ranking, 1X1 e colecionáveis (1:40–2:10)
**Imagem:** ranking da liga, abrir o card de duelo 1X1 com um amigo, grupo por código de 6 caracteres, aba Colecionáveis com compra e item equipado. Corte rápido para dois integrantes na quadra olhando o celular e rindo.
**Locução:**
> "Ligas de até 20 pessoas, grupos privados por código e duelo 1X1 contra um amigo. As moedas compram colecionáveis para o seu perfil. Você volta porque tem alguém para vencer."

## Cena 6 — Por dentro (2:10–2:30)
**Imagem:** diagrama simples e animado (celular → motor de métrica → API → banco). Ao fundo, selos curtos: "Next.js · MediaPipe · Supabase · RLS".
**Locução:**
> "Por dentro: MediaPipe roda local, sem enviar pixels ao servidor. A progressão é travada no banco por trigger, e testes cobrem unidade, navegador e banco. A medição por vídeo ainda está em validação: medimos o erro em salto sintético, e isso não é precisão real em atletas."

## Cena 7 — Impacto e próximo passo (2:30–2:43)
**Imagem:** equipe na quadra, em plano aberto.
**Locução:**
> "Nosso próximo passo é validar com atletas amadores e treinadores. A hipótese é que técnicos e atléticas usem o Atleta10 para acompanhar a evolução do grupo."

(Negócio só como hipótese. Sem receita, parceria ou impacto clínico comprovado.)

## Cena 8 — Fechamento (2:43–2:50)
**Imagem:** volta à quadra. O integrante lança a bola, que cai na cesta. Corte seco para o logo e o link.
**Locução:**
> "Atleta10. Todo movimento conta."
**Texto na tela:** `atleta10.vercel.app` + nome do time.

---

## Tabela de tempo

| Cena | Tempo | Duração |
|---|---|---|
| 1 Quadra | 0:00–0:20 | 20 s |
| 2 Ideia | 0:20–0:35 | 15 s |
| 3 Demo | 0:35–1:25 | 50 s |
| 4 Rejeição | 1:25–1:40 | 15 s |
| 5 Social | 1:40–2:10 | 30 s |
| 6 Por dentro | 2:10–2:30 | 20 s |
| 7 Impacto | 2:30–2:43 | 13 s |
| 8 Fechamento | 2:43–2:50 | 7 s |

## Dicas de gravação na quadra
- Grave a locução à parte, em local silencioso, e ponha por cima. O eco da quadra estraga a voz.
- Capte o som ambiente (bola, tênis no piso) separado para usar como cama sonora sob a locução.
- Celular na horizontal para as cenas de quadra e vertical (moldura de celular) para as telas do app, mantendo 16:9 no vídeo final.
- Grave a tela do app em 1080p, sem notificações, com a conta de demonstração já logada.
- Legendas em português. Muita gente assiste sem som.
- Ensaie com cronômetro e corte o que passar de 2:50.

## Pontos de atenção (regulamento)
1. **Dados sintéticos (§6.9):** o vídeo e a demo de saúde devem usar conteúdo sintético. Não exiba vídeo de pessoa real saltando sendo medida pelo app, nem números de saúde de gente real. As imagens de quadra da cena 1, 5, 7 e 8 são só ambientação. Não as apresente como medição. Confirme isso com a organização (a consulta PD02 está pronta e ainda não foi enviada).
2. **Cenas 3 e 6:** não diga que a medição por câmera está homologada. O README e o plano a tratam como experimental e privada.
3. **Rafa (voz):** só mostre se estiver funcionando no ambiente publicado. Se a quota de voz acabar na hora de gravar, corte a fala do Rafa e mantenha os checks visuais.
4. **Direitos de terceiros (§6.5):** use música livre ou nenhuma. Autorização por escrito dos integrantes que aparecem na quadra.
5. Não afirme "sem concorrentes" nem impacto clínico.
