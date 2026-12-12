-- T08 (C02/C03): exercise_unlocked era SECURITY DEFINER, executável por
-- authenticated e aceitava qualquer p_user, permitindo que um usuário sondasse
-- o progresso de outro. O app não chama essa função por RPC: o único consumidor
-- é o gatilho activities_check_unlocked (SECURITY DEFINER), e as inserções em
-- activities vêm do servidor, onde auth.uid() pode ser nulo. Por isso, em vez
-- de exigir p_user = auth.uid() (que quebraria o gatilho), revogamos o EXECUTE
-- de authenticated/anon e fixamos search_path vazio com nomes qualificados.
create or replace function public.exercise_unlocked(p_user uuid, p_exercise text) returns boolean
  language sql stable security definer set search_path = '' as $$
  select case
    when p.exercise_id is null then false
    when p.requires is null then true
    else coalesce((select max(a.score) from public.activities a
                   where a.user_id = p_user and a.exercise_id = p.requires), 0) >= p.unlock_score
  end
  from (select 1) one
  left join public.exercise_progression p on p.exercise_id = p_exercise;
$$;
revoke execute on function public.exercise_unlocked(uuid, text) from public, anon, authenticated;
