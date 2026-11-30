-- Additive release candidate. Apply once after the existing migrations, only after QA.
begin;
alter table public.profiles add column lifetime_coins integer not null default 0 check(lifetime_coins>=0);
update public.profiles set lifetime_coins=coins;
create table public.shop_items(
 id text primary key, name text not null, slot text not null check(slot in ('shirt','shorts','shoes','frame','theme','badge')),
 price integer not null check(price>=0), color text not null check(color ~ '^#[0-9A-Fa-f]{6}$'), active boolean not null default true,
 unique(id,slot)
);
insert into public.shop_items(id,name,slot,price,color) values
 ('shirt-elite','Uniforme Elite','shirt',150,'#CFF500'),('shirt-violet','Uniforme Violeta','shirt',100,'#A78BFA'),
 ('shorts-pro','Shorts Pro','shorts',100,'#7B3FF2'),('shoes-nitro','Tênis Nitro','shoes',200,'#4D8DFF'),
 ('frame-gold','Moldura Ouro','frame',250,'#EAB308'),('badge-arena','Emblema Arena','badge',400,'#F97316'),
 ('theme-violet','Tema Violeta','theme',300,'#7B3FF2'),('theme-ocean','Tema Ocean','theme',300,'#38BDF8'),
 ('theme-midnight','Tema Midnight','theme',200,'#CFF500');
create table public.user_inventory(
 user_id uuid not null references public.profiles(id) on delete cascade, item_id text not null references public.shop_items(id),
 acquired_at timestamptz not null default now(), primary key(user_id,item_id)
);
create table public.user_loadout(
 user_id uuid not null references public.profiles(id) on delete cascade, slot text not null, item_id text not null,
 primary key(user_id,slot), foreign key(user_id,item_id) references public.user_inventory(user_id,item_id) on delete cascade,
 foreign key(item_id,slot) references public.shop_items(id,slot)
);
create table public.avatar_preferences(
 user_id uuid primary key references public.profiles(id) on delete cascade,
 skin text not null check(skin in ('#F2C9A5','#D9A27A','#B87A52','#8D5A3B','#5E3B26')),
 hair text not null check(hair in ('short','curly','long'))
);
create table public.coin_transactions(
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
 delta integer not null check(delta<>0), reason text not null check(reason in ('opening','purchase','verified_activity','verified_duel')),
 ref text not null, balance_after integer not null check(balance_after>=0), created_at timestamptz not null default now(),
 unique(user_id,reason,ref)
);
insert into public.coin_transactions(user_id,delta,reason,ref,balance_after)
 select id,coins,'opening','initial',coins from public.profiles where coins>0;
create table public.competitive_ratings(
 user_id uuid not null references public.profiles(id) on delete cascade, sport text not null check(sport in ('volleyball','basketball')),
 rating integer not null default 1000 check(rating>=0), wins integer not null default 0 check(wins>=0),
 losses integer not null default 0 check(losses>=0), draws integer not null default 0 check(draws>=0), primary key(user_id,sport)
);
alter table public.shop_items enable row level security;
alter table public.user_inventory enable row level security;
alter table public.user_loadout enable row level security;
alter table public.avatar_preferences enable row level security;
alter table public.coin_transactions enable row level security;
alter table public.competitive_ratings enable row level security;
revoke all on public.shop_items,public.user_inventory,public.user_loadout,public.avatar_preferences,public.coin_transactions,public.competitive_ratings from public,anon,authenticated;
grant select on public.shop_items,public.user_inventory,public.user_loadout,public.avatar_preferences,public.coin_transactions,public.competitive_ratings to authenticated;
create policy shop_active_read on public.shop_items for select to authenticated using(active);
create policy inventory_own_read on public.user_inventory for select to authenticated using(user_id=(select auth.uid()));
create policy loadout_own_read on public.user_loadout for select to authenticated using(user_id=(select auth.uid()));
create policy avatar_own_read on public.avatar_preferences for select to authenticated using(user_id=(select auth.uid()));
create policy coins_own_read on public.coin_transactions for select to authenticated using(user_id=(select auth.uid()));
create policy ratings_own_read on public.competitive_ratings for select to authenticated using(user_id=(select auth.uid()));
-- Public RPC entrypoints deliberately use definer for restricted writes; identity comes only from auth.uid().
create or replace function public.shop_buy(p_item text) returns integer
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); cost integer; balance integer;
begin
 if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
 select coins into balance from public.profiles where id=uid and adult_confirmed for update;
 if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
 if exists(select 1 from public.user_inventory where user_id=uid and item_id=p_item) then return balance; end if;
 select price into cost from public.shop_items where id=p_item and active;
 if not found then raise exception 'ITEM_NOT_FOUND'; end if;
 if balance<cost then raise exception 'INSUFFICIENT_COINS'; end if;
 update public.profiles set coins=coins-cost where id=uid returning coins into balance;
 insert into public.user_inventory(user_id,item_id) values(uid,p_item);
 if cost>0 then insert into public.coin_transactions(user_id,delta,reason,ref,balance_after) values(uid,-cost,'purchase',p_item,balance); end if;
 return balance;
