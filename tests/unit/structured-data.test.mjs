// Dados estruturados da página inicial: JSON válido, FAQ igual ao exibido, só a oferta
// gratuita e contagens iguais às do catálogo. Ver src/lib/structured-data.ts.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EXERCISES, GROUPS } from "../../src/lib/catalog.ts";
import { questions } from "../../src/lib/landing-faq.ts";
import { buildStructuredData, serializeJsonLd } from "../../src/lib/structured-data.ts";

const counts = { groups: GROUPS.length, exercises: EXERCISES.length };
const blocks = buildStructuredData("descrição", questions, counts);
const byType = Object.fromEntries(blocks.map(b => [b["@type"], b]));

test("gera Organization, SoftwareApplication e FAQPage serializáveis", () => {
  assert.deepEqual(Object.keys(byType).sort(), ["FAQPage", "Organization", "SoftwareApplication"]);
  for (const b of blocks) {
    assert.equal(b["@context"], "https://schema.org");
    assert.deepEqual(JSON.parse(serializeJsonLd(b)), b);
  }
});

test("o FAQPage repete exatamente as perguntas exibidas", () => {
  const faq = byType.FAQPage.mainEntity;
  assert.equal(faq.length, questions.length);
  faq.forEach((item, i) => {
    assert.equal(item.name, questions[i].question);
    assert.equal(item.acceptedAnswer.text, questions[i].answer);
  });
});

test("só a oferta gratuita é anunciada e as contagens batem com o catálogo", () => {
  const app = byType.SoftwareApplication;
  assert.deepEqual(app.offers, { "@type": "Offer", price: "0", priceCurrency: "BRL" });
  assert.equal(app.isAccessibleForFree, true);
  assert.ok(!("aggregateRating" in app) && !("review" in app), "sem avaliações");
  assert.ok(app.featureList[0].startsWith(`${GROUPS.length} trilhas e ${EXERCISES.length} exercícios`));
});

test("a serialização não deixa fechar a tag script", () => {
  const out = serializeJsonLd({ text: "</script><!--" });
  assert.ok(!out.includes("<"));
  assert.equal(JSON.parse(out).text, "</script><!--");
});

test("o llms.txt cita os números reais do catálogo", () => {
  const llms = readFileSync(new URL("../../public/llms.txt", import.meta.url), "utf8");
  assert.match(llms, new RegExp(`${EXERCISES.length} exercícios em ${GROUPS.length} trilhas`));
});
