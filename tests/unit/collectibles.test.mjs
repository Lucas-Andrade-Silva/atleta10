import test from "node:test";
import assert from "node:assert/strict";
import { collectiblesOf, collectionProgress, COLLECTION_META } from "../../src/lib/collectibles.ts";

test("collectiblesOf tolera ausência e formato inesperado", () => {
  assert.deepEqual(collectiblesOf({}), { owned: [], equipped: null });
  assert.deepEqual(collectiblesOf({ collectibles: null }), { owned: [], equipped: null });
  assert.deepEqual(collectiblesOf({ collectibles: "lixo" }), { owned: [], equipped: null });
  assert.deepEqual(collectiblesOf({ collectibles: { owned: ["a", 5, "b"], equipped: 9 } }), { owned: ["a", "b"], equipped: null });
});

test("collectionProgress conta itens possuídos", () => {
  const items = [{ id: "a" }, { id: "b" }, { id: "c" }];
  assert.deepEqual(collectionProgress(items, ["a", "x"]), { have: 1, total: 3 });
  assert.deepEqual(collectionProgress(items, []), { have: 0, total: 3 });
});

test("toda coleção do catálogo tem metadados", () => {
  for (const k of ["pins-quadra", "camisas", "tenis"]) assert.ok(COLLECTION_META[k]?.title);
});
