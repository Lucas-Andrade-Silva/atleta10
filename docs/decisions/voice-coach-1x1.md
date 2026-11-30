# Voice Coach sobre feat/1x1-colecionaveis
Base 31f5002. Porta seletiva dos módulos de voz e câmera, sem substituir ranking, colecionáveis, perfil, progressão ou schema deles. Não inclui análise experimental de salto nem a Arena/Loja do PR 11.
## Teste local sem Supabase
1. Copie .env.example para .env.local se ainda não existir (preserve configurações existentes).
2. Defina VOICE_REALTIME_ENABLED=true, VOICE_DEMO_LOCAL_ENABLED=true, OPENAI_REALTIME_MODEL=gpt-realtime-2.1-mini e OPENAI_API_KEY com chave nova privada.
3. npm ci; npm run dev -- --hostname 127.0.0.1
4. Abra http://127.0.0.1:3000/demo (recarregue documento inteiro após mudar env). Ouvir treinador usa voz do navegador; aguarda lista assíncrona e permite opt-in de voz remota do navegador somente para frases fictícias. Ativar voz natural abre sessão OpenAI real; Conversar solicita microfone. Não precisa de conta ou quota Supabase na demo local. Nenhuma câmera ou resultado esportivo.
5. Nunca exponha o servidor de desenvolvimento à rede. Demo externa fica bloqueada em produção. Limite local 20 sessões/dia por processo, 10s entre sessões, duração de 3min no cliente; não é limite financeiro inviolável. Configure orçamento na OpenAI. Não há chave no frontend.
## Captura autenticada
Configure NEXT_PUBLIC_SUPABASE_URL/ANON_KEY, SUPABASE_SERVICE_ROLE_KEY e aplique supabase/voice-coach-quota.sql no banco correto, se ausente. Navegue pelo link de documento completo para /gravar/:id. Mantém confirmação e câmera sem microfone. Erros de API e áudio apresentam códigos redigidos.
## Limites
Testes de navegador usam síntese simulada; não provam áudio físico nem conversa real. Não foi usada chave exposta na conversa; revogue e gere nova. Sem deploy, alteração remota ou merge. A verificação com chave real fica no localhost do usuário.

QA de desenvolvimento separado: endpoint sem chave e origem inválida, permissões e conexão WebRTC simulada, ativação/encerramento de microfone simulado. Não comprova áudio real do provedor.

## Correção 2 — origem e interface
O CI de desenvolvimento retornou 403 em origem local legítima. Validar Origin contra Host direto (somente loopback em dev), em vez de depender da normalização de Request.url do Next. Nunca aceitar forwarded host na demo. Nova demo usa tokens originais, Wordmark e LegendBust da branch 1x1, prioriza conversa real e oferece liberação explícita de áudio. Página inicial, perfil, ranking, navegação, colecionáveis e layout seguem os blobs da base. Teste de áudio real segue pendente.

## Voice Lab / naturalidade
Base atualizada 3581233: preserva câmera fullscreen, silhueta e checklist lateral; painel de voz sobreposto e recolhível. Demo compara Realtime 2.1, Mini e GPT-Live 1.1. Live usa /v1/live/sessions, SDP JSON, session.started, thinking/commentary append, transcrição própria e session.close; sem ferramentas de gravação na demo. Realtime usa semantic_vad. Contexto inclui histórico limitado de condições e tempo; texto original permanece fallback local, não roteiro da IA. Seleção de estilo e voz na demo. Sem ElevenLabs, voz customizada ou áudio pré-renderizado; requer conta/credenciais adicionais e homologação. Live piloto local não testado com chave real. Em captura autenticada, Realtime continua com comandos e confirmação; OPENAI_REALTIME_MODEL=gpt-realtime-2.1 recomendado, sem alterar env local existente. Nenhuma mudança remota.

Teste de protocolo Live com WebRTC simulado: espera session.started, atualiza contexto silencioso, comunica intenção em evento separado, transcrição e mute/close. Realtime aguarda pausa e atividade do usuário antes de orientação espontânea. Não representa teste de voz física.

## Correção de áudio do Voice Lab
GPT-Live passa a negociar faixa real de microfone antes do SDP, com autorização explícita no clique de ativação e áudio contínuo durante silêncio (quickstart oficial). Realtime mantém fluxo anterior. Mini volta como referência padrão, com server_vad original; completo mantém semantic_vad. Live oferece Tempo e Bossa, vozes com influência brasileira. Diagnóstico de faixa RTP, bytes recebidos, geração de fala e bloqueio de reprodução; botão Testar fala da IA. O status de RTP não comprova que o usuário ouviu som. Corrigido seletor acessível do teste anterior. Nenhuma chamada real ou consumo de API no CI. Referências https://developers.openai.com/api/docs/guides/voice-webrtc e https://developers.openai.com/api/docs/guides/live-conversations.

## Identidade vocal original
O usuário confirmou funcionamento da voz, mas rejeitou a naturalidade. Não alterar transporte WebRTC funcional. Suporte opt-in a voz original do Rafa via prompt-to-voice GPT-Live (sem clonagem). Rode `node --env-file=.env.local scripts/create-coach-voice.mjs natural`, configure o ID retornado em OPENAI_LIVE_RAFA_VOICE_ID, reinicie e escolha GPT-Live > Rafa. Preset alternativo `energetic`. A criação salva uma voz no projeto OpenAI; geração de fala consome créditos. A voz customizada é limitada ao GPT-Live, não Realtime. A seleção é resolvida no servidor e o ID não é enviado pelo frontend. Nenhuma voz criada nesta sessão. ElevenLabs ElevenAgents v4 Turbo Expressive permanece alternativa independente para teste no dashboard, sem integração ou credenciais novas nesta revisão. Corrigido mock do teste Live que não tinha addTrack. Nenhuma validação sonora real realizada.
