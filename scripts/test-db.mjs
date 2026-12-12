// Roda as suítes de banco de tests/database/ na mesma ordem do workflow database-qa.yml,
// contra um PostgreSQL 17 descartável, nunca o banco de produção. Uso:
//   DATABASE_URL=postgres://usuario:senha@localhost:5432/postgres npm run test:db
// Cada suíte ganha um banco novo, apagado no fim. Os testes criam os papéis anon,
// authenticated e service_role no servidor, se ainda não existirem. Exige psql no PATH.
import { spawnSync } from "node:child_process";

const base = process.env.DATABASE_URL;
if (!base) {
  console.error("Defina DATABASE_URL apontando para um PostgreSQL descartável.");
  process.exit(2);
}
const urlFor = db => { const u = new URL(base); u.pathname = "/" + db; return u.toString(); };

function psql(target, args) {
  const r = spawnSync("psql", [target, "-v", "ON_ERROR_STOP=1", "-q", ...args], { stdio: "inherit" });
  if (r.error) { console.error("psql não foi encontrado no PATH."); process.exit(2); }
  return r.status === 0;
}

// Mesma sequência do .github/workflows/database-qa.yml.
const suites = [
  ["demo", ["tests/database/demo-schema.sql", "tests/database/demo-hardening.sql"]],
  ["app_v2", ["tests/database/app-v2.sql"]],
  ["progressao", ["tests/database/progressao.sql", "supabase/migrations/20261129130000_atleta10_rename.sql"]],
  ["collectibles", ["tests/database/collectibles.sql", "tests/database/voice-quota.sql"]],
];

const run = Date.now().toString(36);
let failed = 0;
for (const [name, files] of suites) {
  const db = `atleta10_test_${name}_${run}`;
  if (!psql(base, ["-c", `create database ${db}`])) { failed++; continue; }
  let ok = true;
  for (const file of files) if (ok && !psql(urlFor(db), ["-f", file])) ok = false;
  psql(base, ["-c", `drop database if exists ${db}`]);
  console.log(`${ok ? "ok" : "FALHOU"}: ${name}`);
  if (!ok) failed++;
}
process.exit(failed ? 1 : 0);
