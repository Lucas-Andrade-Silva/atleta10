// Guarda das frases públicas: o site e o Rafael do site não podem prometer o que o código
// ainda não faz. Hoje nenhum exercício concede moedas e o duelo 1X1 não tem adversário real
// (decisão D01 em .engineering/DECISIONS.md e contrato de mensagem em .engineering/CONTRACTS.md).
// Se algum desses recursos passar a existir no código, este teste muda junto com o texto.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { EXERCISES, GROUPS } from "../../src/lib/catalog.ts";

const root = new URL("../../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");

// Arquivos com o texto público da página inicial, dos planos e do chat do Rafael.
const siteDir = "src/components/site/";
const PUBLIC_FILES = [
  "src/app/page.tsx",
  "src/app/layout.tsx",
  "src/lib/rafael-knowledge.mjs",
  "src/lib/landing-faq.ts",
  "public/llms.txt",
  ...readdirSync(new URL(siteDir, root)).filter(f => f.endsWith(".tsx")).map(f => siteDir + f),
];

// Frases que descrevem como ativos recursos que ainda não existem no código.
const FORBIDDEN = [
  "ganhe moedas",
  "ganha moedas",
  "ganhar moedas",
  "bônus de moedas",
  "vale moedas",
  "moedas de atividades oficiais",
  "desafie",
  "desafia",
];

// As listas keys do Rafael guardam palavras que o usuário pode digitar, como "desafiar", e
// não texto exibido; por isso ficam fora da conferência.
const shownText = file => read(file).split("\n").filter(line => !/^\s*keys\s*:/.test(line)).join("\n").toLowerCase();

test("o texto público não promete moedas ganhas nem duelo funcionando", () => {
  const found = [];
  for (const file of PUBLIC_FILES) {
    const text = shownText(file);
    for (const phrase of FORBIDDEN) if (text.includes(phrase)) found.push(`${file}: "${phrase}"`);
  }
  assert.deepEqual(found, [], "frases fora do contrato:\n" + found.join("\n"));
});

test("os números do catálogo citados no site batem com o código", () => {
  assert.equal(EXERCISES.length, 106);
  assert.equal(GROUPS.length, 22);
  for (const file of ["src/app/layout.tsx", "README.md"]) {
    const text = read(file);
    assert.match(text, /106 exercícios/, `${file} deveria citar 106 exercícios`);
    assert.match(text, /22 trilhas/, `${file} deveria citar 22 trilhas`);
  }
});
