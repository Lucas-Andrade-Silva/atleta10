import {createCoachContext} from "@/engine/voice/context.mjs";
import {pcmRate,decodePCM,encodeChunk} from "@/engine/voice/eleven-audio.mjs";
import {signedUrlValid} from "@/engine/voice/eleven-config.mjs";
import type {VoiceCue} from "@/contracts/voice";
type CaptureMode = "countdown" | "recording" | null;
type Callbacks={onState:(s:string,code?:string)=>void;onCaption:(s:string)=>void;onUser:(s:string)=>void;onAudio:(s:string)=>void;onTalking:(s:boolean)=>void;onCommand?:(command:string)=>boolean};
export class ElevenCoach{
 private captureMode:CaptureMode=null;
 private exerciseContext:{title:string;sport:string;steps:string[];level:number}|null=null;
 setExercise(exercise:{title:string;sport:string;steps:readonly string[];level:number}){this.exerciseContext={title:exercise.title,sport:exercise.sport,steps:exercise.steps.slice(0,12),level:exercise.level}}
 private ws:WebSocket|null=null;private ctx:AudioContext|null=null;private mic:MediaStream|null=null;private input:MediaStreamAudioSourceNode|null=null;private processor:AudioWorkletNode|null=null;private mutedGain:GainNode|null=null;private output:AudioContext|null=null;private sources=new Set<AudioBufferSourceNode>();private cursor=0;private rate=0;private closed=false;private ready=false;private muted=false;private abort=new AbortController();private timeout:ReturnType<typeof setTimeout>|null=null;private duration:ReturnType<typeof setTimeout>|null=null;private history=createCoachContext();private pending:VoiceCue|null=null;private interruption=-1;
 constructor(private cb:Callbacks){}
 private send(e:object){if(this.closed||this.ws?.readyState!==WebSocket.OPEN)return false;try{this.ws.send(JSON.stringify(e));return true}catch{return false}}
 async connect(token:string){
 this.cb.onState("connecting");
 try{
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.AudioContext||!window.AudioWorkletNode)throw Error("ELEVEN_BROWSER");
 // Resume output at user gesture. Preserve provider sample rate during playback.
 const output=this.output=new AudioContext();
 const ctx=this.ctx=new AudioContext({sampleRate:16000});
 if(ctx.sampleRate!==16000)throw Error("ELEVEN_AUDIO_FORMAT");
 const audioReady=Promise.all([output.resume(),ctx.resume()]).then(()=>true,()=>false);
 let mic:MediaStream;
 try{mic=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:false},video:false})}
 catch(error){throw Error(error instanceof DOMException&&["NotAllowedError","SecurityError"].includes(error.name)?"MIC_DENIED":"MIC_UNAVAILABLE")}
 if(this.closed){mic.getTracks().forEach(t=>t.stop());return}
 this.mic=mic;
 for(const track of mic.getAudioTracks())track.enabled=false;
 const r=await fetch("/api/voice/eleven",{method:"POST",headers:{Authorization:"Bearer "+token},signal:this.abort.signal});const body=await r.json().catch(()=>null);
 if(!r.ok)throw Error(typeof body?.error==="string"?body.error:"ELEVEN_PROVIDER");
 if(!signedUrlValid(body?.signedUrl))throw Error("ELEVEN_PROVIDER");
 await ctx.audioWorklet.addModule("/voice/eleven-input-worklet.js");
 if(!await audioReady)throw Error("AUDIO_BLOCKED");
 if(this.closed)return;
 this.input=ctx.createMediaStreamSource(mic);this.processor=new AudioWorkletNode(ctx,"eleven-input");this.mutedGain=ctx.createGain();this.mutedGain.gain.value=0;this.input.connect(this.processor);this.processor.connect(this.mutedGain);this.mutedGain.connect(ctx.destination);
 this.processor.port.onmessage=e=>{if(this.ready&&!this.muted&&!this.captureMode&&!this.closed&&e.data instanceof ArrayBuffer){if((this.ws?.bufferedAmount??0)>262144){this.close("failed","ELEVEN_NETWORK");return}this.send({user_audio_chunk:encodeChunk(e.data)})}};
 const ws=this.ws=new WebSocket(body.signedUrl);ws.onopen=()=>{this.send({type:"conversation_initiation_client_data"});this.cb.onAudio("Canal conectado; aguardando configuração de áudio")};
 ws.onmessage=e=>{try{this.event(JSON.parse(e.data))}catch{this.close("failed","ELEVEN_PROTOCOL")}};ws.onerror=()=>this.close("failed","ELEVEN_NETWORK");ws.onclose=()=>{if(!this.closed)this.close("failed","ELEVEN_DISCONNECTED")};
 this.timeout=setTimeout(()=>this.close("failed","ELEVEN_TIMEOUT"),20000);
 }catch(e){if(!this.closed)this.close("failed",e instanceof DOMException&&e.name==="NotAllowedError"?"MIC_DENIED":e instanceof Error?e.message:"ELEVEN_PROVIDER")}
 }
 private event(e:any){
 if(this.closed)return;
 switch(e.type){
 case "conversation_initiation_metadata":{const m=e.conversation_initiation_metadata_event;this.rate=pcmRate(m?.agent_output_audio_format)??0;if(!this.rate||m?.user_input_audio_format!=="pcm_16000"){this.close("failed","ELEVEN_AUDIO_FORMAT");return}if(this.ready)return;this.ready=true;if(this.timeout)clearTimeout(this.timeout);this.timeout=null;this.duration=setTimeout(()=>this.close("expired"),180000);this.syncInput();this.cb.onState("connected");this.cb.onAudio("Microfone ativo · V4 Turbo Expressive");if(this.pending){const c=this.pending;this.pending=null;this.cue(c,false)}break}
 case "ping":this.send({type:"pong",event_id:e.ping_event?.event_id});break;
 case "audio":{const a=e.audio_event;if(!this.ready||this.captureMode==="countdown"||typeof a?.audio_base_64!=="string"||a.audio_base_64.length>400000||typeof a.event_id!=="number"||a.event_id<=this.interruption)break;this.play(a.audio_base_64);break}
 case "interruption":this.interruption=Math.max(this.interruption,Number(e.interruption_event?.event_id??-1));this.clearAudio();this.cb.onAudio("Interrompido · ouvindo");break;
 case "user_transcript":if(!this.captureMode&&typeof e.user_transcription_event?.user_transcript==="string"){const t=e.user_transcription_event.user_transcript;this.cb.onUser(t.slice(0,500));if(this.cb.onCommand&&/(?:pode|bora|vamos|quero)\s+(?:come[çc]ar|iniciar|gravar)/i.test(t))this.cb.onCommand("request_start")}break;
 case "agent_response":if(typeof e.agent_response_event?.agent_response==="string")this.cb.onCaption(e.agent_response_event.agent_response.slice(0,1000));break;
 case "agent_response_correction":if(typeof e.agent_response_correction_event?.corrected_agent_response==="string")this.cb.onCaption(e.agent_response_correction_event.corrected_agent_response.slice(0,1000));break;
 case "client_tool_call":this.send({type:"client_tool_result",tool_call_id:e.client_tool_call?.tool_call_id,result:"Ações externas não são permitidas nesta demonstração.",is_error:true});break;
 }
 }
 private play(base64:string){
 const ctx=this.output;if(!ctx||!this.rate)return;const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));const pcm=decodePCM(bytes);const buffer=ctx.createBuffer(1,pcm.length,this.rate);buffer.copyToChannel(pcm,0);
 if(ctx.state!=="running")this.cb.onAudio("Reprodução suspensa · toque em Liberar áudio");
 if(this.cursor-ctx.currentTime>60){this.clearAudio();this.cb.onAudio("Fila de áudio excedida; retomando da posição atual")}
 const source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);this.sources.add(source);source.onended=()=>{const tracked=this.sources.delete(source);source.disconnect();if(tracked&&!this.sources.size&&!this.closed)this.cb.onAudio(this.muted?"Microfone silenciado":"Ouvindo")};const start=Math.max(ctx.currentTime+.04,this.cursor);source.start(start);this.cursor=start+buffer.duration;this.cb.onAudio("Áudio ElevenLabs recebido · falando");
 }
 private clearAudio(){for(const s of this.sources){try{s.stop()}catch{}s.disconnect()}this.sources.clear();this.cursor=0}
 cue(c:VoiceCue,ask=false,instruction?:string){if(this.closed)return false;if(!this.ready){this.pending=c;return true}const facts=this.history.observe(c);this.send({type:"contextual_update",text:"ATLETA10_CONTEXT: "+JSON.stringify({...facts,exercise:this.exerciseContext})});if(instruction)this.send({type:"user_message",text:"Diga apenas esta instrução de enquadramento, sem acrescentar outras: "+instruction});else if(ask)this.send({type:"user_message",text:"A condição do exercício mudou. Me ajude com a situação atual de forma natural, usando os fatos disponíveis."});return true}
 testSpeech(){this.resumeAudio();this.send({type:"user_message",text:"Pode me explicar de um jeito bem natural como preparar o salto parado?"})}
 resumeAudio(){void this.output?.resume().catch(()=>this.cb.onAudio("Navegador bloqueou reprodução"))}
 private syncInput(){
 const active=this.ready&&!this.closed&&!this.muted&&!this.captureMode;
 for(const track of this.mic?.getAudioTracks()??[])track.enabled=active;
 this.processor?.port.postMessage({type:"mute",value:!active});
 this.cb.onTalking(active);
 }
 setCaptureMode(mode:CaptureMode){
 if(this.captureMode===mode)return;
 this.captureMode=mode;
 if(mode==="countdown")this.clearAudio();
 this.syncInput();
 }
 async toggleTalk(){if(!this.ready||this.closed||this.captureMode)return;this.muted=!this.muted;this.syncInput()}
 close(state="idle",code?:string){if(this.closed)return;this.closed=true;this.ready=false;this.abort.abort();if(this.timeout)clearTimeout(this.timeout);if(this.duration)clearTimeout(this.duration);this.clearAudio();this.mic?.getTracks().forEach(t=>t.stop());this.processor?.disconnect();this.input?.disconnect();this.mutedGain?.disconnect();try{this.ws?.close()}catch{}if(this.ctx&&this.ctx.state!=="closed")void this.ctx.close().catch(()=>{});if(this.output&&this.output.state!=="closed")void this.output.close().catch(()=>{});this.cb.onTalking(false);this.cb.onState(state,code)}
}
