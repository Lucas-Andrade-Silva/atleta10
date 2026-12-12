import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./landing.module.css";
import SiteTabs from "@/components/site/site-tabs";
import Pricing from "@/components/site/pricing";
import Faq, { type Question } from "@/components/site/faq";
import AskRafael from "@/components/site/ask-rafael";
import RafaelChat, { RafaelFace } from "@/components/site/rafael-chat";

const demoUrl = "https://atleta10.vercel.app/entrar";
const title = "Atleta10 | Treinos de vôlei e basquete";
const description = "Treine vôlei e basquete com o celular. Siga trilhas por nível, meça seu salto com a câmera, acompanhe sua evolução e dispute ligas. Grátis para treinar.";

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

const navLinks = [
  { href: "#recursos", label: "Recursos" },
  { href: "#para-quem", label: "Para quem é" },
  { href: "#planos", label: "Planos" },
  { href: "#privacidade", label: "Privacidade" },
  { href: "#perguntas", label: "Dúvidas" },
];

const stats = [
  { value: "22", label: "trilhas" },
  { value: "106", label: "exercícios" },
  { value: "R$ 0", label: "para treinar" },
];

const steps = [
  { number: "01", title: "Escolha seu treino", text: "Comece por uma habilidade de vôlei ou basquete. Cada exercício traz instruções e uma demonstração." },
  { number: "02", title: "Posicione o celular", text: "Nos exercícios com captura, apoie o celular e enquadre o corpo inteiro para registrar sua tentativa." },
  { number: "03", title: "Acompanhe sua evolução", text: "Consulte seu histórico de prática e use sua melhor nota para avançar nas trilhas compatíveis." },
];

const sports = [
  { title: "Vôlei", image: "/categorias/v-impulsao.webp", text: "11 trilhas: impulsão, saque, toque, defesa, bloqueio e mais." },
  { title: "Basquete", image: "/categorias/b-finalizacao.webp", text: "11 trilhas: drible, arremesso, passe, rebote, finalização e mais." },
];

function Bullets({ items }: { items: string[] }) {
  return <ul className={styles.bullets}>{items.map(i => <li key={i}>{i}</li>)}</ul>;
}

function Phone({ src, alt }: { src: string; alt: string }) {
  return <div className={styles.featureArt}><Image src={src} alt={alt} width={460} height={995} sizes="(min-width: 760px) 260px, 60vw" /></div>;
}

const features = [
  {
    id: "treinar", label: "Treinar",
    content: (
      <div className={styles.feature}>
        <div>
          <h3>Trilhas que sobem com você.</h3>
          <p>Cada trilha começa no nível 1, já liberado. Bata a nota mínima para destravar o próximo nível, com 3 tentativas por dia em cada exercício.</p>
          <Bullets items={["Vídeo de referência e passo a passo em cada exercício", "Missão do dia com bônus de moedas", "Treinos para casa ou para a quadra, conforme seu espaço"]} />
        </div>
        <Phone src="/site/06-trilha-impulsao.webp" alt="Tela do app com os níveis da trilha de impulsão" />
      </div>
    ),
  },
  {
    id: "medir", label: "Medir",
    content: (
      <div className={styles.feature}>
        <div>
          <h3>O movimento vira número.</h3>
          <p>Nos exercícios compatíveis, a câmera encontra os pontos do corpo, descobre onde fica o chão e mede o tempo no ar para estimar a altura do salto.</p>
          <Bullets items={["Funciona com o celular apoiado, sem sensores extras", "O vídeo é analisado no próprio aparelho", "Medição experimental, em validação com atletas reais"]} />
        </div>
        <figure className={styles.measure}>
          <Image src="/categorias/v-impulsao.webp" alt="Atleta saltando no vôlei" fill sizes="(min-width: 760px) 420px, 90vw" />
          <figcaption>
            <span><small>Tempo de voo</small><b>400 ms</b></span>
            <span><small>Altura estimada</small><b>19,6 cm</b></span>
          </figcaption>
          <i className={styles.measureTag}>Exemplo ilustrativo</i>
        </figure>
      </div>
    ),
  },
  {
    id: "evoluir", label: "Evoluir",
    content: (
      <div className={styles.feature}>
        <div>
          <h3>Veja onde você melhorou.</h3>
          <p>A aba Evolução separa o histórico de prática das atividades oficiais, e o perfil mostra suas habilidades por esporte.</p>
          <Bullets items={["Histórico por exercício e por trilha", "Habilidades como impulsão, explosão e agilidade", "Dias de descanso sem punição"]} />
        </div>
        <Phone src="/site/09-evolucao.webp" alt="Tela do Atleta10 com o histórico de evolução" />
      </div>
    ),
  },
  {
    id: "competir", label: "Competir",
    content: (
      <div className={styles.feature}>
        <div>
          <h3>Liga, amigos ou 1X1.</h3>
          <p>Dispute uma liga de até 20 atletas do seu nível, do Bronze à Elite, crie um grupo privado com um código de 6 caracteres ou desafie alguém no 1X1.</p>
          <Bullets items={["Ranking sem estranhos: só sua liga ou seu grupo", "Moedas de atividades oficiais definem sua divisão", "Colecionáveis no perfil, comprados com moedas"]} />
        </div>
        <Phone src="/site/08-ranking.webp" alt="Tela de ranking do Atleta10 com as opções de liga e amigos" />
      </div>
    ),
  },
  {
    id: "rafael", label: "Treinador Rafael",
    content: (
      <div className={styles.feature}>
        <div>
          <h3>Você não treina sozinho.</h3>
          <p>O Rafael, treinador virtual do Atleta10, explica cada exercício, repete a orientação quando você precisa e confere o enquadramento antes da gravação.</p>
          <Bullets items={["Passo a passo em texto e voz", "Estilos calmo, técnico ou motivador", "Voz natural com IA opcional, com consentimento próprio"]} />
          <AskRafael className={styles.ghostCta}>Conversar com o Rafael agora <span aria-hidden="true">→</span></AskRafael>
        </div>
        <div className={styles.coachArt}>
          <RafaelFace size={190} />
          <p>“Pés firmes no chão. Vamos agachar com controle.”</p>
        </div>
      </div>
    ),
  },
];

