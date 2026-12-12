import Link from "next/link";

// Apresentação pública do Atleta10 para quem ainda não entrou. O texto segue o contrato de
// mensagem (.engineering/CONTRACTS.md): só descreve o que existe no código e marca o que é
// experimental. Sem hooks nem dados da sessão, para sair pronta no HTML gerado no build.
const STEPS = [
  { title: "Conte como você joga", text: "Escolha vôlei, basquete ou os dois, sua posição, seu objetivo e o espaço que você tem para treinar." },
  { title: "Siga uma trilha", text: "São 106 exercícios em 22 trilhas como impulsão, saque, bloqueio, passe, arremesso e rebote, cada um com vídeo de referência e níveis." },
  { title: "Grave com o guia de câmera", text: "O app confere ao vivo se o celular está nivelado, se você está enquadrado e onde estão os alvos antes de gravar." },
  { title: "Acompanhe e compare", text: "Veja o histórico das suas gravações na tela de evolução e entre numa liga de até 20 pessoas ou num grupo privado com código. A pontuação por moedas ainda não é concedida." },
];

const STATUS = [
  { label: "Funciona hoje", items: ["Catálogo de 106 exercícios em 22 trilhas de vôlei e basquete", "Vídeo de referência e níveis em cada trilha", "Guia de câmera ao vivo para posicionar o celular", "Ligas de até 20 pessoas e grupos privados por código (a pontuação por moedas ainda não é concedida)", "Instalação no celular como app (Android ou navegador)"] },
  { label: "Em validação", items: ["Análise de movimento pela câmera: roda no próprio celular e ainda é experimental, sem nota oficial", "Moedas e divisões: a economia está pronta, mas o ganho fica desligado até a medição ser validada", "Treinador por voz, experimental e só para maiores de 18 anos"] },
];

const SHOTS = [
  { src: "/landing/trilha.webp", alt: "Trilha de impulsão do vôlei com seis níveis, três deles liberados", caption: "Trilha com níveis, do básico ao avançado" },
  { src: "/landing/exercicio.webp", alt: "Tela de um exercício de bloqueio com vídeo de referência e instruções", caption: "Exercício com passo a passo e vídeo de referência" },
];

export default function Landing() {
  return (
    <main className="landing">
      <header className="landing-top">
        <img src="/landing/wordmark.webp" alt="Atleta10" width={106} height={28} />
        <Link href="/entrar" className="landing-link">Entrar</Link>
      </header>

      <section className="landing-hero" aria-labelledby="landing-title">
        <p className="landing-kicker">Vôlei e basquete · gratuito · no celular</p>
        <h1 id="landing-title">Treino de vôlei e basquete para quem treina sozinho</h1>
        <p className="landing-lead">
          O Atleta10 é um app gratuito para atletas amadores sem técnico ou time: trilhas de exercícios com
          vídeo de referência, guia de câmera no celular e ranking em ligas pequenas ou com seus amigos.
        </p>
        <p className="landing-lead">
          Na prática: você sabe o que treinar em cada nível, posiciona o celular do jeito certo antes de gravar
          e acompanha o histórico das suas gravações, sem precisar de técnico.
        </p>
        <div className="landing-cta">
          <Link href="/onboarding" className="btn btn-lime">Começar grátis</Link>
          <Link href="/entrar" className="btn btn-ghost">Já tenho conta</Link>
        </div>
      </section>

      <section className="landing-section" aria-labelledby="landing-problem">
        <h2 id="landing-problem">O problema</h2>
        <p>
          Quem joga vôlei ou basquete fora de um clube treina sem orientação e sem saber se está evoluindo.
          Para ser visto, depende de peneiras presenciais, que custam viagem e dinheiro, ou de vídeos
          caseiros sem padrão, que não permitem comparar um atleta com outro.
        </p>
      </section>

      <section className="landing-section" aria-labelledby="landing-how">
        <h2 id="landing-how">Como funciona</h2>
        <ol className="landing-steps">
          {STEPS.map((s, i) => (
            <li key={s.title}><span aria-hidden="true">{i + 1}</span><div><h3>{s.title}</h3><p>{s.text}</p></div></li>
          ))}
        </ol>
      </section>

      <section className="landing-section" aria-labelledby="landing-shots">
        <h2 id="landing-shots">Telas do app</h2>
        <p>Telas reais do app em uma conta de demonstração. O saldo e os valores de moedas são ilustrativos: o ganho de moedas está desligado até a medição ser validada.</p>
        <div className="landing-shots">
          {SHOTS.map(s => (
            <figure key={s.src}><img src={s.src} alt={s.alt} width={200} height={433} loading="lazy" decoding="async" /><figcaption>{s.caption}</figcaption></figure>
          ))}
        </div>
      </section>

      <section className="landing-section" aria-labelledby="landing-status">
        <h2 id="landing-status">O que já funciona e o que está em validação</h2>
        <div className="landing-status">
          {STATUS.map(g => (
            <div key={g.label}><h3>{g.label}</h3><ul>{g.items.map(i => <li key={i}>{i}</li>)}</ul></div>
          ))}
        </div>
      </section>

      <section className="landing-section" aria-labelledby="landing-privacy">
        <h2 id="landing-privacy">Privacidade</h2>
        <p>
          O vídeo da gravação fica só no seu celular: a análise de movimento roda no aparelho e nenhum
          vídeo é enviado ao servidor. Cada conta é isolada no banco de dados, e no ranking aparecem
          apenas nome, foto e saldo de moedas para quem está na mesma liga ou grupo.
        </p>
      </section>

      <section className="landing-section landing-final" aria-labelledby="landing-start">
        <h2 id="landing-start">Comece pelo celular</h2>
        <p>Use no navegador ou instale como app. Criar conta é gratuito e exige 18 anos ou mais.</p>
        <div className="landing-cta">
          <Link href="/onboarding" className="btn btn-lime">Começar grátis</Link>
          <Link href="/download" className="btn btn-ghost">Instalar o Atleta10</Link>
        </div>
      </section>

      <footer className="landing-foot">
        <p>Atleta10 · projeto do Hack Brasil 2026 · <a href="https://github.com/Lucas-Andrade-Silva/atleta10">código aberto no GitHub</a></p>
      </footer>
    </main>
  );
}
