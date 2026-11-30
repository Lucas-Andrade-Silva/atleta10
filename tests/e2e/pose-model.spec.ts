import {test,expect} from "@playwright/test";
test("real MediaPipe on decoded synthetic video remains noncompetitive",async({page})=>{
 test.skip(process.env.RUN_MODEL_QA!=="1","External model/CDN verification in separate workflow");
 test.setTimeout(150000);
 await page.goto("/demo");
 await page.getByRole("button",{name:"Motor",exact:true}).click();
 await page.getByRole("button",{name:"Testar inferência em personagem sintético"}).click();
 await expect(page.getByTestId("model-summary")).toHaveText(/\d+\/\d+ quadros com uma pose · /,{timeout:120000});
 const s=await page.getByTestId("model-summary").innerText();console.log("REAL_MODEL_RESULT "+s);
 const m=s.match(/(\d+)\/(\d+)/);expect(Number(m?.[1]??0)).toBeGreaterThan(0);expect(Number(m?.[2]??0)).toBeGreaterThan(0);
 await expect(page.getByTestId("model-result")).toHaveText(/Resultado (experimental|rejected)/);
 console.log("REAL_MODEL_MEASUREMENT "+await page.getByTestId("model-result").innerText());
});
