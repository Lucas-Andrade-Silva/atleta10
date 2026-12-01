// Pure state / instruction policy. No audio, camera, network or model dependencies.
export const PRIORITY=["horizontal","nivel","angulo","pessoa","corpo","centro","tamanho","linhas","aro","rede","alvo"];
export function cameraReady(checks){
 const required=["horizontal","pessoa","corpo","centro","tamanho"];
 return required.every(id=>checks.some(c=>c.id===id&&c.ok===true))&&checks.every(c=>c.ok!==false);
}
export function instruction(checks,phase,context={}){
 if(phase==="idle")return {id:"intro",text:"Vamos preparar a gravação de "+(context.title??"seu exercício")+". "+(context.goal==="visibility"?"Vamos manter um padrão de gravação para comparar suas tentativas. ":"")+"Apoie o celular num local firme e confira se tem espaço livre.",stage:1};
 if(phase==="loading")return {id:"loading",text:"Estou preparando o guia de câmera. Aguarde um instante.",stage:2};
 if(phase==="done")return {id:"done",text:"Gravação encerrada. Confira o vídeo antes de decidir se precisa repetir.",stage:5};
 if(phase==="recording"||phase==="countdown")return null;
 const c=[...checks].sort((a,b)=>(PRIORITY.indexOf(a.id)<0?99:PRIORITY.indexOf(a.id))-(PRIORITY.indexOf(b.id)<0?99:PRIORITY.indexOf(b.id))).find(c=>c.ok===false);
 if(c){
 const messages={horizontal:"Vire o celular de lado, na horizontal.",nivel:"Endireite o celular, usando as linhas da tela.",angulo:"Deixe o celular em pé, sem inclinar para cima ou para baixo.",pessoa:c.hint.includes("Só")?"Deixe apenas uma pessoa no quadro.":"Entre no quadro para eu conferir sua posição.",corpo:"Ainda não vejo o corpo inteiro. Ajuste a distância para aparecerem sua cabeça e seus pés.",centro:"Volte para o centro da imagem.",tamanho:c.hint.includes("Afaste")?"Afaste um pouco o celular.":"Aproxime-se um pouco da câmera.",linhas:"Mostre as marcações do chão.",aro:"Confira se o aro está visível e marque-o na imagem.",rede:"Confira se a rede está visível e marque-a na imagem.",alvo:"Marque o alvo na imagem."};
 return {id:c.id+(c.id==="pessoa"||c.id==="tamanho"?":"+c.hint:""),text:messages[c.id]??c.hint,stage:["horizontal","nivel","angulo"].includes(c.id)?2:3};
 }
 if(cameraReady(checks)&&context.ready)return {id:"ready",text:"O enquadramento está pronto. "+(context.shortJump?"Faça apenas um salto, com os pés visíveis antes e depois. ":"")+(checks.some(c=>c.ok===null)?"Confira manualmente os itens sem sensor. ":"")+(context.experience==="lt1"?"Se tiver dúvida, revise o passo a passo. ":"")+"Quando estiver preparado, toque em iniciar.",stage:4};
 return {id:"checking",text:"Mantenha a posição por um instante enquanto confiro o enquadramento.",stage:3};
}
export function createPolicy({stableMs=900,repeatMs=8000,minGapMs=3200}={}){
 let candidate="",since=0,last="",lastAt=-Infinity;
 return {reset(){candidate="";since=0;last="";lastAt=-Infinity;},next(cue,now){
 if(!cue){candidate="";return null}
 if(cue.id!==candidate){candidate=cue.id;since=now;}
 if(now-since<stableMs||now-lastAt<minGapMs||(last===cue.id&&now-lastAt<repeatMs))return null;
 // positive readiness should be spoken once, until a different state is actually announced
 if(last===cue.id&&["ready","intro","loading","done"].includes(cue.id))return null;
 last=cue.id;lastAt=now;return cue;
 }};
}
export function canStart(checks,ready,ageMs,consent){return consent===true&&ready===true&&ageMs>=0&&ageMs<=1200&&cameraReady(checks)}
export function commandAllowed(command,phase,ready){
 if(command==="request_start")return phase==="live"&&ready===true;
 return ["repeat","mute","cancel"].includes(command)&&phase!=="recording"&&phase!=="countdown";
}
