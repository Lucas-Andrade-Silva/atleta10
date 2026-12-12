import { agentConfiguration, validateAgent } from "../../src/engine/voice/eleven-config.mjs";
import test from "node:test";import assert from "node:assert/strict";import {voiceMessage,providerFailure,knownVoiceError} from "../../src/engine/voice/diagnostics.mjs";
test("provider failures give actionable redacted codes",()=>{assert.equal(providerFailure(401),"VOICE_PROVIDER_AUTH");assert.equal(providerFailure(429),"VOICE_PROVIDER_LIMIT");assert.equal(providerFailure(400),"VOICE_PROVIDER_CONFIG");assert.equal(providerFailure(500),"VOICE_PROVIDER_UNAVAILABLE");assert.equal(knownVoiceError("secret raw error"),"VOICE_UNAVAILABLE");assert.match(voiceMessage("VOICE_QUOTA_UNAVAILABLE"),/SQL/);assert.match(voiceMessage("MIC_DENIED"),/Microfone bloqueado/)});

test("ElevenLabs accepts the private training agent and rejects the lab prompt", () => {
  const agent = agentConfiguration("voice_fixture_123");
  assert.equal(validateAgent(agent), null);
  agent.conversation_config.agent.prompt.prompt = "Somente exercícios simulados.";
  assert.equal(validateAgent(agent), "ELEVEN_AGENT_NOT_CONFIGURED_FOR_TRAINING");
});

test("ElevenLabs rejects a training agent using a different voice", () => {
  const agent = agentConfiguration("voice_rafa_fixture");
  assert.equal(validateAgent(agent, "voice_rafa_fixture"), null);
  assert.equal(validateAgent(agent, "voice_other_fixture"), "ELEVEN_VOICE_MISMATCH");
});
