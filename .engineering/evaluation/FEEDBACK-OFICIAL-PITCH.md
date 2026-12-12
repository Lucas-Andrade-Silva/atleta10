# Avaliação oficial do pitch (12/12/2026)

IDs: P01–P08, C04. Registro do resultado recebido e da resposta no deck v5. Nota oficial é a recebida; o resto é interpretação da equipe.

## Resultado recebido

- Deck avaliado: PDF exportado pela equipe, sha256 `39932fd3…`, mesmo conteúdo do `docs/pitch/atleta10-pitch.pdf` da `main` `4094d9e` (sha256 `f8c0345b…`); diferenças só de quebra de linha.
- Nota: média 4,16; Gemini 5,20/10; Nemotron Ultra 3,11/10.
- Elogiado: honestidade ao separar fato e hipótese, visual e narrativa, MVP funcionando com análise no celular, margem por assinante, pedido de piloto com metas.

## Lacunas apontadas e resposta no deck v5

| Lacuna | Resposta no v5 | Evidência |
|---|---|---|
| Sem TAM/SAM/SOM | Slide 12: 4,6 mi / 110–220 mil / 2.200–8.800, SAM e SOM como hipótese | `docs/documentacao.md` 3.1.6; IBGE PNAD 2015 |
| Ponte fraca do problema ao vôlei feminino adulto | Slides 4 e 12: 57% mulheres, cadastro 18+, 20 equipes para o piloto | `docs/documentacao.md` linha das personas; FAQ 18+ |
| Dados antigos (PNAD 2015) | Slides 4 e 12 explicam que é a pesquisa oficial mais recente do IBGE sobre o tema | busca no IBGE em 12/12/2026 |
| Medição só simulada | Slide 9 separa o que foi testado (36/36, 0/10, erro por fps) do que falta (pessoas, celulares) | `benchmarks/synthetic-jump.mjs`, `benchmarks/temporal-discretization.mjs` |
| Unit economics sem LTV/churn | Slide 14: valor por meses de assinatura, payback, equilíbrio 2.700 (1.750 com recrutadores) | `docs/documentacao.md` 3.1.5 |
| Sem GTM escalável e ovo e galinha | Slide 15: time → liga → seletiva → recrutador, app útil sem recrutador, métricas do piloto | grupos com código e ligas no código; metas em 3.1.10 |
| Moat frágil | Slide 15: custo da análise no celular, histórico da atleta, rede a construir | idem |
| Slides só de marca, sem contato | Removidos os slides 3, 7 e 19; slide 20 traz site, repositório e o que buscamos | deck v5 |

## Não resolvido (precisa de fato novo, não de texto)

- Nenhum teste com atletas de vôlei; medição em pessoas reais ainda não feita.
- Time sem especialista em esporte: o deck diz que buscamos um conselheiro, sem citar nomes.
- Nenhuma parceria firmada.

O pacote de cenários (100 mil a 10 milhões de ativos, ARR) recebido da equipe é simulação. Ele não entrou no deck, porque não é tração nem TAM.
