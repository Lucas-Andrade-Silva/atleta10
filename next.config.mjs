// CSP em modo Report-Only (T08): observa violações sem bloquear mídia, voz ou
// MediaPipe. Hosts: YouTube (youtube-clip.tsx, clips.ts), MediaPipe
// (mediapipe-adapter.ts), Supabase, ElevenLabs (eleven-config.mjs). A voz OpenAI
// usa /api/voice/session (mesma origem) + WebRTC, fora do escopo do connect-src.
// O Supabase entra pelo endereço exato do projeto, lido no build; sem a variável,
// cai no domínio geral do Supabase para não quebrar o build local.
const supabaseHost = (() => {
  try { return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").host; } catch { return "*.supabase.co"; }
})();
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net https://www.youtube.com https://s.ytimg.com",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://i.ytimg.com https://${supabaseHost}`,
  "media-src 'self' blob: data:",
  "font-src 'self' data:",
  `connect-src 'self' https://${supabaseHost} wss://${supabaseHost} https://cdn.jsdelivr.net https://storage.googleapis.com wss://api.elevenlabs.io`,
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join("; ");
const config = {
  poweredByHeader: false,
  async headers() {
    return [{source:"/:path*",headers:[
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
      {key:"Permissions-Policy",value:"camera=(self), microphone=(self), geolocation=()"},
      {key:"X-Frame-Options",value:"DENY"},
      {key:"Content-Security-Policy-Report-Only",value:csp}
    ]}, {source:"/sw.js",headers:[{key:"Cache-Control",value:"no-cache, no-store, must-revalidate"}]}];
  }
};
export default config;
