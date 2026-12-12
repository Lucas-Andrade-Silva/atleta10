"use client";
import type { ReactNode } from "react";
import { useRequireAuth, type Profile } from "@/lib/auth";
import { Splash } from "./ui";

/** Só renderiza a tela com sessão e perfil carregados. */
export default function Gate({ children, anonymous }: {
  children: (profile: Profile) => ReactNode;
  /** Conteúdo público para quem não tem sessão. Se presente, a tela não redireciona. */
  anonymous?: ReactNode;
}) {
  const auth = useRequireAuth({ redirect: anonymous === undefined });
  // Sem sessão (inclusive no HTML gerado no build, antes de ler a sessão), mostra o conteúdo
  // público quando a tela tem um; senão, a tela de abertura enquanto o useRequireAuth leva a
  // pessoa para as boas-vindas.
  if (!auth.session) return anonymous !== undefined ? <>{anonymous}</> : <Splash />;
  // Com sessão, mostra a tela de abertura enquanto o perfil carrega.
  if (auth.loading) return <Splash />;
  // Com sessão, mas sem perfil, normalmente por falha de conexão: oferece tentar de novo ou sair.
  if (!auth.profile) {
    return (
      <main className="flow">
        <section className="flow-step">
          <h1 className="t-title1">Não encontramos seu perfil</h1>
          <p className="muted" style={{ margin: "10px 0 20px" }}>Pode ser a conexão. Tente de novo ou saia e entre outra vez.</p>
          <button className="btn btn-primary" onClick={() => auth.refresh()}>Tentar de novo</button>
          <button className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => auth.signOut()}>Sair</button>
        </section>
      </main>
    );
  }
  // Com tudo carregado, entrega o perfil para a tela montar o seu conteúdo.
  return <>{children(auth.profile)}</>;
}
