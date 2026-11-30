-- Private experimental records; never mutate activities, profiles.coins or competitive rankings.
begin;
create table public.practice_pilot_attempts (
 user_id uuid not null references public.profiles(id) on delete cascade,
 id uuid not null,
 exercise_id text not null check(exercise_id in ('v-salto-parado','b-salto-parado','v-bloqueio','b-rebote')),
 height_cm numeric(5,1) not null check(height_cm>0 and height_cm<=130),
 flight_ms numeric(8,2) not null check(flight_ms between 180 and 1000),
 fps numeric(6,1) not null check(fps between 28 and 240),
 score integer generated always as (least(200,round(height_cm*2)::integer)) stored,
 test_coins integer generated always as (case when round(height_cm*2)>=40 then case when exercise_id in ('v-bloqueio','b-rebote') then 35 else 30 end else 0 end) stored,
 created_at timestamptz not null default now(),
 primary key(user_id,id),
 check(abs(height_cm-round((9.81*(flight_ms/1000)^2/8*100)::numeric,1))<=0.11)
);
create index practice_pilot_user_exercise_date on public.practice_pilot_attempts(user_id,exercise_id,created_at);
alter table public.practice_pilot_attempts enable row level security;
revoke all on public.practice_pilot_attempts from public,anon,authenticated;
grant select,delete on public.practice_pilot_attempts to authenticated;
grant select,insert on public.practice_pilot_attempts to service_role;
create policy practice_pilot_read on public.practice_pilot_attempts for select to authenticated using ((select auth.uid())=user_id);
create policy practice_pilot_delete on public.practice_pilot_attempts for delete to authenticated using ((select auth.uid())=user_id);
-- Only backend may append. No client supplied score or coins. This checks arithmetic,
-- NOT authenticity of capture. No transfer to competitive tables is possible.
create function public.atleta10_save_practice_pilot(p_user uuid,p_id uuid,p_exercise text,p_height numeric,p_flight numeric,p_fps numeric)
returns public.practice_pilot_attempts language plpgsql security invoker set search_path='' as $$
declare old public.practice_pilot_attempts; required text; today date:=(now() at time zone 'America/Sao_Paulo')::date;
begin
 if p_user is null or not exists(select 1 from public.profiles where id=p_user and adult_confirmed) then raise exception 'PROFILE_REQUIRED'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text,20261130));
 select * into old from public.practice_pilot_attempts where user_id=p_user and id=p_id;
 if found then
  if old.exercise_id<>p_exercise or old.height_cm<>p_height or old.flight_ms<>p_flight or old.fps<>p_fps then raise exception 'IDEMPOTENCY_CONFLICT'; end if;
  return old;
 end if;
 if p_exercise not in ('v-salto-parado','b-salto-parado','v-bloqueio','b-rebote') then raise exception 'UNSUPPORTED_EXERCISE'; end if;
 required:=case p_exercise when 'v-bloqueio' then 'v-salto-parado' when 'b-rebote' then 'b-salto-parado' else null end;
 if required is not null and not exists(select 1 from public.practice_pilot_attempts where user_id=p_user and exercise_id=required and score>=60) then raise exception 'PILOT_LOCKED'; end if;
 if (select count(*) from public.practice_pilot_attempts where user_id=p_user and exercise_id=p_exercise and (created_at at time zone 'America/Sao_Paulo')::date=today)>=3 then raise exception 'PILOT_LIMIT'; end if;
 if (select count(*) from public.practice_pilot_attempts where user_id=p_user)>=200 then raise exception 'PILOT_HISTORY_LIMIT'; end if;
 insert into public.practice_pilot_attempts(user_id,id,exercise_id,height_cm,flight_ms,fps) values(p_user,p_id,p_exercise,p_height,p_flight,p_fps) returning * into old;
 return old;
end $$;
revoke all on function public.atleta10_save_practice_pilot(uuid,uuid,text,numeric,numeric,numeric) from public,anon,authenticated;
grant execute on function public.atleta10_save_practice_pilot(uuid,uuid,text,numeric,numeric,numeric) to service_role;
commit;
