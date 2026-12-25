import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {BufferAttribute,BufferGeometry,Color,DynamicDrawUsage,Float32BufferAttribute,Group,LineBasicMaterial,PointsMaterial} from 'three';
import {sampleFlight,type CueId} from './story';
import {useFlight} from './state';
type Point=[number,number,number];
type Stroke={points:Point[];color:string;pace:number};
const cyan='#81d9eb',warm='#f5b56e',blue='#478dce';
const frame=()=>sampleFlight(useFlight.getState().time);
const smooth=(v:number)=>{const p=Math.max(0,Math.min(1,v));return p*p*(3-2*p)};
const stroke=(fn:(t:number)=>Point,color:string,pace=.22):Stroke=>({points:Array.from({length:48},(_,i)=>fn(i/47)),color,pace});
/** Media artwork on a generic display silhouette; never computed streamlines. */
function strokes(id:CueId,low:boolean):Stroke[]{
 const output:Stroke[]=[];
 if(id==='wake'){
  for(let i=0;i<(low?4:7);i++){const a=i*Math.PI*2/(low?4:7);output.push(stroke(t=>{const r=.25+.52*t,theta=a+t*5.4;return [r*Math.cos(theta),-3.27-2.15*t,r*Math.sin(theta)]},i%2?cyan:blue,.13))}
  return output;
 }
 const count=low?4:8;
 for(let i=0;i<count;i++){
  const a=(i+.5)*Math.PI*2/count;
  output.push(stroke(t=>{const y=4.55-8.8*t,flank=smooth((3.45-y)/1.8)*(1-smooth((-y-2.5)/1.7)),r=.68+.48*flank+.4*smooth((-y-1.3)/1.2)*(1-smooth((-y-3.0)/1.1));return [r*Math.cos(a),y,r*Math.sin(a)]},cyan,.24));
 }
 if(id==='separation'){
  for(let i=0;i<(low?3:5);i++){const a=(i+.2)*Math.PI*2/(low?3:5);output.push(stroke(t=>{const r=.83+.8*smooth(t)+.08*Math.sin(t*5),y=-1.5-3.6*t;return [r*Math.cos(a),y,r*Math.sin(a)]},warm,.16))}
 }
 return output;
}
function geometry(paths:Stroke[]){
 const positions:number[]=[],colors:number[]=[];
 for(const p of paths){const color=new Color(p.color);for(let i=1;i<p.points.length;i++)for(const q of [p.points[i-1],p.points[i]]){positions.push(...q);colors.push(color.r,color.g,color.b)}}
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(positions,3));g.setAttribute('color',new Float32BufferAttribute(colors,3));return g;
}
function FlowArt({id,low}:{id:CueId;low:boolean}){
 const paths=useMemo(()=>strokes(id,low),[id,low]),line=useMemo(()=>geometry(paths),[paths]);
 const dots=useMemo(()=>{const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(paths.length*3),3).setUsage(DynamicDrawUsage));return g},[paths]);
 const lineMat=useRef<LineBasicMaterial>(null),pointMat=useRef<PointsMaterial>(null);
 useEffect(()=>()=>{line.dispose();dots.dispose()},[line,dots]);
 useFrame(()=>{const s=frame(),p=dots.attributes.position as BufferAttribute;for(let i=0;i<paths.length;i++){const flow=paths[i],t=(s.time*flow.pace+i*.113)%1,pos=t*(flow.points.length-1),j=Math.floor(pos),f=pos-j,a=flow.points[j],b=flow.points[Math.min(j+1,flow.points.length-1)];p.setXYZ(i,a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f)}p.needsUpdate=true;if(lineMat.current)lineMat.current.opacity=s.air*(id==='wake'?.9:.72);if(pointMat.current)pointMat.current.opacity=s.air*.95});
 return <group><lineSegments geometry={line}><lineBasicMaterial ref={lineMat} vertexColors transparent opacity={0} depthWrite={false} toneMapped={false}/></lineSegments><points geometry={dots} frustumCulled={false}><pointsMaterial ref={pointMat} color="#e1f6fc" size={.075} transparent opacity={0} depthWrite={false}/></points></group>
}
function DiagramArrow({position,length,color=warm}:{position:Point;length:number;color?:string}){
 return <group position={position}><mesh position={[0,-length/2,0]}><cylinderGeometry args={[.025,.025,length,6]}/><meshBasicMaterial color={color}/></mesh><mesh position={[0,-length-.13,0]} rotation={[Math.PI,0,0]}><coneGeometry args={[.10,.26,10]}/><meshBasicMaterial color={color}/></mesh></group>
}
function Boundary(){
 return <group position={[1.15,-.1,.7]}><mesh position={[0,.2,0]}><planeGeometry args={[.045,2.25]}/><meshBasicMaterial color={warm}/></mesh>{[.17,.39,.61,.83].map((x,i)=><DiagramArrow key={x} position={[x,1.25,0]} length={.19+i*.38} color={cyan}/>)}</group>
}
export function FlightDiagrams({id,low}:{id:CueId;low:boolean}){
 const r=useRef<Group>(null);
 useFrame(()=>{if(r.current)r.current.visible=frame().air>.008||id==='drag'||id==='boundary'});
 return <group ref={r}>
 {['lift','airflow','separation','wake','upper'].includes(id)&&<FlowArt id={id} low={low}/>}
 {(id==='lift'||id==='drag')&&<DiagramArrow position={[1.95,1.5,.45]} length={2.6}/>}
 {id==='boundary'&&<Boundary/>}
 </group>;
}
