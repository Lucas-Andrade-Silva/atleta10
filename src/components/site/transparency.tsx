import styles from "@/app/landing.module.css";

// Seção "Confira você mesmo" da página pública. O Atleta10 ainda não tem depoimentos nem
// usuários pagantes; em vez de prova social, a seção lista fatos que qualquer visitante
// confere na hora, cada um com o link para a evidência.
const REPO = "https://github.com/Lucas-Andrade-Silva/atleta10";

const facts = [
  { title: "Código aberto", text: "Todo o código do app está no GitHub, sob a licença MIT, com testes automáticos que rodam a cada mudança.", href: REPO, link: "Ver o repositório" },
  { title: "Versão no ar conferível", text: "O endereço /api/version mostra o commit exato do código que está publicado agora.", href: "/api/version", link: "Ver a versão publicada" },
  { title: "Catálogo aberto", text: "As 22 trilhas e os 106 exercícios podem ser vistos sem criar conta.", href: "/trilhas", link: "Ver as trilhas" },
  { title: "Medição explicada", text: "A altura do salto vem do tempo no ar, por um método publicado em revista científica. Até agora ela foi testada só em saltos gerados por computador, com erro médio de 0,71 cm a 30 quadros por segundo; o teste com atletas reais é o próximo passo.", href: REPO + "/blob/main/docs/validacao-camera.md", link: "Ver como medimos" },
  { title: "Segurança documentada", text: "O que é protegido, onde está no código e como relatar uma falha.", href: REPO + "/blob/main/SECURITY.md", link: "Ver a política de segurança" },
];

export default function Transparency() {
  return (
    <section className={styles.section} id="confira" aria-labelledby="confira-titulo">
      <div className={styles.sectionHeading}>
        <h2 id="confira-titulo">Confira você mesmo</h2>
        <p>Ainda não temos depoimentos nem usuários pagantes. Em vez disso, mostramos o que qualquer pessoa pode conferir agora.</p>
      </div>
      <ul className={styles.trust}>
        {facts.map(f => (
          <li key={f.title}>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
            <p><a href={f.href}>{f.link} <span aria-hidden="true">↗</span></a></p>
          </li>
        ))}
      </ul>
    </section>
  );
}
