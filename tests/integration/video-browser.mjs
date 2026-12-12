// Teste opcional com rede. Gera um WebM sem pessoas e usa o MediaPipe real no Chromium.
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {chromium} from "@playwright/test";
import ts from "typescript";

const browser=await chromium.launch();
try{
 const page=await browser.newPage();
 const origin="http://localhost:3127";
 // Sirva os módulos do produto só nesta página, sem criar uma rota de teste no app.
 const modules=new Map();
 for(const name of ["analyze-video","mediapipe-adapter"]){
  const source=readFileSync("src/engine/pose/"+name+".ts","utf8");
  modules.set("/"+name,ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText);
 }
 const allowed=new Set([
  ...readdirSync("node_modules/@mediapipe/tasks-vision/wasm").map(file=>"https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm/"+file),
  ...["full","lite"].map(name=>"https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_"+name+"/float16/1/pose_landmarker_"+name+".task"),
  "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite"
 ]);
 const external=[];
 await page.route("**/*",route=>{
  const req=route.request(),url=new URL(req.url());
  if(url.origin===origin){
   if(url.pathname==="/")return route.fulfill({contentType:"text/html",body:'<script type="importmap">{"imports":{"@mediapipe/tasks-vision":"/vision"}}</script><video muted playsinline></video>'});
   if(url.pathname==="/vision")return route.fulfill({contentType:"application/javascript",path:"node_modules/@mediapipe/tasks-vision/vision_bundle.mjs"});
   if(modules.has(url.pathname))return route.fulfill({contentType:"application/javascript",body:modules.get(url.pathname)});
   return route.abort();
  }
  external.push([req.method(),req.url()]);
  if(req.method()==="GET"&&allowed.has(req.url()))return route.continue();
  return route.abort();
 });
 await page.goto(origin);
 page.on("requestfailed",r=>console.error(new URL(r.url()).hostname,r.failure()?.errorText));
 const result=await page.evaluate(async()=>{
  const {analyzeRecordedVideo}=await import("/analyze-video");
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  canvas.width=320;canvas.height=240;
  const stream=canvas.captureStream(24),recorder=new MediaRecorder(stream,{mimeType:"video/webm"}),chunks=[];
  recorder.ondataavailable=e=>chunks.push(e.data);
  const stopped=new Promise(resolve=>recorder.onstop=resolve);
  recorder.start();
  for(let i=0;i<32;i++){
   ctx.fillStyle=i%2?"#222":"#333";ctx.fillRect(0,0,320,240);
   await new Promise(resolve=>setTimeout(resolve,42));
  }
  recorder.stop();await stopped;stream.getTracks().forEach(track=>track.stop());
  const video=document.querySelector("video");
  video.src=URL.createObjectURL(new Blob(chunks,{type:"video/webm"}));
  const raw=await analyzeRecordedVideo(video,new AbortController().signal,true,()=>{});
  URL.revokeObjectURL(video.src);
  return {model:raw.poseQuality,frames:raw.frames.length,people:raw.frames.filter(f=>f.athleteCount).length,
   samples:raw.balls.length,balls:raw.balls.filter(b=>b.ball).length,unavailable:raw.ballUnavailable,incomplete:raw.incomplete};
 });
 console.log(result);
 assert.ok(result.frames>=12&&result.samples>0);
 assert.equal(result.people,0);assert.equal(result.balls,0);
 assert.equal(result.unavailable,false);assert.equal(result.incomplete,false);
 assert.ok(external.length>0&&external.every(([method,url])=>method==="GET"&&allowed.has(url)));
}finally{await browser.close()}
