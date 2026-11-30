# 1X1 + Colecionáveis — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or executing-plans to implement this plan task-by-task.

**Goal:** Reimplementar o duelo 1X1 (dentro de /ranking, tema escuro) e a loja como sistema de colecionáveis (3ª subguia do /perfil), a partir de main, no estilo visual existente.

**Architecture:** Catálogo de colecionáveis no banco (fonte de preços), ownership/equipado em `profiles.collectibles` jsonb via RPCs `security definer`. Cliente renderiza catálogo lendo a tabela; ícones/cores vivem em `src/lib/collectibles.ts` (mapa `asset` → visual). Duelo = terceira opção do Segmented de `/ranking`; view dark reusa `.dark`, `.segmented-dark`, `.battle-*` de globals.css.

**Tech Stack:** Next.js 16 client pages, Supabase RPC, pg8000 para aplicar no remoto, node --test.

**Spec:** `docs/decisions/1x1-colecionaveis.md`

## Global Constraints
- Sem mudança de ícones (Phosphor), fontes ou tamanhos de fonte.
- Home, Evolução, TabBar, Ranking Liga/Amigos: intocados.
- Padrão do código: comentários e textos em pt-BR, `security definer set search_path = ''`, `friendlyError` para erros de RPC.
- Convenções existentes: `supabase()` pode retornar null (sempre checar), `useAuth().refresh()` após mutações, `sb.rpc("nome", {p_arg})`.

---

### Task 1: Migration `20261129140000_atleta10_collectibles.sql`

**Files:**
- Create: `supabase/migrations/20261129140000_atleta10_collectibles.sql`
- Test: `tests/database/collectibles.sql` (Task 5)

- [ ] **Step 1: Escrever a migration**

```sql
-- Colecionáveis: catálogo e preços no servidor; ownership e equipado no perfil
-- só mudam pelas RPCs (o cliente nunca escreve a coluna).

alter table public.profiles
  add column if not exists collectibles jsonb not null default '{"owned":[],"equipped":null}'::jsonb;

-- profiles tem update próprio via RLS: tira a coluna do escopo do cliente.
revoke update (collectibles) on public.profiles from anon, authenticated;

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
  if exists (select 1 from public.profiles p
             where p.id = uid and p.collectibles -> 'owned' ? p_id) then
    raise exception 'ALREADY_OWNED';
  end if;
  -- debita numa linha só: falha se o saldo não cobrir
  update public.profiles p set coins = p.coins - price
    where p.id = uid and p.coins >= price
    returning coins into bal;
  if bal is null then raise exception 'NOT_ENOUGH_COINS'; end if;
  update public.profiles p
    set collectibles = jsonb_set(p.collectibles, '{owned}', p.collectibles -> 'owned' || to_jsonb(p_id))
    where p.id = uid;
  return bal;
end $$;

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

revoke all on function public.atleta10_buy_collectible(text) from public;
revoke all on function public.atleta10_equip_collectible(text) from public;
grant execute on function public.atleta10_buy_collectible(text) to authenticated;
grant execute on function public.atleta10_equip_collectible(text) to authenticated;
```

- [ ] **Step 2: Validar localmente na base de teste do CI** — Task 5 cobre.

- [ ] **Step 3: Commit** `feat(db): migration de colecionáveis com catálogo e RPCs`

---

### Task 2: `src/lib/collectibles.ts` + arte + tipos

**Files:**
- Create: `src/lib/collectibles.ts`
- Create: `src/components/collectibles/collectible-art.tsx`
- Modify: `src/lib/auth.tsx` (Profile type)
- Modify: `src/lib/supabase.ts` (friendlyError map)
- Test: `tests/unit/collectibles.test.mjs` (Task 5)

**Interfaces (Produces):**
- `type CollectibleItem = { id: string; collection: string; title: string; price_coins: number; asset: string }`
- `type Collectibles = { owned: string[]; equipped: string | null }`
- `collectiblesOf(profile) → Collectibles` (tolera null/formato inesperado)
- `collectionProgress(items, owned) → { have: number; total: number }`
- `COLLECTION_META: Record<string, { title: string; tagline: string }>`
- `loadCatalog(sb) → Promise<CollectibleItem[]>` (cache em módulo)
- `ASSETS` e `<CollectibleArt asset size>` ficam em `collectible-art.tsx` — `collectibles.ts` não importa React/Phosphor para `node --test` importar direto (padrão `camera-checks.test.mjs`).

