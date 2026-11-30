"use client";
import {supabase} from "@/lib/supabase";
import type {ArenaRoom,ArenaSport,ArenaHistory} from "@/contracts/duel";
export async function arenaEnter(sport:ArenaSport,code:string|null,match:boolean){const sb=supabase();if(!sb)throw Error("Banco indisponível");const {data,error}=await sb.rpc("arena_enter",{p_sport:sport,p_code:code,p_match:match});if(error)throw Error(error.message);return data as string}
export async function arenaState(id:string,action="read",fixture:string|null=null){const sb=supabase();if(!sb)throw Error("Banco indisponível");const {data,error}=await sb.rpc("arena_state",{p_id:id,p_action:action,p_fixture:fixture});if(error)throw Error(error.message);return data as ArenaRoom}
export async function arenaHistory(){const sb=supabase();if(!sb)return [];const {data,error}=await sb.rpc("arena_history");if(error)throw Error(error.message);return (data??[]) as ArenaHistory[]}
export const ARENA_LABELS={waiting:"Aguardando jogadores",countdown:"Preparar",active:"Janela de execução",processing:"Enviar cenário sintético",finished:"Partida concluída",invalid:"Partida inconclusiva",cancelled:"Partida cancelada"} as const;
