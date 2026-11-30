// Elo policy for a future verified competition only. Synthetic rooms never call it.
export function ratingChange(a,b,outcome,k=24){
 if(![a,b,k].every(Number.isFinite)||a<0||b<0||k<=0||![0,.5,1].includes(outcome))throw Error("INVALID_RATING");
 const expected=1/(1+10**((b-a)/400));const proposed=Math.round(k*(outcome-expected));
 const delta=Math.min(b,Math.max(-a,proposed));return {a:a+delta,b:b-delta,delta};
}
