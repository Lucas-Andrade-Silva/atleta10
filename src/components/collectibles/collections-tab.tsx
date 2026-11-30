"use client";
import { useEffect, useMemo, useState } from "react";
import { CaretLeft, Check, CoinVertical } from "@phosphor-icons/react";
import {
  COLLECTION_META, collectionProgress, collectiblesOf, loadCatalog, type CollectibleItem,
} from "@/lib/collectibles";
import CollectibleArt from "./collectible-art";
import { friendlyError, supabase } from "@/lib/supabase";
import { useAuth, type Profile } from "@/lib/auth";

/** Subguia "Colecionáveis" do perfil: coleções → itens → compra/equipa. */
export default function CollectionsTab({ profile }: { profile: Profile }) {
  const { refresh } = useAuth();
  const sb = supabase();
  const [catalog, setCatalog] = useState<CollectibleItem[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { if (sb) void loadCatalog(sb).then(setCatalog); }, [sb]);

  const owned = collectiblesOf(profile);
  const ownedSet = new Set(owned.owned);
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
    if (err) setError(friendlyError(err.message));
    await refresh();
  };

  if (catalog === null) {
    return <p className="t-foot muted" role="status" style={{ marginTop: 18 }}>Carregando coleções…</p>;
  }
  if (catalog.length === 0) {
    return (
      <div className="notice" style={{ marginTop: 18 }}>
        <strong>Nenhuma coleção por aqui ainda.</strong>
        <p>Volte em breve para montar a sua.</p>
      </div>
    );
  }

  const meta = (c: string) => COLLECTION_META[c] ?? { title: c, tagline: "" };

  // Lista: um card por coleção, na ordem definida em COLLECTION_META.
  if (open === null) {
    const order = [
      ...Object.keys(COLLECTION_META),
      ...[...byCollection.keys()].filter(k => !(k in COLLECTION_META)),
    ].filter(k => byCollection.has(k));
    return (
      <div className="collect-list">
        {order.map(c => {
          const items = byCollection.get(c)!;
          const { have, total } = collectionProgress(items, owned.owned);
          return (
            <button key={c} type="button" className="collect-card"
              aria-label={`${meta(c).title}: ${have} de ${total} itens`}
              onClick={() => { setOpen(c); setError(""); }}>
              <span className="collage" aria-hidden>
                {items.slice(0, 4).map(i => <CollectibleArt key={i.id} asset={i.asset} size={40} dim={!ownedSet.has(i.id)} />)}
              </span>
              <span>
                <span className="collect-title">{meta(c).title}</span>
                <span className="collect-sub">{have}/{total} · {meta(c).tagline}</span>
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  // Detalhe: hero da coleção + grade de itens para comprar e equipar.
  const items = byCollection.get(open) ?? [];
  const { have, total } = collectionProgress(items, owned.owned);
  return (
    <>
      <header className="collect-hero">
        <button type="button" className="icon-btn" aria-label="Voltar às coleções"
          onClick={() => { setOpen(null); setError(""); }}>
          <CaretLeft size={22} weight="bold" />
        </button>
        <div>
          <h2>{meta(open).title}</h2>
          <p className="t-foot muted">{meta(open).tagline} · {have}/{total}</p>
        </div>
      </header>
      <div className="collect-grid">
        {items.map(i => {
          const has = ownedSet.has(i.id);
          const eq = owned.equipped === i.id;
          return (
            <button key={i.id} type="button" disabled={!!busy} aria-busy={busy === i.id}
              className={`collect-item${eq ? " equipped" : ""}`}
              aria-label={has
                ? `${i.title}, ${eq ? "equipado, tocar para desequipar" : "tocar para equipar"}`
                : `${i.title}, ${i.price_coins} moedas, tocar para comprar`}
              onClick={() => void act(has ? "equip" : "buy", i.id)}>
              <CollectibleArt asset={i.asset} size={54} dim={!has} />
              <span className="collect-name">{i.title}</span>
              {has
                ? <span className="collect-tag">{eq && <Check size={13} weight="bold" />}{eq ? "Equipado" : "Equipar"}</span>
                : <span className="price"><CoinVertical size={14} weight="fill" />{i.price_coins.toLocaleString("pt-BR")}</span>}
            </button>
          );
        })}
      </div>
      {error && <p className="error-text" role="alert">{error}</p>}
    </>
  );
}
