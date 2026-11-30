\set ON_ERROR_STOP on
\ir ../../supabase/arena-verified-activity.sql
begin;
insert into auth.users(id,raw_user_meta_data) values('dddddddd-dddd-4ddd-8ddd-dddddddddddd','{"display_name":"QA verifier","adult_confirmed":"true"}');
do $$ begin
 if has_function_privilege('authenticated','public.credit_verified_activity(uuid,uuid,text,text,text,text,numeric,text)','execute') then raise exception 'unsafe credit grant'; end if;
 if exists(select 1 from public.verified_activity_protocols where enabled) then raise exception 'real protocol enabled'; end if;
 begin perform public.credit_verified_activity('dddddddd-dddd-4ddd-8ddd-dddddddddddd',gen_random_uuid(),'v-salto-parado','test','test','authorized_capture',30,'accepted'); raise exception 'expected disabled'; exception when others then if sqlerrm<>'PROTOCOL_NOT_APPROVED' then raise; end if; end;
end $$;
-- Test-only approved protocol inside rolled-back transaction, not a calibration claim.
insert into public.verified_activity_protocols(exercise_id,protocol_version,algorithm_version,reference_cm,reference_score,min_score,max_height_cm,reward_coins,enabled) values('v-salto-parado','test-only','test-only',30,100,60,100,10,true);
set local role service_role;
do $$ declare u uuid:='dddddddd-dddd-4ddd-8ddd-dddddddddddd'; k uuid:=gen_random_uuid(); r jsonb; begin
 begin perform public.credit_verified_activity(u,k,'v-salto-parado','test-only','test-only','synthetic_pose_replay',30,'accepted'); raise exception 'synthetic accepted'; exception when others then if sqlerrm<>'UNVERIFIED_EVIDENCE' then raise; end if; end;
 r:=public.credit_verified_activity(u,k,'v-salto-parado','test-only','test-only','authorized_capture',30,'accepted');
 if r->>'reward'<>'10' or (r->>'score')::numeric<>100 then raise exception 'incorrect reward %',r; end if;
 if public.credit_verified_activity(u,k,'v-salto-parado','test-only','test-only','authorized_capture',30,'accepted')->>'duplicate'<>'true' then raise exception 'duplicate not idempotent'; end if;
 perform public.credit_verified_activity(u,gen_random_uuid(),'v-salto-parado','test-only','test-only','authorized_capture',30,'accepted');
 perform public.credit_verified_activity(u,gen_random_uuid(),'v-salto-parado','test-only','test-only','authorized_capture',30,'accepted');
 begin perform public.credit_verified_activity(u,gen_random_uuid(),'v-salto-parado','test-only','test-only','authorized_capture',30,'accepted'); raise exception 'daily limit bypass'; exception when others then if sqlerrm<>'DAILY_ATTEMPT_LIMIT' then raise; end if; end;
end $$;
reset role;
do $$ begin if (select count(*) from public.coin_transactions where reason='verified_activity')<>3 then raise exception 'credit duplicate'; end if; end $$;
rollback;
\echo 'verified-activity: disabled real policy, trusted role, idempotency and daily limit passed'
