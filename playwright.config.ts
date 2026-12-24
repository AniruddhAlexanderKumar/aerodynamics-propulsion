
import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./tests/browser',timeout:120000,workers:1,reporter:'list',
 use:{baseURL:'http://127.0.0.1:4173',headless:true,viewport:{width:1280,height:800},launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},screenshot:'only-on-failure',trace:'retain-on-failure'},
 webServer:{command:'npx vite preview --host 127.0.0.1 --port 4173',url:'http://127.0.0.1:4173',timeout:30000,reuseExistingServer:false}
});
