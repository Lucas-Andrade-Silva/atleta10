import { readFileSync } from "node:fs";
import { PACKAGE_ID } from "../src/lib/android-distribution.mjs";
const [linksPath, certificatePath] = process.argv.slice(2);
const links = JSON.parse(readFileSync(linksPath, "utf8"));
const cert = readFileSync(certificatePath, "utf8").match(/Signer #1 certificate SHA-256 digest:\s*([0-9a-f:]+)/i)?.[1]?.replaceAll(":", "").toUpperCase();
if (!cert || cert.length !== 64 || !Array.isArray(links) || !links.some(link =>
  link.relation?.includes("delegate_permission/common.handle_all_urls") &&
  link.target?.namespace === "android_app" && link.target.package_name === PACKAGE_ID &&
  link.target.sha256_cert_fingerprints?.some(value => value.replaceAll(":", "").toUpperCase() === cert)
)) throw new Error("Certificado do APK não está autorizado no domínio de produção.");
console.log("Digital Asset Links confere com o certificado do APK.");
