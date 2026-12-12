---
name: ce-build
description: Implementar fatia pequena de tarefa autorizada com TDD e contratos.
---

# ce-build

Argumentos: $ARGUMENTS (Txx). Leia PRP/task, escopo e branch. Inspecione antes de editar. RED→GREEN→REFACTOR mínimo quando aplicável; cada alteração ligada a requisito, execução do teste e regressão. Use documentação e padrões existentes; não introduza abstrações/serviços desnecessários. Trate entradas inválidas, timeout e falhas conforme contrato; mock identificado. Não editar módulos alheios/contratos sem aprovação. Retorne READY_FOR_REVIEW/BLOCKED/INCOMPLETE com diff, comandos e resultado real.
