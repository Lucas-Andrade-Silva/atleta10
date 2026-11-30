-- Practice rooms: synchronized humans, synthetic fixtures only. Never award real coins/rating.
begin;
create table public.duels(
 id uuid primary key default gen_random_uuid(), code uuid not null unique default gen_random_uuid(),
 sport text not null check(sport in ('volleyball','basketball')),
 host_id uuid not null references public.profiles(id) on delete cascade,
 mode text not null check(mode in ('private','matchmaking')),
 state text not null default 'waiting' check(state in ('waiting','countdown','active','processing','finished','invalid','cancelled')),
 starts_at timestamptz, ends_at timestamptz, deadline timestamptz,
 expires_at timestamptz not null default (now()+interval '10 minutes'),
 winner_id uuid references public.profiles(id) on delete set null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.duel_participants(
 duel_id uuid not null references public.duels(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 ready boolean not null default false, joined_at timestamptz not null default now(),
 primary key(duel_id,user_id)
);
create index duel_participants_user on public.duel_participants(user_id);
create index duels_waiting on public.duels(mode,sport,created_at) where state='waiting';
create table public.duel_results(
 duel_id uuid not null, user_id uuid not null, fixture_id text not null,
 height_cm numeric(6,1), status text not null check(status in ('synthetic_valid','rejected')),
 created_at timestamptz not null default now(), primary key(duel_id,user_id),
 foreign key(duel_id,user_id) references public.duel_participants(duel_id,user_id) on delete cascade,
 check((status='rejected' and height_cm is null) or (status='synthetic_valid' and height_cm is not null and height_cm>=0))
);
alter table public.duels enable row level security;
alter table public.duel_participants enable row level security;
alter table public.duel_results enable row level security;
revoke all on public.duels,public.duel_participants,public.duel_results from public,anon,authenticated;
-- Own participant row allows Realtime room reads without recursive RLS.
grant select on public.duels,public.duel_participants to authenticated;
create policy participant_self on public.duel_participants for select to authenticated using(user_id=(select auth.uid()));
create policy room_member on public.duels for select to authenticated using(exists(select 1 from public.duel_participants p where p.duel_id=duels.id and p.user_id=(select auth.uid())));
-- Optional publication on Supabase; vanilla CI does not provide this publication.
do $$ begin
 if exists(select 1 from pg_catalog.pg_publication where pubname='supabase_realtime') then
   execute 'alter publication supabase_realtime add table public.duels';
 end if;
end $$;
create or replace function public.arena_enter(p_sport text,p_code text default null,p_match boolean default false) returns uuid
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); rid uuid; room public.duels%rowtype; current_rating integer;
begin
 if uid is null or not exists(select 1 from public.profiles where id=uid and adult_confirmed) then raise exception 'NOT_AUTHENTICATED'; end if;
 if p_sport not in ('volleyball','basketball') then raise exception 'INVALID_SPORT'; end if;
 perform pg_catalog.pg_advisory_xact_lock(913746199::bigint);
 update public.duels set state='cancelled',updated_at=now() where state='waiting' and expires_at<=now();
 select d.id into rid from public.duels d join public.duel_participants p on p.duel_id=d.id where p.user_id=uid and d.state in ('waiting','countdown','active','processing') and d.expires_at>now() limit 1;
 if rid is not null then
  if p_code is not null and not exists(select 1 from public.duels where id=rid and code::text=lower(trim(p_code))) then raise exception 'ACTIVE_DUEL'; end if;
  return rid;
 end if;
 if p_code is not null then
   select * into room from public.duels where code::text=lower(trim(p_code)) and mode='private' and state='waiting' and expires_at>now() for update;
   if not found then raise exception 'ROOM_UNAVAILABLE'; end if;
   rid:=room.id;
 elsif p_match then
   select coalesce((select rating from public.competitive_ratings where user_id=uid and sport=p_sport),1000) into current_rating;
   select d.id into rid from public.duels d where d.mode='matchmaking' and d.sport=p_sport and d.state='waiting' and d.expires_at>now()
    and d.host_id<>uid and abs(coalesce((select r.rating from public.competitive_ratings r where r.user_id=d.host_id and r.sport=d.sport),1000)-current_rating)<=200
    and (select count(*) from public.duel_participants p where p.duel_id=d.id)<2 order by d.created_at limit 1 for update;
 end if;
 if rid is not null then
  if (select count(*) from public.duel_participants where duel_id=rid)>=2 then raise exception 'ROOM_FULL'; end if;
  insert into public.duel_participants(duel_id,user_id) values(rid,uid);
  update public.duels set updated_at=clock_timestamp() where id=rid;
  return rid;
 end if;
 if (select count(*) from public.duels where host_id=uid and created_at>now()-interval '1 hour')>=10 then raise exception 'ROOM_LIMIT'; end if;
 insert into public.duels(sport,host_id,mode) values(p_sport,uid,case when p_match then 'matchmaking' else 'private' end) returning id into rid;
 insert into public.duel_participants(duel_id,user_id) values(rid,uid);
 return rid;
end $$;
create or replace function public.arena_state(p_id uuid,p_action text default 'read',p_fixture text default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); d public.duels%rowtype; ts timestamptz:=clock_timestamp(); n integer; a numeric; b numeric; win uuid; val numeric; st text; players jsonb; results jsonb;
begin
 if uid is null or not exists(select 1 from public.duel_participants where duel_id=p_id and user_id=uid) then raise exception 'ROOM_UNAVAILABLE'; end if;
 select * into d from public.duels where id=p_id for update;
 if not found then raise exception 'ROOM_UNAVAILABLE'; end if;
 ts:=clock_timestamp();
 if d.state in ('waiting','countdown','active','processing') and ts>=d.expires_at then
  update public.duels set state=case when d.state='waiting' then 'cancelled' else 'invalid' end,updated_at=ts where id=p_id returning * into d;
 end if;
 if d.state='countdown' and ts>=d.starts_at then update public.duels set state='active',updated_at=ts where id=p_id returning * into d; end if;
 if d.state='active' and ts>=d.ends_at then update public.duels set state='processing',updated_at=ts where id=p_id returning * into d; end if;
 if p_action='ready' then
  if d.state='waiting' then
   update public.duel_participants set ready=true where duel_id=p_id and user_id=uid;
   if (select count(*) from public.duel_participants where duel_id=p_id and ready)=2 then
    update public.duels set state='countdown',starts_at=ts+interval '5 seconds',ends_at=ts+interval '25 seconds',deadline=ts+interval '115 seconds',expires_at=ts+interval '115 seconds',updated_at=ts where id=p_id returning * into d;
   else update public.duels set updated_at=ts where id=p_id returning * into d; end if;
  end if;
 elsif p_action='cancel' then
  if d.state in ('waiting','countdown','active','processing') then update public.duels set state='cancelled',updated_at=ts where id=p_id returning * into d; end if;
 elsif p_action='submit' then
  -- Retry after finish is read-only; one immutable result per member.
  if not exists(select 1 from public.duel_results where duel_id=p_id and user_id=uid) then
   if d.state not in ('active','processing') or ts<d.ends_at or ts>=d.deadline then raise exception 'OUTSIDE_SUBMISSION_WINDOW'; end if;
   -- Server fixture values correspond to jump-0.2.0 canonical samples, no arbitrary scores or actual athlete data.
   val:=case when d.sport='volleyball' and p_fixture='block-base' then round(9.81*.4*.4/8*100,1)
             when d.sport='volleyball' and p_fixture='block-next' then round(9.81*.5*.5/8*100,1)
             when d.sport='basketball' and p_fixture='rebound-base' then round(9.81*(13::numeric/30)^2/8*100,1)
             when d.sport='basketball' and p_fixture='rebound-next' then round(9.81*(16::numeric/30)^2/8*100,1)
             else null end;
   if val is null and not (d.sport='volleyball' and p_fixture='feet-cut') then raise exception 'INVALID_FIXTURE'; end if;
   st:=case when val is null then 'rejected' else 'synthetic_valid' end;
   insert into public.duel_results(duel_id,user_id,fixture_id,height_cm,status) values(p_id,uid,p_fixture,val,st);
   select count(*) into n from public.duel_results where duel_id=p_id;
   if n=2 then
    if exists(select 1 from public.duel_results where duel_id=p_id and status='rejected') then
      update public.duels set state='invalid',updated_at=ts where id=p_id returning * into d;
    else
      select max(height_cm),min(height_cm) into a,b from public.duel_results where duel_id=p_id;
      if a<>b then select user_id into win from public.duel_results where duel_id=p_id and height_cm=a; end if;
      update public.duels set state='finished',winner_id=win,updated_at=ts where id=p_id returning * into d;
    end if;
   else update public.duels set updated_at=ts where id=p_id returning * into d; end if;
  end if;
 elsif p_action<>'read' then raise exception 'INVALID_ACTION'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',p.user_id,'name',pr.display_name,'ready',p.ready,'is_me',p.user_id=uid,'submitted',exists(select 1 from public.duel_results r where r.duel_id=p_id and r.user_id=p.user_id),'skin',coalesce(av.skin,'#B87A52'),'hair',coalesce(av.hair,'short'),'loadout',coalesce((select jsonb_object_agg(l.slot,to_jsonb(s)) from public.user_loadout l join public.shop_items s on s.id=l.item_id where l.user_id=p.user_id),'{}'::jsonb)) order by p.joined_at),'[]'::jsonb) into players
 from public.duel_participants p join public.profiles pr on pr.id=p.user_id left join public.avatar_preferences av on av.user_id=p.user_id where p.duel_id=p_id;
 select coalesce(jsonb_agg(jsonb_build_object('user_id',r.user_id,'height_cm',r.height_cm,'status',r.status)),'[]'::jsonb) into results from public.duel_results r where r.duel_id=p_id and (r.user_id=uid or d.state in ('finished','invalid'));
 return jsonb_build_object('id',d.id,'code',d.code,'sport',d.sport,'mode',d.mode,'state',d.state,'starts_at',d.starts_at,'ends_at',d.ends_at,'deadline',d.deadline,'winner_id',d.winner_id,'server_now',ts,'players',players,'results',results,'synthetic',true);
end $$;
create or replace function public.arena_history() returns table(id uuid,sport text,state text,created_at timestamptz)
language sql stable security definer set search_path='' as $$
 select d.id,d.sport,d.state,d.created_at from public.duels d join public.duel_participants p on p.duel_id=d.id where p.user_id=auth.uid() order by d.created_at desc limit 30
$$;
revoke all on function public.arena_enter(text,text,boolean),public.arena_state(uuid,text,text),public.arena_history() from public,anon,authenticated;
grant execute on function public.arena_enter(text,text,boolean),public.arena_state(uuid,text,text),public.arena_history() to authenticated;
commit;
