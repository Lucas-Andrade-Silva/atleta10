# Pareceres recebidos dos avaliadores (registro R5)
Recebido pela equipe e repassado por DEV-1 em 12/12/2026 ~13:03 BRT. **Feedback qualitativo, sem nota numérica; não converter em nota oficial.**
Versão avaliada, quando identificável:
- Pitch: PDF sha256 `1e22318db106…` (= `docs/pitch/atleta10-pitch.pdf` em dev/main, deck v3). Conferido por hash do arquivo baixado.
- Site: https://atleta10.vercel.app. O SHA exato não foi informado. A ausência de JSON-LD e o llms.txt 404 seguem verdadeiros em a1b1796 (medido 13:03).
- Repositório: SHA não informado.

## Pitch — Google Gemini (texto recebido, resumido em itens fiéis)
Fortes: clareza narrativa, identidade visual, honestidade (hipóteses, "em validação", persona ilustrativa, conta demo), MVP publicado com 106 exercícios e testes, medição de voo no aparelho sem upload, recorte vôlei feminino via atléticas/projetos sociais, reconhecimento da falta de conexões no esporte (slide 11).
A melhorar: sem usuários ativos; medição validada só em saltos sintéticos; nenhuma validação com recrutadores; pesquisa de conveniência n=17 (4 e-mails); valor do Atleta Pro indefinido (o grátis já inclui trilhas, medição, ligas); margem R$ 10,41 (custos ~48% não explicados, vídeo é processado no celular), LTV R$ 146 (~14 meses de retenção) e receita de recrutadores sem justificativa; contradição de GTM (agências criticadas como caras no slide 2 e escolhidas como primeiros recrutadores no slide 9; atléticas reúnem quem já está na faculdade); com conversão de 2% e CAC de R$ 45, gasto máximo de R$ 0,90 por ativo gratuito; diferenciação frágil (fórmula conhecida, apps de salto vertical não citados, vídeos do YouTube); cold-start sem solução; PNAD 2015 e inclusão do handebol; teto de R$ 2 mi/ano baixo para venture; B2B não dimensionado; "por que agora" fraco; founder-market fit baixo, papel "Documentação"; **slide 7 com cartões sobrepostos escondendo "Recrutadores: próximo passo", a legenda do eixo e a nota do TryoutPlayers**; datas de nov./dez. 2026 lidas como futuras.

## Pitch — NVIDIA Nemotron-3-ultra (texto recebido)
Fortes: problema real; diferencial técnico (salto por tempo de voo no Android, h = g·t²/8, paper revisado); narrativa referenciada; protótipo no ar, 0,71 cm em saltos sintéticos; beachhead vôlei feminino; pedido específico.
A melhorar: TAM/SAM/SOM com IBGE 2015, sem bottom-up; tração frágil (Google Forms n=17, 1 entrevista, sem retenção); unit economics projetados; recrutadores sem LOIs ou pilotos; time 100% estudantil, sem advisors nem experiência B2B2C; medição sem campo real (iluminação, aparelhos); substitutos gratuitos não analisados (YouTube, Instagram, apps de treino); 8.800 assinantes assume conversão sem evidência de disposição a pagar além de intenção declarada.

## Repositório — Cognition/Devin (texto recebido)
Fortes: estrutura limpa (Next.js, TypeScript, Supabase); documentação em .engineering e docs; APIs com validação de payload, proteção de origem e tratamento de erros; voz e MediaPipe.
A melhorar: configuração e arquivos de agentes internos no repo público; rotas dependem de variáveis de ambiente do Supabase e APIs externas com configuração manual.

## Site — avaliador do site (texto recebido)
Fortes: proposta de valor clara e transparente (106/22, preços, disponível × pré-lançamento × experimental); SEO on-page e semântica (title, description, OG, Twitter, canonical, h1 único, landmarks); fatos citáveis (planos, privacidade, FAQ); robots.txt 200 coerente com sitemap; HTTP 200.
A melhorar: nenhum JSON-LD (SoftwareApplication, Organization, FAQPage); falta prova social verificável; llms.txt 404 (opcional).
