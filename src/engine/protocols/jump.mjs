// Protocolo do salto parado, usado igual no celular, no servidor e nos testes.
// Recebe a sequência de quadros com os pontos do corpo e devolve a altura do salto,
// o estado da tentativa (aceita, experimental ou rejeitada) e os motivos de cada alerta.
// Um salto aceito com dados gerados por computador não prova precisão com pessoas reais.

// Versão do algoritmo, gravada em cada resultado para saber como ele foi calculado.
export const VERSION="jump-0.2.0";
// FOOT são os quatro pontos dos pés usados para saber quando o atleta sai e volta ao chão.
// CORE são os pontos que precisam aparecer com clareza em todos os quadros para a tentativa valer.
const FOOT=["left_heel","right_heel","left_foot_index","right_foot_index"],CORE=["left_heel","right_heel","left_foot_index","right_foot_index","left_ankle","right_ankle","left_hip","right_hip","left_shoulder","right_shoulder","nose"];
// Mediana de uma lista de números, que resiste melhor a valores fora da curva do que a média.
const median=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?(b[Math.floor((b.length-1)/2)]+b[Math.floor(b.length/2)])/2:NaN};
// Arredonda um número para n casas decimais.
const round=(x,n=1)=>Math.round(x*10**n)/10**n;
// Converte o tempo de voo, em milissegundos, na altura do salto em centímetros,
// pela fórmula da física h = g × t² / 8. Tempos impossíveis geram erro.
export function flightHeightCm(ms){if(!Number.isFinite(ms)||ms<=0||ms>1200)throw RangeError("invalid flight duration");return 9.81*(ms/1000)**2/8*100}

// Ajusta uma parábola (y = a·t² + b·t + c) aos pontos do quadril durante o voo, pelo método
// dos mínimos quadrados. A parábola serve para conferir se o corpo fez a curva esperada de
// um salto e para estimar o momento do ponto mais alto. Devolve também a qualidade do ajuste
// (r2, o coeficiente de determinação, que vale 1 num ajuste perfeito e pode até ficar negativo num ajuste\n// muito ruim, e rmse, a raiz do erro quadrático médio) ou nada, quando há poucos pontos para calcular.
export function fitQuadratic(points){
 if(points.length<5)return null;
 // O tempo passa a contar do primeiro ponto, em segundos, para evitar números muito grandes.
 const t0=points[0].t;
 const rows=points.map(p=>({t:(p.t-t0)/1000,y:p.y}));
 // Monta o sistema de três equações que dá os coeficientes da parábola.
 const m=Array.from({length:3},(_,i)=>Array.from({length:4},(_,j)=>rows.reduce((s,p)=>s+(j===3?p.y*p.t**i:p.t**(i+j)),0)));
 // Resolve o sistema por eliminação de Gauss, trocando linhas para manter a conta estável.
 for(let i=0;i<3;i++){let k=i;for(let j=i+1;j<3;j++)if(Math.abs(m[j][i])>Math.abs(m[k][i]))k=j;[m[i],m[k]]=[m[k],m[i]];if(Math.abs(m[i][i])<1e-12)return null;const v=m[i][i];for(let j=i;j<4;j++)m[i][j]/=v;for(let k=0;k<3;k++)if(k!==i){const v=m[k][i];for(let j=i;j<4;j++)m[k][j]-=v*m[i][j]}}
 const [c,b,a]=m.map(r=>r[3]);const predict=t=>a*t*t+b*t+c;
 // Compara os pontos reais com a parábola para medir o quanto ela os explica.
 const mean=rows.reduce((s,p)=>s+p.y,0)/rows.length;
 const ss=rows.reduce((s,p)=>s+(p.y-predict(p.t))**2,0),total=rows.reduce((s,p)=>s+(p.y-mean)**2,0);
 // apexMs é o momento do ponto mais alto da parábola, de volta na escala de tempo original.
 return {a,b,c,t0,rmse:Math.sqrt(ss/rows.length),r2:total>1e-12?1-ss/total:0,apexMs:t0-1000*b/(2*a)};
}