const audiences = [
  {
    id: "treinar", label: "Quero treinar",
    content: (
      <div className={styles.audience}>
        <div>
          <h3>Para quem joga por lazer ou está começando.</h3>
          <p>Treino guiado e evolução medida, sem pagar nada. Tenha um plano entre uma partida e outra e jogue melhor com os amigos.</p>
        </div>
        <Bullets items={["Trilhas curtas, com vídeo", "Ligas por nível e grupos de amigos", "Grátis, sem cartão de crédito"]} />
        <Link className={styles.primary} href="/onboarding" prefetch={false}>Criar conta grátis <span aria-hidden="true">↗</span></Link>
      </div>
    ),
  },
  {
    id: "carreira", label: "Quero ser visto",
    content: (
      <div className={styles.audience}>
        <div>
          <h3>Para quem quer carreira ou bolsa.</h3>
          <p>Mostre seu nível com medidas feitas sempre pelo mesmo protocolo, sem precisar viajar para peneiras. Com o Pro, seu perfil fica visível para recrutadores verificados.</p>
        </div>
        <Bullets items={["Histórico de evolução, não só a melhor marca", "Campeonatos Pro e selo de verificação", "Contato sempre intermediado pela plataforma"]} />
        <a className={styles.primary} href="#planos">Conhecer o Pro <span aria-hidden="true">↓</span></a>
      </div>
    ),
  },
  {
    id: "recrutar", label: "Sou recrutador",
    content: (
      <div className={styles.audience}>
        <div>
          <h3>Para clubes, universidades e agências.</h3>
          <p>Encontre talentos fora do eixo Rio–São Paulo com dados comparáveis, antes de decidir uma viagem.</p>
        </div>
        <Bullets items={["Filtros por posição, idade, altura e medidas", "Só atletas que autorizaram o contato", "Grátis nos primeiros 12 meses"]} />
        <AskRafael className={styles.primary} question="Sou recrutador, como funciona?">Tirar dúvidas com o Rafael <span aria-hidden="true">→</span></AskRafael>
      </div>
    ),
  },
  {
    id: "marcas", label: "Sou marca",
    content: (
      <div className={styles.audience}>
        <div>
          <h3>Para marcas que apoiam o esporte.</h3>
          <p>Patrocine os Campeonatos Pro e ajude a financiar prêmios e seletivas presenciais para atletas de todo o país.</p>
        </div>
        <Bullets items={["Campeonatos dentro do app", "Seletivas presenciais", "Conteúdo de atletas reais"]} />
        <AskRafael className={styles.primary} question="Como funciona o patrocínio de marcas?">Falar com o Rafael <span aria-hidden="true">→</span></AskRafael>
      </div>
    ),
  },
];

const privacy = [
  { title: "O vídeo fica no celular", text: "Nos treinos com análise local, o servidor recebe só pontos do corpo e números." },
  { title: "Ranking sem estranhos", text: "Nome, foto e moedas aparecem só para sua liga ou seu grupo de amigos." },
  { title: "Você decide quem te vê", text: "Recrutadores verificados só veem quem autorizou, e o contato é intermediado." },
  { title: "Voz com consentimento", text: "A voz natural com IA é opcional e pede uma autorização separada." },
];

const topics = ["Começar", "Treino e câmera", "Planos e valores", "Privacidade"];

