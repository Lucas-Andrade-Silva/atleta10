// Only report provider validation messages and field paths, never request headers,
// request body, input values, or arbitrary objects. Redact credentials and URLs.
export function elevenErrorDetail(body,secrets=[]){
 const clean=value=>{
  if(typeof value!=="string")return "";
  let s=value;for(const secret of secrets){if(typeof secret==="string"&&secret.length>=4)s=s.split(secret).join("[redacted]")}
  return s.replace(/(?:https?|wss):\/\/[^\s"'<>]+/gi,"[url redacted]").replace(/\b(?:sk[-_]|xi[-_]api[-_]key[=: ]+|Bearer\s+)[A-Za-z0-9._-]+/gi,"[redacted]").replace(/[\u0000-\u001f\u007f]/g," ").slice(0,600);
 };
 const d=body?.detail??body?.error??body;
 if(Array.isArray(d))return d.slice(0,8).map(e=>{const loc=Array.isArray(e?.loc)?e.loc.filter(x=>typeof x==="string"||typeof x==="number").map(String).join("."):"";return [clean(loc),clean(e?.msg??e?.message??e?.type)].filter(Boolean).join(": ")}).filter(Boolean).join("\n");
 if(typeof d==="string")return clean(d);
 return [clean(d?.status??d?.code??d?.type),clean(d?.message??d?.msg)].filter(Boolean).join(": ");
}
