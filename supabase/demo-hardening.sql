-- Funções da rota de demonstração, aplicadas depois de schema-draft.sql. Só o servidor pode
-- chamá-las, e o app no navegador não tem nenhuma permissão sobre elas.
begin;
-- Cria ou reaproveita uma sessão de demonstração a partir do resumo do código do cookie.
-- Antes, apaga as sessões vencidas. Recusa novas sessões acima de 60 por minuto ou de 2 mil
-- ativas, como proteção contra abuso. Nunca devolve o resumo do código.
create or replace function public.atleta10_demo_create_session(p_token_hash text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_session public.demo_sessions%rowtype;
begin
  -- Trava única para que dois pedidos ao mesmo tempo não criem sessões além do limite.
  perform pg_catalog.pg_advisory_xact_lock(913746101::bigint);
  delete from public.demo_sessions where expires_at <= now();
  select * into v_session from public.demo_sessions where token_hash=p_token_hash and expires_at>now();
  if found then return to_jsonb(v_session)-'token_hash'; end if;
  if (select count(*) from public.demo_sessions where created_at>now()-interval '1 minute') >= 60
     or (select count(*) from public.demo_sessions) >= 2000 then
    return jsonb_build_object('error','SESSION_LIMIT');
  end if;
  insert into public.demo_sessions(token_hash,expires_at) values(p_token_hash,now()+interval '24 hours') returning * into v_session;
  return to_jsonb(v_session)-'token_hash';
end $$;
-- Guarda uma tentativa de demonstração numa sessão válida. Se a mesma chave única já foi usada,
-- devolve a tentativa já guardada, ou um erro se ela era de outro salto. Limita cada sessão a 100
-- tentativas e a 12 por minuto, e confere se o resultado é mesmo do salto informado.
create or replace function public.atleta10_demo_save(p_session_id uuid,p_idempotency_key uuid,p_fixture_id text,p_result jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_existing public.demo_attempts%rowtype;
begin
  -- Trava por sessão, para que pedidos repetidos ao mesmo tempo sejam tratados um de cada vez.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_session_id::text,913746102));
  if not exists(select 1 from public.demo_sessions where id=p_session_id and expires_at>now()) then
    return jsonb_build_object('error','SESSION_EXPIRED');
  end if;
  select * into v_existing from public.demo_attempts where session_id=p_session_id and idempotency_key=p_idempotency_key;
  if found then
    if v_existing.fixture_id<>p_fixture_id then return jsonb_build_object('error','IDEMPOTENCY_CONFLICT'); end if;
    return v_existing.result;
  end if;
  if (select count(*) from public.demo_attempts where session_id=p_session_id)>=100
     or (select count(*) from public.demo_attempts where session_id=p_session_id and created_at>now()-interval '1 minute')>=12 then
    return jsonb_build_object('error','ATTEMPT_LIMIT');
  end if;
  if p_result->>'fixtureId' is distinct from p_fixture_id then return jsonb_build_object('error','INVALID_FIXTURE_RESULT'); end if;
  insert into public.demo_attempts(session_id,idempotency_key,fixture_id,result) values(p_session_id,p_idempotency_key,p_fixture_id,p_result);
  return p_result;
end $$;
-- Só o papel do servidor pode chamar estas funções. Visitantes e contas comuns não têm acesso.
revoke all on function public.atleta10_demo_create_session(text) from public,anon,authenticated;
revoke all on function public.atleta10_demo_save(uuid,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.atleta10_demo_create_session(text) to service_role;
grant execute on function public.atleta10_demo_save(uuid,uuid,text,jsonb) to service_role;
commit;
