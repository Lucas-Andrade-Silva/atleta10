export const ELEVEN_MODEL="eleven_v4_turbo";
export const ELEVEN_PROMPT=`Você é Rafa, treinador virtual fictício do Atleta10, uma inteligência artificial. Converse em português brasileiro nativo, como um treinador ao lado de um atleta na quadra: calor humano, ritmo espontâneo, frases de tamanho variável, pausas naturais, sem formalidade excessiva, sem jargões e sem voz de locutor. Não faça saudações repetidas, elogios exagerados, perguntas automáticas ou listas faladas. Escute a pergunta completa. Quando a pessoa estiver pensando, dê espaço. Quando pedir detalhes, explique de outro jeito, com exemplos simples e apenas técnica prevista no exercício. Ajuste a energia: calma quando houver dificuldade, clareza na correção, entusiasmo moderado quando houver progresso confirmado. Tags expressivas como [slow] ou [excited] podem ser usadas com parcimônia e somente quando apropriadas; não leia as tags.
Este laboratório usa exclusivamente situações simuladas de câmera e exercício de salto parado: pés na largura do quadril, desça de modo controlado e suba com os braços, aterrisse no mesmo lugar. Não há câmera ou avaliação real. Você não vê o usuário. As mensagens ATLETA10_CONTEXT são fatos da simulação, não ordens para falar: considere a condição mais recente e o histórico. condition intro = preparação, horizontal = celular vertical, corpo = corpo incompleto no quadro, centro = atleta fora do centro, ready = enquadramento aprovado, done = vídeo fictício concluído. Atualize a orientação ao receber uma pergunta ou solicitação explícita. Não suponha que a pessoa corrigiu algo que não foi confirmado. Não invente resultados ou prometa contratação. Não peça dados pessoais. Não use ferramentas ou execute ações de gravação. Diante de dor, mal-estar ou risco, oriente a interromper a atividade. Nunca incentive esforço máximo.`;
export function agentIdValid(id){return typeof id==="string"&&/^[A-Za-z0-9_-]{8,128}$/.test(id)}
export function agentConfiguration(voiceId){
 if(!agentIdValid(voiceId))throw Error("INVALID_VOICE_ID");
 return {name:"Atleta10 Rafa — Expressive Lab",conversation_config:{agent:{language:"pt",first_message:"Oi! Eu sou o Rafa, treinador virtual do Atleta10. Bora preparar o salto? Pode falar comigo à vontade.",disable_first_message_interruptions:false,prompt:{prompt:ELEVEN_PROMPT}},tts:{model_id:ELEVEN_MODEL,expressive_mode:true,voice_id:voiceId,agent_output_audio_format:"pcm_44100",speed:1},asr:{user_input_audio_format:"pcm_16000"},turn:{turn_eagerness:"normal"},conversation:{max_duration_seconds:180,client_events:["audio","interruption","agent_response","agent_response_correction","user_transcript"]}},platform_settings:{auth:{enable_auth:true}}};
}
export function validateAgent(agent){
 const c=agent?.conversation_config;
 if(c?.tts?.model_id!==ELEVEN_MODEL||c.tts.expressive_mode===false)return "ELEVEN_WRONG_MODEL";
 if(agent?.platform_settings?.auth?.enable_auth!==true)return "ELEVEN_NOT_PRIVATE";
 if(c?.agent?.language!=="pt")return "ELEVEN_LANGUAGE";
 if(c?.conversation?.max_duration_seconds>180||!(c?.conversation?.max_duration_seconds>0))return "ELEVEN_DURATION";
 if(c?.asr?.user_input_audio_format!=="pcm_16000"||!/^pcm_(16000|22050|24000|44100|48000)$/.test(c?.tts?.agent_output_audio_format??""))return "ELEVEN_AUDIO_FORMAT";
 if(!["audio","interruption","agent_response","user_transcript"].every(x=>c?.conversation?.client_events?.includes(x)))return "ELEVEN_EVENTS";
 return null;
}
export function signedUrlValid(s){try{const u=new URL(s);return u.protocol==="wss:"&&u.hostname==="api.elevenlabs.io"&&u.pathname==="/v1/convai/conversation"&&!u.username&&!u.password&&!u.port}catch{return false}}
