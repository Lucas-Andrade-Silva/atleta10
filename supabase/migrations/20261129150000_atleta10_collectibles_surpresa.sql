-- Colecionáveis v2: itens secretos (arte só revela a quem possui), séries
-- dentro de cada coleção e o Pacote Surpresa (resgate aleatório estilo gacha).

-- Novas colunas do catálogo: se o item é secreto e a série a que pertence dentro da coleção.
alter table public.collectible_catalog
  add column if not exists secret boolean not null default false,
  add column if not exists series text;

-- Séries dos itens já existentes (seções do detalhe da coleção).
update public.collectible_catalog set series = 'Essenciais' where id in ('pin-rede','pin-bola','pin-raio');
update public.collectible_catalog set series = 'Relíquias' where id in ('pin-medalha','pin-coroa');
update public.collectible_catalog set series = 'Retrô' where id in ('camisa-10','camisa-classica');
update public.collectible_catalog set series = 'Lendárias' where id in ('camisa-lenda','camisa-selecao');
update public.collectible_catalog set series = 'Performance' where collection = 'tenis';

-- Coleção exclusiva: itens secretos — na vitrine aparecem só como "?" até virarem seus.
insert into public.collectible_catalog (id, collection, title, price_coins, asset, secret, series) values
  ('selo-fundador','cofre-fundador','Selo do Fundador',2000,'selo-fundador',true,'Fundadores'),
  ('coroa-fundador','cofre-fundador','Coroa do Fundador',3500,'coroa-fundador',true,'Fundadores'),
  ('manto-10','cofre-fundador','Manto 10',5000,'manto-10',true,'Fundadores')
on conflict (id) do nothing;

-- Pacote Surpresa: cobra o preço do item mais barato ainda não possuído e
-- entrega um item aleatório da coleção — a graça é poder vir um mais caro.
create or replace function public.atleta10_open_pack(p_collection text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  price integer;
  pick text;
  bal integer;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;

  select min(c.price_coins) into price
    from public.collectible_catalog c
    where c.collection = p_collection
      and not exists (select 1 from public.profiles p
                      where p.id = uid and p.collectibles -> 'owned' ? c.id);
  if price is null then raise exception 'PACK_EMPTY'; end if;

  select c.id into pick
    from public.collectible_catalog c
    where c.collection = p_collection
      and not exists (select 1 from public.profiles p
                      where p.id = uid and p.collectibles -> 'owned' ? c.id)
    order by random() limit 1;

  update public.profiles p
    set collectibles = jsonb_set(p.collectibles, '{owned}', p.collectibles -> 'owned' || to_jsonb(pick))
    where p.id = uid and not (p.collectibles -> 'owned' ? pick);
  if not found then raise exception 'ALREADY_OWNED'; end if;

  update public.profiles p set coins = p.coins - price
    where p.id = uid and p.coins >= price
    returning coins into bal;
  if bal is null then raise exception 'NOT_ENOUGH_COINS'; end if;
  return pick;
end $$;

-- Só pessoas logadas podem abrir pacotes.
revoke all on function public.atleta10_open_pack(text) from public;
revoke execute on function public.atleta10_open_pack(text) from anon;
grant execute on function public.atleta10_open_pack(text) to authenticated;
