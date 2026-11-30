import {createClient} from "@supabase/supabase-js";
import {createHash} from "node:crypto";
import {findExercise,GROUPS} from "@/lib/catalog";
import {voiceSameOrigin} from "@/engine/voice/request-origin.mjs";
import {providerFailure} from "@/engine/voice/diagnostics.mjs";
import {voicePrompt,COMMAND_TOOL} from "@/engine/voice/prompt";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const fail=(error:string,status:number)=>Response.json({error},{status,headers:{"Cache-Control":"no-store"}});
export async function POST(req:Request){
 if(process.env.VOICE_REALTIME_ENABLED!=="true"||!process.env.OPENAI_API_KEY)return fail("VOICE_DISABLED",503);
 if(!voiceSameOrigin(req,process.env.NODE_ENV==="development"))return fail("FORBIDDEN",403);
 if(!req.headers.get("content-type")?.startsWith("application/json"))return fail("INVALID_CONTENT_TYPE",415);
 const jwt=req.headers.get("authorization")?.match(/^Bearer ([^ ]+)$/)?.[1];
 if(!jwt||jwt.length>8192)return fail("AUTH_REQUIRED",401);
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,secret=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!anon||!secret)return fail("VOICE_NOT_CONFIGURED",503);
 try{
 const reader=req.body?.getReader();if(!reader)return fail("INVALID_BODY",400);
 let raw="",bytes=0;const decoder=new TextDecoder();
 while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>65536){await reader.cancel();return fail("PAYLOAD_TOO_LARGE",413)}raw+=decoder.decode(value,{stream:true})}
 let body;try{body=JSON.parse(raw+decoder.decode())}catch{return fail("INVALID_BODY",400)}
 if(!body||Object.keys(body).sort().join(",")!=="exerciseId,sdp,style,voice"||typeof body.exerciseId!=="string"||typeof body.sdp!=="string"||!body.sdp.startsWith("v=0")||!body.sdp.includes("m=audio")||body.sdp.includes("m=video")||!["calm","technical","motivating"].includes(body.style)||!["marin","cedar"].includes(body.voice))return fail("INVALID_BODY",400);
 const exercise=findExercise(body.exerciseId);if(!exercise||exercise.needs==="guided")return fail("EXERCISE_UNAVAILABLE",400);
 const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
 const sb=createClient(url,anon,{...opts,global:{headers:{Authorization:"Bearer "+jwt}}});
 const {data:{user},error}=await sb.auth.getUser(jwt);if(error||!user||user.is_anonymous)return fail("AUTH_REQUIRED",401);
 const admin=createClient(url,secret,opts);
 const {data:profile,error:pe}=await admin.from("profiles").select("adult_confirmed,years_playing,goal").eq("id",user.id).maybeSingle();
 if(pe)return fail("VOICE_PROFILE_UNAVAILABLE",503);
 if(!profile?.adult_confirmed)return fail("PROFILE_REQUIRED",403);
 const {data:reserved,error:qe}=await admin.rpc("reserve_voice_session",{p_user:user.id});if(qe)return fail("VOICE_QUOTA_UNAVAILABLE",503);if(!reserved)return fail("VOICE_LIMIT",429);
 const experience=["lt1","1to3","gt3"].includes(profile.years_playing)?profile.years_playing:"não informada";
 const goal=["jump","agility","skills","friends","visibility"].includes(profile.goal)?profile.goal:"não informado";
 const fd=new FormData();fd.set("sdp",body.sdp);
 fd.set("session",JSON.stringify({type:"realtime",model:process.env.OPENAI_REALTIME_MODEL||"gpt-realtime-2.1-mini",instructions:voicePrompt(exercise,body.style,experience,goal,GROUPS.find(g=>g.id===exercise.group)?.coach.name??"Atleta10"),output_modalities:["audio"],max_output_tokens:1024,audio:{input:{noise_reduction:{type:"far_field"},turn_detection:{type:"server_vad",threshold:.6,prefix_padding_ms:300,silence_duration_ms:650,create_response:true,interrupt_response:true}},output:{voice:body.voice}},tools:[COMMAND_TOOL],tool_choice:"auto"}));
 const upstream=await fetch("https://api.openai.com/v1/realtime/calls",{method:"POST",headers:{Authorization:"Bearer "+process.env.OPENAI_API_KEY,"OpenAI-Safety-Identifier":createHash("sha256").update(user.id).digest("hex")},body:fd,signal:AbortSignal.timeout(20000)});
 if(!upstream.ok){const code=providerFailure(upstream.status);console.warn("[voice/session] provider",upstream.status,code);return fail(code,502);}
 return new Response(await upstream.text(),{headers:{"Content-Type":"application/sdp","Cache-Control":"no-store"}});
 }catch{return fail("VOICE_UNAVAILABLE",503)}
}
