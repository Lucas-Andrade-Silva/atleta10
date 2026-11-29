-- Atleta10: progressão de exercícios (gerado por scripts/gen-progression-sql.mjs; não editar à mão).
-- Regra: o nível 1 de cada trilha está sempre liberado; os seguintes exigem, no
-- exercício anterior, uma melhor nota >= unlock_score. O gatilho em activities
-- recusa tentativa de exercício bloqueado, qualquer que seja o caminho de escrita.

create table if not exists public.exercise_progression (
  exercise_id text primary key,
  requires text references public.exercise_progression (exercise_id) deferrable initially deferred,
  unlock_score numeric(8, 2),
  check ((requires is null) = (unlock_score is null))
);
alter table public.exercise_progression enable row level security;
create policy exercise_progression_read on public.exercise_progression for select to authenticated using (true);
revoke all on public.exercise_progression from anon, authenticated;
grant select on public.exercise_progression to authenticated;

delete from public.exercise_progression;
insert into public.exercise_progression (exercise_id, requires, unlock_score) values
  ('v-salto-parado', null, null),
  ('v-bloqueio', 'v-salto-parado', 60),
  ('v-alcance', 'v-bloqueio', 60),
  ('v-ataque-2p', 'v-alcance', 60),
  ('v-ataque', 'v-ataque-2p', 60),
  ('v-bloqueios-repetidos', 'v-ataque', 60),
  ('v-deslocamento', null, null),
  ('v-passo-cruzado', 'v-deslocamento', 60),
  ('v-sprint', 'v-passo-cruzado', 60),
  ('v-deslocamento-m', 'v-sprint', 60),
  ('v-reacao', 'v-deslocamento-m', 60),
  ('v-agachamento-livre', null, null),
  ('v-agachamento', 'v-agachamento-livre', 60),
  ('v-saltos', 'v-agachamento', 60),
  ('v-salto-lateral', 'v-saltos', 60),
  ('v-afundo-salto', 'v-salto-lateral', 60),
  ('v-toque-parede', null, null),
  ('v-toque', 'v-toque-parede', 60),
  ('v-toque-alto-baixo', 'v-toque', 60),
  ('v-toque-deslocamento', 'v-toque-alto-baixo', 60),
  ('v-levantamento-alvo', 'v-toque-deslocamento', 60),
  ('v-manchete-parede', null, null),
  ('v-manchete', 'v-manchete-parede', 60),
  ('v-toque-manchete', 'v-manchete', 60),
  ('v-manchete-deslocamento', 'v-toque-manchete', 60),
  ('v-recepcao-alvo', 'v-manchete-deslocamento', 60),
  ('v-saque-baixo', null, null),
  ('v-saque-cima', 'v-saque-baixo', 60),
  ('v-saque', 'v-saque-cima', 60),
  ('v-saque-viagem', 'v-saque', 60),
  ('v-saque-flutuante', 'v-saque-viagem', 60),
  ('v-ataque-sem-bola', null, null),
  ('v-ataque-parede', 'v-ataque-sem-bola', 60),
  ('v-ataque-lancado', 'v-ataque-parede', 60),
  ('v-ataque-direcao', 'v-ataque-lancado', 60),
  ('v-ataque-velocidade', 'v-ataque-direcao', 60),
  ('v-maos-bloqueio', null, null),
  ('v-bloqueio-tempo', 'v-maos-bloqueio', 60),
  ('v-bloqueio-deslocamento', 'v-bloqueio-tempo', 60),
  ('v-bloqueio-duplo', 'v-bloqueio-deslocamento', 60),
  ('v-base-defesa', null, null),
  ('v-defesa-frente', 'v-base-defesa', 60),
  ('v-defesa-lateral', 'v-defesa-frente', 60),
  ('v-mergulho', 'v-defesa-lateral', 60),
  ('v-prancha', null, null),
  ('v-mobilidade-ombro', 'v-prancha', 60),
  ('v-equilibrio', 'v-mobilidade-ombro', 60),
  ('v-aterrissagem', 'v-equilibrio', 60),
  ('v-circuito', null, null),
  ('v-sprints-repetidos', 'v-circuito', 60),
  ('v-toque-60', 'v-sprints-repetidos', 60),
  ('b-salto-parado', null, null),
  ('b-rebote', 'b-salto-parado', 60),
  ('b-alcance', 'b-rebote', 60),
  ('b-salto-2p', 'b-alcance', 60),
  ('b-rebotes-repetidos', 'b-salto-2p', 60),
  ('b-deslize', null, null),
  ('b-5105', 'b-deslize', 60),
  ('b-t-drill', 'b-5105', 60),
  ('b-closeout', 'b-t-drill', 60),
  ('b-reacao', 'b-closeout', 60),
  ('b-agachamento', null, null),
  ('b-agachamento-salto', 'b-agachamento', 60),
  ('b-saltos-continuos', 'b-agachamento-salto', 60),
  ('b-salto-unipodal', 'b-saltos-continuos', 60),
  ('b-salto-lateral', 'b-salto-unipodal', 60),
  ('b-drible-forte', null, null),
  ('b-drible-fraca', 'b-drible-forte', 60),
  ('b-drible-alternado', 'b-drible-fraca', 60),
  ('b-drible-baixo', 'b-drible-alternado', 60),
  ('b-entre-pernas', 'b-drible-baixo', 60),
  ('b-costas', 'b-entre-pernas', 60),
  ('b-zigue-zague', 'b-costas', 60),
  ('b-combo', 'b-zigue-zague', 60),
  ('b-passe-peito', null, null),
  ('b-passe-picado', 'b-passe-peito', 60),
  ('b-passe-cabeca', 'b-passe-picado', 60),
  ('b-passe-drible', 'b-passe-cabeca', 60),
  ('b-passe-alvo', 'b-passe-drible', 60),
  ('b-mecanica', null, null),
  ('b-perto', 'b-mecanica', 60),
  ('b-lance-livre', 'b-perto', 60),
  ('b-media', 'b-lance-livre', 60),
  ('b-arremesso-salto', 'b-media', 60),
  ('b-tres', 'b-arremesso-salto', 60),
  ('b-pull-up', 'b-tres', 60),
  ('b-bandeja', null, null),
  ('b-bandeja-dir', 'b-bandeja', 60),
  ('b-bandeja-esq', 'b-bandeja-dir', 60),
  ('b-reversa', 'b-bandeja-esq', 60),
  ('b-gancho', 'b-reversa', 60),
  ('b-contato', 'b-gancho', 60),
  ('b-box-out', null, null),
  ('b-rebote-tabela', 'b-box-out', 60),
  ('b-rebote-saida', 'b-rebote-tabela', 60),
  ('b-base-def', null, null),
  ('b-deslize-bracos', 'b-base-def', 60),
  ('b-contestacao', 'b-deslize-bracos', 60),
  ('b-recuperacao', 'b-contestacao', 60),
  ('b-prancha', null, null),
  ('b-tornozelo', 'b-prancha', 60),
  ('b-equilibrio', 'b-tornozelo', 60),
  ('b-aterrissagem', 'b-equilibrio', 60),
  ('b-suicide', null, null),
  ('b-drible-60', 'b-suicide', 60),
  ('b-arremessos-60', 'b-drible-60', 60);

-- Liberado para o usuário? Exercício desconhecido conta como bloqueado.
create or replace function public.exercise_unlocked(p_user uuid, p_exercise text) returns boolean
  language sql stable security definer set search_path = public as $$
  select case
    when p.exercise_id is null then false
    when p.requires is null then true
    else coalesce((select max(a.score) from public.activities a
                   where a.user_id = p_user and a.exercise_id = p.requires), 0) >= p.unlock_score
  end
  from (select 1) one
  left join public.exercise_progression p on p.exercise_id = p_exercise;
$$;
revoke execute on function public.exercise_unlocked(uuid, text) from public, anon;
grant execute on function public.exercise_unlocked(uuid, text) to authenticated;

create or replace function public.activities_check_unlocked() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if not public.exercise_unlocked(new.user_id, new.exercise_id) then
    raise exception 'exercicio_bloqueado: % ainda nao foi liberado para este usuario', new.exercise_id
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke execute on function public.activities_check_unlocked() from public, anon, authenticated;

drop trigger if exists activities_check_unlocked on public.activities;
create trigger activities_check_unlocked before insert on public.activities
  for each row execute function public.activities_check_unlocked();
