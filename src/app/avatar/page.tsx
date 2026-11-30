"use client";
import Gate from "@/components/gate";import {AppShell} from "@/components/ui";import {useCosmetics} from "@/lib/use-cosmetics";import AvatarEditor from "@/components/avatar/avatar-editor";import Link from "next/link";
export default function AvatarPage(){const c=useCosmetics();return <Gate>{()=> <AppShell><Link className="link-btn" href="/loja">Visitar loja →</Link>{c.loading?<p>Carregando...</p>:c.error?<p role="alert">{c.error}</p>:<AvatarEditor avatar={c.avatar} loadout={c.loadout} items={c.items} owned={c.owned} save={c.saveAvatar} equip={c.equip}/>}</AppShell>}</Gate>}
