import type {Hair,Loadout} from "@/lib/cosmetics";
export type ArenaSport="volleyball"|"basketball";
export type ArenaState="waiting"|"countdown"|"active"|"processing"|"finished"|"invalid"|"cancelled";
export type ArenaRoom={id:string;code:string;sport:ArenaSport;mode:"private"|"matchmaking";state:ArenaState;starts_at:string|null;ends_at:string|null;deadline:string|null;winner_id:string|null;server_now:string;synthetic:true;players:{id:string;name:string;ready:boolean;is_me:boolean;submitted:boolean;skin:string;hair:Hair;loadout:Loadout}[];results:{user_id:string;height_cm:number|null;status:"synthetic_valid"|"rejected"}[]};
export type ArenaHistory={id:string;sport:ArenaSport;state:ArenaState;created_at:string};
