// Use the same .env precedence as next dev. Never print values.
import {createRequire} from "node:module";
import {elevenEnvStatus} from "../src/engine/voice/eleven-env.mjs";
const require=createRequire(import.meta.url);
const {loadEnvConfig}=require("@next/env");
process.env.NODE_ENV??="development";
loadEnvConfig(process.cwd(),true,{info(){},error(){}});const result=elevenEnvStatus(process.env);
for(const [name,ok] of Object.entries(result.checks))console.log(name+": "+(ok?"OK":"PENDENTE"));
console.log(result.ready?"Configuração local carregada. Reinicie next dev e valide o agente na demo.":"Confira .env.development.local, .env.local e variáveis exportadas no shell (têm precedência).");
process.exitCode=result.ready?0:1;
