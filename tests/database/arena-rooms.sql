\set ON_ERROR_STOP on
\ir ../../supabase/arena-rooms.sql
begin;
set local role authenticated;
set local request.jwt.claim.sub='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
create temp table arena_test as select public.arena_enter('volleyball',null,false) as id;
grant select on arena_test to authenticated;
create temp table arena_code as select code::text from public.duels where id=(select id from arena_test);
grant select on arena_code to authenticated;
select public.arena_state((select id from arena_test),'ready',null);
set local request.jwt.claim.sub='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
do $$ begin
 if exists(select 1 from public.duels where id=(select id from arena_test)) then raise exception 'room leak'; end if;
 begin perform public.arena_state((select id from arena_test),'read',null); raise exception 'expected unauthorized'; exception when others then if sqlerrm<>'ROOM_UNAVAILABLE' then raise; end if; end;
end $$;
set local request.jwt.claim.sub='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
select public.arena_enter('volleyball',(select code from arena_code),false);
do $$ begin
 if public.arena_state((select id from arena_test),'ready',null)->>'state'<>'countdown' then raise exception 'countdown missing'; end if;
 begin perform public.arena_state((select id from arena_test),'submit','block-next'); raise exception 'early submit'; exception when others then if sqlerrm<>'OUTSIDE_SUBMISSION_WINDOW' then raise; end if; end;
end $$;
reset role;
update public.duels set starts_at=now()-interval '30 seconds',ends_at=now()-interval '10 seconds',deadline=now()+interval '60 seconds',expires_at=now()+interval '60 seconds' where id=(select id from arena_test);
set local role authenticated;
set local request.jwt.claim.sub='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
select public.arena_state((select id from arena_test),'submit','block-base');
set local request.jwt.claim.sub='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
do $$ declare r jsonb; begin
 r:=public.arena_state((select id from arena_test),'submit','block-next');
 if r->>'state'<>'finished' or r->>'winner_id'<>auth.uid()::text then raise exception 'winner wrong %',r; end if;
 if jsonb_array_length(r->'results')<>2 then raise exception 'missing results'; end if;
 if public.arena_state((select id from arena_test),'submit','block-base')->>'winner_id'<>auth.uid()::text then raise exception 'retry altered winner'; end if;
end $$;
reset role;
do $$ begin
 if exists(select 1 from public.coin_transactions where reason='verified_duel') or exists(select 1 from public.competitive_ratings) then raise exception 'synthetic rewards'; end if;
 if has_function_privilege('anon','public.arena_enter(text,text,boolean)','execute') then raise exception 'anon grant'; end if;
end $$;
rollback;
\echo 'arena: private membership, synchronized state, immutable result, no rewards passed'
