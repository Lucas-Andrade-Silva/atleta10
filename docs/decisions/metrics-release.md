# Estabilização da análise de treino — 0.2
- A análise lateral usa zonas horizontais de chegada do quadril marcadas pelo usuário, alternância de zonas e reinício em lacunas. Não mede distância física, toque na linha ou qualidade da técnica.
- Sem zonas ou sem evidência de chegada, contagem indisponível (null); vídeo curto recebe resultado parcial. Nota de deslocamento exige janela de aproximadamente 20 s, cobertura e rastreamento contínuo.
- Captura limitada à janela do protocolo; seleção de vídeo local até 150 MB; sem envio de vídeo/landmarks. Playback candidato .5x em protocolos não relacionados ao salto, .25x em salto; validar FPS em aparelho real.
- Histórico mantém 0.1 e 0.2; apenas notas 0.2 experimentais alimentam a progressão de prática local. Moedas, atividades oficiais e ranking não são alterados.
- Pendências: QA em vídeos reais, compatibilidade de navegador e performance, métricas de bola/alvo, validação esportiva, autorização e antifraude para avaliação oficial, deploy e comprovação de Firecrawl/Resend/Devin.
- Teste manual: entrar, escolher b-deslize, gravar 20 s em câmera fixa com percurso inteiro visível, marcar as zonas de chegada do quadril, comparar contagem automática e manual, repetir com vídeo de 8 s e sem marcação, verificar histórico e isolamento por conta.

- Captura inclui preparação de três segundos, controle de cancelamento durante inicialização e análise limitada aos primeiros segundos da janela indicada. Séries de cinco e dez saltos exigem o número previsto; deslocamento exige observação da zona inicial. A missão do dia prioriza exercícios com protocolo de pose disponível.
