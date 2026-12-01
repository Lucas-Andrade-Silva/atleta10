// Rota de demonstração em /api/demo. Calcula a altura de saltos gerados por computador com o
// motor de medição, no servidor, e guarda as tentativas de cada sessão quando há banco configurado.
// Na versão atual, só os testes automáticos usam esta rota.
import { randomUUID } from "node:crypto";
import { evaluateFixture,validateRequest } from "@/engine/replay/synthetic.mjs";
import { mode,getSession,history,save,reset } from "@/lib/demo-store";
import type { DemoAttempt,DemoRequest,Measurement } from "@/contracts/attempt";
// Roda no servidor com Node.js e nunca guarda a resposta em cache.
export const runtime="nodejs";
export const dynamic="force-dynamic";
// Monta a resposta em JSON, sem cache e, quando houver, com o cookie da sessão.
function json(data:unknown,status=200,cookie?:string){
  return Response.json(data,{status,headers:{"Cache-Control":"no-store",...(cookie?{"Set-Cookie":cookie}:{})}});
}
// Confere se o cabeçalho Origin do pedido coincide com a origem da própria rota. É usada nos pedidos\n// de envio e de apagar e barra chamadas feitas por outros sites pelo navegador, mas não autentica o\n// cliente nem impede chamadas diretas de programas que preencham esse cabeçalho.
function sameOrigin(req:Request){const o=req.headers.get("origin");return o===new URL(req.url).origin;}
// Traduz os erros internos em respostas HTTP: chave repetida com outro conteúdo, limite de
// tentativas atingido (com aviso para tentar de novo em 60 segundos), sessão expirada ou falha
// genérica, sem expor detalhes.
function fail(err:unknown){const code=err instanceof Error?err.message:"";if(code==="IDEMPOTENCY_CONFLICT")return json({error:code},409);if(code==="SESSION_LIMIT"||code==="ATTEMPT_LIMIT")return Response.json({error:code},{status:429,headers:{"Cache-Control":"no-store","Retry-After":"60"}});if(code==="SESSION_EXPIRED")return json({error:code},409);return json({error:"SERVICE_UNAVAILABLE"},503)}
// Consulta: devolve as tentativas da sessão atual, ou uma lista vazia no modo local.
export async function GET(req:Request){
  try{
    if(mode()==="local")return json({persistence:"local",attempts:[]});
    const s=await getSession(req,false);
    return json({persistence:"supabase",attempts:await history(s.id)});
  }catch(err){return fail(err)}
}
// Envio: recebe só o código de um salto do catálogo e uma chave única, calcula a medida no servidor
// e guarda a tentativa. Nunca aceita uma nota ou pontos do corpo enviados pelo aparelho.
export async function POST(req:Request){
  if(!sameOrigin(req))return json({error:"FORBIDDEN"},403);
  if(!req.headers.get("content-type")?.startsWith("application/json"))return json({error:"INVALID_PAYLOAD"},415);
  try{
    // Lê o corpo do pedido aos poucos e recusa qualquer coisa acima de 2 KB.
    const reader=req.body?.getReader();
    if(!reader)return json({error:"INVALID_PAYLOAD"},400);
    const decoder=new TextDecoder();let raw="",bytes=0;
    while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>2048){await reader.cancel();return json({error:"PAYLOAD_TOO_LARGE"},413)}raw+=decoder.decode(value,{stream:true});}
    raw+=decoder.decode();
    let body:unknown;try{body=JSON.parse(raw)}catch{return json({error:"INVALID_PAYLOAD"},400)}
    if(!validateRequest(body))return json({error:"INVALID_PAYLOAD"},400);
    const input=body as DemoRequest;
    const measurement=evaluateFixture(input.fixtureId) as Measurement;
    const attempt:DemoAttempt={id:randomUUID(),fixtureId:input.fixtureId,createdAt:new Date().toISOString(),source:"synthetic_pose_replay",measurement,rankingEligible:measurement.status==="accepted"};
    // No modo local, devolve o resultado sem guardar nada. Com banco, cria a sessão se preciso e salva.
    if(mode()==="local")return json({persistence:"local",attempt:{...attempt,id:input.idempotencyKey}});
    const s=await getSession(req,true);
    if(!s.id)throw new Error("SESSION_CREATE_FAILED");
    const stored=await save(s.id,input.idempotencyKey,attempt);
    return json({persistence:"supabase",attempt:stored},200,s.cookie);
  }catch(err){return fail(err)}
}
// Apagar: encerra a sessão e descarta as tentativas.
export async function DELETE(req:Request){
  if(!sameOrigin(req))return json({error:"FORBIDDEN"},403);
  try{if(mode()==="local")return json({ok:true});return json({ok:true},200,await reset(req))}catch(err){return fail(err)}
}
