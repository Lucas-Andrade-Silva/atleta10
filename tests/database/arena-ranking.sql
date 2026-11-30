\set ON_ERROR_STOP on
\ir ../../supabase/arena-ranking.sql
begin;
update public.profiles set coins=350,lifetime_coins=350 where id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
set local role authenticated;
set local request.jwt.claim.sub='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
select public.shop_buy('shirt-elite');
select public.shop_equip('shirt','shirt-elite');
select public.avatar_save('#B87A52','curly');
do $$ begin
 if not exists(select 1 from public.friend_group_ranking_cosmetics((select id from public.my_friend_groups() limit 1)) where is_me and coins=350 and avatar->'loadout'->'shirt'->>'id'='shirt-elite') then raise exception 'cosmetic ranking missing'; end if;
end $$;
set local request.jwt.claim.sub='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
do $$ begin
 if exists(select 1 from public.friend_group_ranking_cosmetics((select id from public.my_friend_groups() limit 1))) then raise exception 'ranking leak'; end if;
end $$;
rollback;
\echo 'arena-ranking: cosmetic projection and lifetime balance passed'
