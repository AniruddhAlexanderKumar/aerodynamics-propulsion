
import {useMemo,useRef,useEffect} from 'react';
import {useShallow} from 'zustand/react/shallow';
import {useFrame} from '@react-three/fiber';
import {BufferGeometry,Float32BufferAttribute,Color,BufferAttribute,DynamicDrawUsage} from 'three';
import {Rocket} from '../../engine/models/Rocket';
import {Arrow} from '../../engine/rendering/primitives';
import {useReplay} from '../../stores/replay';
import {sample,CHAPTER_SECONDS} from '../../engine/timeline/model';
import {exhibits} from '../../content/exhibits';
import {traces,wrap,type Mode} from './displayPaths';
import {profileFraction} from './relationships';
import {useInvestigation,selected,type Illustration} from './investigation';
function TraceField({mode,low,settings}:{mode:Mode;low:boolean;settings:Illustration}){
 const paths=useMemo(()=>traces(mode,low,settings),[mode,low,settings.density,settings.pace,settings.boundary,settings.separation,settings.wake]);
 const lineGeometry=useMemo(()=>{const positions:number[]=[],colors:number[]=[];for(const trace of paths){const c=new Color(trace.color).lerp(new Color("#171e23"),mode==='boundary'?.08:.39);for(let i=1;i<trace.points.length;i++){positions.push(...trace.points[i-1],...trace.points[i]);colors.push(c.r,c.g,c.b,c.r,c.g,c.b)}}const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(positions,3));g.setAttribute('color',new Float32BufferAttribute(colors,3));return g},[paths,mode]);
 const markers=low?3:6;
 const count=paths.length*markers;
 const geometry=useMemo(()=>{const g=new BufferGeometry();const attr=new BufferAttribute(new Float32Array(count*3),3).setUsage(DynamicDrawUsage);g.setAttribute('position',attr);const colors=new Float32Array(count*3);let i=0;for(const p of paths){const c=new Color(p.color).lerp(new Color('#e4f6fb'),.3);for(let j=0;j<markers;j++){colors.set([c.r,c.g,c.b],i*3);i++}}g.setAttribute('color',new BufferAttribute(colors,3));return g},[paths,count,markers]);
 const previous=useRef<number>(-1);
 function update(t:number){let i=0;const attr=geometry.getAttribute('position') as BufferAttribute;const a=attr.array as Float32Array;for(const p of paths)for(let j=0;j<markers;j++){const v=wrap(j/markers+t*p.rate)*(p.points.length-1),n=Math.floor(v),f=v-n,from=p.points[n],to=p.points[Math.min(n+1,p.points.length-1)];for(let k=0;k<3;k++)a[i*3+k]=from[k]+(to[k]-from[k])*f;i++}attr.needsUpdate=true;}
 useEffect(()=>{previous.current=-1;update(sample(useReplay.getState().time,exhibits.aerodynamics.length).local);return()=>{geometry.dispose();lineGeometry.dispose()}},[geometry,lineGeometry]);
 useFrame(()=>{const time=useReplay.getState().time,t=time>=CHAPTER_SECONDS*exhibits.aerodynamics.length?CHAPTER_SECONDS:time%CHAPTER_SECONDS;if(settings.tracers&&t!==previous.current){update(t);previous.current=t}});
 return <><lineSegments geometry={lineGeometry} visible={settings.lines}><lineBasicMaterial vertexColors depthWrite={false} toneMapped={false}/></lineSegments><points geometry={geometry} frustumCulled={false} visible={settings.tracers}><pointsMaterial vertexColors size={low?.042:.045} depthWrite={false} toneMapped={false}/></points></>;
}
function BoundaryPanel({profile}:{profile:Illustration['boundary']}){return <group><mesh position={[-.55,.91,.7]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[3.4,.45]}/><meshBasicMaterial color="#627581" transparent opacity={.3} side={2} depthWrite={false}/></mesh>{Array.from({length:5},(_,n)=>{const i=n+1;return <Arrow key={i} from={[1.5,.99+i*.13,.7]} to={[1.5-profileFraction(profile,i/5)*.72,.99+i*.13,.7]} color={i<2?'#e0a56b':'#72d3e6'}/>})}</group>}
export function AeroScene({id,visuals,low=false}:{id:string;visuals:boolean;low?:boolean}){
 const mode=id as Mode;
 const settings=useInvestigation(useShallow(s=>({...selected(s,mode),exampleMotion:'reference' as const,exampleDensity:'reference' as const})));
 return <><Rocket pressure={visuals&&mode==='pressure'} low={low} pressureStyle={settings.pressure}/>{visuals&&<>
 {['airflow','boundary','separation','wake'].includes(mode)&&<TraceField key={mode+low} mode={mode} low={low} settings={settings}/>}
 {mode==='drag'&&<><Arrow from={[5.1,1.75,0]} to={[2.6,1.75,0]} color="#7bd6e5"/>{settings.drag==='resultant'?<Arrow from={[.6,1.75,0]} to={[-2.5,1.75,0]} color="#edb275"/>:<><Arrow from={[2.5,1.36,0]} to={[.8,1.36,0]} color="#edb275"/><Arrow from={[.8,-1.67,.5]} to={[-.25,-1.67,.5]} color="#edb275"/><Arrow from={[-.45,-1.67,.5]} to={[-1.5,-1.67,.5]} color="#edb275"/></>}</>}
 {mode==='boundary'&&<BoundaryPanel profile={settings.boundary}/>}
 </>}</>;
}
