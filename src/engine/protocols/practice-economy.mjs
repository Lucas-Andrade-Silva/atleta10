import {supportsActivityMetric,validPracticeRecord} from "./activity-score.mjs";
export const PILOT_RULES=Object.freeze({"v-salto-parado":{requires:null,coins:30},"v-bloqueio":{requires:"v-salto-parado",coins:35},"b-salto-parado":{requires:null,coins:30},"b-rebote":{requires:"b-salto-parado",coins:35}});
export const PILOT_PASS=40,PILOT_UNLOCK=60,PILOT_DAILY_LIMIT=3;
export const practiceDay=(date)=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(date));
export function pilotUnlocked(id,records){if(!supportsActivityMetric(id))return false;const p=PILOT_RULES[id].requires;return !p||records.some(r=>validPracticeRecord(r)&&r.exerciseId===p&&r.score>=PILOT_UNLOCK)}
export function pilotCoins(r){return validPracticeRecord(r)&&r.score>=PILOT_PASS?PILOT_RULES[r.exerciseId].coins:0}
export function pilotSummary(records){const seen=new Set(),valid=records.filter(r=>{if(!validPracticeRecord(r)||seen.has(r.id))return false;seen.add(r.id);return true});return {coins:valid.reduce((n,r)=>n+pilotCoins(r),0),passed:valid.filter(r=>r.score>=PILOT_PASS).length,attempts:valid.length}}
export function pilotMaySave(record,records,now=new Date()){if(!validPracticeRecord(record))return "INVALID_PRACTICE";if(records.some(r=>r.id===record.id))return null;if(!pilotUnlocked(record.exerciseId,records))return "PILOT_LOCKED";if(records.filter(r=>r.exerciseId===record.exerciseId&&practiceDay(r.createdAt)===practiceDay(now)).length>=PILOT_DAILY_LIMIT)return "PILOT_LIMIT";return null}
