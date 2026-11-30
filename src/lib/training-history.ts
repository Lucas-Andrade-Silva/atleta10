import {VERSION} from "@/engine/protocols/training-metrics.mjs";
export type TrainingMetric={id:string;label:string;value:number;unit:string;note:string};
export type TrainingScore={id:string;label:string;value:number;note:string};
export type TrainingResult={version:string;metrics:TrainingMetric[];scores:TrainingScore[];score:number|null;status:string;warnings:string[];rankingEligible:false};
export type TrainingRecord={id:string;exerciseId:string;createdAt:string;result:TrainingResult};
const key=(user:string)=>"atleta10-training-results-v1:"+user;
export function trainingHistory(user:string):TrainingRecord[]{try{const r=JSON.parse(localStorage.getItem(key(user))??"[]");return Array.isArray(r)?r.filter(x=>typeof x?.id==="string"&&typeof x?.exerciseId==="string"&&x?.result?.version===VERSION&&x?.result?.rankingEligible===false&&Array.isArray(x.result.metrics)).slice(0,100):[]}catch{return []}}
export function saveTraining(user:string,r:TrainingRecord){const rows=trainingHistory(user);if(rows.some(x=>x.id===r.id))return;localStorage.setItem(key(user),JSON.stringify([r,...rows].slice(0,100)))}
export function clearTraining(user:string){localStorage.removeItem(key(user))}
