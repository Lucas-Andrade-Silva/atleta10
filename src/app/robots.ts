import type { MetadataRoute } from "next";

// Libera as páginas públicas para buscadores e deixa de fora as áreas de conta e as rotas de teste.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dev/", "/perfil", "/evolucao", "/gravar/", "/ranking", "/treinos/", "/exercicio/", "/cadastro"] },
    sitemap: "https://atleta10-app.vercel.app/sitemap.xml",
  };
}
