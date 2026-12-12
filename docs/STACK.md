# Atleta10 — stack existente tem prioridade
Preserve Next.js, React, TypeScript, Supabase e package-lock.json atuais. Não execute create-next-app nem crie outro repo. npm ci quando necessário; npm test, npm run typecheck, npm run build. Preserve migrations e contratos; produção somente na main aprovada. O restante é referência para produto novo, não instrução deste checkout.

# Stack padrão — Next.js, Supabase e Vercel

É a stack que a equipe já domina. Use quando o desafio pedir um produto web e nada no enunciado indicar outra coisa. Se o desafio for algoritmo, repo existente ou outra linguagem, ignore este arquivo.

Regra 6.2: o projeto nasce na hora a partir de ferramentas públicas (create-next-app e bibliotecas abertas). Não copie código do projeto submetido na fase online nem deste kit para o repositório da prova.

## Testado em 11/12/2026
Node 22.23.1 e npm 10.9.8. O create-next-app@latest gerou Next 16.5.1, React 19.3.1, Tailwind 4.3.3, TypeScript 5 e ESLint 10. O scaffold levou cerca de 26 s, a instalação do Supabase 5 s e o `npm run build` 8 s. O lint passou sem erros. Supabase CLI 3.6.0 e Vercel CLI 69.0.0 rodam via npx. O login na Vercel e um deploy de teste ainda precisam ser feitos por cada pessoa que for publicar.

## Criar o projeto (Dev 1, logo depois do plano)
```sh
npx --yes create-next-app@16.5.1 NOME --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --turbopack --yes
cd NOME
npm run build
npm run lint
```
Confirme a versão do CLI e scaffold antes de depender deles (16.5.1 é a versão de Next relatada no teste anterior), branch e gitignore reais. Preserve package-lock.json e use npm ci nos clones. Revise diff e faça commit humano. Não criar scaffold se houver repo fornecido.
Se autorizado e exigido, crie o repositório no GitHub (`gh repo create NOME --public --source=. --push` só se a organização pedir repositório público) e passe o link para os outros três. Scripts disponíveis: `npm run dev`, `npm run build`, `npm start` e `npm run lint`.

## Supabase (só se o desafio precisar de banco ou login)
Instale @supabase/supabase-js e @supabase/ssr apenas se necessário, em versões testadas e registradas no lockfile. Crie um projeto autorizado no painel do Supabase e copie a URL e a chave pública (publishable ou anon) em Project Settings, API. Coloque num `.env.local`:
```sh
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx
```
A chave secreta (service role) nunca vai para o navegador nem para o Git. Ligue o RLS nas tabelas que guardam dados de usuários. Se o desafio não precisar de dados persistentes, não use Supabase: um arquivo JSON ou estado em memória com dados sintéticos é mais rápido e tem menos pontos de falha.

## Deploy na Vercel (Dev 4, até T+80)
O jeito mais rápido é importar o repositório do GitHub em vercel.com/new: previews das branches e produção apenas no commit integrado aprovado. Pelo terminal:
```sh
npx vercel@69.0.0 login
npx vercel@69.0.0     # preview autorizado
# Apenas se usar Supabase, configurar ambiente correspondente:
npx vercel@69.0.0 env add NEXT_PUBLIC_SUPABASE_URL
npx vercel@69.0.0 env add NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
# Produção apenas após aprovação do commit integrado:
npx vercel@69.0.0 --prod
```
Abra a URL num navegador anônimo e teste o fluxo principal. Coloque a URL no README do produto assim que o primeiro deploy funcionar. URL cedo reduz risco; não garante execução ou nota. Teste fluxo real e confira SHA publicado.

## Antes do dia
Cada pessoa que for publicar faz o login na Vercel e no Supabase, e Dev 4 faz um deploy de teste de um projeto vazio. Se a Vercel falhar no dia, o fallback é rodar `npm run build && npm start` localmente e gravar a tela do fluxo.
