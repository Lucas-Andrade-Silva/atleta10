"use client";
// Planos e valores do Atleta10, com a escolha entre cobrança mensal e anual (estilo página de assinatura).
// Valores do modelo de negócios: Pro R$ 19,90/mês ou R$ 179/ano; recrutador grátis por 12 meses, depois R$ 490/mês.
import { useState } from "react";
import Link from "next/link";
import styles from "@/app/landing.module.css";
import { openRafael } from "./rafael-chat";

const PRO_MONTHLY = 19.9;
const PRO_YEARLY = 179;
const brl = (value: number) => value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const saving = Math.round((1 - PRO_YEARLY / (PRO_MONTHLY * 12)) * 100);

const free = ["22 trilhas e 106 exercícios de vôlei e basquete", "Rafael, o treinador virtual, em cada exercício", "Medição experimental pela câmera", "Histórico de evolução", "Ligas, grupos de amigos e 1X1", "Moedas, missão do dia e colecionáveis"];
const pro = ["Tudo do plano Grátis", "Perfil visível para recrutadores verificados", "Relatório de métricas e evolução", "Acesso aos Campeonatos Pro", "Selo de atleta verificado"];
const scout = ["Busca por posição, idade, altura e medidas", "Medidas pelo mesmo protocolo em todo o país", "Histórico de evolução de cada atleta", "Só atletas que autorizaram o contato", "Atendimento dedicado"];

function List({ items }: { items: string[] }) {
  return <ul className={styles.planList}>{items.map(i => <li key={i}><span aria-hidden="true">✓</span>{i}</li>)}</ul>;
}

export default function Pricing() {
  const [yearly, setYearly] = useState(true);
  return (
    <>
      <div className={styles.billing} role="radiogroup" aria-label="Forma de cobrança do Pro">
        <button type="button" role="radio" aria-checked={!yearly} onClick={() => setYearly(false)}>Mensal</button>
        <button type="button" role="radio" aria-checked={yearly} onClick={() => setYearly(true)}>Anual <em>-{saving}%</em></button>
      </div>

      <div className={styles.plans}>
        <article className={styles.plan} aria-labelledby="plano-gratis">
          <span className={`${styles.planBadge} ${styles.planLive}`}>Disponível agora</span>
          <header>
            <p className={styles.planFor}>Para treinar e evoluir</p>
            <h3 id="plano-gratis">Grátis</h3>
            <p className={styles.price}><b>R$ 0</b><span>para sempre</span></p>
          </header>
          <Link className={styles.planCta} href="/onboarding" prefetch={false}>Criar conta grátis</Link>
          <List items={free} />
        </article>

        <article className={`${styles.plan} ${styles.planFeatured}`} aria-labelledby="plano-pro">
          <span className={styles.planBadge}>Pré-lançamento</span>
          <header>
            <p className={styles.planFor}>Para quem quer carreira ou bolsa</p>
            <h3 id="plano-pro">Atleta10 Pro</h3>
            {yearly ? (
              <p className={styles.price}><b>R$ {brl(PRO_YEARLY)}</b><span>por ano · R$ {brl(PRO_YEARLY / 12)}/mês</span></p>
            ) : (
              <p className={styles.price}><b>R$ {brl(PRO_MONTHLY)}</b><span>por mês</span></p>
            )}
          </header>
          <Link className={styles.planCta} href="/onboarding" prefetch={false}>Comece grátis, vire Pro depois</Link>
          <List items={pro} />
        </article>

        <article className={styles.plan} aria-labelledby="plano-recrutador">
          <span className={styles.planBadge}>Pré-lançamento</span>
          <header>
            <p className={styles.planFor}>Para clubes, universidades e agências</p>
            <h3 id="plano-recrutador">Recrutadores</h3>
            <p className={styles.price}><b>Grátis</b><span>nos primeiros 12 meses · depois R$ 490/mês</span></p>
          </header>
          <button type="button" className={styles.planCta} onClick={() => openRafael("Sou recrutador, como funciona?")}>Tirar dúvidas com o Rafael</button>
          <List items={scout} />
        </article>
      </div>
      <p className={styles.planNote}>Valores em reais. O Pro e o plano de recrutadores estão em pré-lançamento: ninguém é cobrado hoje, e as condições de pagamento e cancelamento aparecem no app antes de qualquer cobrança.</p>
    </>
  );
}
