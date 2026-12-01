import {createCoachContext,liveContextEvents} from "@/engine/voice/context.mjs";
import {knownVoiceError} from "@/engine/voice/diagnostics.mjs";
import type {VoicePreferences,VoiceCue} from "@/contracts/voice";
type Callbacks={onCaption:(s:string)=>void;onState:(s:string,code?:string)=>void;onNotice:(code:string)=>void;onCommand:(command:string)=>boolean;onTalking:(s:boolean)=>void;onAudio?:(s:string)=>void};
export class RealtimeCoach{
 private pc:RTCPeerConnection|null=null;private dc:RTCDataChannel|null=null;private audio:HTMLAudioElement|null=null;private mic:MediaStream|null=null;private closed=false;private timer:ReturnType<typeof setTimeout>|null=null;private watchdog:ReturnType<typeof setTimeout>|null=null;private response=false;private playing=false;private pendingToolReply=false;private pending:VoiceCue|null=null;private transcript="";private talking=false;private micPending=false;private abort=new AbortController();private calls=new Set<string>();private micSender:RTCRtpSender|null=null;private live=false;private started=false;private observations=createCoachContext();private lastCondition="";private lastContextAt=0;private lastUserAt=0;private pendingForce=false;private guidanceTimer:ReturnType<typeof setTimeout>|null=null;private liveEnd=0;private healthTimer:ReturnType<typeof setInterval>|null=null;private remoteTrack=false;private receivedAudio=false;private openedAt=0;private audioProbePending=false;private lastAudioBytes=0;private firstSpeechAt=0;private userSpeaking=false;private shutdown:ReturnType<typeof setTimeout>|null=null;
 constructor(private cb:Callbacks){}
 private send(e:object){if(this.dc?.readyState!=="open")return false;try{this.dc.send(JSON.stringify(e));return true}catch{return false}}
 async connect(token:string,exerciseId:string,p:VoicePreferences,demo=false){
 this.live=demo&&p.engine==="live";
 try{
 if(typeof RTCPeerConnection==="undefined")throw Error("RTC_UNSUPPORTED");
 const pc=this.pc=new RTCPeerConnection();const audio=this.audio=document.createElement("audio");audio.autoplay=true;audio.volume=1;audio.muted=false;audio.hidden=true;document.body.appendChild(audio);audio.setAttribute("playsinline","");
 pc.ontrack=e=>{this.remoteTrack=true;this.cb.onAudio?.("Faixa de áudio recebida");audio.srcObject=new MediaStream([e.track]);audio.onplaying=()=>this.cb.onAudio?.("Reprodução iniciada");audio.onerror=()=>this.cb.onNotice("AUDIO_BLOCKED");void audio.play().catch(()=>this.cb.onNotice("AUDIO_BLOCKED"))};
 pc.onconnectionstatechange=()=>{if(["failed","disconnected","closed"].includes(pc.connectionState)&&!this.closed)this.close("failed","RTC_FAILED")};
 // Audio transceiver starts with no input track. Mic permission is separate and only on user action.
 if(this.live){
  // Live requires input media negotiated at startup, including silence. This call
  // comes only from the explicitly labelled microphone-consent button.
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)throw Error("MIC_INSECURE");
  let mic:MediaStream;try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})}catch(e){throw Error(e instanceof DOMException&&(e.name==="NotAllowedError"||e.name==="SecurityError")?"MIC_DENIED":"MIC_UNAVAILABLE")}
  if(this.closed){mic.getTracks().forEach(t=>t.stop());return}
  this.mic=mic;const track=mic.getAudioTracks()[0];if(!track)throw Error("MIC_UNAVAILABLE");
  this.micSender=pc.addTrack(track,mic);this.talking=true;this.cb.onTalking(true);
 }else this.micSender=pc.addTransceiver("audio",{direction:"sendrecv"}).sender;
 const dc=this.dc=pc.createDataChannel("oai-events");
 dc.onopen=()=>{if(this.closed||this.live)return;this.started=true;this.onConnected();if(this.pending){const c=this.pending;this.pending=null;this.cue(c)}};
 dc.onclose=()=>{if(!this.closed)this.close("failed","RTC_FAILED")};dc.onerror=()=>this.close("failed","RTC_FAILED");
 dc.onmessage=e=>{try{this.event(JSON.parse(e.data))}catch{/* unknown provider event */}};
 const offer=await pc.createOffer();await pc.setLocalDescription(offer);if(this.live&&pc.iceGatheringState!=="complete"){await new Promise<void>((resolve,reject)=>{const done=()=>{clearTimeout(timer);pc.removeEventListener("icegatheringstatechange",change);resolve()};const change=()=>{if(pc.iceGatheringState==="complete")done()};const timer=setTimeout(()=>{pc.removeEventListener("icegatheringstatechange",change);reject(Error("RTC_TIMEOUT"))},10000);pc.addEventListener("icegatheringstatechange",change);change()});}if(this.closed)return;
 const r=await fetch(demo?"/api/voice/demo":"/api/voice/session",{method:"POST",headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:JSON.stringify({exerciseId,sdp:pc.localDescription?.sdp??offer.sdp,style:p.style,voice:p.voice,...(demo&&p.engine?{engine:p.engine}:{})}),signal:this.abort.signal});
 if(!r.ok){const detail=await r.json().catch(()=>null);throw Error(knownVoiceError(detail?.error));}this.cb.onAudio?.("SDP aceito pelo servidor");const sdp=await r.text();if(this.closed)return;await pc.setRemoteDescription({type:"answer",sdp});
 if(this.closed)return;this.timer=setTimeout(()=>this.close("expired"),180000);
 if(!this.started)this.watchdog=setTimeout(()=>{if(!this.started)this.close("failed","RTC_TIMEOUT")},12000);
 }catch(e){if(!this.closed)this.close("failed",e instanceof Error&&knownVoiceError(e.message)!=="VOICE_UNAVAILABLE"?knownVoiceError(e.message):e instanceof Error&&e.message==="VOICE_UNAVAILABLE"?"VOICE_UNAVAILABLE":"RTC_FAILED")}
 }
 cue(c:VoiceCue,force=false){
 if(this.closed)return false;
 this.pending=c;this.pendingForce=force;if(!this.started||this.dc?.readyState!=="open")return true;
 const id=c.id,changed=id!==this.lastCondition,now=Date.now();
 if(!changed&&!force&&now-this.lastContextAt<18000){this.pending=null;return true}
 if((this.response||this.playing||this.userSpeaking)&&!this.live&&!this.talking)return true;
 const facts=this.observations.observe(c,now);this.lastCondition=id;this.lastContextAt=now;
 const context="ATLETA10_CONTEXT: "+JSON.stringify(facts);
 if(this.live){
  this.pending=null;for(const event of liveContextEvents(facts,this.talking&&!force,crypto.randomUUID()))this.send(event);return true;
 }
 this.pending=null;
 if(!this.send({type:"conversation.item.create",item:{type:"message",role:"system",content:[{type:"input_text",text:context}]}}))return false;
 if(this.talking){if(changed||force)this.scheduleGuidance(force?900:3500);return true}
 if(this.response||this.playing||this.userSpeaking){this.scheduleGuidance(900);return true}
 this.transcript="";this.response=true;this.send({type:"response.create",response:{instructions:"Comunique a orientação adequada ao contexto atual, naturalmente, sem recitar campos ou repetir a saudação."}});
 if(this.watchdog)clearTimeout(this.watchdog);this.watchdog=setTimeout(()=>this.close("failed","RTC_TIMEOUT"),15000);return true;
 }
 private event(e:any){
 if(this.live){
  if(e.type==="session.started"){if(this.closed)return;this.started=true;if(this.watchdog)clearTimeout(this.watchdog);this.watchdog=null;this.onConnected();if(this.pending){const c=this.pending;this.pending=null;this.cue(c)};return}
  if(e.type==="session.output_transcript.delta"&&typeof e.delta==="string"){this.firstSpeechAt ||=Date.now();this.cb.onAudio?.("Modelo gerou fala");if(typeof e.start_ms==="number"&&e.start_ms-this.liveEnd>1200)this.transcript="";this.liveEnd=typeof e.end_ms==="number"?e.end_ms:this.liveEnd;this.transcript=(this.transcript+e.delta).slice(-600);this.cb.onCaption(this.transcript)}
  if(e.type==="session.closed"){const alreadyClosed=this.closed;this.closed=true;this.clearGuidance();if(this.shutdown)clearTimeout(this.shutdown);this.stopMic();this.release();if(!alreadyClosed)this.cb.onState("expired");return}
  if(e.type==="error"&&!this.closed){this.cb.onAudio?.("Evento recusado pelo modelo Live");this.cb.onNotice("RTC_PROVIDER_EVENT")}return;
 }
 if(e.type==="input_audio_buffer.speech_started"){this.userSpeaking=true;this.lastUserAt=Date.now();this.clearGuidance()}
 if(e.type==="input_audio_buffer.speech_stopped"){this.userSpeaking=false;this.lastUserAt=Date.now();this.clearGuidance()}
 if(e.type==="response.created"){this.clearGuidance();this.response=true;this.transcript=""}
 if(e.type==="response.output_audio_transcript.delta"&&typeof e.delta==="string"){this.firstSpeechAt ||=Date.now();this.cb.onAudio?.("Modelo gerou fala");this.transcript=(this.transcript+e.delta).slice(0,600);this.cb.onCaption(this.transcript)}
 if(e.type==="response.output_audio_transcript.done"&&typeof e.transcript==="string"){this.firstSpeechAt ||=Date.now();this.cb.onAudio?.("Modelo gerou fala");this.cb.onCaption(e.transcript.slice(0,600))}
 if(e.type==="response.function_call_arguments.done"&&e.name==="coach_command"&&typeof e.call_id==="string"&&!this.calls.has(e.call_id)){
 this.calls.add(e.call_id);let accepted=false;try{const a=JSON.parse(e.arguments);if(Object.keys(a).join(",")==="command"&&typeof a.command==="string")accepted=this.cb.onCommand(a.command)}catch{}
 this.send({type:"conversation.item.create",item:{type:"function_call_output",call_id:e.call_id,output:JSON.stringify({accepted,recording_started:false})}});
 if(!this.closed)this.pendingToolReply=true;
 }
 if(e.type==="output_audio_buffer.started")this.playing=true;
 if(e.type==="output_audio_buffer.stopped"||e.type==="output_audio_buffer.cleared"){this.playing=false;this.flush()}
 if(e.type==="response.done"){this.response=false;if(this.watchdog)clearTimeout(this.watchdog);this.watchdog=null;if(e.response?.status==="failed"){this.close("failed","RTC_PROVIDER_EVENT");return}if(this.pendingToolReply){this.pendingToolReply=false;this.response=true;this.send({type:"response.create",response:{instructions:"Responda brevemente ao pedido, usando o resultado da ferramenta. Nunca afirme que a gravação começou."}});return}this.flush()}
 if(e.type==="error"){if(e.error?.code==="conversation_already_has_active_response"){this.response=true;return}this.cb.onAudio?.("Evento recusado pelo modelo Realtime");this.close("failed","RTC_PROVIDER_EVENT")}
 }
 private clearGuidance(){if(this.guidanceTimer)clearTimeout(this.guidanceTimer);this.guidanceTimer=null}
 private scheduleGuidance(ms:number){this.clearGuidance();this.guidanceTimer=setTimeout(()=>{this.guidanceTimer=null;if(this.closed||this.userSpeaking||this.response||this.playing||Date.now()-this.lastUserAt<3000)return;this.transcript="";this.response=true;if(!this.send({type:"response.create",response:{instructions:"Se houver uma orientação relevante que ainda não foi comunicada, fale-a naturalmente em uma frase. Não repita saudações nem orientações já resolvidas."}})){this.response=false;return}if(this.watchdog)clearTimeout(this.watchdog);this.watchdog=setTimeout(()=>this.close("failed","RTC_TIMEOUT"),15000)},ms)}
 private flush(){if(this.closed||this.response||this.playing||this.talking||!this.pending)return;const next=this.pending;this.pending=null;this.cue(next,this.pendingForce)}
 private onConnected(){
 this.openedAt=Date.now();this.cb.onAudio?.("Canal de eventos conectado");this.cb.onState("connected");
 if(this.closed)return;
 this.healthTimer=setInterval(()=>void this.inspectAudio(),2000);
 }
 private async inspectAudio(){
 if(this.closed||!this.pc||typeof this.pc.getStats!=="function")return;
 try{
 const report=await this.pc.getStats();if(this.closed)return;let bytes=0;report.forEach(s=>{if(s.type==="inbound-rtp"&&(s.kind==="audio"||s.mediaType==="audio"))bytes+=Number(s.bytesReceived??0)});
 if(bytes>this.lastAudioBytes){this.receivedAudio=true;this.lastAudioBytes=bytes;this.cb.onAudio?.(this.firstSpeechAt?"Fala gerada · áudio RTP recebido":"Fluxo de áudio RTP recebido")}
 if(Date.now()-this.openedAt>14000&&!this.receivedAudio&&!this.audioProbePending){this.audioProbePending=true;this.cb.onNotice(this.remoteTrack?"AUDIO_NO_PACKETS":"AUDIO_NO_TRACK")}
 if(this.firstSpeechAt&&this.receivedAudio&&this.audio?.paused)this.cb.onNotice("AUDIO_BLOCKED");
 }catch{/* diagnostics must not close a working session */}
 }
 resumeAudio(){if(this.audio?.srcObject){this.audio.muted=false;this.audio.volume=1;void this.audio.play().then(()=>this.cb.onAudio?.("Reprodução liberada")).catch(()=>this.cb.onNotice("AUDIO_BLOCKED"))}}
 testSpeech(){
 if(this.closed||!this.started)return;this.resumeAudio();
 if(this.live){this.send({type:"session.instructions.append",event_id:crypto.randomUUID(),delegation_id:null,content:"Agora diga em português brasileiro, com voz clara: Olá, sou o treinador virtual do Atleta10. Você está me ouvindo? Depois escute a resposta."});return}
 if(this.response||this.playing){this.cb.onNotice("AUDIO_BUSY");return}
 if(this.send({type:"conversation.item.create",item:{type:"message",role:"user",content:[{type:"input_text",text:"Faça um teste de áudio agora: diga Olá, sou o treinador virtual do Atleta10. Você está me ouvindo?"}]}})&&this.send({type:"response.create"})){this.response=true;if(this.watchdog)clearTimeout(this.watchdog);this.watchdog=setTimeout(()=>this.close("failed","RTC_TIMEOUT"),15000)}
 }
 async toggleTalk(){
 if(this.closed||!this.pc||this.dc?.readyState!=="open"||this.micPending)return;
 if(this.talking){this.stopMic();return}
 this.micPending=true;try{
 this.resumeAudio();
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)throw Error("MIC_INSECURE");
 const mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
 if(this.closed){mic.getTracks().forEach(t=>t.stop());return}
 this.mic=mic;
 const sender=this.micSender??this.pc.getTransceivers().find(t=>t.receiver.track.kind==="audio")?.sender;if(!sender)throw Error("NO_AUDIO_SENDER");
 await sender.replaceTrack(mic.getAudioTracks()[0]);if(this.closed){mic.getTracks().forEach(t=>t.stop());return}this.talking=true;if(this.live)this.send({type:"session.input_audio.unmute",event_id:crypto.randomUUID()});this.cb.onTalking(true);
 }catch(e){this.stopMic();this.cb.onNotice(e instanceof Error&&e.message==="MIC_INSECURE"?"MIC_INSECURE":e instanceof DOMException&&(e.name==="NotAllowedError"||e.name==="SecurityError")?"MIC_DENIED":"MIC_UNAVAILABLE")}finally{this.micPending=false}
 }
 stopMic(){if(this.live&&this.started)this.send({type:"session.input_audio.mute",event_id:crypto.randomUUID()});this.talking=false;this.userSpeaking=false;this.clearGuidance();this.mic?.getTracks().forEach(t=>t.stop());this.mic=null;const sender=this.micSender??this.pc?.getTransceivers().find(t=>t.receiver.track.kind==="audio")?.sender;if(sender)void sender.replaceTrack(null).catch(()=>{});this.cb.onTalking(false);this.flush()}
 close(state="idle",code?:string){
 if(this.closed)return;this.closed=true;this.clearGuidance();this.pending=null;this.abort.abort();if(this.timer)clearTimeout(this.timer);if(this.watchdog)clearTimeout(this.watchdog);
 this.stopMic();if(this.live&&this.started&&this.send({type:"session.close"})){if(this.audio)this.audio.muted=true;this.shutdown=setTimeout(()=>this.release(),2000)}else this.release();this.cb.onState(state,code);
 }
 private release(){if(this.healthTimer)clearInterval(this.healthTimer);this.healthTimer=null;if(this.timer)clearTimeout(this.timer);if(this.watchdog)clearTimeout(this.watchdog);try{this.dc?.close()}catch{}try{this.pc?.close()}catch{}if(this.audio){this.audio.pause();this.audio.srcObject=null;this.audio.remove()}}

}
