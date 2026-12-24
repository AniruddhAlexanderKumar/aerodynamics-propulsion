import { useMemo } from 'react';
import * as THREE from 'three';
/** Original procedural fictional vehicle Asteria. Not a real rocket or imported third-party model. */
function Shell({pressure}:{pressure:boolean}) {
 const geometry=useMemo(()=>new THREE.LatheGeometry([[0.015,4.55],[0.11,4.39],[0.25,4.09],[0.43,3.6],[0.58,3.08],[0.62,2.6],[0.62,1.4],[0.62,0],[0.62,-1.9],[0.62,-2.85],[0.59,-3.24],[0.48,-3.45]].map(([x,y])=>new THREE.Vector2(x,y)),96),[]);
 const coloured=useMemo(()=>{
  const g=geometry.clone();const p=g.getAttribute('position');const values=new Float32Array(p.count*3);
  const low=new THREE.Color('#397dc8'),mid=new THREE.Color('#6bd3c7'),high=new THREE.Color('#f5a45e');
  for(let i=0;i<p.count;i++){const v=Math.max(0,Math.min(1,(p.getY(i)+3.45)/8));const color=v>0.64?mid.clone().lerp(high,(v-0.64)/0.36):low.clone().lerp(mid,v/0.64);values.set([color.r,color.g,color.b],i*3);}
  g.setAttribute('color',new THREE.BufferAttribute(values,3));return g;
 },[geometry]);
 return <mesh geometry={pressure?coloured:geometry} castShadow receiveShadow><meshPhysicalMaterial vertexColors={pressure} color={pressure?'#ffffff':'#e4e9ea'} metalness={0.56} roughness={0.28} clearcoat={0.48} clearcoatRoughness={0.22} /></mesh>;
}
function Fin({angle}:{angle:number}) {
 const geometry=useMemo(()=>{const s=new THREE.Shape();s.moveTo(0.53,-3.08);s.lineTo(1.64,-3.78);s.lineTo(1.85,-4.03);s.lineTo(0.62,-3.79);s.lineTo(0.52,-3.42);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:0.09,bevelEnabled:true,bevelSize:0.035,bevelThickness:0.025,bevelSegments:2});g.translate(0,0,-0.045);return g;},[]);
 return <mesh geometry={geometry} rotation={[0,angle,0]} castShadow><meshStandardMaterial color="#a4b0ba" metalness={0.74} roughness={0.32} /></mesh>;
}
export default function RocketModel({pressure=false}:{pressure?:boolean}) {
 return <group>
  <Shell pressure={pressure}/>
  <mesh position={[0,3.02,0]} castShadow><cylinderGeometry args={[0.635,0.635,0.065,96]}/><meshStandardMaterial color="#202b34" metalness={0.67} roughness={0.33}/></mesh>
  <mesh position={[0,0.9,0]}><cylinderGeometry args={[0.625,0.625,0.045,96]}/><meshStandardMaterial color="#b78a59" metalness={0.85} roughness={0.24}/></mesh>
  <mesh position={[0,-1.55,0]}><cylinderGeometry args={[0.628,0.628,0.045,96]}/><meshStandardMaterial color="#202a33" metalness={0.72} roughness={0.31}/></mesh>
  {[-2.8,-2.65,-2.5].map(y=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[0.628,0.628,0.013,96]}/><meshStandardMaterial color="#9ea8b1" metalness={0.82} roughness={0.26}/></mesh>)}
  {[0,1,2,3].map(i=><Fin key={i} angle={i*Math.PI/2}/>)}
  <mesh position={[0,-3.7,0]} castShadow><cylinderGeometry args={[0.29,0.49,0.83,64,1,true]}/><meshStandardMaterial color="#474e54" metalness={0.87} roughness={0.34} side={THREE.DoubleSide}/></mesh>
  <mesh position={[0,-4.11,0]}><torusGeometry args={[0.49,0.055,12,72]}/><meshStandardMaterial color="#c8ad7c" metalness={0.83} roughness={0.28}/></mesh>
  <mesh position={[0,-4.13,0]} rotation={[Math.PI/2,0,0]}><circleGeometry args={[0.41,64]}/><meshBasicMaterial color="#171b23" side={THREE.DoubleSide}/></mesh>
  {Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return <mesh key={i} position={[Math.sin(a)*0.63,-1.1,Math.cos(a)*0.63]} rotation={[0,a,0]}><boxGeometry args={[0.055,0.18,0.015]}/><meshStandardMaterial color="#56636f" metalness={0.8} roughness={0.35}/></mesh>;})}
  <mesh position={[0.02,1.9,0.622]}><boxGeometry args={[0.32,0.11,0.013]}/><meshStandardMaterial color="#263746" metalness={0.4} roughness={0.52}/></mesh>
 </group>;
}
