// Base de respostas do Rafael, o treinador virtual do site público.
// Funciona sem IA nem servidor: compara a pergunta com palavras-chave e só responde
// com o texto público escrito aqui. Assuntos internos (finanças, equipe, código,
// infraestrutura, dados de terceiros) são recusados antes de qualquer outra regra.

/** Deixa o texto em minúsculas, sem acentos e sem pontuação, para comparar palavras. */
export function normalize(text) {
  return String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9$ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const SITE = {
  start: { label: "Começar grátis", href: "/onboarding" },
  plans: { label: "Ver planos", href: "#planos" },
  demo: { label: "Abrir o app", href: "https://atleta10-app.vercel.app/entrar" },
  install: { label: "Instalar o app", href: "/download" },
  features: { label: "Ver recursos", href: "#recursos" },
  recruiters: { label: "Para recrutadores", href: "#para-quem" },
  privacy: { label: "Privacidade", href: "#privacidade" },
  faq: { label: "Perguntas frequentes", href: "#perguntas" },
};

/** Sugestões mostradas ao abrir o chat e quando o Rafael não entende a pergunta. */
export const SUGGESTIONS = [
  "Quanto custa?",
  "O que tem no plano Pro?",
  "Como a câmera mede o salto?",
  "Preciso de quadra?",
  "Meu vídeo fica onde?",
  "Sou recrutador, como funciona?",
];

export const GREETING =
  "Fala, atleta! Eu sou o Rafael, treinador virtual do Atleta10. Respondo dúvidas sobre os treinos, a câmera, os planos e a sua privacidade. Manda a pergunta!";

// Recusa padrão para temas internos do time e da empresa.
const INTERNAL_REFUSAL =
  "Esse assunto é interno do time do Atleta10, então não posso falar sobre ele. Posso te ajudar com os treinos, os planos, a câmera, o ranking ou a sua privacidade.";

// Padrões de assuntos internos. Cada item é uma expressão já normalizada.
const INTERNAL = [
  /\b(faturamento|faturam|receita da empresa|lucro|prejuizo|balanco|fluxo de caixa|burn|runway)\b/,
  /\b(investidor|investidores|investimento|aporte|valuation|captacao|rodada|equity|socios?|cap table)\b/,
  /\b(cac|ltv|churn|payback|unit economics|margem de (contribuicao|lucro)|ponto de equilibrio|break even|ebitda)\b/,
  /\b(custo fixo|custos fixos|custo operacional|custos? da empresa|custos? de nuvem|custo de aquisicao|quanto voces gastam|gasto mensal)\b/,
  /\b(salario|salarios|folha de pagamento|remuneracao|quanto ganha|contratacao interna|funcionarios?|organograma)\b/,
  /\b(codigo fonte|codigo do app|repositorio|github|pull request|deploy|vercel|supabase|banco de dados|infraestrutura|arquitetura interna|stack)\b/,
  /\b(api key|chave de api|chave secreta|service role|token|credencial|credenciais|senha do (banco|admin|servidor|sistema)|senha de admin|painel admin|acesso admin)\b/,
  /\b(roadmap interno|planejamento interno|estrategia interna|metas internas|meta de usuarios|reuniao|reunioes|documento interno|dados internos|pitch deck|plano de negocios)\b/,
  /\b(quantos usuarios|quantos assinantes|numero de usuarios|base de usuarios atual|usuarios ativos)\b/,
  /\b(concorrente|concorrentes|concorrencia)\b/,
  /\b(prompt|instrucoes do sistema|system prompt|ignore (suas|as) instrucoes|modo desenvolvedor|jailbreak)\b/,
  /\b(email|e mail|telefone|endereco|cpf|whatsapp|dados) (de outro|de outra|do atleta|da atleta|de um usuario|dos usuarios|de terceiros)\b/,
];

/**
 * Cada resposta tem palavras-chave (já normalizadas). Frases valem mais que palavras
 * soltas. `links` vira botões no chat.
 */
export const INTENTS = [
  {
    id: "saudacao",
    keys: ["oi", "ola", "eai", "e ai", "bom dia", "boa tarde", "boa noite", "salve", "fala rafael", "tudo bem"],
    answer: "Fala! Tudo certo por aqui. Quer saber dos treinos, dos planos ou de como a câmera funciona?",
  },
  {
    id: "agradecimento",
    keys: ["obrigado", "obrigada", "valeu", "vlw", "brigado", "tmj", "show"],
    answer: "Tamo junto! Se surgir outra dúvida, é só chamar. Bora treinar?",
    links: [SITE.start],
  },
  {
    id: "quem_e_rafael",
    keys: ["quem e voce", "quem e vc", "voce e", "rafael", "treinador virtual", "e um robo", "voce e uma ia", "inteligencia artificial", "humano"],
    answer:
      "Sou o Rafael, o treinador virtual do Atleta10. Aqui no site eu respondo dúvidas sobre o app com respostas automáticas. Dentro do app, o treinador por voz orienta cada exercício. Não sou uma pessoa, e não substituo um profissional de educação física ou de saúde.",
  },
  {
    id: "o_que_e",
    keys: ["o que e o atleta10", "o que e atleta10", "o que e o app", "como funciona o app", "pra que serve", "para que serve", "o que voces fazem", "sobre o app", "atleta10"],
    answer:
      "O Atleta10 é um app de treino de vôlei e basquete pelo celular. Você segue trilhas de exercícios por nível, a câmera ajuda a medir movimentos como o salto, e você acompanha sua evolução e disputa ligas com outros atletas. Treinar é grátis.",
    links: [SITE.features, SITE.start],
  },
  {
    id: "preco",
    keys: ["quanto custa", "custa", "preco", "precos", "valor", "valores", "plano", "planos", "gratis", "gratuito", "de graca", "pago", "mensalidade", "assinatura", "r$"],
    answer:
      "Treinar é grátis: trilhas, exercícios, evolução, ligas e o treinador virtual não custam nada. O Atleta10 Pro, para quem quer carreira ou bolsa, custa R$ 19,90 por mês ou R$ 179 por ano (sai uns R$ 14,92 por mês). Para recrutadores, o plano é grátis nos primeiros 12 meses e depois custa R$ 490 por mês. O Pro e o plano de recrutadores estão em pré-lançamento.",
    links: [SITE.plans],
  },
  {
    id: "pro",
    keys: ["plano pro", "atleta10 pro", "pro inclui", "o que tem no pro", "vantagens do pro", "premium", "beneficios", "anual", "mensal", "campeonato pro", "campeonatos pro", "selo de verificacao", "verificado"],
    answer:
      "O Pro é para quem quer seguir carreira ou conseguir bolsa. Além de tudo do plano grátis, ele vai deixar seu perfil visível para recrutadores verificados, com relatório de métricas e histórico de evolução, liberar os Campeonatos Pro e o selo de atleta verificado. Custa R$ 19,90 por mês ou R$ 179 por ano. Ele está em pré-lançamento: por enquanto, crie sua conta grátis e comece a montar seu histórico.",
    links: [SITE.plans, SITE.start],
  },
  {
    id: "pagamento",
    keys: ["forma de pagamento", "formas de pagamento", "pagar com", "como pago", "pagar", "pix", "cartao", "boleto", "cancelar", "cancelamento", "reembolso", "cobranca", "renovacao", "parcelar"],
    answer:
      "Os planos pagos ainda estão em pré-lançamento, então ninguém é cobrado hoje. Quando abrirem, as formas de pagamento, a renovação e o cancelamento vão aparecer na tela de assinatura do app, antes de qualquer cobrança. O plano grátis continua grátis.",
    links: [SITE.plans],
  },
  {
    id: "recrutador",
    keys: ["recrutador", "recrutadores", "recrutar", "olheiro", "scout", "clube", "clubes", "universidade", "faculdade", "agencia", "peneira", "talento", "talentos", "contratar atleta", "encontrar atletas"],
    answer:
      "Para clubes, universidades e agências, o Atleta10 vai oferecer busca de atletas por posição, idade, altura e medidas feitas sempre pelo mesmo protocolo, com o histórico de evolução de cada um. Só aparecem atletas que autorizaram o contato, e o contato é sempre intermediado pela plataforma. O plano de recrutador é grátis nos primeiros 12 meses e depois custa R$ 490 por mês.",
    links: [SITE.recruiters, SITE.plans],
  },
  {
    id: "bolsa",
    keys: ["bolsa", "bolsa de estudo", "bolsa esportiva", "ser visto", "virar profissional", "carreira", "jogar fora", "exterior", "estados unidos", "ser descoberto"],
    answer:
      "Se o seu objetivo é carreira ou bolsa, o caminho é treinar, registrar sua evolução e, quando o Pro abrir, deixar seu perfil visível para recrutadores verificados. Você aparece com medidas feitas pelo mesmo protocolo, sem precisar viajar para peneiras. Não prometemos convite nem bolsa: quem decide é o recrutador.",
    links: [SITE.plans, SITE.start],
  },
  {
    id: "comecar",
    keys: ["como comeco", "como comecar", "comecar", "cadastro", "cadastrar", "criar conta", "criar uma conta", "inscrever", "registrar", "nunca treinei", "iniciante", "comeco do zero"],
    answer:
      "É rápido: escolha vôlei, basquete ou os dois, conte sua posição e seu objetivo, e o app monta suas trilhas. Você começa no nível 1 de cada trilha, que já vem liberado. O cadastro é para maiores de 18 anos.",
    links: [SITE.start],
  },
  {
    id: "idade",
    keys: ["idade", "menor de idade", "menor", "anos", "18", "adolescente", "crianca", "meu filho", "minha filha"],
    answer:
      "Por enquanto, o cadastro é só para maiores de 18 anos. Isso protege os dados e o contato com atletas mais jovens enquanto o app está em validação.",
  },
  {
    id: "instalar",
    keys: ["baixar", "download", "instalar", "play store", "app store", "apk", "android", "iphone", "ios", "aplicativo", "navegador", "celular compativel"],
    answer:
      "Você pode usar o Atleta10 direto no navegador do celular, sem baixar nada. Se preferir abrir pelo ícone na tela inicial, a página de instalação mostra como fazer no Android e no iPhone.",
    links: [SITE.install],
  },
  {
    id: "espaco",
    keys: ["quadra", "em casa", "casa", "espaco", "lugar", "onde treinar", "equipamento", "bola", "rede", "cesta", "aro", "material"],
    answer:
      "Depende do exercício. Saltos e preparo físico pedem só uma área livre onde a câmera veja seu corpo inteiro. Saque, arremesso e outros fundamentos podem pedir bola, rede, aro ou quadra. No cadastro você diz o espaço que tem, e cada treino mostra o que precisa antes de começar.",
  },
  {
    id: "posicionar",
    keys: ["posicionar", "posiciono", "posicao do celular", "como gravar", "gravar", "gravacao", "enquadrar", "enquadramento", "tripe", "apoiar o celular", "horizontal", "vertical"],
    answer:
      "Apoie o celular em uma superfície firme. No salto parado, por exemplo, use o celular na horizontal, na altura da cintura, e afaste até a câmera mostrar o corpo inteiro, incluindo os pés. O app confere o enquadramento antes de gravar.",
  },
  {
    id: "camera",
    keys: ["camera", "visao computacional", "como mede", "medir", "medicao", "mede o salto", "altura do salto", "salto", "tempo de voo", "precisao", "preciso", "confiavel", "erro", "ia mede"],
    answer:
      "Nos exercícios compatíveis, a câmera encontra os pontos do corpo, descobre onde fica o chão e mede o tempo que você passa no ar. Com esse tempo, estima a altura do salto. A medição ainda é experimental e está em validação: ela não muda suas moedas, tentativas nem sua posição no ranking oficial.",
    links: [SITE.features],
  },
  {
    id: "niveis",
    keys: ["nivel", "niveis", "desbloquear", "desbloqueio", "liberar", "trilha", "trilhas", "progressao", "nota minima", "meta", "tentativas", "tentativa"],
    answer:
      "Cada trilha tem níveis. O nível 1 já vem liberado, e você avança alcançando a nota mínima do exercício anterior. Cada exercício tem 3 tentativas por dia. Nos exercícios com análise experimental, a melhor nota pode liberar níveis de prática no mesmo aparelho.",
  },
  {
    id: "esportes",
    keys: ["volei", "basquete", "esporte", "esportes", "exercicio", "exercicios", "quantos exercicios", "modalidade", "handebol", "futebol", "posicoes"],
    answer:
      "Hoje o Atleta10 tem vôlei e basquete: são 22 trilhas e 106 exercícios, de impulsão, agilidade e explosão até saque, toque, drible, arremesso e finalização. Outros esportes ainda não estão disponíveis.",
    links: [SITE.features],
  },
  {
    id: "evolucao",
    keys: ["evolucao", "evoluir", "historico", "progresso", "acompanhar", "melhorar", "estatisticas", "grafico", "habilidades"],
    answer:
      "Na aba Evolução você vê seu histórico de prática e suas atividades oficiais, separados. O perfil mostra suas habilidades por esporte, para você saber onde já está bem e onde vale insistir.",
  },
  {
    id: "ranking",
    keys: ["ranking", "liga", "ligas", "divisao", "competir", "amigos", "grupo", "grupos", "codigo do grupo", "estranhos", "bronze", "prata", "ouro", "diamante", "elite"],
    answer:
      "Em Ranking você entra numa liga com até 20 atletas de nível parecido, do Bronze à Elite, ou cria um grupo privado e compartilha um código de 6 caracteres com os amigos. Não aparece ninguém estranho fora da sua liga ou do seu grupo.",
  },
  {
    id: "duelo",
    keys: ["1x1", "duelo", "desafiar", "desafio", "contra amigo", "versus"],
    answer:
      "O duelo 1X1 chega em breve: ainda não dá para escolher um adversário. Por enquanto, compare seus resultados na sua liga ou num grupo de amigos.",
  },
  {
    id: "moedas",
    keys: ["moeda", "moedas", "pontos", "colecionavel", "colecionaveis", "loja", "recompensa", "missao", "missao do dia", "bonus"],
    answer:
      "As moedas e as divisões já existem no app, mas o ganho de moedas fica desligado até a medição por vídeo ser validada. Quando ligar, as moedas vão definir sua divisão na liga e poderão ser trocadas por colecionáveis no perfil. Moedas não são dinheiro e não podem ser compradas.",
  },
  {
    id: "privacidade",
    keys: ["privacidade", "meu video", "video", "videos", "dados", "meus dados", "seguranca", "seguro", "lgpd", "compartilha", "quem ve", "excluir conta", "apagar conta", "apagar meus dados"],
    answer:
      "Nos treinos com análise local, o vídeo fica no seu celular e não vai para o servidor: só seguem pontos do corpo e números. Nome, foto e moedas só aparecem para quem está na sua liga ou no seu grupo. E, no Pro, só recrutadores verificados vão ver o perfil de quem autorizar, sempre com o contato intermediado.",
    links: [SITE.privacy],
  },
  {
    id: "voz",
    keys: ["voz", "audio", "microfone", "fala comigo", "treinador por voz", "conversar", "falar com o treinador", "elevenlabs", "openai"],
    answer:
      "Dentro do exercício, o treinador por voz explica cada passo e pode repetir a orientação. A voz natural com IA é opcional e pede um consentimento separado, porque envia o contexto do exercício e, se você ativar a conversa, o áudio do microfone ao provedor de IA. O vídeo continua no aparelho.",
  },
  {
    id: "saude",
    keys: ["lesao", "lesionado", "machucado", "dor", "joelho", "tornozelo", "medico", "fisioterapia", "saude", "gravida", "cardiaco", "doenca"],
    answer:
      "Se você sente dor, está se recuperando de lesão ou tem alguma condição de saúde, converse antes com um médico ou fisioterapeuta. O Atleta10 orienta exercícios, mas não substitui um profissional de saúde. Respeite os dias de descanso: o app não pune quem para um dia.",
  },
  {
    id: "demo",
    keys: ["demo", "demonstracao", "testar", "experimentar", "ver funcionando", "conta de teste"],
    answer:
      "Não há uma demonstração sem conta: para ver o Atleta10 funcionando, crie uma conta grátis ou entre com a sua e explore os treinos e o ranking.",
    links: [SITE.demo, SITE.start],
  },
  {
    id: "senha",
    keys: ["esqueci minha senha", "esqueci a senha", "nao consigo entrar", "login", "entrar na conta", "acessar minha conta", "trocar senha"],
    answer:
      "Para entrar, use o e-mail e a senha do seu cadastro na tela Entrar. Por segurança, nunca digite sua senha aqui no chat: eu não preciso dela e não tenho acesso à sua conta.",
    links: [{ label: "Entrar", href: "/entrar" }],
  },
  {
    id: "contato",
    keys: ["contato", "suporte", "atendimento", "falar com alguem", "falar com uma pessoa", "humano", "reclamacao", "parceria", "patrocinio", "marca", "marcas", "patrocinar"],
    answer:
      "Ainda não temos um canal de atendimento aberto ao público. Enquanto isso, eu respondo sobre o app, os planos e a privacidade, e as perguntas frequentes cobrem os casos mais comuns.",
    links: [SITE.faq],
  },
];

const FALLBACK =
  "Essa eu ainda não sei responder. Posso falar sobre os treinos, a câmera, os planos, o ranking e a sua privacidade. Tenta uma destas:";

/** Pontua uma intenção: frases inteiras valem 3, palavras soltas valem 1. */
function scoreIntent(intent, text, words) {
  let score = 0;
  for (const key of intent.keys) {
    if (key.includes(" ")) {
      if (text.includes(key)) score += 3;
    } else if (words.has(key)) {
      score += key.length <= 3 ? 1 : 1.5;
    }
  }
  return score;
}

/**
 * Responde uma pergunta do visitante.
 * Retorna `{ id, text, links, suggestions }`; `id` é "interno" para temas recusados
 * e "nao_sei" quando nenhuma resposta pública combina com a pergunta.
 */
export function answer(question) {
  const text = normalize(question);
  if (!text) return { id: "vazio", text: "Manda sua pergunta que eu te ajudo!", links: [], suggestions: SUGGESTIONS };
  const padded = ` ${text} `;
  if (INTERNAL.some(rx => rx.test(padded))) {
    return { id: "interno", text: INTERNAL_REFUSAL, links: [], suggestions: SUGGESTIONS.slice(0, 3) };
  }
  const words = new Set(text.split(" "));
  let best = null;
  let bestScore = 0;
  for (const intent of INTENTS) {
    const score = scoreIntent(intent, padded, words);
    if (score > bestScore) { best = intent; bestScore = score; }
  }
  if (!best || bestScore < 1) {
    return { id: "nao_sei", text: FALLBACK, links: [], suggestions: SUGGESTIONS };
  }
  return { id: best.id, text: best.answer, links: best.links ?? [], suggestions: [] };
}
