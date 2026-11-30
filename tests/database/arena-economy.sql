\set ON_ERROR_STOP on
\ir ../../supabase/arena-economy.sql
begin;
update public.profiles set coins=350,lifetime_coins=350 where id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
set local role authenticated;
set local request.jwt.claim.sub='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
do $$ begin
 if public.shop_buy('shirt-elite')<>200 then raise exception 'bad debit'; end if;
 if public.shop_buy('shirt-elite')<>200 then raise exception 'duplicate debit'; end if;
 if (select lifetime_coins from public.profiles where id=auth.uid())<>350 then raise exception 'rank changed'; end if;
 perform public.shop_equip('shirt','shirt-elite');
 perform public.avatar_save('#B87A52','curly');
 begin perform public.shop_buy('badge-arena'); raise exception 'expected insufficient'; exception when others then if sqlerrm<>'INSUFFICIENT_COINS' then raise; end if; end;
 begin perform public.shop_equip('shoes','shoes-nitro'); raise exception 'expected ownership'; exception when others then if sqlerrm<>'ITEM_NOT_OWNED' then raise; end if; end;
 if (select count(*) from public.coin_transactions where reason='purchase')<>1 then raise exception 'ledger mismatch'; end if;
 perform public.join_league();
 if (select tier from public.league_ranking() where is_me)<>2 then raise exception 'purchase changed tier'; end if;
end $$;
set local request.jwt.claim.sub='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
do $$ begin if exists(select 1 from public.user_inventory) or exists(select 1 from public.user_loadout) or exists(select 1 from public.avatar_preferences) then raise exception 'cross-account leak'; end if; end $$;
reset role;
do $$ begin if has_function_privilege('anon','public.shop_buy(text)','execute') or has_column_privilege('authenticated','public.profiles','lifetime_coins','update') then raise exception 'unsafe grant'; end if; end $$;
rollback;
\echo 'arena-economy: atomic purchase, isolation and stable ranking passed'