- [ ] **Step 1: Escrever `src/lib/collectibles.ts` (puro — sem React/Phosphor)**

```ts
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
  const { data } = await sb.from("collectible_catalog")
    .select("id,collection,title,price_coins,asset").order("price_coins");
  catalogCache = (data as CollectibleItem[]) ?? [];
  return catalogCache;
}
```

- [ ] **Step 2: `collectible-art.tsx`**

```tsx
import { Crown, Lightning, Medal, Question, Seal, Sneaker, SneakerMove, Sparkle, TShirt, Trophy, Volleyball } from "@phosphor-icons/react";

// asset (banco) → ícone e cor (app). Mesma paleta dos personagens 2D.
export const ASSETS: Record<string, { Icon: typeof Question; color: string }> = {
  "pin-rede": { Icon: Volleyball, color: "#F5C9BC" },
  "pin-bola": { Icon: Volleyball, color: "#BEE3F8" },
  "pin-raio": { Icon: Lightning, color: "#FFF3B0" },
  "pin-medalha": { Icon: Medal, color: "#D9C8F5" },
  "pin-coroa": { Icon: Crown, color: "#F9D5E5" },
  "camisa-10": { Icon: TShirt, color: "#C8E6C9" },
  "camisa-classica": { Icon: TShirt, color: "#FDF6E3" },
  "camisa-lenda": { Icon: Seal, color: "#F8C8B8" },
  "camisa-selecao": { Icon: Trophy, color: "#FFF3B0" },
  "tenis-base": { Icon: Sneaker, color: "#BEE3F8" },
  "tenis-air": { Icon: SneakerMove, color: "#D9C8F5" },
  "tenis-elite": { Icon: Sparkle, color: "#CFF500" },
};

/** Badge de colecionável: círculo na cor do item + ícone Phosphor. */
export default function CollectibleArt({ asset, size = 56, dim = false }: { asset: string; size?: number; dim?: boolean }) {
  const a = (ASSETS as Record<string, { Icon: typeof Question; color: string }>)[asset];
  const Icon = a?.Icon ?? Question;
  return (
    <span className="collectible-art" aria-hidden
      style={{ width: size, height: size, background: a?.color ?? "#E5E5EA", opacity: dim ? .45 : 1 }}>
      <Icon size={Math.round(size * .58)} weight="fill" />
    </span>
  );
}
```

CSS (adicionar em globals.css):
```css
.collectible-art { display: inline-grid; place-items: center; border-radius: 50%; color: var(--ink); }
```

- [ ] **Step 3: `auth.tsx` — Profile ganha `collectibles`**

```ts
  coins: number;
  collectibles: { owned: string[]; equipped: string | null } | null;
```

(`select("*")` já traz a coluna; perfis antigos sem a coluna chegam null → `collectiblesOf` trata.)

- [ ] **Step 4: `friendlyError`** — adicionar ao map ERRORS:

```ts
  COLLECTIBLE_NOT_FOUND: "Colecionável não encontrado.",
  NOT_ENOUGH_COINS: "Moedas insuficientes para essa compra.",
  ALREADY_OWNED: "Você já tem esse colecionável.",
  NOT_OWNED: "Você ainda não tem esse colecionável.",
```

- [ ] **Step 5: Commit** `feat(collectibles): lib de catálogo, arte e tipos`

---

### Task 3: Perfil — subguia "Colecionáveis" + item equipado

**Files:**
- Create: `src/components/collectibles/collections-tab.tsx`
- Modify: `src/app/perfil/page.tsx` (3ª subguia + chip equipado)
- Consume: Task 2 interfaces; `useAuth().refresh()`; `friendlyError`

- [ ] **Step 1: `collections-tab.tsx`** — lista → detalhe → compra/equipe

