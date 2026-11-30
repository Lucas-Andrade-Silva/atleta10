// Splits a recorded PoseFrame ring into runs of continuous single-athlete
// presence and evaluates each as a jump candidate. The protocol needs exactly
// one jump inside a <12 s window; a free-form recording can contain walk-aways
// (athleteCount 0) or several attempts, so the best-scoring run wins.
import {evaluateJump} from "./jump.mjs";

export function presenceRuns(frames,maxGapMs=150){
 const runs=[];let cur=[];
 for(const f of frames){
  const gapOk=!cur.length||f.timestampMs-cur[cur.length-1].timestampMs<=maxGapMs;
  if(f&&f.athleteCount===1&&gapOk)cur.push(f);
  else{if(cur.length)runs.push(cur);cur=f&&f.athleteCount===1?[f]:[]}
 }
 if(cur.length)runs.push(cur);
 return runs;
}

export function measureJump(frames,sport,options={}){
 const runs=presenceRuns(frames).filter(r=>r.length>=10&&r[r.length-1].timestampMs-r[0].timestampMs>=500);
 // No valid presence run: evaluate everything anyway — the rejection flags
 // (NO_JUMP, INVALID_SEQUENCE...) explain what went wrong to the athlete.
 if(!runs.length)return {measurement:evaluateJump(frames,sport,options),run:null};
 let best=null;
 for(const run of runs){
  const m=evaluateJump(run,sport,options);
  if(m.status!=="rejected"&&(!best||best.measurement.status==="rejected"||(m.value??0)>(best.measurement.value??0)))best={measurement:m,run};
 }
 if(best)return best;
 // Every run rejected: report the longest run's verdict — most informative flags.
 const longest=runs.reduce((a,b)=>b.length>a.length?b:a,runs[0]);
 return {measurement:evaluateJump(longest,sport,options),run:longest};
}
