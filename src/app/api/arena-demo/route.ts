import {simulateDuel} from "@/engine/replay/arena.mjs";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function POST(req:Request){
 const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
 if(req.headers.get("origin")!==new URL(req.url).origin)return json({error:"FORBIDDEN"},403);
 if(!req.headers.get("content-type")?.startsWith("application/json"))return json({error:"INVALID_CONTENT_TYPE"},415);
 const reader=req.body?.getReader();if(!reader)return json({error:"INVALID_BODY"},400);
 let size=0,raw="";const decoder=new TextDecoder();
 try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>256){await reader.cancel();return json({error:"PAYLOAD_TOO_LARGE"},413)}raw+=decoder.decode(value,{stream:true})}raw+=decoder.decode();
 const body=JSON.parse(raw);if(!body||Object.keys(body).sort().join(",")!=="invalid,sport"||!["volleyball","basketball"].includes(body.sport)||typeof body.invalid!=="boolean")return json({error:"INVALID_BODY"},400);
 return json(simulateDuel(body.sport,body.invalid));
 }catch{return json({error:"INVALID_SCENARIO"},400)}
}
