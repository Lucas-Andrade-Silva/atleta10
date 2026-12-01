-- Estrutura da rota de demonstração: sessões e tentativas com saltos gerados por computador.
-- Deve ser aplicada só no banco dedicado do Atleta10, depois de conferida localmente. Só o
-- servidor acessa estas tabelas, e elas nunca guardam dados de atletas reais.
begin;
-- Uma sessão de demonstração. O banco guarda só o resumo (hash SHA-256, 64 caracteres) do
-- código que fica no cookie, nunca o código em si, e a data em que a sessão expira.
create table public.demo_sessions (
 id uuid primary key default gen_random_uuid(),
 token_hash text not null unique check(token_hash ~ '^[a-f0-9]{64}$'),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null check(expires_at > created_at)
);
-- Uma tentativa de demonstração. Só aceita os cinco saltos do catálogo e resultados cuja origem
-- seja um salto gerado por computador. A chave única impede registrar a mesma tentativa duas
-- vezes na mesma sessão, e apagar a sessão apaga junto as suas tentativas.
create table public.demo_attempts (
 id uuid primary key default gen_random_uuid(),
 session_id uuid not null references public.demo_sessions(id) on delete cascade,
 idempotency_key uuid not null,
 fixture_id text not null check(fixture_id in ('block-base','block-next','rebound-base','rebound-next','feet-cut')),
 result jsonb not null check(jsonb_typeof(result)='object' and (result->>'source'='synthetic_pose_replay') is true),
 created_at timestamptz not null default now(),
 unique(session_id,idempotency_key)
);
-- Índices para achar sessões vencidas e listar as tentativas de uma sessão da mais nova para a mais antiga.
create index demo_sessions_expiry_idx on public.demo_sessions(expires_at);
create index demo_attempts_history_idx on public.demo_attempts(session_id,created_at desc);
-- Regras de acesso por linha ligadas e nenhuma permissão para visitantes ou contas comuns.
alter table public.demo_sessions enable row level security;
alter table public.demo_attempts enable row level security;
revoke all on public.demo_sessions,public.demo_attempts from public,anon,authenticated;
grant select,insert,delete on public.demo_sessions,public.demo_attempts to service_role;
-- Não há regras para visitantes nem para contas comuns: só o papel do servidor acessa estas tabelas.
-- A validade das sessões é conferida pelo servidor. Antes de abrir ao público, é preciso agendar a
-- limpeza das sessões vencidas com o comando abaixo:
-- delete from public.demo_sessions where expires_at <= now();
commit;
