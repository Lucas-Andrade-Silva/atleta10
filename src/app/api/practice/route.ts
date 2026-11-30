import {createClient} from "@supabase/supabase-js";
import {voiceSameOrigin} from "@/engine/voice/request-origin.mjs";
import {supportsActivityMetric} from "@/engine/protocols/activity-score.mjs";
export const runtime="nodejs";export const dynamic="force-dynamic";
const json=(data:object,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
export async function POST(req:Request){
 if(!voiceSameOrigin(req,process.env.NODE_ENV==="development"))return json({error:"FORBIDDEN"},403);
 const jwt=req.headers.get("authorization")?.match(/^Bearer ([^ ]+)$/)?.[1];if(!jwt||jwt.length>8192)return json({error:"AUTH_REQUIRED"},401);
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!anon||!key)return json({error:"PILOT_SYNC_UNAVAILABLE"},503);
 if(!req.headers.get("content-type")?.startsWith("application/json"))return json({error:"INVALID_BODY"},400);
 try{
 const reader=req.body?.getReader();if(!reader)return json({error:"INVALID_BODY"},400);let bytes=0,raw="";const decoder=new TextDecoder();while(true){const x=await reader.read();if(x.done)break;bytes+=x.value.byteLength;if(bytes>1024){await reader.cancel();return json({error:"INVALID_BODY"},413)}raw+=decoder.decode(x.value,{stream:true})}raw+=decoder.decode();
 let b:any;try{b=JSON.parse(raw)}catch{return json({error:"INVALID_BODY"},400)}
 if(!b||Object.keys(b).sort().join(",")!=="exerciseId,flightMs,fps,heightCm,id"||typeof b.id!=="string"||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(b.id)||typeof b.exerciseId!=="string"||!supportsActivityMetric(b.exerciseId)||!Number.isFinite(b.heightCm)||b.heightCm<=0||b.heightCm>130||!Number.isFinite(b.flightMs)||b.flightMs<180||b.flightMs>1000||!Number.isFinite(b.fps)||b.fps<28||b.fps>240||Math.abs(b.heightCm-Math.round(9.81*(b.flightMs/1000)**2/8*1000)/10)>.11)return json({error:"INVALID_MEASUREMENT"},400);
 const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
 const sb=createClient(url,anon,opts);const {data:{user},error}=await sb.auth.getUser(jwt);if(error||!user||user.is_anonymous)return json({error:"AUTH_REQUIRED"},401);
 const admin=createClient(url,key,opts);const {data,error:e}=await admin.rpc("atleta10_save_practice_pilot",{p_user:user.id,p_id:b.id,p_exercise:b.exerciseId,p_height:b.heightCm,p_flight:b.flightMs,p_fps:b.fps});
 if(e){const code=["PROFILE_REQUIRED","PILOT_LOCKED","PILOT_LIMIT","PILOT_HISTORY_LIMIT","IDEMPOTENCY_CONFLICT"].find(x=>e.message.includes(x));return json({error:code??"PILOT_SYNC_UNAVAILABLE"},code?409:503)}
 const record=Array.isArray(data)?data[0]:data;if(!record)return json({error:"PILOT_SYNC_UNAVAILABLE"},503);return json({record});
 }catch{return json({error:"PILOT_SYNC_UNAVAILABLE"},503)}
}
