import {createClient} from "@supabase/supabase-js";
import {isEmptyRequest} from "@/engine/voice/empty-request.mjs";
import {voiceSameOrigin} from "@/engine/voice/request-origin.mjs";
import {inspectElevenAgent,providerCode} from "@/engine/voice/eleven-server";
import {signedUrlValid,ELEVEN_MODEL} from "@/engine/voice/eleven-config.mjs";
export const runtime="nodejs";export const dynamic="force-dynamic";
const fail=(error:string,status:number)=>Response.json({error},{status,headers:{"Cache-Control":"no-store"}});
export async function POST(req:Request){
 if(process.env.VOICE_ELEVENLABS_ENABLED!=="true")return fail("ELEVEN_NOT_CONFIGURED",503);
 if(!voiceSameOrigin(req,process.env.NODE_ENV==="development"))return fail("FORBIDDEN",403);
 // No request data is accepted. Only the configured private agent can be used.
 if(!(await isEmptyRequest(req)))return fail("INVALID_BODY",400);
 const jwt=req.headers.get("authorization")?.match(/^Bearer ([^ ]+)$/)?.[1];
 if(!jwt||jwt.length>8192)return fail("AUTH_REQUIRED",401);
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,secret=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!anon||!secret)return fail("VOICE_NOT_CONFIGURED",503);
 try{
 const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
 const sb=createClient(url,anon,{...opts,global:{headers:{Authorization:"Bearer "+jwt}}});
 const {data:{user},error}=await sb.auth.getUser(jwt);if(error||!user||user.is_anonymous)return fail("AUTH_REQUIRED",401);
 const admin=createClient(url,secret,opts);
 const {data:profile,error:pe}=await admin.from("profiles").select("adult_confirmed").eq("id",user.id).maybeSingle();
 if(pe)return fail("VOICE_PROFILE_UNAVAILABLE",503);
 if(!profile?.adult_confirmed)return fail("PROFILE_REQUIRED",403);
 const {data:reserved,error:qe}=await admin.rpc("reserve_voice_session",{p_user:user.id});if(qe)return fail("VOICE_QUOTA_UNAVAILABLE",503);if(!reserved)return fail("VOICE_LIMIT",429);
 const check=await inspectElevenAgent();if(!check.ok)return fail(check.error,check.status);
 const r=await fetch("https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id="+check.id+"&include_conversation_id=true",{headers:check.headers,cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!r.ok)return fail(providerCode(r.status),502);
 const data=await r.json();if(!signedUrlValid(data.signed_url))return fail("ELEVEN_PROVIDER",502);
 return Response.json({signedUrl:data.signed_url,model:ELEVEN_MODEL,expressive:true},{headers:{"Cache-Control":"no-store"}});
 }catch{return fail("ELEVEN_PROVIDER",502)}
}
