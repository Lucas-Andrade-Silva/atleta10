// Next.js can wrap an empty POST in a non-null ReadableStream.
// Validate the bytes, not the existence of the stream. No user parameters accepted.
export async function isEmptyRequest(req){
 const length=req.headers.get("content-length");
 if(length!==null&&!/^0+$/.test(length))return false;
 if(req.body===null)return true;
 let reader,timer;
 try{
  reader=req.body.getReader();
  const deadline=new Promise(resolve=>{timer=setTimeout(()=>resolve(false),2000)});
  const consume=async()=>{for(;;){const {done,value}=await reader.read();if(done)return true;if(value?.byteLength>0)return false}};
  return await Promise.race([consume(),deadline]);
 }catch{return false}
 finally{clearTimeout(timer);if(reader){void reader.cancel().catch(()=>{});try{reader.releaseLock()}catch{}}}
}
