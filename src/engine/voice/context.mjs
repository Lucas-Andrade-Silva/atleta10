// A session-local history of observations, not images, landmarks or user identity.
export function createCoachContext(clock=()=>Date.now()){
 let previous=null,started=clock(),count=0,history=[];
 return {observe(cue,now=clock()){
  const id=cue.id.split(":")[0],changed=previous!==id;
  if(changed){if(previous!==null){history.push({condition:previous,seconds:Math.round(Math.max(0,now-started)/1000),guidanceCount:count});history=history.slice(-5)}started=now;count=0;previous=id}
  count++;
  return {condition:id,stage:cue.stage,ready:id==="ready",changed,secondsInStage:Math.round(Math.max(0,now-started)/1000),guidanceCount:count,previousConditions:history.map(x=>({...x})),...(cue.id.startsWith("pessoa:")||cue.id.startsWith("tamanho:")?{detail:cue.id.slice(id.length+1,180)}:{}),...(id==="exercise-step"?{requestedCatalogStep:cue.text.slice(0,500)}:{})};
 }};
}
export function modelFor(engine,configured){return engine==="live"?"gpt-live-1.1":engine==="full"?"gpt-realtime-2.1":engine==="mini"?"gpt-realtime-2.1-mini":configured||"gpt-realtime-2.1"}
export function isVoiceEngine(v){return ["live","full","mini"].includes(v)}
