"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "@phosphor-icons/react";
import { YouTubeClip } from "@/components/youtube-clip";
import { CLIPS } from "@/lib/clips";
import { useAuth } from "@/lib/auth";
import { Wordmark } from "@/components/ui";

// Tela de boas-vindas de quem ainda não entrou, com um vídeo de fundo e os botões para começar
// as perguntas iniciais ou entrar numa conta que já existe.
export default function Welcome() {
  const { session, loading } = useAuth();
  const router = useRouter();
  // Quem já tem sessão vai direto para a tela inicial.
  useEffect(() => { if (!loading && session) router.replace("/"); }, [loading, session, router]);

  return (
    <main className="welcome">
      <div className="welcome-art">
        <YouTubeClip clip={CLIPS["v-ataque"]} label="Atleta atacando no vôlei" />
        <span className="welcome-logo"><Wordmark light height={32} /></span>
      </div>
      <div className="welcome-body">
        <h1 className="welcome-title">Salta.<span>Evolui.</span><em>Aparece.</em></h1>
        <p className="t-callout">Treino de vôlei e basquete para quem treina sozinho: trilhas com vídeo de referência, guia de câmera no celular e ranking em ligas ou com seus amigos.</p>
        <Link href="/onboarding" className="btn btn-lime">Começar <ArrowRight size={20} weight="bold" /></Link>
        <Link href="/entrar" className="btn btn-ghost" style={{ marginTop: 6 }}>Já tenho conta</Link>
        <Link href="/download" className="btn btn-ghost">Instalar o Atleta10</Link>
      </div>
    </main>
  );
}
