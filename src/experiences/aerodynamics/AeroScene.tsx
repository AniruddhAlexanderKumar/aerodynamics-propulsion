
import {useMemo} from 'react';
import {Line} from '@react-three/drei';
import {Color, LatheGeometry, Vector2, Float32BufferAttribute} from 'three';
import {Rocket,profile} from '../../engine/models/Rocket';
import {Arrow,DotField,cyan,amber,white,type V} from '../../engine/rendering/primitives';
import {cycle,seed} from '../../engine/timeline/model';
function path(u:number,lane:number,a:number,detach=false):V {
 const x=4.1-8.2*u;
 const bulge=Math.exp(-Math.pow((x-.2)/1.8,4))*.86;
 const r=lane+bulge+(detach?Math.max(0,-x-1.3)*.56:0);
 return [x,r*Math.cos(a),r*Math.sin(a)];
}
function Streams({t,separation=false,boundary=false}:{t:number;separation?:boolean;boundary?:boolean}){
 const lanes=boundary?[.05,.15,.3,.55]:[.19,.65,1.15];
 const paths=lanes.flatMap((lane,i)=>Array.from({length:boundary?4:8},(_,j)=>({lane,a:j*Math.PI*2/(boundary?4:8),i,detach:separation&&i===0})));
 return <group>{paths.map((p,i)=><Line key={i} points={Array.from({length:65},(_,j)=>path(j/64,p.lane,p.a,p.detach))} color={p.detach?amber:cyan} transparent opacity={.32} lineWidth={1}/>)}
 <DotField positions={paths.flatMap(p=>Array.from({length:5},(_,j)=>path(cycle(j/5+t*(boundary?.04+p.i*.045:.12)),p.lane,p.a,p.detach)))} />
 </group>
}
function Pressure(){
 const geometry=useMemo(()=>{const g=new LatheGeometry(profile.map(([r,y])=>new Vector2(r+.025,y)),96);const a=g.attributes.position;const colors=[];for(let i=0;i<a.count;i++){const y=a.getY(i);const c=new Color('#376cae').lerp(new Color('#ffc16c'),Math.exp(-Math.pow((y-2.4)/.8,2)));colors.push(c.r,c.g,c.b)}g.setAttribute('color',new Float32BufferAttribute(colors,3));return g},[]);
 return <mesh geometry={geometry} rotation={[0,0,-Math.PI/2]}><meshStandardMaterial vertexColors roughness={.58} transparent opacity={.86}/></mesh>;
}
export function AeroScene({id,t,phase,visuals}:{id:string;t:number;phase:number;visuals:boolean}){
 return <><Rocket/>{visuals&&<group>
 {id==='airflow'&&<Streams t={t}/>}
 {id==='pressure'&&<Pressure/>}
 {id==='drag'&&<><Arrow from={[0,1.4,0]} to={[3.5,1.4,0]} color={white}/><Arrow from={[0,-1.4,0]} to={[-3.5,-1.4,0]} color={amber}/></>}
 {id==='boundary'&&<Streams t={t} boundary/>}
 {id==='separation'&&<Streams t={t} separation/>}
 {id==='wake'&&<><Streams t={t}/><DotField color={amber} positions={Array.from({length:230},(_,i)=>{const u=cycle(seed(i)+t*.15),a=seed(i+300)*Math.PI*2+t*.8;const r=(.15+.95*u)*seed(i+701);return [-2.3-2.25*u,Math.cos(a)*r,Math.sin(a)*r]})}/></>}
 {id==='density'&&<DotField positions={Array.from({length:Math.round(440-370*phase)},(_,i)=>{const x=4.1-8.2*cycle(seed(i)+t*.075);const a=seed(i+777)*Math.PI*2;const r=.95+seed(i+202)*1.75;return [x,r*Math.sin(a),r*Math.cos(a)]})} size={.055}/>}
 </group>}</>;
}
