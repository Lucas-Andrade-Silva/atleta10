import test from "node:test";
import assert from "node:assert/strict";
import {presenceRuns,measureJump} from "../../src/engine/protocols/segment.mjs";
import {makeJumpFrames} from "../../src/engine/protocols/jump.mjs";
const opts={source:"authorized_capture",normalizedUnitsPerMeter:.42};

const empty=t=>({timestampMs:t,width:280,height:210,athleteCount:0,landmarks:{}});

test("single jump run measures",()=>{
 const r=measureJump(makeJumpFrames(),"volleyball",opts);
 assert.equal(r.measurement.status,"experimental");
 assert.ok(r.measurement.value>0);
});

test("walk-away after the jump does not kill the measurement",()=>{
 const frames=[...makeJumpFrames(),empty(20000),empty(20033),empty(20066)];
 const r=measureJump(frames,"volleyball",opts);
 assert.equal(r.measurement.status,"experimental");
 assert.ok(r.measurement.value>0);
});

test("two attempts: the higher measured run wins",()=>{
 const low=makeJumpFrames({durationMs:300});
 const high=makeJumpFrames({durationMs:600}).map(f=>({...f,timestampMs:f.timestampMs+30000}));
 const r=measureJump([...low,empty(20000),...high],"volleyball",opts);
 assert.equal(r.measurement.status,"experimental");
 assert.ok(r.measurement.value>30);
});

test("no presence run still returns informative rejection",()=>{
 const frames=[empty(0),empty(33),empty(66)];
 const r=measureJump(frames,"volleyball",opts);
 assert.equal(r.measurement.status,"rejected");
 assert.ok(r.measurement.qualityFlags.length>0);
});

test("presenceRuns splits on athlete loss and big gaps",()=>{
 const frames=[...makeJumpFrames().slice(0,10),empty(1000),...makeJumpFrames().slice(0,10).map(f=>({...f,timestampMs:f.timestampMs+5000}))];
 const runs=presenceRuns(frames);
 assert.equal(runs.length,2);
});
