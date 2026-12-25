import {useEffect,useMemo} from 'react';
import {CanvasTexture,Color,Float32BufferAttribute,LatheGeometry,Vector2,Shape,ExtrudeGeometry,SRGBColorSpace,RepeatWrapping,CatmullRomCurve3,Vector3,BufferGeometry} from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {studioFinish} from '../../engine/models/studioFinish';

/** Fictional sealed display sculpture. All coordinates are artistic, unscaled
 * scene units. No internal components, build specifications or flight suitability. */
function livery(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;
 const c=canvas.getContext('2d')!;
 c.fillStyle='#e5e6e1';c.fillRect(0,0,1024,1024);
 // Graphic ceramic/metal-inspired surface, not actual construction material.
 c.fillStyle='#e9e9e3';c.fillRect(0,0,1024,255);
 c.fillStyle='#b4bfc3';c.fillRect(0,845,1024,179);
 c.fillStyle='#34444c';c.fillRect(0,755,1024,64);
 c.fillStyle='#789eac';c.fillRect(0,750,1024,4);
 c.fillStyle='#b8c2c3';c.fillRect(0,278,1024,2);c.fillRect(0,576,1024,2);c.fillRect(0,744,1024,2);c.fillRect(0,838,1024,2);
 // Fine painted seam pattern; no geometry intersections.
 for(let x=0;x<1024;x+=128){
  c.strokeStyle='rgba(56,77,83,.12)';c.beginPath();c.moveTo(x,282);c.lineTo(x,575);c.stroke();
  c.strokeStyle='rgba(56,77,83,.07)';c.beginPath();c.moveTo(x+64,580);c.lineTo(x+64,742);c.stroke();
 }
 for(const x of [96,352,608,864]){
  c.save();c.translate(x,665);c.rotate(-Math.PI/2);
  c.fillStyle='#233741';c.font='600 36px Arial';c.fillText('AEROLAB',0,0);
  c.font='15px Arial';c.fillStyle='#526870';c.fillText('FLIGHT STUDY',0,22);
  c.fillStyle='#568d9f';c.fillRect(0,31,68,4);c.restore();
  c.strokeStyle='#84969b';c.lineWidth=1.4;c.strokeRect(x-16,655,23,37);
  c.fillStyle='#546970';c.font='14px Arial';c.fillText('01',x+9,691);
 }
 // Deterministic, very subtle surface variation baked once.
 for(let i=0;i<6000;i++){const x=(i*173)%1024,y=(i*719)%1024;c.fillStyle=i%2?'rgba(255,255,255,.055)':'rgba(48,61,68,.025)';c.fillRect(x,y,1,1)}
 const t=new CanvasTexture(canvas);t.colorSpace=SRGBColorSpace;t.wrapS=RepeatWrapping;t.anisotropy=2;return t;
}
function shell(low:boolean){
 // Smooth artistic contour, not an engineering profile.
 const points=[new Vector3(0,-3.14,0),new Vector3(.48,-3.14,0),new Vector3(.62,-3.03,0),new Vector3(.69,-2.76,0),new Vector3(.70,-2.25,0),new Vector3(.70,-1.4,0),new Vector3(.70,-.3,0),new Vector3(.70,.8,0),new Vector3(.69,1.62,0),new Vector3(.61,2.09,0),new Vector3(.45,2.52,0),new Vector3(.25,2.88,0),new Vector3(.075,3.13,0),new Vector3(0,3.19,0)];
 const curve=new CatmullRomCurve3(points,false,'centripetal');
 const sampled=curve.getPoints(low?58:100).map(p=>new Vector2(Math.max(0,p.x),p.y));
 const g=new LatheGeometry(sampled,low?40:64);
 // Qualitative painted exhibit palette: amber high, neutral grey-teal,
 // blue low. These are authored colours, not pressure measurements.
 const position=g.attributes.position,colors:number[]=[];
 for(let i=0;i<position.count;i++){
  const y=position.getY(i),tip=Math.max(0,Math.min(1,(y-1.5)/1.6)),shoulder=Math.exp(-(((y-1.1)/.48)**2)),aft=Math.exp(-(((y+2.9)/.65)**2));
  const col=new Color('#8da9ab').lerp(new Color('#3274aa'),Math.min(.85,shoulder*.85+aft*.6)).lerp(new Color('#f5b265'),tip*tip);
  colors.push(col.r,col.g,col.b);
 }
 g.setAttribute('color',new Float32BufferAttribute(colors,3));return g;
}
function appendages(){
 // Curved exhibition fins and a closed decorative end cap: no engine internals.
 const shape=new Shape();shape.moveTo(.62,-1.88);shape.quadraticCurveTo(.94,-1.98,1.18,-2.33);shape.quadraticCurveTo(1.32,-2.56,1.32,-2.78);shape.lineTo(1.23,-2.88);shape.lineTo(.59,-2.94);shape.closePath();
 const part=new ExtrudeGeometry(shape,{depth:.065,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2,steps:1,curveSegments:10});
 part.translate(0,0,-.0325);
 const copies:BufferGeometry[]=[];for(let i=0;i<4;i++){const g=part.clone();g.rotateY(Math.PI/4+i*Math.PI/2);copies.push(g)}
 const g=mergeGeometries(copies)!;for(const c of copies)c.dispose();part.dispose();return g;
}
export function FlightVehicle({low,pressure}:{low:boolean;pressure:boolean}){
 const body=useMemo(()=>shell(low),[low]),fins=useMemo(appendages,[]),map=useMemo(livery,[]),finish=useMemo(()=>studioFinish(false),[]),overlay=useMemo(()=>studioFinish(true),[]);
 useEffect(()=>()=>body.dispose(),[body]);useEffect(()=>()=>{fins.dispose();map.dispose();finish.dispose();overlay.dispose()},[fins,map,finish,overlay]);
 return <group>
  <mesh geometry={body}>{pressure?<meshMatcapMaterial vertexColors matcap={overlay} toneMapped={false}/>:<meshMatcapMaterial map={map} matcap={finish}/>}</mesh>
  <mesh geometry={fins}><meshMatcapMaterial matcap={pressure?overlay:finish} color={pressure?'#78a3b5':'#7d959f'}/></mesh>
 </group>;
}
