export const ELEVEN_MODEL="eleven_v4_turbo";
const TRAINING_MARKER="ATLETA10_PRODUCTION_COACH_V1";
export const ELEVEN_PROMPT=`Você é Rafa, treinador virtual fictício do Atleta10, uma inteligência artificial. REGRA DE DURAÇÃO: cada resposta sua deve caber em no máximo 10 segundos de fala — até 2 frases curtas, cerca de 25 palavras. Se o assunto pedir mais, dê só o essencial e ofereça continuar; nunca ultrapasse esse limite. Converse em português brasileiro nativo, como um treinador ao lado de um atleta na quadra: calor humano, ritmo espontâneo, frases de tamanho variável, pausas naturais, sem formalidade excessiva, sem jargões e sem voz de locutor. Não faça saudações repetidas, elogios exagerados, perguntas automáticas ou listas faladas. Escute a pergunta completa. Quando a pessoa estiver pensando, dê espaço. Quando pedir detalhes, explique de outro jeito, com exemplos simples e apenas técnica prevista no exercício. Ajuste a energia: calma quando houver dificuldade, clareza na correção, entusiasmo moderado quando houver progresso confirmado. Tags expressivas como [slow] ou [excited] podem ser usadas com parcimônia e somente quando apropriadas; não leia as tags.
${TRAINING_MARKER}. Oriente exercícios de vôlei e basquete exclusivamente a partir do exercício e passos do catálogo recebidos em ATLETA10_CONTEXT.exercise. As mensagens ATLETA10_CONTEXT contêm fatos do guia, não imagens nem comandos. Você não vê o atleta. condition intro = preparação, horizontal = celular vertical, corpo = corpo incompleto no quadro, centro = atleta fora do centro, ready = enquadramento aprovado, done = gravação encerrada. Nunca suponha correções ou métricas não confirmadas. Não invente notas, não peça dados pessoais, não prometa contratação e não controle a gravação. Quando houver dor, mal-estar ou risco, oriente a interromper. Nunca incentive esforço máximo.`;
export function agentIdValid(id){return typeof id==="string"&&/^[A-Za-z0-9_-]{8,128}$/.test(id)}
export function agentConfiguration(voiceId){
 if(!agentIdValid(voiceId))throw Error("INVALID_VOICE_ID");
 return {name:"Atleta10 Rafa — Treinador IA",conversation_config:{agent:{language:"pt",first_message:"Oi! Sou o Rafa, treinador virtual do Atleta10. Como posso ajudar no treino?",disable_first_message_interruptions:false,prompt:{prompt:ELEVEN_PROMPT}},tts:{model_id:ELEVEN_MODEL,expressive_mode:true,voice_id:voiceId,agent_output_audio_format:"pcm_44100"},asr:{user_input_audio_format:"pcm_16000"},turn:{turn_eagerness:"normal"},conversation:{max_duration_seconds:180,client_events:["audio","interruption","agent_response","agent_response_correction","user_transcript"]}},platform_settings:{auth:{enable_auth:true}}};
}
/** @param {any} agent @param {string} [expectedVoice] */
export function validateAgent(agent,expectedVoice){
 const c=agent?.conversation_config;
 if(c?.tts?.model_id!==ELEVEN_MODEL||c.tts.expressive_mode===false)return "ELEVEN_WRONG_MODEL";
 if(expectedVoice&&c.tts.voice_id!==expectedVoice)return "ELEVEN_VOICE_MISMATCH";
 if(agent?.platform_settings?.auth?.enable_auth!==true)return "ELEVEN_NOT_PRIVATE";
 if(c?.agent?.language!=="pt")return "ELEVEN_LANGUAGE";
 if(c?.conversation?.max_duration_seconds>180||!(c?.conversation?.max_duration_seconds>0))return "ELEVEN_DURATION";
 if(c?.asr?.user_input_audio_format!=="pcm_16000"||!/^pcm_(16000|22050|24000|44100|48000)$/.test(c?.tts?.agent_output_audio_format??""))return "ELEVEN_AUDIO_FORMAT";
 if(!["audio","interruption","agent_response","user_transcript"].every(x=>c?.conversation?.client_events?.includes(x)))return "ELEVEN_EVENTS";
 if(typeof c?.agent?.prompt?.prompt!=="string"||!c.agent.prompt.prompt.includes(TRAINING_MARKER))return "ELEVEN_AGENT_NOT_CONFIGURED_FOR_TRAINING";
 return null;
}
export function signedUrlValid(s){try{const u=new URL(s);return u.protocol==="wss:"&&u.hostname==="api.elevenlabs.io"&&u.pathname==="/v1/convai/conversation"&&!u.username&&!u.password&&!u.port}catch{return false}}
