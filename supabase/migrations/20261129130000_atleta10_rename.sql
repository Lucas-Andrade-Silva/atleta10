-- Atleta10: renomeia os identificadores internos mova_* criados antes do
-- rename do produto. Aplicar uma vez no SQL Editor de bancos que já receberam
-- schema-draft.sql, demo-hardening.sql e a migration do app v2 com os nomes
-- antigos. Idempotente: em banco novo (que já nasce com nomes atleta10_*) os
-- blocos pulam cada alter. Renomear preserva grants e dependências por OID;
-- join_league é recriada porque o corpo referencia o nome antigo da função.

do $$
begin
  if to_regprocedure('public.mova_demo_create_session(text)') is not null then
    alter function public.mova_demo_create_session(text) rename to atleta10_demo_create_session;
  end if;
  if to_regprocedure('public.mova_demo_save(uuid,uuid,text,jsonb)') is not null then
    alter function public.mova_demo_save(uuid,uuid,text,jsonb) rename to atleta10_demo_save;
  end if;
  if to_regprocedure('public.mova_touch_updated_at()') is not null then
    alter function public.mova_touch_updated_at() rename to atleta10_touch_updated_at;
  end if;
  if to_regprocedure('public.mova_handle_new_user()') is not null then
    alter function public.mova_handle_new_user() rename to atleta10_handle_new_user;
  end if;
  if to_regprocedure('public.mova_league_tier(integer)') is not null then
    alter function public.mova_league_tier(integer) rename to atleta10_league_tier;
  end if;
end $$;

do $$
begin
  if exists (select 1 from pg_trigger t join pg_class c on c.oid = t.tgrelid
             join pg_namespace n on n.oid = c.relnamespace
             where t.tgname = 'mova_profiles_touch' and n.nspname = 'public' and c.relname = 'profiles') then
    alter trigger mova_profiles_touch on public.profiles rename to atleta10_profiles_touch;
  end if;
  if exists (select 1 from pg_trigger t join pg_class c on c.oid = t.tgrelid
             join pg_namespace n on n.oid = c.relnamespace
             where t.tgname = 'mova_on_auth_user_created' and n.nspname = 'auth' and c.relname = 'users') then
    alter trigger mova_on_auth_user_created on auth.users rename to atleta10_on_auth_user_created;
  end if;
end $$;

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname like 'mova_avatars_%'
  loop
    execute format('alter policy %I on storage.objects rename to %I',
      p.policyname, replace(p.policyname, 'mova_avatars_', 'atleta10_avatars_'));
  end loop;
end $$;

-- Recria o corpo atualizado (a função renomeada e a chave do advisory lock).
create or replace function public.join_league() returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  my_tier smallint;
  current_league uuid;
  current_tier smallint;
  lid uuid;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select public.atleta10_league_tier(coins) into my_tier from public.profiles where id = uid;
  if my_tier is null then raise exception 'PROFILE_NOT_FOUND'; end if;

  select m.league_id, l.tier into current_league, current_tier
    from public.league_members m join public.leagues l on l.id = m.league_id
    where m.user_id = uid;
  if current_league is not null and current_tier = my_tier then
    return current_league;
  end if;

  perform pg_advisory_xact_lock(hashtext('atleta10_league_tier_' || my_tier));
  delete from public.league_members where user_id = uid;

  select l.id into lid
    from public.leagues l
    left join public.league_members m on m.league_id = l.id
    where l.tier = my_tier
    group by l.id
    having count(m.user_id) < 20
    order by l.created_at
    limit 1;
  if lid is null then
    insert into public.leagues (tier) values (my_tier) returning id into lid;
  end if;

  insert into public.league_members (user_id, league_id) values (uid, lid);
  return lid;
end $$;
