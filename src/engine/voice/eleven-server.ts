import "server-only";
import {elevenProdStatus} from "@/engine/voice/eleven-env.mjs";
import {validateAgent} from "@/engine/voice/eleven-config.mjs";
export function providerCode(status:number){return status===401||status===403?"ELEVEN_AUTH":status===429?"ELEVEN_LIMIT":status===404?"ELEVEN_AGENT_NOT_FOUND":"ELEVEN_PROVIDER"}
export async function inspectElevenAgent(){
 const status=elevenProdStatus(process.env);
 if(!status.ready)return {ok:false,error:"ELEVEN_NOT_CONFIGURED",status:503,environment:status} as const;
 const id=encodeURIComponent(process.env.ELEVENLABS_AGENT_ID!.trim()),headers={"xi-api-key":process.env.ELEVENLABS_API_KEY!.trim()};
 try{
  const check=await fetch("https://api.elevenlabs.io/v1/convai/agents/"+id,{headers,cache:"no-store",signal:AbortSignal.timeout(10000)});
  if(!check.ok)return {ok:false,error:providerCode(check.status),status:502,environment:status} as const;
  const agent=await check.json();
  const problem=validateAgent(agent);
  if(!agent?.conversation_config?.agent?.prompt?.prompt?.includes("ATLETA10_PRODUCTION_COACH_V1"))return {ok:false,error:"ELEVEN_AGENT_NOT_CONFIGURED_FOR_TRAINING",status:409,environment:status} as const;
  if(problem)return {ok:false,error:problem,status:409,environment:status} as const;
  return {ok:true,id,headers,environment:status} as const;
 }catch{return {ok:false,error:"ELEVEN_PROVIDER",status:502,environment:status} as const}
}
