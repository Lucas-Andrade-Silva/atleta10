-- Apply after app-v2, in staging first. No audio, transcripts or media stored.
begin;
create table public.voice_session_quota(
 user_id uuid not null references public.profiles(id) on delete cascade,
 day date not null, started integer not null default 0 check(started between 0 and 10),
 last_started timestamptz not null default now(), primary key(user_id,day)
);
alter table public.voice_session_quota enable row level security;
revoke all on public.voice_session_quota from public,anon,authenticated;
create or replace function public.reserve_voice_session(p_user uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare d date:=(now() at time zone 'America/Sao_Paulo')::date; n integer;
begin
 if p_user is null or not exists(select 1 from public.profiles where id=p_user and adult_confirmed) then return false; end if;
 perform pg_catalog.pg_advisory_xact_lock(913746233::bigint);
 delete from public.voice_session_quota where day<d-7;
 if coalesce((select sum(started) from public.voice_session_quota where day=d),0)>=100 then return false; end if;
 if exists(select 1 from public.voice_session_quota where user_id=p_user and day=d and (started>=10 or last_started>now()-interval '30 seconds')) then return false; end if;
 insert into public.voice_session_quota(user_id,day,started) values(p_user,d,1)
 on conflict(user_id,day) do update set started=public.voice_session_quota.started+1,last_started=now();
 return true;
end $$;
revoke all on function public.reserve_voice_session(uuid) from public,anon,authenticated;
grant execute on function public.reserve_voice_session(uuid) to service_role;
commit;
