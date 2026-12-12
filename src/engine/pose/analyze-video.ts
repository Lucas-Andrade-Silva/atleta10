import type {PoseFrame} from "@/contracts/attempt";
import {adaptPose,createPoseModel} from "./mediapipe-adapter";
import type {ObjectDetector} from "@mediapipe/tasks-vision";
// Late model downloads are disposed after cancellation or timeout; never leave a live model behind.
async function loadModelWithDeadline<T extends {close:()=>void}>(signal:AbortSignal,load:()=>Promise<T>):Promise<T>{
 if(signal.aborted)throw Error("CANCELLED");
 let expired=false;let timer:ReturnType<typeof setTimeout>|undefined;let abort:()=>void=()=>{};
 try{return await Promise.race([load().then(model=>{if(expired||signal.aborted){model.close();throw Error("MODEL_CANCELLED")}return model}),new Promise<never>((_,reject)=>{abort=()=>{expired=true;reject(Error("CANCELLED"))};signal.addEventListener("abort",abort,{once:true});timer=setTimeout(()=>{expired=true;reject(Error("MODEL_TIMEOUT"))},30000);if(signal.aborted)abort()})])}finally{clearTimeout(timer);signal.removeEventListener("abort",abort)}
}
export type BallSample={timestampMs:number;ball:{x:number;y:number;confidence:number}|null};
export async function analyzeRecordedVideo(video:HTMLVideoElement,signal:AbortSignal,needsBall:boolean,onProgress:(text:string)=>void,playbackRate=.25,maxSeconds=60){
 if(!video.requestVideoFrameCallback||!video.cancelVideoFrameCallback)throw Error("VIDEO_CALLBACK_UNAVAILABLE");
 if(signal.aborted)throw Error("CANCELLED");
 // Validate the media before downloading models. Abort and error handlers are removed on every exit.
 if(video.error)throw Error("VIDEO_DECODE_FAILED");
 if(video.readyState<1)await new Promise<void>((resolve,reject)=>{
  const finish=(error?:Error)=>{clearTimeout(timer);video.removeEventListener("loadedmetadata",loaded);video.removeEventListener("error",failed);signal.removeEventListener("abort",aborted);error?reject(error):resolve()};
  const loaded=()=>finish(),failed=()=>finish(Error("VIDEO_DECODE_FAILED")),aborted=()=>finish(Error("CANCELLED"));
  const timer=setTimeout(()=>finish(Error("VIDEO_METADATA_TIMEOUT")),10000);
  video.addEventListener("loadedmetadata",loaded,{once:true});video.addEventListener("error",failed,{once:true});signal.addEventListener("abort",aborted,{once:true});
  if(signal.aborted)aborted();else if(video.error)failed();else if(video.readyState>=1)loaded();
 });
 if(!video.videoWidth||!video.videoHeight)throw Error("VIDEO_DECODE_FAILED");
 if(signal.aborted)throw Error("CANCELLED");
 onProgress("Carregando modelo de postura…");
 let poseQuality="full";
 const model=await loadModelWithDeadline(signal,()=>createPoseModel("full").catch(e=>{if(signal.aborted)throw e;poseQuality="lite";return createPoseModel("lite")}));
 let detector:ObjectDetector|null=null;
 const frames:PoseFrame[]=[],balls:BallSample[]=[],canvas=document.createElement("canvas");let incomplete=false,ballUnavailable=false,lastBall=-Infinity,windowed=false;
 try{
 if(signal.aborted)throw Error("CANCELLED");
 if(needsBall){onProgress("Carregando detector de bola…");try{detector=await loadModelWithDeadline(signal,async()=>{
  const {FilesetResolver,ObjectDetector}=await import("@mediapipe/tasks-vision");const resolver=await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm");
  return ObjectDetector.createFromOptions(resolver,{baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite",delegate:"CPU"},runningMode:"VIDEO",categoryAllowlist:["sports ball"],scoreThreshold:.35,maxResults:3});
 })}catch{ballUnavailable=true}}
 if(signal.aborted)throw Error("CANCELLED");
 video.pause();video.playbackRate=playbackRate;if(video.currentTime>0){await new Promise<void>((resolve,reject)=>{const finish=(err?:Error)=>{clearTimeout(timer);video.removeEventListener("seeked",seeked);signal.removeEventListener("abort",abort);err?reject(err):resolve()};const seeked=()=>finish();const abort=()=>finish(Error("CANCELLED"));const timer=setTimeout(()=>finish(Error("VIDEO_SEEK_TIMEOUT")),10000);video.addEventListener("seeked",seeked,{once:true});signal.addEventListener("abort",abort,{once:true});try{video.currentTime=0}catch{finish(Error("VIDEO_SEEK_FAILED"))}})}
 const maxFrames=Math.min(18000,Math.ceil(maxSeconds*120)+120);const batch:{timestampMs:number;pixels:ImageData}[]=[];
 const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)throw Error("CANVAS_UNAVAILABLE");
 async function infer(){
 for(const item of batch){if(signal.aborted)throw Error("CANCELLED");canvas.width=item.pixels.width;canvas.height=item.pixels.height;ctx!.putImageData(item.pixels,0,0);const t=item.timestampMs;const raw=model.detectForVideo(canvas,t);frames.push(adaptPose(raw.landmarks,t,canvas.width,canvas.height));
 if(detector&&t-lastBall>=90){lastBall=t;try{const detections=detector.detectForVideo(canvas,t).detections.filter(d=>d.boundingBox);const d=detections.length===1?detections[0]:null,b=d?.boundingBox;balls.push({timestampMs:t,ball:b?{x:(b.originX+b.width/2)/canvas.width,y:(b.originY+b.height/2)/canvas.height,confidence:d!.categories[0]?.score??0}:null})}catch{detector.close();detector=null;ballUnavailable=true}}
 if(frames.length%8===0){onProgress("Analisando vídeo · "+(t/1000).toFixed(1)+" s · "+frames.length+" quadros");await new Promise<void>(r=>setTimeout(r,0))}}
 batch.length=0;
 }
 await new Promise<void>((resolve,reject)=>{
 let done=false,processing=false,ended=false,handle=0,timer:ReturnType<typeof setTimeout>|undefined,last=-Infinity;
 const finish=(e?:Error)=>{if(done)return;done=true;clearTimeout(timer);video.cancelVideoFrameCallback(handle);video.pause();video.removeEventListener("ended",end);video.removeEventListener("error",error);signal.removeEventListener("abort",abort);e?reject(e):resolve()};
 const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>finish(Error("VIDEO_ANALYSIS_TIMEOUT")),45000)};
 const abort=()=>{if(!processing)finish(Error("CANCELLED"))};const error=()=>finish(Error("VIDEO_DECODE_FAILED"));
 async function flush(){if(processing||done)return;processing=true;video.pause();video.cancelVideoFrameCallback(handle);clearTimeout(timer);try{await infer();if(signal.aborted)throw Error("CANCELLED");if(ended||video.ended||incomplete||windowed){finish();return}processing=false;reset();handle=video.requestVideoFrameCallback(next);await video.play()}catch(e){finish(e instanceof Error?e:Error("INFERENCE_FAILED"))}}
 const end=()=>{ended=true;void flush()};
 const next:VideoFrameRequestCallback=(_now,meta)=>{if(done||processing)return;try{const t=meta.mediaTime*1000;if(t>maxSeconds*1000){windowed=true;void flush();return}if(t>last&&video.videoWidth&&video.videoHeight){last=t;const scale=Math.min(1,(needsBall?960:720)/Math.max(video.videoWidth,video.videoHeight));const w=Math.max(1,Math.round(video.videoWidth*scale)),h=Math.max(1,Math.round(video.videoHeight*scale));canvas.width=w;canvas.height=h;ctx!.drawImage(video,0,0,w,h);batch.push({timestampMs:t,pixels:ctx!.getImageData(0,0,w,h)});if(frames.length+batch.length>=maxFrames){incomplete=true;void flush();return}if(batch.length>=12){void flush();return}}reset();handle=video.requestVideoFrameCallback(next)}catch(e){finish(e instanceof Error?e:Error("VIDEO_FRAME_FAILED"))}};
 video.addEventListener("ended",end);video.addEventListener("error",error);signal.addEventListener("abort",abort,{once:true});reset();handle=video.requestVideoFrameCallback(next);video.play().catch(()=>finish(Error("PLAYBACK_FAILED")));
 });
 if(!frames.length)throw Error("NO_DECODED_FRAMES");
 return {frames,balls,incomplete,ballUnavailable,poseQuality,windowed,videoWidth:video.videoWidth,videoHeight:video.videoHeight};
 }finally{model.close();detector?.close();canvas.width=1;canvas.height=1;video.pause()}
}
