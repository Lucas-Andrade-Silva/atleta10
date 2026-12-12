# Consistência — site × código × pitch
C04: penalidade expressa. Integrador mantém matriz; donos enviam evidências. Não confundir documentação com comprovação.
| Claim a validar | Estado descrito na base 80b2992 | Código/rota a conferir | Evidência/status |
|---|---|---|---|
| Treinos e catálogo 106/22 | README | src/lib/catalog.ts:63-607 | VERIFIED por grep (12/12) |
| Progressão, moedas e ranking | regras descritas | migrations/APIs | Ranking e progressão existem; NENHUM código concede moedas (app_v2.sql:80-98). Site/README/deck de dev corrigidos; produção, PDF do deck, #36 e #35 ainda divergem |
| Câmera/visão computacional | experimental, gravação sem nota/moedas | src/engine, captura | PARCIAL: pose no aparelho; métrica só em localStorage (use-training-scores.ts) |
| Demo sintética | API gera dados no servidor | src/app/api/demo/route.ts | NOT_VERIFIED |
| Privacidade de vídeos | README indica processamento local | captura/storage/rede | VERIFIED por leitura: sem upload em capture.tsx; #35 não adiciona rede (revisão) |
| Tração e impacto | não confirmados | fontes/testes | NOT_VERIFIED |
Registrar texto exato em site/pitch, arquivo/rota, teste, versão e evidência. Remover/corrigir claims não comprovados, rotular experimento e mock. Gate final: URL avaliada, SHA/ref entregue, SHA/deployment ID publicado, timestamp e hash do deck; verificar correspondência e jornada. Não presumir que preview é produção. Após fixar candidato, evidências no PR/canal/local permitido, sem editar rastreados. Mudança de SHA ou deck exige revalidar.

## Rodada T10 (12/12 11:45 BRT)
- Produção (atleta10.vercel.app) construída ~03:00 UTC de 01/12, 3 min após o merge de main@e0228e2: inferência forte de que produção = main; SHA publicado NOT_VERIFIED (sem acesso ao painel/CLI da Vercel; API de deployments do GitHub vazia).
- Supabase: estado das migrations NOT_VERIFIED (sem credenciais/CLI). Migration 20261212140000 não aplicada.
- Frases fora do contrato: produção /bem-vindo; deck PDF ("Moedas… um motivo para voltar à quadra", "75 testes"); #36 (FAQ 8 e "demo"→/entrar); #35 (avisos "sem envio de vídeo/moedas" removidos).
