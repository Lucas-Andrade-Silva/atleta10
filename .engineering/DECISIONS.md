# Decisões — líder
| ID | Data/minuto | Decisão e motivo | Alternativas rejeitadas | Evidência | Impacto/contrato | Aprovação |
|---|---|---|---|---|---|---|
Use templates/ADR.md para uma decisão complexa. Não registrar segredos.
| D01 | 12/12 11:05 (T+65) | Ajustar textos públicos à realidade (moedas não são concedidas; câmera experimental) em vez de implementar ganho de moedas | B: RPC de moedas no servidor (60+ min; sem score confiável no servidor, abre fraude e contradiz "score protegido") | matriz C04 (ce-explorer) | contrato de mensagem v1; site/README/deck | PROPOSTA — aguarda humano |
| D02 | 12/12 11:05 | Landing pública renderizada em `/` via Gate com prop `anonymous`, sem nova arquitetura | rota /sobre (não resolve a URL raiz); SSR com sessão (exige cookies/middleware, refatoração) | curl: raiz só <title> | T06 | PROPOSTA — aguarda humano |
| D03 | 12/12 11:10 | Revisão independente do plano (ce-strategist, contexto novo): NEEDS_REVISION → ajustes aplicados (e2e app-v2 em T06 com D02, Splash para sessão existente, adendo T07, alerta de fonte T09, T11 só DEV-1, gate Vercel 11:35, baseline 12:15–12:20) | — | relatório do revisor | TASKS, T06, T07, T09, T11 | aplicado; aguarda humano para D01/D02 |
