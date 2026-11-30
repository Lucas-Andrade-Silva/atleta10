-- Trusted-server foundation only. No approved real protocol is seeded.
-- This does not perform physical verification: only a future trusted verifier may
-- invoke the credit function, after independently approving a protocol version.
begin;
create table public.verified_activity_protocols(
 exercise_id text not null references public.exercise_progression(exercise_id),
 protocol_version text not null, algorithm_version text not null,
 reference_cm numeric(6,2) not null check(reference_cm>0),
 reference_score numeric(8,2) not null check(reference_score>0),
 min_score numeric(8,2) not null check(min_score>=0),
 max_height_cm numeric(6,2) not null check(max_height_cm>0),
 reward_coins integer not null check(reward_coins between 0 and 100),
 enabled boolean not null default false,
 primary key(exercise_id,protocol_version,algorithm_version)
);
create table public.verified_activity_evidence(
 id uuid primary key, user_id uuid not null references public.profiles(id) on delete cascade,
 exercise_id text not null, protocol_version text not null, algorithm_version text not null,
 source text not null check(source='authorized_capture'), height_cm numeric(6,2) not null check(height_cm>=0),
 status text not null check(status='accepted'), verified_at timestamptz not null default now(),
 activity_id uuid unique references public.activities(id) on delete cascade,
 foreign key(exercise_id,protocol_version,algorithm_version) references public.verified_activity_protocols(exercise_id,protocol_version,algorithm_version)
);
alter table public.verified_activity_protocols enable row level security;
alter table public.verified_activity_evidence enable row level security;
revoke all on public.verified_activity_protocols,public.verified_activity_evidence from public,anon,authenticated;
grant select on public.verified_activity_protocols to service_role;
-- Registry activation and evidence creation are outside the browser. Registry changes require administrative review.
create or replace function public.credit_verified_activity(p_user uuid,p_evidence uuid,p_exercise text,p_protocol text,p_algorithm text,p_source text,p_height numeric,p_status text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare policy public.verified_activity_protocols%rowtype; prior public.verified_activity_evidence%rowtype; pts numeric; passed boolean; reward integer; balance integer; aid uuid; day_start timestamptz; day_end timestamptz;
begin
 if p_user is null or p_evidence is null or p_source is distinct from 'authorized_capture' or p_status is distinct from 'accepted' then raise exception 'UNVERIFIED_EVIDENCE'; end if;
 select coins into balance from public.profiles where id=p_user and adult_confirmed for update;
 if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
 select * into prior from public.verified_activity_evidence where id=p_evidence;
 if found then
  if prior.user_id<>p_user or prior.exercise_id<>p_exercise or prior.protocol_version<>p_protocol or prior.algorithm_version<>p_algorithm or prior.height_cm<>p_height then raise exception 'EVIDENCE_CONFLICT'; end if;
  return jsonb_build_object('activity_id',prior.activity_id,'duplicate',true);
 end if;
 select * into policy from public.verified_activity_protocols where exercise_id=p_exercise and protocol_version=p_protocol and algorithm_version=p_algorithm and enabled;
 if not found then raise exception 'PROTOCOL_NOT_APPROVED'; end if;
 if p_height is null or p_height<=0 or p_height>policy.max_height_cm or p_height::text='NaN' then raise exception 'INVALID_MEASUREMENT'; end if;
 if not public.exercise_unlocked(p_user,p_exercise) then raise exception 'EXERCISE_LOCKED'; end if;
 day_start:=date_trunc('day',now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo';
 day_end:=(date_trunc('day',now() at time zone 'America/Sao_Paulo')+interval '1 day') at time zone 'America/Sao_Paulo';
 if (select count(*) from public.activities where user_id=p_user and exercise_id=p_exercise and created_at>=day_start and created_at<day_end)>=3 then raise exception 'DAILY_ATTEMPT_LIMIT'; end if;
 pts:=round(p_height/policy.reference_cm*policy.reference_score,2);
 passed:=pts>=policy.min_score;reward:=case when passed then policy.reward_coins else 0 end;
 insert into public.activities(user_id,exercise_id,score,passed,coins_awarded) values(p_user,p_exercise,pts,passed,reward) returning id into aid;
 insert into public.verified_activity_evidence(id,user_id,exercise_id,protocol_version,algorithm_version,source,height_cm,status,activity_id)
 values(p_evidence,p_user,p_exercise,p_protocol,p_algorithm,p_source,p_height,p_status,aid);
 if reward>0 then
  update public.profiles set coins=coins+reward,lifetime_coins=lifetime_coins+reward where id=p_user returning coins into balance;
  insert into public.coin_transactions(user_id,delta,reason,ref,balance_after) values(p_user,reward,'verified_activity',p_evidence::text,balance);
 end if;
 return jsonb_build_object('activity_id',aid,'score',pts,'passed',passed,'reward',reward,'balance',balance,'duplicate',false);
end $$;
revoke all on function public.credit_verified_activity(uuid,uuid,text,text,text,text,numeric,text) from public,anon,authenticated;
grant execute on function public.credit_verified_activity(uuid,uuid,text,text,text,text,numeric,text) to service_role;
commit;
