import {isEmptyRequest} from "@/engine/voice/empty-request.mjs";
import {demoOriginAllowed} from "@/engine/voice/request-origin.mjs";
import {inspectElevenAgent} from "@/engine/voice/eleven-server";
export const runtime="nodejs";export const dynamic="force-dynamic";
const json=(body:object,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
export async function POST(req:Request){
 if(process.env.NODE_ENV!=="development"||process.env.VOICE_DEMO_LOCAL_ENABLED!=="true")return json({error:"VOICE_DEMO_DISABLED"},403);
 if(!demoOriginAllowed(req))return json({error:"FORBIDDEN"},403);
 if(!(await isEmptyRequest(req)))return json({error:"INVALID_BODY"},400);
 const result=await inspectElevenAgent();
 if(!result.ok)return json({ok:false,error:result.error,environment:result.environment},result.status);
 return json({ok:true,environment:result.environment});
}
