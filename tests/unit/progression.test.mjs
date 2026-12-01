// Testes da progressão de níveis: trilhas sem buracos, liberação pela nota no nível anterior,
// missão do dia só com exercícios liberados e a migration do banco igual ao catálogo do app.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  EXERCISES, GROUPS, SKILLS, bestScores, dailyMission, exercisesOf, isUnlocked, prerequisiteOf,
} from "../../src/lib/catalog.ts";

test("cada trilha tem níveis 1..n sem buracos e só um nível 1", () => {
  for (const g of GROUPS) {
    const levels = exercisesOf(g.id).map(e => e.level);
    assert.ok(levels.length >= 3, `${g.id} tem poucos níveis`);
    assert.deepEqual(levels, levels.map((_, i) => i + 1), g.id);
  }
});

test("ids únicos e exercícios antigos preservados", () => {
  assert.equal(new Set(EXERCISES.map(e => e.id)).size, EXERCISES.length);
  for (const id of ["v-bloqueio", "v-toque", "v-manchete", "v-saque", "b-drible-alternado", "b-lance-livre", "b-bandeja"])
    assert.ok(EXERCISES.some(e => e.id === id), id);
});

test("toda habilidade usada tem rótulo no perfil", () => {
  for (const e of EXERCISES) assert.ok(SKILLS[e.sport].some(s => s.id === e.skill), `${e.id}: ${e.skill}`);
});

test("nível 1 sempre liberado; seguinte exige a nota no anterior", () => {
  const [n1, n2, n3] = exercisesOf("v-toque");
  assert.equal(isUnlocked(n1, {}), true);
  assert.equal(isUnlocked(n2, {}), false);
  assert.equal(prerequisiteOf(n2).id, n1.id);
  assert.equal(isUnlocked(n2, { [n1.id]: n1.unlockScore - 1 }), false);
  assert.equal(isUnlocked(n2, { [n1.id]: n1.unlockScore }), true);
  assert.equal(isUnlocked(n3, { [n1.id]: 100 }), false, "pular nível não pode");
});

test("melhor nota vale para sempre", () => {
  const best = bestScores([
    { exercise_id: "v-toque-parede", score: 75 },
    { exercise_id: "v-toque-parede", score: "12" },
  ]);
  assert.equal(best["v-toque-parede"], 75);
});

test("missão do dia só sorteia exercício liberado e com nota", () => {
  for (let d = 1; d <= 60; d++) {
    const date = new Date(Date.UTC(2026, 10, d % 28 + 1));
    for (const choice of ["volleyball", "basketball", "both"]) {
      const m = dailyMission("user-" + d, choice, d % 2 ? "small" : "large", "skills", {}, date);
      assert.equal(m.level, 1, `${m.id} não é nível 1`);
      assert.notEqual(m.needs, "guided");
    }
  }
});

test("migration de progressão bate com o catálogo", () => {
  const sql = readFileSync(new URL("../../supabase/migrations/20261129120000_atleta10_progressao.sql", import.meta.url), "utf8");
  for (const e of EXERCISES) {
    const prev = prerequisiteOf(e);
    const row = prev ? `('${e.id}', '${prev.id}', ${prev.unlockScore})` : `('${e.id}', null, null)`;
    assert.ok(sql.includes(row), `linha ausente ou desatualizada: ${row} (rode scripts/gen-progression-sql.mjs)`);
  }
});
