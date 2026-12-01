// Next dev can normalize Request.url to its listen address, which differs from the
// actual browser origin. Only in development, match the direct Host header and
// a canonical loopback Origin. Never trust forwarded host headers for the demo.
export function loopbackOrigin(origin,host){
 if(typeof origin!=="string"||typeof host!=="string")return false;
 try{const u=new URL(origin);return u.origin===origin&&u.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(u.hostname)&&u.host===host&&u.username===""&&u.password==="";}catch{return false}
}
export function voiceSameOrigin(req,development=false){
 const origin=req.headers.get("origin");
 if(!origin)return false;
 if(development&&loopbackOrigin(origin,req.headers.get("host")))return true;
 return origin===new URL(req.url).origin;
}
export function demoOriginAllowed(req){
 return loopbackOrigin(req.headers.get("origin"),req.headers.get("host"))&&req.headers.get("sec-fetch-site")==="same-origin";
}
