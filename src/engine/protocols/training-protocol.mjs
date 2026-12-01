// Single source of truth for evaluation windows and supported exercises.
const groups = {
 jump: ["v-salto-parado","v-bloqueio","b-salto-parado","b-rebote","v-bloqueios-repetidos","b-rebotes-repetidos","v-saltos","b-saltos-continuos","v-agachamento","b-agachamento-salto"],
 squat: ["v-agachamento-livre","b-agachamento"],
 lateral: ["v-deslocamento","b-deslize","b-deslize-bracos"],
 extension: ["b-mecanica","v-ataque-sem-bola","v-mobilidade-ombro","v-maos-bloqueio"],
 plank: ["v-prancha","b-prancha"],
 posture: ["v-base-defesa","b-base-def","v-equilibrio","b-equilibrio","b-box-out"]
};
export function protocolFor(id) {
 const type=Object.keys(groups).find(k=>groups[k].includes(id))??"descriptive";
 const repeated=type==="jump" && /repetidos|continuos|^v-saltos$|agachamento/.test(id);
 const durationSeconds=type==="jump"?(repeated?20:8):type==="extension"?10:20;
 const minJumps=/repetidos/.test(id)?5:/continuos|^v-saltos$/.test(id)?10:repeated?2:1;
 return {type,durationSeconds,minJumps,minFps:type==="jump"?18:12,minCoverage:.7,requiresCalibration:type==="lateral",scorable:["jump","squat","lateral","extension","plank"].includes(type),playbackRate:type==="jump"?.25:.5};
}
