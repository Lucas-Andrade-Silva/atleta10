# Repositório — Cognition / Devin
C01–C04; bloco 1/3. Devin Review/DeepWiki são referências públicas, não configuração confirmada do bot. Fontes em ../research/DEV-4-judges.md.
| ID | Favorável | Risco | Evidência |
|---|---|---|---|
| C01 | clone reproduzível, lockfile, env.example, testes | build quebrado, README obsoleto | clean run/CI |
| C02 | auth servidor, RLS, segredo protegido | IDOR/BOLA, service_role cliente, fraude, upload/logs indevidos | revisão e testes isolados |
| C03 | módulos/contratos claros, motor testável | acoplamento e falha externa | mapa e testes integrados |
| C04 | site corresponde ao código/SHA | funcionalidade ausente, deploy antigo | manifesto e CONSISTENCY |
## Baseline
Conferir package.json, Node e lockfile; npm ci quando necessário, npm test, npm run typecheck, npm run build; smoke/browser/banco conforme scripts existentes e ambiente. Registrar SHA, comando, resultado, duração e limitações. Revisar RLS/grants/auth/API, moedas/notas/ranking, privacidade de vídeo, buckets, chaves IA, logs/dependências. Teste com contas sintéticas isoladas; não rodar migrations em produção nem expor dados.
## Atleta10
README em 80b2992: gravação experimental sem nota/moedas, API sintética; confirmar implementação. README afirma faltar NEXT_PUBLIC_SUPABASE_URL/ANON_KEY no .env.example, mas campos existem; corrigir em tarefa própria. Confirmar 106/22 e testes. Não refatorar amplamente; corrigir defeitos concretos. Fixar SHA do repo e conferir deploy (preview não é produção). Registrar RESULTS e CONSISTENCY.
