import {useEffect,useLayoutEffect,useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {CanvasTexture,Color,Float32BufferAttribute,LatheGeometry,Vector2,Shape,ExtrudeGeometry,SRGBColorSpace,RepeatWrapping} from 'three';

/** A sealed fictional museum display. Coordinates are only artistic scene units.
 * The inherited outer silhouette is not a physical design or analysis input.
 */
const contour=[[0,-3.02],[.48,-3.02],[.62,-2.96],[.75,-2.72],[.79,-2.37],[.79,-1.8],[.79,-1.2],[.79,-.6],[.79,0],[.79,.6],[.79,1.14],[.78,1.4],[.73,1.7],[.62,2.03],[.48,2.37],[.32,2.68],[.16,2.91],[.055,3.05],[0,3.12]];
function finishTexture(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const ctx=canvas.getContext('2d')!;
 ctx.fillStyle='#cbd0ce';ctx.fillRect(0,0,1024,512);
 // Original painted exhibit livery. No external artwork or operational details.
 ctx.fillStyle='#8f9ca0';ctx.fillRect(0,405,1024,107);
 ctx.fillStyle='#e0dfd3';ctx.fillRect(0,0,1024,174);
 ctx.fillStyle='#394a51';ctx.fillRect(0,388,1024,12);
 ctx.fillStyle='#526166';ctx.fillRect(0,175,1024,5);
 ctx.fillStyle='#a9b5b7';ctx.fillRect(0,289,1024,5);
 ctx.strokeStyle='rgba(38,53,60,.20)';ctx.lineWidth=1;
 for(let x=0;x<1024;x+=128){ctx.beginPath();ctx.moveTo(x,183);ctx.lineTo(x,386);ctx.stroke();}
 for(const x of [128,640]){
  ctx.fillStyle='#263a43';ctx.fillRect(x,222,230,39);
  ctx.fillStyle='#e8e9df';ctx.font='bold 25px Arial';ctx.fillText('AEROLAB',x+12,250);
  ctx.fillStyle='#344952';ctx.font='12px Arial';ctx.fillText('DISPLAY  /  AL–04',x+12,278);
  ctx.fillStyle='#bc783c';ctx.fillRect(x,285,66,4);
 }
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.wrapS=RepeatWrapping;texture.anisotropy=4;return texture;
}
const pressureColor=(y:number,style:string)=>{
 const high=Math.exp(-((y-3.06)**2)/.20),recovery=(style==='recovery'?.72:.15)*Math.exp(-((y+2.57)**2)/.6);
 return new Color('#285c9c').lerp(new Color('#60bac1'),recovery+.23).lerp(new Color('#f2a35d'),high);
};
export function Rocket({pressure=false,low=false,pressureStyle='nose'}:{pressure?:boolean;low?:boolean;pressureStyle?:string}){
 const texture=useMemo(finishTexture,[]);useEffect(()=>()=>texture.dispose(),[texture]);
 const invalidate=useThree(s=>s.invalidate);
 const body=useMemo(()=>{const geo=new LatheGeometry(contour.map(p=>new Vector2(...p as [number,number])),low?48:80);geo.setAttribute('color',new Float32BufferAttribute(new Float32Array(geo.attributes.position.count*3),3));return geo},[low]);
 useEffect(()=>()=>body.dispose(),[body]);
 useLayoutEffect(()=>{if(!pressure)return;const positions=body.attributes.position,attribute=body.attributes.color,colors=attribute.array as Float32Array;
  for(let i=0;i<positions.count;i++){const c=pressureColor(positions.getY(i),pressureStyle);colors.set([c.r,c.g,c.b],i*3)}
  attribute.needsUpdate=true;invalidate();
 },[body,pressure,pressureStyle,invalidate]);
 const fin=useMemo(()=>{const s=new Shape();s.moveTo(.73,-1.38);s.lineTo(1.46,-2.04);s.lineTo(1.49,-2.68);s.lineTo(.64,-2.77);s.closePath();return new ExtrudeGeometry(s,{depth:.075,bevelEnabled:true,bevelSize:.045,bevelThickness:.035,bevelSegments:2,steps:1})},[]);
 useEffect(()=>()=>fin.dispose(),[fin]);
 return <group rotation={[0,0,-Math.PI/2]}>
  <mesh geometry={body}>
   {pressure?<meshStandardMaterial key={`overlay-${pressureStyle}`} vertexColors metalness={.04} roughness={.7}/>:<meshStandardMaterial key="finish" map={texture} color="#f3f2ed" metalness={.38} roughness={.34} envMapIntensity={.85}/>}
  </mesh>
  {[-1.79,.98,-2.4].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.793,.009,4,low?32:56]}/><meshStandardMaterial color={pressure?'#5b899e':'#48585d'} roughness={.64} metalness={.4}/></mesh>)}
  {[Math.PI/4,Math.PI*3/4,Math.PI*5/4,Math.PI*7/4].map(a=><group rotation={[0,a,0]} key={a}><mesh geometry={fin} position={[0,0,-.0375]}><meshStandardMaterial color={pressure?'#4383a4':'#8a9ca2'} metalness={.44} roughness={.34}/></mesh></group>)}
  <mesh position={[0,-3.035,0]}><cylinderGeometry args={[.45,.45,.025,low?24:40]}/><meshStandardMaterial color={pressure?'#295a8a':'#3e4e54'} roughness={.62} metalness={.25}/></mesh>
 </group>;
}
