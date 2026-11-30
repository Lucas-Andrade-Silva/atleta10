import {test,expect} from "@playwright/test";
test("public demo has synthetic guidance and production cloud demo is disabled",async({page,request})=>{await page.goto("/demo");await expect(page.getByRole("heading",{name:"Preparação"})).toBeVisible();await page.getByRole("button",{name:"Próxima etapa"}).click();await expect(page.getByText("Vire o celular de lado, na horizontal.",{exact:true})).toBeVisible();await page.getByRole("button",{name:"Próxima etapa"}).click();await expect(page.getByText(/Ainda não vejo o corpo inteiro/)).toBeVisible();await expect(page.getByRole("button",{name:"Ativar voz natural"})).toHaveCount(0);expect((await request.post("/api/voice/demo",{data:{}})).status()).toBe(403);expect((await request.post("/api/voice/session",{data:{}})).status()).toBe(503)});
test("demo waits for Portuguese voice list and speaks on explicit click",async({page})=>{
 await page.addInitScript(()=>{let voices:object[]=[];const synth=new EventTarget() as EventTarget & {getVoices:()=>object[];cancel:()=>void;resume:()=>void;speak:(u:SpeechSynthesisUtterance)=>void};
 synth.getVoices=()=>voices;synth.cancel=()=>{};synth.resume=()=>{};synth.speak=u=>{document.documentElement.dataset.spoken=u.text;u.onend?.({} as SpeechSynthesisEvent)};
 Object.defineProperty(window,"speechSynthesis",{value:synth});Object.defineProperty(window,"SpeechSynthesisUtterance",{value:class{constructor(public text:string){}}});
 window.setTimeout(()=>{voices=[{lang:"pt-BR",localService:true}];synth.dispatchEvent(new Event("voiceschanged"))},900)
 });await page.goto("/demo");await page.getByRole("button",{name:"Ouvir treinador"}).click();await expect(page.locator("html")).toHaveAttribute("data-spoken",/Vamos preparar/,{timeout:5000})});
test("recording and demo document microphone policies",async({request})=>{expect((await request.get("/gravar/v-salto-parado")).headers()["permissions-policy"]).toContain("microphone=(self)");expect((await request.get("/demo")).headers()["permissions-policy"]).toContain("microphone=()")});

test("ElevenLabs signed sessions cannot be minted in production",async({request})=>{expect((await request.post("/api/voice/eleven")).status()).toBe(403)});
