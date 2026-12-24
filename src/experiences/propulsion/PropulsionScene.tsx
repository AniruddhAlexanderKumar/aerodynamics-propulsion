
import {Line} from '@react-three/drei';
import {Arrow,DotField,cyan,amber,white,type V} from '../../engine/rendering/primitives';
import {cycle,seed} from '../../engine/timeline/model';
function Body({at,color=white,shape='sphere'}:{at:V;color?:string;shape?:'sphere'|'cube'}){
 return <mesh position={at} castShadow>{shape==='cube'?<boxGeometry args={[1.1,1.1,1.1]}/>:<icosahedronGeometry args={[.66,3]}/>}<meshStandardMaterial color={color} metalness={.35} roughness={.33}/></mesh>
}
function Sample({at,liquid,t}:{at:V;liquid:boolean;t:number}){
 return <group position={at}><mesh><sphereGeometry args={[.98,40,24]}/><meshPhysicalMaterial color="#7fabc2" transparent opacity={.12} roughness={.18} depthWrite={false}/></mesh>
 {liquid?<mesh position={[0,-.23,0]} rotation={[0,0,.12*Math.sin(t)]}><sphereGeometry args={[.72,40,24,0,Math.PI*2,Math.PI*.5,Math.PI*.5]}/><meshStandardMaterial color="#56a9de" metalness={.12} roughness={.18} side={2}/></mesh>:<mesh rotation={[.25,t*.3,.4]}><dodecahedronGeometry args={[.56,0]}/><meshStandardMaterial color="#d2bd9e" roughness={.44}/></mesh>}
 </group>;
}
export function PropulsionScene({id,t,visuals}:{id:string;t:number;phase:number;visuals:boolean}){
 const p=cycle(t*.12),offset=.8+1.5*p;
 const paired=id==='third'||id==='momentum';
 const stream=id==='thrust'||id==='massflow'||id==='velocity';
 return <group>
 {paired&&<><Body at={[-offset,0,0]}/><Body at={[offset,0,0]} color="#74bfd5"/>{visuals&&<><Arrow from={[-offset-.7,0,0]} to={[-offset-1.6,0,0]} color={amber}/><Arrow from={[offset+.7,0,0]} to={[offset+1.6,0,0]}/></>}</>}
 {stream&&<><Body at={[id==='thrust'?1+p:2,0,0]}/>{visuals&&<><DotField positions={Array.from({length:90},(_,i)=>{let u=cycle(seed(i)+t*(id==='velocity'?.24:.12));return [1-5*u,(seed(i+250)-.5)*(.4+u),(seed(i+701)-.5)*(.4+u)]})}/>{id==='massflow'?<mesh rotation={[0,Math.PI/2,0]}><planeGeometry args={[2.6,2.6]}/><meshBasicMaterial color={cyan} transparent opacity={.16} side={2} depthWrite={false}/></mesh>:<Arrow from={[0,1.4,0]} to={[id==='thrust'?3.6:-3.6,1.4,0]} color={id==='thrust'?white:cyan}/>}</>}</>}
 {id==='impulse'&&<><Body at={[-1.7,0,0]} color={amber}/><Body at={[1.7,0,0]} color="#65b5d5" shape="cube"/>{visuals&&<><Arrow from={[-2.5,1,0]} to={[-.8,1,0]} color={amber}/><Line points={[[.75,-1,0],[2.65,-1,0]]} color={cyan} lineWidth={2}/></>}</>}
 {(id==='chemical'||id==='electric')&&<><mesh rotation={[t*.16,t*.21,0]}><icosahedronGeometry args={[1.12,2]}/><meshStandardMaterial color={id==='chemical'?amber:cyan} emissive={id==='chemical'?'#652509':'#0d506c'} emissiveIntensity={.7} roughness={.38} metalness={.38}/></mesh>{visuals&&<>{[0,1,2].map((i)=><mesh key={i} rotation={[i*Math.PI/3,t*.15+i,Math.PI/2]}><torusGeometry args={[1.65+i*.25,.018,8,80]}/><meshBasicMaterial color={id==='chemical'?amber:cyan} transparent opacity={.55}/></mesh>)}<DotField color={id==='chemical'?amber:cyan} positions={Array.from({length:80},(_,i)=>{const a=seed(i)*Math.PI*2+t*.7,r=1.35+seed(i+300)*1.1;return [r*Math.cos(a),(seed(i+100)-.5)*2,r*Math.sin(a)]})}/></>}</>}
 {id==='solid'&&<Sample at={[0,0,0]} liquid={false} t={t}/>}
 {id==='liquid'&&<Sample at={[0,0,0]} liquid t={t}/>}
 {id==='hybrid'&&<><Sample at={[-1.45,0,0]} liquid={false} t={t}/><Sample at={[1.45,0,0]} liquid t={t}/></>}
 {visuals&&['solid','liquid','hybrid'].includes(id)&&<Line points={[[-2.8,-1.3,0],[2.8,-1.3,0]]} color={cyan} transparent opacity={.6} lineWidth={1}/>}
 </group>
}
