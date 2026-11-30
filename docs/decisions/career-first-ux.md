# Revisão de experiência — carreira primeiro
## Problema
A navegação anterior promovia loja e moedas ao mesmo nível de treino, escondia evolução e usava ícones sem rótulos. O perfil misturava antropometria, saldo, avatar, habilidades e conquistas; não distinguia engajamento de habilidade esportiva.
## Mudanças
- 4 destinos primários com texto: Treinos, Evolução, Competir (Arena + ligas), Carreira (perfil esportivo e portfólio). Loja e avatar são secundários em Carreira.
- Início: objetivo esportivo, dias e exercícios registrados, missão de hoje, caminho de desenvolvimento, quatro trilhas em destaque e expansão do restante. Sem moedas como CTA do treino.
- Carreira: dados esportivos, portfólio, desempenho, consistência, depois recompensas. Habilidades sem registro aparecem como não avaliadas, não como zero.
- Portfólio privado: nome, modalidade, posição, descrição opcional, resultados registrados opcionais, prévia, confirmação e exportação local TXT/compartilhamento. Não envia dados a clube, não gera link público, não inclui altura, peso, vídeo, moedas ou contato. Registros históricos não certificados e limitados à janela do AuthProvider.
- Competir: ranking de progresso acumulado separado de habilidade; Arena de teste explícita; convite e histórico organizados. Loja e avatar com hierarquia, saldo em local contextual, identidade gratuita.
- Demo anônima começa por carreira, usa somente informações fictícias rotuladas, evidencia a ausência de resultado humano verificado; Arena/loja/avatar/motor continuam acessíveis.
- Design: azul-marinho para objetivos esportivos, lima para ação primária, superfície neutra, espaçamento consistente, contraste explícito nos botões, rótulos de navegação visíveis, telas de 320px testadas.
## Limites
Não há portal de clubes, scouting, contatos, compartilhamento público ou certificação independente. Não confundir portfólio com recrutamento garantido. A versão autenticada precisa de QA com contas reais e Supabase de teste; screenshots de demo não homologam essas telas. Nenhuma alteração remota ou deploy em produção. CSS de temas existente preservado; auditoria completa WCAG e teste físico pendentes.
