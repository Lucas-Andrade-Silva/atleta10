import {agentIdValid} from "./eleven-config.mjs";
// Only booleans and status codes leave the server. Never return credential values.
export function elevenEnvStatus(env){
 const checks={development:env.NODE_ENV==="development",demoEnabled:env.VOICE_DEMO_LOCAL_ENABLED==="true",elevenEnabled:typeof env.VOICE_ELEVENLABS_ENABLED==="string"&&env.VOICE_ELEVENLABS_ENABLED.trim().toLowerCase()==="true",apiKeyPresent:!!env.ELEVENLABS_API_KEY?.trim(),agentIdPresent:!!env.ELEVENLABS_AGENT_ID?.trim(),agentIdValid:agentIdValid(env.ELEVENLABS_AGENT_ID?.trim())};
 const ready=Object.values(checks).every(Boolean);
 return {ready,checks};
}
export function elevenProdStatus(env){
 const checks={elevenEnabled:typeof env.VOICE_ELEVENLABS_ENABLED==="string"&&env.VOICE_ELEVENLABS_ENABLED.trim().toLowerCase()==="true",apiKeyPresent:!!env.ELEVENLABS_API_KEY?.trim(),agentIdPresent:!!env.ELEVENLABS_AGENT_ID?.trim(),agentIdValid:agentIdValid(env.ELEVENLABS_AGENT_ID?.trim())};
 const ready=Object.values(checks).every(Boolean);
 return {ready,checks};
}
