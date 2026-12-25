import {test,expect} from '@playwright/test';
// Same fixture can run on the previous revision; results are descriptive,
// not absolute FPS guarantees. CDP reports main-thread task time, not GPU time.
test('rendering profile',async({page})=>{
 await page.setViewportSize({width:1000,height:720});await page.goto('/');await page.getByRole('button',{name:/Aerodynamics Explore/}).click();await expect(page.locator('canvas')).toBeVisible();await page.waitForTimeout(500);
 const cdp=await page.context().newCDPSession(page);await cdp.send('Performance.enable');
 const sample=async()=>{
  const start=await cdp.send('Performance.getMetrics');
  const frames=await page.evaluate(()=>new Promise<{elapsed:number;frames:number;p95:number}>(resolve=>{
   const gaps:number[]=[];let start=0,last=0;
   const tick=(now:number)=>{if(!start){start=last=now;requestAnimationFrame(tick);return}gaps.push(now-last);last=now;
    if(now-start<1500)requestAnimationFrame(tick);else{gaps.sort((a,b)=>a-b);resolve({elapsed:now-start,frames:gaps.length,p95:gaps[Math.floor(gaps.length*.95)]})}};
   requestAnimationFrame(tick);
  }));
  const end=await cdp.send('Performance.getMetrics');
  const delta=(name:string)=>(end.metrics.find(m=>m.name===name)?.value??0)-(start.metrics.find(m=>m.name===name)?.value??0);
  return {...frames,taskMs:Math.round(delta('TaskDuration')*1000),scriptMs:Math.round(delta('ScriptDuration')*1000)};
 };
 const idle=await sample();await page.getByLabel('Flight timeline').fill('12');await page.getByRole('button',{name:'Play',exact:true}).click();const activeSamples=[await sample(),await sample(),await sample()];await page.getByRole('button',{name:'Pause'}).click();
 const median=(key:keyof typeof activeSamples[number])=>activeSamples.map(v=>v[key]).sort((a,b)=>a-b)[1];
 const running={elapsed:median('elapsed'),frames:median('frames'),p95:median('p95'),taskMs:median('taskMs'),scriptMs:median('scriptMs')};
 console.log('AERO_PROFILE '+JSON.stringify({revision:process.env.AERO_PROFILE_REVISION||'current',idle,running,activeSamples}));
 expect(running.frames).toBeGreaterThan(0);
});
