import { Crown, Lightning, Medal, Question, Seal, SealCheck, Sneaker, SneakerMove, Sparkle, TShirt, Trophy, Volleyball } from "@phosphor-icons/react";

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
  "selo-fundador": { Icon: SealCheck, color: "#F9D67A" },
  "coroa-fundador": { Icon: Crown, color: "#E8C8FF" },
  "manto-10": { Icon: TShirt, color: "#CFF500" },
};

/** Badge de colecionável: círculo na cor do item + ícone Phosphor. */
export default function CollectibleArt({ asset, size = 56, dim = false }: { asset: string; size?: number; dim?: boolean }) {
  // Item sem arte cadastrada aparece com um ponto de interrogação em cinza. dim deixa o item
  // apagado, como nos itens que o atleta ainda não tem.
  const a = ASSETS[asset];
  const Icon = a?.Icon ?? Question;
  return (
    <span className="collectible-art" aria-hidden
      style={{ width: size, height: size, background: a?.color ?? "#E5E5EA", opacity: dim ? .45 : 1 }}>
      <Icon size={Math.round(size * .58)} weight="fill" />
    </span>
  );
}
