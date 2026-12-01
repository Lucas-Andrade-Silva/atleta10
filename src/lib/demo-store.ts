// Guarda as sessões e tentativas da rota de demonstração no Supabase. Roda só no servidor,
// porque usa a chave secreta do banco, que nunca pode chegar ao navegador.
import "server-only";
import { createHash,randomBytes } from "node:crypto";
import type { DemoAttempt } from "@/contracts/attempt";
// Nome do cookie que identifica a sessão de demonstração e a sua validade: um dia, em segundos.
const COOKIE="atleta10_demo";
const TTL=60*60*24;
type SessionRow={id:string;expires_at:string};
type AttemptRow={fixture_id:string;result:DemoAttempt};
type RpcError={error:string};
// Endereço do Supabase e chave secreta, lidos das variáveis de ambiente do servidor.
const origin=process.env.SUPABASE_URL;
const secret=process.env.SUPABASE_SERVICE_ROLE_KEY;
// Sem as duas variáveis, a demonstração funciona em modo local, sem guardar nada. Com só uma
// delas, a configuração está incompleta e o servidor avisa com um erro.
export function mode(): "local"|"supabase" {
  if(Boolean(origin)!==Boolean(secret))throw new Error("INCOMPLETE_DATABASE_CONFIG");
  return origin&&secret?"supabase":"local";
}
// Faz um pedido à API REST do Supabase com a chave secreta. Exige endereço seguro (https), exceto
// no próprio computador, e desiste depois de 8 segundos sem resposta.
async function rest<T>(path:string,init:RequestInit={}):Promise<T>{
  if(!origin||!secret)throw new Error("DATABASE_NOT_CONFIGURED");
  const base=new URL(origin);
  if(base.protocol!=="https:"&&base.hostname!=="127.0.0.1"&&base.hostname!=="localhost")throw new Error("INVALID_DATABASE_URL");
  const r=await fetch(new URL("/rest/v1/"+path,base),{...init,signal:AbortSignal.timeout(8000),cache:"no-store",headers:{"apikey":secret,"Authorization":"Bearer "+secret,"Content-Type":"application/json",...init.headers}});
  if(!r.ok)throw new Error("DATABASE_REQUEST_FAILED");
  if(r.status===204)return undefined as T;
  return await r.json() as T;
}
// Lê do cookie o código da sessão, que precisa ter exatamente 64 caracteres hexadecimais.
function token(req:Request){
  const v=req.headers.get("cookie")?.split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="))?.slice(COOKIE.length+1);
  return v&&/^[a-f0-9]{64}$/.test(v)?v:null;
}
// O banco guarda só o resumo (hash SHA-256) do código da sessão, nunca o código em si. Assim,
// quem tiver acesso ao banco não consegue se passar por uma sessão.
function hash(t:string){return createHash("sha256").update(t).digest("hex")}
// Monta o cookie da sessão: invisível ao código da página (HttpOnly), enviado só pelo próprio site
// (SameSite) e, em produção, apenas por conexão segura (Secure).
function cookie(req:Request,t:string,maxAge=TTL){return COOKIE+"="+t+"; Path=/; HttpOnly; SameSite=Lax; Max-Age="+maxAge+(new URL(req.url).protocol==="https:"||process.env.NODE_ENV==="production"?"; Secure":"")}
// Encontra a sessão de quem fez o pedido, se ela existir e não tiver expirado. Quando create é
// verdadeiro e não há sessão, cria uma nova no banco e devolve o cookie que deve ser enviado ao navegador.
export async function getSession(req:Request,create:boolean):Promise<{id:string|null;cookie?:string}>{
  const t=token(req);
  if(t){
    const rows=await rest<SessionRow[]>("demo_sessions?select=id,expires_at&token_hash=eq."+hash(t)+"&expires_at=gt."+encodeURIComponent(new Date().toISOString())+"&limit=1");
    if(rows[0])return {id:rows[0].id};
  }
  if(!create)return {id:null};
  const fresh=randomBytes(32).toString("hex");
  const row=await rest<SessionRow|RpcError>("rpc/atleta10_demo_create_session",{method:"POST",body:JSON.stringify({p_token_hash:hash(fresh)})});
  if("error" in row)throw new Error(row.error);
  if(!row.id)throw new Error("SESSION_CREATE_FAILED");
  return {id:row.id,cookie:cookie(req,fresh)};
}
// Devolve as últimas 100 tentativas de uma sessão, da mais nova para a mais antiga.
export async function history(id:string|null):Promise<DemoAttempt[]>{
  if(!id)return [];
  const rows=await rest<AttemptRow[]>("demo_attempts?select=result&session_id=eq."+encodeURIComponent(id)+"&order=created_at.desc&limit=100");
  return rows.map(r=>r.result);
}
// Guarda uma tentativa pela função do banco, que aplica os limites por minuto e por sessão e
// ignora repetições com a mesma chave única.
export async function save(id:string,key:string,attempt:DemoAttempt):Promise<DemoAttempt>{
  const row=await rest<DemoAttempt|RpcError>("rpc/atleta10_demo_save",{method:"POST",body:JSON.stringify({p_session_id:id,p_idempotency_key:key,p_fixture_id:attempt.fixtureId,p_result:attempt})});
  if("error" in row)throw new Error(row.error);
  return row;
}
// Apaga a sessão e todas as suas tentativas e devolve um cookie vencido, que o navegador descarta.
export async function reset(req:Request){
  const s=await getSession(req,false);
  if(s.id)await rest("demo_sessions?id=eq."+encodeURIComponent(s.id),{method:"DELETE",headers:{Prefer:"return=minimal"}});
  return cookie(req,"",0);
}
