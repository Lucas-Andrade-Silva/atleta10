// Prefer truly local Portuguese voices; remote browser voice requires explicit opt-in.
export function localVoiceAvailable(){return typeof window!=="undefined"&&"speechSynthesis" in window&&"SpeechSynthesisUtterance" in window}
let pending:ReturnType<typeof setTimeout>|null=null;
let listener:(()=>void)|null=null;
let active:SpeechSynthesisUtterance|null=null;
export function stopLocal(){if(!localVoiceAvailable())return;if(pending)clearTimeout(pending);pending=null;if(listener)window.speechSynthesis.removeEventListener("voiceschanged",listener);listener=null;active=null;window.speechSynthesis.cancel()}
export function speakLocal(text:string,rate=1,onEnd?:()=>void,options:{allowRemote?:boolean;onError?:(code:string)=>void}={}){
 if(!localVoiceAvailable())return false;
 stopLocal();const synth=window.speechSynthesis;
 function choose(){return synth.getVoices().filter(v=>(v.localService||options.allowRemote)&&/^pt(?:-|_|$)/i.test(v.lang)).sort((a,b)=>Number(b.localService)-Number(a.localService)||Number(b.lang.toLowerCase()==="pt-br")-Number(a.lang.toLowerCase()==="pt-br"))[0]}
 function speak(voice:SpeechSynthesisVoice){if(pending)clearTimeout(pending);pending=null;if(listener)synth.removeEventListener("voiceschanged",listener);listener=null;try{const u=new SpeechSynthesisUtterance(text);active=u;u.lang=voice.lang;u.voice=voice;u.rate=Math.max(.8,Math.min(1.15,rate));u.pitch=1;u.onend=()=>{if(active===u){active=null;onEnd?.()}};u.onerror=e=>{if(active===u){active=null;options.onError?.(e.error);onEnd?.()}};synth.resume();synth.speak(u);return true}catch{options.onError?.("synthesis-failed");onEnd?.();return false}}
 const voice=choose();if(voice)return speak(voice);
 // Chrome often populates getVoices asynchronously. Wait briefly, then report the actual condition.
 listener=()=>{const v=choose();if(v)speak(v)};synth.addEventListener("voiceschanged",listener);
 pending=setTimeout(()=>{const v=choose();if(v){speak(v);return}stopLocal();options.onError?.("voice-unavailable");onEnd?.()},1800);return true;
}
