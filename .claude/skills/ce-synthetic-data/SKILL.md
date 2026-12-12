---
name: ce-synthetic-data
description: Gerar dados fictícios realistas e reproduzíveis (seed) para demo e testes, sem dados pessoais reais, rotulados como sintéticos.
---

# ce-synthetic-data

Argumentos: $ARGUMENTS (entidade ou Txx, volume opcional). Use quando a demo, os testes ou a medição de impacto precisarem de dados e o case não fornecer dados prontos e permitidos. O item 6.9 do regulamento proíbe dados pessoais reais de terceiros nas demos; casos de saúde usam só dados sintéticos.

Leia CONTRACTS.md (ou o schema real do produto), STRATEGY.md e os dados de exemplo do enunciado, se houver. Antes de gerar, defina: entidades e campos com tipo e unidade, volume (pequeno o bastante para carregar rápido; dezenas a centenas de linhas costumam bastar), distribuições plausíveis para o domínio (a partir do enunciado ou de fonte pública citada) e casos de borda úteis para a demo e os testes (vazio, limite, valor inválido, empate).

Gere com script determinístico versionado no produto (por exemplo scripts/seed.ts ou scripts/seed.py) usando seed fixa, sem dependência nova se a linguagem já resolve; prefira gerar um arquivo JSON/CSV ou SQL de seed a inserir direto em banco remoto. Nomes, e-mails, documentos e endereços devem ser claramente fictícios (domínio example.com, identificadores de teste reservados ou fictícios compatíveis com o schema, nomes gerados). Marque os dados como sintéticos no arquivo, na interface quando aparecerem e no README.

Verifique: o script roda do zero e gera sempre o mesmo resultado; os dados respeitam o schema; a demo funciona com eles; nenhum valor veio de pessoa real. Registre comando, seed e volume em RESULTS.md. Se uma métrica de impacto for calculada sobre esses dados, diga isso explicitamente onde ela for citada.

Separe fixtures válidas de demo dos casos negativos; não use identificador inválido no fluxo válido se o schema validar formato. Preserve conjunto de avaliação reservado. Métrica simulada não equivale a impacto observado.
