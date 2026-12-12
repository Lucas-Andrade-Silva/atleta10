"use client";
import {useEffect,useRef,useState} from "react";
import {instruction,createPolicy,commandAllowed} from "@/engine/voice/coach.mjs";
import {speakLocal,stopLocal} from "@/engine/voice/local";
import {voiceMessage} from "@/engine/voice/diagnostics.mjs";
import {RealtimeCoach} from "@/engine/voice/realtime";
import {ElevenCoach} from "@/engine/voice/eleven";
import {DEFAULT_VOICE,type VoiceCue,type VoicePreferences} from "@/contracts/voice";
import {GROUPS,type Exercise} from "@/lib/catalog";
import {useAuth} from "@/lib/auth";
import type {Check} from "@/lib/camera-checks";
import {supabase} from "@/lib/supabase";
const usesElevenLabs=["eleven","elevenlabs"].includes(process.env.NEXT_PUBLIC_VOICE_PROVIDER??"");
export function useVoiceCoach(exercise:Exercise,checks:Check[],phase:string,ready:boolean,shortJump:boolean,onCancel:()=>void,visualCue?:VoiceCue|null){
 const {profile}=useAuth();const coachName=GROUPS.find(g=>g.id===exercise.group)?.coach.name??"Atleta10";
 const [preferences,setPreferences]=useState<VoicePreferences>(DEFAULT_VOICE),[naturalState,setNaturalState]=useState("idle"),[talking,setTalking]=useState(false),[caption,setCaption]=useState(""),[requestStart,setRequestStart]=useState(false),[notice,setNotice]=useState("");
 const controller=useRef<RealtimeCoach|ElevenCoach|null>(null),policy=useRef(createPolicy()),latest=useRef({phase,ready,preferences,onCancel}),mounted=useRef(false);
 latest.current={phase,ready,preferences,onCancel};
 const cue=visualCue!==undefined?visualCue:instruction(checks,phase,{title:exercise.title,shortJump,ready,goal:profile?.goal,experience:profile?.years_playing}) as VoiceCue|null;
 const current=useRef(cue);current.current=cue;
 const visibleCue=useRef(visualCue);visibleCue.current=visualCue;
 const lastVisualPrompt=useRef("");
 const speaking=useRef(false),connectionPending=useRef(false),connectionGeneration=useRef(0);
 useEffect(()=>{mounted.current=true;try{const p=JSON.parse(localStorage.getItem("atleta10-voice-preferences")??"null");if(p&&["calm","technical","motivating"].includes(p.style)&&["marin","cedar"].includes(p.voice)&&[.85,1,1.1].includes(p.rate))setPreferences({...p,enabled:false})}catch{}return()=>{mounted.current=false;connectionGeneration.current++;connectionPending.current=false;controller.current?.close();controller.current=null;stopLocal()}},[]);
 useEffect(()=>{try{localStorage.setItem("atleta10-voice-preferences",JSON.stringify({...preferences,enabled:false}))}catch{}},[preferences]);
 function speak(c:VoiceCue,forceLocal=false,force=false){
 if(!latest.current.preferences.enabled)return;
 if(!forceLocal&&controller.current){
 const correction=c.id===visibleCue.current?.id&&c.stage<4&&c.id!=="checking"&&c.id!==lastVisualPrompt.current;
 const client=controller.current;
 if(client instanceof ElevenCoach ? client.cue(c,force,correction?c.text:undefined) : client.cue(c,force||!!correction)){lastVisualPrompt.current=c.id;return}
 }
 setCaption("");speaking.current=true;
 if(!speakLocal(c.text,latest.current.preferences.rate,()=>{speaking.current=false},{onError:()=>setNotice("Voz local indisponível. Ative a voz natural ou use as legendas.")})){speaking.current=false;setNotice("Voz local em português indisponível neste aparelho. Siga as legendas ou ative a voz natural.")}
 }
 function disconnect(preserveSpeech=false){connectionGeneration.current++;lastVisualPrompt.current="";connectionPending.current=false;const c=controller.current;controller.current=null;c?.close();setTalking(false);setCaption("");setNaturalState("idle");if(!preserveSpeech)stopLocal();speaking.current=false}
 function stop(){disconnect();policy.current.reset();setRequestStart(false)}
 useEffect(()=>{
 setCaption("");
 if(phase!=="live")setRequestStart(false);
 const client=controller.current;
 const captureMode=phase==="countdown"||phase==="recording"?phase:null;
 if(phase==="done"&&client){disconnect();policy.current.reset();return}
 if(captureMode){
  if(client instanceof ElevenCoach&&naturalState==="connected")client.setCaptureMode(captureMode);
  else {disconnect(true);policy.current.reset();return}
  policy.current.reset();
  if(captureMode==="countdown"||visibleCue.current===undefined)return;
 }else if(client instanceof ElevenCoach)client.setCaptureMode(null);
 const tick=()=>{const c=policy.current.next(current.current,performance.now()) as VoiceCue|null;if(c&&latest.current.preferences.enabled&&!speaking.current&&!connectionPending.current)speak(c)};
 tick();
 const timer=setInterval(tick,250);
 return()=>clearInterval(timer);
 },[phase,preferences.enabled]); // Read the current cue and controller from refs.
 useEffect(()=>{if(!ready)setRequestStart(false)},[ready]);
 function update(p:VoicePreferences){setPreferences(p);latest.current.preferences=p;if(!p.enabled)stop();else if(p.style!==preferences.style&&controller.current){disconnect();setNotice("Reconecte a voz natural para aplicar o novo estilo.")}}
 function toggle(){const enabled=!preferences.enabled;update({...preferences,enabled});setNotice("");policy.current.reset();if(enabled&&current.current)speak(current.current)}
 async function natural(){
 if(controller.current||connectionPending.current){disconnect();return}
 if(phase==="recording"||phase==="countdown")return;
 const attempt=++connectionGeneration.current;connectionPending.current=true;setNaturalState("connecting");setNotice("");stopLocal();speaking.current=false;
 try{const {data}=await (supabase()?.auth.getSession()??Promise.resolve({data:{session:null}}));if(!mounted.current||!connectionPending.current||attempt!==connectionGeneration.current)return;
 const token=data.session?.access_token;if(!token)throw Error("AUTH_REQUIRED");
 const p={...latest.current.preferences,enabled:true};update(p);
 let client:RealtimeCoach|ElevenCoach;
 const onState=(s:string,code?:string)=>{
 if(!mounted.current||controller.current!==client)return;setNaturalState(s);
 if(s==="connected"){setNotice("");connectionPending.current=false;const c=current.current;if(c)client.cue(c)}
 if(s==="failed"||s==="expired"){connectionPending.current=false;controller.current=null;setCaption("");setTalking(false);if(current.current)speak(current.current,true);setNotice(s==="expired"?"Sessão natural encerrada após 3 minutos.":voiceMessage(code)+" ["+(code??"VOICE_UNAVAILABLE")+"]"+" Orientação local disponível.")}
 };
 const onCommand=(command:string)=>{
 const q=latest.current;if(!commandAllowed(command,q.phase,q.ready))return false;
 if(command==="request_start")setRequestStart(true);
 else if(command==="repeat"&&current.current)speak(current.current);
 else if(command==="mute"){update({...q.preferences,enabled:false})}
 else if(command==="cancel"){stop();q.onCancel()}
 return true;
 };
 const onCaption=(s:string)=>{if(mounted.current&&controller.current===client)setCaption(s)};
 const onTalking=(s:boolean)=>{if(mounted.current&&controller.current===client)setTalking(s)};
 if(usesElevenLabs)client=new ElevenCoach({onState,onCommand,onCaption,onTalking,onUser:()=>{},onAudio:()=>{}});
 else client=new RealtimeCoach({onState,onCommand,onCaption,onTalking,onNotice:code=>{if(mounted.current&&controller.current===client)setNotice(voiceMessage(code)+" ["+code+"]")}});
 controller.current=client;
 if(client instanceof ElevenCoach){client.setExercise(exercise);await client.connect(token); }else await client.connect(token,exercise.id,p);
 }catch{if(!mounted.current||attempt!==connectionGeneration.current)return;const failed=controller.current;controller.current=null;failed?.close();connectionPending.current=false;setNaturalState("failed");if(current.current)speak(current.current,true);setNotice("Entre novamente na conta e tente ativar a voz natural. [AUTH_REQUIRED]")}
 }
 return {cue,caption,coachName,preferences,voiceActive:preferences.enabled,update,toggle,explain:(text:string)=>{if(phase==="recording"||phase==="countdown")return;if(!latest.current.preferences.enabled)update({...latest.current.preferences,enabled:true});speak({id:"exercise-step",text,stage:1},false,true)},repeat:()=>{if(current.current&&phase!=="recording"&&phase!=="countdown"){if(!preferences.enabled){const p={...preferences,enabled:true};update(p)}speak(current.current,false,true)}},natural,naturalState,talking,talk:()=>void controller.current?.toggleTalk(),requestStart,clearRequest:()=>setRequestStart(false),stop,notice,mode:naturalState==="connected"?"Voz natural":preferences.enabled?"Orientação local":"Legendas",silence:()=>{stopLocal();speaking.current=false},countdown:(n:number)=>{if(!(controller.current instanceof ElevenCoach)&&latest.current.preferences.enabled)speakLocal(String(n),1.1)},startCue:()=>{if(!(controller.current instanceof ElevenCoach)&&latest.current.preferences.enabled)speakLocal("Já.",1.1)}};
}
