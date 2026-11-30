import {evaluateJump,VERSION} from "./jump.mjs";
export const SCORE_VERSION="jump-points-0.1";
export const JUMP_EXERCISES=Object.freeze({"v-salto-parado":"volleyball","b-salto-parado":"basketball","v-bloqueio":"volleyball","b-rebote":"basketball"});
export const supportsActivityMetric=id=>Object.hasOwn(JUMP_EXERCISES,id);
export const CLIP_SECONDS=5;
const fatal=new Set(["LOW_OR_IRREGULAR_FPS","APEX_UNCERTAIN","PERSPECTIVE_OR_BODY_CHANGE","TRAJECTORY_FIT_UNRELIABLE","ESTIMATORS_DIVERGE"]);
export function scoreActivity(exerciseId,frames){
 if(!supportsActivityMetric(exerciseId))throw Error("UNSUPPORTED_EXERCISE");
 const measurement=evaluateJump(frames,JUMP_EXERCISES[exerciseId],{source:"authorized_capture"});
 // No ranking, rewards, or progression: real capture is not independently validated.
 const score=measurement.status==="experimental"&&Number.isFinite(measurement.value)&&!measurement.qualityFlags.some(f=>fatal.has(f))?Math.min(200,Math.round(measurement.value*2)):null;
 return {exerciseId,measurement,score,scoreVersion:SCORE_VERSION,rankingEligible:false,coinsAwarded:0};
}
export function validPracticeRecord(r){
 return !!r&&typeof r.id==="string"&&/^[a-f0-9-]{36}$/i.test(r.id)&&supportsActivityMetric(r.exerciseId)&&typeof r.createdAt==="string"&&Number.isFinite(Date.parse(r.createdAt))&&r.scoreVersion===SCORE_VERSION&&r.algorithmVersion===VERSION&&Number.isInteger(r.score)&&r.score>=0&&r.score<=200&&Number.isFinite(r.heightCm)&&r.heightCm>0&&r.heightCm<=130&&r.score===Math.min(200,Math.round(r.heightCm*2))&&r.rankingEligible===false&&r.source==="authorized_capture";
}
export const QUALITY_HELP={INVALID_SEQUENCE:"Não há quadros suficientes para analisar.",MISSING_OR_ESTIMATED_CRITICAL_LANDMARKS:"Cabeça, quadris ou pés não ficaram visíveis em todos os quadros.",MULTIPLE_ATHLETES:"Apareceu mais de uma pessoa.",INSUFFICIENT_TIMING:"O vídeo não tem quadros suficientes por segundo.",LOW_OR_IRREGULAR_FPS:"Taxa de quadros baixa ou irregular.",UNSTABLE_CONTACT:"Mantenha os pés no mesmo lugar antes e depois do salto.",MISSING_STABLE_WINDOWS:"Fique parado antes e depois do salto.",MISSING_CONTACT_WINDOWS:"O início ou o fim do salto ficou cortado.",NO_JUMP:"Nenhum salto completo foi detectado.",MULTIPLE_JUMPS:"Faça somente um salto por gravação.",LANDING_NOT_OBSERVED:"A aterrissagem não apareceu.",APEX_UNCERTAIN:"O ponto mais alto não ficou claro.",PERSPECTIVE_OR_BODY_CHANGE:"Houve deslocamento ou mudança de perspectiva.",TRAJECTORY_FIT_UNRELIABLE:"A trajetória do quadril não foi consistente.",BODY_TOO_SMALL:"Aproxime um pouco a câmera sem cortar os pés.",FLIGHT_DURATION_OUT_OF_PROTOCOL:"Tempo de voo fora do intervalo do protocolo.",CLIP_TOO_LONG:"Grave somente um salto em um vídeo curto.",FRAME_GEOMETRY_CHANGED:"O tamanho da imagem mudou durante a captura."};
