import {useEffect,useLayoutEffect,useMemo} from 'react';
import {studioFinish} from './studioFinish';
import {useThree} from '@react-three/fiber';
import {CanvasTexture,Color,Float32BufferAttribute,LatheGeometry,Vector2,Shape,ExtrudeGeometry,SRGBColorSpace,RepeatWrapping} from 'three';

/** A sealed fictional museum display. Coordinates are only artistic scene units.
 * The inherited outer silhouette is not a physical design or analysis input.
 */
const contour=[[0,-3.02],[.48,-3.02],[.62,-2.96],[.75,-2.72],[.79,-2.37],[.79,-1.8],[.79,-1.2],[.79,-.6],[.79,0],[.79,.6],[.79,1.14],[.78,1.4],[.73,1.7],[.62,2.03],[.48,2.37],[.32,2.68],[.16,2.91],[.055,3.05],[0,3.12]];
function finishTexture(film=false){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const ctx=canvas.getContext('2d')!;
 ctx.fillStyle=film?'#e5e7e4':'#e0e3e1';ctx.fillRect(0,0,1024,512);
 // Painted exhibition graphics, not structural or operational details.
 ctx.fillStyle=film?'#7f8b91':'#adb8bc';ctx.fillRect(0,407,1024,105);
 ctx.fillStyle=film?'#e9e9e3':'#f0eee7';ctx.fillRect(0,0,1024,174);
 ctx.fillStyle='#34454e';ctx.fillRect(0,387,1024,18);
 ctx.fillStyle=film?'#799aa3':'#b8733f';ctx.fillRect(0,381,1024,5);
 ctx.fillStyle=film?'#9ba5a7':'#68777c';ctx.fillRect(0,175,1024,3);
 ctx.fillStyle=film?'#b8c2c3':'#bcc7c9';ctx.fillRect(0,289,1024,2);
 ctx.strokeStyle=film?'rgba(30,47,57,.07)':'rgba(30,47,57,.19)';ctx.lineWidth=1;
 for(let x=0;x<1024;x+=128){ctx.beginPath();ctx.moveTo(x,181);ctx.lineTo(x,380);ctx.stroke();}
 for(const x of [112,624]){
  ctx.save();ctx.translate(x,348);ctx.rotate(-Math.PI/2);
  ctx.fillStyle='#293c45';ctx.font=film?'bold 18px Arial':'bold 22px Arial';ctx.fillText('AEROLAB',0,0);
  ctx.fillStyle='#4c6068';ctx.font='12px Arial';ctx.fillText(film?'FLIGHT STUDY 01':'DISPLAY 05',0,18);
  ctx.fillStyle=film?'#668e9a':'#bb7641';ctx.fillRect(0,25,42,3);ctx.restore();
 }
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.wrapS=RepeatWrapping;texture.anisotropy=4;return texture;
}
const pressureColor=(y:number,style:string)=>{
 const high=Math.exp(-((y-3.06)**2)/.20),recovery=(style==='recovery'?.72:.15)*Math.exp(-((y+2.57)**2)/.6);
 return new Color('#285c9c').lerp(new Color('#60bac1'),recovery+.23).lerp(new Color('#f2a35d'),high);
};
export function Rocket({pressure=false,low=false,pressureStyle='nose',film=false}:{pressure?:boolean;low?:boolean;pressureStyle?:string;film?:boolean}){
 const texture=useMemo(()=>finishTexture(film),[film]);useEffect(()=>()=>texture.dispose(),[texture]);
 const matcap=useMemo(()=>studioFinish(pressure),[pressure]);useEffect(()=>()=>matcap.dispose(),[matcap]);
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
   {pressure?<meshMatcapMaterial key={`overlay-${pressureStyle}`} vertexColors matcap={matcap} toneMapped={false}/>:film?<meshStandardMaterial key="film" map={texture} roughness={.39} metalness={.18}/>:<meshMatcapMaterial key="finish" map={texture} matcap={matcap}/>}
  </mesh>
  {(!film?[-1.79,.98,-2.4]:[]).map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.793,.009,4,low?32:56]}/>{film&&!pressure?<meshStandardMaterial color="#849297" metalness={.5} roughness={.35}/>:<meshMatcapMaterial matcap={matcap} color={pressure?'#5b899e':'#48585d'}/>}</mesh>)}
  {[Math.PI/4,Math.PI*3/4,Math.PI*5/4,Math.PI*7/4].map(a=><group rotation={[0,a,0]} key={a}><mesh geometry={fin} position={[0,0,-.0375]}>{film&&!pressure?<meshStandardMaterial color="#a8b5bc" metalness={.4} roughness={.43}/>:<meshMatcapMaterial matcap={matcap} color={pressure?'#4383a4':'#acbcc2'}/>}</mesh></group>)}
  <mesh position={[0,-3.035,0]}><cylinderGeometry args={[.45,.45,.025,low?24:40]}/><meshMatcapMaterial matcap={matcap} color={pressure?'#295a8a':'#3e4e54'}/></mesh>
 </group>;
}
