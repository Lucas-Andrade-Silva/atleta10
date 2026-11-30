"use client";
import Gate from "@/components/gate";import {AppShell} from "@/components/ui";import {useCosmetics} from "@/lib/use-cosmetics";import ShopPanel from "@/components/shop/shop-panel";import Link from "next/link";
function Shop(){const c=useCosmetics();return <Gate>{p=><AppShell><Link href="/avatar" className="link-btn">Meu avatar e inventário →</Link>{c.loading?<p>Carregando catálogo...</p>:c.error?<p role="alert">{c.error}</p>:<ShopPanel items={c.items} owned={c.owned} loadout={c.loadout} balance={p.coins} buy={c.buy} equip={c.equip}/>}</AppShell>}</Gate>}
export default Shop;
