-- Registra uma atividade medida no aparelho e credita moedas na primeira
-- passada do exercício. user_id vem do JWT — o cliente não escolhe quem pontua.
begin;
create or replace function public.atleta10_record_activity(p_exercise text, p_score numeric, p_passed boolean, p_coins integer)
returns json language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); awarded integer:=0; r public.activities;
begin
 if uid is null then raise exception 'auth_required' using errcode='P0001'; end if;
 if p_exercise is null or char_length(p_exercise)>60 or p_passed is null
  or coalesce(p_score,-1)<0 or p_score>400 or coalesce(p_coins,-1)<0 or p_coins>500 then
  raise exception 'invalid_activity' using errcode='P0001';
 end if;
 if p_passed and not exists(select 1 from public.activities where user_id=uid and exercise_id=p_exercise and passed) then
  awarded:=p_coins;
 end if;
 insert into public.activities(user_id,exercise_id,score,passed,coins_awarded)
  values(uid,p_exercise,p_score,p_passed,awarded) returning * into r;
 if awarded>0 then update public.profiles set coins=coins+awarded where id=uid; end if;
 return json_build_object('id',r.id,'exercise_id',r.exercise_id,'score',r.score,'passed',r.passed,'coins_awarded',r.coins_awarded);
end $$;
revoke all on function public.atleta10_record_activity(text,numeric,boolean,integer) from public,anon;
grant execute on function public.atleta10_record_activity(text,numeric,boolean,integer) to authenticated;
commit;
