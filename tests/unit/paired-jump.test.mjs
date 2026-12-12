import test from "node:test";
import assert from "node:assert/strict";
import {compareAttempts} from "../../benchmarks/paired-jump.mjs";
import {makeJumpFrames} from "../../src/engine/protocols/jump.mjs";
import {analyzeTraining} from "../../src/engine/protocols/training-metrics.mjs";

// Dados simulados para testar o relatório. Não são medições de atletas.
const ex={id:"v-salto-parado",sport:"volleyball",needs:"pose",motion:"jump"};
const sample=(id,referenceCm,frames=makeJumpFrames({durationMs:500,fps:30}))=>({
 id,referenceCm,diagnosis:{exercise:ex.id,...analyzeTraining(ex,frames)}
});
test("compara altura em cm, mantém recusas no total e não inventa erro zero",()=>{
 const rejected=sample("C",30,[]);
 const report=compareAttempts([sample("A",28.7),sample("B",31.7),rejected]);
 assert.deepEqual(report,{attempts:3,paired:2,withoutScore:1,maeCm:1.5,biasCm:.5});
 assert.equal(compareAttempts([rejected]).maeCm,null);
});
test("recusa referências ausentes, duplicatas e diagnósticos de outro protocolo",()=>{
 const a=sample("A",30);
 assert.throws(()=>compareAttempts([a,a]),/repetido/);
 assert.throws(()=>compareAttempts([sample("B",null)]),/Referência/);
 a.diagnosis.exercise="b-rebote";
 assert.throws(()=>compareAttempts([a]),/salto parado/);
});
