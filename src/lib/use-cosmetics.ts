"use client";
import {useCallback,useEffect,useState} from "react";
import {supabase} from "@/lib/supabase";
import {useAuth} from "@/lib/auth";
import {DEFAULT_AVATAR,type Hair,type Item,type Loadout,type Slot} from "@/lib/cosmetics";
export function useCosmetics(){
 const {profile,refresh}=useAuth(); const uid=profile?.id;
 const [items,setItems]=useState<Item[]>([]),[owned,setOwned]=useState<string[]>([]),[loadout,setLoadout]=useState<Loadout>({}),[avatar,setAvatar]=useState(DEFAULT_AVATAR),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const reload=useCallback(async()=>{
 const sb=supabase();if(!sb||!uid){setItems([]);setOwned([]);setLoadout({});setAvatar(DEFAULT_AVATAR);setError("");setLoading(false);return}
 const [a,b,c,d]=await Promise.all([sb.from("shop_items").select("*").order("price"),sb.from("user_inventory").select("item_id").eq("user_id",uid),sb.from("user_loadout").select("slot,item_id").eq("user_id",uid),sb.from("avatar_preferences").select("skin,hair").eq("user_id",uid).maybeSingle()]);
 if(a.error||b.error||c.error||d.error){setError("Loja indisponível. Confira a migração do banco.");setLoading(false);return}
 const list=(a.data??[]) as Item[],byId=new Map(list.map(x=>[x.id,x]));const next:Loadout={};
 for(const r of c.data??[]){const it=byId.get(r.item_id);if(it)next[r.slot as Slot]=it}
 setItems(list);setOwned((b.data??[]).map(x=>x.item_id));setLoadout(next);setAvatar(d.data?{skin:d.data.skin as string,hair:d.data.hair as Hair}:DEFAULT_AVATAR);setError("");setLoading(false);
 },[uid]);
 useEffect(()=>{setLoading(true);void reload()},[reload]);
 async function mutate(name:string,args:Record<string,unknown>){
 const sb=supabase();if(!sb)throw Error("Banco indisponível");const {error:e}=await sb.rpc(name,args);if(e)throw Error(e.message.includes("INSUFFICIENT_COINS")?"Saldo insuficiente.":e.message.includes("ITEM_NOT_OWNED")?"Você não possui esse item.":"Não foi possível concluir a operação.");
 await Promise.all([reload(),refresh()]);window.dispatchEvent(new Event('atleta10-cosmetics'));
 }
 return {items,owned,loadout,avatar,loading,error,reload,buy:(id:string)=>mutate("shop_buy",{p_item:id}),equip:(slot:Slot,id:string|null)=>mutate("shop_equip",{p_slot:slot,p_item:id}),saveAvatar:(skin:string,hair:Hair)=>mutate("avatar_save",{p_skin:skin,p_hair:hair})};
}
