
import {useMemo} from 'react';
import {Vector2} from 'three';
export const profile=[[0,-2.2],[.51,-2.2],[.61,-2.07],[.61,.95],[.59,1.25],[.52,1.58],[.39,1.92],[.24,2.24],[.08,2.53],[0,2.65]];
export function Rocket(){
 const points=useMemo(()=>profile.map(([x,y])=>new Vector2(x,y)),[]);
 return <group rotation={[0,0,-Math.PI/2]}>
 <mesh castShadow receiveShadow><latheGeometry args={[points,96]}/><meshStandardMaterial color="#e1e6ec" roughness={.3} metalness={.56}/></mesh>
 {[ -1.92,-1.72,-.75,.85,1.1].map((y,i)=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[i===4?.598:.612,.018,8,96]}/><meshStandardMaterial color={i===2?'#aab6c2':'#34434d'} metalness={.72} roughness={.32}/></mesh>)}
 {Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return <mesh key={i} position={[Math.cos(a)*.612,-1.56,Math.sin(a)*.612]} rotation={[0,-a,0]}><boxGeometry args={[.018,.16,.06]}/><meshStandardMaterial color="#566775" metalness={.7} roughness={.4}/></mesh>})}
 {[0,Math.PI/2,Math.PI,Math.PI*1.5].map(a=><group rotation={[0,a,0]} key={a}><mesh position={[.64,-1.54,0]} rotation={[0,0,-.45]} castShadow><boxGeometry args={[.28,.78,.065]}/><meshStandardMaterial color="#a7b4c0" metalness={.6} roughness={.33}/></mesh></group>)}
 <mesh position={[0,-2.21,0]}><cylinderGeometry args={[.47,.47,.06,64]}/><meshStandardMaterial color="#26323a" metalness={.45} roughness={.5}/></mesh>
 </group>;
}
