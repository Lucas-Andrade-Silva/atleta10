"use client";
import { Athlete2D } from "@/components/athlete-2d";
import { findGroup, type Motion } from "@/lib/catalog";
import { frame, thumb, type Clip } from "@/lib/clips";

/** Imagem de card: um quadro real do vídeo; se o YouTube não tiver esse quadro, usa a capa. */
// Quando o YouTube não tem o quadro do meio, ele devolve uma imagem minúscula ou dá erro.
// Nos dois casos, a imagem é trocada pela capa do vídeo.
export function ClipFrame({ clip, alt = "", className = "" }: { clip: Clip; alt?: string; className?: string }) {
  return (
    <img className={`media-fill yt-frame ${className}`} src={frame(clip)} alt={alt} decoding="async"
      onLoad={e => { const img = e.currentTarget; if (img.naturalWidth <= 120 && !img.src.endsWith("hqdefault.jpg")) img.src = thumb(clip); }}
      onError={e => { const img = e.currentTarget; if (!img.src.endsWith("hqdefault.jpg")) img.src = thumb(clip); }} />
  );
}

/** Personagem 2D da trilha ocupando o espaço da mídia (quando não há vídeo). */
export function CoachArt({ groupId, motion, align = "center" }: { groupId: string; motion?: Motion; align?: "center" | "right" }) {
  const group = findGroup(groupId);
  if (!group) return <div className="media-fill art-fill" />;
  return (
    <div className={`media-fill art-fill art-${align}`}>
      <Athlete2D coach={group.coach} motion={motion ?? group.motion} size={220} ring={false} />
    </div>
  );
}

/** Vídeo (quadro) se existir; senão o personagem 2D. */
export function MediaOrArt({ clip, groupId, motion, alt = "", align }: { clip?: Clip; groupId: string; motion?: Motion; alt?: string; align?: "center" | "right" }) {
  return clip ? <ClipFrame clip={clip} alt={alt} /> : <CoachArt groupId={groupId} motion={motion} align={align} />;
}
