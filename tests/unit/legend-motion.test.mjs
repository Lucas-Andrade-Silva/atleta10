// Testes da animação das lendas: cada personagem tem uma assinatura única, um ritmo calmo e uma
// animação que sempre volta à pose padrão, e toda trilha tem a sua lenda.
import test from "node:test";
import assert from "node:assert/strict";
import { GROUPS } from "../../src/lib/catalog.ts";
import { LEGENDS } from "../../src/lib/legends.ts";
import { motionCss, signatureKey, signatureOf } from "../../src/lib/legend-motion.ts";

test("cada personagem tem assinatura de movimento única", () => {
  const keys = GROUPS.map((_, i) => signatureKey(signatureOf(i)));
  assert.equal(new Set(keys).size, GROUPS.length);
});

test("a dupla boca + olho nunca se repete e as duas bocas são diferentes", () => {
  const pairs = GROUPS.map((_, i) => { const s = signatureOf(i); return s.mouthA + "|" + s.eye; });
  assert.equal(new Set(pairs).size, GROUPS.length);
  GROUPS.forEach((_, i) => { const s = signatureOf(i); assert.notEqual(s.mouthA, s.mouthB); });
});

test("ritmo vivo, mas sem agitação: ciclos de 5 a 7,5 s", () => {
  GROUPS.forEach((_, i) => { const s = signatureOf(i); assert.ok(s.d >= 5 && s.d <= 7.5, `${i}: ${s.d}`); assert.ok(s.phase <= 0 && s.phase > -s.d); });
});

test("o CSS de cada personagem é único e termina em pose padrão", () => {
  const css = GROUPS.map((_, i) => motionCss(i));
  assert.equal(new Set(css).size, GROUPS.length);
  css.forEach((c, i) => {
    for (const m of c.matchAll(/@keyframes (\S+) \{ ([^@]*?) \}(?=\s*(@|\.|$))/g)) {
      const stops = m[2];
      assert.match(stops, /^0%/, `${i} ${m[1]} sem 0%`);
      // a pose do 0% tem de ser a mesma do fim (100% explícito ou implícito)
      const first = stops.match(/^0%(?:,\s*[\d.]+%)* \{([^}]*)\}/)[1].trim();
      const end = stops.match(/(?:^|\s)(?:[\d.]+%,\s*)*100% \{([^}]*)\}/);
      if (end) assert.equal(end[1].trim(), first, `${i} ${m[1]} não volta ao padrão`);
    }
  });
});

test("toda trilha tem lenda com história e marca", () => {
  GROUPS.forEach(g => { const l = LEGENDS[g.id]; assert.ok(l && l.nickname && l.story.length > 20 && l.feat, g.id); });
});
