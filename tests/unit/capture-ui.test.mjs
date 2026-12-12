import test from "node:test";
import assert from "node:assert/strict";
import { captureGuidance, pointInCamera, timestampCountdown } from "../../src/lib/capture-ui.mjs";

test("shows one corrective action, giving priority to blockers", () => {
  const checks = [{id:"centro",ok:false,hint:""}, {id:"pessoa",ok:false,hint:"Só o atleta"}, {id:"nivel",ok:false,hint:""}];
  assert.equal(captureGuidance(checks, false).text, "Deixe só uma pessoa no quadro");
  assert.equal(captureGuidance(checks.slice(0, 1), false).text, "Centralize seu corpo");
  assert.deepEqual(captureGuidance(checks.slice(0, 1), false).points, [23, 24]);
  assert.equal(captureGuidance([{id:"tamanho",ok:false,hint:"Afaste"}], false).text, "Afaste-se da câmera");
  assert.equal(captureGuidance([{id:"rede",ok:false,hint:""}], false, false, "rede").text, "Toque sobre a rede");
  assert.equal(captureGuidance([{id:"nivel",ok:null,hint:""}], true).tone, "ready");
});

test("maps touch coordinates to the visible, possibly mirrored camera frame", () => {
  assert.equal(pointInCamera(10, 300, 1200, 600, 800, 600, false), null);
  assert.deepEqual(pointInCamera(800, 150, 1200, 600, 800, 600, true), {x:.25,y:.25});
  assert.deepEqual(pointInCamera(800, 150, 1200, 600, 800, 600, false), {x:.75,y:.25});
});

test("countdown shows all three seconds and uses a monotonic deadline", () => {
  for (const [now, expected] of [[120,3],[1119,3],[1120,2],[2120,1],[3120,0],[3400,0]]) {
    assert.equal(timestampCountdown(3120, now), expected);
  }
});
