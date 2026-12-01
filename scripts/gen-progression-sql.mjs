// Gera a migration de progressão a partir de src/lib/catalog.ts, para o banco e o
// app usarem exatamente a mesma cadeia de pré-requisitos.
// Uso: node scripts/gen-progression-sql.mjs > supabase/migrations/20261129120000_atleta10_progressao.sql
import { EXERCISES, prerequisiteOf } from "../src/lib/catalog.ts";

// Coloca um texto entre aspas simples, no formato do SQL, dobrando as aspas internas.
const q = s => `'${String(s).replace(/'/g, "''")}'`;
// Uma linha da tabela para cada exercício: o código, o exercício anterior da trilha e a nota
// que precisa ser alcançada nele. O primeiro nível de cada trilha não tem pré-requisito.
const rows = EXERCISES.map(e => {
  const prev = prerequisiteOf(e);
  return `  (${q(e.id)}, ${prev ? q(prev.id) : "null"}, ${prev ? prev.unlockScore : "null"})`;
});

// Escreve a migration completa na saída. O texto abaixo é o próprio SQL gerado.
process.stdout.write(`-- Atleta10: progressão de exercícios (gerado por scripts/gen-progression-sql.mjs; não editar à mão).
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
${rows.join(",\n")};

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
`);
