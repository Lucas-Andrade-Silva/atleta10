import {test,expect} from "@playwright/test";
test.skip(!process.env.VOICE_DEV_TEST,"Development-only voice QA");
test("local demo gate and missing key are explicit",async({request})=>{
 const url="/api/voice/demo",origin="http://127.0.0.1:3001";
 expect((await request.post(url,{data:{},headers:{origin:"https://example.org","sec-fetch-site":"cross-site"}})).status()).toBe(403);
 const r=await request.post(url,{data:{},headers:{origin,"sec-fetch-site":"same-origin"}});expect(r.status()).toBe(503);expect(await r.json()).toEqual({error:"VOICE_DISABLED"});
 expect((await request.get("/demo")).headers()["permissions-policy"]).toContain("microphone=(self)");
});
test("demo reports backend errors and can enter simulated conversation",async({page})=>{
 await page.addInitScript(()=>{
 class Channel {readyState="connecting";onopen?:()=>void;onmessage?:(e:{data:string})=>void;onclose?:()=>void;send(s:string){const e=JSON.parse(s);if(e.type==="response.create"){queueMicrotask(()=>this.onmessage?.({data:JSON.stringify({type:"response.output_audio_transcript.done",transcript:"Olá! Vamos preparar o salto."})}));queueMicrotask(()=>this.onmessage?.({data:JSON.stringify({type:"response.done",response:{status:"completed"}})}));}}close(){this.readyState="closed"}}
 class Peer{connectionState="new";channel=new Channel();sender={replaceTrack:async()=>{}};addTransceiver(){return {sender:this.sender}}getTransceivers(){return [{receiver:{track:{kind:"audio"}},sender:this.sender}]}createDataChannel(){return this.channel}async createOffer(){return {type:"offer",sdp:"v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n"}}async setLocalDescription(){}async setRemoteDescription(){this.channel.readyState="open";this.channel.onopen?.()}close(){this.connectionState="closed"}}
 Object.defineProperty(window,"RTCPeerConnection",{value:Peer});Object.defineProperty(navigator.mediaDevices,"getUserMedia",{value:async()=>({getTracks:()=>[{stop(){document.documentElement.dataset.micStopped="true"}}],getAudioTracks:()=>[{kind:"audio"}]})});
 });
 await page.goto("/demo");await expect(page.getByRole("button",{name:"Ativar voz natural"})).toBeVisible();await page.getByRole("button",{name:"Ativar voz natural"}).click();await expect(page.getByTestId("voice-diagnostic")).toContainText("VOICE_DISABLED");
 await page.route("**/api/voice/demo",r=>r.fulfill({status:200,contentType:"application/sdp",body:"v=0"}));
 await page.getByRole("button",{name:"Ativar voz natural"}).click();await expect(page.getByText("Olá! Vamos preparar o salto.",{exact:true})).toBeVisible();await page.getByRole("button",{name:"Conversar com o treinador"}).click();await expect(page.getByRole("button",{name:"Parar de ouvir"})).toBeVisible();await page.getByRole("button",{name:"Encerrar voz natural"}).click();await expect(page.locator("html")).toHaveAttribute("data-mic-stopped","true");
});
