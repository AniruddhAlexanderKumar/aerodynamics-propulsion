
/** Unitless exhibit artwork, not dimensions, equations of motion, or flow predictions. */
import {defaults,densityCount,markerPace,type Illustration} from './investigation';
import {profileFraction} from './relationships';
export type XYZ=[number,number,number];
export type Mode='airflow'|'pressure'|'drag'|'boundary'|'separation'|'wake';
export interface Trace { points:XYZ[]; color:string; rate:number; }
const smooth=(v:number)=>{const p=Math.max(0,Math.min(1,v));return p*p*(3-2*p)};
const TAU=Math.PI*2;
export const wrap=(v:number)=>((v%1)+1)%1;
const line=(fn:(u:number)=>XYZ,color:string,rate=.15):Trace=>({points:Array.from({length:65},(_,i)=>fn(i/64)),color,rate});
/** Draw over a generic display envelope; the near-wall panel is an isolated diagram. */
export function traces(mode:Mode,low=false,settings:Illustration=defaults):Trace[]{
 const result:Trace[]=[];
 if(mode==='boundary'){
  for(let n=0;n<7;n++){const d=n/6;const pace=profileFraction(settings.boundary,d);result.push(line(u=>[1.15-3.4*u,.91+d*.72,.7],n===0?'#d9a764':n<3?'#4885bd':'#79d9e4',pace*.18));}
  return result;
 }
 if(mode==='drag'||mode==='pressure')return result;
 const rings=densityCount(settings.density,low), around=low?8:12;
 const separated=mode==='separation'&&settings.separation==='separated', disturbed=mode==='wake'&&settings.wake==='disturbed';
 for(let r=0;r<rings;r++)for(let j=0;j<around;j++){
  const a=TAU*(j+.5)/around, lane=.36+r*.43;
  // Presentation cutaway: leave an unobstructed window through the tracer artwork.
  if(Math.abs(Math.cos(a))<.35)continue;
  result.push(line(u=>{
   const x=6.1-13.3*u;
   // An illustrative displacement of dye tracks, not a solved field.
   const body=smooth((3.8-x)/2.1)*(1-smooth((-x-2.7)/2.5));
   const rear=smooth((-x-1.5)/2.2);
   const det=separated&&r===0?rear*.9:0;
   const wake=disturbed?rear*.25*Math.sin(x*3+a*2):0;
   const displayClearance=smooth((-.8-x)/.8)*(1-smooth((-x-2.95)/.85));
   const radius=Math.sqrt(lane*lane+body*1.25)+displayClearance*.53+det+wake;
   return [x,radius*Math.cos(a),radius*Math.sin(a)];
  },separated&&r===0?'#e0a56b':r===0?'#83e0ef':r===1?'#4ec3dc':'#397b9e',.12*markerPace(settings.pace)+r*.022));
 }
 if(disturbed||separated){
  for(let j=0;j<(low?5:10);j++){
   const a=j*TAU/10;
   result.push(line(u=>{const x=-3.25-3.9*u,angle=a+u*TAU*1.35,r=.4+.48*u+.12*Math.sin(u*TAU);return [x,r*Math.cos(angle),r*Math.sin(angle)]},'#d69a69',.08));
  }
 }
 return result;
}
export function sampleTrace(trace:Trace,u:number):XYZ{
 const v=wrap(u)*(trace.points.length-1),i=Math.floor(v),f=v-i,p=trace.points[i],q=trace.points[Math.min(i+1,trace.points.length-1)];
 return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,p[2]+(q[2]-p[2])*f];
}
