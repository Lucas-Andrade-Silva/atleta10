import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./landing.module.css";

const demoUrl = "https://atleta10.vercel.app/entrar";
const title = "Atleta10 | Treinos de vôlei e basquete";
const description = "Treine vôlei e basquete com o celular. Explore trilhas por nível, acompanhe sua evolução e dispute ligas com o Atleta10.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://atleta10.vercel.app/" },
  openGraph: {
    title,
    description,
    url: "https://atleta10.vercel.app/",
    siteName: "Atleta10",
    locale: "pt_BR",
    type: "website",
    images: [{ url: "https://atleta10.vercel.app/categorias/v-cortada.webp", alt: "Atleta se preparando para atacar no vôlei" }],
  },
};

const steps = [
  { number: "01", title: "Escolha seu treino", text: "Comece por uma habilidade de vôlei ou basquete. Cada exercício traz instruções e uma demonstração." },
  { number: "02", title: "Posicione o celular", text: "Nos exercícios com captura, apoie o celular e enquadre o corpo inteiro para registrar sua tentativa." },
  { number: "03", title: "Acompanhe sua evolução", text: "Consulte seu histórico de prática e use sua melhor nota para avançar nas trilhas compatíveis." },
];

const sports = [
  { title: "Vôlei", image: "/categorias/v-impulsao.webp", text: "Treine saque, defesa, ataque e impulsão." },
  { title: "Basquete", image: "/categorias/b-finalizacao.webp", text: "Pratique controle de bola, arremesso, finalização e mais." },
];

const screens = [
  { title: "Trilhas por nível", text: "Comece no nível 1 e desbloqueie os próximos com a nota do exercício anterior.", image: "/site/06-trilha-impulsao.webp", alt: "Tela do app com os níveis da trilha de impulsão" },
  { title: "Histórico de evolução", text: "Veja as práticas feitas no aparelho e acompanhe suas atividades oficiais.", image: "/site/09-evolucao.webp", alt: "Tela do Atleta10 com o histórico de evolução" },
  { title: "Ligas e amigos", text: "Entre numa liga com atletas de nível parecido ou forme um grupo privado com seus amigos.", image: "/site/08-ranking.webp", alt: "Tela de ranking do Atleta10 com as opções de liga e amigos" },
];

const questions = [
  {
    question: "Posso começar mesmo se nunca treinei?",
    answer: "Sim. Você escolhe vôlei, basquete ou os dois no cadastro e começa no primeiro nível de cada trilha. As instruções e o vídeo de referência mostram como fazer o exercício. O cadastro é para maiores de 18 anos.",
  },
  {
    question: "Preciso baixar o app?",
    answer: "Você pode usar o Atleta10 no navegador do celular. Se preferir abrir pelo ícone na tela inicial, a página de instalação mostra as opções disponíveis.",
  },
  {
    question: "Dá para treinar em casa ou preciso de uma quadra?",
    answer: "Depende do exercício. Práticas como o salto parado pedem uma área livre e espaço para enquadrar o corpo inteiro. Saques, arremessos e outros fundamentos podem exigir bola, rede, aro ou quadra. Confira as instruções do treino antes de começar.",
  },
  {
    question: "Como posiciono o celular para gravar?",
    answer: "Apoie o celular em uma superfície firme. No salto parado, por exemplo, o app orienta a usar o celular na horizontal, na altura da cintura. Afaste o aparelho até que a câmera mostre o corpo inteiro, incluindo os pés.",
  },
  {
    question: "O que a câmera consegue avaliar?",
    answer: "Em exercícios compatíveis, a visão computacional estima aspectos do movimento, como a altura do salto. A análise é experimental e não altera suas moedas, tentativas nem posição no ranking oficial.",
  },
  {
    question: "Como desbloqueio níveis e acompanho minha evolução?",
    answer: "O nível 1 de cada trilha já está liberado. Alcance a meta do exercício anterior para avançar. Nos exercícios com análise experimental, a melhor nota pode liberar níveis de prática no mesmo aparelho. A aba Evolução mostra o histórico de prática separado das atividades oficiais.",
  },
  {
    question: "Meu vídeo fica onde? E o áudio do treinador?",
    answer: "Nos treinos com análise local, o vídeo fica no aparelho. O treinador por voz pede um consentimento separado para enviar contexto do exercício e, se você ativar a conversa, áudio do microfone ao provedor de IA.",
  },
  {
    question: "Como treino com amigos e para que servem as moedas?",
    answer: "Em Ranking, você pode entrar numa liga ou criar um grupo privado e compartilhar o código com amigos. Moedas de atividades oficiais contam para sua divisão e podem ser usadas nos colecionáveis do perfil.",
  },
];

function StartLink({ children }: { children: string }) {
  return <Link className={styles.primary} href="/onboarding" prefetch={false}>{children} <span aria-hidden="true">↗</span></Link>;
}

