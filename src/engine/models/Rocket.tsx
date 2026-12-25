
import {useMemo} from 'react';
import {Color,Float32BufferAttribute,LatheGeometry,Vector2,Shape,ExtrudeGeometry} from 'three';
/** Fictional sealed display sculpture. Coordinates are artistic scene units only. */
const contour=[[0,-3.02],[.48,-3.02],[.62,-2.96],[.75,-2.72],[.79,-2.37],[.79,-1.8],[.79,-1.2],[.79,-.6],[.79,0],[.79,.6],[.79,1.14],[.78,1.4],[.73,1.7],[.62,2.03],[.48,2.37],[.32,2.68],[.16,2.91],[.055,3.05],[0,3.12]];
const pressureColor=(y:number,style:string)=>{const high=Math.exp(-((y-3.06)**2)/.20),recovery=(style==='recovery'?.72:.15)*Math.exp(-((y+2.57)**2)/.6);return new Color('#285c9c').lerp(new Color('#60bac1'),recovery+.23).lerp(new Color('#f2a35d'),high)};
export function Rocket({pressure=false,low=false,pressureStyle='nose'}:{pressure?:boolean;low?:boolean;pressureStyle?:string}){
 const body=useMemo(()=>{const g=new LatheGeometry(contour.map(p=>new Vector2(...p as [number,number])),low?64:112);const p=g.attributes.position,art=[],heat=[];for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i));const ceramic=y>1.5||y< -2.4;const c=new Color(ceramic?'#c3c5bc':'#bbc7ce');if(y< -2.65)c.set('#566672');if(Math.abs(y-.98)<.065||Math.abs(y+1.79)<.06)c.set('#526573');if(y>-.55&&y<.35&&Math.cos(a)>.82)c.set('#7c939f');art.push(c.r,c.g,c.b);const h=pressureColor(y,pressureStyle);heat.push(h.r,h.g,h.b)}
 g.setAttribute('color',new Float32BufferAttribute(pressure?heat:art,3));return g},[pressure,low,pressureStyle]);
 const fin=useMemo(()=>{const s=new Shape();s.moveTo(.73,-1.38);s.lineTo(1.46,-2.04);s.lineTo(1.49,-2.68);s.lineTo(.64,-2.77);s.closePath();return new ExtrudeGeometry(s,{depth:.075,bevelEnabled:true,bevelSize:.045,bevelThickness:.035,bevelSegments:2,steps:1})},[]);
 return <group rotation={[0,0,-Math.PI/2]}>
 <mesh geometry={body}><meshStandardMaterial vertexColors metalness={pressure?.08:.42} roughness={pressure?.63:.31} envMapIntensity={.75}/></mesh>
 {[ -.98,.98,-1.79,1.4,-2.4].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[y===1.4?.779:.793,.009,5,low?48:80]}/><meshStandardMaterial color={pressure?'#5b899e':'#41505b'} roughness={.65} metalness={.4}/></mesh>)}
 {[Math.PI/4,Math.PI*3/4,Math.PI*5/4,Math.PI*7/4].map(a=><group rotation={[0,a,0]} key={a}><mesh geometry={fin} position={[0,0,-.0375]}><meshStandardMaterial color={pressure?'#4383a4':'#899aa6'} metalness={.43} roughness={.31}/></mesh></group>)}
 <mesh position={[0,-3.035,0]}><cylinderGeometry args={[.45,.45,.025,low?32:64]}/><meshStandardMaterial color={pressure?'#295a8a':'#36454e'} roughness={.58} metalness={.3}/></mesh>
 </group>;
}
