-- O gatilho que confere cada tentativa nova roda com permissão de dono e ainda
-- usava o caminho de busca public. O corpo dele já cita a função pelo esquema
-- (public.exercise_unlocked), então o caminho vazio não muda o comportamento e
-- impede que um objeto com o mesmo nome em outro esquema seja usado no lugar.
alter function public.activities_check_unlocked() set search_path = '';
