// Compara duas tentativas do mesmo atleta alinhando os dois saltos pelo momento em que ele sai do chão.
// Só compara tentativas aceitas, do mesmo esporte, protocolo e versão do motor, e não ajusta a altura
// dos saltos. Devolve os dois voos alinhados e a diferença de altura, ou nada se não forem comparáveis.
export function alignGhost(first,second){
 const a=first.measurement,b=second.measurement;
 if(a.status!=="accepted"||b.status!=="accepted"||["sport","protocolId","protocolVersion","algorithmVersion"].some(k=>a[k]!==b[k]))return null;
 // Faz o tempo de cada quadro contar a partir da saída do chão e calcula a duração do voo.
 const align=({frames,measurement})=>{const takeoff=measurement.events.find(e=>e.name==="takeoff"),landing=measurement.events.find(e=>e.name==="landing");if(!takeoff||!landing)return null;return {flightMs:landing.timestampMs-takeoff.timestampMs,frames:frames.map(f=>({...f,timestampMs:f.timestampMs-takeoff.timestampMs}))}};
 const previous=align(first),current=align(second);
 // empiricalImprovementVerified fica falso porque a melhora ainda não foi confirmada com pessoas reais.
 return previous&&current?{previous,current,deltaCm:Number((b.value-a.value).toFixed(1)),empiricalImprovementVerified:false}:null;
}