```tsx
"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CaretLeft, CoinVertical, Check } from "@phosphor-icons/react";
import { COLLECTION_META, collectionProgress, collectiblesOf, loadCatalog, type CollectibleItem } from "@/lib/collectibles";
import CollectibleArt from "./collectible-art";
import { friendlyError, supabase } from "@/lib/supabase";
import { useAuth, type Profile } from "@/lib/auth";

export default function CollectionsTab({ profile }: { profile: Profile }) {
  const { refresh } = useAuth();
  const sb = supabase();
  const [catalog, setCatalog] = useState<CollectibleItem[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { if (sb) void loadCatalog(sb).then(setCatalog); }, [sb]);
  const owned = collectiblesOf(profile);
  const byCollection = useMemo(() => {
    const m = new Map<string, CollectibleItem[]>();
    (catalog ?? []).forEach(i => { const l = m.get(i.collection) ?? []; l.push(i); m.set(i.collection, l); });
    return m;
  }, [catalog]);

  const act = async (kind: "buy" | "equip", id: string) => {
    if (!sb || busy) return;
    setBusy(id); setError("");
    const { error: err } = kind === "buy"
      ? await sb.rpc("atleta10_buy_collectible", { p_id: id })
      : await sb.rpc("atleta10_equip_collectible", { p_id: owned.equipped === id ? null : id });
    setBusy("");
    if (err) { setError(friendlyError(err.message)); return; }
    await refresh();
  };
```

List view (quando `open === null`): card por coleção — colagem com as 4 primeiras `CollectibleArt`, `COLLECTION_META[c].title`, `{have}/{total}`. Detalhe (`open` setado): hero com meta + grade `.collect-grid` de itens; cada item = `CollectibleArt` (dim se não possuído), título, preço com `CoinVertical`; possuído → botão equipa/desequipa com `Check`; não possuído → compra (`act("buy", id)`); `busy` desabilita.

- [ ] **Step 2: `perfil/page.tsx`**

- import `Sparkle` + `CollectionsTab` + `CollectibleArt` + `collectiblesOf` + `loadCatalog`/`ASSETS` (para o chip equipado — carrega catálogo só quando há equipado).
- `tab` vira `"overview" | "edit" | "collect"`; subtab ganha:
```tsx
<button role="tab" aria-selected={tab === "collect"} aria-label="Colecionáveis" onClick={() => setTab("collect")}><Sparkle size={26} weight={tab === "collect" ? "fill" : "regular"} /></button>
```
- `{tab === "collect" ? <CollectionsTab profile={profile} /> : tab === "overview" ? <Overview .../> : <EditData .../>}`
- `profile-top`: se `collectiblesOf(profile).equipped` → chip abaixo do nome com `CollectibleArt` do item (lookup via `loadCatalog` + find pelo id; guardar `equippedItem` em estado no ProfileScreen).

CSS (globals.css):
```css
.collect-list { display: grid; gap: 14px; margin-top: 18px; }
.collect-card { display: grid; grid-template-columns: 92px 1fr; gap: 14px; align-items: center; text-align: left; background: var(--white); border: 1px solid var(--sep); border-radius: var(--radius); padding: 14px; }
.collect-card .collage { display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px; }
.collect-card h3 { font-size: 17px; font-weight: 700; }
.collect-card p { font-size: 13px; color: var(--muted); margin-top: 2px; }
.collect-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 16px; }
.collect-item { display: grid; justify-items: center; gap: 6px; background: var(--white); border: 1px solid var(--sep); border-radius: 16px; padding: 14px 8px; }
.collect-item.equipped { border-color: var(--lime); box-shadow: 0 0 0 2px var(--lime) inset; }
.collect-item .price { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; font-weight: 700; font-variant-numeric: tabular-nums; }
.equipped-chip { display: inline-flex; align-items: center; gap: 8px; margin-top: 10px; padding: 6px 12px 6px 6px; border-radius: 999px; background: var(--lilac-soft); color: var(--lilac-ink); font-size: 14px; font-weight: 600; }
```

- [ ] **Step 3: Commit** `feat(perfil): subguia de colecionáveis com compra e equipado`

---

### Task 4: Ranking — guia 1X1 + view de duelo

**Files:**
- Create: `src/components/duel/duel-view.tsx`
- Modify: `src/app/ranking/page.tsx` (3ª opção do Segmented + wrapper `.dark`)
- Modify: `src/app/globals.css` (estilos `.duel-*`)

**Interfaces:**
- Consume: `<CollectibleArt>` (Task 2), `collectiblesOf`, `loadCatalog`, `LeagueBadge`, `LEAGUE_TIERS`, `tierFor(coins)`, `Avatar`, `Coins dark`, `Segmented dark`.
- Produce: `<DuelView profile={Profile} />`.

- [ ] **Step 1: `duel-view.tsx`**

