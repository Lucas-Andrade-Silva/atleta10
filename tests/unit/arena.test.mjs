import test from "node:test";import assert from "node:assert/strict";import {simulateDuel} from "../../src/engine/replay/arena.mjs";
test("volleyball and basketball synthetic results are recomputed",()=>{for(const sport of ["volleyball","basketball"]){const r=simulateDuel(sport);assert.equal(r.synthetic,true);assert.equal(r.outcome,"win");assert.equal(r.virtualReward,45);assert.ok(r.you.value>r.other.value)}});
test("invalid attempt never rewards",()=>{const r=simulateDuel("volleyball",true);assert.equal(r.outcome,"invalid");assert.equal(r.virtualReward,0);assert.equal(r.you.value,null)});
test("reject unsupported scenarios",()=>{assert.throws(()=>simulateDuel("tennis"));assert.throws(()=>simulateDuel("basketball",true));assert.throws(()=>simulateDuel("volleyball","true"))});
