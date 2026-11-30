# 1X1 e Colecionáveis (29/11/2026)

Reimplementação do duelo e da loja a partir de `main` (branch `feat/1x1-colecionaveis`), substituindo a abordagem da `feat/arena-loja-avatar` — rejeitada por divergir do estilo visual e de produto do app. Home, Evolução, Ranking e navegação permanecem os da main.

## Decisões
| Tema | Decisão |
|---|---|
| Guia 1X1 | Terceira opção do segmento dentro de `/ranking` (Liga \| Amigos \| 1X1). Não é aba nova nem rota nova. |
| Tema do duelo | A página escurece ao entrar em 1X1: fundo quase preto, acentos de relâmpago, sem textos explicativos. |
| Card do atleta | Só nome, foto, liga (divisão via `atleta10_league_tier(coins)`, ou nome da liga se membro) e colecionável equipado. Sem rótulos. |
| Fluxo Duelar | Card desliza à esquerda, ícone "10" da marca ao centro, scroll vertical infinito de cards-fantasma de oponentes à direita. X no topo direito cancela e volta. |
| Matching | Fora de escopo — o scroll roda até o cancelamento. Implementação real fica para depois. |
| Colecionáveis | Terceira subguia do `/perfil` (ao lado de visão geral e editar). Lista de coleções com progresso `0/N` no estilo HomeCourt Rewards; detalhe com grade de itens e preço em moedas. |
| Compra/equipe | Moedas debitam via RPC. Tocar num item possuído equipa/deseleciona — o equipado aparece no perfil e no card do 1X1. |
| Catálogo | `collectible_catalog` no banco (id, coleção, título, preço, asset) — preços validados no servidor. 3–4 coleções placeholder temáticas (pins, camisas, tênis), ~10 itens, 100–5.000 moedas. Arte em badge no estilo dos personagens 2D. |

## Banco — migration `20261129140000_atleta10_collectibles.sql`
- `profiles.collectibles jsonb not null default '{"owned":[],"equipped":null}'`
- `collectible_catalog` — leitura para authenticated; escrita só via migration.
- `atleta10_buy_collectible(p_id text)` — valida catálogo, ownership e saldo; debita e registra.
- `atleta10_equip_collectible(p_id text)` — equipa só item possuído; `null` deseleciona.
- `revoke update(collectibles)` direto na coluna — escrita só pelas RPCs.

## Segurança dos dados
- Preço nunca vem do cliente — a RPC lê `collectible_catalog`.
- Saldo e ownership conferidos no servidor dentro da mesma transação.
- Equipar item não possuído ou inexistente é rejeitado.

## Fora de escopo
Portfólio, loja de roupas de avatar, arena/demo da branch anterior e matching real de duelo.

## Adendo — estilo HomeCourt (v2)

A guia Colecionáveis foi redesenhada no padrão HomeCourt Rewards: cards com
colagem vazando da borda, detalhe escuro com hero e anel de progresso,
rarity pills, séries, itens `secret` (silhueta `?` até possuir) e o
**Pacote Surpresa** — RPC `atleta10_open_pack(collection)` que cobra o item
mais barato não possuído e entrega um aleatório (gacha). A coleção
`cofre-fundador` é exclusiva: todos os itens são secretos e caros
(2.000–5.000 moedas).
