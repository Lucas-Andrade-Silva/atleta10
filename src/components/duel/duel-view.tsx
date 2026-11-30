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

// Duelo 1X1, dentro da aba de ranking. Mostra o cartão do atleta com a foto, a divisão e o
// colecionável equipado. Ao tocar em Duelar, o cartão vai para o lado e uma lista de cartões
// vazios rola sem parar, simulando a busca por adversários. A escolha real de um oponente
// ainda não foi implementada, então a busca só termina quando a pessoa cancela.
export default function DuelView({ profile }: { profile: Profile }) {
  const [seeking, setSeeking] = useState(false);
  const [equippedItem, setEquippedItem] = useState<CollectibleItem | null>(null);
  const tier = tierFor(profile.coins);
  const equippedId = collectiblesOf(profile).equipped;

  // Busca no catálogo a arte do colecionável equipado, para mostrá-lo no cartão.
  useEffect(() => {
    const sb = supabase();
    if (!sb || !equippedId) { setEquippedItem(null); return; }
    void loadCatalog(sb).then(cat => setEquippedItem(cat.find(i => i.id === equippedId) ?? null));
  }, [equippedId]);

  // Tela da busca por adversário, com o botão de cancelar no canto.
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
            {/* A lista é repetida duas vezes para que a rolagem pareça não ter fim. */}
            {[...GHOSTS, ...GHOSTS].map((g, i) => (
              <div key={i} className="duel-ghost"><span className="ghost-face" /><span className="ghost-line" /><span className="ghost-line short" /></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Tela inicial do duelo, com o cartão do atleta e o botão Duelar.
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
