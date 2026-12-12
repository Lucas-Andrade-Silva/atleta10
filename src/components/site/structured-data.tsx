// JSON-LD da página inicial, gerado no servidor a partir do mesmo FAQ e catálogo exibidos.
import { EXERCISES, GROUPS } from "@/lib/catalog";
import { buildStructuredData, serializeJsonLd, type FaqItem } from "@/lib/structured-data";

export default function StructuredData({ description, questions }: { description: string; questions: FaqItem[] }) {
  return (
    <>
      {buildStructuredData(description, questions, { groups: GROUPS.length, exercises: EXERCISES.length }).map(block => (
        <script key={block["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(block) }} />
      ))}
    </>
  );
}
