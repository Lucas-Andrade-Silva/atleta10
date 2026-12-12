// Estrutura comum a todas as telas: idioma, título, ícones, configuração da tela do celular e o
// AuthProvider, que deixa a sessão e os dados do atleta disponíveis em qualquer tela.
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import "./globals.css";
import PwaRegistration from "@/components/pwa-registration";

// No iPhone a fonte é a do sistema (SF Pro). Inter cobre Android e desktop.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

// Título, descrição e ícones que aparecem na aba do navegador e ao instalar o app.
const SITE = "https://atleta10.vercel.app";
const TITLE = "Atleta10 — treino de vôlei e basquete para quem treina sozinho";
const DESCRIPTION = "App gratuito para atletas amadores: 106 exercícios em 22 trilhas com vídeo de referência, guia de câmera no celular e ranking em ligas pequenas ou grupos de amigos. Análise de movimento experimental, no próprio aparelho.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLE, template: "%s | Atleta10" },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "pt_BR", url: SITE, siteName: "Atleta10", title: TITLE, description: DESCRIPTION, images: [{ url: "/brand/icon-192.png", width: 192, height: 192, alt: "Atleta10" }] },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/brand/favicon-48.png", sizes: "48x48", type: "image/png" }, { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/brand/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Atleta10", statusBarStyle: "default" },
};

// Ocupa a tela inteira do celular, inclusive a área ao redor do entalhe da câmera.
export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body>
        <PwaRegistration />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
