"use client";
import {useEffect} from "react";import {useCosmetics} from "@/lib/use-cosmetics";
export default function ThemeSync(){const c=useCosmetics();const id=c.loadout.theme?.id??"";useEffect(()=>{document.documentElement.dataset.gameTheme=id;return()=>{delete document.documentElement.dataset.gameTheme}},[id]);useEffect(()=>{const f=()=>void c.reload();window.addEventListener("atleta10-cosmetics",f);return()=>window.removeEventListener("atleta10-cosmetics",f)},[c.reload]);return null}
