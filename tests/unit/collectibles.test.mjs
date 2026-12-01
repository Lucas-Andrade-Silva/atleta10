// Testes das funções de colecionáveis: leitura segura do perfil, progresso de cada coleção,
// preço do pacote surpresa, agrupamento por série e raridade pelo preço.
import test from "node:test";
import assert from "node:assert/strict";
import { collectiblesOf, collectionProgress, COLLECTION_META, packPriceOf, seriesGroups, rarityOf } from "../../src/lib/collectibles.ts";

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

test("packPriceOf é o mais barato não possuído", () => {
  const items = [{ id: "a", price_coins: 300 }, { id: "b", price_coins: 100 }, { id: "c", price_coins: 500 }];
  assert.equal(packPriceOf(items, []), 100);
  assert.equal(packPriceOf(items, ["b"]), 300);
  assert.equal(packPriceOf(items, ["a", "b", "c"]), null);
});

test("seriesGroups agrupa preservando a ordem", () => {
  const items = [
    { id: "a", series: "X" }, { id: "b", series: "Y" }, { id: "c", series: "X" }, { id: "d" },
  ];
  const g = seriesGroups(items);
  assert.deepEqual(g.map(([k]) => k), ["X", "Y", ""]);
  assert.deepEqual(g[0][1].map(i => i.id), ["a", "c"]);
});

test("rarityOf segue as faixas de preço", () => {
  assert.equal(rarityOf(100).label, "Comum");
  assert.equal(rarityOf(450).label, "Raro");
  assert.equal(rarityOf(2000).label, "Exclusivo");
});
