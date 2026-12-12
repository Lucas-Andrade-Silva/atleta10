# Segurança do Atleta10

Este documento resume o que o Atleta10 protege, onde cada proteção está no código e como relatar uma falha. Ele descreve o estado da branch principal e é atualizado junto com o código.

## Como relatar uma falha

Se você encontrar uma falha de segurança, não publique os detalhes numa issue aberta. Abra uma issue curta pedindo um canal privado, sem descrever a falha, e a equipe responde com um contato direto. Pedimos que a falha não seja divulgada antes da correção.

## Dados e banco

Todas as nove tabelas do banco têm segurança por linha ativada nas migrations de supabase/migrations, e cada atleta só lê e altera os próprios dados. Nome, foto e saldo de moedas de outras pessoas só saem pelas funções de ranking, e apenas para quem está na mesma liga ou no mesmo grupo. As funções que rodam com permissão de dono usam caminho de busca vazio e citam cada tabela pelo esquema, para que nenhum objeto criado em outro esquema seja usado no lugar delas. A função que diz se um nível foi liberado não pode ser chamada pelo aplicativo, e só o gatilho que confere cada tentativa nova a usa. Os testes de tests/database conferem isolamento entre usuários, permissões e essas proteções, e rodam no CI a cada mudança e localmente com *npm run test:db*.

## Chaves e servidor

A chave de serviço do Supabase e as chaves dos provedores de voz só são lidas em código de servidor: nas rotas de src/app/api, em src/engine/voice/eleven-server.ts e em src/lib/demo-store.ts, os dois últimos marcados para nunca ir ao navegador. O arquivo .env.example lista as variáveis sem nenhum valor, e o histórico do repositório foi conferido sem chaves expostas. As dependências usadas em produção não têm vulnerabilidades conhecidas segundo o npm audit de 12 de dezembro de 2026.

## Vídeo e voz

O vídeo da gravação é analisado no próprio celular, pelo MediaPipe, e nunca é enviado ao servidor. O resultado da análise fica só no navegador do aparelho. O treinador por voz exige conta de maior de 18 anos e consentimento próprio, e o servidor limita cada pessoa a 10 conversas por dia, com 30 segundos entre elas, e o total a 100 conversas por dia.

## Navegador

O site envia cabeçalhos que impedem que ele seja aberto dentro de outro site, que o navegador adivinhe tipos de arquivo e que a câmera ou o microfone sejam usados por outra origem. Uma política de conteúdo em modo de relatório lista as origens permitidas, com o Supabase restrito ao endereço do projeto, e avisa no console o que sair dessa lista; ela ainda não bloqueia, porque depende de um coletor de relatórios e da retirada de scripts embutidos. As telas de desenvolvimento em /dev respondem como página inexistente no build de produção.

## Limites conhecidos

A medição por vídeo é experimental e não gera nota oficial, moedas nem ranking. A rota /api/demo existe para os testes automáticos, recalcula tudo no servidor e recusa notas enviadas pelo cliente. A rota /api/version mostra o commit publicado, que já é público no repositório.
