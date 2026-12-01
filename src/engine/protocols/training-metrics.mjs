// Métricas experimentais de treino calculadas a partir dos pontos do corpo de uma gravação real.
// Cada tipo de exercício tem a sua análise, e o resultado nunca entra no ranking.
import {captureJumps} from "./jump-capture.mjs";
import {protocolFor} from "./training-protocol.mjs";
import {lateralPassages,validCourse} from "./lateral.mjs";
// Versão das métricas e grupos de exercícios de cada tipo de análise.
export const VERSION="training-metrics-0.2";
const standing=new Set(["v-salto-parado","v-bloqueio","b-salto-parado","b-rebote","v-bloqueios-repetidos","b-rebotes-repetidos","v-saltos","b-saltos-continuos","v-agachamento","b-agachamento-salto"]);
const squats=new Set(["v-agachamento-livre","b-agachamento"]);
const lateral=new Set(["v-deslocamento","b-deslize","b-deslize-bracos"]);
const extensions=new Set(["b-mecanica","v-ataque-sem-bola","v-mobilidade-ombro","v-maos-bloqueio"]);
const posture=new Set(["v-prancha","b-prancha","v-base-defesa","b-base-def","v-equilibrio","b-equilibrio","b-box-out"]);
// Funções de apoio: limitar um valor, arredondar, média, percentil e amplitude entre os percentis
// 5 e 95, que ignora valores extremos isolados.
const clamp=(v,min=0,max=200)=>Math.min(max,Math.max(min,v));
const round=(v,d=1)=>Number.isFinite(v)?Number(v.toFixed(d)):null;
const avg=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:NaN;
const quant=(a,p)=>a.length?[...a].sort((a,b)=>a-b)[Math.round((a.length-1)*p)]:NaN;
const span=a=>a.length?quant(a,.95)-quant(a,.05):NaN;
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1&&p.confidence>=.5&&!p.estimated;
// Posição de um ponto do corpo corrigida pela proporção da imagem, para que os ângulos fiquem certos.
function point(f,k){const p=f.landmarks?.[k];return valid(p)?[p.x*f.width/f.height,p.y]:null}
// Ângulo, em graus, formado em b pelos pontos a e c, como o ângulo do joelho entre quadril e tornozelo.
function angle(a,b,c){if(!a||!b||!c)return NaN;const u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],n=Math.hypot(...u)*Math.hypot(...v);return n>1e-7?Math.acos(clamp((u[0]*v[0]+u[1]*v[1])/n,-1,1))*180/Math.PI:NaN}
function sides(f,keys){return ["left","right"].map(s=>angle(...keys.map(k=>point(f,s+"_"+k)))).filter(Number.isFinite)}
function center(f,k){const a=point(f,"left_"+k),b=point(f,"right_"+k);return a&&b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:null}
function pose(f){if(f.athleteCount!==1)return null;const h=center(f,"hip"),s=center(f,"shoulder"),a=center(f,"ankle"),k=sides(f,["hip","knee","ankle"]),e=sides(f,["shoulder","elbow","wrist"]),body=sides(f,["shoulder","hip","ankle"]),shoulder=sides(f,["hip","shoulder","elbow"]),ankle=sides(f,["knee","ankle","foot_index"]);const scale=h&&s?Math.hypot(h[0]-s[0],h[1]-s[1]):NaN;const hands=["left","right"].map(x=>{const w=point(f,x+"_wrist"),sh=point(f,x+"_shoulder");return w&&sh&&scale>.03?(sh[1]-w[1])/scale:NaN}).filter(Number.isFinite);return {t:f.timestampMs,x:h?h[0]*f.height/f.width:NaN,h,s,a,k:avg(k),e:avg(e),body:avg(body),shoulder:avg(shoulder),ankle:avg(ankle),hands:Math.max(...hands),scale}}
// Conta agachamentos completos: o joelho precisa descer a 105 graus ou menos e voltar a 155 graus ou
// mais. Guarda também o ângulo mais baixo de cada ciclo, que indica a profundidade.
function squatCycles(rows){let state="waiting",n=0,min=180,depth=[];for(const r of rows){if(!r||!Number.isFinite(r.k)||r.gap){state="waiting";continue}if(r.k>=155){if(state==="down"){n++;depth.push(min)}state="up";min=180}else if(state==="up"&&r.k<=105){state="down";min=r.k}else if(state==="down")min=Math.min(min,r.k)}return {n,depth:avg(depth)}}
// Analisa uma gravação de um exercício e devolve as métricas, as notas parciais, uma nota experimental
// quando houver base para ela e os avisos sobre o que não pôde ser comprovado.
export function analyzeTraining(exercise,frames,ballSamples=[],options={}){
 const protocol=protocolFor(exercise.id),reasonCodes=[],metrics=[],scores=[],warnings=[],add=(id,label,value,unit,note="")=>{const v=round(value);if(v!==null)metrics.push({id,label,value:v,unit,note})},score=(id,label,value,note)=>{if(Number.isFinite(value))scores.push({id,label,value:Math.round(clamp(value)),note})};
 const duration=frames.length>1?(frames.at(-1).timestampMs-frames[0].timestampMs)/1000:0;
 const gaps=frames.slice(1).map((f,i)=>f.timestampMs-frames[i].timestampMs).filter(g=>g>0);
 const fps=1000/quant(gaps,.5),rows=frames.map((f,i)=>{const p=pose(f);return p?{...p,gap:i>0&&f.timestampMs-frames[i-1].timestampMs>250}:null}),good=rows.filter(Boolean),coverage=frames.length?good.length/frames.length:0,full=good.filter(r=>r.h&&r.s&&r.a&&Number.isFinite(r.k)),fullCoverage=frames.length?full.length/frames.length:0;
 add("duration","Duração analisada",duration,"s");add("fps","FPS efetivo da análise",fps,"fps");add("coverage","Quadros com um atleta",coverage*100,"%");add("bodyCoverage","Corpo visível para análise",fullCoverage*100,"%");add("samples","Quadros processados",frames.length,"");
 if(options.incomplete){reasonCodes.push("INCOMPLETE_ANALYSIS");warnings.push("O vídeo não foi analisado integralmente. Sem nota final.")}
 if(duration<protocol.durationSeconds-1&&["squat","lateral","plank"].includes(protocol.type))reasonCodes.push("INSUFFICIENT_DURATION");
 if(fps<protocol.minFps||!Number.isFinite(fps))reasonCodes.push("LOW_FPS");if(fullCoverage<protocol.minCoverage)reasonCodes.push("LOW_COVERAGE");
 if(duration<.8||good.length<8||(!standing.has(exercise.id)&&coverage<.7)||frames.some(f=>f.athleteCount>1)){warnings.push("Evidência insuficiente: mantenha um único atleta visível durante o treino.");return {version:VERSION,metrics,scores,score:null,status:"rejected",warnings,reasonCodes:[...reasonCodes,"INSUFFICIENT_EVIDENCE"],rankingEligible:false}}
 const all=(key)=>good.map(r=>r[key]).filter(Number.isFinite);
 const knees=all("k"),elbows=all("e"),alignment=all("body"),shoulders=all("shoulder"),ankles=all("ankle"),hands=all("hands");
 const hipRows=good.filter(r=>r.h&&r.scale>.03),sc=quant(hipRows.map(r=>r.scale),.5),hipX=hipRows.map(r=>r.h[0]),hipY=hipRows.map(r=>r.h[1]),sway=span(hipX)/sc,hipRange=span(hipY)/sc;
 add("kneeMin","Ângulo baixo dos joelhos (P5)",quant(knees,.05),"°","Projeção 2D, não ângulo anatômico 3D.");
 add("kneeRange","Amplitude de flexão dos joelhos",span(knees),"°");
 add("elbowMax","Extensão dos cotovelos (P95)",quant(elbows,.95),"°");add("elbowRange","Amplitude dos cotovelos",span(elbows),"°");add("shoulder","Amplitude do braço no ombro",span(shoulders),"°");add("ankle","Amplitude do tornozelo",span(ankles),"°");
 add("handReach","Alcance vertical da mão",quant(hands,.95),"× tronco","Relativo ao ombro, sem escala em cm.");
 add("hipSway","Amplitude horizontal do quadril",sway,"× tronco");add("hipRange","Amplitude vertical do quadril",hipRange,"× tronco");
 const enough=fullCoverage>=protocol.minCoverage&&fps>=protocol.minFps&&!options.incomplete;
 let primary=null;
 if(standing.has(exercise.id)){
 const {jumps,diagnostics}=captureJumps(frames,exercise.sport);
 add("footCoverage","Quadros com evidência bilateral de pés",diagnostics.observedFootFrames/Math.max(1,diagnostics.totalFrames)*100,"%");
 add("maxFrameGap","Maior intervalo entre quadros",diagnostics.maxGapMs??NaN,"ms");
 add("candidateWindows","Janelas candidatas de salto",diagnostics.windows,"");
 const explanations={INSUFFICIENT_TIMING:"FPS abaixo de 18 para estimar voo.",MISSING_OR_ESTIMATED_CRITICAL_LANDMARKS:"O protocolo estrito perdeu pontos corporais.",UNSTABLE_CONTACT:"Contato com o chão instável.",TAKEOFF_GAP:"Quadros faltando na decolagem.",LANDING_GAP:"Quadros faltando na aterrissagem.",AIR_GAP:"Intervalo excessivo sem evidência dos pés durante o voo.",LANDING_NOT_OBSERVED:"Aterrissagem não observada.",UNSTABLE_LANDING:"Não houve contato estável após o salto.",INSUFFICIENT_FLIGHT_EVIDENCE:"Poucas observações no voo.",PERSPECTIVE_OR_BODY_CHANGE:"Deslocamento de câmera/corpo durante o salto.",TRAJECTORY_FIT_UNRELIABLE:"A elevação do quadril não confirmou a trajetória.",NO_BILATERAL_CONTACT_WINDOW:"Não foi localizada uma sequência de contato–voo–contato com os dois pés.",NO_JUMP:"Sem voo observado.",MISSING_CONTACT_WINDOWS:"Início/fim do salto cortados.",LOW_OR_IRREGULAR_FPS:"FPS baixo ou irregular.",APEX_UNCERTAIN:"Ápice incerto."};
 if(!jumps.length)for(const [k,n] of Object.entries(diagnostics.reasons))if(explanations[k])warnings.push(explanations[k]+" ["+k+" · "+n+"]");
 if(jumps.length&&!options.incomplete){const heights=jumps.map(m=>m.value),mean=avg(heights);add("jumpCount","Saltos detectados",jumps.length,"");add("jumpHeight","Altura máxima estimada",Math.max(...heights),"cm");add("jumpMean","Altura média estimada",mean,"cm");add("flight","Tempo médio de voo",avg(jumps.map(m=>m.diagnostics.flightDurationMs)),"ms");const best=jumps.reduce((a,b)=>a.value>=b.value?a:b);add("heightLower","Limite inferior amostral do melhor salto",best.diagnostics.timingBracketCm[0],"cm","Intervalo de amostragem, não intervalo de confiança.");add("heightUpper","Limite superior amostral do melhor salto",best.diagnostics.timingBracketCm[1],"cm");if(jumps.some(m=>m.qualityFlags.includes("LOCAL_CONTACT_WINDOW")))warnings.push("Estimativa experimental por janelas locais de contato. Não é medida física homologada.");if(jumps.some(m=>m.qualityFlags.includes("LOW_FPS_ESTIMATE")))warnings.push("FPS abaixo de 28: estimativa com menor resolução temporal.");if(jumps.length>1){add("fatigue","Variação do primeiro ao último salto",(heights.at(-1)-heights[0])/heights[0]*100,"%");add("contact","Tempo médio entre saltos",avg(jumps.slice(1).map((m,i)=>m.events[0].timestampMs-jumps[i].events.at(-1).timestampMs).filter(v=>v>=0)),"ms")}
 const repeated=/repetidos|continuos|^v-saltos$|agachamento/.test(exercise.id);if(jumps.length>=protocol.minJumps&&(!/agachamento/.test(exercise.id)||duration>=19)){primary=2*(repeated?mean:Math.max(...heights));score("jump","Impulsão",primary,"2 pts/cm, até 200; altura pelo tempo de voo.");}else {reasonCodes.push("INCOMPLETE_JUMP_SERIES");warnings.push("Série incompleta para nota: "+protocol.minJumps+" saltos observados exigidos; confira também a duração do protocolo.")}
 }else warnings.push("Altura indisponível: pés, contato, trajetória ou FPS insuficientes. Use câmera fixa e 30 FPS ou mais.")
 }else if(squats.has(exercise.id)){
 const c=squatCycles(rows),window=squatCycles(rows.map(r=>r&&r.t-frames[0].timestampMs<=20000?r:null));add("reps","Agachamentos completos observados",c.n,"");add("depth","Ângulo mínimo médio dos ciclos",c.depth,"°");if(duration>=19)add("reps20","Repetições nos primeiros 20 s",window.n,"");if(enough&&duration>=19&&window.n>0){primary=window.n*10;score("reps","Repetições em 20 s",primary,"10 pts por repetição nos primeiros 20 s; escala provisória.")}else {if(window.n===0)reasonCodes.push("NO_MOVEMENT_DETECTED");warnings.push("Para nota de agachamento, grave aproximadamente 20 s com ciclos completos e visão lateral.")}
 }else if(lateral.has(exercise.id)){
  const course=options.course,windowRows=rows.filter((r,i)=>frames[i].timestampMs-frames[0].timestampMs<=20000);
  const allPassages=lateralPassages(rows,course),window=lateralPassages(windowRows,course);
  const unavailable=(id,label)=>metrics.push({id,label,value:null,unit:"",note:"Não observado ou sem zonas de chegada marcadas."});
  if(allPassages.observed){add("crossings","Travessias entre zonas observadas",allPassages.traversals,"","Estimativa 2D do quadril; não comprova toque na linha.");add("traversals","Idas e voltas estimadas",allPassages.cycles,"","Duas travessias alternadas; sem distância regulamentar confirmada.")}
  else{unavailable("crossings","Travessias entre zonas");unavailable("traversals","Idas e voltas estimadas");}
  if(!validCourse(course)){reasonCodes.push("UNCALIBRATED_COURSE");warnings.push("Marque as duas zonas de chegada do quadril no vídeo. Sem referência, não há contagem de percurso.")}
  else if(!window.observed){reasonCodes.push("NO_MOVEMENT_DETECTED");warnings.push("Não foi observada permanência em uma zona de chegada.")}
  const continuous=windowRows.every(r=>r&&Number.isFinite(r.x)&&!r.gap);
  if(duration>=19&&window.observed)add("traversals20","Idas e voltas nos primeiros 20 s",window.cycles,"");
  if(enough&&duration>=19&&window.observed&&window.startObserved&&continuous){primary=window.cycles*20;score("lateral","Deslocamento observado",primary,"20 pts por ida e volta nos primeiros 20 s; escala experimental, não confirma toque nas linhas.")}
  else{if(window.observed&&!window.startObserved){reasonCodes.push("START_ZONE_NOT_OBSERVED");warnings.push("Comece com o quadril em uma das zonas marcadas, antes de se deslocar.")}if(duration<19)warnings.push("Grave 20 s, com o percurso inteiro no quadro.");if(!continuous){reasonCodes.push("TRACKING_GAP");warnings.push("Há lacunas no rastreamento do percurso; sem nota final.")}}

 }else if(extensions.has(exercise.id)&&elbows.length>=frames.length*.7&&span(elbows)>=20&&!options.incomplete){primary=clamp((quant(elbows,.95)-90)*2);score("extension","Extensão observada",primary,"2 pts por grau acima de 90°; não avalia precisão ou acerto.")}
 else if(posture.has(exercise.id)&&enough){
 if(exercise.motion==="plank"){const horizontal=full.filter(r=>r.h&&r.s&&r.a&&Math.abs(r.s[0]-r.a[0])>Math.abs(r.s[1]-r.a[1])&&r.body>=155);const hold=duration*horizontal.length/frames.length;add("hold","Tempo estimado com alinhamento",hold,"s");if(hold>=1&&duration>=19){primary=Math.min(hold,20)*4;score("hold","Prancha alinhada",primary,"4 pts por segundo observado; não é diagnóstico postural.")}else warnings.push("Grave aproximadamente 20 s de prancha com corpo inteiro visível, de lado.")}
 else {add("alignment","Alinhamento médio do corpo",avg(alignment),"°");warnings.push("Postura e oscilação medidas; não há regra validada para nota específica deste exercício.")}
 }else warnings.push("Métricas corporais parciais. A métrica específica do catálogo ainda não pode ser comprovada por este protocolo.")
 if(exercise.needs==="ball"||exercise.needs==="target"){
 const seen=ballSamples.filter(b=>b.ball);add("ballSamples","Quadros avaliados para bola",ballSamples.length,"");if(ballSamples.length){add("ballCoverage","Bola detectada",seen.length/ballSamples.length*100,"%");if(seen.length>=5){add("ballVertical","Amplitude vertical da bola",span(seen.map(b=>b.ball.y))*100,"% da imagem");add("ballHorizontal","Amplitude horizontal da bola",span(seen.map(b=>b.ball.x))*100,"% da imagem")}}else warnings.push("Detector de bola indisponível ou sem amostras.");
 warnings.push("Não confirma contatos, cestas, acertos no alvo ou velocidade física da bola. Sem nota de acerto.")
 if(exercise.needs!=="pose")primary=null;
 }
 if(!protocol.scorable||exercise.needs==="ball"||exercise.needs==="target"){reasonCodes.push("UNSUPPORTED_EXERCISE");primary=null;}
 if(primary===null&&reasonCodes.length===0)reasonCodes.push("NO_SCORE_AVAILABLE");
 return {version:VERSION,metrics,scores:options.incomplete||primary===null?[]:scores,score:primary===null||options.incomplete?null:Math.round(clamp(primary)),status:primary===null||options.incomplete?"partial":"experimental",warnings,reasonCodes:[...new Set(reasonCodes)],rankingEligible:false}
}
