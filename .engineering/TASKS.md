# Índice de tarefas — líder (plano 12/12 11:05 BRT, base origin/dev@0a62718)
Uma tarefa implementadora por pessoa. PR só dev. Donos e decisões D01/D02 aguardam confirmação humana.
| ID | Dono | Critérios | Prioridade | Janela (BRT) | Estado |
|---|---|---|---|---|---|
| [T01](tasks/T01.md) | DEV-1 | C04, S08, P05/P06 | P0 | — | DONE (diagnóstico em CHALLENGE.md) |
| [T02](tasks/T02.md) | DEV-2 | S01–S09 | P0 | — | PARCIAL (curl; S06/S07 NOT_VERIFIED) |
| [T03](tasks/T03.md) | DEV-3 | C01–C04 | P0 | — | DONE (npm ci/test/typecheck/build verdes; revisão estática) |
| [T04](tasks/T04.md) | DEV-4 | P01–P08 | P0 | — | substituída por T09 |
| [T05](tasks/T05.md) | DEV-1 | C04, S04, S08, P05/P06 | P0 | 11:05–11:15 | DONE (CONTRACTS.md v1, #31) |
| [T06](tasks/T06.md) | DEV-2 | S01–S04, S08, C04 | P0 | 11:05–11:50 | DONE em dev (#31); produção pendente |
| [T07](tasks/T07.md) | DEV-3 | C01, C03, C04 | P0 | 11:05–11:35 | DONE em dev (#30) |
| [T08](tasks/T08.md) | DEV-3 | C02, C03 | P1 | 11:40–12:30 | DONE em dev (#37); migration NÃO aplicada em produção |
| [T09](tasks/T09.md) | DEV-4 | P01–P08 | P0 | 11:05–13:15 | REABERTA: PDF (#34) ≠ PPTX/roteiro (#32) |
| [T10](tasks/T10.md) | DEV-1 | C04, S05–S07 | P0 | contínuo | EM ANDAMENTO (sync 11:36) |
| [T11](tasks/T11.md) | DEV-1 | S08, S09, P0x | P1 | 12:15–13:15 | PENDING |
| T12 | Lucas (dono do #36) | S01, S08, C04 | P1 | 11:45–12:15 | PROPOSTA: portar FAQ e âncoras do #36 para a landing de dev (sem moedas/demo), fechar #36 |
| T13 | Lucas (dono do #35) | C01, C04 | P1 | até 12:30 | PROPOSTA: retargetar #35 para dev, restaurar avisos do contrato, rodar e2e; DEFER se não passar até 13:15 |
| T14 | DEV-4 | P01–P08, C04 | P0 | 11:45–12:15 | PROPOSTA: deck único (PDF = PPTX = roteiro), sem moedas como retenção, testes 83 |
| T15 | DEV-3 (#38) | C04, C03 | P0 | 11:36 | CI pendente; integrar após verde e autorização |
## Rodadas
- R1 11:05–11:35: T05 (até 11:15) → T06, T07, T09 em paralelo; DEV-1 confirma Vercel/Supabase/organização.
- Sync 11:35 (T+95): merge T07; T06 ainda em andamento. Gate rígido: sem confirmação de acesso à Vercel até 11:35 → fallback de T10.
- R2 11:35–12:15: T06 PR até 11:50, review/merge até 12:05; T08 inicia; deck v1 até 12:00.
- Gate 12:15–12:20 (T+135, desvio registrado de T+120): três blocos em baseline; promoção dev→main somente com autorização humana; medir produção.
- R3 12:20–13:15: T11 (DEV-1) simula jurados; correções no bloco mais fraco; deck v2.
- 13:15 (T+195) freeze de opcionais · 13:40 (T+220) candidato + envio imediato.
## R4 (12:15–13:15) — ver [tasks/R4-otimizacao.md](tasks/R4-otimizacao.md)
| ID | Dono | Critérios | Pri | Estado |
|---|---|---|---|---|
| T16 | DEV-2 | C04, S08, P06 | P0 | TODO — alinhar nova landing ao código |
| T17 | DEV-1 | C04, S01–S07 | P0 | BLOQUEADA por T16+T18; promoção até 13:05 |
| T18 | DEV-3 | C01, C04 | P0 | TODO — merge depois de T16 |
| T19 | DEV-1 | S01, S02, S04, C04 | P1 | TODO |
| T20 | DEV-4 | P02, P03, P06 | P1 | TODO |
| T21 | DEV-3 | C01, C04 | P1 | TODO |
| T22 | DEV-2 | C03, C04 | P1 | TODO |
| T23 | DEV-3 | qualidade | P2 | TODO |
## R5 (13:10–13:45) — pareceres recebidos; ver [tasks/R5-feedback.md](tasks/R5-feedback.md)
R4: T16 DONE (#55, produção), T17 DONE (a1b1796, 12:53), T18 DONE (#53), T19 DONE (#56/#57, produção), T21 DONE (#51), T23 DONE (#52), T20 e T22 PENDENTES, absorvidas por T26 e T28.
| ID | Dono | Critérios | Pri | Estado |
|---|---|---|---|---|
| T25 | DEV-4 | P (visual, C04) | P0 | TODO |
| T26 | DEV-4 | P02–P08 | P1 | TODO |
| T27 | DEV-1 | S03, S04 (GEO), S02 | P1 | TODO |
| T28 | DEV-3 | C01, C03 | P1 | TODO |
| T29 | DEV-2 | P (revisão), S09 | P2 | TODO |
| T30 | DEV-1 | gate de entrega | P0 | BLOQUEADA por H1 |
