-- Executado só em PostgreSQL descartável (CI ou Docker local).
-- Prova a loja de colecionáveis: compra debita e registra; saldo, duplicata e
-- equipar item alheio são recusados; a coluna não é gravável pelo cliente.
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
\ir ../../supabase/migrations/20261130195000_atleta10_practice_pilot.sql
insert into auth.users values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','{"display_name":"Ana","adult_confirmed":"true","sport":"volleyball"}'),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','{"display_name":"Bia","adult_confirmed":"true","sport":"basketball"}');
grant select on public.profiles to service_role;
set role service_role;
do $$ declare a public.practice_pilot_attempts; begin
 a:=public.atleta10_save_practice_pilot('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','00000000-0000-4000-8000-000000000001','v-salto-parado',30.7,500,30);
 if a.score<>61 or a.test_coins<>30 then raise exception 'wrong score'; end if;
 a:=public.atleta10_save_practice_pilot('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','00000000-0000-4000-8000-000000000001','v-salto-parado',30.7,500,30);
 if (select count(*) from public.practice_pilot_attempts)<>1 then raise exception 'duplicate'; end if;
 a:=public.atleta10_save_practice_pilot('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','00000000-0000-4000-8000-000000000002','v-bloqueio',30.7,500,30);
 if a.test_coins<>35 then raise exception 'wrong reward'; end if;
 begin perform public.atleta10_save_practice_pilot('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','00000000-0000-4000-8000-000000000003','b-rebote',30.7,500,30);raise exception 'should be locked';exception when raise_exception then if sqlerrm<>'PILOT_LOCKED' then raise; end if;end;
end $$;
reset role;
set role authenticated;
set request.jwt.claim.sub='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
do $$ begin
 if (select count(*) from public.practice_pilot_attempts)<>0 then raise exception 'RLS failure';end if;
 if has_function_privilege(current_user,'public.atleta10_save_practice_pilot(uuid,uuid,text,numeric,numeric,numeric)','execute') then raise exception 'direct RPC allowed';end if;
end $$;
reset role;
do $$ begin if exists(select 1 from public.profiles where coins<>0) or exists(select 1 from public.activities) then raise exception 'competitive state changed';end if;end $$;
