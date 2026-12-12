---
name: ce-design
description: Pesquisar referências visuais, definir design system e iterar interface real.
---

# ce-design

Argumentos: $ARGUMENTS. Somente se UI contribui à rubrica. Ler SPEC/CONTRACTS/DESIGN. Escolher jornada crítica; 3–5 referências reais (Mobbin/Refero/21st etc., sem copiar marca/asset), extrair padrões. Frontend Design para direção, UI UX Pro Max para tokens/componentes, DESIGN como contrato; evitar concorrência de direção. Usar biblioteca familiar (shadcn/21st se compatível), mocks rotulados enquanto API não pronta. Implementar fatia funcional; abrir no Playwright/Agent Browser, testar teclado/contraste, responsividade, loading/empty/error, console e fluxo real; capturar screenshots. Visual-reviewer/Impeccable critica render real, corrigir e revalidar. Sem decoração à custa de funcionalidade; reduced motion. Registre screenshot/resultado e SHA. Limite 1–2 loops, freeze 195.

Consulte `docs/CAPABILITY-ROUTING.md` para selecionar ferramentas pré-testadas. Antes de editar: escolha uma direção única, defina tokens e componentes; registre referência e padrão que será adaptado, não clone visual. Capture screenshots em viewport representativo antes/depois, rode fluxo real e cheque estados vazios, erros e teclado. Use crítica de screenshot em sessão independente e evidência comparável; não trate uma imagem estática como prova de funcionalidade.

Acione ce-ux-eval na crítica, não crie uma frente adicional. Use um cenário de tarefa independente (sem instruir cliques), viewport/fixture iguais, labels/foco, contrastes, feedback, estados e performance relevante. Registre licenças de assets e fontes. Veja docs/PLAYBOOK-ADJACENTE.md seção 6.