// Suaviza a altura do quadril com a mediana de três quadros vizinhos, só quando eles estão
// próximos no tempo. Serve apenas para escolher o ponto mais alto do salto, sem alterar os
// dados usados para detectar o contato com o chão nem o ajuste da parábola.
export function smoothObservedHip(points){
 return points.map((p,i)=>{const prev=points[i-1],next=points[i+1];return prev&&next&&p.t-prev.t<80&&next.t-p.t<80?{...p,hip:median([prev.hip,p.hip,next.hip])}:{...p}});
}

// Avalia uma tentativa de salto. Recebe os quadros, o esporte e, nas opções, a origem dos dados
// (salto gerado por computador, vídeo gerado por computador ou câmera real). Confere a qualidade
// da gravação, encontra o voo, calcula a altura e decide o estado do resultado.
export function evaluateJump(frames,sport,options={}){
 const synthetic=options.source==="synthetic_pose_replay";
 const flags=[],events=[];
 // Resultado começa como rejeitado e sem valor. Ele só muda se a tentativa passar por todas as checagens.
 const result={protocolId:sport==="basketball"?"standing-rebound":"standing-block",protocolVersion:"1.1-draft",algorithmVersion:VERSION,sport,metric:"jump_height",unit:"cm",value:null,uncertainty:null,uncertaintyMethod:null,status:"rejected",effectiveFps:null,qualityFlags:flags,events,diagnostics:null};
 // Atalho para rejeitar a tentativa registrando o motivo.
 const reject=flag=>{if(flag)flags.push(flag);return result};
 // A sequência precisa ser de um esporte conhecido e ter entre 10 e 1.200 quadros.
 if(!["volleyball","basketball"].includes(sport)||!Array.isArray(frames)||frames.length<10||frames.length>1200)return reject("INVALID_SEQUENCE");
 // Confere se cada quadro está completo e se o tempo sempre avança, guardando o intervalo entre quadros.
 const gaps=[];for(let i=0;i<frames.length;i++){const f=frames[i];if(!f||!Number.isFinite(f.timestampMs)||!Number.isInteger(f.width)||!Number.isInteger(f.height)||f.width<=0||f.height<=0||!Number.isInteger(f.athleteCount)||!f.landmarks)return reject("INVALID_FRAME");if(i){const d=f.timestampMs-frames[i-1].timestampMs;if(!(d>0))return reject("INVALID_TIMESTAMP");gaps.push(d)}}
 // Calcula a taxa de quadros real a partir da mediana dos intervalos entre quadros.
 const step=median(gaps),fps=1000/step;result.effectiveFps=round(fps);
 // Regras de qualidade da gravação: até 12 segundos, uma só pessoa e imagem do mesmo tamanho do começo ao fim.
 if(frames.at(-1).timestampMs-frames[0].timestampMs>12000)return reject("CLIP_TOO_LONG");
 if(frames.some(f=>f.athleteCount>1))return reject("MULTIPLE_ATHLETES");
 if(frames.some(f=>f.width!==frames[0].width||f.height!==frames[0].height))return reject("FRAME_GEOMETRY_CHANGED");
 // Abaixo de 15 quadros por segundo, ou com um buraco de mais de 150 ms, não há como medir.
 if(fps<15||Math.max(...gaps)>150)return reject("INSUFFICIENT_TIMING");
 // Abaixo de 28 quadros por segundo, ou com intervalos irregulares, a medida vira só experimental.
 if(fps<28||Math.max(...gaps)>1.8*step)flags.push("LOW_OR_IRREGULAR_FPS");
 // Um ponto do corpo só vale se estiver dentro da imagem, com confiança de pelo menos 50% e tiver sido visto, não estimado.
 const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=.01&&p.x<=.99&&p.y>=.01&&p.y<=.99&&Number.isFinite(p.confidence)&&p.confidence>=.5&&p.estimated===false;
 // Para cada quadro, guarda o tempo, a altura dos quatro pontos dos pés, a altura e a posição
 // lateral do quadril e o tamanho do tronco, que serve de régua para os limites seguintes.
 const data=frames.map(f=>{if(f.athleteCount!==1||!CORE.every(k=>valid(f.landmarks[k])))return null;const p=f.landmarks;return {t:f.timestampMs,feet:FOOT.map(k=>p[k].y),hip:(p.left_hip.y+p.right_hip.y)/2,x:(p.left_hip.x+p.right_hip.x)/2,span:Math.abs((p.left_hip.y+p.right_hip.y-p.left_shoulder.y-p.right_shoulder.y)/2)}});
 if(data.some(p=>p===null))return reject("MISSING_OR_ESTIMATED_CRITICAL_LANDMARKS");
 // Separa os primeiros e os últimos 100 ms, em que o atleta deve estar parado no chão.
 const start=data.filter(p=>p.t-data[0].t<=100),end=data.filter(p=>data.at(-1).t-p.t<=100);
 if(start.length<2||end.length<2||data.at(-1).t-data[0].t<500)return reject("MISSING_STABLE_WINDOWS");
 // A posição do chão de cada pé é a mediana do começo da gravação.
 const floor=FOOT.map((_,i)=>median(start.map(p=>p.feet[i])));
 // Em cada quadro, quanto o pé mais baixo está acima do chão. Na imagem, y cresce para baixo.
 const footDisplacement=data.map(p=>Math.min(...p.feet.map((y,i)=>floor[i]-y)));
 // Se o atleta aparece pequeno demais na imagem, os pontos ficam imprecisos.
 const span=median(start.map(p=>p.span));if(span<.035)return reject("BODY_TOO_SMALL");
 // Margem para considerar que o pé saiu do chão, proporcional ao tamanho do tronco.
 const threshold=Math.max(.004,span*.018);
 // Os pés precisam estar firmes no chão no começo e no fim da gravação.
 if(start.some(p=>p.feet.some((y,i)=>Math.abs(y-floor[i])>threshold))||end.some(p=>p.feet.some((y,i)=>Math.abs(y-floor[i])>threshold*2)))return reject("UNSTABLE_CONTACT");
 // Procura os trechos em que todos os pés ficaram acima da margem por pelo menos dois quadros seguidos.
 // Se o atleta ainda está no ar quando a gravação acaba, a volta ao chão não foi vista.
 const runs=[];let s=-1;for(let i=0;i<data.length;i++){if(footDisplacement[i]>threshold){if(s<0)s=i}else if(s>=0){if(i-s>=2)runs.push([s,i-1]);s=-1}}if(s>=0)return reject("LANDING_NOT_OBSERVED");
 // Precisa haver exatamente um voo.
 if(!runs.length)return reject("NO_JUMP");
 if(runs.length!==1)return reject("MULTIPLE_JUMPS");
 // O voo precisa ter quadros no chão antes e depois para marcar a saída e a volta.
 const [first,last]=runs[0];if(first<2||last+2>=data.length)return reject("MISSING_CONTACT_WINDOWS");
 // A saída é o último quadro no chão antes do voo e a volta é o primeiro quadro no chão depois dele.
 // Esse intervalo externo é conservador e não marca o instante exato do contato.
 const takeoff=data[first-1].t,landing=data[last+1].t,duration=landing-takeoff;
 // Voos com menos de 180 ms ou mais de 1 segundo fogem do protocolo.
 if(duration<180||duration>1000)return reject("FLIGHT_DURATION_OUT_OF_PROTOCOL");
 const airborne=data.slice(first,last+1);
 // O ponto mais alto é o quadro em que o quadril suavizado está mais alto.
 const smooth=smoothObservedHip(airborne),apex=smooth.reduce((a,p)=>p.hip<a.hip?p:a);
 // Se o ponto mais alto cai no primeiro ou no último quadro do voo, ele não é confiável.
 if(apex.t===airborne[0].t||apex.t===airborne.at(-1).t)flags.push("APEX_UNCERTAIN");
 const fit=fitQuadratic(airborne.map(p=>({t:p.t,y:p.hip})));
 // A altura oficial vem do tempo de voo externo. A altura pelo voo interno, um quadro menor de
 // cada lado, dá o limite de baixo da faixa causada pela distância entre os quadros.
 const nominal=flightHeightCm(duration);
 const innerDuration=data[last].t-data[first].t;
 const lower=innerDuration>0?flightHeightCm(innerDuration):0;
 // Sinais de que a câmera mexeu ou o atleta se deslocou: o quadril andou muito para o lado ou o
 // tamanho do tronco mudou demais. Os dois deixam a medida menos confiável.
 const cameraProxy=Math.max(...data.map(p=>p.x))-Math.min(...data.map(p=>p.x));
 const spans=data.map(p=>p.span);
 if(cameraProxy>.09||Math.max(...spans)-Math.min(...spans)>span*.45)flags.push("PERSPECTIVE_OR_BODY_CHANGE");
 // A parábola do quadril precisa ter a forma de um salto, explicar bem os pontos e ter o topo dentro do voo.
 if(!fit||fit.a<=0||fit.r2<.85||fit.apexMs<takeoff||fit.apexMs>landing)flags.push("TRAJECTORY_FIT_UNRELIABLE");
 let complementary=null;
 // Segunda estimativa da altura, pela subida do quadril. Ela precisa saber quantas unidades da
 // imagem valem um metro, e essa escala só existe nos saltos gerados por computador. A escala
 // nunca é tirada da gravidade, senão a conta usaria a própria gravidade para se conferir.
 if(synthetic&&Number.isFinite(options.normalizedUnitsPerMeter)&&options.normalizedUnitsPerMeter>0&&fit&&fit.a>0&&fit.apexMs>=takeoff&&fit.apexMs<=landing){
 const at=t=>{const x=(t-fit.t0)/1000;return fit.a*x*x+fit.b*x+fit.c};
 complementary=100*((at(takeoff)+at(landing))/2-at(fit.apexMs))/options.normalizedUnitsPerMeter;
 // Marca divergência quando a diferença entre as duas estimativas supera o maior limite entre 5 cm e\n // 25% da altura calculada pelo tempo de voo.
 if(Math.abs(complementary-nominal)>Math.max(5,nominal*.25))flags.push("ESTIMATORS_DIVERGE");
 }else flags.push("NO_INDEPENDENT_SPATIAL_SCALE");
 // Gravações que não são saltos gerados por computador ainda não foram validadas.
 if(!synthetic)flags.push(options.source==="synthetic_video"?"UNVALIDATED_SYNTHETIC_VIDEO":"UNVALIDATED_REAL_CAPTURE","CAMERA_MOTION_NOT_INDEPENDENTLY_VERIFIED");
 // Nenhuma medida foi calibrada com atletas reais até agora.
 flags.push("NO_EMPIRICAL_CALIBRATION");
 // Preenche o valor, os momentos de saída, topo e volta e os dados de diagnóstico do cálculo.
 result.value=round(nominal);events.push({name:"takeoff",timestampMs:takeoff},{name:"apex",timestampMs:apex.t},{name:"landing",timestampMs:landing});
 result.diagnostics={flightDurationMs:round(duration,2),timingBracketCm:[round(lower,2),round(nominal,2)],parabolaHeightCm:complementary===null?null:round(complementary,2),fitR2:fit?round(fit.r2,4):null,fitRmseNormalized:fit?round(fit.rmse,5):null,contactMethod:"outer-sampled-contact-bracket",sampleCount:frames.length};
 // Saltos gerados por computador que chegam até aqui são aceitos quando não têm nenhum dos alertas que\n // impedem a aceitação, listados abaixo. O alerta de falta de calibração aparece em todos, inclusive nos\n // aceitos, porque aceitar não significa que a medida foi calibrada com pessoas. Os demais resultados que\n // chegam até aqui são experimentais; os que falharam antes já foram rejeitados.
 result.status=synthetic&&!flags.some(f=>["LOW_OR_IRREGULAR_FPS","APEX_UNCERTAIN","PERSPECTIVE_OR_BODY_CHANGE","TRAJECTORY_FIT_UNRELIABLE","ESTIMATORS_DIVERGE","NO_INDEPENDENT_SPATIAL_SCALE"].includes(f))?"accepted":"experimental";
 return result;
}

