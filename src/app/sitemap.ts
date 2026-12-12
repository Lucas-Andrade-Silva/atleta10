import type { MetadataRoute } from "next";

// Páginas públicas, abertas sem conta.
const SITE = "https://atleta10.vercel.app";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/bem-vindo", "/onboarding", "/entrar", "/download"].map(path => ({
    url: `${SITE}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.6,
  }));
}
