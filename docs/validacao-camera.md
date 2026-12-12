# Como verificar a análise de movimento

Base de trabalho `origin/dev@f73275e`, com as mudanças de `fix/validacao-camera`. Frente de código C01–C04, contrato de mensagem v1. A evidência também delimita o que pode ser apresentado em P05 e P06. A avaliação da competição e a correspondência com o site publicado continuam sem verificação.

## O que a câmera entrega

O [catálogo](../src/lib/catalog.ts) tem 106 exercícios em 22 trilhas. O [protocolo](../src/engine/protocols/training-protocol.mjs) define quais podem receber nota experimental quando há evidência suficiente.

| Protocolo | Exercícios | Janela inicial |
| --- | ---: | --- |
| Salto | 10 | 8 s individual ou 20 s em série |
| Deslocamento lateral | 3 | 20 s com duas zonas marcadas |
| Agachamento | 2 | 20 s |
| Prancha | 2 | 20 s |
| Extensão do braço | 4 | 10 s |
| Bola ou alvo, sem nota | 50 | 20 s |
| Outros, sem nota | 35 | 20 s |

Os 21 protocolos pontuáveis usam escalas provisórias. A [nota local](../src/hooks/use-training-scores.ts) pode liberar prática no aparelho. Não concede moedas, nota oficial ou posição no ranking. Uma bola detectada não comprova uma cesta. A classificação de cobertura é uma contagem de regras cadastradas, sem validação individual dos 106 movimentos.

O leitor usa ¼ da velocidade para saltos e ½ para os demais. O limite padrão de 60 s é substituído pelo protocolo no [painel de resultado](../src/components/training-result.tsx). O salto exige pelo menos 18 quadros por segundo e procura janelas locais de contato, voo e aterrissagem. Pode haver um salto válido mesmo com cobertura global baixa. Nos outros protocolos com nota, o motor exige pelo menos 12 quadros por segundo e 70% de quadros com os pontos corporais necessários.

## Verificação reproduzível

Use Node 22.15+ na série 22 ou Node 24. Na raiz, rode `npm ci`, `npm test`, `npm run typecheck` e `npm run build`. A suíte local passou de 83 para 92 testes no Node 24.15.0. O teste de vídeo em Node simula navegador e pacote MediaPipe, usa o adaptador do produto e verifica o resultado de um salto sintético. Antes da correção, uma extensão simulada a 6 FPS recebeu 180 pontos. Agora fica sem nota. A espera pelo detector de bola, antes sem limite, termina após 30 s e mantém a análise de pose. Cancelar libera os modelos, inclusive se terminarem de carregar depois.

| Comando | Evidência local em 12/12/2026 | Limite |
| --- | --- | --- |
| `node benchmarks/synthetic-jump.mjs` | 36/36 saltos sintéticos aceitos. Erro médio absoluto de 0,71 cm a 30 FPS, 0,04 a 60 e 0,03 a 120, com 12 casos por grupo | Só matemática sobre pontos gerados |
| `node tests/integration/video-browser.mjs` | Chromium decodificou 31 quadros de WebM gerado em memória. Pose completa e 16 amostras do detector de bola, sem pessoas nem bolas detectadas | Cena vazia, contagens podem variar. Sem teste em celular ou avaliação de acerto com atletas |

Para o segundo comando, instale o Playwright conforme o README. Ele precisa de rede para baixar os arquivos WASM e os modelos. O teste limita as requisições externas observadas nessa página a downloads GET dos arquivos esperados. A execução não cobre outros fluxos do site nem garante funcionamento offline.

## Próxima validação com referência independente

1. Registre antes da coleta a versão do código, aparelho, FPS, instrumento, critérios de aceitação e tentativas planejadas. Obtenha autorização. Use identificadores anônimos, mantenha arquivos fora do Git e não publique vídeos.
2. Grave um salto parado por clipe com câmera fixa, pés e corpo visíveis, contato antes e depois do voo. Registre a altura em centímetros da mesma tentativa por instrumento independente. Se o tapete também calcula pelo tempo de voo, relate a concordância entre métodos e essa hipótese compartilhada.
3. Em **Diagnóstico detalhado**, use **Copiar diagnóstico (sem vídeo)**. Monte um arquivo JSON local em `.engineering/local/pares.json` com uma lista de objetos. Em cada objeto, preencha `id` único, `referenceCm` numérico e `diagnosis` com o objeto copiado integralmente. Inclua diagnósticos parciais e rejeitados. Conte à parte as falhas sem diagnóstico e referências ausentes.
4. Rode `node benchmarks/paired-jump.mjs .engineering/local/pares.json`. Divulgue o total tentado, pares válidos, recusas e falhas. O relatório calcula o erro médio absoluto e o viés (app menos referência) só nos pares pontuados. Sem pares, ambos ficam nulos. O programa verifica a estrutura dos dados. A procedência e o pareamento precisam de conferência humana.
5. Separe qualquer ajuste de limiar da avaliação em novos vídeos. Antes de ampliar a cobertura, defina uma métrica observável para cada novo exercício e teste casos positivos, negativos e de oclusão. Até lá, mantenha as análises descritivas sem nota.

**Plano da frente de código.** Responsável proposto DEV-3, com conferência de versão pelo integrador. Prioridade imediata de baixo esforço para reproduzir os testes e conferir o SHA publicado. A coleta com atletas depende de autorização e instrumento, com esforço maior e risco de viés de seleção. Encerrar esta etapa com testes verdes e limites documentados. Só declarar desempenho empírico após conferir os pares e as perdas.