// Gera um salto de demonstração por computador, quadro a quadro, com altura conhecida.
// durationMs é o tempo de voo, fps a taxa de quadros e jitter um pequeno atraso em quadros
// alternados, que imita a imprecisão de uma câmera real. invalid cria de propósito um defeito
// (pés cortados, duas pessoas, sem salto, salto duplo e outros) para testar as rejeições.
export function makeJumpFrames({durationMs=500,fps=30,invalid=null,jitter=0}={}){
 // Posição de cada ponto do corpo com o atleta parado, em coordenadas de 0 a 1 da imagem.
 const base={nose:[.5,.30],left_shoulder:[.44,.38],right_shoulder:[.56,.38],left_elbow:[.39,.30],right_elbow:[.61,.30],left_wrist:[.35,.20],right_wrist:[.65,.20],left_hip:[.46,.56],right_hip:[.54,.56],left_knee:[.43,.72],right_knee:[.57,.72],left_ankle:[.42,.88],right_ankle:[.58,.88],left_heel:[.41,.89],right_heel:[.59,.89],left_foot_index:[.45,.9],right_foot_index:[.55,.9]};
 // O salto começa aos 300 ms e a gravação termina 300 ms depois da volta ao chão.
 const takeoff=300,end=invalid==="double"?300+2*durationMs+600:300+durationMs+300,frames=[];
 for(let i=0;i<=Math.ceil(end/1000*fps);i++){
 const t=i*1000/fps+(i%2?jitter:0),T=durationMs/1000;
 let e=(t-takeoff)/1000;if(invalid==="double"&&t>takeoff+durationMs+200)e=(t-takeoff-durationMs-200)/1000;
 // Altura do corpo no ar, em metros, pela física de um lançamento vertical (g/2 = 4,905).
 const d=invalid==="no-jump"?0:e>0&&e<T?4.905*e*(T-e):0;
 // Pequena agachada antes de saltar, que move tudo menos os pés.
 const crouch=t>100&&t<300?.018*Math.sin(Math.PI*(t-100)/200):0;
 const landmarks={};for(const [k,[x,y]] of Object.entries(base)){
 const foot=/(ankle|heel|foot_index)/.test(k);if(invalid==="feet-cut"&&foot)continue;
 // Cada metro de altura vale 0,42 da altura da imagem. Os defeitos de câmera em movimento,
 // baixa confiança e pontos estimados são aplicados aqui.
 landmarks[k]={x:x+(invalid==="camera-drift"?.13*t/end:0),y:y-d*.42+(foot?0:crouch),confidence:invalid==="low-confidence"&&t>300&&t<500&&foot?.2:1,estimated:invalid==="estimated"&&t>300&&t<500&&foot};
 }
 frames.push({timestampMs:t,width:280,height:210,athleteCount:invalid==="multiple"&&i===10?2:invalid==="empty"?0:1,landmarks});
 }
 // Defeitos aplicados depois de gerar os quadros: horário repetido e um buraco de 200 ms.
 if(invalid==="duplicate")frames[8].timestampMs=frames[7].timestampMs;
 if(invalid==="gap")for(let i=8;i<frames.length;i++)frames[i].timestampMs+=200;
 return frames;
}
