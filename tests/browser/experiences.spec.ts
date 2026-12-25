
import {test,expect} from '@playwright/test';
test('both experiences render, every chapter and shared replay controls respond',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await expect(page.getByRole('button',{name:/Aerodynamics Explore/})).toBeVisible();
 await expect(page.getByRole('button',{name:/Propulsion Explore/})).toBeVisible();
 await page.getByRole('button',{name:/Aerodynamics Explore/}).click();
 for(const [experience,count] of [['Aerodynamics',6],['Propulsion',11]] as const){
  if(experience==='Propulsion')await page.getByRole('navigation',{name:'Experiences'}).getByRole('button',{name:'propulsion'}).click();
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  const select=page.getByLabel('Exhibit',{exact:true});
  await expect(select.locator('option')).toHaveCount(count);
  for(let i=0;i<count;i++){await select.selectOption(String(i));await expect(page.getByRole('heading',{level:1})).toHaveText(await select.locator('option:checked').textContent()||'');await expect(page.getByLabel('Scientific annotation')).toBeVisible();}
  await select.selectOption('0');
  if(experience==='Aerodynamics') await page.getByRole('button',{name:'Timeline +'}).click();
  await page.getByRole('button',{name:'Next frame',exact:true}).click();
  await expect(page.getByLabel('Current time')).toHaveText('00:00.01');
  await page.getByRole('button',{name:'Previous frame',exact:true}).click();
  await expect(page.getByLabel('Current time')).toHaveText('00:00.00');
  await page.getByLabel('Timeline',{exact:true}).fill('7');
  await expect(page.getByLabel('Current time')).toHaveText('00:07.00');
  await page.getByRole('button',{name:'Reverse playback'}).click();
  await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
  await expect.poll(async()=>Number(await page.getByLabel('Timeline').inputValue())).toBeLessThan(7);
  await page.getByRole('button',{name:'Pause'}).click();
  await page.getByRole('button',{name:'Forward playback'}).click();
  await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
  await page.getByRole('button',{name:'Pause'}).click();
  await page.getByLabel('Playback speed').selectOption('2');
  await page.getByRole('button',{name:'Play',exact:true}).click();
  await page.getByRole('button',{name:'Pause'}).click();
  await page.getByLabel('Camera',{exact:true}).selectOption('side');
  await page.getByLabel('Camera',{exact:true}).selectOption('detail');
  await page.getByRole('button',{name:'Reset camera'}).click();
  const box=await page.locator('canvas').boundingBox();if(!box)throw Error('Canvas missing');
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+100,box.y+box.height/2+30,{steps:5});await page.mouse.up();await page.mouse.wheel(0,-70);
  await page.getByLabel('Visualisation',{exact:true}).uncheck();await expect(page.getByLabel('Visualisation',{exact:true})).not.toBeChecked();
  await page.getByLabel('Annotations',{exact:true}).uncheck();await expect(page.getByLabel('Scientific annotation')).toHaveCount(0);
  await page.getByLabel('Annotations',{exact:true}).check();
  await page.getByRole('button',{name:'Next chapter'}).click();await expect(select).toHaveValue('1');
  await page.getByRole('button',{name:'Previous chapter'}).click();await expect(select).toHaveValue('0');
  await page.getByRole('button',{name:'Restart'}).click();await expect(page.getByLabel('Current time')).toHaveText('00:00.00');
 }
 await page.getByRole('button',{name:'Fullscreen',exact:true}).click();
 await expect(page.getByRole('button',{name:'Exit fullscreen'})).toBeVisible();
 await page.getByRole('button',{name:'Exit fullscreen'}).click();
 await page.getByRole('button',{name:'AEROLAB'}).click();await expect(page.getByRole('heading',{name:'Select an experience'})).toBeVisible();
 expect(errors).toEqual([]);
});
test('narrow viewport retains controls',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 await page.getByRole('button',{name:/Propulsion Explore/}).click();
 await expect(page.locator('canvas')).toBeVisible();
 await expect(page.getByLabel('Timeline')).toBeVisible();
 await expect(page.getByLabel('Camera',{exact:true})).toBeVisible();
 await expect(page.getByLabel('Annotations',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
