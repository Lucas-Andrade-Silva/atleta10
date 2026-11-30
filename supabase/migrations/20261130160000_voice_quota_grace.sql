-- Reconnect grace window: restarting within 10 minutes of the last start is
-- free (same session slot). Stopping after 5 seconds no longer burns a quota.
begin;
alter table public.voice_session_quota drop constraint if exists voice_session_quota_started_check;
alter table public.voice_session_quota add constraint voice_session_quota_started_check check(started between 0 and 10);
create or replace function public.reserve_voice_session(p_user uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare d date:=(now() at time zone 'America/Sao_Paulo')::date;
begin
 if p_user is null or not exists(select 1 from public.profiles where id=p_user and adult_confirmed) then return false; end if;
 perform pg_catalog.pg_advisory_xact_lock(913746233::bigint);
 delete from public.voice_session_quota where day<d-7;
 -- Same-session reconnects are free. last_started is NOT updated here, so the
 -- 10-minute window stays anchored to the start that consumed the slot.
 if exists(select 1 from public.voice_session_quota where user_id=p_user and day=d and last_started>now()-interval '10 minutes') then return true; end if;
 if coalesce((select sum(started) from public.voice_session_quota where day=d),0)>=100 then return false; end if;
 if exists(select 1 from public.voice_session_quota where user_id=p_user and day=d and started>=10) then return false; end if;
 insert into public.voice_session_quota(user_id,day,started) values(p_user,d,1)
 on conflict(user_id,day) do update set started=public.voice_session_quota.started+1,last_started=now();
 return true;
end $$;
revoke all on function public.reserve_voice_session(uuid) from public,anon,authenticated;
grant execute on function public.reserve_voice_session(uuid) to service_role;
commit;
