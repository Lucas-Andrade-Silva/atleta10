// Compara diagnósticos locais de salto parado com referências da mesma tentativa.
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {VERSION} from "../src/engine/protocols/training-metrics.mjs";

export function compareAttempts(rows){
 if(!Array.isArray(rows)||!rows.length)throw Error("Informe as tentativas, inclusive as recusadas.");
 const ids=new Set(),errors=[];
 for(const {id,referenceCm,diagnosis:d} of rows){
  if(typeof id!=="string"||!id.trim()||ids.has(id.trim()))throw Error("Identificador ausente ou repetido.");
  ids.add(id.trim());
  if(!Number.isFinite(referenceCm)||referenceCm<=0)throw Error("Referência inválida em cm.");
  if(!["v-salto-parado","b-salto-parado"].includes(d?.exercise)||d.version!==VERSION||
     d.rankingEligible!==false||!["experimental","partial","rejected"].includes(d.status)||!Array.isArray(d.metrics))
   throw Error("Use o diagnóstico de salto parado da versão atual.");
  if(d.status!=="experimental"){
   if(d.score!==null)throw Error("Nota incompatível com o estado da tentativa.");
   continue;
  }
  const metric=id=>d.metrics.find(m=>m.id===id);
  const height=metric("jumpHeight");
  if(metric("jumpCount")?.value!==1||height?.unit!=="cm"||!Number.isFinite(height.value)||height.value<=0||!Number.isFinite(d.score))
   throw Error("Cada vídeo pontuado precisa de um único salto com altura em cm.");
  errors.push(height.value-referenceCm);
 }
 const mean=fn=>errors.length?errors.reduce((sum,e)=>sum+fn(e),0)/errors.length:null;
 return {attempts:rows.length,paired:errors.length,withoutScore:rows.length-errors.length,
  maeCm:mean(Math.abs),biasCm:mean(e=>e)};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const rows=JSON.parse(readFileSync(process.argv[2],"utf8").replace(/^\uFEFF/,""));
 console.log(JSON.stringify(compareAttempts(rows),null,2));
}
