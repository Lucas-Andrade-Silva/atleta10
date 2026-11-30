import {test,expect} from "@playwright/test";
test("anonymous synthetic voice guidance changes with observations",async({page})=>{
 await page.goto("/demo");await page.getByRole("button",{name:"Voz",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Preparação",exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Próxima etapa"}).click();await expect(page.getByText("Vire o celular de lado, na horizontal.",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Próxima etapa"}).click();await expect(page.getByText(/Ainda não vejo o corpo inteiro/)).toBeVisible();
 await page.getByRole("button",{name:"Próxima etapa"}).click();await expect(page.getByText("Volte para o centro da imagem.",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Próxima etapa"}).click();await expect(page.getByText(/O enquadramento está pronto/)).toBeVisible();
 await page.getByRole("button",{name:"Próxima etapa"}).click();await expect(page.getByText(/Gravação encerrada/)).toBeVisible();
 await expect(page.getByRole("button",{name:"Próxima etapa"})).toBeDisabled();
});
test("cloud voice is disabled without configuration",async({request})=>{const r=await request.post("/api/voice/session",{data:{}});expect(r.status()).toBe(503);expect(await r.json()).toEqual({error:"VOICE_DISABLED"})});

test("microphone policy is restricted to recording documents",async({request})=>{const outside=await request.get("/demo"),inside=await request.get("/gravar/v-salto-parado");expect(outside.headers()["permissions-policy"]).toContain("microphone=()");expect(inside.headers()["permissions-policy"]).toContain("microphone=(self)")});
