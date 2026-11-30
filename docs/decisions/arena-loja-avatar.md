# Arena, loja e avatar — revisão incremental
Base: main 4a8b400, branch feat/arena-loja-avatar. A main e produção não foram alteradas.
## Entregas
- Economia: profiles.coins saldo, lifetime_coins histórico (backfill do saldo anterior), ledger e compras com lock do perfil e idempotência por item; ranking histórico preservado. Cosméticos não alteram habilidade.
- Catálogo, inventário, equipagem, editor SVG, identidade gratuita, três temas equipáveis além do padrão, avatar no perfil/ranking/salas. Dados próprios com RLS, ranking projeta somente cosméticos dos membros.
- Arena: salas privadas com UUID de convite, matchmaking de treino por modalidade e rating padrão, histórico, estado no Postgres, contagem regressiva e janela de execução, Realtime + polling, cancelamento, deadline e resultado imutável. As escolhas de fixture são artificiais e não medem o usuário. Não há moeda ou rating real para esses duelos.
- /demo pública e sem autenticação: dois cenários recalculados por engine no servidor via /api/arena-demo, valores artificiais, loja/itens/identidade e saldo sessionStorage separados das contas; inválidos sem recompensa; Lab para inferência.
- Quatro exercícios de salto (v-salto-parado, v-bloqueio, b-salto-parado, b-rebote) conectam vídeo local, decodificação limitada, MediaPipe e evaluateJump. Resultado experimental ou rejeitado; não envia pixels ou score. Não promove progressão.
## Banco
Aplicar somente após revisão e QA, ao projeto dedicado atual. Arquivos SQL incrementais em ordem: arena-economy.sql, arena-rooms.sql, arena-ranking.sql. Supabase CLI não instalado neste ambiente, por isso não há migration versionada gerada por CLI; scripts não reaplicáveis. Converter em migrations versionadas com CLI antes do db push. CI usa Postgres 17 descartável, não banco de produção. RLS, grants e definer RPCs com identidade auth.uid(), sem score arbitrário.
## Limites / próximos aceites
- ENG03/04/05/06/07/08/09: medição confiável, referência independente, conversão física para nota e verificador confiável ainda faltam. Não creditar moeda real, registrar atividades nem rating com dados manipuláveis. Só após isso adicionar transação de atividade validada (três por dia no servidor, idempotência, progressão, recompensa) e liquidação competitiva/elo.
- MAT: fila de treino e histórico prontos; sem classificação esportiva real nem atualização Elo por fixture. Retenção de salas e limites de borda devem ser definidos.
- Homologação em dispositivos físicos, dois navegadores conectados ao Supabase remoto, entrevistas e validação de acessibilidade/contraste ainda necessárias. Temas iniciais dependem de auditoria visual. Sem prova de concorrência simultânea de compras por clientes reais, embora lock e testes SQL sequenciais protejam o contrato.
- Preços, recompensa fictícia 15/45, saldo demo 600, janela 20s e deadline de envio 90s são hipóteses de design; sem compras monetárias, sem apostas.
- Não habilitar real ranking até homologação. Nenhum deploy/merge em main nesta revisão.

## Fundação adicional de crédito verificado
`arena-verified-activity.sql` fornece registro de evidência, catálogo de protocolos aprovados vazio/desativado, RPC exclusiva do service_role, limite diário em America/Sao_Paulo, idempotência e crédito atômico. Não existe endpoint que aceite score do navegador. Requer um verificador real confiável e calibração antes de habilitar qualquer protocolo. `competitive.mjs` implementa política Elo unitária, ainda não usada em salas sintéticas. Testes usam protocolo fictício apenas em transação revertida. Aplicar esse quarto SQL após os anteriores.
