import {evaluateFixture} from "./synthetic.mjs";
export function simulateDuel(sport,invalid=false){
 if(!["volleyball","basketball"].includes(sport)||typeof invalid!=="boolean"||(invalid&&sport!=="volleyball"))throw Error("INVALID_SCENARIO");
 const you=evaluateFixture(invalid?"feet-cut":sport==="volleyball"?"block-next":"rebound-next");
 const other=evaluateFixture(sport==="volleyball"?"block-base":"rebound-base");
 const valid=you.status==="accepted"&&other.status==="accepted"&&Number.isFinite(you.value)&&Number.isFinite(other.value);
 const outcome=!valid?"invalid":you.value>other.value?"win":you.value===other.value?"draw":"loss";
 return {you,other,outcome,virtualReward:valid?(outcome==="win"?45:15):0,synthetic:true};
}
