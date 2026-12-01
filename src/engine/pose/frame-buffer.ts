// Guarda quadros do vídeo na memória do aparelho e passa cada um pelo modelo de pose.
// A captura e a análise acontecem em etapas separadas: primeiro os quadros são copiados,
// depois o MediaPipe processa um por um. Nenhuma imagem sai do celular.
import type {PoseFrame} from "@/contracts/attempt";
import {adaptPose,createPoseModel} from "./mediapipe-adapter";
// Um quadro copiado do vídeo, com o momento exato em que foi exibido e os seus pixels.
export type PixelFrame={timestampMs:number;pixels:ImageData};
// Limite de memória para os quadros guardados: 64 MB.
export const MAX_BYTES=64*1024*1024;
// Copia o quadro atual do vídeo para a lista, reduzindo a imagem para no máximo maxSide pixels
// no lado maior. Ignora quadros sem imagem ou fora de ordem e para ao atingir 64 MB ou 240 quadros.
export function snapshot(video:HTMLVideoElement,canvas:HTMLCanvasElement,timestampMs:number,frames:PixelFrame[],maxSide=480){
 const scale=Math.min(1,maxSide/Math.max(video.videoWidth,video.videoHeight));
 const w=Math.max(1,Math.round(video.videoWidth*scale)),h=Math.max(1,Math.round(video.videoHeight*scale));
 if(!video.videoWidth||!video.videoHeight||!Number.isFinite(timestampMs))return;
 if(frames.length&&timestampMs<=frames[frames.length-1].timestampMs)return;
 if((frames.length+1)*w*h*4>MAX_BYTES||frames.length>=240)throw Error("FRAME_BUFFER_LIMIT");
 if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
 const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)throw Error("CANVAS_UNAVAILABLE");
 ctx.drawImage(video,0,0,w,h);frames.push({timestampMs,pixels:ctx.getImageData(0,0,w,h)});
}
// Toca um vídeo já gravado do começo ao fim, em meia velocidade, e copia cada quadro exibido,
// reduzido a no máximo maxSide pixels no lado maior. Termina quando o vídeo acaba, quando a pessoa
// cancela ou depois de 25 segundos.
export async function decodeClip(video:HTMLVideoElement,signal:AbortSignal,maxSide=480):Promise<PixelFrame[]>{
 const frames:PixelFrame[]=[],canvas=document.createElement("canvas");
 if(!video.requestVideoFrameCallback||!video.cancelVideoFrameCallback)throw Error("VIDEO_CALLBACK_UNAVAILABLE");
 if(signal.aborted)throw Error("CANCELLED");
 video.playbackRate=.5;
 return new Promise((resolve,reject)=>{
 // finish encerra tudo uma única vez: desliga os avisos do vídeo e devolve os quadros ou o erro.
 let done=false,handle=0;const timer=setTimeout(()=>finish(Error("VIDEO_TIMEOUT")),25000);
 const finish=(e?:Error)=>{if(done)return;done=true;clearTimeout(timer);video.cancelVideoFrameCallback(handle);video.removeEventListener("ended",ended);video.removeEventListener("error",failed);signal.removeEventListener("abort",abort);video.pause();if(e){frames.length=0;reject(e)}else resolve(frames)};
 const ended=()=>finish(),failed=()=>finish(Error("VIDEO_DECODE_FAILED")),abort=()=>finish(Error("CANCELLED"));
 // A cada quadro novo que o navegador exibe, copia o quadro e pede o próximo.
 const next:VideoFrameRequestCallback=(_now,meta)=>{if(done)return;try{snapshot(video,canvas,meta.mediaTime*1000,frames,maxSide);handle=video.requestVideoFrameCallback(next)}catch(e){finish(e instanceof Error?e:Error("FRAME_FAILED"))}};
 video.addEventListener("ended",ended);video.addEventListener("error",failed);signal.addEventListener("abort",abort,{once:true});handle=video.requestVideoFrameCallback(next);video.play().catch(()=>finish(Error("PLAYBACK_FAILED")));
 });
}
// Passa cada quadro guardado pelo modelo de pose e devolve os pontos do corpo de cada um, além
// do tempo total gasto pelo modelo. onFrame permite que a tela mostre o progresso a cada quadro.
export async function inferBuffered(frames:PixelFrame[],signal:AbortSignal,onFrame?:(frame:PoseFrame,index:number,total:number,canvas:HTMLCanvasElement)=>void){
 if(!frames.length)throw Error("NO_DECODED_FRAMES");
 if(signal.aborted)throw Error("CANCELLED");
 let expired=false;let timer:ReturnType<typeof setTimeout>|undefined;
 // Carrega o modelo com limite de 30 segundos. Se o tempo acabar ou a pessoa cancelar, o modelo
 // carregado é fechado para não ficar ocupando memória.
 const modelPromise=createPoseModel().then(model=>{if(expired||signal.aborted){model.close();throw Error("MODEL_CANCELLED")}return model});
 const model=await Promise.race([modelPromise,new Promise<never>((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(Error("MODEL_TIMEOUT"))},30000)})]).finally(()=>clearTimeout(timer));
 const output:PoseFrame[]=[],canvas=document.createElement("canvas");let inferenceMs=0;
 try{for(let i=0;i<frames.length;i++){
 if(signal.aborted)throw Error("CANCELLED");
 const {timestampMs,pixels}=frames[i];canvas.width=pixels.width;canvas.height=pixels.height;
 const ctx=canvas.getContext("2d");if(!ctx)throw Error("CANVAS_UNAVAILABLE");ctx.putImageData(pixels,0,0);
 const start=performance.now(),raw=model.detectForVideo(canvas,timestampMs);inferenceMs+=performance.now()-start;
 const frame=adaptPose(raw.landmarks,timestampMs,canvas.width,canvas.height);output.push(frame);onFrame?.(frame,i+1,frames.length,canvas);
 // Pausa rápida entre quadros para a tela continuar respondendo durante a análise.
 await new Promise<void>(r=>setTimeout(r,0));
 }return {frames:output,inferenceMs};
 // No fim, com sucesso ou erro, fecha o modelo e apaga os quadros da memória.
 }finally{model.close();frames.length=0;canvas.width=1;canvas.height=1}
}

// Copia os quadros da câmera ao vivo durante durationMs (5 segundos por padrão), em imagens de até
// 320 pixels, para serem analisados depois que a gravação terminar.
export async function captureBuffered(video:HTMLVideoElement,signal:AbortSignal,durationMs=5000):Promise<PixelFrame[]>{
 if(!video.requestVideoFrameCallback||!video.cancelVideoFrameCallback)throw Error("VIDEO_CALLBACK_UNAVAILABLE");
 if(signal.aborted)throw Error("CANCELLED");
 const frames:PixelFrame[]=[],canvas=document.createElement("canvas");
 return new Promise((resolve,reject)=>{
 let done=false,handle=0;const timer=setTimeout(()=>finish(),durationMs);
 const finish=(e?:Error)=>{if(done)return;done=true;clearTimeout(timer);video.cancelVideoFrameCallback(handle);signal.removeEventListener("abort",abort);if(e){frames.length=0;reject(e)}else resolve(frames)};
 const abort=()=>finish(Error("CANCELLED"));
 const next:VideoFrameRequestCallback=(_now,meta)=>{if(done)return;try{snapshot(video,canvas,meta.mediaTime*1000,frames,320);handle=video.requestVideoFrameCallback(next)}catch(e){finish(e instanceof Error?e:Error("FRAME_FAILED"))}};
 signal.addEventListener("abort",abort,{once:true});handle=video.requestVideoFrameCallback(next);
 });
}
