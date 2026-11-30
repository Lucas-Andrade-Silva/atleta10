// WebAudio resamples microphone to the 16kHz AudioContext before this processor.
// Send 20ms PCM16 little-endian frames. Output stays silent (no local mic monitor).
class ElevenInput extends AudioWorkletProcessor {
 constructor(){super();this.frame=new Int16Array(320);this.offset=0;this.muted=false;this.port.onmessage=e=>{if(e.data?.type==="mute"){this.muted=!!e.data.value;this.offset=0;this.frame.fill(0)}}}
 process(inputs){const input=inputs[0]?.[0];if(!input)return true;
  for(let i=0;i<input.length;i++){const v=this.muted?0:Math.max(-1,Math.min(1,input[i]));this.frame[this.offset++]=v<0?Math.round(v*32768):Math.round(v*32767);
   if(this.offset===this.frame.length){const bytes=new ArrayBuffer(this.frame.length*2),view=new DataView(bytes);for(let j=0;j<this.frame.length;j++)view.setInt16(j*2,this.frame[j],true);this.port.postMessage(bytes,[bytes]);this.offset=0;}}
  return true;
 }
}
registerProcessor("eleven-input",ElevenInput);