export default function LandingPage() {
  return (
    <div className={styles.site}>
      <a className={styles.skip} href="#conteudo">Pular para o conteúdo</a>
      <header className={styles.header}>
        <div className={styles.navInner}>
          <Link href="/" className={styles.brand} aria-label="Atleta10, início">
            <Image src="/brand/wordmark-white.png" alt="" width={126} height={33} />
          </Link>
          <nav className={styles.nav} aria-label="Navegação do site">
            <a href="#como-funciona">Como funciona</a>
            <a href="#esportes">Esportes</a>
            <a href="#por-dentro">Por dentro do app</a>
            <a href="#demo">Demo</a>
          </nav>
          <Link className={styles.signIn} href="/entrar" prefetch={false}>Entrar <span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      <main id="conteudo">
        <section className={styles.hero} aria-labelledby="titulo">
          <Image className={styles.heroImage} src="/categorias/v-cortada.webp" fill sizes="(min-width: 1440px) 1400px, 100vw" preload alt="" />
          <div className={styles.heroShade} />
          <div className={styles.heroBody}>
            <p className={styles.kicker}><span /> Vôlei & basquete</p>
            <h1 id="titulo">Treine vôlei<br /> <em>e basquete.</em></h1>
            <p className={styles.lead}>Use o celular para seguir trilhas de exercícios, acompanhar seu progresso e disputar ligas com outros atletas.</p>
            <div className={styles.actions}>
              <StartLink>Começar a treinar</StartLink>
              <a className={styles.secondary} href="#como-funciona">Como funciona <span aria-hidden="true">↓</span></a>
            </div>
          </div>
        </section>

        <div className={styles.sportStrip} aria-label="Recursos do Atleta10">
          <a href="#esportes">Vôlei e basquete</a><span aria-hidden="true">✦</span>
          <a href="#como-funciona">Treino com o celular</a><span aria-hidden="true">✦</span>
          <a href="#por-dentro">Evolução e ligas</a>
        </div>

        <section className={styles.section} id="como-funciona">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Como funciona</p>
              <h2>Do primeiro treino<br /> ao próximo nível.</h2>
            </div>
            <p>Para quem joga por lazer ou está começando a treinar e quer saber onde pode melhorar entre uma partida e outra.</p>
          </div>
          <ol className={styles.steps}>
            {steps.map(step => (
              <li key={step.number}>
                <span className={styles.stepNumber} aria-hidden="true">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <aside className={styles.practice} aria-labelledby="pratica-titulo">
            <strong id="pratica-titulo">Sua tentativa, quadro a quadro</strong>
            <p>Nos exercícios compatíveis, a visão computacional ajuda a estimar movimentos como o salto. A nota experimental fica no aparelho e pode liberar níveis de prática.</p>
          </aside>
        </section>

        <section className={styles.section} id="esportes">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Esportes</p>
              <h2>Escolha sua quadra.</h2>
            </div>
            <p>Construa sua base com trilhas focadas nas habilidades que você mais usa no jogo.</p>
          </div>
          <div className={styles.sports}>
            {sports.map(sport => (
              <article key={sport.title} className={styles.sport}>
                <Image src={sport.image} alt="" fill sizes="(min-width: 760px) 50vw, 100vw" />
                <div>
                  <h3>{sport.title}</h3>
                  <p>{sport.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.showcase} id="por-dentro">
          <div className={styles.section}>
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>Por dentro do app</p>
                <h2>Treine. Evolua. <em>Compita.</em></h2>
              </div>
              <p>Da próxima meta na sua trilha ao ranking com os amigos, veja como o Atleta10 acompanha o seu jogo.</p>
            </div>
            <div className={styles.screens}>
              {screens.map(screen => (
                <figure key={screen.title} className={styles.screen}>
                  <div className={styles.screenArt}><Image src={screen.image} alt={screen.alt} width={460} height={995} sizes="(min-width: 760px) 230px, 55vw" /></div>
                  <figcaption><h3>{screen.title}</h3><p>{screen.text}</p></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.demo} id="demo" aria-labelledby="demo-titulo">
          <div className={styles.demoInner}>
            <div>
              <h2 id="demo-titulo">Experimente a demo.</h2>
              <p>Abra a versão ao vivo do Atleta10 para explorar os treinos e conhecer o ranking. Entre com sua conta para acessar o app.</p>
            </div>
            <a className={styles.primary} href={demoUrl}>Abrir demo do Atleta10 <span aria-hidden="true">↗</span></a>
          </div>
        </section>

        <section className={styles.section} id="perguntas">
          <div className={styles.faq}>
            <div><p className={styles.eyebrow}>Perguntas frequentes</p><h2>Antes de entrar<br /> em quadra.</h2></div>
            <div className={styles.questions}>
              {questions.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{question}<span aria-hidden="true">+</span></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.final} aria-labelledby="bora">
          <div><p className={styles.eyebrow}>Vôlei & basquete</p><h2 id="bora">Bora treinar?</h2></div>
          <StartLink>Criar minha conta</StartLink>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.navInner}>
          <Link href="/" className={styles.brand} aria-label="Atleta10, início"><Image src="/brand/wordmark-white.png" alt="" width={108} height={29} /></Link>
          <span>Projeto do Hack Brasil 2026</span>
          <nav aria-label="Links úteis"><a href="#demo">Demo</a><a href="#perguntas">Perguntas frequentes</a><Link href="/download" prefetch={false}>Instalar</Link><Link href="/treinos" prefetch={false}>Abrir app</Link></nav>
        </div>
      </footer>
    </div>
  );
}
