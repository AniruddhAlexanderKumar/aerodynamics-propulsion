/** Scripted screen-time and art coordinates only. No physical trajectory, telemetry or flight model. */
export const END=40;
export const chapters=[
 {at:0,title:'Pre-launch'},
 {at:5,title:'Liftoff'},
 {at:12,title:'Atmospheric ascent'},
 {at:32,title:'Upper atmosphere'}
] as const;
const nasa='https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/';
export const cues=[
 {at:0,id:'ready',title:'Before liftoff',text:'Before liftoff, the rocket is stationary relative to the surrounding air. Its aerodynamic geometry determines how it will interact with the atmosphere during ascent.',source:nasa},
 {at:5,id:'lift',title:'Relative motion',text:'As the fictional display rises, relative airflow points from nose toward tail. Dynamic pressure increases with relative speed when density stays the same.',source:nasa+'dynamic-pressure/'},
 {at:12,id:'airflow',title:'Airflow',text:'Cyan tracks illustrate the direction of air relative to the rising body. These are drawn paths, not computed streamlines.',source:nasa},
 {at:15,id:'pressure',title:'Pressure distribution',text:'Air slowing near a stagnation region can have higher static pressure. Blue and amber mark illustrative lower and higher pressure, not measured contours.',source:nasa+'dynamic-pressure/'},
 {at:18,id:'drag',title:'Aerodynamic drag',text:'Drag opposes relative motion. Its magnitude depends on air density, relative velocity, reference area and drag coefficient. The arrow indicates direction only.',source:nasa+'drag-equation/'},
 {at:21,id:'boundary',title:'Boundary layer',text:'In the enlarged teaching sketch, air slows near the surface. Viscosity gives rise to the no-slip condition and a near-wall velocity gradient.',source:nasa+'boundary-layer/'},
 {at:25,id:'separation',title:'Flow separation',text:'Flow can detach under an adverse pressure gradient. The amber tracks illustrate detachment, not a predicted separation point.',source:nasa+'boundary-layer/'},
 {at:28,id:'wake',title:'Wake formation',text:'The wake is the disturbed region downstream of a moving body. The spirals illustrate possible motion, not calculated vortices.',source:nasa+'what-is-drag/'},
 {at:32,id:'upper',title:'A thinner atmosphere',text:'Dynamic pressure follows q = ½ρv². Lower density reduces dynamic pressure at the same relative speed; aerodynamic influence fades rather than instantly disappearing.',source:nasa+'dynamic-pressure/'}
] as const;
export type CueId=typeof cues[number]['id'];
export const clamp=(v:number,min=0,max=1)=>Math.min(max,Math.max(min,v));
const ease=(v:number)=>{const p=clamp(v);return p*p*(3-2*p)};
function indexAt<T extends {at:number}>(list:readonly T[],t:number){let result=0;for(let i=1;i<list.length;i++)if(list[i].at<=t)result=i;return result}
export function sampleFlight(time:number){
 const t=clamp(Number.isFinite(time)?time:0,0,END);
 const stage=indexAt(chapters,t),cue=indexAt(cues,t);
 // The apparent rise and backdrop dissolve are storyboard keys, not kinematic equations.
 const rise=9*ease((t-5)/7)+13*ease((t-12)/20)+12*ease((t-32)/8);
 const upper=ease((t-30)/8);
 return {time:t,stage,cue,rise,upper,sky:ease((t-7)/25),air:t<5?0:ease((t-5)/2)*(1-.82*upper),light:t<5?0:ease((t-5)/.7)*(1-ease((t-8)/3)),cameraScale:1+.45*upper};
}
export const formatTime=(time:number)=>'00:'+Math.floor(time).toString().padStart(2,'0');
