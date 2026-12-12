// Simula apenas o navegador e o pacote externo. O leitor, o adaptador e a métrica são os do app.
import test from "node:test";
import assert from "node:assert/strict";
import {registerHooks} from "node:module";
import {makeJumpFrames} from "../../src/engine/protocols/jump.mjs";
import {analyzeTraining} from "../../src/engine/protocols/training-metrics.mjs";
import {EXERCISES} from "../../src/lib/catalog.ts";
import {protocolFor} from "../../src/engine/protocols/training-protocol.mjs";
import {experimentalScores} from "../../src/lib/training-history.ts";

registerHooks({resolve(name,context,next){
 if(name==="./mediapipe-adapter")return next(name+".ts",context);
 if(name==="@mediapipe/tasks-vision")return {shortCircuit:true,url:"data:text/javascript,export const FilesetResolver={forVisionTasks:async()=>({})},PoseLandmarker={createFromOptions:(_,opts)=>globalThis.pose(opts)},ObjectDetector={createFromOptions:()=>globalThis.ball()}"};
 return next(name,context);
}});
const {analyzeRecordedVideo}=await import("../../src/engine/pose/analyze-video.ts");
const {NAMES}=await import("../../src/engine/pose/mediapipe-adapter.ts");
const jump=makeJumpFrames({durationMs:500,fps:30});
const exercise=EXERCISES.find(e=>e.id==="v-salto-parado");

function recording(t,frames=[...jump]){
 const controller=new AbortController(),video=new EventTarget(),times=[],models=[];
 let callback,closed=0,index=0;
 Object.assign(video,{readyState:1,videoWidth:1280,videoHeight:720,currentTime:0,
  pause(){},requestVideoFrameCallback(fn){callback=fn;return 1},cancelVideoFrameCallback(){callback=null},
  async play(){
   while(callback){
    if(!frames.length){video.dispatchEvent(new Event("ended"));return}
    const fn=callback;callback=null;fn(0,{mediaTime:frames.shift().timestampMs/1000});
   }
  }
 });
 const ctx={drawImage(){},getImageData:(x,y,width,height)=>({width,height}),putImageData(){}};
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 globalThis.pose=async opts=>{
  models.push(opts.baseOptions.modelAssetPath);
  assert.equal(opts.numPoses,2);
  if(opts.baseOptions.modelAssetPath.includes("full"))throw Error("offline");
  return {close(){closed++},detectForVideo(canvas,time){
   times.push(time);
   const points=[],frame=jump[index++];
   for(const [i,name] of Object.entries(NAMES)){
    const p=frame.landmarks[name];
    if(p)points[i]={...p,visibility:p.confidence};
   }
   return {landmarks:[points]};
  }};
 };
 t.after(()=>{delete globalThis.document;delete globalThis.pose;delete globalThis.ball});
 return {video,models,times,controller,closed:()=>closed,run:(ball=false,limit=60)=>analyzeRecordedVideo(video,controller.signal,ball,()=>{},.25,limit)};
}

test("vídeo simulado passa por lotes, modelo leve, adaptador e nota apenas de prática",async t=>{
 const r=recording(t,[jump[0],...jump]),raw=await r.run();
 assert.equal(raw.poseQuality,"lite");assert.equal(r.models.length,2);
 assert.equal(r.closed(),1);assert.equal(raw.frames.length,jump.length);
 assert.equal(raw.frames[0].width,720);assert.equal(raw.frames[0].height,405);
 assert.ok(r.times.every((v,i)=>!i||v>r.times[i-1]));
 const result=analyzeTraining(exercise,raw.frames);
 assert.equal(result.score,61);assert.equal(result.rankingEligible,false);
 assert.deepEqual(experimentalScores([{exerciseId:exercise.id,result}]),{[exercise.id]:61});
});
test("vídeo inválido falha antes de baixar modelos",async t=>{
 const r=recording(t,[]);r.video.error={};
 await assert.rejects(r.run(),/VIDEO_DECODE_FAILED/);assert.equal(r.models.length,0);
});
test("janela do protocolo corta quadros e mantém postura se o detector de bola falhar",async t=>{
 const r=recording(t,[...jump]);globalThis.ball=async()=>{throw Error("offline")};
 const raw=await r.run(true,.2);
 assert.ok(raw.windowed&&raw.ballUnavailable);assert.equal(raw.balls.length,0);
 assert.ok(raw.frames.length>0&&r.times.every(v=>v<=200));assert.equal(r.closed(),1);
});
test("cancelamento libera a pose e fecha o detector mesmo quando ele chega tarde",{timeout:3000},async t=>{
 const r=recording(t,[...jump]);let finish,closed=false;
 globalThis.ball=()=>new Promise(resolve=>{finish=resolve;r.controller.abort()});
 await assert.rejects(r.run(true),/CANCELLED/);
 assert.equal(r.closed(),1);finish({close(){closed=true}});
 await new Promise(resolve=>setImmediate(resolve));assert.ok(closed);
});
test("catálogo separa protocolos com nota de exercícios apenas descritivos",()=>{
 const counts={};
 for(const ex of EXERCISES){
  const p=protocolFor(ex.id),key=p.scorable?p.type:["ball","target"].includes(ex.needs)?"ball":"other";
  counts[key]=(counts[key]??0)+1;
  if(p.scorable)assert.equal(ex.needs,"pose");
  else assert.equal(analyzeTraining(ex,jump).score,null,ex.id);
 }
 assert.deepEqual(counts,{jump:10,lateral:3,squat:2,plank:2,extension:4,ball:50,other:35});
});
test("extensão depende de FPS e visibilidade do corpo mesmo com cotovelos nítidos",()=>{
 const ex=EXERCISES.find(e=>e.id==="b-mecanica");
 function extension(fps,cut){
  return Array.from({length:61},(_,i)=>{
   const landmarks={...jump[0].landmarks};
   for(const side of ["left","right"]){
    const shoulder=landmarks[side+"_shoulder"];
    landmarks[side+"_elbow"]={...shoulder,y:shoulder.y+.1};
    landmarks[side+"_wrist"]={...shoulder,x:shoulder.x+(i%2?.1:0),y:shoulder.y+(i%2?.1:.2)};
    if(cut)delete landmarks[side+"_ankle"];
   }
   return {...jump[0],timestampMs:i*1000/fps,landmarks};
  });
 }
 assert.ok(analyzeTraining(ex,extension(30,false)).score>0);
 for(const [fps,cut,reason] of [[6,false,"LOW_FPS"],[30,true,"LOW_COVERAGE"]]){
  const result=analyzeTraining(ex,extension(fps,cut));
  assert.ok(result.reasonCodes.includes(reason));assert.equal(result.score,null);assert.deepEqual(result.scores,[]);
 }
});

test("detector sem resposta não bloqueia o vídeo após 30 segundos",{timeout:3000},async t=>{
 t.mock.timers.enable({apis:["setTimeout"]});
 const r=recording(t,jump.slice(0,4));
 globalThis.ball=()=>new Promise(()=>queueMicrotask(()=>t.mock.timers.tick(30000)));
 const raw=await r.run(true);
 assert.ok(raw.ballUnavailable);assert.equal(raw.frames.length,4);assert.equal(r.closed(),1);
});
