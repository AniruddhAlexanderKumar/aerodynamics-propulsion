import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { flightAt, tracerAt, type Mode } from '../lib/flight';
function FlowLines({time,strength,separation=false}:{time:number;strength:number;separation?:boolean}) {
 const paths=useMemo(()=>Array.from({length:28},(_,i)=>{const a=i/28*Math.PI*2,r=0.94+(i%4)*0.19;return Array.from({length:46},(_,j)=>{const y=6.6-j*0.28;const bow=0.46*Math.exp(-Math.pow((y-2.8)/1.8,2));const detach=separation&&y<-2.1?0.6*Math.min(1,(-y-2.1)/2):0;const radial=r+bow+detach;return [Math.cos(a)*radial,y,Math.sin(a)*radial] as [number,number,number];});}),[separation]);
 return <group>{paths.map((path,i)=><Line key={i} points={path} color={separation?'#efb87d':'#74d8e3'} transparent opacity={0.45*strength} lineWidth={1}/>)}
 {Array.from({length:100},(_,i)=>{const p=paths[i%paths.length][Math.floor(tracerAt(i,time,1.2)*45)];return <mesh key={i} position={p}><sphereGeometry args={[0.037,5,5]}/><meshBasicMaterial color={separation?'#ffc28b':'#9bf0f1'} transparent opacity={strength*0.87} depthWrite={false}/></mesh>;})}</group>;
}
function Wake({time,strength}:{time:number;strength:number}) {
 return <group>{Array.from({length:10},(_,i)=><mesh key={i} position={[Math.sin(time*0.5+i*0.7)*0.06,-4.65-i*0.56,0]} rotation={[Math.PI/2,0,time*0.12+i*0.15]}><torusGeometry args={[0.47+i*0.13,0.018,7,64]}/><meshBasicMaterial color="#96b9d3" transparent opacity={strength*(0.32-i*0.018)} depthWrite={false}/></mesh>)}
 {Array.from({length:60},(_,i)=>{const phase=tracerAt(i,time,0.74),a=i*2.399+time*0.13,r=0.26+0.75*phase;return <mesh key={i} position={[Math.cos(a)*r,-4.5-phase*5.4,Math.sin(a)*r]}><sphereGeometry args={[0.036,5,5]}/><meshBasicMaterial color="#b3d1e2" transparent opacity={strength*0.67} depthWrite={false}/></mesh>;})}</group>;
}
function Drag({strength}:{strength:number}) {return <group position={[1.25,0.4,0]}><mesh position={[0,-1.4*strength,0]}><cylinderGeometry args={[0.033,0.033,2.8*strength,12]}/><meshBasicMaterial color="#f5a77a"/></mesh><mesh position={[0,-2.8*strength,0]} rotation={[Math.PI,0,0]}><coneGeometry args={[0.18,0.42,20]}/><meshBasicMaterial color="#f5a77a"/></mesh></group>;}
function Density({time,strength}:{time:number;strength:number}) {
 const fraction=flightAt(time).atmosphere;
 const points=useMemo(()=>Array.from({length:260},(_,i)=>{const a=i*2.399963,r=1.4+(i%19)/19*5;return [Math.cos(a)*r,((i*71)%191)/191*13-6.5,Math.sin(a)*r] as [number,number,number];}),[]);
 return <group>{points.map((p,i)=>i/points.length<fraction?<mesh key={i} position={p}><sphereGeometry args={[0.018+(i%3)*0.011,5,5]}/><meshBasicMaterial color="#a1def1" transparent opacity={strength*0.55} depthWrite={false}/></mesh>:null)}</group>;
}
export default function Visuals({mode,time}:{mode:Mode;time:number}) {
 const strength=flightAt(time).visualStrength;
 if(strength<=0.004)return null;
 if(mode==='airflow')return <FlowLines time={time} strength={strength}/>;
 if(mode==='separation')return <FlowLines time={time} strength={strength} separation/>;
 if(mode==='drag')return <Drag strength={strength}/>;
 if(mode==='wake')return <Wake time={time} strength={strength}/>;
 if(mode==='density')return <Density time={time} strength={strength}/>;
 return null;
}
