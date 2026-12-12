---
name: ce-release
description: Preparar candidato reproduzível, contingência, rastreabilidade, revisão final e recibo.
---

# ce-release

Argumentos: $ARGUMENTS. Só executar no escopo autorizado e dentro da rodada. Use no fluxo fino inicial, integração crítica ou entrega; não fazer deploy/push/envio sem aprovação. Identifique SHA autorizado, versão de contrato, ambiente, lockfile, comandos de instalação/run/test e dados de demo. Faça clean clone quando permitido; valide dependências, build, smoke, acesso a URL e formato de entrega. Acione ce-security para segredos/licenças e ce-reliability se serviço crítico. Para a verificação final, use docs/GATES.md e o relatório do verify; evidência manual revisada quando CLI não aplicável. Registre limite de tempo, fallback local/gravação permitida, riscos e responsável pelo envio. Se SHA mudar, revalidar. Não confundir PASS de comandos com entrega correta. Submissão humana e recibo. Referência: docs/PLAYBOOK-ADJACENTE.md seção 7.
