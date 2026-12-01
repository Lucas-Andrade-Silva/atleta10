import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assetLinks, apkUrl, PACKAGE_ID } from "../../src/lib/android-distribution.mjs";
const fingerprint = Array(32).fill("ab").join(":");
test("asset links não concede associação sem certificado válido", () => {
  assert.deepEqual(assetLinks(), []);
  assert.deepEqual(assetLinks(fingerprint + ",invalid"), []);
});
test("asset links normaliza e deduplica certificados", () => {
  const [statement] = assetLinks(fingerprint + "," + fingerprint.toUpperCase());
  assert.equal(statement.target.package_name, PACKAGE_ID);
  assert.deepEqual(statement.target.sha256_cert_fingerprints, [fingerprint.toUpperCase()]);
});
test("link APK exige versão publicada no formato esperado", () => {
  assert.equal(apkUrl(""), null);
  assert.equal(apkUrl("../foo"), null);
  assert.match(apkUrl("1.0.0"), /android-v1\.0\.0\/atleta10\.apk$/);
});
test("identidade Android coincide com a associação e o domínio", () => {
  const manifest = JSON.parse(readFileSync(new URL("../../android/twa-manifest.json", import.meta.url)));
  assert.equal(manifest.packageId, PACKAGE_ID);
  assert.equal(manifest.minSdkVersion, 24, "androidbrowserhelper 2.8.0 exige API 24");
  assert.equal(manifest.host, "atleta10.vercel.app");
  assert.equal(manifest.webManifestUrl, "https://" + manifest.host + "/manifest.webmanifest");
});
