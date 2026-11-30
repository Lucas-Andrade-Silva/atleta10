// Colecionáveis: tipos e helpers puros (sem React) — os testes unitários
// importam este arquivo direto via node --test.
import type { SupabaseClient } from "@supabase/supabase-js";

export type CollectibleItem = {
  id: string; collection: string; title: string; price_coins: number; asset: string;
  secret?: boolean; series?: string | null;
};
export type Collectibles = { owned: string[]; equipped: string | null };

export type CollectionMeta = {
  title: string; tagline: string; kind: string; desc: string;
  tag?: string; tagTone?: "lime" | "lilac" | "gold"; dark?: boolean;
};

export const COLLECTION_META: Record<string, CollectionMeta> = {
  "pins-quadra": {
    title: "Pins de Quadra", tagline: "Insígnias de jogo para o seu perfil",
    kind: "INSÍGNIAS DIGITAIS",
    desc: "Colecione insígnias de jogo. Cada pin carrega uma conquista de quadra — resgate com moedas.",
  },
  "camisas": {
    title: "Camisas Clássicas", tagline: "Mantos que contam história",
    kind: "CAMISAS DIGITAIS", tag: "NOVO", tagTone: "lime",
    desc: "Mantos que contam história do jogo. Quanto mais rara a camisa, mais ela pesa no perfil.",
  },
  "tenis": {
    title: "Tênis de Salto", tagline: "Pisantes que fazem você voar",
    kind: "TÊNIS DIGITAIS",
    desc: "Pisantes feitos para quem mede salto. O Elite é para poucos — você sabe disso.",
  },
  "cofre-fundador": {
    title: "Cofre do Fundador", tagline: "Itens que só fundadores têm",
    kind: "EDIÇÃO FUNDADOR", tag: "EXCLUSIVO", tagTone: "gold", dark: true,
    desc: "Itens secretos de quem chegou primeiro. A arte só se revela para quem possui — até lá, é um mistério.",
  },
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

/** Preço do Pacote Surpresa: o mais barato ainda não possuído (mesma conta da RPC). */
export function packPriceOf(items: CollectibleItem[], owned: string[]) {
  const set = new Set(owned);
  const rest = items.filter(i => !set.has(i.id)).map(i => i.price_coins);
  return rest.length ? Math.min(...rest) : null;
}

/** Agrupa itens por série, preservando a ordem do catálogo. */
export function seriesGroups(items: CollectibleItem[]) {
  const m = new Map<string, CollectibleItem[]>();
  items.forEach(i => { const k = i.series ?? ""; const l = m.get(k) ?? []; l.push(i); m.set(k, l); });
  return [...m.entries()];
}

/** Raridade pelo preço — só rótulo visual, nada no banco. */
export function rarityOf(price: number) {
  if (price >= 2000) return { label: "Exclusivo", tone: "gold" as const };
  if (price >= 450) return { label: "Raro", tone: "lilac" as const };
  return { label: "Comum", tone: "lime" as const };
}

let catalogCache: CollectibleItem[] | null = null;
export async function loadCatalog(sb: SupabaseClient): Promise<CollectibleItem[]> {
  if (catalogCache) return catalogCache;
  const { data, error } = await sb.from("collectible_catalog")
    .select("id,collection,title,price_coins,asset,secret,series").order("price_coins");
  if (!error) catalogCache = (data as CollectibleItem[]) ?? [];
  return catalogCache ?? [];
}
