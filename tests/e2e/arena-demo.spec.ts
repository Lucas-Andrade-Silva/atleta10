import {test,expect} from "@playwright/test";
test("public demo without account: duel, purchase, equip, persistence and reset",async({page})=>{
 await page.goto("/demo");await expect(page.getByRole("heading",{name:"Demonstração Atleta10"})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Treine para ser visto."})).toBeVisible();
 await page.getByRole("button",{name:"Arena",exact:true}).click();
 await page.getByRole("button",{name:"Executar duelo sintético"}).click();await expect(page.getByRole("heading",{name:"Vitória sintética"})).toBeVisible();await expect(page.getByText("Saldo de demonstração: 645 moedas.")).toBeVisible();
 await page.getByRole("button",{name:"Testar tentativa inválida"}).click();await expect(page.getByRole("heading",{name:"Partida inconclusiva"})).toBeVisible();await expect(page.getByText("Saldo de demonstração: 645 moedas.")).toBeVisible();
 await page.getByRole("button",{name:"Ir à loja"}).click();
 const card=page.locator("article").filter({hasText:"Uniforme Elite"});await card.getByRole("button",{name:"Comprar",exact:true}).click();await card.getByRole("button",{name:"Equipar",exact:true}).click();await expect(card.getByRole("button",{name:"Desequipar"})).toBeVisible();
 await page.getByRole("button",{name:"Avatar",exact:true}).click();await expect(page.getByRole("img",{name:"Avatar esportivo personalizado"})).toBeVisible();await expect(page.getByLabel("Uniformes")).toHaveValue("shirt-elite");
 await page.reload();await page.getByRole("button",{name:"Loja",exact:true}).click();await expect(card.getByRole("button",{name:"Desequipar"})).toBeVisible();await expect(page.getByLabel("495 moedas")).toBeVisible();
 await page.getByRole("button",{name:"Reiniciar demonstração"}).click();await expect(card.getByRole("button",{name:"Comprar",exact:true})).toBeVisible();await expect(page.getByLabel("600 moedas")).toBeVisible();
});
test("authenticated features redirect to onboarding when no session",async({page})=>{for(const p of ["/arena","/loja","/avatar","/inventario","/portfolio"]){await page.goto(p);await expect(page).toHaveURL(/\/bem-vindo$/)}});

test("career-first public demo fits narrow mobile and exposes disclosure",async({page})=>{await page.setViewportSize({width:320,height:740});await page.goto("/demo");await expect(page.getByRole("heading",{name:"Portfólio esportivo"})).toBeVisible();await expect(page.getByText("Resultados reais verificados")).toBeVisible();for(const label of ["Carreira","Arena","Loja","Avatar"]){await page.getByRole("button",{name:label,exact:true}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);await page.screenshot({path:"test-results/career-"+label+".png",fullPage:true});}});
