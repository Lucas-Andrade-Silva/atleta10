export const PACKAGE_ID = "br.com.atleta10.app";
export const RELEASES = "https://github.com/Lucas-Andrade-Silva/atleta10/releases";
export function assetLinks(raw = "") {
  const fingerprints = [...new Set(raw.split(",").map(value => value.trim().toUpperCase()).filter(Boolean))];
  if (!fingerprints.length || fingerprints.some(value => !/^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(value))) return [];
  return [{ relation: ["delegate_permission/common.handle_all_urls"], target: {
    namespace: "android_app", package_name: PACKAGE_ID, sha256_cert_fingerprints: fingerprints
  }}];
}
export function apkUrl(version = "") {
  return /^\d+\.\d+\.\d+$/.test(version) ? RELEASES + "/download/android-v" + version + "/atleta10.apk" : null;
}
