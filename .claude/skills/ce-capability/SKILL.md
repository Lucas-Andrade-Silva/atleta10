---
name: ce-capability
description: Encontrar e avaliar skills, MCPs ou ferramentas para uma necessidade concreta.
---

# ce-capability

Argumentos: $ARGUMENTS. Identificar lacuna e impacto no critério; primeiro ver recursos instalados. Consultar docs/TOOLS, Find Skills / skills.sh quando disponível/permitido; recomendar até 3 candidatas. Auditar fonte, licença, revisão/versão, scripts, dependências, acesso, tokens/contexto, redundância e tempo. Testar em treino isolado, registrar resultado e fallback; sem instalação automática. Skill Creator: antes da prova, criar/refinar skill com exemplos positivos, negativos, adversariais, comparar antes/depois, descrição curta e progressive disclosure. Na prova, cap 5 min e usar alternativa existente se não resolvido. Não permitir alteração de regras permanentes sem líder.

Use `docs/CAPABILITY-ROUTING.md` e o registro `.engineering/local/TOOLS.md`: ferramenta instalada não significa aprovada. Antes da prova, compare pelo menos três prompts representativos (incluindo um caso negativo de acionamento), com e sem skill, mesmo modelo/entrada/critério, registre tempo, evidência e comportamento; use Skill Creator se disponível. Não reescreva skills durante a prova por preferência estética. Fixe commit/versão/hash e licença após validação; preserve lockfile real do instalador quando existir, não fabrique um.

ao avaliar MCP/skill/plugin, use ce-security para risco de instruções externas, permissões, origem, licença, versão/hash e destinos de dados. Não usar bypass de permissões. Compare tempo até resultado verificado, não quantidade de código. Se indisponível, fallback nativo/manual.
