"use client";
import { useEffect, useMemo, useState } from "react";
import { CaretLeft, Check, CoinVertical, Question } from "@phosphor-icons/react";
import {
  COLLECTION_META, collectionProgress, collectiblesOf, loadCatalog, packPriceOf,
  rarityOf, seriesGroups, type CollectibleItem,
} from "@/lib/collectibles";
import CollectibleArt from "./collectible-art";
import { friendlyError, supabase } from "@/lib/supabase";
import { useAuth, type Profile } from "@/lib/auth";

// Espalhamento fixo da colagem (posição, rotação, tamanho) — mesmo efeito
// dos produtos flutuando nas cards do HomeCourt.
const SPOTS = [
  { right: "56%", top: "-16px", rot: -14, size: 66 },
  { right: "28%", top: "14px", rot: 9, size: 78 },
  { right: "-8%", top: "-24px", rot: -9, size: 92 },
  { right: "12%", top: "74px", rot: 17, size: 60 },
  { right: "46%", top: "92px", rot: -22, size: 54 },
];
// Posições da colagem na capa escura do detalhe de uma coleção.
const HERO_SPOTS = [
  { left: "52%", top: "6px", rot: -16, size: 104 },
  { left: "70%", top: "64px", rot: 12, size: 84 },
  { left: "84%", top: "-8px", rot: -7, size: 70 },
  { left: "58%", top: "118px", rot: 20, size: 62 },
];