const questions: Question[] = [
  { topic: "Começar", question: "Posso começar mesmo se nunca treinei?", answer: "Sim. Você escolhe vôlei, basquete ou os dois no cadastro e começa no primeiro nível de cada trilha. As instruções e o vídeo de referência mostram como fazer o exercício. O cadastro é para maiores de 18 anos." },
  { topic: "Começar", question: "Preciso baixar o app?", answer: "Você pode usar o Atleta10 no navegador do celular. Se preferir abrir pelo ícone na tela inicial, a página de instalação mostra as opções disponíveis." },
  { topic: "Treino e câmera", question: "Dá para treinar em casa ou preciso de uma quadra?", answer: "Depende do exercício. Práticas como o salto parado pedem uma área livre e espaço para enquadrar o corpo inteiro. Saques, arremessos e outros fundamentos podem exigir bola, rede, aro ou quadra. Confira as instruções do treino antes de começar." },
  { topic: "Treino e câmera", question: "Como posiciono o celular para gravar?", answer: "Apoie o celular em uma superfície firme. No salto parado, por exemplo, o app orienta a usar o celular na horizontal, na altura da cintura. Afaste o aparelho até que a câmera mostre o corpo inteiro, incluindo os pés." },
  { topic: "Treino e câmera", question: "O que a câmera consegue avaliar?", answer: "Em exercícios compatíveis, a visão computacional estima aspectos do movimento, como a altura do salto. A análise é experimental e não altera suas moedas, tentativas nem posição no ranking oficial." },
  { topic: "Treino e câmera", question: "Como desbloqueio níveis e acompanho minha evolução?", answer: "O nível 1 de cada trilha já está liberado. Alcance a meta do exercício anterior para avançar. Nos exercícios com análise experimental, a melhor nota pode liberar níveis de prática no mesmo aparelho. A aba Evolução mostra o histórico de prática separado das atividades oficiais." },
  { topic: "Planos e valores", question: "O Atleta10 é grátis?", answer: "Sim. Trilhas, exercícios, medição experimental, evolução, ligas e o treinador virtual são gratuitos. O Atleta10 Pro, para quem quer carreira ou bolsa, custa R$ 19,90 por mês ou R$ 179 por ano." },
  { topic: "Planos e valores", question: "O que o Pro acrescenta?", answer: "O Pro deixa seu perfil visível para recrutadores verificados, com relatório de métricas e histórico de evolução, e dá acesso aos Campeonatos Pro e ao selo de atleta verificado. Ele está em pré-lançamento e ninguém é cobrado hoje." },
  { topic: "Planos e valores", question: "Quanto custa para recrutadores?", answer: "Clubes, universidades e agências usam grátis nos primeiros 12 meses. Depois, o plano de recrutador custa R$ 490 por mês." },
  { topic: "Planos e valores", question: "Como treino com amigos e para que servem as moedas?", answer: "Em Ranking, você pode entrar numa liga ou criar um grupo privado e compartilhar o código com amigos. Moedas de atividades oficiais contam para sua divisão e podem ser usadas nos colecionáveis do perfil. Moedas não são dinheiro e não podem ser compradas." },
  { topic: "Privacidade", question: "Meu vídeo fica onde? E o áudio do treinador?", answer: "Nos treinos com análise local, o vídeo fica no aparelho. O treinador por voz pede um consentimento separado para enviar contexto do exercício e, se você ativar a conversa, áudio do microfone ao provedor de IA." },
  { topic: "Privacidade", question: "Quem pode ver meu perfil?", answer: "Nome, foto e moedas só aparecem para quem está na sua liga ou no seu grupo. Com o Pro, recrutadores verificados veem o perfil de quem autorizou, e o contato é sempre intermediado pela plataforma." },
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
            {navLinks.map(l => <a key={l.href} href={l.href}>{l.label}</a>)}
          </nav>
          <div className={styles.headActions}>
            <Link className={styles.signIn} href="/entrar" prefetch={false}>Entrar</Link>
            <Link className={styles.headCta} href="/onboarding" prefetch={false}>Criar conta</Link>
            <details className={styles.menu}>
              <summary aria-label="Abrir menu"><span aria-hidden="true">☰</span></summary>
              <nav aria-label="Menu do site">
                {navLinks.map(l => <a key={l.href} href={l.href}>{l.label}</a>)}
                <a href="#demo">Demo</a>
              </nav>
            </details>
          </div>
        </div>
      </header>

      <main id="conteudo">
        <section className={styles.hero} aria-labelledby="titulo">
          <Image className={styles.heroImage} src="/categorias/v-cortada.webp" fill sizes="(min-width: 1440px) 1400px, 100vw" preload alt="" />
          <div className={styles.heroShade} />
          <div className={styles.heroBody}>
            <p className={styles.kicker}><span /> Vôlei & basquete · grátis para treinar</p>
            <h1 id="titulo">Treine vôlei<br /> <em>e basquete.</em></h1>
            <p className={styles.lead}>Siga trilhas por nível, meça seu salto com a câmera do celular e dispute ligas com outros atletas. O Rafael, nosso treinador virtual, te acompanha em cada exercício.</p>
            <div className={styles.actions}>
              <StartLink>Começar a treinar</StartLink>
              <a className={styles.secondary} href="#planos">Ver planos <span aria-hidden="true">↓</span></a>
            </div>
            <dl className={styles.stats}>
              {stats.map(s => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
            </dl>
          </div>
        </section>

        <div className={styles.sportStrip} aria-label="Recursos do Atleta10">
          <a href="#esportes">Vôlei e basquete</a><span aria-hidden="true">✦</span>
          <a href="#recursos">Medição pela câmera</a><span aria-hidden="true">✦</span>
          <a href="#recursos">Evolução e ligas</a><span aria-hidden="true">✦</span>
          <a href="#planos">Grátis para treinar</a>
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
        </section>

        <section className={styles.showcase} id="recursos" aria-labelledby="recursos-titulo">
          <div className={styles.section}>
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>Recursos</p>
                <h2 id="recursos-titulo">Treine. Evolua. <em>Compita.</em></h2>
              </div>
              <p>Tudo o que o Atleta10 faz pelo seu jogo, do primeiro nível ao ranking com os amigos.</p>
            </div>
            <SiteTabs label="Recursos do Atleta10" items={features} tone="dark" />
          </div>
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

        <section className={`${styles.section} ${styles.audienceSection}`} id="para-quem" aria-labelledby="para-quem-titulo">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Para quem é</p>
              <h2 id="para-quem-titulo">Um app, quatro jogos.</h2>
            </div>
            <p>Quem treina por lazer, quem quer ser visto, quem procura talentos e quem apoia o esporte.</p>
          </div>
          <SiteTabs label="Para quem é o Atleta10" items={audiences} />
        </section>

        <section className={styles.pricing} id="planos" aria-labelledby="planos-titulo">
          <div className={styles.section}>
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>Planos e valores</p>
                <h2 id="planos-titulo">Grátis para treinar.<br /> <em>Pro para ir além.</em></h2>
              </div>
              <p>O treino é sempre gratuito. A cobrança vale só para quem busca carreira ou bolsa e para quem recruta.</p>
            </div>
            <Pricing />
          </div>
        </section>

        <section className={styles.section} id="privacidade" aria-labelledby="privacidade-titulo">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Privacidade e segurança</p>
              <h2 id="privacidade-titulo">Seu jogo, seus dados.</h2>
            </div>
            <p>O cadastro é para maiores de 18 anos. Medição experimental não altera moedas, tentativas nem o ranking oficial.</p>
          </div>
          <ul className={styles.trust}>
            {privacy.map(p => <li key={p.title}><h3>{p.title}</h3><p>{p.text}</p></li>)}
          </ul>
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
            <div>
              <p className={styles.eyebrow}>Perguntas frequentes</p>
              <h2>Antes de entrar<br /> em quadra.</h2>
              <div className={styles.faqCoach}>
                <RafaelFace size={64} />
                <p>Ficou alguma dúvida? O Rafael responde na hora sobre treinos, planos e privacidade.</p>
              </div>
            </div>
            <Faq topics={topics} questions={questions} />
          </div>
        </section>

        <section className={styles.final} aria-labelledby="bora">
          <div><p className={styles.eyebrow}>Vôlei & basquete</p><h2 id="bora">Bora treinar?</h2></div>
          <StartLink>Criar minha conta</StartLink>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <Link href="/" className={styles.brand} aria-label="Atleta10, início"><Image src="/brand/wordmark-white.png" alt="" width={108} height={29} /></Link>
            <p>Salta. Evolui. Aparece.</p>
            <span>Projeto do Hack Brasil 2026</span>
          </div>
          <nav aria-label="Produto"><h2>Produto</h2><a href="#recursos">Recursos</a><a href="#esportes">Esportes</a><a href="#demo">Demo</a><Link href="/download" prefetch={false}>Instalar</Link></nav>
          <nav aria-label="Planos"><h2>Planos</h2><a href="#planos">Grátis</a><a href="#planos">Atleta10 Pro</a><a href="#para-quem">Recrutadores</a></nav>
          <nav aria-label="Ajuda"><h2>Ajuda</h2><a href="#perguntas">Perguntas frequentes</a><a href="#privacidade">Privacidade</a><Link href="/entrar" prefetch={false}>Entrar</Link><Link href="/treinos" prefetch={false}>Abrir app</Link></nav>
        </div>
      </footer>

      <RafaelChat />
    </div>
  );
}
