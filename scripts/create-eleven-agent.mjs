import {agentConfiguration,agentIdValid,validateAgent} from "../src/engine/voice/eleven-config.mjs";
import {elevenErrorDetail} from "../src/engine/voice/eleven-errors.mjs";
const key=process.env.ELEVENLABS_API_KEY,voice=process.env.ELEVENLABS_VOICE_ID;
if(!key||!agentIdValid(voice)){console.error("Configure ELEVENLABS_API_KEY e ELEVENLABS_VOICE_ID no .env.local. Escolha uma voz nativa brasileira na Voice Library.");process.exit(1)}
if(process.env.ELEVENLABS_AGENT_ID){console.error("Já há um agente configurado. Não será criado outro automaticamente. Remova o ID somente se quiser um novo agente.");process.exit(1)}
try{
 const r=await fetch("https://api.elevenlabs.io/v1/convai/agents/create",{method:"POST",headers:{"xi-api-key":key,"Content-Type":"application/json"},body:JSON.stringify(agentConfiguration(voice)),signal:AbortSignal.timeout(30000)});
 if(!r.ok){const body=await r.json().catch(()=>null);const detail=elevenErrorDetail(body,[key,voice]);console.error("Criação recusada: HTTP "+r.status+".");console.error(detail||"A API não forneceu uma mensagem de validação reconhecível.");if(r.status===400||r.status===422)console.error("Confira os parâmetros indicados, se a voz pertence ao seu workspace e se V4 Turbo está disponível. Nenhum fallback automático foi usado.");else if(r.status===401||r.status===403)console.error("Confira as permissões da chave de API para Agents.");else if(r.status===429)console.error("Confira os limites da conta.");process.exit(1)}
 const data=await r.json();if(!agentIdValid(data.agent_id))throw Error("INVALID_AGENT_ID");
 console.log("Agente criado. Acrescente ao .env.local:\nELEVENLABS_AGENT_ID="+data.agent_id);
 const check=await fetch("https://api.elevenlabs.io/v1/convai/agents/"+encodeURIComponent(data.agent_id),{headers:{"xi-api-key":key},signal:AbortSignal.timeout(15000)});
 if(!check.ok){console.warn("Confira a configuração e publique o agente no dashboard.");process.exitCode=1}else{const problem=validateAgent(await check.json());if(problem){console.warn("Revise o agente no dashboard: "+problem);process.exitCode=1}else console.log("Configuração validada. Revise a retenção de dados no dashboard antes de conversar.")}
}catch(e){console.error("Falha na configuração do agente: "+(e instanceof Error?e.name:"unknown"));process.exit(1)}
