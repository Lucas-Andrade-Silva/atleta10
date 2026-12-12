// Perguntas frequentes da página inicial. Fonte única: o FAQ visível (src/app/page.tsx) e o
// FAQPage em JSON-LD (src/lib/structured-data.ts) leem esta mesma lista.
import type { Question } from "@/components/site/faq";

export const topics = ["Começar", "Treino e câmera", "Planos e valores", "Privacidade"];

export const questions: Question[] = [
  { topic: "Começar", question: "Posso começar mesmo se nunca treinei?", answer: "Sim. Você escolhe vôlei, basquete ou os dois no cadastro e começa no primeiro nível de cada trilha. As instruções e o vídeo de referência mostram como fazer o exercício. O cadastro é para maiores de 18 anos." },
  { topic: "Começar", question: "Preciso baixar o app?", answer: "Você pode usar o Atleta10 no navegador do celular. Se preferir abrir pelo ícone na tela inicial, a página de instalação mostra as opções disponíveis." },
  { topic: "Treino e câmera", question: "Dá para treinar em casa ou preciso de uma quadra?", answer: "Depende do exercício. Práticas como o salto parado pedem uma área livre e espaço para enquadrar o corpo inteiro. Saques, arremessos e outros fundamentos podem exigir bola, rede, aro ou quadra. Confira as instruções do treino antes de começar." },
  { topic: "Treino e câmera", question: "Como posiciono o celular para gravar?", answer: "Apoie o celular em uma superfície firme. No salto parado, por exemplo, o app orienta a usar o celular na horizontal, na altura da cintura. Afaste o aparelho até que a câmera mostre o corpo inteiro, incluindo os pés." },
  { topic: "Treino e câmera", question: "O que a câmera consegue avaliar?", answer: "Em exercícios compatíveis, a visão computacional estima aspectos do movimento, como a altura do salto. A análise é experimental e não altera suas moedas, tentativas nem posição no ranking oficial." },
  { topic: "Treino e câmera", question: "Como desbloqueio níveis e acompanho minha evolução?", answer: "O nível 1 de cada trilha já está liberado. Alcance a meta do exercício anterior para avançar. Nos exercícios com análise experimental, a melhor nota pode liberar níveis de prática no mesmo aparelho. A aba Evolução mostra o histórico de prática separado das atividades oficiais." },
  { topic: "Planos e valores", question: "O Atleta10 é grátis?", answer: "Sim. Trilhas, exercícios, medição experimental, evolução, ligas e o treinador virtual são gratuitos. O Atleta10 Pro, para quem quer carreira ou bolsa, custa R$ 19,90 por mês ou R$ 179 por ano." },
  { topic: "Planos e valores", question: "O que o Pro acrescenta?", answer: "O Pro está em pré-lançamento e ninguém é cobrado hoje. A proposta é deixar seu perfil visível para recrutadores verificados, com relatório de métricas e histórico de evolução, e dar acesso aos Campeonatos Pro e ao selo de atleta verificado." },
  { topic: "Planos e valores", question: "Quanto custa para recrutadores?", answer: "Clubes, universidades e agências usam grátis nos primeiros 12 meses. Depois, o plano de recrutador custa R$ 490 por mês." },
  { topic: "Planos e valores", question: "Como treino com amigos e para que servem as moedas?", answer: "Em Ranking, você pode entrar numa liga ou criar um grupo privado e compartilhar o código com amigos. As moedas e as divisões já existem no app, mas o ganho de moedas fica desligado até a medição por vídeo ser validada. Moedas não são dinheiro e não podem ser compradas." },
  { topic: "Privacidade", question: "Meu vídeo fica onde? E o áudio do treinador?", answer: "Nos treinos com análise local, o vídeo fica no aparelho. O treinador por voz pede um consentimento separado para enviar contexto do exercício e, se você ativar a conversa, áudio do microfone ao provedor de IA." },
  { topic: "Privacidade", question: "Quem pode ver meu perfil?", answer: "Nome, foto e moedas só aparecem para quem está na sua liga ou no seu grupo. Quando o Pro abrir, recrutadores verificados verão o perfil de quem autorizou, e o contato será sempre intermediado pela plataforma." },
];
