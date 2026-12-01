// Two user-marked *hip arrival zones*, in normalized image coordinates.
// This estimates passages, not physical distances or hand-to-line contact.
export function validCourse(course) {
 return !!course && Number.isFinite(course.a) && Number.isFinite(course.b) &&
 course.a>=0 && course.a<=1 && course.b>=0 && course.b<=1 && Math.abs(course.a-course.b)>=.12;
}
export function lateralPassages(rows, course) {
 if(!validCourse(course)) return {traversals:null,cycles:null,observed:false,startObserved:false};
 const left=Math.min(course.a,course.b),right=Math.max(course.a,course.b);
 const tolerance=Math.min(.035,(right-left)*.15);
 let previous=null,pending=0,traversals=0,cycles=0,observed=false,lastTime=null,zoneCandidate=null,zoneSince=0,startObserved=false;
 const firstTime=rows.find(r=>r&&Number.isFinite(r.t))?.t;
 function reset(){previous=null;pending=0;lastTime=null;zoneCandidate=null}
 for(const r of rows){
  if(!r||!Number.isFinite(r.x)||!Number.isFinite(r.t)||r.gap){reset();if(!r||!Number.isFinite(r.x)||!Number.isFinite(r.t))continue}
  if(lastTime!==null&&(r.t<=lastTime||r.t-lastTime>250))reset();
  lastTime=r.t;
  const zone=r.x<=left+tolerance?"A":r.x>=right-tolerance?"B":null;
  if(!zone){zoneCandidate=null;continue}
  if(zone!==zoneCandidate){zoneCandidate=zone;zoneSince=r.t;continue}
  // Require a short, observed dwell to avoid jitter or a single noisy landmark.
  if(r.t-zoneSince<65)continue;
  observed=true;
  if(firstTime!==undefined&&r.t-firstTime<=800)startObserved=true;
  if(previous===null){previous=zone;continue}
  if(previous!==zone){traversals++;pending++;previous=zone;if(pending===2){cycles++;pending=0}}
 }
 return {traversals:observed?traversals:null,cycles:observed?cycles:null,observed,startObserved};
}
