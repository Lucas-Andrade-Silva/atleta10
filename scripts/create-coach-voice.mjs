import {RAFA_VOICES,validCustomVoice} from "../src/engine/voice/voice-design.mjs";
const preset=process.argv[2]??"natural";
if(!Object.hasOwn(RAFA_VOICES,preset)){console.error("Escolha natural ou energetic.");process.exit(1)}
if(!process.env.OPENAI_API_KEY){console.error("Configure OPENAI_API_KEY no .env.local.");process.exit(1)}
try{
 const r=await fetch("https://api.openai.com/v1/audio/voices",{method:"POST",headers:{Authorization:"Bearer "+process.env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({type:"prompt",...RAFA_VOICES[preset],model:"auto"}),signal:AbortSignal.timeout(60000)});
 if(!r.ok){console.error("Criação recusada pela OpenAI. HTTP "+r.status+". Verifique as permissões da chave/projeto.");process.exit(1)}
 const data=await r.json();if(!validCustomVoice(data.id)){console.error("Resposta sem ID de voz válido.");process.exit(1)}
 console.log("Voz criada. Acrescente ao .env.local (não substitua as demais variáveis):\nOPENAI_LIVE_RAFA_VOICE_ID="+data.id);
 console.log("Reinicie o Next.js e escolha GPT-Live > Rafa personalizado.");
}catch(e){console.error("Falha de conexão: "+(e instanceof Error?e.name:"desconhecida"));process.exit(1)}
