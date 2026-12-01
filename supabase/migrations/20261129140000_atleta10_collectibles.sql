-- Colecionáveis: catálogo e preços no servidor; ownership e equipado no perfil
-- só mudam pelas RPCs (o cliente nunca escreve a coluna).

-- Cada perfil ganha a lista de itens comprados e o item equipado, começando vazia.
alter table public.profiles
  add column if not exists collectibles jsonb not null default '{"owned":[],"equipped":null}'::jsonb;

-- profiles tem update próprio via RLS: tira a coluna do escopo do cliente.
revoke update (collectibles) on public.profiles from anon, authenticated;

-- Catálogo dos colecionáveis, com coleção, nome, preço em moedas e arte. Qualquer pessoa logada
-- pode ler, mas só uma migração pode alterar.
create table if not exists public.collectible_catalog (
  id text primary key check (char_length(id) <= 60),
  collection text not null check (char_length(collection) <= 60),
  title text not null check (char_length(title) <= 80),
  price_coins integer not null check (price_coins > 0),
  asset text not null check (char_length(asset) <= 40)
);
alter table public.collectible_catalog enable row level security;
create policy collectible_catalog_read on public.collectible_catalog
  for select to authenticated using (true);
revoke all on public.collectible_catalog from anon, authenticated;
grant select on public.collectible_catalog to authenticated;

-- Itens iniciais das três primeiras coleções: pins, camisas e tênis.
insert into public.collectible_catalog (id, collection, title, price_coins, asset) values
  -- pins-quadra
  ('pin-rede','pins-quadra','Pin Rede',100,'pin-rede'),
  ('pin-bola','pins-quadra','Pin Bola',150,'pin-bola'),
  ('pin-raio','pins-quadra','Pin Relâmpago',300,'pin-raio'),
  ('pin-medalha','pins-quadra','Pin Medalha',450,'pin-medalha'),
  ('pin-coroa','pins-quadra','Pin Coroa',800,'pin-coroa'),
  -- camisas
  ('camisa-10','camisas','Camisa 10',600,'camisa-10'),
  ('camisa-classica','camisas','Camisa Clássica',900,'camisa-classica'),
  ('camisa-lenda','camisas','Camisa Lenda',1500,'camisa-lenda'),
  ('camisa-selecao','camisas','Camisa Seleção',2200,'camisa-selecao'),
  -- tenis
  ('tenis-base','tenis','Tênis Base',1000,'tenis-base'),
  ('tenis-air','tenis','Tênis Air',2500,'tenis-air'),
  ('tenis-elite','tenis','Tênis Elite',5000,'tenis-elite')
on conflict (id) do nothing;

-- Compra um item do catálogo. Confere, numa mesma operação, se o item existe, se a pessoa ainda
-- não o tem e se o saldo cobre o preço lido do catálogo, e devolve o novo saldo.
create or replace function public.atleta10_buy_collectible(p_id text) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  price integer;
  bal integer;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select c.price_coins into price from public.collectible_catalog c where c.id = p_id;
  if price is null then raise exception 'COLLECTIBLE_NOT_FOUND'; end if;
  -- append atômico: o WHERE re-avalia na versão nova da linha sob READ COMMITTED,
  -- então um concorrente que já gravou o item vê 0 linhas e cai no erro.
  update public.profiles p
    set collectibles = jsonb_set(p.collectibles, '{owned}', p.collectibles -> 'owned' || to_jsonb(p_id))
    where p.id = uid and not (p.collectibles -> 'owned' ? p_id);
  if not found then raise exception 'ALREADY_OWNED'; end if;
  -- debita numa linha só: falha se o saldo não cobrir
  update public.profiles p set coins = p.coins - price
    where p.id = uid and p.coins >= price
    returning coins into bal;
  if bal is null then raise exception 'NOT_ENOUGH_COINS'; end if;
  return bal;
end $$;

-- Equipa um item que a pessoa possui, ou tira o equipado quando recebe nada.
create or replace function public.atleta10_equip_collectible(p_id text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if p_id is not null and not exists (
    select 1 from public.profiles p where p.id = uid and p.collectibles -> 'owned' ? p_id
  ) then raise exception 'NOT_OWNED'; end if;
  update public.profiles p
    set collectibles = jsonb_set(p.collectibles, '{equipped}', coalesce(to_jsonb(p_id), 'null'::jsonb))
    where p.id = uid;
end $$;

-- Só pessoas logadas podem comprar e equipar.
revoke all on function public.atleta10_buy_collectible(text) from public;
revoke all on function public.atleta10_equip_collectible(text) from public;
revoke execute on function public.atleta10_buy_collectible(text) from anon;
revoke execute on function public.atleta10_equip_collectible(text) from anon;
grant execute on function public.atleta10_buy_collectible(text) to authenticated;
grant execute on function public.atleta10_equip_collectible(text) to authenticated;
