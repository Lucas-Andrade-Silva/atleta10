import { assetLinks } from "@/lib/android-distribution.mjs";
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(assetLinks(process.env.ANDROID_CERT_SHA256), {
    headers: { "Cache-Control": "no-store" }
  });
}
