import {evaluateJump} from "./jump.mjs";
export const VERSION="training-metrics-0.1";
const standing=new Set(["v-salto-parado","v-bloqueio","b-salto-parado","b-rebote","v-bloqueios-repetidos","b-rebotes-repetidos","v-saltos","b-saltos-continuos","v-agachamento","b-agachamento-salto"]);
const squats=new Set(["v-agachamento-livre","b-agachamento"]);
const lateral=new Set(["v-deslocamento","b-deslize","b-deslize-bracos"]);
const extensions=new Set(["b-mecanica","v-ataque-sem-bola","v-mobilidade-ombro","v-maos-bloqueio"]);
const posture=new Set(["v-prancha","b-prancha","v-base-defesa","b-base-def","v-equilibrio","b-equilibrio","b-box-out"]);
const clamp=(v,min=0,max=200)=>Math.min(max,Math.max(min,v));
const round=(v,d=1)=>Number.isFinite(v)?Number(v.toFixed(d)):null;
const avg=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:NaN;
const quant=(a,p)=>a.length?[...a].sort((a,b)=>a-b)[Math.round((a.length-1)*p)]:NaN;
const span=a=>a.length?quant(a,.95)-quant(a,.05):NaN;
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1&&p.confidence>=.5&&!p.estimated;
function point(f,k){const p=f.landmarks?.[k];return valid(p)?[p.x*f.width/f.height,p.y]:null}
function angle(a,b,c){if(!a||!b||!c)return NaN;const u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],n=Math.hypot(...u)*Math.hypot(...v);return n>1e-7?Math.acos(clamp((u[0]*v[0]+u[1]*v[1])/n,-1,1))*180/Math.PI:NaN}
function sides(f,keys){return ["left","right"].map(s=>angle(...keys.map(k=>point(f,s+"_"+k)))).filter(Number.isFinite)}
function center(f,k){const a=point(f,"left_"+k),b=point(f,"right_"+k);return a&&b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:null}
function pose(f){if(f.athleteCount!==1)return null;const h=center(f,"hip"),s=center(f,"shoulder"),a=center(f,"ankle"),k=sides(f,["hip","knee","ankle"]),e=sides(f,["shoulder","elbow","wrist"]),body=sides(f,["shoulder","hip","ankle"]),shoulder=sides(f,["hip","shoulder","elbow"]),ankle=sides(f,["knee","ankle","foot_index"]);const scale=h&&s?Math.hypot(h[0]-s[0],h[1]-s[1]):NaN;const hands=["left","right"].map(x=>{const w=point(f,x+"_wrist"),sh=point(f,x+"_shoulder");return w&&sh&&scale>.03?(sh[1]-w[1])/scale:NaN}).filter(Number.isFinite);return {t:f.timestampMs,h,s,a,k:avg(k),e:avg(e),body:avg(body),shoulder:avg(shoulder),ankle:avg(ankle),hands:Math.max(...hands),scale}}
function squatCycles(rows){let state="waiting",n=0,min=180,depth=[];for(const r of rows){if(!r||!Number.isFinite(r.k)||r.gap){state="waiting";continue}if(r.k>=155){if(state==="down"){n++;depth.push(min)}state="up";min=180}else if(state==="up"&&r.k<=105){state="down";min=r.k}else if(state==="down")min=Math.min(min,r.k)}return {n,depth:avg(depth)}}
function jumpWindows(frames,sport){const out=[];let i=0;const foot=["left_heel","right_heel","left_foot_index","right_foot_index"];while(i+10<frames.length){const f=frames[i],start=frames.slice(i,i+4);if(start.length<4||start.some(x=>x.athleteCount!==1||foot.some(k=>!valid(x.landmarks[k])))){i++;continue}const floor=foot.map(k=>avg(start.map(x=>x.landmarks[k].y)));if(start.some(x=>foot.some((k,j)=>Math.abs(x.landmarks[k].y-floor[j])>.005))){i++;continue}let j=i+4;while(j<frames.length&&frames[j].timestampMs-f.timestampMs<=2300){const x=frames[j];if(x.athleteCount!==1||foot.some(k=>!valid(x.landmarks[k])))break;if(foot.every((k,z)=>floor[z]-x.landmarks[k].y>.008))break;j++}if(j>=frames.length||frames[j].timestampMs-f.timestampMs>2300){i+=3;continue}const x=frames[j];if(x.athleteCount!==1||!foot.every((k,z)=>valid(x.landmarks[k])&&floor[z]-x.landmarks[k].y>.008)){i++;continue}let end=j;while(end<frames.length&&frames[end].timestampMs-x.timestampMs<=1100){const y=frames[end];if(y.athleteCount!==1||foot.some(k=>!valid(y.landmarks[k])))break;if(foot.every((k,z)=>Math.abs(y.landmarks[k].y-floor[z])<.009))break;end++}if(end+4>=frames.length){i++;continue}const from=Math.max(i,j-12),to=end+5;const m=evaluateJump(frames.slice(from,to),sport,{source:"authorized_capture"});if(m.value!==null&&!m.qualityFlags.some(k=>["LOW_OR_IRREGULAR_FPS","APEX_UNCERTAIN","PERSPECTIVE_OR_BODY_CHANGE","TRAJECTORY_FIT_UNRELIABLE"].includes(k))){out.push(m);i=to}else i++}return out}
function traversals(rows){const pts=rows.filter(r=>r?.h&&r.scale>.03);const sc=quant(pts.map(r=>r.scale),.5);if(!Number.isFinite(sc))return 0;let anchor=pts[0]?.h[0],dir=0,n=0,extreme=anchor;for(const r of pts){const x=r.h[0];if(r.gap){anchor=extreme=x;dir=0;continue}if(!dir&&Math.abs(x-anchor)>=sc*.8){dir=Math.sign(x-anchor);extreme=x}else if(dir){if((x-extreme)*dir>0)extreme=x;else if((extreme-x)*dir>=sc*.8){n++;dir=-dir;extreme=x}}}return Math.floor(n/2)}
export function analyzeTraining(exercise,frames,ballSamples=[],options={}){
 const metrics=[],scores=[],warnings=[],add=(id,label,value,unit,note="")=>{const v=round(value);if(v!==null)metrics.push({id,label,value:v,unit,note})},score=(id,label,value,note)=>{if(Number.isFinite(value))scores.push({id,label,value:Math.round(clamp(value)),note})};
 const duration=frames.length>1?(frames.at(-1).timestampMs-frames[0].timestampMs)/1000:0;
 const gaps=frames.slice(1).map((f,i)=>f.timestampMs-frames[i].timestampMs).filter(g=>g>0);
 const fps=1000/quant(gaps,.5),rows=frames.map((f,i)=>{const p=pose(f);return p?{...p,gap:i>0&&f.timestampMs-frames[i-1].timestampMs>250}:null}),good=rows.filter(Boolean),coverage=frames.length?good.length/frames.length:0,full=good.filter(r=>r.h&&r.s&&r.a&&Number.isFinite(r.k)),fullCoverage=frames.length?full.length/frames.length:0;
 add("duration","Duração analisada",duration,"s");add("fps","FPS efetivo da análise",fps,"fps");add("coverage","Quadros com um atleta",coverage*100,"%");add("bodyCoverage","Corpo visível para análise",fullCoverage*100,"%");add("samples","Quadros processados",frames.length,"");
 if(options.incomplete)warnings.push("O vídeo não foi analisado integralmente. Sem nota final.");
 if(duration<.8||coverage<.7||good.length<8||frames.some(f=>f.athleteCount>1)){warnings.push("Evidência insuficiente: mantenha um único atleta visível durante o treino.");return {version:VERSION,metrics,scores,score:null,status:"rejected",warnings,rankingEligible:false}}
 const all=(key)=>good.map(r=>r[key]).filter(Number.isFinite);
 const knees=all("k"),elbows=all("e"),alignment=all("body"),shoulders=all("shoulder"),ankles=all("ankle"),hands=all("hands");
 const hipRows=good.filter(r=>r.h&&r.scale>.03),sc=quant(hipRows.map(r=>r.scale),.5),hipX=hipRows.map(r=>r.h[0]),hipY=hipRows.map(r=>r.h[1]),sway=span(hipX)/sc,hipRange=span(hipY)/sc;
 add("kneeMin","Ângulo baixo dos joelhos (P5)",quant(knees,.05),"°","Projeção 2D, não ângulo anatômico 3D.");
 add("kneeRange","Amplitude de flexão dos joelhos",span(knees),"°");
 add("elbowMax","Extensão dos cotovelos (P95)",quant(elbows,.95),"°");add("elbowRange","Amplitude dos cotovelos",span(elbows),"°");add("shoulder","Amplitude do braço no ombro",span(shoulders),"°");add("ankle","Amplitude do tornozelo",span(ankles),"°");
 add("handReach","Alcance vertical da mão",quant(hands,.95),"× tronco","Relativo ao ombro, sem escala em cm.");
 add("hipSway","Amplitude horizontal do quadril",sway,"× tronco");add("hipRange","Amplitude vertical do quadril",hipRange,"× tronco");
 const enough=fullCoverage>=.7&&fps>=12&&!options.incomplete;
 let primary=null;
 if(standing.has(exercise.id)){
 let jumps=[];if(duration<=12){const m=evaluateJump(frames,exercise.sport,{source:"authorized_capture"});if(m.value!==null&&!m.qualityFlags.some(k=>["LOW_OR_IRREGULAR_FPS","APEX_UNCERTAIN","PERSPECTIVE_OR_BODY_CHANGE","TRAJECTORY_FIT_UNRELIABLE"].includes(k)))jumps=[m]}
 const hipPositions=full.map(r=>r.h[0]);const horizontalDrift=hipPositions.length?Math.max(...hipPositions)-Math.min(...hipPositions):Infinity;const stationary=horizontalDrift<=.09*frames[0].width/frames[0].height;
 if(!jumps.length&&fps>=28&&stationary)jumps=jumpWindows(frames,exercise.sport);
 if(!stationary){jumps=[];warnings.push("Deslocamento horizontal excessivo para o protocolo de salto parado.")}
 if(jumps.length&&enough){const heights=jumps.map(m=>m.value),mean=avg(heights);add("jumpCount","Saltos detectados",jumps.length,"");add("jumpHeight","Altura máxima estimada",Math.max(...heights),"cm");add("jumpMean","Altura média estimada",mean,"cm");add("flight","Tempo médio de voo",avg(jumps.map(m=>m.diagnostics.flightDurationMs)),"ms");if(jumps.length>1){add("fatigue","Variação do primeiro ao último salto",(heights.at(-1)-heights[0])/heights[0]*100,"%");add("contact","Tempo médio entre saltos",avg(jumps.slice(1).map((m,i)=>m.events[0].timestampMs-jumps[i].events.at(-1).timestampMs).filter(v=>v>=0)),"ms")}
 const repeated=/repetidos|continuos|^v-saltos$|agachamento/.test(exercise.id);if(!repeated||jumps.length>=2){primary=2*(repeated?mean:Math.max(...heights));score("jump","Impulsão",primary,"2 pts/cm, até 200; altura pelo tempo de voo.");}else warnings.push("Só um salto válido; não há nota de série.")
 }else warnings.push("Altura indisponível: pés, contato, trajetória ou FPS insuficientes. Use câmera fixa e 30 FPS ou mais.")
 }else if(squats.has(exercise.id)){
 const c=squatCycles(rows),window=squatCycles(rows.map(r=>r&&r.t-frames[0].timestampMs<=20000?r:null));add("reps","Agachamentos completos observados",c.n,"");add("depth","Ângulo mínimo médio dos ciclos",c.depth,"°");if(duration>=19)add("reps20","Repetições nos primeiros 20 s",window.n,"");if(enough&&duration>=19&&window.n>0){primary=window.n*10;score("reps","Repetições em 20 s",primary,"10 pts por repetição nos primeiros 20 s; escala provisória.")}else warnings.push("Para nota de agachamento, grave aproximadamente 20 s com ciclos completos e visão lateral.")
 }else if(lateral.has(exercise.id)){
 const n=traversals(rows),window=traversals(rows.filter(r=>!r||r.t-frames[0].timestampMs<=20000));add("traversals","Idas e voltas estimadas",n,"","Mudança de direção relativa ao tronco; não confirma toque na linha de 3 m.");if(duration>=19)add("traversals20","Idas e voltas nos primeiros 20 s",window,"");if(enough&&duration>=19&&window>0){primary=window*20;score("lateral","Deslocamento observado",primary,"20 pts por ida e volta nos primeiros 20 s; não confirma distância regulamentar.")}else warnings.push("Grave 20 s, com o percurso inteiro no quadro.")
 }else if(extensions.has(exercise.id)&&elbows.length>=frames.length*.7&&span(elbows)>=20&&!options.incomplete){primary=clamp((quant(elbows,.95)-90)*2);score("extension","Extensão observada",primary,"2 pts por grau acima de 90°; não avalia precisão ou acerto.")}
 else if(posture.has(exercise.id)&&enough){
 if(exercise.motion==="plank"){const horizontal=full.filter(r=>r.h&&r.s&&r.a&&Math.abs(r.s[0]-r.a[0])>Math.abs(r.s[1]-r.a[1])&&r.body>=155);const hold=duration*horizontal.length/frames.length;add("hold","Tempo estimado com alinhamento",hold,"s");if(hold>=1){primary=hold*4;score("hold","Prancha alinhada",primary,"4 pts por segundo observado; não é diagnóstico postural.")}}
 else {add("alignment","Alinhamento médio do corpo",avg(alignment),"°");warnings.push("Postura e oscilação medidas; não há regra validada para nota específica deste exercício.")}
 }else warnings.push("Métricas corporais parciais. A métrica específica do catálogo ainda não pode ser comprovada por este protocolo.")
 if(exercise.needs==="ball"||exercise.needs==="target"){
 const seen=ballSamples.filter(b=>b.ball);add("ballSamples","Quadros avaliados para bola",ballSamples.length,"");if(ballSamples.length){add("ballCoverage","Bola detectada",seen.length/ballSamples.length*100,"%");if(seen.length>=5){add("ballVertical","Amplitude vertical da bola",span(seen.map(b=>b.ball.y))*100,"% da imagem");add("ballHorizontal","Amplitude horizontal da bola",span(seen.map(b=>b.ball.x))*100,"% da imagem")}}else warnings.push("Detector de bola indisponível ou sem amostras.");
 warnings.push("Não confirma contatos, cestas, acertos no alvo ou velocidade física da bola. Sem nota de acerto.")
 if(exercise.needs!=="pose")primary=null;
 }
 return {version:VERSION,metrics,scores,score:primary===null||options.incomplete?null:Math.round(clamp(primary)),status:primary===null||options.incomplete?"partial":"experimental",warnings,rankingEligible:false}
}
