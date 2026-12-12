// Manifesto do app, que permite instalá-lo na tela inicial do celular e abri-lo em tela cheia,
// como um aplicativo, com nome, cores e ícones do Atleta10.
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Atleta10",
    short_name: "Atleta10",
    description: "Salta. Evolui. Aparece.",
    id: "/",
    start_url: "/treinos",
    scope: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#FFFFFF",
    lang: "pt-BR",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
