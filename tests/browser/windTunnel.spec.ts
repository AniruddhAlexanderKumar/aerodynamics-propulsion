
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


test('each investigation changes its rendered illustration and restores the reference',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.setViewportSize({width:1000,height:720});await page.goto('/');await page.getByRole('button',{name:/Aerodynamics Explore/}).click();await expect(page.locator('canvas')).toBeVisible();
 mkdirSync('test-results/investigations',{recursive:true});
 const cases=[['Trace density','dense','standard'],['Pressure illustration','recovery','nose'],['Force illustration','contributions','resultant'],['Velocity profile','turbulent','laminar'],['Flow illustration','separated','attached'],['Wake illustration','outer','disturbed']];
 for(let i=0;i<cases.length;i++){
  const [label,variant,original]=cases[i];
  await page.getByLabel('Exhibit',{exact:true}).selectOption(String(i));await expect(page.getByLabel(label,{exact:true})).toHaveValue(original);
  await page.waitForTimeout(200);const before=await page.locator('canvas').screenshot();
  await page.getByLabel(label,{exact:true}).selectOption(variant);await page.waitForTimeout(300);
  const after=await page.locator('canvas').screenshot();expect(after.equals(before)).toBe(false);
  const shot=await page.screenshot({type:'jpeg',quality:45,path:'test-results/investigations/variant-'+i+'.jpg'});console.log('AERO_VARIANT_'+i+':'+shot.toString('base64'));
  await page.getByRole('button',{name:'Compare default'}).click();await expect(page.getByLabel(label,{exact:true})).toHaveValue(original);
  await page.getByRole('button',{name:'Return to my settings'}).click();await expect(page.getByLabel(label,{exact:true})).toHaveValue(variant);
  await page.getByRole('button',{name:'Reset experiment'}).click();await expect(page.getByLabel(label,{exact:true})).toHaveValue(original);
 }
 await page.getByLabel('Exhibit',{exact:true}).selectOption('0');await page.getByLabel('Tracer speed').selectOption('fast');await expect(page.getByLabel('Tracer speed')).toHaveValue('fast');
 await page.getByRole('button',{name:'Play',exact:true}).click();await page.waitForTimeout(200);await page.getByRole('button',{name:'Pause',exact:true}).click();
 await page.setViewportSize({width:390,height:844});await expect(page.getByLabel('Tracer speed')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 expect(errors).toEqual([]);
});

test('classroom comparison is independent and streamline layers can be inspected',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1000,height:720});await page.goto('/');await page.getByRole('button',{name:/Aerodynamics Explore/}).click();await expect(page.locator('canvas')).toBeVisible();
 await page.getByLabel('Streamlines',{exact:true}).uncheck();await expect(page.getByLabel('Streamlines',{exact:true})).not.toBeChecked();
 await page.getByLabel('Tracers',{exact:true}).uncheck();await expect(page.getByLabel('Tracers',{exact:true})).not.toBeChecked();
await page.getByRole('button',{name:'Reset experiment'}).click();await expect(page.getByLabel('Streamlines',{exact:true})).toBeChecked();await expect(page.getByLabel('Tracers',{exact:true})).toBeChecked();
 for(const mode of ['1','2']){
  await page.getByLabel('Exhibit',{exact:true}).selectOption(mode);
  await expect(page.getByLabel('Relative dynamic pressure')).toContainText('1.00×');
  await page.getByLabel('Relative motion').selectOption('double');await expect(page.getByLabel('Relative dynamic pressure')).toContainText('4.00×');
  await page.getByLabel('Relative density').selectOption('half');await expect(page.getByLabel('Relative dynamic pressure')).toContainText('2.00×');
  await expect(page.getByLabel('Classroom relationship example')).toContainText('Independent of the 3D model');
  const shot=await page.screenshot({type:'jpeg',quality:45,path:'test-results/investigations/classroom-'+mode+'.jpg'});console.log('AERO_CLASSROOM_'+mode+':'+shot.toString('base64'));
  await page.getByRole('button',{name:'Compare default'}).click();await expect(page.getByLabel('Relative dynamic pressure')).toContainText('1.00×');
  await page.getByRole('button',{name:'Return to my settings'}).click();await expect(page.getByLabel('Relative dynamic pressure')).toContainText('2.00×');
 }
 expect(errors).toEqual([]);
});

test('opt-in renderer counters respond to quality and draw layers',async({page})=>{
 await page.setViewportSize({width:1000,height:720});await page.goto('/?renderProfile=1');await page.getByRole('button',{name:/Aerodynamics Explore/}).click();
 const canvas=page.locator('canvas');await expect(canvas).toBeVisible();await page.getByRole('button',{name:'Play',exact:true}).click();
 await expect.poll(async()=>canvas.getAttribute('data-render-stats')).not.toBeNull();
 await page.waitForTimeout(600);const standard=JSON.parse((await canvas.getAttribute('data-render-stats'))!);
 await page.getByLabel('Rendering quality').selectOption('economy');await page.waitForTimeout(600);const economy=JSON.parse((await canvas.getAttribute('data-render-stats'))!);
 console.log('AERO_RENDER_COUNTERS '+JSON.stringify({standard,economy}));
 expect(standard.calls).toBeGreaterThan(0);expect(economy.points).toBeLessThan(standard.points);
 await page.getByRole('button',{name:'Pause'}).click();
});
