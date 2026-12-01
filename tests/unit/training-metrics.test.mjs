import test from "node:test";import assert from "node:assert/strict";import {analyzeTraining} from "../../src/engine/protocols/training-metrics.mjs";import {makeJumpFrames} from "../../src/engine/protocols/jump.mjs";
const ex=(id,needs="pose",motion="jump")=>({id,sport:"volleyball",needs,motion});
test("jump uses real protocol with separate experimental score and visible metric",()=>{const r=analyzeTraining(ex("v-salto-parado"),makeJumpFrames({durationMs:500,fps:30}));assert.equal(r.score,61);assert.equal(r.status,"experimental");assert.equal(r.rankingEligible,false);assert.ok(r.metrics.some(m=>m.id==="jumpHeight"&&m.value===30.7));assert.ok(r.metrics.some(m=>m.id==="kneeMin"))});
test("bad frames do not get a jump score",()=>{for(const invalid of ["feet-cut","no-jump","multiple","camera-drift","low-confidence"]){const r=analyzeTraining(ex("v-salto-parado"),makeJumpFrames({invalid}));assert.equal(r.score,null,invalid)}});
test("ball detections are evidence not made baskets; incomplete analysis cannot score",()=>{const frames=makeJumpFrames({durationMs:500});const r=analyzeTraining(ex("b-perto","target","shot"),frames,Array.from({length:8},(_,i)=>({ball:{x:.3,y:.2+i*.03}})));assert.equal(r.score,null);assert.ok(r.metrics.some(m=>m.id==="ballCoverage"&&m.value===100));assert.equal(analyzeTraining(ex("v-salto-parado"),frames,[],{incomplete:true}).score,null)});

test("a long clip with one full standing jump is analyzed rather than rejected for duration",()=>{const jump=makeJumpFrames({durationMs:500,fps:30});const first=jump[0],last=jump.at(-1);const padded=[...Array.from({length:450},(_,i)=>({...first,timestampMs:i*1000/30})),...jump.map(f=>({...f,timestampMs:f.timestampMs+15000})),...Array.from({length:450},(_,i)=>({...last,timestampMs:last.timestampMs+15000+(i+1)*1000/30}))];const r=analyzeTraining(ex("v-salto-parado"),padded);assert.ok(r.metrics.some(m=>m.id==="duration"&&m.value>30));assert.ok(r.score!==null,"single jump should be located in normal-length recording")});

test("isolated lost foot point and athlete entering outside jump no longer discard valid event",()=>{const frames=makeJumpFrames({durationMs:500,fps:30});delete frames[13].landmarks.left_heel;const padded=[...Array.from({length:50},(_,i)=>({...frames[0],athleteCount:0,landmarks:{},timestampMs:i*1000/30})),...frames.map(f=>({...f,timestampMs:f.timestampMs+1700}))];const r=analyzeTraining(ex("v-salto-parado"),padded);assert.ok(r.score!==null,JSON.stringify(r.warnings));assert.ok(r.metrics.some(m=>m.id==="footCoverage"));});
test("fully missing feet still cannot invent height",()=>{const r=analyzeTraining(ex("v-salto-parado"),makeJumpFrames({invalid:"feet-cut"}));assert.equal(r.score,null);assert.ok(r.metrics.some(m=>m.id==="footCoverage"&&m.value===0))});

import {lateralPassages,validCourse} from "../../src/engine/protocols/lateral.mjs";
import {protocolFor} from "../../src/engine/protocols/training-protocol.mjs";
const course={a:.2,b:.8};
function trajectory(zones){return zones.flatMap((x,i)=>Array.from({length:5},(_,j)=>({x,t:(i*5+j)*34,gap:false})))}
test("lateral zones: stationary, one crossing, one round trip and five round trips",()=>{
 for(const [seq,crossings,cycles] of [[[.2],0,0],[[.2,.8],1,0],[[.2,.8,.2],2,1],[[.2,.8,.2,.8,.2,.8,.2,.8,.2,.8,.2],10,5]]){
 const r=lateralPassages(trajectory(seq),course);assert.equal(r.traversals,crossings);assert.equal(r.cycles,cycles)}
});
test("lateral unavailable without calibration or arrival; gaps do not connect cycles",()=>{
 assert.equal(validCourse({a:.2,b:.25}),false);assert.equal(lateralPassages(trajectory([.2,.8]),null).cycles,null);
 assert.equal(lateralPassages(trajectory([.45,.5,.48]),course).cycles,null);
 const a=trajectory([.2,.8]),b=trajectory([.2]).map(r=>({...r,t:r.t+1000}));assert.equal(lateralPassages([...a,null,...b],course).cycles,0);
 assert.equal(lateralPassages(trajectory([.2,.21,.19,.22]),course).cycles,0);
});
test("protocol windows and unavailable lateral metric are explicit",()=>{
 assert.equal(protocolFor("b-deslize").durationSeconds,20);assert.equal(protocolFor("b-perto").scorable,false);
 const frames=makeJumpFrames({durationMs:500,fps:30});
 const r=analyzeTraining(ex("b-deslize"),frames);assert.equal(r.score,null);assert.ok(r.reasonCodes.includes("UNCALIBRATED_COURSE")||r.status==="rejected");
 if(r.status!=="rejected")assert.equal(r.metrics.find(m=>m.id==="traversals").value,null);
});

function lateralFrames(seconds, positions){
 const base=makeJumpFrames({invalid:"no-jump",fps:30})[0];
 return Array.from({length:seconds*30+1},(_,i)=>{
 const t=i/30,slot=Math.min(positions.length-1,Math.floor(t/2)),x=positions[slot];
 return {...base,timestampMs:i*1000/30,landmarks:Object.fromEntries(Object.entries(base.landmarks).map(([k,v])=>[k,{...v,x:v.x+x-.5}]))};
 });
}
test("20 s lateral recording scores one cycle, 8 s remains partial",()=>{
 const e=ex("b-deslize","pose","lateral");
 const r=analyzeTraining(e,lateralFrames(20,[.2,.8,.2]),[],{course});
 assert.equal(r.status,"experimental");assert.equal(r.score,20);assert.equal(r.metrics.find(m=>m.id==="traversals").value,1);
 const short=analyzeTraining(e,lateralFrames(8,[.2,.8,.2]),[],{course});assert.equal(short.score,null);assert.ok(short.reasonCodes.includes("INSUFFICIENT_DURATION"));assert.equal(short.metrics.find(m=>m.id==="traversals").value,1);
});
test("a valid stationary start receives zero, while mid-course or gaps cannot receive a score",()=>{
 const e=ex("b-deslize","pose","lateral");
 assert.equal(analyzeTraining(e,lateralFrames(20,[.2]),[],{course}).score,0);
 assert.equal(analyzeTraining(e,lateralFrames(20,[.5,.8,.2]),[],{course}).score,null);
 const frames=lateralFrames(20,[.2,.8,.2]);frames[100]={...frames[100],athleteCount:0,landmarks:{}};
 const r=analyzeTraining(e,frames,[],{course});assert.equal(r.score,null);assert.ok(r.reasonCodes.includes("TRACKING_GAP"));
});
