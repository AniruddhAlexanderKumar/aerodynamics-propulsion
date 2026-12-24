
import {useMemo} from 'react';
import {Vector3, Quaternion} from 'three';
import {Line} from '@react-three/drei';
export type V=[number,number,number];
export const cyan='#69d9ed', amber='#f3ad64', white='#e8eef5';
export function Arrow({from,to,color=cyan}:{from:V;to:V;color?:string}){
 const {mid,q,length}=useMemo(()=>{const a=new Vector3(...from),b=new Vector3(...to),d=b.clone().sub(a);return {mid:a.clone().lerp(b,.5),q:d.normalize(),length:a.distanceTo(b)}},[...from,...to]);
 const base=useMemo(()=>new Vector3(0,1,0),[]);
 return <group><Line points={[from,to]} color={color} lineWidth={2.5}/><mesh position={to} quaternion={new Quaternion().setFromUnitVectors(base,q)}><coneGeometry args={[.10,.25,16]}/><meshBasicMaterial color={color}/></mesh><mesh position={mid} visible={false}><sphereGeometry args={[length*.01]}/></mesh></group>;
}
export function DotField({positions,color=cyan,size=.047}:{positions:V[];color?:string;size?:number}){
 const data=useMemo(()=>new Float32Array(positions.flat()),[positions]);
 return <points frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[data,3]}/></bufferGeometry><pointsMaterial color={color} size={size} sizeAttenuation transparent opacity={.88} depthWrite={false}/></points>;
}
