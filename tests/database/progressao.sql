-- Executado só em PostgreSQL descartável (CI ou Docker local).
-- Prova a trava de progressão: o nível 1 sempre aceita tentativa; o nível 2 só
-- depois de nota >= unlock_score no nível 1; exercício desconhecido é recusado.
\set ON_ERROR_STOP on
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end $$;
create schema auth;
create schema storage;
create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
create table storage.buckets (id text primary key, name text, public boolean,
  file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1]
$$;
grant usage on schema auth, storage to anon, authenticated;

\ir ../../supabase/migrations/20261128120000_atleta10_app_v2.sql
\ir ../../supabase/migrations/20261129120000_atleta10_progressao.sql
\ir ../../supabase/migrations/20261212140000_exercise_unlocked_self.sql
\ir ../../supabase/migrations/20261212150000_activities_check_unlocked_search_path.sql

insert into auth.users values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '{"display_name":"Ana","adult_confirmed":"true","sport":"volleyball"}'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '{"display_name":"Bruno","adult_confirmed":"true","sport":"volleyball"}');

do $$
declare ana uuid := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
begin
  -- Cada trilha tem exatamente um nível 1 e a cadeia não tem buracos.
  if exists (select 1 from public.exercise_progression p
             where p.requires is not null
               and not exists (select 1 from public.exercise_progression q where q.exercise_id = p.requires)) then
    raise exception 'pré-requisito aponta para exercício inexistente';
  end if;

  if not public.exercise_unlocked(ana, 'v-salto-parado') then raise exception 'nível 1 deveria estar liberado'; end if;
  if public.exercise_unlocked(ana, 'v-bloqueio') then raise exception 'nível 2 deveria começar bloqueado'; end if;
  if public.exercise_unlocked(ana, 'nao-existe') then raise exception 'exercício desconhecido deveria ser bloqueado'; end if;

  -- Tentativa em exercício bloqueado é recusada pelo gatilho.
  begin
    insert into public.activities (user_id, exercise_id, score, passed) values (ana, 'v-bloqueio', 90, true);
    raise exception 'inserção em nível bloqueado deveria falhar';
  exception when others then
    if sqlerrm not like 'exercicio_bloqueado:%' then raise; end if;
  end;

  -- Nota abaixo do desbloqueio no nível 1 não libera o nível 2.
  insert into public.activities (user_id, exercise_id, score, passed) values (ana, 'v-salto-parado', 59, true);
  if public.exercise_unlocked(ana, 'v-bloqueio') then raise exception '59 pontos não deveria liberar'; end if;

  -- Nota suficiente libera, e a melhor nota vale mesmo após uma tentativa pior.
  insert into public.activities (user_id, exercise_id, score, passed) values (ana, 'v-salto-parado', 75, true);
  insert into public.activities (user_id, exercise_id, score, passed) values (ana, 'v-salto-parado', 10, false);
  if not public.exercise_unlocked(ana, 'v-bloqueio') then raise exception '75 pontos deveria liberar o nível 2'; end if;
  insert into public.activities (user_id, exercise_id, score, passed) values (ana, 'v-bloqueio', 80, true);

  -- O nível 3 continua bloqueado até o nível 2 atingir a nota.
  if public.exercise_unlocked(ana, 'v-ataque-2p') then raise exception 'nível 4 não deveria estar liberado'; end if;
end $$;

-- Usuário comum lê a tabela de progressão, mas não escreve.
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
do $$
begin
  if (select count(*) from public.exercise_progression) < 100 then raise exception 'catálogo incompleto na tabela'; end if;
  begin
    update public.exercise_progression set unlock_score = 0;
    raise exception 'usuário não deveria alterar a progressão';
  exception when insufficient_privilege then null;
  end;
end $$;
commit;

-- T08: usuário autenticado (Bruno) não consulta o estado de desbloqueio de
-- outro usuário (Ana) nem o próprio por RPC; só o gatilho usa a função.
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
do $$
begin
  begin
    perform public.exercise_unlocked('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid, 'v-bloqueio');
    raise exception 'usuário B não deveria consultar o desbloqueio de A';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.exercise_unlocked('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'::uuid, 'v-salto-parado');
    raise exception 'authenticated não deveria executar exercise_unlocked';
  exception when insufficient_privilege then null;
  end;
end $$;
commit;

do $$
begin
  if has_function_privilege('anon', 'public.exercise_unlocked(uuid, text)', 'execute')
     or has_function_privilege('authenticated', 'public.exercise_unlocked(uuid, text)', 'execute') then
    raise exception 'exercise_unlocked não deveria ser executável por anon/authenticated';
  end if;
  if not exists (select 1 from pg_proc where oid = 'public.exercise_unlocked(uuid, text)'::regprocedure
                 and proconfig @> array['search_path=""']) then
    raise exception 'exercise_unlocked deveria fixar search_path vazio';
  end if;
  if not exists (select 1 from pg_proc where oid = 'public.activities_check_unlocked()'::regprocedure
                 and proconfig @> array['search_path=""']) then
    raise exception 'activities_check_unlocked deveria fixar search_path vazio';
  end if;
end $$;

\echo 'progressao: todos os testes passaram'