/** Subguia "Colecionáveis" do perfil: coleções → itens → compra/equipa/pacote. */
export default function CollectionsTab({ profile }: { profile: Profile }) {
  const { refresh } = useAuth();
  const sb = supabase();
  const [catalog, setCatalog] = useState<CollectibleItem[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [drop, setDrop] = useState<CollectibleItem | null>(null);

  // Carrega o catálogo de colecionáveis quando a aba abre.
  useEffect(() => { if (sb) void loadCatalog(sb).then(setCatalog); }, [sb]);

  const owned = collectiblesOf(profile);
  const ownedSet = new Set(owned.owned);
  // Separa os itens do catálogo por coleção.
  const byCollection = useMemo(() => {
    const m = new Map<string, CollectibleItem[]>();
    (catalog ?? []).forEach(i => { const l = m.get(i.collection) ?? []; l.push(i); m.set(i.collection, l); });
    return m;
  }, [catalog]);

  // Compra ou equipa um item pelas funções do banco, que conferem preço, saldo e posse. Tocar
  // no item já equipado tira ele do perfil. Depois, recarrega o perfil para mostrar o novo saldo.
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

  // Abre o pacote surpresa da coleção aberta e mostra o item sorteado pelo servidor.
  const openPack = async () => {
    if (!sb || busy || !open) return;
    setBusy("pack"); setError("");
    const { data, error: err } = await sb.rpc("atleta10_open_pack", { p_collection: open });
    setBusy("");
    if (err) { setError(friendlyError(err.message)); await refresh(); return; }
    const won = (byCollection.get(open) ?? []).find(i => i.id === data) ?? null;
    setDrop(won);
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

  // Nome e cor padrão para uma coleção que ainda não tenha apresentação cadastrada.
  const meta = (c: string) => COLLECTION_META[c] ?? {
    title: c, tagline: "", kind: "ITENS DIGITAIS", dark: false,
  };

  // Lista: card por coleção — texto à esquerda, colagem vazando à direita.
  if (open === null) {
    const order = [
      ...Object.keys(COLLECTION_META),
      ...[...byCollection.keys()].filter(k => !(k in COLLECTION_META)),
    ].filter(k => byCollection.has(k));
    return (
      <div className="collect-list">
        {order.map(c => {
          const items = byCollection.get(c)!;
          const m = meta(c);
          const { have, total } = collectionProgress(items, owned.owned);
          return (
            <button key={c} type="button"
              className={`collect-card${m.dark ? " collect-card-dark" : ""}`}
              aria-label={`${m.title}: ${have} de ${total} itens`}
              onClick={() => { setOpen(c); setError(""); setDrop(null); }}>
              <span className="collect-info">
                {m.tag && <span className={`collect-pill tag-${m.tagTone ?? "lilac"}`}>{m.tag}</span>}
                <span className="collect-brand">
                  <img src="/brand/icon-lime-192.png" alt="" width={20} height={20} /> ATLETA10
                </span>
                <span className="collect-title">{m.title}</span>
                <span className="collect-kind">{m.kind}</span>
                <span className="collect-count">{have}/{total}</span>
              </span>
              <span className="collage-hero" aria-hidden>
                {items.slice(0, 5).map((i, k) => (
                  <span key={i.id} className="collage-spot" style={{
                    right: SPOTS[k].right, top: SPOTS[k].top,
                    transform: `rotate(${SPOTS[k].rot}deg)`,
                  }}>
                    <CollectibleArt asset={i.asset} size={SPOTS[k].size} dim={i.secret && !ownedSet.has(i.id)} />
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  // Detalhe: hero escuro + pacote surpresa + séries de itens.
  const items = byCollection.get(open) ?? [];
  const m = meta(open);
  const { have, total } = collectionProgress(items, owned.owned);
  const packPrice = packPriceOf(items, owned.owned);
  const unowned = items.filter(i => !ownedSet.has(i.id));
  return (
    <div className="collect-detail">
      <header className="cd-hero">
        <span className="cd-hero-art" aria-hidden>
          {items.slice(0, 4).map((i, k) => (
            <span key={i.id} style={{
              position: "absolute", left: HERO_SPOTS[k].left, top: HERO_SPOTS[k].top,
              transform: `rotate(${HERO_SPOTS[k].rot}deg)`,
            }}>
              <CollectibleArt asset={i.asset} size={HERO_SPOTS[k].size} dim={!ownedSet.has(i.id)} />
            </span>
          ))}
        </span>
        <button type="button" className="icon-btn cd-back" aria-label="Voltar às coleções"
          onClick={() => { setOpen(null); setError(""); setDrop(null); }}>
          <CaretLeft size={22} weight="bold" />
        </button>
        <span className="cd-ring" aria-label={`${have} de ${total} itens`}>{have}<i>/</i>{total}</span>
        {m.tag && <span className={`collect-pill tag-${m.tagTone ?? "lilac"}`}>{m.tag}</span>}
        <h2 className="cd-title">{m.title}</h2>
        <p className="cd-kind">{m.kind}</p>
      </header>

      {packPrice !== null && (
        <section className="cd-special">
          <p className="cd-kicker">PACOTE SURPRESA</p>
          <div className="cd-special-row">
            <span className="cd-special-arts" aria-hidden>
              {unowned.slice(0, 4).map(i => <CollectibleArt key={i.id} asset={i.secret ? "" : i.asset} size={30} />)}
            </span>
            <p>Um item aleatório desta coleção — e pode vir o mais raro.</p>
          </div>
          <button type="button" className="btn btn-lime cd-pack" disabled={!!busy}
            aria-busy={busy === "pack"} onClick={() => void openPack()}>
            Resgatar <span className="price"><CoinVertical size={16} weight="fill" />{packPrice.toLocaleString("pt-BR")}</span>
          </button>
        </section>
      )}

      {drop && (
        <button type="button" className="cd-drop" onClick={() => setDrop(null)}>
          <CollectibleArt asset={drop.asset} size={76} />
          <span className="cd-kicker">RESGATADO!</span>
          <strong>{drop.title}</strong>
          <span className="cd-drop-hint">toque para continuar</span>
        </button>
      )}

      {seriesGroups(items).map(([series, list]) => (
        <section key={series || "itens"}>
          {series && <h3 className="cd-series">{series}</h3>}
          <div className="cd-grid">
            {list.map(i => {
              const has = ownedSet.has(i.id);
              const eq = owned.equipped === i.id;
              const hidden = !!i.secret && !has;
              const rar = rarityOf(i.price_coins);
              return (
                <button key={i.id} type="button" disabled={!!busy} aria-busy={busy === i.id}
                  className={`cd-item${eq ? " equipped" : ""}${has ? "" : " locked"}`}
                  aria-label={hidden
                    ? `Item secreto, ${i.price_coins} moedas`
                    : has
                      ? `${i.title}, ${eq ? "equipado, tocar para desequipar" : "tocar para equipar"}`
                      : `${i.title}, ${i.price_coins} moedas, tocar para comprar`}
                  onClick={() => void act(has ? "equip" : "buy", i.id)}>
                  {hidden
                    ? <span className="cd-secret"><Question size={34} weight="bold" /></span>
                    : <CollectibleArt asset={i.asset} size={60} dim={!has} />}
                  <span className="cd-name">{hidden ? "Mistério" : i.title}</span>
                  {rar.tone === "gold" && <span className="collect-pill tag-gold cd-rar">{rar.label}</span>}
                  {has
                    ? <span className="collect-tag">{eq && <Check size={13} weight="bold" />}{eq ? "Equipado" : "Equipar"}</span>
                    : <span className="price"><CoinVertical size={14} weight="fill" />{i.price_coins.toLocaleString("pt-BR")}</span>}
                </button>
              );
            })}
          </div>
        </section>
      ))}
      {error && <p className="error-text" role="alert">{error}</p>}
    </div>
  );
}
