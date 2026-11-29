# Catálogo de exercícios com progressão: vôlei e basquete

> Atleta10 (antigo MOVA Brasil), Hack Brasil 2026. Escrito em 29/11/2026.
> Base: catálogo atual em `src/lib/catalog.ts` (8 grupos, 19 exercícios), o benchmark de modelos
> ([benchmark-bola-pose-volei-basquete.md](benchmark-bola-pose-volei-basquete.md)) e o que se sabe publicamente do aiScout.

## 1. O que o aiScout faz (e o que não dá para saber)

Fontes públicas lidas em 29/11/2026. O site oficial (aiscout.io) recusou conexão e a página do Google Play veio vazia.

- **Biblioteca de drills:** "75 exercises" em 2024, cada um com vídeo de instrução ([WRAL/CNN](https://www.wral.com/story/top-soccer-clubs-are-using-an-ai-powered-app-to-scout-future-stars/21307909/)). A biblioteca "constantly being updated" ([App Store](https://apps.apple.com/us/app/aiscout/id1508291341)). Exemplos citados: *stepovers*, flexões, saltos e sprint de 10 m ([Medical Xpress](https://medicalxpress.com/news/2024-08-ai-football-scouts-unearth-hidden.html)).
- **Eixos avaliados:** habilidades atléticas, cognitivas e técnicas ([Wikipedia](https://en.wikipedia.org/wiki/AiScout)); tempo de reação, velocidade, equilíbrio, agilidade e fadiga (Medical Xpress).
- **Nota:** pontuação automática por IA, filtrável por idade, gênero e posição. **Cada clube define o próprio benchmark** fazendo os atletas da base executarem os mesmos drills ("beating your Chelsea standard", WRAL).
- **Progressão:** não há documentação pública de níveis travados. O único bloqueio registrado é de 2021, numa peneira de parceiro (Reliance): era preciso completar todos os drills da etapa 1 para liberar a etapa 2, sem nota mínima.
- **Atletas famosos:** nada indica que o aiScout use imagem de jogador famoso nos drills. O que existe são **parcerias licenciadas e pagas** com clubes (Chelsea, Burnley, MLS), que servem de referência de desempenho, não de imagem.

**O que vale copiar:** muitos drills curtos, cada um com vídeo de instrução e uma métrica clara, e uma régua de referência ("nível academia") em vez de um recorde de celebridade.

**Onde o Atleta10 pode ir além:** trilhas por fundamento com progressão travada por nota, como o próprio usuário pediu.

## 2. Regra de progressão (desbloqueio)

**Regra pedida:** em cada categoria, o nível 1 está sempre liberado. O nível seguinte só libera quando o atleta conclui o anterior com nota igual ou maior que a nota de desbloqueio. Exercícios travados podem ser **abertos e lidos** (instruções, o que mede, referência), mas os botões **Começar** e **Enviar vídeo** ficam desativados, com o aviso: *"Faça 60 pontos em Toque parado para liberar"*.

Proposta de modelo de dados, que acrescenta campos ao tipo `Exercise` atual:

```ts
type Exercise = {
  // ...campos atuais
  category: string;      // ex.: "v-toque" (substitui/especializa "group")
  level: 1 | 2 | 3 | 4 | 5;
  requires?: string;     // id do exercício anterior na trilha (nível 1 não tem)
  unlockScore: number;   // nota mínima NESTE exercício para liberar o próximo
};

// liberado = nível 1 OU melhor nota no exercício exigido >= unlockScore dele
function isUnlocked(ex: Exercise, best: Record<string, number>) {
  if (!ex.requires) return true;
  const prev = findExercise(ex.requires)!;
  return (best[prev.id] ?? 0) >= prev.unlockScore;
}
```

- **A melhor nota vale para sempre.** Uma tentativa ruim depois não trava de novo o que já foi liberado.
- **O limite de 3 tentativas por dia continua valendo**, inclusive no nível 1. Ele cria a vontade de voltar no dia seguinte.
- **A missão do dia só sorteia exercícios liberados.** Hoje `dailyMission` sorteia entre todos.
- **A verificação acontece também no servidor.** A API que recebe o vídeo recusa um exercício travado, para que uma chamada direta não pule a regra.
- **Conquista nova:** "Trilha completa" ao chegar ao último nível de uma categoria.

## 3. Catálogo proposto

Legenda da coluna **Mede com**:
- **P** = só pose (pronto hoje: MediaPipe no aparelho, RTMPose no servidor)
- **P+B** = pose + bola (motor de bola do PR #4: WASB no vôlei, YOLO11x no basquete)
- **+A** = precisa também detectar o aro ou a rede (não existe hoje)
- **+Z** = precisa de marca/zona calibrada na quadra (não existe hoje)
- **✕** = não é medível com confiança por um celular fixo; fica como treino guiado, com contagem declarada ou por tempo

Os níveis vão do mais simples ao mais difícil. **A nota de desbloqueio sugerida é 60/100 em todos os níveis**, para ajustar depois com dados reais.

### 3.1 Vôlei (11 categorias, 50 exercícios)

**Impulsão (salto vertical)**
1. Salto parado com contramovimento: altura pelo tempo de voo (**P**)
2. Bloqueio parado, braços estendidos: altura e alcance da mão (**P**)
3. Salto de ataque com passada de 2 passos (**P**)
4. Salto de ataque com passada de 3 passos (**P**)
5. Saltos repetidos de bloqueio (5 seguidos): altura média e queda entre o 1º e o 5º (**P**)

**Agilidade e deslocamento**
1. Passo lateral entre duas marcas por 20 s (**P**)
2. Deslocamento de bloqueio com passo cruzado (**P**)
3. Sprint de defesa de 3 m, saindo da base (**P**)
4. Deslocamento em "M" na quadra de 9 m (**P**, +Z para validar as marcas)
5. Reação a sinal: luz ou som do app indica o lado (**P**; tempo de reação medido pelo app)

**Explosão e força**
1. Agachamento livre: profundidade e ritmo (**P**)
2. Agachamento com salto (**P**)
3. Saltos contínuos: tempo de contato com o chão (índice de reatividade) (**P**)
4. Salto lateral sobre linha por 20 s (**P**)
5. Afundo com salto alternado (**P**)

**Toque (levantamento)**
1. Toque parado contra a parede: contagem e ritmo (**P+B**)
2. Toque contínuo acima da cabeça: toques seguidos e altura da bola (**P+B**)
3. Toque alternando alto e baixo (**P+B**)
4. Toque com deslocamento lateral (**P+B**)
5. Levantamento para alvo, bola cai na marca (**P+B+Z**)

**Manchete (recepção)**
1. Manchete contra a parede (**P+B**)
2. Manchete contínua: contagem e estabilidade da altura (**P+B**)
3. Manchete alternando toque e manchete (**P+B**)
4. Manchete com deslocamento lateral (**P+B**)
5. Recepção dirigida a alvo (**P+B+Z**)

**Saque**
1. Saque por baixo: técnica (pose) e bola passa a rede (**P+B+A**)
2. Saque por cima parado: altura do contato e braço estendido (**P+B**)
3. Saque por cima na zona (**P+B+Z**)
4. Saque viagem (com salto): altura do salto e do contato (**P+B**)
5. Saque flutuante na zona (**P+B+Z**; o efeito da bola é ✕)

**Ataque (cortada)**
1. Movimento de ataque sem bola: braço em arco e cotovelo alto (**P**)
2. Ataque parado contra a parede (**P+B**)
3. Ataque com passada, bola lançada (**P+B**)
4. Ataque na diagonal ou na paralela para zona (**P+B+Z**)
5. Velocidade da bola no ataque (**P+B**; exige câmera fixa e escala conhecida)

**Bloqueio**
1. Posição de mãos no bloqueio, sem salto (**P**)
2. Bloqueio parado: altura e tempo no ar (**P**)
3. Bloqueio com deslocamento lateral e salto (**P**)
4. Bloqueio duplo sincronizado com parceiro (**P**, duas pessoas)

**Defesa**
1. Base de defesa: altura do quadril e abertura dos pés (**P**)
2. Defesa de bola lançada à frente (**P+B**)
3. Defesa com deslocamento lateral (**P+B**)
4. Mergulho e rolamento (✕; risco de lesão, fica só como treino guiado)

**Preparação e mobilidade**
1. Prancha: tempo e alinhamento do corpo (**P**)
2. Mobilidade de ombro: amplitude do braço (**P**)
3. Equilíbrio unipodal: oscilação do quadril (**P**)
4. Aterrissagem segura: valgo de joelho na queda (**P**; útil para prevenção de lesão)

**Resistência específica**
1. Circuito de 30 s de saltos e deslocamentos: queda de desempenho (**P**)
2. Repetições de sprint de 3 m: índice de fadiga (**P**)
3. Toque contínuo por 60 s: queda de altura ao longo do tempo (**P+B**)

### 3.2 Basquete (11 categorias, 55 exercícios)

**Impulsão**
1. Salto parado com contramovimento (**P**)
2. Rebote parado, as duas mãos acima (**P**)
3. Alcance no aro: altura máxima da mão (**P**; +A para comparar com o aro)
4. Salto com 2 passos (ritmo de bandeja) (**P**)
5. Saltos repetidos de rebote (5 seguidos) (**P**)

**Agilidade**
1. Deslize defensivo entre marcas por 20 s (**P**)
2. Sprint 5-10-5 (**P**)
3. Corrida em "T" (*T-drill*) (**P**, +Z)
4. Fechamento de espaço (*closeout*): sprint e base (**P**)
5. Reação a sinal com mudança de direção (**P**)

**Explosão e força**
1. Agachamento livre (**P**)
2. Agachamento com salto (**P**)
3. Saltos contínuos: tempo de contato (**P**)
4. Salto unipodal, com cada perna (**P**)
5. Salto lateral sobre linha (**P**)

**Controle de bola (drible)**
1. Drible parado com a mão dominante: dribles por segundo (**P+B**)
2. Drible com a mão não dominante (**P+B**)
3. Drible alternado (*crossover*) (**P+B**)
4. Drible baixo, abaixo do joelho (**P+B**)
5. Drible entre as pernas (**P+B**)
6. Drible por trás das costas (**P+B**)
7. Drible com deslocamento: zigue-zague entre marcas (**P+B**, +Z)
8. Dois dribles combinados, sequência cronometrada (**P+B**)

**Passe**
1. Passe de peito contra a parede: contagem e ritmo (**P+B**)
2. Passe picado contra a parede (**P+B**)
3. Passe por cima da cabeça (**P+B**)
4. Passe com uma mão após drible (**P+B**)
5. Passe para alvo na parede (**P+B+Z**)

**Arremesso**
1. Mecânica sem bola: cotovelo, alinhamento e extensão do punho (**P**)
2. Arremesso de perto, a 1 m do aro (**P+B+A**)
3. Lance livre (**P+B+A**)
4. Arremesso parado de meia distância (**P+B+A**)
5. Arremesso com salto (*jump shot*): altura e tempo de soltura (**P+B+A**)
6. Arremesso de 3 pontos (**P+B+A**)
7. Arremesso após drible (*pull-up*) (**P+B+A**)

**Finalização**
1. Bandeja sem bola: ritmo dos 2 passos (**P**)
2. Bandeja com a mão direita (**P+B+A**)
3. Bandeja com a mão esquerda (**P+B+A**)
4. Bandeja reversa (**P+B+A**)
5. Gancho (*hook*) de perto (**P+B+A**)
6. Finalização com contato (✕; precisa de outra pessoa)

**Rebote**
1. Bloqueio de rebote (*box-out*): posição e base (**P**)
2. Rebote de bola lançada na tabela (**P+B+A**)
3. Rebote e passe de saída (**P+B**)

**Defesa**
1. Base defensiva: quadril baixo e pés abertos (**P**)
2. Deslize com braços ativos (**P**)
3. Contestação de arremesso: salto e mão estendida (**P**)
4. Recuperação após drible do atacante (✕; precisa de outra pessoa)

**Preparação e mobilidade**
1. Prancha (**P**)
2. Mobilidade de tornozelo, joelho à frente do pé (**P**)
3. Equilíbrio unipodal (**P**)
4. Aterrissagem segura: valgo de joelho (**P**)

**Resistência específica**
1. Sprints de quadra (*suicide*): tempo e fadiga (**P**, +Z)
2. Drible contínuo por 60 s: queda de ritmo (**P+B**)
3. Arremessos em sequência, 10 em 60 s (**P+B+A**)

### 3.3 Resumo do que cada exercício precisa

| Requisito | Vôlei (50) | Basquete (55) | Situação hoje |
|---|---|---|---|
| Só pose (**P**) | 27 | 26 | Medível já. O salto está pronto; os outros são regras novas sobre a pose, sem treinar modelo |
| Pose + bola (**P+B**) | 22 | 27 | O motor de bola detecta a bola. Falta a lógica de cada exercício (contar toques e dribles) |
| Não medível (**✕**) | 1 | 2 | Treino guiado, sem nota automática |
| *Dos acima, precisam de aro, rede ou zona (**+A**, **+Z**)* | *7* | *17* | Falta detector de aro/rede e calibração de quadra. Precisa de dados e treino |

As três primeiras linhas somam o total de cada esporte. A última é um subconjunto delas.

## 4. Fine-tuning: o que dá, o que não dá, e o prazo

**Resposta curta: não dá para fazer fine-tuning de modelos por exercício até amanhã (30/11, 23:59).** Não é questão de esforço. Faltam três coisas que não se resolvem em um dia:

1. **Dados.** Fine-tuning precisa de centenas ou milhares de quadros rotulados **por cenário** (bola de vôlei numa quadra amadora, aro de basquete visto do celular). O Atleta10 ainda não tem nenhum clipe gravado no próprio cenário, e o regulamento exige dados sintéticos na demo pública.
2. **Validação.** Um modelo ajustado sem um conjunto de teste separado não prova nada. O benchmark mostrou como modelos "prontos" quebram fora do domínio de treino (WASB-NBA: 1 acerto em 136).
3. **Tempo de máquina.** A RTX 3050 de 6 GB treina um detector pequeno em horas, mas rotular, treinar, avaliar e corrigir leva mais de um ciclo.

**O que não precisa de fine-tuning** (as "exclusividades e cálculos" de cada exercício são, na maior parte, **regras sobre os pontos do corpo e a posição da bola**, não um modelo novo):

| Cálculo | Como sai sem treinar modelo | Status |
|---|---|---|
| Altura do salto, tempo de voo e de contato | Pés e quadril da pose | Pronto (salto) |
| Alcance da mão | Ponto mais alto do punho/dedo no salto, com escala pela altura do usuário | Regra nova |
| Idas e voltas, sprint, 5-10-5 | Posição do quadril ao longo do tempo, cruzando marcas virtuais | Regra nova |
| Profundidade do agachamento, valgo de joelho | Ângulos de quadril, joelho e tornozelo | Regra nova |
| Contagem de dribles e ritmo | Picos verticais da bola (YOLO11x) perto da mão (pose) | Regra nova sobre o motor do PR #4 |
| Contagem de toques e manchetes, altura da bola | Pico da bola acima e abaixo da cabeça, contato perto das mãos ou antebraços | Regra nova sobre o motor do PR #4 |
| Mecânica do arremesso | Ângulos de cotovelo e punho e altura de soltura (pose) | Regra nova |
| Cesta ou erro | Bola passando pelo aro | **Precisa de detector de aro** |

**Fine-tuning que vale a pena, e quando:**

| Modelo | Para quê | Dados | Estimativa |
|---|---|---|---|
| **RF-DETR (Apache 2.0) de bola + aro de basquete** | Trocar o YOLO11x (AGPL) e ganhar o aro (cesta/erro) | Vídeos próprios rotulados automaticamente pelo YOLO11x/YOLO26m e revisados por humano; datasets do Roboflow com licença conferida | **3 a 5 dias** depois de ter os vídeos |
| **Detector de bola de vôlei em quadra amadora** (TrackNet/VballNet, que têm código de treino; o WASB não publicou o dele) | Garantir o desempenho do WASB fora da TV | 1.000 a 2.000 quadros rotulados dos nossos vídeos | **1 a 2 semanas** |
| **Classificador de fundamento** (ST-GCN++/PoseC3D sobre a pose) | Dizer se o movimento foi toque ou manchete, saque ou ataque, sem confiar no que o usuário escolheu | Centenas de clipes por classe | **Semanas**; só depois de o app ter usuários |
| **Pose** | Não precisa. O RTMPose acertou 95% dos pés sem ajuste | — | — |

**O que é realista até amanhã:**
- ✅ **Sistema de progressão** (seção 2) no app: modelo de dados, cadeado na tela, mensagem de desbloqueio, checagem no servidor e missão só com liberados. Cerca de meio dia.
- ✅ **Catálogo ampliado** (seção 3) no `catalog.ts`, com níveis e notas de desbloqueio. Os exercícios sem medição ficam com o selo "em breve", como hoje. Algumas horas, mais o texto de cada instrução.
- ⚠️ **Medição de 1 ou 2 exercícios com bola na demo** (contagem de dribles e de toques), processados no servidor a partir de clipes **sintéticos ou gravados pelo time**. É possível mas apertado, e disputa tempo com os dois itens acima.
- ❌ Fine-tuning de qualquer modelo, detector de aro, zonas de quadra e classificador de fundamento.

## 5. Imagem de atleta famoso em cada desafio

**Recomendação: não usar foto, vídeo ou nome de atleta famoso sem autorização.**

- **Lei:** no Brasil, usar a imagem de alguém com fim comercial sem autorização é ilícito e gera indenização, mesmo sem ofensa à honra (Constituição, art. 5º, X; Código Civil, art. 20; STJ, Súmula 403). Um app com moedas, ligas e liga de amigos é uso comercial. O nome do atleta associado ao produto também pode sugerir um patrocínio que não existe.
- **Regulamento:** o hackathon exige dados sintéticos na demo pública. Foto de atleta real vai na direção oposta.
- **O exemplo do HomeCourt confirma o ponto:** o "Battle Sabrina" do print é uma parceria **licenciada** entre Nike e a atleta. O aiScout também usa clubes parceiros pagos como referência, não imagem de famosos.

**Alternativas que dão o mesmo efeito:**
1. **Personagens de referência ilustrados ou sintéticos.** Por exemplo, "A Levantadora", "O Pivô", cada um com estilo próprio e uma "nota de referência". É o mais rápido e não tem risco.
2. **Referência por dado público, sem imagem.** Por exemplo: *"atacantes de seleção adulta costumam alcançar acima de 3,2 m"*, citando a fonte. Fatos com fonte, sem rosto e sem nome no desafio.
3. **Atletas parceiros de verdade, com contrato:** atletas locais, de clube ou universitários que autorizem o uso da imagem por escrito. Dá para começar depois do hackathon e cresce para o modelo do aiScout (referência "nível academia").
4. **O próprio time ou amigos** como referência na demo, com termo de autorização assinado.

Não vou gerar nem buscar imagens de atletas famosos para o app.

## 6. Próximos passos sugeridos

1. Implementar a progressão (seção 2) e o catálogo ampliado (seção 3) no app.
2. Gravar 5 a 10 clipes por fundamento com o time (câmera fixa na horizontal), com termo de autorização, para validar o motor de bola e começar o conjunto de dados.
3. Escrever as regras de contagem de dribles e toques sobre o motor do PR #4.
4. Depois da entrega, treinar o RF-DETR de bola e aro com os clipes do item 2.
