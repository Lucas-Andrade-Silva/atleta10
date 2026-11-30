// Only voices declaring localService are selected. Never silently use a remote browser TTS.
export function localVoiceAvailable(){return typeof window!=="undefined"&&"speechSynthesis" in window&&"SpeechSynthesisUtterance" in window}
export function stopLocal(){if(localVoiceAvailable())window.speechSynthesis.cancel()}
export function speakLocal(text:string,rate=1,onEnd?:()=>void){
 if(!localVoiceAvailable())return false;
 const voice=window.speechSynthesis.getVoices().filter(v=>v.localService&&/^pt(?:-|$)/i.test(v.lang)).sort((a,b)=>Number(b.lang.toLowerCase()==="pt-br")-Number(a.lang.toLowerCase()==="pt-br"))[0];
 if(!voice)return false;
 try{stopLocal();const u=new SpeechSynthesisUtterance(text);u.lang="pt-BR";u.voice=voice;u.rate=Math.max(.8,Math.min(1.15,rate));u.pitch=1;u.onend=()=>onEnd?.();u.onerror=()=>onEnd?.();window.speechSynthesis.speak(u);return true}catch{return false}
}
