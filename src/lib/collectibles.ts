// Colecionáveis: tipos e helpers puros (sem React) — os testes unitários
// importam este arquivo direto via node --test.
import type { SupabaseClient } from "@supabase/supabase-js";

// Um item do catálogo: código, coleção, nome, preço em moedas, arte, se é secreto e a série.
export type CollectibleItem = {
  id: string; collection: string; title: string; price_coins: number; asset: string;
  secret?: boolean; series?: string | null;
};
// O que o atleta tem: a lista de itens comprados e o item equipado no perfil, se houver.
export type Collectibles = { owned: string[]; equipped: string | null };

// Textos e cores de apresentação de cada coleção na tela.
export type CollectionMeta = {
  title: string; tagline: string; kind: string;
  tag?: string; tagTone?: "lime" | "lilac" | "gold"; dark?: boolean;
};

// As quatro coleções do app, pelo código usado no banco.
export const COLLECTION_META: Record<string, CollectionMeta> = {
  "pins-quadra": {
    title: "Pins de Quadra", tagline: "Insígnias de jogo para o seu perfil",
    kind: "INSÍGNIAS DIGITAIS",
  },
  "camisas": {
    title: "Camisas Clássicas", tagline: "Mantos que contam história",
    kind: "CAMISAS DIGITAIS", tag: "NOVO", tagTone: "lime",
  },
  "tenis": {
    title: "Tênis de Salto", tagline: "Pisantes que fazem você voar",
    kind: "TÊNIS DIGITAIS",
  },
  "cofre-fundador": {
    title: "Cofre do Fundador", tagline: "Itens que só fundadores têm",
    kind: "EDIÇÃO FUNDADOR", tag: "EXCLUSIVO", tagTone: "gold", dark: true,
  },
};

// Lê os colecionáveis do perfil de forma segura, aceitando dados ausentes ou fora do formato.
export function collectiblesOf(profile: { collectibles?: unknown }): Collectibles {
  const c = profile.collectibles as Partial<Collectibles> | null | undefined;
  return {
    owned: Array.isArray(c?.owned) ? c.owned.filter((x): x is string => typeof x === "string") : [],
    equipped: typeof c?.equipped === "string" ? c.equipped : null,
  };
}

// Conta quantos itens de uma coleção o atleta já tem, para mostrar o progresso, como 3 de 10.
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

// O catálogo é lido do banco uma vez e guardado na memória enquanto o app estiver aberto.
// Os preços exibidos são só informativos: a compra sempre confere o preço no servidor.
let catalogCache: CollectibleItem[] | null = null;
export async function loadCatalog(sb: SupabaseClient): Promise<CollectibleItem[]> {
  if (catalogCache) return catalogCache;
  const { data, error } = await sb.from("collectible_catalog")
    .select("id,collection,title,price_coins,asset,secret,series").order("price_coins");
  if (!error) catalogCache = (data as CollectibleItem[]) ?? [];
  return catalogCache ?? [];
}
