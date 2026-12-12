"use client";
import { useEffect, useState } from "react";
import { Lightning } from "@phosphor-icons/react";
import { Avatar } from "@/components/ui";
import LeagueBadge from "@/components/league-badge";
import { LEAGUE_TIERS, tierFor } from "@/lib/catalog";
import { collectiblesOf, loadCatalog, type CollectibleItem } from "@/lib/collectibles";
import CollectibleArt from "@/components/collectibles/collectible-art";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/auth";

// Duelo 1X1, dentro da aba de ranking. Mostra o cartão do atleta com a foto, a divisão e o
// colecionável equipado. A escolha de um adversário ainda não existe, então a tela diz isso
// com clareza e aponta para as ligas e os grupos, em vez de simular uma busca.
export default function DuelView({ profile }: { profile: Profile }) {
  const [equippedItem, setEquippedItem] = useState<CollectibleItem | null>(null);
  const tier = tierFor(profile.coins);
  const equippedId = collectiblesOf(profile).equipped;

  // Busca no catálogo a arte do colecionável equipado, para mostrá-lo no cartão.
  useEffect(() => {
    const sb = supabase();
    if (!sb || !equippedId) { setEquippedItem(null); return; }
    void loadCatalog(sb).then(cat => setEquippedItem(cat.find(i => i.id === equippedId) ?? null));
  }, [equippedId]);

  // Cartão do atleta com o aviso de que o duelo ainda não está disponível.
  return (
    <section className="duel-hero">
      <span className="duel-bolt" aria-hidden><Lightning size={120} weight="fill" /></span>
      <div className="duel-card">
        <Avatar name={profile.display_name} path={profile.avatar_path} version={profile.updated_at} size={104} />
        <h2 className="duel-name">{profile.display_name || "Atleta"}</h2>
        <span className="duel-tier"><LeagueBadge tier={tier} size={20} /> Liga {LEAGUE_TIERS[tier].name}</span>
        {equippedItem && <CollectibleArt asset={equippedItem.asset} size={64} />}
      </div>
      <button className="btn btn-lime duel-btn" disabled aria-describedby="duel-soon">Duelo 1X1 em breve</button>
      <p id="duel-soon" className="t-foot muted">O duelo contra outro atleta ainda não está disponível. Por enquanto, compare seus resultados na sua liga ou num grupo de amigos.</p>
    </section>
  );
}