```tsx
"use client";
import { useEffect, useState } from "react";
import { Lightning, X } from "@phosphor-icons/react";
import { Avatar } from "@/components/ui";
import LeagueBadge from "@/components/league-badge";
import { LEAGUE_TIERS, tierFor } from "@/lib/catalog";
import { collectiblesOf, loadCatalog, type CollectibleItem } from "@/lib/collectibles";
import CollectibleArt from "@/components/collectibles/collectible-art";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/auth";

const GHOSTS = [0, 1, 2, 3, 4, 5]; // cards-fantasma do scroll de oponentes

export default function DuelView({ profile }: { profile: Profile }) {
  const [seeking, setSeeking] = useState(false);
  const [equippedItem, setEquippedItem] = useState<CollectibleItem | null>(null);
  const tier = tierFor(profile.coins);
  const equippedId = collectiblesOf(profile).equipped;

  useEffect(() => {
    const sb = supabase();
    if (!sb || !equippedId) { setEquippedItem(null); return; }
    void loadCatalog(sb).then(cat => setEquippedItem(cat.find(i => i.id === equippedId) ?? null));
  }, [equippedId]);

  if (seeking) {
    return (
      <div className="duel-arena">
        <button className="icon-btn duel-cancel" aria-label="Cancelar" onClick={() => setSeeking(false)}>
          <X size={22} weight="bold" />
        </button>
        <div className="duel-you">
          <Avatar name={profile.display_name} path={profile.avatar_path} version={profile.updated_at} size={64} />
          <span className="battle-name">{profile.display_name || "Atleta"}</span>
          <span className="duel-tier"><LeagueBadge tier={tier} size={18} />{LEAGUE_TIERS[tier].name}</span>
        </div>
        <img className="duel-mark" src="/brand/icon-lime-192.png" alt="Atleta10" width={56} height={56} />
        <div className="duel-feed" aria-hidden>
          <div className="duel-feed-track">
            {[...GHOSTS, ...GHOSTS].map((g, i) => (
              <div key={i} className="duel-ghost"><span className="ghost-face" /><span className="ghost-line" /><span className="ghost-line short" /></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="duel-hero">
      <span className="duel-bolt" aria-hidden><Lightning size={120} weight="fill" /></span>
      <div className="duel-card">
        <Avatar name={profile.display_name} path={profile.avatar_path} version={profile.updated_at} size={104} />
        <h2 className="duel-name">{profile.display_name || "Atleta"}</h2>
        <span className="duel-tier"><LeagueBadge tier={tier} size={20} /> Liga {LEAGUE_TIERS[tier].name}</span>
        {equippedItem && <CollectibleArt asset={equippedItem.asset} size={64} />}
      </div>
      <button className="btn btn-lime duel-btn" onClick={() => setSeeking(true)}>Duelar</button>
    </section>
  );
}
```

- [ ] **Step 2: `ranking/page.tsx`**

```tsx
const [tab, setTab] = useState<"league" | "friends" | "duel">("league");
// ...
if (tab === "duel") {
  return (
    <div className="dark">
      <AppShell>
        <header className="topbar">
          <h1 className="t-large">Ranking</h1>
          <Coins value={profile.coins} dark />
        </header>
        <Segmented dark label="Tipo de ranking" value={tab} onChange={setTab} options={[
          { value: "league", label: <><Medal size={18} weight="fill" /> Liga</>, aria: "Liga" },
          { value: "friends", label: <><UsersThree size={18} weight="fill" /> Amigos</>, aria: "Amigos" },
          { value: "duel", label: <><Sword size={18} weight="fill" /> 1X1</>, aria: "1X1" },
        ]} />
        <DuelView profile={profile} />
      </AppShell>
    </div>
  );
}
// Liga/Amigos: render atual intacto, mesmas 3 options (duel incluída) no Segmented claro.
```

(`.dark .tabbar`, `.dark .icon-btn`, `.segmented-dark`, `Coins dark` já existem — o tema escuro vem de graça.)

- [ ] **Step 3: CSS `.duel-*`** (globals.css, seção nova "1X1"):

