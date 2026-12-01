import {defineConfig,devices} from "@playwright/test";
export default defineConfig({
 testDir:".",workers:1,retries:0,timeout:45000,reporter:"list",
 use:{baseURL:"http://localhost:3001",trace:"retain-on-failure",serviceWorkers:"block"},
 projects:[{name:"desktop",use:{...devices["Desktop Chrome"]}},{name:"mobile-emulation",use:{...devices["Pixel 7"],defaultBrowserType:"chromium"}}],
 webServer:{command:"npm run start -- --port 3001",url:"http://localhost:3001/api/demo",timeout:60000,reuseExistingServer:false,cwd:"../..",env:{ENABLE_PRIVATE_CAPTURE:"false",SUPABASE_URL:"",SUPABASE_SERVICE_ROLE_KEY:"",VOICE_REALTIME_ENABLED:"false",VOICE_ELEVENLABS_ENABLED:"false",NEXT_PUBLIC_SUPABASE_URL:"https://atleta10-qa.invalid",NEXT_PUBLIC_SUPABASE_ANON_KEY:"synthetic-test-key"}}
});