end $$;
create or replace function public.shop_equip(p_slot text,p_item text) returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
 if p_slot not in ('shirt','shorts','shoes','frame','theme','badge') then raise exception 'INVALID_SLOT'; end if;
 if not exists(select 1 from public.profiles where id=uid and adult_confirmed) then raise exception 'PROFILE_NOT_FOUND'; end if;
 if p_item is null then delete from public.user_loadout where user_id=uid and slot=p_slot; return; end if;
 if not exists(select 1 from public.user_inventory i join public.shop_items s on s.id=i.item_id where i.user_id=uid and i.item_id=p_item and s.slot=p_slot) then raise exception 'ITEM_NOT_OWNED'; end if;
 insert into public.user_loadout(user_id,slot,item_id) values(uid,p_slot,p_item)
 on conflict(user_id,slot) do update set item_id=excluded.item_id;
end $$;
create or replace function public.avatar_save(p_skin text,p_hair text) returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if uid is null or not exists(select 1 from public.profiles where id=uid and adult_confirmed) then raise exception 'NOT_AUTHENTICATED'; end if;
 insert into public.avatar_preferences(user_id,skin,hair) values(uid,p_skin,p_hair)
 on conflict(user_id) do update set skin=excluded.skin,hair=excluded.hair;
end $$;
-- Existing league RPC return shape retained for backward compatibility; "coins" now means earned lifetime points.
create or replace function public.join_league() returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  my_tier smallint;
  current_league uuid;
  current_tier smallint;
  lid uuid;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select public.atleta10_league_tier(lifetime_coins) into my_tier from public.profiles where id = uid;
  if my_tier is null then raise exception 'PROFILE_NOT_FOUND'; end if;

  select m.league_id, l.tier into current_league, current_tier
    from public.league_members m join public.leagues l on l.id = m.league_id
    where m.user_id = uid;
  if current_league is not null and current_tier = my_tier then
    return current_league;
  end if;

  perform pg_advisory_xact_lock(hashtext('atleta10_league_tier_' || my_tier));
  delete from public.league_members where user_id = uid;

  select l.id into lid
    from public.leagues l
    left join public.league_members m on m.league_id = l.id
    where l.tier = my_tier
    group by l.id
    having count(m.user_id) < 20
    order by l.created_at
    limit 1;
  if lid is null then
    insert into public.leagues (tier) values (my_tier) returning id into lid;
  end if;

  insert into public.league_members (user_id, league_id) values (uid, lid);
  return lid;
end $$;
create or replace function public.league_ranking()
returns table (rank integer, display_name text, avatar_path text, coins integer, is_me boolean, tier smallint)
language sql stable security definer set search_path = '' as $$
  with mine as (
    select m.league_id, l.tier from public.league_members m
    join public.leagues l on l.id = m.league_id
    where m.user_id = auth.uid()
  )
  select
    (row_number() over (order by p.lifetime_coins desc, lm.joined_at))::integer,
    p.display_name, p.avatar_path, p.lifetime_coins, p.id = auth.uid(), mine.tier
  from mine
  join public.league_members lm on lm.league_id = mine.league_id
  join public.profiles p on p.id = lm.user_id
  order by 1
$$;
create or replace function public.friend_group_ranking(p_group uuid)
returns table (rank integer, display_name text, avatar_path text, coins integer, is_me boolean)
language sql stable security definer set search_path = '' as $$
  select
    (row_number() over (order by p.lifetime_coins desc, m.joined_at))::integer,
    p.display_name, p.avatar_path, p.lifetime_coins, p.id = auth.uid()
  from public.friend_group_members m
  join public.profiles p on p.id = m.user_id
  where m.group_id = p_group
    and exists (select 1 from public.friend_group_members me
                where me.group_id = p_group and me.user_id = auth.uid())
  order by 1
$$;
revoke all on function public.shop_buy(text),public.shop_equip(text,text),public.avatar_save(text,text) from public,anon,authenticated;
grant execute on function public.shop_buy(text),public.shop_equip(text,text),public.avatar_save(text,text) to authenticated;
commit;