```css
/* ---------- 1X1 ---------- */
.duel-hero { position: relative; margin-top: 28px; border-radius: 28px; background: linear-gradient(165deg, #1B0E33, var(--dark-2) 70%); padding: 34px 20px 24px; overflow: hidden; }
.duel-bolt { position: absolute; top: -18px; right: -10px; color: rgba(207,245,0,.10); transform: rotate(18deg); }
.duel-card { display: grid; justify-items: center; gap: 12px; text-align: center; }
.duel-name { font-family: var(--font-display); font-weight: 900; font-size: 30px; letter-spacing: -1px; }
.duel-tier { display: inline-flex; align-items: center; gap: 8px; color: var(--dark-muted); font-size: 15px; font-weight: 600; }
.duel-btn { margin-top: 22px; width: 100%; min-height: 60px; border-radius: 18px; font-size: 19px; font-weight: 800; box-shadow: 0 10px 30px rgba(207,245,0,.22); }
.duel-arena { position: relative; display: grid; grid-template-columns: 1fr auto 1fr; gap: 10px; align-items: center; margin-top: 34px; min-height: 480px; }
.duel-cancel { position: absolute; top: -6px; right: -6px; z-index: 2; }
.duel-you { display: grid; justify-items: center; gap: 8px; text-align: center; animation: duel-in .45s cubic-bezier(.2,.8,.2,1); }
.duel-mark { border-radius: 16px; }
.duel-feed { height: 460px; overflow: hidden; border-radius: 20px; -webkit-mask-image: linear-gradient(180deg, transparent, #000 15%, #000 85%, transparent); mask-image: linear-gradient(180deg, transparent, #000 15%, #000 85%, transparent); }
.duel-feed-track { display: grid; gap: 10px; animation: duel-spin 1.4s linear infinite; }
.duel-ghost { display: grid; grid-template-columns: 34px 1fr; column-gap: 8px; align-items: center; background: var(--dark-2); border-radius: 14px; padding: 10px; }
.duel-ghost .ghost-face { width: 34px; height: 34px; border-radius: 50%; background: var(--dark-3); grid-row: span 2; }
.duel-ghost .ghost-line { height: 8px; border-radius: 4px; background: var(--dark-3); }
.duel-ghost .ghost-line.short { width: 60%; }
@keyframes duel-spin { to { transform: translateY(calc(-50% - 5px)); } }
@keyframes duel-in { from { opacity: 0; transform: translateX(24px); } }
```

- [ ] **Step 4: Commit** `feat(ranking): guia 1X1 com card de duelo e busca`

---

### Task 5: Testes

**Files:**
- Create: `tests/unit/collectibles.test.mjs`
- Create: `tests/database/collectibles.sql`
- Modify: `.github/workflows/database-qa.yml` (nova base + teste)

- [ ] **Step 1: `tests/unit/collectibles.test.mjs`** — importa `.ts` direto como `camera-checks.test.mjs` faz:

```js
import test from "node:test";
import assert from "node:assert/strict";
import { collectiblesOf, collectionProgress, COLLECTION_META } from "../../src/lib/collectibles.ts";

test("collectiblesOf tolera ausência e formato inesperado", () => {
  assert.deepEqual(collectiblesOf({}), { owned: [], equipped: null });
  assert.deepEqual(collectiblesOf({ collectibles: null }), { owned: [], equipped: null });
  assert.deepEqual(collectiblesOf({ collectibles: "lixo" }), { owned: [], equipped: null });
  assert.deepEqual(collectiblesOf({ collectibles: { owned: ["a", 5, "b"], equipped: 9 } }), { owned: ["a", "b"], equipped: null });
});

test("collectionProgress conta itens possuídos", () => {
  const items = [{ id: "a" }, { id: "b" }, { id: "c" }];
  assert.deepEqual(collectionProgress(items, ["a", "x"]), { have: 1, total: 3 });
  assert.deepEqual(collectionProgress(items, []), { have: 0, total: 3 });
});

test("toda coleção do catálogo tem metadados", () => {
  for (const k of ["pins-quadra", "camisas", "tenis"]) assert.ok(COLLECTION_META[k]?.title);
});
```

- [ ] **Step 2: `tests/database/collectibles.sql`** — padrão de `progressao.sql` (stubs de `auth`/`storage`, `\ir` migrations, `set local role` + `request.jwt.claim.sub`):

