# Integração seletiva dos PRs 14–16

- A main continua como referência de interface, navegação, estilos, duração, economia e permissões.
- PR 16: incorpora os protocolos experimentais de métricas e seus testes, sem ativar nota no fluxo de gravação. Mantém inferência de revisão e painel fora desta integração; validação física e desempenho continuam pendentes.
- PR 15: incorpora o parâmetro opcional de resolução do buffer, mantendo o padrão anterior. Piloto, API, migration, moedas e histórico paralelo ficam de fora.
- PR 14: não habilita sessões de voz, microfone, serviços pagos ou novas rotas; integração de voz depende de validação própria e consentimento.
- Câmera: aproveita a proteção de ciclo de vida dos PRs de métricas, preservando as telas e conferências ao vivo da main. Cancela recursos pendentes, limpa timers e URLs, protege gravações inválidas e utiliza extensão coerente com o MIME.
- Os PRs 17 e 18 não fazem parte desta integração.
