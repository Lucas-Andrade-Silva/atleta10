// Colecionáveis: tipos e helpers puros (sem React) — os testes unitários
// importam este arquivo direto via node --test.
import type { SupabaseClient } from "@supabase/supabase-js";

export type CollectibleItem = { id: string; collection: string; title: string; price_coins: number; asset: string };
export type Collectibles = { owned: string[]; equipped: string | null };

export const COLLECTION_META: Record<string, { title: string; tagline: string }> = {
  "pins-quadra": { title: "Pins de Quadra", tagline: "Insígnias de jogo para o seu perfil" },
  "camisas": { title: "Camisas Clássicas", tagline: "Mantos que contam história" },
  "tenis": { title: "Tênis de Salto", tagline: "Pisantes que fazem você voar" },
};

export function collectiblesOf(profile: { collectibles?: unknown }): Collectibles {
  const c = profile.collectibles as Partial<Collectibles> | null | undefined;
  return {
    owned: Array.isArray(c?.owned) ? c.owned.filter((x): x is string => typeof x === "string") : [],
    equipped: typeof c?.equipped === "string" ? c.equipped : null,
  };
}

export function collectionProgress(items: CollectibleItem[], owned: string[]) {
  const set = new Set(owned);
  return { have: items.filter(i => set.has(i.id)).length, total: items.length };
}

let catalogCache: CollectibleItem[] | null = null;
export async function loadCatalog(sb: SupabaseClient): Promise<CollectibleItem[]> {
  if (catalogCache) return catalogCache;
  const { data, error } = await sb.from("collectible_catalog")
    .select("id,collection,title,price_coins,asset").order("price_coins");
  if (!error) catalogCache = (data as CollectibleItem[]) ?? [];
  return catalogCache ?? [];
}
