import {demoOriginAllowed} from "@/engine/voice/request-origin.mjs";
import {providerFailure} from "@/engine/voice/diagnostics.mjs";
import {findExercise,GROUPS} from "@/lib/catalog";
import {modelFor,isVoiceEngine} from "@/engine/voice/context.mjs";
import {resolveLiveVoice} from "@/engine/voice/voice-design.mjs";
import {voicePrompt} from "@/engine/voice/prompt";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const fail=(error:string,status:number)=>Response.json({error},{status,headers:{"Cache-Control":"no-store"}});
// Explicit development-only pilot. Bind next dev to loopback; never expose a dev server to the internet.
const g=globalThis as typeof globalThis & {__atleta10DemoVoice?:{day:string;count:number;last:number}};
export async function POST(req:Request){
 if(process.env.NODE_ENV!=="development"||process.env.VOICE_DEMO_LOCAL_ENABLED!=="true")return fail("VOICE_DEMO_DISABLED",403);
 if(!demoOriginAllowed(req))return fail("FORBIDDEN",403);
 if(process.env.VOICE_REALTIME_ENABLED!=="true"||!process.env.OPENAI_API_KEY)return fail("VOICE_DISABLED",503);
 if(!req.headers.get("content-type")?.startsWith("application/json"))return fail("INVALID_CONTENT_TYPE",415);
 try{
  const reader=req.body?.getReader();if(!reader)return fail("INVALID_BODY",400);
 let raw="",bytes=0;const decoder=new TextDecoder();
 while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>65536){await reader.cancel();return fail("PAYLOAD_TOO_LARGE",413)}raw+=decoder.decode(value,{stream:true})}
 let body;try{body=JSON.parse(raw+decoder.decode())}catch{return fail("INVALID_BODY",400)}
 if(!body||!["exerciseId,sdp,style,voice","engine,exerciseId,sdp,style,voice"].includes(Object.keys(body).sort().join(","))||(body.engine!==undefined&&!isVoiceEngine(body.engine))||typeof body.exerciseId!=="string"||typeof body.sdp!=="string"||!body.sdp.startsWith("v=0")||!body.sdp.includes("m=audio")||body.sdp.includes("m=video")||!["calm","technical","motivating"].includes(body.style)||!(body.engine==="live"?["marin","cedar","tempo","bossa","rafa"]:["marin","cedar"]).includes(body.voice))return fail("INVALID_BODY",400);

 if(body.exerciseId!=="v-salto-parado")return fail("EXERCISE_UNAVAILABLE",400);
 const exercise=findExercise(body.exerciseId);if(!exercise)return fail("EXERCISE_UNAVAILABLE",400);
 const liveVoice=body.engine==="live"?resolveLiveVoice(body.voice,process.env.OPENAI_LIVE_RAFA_VOICE_ID):null;
 if(body.engine==="live"&&!liveVoice)return fail("VOICE_CUSTOM_NOT_CONFIGURED",503);
 const now=Date.now(),day=new Date(now).toISOString().slice(0,10);
 const quota=g.__atleta10DemoVoice??={day,count:0,last:0};if(quota.day!==day){quota.day=day;quota.count=0;quota.last=0}
 if(quota.count>=20||now-quota.last<10000)return fail("VOICE_LIMIT",429);
 quota.count++;quota.last=now;
 const engine=body.engine??"mini";const model=modelFor(engine,process.env.OPENAI_REALTIME_MODEL);const prompt=voicePrompt(exercise,body.style,"não informada","não informado",GROUPS.find(g=>g.id===exercise.group)?.coach.name??"Atleta10",true,engine==="live");
 if(engine==="live"){
  const upstream=await fetch("https://api.openai.com/v1/live/sessions",{method:"POST",headers:{Authorization:"Bearer "+process.env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({session:{model,instructions:prompt,audio:{output:{voice:liveVoice}},delegation:{type:"client"},store:false,input:[{role:"developer",content:[{type:"input_text",text:"Cumprimente brevemente em português brasileiro e convide o atleta a conversar sobre a preparação do salto. Depois escute."}]}]},transport:{type:"webrtc",sdp:body.sdp}}),signal:AbortSignal.timeout(25000)});
  if(!upstream.ok){const code=providerFailure(upstream.status);console.warn("[voice/live]",upstream.status,code);return fail(code,502);}
  const data=await upstream.json();if(typeof data.transport?.sdp!=="string")return fail("VOICE_PROVIDER_CONFIG",502);
  return new Response(data.transport.sdp,{headers:{"Content-Type":"application/sdp","Cache-Control":"no-store","X-Voice-Model":model}});
 }
 const fd=new FormData();fd.set("sdp",body.sdp);fd.set("session",JSON.stringify({type:"realtime",model,instructions:prompt,output_modalities:["audio"],max_output_tokens:1024,audio:{input:{noise_reduction:{type:"far_field"},turn_detection:engine==="mini"?{type:"server_vad",threshold:.6,prefix_padding_ms:300,silence_duration_ms:650,create_response:true,interrupt_response:true}:{type:"semantic_vad",eagerness:"auto",create_response:true,interrupt_response:true}},output:{voice:body.voice}}}));
 const upstream=await fetch("https://api.openai.com/v1/realtime/calls",{method:"POST",headers:{Authorization:"Bearer "+process.env.OPENAI_API_KEY},body:fd,signal:AbortSignal.timeout(20000)});
 if(!upstream.ok){const code=providerFailure(upstream.status);console.warn("[voice/demo] provider",upstream.status,code);return fail(code,502);}
 return new Response(await upstream.text(),{headers:{"Content-Type":"application/sdp","Cache-Control":"no-store","X-Voice-Model":model}});
 }catch(e){console.warn("[voice/demo] request failed",e instanceof Error?e.name:"unknown");return fail("VOICE_UNAVAILABLE",503)}
}
