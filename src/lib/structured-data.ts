// Dados estruturados (schema.org em JSON-LD) da página inicial. Tudo sai de fontes que o
// visitante também vê: as contagens do catálogo (src/lib/catalog.ts) e o FAQ (src/lib/landing-faq.ts),
// recebidos por parâmetro para o módulo não ter dependências.
// Só a oferta gratuita entra: o Pro e o plano de recrutador estão em pré-lançamento.

export type FaqItem = { question: string; answer: string };

export const SITE = "https://atleta10-app.vercel.app";
export const REPOSITORY = "https://github.com/Lucas-Andrade-Silva/atleta10";

export type CatalogCounts = { groups: number; exercises: number };

export function buildStructuredData(description: string, questions: FaqItem[], counts: CatalogCounts) {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE}/#organization`,
    name: "Atleta10",
    url: SITE,
    sameAs: [REPOSITORY],
  };
  const application = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Atleta10",
    url: SITE,
    description,
    applicationCategory: "SportsApplication",
    operatingSystem: "Web",
    inLanguage: "pt-BR",
    isAccessibleForFree: true,
    featureList: [
      `${counts.groups} trilhas e ${counts.exercises} exercícios de vôlei e basquete`,
      "Guia de câmera no celular",
      "Análise de movimento experimental no próprio aparelho",
      "Ligas e grupos privados",
    ],
    offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
    publisher: { "@id": `${SITE}/#organization` },
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(q => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: { "@type": "Answer", text: q.answer },
    })),
  };
  return [organization, application, faq];
}

/** JSON seguro dentro de <script>: escapa "<" para não fechar a tag nem abrir comentário HTML. */
export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
