begin;
create or replace function public.league_ranking_cosmetics()
returns table(rank integer,display_name text,avatar_path text,coins integer,is_me boolean,tier smallint,avatar jsonb)
language sql stable security definer set search_path='' as $$
 with mine as (select m.league_id,l.tier from public.league_members m join public.leagues l on l.id=m.league_id where m.user_id=auth.uid())
 select row_number() over(order by p.lifetime_coins desc,lm.joined_at,p.id)::integer,p.display_name,p.avatar_path,p.lifetime_coins,p.id=auth.uid(),mine.tier,
 case when av.user_id is null and not exists(select 1 from public.user_loadout ul where ul.user_id=p.id) then null else jsonb_build_object('skin',coalesce(av.skin,'#B87A52'),'hair',coalesce(av.hair,'short'),'loadout',coalesce((select jsonb_object_agg(ul.slot,to_jsonb(si)) from public.user_loadout ul join public.shop_items si on si.id=ul.item_id where ul.user_id=p.id),'{}'::jsonb)) end
 from mine join public.league_members lm on lm.league_id=mine.league_id join public.profiles p on p.id=lm.user_id left join public.avatar_preferences av on av.user_id=p.id order by 1
$$;
create or replace function public.friend_group_ranking_cosmetics(p_group uuid)
returns table(rank integer,display_name text,avatar_path text,coins integer,is_me boolean,avatar jsonb)
language sql stable security definer set search_path='' as $$
 select row_number() over(order by p.lifetime_coins desc,m.joined_at,p.id)::integer,p.display_name,p.avatar_path,p.lifetime_coins,p.id=auth.uid(),
 case when av.user_id is null and not exists(select 1 from public.user_loadout ul where ul.user_id=p.id) then null else jsonb_build_object('skin',coalesce(av.skin,'#B87A52'),'hair',coalesce(av.hair,'short'),'loadout',coalesce((select jsonb_object_agg(ul.slot,to_jsonb(si)) from public.user_loadout ul join public.shop_items si on si.id=ul.item_id where ul.user_id=p.id),'{}'::jsonb)) end
 from public.friend_group_members m join public.profiles p on p.id=m.user_id left join public.avatar_preferences av on av.user_id=p.id
 where m.group_id=p_group and exists(select 1 from public.friend_group_members me where me.group_id=p_group and me.user_id=auth.uid()) order by 1
$$;
revoke all on function public.league_ranking_cosmetics(),public.friend_group_ranking_cosmetics(uuid) from public,anon,authenticated;
grant execute on function public.league_ranking_cosmetics(),public.friend_group_ranking_cosmetics(uuid) to authenticated;
commit;
