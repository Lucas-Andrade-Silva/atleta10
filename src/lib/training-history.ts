import {VERSION} from "../engine/protocols/training-metrics.mjs";
export type TrainingMetric={id:string;label:string;value:number|null;unit:string;note:string};
export type TrainingScore={id:string;label:string;value:number;note:string};
export type TrainingResult={version:string;metrics:TrainingMetric[];scores:TrainingScore[];score:number|null;status:"rejected"|"partial"|"experimental";warnings:string[];reasonCodes?:string[];rankingEligible:false};
export type TrainingRecord={id:string;exerciseId:string;createdAt:string;result:TrainingResult};
const key=(user:string)=>"atleta10-training-results-v1:"+user;
export const TRAINING_CHANGED="atleta10-training-changed";
export function trainingHistory(user:string):TrainingRecord[]{try{const r=JSON.parse(localStorage.getItem(key(user))??"[]");return Array.isArray(r)?r.filter(x=>typeof x?.id==="string"&&typeof x?.exerciseId==="string"&&["training-metrics-0.1",VERSION].includes(x?.result?.version)&&x?.result?.rankingEligible===false&&Array.isArray(x.result.metrics)&&Array.isArray(x.result.warnings)).slice(0,100):[]}catch{return []}}
export function saveTraining(user:string,r:TrainingRecord){const rows=trainingHistory(user);localStorage.setItem(key(user),JSON.stringify([r,...rows.filter(x=>x.id!==r.id)].slice(0,100)));window.dispatchEvent(new Event(TRAINING_CHANGED))}
export function clearTraining(user:string){localStorage.removeItem(key(user));window.dispatchEvent(new Event(TRAINING_CHANGED))}
export function experimentalScores(rows:TrainingRecord[]){const best:Record<string,number>={};for(const a of rows){const s=a.result.score;if(a.result.version===VERSION&&a.result.status==="experimental"&&typeof s==="number"&&Number.isFinite(s)&&s>=0&&s<=200)best[a.exerciseId]=Math.max(best[a.exerciseId]??0,s)}return best}
