# Avaliação oficial do pitch (12/12/2026)

IDs: P01–P08, C04. Registro do resultado recebido e da resposta no deck v5. Nota oficial é a recebida; o resto é interpretação da equipe.

## Resultado recebido

- Deck avaliado: PDF exportado pela equipe, sha256 `39932fd3…`, mesmo conteúdo do `docs/pitch/atleta10-pitch.pdf` da `main` `4094d9e` (sha256 `f8c0345b…`); diferenças só de quebra de linha.
- Nota: média 4,16; Gemini 5,20/10; Nemotron Ultra 3,11/10.
- Elogiado: honestidade ao separar fato e hipótese, visual e narrativa, MVP funcionando com análise no celular, margem por assinante, pedido de piloto com metas.

## Deck consolidado (PR #71)

Une os dois decks abertos: base visual do #71 (narrativa e slides elogiados) e conteúdos do #72 (João Paulo) refeitos no mesmo estilo: por que agora, concorrência em tabela, tração separando fato de intenção, métricas com regra de parada, time com o que falta, lado dos clubes no mercado. Do #72 ficaram de fora os cenários de 100 mil a 10 milhões de ativos e os custos por canal, porque vêm de simulação que não está no repositório, as citações a arquivos inexistentes (`docs/cenarios-e-validacao.md`, `benchmarks/frame-discretization.mjs`) e o nome "Equipe FilasOff". O #69 só muda o layout do deck avaliado.

| Lacuna apontada | Slide no deck consolidado (22) | Evidência |
|---|---|---|
| Sem TAM/SAM/SOM e lado B2B | 13 Mercado | `docs/documentacao.md` 3.1.6; IBGE PNAD 2015; Inep, Censo da Educação Superior 2023 (2.580 IES) |
| Ponte fraca até o vôlei feminino adulto | 4 e 13 | 57% mulheres (doc 3.2), cadastro 18+ |
| Dados antigos | 4 e 13 explicam que a PNAD 2015 é a pesquisa oficial mais recente | busca no IBGE em 12/12/2026 |
| Por que agora | 6 | Google Research 13/08/2020; TensorFlow Blog 05/2021; Cetic.br; `benchmarks/temporal-discretization.mjs` |
| Medição só simulada | 10 separa o testado do que falta | `benchmarks/synthetic-jump.mjs`, `benchmarks/temporal-discretization.mjs` |
| Unit economics sem LTV | 15 | doc 3.1.5 |
| GTM e ovo e galinha | 16 | grupos com código e ligas no código; doc 3.1.10 |
| Moat frágil | 17 Concorrência | idem; "Não informado" onde não achamos dado |
| Validação escassa e fora do nicho | 18 Tração admite que nenhum testador era do vôlei | D05; notas das entrevistas |
| Sem KPIs | 19 Métricas e marcos, com regra de parada | doc 3.1.10 |
| Time sem esporte | 20 Time com o que falta | histórico do GitHub |
| Slides só de marca, sem contato | removidos 3, 7 e 19 antigos; 22 com site, repositório e pedido | deck |

## Não resolvido (precisa de fato novo, não de texto)

- Nenhum teste com atletas de vôlei; medição em pessoas reais ainda não feita.
- Time sem especialista em esporte: o deck diz que buscamos um conselheiro, sem citar nomes.
- Nenhuma parceria firmada.

O pacote de cenários (100 mil a 10 milhões de ativos, ARR) recebido da equipe é simulação. Ele não entrou no deck, porque não é tração nem TAM.
