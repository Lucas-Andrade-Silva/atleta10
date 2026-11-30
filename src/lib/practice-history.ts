import {validPracticeRecord} from "@/engine/protocols/activity-score.mjs";
export type PracticeRecord={id:string;exerciseId:string;createdAt:string;score:number;heightCm:number;flightMs:number|null;fps:number|null;scoreVersion:string;algorithmVersion:string;rankingEligible:false;source:"authorized_capture"};
const key=(user:string)=>"atleta10-practice-v1:"+user;
export function readPractice(user:string):PracticeRecord[]{try{const raw:unknown=JSON.parse(localStorage.getItem(key(user))??"[]");return Array.isArray(raw)?raw.filter(validPracticeRecord).slice(0,200):[]}catch{return []}}
export function savePractice(user:string,record:PracticeRecord){if(!validPracticeRecord(record))throw Error("INVALID_PRACTICE");const list=readPractice(user);if(list.some(r=>r.id===record.id))return;localStorage.setItem(key(user),JSON.stringify([record,...list].slice(0,200)))}
export function clearPractice(user:string){localStorage.removeItem(key(user))}
