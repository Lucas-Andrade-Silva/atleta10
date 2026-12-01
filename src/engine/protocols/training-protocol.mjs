// Lugar único que define, para cada exercício, qual análise o motor usa e por quanto tempo gravar.
// Exercícios que cada tipo de análise sabe avaliar: saltos, agachamentos, deslocamentos laterais,
// extensões de braço, pranchas e posturas. Qualquer outro exercício recebe só uma análise descritiva.
const groups = {
 jump: ["v-salto-parado","v-bloqueio","b-salto-parado","b-rebote","v-bloqueios-repetidos","b-rebotes-repetidos","v-saltos","b-saltos-continuos","v-agachamento","b-agachamento-salto"],
 squat: ["v-agachamento-livre","b-agachamento"],
 lateral: ["v-deslocamento","b-deslize","b-deslize-bracos"],
 extension: ["b-mecanica","v-ataque-sem-bola","v-mobilidade-ombro","v-maos-bloqueio"],
 plank: ["v-prancha","b-prancha"],
 posture: ["v-base-defesa","b-base-def","v-equilibrio","b-equilibrio","b-box-out"]
};
// Monta as regras de avaliação de um exercício: o tipo de análise, quanto tempo gravar (8 ou 20
// segundos nos saltos, 10 nas extensões e 20 nos demais), o mínimo de saltos, a taxa de quadros
// mínima, a parte do vídeo em que o corpo precisa aparecer e se o atleta precisa marcar zonas na tela.
export function protocolFor(id) {
 const type=Object.keys(groups).find(k=>groups[k].includes(id))??"descriptive";
 const repeated=type==="jump" && /repetidos|continuos|^v-saltos$|agachamento/.test(id);
 const durationSeconds=type==="jump"?(repeated?20:8):type==="extension"?10:20;
 const minJumps=/repetidos/.test(id)?5:/continuos|^v-saltos$/.test(id)?10:repeated?2:1;
 return {type,durationSeconds,minJumps,minFps:type==="jump"?18:12,minCoverage:.7,requiresCalibration:type==="lateral",scorable:["jump","squat","lateral","extension","plank"].includes(type),playbackRate:type==="jump"?.25:.5};
}
