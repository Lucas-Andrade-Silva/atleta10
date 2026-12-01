// Estimativa experimental de saltos em gravações reais, nunca usada pelo protocolo dos saltos gerados
// por computador. Cada saída e volta ao chão vem dos dois pés de fato vistos, sem preencher lacunas.
import {evaluateJump,flightHeightCm,fitQuadratic} from "./jump.mjs";
const feet=["left_heel","left_foot_index","right_heel","right_foot_index"];
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?(s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2:NaN};
const good=p=>p&&p.estimated===false&&p.confidence>=.5&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=.01&&p.x<=.99&&p.y>=.01&&p.y<=.99;
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
const round=(x,n=1)=>Math.round(x*10**n)/10**n;
// Lê de um quadro o quadril, o tronco e os quatro pontos dos pés. Só vale com uma pessoa e com pelo
// menos um ponto de cada pé visto com clareza.
function observation(f){
 if(f.athleteCount!==1)return null;const p=f.landmarks,lh=p.left_hip,rh=p.right_hip,ls=p.left_shoulder,rs=p.right_shoulder;
 if(!good(lh)||!good(rh))return null;
 const hip=(lh.y+rh.y)/2,x=(lh.x+rh.x)/2,span=good(ls)&&good(rs)?Math.abs(hip-(ls.y+rs.y)/2):NaN;
 const y=feet.map(k=>good(p[k])?p[k].y:null);
 if(!y.slice(0,2).some(v=>v!==null)||!y.slice(2).some(v=>v!==null))return null;
 return {t:f.timestampMs,hip,x,span,y};
}
// Descobre onde fica o chão pelos quadros logo antes de um possível salto, exigindo pelo menos 75 ms
// de pés parados e um corpo grande o bastante na imagem.
function floorAt(before){
 if(before.length<3||before.at(-1).t-before[0].t<75)return null;
 const floor=feet.map((_,k)=>med(before.map(p=>p.y[k]).filter(v=>v!==null)));
 const span=med(before.map(p=>p.span).filter(Number.isFinite));
 if(!(span>=.035)||!floor.slice(0,2).some(Number.isFinite)||!floor.slice(2).some(Number.isFinite))return null;
 const tol=Math.max(.005,span*.035);
 if(before.some(p=>p.y.some((v,k)=>v!==null&&Number.isFinite(floor[k])&&Math.abs(v-floor[k])>tol)))return null;
 return {floor,span,tol};
}
// Diz se o atleta está no ar (os dois pés acima da margem), no chão (os dois pés na altura do chão)
// ou numa situação que não dá para afirmar.
function state(p,b){
 if(!p)return "unknown";const d=p.y.map((v,k)=>v!==null&&Number.isFinite(b.floor[k])?b.floor[k]-v:null);
 const l=d.slice(0,2).filter(v=>v!==null),r=d.slice(2).filter(v=>v!==null);
 if(!l.length||!r.length)return "unknown";
 if([...l,...r].every(v=>v>b.tol))return "air";
 if(l.some(v=>Math.abs(v)<=b.tol)&&r.some(v=>Math.abs(v)<=b.tol))return "ground";
 return "unknown";
}
// Encontra um ou mais saltos numa gravação real. Primeiro tenta o protocolo completo do salto parado;
// se ele não servir, procura cada salto separadamente, exigindo saída e volta ao chão observadas nos
// dois pés, voo entre 180 ms e 1 s e uma subida do quadril com forma de parábola. Todo salto achado
// assim é experimental.
export function captureJumps(frames,sport){
 const reasons={},note=k=>{reasons[k]=(reasons[k]??0)+1},out=[];
 const rows=frames.map(observation);const valid=rows.filter(Boolean);
 const gaps=frames.slice(1).map((f,i)=>f.timestampMs-frames[i].timestampMs);
 const step=med(gaps.filter(x=>x>0)),fps=1000/step;
 const diagnostics={observedFootFrames:valid.length,totalFrames:frames.length,fps:Number.isFinite(fps)?round(fps):null,maxGapMs:gaps.length?round(Math.max(...gaps)):null,reasons,windows:0};
 if(!Number.isFinite(fps)||fps<18){note("INSUFFICIENT_TIMING");return {jumps:out,diagnostics}}
 // Mantém o caminho completo do salto parado, já testado, sem mudanças, inclusive na escala da nota.
 if(frames.length>=10&&frames.at(-1).timestampMs-frames[0].timestampMs<=12000){
 const strict=evaluateJump(frames,sport,{source:"authorized_capture"});
 if(strict.value!==null&&!strict.qualityFlags.some(f=>["LOW_OR_IRREGULAR_FPS","APEX_UNCERTAIN","PERSPECTIVE_OR_BODY_CHANGE","TRAJECTORY_FIT_UNRELIABLE"].includes(f))){return {jumps:[strict],diagnostics:{...diagnostics,windows:1}}}
 for(const flag of strict.qualityFlags)note(flag);
 }
 for(let i=3;i<rows.length-4;i++){
 const p=rows[i];if(!p)continue;
 const before=[];for(let k=i-1;k>=0&&p.t-frames[k].timestampMs<=250;k--){if(rows[k])before.unshift(rows[k]);else if(p.t-frames[k].timestampMs>100)break;}
 const b=floorAt(before);if(!b||state(p,b)!=="air"||state(before.at(-1),b)!=="ground")continue;
 diagnostics.windows++;const take=before.at(-1);if(p.t-take.t>Math.min(100,step*2.6)){note("TAKEOFF_GAP");continue}
 let lastAir=p,landing=null,j=i+1;const air=[p];let missing=0;
 for(;j<rows.length&&frames[j].timestampMs-take.t<=1100;j++){
 const q=rows[j],st=state(q,b);if(st==="ground"){landing=q;break}
 if(st==="air"){if(q.t-lastAir.t>Math.min(110,step*3)){note("AIR_GAP");break}air.push(q);lastAir=q}else{missing++;if(frames[j].timestampMs-lastAir.t>Math.min(110,step*3)){note("AIR_GAP");break}}
 }
 if(!landing){note("LANDING_NOT_OBSERVED");continue}
 if(landing.t-lastAir.t>Math.min(100,step*2.6)){note("LANDING_GAP");continue}
 const duration=landing.t-take.t;if(duration<180||duration>1000||air.length<5||missing/(j-i)>.2){note("INSUFFICIENT_FLIGHT_EVIDENCE");continue}
 const after=[];for(let k=j;k<rows.length&&frames[k].timestampMs-landing.t<=180;k++){if(rows[k]&&state(rows[k],b)==="ground")after.push(rows[k])}
 if(after.length<3||after.at(-1).t-after[0].t<65){note("UNSTABLE_LANDING");continue}
 const event=[take,...air,landing];const xs=event.map(q=>q.x),spans=event.map(q=>q.span).filter(Number.isFinite);
 // Confere movimento de câmera ou do corpo só durante o salto, e não no resto da gravação.
 if(Math.max(...xs)-Math.min(...xs)>.045||spans.length<3||Math.max(...spans)-Math.min(...spans)>b.span*.45){note("PERSPECTIVE_OR_BODY_CHANGE");continue}
 const fit=fitQuadratic(air.map(q=>({t:q.t,y:q.hip})));const hipBase=mean([take.hip,landing.hip]),hipRise=hipBase-Math.min(...air.map(q=>q.hip));
 if(!fit||fit.a<=0||fit.r2<.7||fit.apexMs<=p.t||fit.apexMs>=lastAir.t||hipRise<Math.max(.01,b.span*.06)){note("TRAJECTORY_FIT_UNRELIABLE");continue}
 // Usa o intervalo externo, como no protocolo principal, para manter a mesma escala da nota, e informa
 // também o limite de baixo da faixa.
 const upper=flightHeightCm(duration),lower=flightHeightCm(lastAir.t-p.t);
 out.push({value:round(upper),status:"experimental",qualityFlags:["LOCAL_CONTACT_WINDOW","NO_EMPIRICAL_CALIBRATION",...(missing?["SPARSE_OBSERVATIONS"]:[]),...(fps<28?["LOW_FPS_ESTIMATE"]:[])],events:[{name:"takeoff",timestampMs:take.t},{name:"apex",timestampMs:fit.apexMs},{name:"landing",timestampMs:landing.t}],diagnostics:{flightDurationMs:round(duration,2),timingBracketCm:[round(lower,2),round(upper,2)],fitR2:round(fit.r2,4),sampleCount:event.length}});
 i=j+2;
 }
 if(!out.length&&!Object.keys(reasons).length)note("NO_BILATERAL_CONTACT_WINDOW");
 return {jumps:out,diagnostics};
}
