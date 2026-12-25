
import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
test('wind tunnel visual evidence, modes, quality and compact controls',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.setViewportSize({width:1000,height:640});await page.goto('/');await page.getByRole('button',{name:/Aerodynamics Explore/}).click();
 await expect(page.locator('canvas')).toBeVisible();await expect(page.getByLabel('Timeline',{exact:true})).toHaveCount(0);
 mkdirSync('test-results/wind-tunnel',{recursive:true});
 let prior:Buffer|undefined;
 for(let i=0;i<6;i++){await page.getByLabel('Exhibit',{exact:true}).selectOption(String(i));await page.waitForTimeout(350);await expect(page.getByRole('alert')).toHaveCount(0);const shot=await page.screenshot({type:'jpeg',quality:42,path:'test-results/wind-tunnel/mode-'+i+'.jpg'});expect(shot.length).toBeGreaterThan(4000);const canvasShot=await page.locator('canvas').screenshot({type:'jpeg',quality:40});if(prior)expect(canvasShot.equals(prior)).toBe(false);prior=canvasShot;console.log('AEROLAB_VISUAL_'+i+':'+shot.toString('base64'));}
 await page.getByLabel('Rendering quality').selectOption('economy');await page.getByLabel('Visualisation',{exact:true}).uncheck();await page.getByLabel('Visualisation',{exact:true}).check();
 await page.getByLabel('Exhibit',{exact:true}).selectOption('0');await page.getByRole('button',{name:'Play',exact:true}).click();await page.waitForTimeout(300);await page.getByRole('button',{name:'Pause'}).click();
 await page.setViewportSize({width:390,height:844});await expect(page.getByLabel('Exhibit',{exact:true})).toBeVisible();await expect(page.getByLabel('Rendering quality')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);await expect(page.getByRole('alert')).toHaveCount(0);expect(errors).toEqual([]);
});
