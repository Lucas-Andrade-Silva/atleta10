const messages={
 VOICE_CUSTOM_NOT_CONFIGURED:"Crie a voz do Rafa e configure OPENAI_LIVE_RAFA_VOICE_ID no .env.local. Reinicie o servidor.",
 AUDIO_NO_TRACK:"Sessão conectada, mas nenhuma faixa de áudio foi recebida. Encerre e teste outro modelo.",
 AUDIO_NO_PACKETS:"Faixa de áudio criada, porém sem pacotes recebidos. Confira a rede e tente o teste de fala.",
 AUDIO_BUSY:"O modelo está gerando uma resposta. Aguarde a conclusão e tente novamente.",
 VOICE_DEMO_DISABLED:"Conversa de demonstração disponível apenas no localhost em desenvolvimento com VOICE_DEMO_LOCAL_ENABLED=true.",
 VOICE_DISABLED:"Voz natural desativada no servidor. Configure VOICE_REALTIME_ENABLED=true e OPENAI_API_KEY.",
 VOICE_NOT_CONFIGURED:"Configuração do Supabase incompleta no servidor de voz.",
 AUTH_REQUIRED:"Sua sessão expirou. Entre novamente na conta.",
 PROFILE_REQUIRED:"Complete o perfil e a confirmação de idade antes de conversar.",
 VOICE_PROFILE_UNAVAILABLE:"Não foi possível consultar o perfil no Supabase. Confira a configuração do servidor.",
 VOICE_QUOTA_UNAVAILABLE:"Controle de sessões indisponível. Verifique a instalação do SQL de quotas no Supabase.",
 VOICE_LIMIT:"Limite de sessões de voz atingido. Aguarde ou confira a quota diária.",
 VOICE_PROVIDER_AUTH:"A OpenAI recusou a credencial ou a permissão do projeto. Verifique a chave e o acesso ao modelo.",
 VOICE_PROVIDER_LIMIT:"A OpenAI recusou a sessão por limite de uso ou saldo. Confira o projeto da API.",
 VOICE_PROVIDER_CONFIG:"A OpenAI recusou os parâmetros da sessão. Confira o modelo e a configuração.",
 VOICE_PROVIDER_UNAVAILABLE:"Serviço de voz da OpenAI indisponível no momento.",
 VOICE_UNAVAILABLE:"Não foi possível concluir a sessão no servidor.",
 FORBIDDEN:"Origem da solicitação recusada. Abra o aplicativo diretamente no endereço de homologação.",
 INVALID_BODY:"O navegador não conseguiu gerar uma oferta de áudio compatível.",
 EXERCISE_UNAVAILABLE:"Este exercício não está habilitado para gravação guiada.",
 RTC_TIMEOUT:"A conexão de áudio não respondeu. Confira sua rede e tente novamente.",
 RTC_UNSUPPORTED:"Este navegador não oferece WebRTC. Use Chrome ou Safari atualizado.",
 RTC_FAILED:"Conexão de áudio interrompida. Confira a rede e tente novamente.",
 RTC_PROVIDER_EVENT:"O provedor interrompeu a sessão. Tente novamente.",
 AUDIO_BLOCKED:"O navegador bloqueou a reprodução automática. Toque em Conversar com o treinador para liberar o áudio.",
 MIC_DENIED:"Microfone bloqueado. Autorize o acesso nas permissões do site e tente novamente.",
 MIC_UNAVAILABLE:"Microfone indisponível. Confira a entrada de áudio do aparelho.",
 MIC_INSECURE:"O microfone exige HTTPS ou localhost. Abra o preview seguro."
};
export function voiceMessage(code){return messages[code]??messages.VOICE_UNAVAILABLE}
export function providerFailure(status){return status===401||status===403?"VOICE_PROVIDER_AUTH":status===429?"VOICE_PROVIDER_LIMIT":status===400||status===404||status===422?"VOICE_PROVIDER_CONFIG":"VOICE_PROVIDER_UNAVAILABLE"}
export function knownVoiceError(code){return typeof code==="string"&&Object.hasOwn(messages,code)?code:"VOICE_UNAVAILABLE"}
