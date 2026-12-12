# Consistência — site × código × pitch
C04: penalidade expressa. Integrador mantém matriz; donos enviam evidências. Não confundir documentação com comprovação.
| Claim a validar | Estado descrito na base 80b2992 | Código/rota a conferir | Evidência/status |
|---|---|---|---|
| Treinos e catálogo 106/22 | README | src/lib/catalog, treino | NOT_VERIFIED |
| Progressão, moedas e ranking | regras descritas | migrations/APIs | NOT_VERIFIED |
| Câmera/visão computacional | experimental, gravação sem nota/moedas | src/engine, captura | NOT_VERIFIED |
| Demo sintética | API gera dados no servidor | src/app/api/demo/route.ts | NOT_VERIFIED |
| Privacidade de vídeos | README indica processamento local | captura/storage/rede | NOT_VERIFIED |
| Tração e impacto | não confirmados | fontes/testes | NOT_VERIFIED |
Registrar texto exato em site/pitch, arquivo/rota, teste, versão e evidência. Remover/corrigir claims não comprovados, rotular experimento e mock. Gate final: URL avaliada, SHA/ref entregue, SHA/deployment ID publicado, timestamp e hash do deck; verificar correspondência e jornada. Não presumir que preview é produção. Após fixar candidato, evidências no PR/canal/local permitido, sem editar rastreados. Mudança de SHA ou deck exige revalidar.
