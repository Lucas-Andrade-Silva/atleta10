import {demoOriginAllowed} from "@/engine/voice/request-origin.mjs";
import {agentIdValid,validateAgent,signedUrlValid,ELEVEN_MODEL} from "@/engine/voice/eleven-config.mjs";
export const runtime="nodejs";export const dynamic="force-dynamic";
const fail=(error:string,status:number)=>Response.json({error},{status,headers:{"Cache-Control":"no-store"}});
const g=globalThis as typeof globalThis & {__atleta10Eleven?:{day:string;count:number;last:number}};
function providerCode(status:number){return status===401||status===403?"ELEVEN_AUTH":status===429?"ELEVEN_LIMIT":status===404?"ELEVEN_AGENT_NOT_FOUND":"ELEVEN_PROVIDER"}
export async function POST(req:Request){
 if(process.env.NODE_ENV!=="development"||process.env.VOICE_DEMO_LOCAL_ENABLED!=="true")return fail("VOICE_DEMO_DISABLED",403);
 if(!demoOriginAllowed(req))return fail("FORBIDDEN",403);
 if(process.env.VOICE_ELEVENLABS_ENABLED!=="true"||!process.env.ELEVENLABS_API_KEY||!agentIdValid(process.env.ELEVENLABS_AGENT_ID))return fail("ELEVEN_NOT_CONFIGURED",503);
 // No request data is accepted. Only the configured private agent can be used.
 if(req.body!==null)return fail("INVALID_BODY",400);
 const now=Date.now(),day=new Date(now).toISOString().slice(0,10);
 const q=g.__atleta10Eleven??={day,count:0,last:0};if(q.day!==day){q.day=day;q.count=0;q.last=0}
 if(q.count>=20||now-q.last<10000)return fail("ELEVEN_LIMIT",429);
 q.count++;q.last=now;
 const id=encodeURIComponent(process.env.ELEVENLABS_AGENT_ID!);const headers={"xi-api-key":process.env.ELEVENLABS_API_KEY!};
 try{
 const check=await fetch("https://api.elevenlabs.io/v1/convai/agents/"+id,{headers,cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!check.ok)return fail(providerCode(check.status),502);
 const problem=validateAgent(await check.json());if(problem)return fail(problem,409);
 const r=await fetch("https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id="+id+"&include_conversation_id=true",{headers,cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!r.ok)return fail(providerCode(r.status),502);
 const data=await r.json();if(!signedUrlValid(data.signed_url))return fail("ELEVEN_PROVIDER",502);
 return Response.json({signedUrl:data.signed_url,model:ELEVEN_MODEL,expressive:true},{headers:{"Cache-Control":"no-store"}});
 }catch{return fail("ELEVEN_PROVIDER",502)}
}
