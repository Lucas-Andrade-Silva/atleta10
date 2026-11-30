"use client";
import Link from "next/link";import {useCosmetics} from "@/lib/use-cosmetics";import PlayerAvatar from "./player-avatar";
export default function ProfileAvatar(){const c=useCosmetics();return <section className="game-card game-profile"><PlayerAvatar skin={c.avatar.skin} hair={c.avatar.hair} loadout={c.loadout} size={125}/><div><h2 className="t-title2">Meu atleta</h2><p className="muted">Uniformes, acessórios e estilos.</p><Link href="/avatar" className="btn btn-lime">Personalizar</Link></div></section>}
