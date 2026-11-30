import {isEmptyRequest} from "@/engine/voice/empty-request.mjs";
import {demoOriginAllowed} from "@/engine/voice/request-origin.mjs";
import {elevenEnvStatus} from "@/engine/voice/eleven-env.mjs";
import {inspectElevenAgent,providerCode} from "@/engine/voice/eleven-server";
import {signedUrlValid,ELEVEN_MODEL} from "@/engine/voice/eleven-config.mjs";
export const runtime="nodejs";export const dynamic="force-dynamic";
const fail=(error:string,status:number)=>Response.json({error},{status,headers:{"Cache-Control":"no-store"}});
const g=globalThis as typeof globalThis & {__atleta10Eleven?:{day:string;count:number;last:number}};
export async function POST(req:Request){
 if(process.env.NODE_ENV!=="development"||process.env.VOICE_DEMO_LOCAL_ENABLED!=="true")return fail("VOICE_DEMO_DISABLED",403);
 if(!demoOriginAllowed(req))return fail("FORBIDDEN",403);
 // No request data is accepted. Only the configured private agent can be used.
 if(!(await isEmptyRequest(req)))return fail("INVALID_BODY",400);
 if(!elevenEnvStatus(process.env).ready)return fail("ELEVEN_NOT_CONFIGURED",503);
 const now=Date.now(),day=new Date(now).toISOString().slice(0,10);
 const q=g.__atleta10Eleven??={day,count:0,last:0};if(q.day!==day){q.day=day;q.count=0;q.last=0}
 if(q.count>=20||now-q.last<10000)return fail("ELEVEN_LIMIT",429);
 q.count++;q.last=now;
 try{
 const check=await inspectElevenAgent();if(!check.ok)return fail(check.error,check.status);const {id,headers}=check;
 const r=await fetch("https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id="+id+"&include_conversation_id=true",{headers,cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!r.ok)return fail(providerCode(r.status),502);
 const data=await r.json();if(!signedUrlValid(data.signed_url))return fail("ELEVEN_PROVIDER",502);
 return Response.json({signedUrl:data.signed_url,model:ELEVEN_MODEL,expressive:true},{headers:{"Cache-Control":"no-store"}});
 }catch{return fail("ELEVEN_PROVIDER",502)}
}
