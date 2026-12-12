import type { MetadataRoute } from "next";

// Páginas públicas com conteúdo próprio, abertas sem conta. /bem-vindo só redireciona,
// /entrar é login e /onboarding é um formulário montado no navegador: ficam fora.
const SITE = "https://atleta10-app.vercel.app";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/trilhas", "/download"].map(path => ({
    url: `${SITE}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.6,
  }));
}
