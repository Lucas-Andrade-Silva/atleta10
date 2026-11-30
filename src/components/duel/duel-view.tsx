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
