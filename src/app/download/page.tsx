import type { Metadata } from "next";
import Link from "next/link";
import { apkUrl, RELEASES } from "@/lib/android-distribution.mjs";

export const metadata: Metadata = { title: "Instalar Atleta10" };
export const dynamic = "force-dynamic";

export default function DownloadPage() {
  const version = process.env.ANDROID_APK_VERSION;
  const apk = apkUrl(version);
  return (
    <main className="shell">
      <header className="topbar"><Link href="/" className="t-sub">← Voltar ao Atleta10</Link></header>
      <div style={{ display: "grid", gap: 18, marginTop: 32 }}>
        <img src="/brand/icon-192.png" width={84} height={84} alt="" />
        <h1 className="t-large">Leve seu jogo com você.</h1>
        <p className="t-callout">Instale o Atleta10 ou continue no navegador. Use a mesma conta para acessar seus treinos, moedas e evolução.</p>
        <section aria-label="Android" style={{ display: "grid", gap: 12, padding: 20, background: "var(--grouped)", borderRadius: 20 }}>
          <h2 className="t-title2">Android</h2>
          {apk ? <><a href={apk} className="btn btn-lime">Baixar APK · {version}</a>
            <p className="t-foot">Abra o arquivo baixado. Se solicitado, permita a instalação para o navegador e desative essa autorização depois.</p>
            <a href={RELEASES} className="t-foot">Versões e checksum SHA-256</a></> :
            <><p className="t-sub">O APK assinado ainda não foi disponibilizado. Você já pode instalar pelo navegador.</p>
            <a href={RELEASES} className="t-foot">Consultar releases oficiais</a></>}
        </section>
        <section style={{ display: "grid", gap: 8 }}>
          <h2 className="t-title2">Instalar pelo navegador</h2>
          <p className="t-sub"><strong>Android:</strong> no menu do Chrome, escolha Instalar app ou Adicionar à tela inicial, se disponível.</p>
          <p className="t-sub"><strong>iPhone:</strong> no Safari, toque em Compartilhar e Adicionar à Tela de Início.</p>
          <p className="t-foot muted">Treinos e ranking precisam de internet. A instalação não altera a disponibilidade dos recursos do site.</p>
        </section>
        <Link href="/" className="btn btn-primary">Continuar pelo navegador</Link>
      </div>
    </main>
  );
}
