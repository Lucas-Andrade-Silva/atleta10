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

export function liveContextEvents(facts,quiet,eventId){
 const condition=facts.condition;
 // JSON stays in silent context; spoken suggestions are intentions, never JSON.
 const goal={intro:"Dê uma orientação inicial de preparação, de forma breve.",loading:"Informe que o guia ainda está preparando a câmera.",horizontal:"Ajude o atleta a posicionar o celular na horizontal.",nivel:"Ajude a nivelar o celular.",angulo:"Ajude a ajustar a inclinação.",pessoa:"Ajude a resolver a quantidade de pessoas no quadro.",corpo:"Ajude a colocar cabeça e pés no enquadramento.",centro:"Ajude a centralizar o atleta.",tamanho:"Oriente a distância com base no detalhe observado.",aro:"Oriente a conferência do aro.",rede:"Oriente a conferência da rede.",alvo:"Oriente a marcação do alvo.",checking:"Peça um instante para conferir a posição.",ready:"Reconheça o enquadramento aprovado e oriente a confirmação manual.",done:"Oriente a revisão da gravação.", "exercise-step":"Explique o passo solicitado do catálogo."}[condition]??"Ajude com a condição observada, sem acrescentar fatos.";
 const out=[{type:"session.thinking.append",delegation_id:null,event_id:eventId+"-context",content:"ATLETA10_CONTEXT: "+JSON.stringify(facts)+" Considere estes fatos na próxima fala, sem ler os campos."}];
 if(!quiet)out.push({type:"session.commentary.append",delegation_id:null,event_id:eventId+"-guide",content:goal});
 return out;
}
