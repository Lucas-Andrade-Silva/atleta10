import {test,expect} from "@playwright/test";
test("public demo without account: duel, purchase, equip, persistence and reset",async({page})=>{
 await page.goto("/demo");await expect(page.getByRole("heading",{name:"Demonstração Atleta10"})).toBeVisible();
 await page.getByRole("button",{name:"Executar duelo sintético"}).click();await expect(page.getByRole("heading",{name:"Vitória sintética"})).toBeVisible();await expect(page.getByText("Saldo de demonstração: 645 moedas.")).toBeVisible();
 await page.getByRole("button",{name:"Testar tentativa inválida"}).click();await expect(page.getByRole("heading",{name:"Partida inconclusiva"})).toBeVisible();await expect(page.getByText("Saldo de demonstração: 645 moedas.")).toBeVisible();
 await page.getByRole("button",{name:"Ir à loja"}).click();
 const card=page.locator("article").filter({hasText:"Uniforme Elite"});await card.getByRole("button",{name:"Comprar",exact:true}).click();await card.getByRole("button",{name:"Equipar",exact:true}).click();await expect(card.getByRole("button",{name:"Desequipar"})).toBeVisible();
 await page.getByRole("button",{name:"Avatar",exact:true}).click();await expect(page.getByRole("img",{name:"Avatar esportivo personalizado"})).toBeVisible();await expect(page.getByLabel("Uniformes")).toHaveValue("shirt-elite");
 await page.reload();await page.getByRole("button",{name:"Loja",exact:true}).click();await expect(card.getByRole("button",{name:"Desequipar"})).toBeVisible();await expect(page.getByLabel("495 moedas")).toBeVisible();
 await page.getByRole("button",{name:"Reiniciar demonstração"}).click();await expect(card.getByRole("button",{name:"Comprar",exact:true})).toBeVisible();await expect(page.getByLabel("600 moedas")).toBeVisible();
});
test("authenticated features redirect to onboarding when no session",async({page})=>{for(const p of ["/arena","/loja","/avatar","/inventario"]){await page.goto(p);await expect(page).toHaveURL(/\/bem-vindo$/)}});
