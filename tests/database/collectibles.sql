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
\ir ../../supabase/migrations/20261129140000_atleta10_collectibles.sql

insert into auth.users values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '{"display_name":"Ana","adult_confirmed":"true","sport":"volleyball"}');
update public.profiles set coins = 500 where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

begin;
set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

do $$
begin
  -- Catálogo visível, mas preços só valem no servidor.
  if (select count(*) from public.collectible_catalog) < 10 then raise exception 'catálogo vazio'; end if;
  begin
    insert into public.collectible_catalog (id, collection, title, price_coins, asset) values ('x','x','x',1,'x');
    raise exception 'usuário não deveria inserir no catálogo';
  exception when insufficient_privilege then null; end;
  begin
    update public.profiles set collectibles = '{"owned":["pin-coroa"],"equipped":"pin-coroa"}';
    raise exception 'cliente não deveria escrever collectibles';
  exception when insufficient_privilege then null; end;

  -- Compra: debita e registra.
  if public.atleta10_buy_collectible('pin-raio') <> 200 then raise exception 'saldo deveria ser 200 após compra de 300'; end if;
  if not (select collectibles -> 'owned' ? 'pin-raio' from public.profiles
          where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') then raise exception 'compra não registrada'; end if;

  -- Guardas de erro.
  begin
    perform public.atleta10_buy_collectible('pin-raio');
    raise exception 'compra duplicada deveria falhar';
  exception when others then
    if sqlerrm <> 'ALREADY_OWNED' then raise; end if;
  end;
  begin
    perform public.atleta10_buy_collectible('tenis-elite');
    raise exception 'saldo insuficiente deveria falhar';
  exception when others then
    if sqlerrm <> 'NOT_ENOUGH_COINS' then raise; end if;
  end;
  begin
    perform public.atleta10_buy_collectible('inexistente');
    raise exception 'item inexistente deveria falhar';
  exception when others then
    if sqlerrm <> 'COLLECTIBLE_NOT_FOUND' then raise; end if;
  end;

  -- Equipar: só o que possui.
  perform public.atleta10_equip_collectible('pin-raio');
  if (select collectibles ->> 'equipped' from public.profiles
      where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') <> 'pin-raio' then raise exception 'equipado não registrado'; end if;
  begin
    perform public.atleta10_equip_collectible('pin-coroa');
    raise exception 'equipar item não possuído deveria falhar';
  exception when others then
    if sqlerrm <> 'NOT_OWNED' then raise; end if;
  end;
  perform public.atleta10_equip_collectible(null);
  if (select collectibles ->> 'equipped' from public.profiles
      where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') is not null then raise exception 'desequipar não limpou'; end if;
end $$;
commit;

\echo 'collectibles: todos os testes passaram'
