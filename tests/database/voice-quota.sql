\set ON_ERROR_STOP on
\ir ../../supabase/migrations/20261130120000_voice_session_quota.sql
begin;
set local role service_role;
do $$ begin
 if not public.reserve_voice_session('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') then raise exception 'first reservation failed'; end if;
 if public.reserve_voice_session('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') then raise exception 'cooldown bypass'; end if;
 if public.reserve_voice_session(gen_random_uuid()) then raise exception 'unknown profile'; end if;
end $$;
reset role;
do $$ begin
 if has_function_privilege('authenticated','public.reserve_voice_session(uuid)','execute') or has_table_privilege('authenticated','public.voice_session_quota','select') then raise exception 'unsafe grants'; end if;
end $$;
rollback;