```sql
-- Executado só em PostgreSQL descartável (CI ou Docker local).
-- Prova a loja de colecionáveis: compra debita e registra; saldo, duplicata e
-- equipar item alheio são recusados; a coluna não é gravável pelo cliente.
\set ON_ERROR_STOP on
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end $$;
create schema auth;
create schema storage;
create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
create table storage.buckets (id text primary key, name text, public boolean,
  file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1]
$$;
grant usage on schema auth, storage to anon, authenticated;

\ir ../../supabase/migrations/20261128120000_atleta10_app_v2.sql
\ir ../../supabase/migrations/20261129140000_atleta10_collectibles.sql

insert into auth.users values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '{"display_name":"Ana","adult_confirmed":"true","sport":"volleyball"}');
update public.profiles set coins = 500 where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

begin;
set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

do $$
begin
  -- Catálogo visível, mas preços só valem no servidor.
  if (select count(*) from public.collectible_catalog) < 10 then raise exception 'catálogo vazio'; end if;
  begin
    insert into public.collectible_catalog (id, collection, title, price_coins, asset) values ('x','x','x',1,'x');
    raise exception 'usuário não deveria inserir no catálogo';
  exception when insufficient_privilege then null; end;
  begin
    update public.profiles set collectibles = '{"owned":["pin-coroa"],"equipped":"pin-coroa"}';
    raise exception 'cliente não deveria escrever collectibles';
  exception when insufficient_privilege then null; end;

  -- Compra: debita e registra.
  if public.atleta10_buy_collectible('pin-raio') <> 200 then raise exception 'saldo deveria ser 200 após compra de 300'; end if;
  if not (select collectibles -> 'owned' ? 'pin-raio' from public.profiles
          where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') then raise exception 'compra não registrada'; end if;

  -- Guardas de erro.
  begin
    perform public.atleta10_buy_collectible('pin-raio');
    raise exception 'compra duplicada deveria falhar';
  exception when raise_exception then null; end;
  begin
    perform public.atleta10_buy_collectible('tenis-elite');
    raise exception 'saldo insuficiente deveria falhar';
  exception when raise_exception then null; end;
  begin
    perform public.atleta10_buy_collectible('inexistente');
    raise exception 'item inexistente deveria falhar';
  exception when raise_exception then null; end;

  -- Equipar: só o que possui.
  perform public.atleta10_equip_collectible('pin-raio');
  if (select collectibles ->> 'equipped' from public.profiles
      where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') <> 'pin-raio' then raise exception 'equipado não registrado'; end if;
  begin
    perform public.atleta10_equip_collectible('pin-coroa');
    raise exception 'equipar item não possuído deveria falhar';
  exception when raise_exception then null; end;
  perform public.atleta10_equip_collectible(null);
  if (select collectibles ->> 'equipped' from public.profiles
      where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') is not null then raise exception 'desequipar não limpou'; end if;
end $$;
commit;

\echo 'collectibles: todos os testes passaram'
```

Nota: `raise exception` dentro do DO captura exceções por mensagem — verificar se o erro propaga como `raise_exception`; se o SQLSTATE for `P0001`, `exception when raise_exception` cobre. Confirmar ao rodar.

- [ ] **Step 3: `database-qa.yml`** — após o bloco `atleta10_progressao` (linha ~44):

```yaml
          createdb -h 127.0.0.1 -U postgres atleta10_collectibles
          psql -h 127.0.0.1 -U postgres -d atleta10_collectibles -v ON_ERROR_STOP=1 -f tests/database/collectibles.sql
```

(o `\ir` interno já aplica app_v2 + a migration nova.)

- [ ] **Step 4: rodar `npm test` + `npm run typecheck` + `npm run build`** — corrigir o que aparecer.

- [ ] **Step 5: Commit** `test: cobertura de colecionáveis (unit + database)`

---

### Task 6: Aplicar no remoto + verificação visual

- [ ] `supabase db push` (registra a migration) — remoto já linkado.
- [ ] pg8000: conferir `collectible_catalog` populada, coluna em profiles, RPCs executáveis.
- [ ] `npm run dev` + screenshots (Playwright-core/Chrome): perfil→colecionáveis lista, detalhe, compra, equipado no perfil-top; ranking→1X1 idle, seeking.
- [ ] Commit final + push da branch.

## Self-review aplicado
- Spec coverage: guia 1X1 ao lado de Liga ✓, dark+raio ✓, card sem textos ✓, Duelar→esquerda/10/scroll/X ✓, subguia colecionáveis ✓, compra por RPC ✓, equipado no perfil+1X1 ✓, catálogo placeholder ✓, fora-de-escopo respeitado ✓.
- Helpers puros separados de ASSETS para `node --test` funcionar (Assets em `collectible-art.tsx`).
