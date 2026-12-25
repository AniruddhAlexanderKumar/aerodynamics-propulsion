import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
test('flight chapters, scientific cues and visual evidence reconstruct on seek',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.setViewportSize({width:1000,height:760});await page.goto('/');await page.getByRole('button',{name:/Aerodynamics Explore/}).click();
 const canvas=page.locator('canvas'),timeline=page.getByLabel('Flight timeline');
 await expect(canvas).toBeVisible();await expect(page.getByRole('heading',{level:1})).toHaveText('Pre-launch');await expect(page.getByRole('button',{name:'Launch',exact:true})).toBeVisible();
 mkdirSync('test-results/flight',{recursive:true});
 const cases=[[0,'Before liftoff'],[8,'Relative motion'],[13,'Airflow'],[16,'Pressure distribution'],[19,'Aerodynamic drag'],[23,'Boundary layer'],[26,'Flow separation'],[29,'Wake formation'],[39,'A thinner atmosphere']] as const;
 let prior:Buffer|undefined,initial:Buffer|undefined;
 for(let i=0;i<cases.length;i++){
  const [at,title]=cases[i];await timeline.fill(String(at));await expect(page.getByRole('heading',{level:2,name:title,exact:true})).toBeVisible();await page.waitForTimeout(350);
  await expect(page.getByRole('alert')).toHaveCount(0);
  const image=await canvas.screenshot();if(prior)expect(image.equals(prior)).toBe(false);prior=image;
  const shot=await page.screenshot({type:'jpeg',quality:55,path:'test-results/flight/cue-'+i+'.jpg'});if(i===0)initial=shot;console.log('FLIGHT_CUE_'+i+':'+shot.toString('base64'));
 }
 await timeline.fill('0');await expect(page.getByRole('heading',{level:1})).toHaveText('Pre-launch');await page.waitForTimeout(350);
 const rewind=await page.screenshot({type:'jpeg',quality:55,path:'test-results/flight/rewound.jpg'});console.log('FLIGHT_REWOUND:'+rewind.toString('base64'));expect(rewind.equals(initial!)).toBe(true);
 await page.getByRole('button',{name:'Launch',exact:true}).click();await expect(page.getByRole('button',{name:'Pause',exact:true})).toBeVisible();await expect.poll(async()=>Number(await timeline.inputValue())).toBeGreaterThan(.3);
 await page.getByRole('button',{name:'Pause',exact:true}).click();const paused=await timeline.inputValue();await page.waitForTimeout(250);expect(await timeline.inputValue()).toBe(paused);
 await page.getByRole('button',{name:'Play',exact:true}).click();await expect.poll(async()=>Number(await timeline.inputValue())).toBeGreaterThan(Number(paused));await page.getByRole('button',{name:'Pause',exact:true}).click();
 await page.getByLabel('Flight chapters').getByRole('button',{name:/Atmospheric ascent/}).click();await expect(timeline).toHaveValue('12');await page.getByRole('button',{name:'Camera and quality settings'}).click();await page.getByRole('button',{name:'Aerodynamic overlays'}).click();await expect(page.getByRole('button',{name:'Aerodynamic overlays'})).toHaveAttribute('aria-pressed','false');
 await page.getByLabel('Camera',{exact:true}).selectOption('side');await page.getByLabel('Camera',{exact:true}).selectOption('detail');await page.getByRole('button',{name:'Reset camera'}).click();await page.getByLabel('Rendering quality').selectOption('economy');await page.getByRole('button',{name:'Camera and quality settings'}).click();
 const box=await canvas.boundingBox();if(!box)throw Error('Missing canvas');await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+50,box.y+box.height/2+30,{steps:4});await page.mouse.up();await page.mouse.wheel(0,-60);
 await page.getByRole('button',{name:'Restart',exact:true}).click();await expect(timeline).toHaveValue('0');
 await page.setViewportSize({width:390,height:844});await expect(timeline).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);await page.screenshot({path:'test-results/flight/mobile.png'});await timeline.fill('39');await expect(page.getByRole('heading',{level:1})).toHaveText('Upper atmosphere');await page.screenshot({path:'test-results/flight/mobile-upper.png'});
 await page.getByRole('navigation',{name:'Experiences'}).getByRole('button',{name:'propulsion'}).click();await expect(page.locator('canvas')).toBeVisible();await expect(page.getByLabel('Exhibit',{exact:true}).locator('option')).toHaveCount(11);expect(errors).toEqual([]);
});
test.use({video:'on'});
test('records the uninterrupted complete film from Launch to replay',async({page})=>{
 test.setTimeout(150000);
 await page.setViewportSize({width:1000,height:760});await page.goto('/');await page.getByRole('button',{name:/Aerodynamics Explore/}).click();await expect(page.locator('canvas')).toBeVisible();
 await page.getByRole('button',{name:'Launch',exact:true}).click();
 await expect(page.getByRole('heading',{level:1,name:'Liftoff'})).toBeVisible({timeout:45000});
 await expect(page.getByRole('heading',{level:1,name:'Atmospheric ascent'})).toBeVisible({timeout:65000});
 await expect(page.getByRole('heading',{level:1,name:'Upper atmosphere'})).toBeVisible({timeout:90000});
 await expect(page.getByRole('button',{name:'Play',exact:true})).toBeVisible({timeout:30000});
 await expect(page.getByLabel('Flight timeline')).toHaveValue('40');await expect(page.getByRole('alert')).toHaveCount(0);
});
