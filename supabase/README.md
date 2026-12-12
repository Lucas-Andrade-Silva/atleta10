# Supabase Atleta10
Projeto dedicado atual: `mntxxmkkfrrbschlfrcj` (nome atleta10, sa-east-1). Em banco novo, aplicar nesta ordem: `schema-draft.sql`, `demo-hardening.sql` e depois as migrations em `supabase/migrations/` por data. Não reaplicar sobre banco existente; não reutilizar banco de outro produto. O workflow `database-qa.yml` testa schema, hardening e migrations em PostgreSQL 17 descartável. Ver docs/documentacao.md, seções 5.6 e 5.10.

## Migrations no repositório
| Arquivo | Conteúdo |
|---|---|
| `20261128120000_atleta10_app_v2.sql` | Perfis, atividades, ligas (até 20 por divisão), grupos privados por código; RLS em todas as tabelas |
| `20261129120000_atleta10_progressao.sql` | Trava de progressão por trilha validada por trigger |
| `20261129130000_atleta10_rename.sql` | Renomeação idempotente de identificadores para `atleta10_*` |
| `20261129140000_atleta10_collectibles.sql` | Colecionáveis |
| `20261129150000_atleta10_collectibles_surpresa.sql` | Colecionáveis surpresa |
| `20261130120000_voice_session_quota.sql` | Quota de sessões do treinador por voz |

## Estado remoto
Estado aplicado no projeto hospedado: **NOT_VERIFIED** nesta revisão (registro anterior, de 29/11/2026, indicava schema-draft, demo-hardening e as migrations 20261128120000, 20261129120000 e 20261129130000 aplicados via `supabase db push`; as posteriores não têm registro). Identificadores internos são `atleta10_*`, exceto o trigger `mova_on_auth_user_created` (auth.users) e as policies `mova_avatars_*` (storage.objects): ALTER TRIGGER/POLICY exige ownership que no Supabase hospedado não pertence ao papel de migration; são rótulos internos sem uso pelo app. Ver o comentário em `supabase/migrations/20261129130000_atleta10_rename.sql`.

Nota histórica: o projeto anterior `nxsnyfvqhbiofsivnnuc` recebeu as migrations mova_demo_schema (20261127013410) e mova_demo_hardening (20261127132204) e foi descontinuado.

## Segurança
As tabelas de demonstração usam RLS sem políticas públicas, RPCs invoker com execute restrito ao service_role, idempotência e quotas. A limpeza de expirados ocorre na criação de sessões, não em cron; proteção de borda e rotina periódica ainda necessárias. Integração HTTP remota não homologada.

Configurar `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` exclusivamente server-side, nos segredos do Vercel. Não inserir chaves em código, chat ou Git. A demo local funciona sem credenciais. A captura de vídeo permanece experimental, processada no aparelho e sem persistência do vídeo.
