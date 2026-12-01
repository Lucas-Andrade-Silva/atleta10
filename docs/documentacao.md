# Documentação do Atleta10 - Hack Brasil 2026

## Equipe FilasOff

João Paulo Barreto Ferreira Andrade Rodrigues de Paula, Jessica Ferreira Alves, Lucas Andrade e Pablo Marchina.

## Sumário

[1. Introdução](#c1)

[2. Metodologia](#c2)

[3. Negócio](#c3)

[4. Experiência do usuário](#c4)

[5. Solução técnica](#c5)

[6. Testes e qualidade](#c6)

[7. Resultados](#c7)

[8. Conclusões, expectativas e próximos passos](#c8)

[9. Referências](#c9)

[10. Anexos](#c10)

[11. Declaração do uso de IA](#c11)

<br>

# <a name="c1"></a>1. Introdução

## 1.1 Contexto e problema

O vôlei e o basquete têm um peso especial entre os jovens brasileiros. Segundo a pesquisa do IBGE sobre práticas de esporte, feita em 2015, 38,8 milhões de pessoas com 15 anos ou mais praticavam algum esporte no país, e o grupo formado por vôlei, basquete e handebol reunia 2,9% delas. Entre quem tinha de 15 a 17 anos, porém, essa parcela subia para 8,8%, três vezes a média. Além disso, enquanto as mulheres eram só 5,5% de quem jogava futebol, nessas modalidades elas eram a maioria, com 57% dos praticantes ([IBGE, 2017](#ref-ibge-2017)).

Mesmo com esse público, muita gente abandona a prática. A mesma pesquisa estimou que 3,5 milhões de pessoas tinham deixado de jogar vôlei, basquete ou handebol, 84,4% delas mulheres, e o motivo mais citado por quem parou de praticar esporte foi a falta de tempo, lembrada por 51% ([IBGE, 2017](#ref-ibge-2017)). Para quem joga por conta própria, em quadras públicas, atléticas ou times de amigos, o treino costuma acontecer sem um treinador por perto e sem nenhuma forma simples de medir o próprio desempenho. Assim, a pessoa não sabe se está evoluindo, e a vontade de continuar depende quase só da própria disciplina.

O problema fica maior para quem quer transformar o esporte em carreira. Para ser visto por um clube, uma universidade ou uma agência, o atleta costuma depender de peneiras presenciais, que exigem viagem e dinheiro, ou de vídeos gravados sem nenhum padrão, que dificilmente permitem comparar um jogador com outro. O caminho das bolsas de estudo no exterior mostra o tamanho dessa oportunidade e também o seu custo: em 2018, cerca de 3 mil adolescentes brasileiros conseguiram bolsa graças às habilidades esportivas, segundo a associação das agências de intercâmbio do país, e essas agências costumam cobrar do aluno uma taxa única entre R$ 8 mil e R$ 10 mil ([JOVENS..., 2019](#ref-istoe-2019)). Quem mora longe dos grandes centros, ou não tem como pagar por esse apoio, acaba ficando de fora.

Existem, portanto, duas faltas que se somam. De um lado, o atleta amador não tem uma maneira acessível de treinar com orientação e de acompanhar a própria evolução com números confiáveis. Do outro, o atleta que sonha em se profissionalizar não tem uma vitrine que mostre o seu nível de forma padronizada para quem recruta. É desse cenário que parte o Atleta10, e os objetivos apresentados a seguir mostram como o projeto pretende responder a cada uma dessas faltas.

## 1.2 Objetivos

### Objetivo geral

O objetivo geral do Atleta10 é dar a qualquer pessoa que joga vôlei ou basquete, usando apenas o próprio celular, uma forma acessível de treinar com orientação, acompanhar a própria evolução com números confiáveis e, no futuro, ser vista por quem recruta talentos. A ideia é que o treino deixe de depender da disciplina solitária e passe a ter metas claras, comparação com os amigos e um histórico que mostre o progresso. Ao mesmo tempo, esse histórico, construído sempre com o mesmo método de medida, deve formar a base de uma vitrine em que clubes, universidades e agências possam comparar atletas de qualquer lugar do país sem que eles precisem viajar para ser vistos.

### Objetivos específicos

Para chegar a esse objetivo, o projeto se divide em metas mais concretas, que dependem umas das outras. A primeira é oferecer trilhas de exercícios de vôlei e de basquete organizadas por habilidade, como impulsão, saque, drible ou defesa, em que cada nível só é liberado quando o atleta alcança uma nota mínima no anterior, para que o treino siga uma ordem segura e coerente. A segunda é medir os movimentos pela câmera do celular, começando pelo salto, que é comum às duas modalidades, com um método descrito em detalhes, com margem de erro conhecida e com o vídeo processado no próprio aparelho, sem sair dele.

A partir dessas medidas, a terceira meta é manter o atleta motivado por meio de recompensas e de competição saudável, com moedas, ligas de ranking entre pessoas de nível parecido, grupos privados de amigos, duelos e itens colecionáveis. A quarta é guardar o histórico de cada atleta e mostrar a sua evolução ao longo do tempo, de modo que a melhora apareça de forma clara e não só a melhor marca.

Por fim, a quinta meta é preparar o caminho para a parte profissional do produto. Isso significa validar a medição com atletas reais antes de chamar qualquer marca de verificada, proteger os dados de quem usa o app e só então abrir esses resultados, com a autorização do atleta, para recrutadores. Essa ordem existe porque a confiança nos números é o que dá valor à vitrine, e por isso cada etapa só avança quando a anterior está firme.

## 1.3 Proposta da solução

A proposta é um aplicativo que funciona no navegador do celular e pode ser instalado na tela inicial, sem passar por uma loja de aplicativos. Para quem usa Android, existe também um aplicativo instalável, publicado na página de versões do repositório, que abre o mesmo app em tela cheia. Ao entrar, a pessoa cria uma conta, informa em um breve cadastro inicial qual esporte joga, o que quer melhorar e quanto espaço tem para treinar, e a partir dessas respostas o app sugere por onde começar. O treino é organizado em 22 trilhas, onze de vôlei e onze de basquete, que somam 106 exercícios. Cada trilha reúne uma habilidade, como impulsão, toque, saque, drible ou arremesso, e cada exercício traz um vídeo de referência, os passos para executá-lo e o que será medido.

Os exercícios seguem uma ordem de níveis. O primeiro de cada trilha está sempre liberado, e os seguintes só abrem quando o atleta alcança a nota mínima no nível anterior, regra que o próprio banco de dados confere para que ninguém pule etapas. Cada tentativa aprovada rende moedas, que movimentam o lado de jogo do app. Com elas, o atleta sobe nas ligas de ranking, que reúnem até vinte pessoas de nível parecido, compete em grupos privados com os amigos e monta coleções de itens que aparecem no seu perfil, e há ainda o duelo 1X1, cuja tela já existe, mas cuja busca por adversários continua em construção. Ao lado disso, a tela de evolução mostra o histórico de cada atleta e os dias em que ele treinou.

Por trás dessa experiência está o motor de medição, que usa a câmera do celular e um modelo de visão computacional para localizar os pontos do corpo, como ombros, quadril, joelhos e tornozelos, em cada quadro do vídeo. Antes da gravação, um guia confere ao vivo se o celular está nivelado e se o atleta aparece inteiro e centralizado. O vídeo é processado no próprio aparelho e não é enviado para nenhum servidor. A primeira medida implementada é a altura do salto, calculada pelo tempo em que o atleta fica no ar, porque o salto é o gesto que vôlei e basquete têm em comum. Na rota de demonstração, para que ninguém altere o resultado, o servidor calcula a medida por conta própria e não aceita nem uma nota pronta nem pontos do corpo enviados pelo aparelho, e a mesma conferência deve ser estendida às tentativas reais quando a gravação passar a gerar nota.

Essa medição, no entanto, ainda está em fase de testes. O método foi conferido com movimentos gerados por computador, mas ainda não com atletas reais. Por isso, as marcas tiradas da câmera aparecem como experimentais e não contam para o ranking, e a gravação feita nas trilhas ainda não se transforma em nota. As regras para registrar tentativas, moedas e progresso já estão prontas no banco de dados e esperam essa ligação para funcionar de ponta a ponta. Quando essa validação estiver concluída, a proposta se completa com o plano profissional, em que o atleta que quiser seguir carreira poderá mostrar os seus números verificados a clubes, universidades e agências, sempre com a própria autorização.

## 1.4 Justificativa

A primeira razão para o formato escolhido é a forma como os brasileiros se conectam. Segundo a pesquisa TIC Domicílios de 2024, 84% da população com 10 anos ou mais usa a internet, e 60% desses usuários acessam a rede apenas pelo celular. A mesma pesquisa mostra que os planos pré-pagos, com pacotes de dados mais limitados, são ainda mais comuns no Nordeste, onde chegam a 66%, e nas classes D e E, onde chegam a 69% ([CETIC.BR, 2025](#ref-cetic-2025)). Por isso o Atleta10 funciona no navegador do celular, roda em aparelhos simples e processa o vídeo no próprio telefone, sem gastar o pacote de dados do atleta com o envio de gravações.

A segunda razão está no que já existe no mercado. A ideia de medir o desempenho esportivo pela câmera não é nova: o HomeCourt, voltado ao basquete, faz isso em parceria com a NBA no programa *NBA Global Scout*, que convida jogadores de qualquer lugar a registrar as próprias medidas e mostrá-las à liga, mas funciona apenas em iPhone e iPad ([HOMECOURT, [s. d.]](#ref-homecourt-faq)). Na loja brasileira, o aplicativo não tem versão em português e a assinatura custa R$ 23,90 por mês ([HOMECOURT, 2022](#ref-homecourt-appstore-2022)). No vôlei, a iniciativa brasileira mais próxima encontrada foi a TryoutPlayers, que analisa com inteligência artificial os treinos filmados de equipes universitárias dos Estados Unidos, ou seja, atende times já estruturados e não o atleta que treina sozinho ([EQUIPES..., 2019](#ref-lance-2019)). Assim, sobra um espaço pouco ocupado, o do atleta amador brasileiro de vôlei e de basquete, que usa um celular comum, fala português e não faz parte de nenhum time profissional.

A terceira razão é a confiança, sem a qual uma vitrine de atletas perde o sentido. Vídeos editados e marcas informadas pelo próprio atleta são fáceis de exagerar, e por isso o Atleta10 recalcula cada medida no servidor, descreve publicamente o método usado e só pretende chamar uma marca de verificada depois de compará-la com medições feitas por pessoas, com a margem de erro conhecida. Com isso, o app não tenta substituir as peneiras presenciais, mas ajudar atletas e recrutadores a decidir quem vale uma viagem, o que reduz o custo para os dois lados e abre espaço para talentos que hoje não chegam a ser vistos.

# <a name="c2"></a>2. Metodologia

## 2.1 Organização da equipe

O Atleta10 foi construído por uma equipe de quatro pessoas, João Paulo, Jéssica, Lucas e Pablo, que dividiram o trabalho em frentes complementares em vez de cargos fixos. Logo no início, o plano de desenvolvimento separou o projeto em quatro frentes, a de visão computacional e medição, a de interface, a de servidor e banco de dados e a de produto, testes e apresentação, e deixou claro que essas frentes eram papéis de trabalho, que uma mesma pessoa poderia acumular.

Na prática, a parte de código ficou concentrada em Lucas e Pablo. Pablo montou o plano de desenvolvimento e a primeira versão funcional do app, incluindo o motor que calcula a altura do salto, a demonstração com movimentos gerados por computador, a comparação entre tentativas e os primeiros testes automáticos do banco de dados e da interface. Na reta final, ele também levou para o motor as métricas experimentais de treino e preparou a versão do app para Android. Lucas, por sua vez, escreveu o documento de fundação da ideia, pesquisou modelos para acompanhar a bola em vídeos de vôlei e basquete e construiu a segunda versão do app, com cadastro, trilhas de exercícios, ranking, perfil, guia de câmera, duelo 1X1 e colecionáveis, além de cuidar da publicação do app e da organização do repositório.

Fora do código, Jéssica ficou responsável pelo plano de negócio, que define o modelo de receita, os públicos, os riscos e as metas de validação, e pelas personas, que formam o capítulo 3 desta documentação, e João Paulo ficou responsável por esta documentação geral e pelos comentários que explicam o código. Essa divisão permitiu que o produto e o negócio avançassem ao mesmo tempo, e as decisões de um lado foram usadas para ajustar o outro, como mostram as seções seguintes.

## 2.2 Processo de desenvolvimento

O repositório foi criado em 17 de novembro de 2026, e o desenvolvimento seguiu um plano dividido por dias, de 24 a 30 de novembro. Cada dia tinha um ponto de controle com o que precisava estar pronto, começando pela base do projeto, passando por uma primeira versão que funcionasse de ponta a ponta e terminando com a versão candidata à entrega e um dia de reserva para imprevistos. Esse calendário ajudou a equipe a decidir o que cortar quando o tempo apertava, sem perder de vista o que era essencial para a demonstração.

Para organizar o código, cada tarefa grande ganhou a sua própria branch, isto é, uma cópia separada do projeto em que a pessoa trabalha sem mexer na versão principal. O nome de cada branch indica a natureza do trabalho, como *feat* para novas funções, *docs* para documentação, *teste* para experimentos e *chore* para manutenção. Quando a tarefa termina, ela volta para a versão principal por meio de um pull request, um pedido de inclusão que mostra todas as mudanças e permite que elas sejam revisadas antes de entrar. Até a entrega, a equipe havia aberto 24 pedidos desse tipo, dos quais 18 foram incluídos e 6 foram fechados sem inclusão, em geral porque deram lugar a versões mais novas ou foram incorporados de forma seletiva por outro pedido. Um desses casos ajuda a entender o processo: a proposta de uma arena com loja e avatar foi recusada por fugir do estilo visual do app, e as ideias aproveitáveis voltaram depois, refeitas, no duelo 1X1 e nos colecionáveis.

A qualidade é conferida de forma automática pelo GitHub Actions, um serviço que roda verificações a cada envio de código. Sempre que alguém envia mudanças para a versão principal ou para uma branch de nova função, e sempre que um pull request é aberto, três rotinas entram em ação, e uma quarta pode ser acionada à mão na versão principal para gerar o app Android. A primeira roda os testes unitários, o teste do cálculo do salto com movimentos gerados por computador, a checagem de tipos do código e a montagem completa do app. A segunda abre o app em um navegador automático, simulando um computador e um celular, e percorre as telas como um usuário faria. A terceira cria um banco de dados temporário, aplica toda a estrutura do projeto e confere as regras de acesso, a trava de progressão e o isolamento entre contas. Assim, um erro que quebre uma dessas partes aparece antes de chegar à versão publicada.

## 2.3 Histórico das decisões de produto

O projeto mudou bastante desde a primeira ideia, e o próprio nome acompanha essa história. A ideia surgiu como *Peneira Brasil*, já aparecia como *MOVA Brasil* no documento de fundação e só em 29 de novembro recebeu o nome definitivo, Atleta10. Desde o documento de fundação, de 17 de novembro, uma escolha permaneceu firme, a de começar pelo vôlei e pelo basquete. No futebol já existiam aplicativos brasileiros de medição pela câmera, enquanto no vôlei a equipe não encontrou nenhum voltado ao atleta, e as duas modalidades dependem do mesmo gesto, o salto, o que permite que um único motor de medição atenda às duas.

Nos primeiros dias, a equipe também pesquisou modelos capazes de acompanhar a bola em vídeos de vôlei e de basquete. Os testes deram bons resultados no vôlei, mas com o vídeo processado em uma placa de vídeo de computador, e resultados fracos no basquete, porque os modelos disponíveis tinham sido treinados com transmissões de TV e não se adaptaram a uma câmera parada em outro ginásio. Como o app processa tudo no celular, o código dessa pesquisa ficou fora do app, como descrito na seção 10.1, e o foco passou para a medição do corpo, mais leve e possível de rodar no próprio aparelho. Entre 24 e 27 de novembro, a primeira versão funcional seguiu esse rumo e trouxe três decisões que continuam valendo. A primeira foi usar, na demonstração, movimentos gerados por computador em vez de vídeos de pessoas reais, para que nenhum dado pessoal fosse exposto. A segunda foi fazer o servidor recalcular cada medida, sem confiar em notas enviadas pelo aparelho. A terceira foi manter a captura pela câmera real como recurso experimental e privado, sem envio de vídeo, até que a medição fosse validada.

Em 28 de novembro, a interface foi refeita do zero, tomando como referência a organização do HomeCourt. Essa segunda versão passou a exigir conta para todos, criou um cadastro inicial com perguntas sobre esporte, posição, rotina de treino, objetivo e espaço disponível, e limitou o uso a maiores de 18 anos, regra conferida pelo próprio banco de dados. A navegação foi reduzida a quatro abas, Treinos, Ranking, Evolução e Perfil, e o laboratório que explicava a medição saiu do app para ficar só na documentação técnica. No dia seguinte vieram as trilhas com níveis, os personagens ilustrados que servem de referência em cada trilha, os vídeos de apoio para cada exercício e o guia que ajuda a posicionar a câmera, além da reorganização do repositório e da troca de nome.

A última decisão importante mostra como a equipe filtrou as ideias. Uma proposta de arena com loja de roupas e avatar foi recusada em 30 de novembro por destoar do estilo visual e de produto do app. Em vez de descartá-la por inteiro, a equipe refez as partes que combinavam com o restante, o que deu origem ao duelo 1X1, que fica dentro da tela de ranking, e aos colecionáveis, que ficam no perfil e são comprados com moedas, com o preço sempre conferido pelo servidor. Ainda em 30 de novembro, a equipe analisou três propostas que estavam em aberto, a de um treinador por voz e duas que ligavam a gravação ao cálculo automático das notas, e decidiu incluí-las de forma seletiva. Entraram no app os novos cálculos experimentais do motor e as proteções da câmera, que encerram com segurança as gravações, os temporizadores e os arquivos temporários. Ficaram de fora, até que sejam validados, a nota automática no fluxo de gravação, o registro paralelo de tentativas e moedas e o treinador por voz, que dependeria de microfone, de serviços pagos e de um consentimento próprio.

As últimas decisões vieram na noite de 30 de novembro. A primeira foi preparar o app para Android sem reescrevê-lo, empacotando o próprio site num aplicativo instalável, com uma página de instalação e um modo offline mínimo, que mostra apenas um aviso de falta de conexão e nunca guarda telas logadas nem dados do atleta. A segunda foi reunir toda a documentação neste documento, retirando do repositório os planos, registros e pesquisas antigos depois de incorporar o que eles tinham de relevante, junto com o código de pesquisa sobre a bola. A terceira foi completar o capítulo de negócio, com o modelo de receita, a validação e as personas.

## 2.4 Pesquisa de visão computacional

Antes de escolher as ferramentas de medição, a equipe estudou os modelos de visão computacional disponíveis e testou os mais promissores com vídeos públicos de vôlei e de basquete. Esses vídeos vieram de bases criadas para pesquisa, cujas licenças não permitem uso comercial, e por isso serviram apenas para os testes internos e nunca aparecem no app. Os scripts usados nesses testes ficaram na pasta *docs/research/cv-benchmark* do repositório, para que possam ser repetidos.

Para localizar o corpo do atleta, a escolha foi o MediaPipe Pose Landmarker, do Google, que identifica 33 pontos do corpo em imagens e vídeos e funciona direto no navegador ([GOOGLE, [s. d.]](#ref-google-mediapipe)). Entre os modelos leves o bastante para rodar em um celular, ele foi o único que também marca o calcanhar e a ponta do pé, pontos essenciais para saber o momento exato em que o atleta sai do chão e volta a tocá-lo. Nos testes da equipe com vídeos de jogos de basquete, o MediaPipe foi preciso sempre que encontrou o jogador, mas deixou de encontrá-lo em cerca de 29% das imagens, quase sempre quando a pessoa aparecia pequena, de costas ou atrás de outra. No app, em que um único atleta aparece grande e de frente para a câmera, esse problema deve ser menor, embora isso ainda não tenha sido medido. Um modelo mais pesado, o RTMPose, encontrou os pés com mais frequência, mas exige um servidor para rodar, e por isso ficou como opção para uma conferência mais precisa no futuro.

Para medir o salto, a pesquisa apoiou o uso do tempo de voo, que é o tempo entre a saída do chão e o retorno a ele. Esse método dispensa saber quantos centímetros cada pixel da imagem representa e já foi validado por estudos anteriores. Um deles comparou um aplicativo de celular que usa o tempo de voo com uma plataforma de força, aparelho de laboratório que mede o salto com alta precisão, e encontrou concordância quase perfeita entre os dois ([BALSALOBRE-FERNÁNDEZ; GLAISTER; LOCKEY, 2015](#ref-balsalobre-2015)). Outro estudo mostrou, porém, que essa precisão depende da quantidade de quadros por segundo do vídeo, já que o erro é grande a 120 quadros por segundo e só se torna desprezível a partir de 240 ([PUEO et al., 2022](#ref-pueo-2022)). Como muitos celulares simples gravam a apenas 30 quadros por segundo, esse é o maior risco técnico do projeto, e é por isso que o motor também acompanha a subida do quadril como forma de conferência e marca as medidas como experimentais até que sejam testadas com atletas reais.

Por fim, a pesquisa sobre o acompanhamento da bola, descrita na seção anterior, mostrou que o problema tem soluções boas no vôlei, mas ainda pede dados próprios no basquete. Esse conhecimento ficou registrado para as próximas versões, quando o app passar a medir fundamentos como o saque, o passe e o arremesso, que dependem de saber onde a bola está.

# <a name="c3"></a>3. Negócio

## 3.1 Modelo de negócios

### 3.1.1 Resumo executivo

O Atleta10 usa a câmera do celular para medir movimentos como o salto de atletas de vôlei e basquete, transformando essas medidas em treino, evolução e vitrine para recrutadores. Ele ataca um problema antigo: quem joga longe dos grandes centros quase não é visto, e as peneiras custam viagem e dinheiro. Do outro lado, clubes, universidades e agências viajam para avaliar atletas sem nenhum dado confiável.

O negócio é um marketplace de talentos de dois lados. Treinar e evoluir é gratuito para todos. Quem quer carreira ou bolsa assina o Pro, por R$ 19,90 por mês ou R$ 179 por ano, e passa a ser visto por recrutadores verificados. Os recrutadores usam de graça no primeiro ano e depois pagam R$ 490 por mês, e marcas patrocinam os campeonatos.

O mercado reúne cerca de 4,6 milhões de praticantes e ex-praticantes, segundo o IBGE, dos quais 110 mil a 220 mil querem carreira ou bolsa. A meta para três anos é de 2.200 a 8.800 assinantes, com receita de R$ 540 mil a R$ 2,0 milhões por ano. O negócio se paga com cerca de 2.700 assinantes, e a nuvem custa pouco porque o vídeo é processado no próprio celular.

A defesa está na rede entre atletas verificados e recrutadores, não na tecnologia. Não foi encontrado concorrente direto voltado ao atleta no vôlei brasileiro, e o benefício do esporte para a saúde e o recrutamento por universidades dos Estados Unidos ampliam as oportunidades.

Os riscos decisivos são a precisão da medição e a presença de recrutadores. Por isso as primeiras metas, em noventa dias, são erro médio de até 3 cm, quinze recrutadores ativos, mil usuários ativos e trinta assinaturas antecipadas. O app está publicado e testado, mas a medição ainda é experimental e o modelo de negócio ainda é uma hipótese, e essas metas existem para prová-los ou corrigi-los rapidamente.

### 3.1.2 Tipo de negócio

O Atleta10 é um *marketplace de talentos esportivos de dois lados*. De um lado estão os atletas de vôlei e basquete, que treinam, medem o próprio desempenho e acompanham a evolução pelo celular. Do outro lado estão os recrutadores, ou seja, clubes de base, universidades e agências de bolsas de estudo, que procuram atletas com dados confiáveis. As marcas esportivas entram como patrocinadoras dos campeonatos que acontecem dentro do app.

Treinar, medir e ver a evolução é gratuito para qualquer pessoa, e é isso que forma a base de usuários. Quem quer seguir carreira ou conseguir uma bolsa assina o Atleta10 Pro, por R$ 19,90 por mês ou R$ 179 por ano, e passa a ter o perfil visto por recrutadores verificados, além de acesso aos Campeonatos Pro. Os recrutadores usam a plataforma de graça nos primeiros doze meses e depois podem assinar um plano próprio, de R$ 490 por mês. As marcas pagam para patrocinar os campeonatos, o que também financia prêmios e seletivas presenciais para os atletas.

<p align="center">Figura 1 - Modelo de negócio de dois lados do Atleta10</p>
<p align="center"><img src="images/01_tipo_de_negocio.png" alt="Diagrama com atletas grátis e atletas Pro à esquerda, o Atleta10 no centro e recrutadores e marcas à direita, com setas de valor e de dinheiro" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

O público principal tem pouco dinheiro, e cobrar pelo treino travaria o crescimento logo no começo. Por isso a cobrança recai apenas sobre quem tem um objetivo de alto valor, que é a carreira ou a bolsa, e sobre quem economiza dinheiro com o produto, que são os recrutadores que deixam de viajar para peneiras sem saber o que vão encontrar. Com o tempo, o negócio ganha força pelo *efeito de rede*: cada atleta verificado torna a plataforma mais útil para os recrutadores, e cada recrutador ativo torna o plano Pro mais valioso para os atletas.

### 3.1.3 Business Model Canvas

O Business Model Canvas reúne em uma só página os nove blocos que descrevem o negócio. A Figura 2 mostra esses blocos, e as subseções a seguir explicam como eles se ligam.

<p align="center">Figura 2 - Business Model Canvas do Atleta10</p>
<p align="center"><img src="images/02_business_model_canvas.png" alt="Quadro com os nove blocos do Business Model Canvas preenchidos para o Atleta10" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

#### 3.1.3.1 Clientes e proposta de valor

São quatro grupos de clientes. Os atletas de 18 a 24 anos que querem carreira ou bolsa são os que pagam. Os amadores, que só querem treinar e evoluir, usam de graça e formam a maior parte da base. Os recrutadores de clubes, universidades e agências usam primeiro e pagam depois. As marcas esportivas patrocinam. Para o atleta que quer ser profissional, a promessa é ser visto com dados confiáveis sem precisar viajar para peneiras. Para o amador, é ter treino guiado e evolução medida sem custo. Para o recrutador, é encontrar talentos fora do eixo Rio–São Paulo com medidas feitas sempre do mesmo jeito.

#### 3.1.3.2 Canais e relacionamento

O app funciona como página web instalável no celular, o que dispensa as lojas de aplicativos no começo e reduz custos. O crescimento vem principalmente de convites entre amigos, das ligas e grupos dentro do app, de atléticas e projetos sociais que levam turmas inteiras e dos próprios Campeonatos Pro, que geram conteúdo para redes sociais. O relacionamento com o atleta é feito pelo próprio app, com comunidade e contato sempre intermediado com recrutadores. Os recrutadores parceiros recebem atendimento dedicado.

#### 3.1.3.3 Recursos, atividades e parcerias

O recurso mais importante é o motor de medição com seus protocolos, junto com a base de métricas verificadas, a rede de recrutadores e a reputação de confiança. As atividades centrais são validar a medição, verificar atletas, organizar campeonatos, atrair recrutadores e proteger dados. As parcerias que sustentam isso envolvem clubes de base, agências de bolsas e universidades, atléticas e projetos sociais, marcas esportivas e treinadores certificados que fazem a verificação presencial.

#### 3.1.3.4 Custos e receitas

O maior custo é a equipe. A nuvem custa pouco, cerca de R$ 350 por mês, porque o vídeo é processado no próprio celular e o servidor recebe apenas pontos do corpo e números. Somam-se taxas de pagamento, impostos, serviços jurídicos e contábeis e as seletivas presenciais. As receitas vêm da assinatura Pro, do plano para recrutadores e do patrocínio dos campeonatos, este último estimado entre R$ 20 mil e R$ 80 mil por temporada, valor que ainda é hipótese.

### 3.1.4 Canvas de Proposta de Valor

O canvas de proposta de valor compara o que o cliente precisa, no círculo, com o que o produto oferece, no quadrado. Ele foi feito para os três públicos principais, e o encaixe mais forte aparece no atleta que quer virar profissional.

#### 3.1.4.1 Atleta que quer virar profissional

Esse atleta quer ser visto por clubes e universidades, provar o próprio nível e saber onde há seletivas. As dores são fortes e frequentes, porque as peneiras exigem viagem e dinheiro, quase ninguém observa quem joga fora do Sudeste, as agências cobram caro sem garantia e um vídeo editado não convence quem recruta. O Atleta10 responde com um perfil visível para recrutadores verificados, relatório de métricas, Campeonatos Pro e selo de verificação, o que permite aparecer sem viajar e com medidas que seguem um protocolo e mostram a margem de erro. O ganho esperado é um convite para treino ou seletiva e, no fim, uma bolsa ou um contrato. Em 2018, cerca de 3 mil adolescentes brasileiros conseguiram bolsas esportivas no exterior, segundo a associação das agências de intercâmbio citada pela IstoÉ, o que mostra que esse caminho existe e é procurado ([JOVENS..., 2019](#ref-istoe-2019)).

<p align="center">Figura 3 - Canvas de proposta de valor do atleta que quer virar profissional</p>
<p align="center"><img src="images/03_vpc_atleta_pro.png" alt="Canvas de proposta de valor com produtos, aliviadores de dor e criadores de ganho de um lado e tarefas, dores e ganhos do atleta do outro" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

#### 3.1.4.2 Recrutador de clube, universidade ou agência

O recrutador precisa montar listas de atletas por posição e tipo físico e justificar cada viagem para a diretoria do clube. Hoje ele recebe vídeos sem padrão, viaja para peneiras que muitas vezes não revelam ninguém e não consegue comparar atletas de regiões diferentes. O Atleta10 vai oferecer busca com filtros por posição, idade, altura e medidas, sempre pelo mesmo protocolo em todo o país, apenas com atletas que autorizaram o contato e com o histórico de evolução de cada um, e não só a melhor marca. O ganho é revelar talentos antes dos concorrentes e gastar menos para encontrar cada atleta.

<p align="center">Figura 4 - Canvas de proposta de valor do recrutador</p>
<p align="center"><img src="images/04_vpc_recrutador.png" alt="Canvas de proposta de valor do recrutador de clube, universidade ou agência" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

#### 3.1.4.3 Amador que quer treinar e evoluir

O amador quer treinar com regularidade e jogar melhor com os amigos, mas tem pouco tempo, não sabe se está melhorando e tem medo de se machucar ao voltar a treinar. O app entrega trilhas curtas com vídeo e respeita dias de descanso sem punição, e a proposta é mostrar a evolução apenas quando ela superar a margem de erro, que ainda será medida. Ligas por nível, moedas e grupos de amigos mantêm a motivação. Esse público não paga, mas sustenta o negócio, porque traz volume, convida outras pessoas e cria o histórico de onde vêm os futuros assinantes Pro.

<p align="center">Figura 5 - Canvas de proposta de valor do amador</p>
<p align="center"><img src="images/05_vpc_amador.png" alt="Canvas de proposta de valor do amador que quer treinar e evoluir" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

### 3.1.5 Unit economics e ponto de equilíbrio

#### 3.1.5.1 Planos e preços

O Pro custa R$ 19,90 por mês ou R$ 179 por ano. O valor foi escolhido para ficar abaixo do principal aplicativo de treino de basquete vendido no Brasil, o HomeCourt, que cobra R$ 23,90 por mês e R$ 204,90 por ano na loja brasileira ([HOMECOURT, 2022](#ref-homecourt-appstore-2022)). Para recrutadores, o plano de R$ 490 por mês é bem mais barato que ferramentas profissionais de observação de atletas, como o Scouting4U, que cobra 2.000 euros por temporada no plano de equipe mais simples ([SCOUTING4U, [s. d.]](#ref-scouting4u)).

#### 3.1.5.2 Margem por assinante

Cada assinante Pro gera, em média, R$ 16,91 por mês, considerando que 60% escolham o plano anual e 40% o mensal. Desse valor saem cerca de R$ 2,54 de taxa de pagamento ou de loja, calculada no pior caso de 15%, cerca de R$ 1,01 de impostos, R$ 0,50 de custo variável com verificação e suporte e R$ 2,45 para cobrir os usuários gratuitos que cada assinante sustenta, supondo que 2% da base assine. Sobram cerca de R$ 10,41 por mês, a chamada margem de contribuição. Com um tempo médio de assinatura estimado em catorze meses, cada assinante vale cerca de R$ 146 ao longo da vida, o que se chama LTV. Se o custo para conquistar cada assinante, o CAC, ficar em até R$ 45, a relação entre os dois será de 3,2, e esse custo se paga em pouco mais de quatro meses. Todos esses números são hipóteses de trabalho e serão medidos no piloto.

<p align="center">Figura 6 - Margem por assinante e ponto de equilíbrio</p>
<p align="center"><img src="images/06_unit_economics.png" alt="Gráfico em cascata que parte de R$ 16,91 e chega a R$ 10,41 de margem, ao lado de indicadores de LTV, CAC, payback e ponto de equilíbrio" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

#### 3.1.5.3 Ponto de equilíbrio e crescimento

Com um custo fixo estimado em R$ 28 mil por mês, que inclui quatro pessoas, nuvem, serviços jurídicos e contábeis e seletivas, o negócio se paga com cerca de 2.700 assinantes Pro. Se vinte recrutadores pagarem o plano deles, esse número cai para cerca de 1.750. Para chegar a 2.700 assinantes, é preciso ter algo entre 67 mil e 135 mil usuários ativos, dependendo de a conversão ficar em 4% ou em 2%. Como o vídeo não sai do celular, o custo de nuvem cresce bem mais devagar do que a base de usuários. O custo que cresce de verdade é o das seletivas presenciais, e por isso elas devem ser financiadas por patrocínio.

### 3.1.6 Tamanho do mercado

O plano gratuito mira toda a base de pessoas que praticam ou já praticaram vôlei, basquete ou handebol a partir dos 15 anos, cerca de 4,6 milhões segundo a pesquisa do IBGE sobre práticas esportivas, que reúne essas três modalidades num só grupo ([IBGE, 2017](#ref-ibge-2017)). Esse é o TAM. O Pro mira apenas quem compete e quer carreira ou bolsa, estimado entre 10% e 20% dos cerca de 1,1 milhão de praticantes, o que dá de 110 mil a 220 mil pessoas. Esse é o SAM, e ele é uma hipótese, porque o número de atletas federados de vôlei e basquete não foi encontrado. O SOM, que é a parte alcançável em três anos, fica entre 2.200 e 8.800 assinantes, ou de 2% a 4% do SAM.

<p align="center">Figura 7 - TAM, SAM e SOM do Atleta10</p>
<p align="center"><img src="images/07_tam_sam_som.png" alt="Três círculos concêntricos com TAM de 4,6 milhões, SAM de 110 a 220 mil e SOM de 2.200 a 8.800 assinantes, com os valores de receita ao lado" width="70%"></p>
<p align="center">Fonte: os autores (2026), com dados do IBGE (2017).</p>

Em receita, o teto teórico seria de cerca de R$ 197 milhões por ano se todos os praticantes assinassem, o que não é realista. O SAM equivale a algo entre R$ 19,7 milhões e R$ 39,4 milhões por ano. A receita alcançável em três anos fica entre R$ 540 mil e R$ 2,0 milhões por ano, somando o Pro, os recrutadores e o patrocínio. É um valor pequeno perto do teto, como se espera de um mercado que ainda está se formando, e suficiente para cobrir o ponto de equilíbrio descrito na seção anterior.

### 3.1.7 Cinco Forças de Porter

A análise das cinco forças de Porter mostra que o setor tem atratividade média. Entrar é barato e existem muitos substitutos, então a defesa do Atleta10 não está na tecnologia, e sim na rede formada por atletas verificados e recrutadores.

<p align="center">Figura 8 - As cinco forças de Porter aplicadas ao Atleta10</p>
<p align="center"><img src="images/09_cinco_forcas_porter.png" alt="Diagrama das cinco forças com quatro cartões ao redor de um círculo central de rivalidade, cada um com intensidade e resposta" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

#### 3.1.7.1 Rivalidade entre concorrentes

A rivalidade é média. No basquete existem aplicativos globais de treino por câmera, como o HomeCourt, e no futebol há plataformas de descoberta de talentos por inteligência artificial. No vôlei brasileiro não foi encontrado um concorrente direto voltado ao atleta. A resposta é começar pelo vôlei, falar português, funcionar em celulares Android de entrada e focar no recrutamento local.

#### 3.1.7.2 Ameaça de novos entrantes

A ameaça é alta, porque os modelos que reconhecem o corpo no vídeo são abertos e a nuvem é barata, de modo que qualquer equipe consegue montar uma medição básica. A barreira que o Atleta10 constrói está no que não se copia rápido, que é a rede de recrutadores, o histórico verificado dos atletas e os protocolos publicados.

#### 3.1.7.3 Poder dos clientes

O poder dos clientes é alto. Os atletas são muito sensíveis a preço e têm alternativas gratuitas, como redes sociais e vídeos. Os recrutadores são poucos e só entram se houver bons atletas. Por isso todo o treino é gratuito, só o acesso aos recrutadores é cobrado, e os recrutadores não pagam nada no primeiro ano.

#### 3.1.7.4 Poder dos fornecedores

O poder dos fornecedores é médio. As lojas de aplicativos ficam com 15% a 30% das vendas e definem regras, e o principal modelo de reconhecimento de corpo é mantido pelo Google. A resposta é usar o app como página web, com pagamento direto, e manter a possibilidade de trocar o modelo por outro de código aberto.

#### 3.1.7.5 Ameaça de substitutos

A ameaça de substitutos é alta, porque peneiras presenciais, olheiros, agências de intercâmbio e vídeos em redes sociais cumprem parte do mesmo papel. A saída é ser complemento e não substituto: a seletiva presencial continua existindo, e o app ajuda a decidir quem vale a viagem.

### 3.1.8 Análise SWOT

A análise SWOT organiza forças e fraquezas internas e oportunidades e ameaças externas. A maior força do Atleta10 é o espaço vazio no vôlei, e a maior fraqueza é que nem a medição nem o interesse dos recrutadores foram validados ainda.

<p align="center">Figura 9 - Análise SWOT do Atleta10</p>
<p align="center"><img src="images/10_swot.png" alt="Quatro quadrantes de forças, fraquezas, oportunidades e ameaças ao redor de um círculo com as letras S, W, O e T" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

#### 3.1.8.1 Forças e fraquezas

Entre as forças estão um plano gratuito completo, com treino, métricas e evolução, a ausência de concorrente direto voltado ao atleta encontrado no vôlei brasileiro, uma rota de demonstração em que o servidor calcula a medida e não aceita notas enviadas pelo celular, 68 testes de unidade, 7 de integração e 4 de navegador, que rodam a cada envio de código e uma nuvem barata, já que o vídeo fica no aparelho ([ATLETA10, 2026](#ref-atleta10-2026)). As fraquezas são a medição por vídeo ainda não validada, a falta de entrevistas com atletas e recrutadores, uma equipe pequena sem rede no esporte, dados de mercado de 2015 e um plano Pro que depende de recrutadores que ainda não estão na plataforma.

#### 3.1.8.2 Oportunidades e ameaças

As oportunidades incluem universidades dos Estados Unidos que recrutam atletas estrangeiros, as cerca de 3 mil bolsas esportivas conquistadas por brasileiros em 2018 ([JOVENS..., 2019](#ref-istoe-2019)), clubes de futebol que também mantêm vôlei e basquete e podem virar parceiros de marca, e o fato de 57% dos praticantes de vôlei, basquete e handebol serem mulheres ([IBGE, 2017](#ref-ibge-2017)), um público pouco atendido pelos aplicativos de futebol. Soma-se a isso o próprio benefício de praticar esporte. A Sociedade Brasileira de Medicina do Esporte afirma que pessoas ativas têm menor chance de morrer cedo, melhor qualidade de vida e menos doenças crônicas, como hipertensão, diabetes tipo 2, obesidade e osteoporose, além de menos ansiedade e depressão, e que aumentar a atividade física da população reduz gastos com tratamento e traz ganhos sociais ([CARVALHO et al., 1996](#ref-carvalho-1996)). Isso dá ao Atleta10 um argumento que vai além da carreira esportiva, porque cada pessoa que mantém o hábito de treinar ganha saúde, o que abre portas para parcerias com escolas, empresas e programas públicos de saúde. As ameaças são a entrada de concorrentes globais no vôlei, o risco de o Pro ser visto como peneira paga, os limites do ECA Digital para o público de 14 a 17 anos, a baixa retenção típica de aplicativos de exercício e um funil profissional pequeno, com 24 times na elite do vôlei na temporada 2026/27 ([CBV..., 2026](#ref-gazeta-2026)) e 18 na principal liga de basquete masculino ([NBB..., 2026](#ref-finalskore-2026)).

#### 3.1.8.3 Estratégias que saem do cruzamento

Ao cruzar forças e oportunidades, a estratégia é lançar o Pro pelo vôlei feminino, com agências de bolsas como primeiros recrutadores. Ao cruzar fraquezas e oportunidades, a ideia é usar clubes e agências parceiras para fazer os testes de precisão e as entrevistas, ganhando validação e rede ao mesmo tempo. Ao cruzar forças e ameaças, a resposta é publicar protocolos, margem de erro e taxa de convites, uma transparência que afasta a imagem de peneira paga. Ao cruzar fraquezas e ameaças, a regra é manter o Pro só para maiores de 18 até existir um fluxo de consentimento dos responsáveis e não vender o Pro onde ainda não houver recrutadores ativos.

### 3.1.9 Matriz de riscos

A matriz cruza a probabilidade de cada evento, de muito improvável a muito provável, com o impacto que ele teria, de muito baixo a extremamente alto. O nível de cada risco é a multiplicação das duas notas, de 1 a 5, e o mesmo raciocínio vale para as oportunidades, que aparecem espelhadas do lado direito.

<p align="center">Figura 10 - Matriz de riscos e oportunidades do Atleta10</p>
<p align="center"><img src="images/11_matriz_de_riscos.png" alt="Duas matrizes de probabilidade por impacto, uma de riscos de R01 a R11 e outra de oportunidades de O01 a O05, com legenda" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

#### 3.1.9.1 Riscos críticos

Cinco riscos estão na faixa crítica. Os dois mais graves são a medição imprecisa com câmeras de 30 quadros por segundo e a falta de recrutadores ativos, porque, se qualquer um falhar, o Pro não tem o que vender. A resposta ao primeiro é testar a medição contra um método de referência, como uma plataforma de força ou um vídeo de alta velocidade analisado às cegas, antes de lançar o Pro e só conceder o selo de verificado com erro médio de até 3 cm. A resposta ao segundo é oferecer o primeiro ano grátis aos recrutadores, buscar vinte parceiros e só vender o Pro onde eles já estiverem ativos. Também são críticos a baixa retenção no plano gratuito, enfrentada com ligas, grupos e desafios semanais, a imagem de peneira paga, enfrentada com a regra de nunca prometer contratação e com reembolso no primeiro mês, e a exposição de menores, enfrentada com o Pro restrito a maiores de 18 anos e contato sempre intermediado.

#### 3.1.9.2 Demais riscos

Na faixa alta estão a conversão para o Pro abaixo de 2%, a fraude nas métricas, o vazamento de dados, a dependência dos quatro fundadores e a chegada de um concorrente global ao vôlei brasileiro. Na faixa moderada está a mudança de taxas ou regras das lojas de aplicativos, contornada com pagamento pela web. Cada um desses riscos tem um responsável e um sinal de alerta definido, como uma conversão abaixo de 1% depois de três meses ou acessos fora do padrão nos registros do sistema.

#### 3.1.9.3 Oportunidades

A oportunidade mais forte é o recrutamento de atletas estrangeiros por universidades americanas, que é provável e de impacto muito alto. Em seguida vêm a força do vôlei feminino brasileiro, o patrocínio de marcas nos campeonatos, a parceria com clubes de futebol que mantêm vôlei e basquete e a possibilidade de usar o mesmo motor de medição em outros esportes de salto e corrida, que só deve ser explorada depois de validar vôlei e basquete. Com a mesma força do vôlei feminino aparece o benefício da prática de esporte para a saúde, já reconhecido pela medicina do esporte ([CARVALHO et al., 1996](#ref-carvalho-1996)). Ele é provável porque não depende de convencer ninguém de algo novo, e tem impacto alto porque justifica o plano gratuito como um serviço de saúde e não só como porta de entrada para o Pro. A resposta é mostrar no app o ganho de saúde que vem do treino regular e procurar parcerias com escolas, empresas e programas de saúde, e o sinal de que a oportunidade se confirmou é a primeira dessas parcerias fechada.

### 3.1.10 Validação

As metas dizem, com número e prazo, se o negócio segue, muda ou para. A métrica principal é a quantidade de atletas que treinam em pelo menos dois dias diferentes por semana, porque ela mostra hábito, e o hábito é o que sustenta tanto o plano gratuito quanto a conversão para o Pro.

<p align="center">Figura 11 - Metas de avaliação do Atleta10</p>
<p align="center"><img src="images/12_metas_de_avaliacao.png" alt="Quatro quadros de metas com indicador, meta e prazo para produto, engajamento, os dois lados do mercado e receita" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

#### 3.1.10.1 Produto e medição

Em noventa dias, a medição do salto precisa ter erro médio de até 3 cm quando comparada com uma plataforma de força ou com um vídeo de alta velocidade analisado às cegas, como prevê a seção 6.4, testada em três aparelhos, sendo um deles um Android de entrada. No mesmo prazo, a primeira missão deve ser concluída em menos de dois minutos, e toda tentativa recusada precisa vir com um motivo claro para o atleta.

#### 3.1.10.2 Engajamento

Também em noventa dias, a meta é chegar a mil usuários ativos no mês, com pelo menos 25% deles ainda ativos na quarta semana. Em seis meses, pelo menos 30% dos ativos devem treinar em dois dias ou mais por semana, e a nota média dada pelos usuários deve ser de pelo menos 4.

#### 3.1.10.3 Os dois lados do mercado

Do lado dos recrutadores, a meta de noventa dias é ter quinze recrutadores ativos por mês e ouvir de pelo menos cinco em cada dez que eles gastam um valor relevante com viagens para encontrar atletas. Em doze meses, a meta é ter vinte recrutadores parceiros. Em seis meses, o app deve medir e publicar quantos convites os atletas Pro recebem a cada cem assinantes, para que todos saibam o que estão comprando.

#### 3.1.10.4 Receita e eficiência

A primeira prova de receita é vender trinta assinaturas anuais antecipadas em noventa dias. Em seis meses, a conversão do plano gratuito para o Pro deve chegar a 2%. Em doze meses, o custo para conquistar cada assinante deve ficar em até R$ 45, com relação entre valor do cliente e custo de aquisição de pelo menos 3. Em até três anos, o objetivo é alcançar o ponto de equilíbrio, com 2.700 assinantes Pro, ou 1.750 se vinte recrutadores estiverem pagando.

## 3.2 Personas

Personas são personagens fictícios criados para representar os grupos de pessoas que usam um produto. Elas ajudam a equipe a lembrar, em cada decisão, para quem o produto está sendo feito, o que essas pessoas precisam e o que as faria desistir dele. Cada persona reúne em um rosto só as características mais comuns de um grupo: idade, formação, contexto de vida, objetivo principal, dores, necessidades, expectativas e desejos, além de cenários concretos de uso.

O Atleta10 funciona como um *marketplace de dois lados*, em que atletas treinam, medem o desempenho e acompanham a evolução, enquanto recrutadores procuram talentos com dados confiáveis. Por isso foram criadas três personas, uma para cada papel que sustenta o modelo de negócio. A primeira é a atleta que quer virar profissional, que é quem paga o plano Pro. A segunda é o recrutador, que dá sentido ao Pro, porque é ele quem vê o perfil dos atletas. A terceira é a amadora, que usa o plano gratuito e forma a maior parte da base, trazendo volume, convidando amigos e criando o hábito de onde saem os futuros assinantes.

As três foram construídas a partir das dores identificadas no estudo do negócio e de dados públicos sobre a prática esportiva no Brasil. Segundo o IBGE, cerca de 57% de quem pratica vôlei, basquete ou handebol no país são mulheres, o que ajudou a definir duas das três personas como mulheres e a escolher o vôlei feminino como porta de entrada ([IBGE, 2017](#ref-ibge-2017)). A busca por bolsas esportivas no exterior, que levou cerca de 3 mil jovens brasileiros a estudar fora em 2018, também orientou o desejo da atleta e o papel do recrutador ([JOVENS..., 2019](#ref-istoe-2019)). As personas são ilustrativas: os nomes e as histórias foram inventados, e as fotos servem apenas para dar rosto aos perfis. Elas ainda precisam ser confirmadas em entrevistas com atletas e recrutadores reais.

### 3.2.1 Bianca Alves, a atleta que quer virar profissional

Bianca tem 18 anos, terminou o ensino médio e joga como oposta num projeto social de vôlei de base em Teresina, no Piauí, longe dos grandes clubes. Ela tem bom domínio do celular, mas usa um Android de entrada, o que torna importante que o app funcione bem em aparelhos simples. Joga desde os 12 anos e já viajou para uma peneira em São Paulo com o dinheiro da família, sem conseguir passar. As agências de bolsa cobram caro, e ela não sabe se vale a pena. Seu objetivo principal é ser vista por clubes e universidades e transformar o vôlei em carreira ou em bolsa de estudos.

<p align="center">Figura 12 - Persona da atleta que quer virar profissional</p>
<p align="center"><img src="images/pro_1_bianca.png" alt="Ficha da persona Bianca Alves, oposta de vôlei de 18 anos de Teresina, com objetivo, cenários de uso, expectativas, dores, necessidades e desejos" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

As dores de Bianca explicam por que ela é quem paga o Pro. As peneiras exigem viagem e dinheiro, quase ninguém observa quem joga fora do Sudeste e as agências cobram caro sem dar garantia. Por isso ela precisa de métricas verificadas por um protocolo, de uma vitrine para clubes e universidades, de um plano de treino para a sua posição e de um calendário de seletivas e campeonatos. No uso do dia a dia, ela envia o relatório verificado de salto e alcance para três clubes de base do Sudeste sem sair de casa, disputa a etapa online do Campeonato Pro do mês e, ao ficar entre as dez melhores opostas, ganha vaga numa seletiva presencial. Quando um recrutador pede contato, o app mostra quem ele é e só libera a conversa depois que ela aceita.

O que Bianca espera do app é saber quem viu seu perfil e quando, ter métricas que um técnico leve a sério e pagar um preço que caiba no bolso da família, o que justifica o plano anual de R$ 179. Seus desejos vão além do esporte: jogar a Superliga ou ganhar uma bolsa nos Estados Unidos e, com isso, ajudar a família com o que conquistar.

### 3.2.2 Rodrigo Mendes, o recrutador

Rodrigo tem 43 anos, é formado em Educação Física, com pós-graduação em Ciência do Esporte, e coordena a captação das categorias de base de um clube de basquete do NBB em São Paulo. Trabalha com dois olheiros e uma verba de viagem curta, e tem um domínio intermediário de tecnologia. Toda semana recebe dezenas de vídeos editados, sem nenhum padrão de medida, viaja para peneiras que muitas vezes não revelam ninguém e não consegue comparar atletas de regiões diferentes. Seu objetivo principal é achar talentos fora do eixo Rio–São Paulo sem gastar a verba em peneiras às cegas.

<p align="center">Figura 13 - Persona do recrutador</p>
<p align="center"><img src="images/pro_2_rodrigo.png" alt="Ficha da persona Rodrigo Mendes, coordenador de captação de 43 anos de um clube de basquete, com objetivo, cenários de uso, expectativas, dores, necessidades e desejos" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

A principal dor de Rodrigo é a falta de dados confiáveis. Vídeos editados escondem as fraquezas dos atletas, as viagens custam caro e dão pouco retorno, e não há como comparar quem joga em lugares diferentes. Ele precisa de filtros por posição e medida física, de um selo de verificação em que possa confiar, de uma forma de exportar listas para a comissão técnica e do histórico de evolução de cada atleta. Na prática, ele filtra atletas Pro por posição, idade, altura e alcance verificado e salva doze nomes numa lista para a comissão. Também acompanha o ranking do Campeonato Pro do mês e convida os cinco melhores alas para um treino no clube. Quando pede contato pelo app e o atleta aceita, o histórico de evolução chega junto, e não apenas a melhor marca.

Rodrigo espera dados com protocolo e margem de erro, atletas que realmente querem ser contatados e a possibilidade de achar bons nomes em poucos minutos. Ele deseja revelar um atleta que ninguém tinha visto e justificar cada viagem à diretoria com dados. É por isso que o recrutador usa o Atleta10 de graça no primeiro ano: a plataforma precisa provar que economiza tempo e dinheiro antes de cobrar por isso.

### 3.2.3 Camila Torres, a amadora

Camila tem 29 anos, é formada em Administração e trabalha com recursos humanos em Curitiba, no Paraná. Voltou ao vôlei depois de anos parada e joga às terças e quintas com um grupo de amigos. Tem bom domínio do celular e quer melhorar o salto e o saque sem precisar de técnico nem pagar academia. Seu objetivo principal é treinar com regularidade e ver a própria evolução, sem nenhum compromisso de competir.

<p align="center">Figura 14 - Persona da amadora</p>
<p align="center"><img src="images/pro_3_camila.png" alt="Ficha da persona Camila Torres, amadora de vôlei de 29 anos de Curitiba, com objetivo, cenários de uso, expectativas, dores, necessidades e desejos" width="70%"></p>
<p align="center">Fonte: os autores (2026).</p>

As dores de Camila são as de muita gente que pratica esporte por prazer: pouco tempo depois do trabalho, dúvida sobre se está melhorando e medo de se machucar ao voltar a treinar. Ela precisa de treinos guiados por vídeo, de métricas e evolução fáceis de entender, de dias de descanso respeitados e de um grupo que mantenha a motivação. No dia a dia, faz a trilha de impulsão em quinze minutos na sala de casa, seguindo o vídeo de referência. Com os amigos, cria um grupo pelo código e disputa quem acumula mais moedas. Depois de dois meses, vê no perfil que o salto subiu 4 cm, acima da margem de erro, e manda o print para o grupo.

Camila espera ter tudo o que precisa sem pagar nada, treinos curtos que caibam na rotina e nenhuma pressão para virar atleta. Seus desejos são jogar melhor nas partidas com os amigos e manter o hábito de se exercitar. Ela não paga, mas é peça central do negócio, porque traz volume, convida outras pessoas e mostra que o plano gratuito, sozinho, já entrega valor de verdade.

### 3.2.4 Como as personas se ligam

As três personas formam o ciclo que sustenta o Atleta10. Camila e outros amadores enchem a plataforma de usuários e criam o hábito de treinar. Entre eles surgem atletas como Bianca, que querem ir além e passam a pagar o Pro para serem vistos. Recrutadores como Rodrigo entram porque encontram atletas medidos sempre do mesmo jeito, e a presença deles é o que dá valor à assinatura de Bianca. Se qualquer uma dessas pontas falhar, o ciclo para, e é por isso que as metas do negócio acompanham, ao mesmo tempo, os usuários ativos, a conversão para o Pro e o número de recrutadores ativos.

# <a name="c4"></a>4. Experiência do usuário

## 4.1 Jornada do usuário

A jornada começa antes mesmo do cadastro. Quem abre o app pela primeira vez chega a uma tela de boas-vindas, que leva às perguntas iniciais, à entrada de quem já tem conta ou à página que ensina a instalar o app no celular. Em seguida, a pessoa responde a sete perguntas rápidas, que tratam do esporte praticado, que pode ser vôlei, basquete ou os dois, da posição em quadra, do tempo de prática, de quantas vezes a pessoa treina por semana, do principal objetivo, do espaço disponível para gravar e, por fim, da confirmação de que tem 18 anos ou mais. Os objetivos possíveis são saltar mais alto, ganhar agilidade, melhorar fundamentos, competir com amigos ou ser visto, e essas respostas ficam guardadas no próprio aparelho até que a pessoa crie a conta com e-mail e senha, quando então seguem para o banco de dados e passam a orientar tudo o que o app sugere.

Depois de entrar, o atleta chega à tela inicial, que o cumprimenta pelo nome e mostra a missão do dia, um exercício escolhido de acordo com o seu esporte, o seu objetivo e o espaço que ele tem, e que rende 50% a mais de moedas quando cumprido. Logo abaixo aparecem as trilhas do esporte escolhido, ordenadas para que as mais ligadas ao objetivo da pessoa venham primeiro. Ao abrir uma trilha, o atleta vê os níveis em sequência, com o primeiro liberado e os demais trancados até que ele alcance 60 pontos no nível anterior.

A tela de cada exercício reúne tudo o que o atleta precisa para executá-lo. Ela traz uma explicação curta, os passos numerados, um vídeo de demonstração com o crédito do autor original e três informações que resumem as regras do desafio, a nota mínima para a tentativa valer, quantas das três tentativas diárias ainda restam e quantas moedas o atleta ganha se passar. Há ainda um pequeno duelo com o personagem ilustrado da trilha, que exibe a marca de referência a ser superada ao lado da melhor marca do próprio atleta. Ao tocar em iniciar, o atleta segue para a gravação, em que o guia de câmera o ajuda a posicionar o celular antes de gravar. Neste momento, como explicado na proposta da solução, a gravação ainda não gera uma nota, e é esse o passo que falta para a jornada se fechar por completo.

Fora do treino, o atleta circula por mais três abas. Na aba de ranking, ele pode entrar numa liga com pessoas de nível parecido, criar ou entrar em grupos de amigos por meio de um código de seis caracteres e acessar o duelo 1X1. Na aba de evolução, acompanha o histórico das tentativas e os dias em que treinou. Na aba de perfil, vê as suas habilidades, a sequência de dias seguidos de treino, as conquistas, como *Primeiro treino*, *Semana cheia* ou *Trilha completa*, e a sua coleção de itens, além de poder editar informações como altura, peso e posição, que ficam visíveis só para ele, e encontrar o caminho para instalar o app. Assim, a jornada foi pensada como um ciclo, em que o atleta treina, ganha moedas, compara-se com os outros e volta no dia seguinte para uma nova missão.

## 4.2 Telas e identidade visual

A identidade visual do Atleta10 parte de uma base branca e limpa, em que duas cores aparecem só nos detalhes que merecem atenção, um verde-limão vivo, usado nos botões principais, nas moedas e nos destaques, e um lilás, usado no nome do atleta e nos estados de foco. Quando o atleta entra em uma trilha ou em um exercício, o fundo passa a ser escuro, o que concentra a atenção no treino e aproxima a tela da sensação de estar em uma quadra. A tipografia acompanha o aparelho, usando a fonte do próprio sistema no iPhone e a fonte Inter nos demais, com tamanhos de texto inspirados nas orientações de interface da Apple, para que a leitura seja confortável em telas pequenas.

Por trás dessas escolhas há alguns princípios de interface que acompanham o projeto desde o início. O primeiro é lembrar onde o app é usado, muitas vezes numa quadra, com muita luz, pouca atenção e uma mão só, e por isso as ações principais ficam na parte de baixo da tela, ao alcance do polegar, e os botões têm áreas de toque grandes. O segundo é lembrar que, durante a gravação, o celular fica apoiado a dois ou três metros de distância, e por isso o guia de câmera mostra um molde do corpo e conferências grandes, que podem ser lidas de longe. O terceiro é fazer com que os erros ensinem o que fazer, como nas dicas do guia de câmera, que dizem *Gire o celular de lado* ou *Só o atleta no quadro* em vez de apenas apontar uma falha. O quarto é nunca passar uma informação só pela cor, de modo que cada conferência traz também um texto que diz o que está certo ou errado. Por fim, o app evita a pressão e a culpa, sem mensagens que punam o atleta por ter perdido um dia de treino, e celebra a presença e a evolução em vez de cobrar desempenho.

A navegação fica numa barra fixa na parte de baixo da tela, com quatro ícones que levam a Treinos, Ranking, Evolução e Perfil. As trilhas aparecem como cartões com fotos de atletas, retiradas de um banco de imagens gratuito, e cada trilha tem um personagem ilustrado próprio, uma espécie de lenda fictícia que serve de referência e de adversário nos desafios. As figuras a seguir mostram as principais telas do app, capturadas em 29 de novembro de 2026, antes da chegada do duelo 1X1 e dos colecionáveis. Para que as telas aparecessem preenchidas, elas foram capturadas com uma atleta fictícia, *Ana Demo*, e com tentativas de exemplo, que não vieram de medições reais.

<p align="center">Figura 15 - Tela inicial com a missão do dia e as trilhas de treino</p>
<p align="center"><img src="images/screens/05-home.webp" alt="Tela inicial do Atleta10 com saudação ao atleta, cartão da missão do dia e cartões das trilhas de treino" width="30%"></p>
<p align="center">Fonte: os autores (2026).</p>

A tela inicial, mostrada na Figura 15, reúne o saldo de moedas, a missão do dia em destaque e, logo abaixo, as trilhas do esporte do atleta, cada uma com o número de níveis já liberados. Ao tocar em uma trilha, o atleta chega à lista de níveis, mostrada na Figura 16, que começa com o progresso na trilha e com a apresentação do personagem que a representa e, em seguida, lista os exercícios em ordem, cada um com o tempo estimado e as moedas que rende.

<p align="center">Figura 16 - Trilha de impulsão com os níveis em sequência</p>
<p align="center"><img src="images/screens/06-trilha-impulsao.webp" alt="Tela da trilha de impulsão com o progresso, o personagem da trilha e a lista de níveis" width="30%"></p>
<p align="center">Fonte: os autores (2026).</p>

A Figura 17 mostra a tela de um exercício, já com o fundo escuro. Nela aparecem o esporte, a trilha e o nível, o tempo estimado, as moedas em jogo, os passos para executar o movimento e o vídeo de demonstração com o crédito do canal de origem.

<p align="center">Figura 17 - Tela do exercício Bloqueio parado</p>
<p align="center"><img src="images/screens/07-exercicio-bloqueio.webp" alt="Tela escura do exercício Bloqueio parado com passos numerados e vídeo de demonstração" width="30%"></p>
<p align="center">Fonte: os autores (2026).</p>

Já a Figura 18 apresenta a aba de ranking, com a escolha entre a liga e os grupos de amigos e um convite para entrar numa liga de até 20 pessoas com pontuação parecida.

<p align="center">Figura 18 - Aba de ranking com o convite para a liga</p>
<p align="center"><img src="images/screens/08-ranking.webp" alt="Aba de ranking com as opções Liga e Amigos e o botão para entrar na liga" width="30%"></p>
<p align="center">Fonte: os autores (2026).</p>

Por fim, as Figuras 19 e 20 mostram as abas de evolução e de perfil. A primeira resume quantas atividades o atleta fez, quantas foram aprovadas e em quantos dias ele treinou, e lista cada tentativa com a nota e as moedas ganhas. A segunda reúne os dados do atleta, como altura, peso, dias treinados e moedas, e uma nota de 0 a 100 para cada habilidade, calculada em comparação com a marca de referência de cada exercício.

<p align="center">Figura 19 - Aba de evolução com o resumo e o histórico de tentativas</p>
<p align="center"><img src="images/screens/09-evolucao.webp" alt="Aba de evolução com o histórico de treinos do atleta" width="30%"></p>
<p align="center">Fonte: os autores (2026).</p>

<p align="center">Figura 20 - Aba de perfil com dados do atleta e habilidades</p>
<p align="center"><img src="images/screens/10-perfil.webp" alt="Aba de perfil com dados do atleta e notas de habilidade" width="30%"></p>
<p align="center">Fonte: os autores (2026).</p>

## 4.3 Gamificação

A gamificação é o que transforma o treino em um hábito. Como a seção de contexto mostrou, a falta de tempo e de motivação está entre os principais motivos para que as pessoas abandonem o esporte, e por isso o Atleta10 usa elementos de jogo para dar ao atleta uma razão para voltar todos os dias. Esses elementos giram em torno de uma única moeda, ganha apenas com treino. Cada exercício aprovado rende uma quantidade de moedas que cresce com o nível, começando em 30 ou 35 no primeiro e subindo 5 a cada nível seguinte, e a missão do dia multiplica essa recompensa por 1,5. Para evitar excessos, cada exercício aceita no máximo três tentativas por dia, e as moedas não podem ser compradas com dinheiro nem alteradas pelo aparelho, já que só o servidor tem permissão para mudá-las.

As moedas definem a posição do atleta nas ligas, que funcionam em seis divisões, Bronze, Prata, Ouro, Platina, Diamante e Elite, alcançadas com 0, 100, 300, 600, 1.000 e 1.500 moedas. Quem decide participar entra num grupo de até 20 pessoas da mesma divisão e muda de grupo ao subir de divisão, de modo que cada um compete com quem está num nível parecido, e não com atletas muito mais avançados. Para quem prefere disputar com conhecidos, existem os grupos de amigos, criados por qualquer atleta e acessados por um código de seis caracteres. Nos dois casos, o nome, a foto e as moedas de outra pessoa só aparecem para quem está no mesmo grupo ou na mesma liga.

Ao lado da competição, o app valoriza a constância. O perfil mostra a sequência de dias seguidos de treino e sete conquistas, que vão de *Primeiro treino* e *3 dias seguidos* até *Semana cheia*, *Atleta completo*, para quem treina em todas as trilhas do seu esporte, e *Trilha completa*, para quem libera o último nível de uma trilha. Cada trilha também tem o seu personagem fictício, cuja marca de referência funciona como um adversário a ser superado.

Esses personagens são inventados de propósito. A ideia de desafiar o atleta a superar a marca de um ídolo é atraente, mas usar a imagem de uma pessoa real com fins comerciais, sem autorização, pode ser proibido a pedido dela e gera direito a indenização ([BRASIL, 2002](#ref-brasil-2002)), e o Superior Tribunal de Justiça entende que essa indenização independe de prova do prejuízo ([BRASIL, 2009](#ref-stj-2009)). Como o Atleta10 tem moedas, ligas e uma parte profissional, o seu uso tem fim comercial. Por isso, cada trilha ganhou uma lenda própria, com nome, apelido, história e desenho criados pela equipe, e as marcas de referência são metas internas do app, e não recordes de atletas reais. No futuro, atletas de verdade só poderão aparecer como referência por meio de parcerias com autorização por escrito.

Por fim, as moedas acumuladas podem ser trocadas por colecionáveis, itens digitais organizados em quatro coleções, de pins, camisas, tênis e uma coleção exclusiva de fundador, com preços entre 100 e 5.000 moedas. O atleta pode escolher um item para exibir no perfil e no cartão do duelo 1X1, e também pode abrir um pacote surpresa, que custa o preço do item mais barato que ele ainda não tem e entrega um item aleatório que ele também não tem, às vezes mais valioso. Como as moedas vêm só do treino e não existe compra com dinheiro, esse sorteio funciona como um prêmio pelo esforço, e o preço de cada item é sempre conferido pelo servidor, para que ninguém consiga pagar menos do que deve.

# <a name="c5"></a>5. Solução técnica

## 5.1 Requisitos funcionais

Os requisitos funcionais descrevem o que o sistema precisa fazer para cumprir a proposta apresentada na introdução. Eles foram levantados a partir do código e dos registros de decisão do repositório, e por isso cada um traz também a sua situação em 30 de novembro de 2026, que pode ser *implementado*, quando a função existe e está disponível no app, *parcial*, quando existe só uma parte dela, ou *pendente*, quando ainda não começou a ser construída. O Quadro 1 reúne esses requisitos na ordem em que aparecem na jornada do atleta.

<p align="center">Quadro 1 - Requisitos funcionais do Atleta10</p>

| Código | Requisito | Situação |
|---|---|---|
| RF01 | O sistema deve fazer sete perguntas iniciais, sobre esporte, posição, tempo de prática, treinos por semana, objetivo, espaço para gravar e idade, e guardar as respostas no aparelho até o cadastro. | Implementado |
| RF02 | O sistema deve permitir criar conta e entrar com e-mail e senha, recusando o cadastro de quem não confirmar ter 18 anos ou mais. | Implementado |
| RF03 | O sistema deve permitir que o atleta edite o próprio perfil, com nome, foto, descrição, altura, peso, esporte, posição, rotina e objetivo. | Implementado |
| RF04 | O sistema deve sugerir uma missão do dia de acordo com o esporte, o objetivo e o espaço do atleta, com bônus de moedas. | Implementado |
| RF05 | O sistema deve exibir as trilhas de exercícios do esporte do atleta, ordenadas pela ligação com o objetivo dele. | Implementado |
| RF06 | O sistema deve exibir, para cada exercício, a explicação, os passos, o vídeo de demonstração com crédito, a nota mínima, as tentativas restantes no dia e as moedas em jogo. | Implementado |
| RF07 | O sistema deve liberar cada nível de uma trilha só depois de o atleta alcançar 60 pontos no nível anterior, com a regra conferida pelo banco de dados. | Implementado |
| RF08 | O sistema deve guiar o posicionamento da câmera antes e durante a gravação, conferindo se o celular está nivelado e se o atleta aparece inteiro e centralizado, e manter o vídeo apenas no aparelho. | Implementado |
| RF09 | O sistema deve calcular a altura do salto pelo tempo de voo a partir dos pontos do corpo, rejeitando tentativas em que os pés não aparecem ou a imagem não tem qualidade suficiente. | Parcial |
| RF10 | O sistema deve registrar cada tentativa com nota, aprovação e moedas, respeitando o limite de três tentativas por exercício por dia. | Parcial |
| RF11 | O sistema deve permitir entrar e sair de uma liga de até 20 pessoas da mesma divisão e ver o ranking dela. | Implementado |
| RF12 | O sistema deve permitir criar grupos de amigos, entrar neles por um código de seis caracteres, sair deles e ver o ranking de cada grupo. | Implementado |
| RF13 | O sistema deve mostrar a evolução do atleta, com o total de atividades, as aprovadas, os dias treinados e o histórico de cada tentativa. | Implementado |
| RF14 | O sistema deve mostrar no perfil as notas de cada habilidade, a sequência de dias de treino e as conquistas. | Implementado |
| RF15 | O sistema deve permitir comprar colecionáveis com moedas, equipar um deles e abrir pacotes surpresa, com preço e saldo conferidos pelo servidor. | Implementado |
| RF16 | O sistema deve permitir desafiar outro atleta em um duelo 1X1. | Parcial |
| RF17 | O sistema deve permitir que o atleta compartilhe, com a própria autorização, os seus resultados verificados com recrutadores. | Pendente |

<p align="center">Fonte: os autores (2026).</p>

Os três requisitos parciais explicam a maior parte do que ainda falta. No caso do RF09, o cálculo do salto já existe e é testado com movimentos gerados por computador, mas ainda não foi ligado às gravações feitas nas trilhas. No RF10, a tabela que guarda as tentativas e a regra que impede pular níveis já estão no banco de dados, porém nenhuma tela grava tentativas ainda, e o limite de três por dia aparece para o atleta, mas só será conferido pelo servidor quando essa gravação existir. Já no RF16, a tela do duelo mostra o cartão do atleta e uma busca animada por adversários, mas a escolha real de um oponente ficou para depois. O RF17, por fim, depende de todos os anteriores e da validação da medição com atletas reais, e corresponde à parte profissional do produto descrita no plano de negócio.

## 5.2 Regras de negócio

Enquanto os requisitos funcionais dizem o que o sistema faz, as regras de negócio dizem as condições em que ele deve fazer. No Atleta10, essas regras protegem três coisas, a justiça da competição, a privacidade dos atletas e a confiança nas medidas, e por isso a maior parte delas é conferida no banco de dados, onde não pode ser contornada por alguém que altere o app no próprio celular. O Quadro 2 apresenta cada regra e indica onde ela é conferida hoje.

<p align="center">Quadro 2 - Regras de negócio do Atleta10</p>

| Código | Regra | Onde é conferida |
|---|---|---|
| RN01 | Só pode criar conta quem confirmar ter 18 anos ou mais. Sem essa confirmação, o cadastro é recusado. | Banco de dados |
| RN02 | Cada exercício tem uma nota mínima para que a tentativa seja aprovada e renda moedas, que é de 40 pontos nos exercícios medidos pelo corpo e de 30 nos exercícios com bola. | Aplicativo, até existir a gravação de tentativas |
| RN03 | O primeiro nível de cada trilha está sempre liberado, e cada nível seguinte só é liberado quando a melhor nota do atleta no nível anterior chega a 60 pontos. | Banco de dados |
| RN04 | Cada atleta pode fazer no máximo três tentativas por exercício a cada dia. | Aplicativo, até existir a gravação de tentativas |
| RN05 | A recompensa de um exercício aprovado começa em 30 moedas nos exercícios medidos pelo corpo e em 35 nos exercícios com bola, e cresce 5 moedas a cada nível. A missão do dia multiplica a recompensa por 1,5. | Aplicativo, até existir a gravação de tentativas |
| RN06 | O saldo de moedas e a confirmação de idade não podem ser alterados pelo aparelho do atleta, só pelas funções do servidor. | Banco de dados |
| RN07 | A divisão do atleta é definida pelas moedas acumuladas, sendo Bronze a partir de 0, Prata a partir de 100, Ouro a partir de 300, Platina a partir de 600, Diamante a partir de 1.000 e Elite a partir de 1.500. | Banco de dados |
| RN08 | Cada liga reúne no máximo 20 atletas da mesma divisão. Quando o atleta muda de divisão, ele é colocado numa liga da nova divisão ao voltar para o ranking. | Banco de dados |
| RN09 | Cada atleta pode criar até 10 grupos de amigos, e cada grupo aceita até 50 pessoas. O código de entrada tem seis caracteres e não usa letras e números fáceis de confundir, como O e 0. | Banco de dados |
| RN10 | O nome, as moedas e o endereço da foto de outro atleta só são entregues a quem está na mesma liga ou no mesmo grupo de amigos. A foto em si fica num espaço de leitura aberta, como explicado na seção 5.6. | Banco de dados |
| RN11 | O preço de um colecionável é sempre lido do catálogo no servidor, e a compra só acontece se o atleta tiver saldo e ainda não tiver o item, tudo numa única operação, para que o mesmo valor não seja descontado duas vezes. | Banco de dados |
| RN12 | Só é possível equipar um colecionável que o atleta já possui. | Banco de dados |
| RN13 | O pacote surpresa custa o preço do item mais barato que o atleta ainda não tem e sempre entrega um item que ele também não tem. | Banco de dados |
| RN14 | Na rota de demonstração, o servidor não aceita nota nem pontos do corpo enviados pelo aparelho. Ele recebe só a identificação de um salto gerado por computador, monta os pontos desse salto e calcula a medida. As medidas da câmera real são calculadas no próprio aparelho, sempre como experimentais, e a conferência de tentativas reais pelo servidor é uma etapa futura. | Servidor, na demonstração |
| RN15 | Medidas tiradas da câmera real são experimentais e não contam para o ranking até que a medição seja validada com atletas reais. | Aplicativo |
| RN16 | O vídeo gravado nunca sai do aparelho do atleta. | Aplicativo |

<p align="center">Fonte: os autores (2026).</p>

As regras RN02, RN04 e RN05 ainda são aplicadas só pelo app, porque dependem do registro de tentativas, que ainda não existe, como explicado nos requisitos funcionais. Quando esse registro for criado, a intenção da equipe, registrada no próprio código do banco de dados, é que uma função do servidor passe a conferir as três regras ao mesmo tempo, o que fecha a última brecha para que alguém ganhe moedas sem ter treinado de verdade.

## 5.3 Requisitos não funcionais

Os requisitos não funcionais tratam da qualidade com que o sistema entrega as suas funções, como a velocidade, a segurança, a privacidade e a facilidade de uso. No caso do Atleta10, eles nascem principalmente do perfil do público descrito na justificativa, formado por pessoas que usam a internet sobretudo pelo celular, muitas vezes com aparelhos simples e pacotes de dados limitados. O Quadro 3 apresenta esses requisitos, como cada um é atendido hoje e, quando for o caso, o que ainda falta comprovar.

<p align="center">Quadro 3 - Requisitos não funcionais do Atleta10</p>

| Código | Categoria | Requisito | Como é atendido |
|---|---|---|---|
| RNF01 | Compatibilidade | O app deve funcionar no navegador de celulares Android e iPhone, sem depender de loja de aplicativos, e poder ser instalado na tela inicial. | O app é um site com manifesto de instalação, que abre em tela cheia quando instalado. No Android, também há um aplicativo que empacota o mesmo site, publicado com o seu código de conferência na página de versões do repositório. Quando falta conexão, aparece só uma página de aviso. Ainda não foi testado em um Android de entrada real. |
| RNF02 | Desempenho | A identificação dos pontos do corpo deve rodar no próprio celular, em tempo real, durante o posicionamento da câmera. | É usada a versão mais leve do MediaPipe, e cada gravação guarda no máximo 64 MB de quadros na memória. A velocidade em aparelhos simples ainda precisa ser medida. |
| RNF03 | Consumo de dados | O app deve gastar pouco do pacote de dados do atleta. | O vídeo não é enviado ao servidor, e só os resultados viajam pela internet. O modelo de visão computacional é baixado na primeira vez em que a câmera é usada. |
| RNF04 | Privacidade | Nenhum vídeo ou imagem da câmera deve sair do aparelho. | A gravação fica só na memória do celular e é apagada quando o atleta grava de novo ou fecha o app. |
| RNF05 | Privacidade | Os dados pessoais devem ficar guardados no Brasil. | O banco de dados está hospedado na região de São Paulo do Supabase. |
| RNF06 | Segurança | Cada atleta só pode ler e alterar os próprios dados. | O banco usa regras de acesso por linha em todas as tabelas, e as ações que mexem em dados de outras pessoas, como entrar numa liga, só acontecem por funções do servidor. A exceção são as fotos de perfil, que ficam num espaço de leitura aberta e podem ser vistas por quem tiver o endereço, o que deve ser revisto, com espaço privado e endereços temporários, antes de o app ser aberto ao público. |
| RNF07 | Segurança | O servidor deve recusar pedidos estranhos ou excessivos. | A rota de demonstração só aceita pedidos vindos do próprio site, com no máximo 2 KB, e limita o número de tentativas por minuto e por sessão. |
| RNF08 | Usabilidade | As telas devem ser fáceis de ler e de tocar em celulares pequenos. | O layout tem largura máxima pensada para celular, os textos seguem a escala de tamanhos da Apple e os botões de ícone têm área de toque de 44 pixels. |
| RNF09 | Acessibilidade | O app deve poder ser usado com leitores de tela e com teclado. | Botões e ícones têm descrições para leitores de tela, e o foco do teclado aparece com um contorno lilás bem visível. Ainda não houve teste com usuários de leitores de tela. |
| RNF10 | Confiabilidade da medida | Uma medida só deve ser mostrada quando a gravação tiver qualidade suficiente. | O guia de câmera só libera a gravação com o celular nivelado, com até 3 graus de inclinação lateral, e com o atleta inteiro no quadro, e o motor rejeita tentativas com quadros irregulares ou pés fora da imagem. |
| RNF11 | Manutenção | O código deve ser fácil de verificar e de manter pela equipe. | O projeto usa TypeScript, testes automáticos de várias camadas e verificação automática a cada envio de código, descritos na seção 6. |

<p align="center">Fonte: os autores (2026).</p>

Alguns desses requisitos só serão totalmente comprovados com testes em aparelhos reais. É o caso da compatibilidade com celulares simples, da velocidade do modelo de visão computacional e da acessibilidade com leitores de tela, que foram pensadas desde o início, mas ainda não foram medidas fora do ambiente de desenvolvimento. Esses testes estão entre as primeiras tarefas previstas na seção de próximos passos.

## 5.4 Arquitetura

A arquitetura do Atleta10 foi pensada para que o trabalho mais pesado, a análise do vídeo, aconteça no celular do atleta, enquanto o servidor cuida apenas do que precisa ser confiável e compartilhado, como contas, moedas e rankings. Ela se divide em três partes principais, o aplicativo no navegador, o servidor da aplicação e o banco de dados, além de alguns serviços externos que fornecem o modelo de visão computacional e os vídeos de demonstração. A Figura 21 mostra como essas partes se ligam.

<p align="center">Figura 21 - Arquitetura do Atleta10</p>

```mermaid
flowchart LR
  subgraph Celular["Celular do atleta"]
    App["App no navegador ou no app Android<br/>Next.js e React"]
    Offline["Página offline<br/>guardada pelo service worker"]
    Camera["Câmera e sensores<br/>de movimento"]
    Pose["MediaPipe<br/>pontos do corpo"]
    Camera --> Pose --> App
  end
  subgraph Vercel["Servidor da aplicação na Vercel"]
    Paginas["Páginas do app"]
    API["Rota de demonstração<br/>motor de medição"]
    Links["Associação com o app Android<br/>assetlinks.json"]
  end
  Releases["Versões no GitHub<br/>APK assinado do Android"]
  subgraph Supabase["Supabase, região de São Paulo"]
    Auth["Contas e login"]
    Banco["Banco de dados<br/>regras de acesso e funções"]
    Fotos["Fotos de perfil"]
  end
  Externos["Serviços externos<br/>modelo do MediaPipe e vídeos do YouTube"]
  App -- "carrega as telas" --> Paginas
  Testes["Testes automáticos"] -. "pedem a medida de um salto de demonstração" .-> API
  App -- "login, perfil, ranking e colecionáveis" --> Auth
  App --> Banco
  App --> Fotos
  API -- "guarda sessões de demonstração" --> Banco
  App -- "baixa o modelo e os vídeos" --> Externos
  App -. "sem conexão" .-> Offline
  Releases -. "instala o app, que confere a associação" .-> Links
```

<p align="center">Fonte: os autores (2026).</p>

A primeira parte é o aplicativo que roda no navegador do celular, construído com Next.js e React, duas ferramentas bastante usadas para criar sites que se comportam como aplicativos. É nele que ficam as telas, a lógica das trilhas e o guia de câmera, que combina a imagem da câmera, os sensores de movimento do celular, usados para saber se ele está nivelado, e o MediaPipe, que localiza os pontos do corpo em cada quadro. Como tudo isso acontece no próprio aparelho, o vídeo não precisa viajar pela internet.

A segunda parte é o servidor da aplicação, hospedado na Vercel, um serviço que publica e mantém o app no ar. Ele entrega as telas ao navegador e também abriga a rota de demonstração, que recebe apenas a identificação de um dos saltos de demonstração gerados por computador, monta no próprio servidor os pontos do corpo desse salto e calcula a medida com o mesmo motor usado nos testes, sem aceitar do aparelho nem uma nota pronta nem pontos do corpo prontos. Essa rota nasceu na primeira versão do app, que tinha uma tela de demonstração sem login, e foi mantida quando a interface foi refeita, mas hoje é usada apenas pelos testes automáticos, que conferem a cada envio de código se o motor continua calculando o salto corretamente. A terceira parte é o Supabase, um serviço que reúne login, banco de dados e armazenamento de arquivos, hospedado na região de São Paulo. O app conversa com ele de forma direta para criar contas, salvar o perfil, entrar em ligas e grupos e comprar colecionáveis, mas cada uma dessas ações passa pelas regras de acesso e pelas funções do próprio banco, descritas na seção 5.6, o que impede que um atleta veja ou altere o que não deve.

Na mesma camada do app entram ainda duas peças ligadas à instalação. A primeira é o service worker, um pequeno programa que o navegador roda em segundo plano e que, aqui, guarda apenas uma página de aviso para quando falta conexão, sem nunca guardar telas logadas, respostas da API, vídeos ou dados do atleta. A segunda é o app Android, que não é um app separado, e sim o próprio site empacotado num aplicativo instalável. Ele é gerado por uma rotina do GitHub Actions acionada à mão, publicado na página de versões do repositório com um código de conferência, e se liga ao site por meio de um arquivo de associação servido pelo próprio servidor, que prova que o app e o site pertencem ao mesmo dono.

Por fim, dois serviços externos completam a arquitetura. O modelo do MediaPipe é baixado dos servidores do Google na primeira vez em que a câmera é usada, e os vídeos de demonstração dos exercícios vêm do YouTube, exibidos num modo que não grava cookies antes de o atleta apertar o play. Essa divisão mantém o custo do servidor baixo, já que ele não processa vídeo, e faz com que o app possa crescer para muitos atletas sem que o gasto com servidores cresça no mesmo ritmo.

## 5.5 Motor de medição

O motor de medição é a parte do sistema que transforma os pontos do corpo do atleta em um número. Ele foi escrito de forma independente das telas, em JavaScript, para que o mesmo código possa rodar tanto no celular quanto no servidor e para que qualquer pessoa consiga testá-lo isoladamente. A primeira medida implementada é a altura do salto parado, seguindo um protocolo próprio, descrito a seguir, com duas variações que são tratadas como categorias separadas, o bloqueio, no vôlei, e o rebote, no basquete.

O caminho até a medida começa com a câmera. Para cada quadro do vídeo, o MediaPipe devolve a posição dos pontos do corpo, e o motor guarda, junto com eles, o momento exato em que o quadro foi capturado, a confiança de cada ponto e quantas pessoas apareceram na imagem. Em seguida, o motor observa os quatro pontos dos pés, os dois calcanhares e as duas pontas dos pés, nos primeiros instantes do vídeo para descobrir onde fica o chão. O salto começa quando todos esses pontos sobem acima de uma pequena margem em relação ao chão e termina quando eles voltam a tocá-lo. O tempo entre esses dois momentos é o tempo de voo, e a altura é calculada por uma fórmula da física que relaciona esse tempo à gravidade, a mesma usada pelos estudos citados na seção 2.4. Ao mesmo tempo, o motor acompanha a subida do quadril e verifica se ela forma a curva esperada de um corpo lançado para cima, o que serve como uma segunda conferência do resultado.

Antes de dar qualquer número, porém, o motor confere a qualidade da gravação, e é essa conferência que torna a medida confiável. Ele rejeita a tentativa, sem mostrar altura, quando os pés saem da imagem, quando há mais de uma pessoa, quando não há salto ou há mais de um, quando a gravação tem menos de 15 quadros por segundo, quando há falhas de mais de 150 milésimos de segundo entre os quadros ou quando o vídeo passa de 12 segundos. Já quando a gravação é aproveitável, mas não ideal, por exemplo com menos de 28 quadros por segundo, com o atleta se deslocando para o lado ou com uma curva do quadril pouco precisa, a medida aparece como experimental.

Cada resultado sai, portanto, com um de três estados. O estado *aceito* fica reservado, por enquanto, aos saltos de demonstração gerados por computador e conferidos pelo servidor. O estado *experimental* vale para toda gravação feita com a câmera real, que não entra no ranking, e para gravações de qualidade mais baixa. O estado *rejeitado* indica uma falha que impede a medida. Todo resultado também traz a versão do protocolo e do algoritmo que o calculou e a lista dos motivos encontrados, para que se saiba exatamente como cada número foi obtido.

O motor também traz um recurso para comparar duas tentativas do mesmo atleta, alinhando os dois saltos a partir do momento em que ele sai do chão e mostrando a diferença de altura entre eles. Essa comparação só é feita entre tentativas aceitas, do mesmo esporte e calculadas pela mesma versão do motor, e ainda não aparece nas telas da versão atual. Todos os limites usados nessas regras são iniciais e foram escolhidos com base em movimentos gerados por computador, e por isso precisam ser ajustados quando a medição for testada com atletas reais, como mostra a seção 6.

O salto é só o começo, e o catálogo de exercícios já indica o que o motor vai precisar enxergar para medir cada um. Dos 106 exercícios, 53 dependem apenas dos pontos do corpo, como os saltos, os agachamentos, os deslocamentos e as pranchas, e podem ser medidos com novas regras sobre esses pontos, sem treinar nenhum modelo novo, como a contagem de passos laterais ou a profundidade de um agachamento. Outros 29 precisam também acompanhar a bola, como os toques, as manchetes e os dribles, e dependem de levar para o app o rastreamento de bola pesquisado pela equipe. Mais 21 exigem, além da bola, encontrar um objeto ou uma marca na quadra, como o aro de basquete, a rede de vôlei ou um alvo no chão, para dizer, por exemplo, se o arremesso foi cesta, e esse reconhecimento ainda precisa ser criado e treinado. Por fim, 3 exercícios não podem ser medidos com confiança por um celular parado e ficam como treinos guiados, sem nota. Assim, cerca de metade do catálogo está ao alcance do motor atual com trabalho apenas de regras, enquanto a outra metade depende das próximas etapas descritas na seção 8. Um primeiro passo nesse caminho entrou no motor em 30 de novembro de 2026, um módulo de métricas experimentais que, a partir dos pontos do corpo, já estima a quantidade e a altura de saltos seguidos, o tempo entre eles e a queda de rendimento do primeiro ao último, os ciclos e a profundidade de um agachamento, as passagens do quadril entre duas zonas que o atleta marca na tela nos deslocamentos laterais, sem medir distâncias reais, e o alinhamento do corpo numa prancha, além de registrar se a bola foi vista nos exercícios que a usam. Esses números ainda não viram nota nem entram no ranking, e cada resultado traz avisos que explicam o que ele não consegue comprovar, como contatos com a bola ou cestas.

## 5.6 Banco de dados

O banco de dados do Atleta10 usa o PostgreSQL, oferecido pelo Supabase, e guarda tudo o que precisa sobreviver entre uma visita e outra, como as contas, os perfis, as tentativas, as ligas, os grupos e os colecionáveis. Mais do que um lugar para guardar informações, ele é também a principal barreira de segurança do sistema, porque é nele que estão as regras que decidem quem pode ler e alterar cada dado. O Quadro 4 apresenta as tabelas e o papel de cada uma.

<p align="center">Quadro 4 - Tabelas do banco de dados do Atleta10</p>

| Tabela | O que guarda |
|---|---|
| profiles | O perfil de cada atleta, com nome, foto, descrição, esporte, posição, rotina, objetivo, espaço para gravar, altura, peso, confirmação de idade, saldo de moedas e colecionáveis possuídos e equipado. |
| activities | Uma linha para cada tentativa de exercício, com a nota, se foi aprovada, as moedas ganhas e a data. |
| exercise_progression | A ordem dos níveis de cada trilha, indicando qual exercício precisa ser concluído antes de outro e com quantos pontos. |
| leagues e league_members | As ligas de cada divisão e os atletas que participam de cada uma. |
| friend_groups e friend_group_members | Os grupos de amigos, com nome, código de entrada e dono, e os seus participantes. |
| collectible_catalog | O catálogo de colecionáveis, com coleção, nome, preço, série e se o item é secreto. |
| demo_sessions e demo_attempts | As sessões e tentativas da rota de demonstração, que expiram em um dia. |

<p align="center">Fonte: os autores (2026).</p>

A proteção desses dados funciona em camadas. Na primeira, todas as tabelas usam regras de acesso por linha, um recurso do PostgreSQL que filtra automaticamente o que cada pessoa pode ver, de modo que um atleta só lê o próprio perfil e as próprias tentativas. Na segunda, o banco limita até as colunas que o app pode alterar, e por isso campos como o saldo de moedas e a confirmação de idade não podem ser mudados diretamente, mesmo pelo dono da conta. Na terceira, as ações que envolvem mais de uma pessoa, como entrar numa liga, criar um grupo, ver um ranking ou comprar um colecionável, só acontecem por meio de funções guardadas no próprio banco. Cada uma dessas funções confere quem está pedindo, aplica as regras de negócio descritas na seção 5.2 e devolve apenas o necessário, como o nome, a foto e as moedas dos colegas de liga, sem expor o restante do perfil.

Duas funções automáticas completam esse cuidado. A primeira entra em ação no momento do cadastro, cria o perfil a partir das respostas iniciais e recusa a conta de quem não confirmou ter 18 anos ou mais. A segunda é acionada antes de cada nova tentativa ser gravada e impede o registro em um nível que o atleta ainda não liberou. As fotos de perfil ficam num espaço de arquivos separado, que aceita apenas imagens de até 2 MB e permite que cada pessoa grave somente na própria pasta. A leitura dessas fotos, porém, é aberta, para que elas possam aparecer nos rankings, o que significa que quem tiver o endereço de uma foto consegue vê-la, ainda que esse endereço só seja revelado aos colegas de liga e de grupo.

A estrutura do banco é criada por arquivos de migração, que são roteiros com as instruções para montar e atualizar as tabelas em ordem, guardados na pasta *supabase/migrations* do repositório. Até 30 de novembro eram cinco migrações, que criaram a base do app, a progressão de níveis, a troca dos nomes internos de *MOVA* para *Atleta10* e as duas etapas dos colecionáveis. Aplicadas em ordem de data, junto com os dois arquivos que criam a estrutura da demonstração, elas permitem recriar o banco do zero em qualquer ambiente, o que é exatamente o que os testes automáticos fazem a cada envio de código. A migração da troca de nomes foi escrita para poder ser aplicada mais de uma vez sem causar erros, mas as demais devem ser aplicadas uma única vez em cada banco.

## 5.7 API e contratos de dados

O Atleta10 tem dois caminhos de comunicação entre o app e o servidor. O primeiro, usado pelas telas do dia a dia, liga o app diretamente ao Supabase, que já oferece login e acesso ao banco de dados, e por isso a equipe não precisou criar uma API própria para essas funções. Nesse caminho, o app usa uma chave pública, feita para ficar no navegador, e toda a proteção vem das regras de acesso e das funções do banco descritas na seção 5.6. O Quadro 5 lista as funções do banco que o app chama.

<p align="center">Quadro 5 - Funções do banco de dados chamadas pelo app</p>

| Função | O que faz |
|---|---|
| join_league | Coloca o atleta numa liga da sua divisão com vaga, ou cria uma nova, e confirma a liga atual quando a divisão não mudou. |
| leave_league | Tira o atleta da liga. |
| league_ranking | Devolve a classificação da liga do atleta, com posição, nome, foto, moedas e divisão de cada participante. |
| create_friend_group | Cria um grupo de amigos e gera o seu código de entrada. |
| join_friend_group | Coloca o atleta no grupo que tem o código informado. |
| leave_friend_group | Tira o atleta de um grupo. |
| my_friend_groups | Lista os grupos de que o atleta participa. |
| friend_group_ranking | Devolve a classificação de um grupo do qual o atleta faz parte. |
| atleta10_buy_collectible | Compra um colecionável, conferindo preço, saldo e se o atleta já o possui. |
| atleta10_equip_collectible | Equipa um colecionável que o atleta possui, ou tira o que está equipado. |
| atleta10_open_pack | Abre um pacote surpresa de uma coleção e devolve o item sorteado. |

<p align="center">Fonte: os autores (2026).</p>

O segundo caminho é a rota de demonstração, a principal API escrita pela própria equipe, que fica no endereço */api/demo* do servidor da aplicação. Ela aceita três tipos de pedido. O pedido de consulta devolve as tentativas já feitas na sessão de demonstração. O pedido de envio recebe apenas dois dados, a identificação de um dos saltos de demonstração e uma chave única criada pelo app, que garante que, se o mesmo pedido chegar duas vezes por uma falha de conexão, a tentativa seja registrada uma só vez. Com isso, o servidor calcula a medida pelo motor descrito na seção 5.5 e devolve o resultado completo. Por fim, o pedido de apagar encerra a sessão e descarta as tentativas.

Essa rota se protege de várias formas. Ela só aceita pedidos de envio e de apagar vindos do próprio site, recusa mensagens com mais de 2 KB ou fora do formato esperado e identifica cada sessão por um cookie que o código da página não consegue ler, válido por um dia. Quando o banco de dados está configurado, as próprias funções do banco limitam cada sessão a 12 tentativas por minuto e a 100 no total, e o sistema inteiro a 60 novas sessões por minuto e a 2 mil sessões ativas. Sem essa configuração, como nos testes automáticos, a rota funciona em modo local, calculando a medida sem guardar nada.

Além dela, o servidor tem uma rota pública e somente de leitura, no endereço */.well-known/assetlinks.json*, usada pelo Android para confirmar que o app instalado pertence ao mesmo dono do site. Ela devolve o nome do pacote do app e as impressões digitais do certificado que o assinou, lidas de uma variável de ambiente, e fica vazia quando essa variável não está configurada ou tem um formato inválido.

Todas essas trocas seguem contratos de dados escritos em TypeScript, que definem com precisão o formato de cada informação. O contrato de um quadro do vídeo traz o momento da captura, o tamanho da imagem, quantas pessoas apareceram e a posição e a confiança de cada ponto do corpo. O contrato da medida traz o protocolo e a versão do algoritmo usados, o esporte, o valor e a unidade, o estado da tentativa, a taxa de quadros efetiva, os motivos de alerta e os momentos de saída do chão, ponto mais alto e volta ao chão. Como o app, o servidor e os testes usam os mesmos contratos, qualquer mudança no formato de um dado aparece como erro antes mesmo de o código ser publicado.

## 5.8 Estrutura de pastas

O repositório foi organizado para que cada tipo de conteúdo tenha o seu lugar, separando o código do app, o banco de dados, os testes e a documentação. A árvore a seguir mostra essa organização, e o Quadro 6, logo depois, explica o que cada pasta reúne.

```
atleta10/
├── .github/workflows/   verificações automáticas e geração do app Android
├── android/             configuração do app Android
├── benchmarks/          teste do salto com movimentos gerados por computador
├── docs/                esta documentação geral
│   ├── images/          capturas de tela e mapa de funcionalidades
│   └── research/
│       └── cv-benchmark/  scripts da pesquisa de visão computacional
├── public/              marca, ícones, fotos das trilhas e página offline
├── scripts/             programas auxiliares
├── src/
│   ├── app/             telas, rota de demonstração e associação com o Android
│   ├── components/      partes reutilizáveis das telas
│   ├── contracts/       contratos de dados
│   ├── engine/          motor de medição
│   │   ├── pose/
│   │   ├── protocols/
│   │   └── replay/
│   └── lib/             catálogo, login, Supabase e funções de apoio
├── supabase/            estrutura do banco e migrações
│   └── migrations/
└── tests/
    ├── database/
    ├── e2e/
    ├── integration/
    └── unit/
```

<p align="center">Quadro 6 - Pastas principais do repositório</p>

| Pasta | O que contém |
|---|---|
| src/app | As telas do app, uma pasta para cada endereço, como a tela inicial, o cadastro, as trilhas, os exercícios, a gravação, o ranking, a evolução, o perfil e a página de instalação, além da rota de demonstração, da rota de associação com o app Android e de duas telas de apoio ao desenvolvimento, que mostram os personagens e os cortes de vídeo. |
| src/components | As partes reutilizáveis das telas, como o guia de câmera, os vídeos de demonstração, os personagens ilustrados, o duelo 1X1 e a aba de colecionáveis. |
| src/engine | O motor de medição, dividido entre a adaptação dos pontos do MediaPipe, o protocolo do salto e a geração e comparação de saltos de demonstração. |
| src/contracts | Os contratos de dados que definem o formato de cada quadro, medida e tentativa. |
| src/lib | As funções de apoio, como o catálogo de exercícios, as regras de liberação de níveis, a conexão com o Supabase, o login, as respostas iniciais e os colecionáveis. |
| public | Os arquivos públicos, como o ícone, a marca, as fotos de capa das trilhas, a página exibida sem conexão e o service worker que a guarda. |
| android | A configuração usada para empacotar o site como app Android, com o nome do pacote, os ícones e a versão. |
| supabase | A estrutura do banco de dados, com as migrações e os arquivos da demonstração. |
| tests | Os testes automáticos, separados em testes de unidade, de integração, de navegador e de banco de dados. |
| benchmarks | O teste do cálculo do salto com movimentos gerados por computador. |
| scripts | Programas auxiliares, como o que gera as instruções do banco para a progressão de níveis a partir do catálogo e o que confere a associação entre o app Android e o site. |
| docs | Esta documentação geral, as imagens usadas nela e no README e os scripts que reproduzem os testes de visão computacional da seção 2.4. |
| .github/workflows | As três rotinas de verificação automática descritas na seção 2.2 e a rotina, acionada à mão, que gera e publica o app Android. |

<p align="center">Fonte: os autores (2026).</p>

Na raiz do repositório ficam ainda os arquivos de configuração do projeto, como a lista de dependências e as configurações do Next.js e do TypeScript, um modelo das variáveis de ambiente necessárias para ligar o app ao Supabase, o README com a apresentação do projeto e o inventário das bibliotecas de terceiros usadas, com as suas licenças. Essa separação permite que quem chega ao projeto encontre rapidamente o que procura e saiba quais pastas fazem parte do produto e quais servem apenas para reproduzir a pesquisa.

## 5.9 Privacidade e LGPD

Um app que usa a câmera e guarda dados sobre o corpo e o desempenho de pessoas precisa tratar a privacidade como parte do produto, e não como um detalhe. No Brasil, esse cuidado é orientado pela Lei Geral de Proteção de Dados Pessoais, a LGPD, que exige, entre outros princípios, que os dados sejam usados para fins claros e informados ao titular e que se limitem ao mínimo necessário para esses fins ([BRASIL, 2018](#ref-brasil-2018)). O Atleta10 aplica esse princípio de necessidade desde a escolha da arquitetura, já que o dado mais sensível de todo o processo, o vídeo do atleta, nunca sai do celular.

Os dados que o app guarda são os da conta e do perfil, que incluem o e-mail, o nome, a foto, uma descrição opcional, o esporte, a posição, o tempo de prática, a rotina de treinos, o objetivo, o espaço para gravar e, se o atleta quiser informar, a altura e o peso. A eles se somam a confirmação de que a pessoa tem 18 anos ou mais, que é guardada sem a data de nascimento, as tentativas de exercício com nota e moedas, as ligas e os grupos de que o atleta participa e os colecionáveis que possui. Todos esses dados ficam no banco de dados hospedado na região de São Paulo e são protegidos pelas camadas descritas na seção 5.6, de modo que a altura, o peso e as demais informações do perfil só são vistos pelo próprio atleta, enquanto os colegas de liga e de grupo veem apenas o nome, a foto e as moedas.

A decisão de aceitar somente maiores de 18 anos também nasceu da preocupação com a privacidade. A LGPD determina que os dados de crianças e de adolescentes sejam tratados sempre no seu melhor interesse e com cuidados próprios ([BRASIL, 2018](#ref-brasil-2018)), e o público mais jovem é justamente o que mais se interessa por ser descoberto por clubes e universidades. Como a equipe ainda não tem um fluxo seguro de autorização dos responsáveis, a escolha foi começar só com adultos, regra conferida pelo próprio banco de dados no momento do cadastro. Do mesmo modo, os vídeos de demonstração do YouTube são exibidos num modo que não grava cookies antes de o atleta apertar o play, e a demonstração do motor usa apenas movimentos gerados por computador, sem dados de pessoas reais.

Ainda faltam, porém, partes importantes para que o app atenda à lei por completo. A LGPD garante ao titular o direito de acessar, corrigir e pedir a eliminação dos próprios dados ([BRASIL, 2018](#ref-brasil-2018)). Hoje o atleta consegue ver e corrigir o seu perfil dentro do app, mas não há um botão para apagar a conta, embora o banco já esteja preparado para remover das tabelas todos os dados ligados a ela quando a conta for excluída, faltando apenas apagar também a foto, que fica guardada à parte. Também não existe ainda uma política de privacidade publicada no app, nem um termo de uso que explique ao atleta, antes do cadastro, quais dados são guardados e para quê. Essas três entregas, a exclusão da conta pelo próprio atleta, a política de privacidade e o termo de uso, são condições para que o app seja aberto ao público e, mais ainda, para que a parte profissional, que compartilha dados com recrutadores, possa existir.

## 5.10 Como rodar o projeto

Para rodar o Atleta10 no próprio computador, é preciso ter o Node.js na versão 22 ou mais recente, que já vem com o npm, o programa que instala as bibliotecas do projeto. Com o repositório baixado, os comandos a seguir, executados na pasta principal, instalam as dependências, rodam os testes de unidade, conferem os tipos do código, montam a versão final e, por último, abrem o app em modo de desenvolvimento no endereço http://localhost:3000.

```bash
npm install
npm test
npm run typecheck
npm run build
npm run dev
```

Sem nenhuma configuração extra, o app abre e a rota de demonstração funciona em modo local, calculando as medidas sem guardar nada. Para usar o login, o perfil, as ligas e os colecionáveis, porém, é preciso ligar o app a um projeto do Supabase. Isso é feito por um arquivo chamado *.env.local*, criado na pasta principal com as variáveis abaixo. As duas primeiras são a chave pública e o endereço que o navegador usa para falar com o Supabase, e as duas seguintes só são necessárias para que a rota de demonstração guarde as sessões no banco, devendo ficar apenas no servidor e nunca ser publicadas. As duas últimas só importam para o app Android: a primeira alimenta o arquivo de associação descrito na seção 5.7, e a segunda faz a página de instalação mostrar o link de download do APK da versão indicada.

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<projeto>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<chave publica do projeto>
SUPABASE_URL=https://<projeto>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<chave secreta, so no servidor>
ENABLE_PRIVATE_CAPTURE=false
ANDROID_CERT_SHA256=<impressao digital do certificado do app>
ANDROID_APK_VERSION=<versao publicada, como 1.0.0>
```

Num projeto novo do Supabase, a estrutura do banco deve ser criada aplicando, nesta ordem, o arquivo *supabase/schema-draft.sql*, o arquivo *supabase/demo-hardening.sql* e, depois, cada arquivo da pasta *supabase/migrations* pela ordem de data, como explica o README dessa pasta. Esses arquivos não devem ser aplicados de novo num banco que já os recebeu, nem num banco de outro produto.

Os testes de navegador e de banco de dados, que rodam automaticamente no GitHub, também podem ser executados no computador. Os de navegador usam o Playwright, que abre o app num navegador automático, e os de banco exigem um PostgreSQL vazio, criado só para o teste. Os comandos abaixo mostram os dois casos. O segundo traz só um exemplo, e a ordem completa, com os bancos e arquivos de cada teste, está na rotina *.github/workflows/database-qa.yml*.

```bash
npm install --no-save @playwright/test@1.56.1
npx playwright install chromium
npm run build
npx playwright test --config tests/e2e/playwright.config.ts

createdb atleta10_test
psql -d atleta10_test -v ON_ERROR_STOP=1 -f tests/database/app-v2.sql
```

Na versão entregue, os 68 testes de unidade passavam no ambiente da equipe, e as três rotinas de verificação automática do GitHub rodavam a cada envio de código, como descrito na seção 6.

# <a name="c6"></a>6. Testes e qualidade

## 6.1 Testes automatizados

O Atleta10 é conferido por quatro tipos de teste automático, cada um olhando o sistema de um ângulo diferente. Juntos, eles verificam desde pequenas funções isoladas até o comportamento do app num navegador e as regras guardadas no banco de dados, o que permite mudar o código com segurança, sabendo que um erro em qualquer dessas partes vai aparecer antes de chegar ao atleta. O Quadro 7 resume o que cada tipo cobre.

<p align="center">Quadro 7 - Testes automatizados do Atleta10</p>

| Tipo | Quantidade | O que confere |
|---|---|---|
| Unidade | 68 testes em 9 arquivos | O cálculo do salto e as regras de rejeição, as métricas experimentais de treino, o arquivo de associação e o link de download do app Android, os saltos de demonstração, a comparação entre tentativas, a liberação de níveis e a missão do dia, a coerência do catálogo de exercícios com o banco, as checagens do guia de câmera, os colecionáveis e os movimentos dos personagens. |
| Integração | 7 testes | O app rodando de verdade, com as páginas principais e o manifesto abrindo, e a rota de demonstração calculando a medida no servidor, ignorando notas inventadas e recusando pedidos vindos de outros sites ou grandes demais. |
| Navegador | 4 testes, rodados como computador e como celular | A jornada inicial, como o envio para as boas-vindas de quem não entrou, as sete perguntas com a exigência de 18 anos, a volta às perguntas para quem tenta se cadastrar sem respondê-las e a preservação das respostas ao voltar uma tela. |
| Banco de dados | 5 roteiros | As regras de acesso por linha, as permissões de cada coluna, o isolamento entre contas, a trava de progressão, a compra de colecionáveis sem desconto duplo, os limites da demonstração e a troca de nomes internos. |

<p align="center">Fonte: os autores (2026).</p>

Os testes de unidade são os mais numerosos e os mais rápidos, e rodam em menos de um segundo usando a ferramenta de testes que já vem com o Node.js. Alguns deles protegem decisões importantes do produto, como o que garante que uma captura feita com a câmera real nunca seja considerada apta ao ranking e o que confere se a ordem dos níveis escrita no código é exatamente a mesma guardada no banco de dados. Os testes de navegador, por sua vez, usam o Playwright para abrir o app como uma pessoa faria e repetem cada caminho duas vezes, uma simulando um computador e outra simulando um celular Pixel 7.

Os testes de banco de dados merecem uma atenção especial, porque é no banco que está a maior parte das regras de segurança. Cada roteiro cria a estrutura do zero num PostgreSQL temporário, entra como diferentes atletas e tenta fazer o que não deveria ser permitido, como ler o perfil de outra pessoa, alterar o próprio saldo de moedas ou gravar uma tentativa num nível bloqueado, falhando o teste se alguma dessas ações der certo. Assim, a equipe confere não só que o app funciona, mas também que ele resiste a quem tenta contorná-lo.

Há, por outro lado, partes ainda sem testes automáticos. As telas que vieram depois da segunda versão, como o ranking, a evolução, o perfil, o duelo 1X1 e a compra de colecionáveis pela interface, não são percorridas pelos testes de navegador, e o guia de câmera não pode ser testado dessa forma porque depende de uma câmera e de sensores reais. Esses pontos dependem hoje de conferência manual.

## 6.2 Integração contínua

A integração contínua é a prática de conferir automaticamente cada mudança no código assim que ela é enviada, em vez de deixar os testes para o fim do projeto. No Atleta10, ela é feita pelo GitHub Actions, com as três rotinas apresentadas na seção 2.2, que rodam sempre que alguém envia código para a versão principal ou para uma branch de nova função e sempre que um pull request é aberto para a versão principal. Cada rotina usa uma máquina nova e limpa, criada só para aquela verificação, o que garante que o resultado não dependa de nada que esteja instalado no computador de algum integrante.

A primeira rotina, chamada *Atleta10 CI*, instala as dependências, roda os testes de unidade e o teste do salto com movimentos gerados por computador, confere os tipos do código, monta a versão final do app e, com ele já rodando, executa os testes de integração. A segunda, *Atleta10 browser QA*, monta o app e o percorre com o Playwright no navegador Chromium, simulando um computador e um celular. A terceira, *Atleta10 database QA*, sobe um PostgreSQL temporário e aplica nele, em sequência, cada um dos roteiros de teste do banco de dados. Se qualquer passo falhar, a rotina inteira é marcada como falha, e o GitHub mostra isso no próprio pull request, antes que a mudança seja incluída.

As rotinas também foram escritas com cuidados de segurança. Elas só têm permissão para ler o repositório, não guardam as credenciais de acesso depois de baixar o código e usam versões fixas das ferramentas externas, identificadas por um código único, para que uma mudança feita por terceiros nessas ferramentas não altere o comportamento das verificações sem que a equipe perceba. Além disso, os testes rodam sem nenhuma chave do banco de dados real, e por isso nunca tocam nos dados de atletas.

Na versão entregue, as três rotinas terminaram com sucesso, assim como em todas as 48 execuções registradas na versão principal desde 29 de novembro de 2026. Há ainda uma quarta rotina, que não roda sozinha: ela é acionada à mão na versão principal para gerar o app Android, assinar o arquivo e, quando autorizado, publicá-lo na página de versões do repositório. Das suas quatro primeiras execuções, duas falharam enquanto a configuração do Android era ajustada e duas terminaram com sucesso. Esse histórico mostra que as mudanças feitas na reta final, como a segunda versão do app, os colecionáveis e o duelo 1X1, entraram sem quebrar o que já funcionava.

## 6.3 Benchmark sintético

Antes de testar o motor com pessoas, a equipe precisava saber se o próprio cálculo estava certo, e para isso criou um benchmark sintético, isto é, um teste com saltos gerados por computador cuja altura verdadeira é conhecida de antemão. O programa monta 36 saltos, combinando seis tempos de voo, de 300 a 600 milésimos de segundo, o que corresponde a alturas entre cerca de 11 e 44 centímetros, com três taxas de quadros, de 30, 60 e 120 quadros por segundo, e com pequenas variações no horário de cada quadro, que imitam a imprecisão de uma câmera real. Cada salto passa pelo motor, e a altura calculada é comparada com a altura verdadeira. A Tabela 1 mostra o resultado, reproduzido pela equipe em 30 de novembro de 2026.

<p align="center">Tabela 1 - Resultado do benchmark sintético por taxa de quadros</p>

| Quadros por segundo | Saltos | Aceitos | Erro médio absoluto | Erro mediano absoluto | Viés médio |
|---|---|---|---|---|---|
| 30 | 12 | 12 | 0,71 cm | 0,05 cm | +0,65 cm |
| 60 | 12 | 12 | 0,04 cm | 0,04 cm | 0,00 cm |
| 120 | 12 | 12 | 0,03 cm | 0,03 cm | -0,01 cm |

<p align="center">Fonte: os autores (2026).</p>

Os números mostram que, nesses cenários sintéticos, o cálculo se comporta como esperado, e confirmam, em pequena escala, o que a pesquisa da seção 2.4 já indicava. A 60 e a 120 quadros por segundo, o erro fica abaixo de meio milímetro. A 30 quadros por segundo, oito dos doze saltos continuam com erro abaixo de 2 milímetros, para mais ou para menos, mas os quatro saltos com voo de 450 e de 550 milissegundos foram superestimados entre 1,9 e 2,3 centímetros, porque o instante exato em que o pé sai do chão pode cair entre dois quadros. São esses quatro casos que elevam o erro médio absoluto, que é a média do tamanho dos erros sem considerar o sinal, para 0,71 cm, e o viés médio, que é a média dos erros com sinal e mostra a tendência a superestimar, para +0,65 cm. Como muitos celulares simples gravam justamente a 30 quadros por segundo, esse é o primeiro ponto a acompanhar nos testes com pessoas.

O benchmark também confere se o motor sabe dizer não. Para isso, ele gera dez casos com defeito, que são os pés cortados da imagem, duas pessoas no quadro, um vídeo sem ninguém, um vídeo sem salto, um salto duplo, quadros com horário repetido, uma falha longa entre quadros, pontos do corpo estimados em vez de vistos, pontos com pouca confiança e a câmera se movendo. Nove deles foram rejeitados, e o caso da câmera em movimento foi marcado como experimental, de modo que nenhum dos dez recebeu uma medida aceita.

É importante deixar claro o limite desse teste. Os saltos foram gerados pelo mesmo modelo de física que o motor usa para calcular a altura, o que significa que o benchmark mostra que o cálculo é consistente nos cenários sintéticos testados, mas não prova que ele esteja correto em geral nem que a medida feita a partir de um vídeo de verdade será precisa. Ele não envolve o MediaPipe, uma câmera real, um celular simples nem um atleta, e por isso não substitui os testes com pessoas descritos na próxima seção. O benchmark roda a cada envio de código e pode ser reproduzido com o comando abaixo.

```bash
node benchmarks/synthetic-jump.mjs
```

## 6.4 Validação pendente

Os testes apresentados até aqui mostram que o código faz o que foi planejado, mas não respondem à pergunta mais importante para o produto, que é se a medida tirada de um vídeo real corresponde ao salto real do atleta. Essa validação ainda não foi feita. A equipe já definiu como ela será feita, com os passos, as regras de consentimento e o que deve ser registrado, descritos a seguir, mas, até 30 de novembro de 2026, nenhuma coleta com pessoas havia acontecido, e por isso nenhuma medida feita pela câmera pode ser apresentada como precisa.

O primeiro passo previsto é um teste físico da medição. O plano é reunir de 8 a 12 adultos voluntários, pedir de três a cinco saltos a cada um e gravar cada salto ao mesmo tempo pelo app e por um método de referência independente, que pode ser uma plataforma de força ou um vídeo de alta velocidade analisado por alguém que não conhece o resultado do app. Os testes devem usar três celulares diferentes, incluindo um Android de entrada, e registrar todas as tentativas, inclusive as rejeitadas, com a taxa de quadros observada, o tempo de processamento e os motivos de cada alerta. A meta de trabalho é um erro médio de até 3 centímetros a 30 quadros por segundo, o mesmo limite que o plano de negócio usa para decidir quando uma marca pode ser chamada de verificada. Enquanto essa meta não for alcançada, todas as marcas da câmera continuam experimentais.

O segundo passo é um teste de uso, com 5 a 10 pessoas usando o app no próprio celular sem nenhuma ajuda, enquanto a equipe observa quanto tempo cada uma leva até ver o primeiro resultado, onde se confunde e se entende o que significam os estados aceito, experimental e rejeitado. Ao lado dele, estão previstas conversas com atletas e treinadores sobre a forma como hoje acompanham a evolução, que alimentam também a validação do negócio descrita na seção 3.1.10.

Todos esses passos seguem as mesmas regras de cuidado. Só participam adultos, a participação é voluntária e pode ser interrompida a qualquer momento, os vídeos e os nomes nunca são publicados e as respostas são registradas com códigos, sem ligar a identidade da pessoa às suas medidas. Os resultados só serão divulgados de forma agrupada, e os limites usados pelo motor, descritos na seção 5.5, serão ajustados a partir deles. Esse é o caminho para que o Atleta10 passe de um cálculo correto a uma medida confiável.

# <a name="c7"></a>7. Resultados

Em 30 de novembro de 2026, o Atleta10 estava publicado e funcionando no endereço https://atleta10.vercel.app, com a segunda versão da interface e as funções incluídas até aquela data. Quem acessa o app consegue responder às perguntas iniciais, criar uma conta, receber a missão do dia, navegar pelas 22 trilhas e pelos 106 exercícios de vôlei e de basquete, assistir aos vídeos de demonstração, usar o guia de câmera, entrar numa liga ou num grupo de amigos, acompanhar a própria evolução, editar o perfil e comprar, equipar e sortear colecionáveis. Na mesma noite, a primeira versão do app Android, a 1.0.0, foi publicada na página de versões do repositório, com o arquivo assinado e o código de conferência de cada arquivo. Todas essas funções se apoiam num banco de dados que confere sozinho as regras mais sensíveis, como a idade mínima, a liberação de níveis, o saldo de moedas e o preço dos colecionáveis.

Do lado técnico, o resultado mais importante é o motor de medição do salto, que calcula a altura pelo tempo de voo, confere a qualidade da gravação e explica cada decisão que toma. No benchmark sintético, ele aceitou os 36 saltos gerados por computador, com erro médio absoluto abaixo de 1 centímetro, e não aceitou nenhum dos 10 casos com defeito, dos quais 9 foram rejeitados e 1 ficou como experimental, como mostra a seção 6.3. Esse motor é protegido por 68 testes de unidade, 7 de integração, 4 de navegador e 5 roteiros de banco de dados, que rodam a cada envio de código e terminaram com sucesso em todas as 48 execuções registradas na versão principal desde 29 de novembro.

Alguns resultados, porém, ainda são parciais. A medição pela câmera real existe, mas continua experimental, porque não foi comparada com um método de referência, e a gravação feita nas trilhas ainda não se transforma em nota, o que significa que, na versão publicada, as tentativas, as moedas e a liberação de níveis ainda não avançam pelo uso normal do app. Do mesmo modo, o duelo 1X1 mostra o cartão do atleta e a busca por adversários, mas ainda não escolhe um oponente de verdade, e a parte profissional, que levaria os resultados até recrutadores, ainda não começou a ser construída. Na mesma data, a equipe incluiu no motor os cálculos experimentais dessas propostas, mas preferiu não ativar a nota no fluxo de gravação antes de validá-la, de modo que essa continua sendo a principal lacuna do app.

Por fim, há limitações que vão além do código. Nenhum teste com atletas, nenhuma entrevista e nenhum teste de uso tinham sido realizados até essa data, e por isso os resultados aqui descritos mostram que o produto funciona, mas não ainda que ele resolve o problema das pessoas. O app também não tem, por enquanto, política de privacidade, termo de uso nem opção para o atleta apagar a própria conta, como descrito na seção 5.9, e duas telas de apoio ao desenvolvimento, que mostram os personagens e os cortes de vídeo, continuam acessíveis no endereço publicado. Além disso, embora o APK da versão 1.0.0 já esteja publicado, a página de instalação do app ainda diz que ele não foi disponibilizado, porque a variável que indica a versão publicada não foi configurada no servidor. Esses pontos formam a base dos próximos passos apresentados na seção seguinte.

# <a name="c8"></a>8. Conclusões, expectativas e próximos passos

O Atleta10 partiu de duas faltas que atingem quem joga vôlei e basquete no Brasil, a de uma forma acessível de treinar e medir a própria evolução e a de uma vitrine confiável para quem quer seguir carreira. Em pouco mais de uma semana de desenvolvimento, a equipe construiu e publicou um app que já responde à primeira dessas faltas em boa parte, com trilhas organizadas, metas claras, competição entre pessoas de nível parecido e um banco de dados que protege as regras do jogo. Ao mesmo tempo, criou a base técnica para a segunda, um motor de medição que calcula o salto de forma correta, explica as suas decisões e sabe recusar uma gravação ruim. A principal conclusão do projeto é que a ideia é viável com tecnologia acessível, rodando num celular comum e sem enviar vídeos para a internet, mas que o seu valor depende de uma etapa que ainda não foi cumprida, a de provar que a medida feita por um vídeo real é confiável.

As expectativas da equipe para os próximos meses seguem essa mesma ordem. No curto prazo, espera-se que o app feche o ciclo do treino, transformando cada gravação numa nota que libera níveis e rende moedas, e que a medição seja testada com atletas reais até alcançar um erro médio de até 3 centímetros. A partir daí, as metas de validação do plano de negócio, apresentadas na seção 3.1.10, passam a orientar o produto, que só deve abrir a parte profissional e convidar recrutadores quando houver números verificados para mostrar. No longo prazo, a expectativa é ampliar o motor para fundamentos que dependem da bola, como o saque, o passe e o arremesso, aproveitando a pesquisa já feita, e estudar com cuidado a entrada de atletas menores de 18 anos, sempre com a autorização dos responsáveis e com contato intermediado.

Para medir exercícios tão diferentes, a pesquisa da equipe propõe que o motor deixe de ter um único caminho e passe a funcionar como um roteador de modelos. Como o atleta escolhe o exercício antes de gravar, o app não precisa adivinhar o que está sendo feito, e pode montar a análise certa a partir de três informações, o esporte, o exercício e a capacidade do celular, medida num teste rápido de poucos segundos. O que precisa de resposta imediata, como a posição do corpo e as checagens do guia de câmera, continua rodando no próprio aparelho. Já o que exige mais processamento, como acompanhar a bola, reconhecer o aro ou conferir a pose com mais precisão, passa a rodar no servidor depois da gravação, com clipes curtos e sempre com a autorização do atleta. Essa mudança mexe na regra atual de que o vídeo nunca sai do aparelho, e por isso só pode acontecer junto com a revisão da política de privacidade descrita na seção 5.9. Quando o celular não der conta do modelo mais completo, o app troca para uma versão mais leve, e quando a conexão falhar, entrega as medidas do corpo e deixa as da bola como pendentes, em vez de travar.

A mesma pesquisa ajudou a separar o que exige treinar modelos novos do que não exige. A maior parte dos cálculos que faltam, como o alcance da mão, a profundidade do agachamento, o tempo num percurso, a contagem de dribles e de toques ou os ângulos do arremesso, são regras sobre os pontos do corpo e a posição da bola, e podem ser escritas sem treinar nada. O treino, chamado de ajuste fino, só vale a pena em três casos. O primeiro é um detector de bola e aro de basquete com licença livre, que permitiria dizer se o arremesso foi cesta e substituir a biblioteca atual, de licença restritiva, e que levaria de três a cinco dias depois de a equipe ter vídeos próprios. O segundo é um detector de bola de vôlei ajustado a quadras amadoras, que levaria de uma a duas semanas. O terceiro é um classificador que reconheça o fundamento executado, como toque ou manchete, e que só faz sentido depois que o app tiver usuários e centenas de vídeos de cada movimento. Nos três casos, o passo anterior é o mesmo, gravar vídeos próprios no cenário real do app, com autorização de quem aparece neles.

Para chegar lá, os próximos passos foram organizados por prioridade. O primeiro é ligar a gravação ao cálculo da nota e criar a função do servidor que registra cada tentativa conferindo a nota mínima, o limite de três tentativas por dia e as moedas, trabalho que já começou nas propostas em análise pela equipe. Em seguida, vem o teste físico da medição e o teste de uso descritos na seção 6.4, que dirão se os limites do motor precisam ser ajustados e se as telas são entendidas sem ajuda. Em paralelo, o app precisa ganhar uma política de privacidade, um termo de uso e a opção de apagar a conta, além de esconder as telas de apoio ao desenvolvimento, tornar privado o espaço das fotos de perfil, configurar a versão publicada do app Android para que a página de instalação mostre o download e testar esse app em aparelhos reais, escolher uma licença para o código do projeto e atualizar o README, o modelo de variáveis de ambiente e o inventário de terceiros, que ficaram para trás em relação ao código. Essas são pendências do produto, registradas aqui para que nenhuma delas se perca.

Depois dessas etapas, os passos seguintes são concluir a escolha de adversários no duelo 1X1, ampliar os testes de navegador para as telas criadas na reta final, como o ranking, o perfil e os colecionáveis, e só então começar a construir a parte profissional, com o perfil verificado e o acesso controlado para recrutadores. Essa sequência reflete o aprendizado mais importante do projeto, o de que a confiança é o que sustenta o Atleta10, e por isso cada passo só deve avançar quando o anterior estiver firme.

# <a name="c9"></a>9. Referências

<a name="ref-atleta10-2026"></a>ATLETA10. *Repositório do projeto Atleta10*. [S. l.]: GitHub, 2026. Disponível em: https://github.com/Lucas-Andrade-Silva/atleta10. Acesso em: 30 nov. 2026.

<a name="ref-balsalobre-2015"></a>BALSALOBRE-FERNÁNDEZ, Carlos; GLAISTER, Mark; LOCKEY, Richard Anthony. The validity and reliability of an iPhone app for measuring vertical jump performance. *Journal of Sports Sciences*, [S. l.], v. 33, n. 15, p. 1574-1579, 2015. Disponível em: https://research.stmarys.ac.uk/id/eprint/1715/1/iPhone%20paper.pdf. Acesso em: 30 nov. 2026.

<a name="ref-brasil-2002"></a>BRASIL. Lei nº 10.406, de 10 de janeiro de 2002. Institui o Código Civil. Brasília, DF: Câmara dos Deputados, 2002. Disponível em: https://www2.camara.leg.br/legin/fed/lei/2002/lei-10406-10-janeiro-2002-432893-publicacaooriginal-1-pl.html. Acesso em: 30 nov. 2026.

<a name="ref-brasil-2018"></a>BRASIL. Lei nº 13.709, de 14 de agosto de 2018. Lei Geral de Proteção de Dados Pessoais (LGPD). Brasília, DF: Câmara dos Deputados, 2018. Disponível em: https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-publicacaooriginal-156212-pl.html. Acesso em: 30 nov. 2026.

<a name="ref-stj-2009"></a>BRASIL. Superior Tribunal de Justiça. Súmula nº 403. Independe de prova do prejuízo a indenização pela publicação não autorizada de imagem de pessoa com fins econômicos ou comerciais. Brasília, DF: STJ, 2009. Disponível em: https://www.stj.jus.br/docs_internet/revista/eletronica/stj-revista-sumulas-2014_38_capSumula403.pdf. Acesso em: 30 nov. 2026.

<a name="ref-carvalho-1996"></a>CARVALHO, Tales de; NÓBREGA, Antonio Claudio Lucas da; LAZZOLI, José Kawazoe; MAGNI, João Ricardo Turra; REZENDE, Luciano; DRUMMOND, Félix Albuquerque; OLIVEIRA, Marcos Aurélio Brazão de; DE ROSE, Eduardo Henrique; ARAÚJO, Claudio Gil Soares de; TEIXEIRA, José Antônio Caldas. Posição oficial da Sociedade Brasileira de Medicina do Esporte: atividade física e saúde. *Revista Brasileira de Medicina do Esporte*, [S. l.], v. 2, n. 4, p. 79-81, out./dez. 1996. Disponível em: https://cev.org.br/media/biblioteca/4035532.pdf. Acesso em: 30 nov. 2026.

<a name="ref-gazeta-2026"></a>CBV lança Superliga 2026/27 com mudanças nas regras e volta do Nordeste. *Gazeta Esportiva*, São Paulo, 1 out. 2026. Disponível em: https://www.gazetaesportiva.com/?p=3865053. Acesso em: 30 nov. 2026.

<a name="ref-cetic-2025"></a>CETIC.BR. *Pesquisa TIC Domicílios 2024: resumo executivo*. São Paulo: Comitê Gestor da Internet no Brasil, 2025. Disponível em: https://cetic.br/media/docs/publicacoes/2/20250512115624/tic_domicilios_2024_resumo_executivo.pdf. Acesso em: 30 nov. 2026.

<a name="ref-lance-2019"></a>EQUIPES universitárias dos EUA usarão tecnologia brasileira. *Lance!*, Rio de Janeiro, 27 fev. 2019. Disponível em: https://www.lance.com.br/volei/equipes-universitarias-dos-eua-usarao-tecnologia-brasileira.html. Acesso em: 30 nov. 2026.

<a name="ref-google-mediapipe"></a>GOOGLE. *Pose landmark detection guide*. Google AI Edge, [s. d.]. Disponível em: https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker. Acesso em: 30 nov. 2026.

<a name="ref-homecourt-appstore-2022"></a>HOMECOURT. *HomeCourt: Basketball Training*. App Store Brasil. [S. l.]: NEX Team, 2022. Disponível em: https://apps.apple.com/BR/app/id1258520424. Acesso em: 30 nov. 2026.

<a name="ref-homecourt-faq"></a>HOMECOURT. *Global Scout FAQ*. [S. l.]: NEX Team, [s. d.]. Disponível em: https://homecourt.ai/faq/globalscout. Acesso em: 30 nov. 2026.

<a name="ref-ibge-2017"></a>IBGE. *Práticas de esporte e atividade física: 2015*. Rio de Janeiro: IBGE, 2017. (Pesquisa Nacional por Amostra de Domicílios). Disponível em: https://biblioteca.ibge.gov.br/visualizacao/livros/liv100364.pdf. Acesso em: 30 nov. 2026.

<a name="ref-istoe-2019"></a>JOVENS atletas do Brasil aproveitam habilidades para conseguir bolsa e morar fora. *IstoÉ*, São Paulo, 31 mar. 2019. Disponível em: https://istoe.com.br/jovens-atletas-do-brasil-aproveitam-habilidades-para-conseguir-bolsa-e-morar-fora/. Acesso em: 30 nov. 2026.

<a name="ref-finalskore-2026"></a>NBB confirma 18 clubes e mantém Osasco na elite para 2026/27. *Finalskore*, [S. l.], [2026]. Disponível em: https://www.finalskore.com/pt/news/basketball-pt-nbb-confirma-18-clubes-e-osasco-segue-na-elite-para-2026-27-20260813. Acesso em: 30 nov. 2026.

<a name="ref-pueo-2022"></a>PUEO, Basilio; HOPKINS, Will G.; PENICHET-TOMAS, Alfonso; JIMENEZ-OLMEDO, Jose M. Accuracy of flight time and countermovement-jump height estimated from videos at different frame rates with MyJump. *Biology of Sport*, [S. l.], 2022. Disponível em: https://pmc.ncbi.nlm.nih.gov/articles/PMC10108745/. Acesso em: 30 nov. 2026.

<a name="ref-scouting4u"></a>SCOUTING4U. *Basketball analytics pricing*. [S. l.]: Scouting4U, [s. d.]. Disponível em: https://basketball.scouting4u.com/pricing. Acesso em: 30 nov. 2026.

<a name="ref-ultralytics"></a>ULTRALYTICS. *Ultralytics licensing*. [S. l.]: Ultralytics, [s. d.]. Disponível em: https://www.ultralytics.com/license. Acesso em: 30 nov. 2026.

# <a name="c10"></a>10. Anexos

## 10.1 Código legado de pesquisa

Durante a pesquisa descrita nas seções 2.3 e 2.4, a equipe construiu um motor de rastreamento de bola, que ficou numa pasta separada do app até 30 de novembro de 2026, quando foi retirado do repositório principal para deixá-lo mais enxuto. Ele continua disponível no histórico do repositório e na branch *teste/tracknet-bola*, em que foi desenvolvido. Ele foi escrito em Python, separado do app, e recebe um vídeo de vôlei ou de basquete, encontra a bola em cada quadro e reconstrói a sua trajetória, preenchendo pequenas falhas quando a bola some da imagem por alguns instantes. O código traz uma linha de comando para processar vídeos, uma pequena interface para visualizar o resultado e 11 arquivos de teste.

Ao longo da pesquisa, esse motor passou por vários modelos de visão computacional, e a escolha final ficou dividida por esporte. No vôlei, o modelo padrão passou a ser o WASB, que obteve o melhor resultado nos testes com vídeos de quadra. No basquete, como os modelos treinados com transmissões de TV não se adaptaram a câmeras paradas, o padrão provisório passou a ser um detector genérico de objetos, o YOLO11x, que encontrou a bola em boa parte dos quadros de um vídeo amador, mas ainda precisa ser testado no cenário real do app, com o celular parado perto da quadra. Além desses, o motor mantém o TrackNetV3 e o VballNet como alternativas e um método simples, baseado na cor da bola, como recurso de reserva.

Esse código nunca foi usado pelo app publicado. Ele exige uma placa de vídeo de computador para rodar numa velocidade útil e depende de bibliotecas pesadas, como o PyTorch, o que não combina com a escolha de processar tudo no celular do atleta. Mesmo fora da versão principal, ele registra o que já foi testado e serve de ponto de partida para quando o app passar a medir fundamentos que dependem da bola. Dois trechos de código de terceiros tinham sido copiados para dentro dele, o do TrackNetV3 e parte do WASB, ambos sob a licença MIT e acompanhados dos seus arquivos de licença. Uma das bibliotecas que o motor usa, a Ultralytics, adota a licença AGPL-3.0, que exige abrir todo o código de quem a usa num produto, salvo com uma licença comercial paga ([ULTRALYTICS, [s. d.]](#ref-ultralytics)), e por isso o seu uso precisaria ser revisto antes de qualquer aproveitamento desse motor no app.

## 10.2 Inventário de terceiros

O Atleta10 foi construído sobre ferramentas de código aberto e usa conteúdos de terceiros em algumas telas, e por isso a equipe mantém um inventário desses itens no arquivo *THIRD_PARTY_NOTICES.md*, na raiz do repositório. O Quadro 8 resume as principais bibliotecas usadas pelo app e as suas licenças, todas de uso livre, inclusive comercial, desde que os avisos de autoria sejam mantidos.

<p align="center">Quadro 8 - Principais bibliotecas usadas pelo app</p>

| Biblioteca | Para que é usada | Licença |
|---|---|---|
| Next.js | Estrutura do app e do servidor | MIT |
| React | Construção das telas | MIT |
| MediaPipe Tasks Vision | Identificação dos pontos do corpo no celular | Apache 2.0 |
| Supabase JS | Comunicação com o login e o banco de dados | MIT |
| Phosphor Icons | Ícones da interface | MIT |
| Inter | Fonte usada fora do iPhone | SIL Open Font License 1.1 |
| Playwright | Testes de navegador, fora do app publicado | Apache 2.0 |
| Bubblewrap | Geração do app Android a partir do site, fora do app publicado | Apache 2.0 |

<p align="center">Fonte: os autores (2026).</p>

Além das bibliotecas, o app usa dois tipos de conteúdo de terceiros. As fotos que aparecem nas capas das trilhas vêm do Pexels, um banco de imagens gratuito, e o catálogo do app registra o número de cada foto no site de origem, o que permite conferir a licença de cada uma. Já os vídeos de demonstração dos exercícios são trechos de vídeos públicos do YouTube, exibidos pelo próprio player do YouTube, sem que nenhum arquivo seja copiado para o projeto. Cada exercício aponta para um trecho específico de um vídeo, e o nome do canal de origem aparece logo abaixo do player, mantendo o crédito de quem produziu o conteúdo. Ao todo, são 106 trechos, tirados de 95 vídeos diferentes, e a equipe trata esse uso como temporário, até que possa gravar os próprios vídeos de demonstração.

Também fazem parte do inventário os itens usados apenas na pesquisa, como os modelos de rastreamento de bola descritos na seção 10.1 e as bases de vídeos de vôlei e de basquete usadas nos testes da seção 2.4, que não podem ser usadas comercialmente e por isso ficam fora do app. Os saltos de demonstração do motor, por sua vez, são gerados pelo próprio código do projeto, sem imagens nem dados de pessoas reais.

Por fim, dois pontos desse inventário ainda precisam ser completados. A tabela de vídeos do arquivo de avisos lista só os trechos dos primeiros exercícios, o arquivo ainda não cita o Bubblewrap, enquanto o catálogo atual já usa trechos em todos os 106, e o repositório ainda não tem um arquivo de licença próprio que diga em que condições o código do Atleta10 pode ser usado por outras pessoas. Os dois ajustes são simples e estão entre os próximos passos de organização do projeto.

# <a name="c11"></a>11. Declaração do uso de IA

A inteligência artificial foi usada como ferramenta de apoio ao desenvolvimento, em duas formas, o Claude, da Anthropic, e o Devin, da Cognition, sempre sob a condução de um integrante da equipe, que decidia o que pedir, revisava o resultado e fazia o envio para o repositório. O registro mais objetivo desse uso está no próprio histórico do repositório, em que muitos commits trazem a ferramenta como coautora.

No código e na pesquisa, Lucas usou o Claude em 29 commits da versão principal e o Devin em 17. Com o Claude, ele apoiou a construção da segunda versão do app, das trilhas com progressão, dos personagens ilustrados, do guia de câmera, dos cortes de vídeo de cada exercício e da pesquisa de visão computacional, incluindo os testes com modelos de bola e de pose. Com o Devin, apoiou o primeiro motor de rastreamento de bola, a reorganização do repositório e a troca do nome do produto, o README, a migração de troca de nomes do banco, o redesenho dos colecionáveis e as melhorias do guia de câmera. Nos commits de Pablo, que construiu a primeira versão do app, o motor de medição, as métricas experimentais e o app Android, não há registro de uso dessas ferramentas.

Na documentação, João Paulo usou o Claude, por meio do Claude Code, para auditar o repositório, redigir esta documentação a partir do código e dos documentos da equipe, conferir se cada fonte citada abre e contém a informação usada, comentar o código do projeto e revisar os pull requests da equipe. Cada seção foi apresentada a ele antes do commit e só entrou depois da sua aprovação, e os comentários do código foram conferidos por um teste automático que garante que nenhuma linha de código foi alterada. Esses commits não trazem a ferramenta como coautora, por isso o uso é declarado aqui. Jéssica também usou o Claude em 4 commits, ao ajustar o capítulo 3 depois da revisão do pull request, enquanto o plano de negócio e as personas foram elaborados por ela.

As decisões do projeto ficaram com a equipe. A escolha do problema e do público, o modelo de negócio, as regras do produto, a aprovação de cada pull request, o merge na versão principal e a conferência do que é apresentado como resultado foram feitos pelos integrantes. Os números de desempenho citados nesta documentação vêm de testes que podem ser repetidos com os comandos descritos nas seções 5.10 e 6.3, e não de afirmações geradas pelas ferramentas.

