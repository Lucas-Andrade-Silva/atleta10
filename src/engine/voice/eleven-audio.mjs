export function pcmRate(format){const m=/^pcm_(16000|22050|24000|44100|48000)$/.exec(format??"");return m?Number(m[1]):null}
export function decodePCM(bytes){if(bytes.byteLength%2||bytes.byteLength===0)throw Error("ELEVEN_AUDIO_FORMAT");const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),out=new Float32Array(bytes.byteLength/2);for(let i=0;i<out.length;i++)out[i]=v.getInt16(i*2,true)/32768;return out}
export function encodeChunk(bytes){let s="";for(const b of new Uint8Array(bytes))s+=String.fromCharCode(b);return btoa(s)}
