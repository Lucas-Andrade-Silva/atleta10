import { notFound } from "next/navigation";
import type { ReactNode } from "react";

// As telas em /dev servem só para revisar cortes de vídeo e personagens durante o
// desenvolvimento. No build de produção, qualquer endereço dentro de /dev responde como
// página inexistente, para que essas ferramentas internas não fiquem abertas ao público.
export default function DevLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
