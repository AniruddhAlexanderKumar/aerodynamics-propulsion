import {Component,useEffect,useLayoutEffect,useMemo,useRef,type ReactNode} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import type {OrbitControls as OrbitControlsImpl} from 'three-stdlib';
import {BackSide,BufferAttribute,BufferGeometry,CanvasTexture,Color,DoubleSide,DynamicDrawUsage,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial,ShaderMaterial,SRGBColorSpace,Vector3} from 'three';
import {Rocket} from '../../engine/models/Rocket';
import {Arrow} from '../../engine/rendering/primitives';
import {traces,wrap,type Mode} from '../aerodynamics/displayPaths';
import {defaults} from '../aerodynamics/investigation';
import {sampleFlight,cues,type CueId} from './story';
import {useFlight} from './state';
class Guard extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<div className="scene-error" role="alert">3D rendering is unavailable. Enable WebGL to view the flight film.</div>:this.props.children}
}
function Invalidate(){
 const invalidate=useThree(s=>s.invalidate);
 useEffect(()=>useFlight.subscribe(()=>invalidate()),[invalidate]);return null;
}
const frame=()=>sampleFlight(useFlight.getState().time);
function Sky(){
 const material=useRef<ShaderMaterial>(null);
 const uniforms=useMemo(()=>({blend:{value:0},upper:{value:0}}),[]);
 useFrame(()=>{const s=frame();if(material.current){material.current.uniforms.blend.value=s.sky;material.current.uniforms.upper.value=s.upper}});
 return <mesh frustumCulled={false}><sphereGeometry args={[95,24,16]}/><shaderMaterial ref={material} side={BackSide} depthWrite={false} uniforms={uniforms}
 vertexShader={'varying vec3 vDir; void main(){vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'}
 fragmentShader={'varying vec3 vDir; uniform float blend; uniform float upper; void main(){vec3 d=normalize(vDir); float h=clamp(d.y*1.3+.27,0.,1.); vec3 horizon=mix(vec3(.46,.60,.69),vec3(.07,.17,.31),blend); vec3 zenith=mix(vec3(.10,.21,.35),vec3(.009,.018,.045),blend); vec3 c=mix(horizon,zenith,h); c=mix(c,vec3(.012,.025,.055),upper*.75); float sun=pow(max(0.,dot(d,normalize(vec3(-.6,.42,-.7)))),22.); c+=sun*vec3(.20,.14,.075)*(1.-upper); gl_FragColor=vec4(c,1.);}'}/></mesh>;
}
/** Soft cloud illustration painted from original deterministic strokes, not weather data. */
function cloudTexture(){
 const c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d')!;
 for(let i=0;i<22;i++){const x=35+(i*73%186),y=35+(i*29%57),r=16+(i*13%24);const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(236,244,248,.45)');g.addColorStop(.45,'rgba(216,231,239,.29)');g.addColorStop(1,'rgba(207,225,238,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
 const tex=new CanvasTexture(c);tex.colorSpace=SRGBColorSpace;return tex;
}
function Clouds({low}:{low:boolean}){
 const texture=useMemo(cloudTexture,[]),group=useRef<Group>(null);useEffect(()=>()=>texture.dispose(),[texture]);
 useFrame(()=>{if(group.current){const s=frame();group.current.visible=s.upper<.93;group.current.children.forEach(child=>{const m=(child as Mesh).material as MeshBasicMaterial;m.opacity=(1-s.upper)*.73})}});
 return <group ref={group}>{Array.from({length:low?7:13},(_,i)=><mesh key={i} position={[(i%4-1.5)*10,2+Math.floor(i/4)*6+(i%2)*1.2,-12-(i%3)*4]} scale={[14+(i%3)*4,5+(i%2)*2,1]} rotation={[0,0,(i%3-1)*.09]}><planeGeometry/><meshBasicMaterial map={texture} transparent opacity={.7} depthWrite={false} toneMapped={false}/></mesh>)}</group>;
}
function Platform(){
 const group=useRef<Group>(null);
 useFrame(()=>{if(group.current)group.current.visible=frame().rise<17});
 // Intentionally a scenic display plinth, not real launch infrastructure.
 return <group ref={group}>
 <mesh position={[0,-4.1,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[52,48]}/><meshBasicMaterial color="#344c54"/></mesh>
 <mesh position={[0,-3.82,0]}><cylinderGeometry args={[5.1,5.8,.6,48]}/><meshBasicMaterial color="#34404a"/></mesh>
 <mesh position={[0,-3.47,0]}><cylinderGeometry args={[4.7,4.9,.18,48]}/><meshBasicMaterial color="#7f8d90"/></mesh>
 <mesh position={[0,-3.15,0]}><cylinderGeometry args={[1.95,2.05,.46,48]}/><meshBasicMaterial color="#3c515b"/></mesh>
 <mesh position={[0,-3.36,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[3.6,3.65,64]}/><meshBasicMaterial color="#b9c5c5" side={DoubleSide}/></mesh>
 {Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <mesh key={i} position={[4.1*Math.cos(a),-3.34,4.1*Math.sin(a)]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.07,.13,12]}/><meshBasicMaterial color="#efc68a" side={DoubleSide}/></mesh>})}
 </group>;
}
function Planet(){
 const mesh=useRef<Mesh>(null),material=useRef<ShaderMaterial>(null);
 const uniforms=useMemo(()=>({alpha:{value:0}}),[]);
 useFrame(()=>{const s=frame();if(mesh.current){mesh.current.visible=s.upper>.01;mesh.current.position.y=s.rise-29}if(material.current)material.current.uniforms.alpha.value=s.upper});
 return <mesh ref={mesh} position={[0,-29,-22]} visible={false}><sphereGeometry args={[27,48,32]}/><shaderMaterial ref={material} uniforms={uniforms} transparent depthWrite={false}
 vertexShader={'varying vec3 vN; varying vec3 vP; void main(){vN=normalize(normalMatrix*normal);vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'}
 fragmentShader={'varying vec3 vN; varying vec3 vP; uniform float alpha; void main(){float light=max(0.,dot(normalize(vN),normalize(vec3(-.5,.8,.7)))); float rim=pow(1.-max(0.,vN.z),3.); float bands=sin(vP.y*48.+sin(vP.x*16.)*2.+sin(vP.z*22.)*2.); float clouds=smoothstep(.25,.9,bands)*.38; vec3 col=mix(vec3(.025,.16,.31),vec3(.12,.36,.57),light); col=mix(col,vec3(.73,.82,.87),clouds*light);col+=rim*vec3(.08,.24,.36);gl_FragColor=vec4(col,alpha);}'}/></mesh>;
}
function TraceArt({id,low}:{id:CueId;low:boolean}){
 const mode:Mode=id==='separation'?'separation':id==='wake'?'wake':'airflow';
 const paths=useMemo(()=>traces(mode,low,{...defaults,density:'sparse',separation:'separated',wake:'disturbed'}),[mode,low]);
 const line=useMemo(()=>{const pos:number[]=[],cols:number[]=[];for(const p of paths){const c=new Color(p.color);for(let i=1;i<p.points.length;i++){for(const a of [p.points[i-1],p.points[i]]){pos.push(-a[1],a[0],a[2]);cols.push(c.r,c.g,c.b)}}}const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setAttribute('color',new Float32BufferAttribute(cols,3));return g},[paths]);
 const n=low?2:4;
 const dots=useMemo(()=>{const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(paths.length*n*3),3).setUsage(DynamicDrawUsage));return g},[paths,n]);
 const group=useRef<Group>(null);
 useEffect(()=>()=>{line.dispose();dots.dispose()},[line,dots]);
 useFrame(()=>{const s=frame(),attr=dots.getAttribute('position') as BufferAttribute,a=attr.array as Float32Array;let k=0;
 for(const path of paths)for(let j=0;j<n;j++){const v=wrap(j/n+s.time*path.rate)*(path.points.length-1),i=Math.floor(v),f=v-i,p=path.points[i],q=path.points[Math.min(i+1,path.points.length-1)];a[k++]=-(p[1]+(q[1]-p[1])*f);a[k++]=p[0]+(q[0]-p[0])*f;a[k++]=p[2]+(q[2]-p[2])*f}
 attr.needsUpdate=true;if(group.current){group.current.visible=s.air>.01;group.current.children.forEach(o=>{const m=(o as Mesh).material as MeshBasicMaterial;m.opacity=s.air*(o.type==='Points'?.9:.65)})}});
 return <group ref={group}><lineSegments geometry={line}><lineBasicMaterial vertexColors transparent opacity={.65} depthWrite={false} toneMapped={false}/></lineSegments><points geometry={dots} frustumCulled={false}><pointsMaterial color="#b6ecf5" size={.045} transparent opacity={.9} depthWrite={false}/></points></group>;
}
function BoundarySketch(){
 return <group position={[1.45,-.3,.5]}>{[0,.18,.36,.54,.72].map((x,i)=><Arrow key={i} from={[x,1.3,0]} to={[x,1.3-(i===0?.08:.28+i*.22),0]} color={i===0?'#e5b87e':'#8bdce9'}/>)}<mesh position={[.02,.45,0]}><planeGeometry args={[.045,2.5]}/><meshBasicMaterial color="#e5b87e" transparent opacity={.75}/></mesh></group>
}
function Display({low}:{low:boolean}){
 const index=useFlight(s=>sampleFlight(s.time).cue),on=useFlight(s=>s.overlays),id=cues[index].id;
 const carrier=useRef<Group>(null),flash=useRef<Mesh>(null);
 useFrame(()=>{const s=frame();if(carrier.current)carrier.current.position.y=s.rise;if(flash.current){flash.current.visible=s.light>.01;(flash.current.material as MeshBasicMaterial).opacity=s.light*.55;flash.current.scale.setScalar(1+s.light*.4)}});
 return <group ref={carrier}><group rotation={[0,0,Math.PI/2]}><Rocket low={low} pressure={on&&id==='pressure'}/></group>
 {/* Abstract light cue for the film transition, not a motor or exhaust model. */}
 <mesh ref={flash} visible={false} position={[0,-3.3,0]}><sphereGeometry args={[.65,20,12]}/><meshBasicMaterial color="#ffd296" transparent opacity={0} depthWrite={false}/></mesh>
 {on&&['lift','airflow','separation','wake','upper'].includes(id)&&<TraceArt id={id} low={low}/>}
 {on&&(id==='lift'||id==='drag')&&<Arrow from={[2,1.4,0]} to={[2,-1.3,0]} color="#ffc181"/>}
 {on&&id==='boundary'&&<BoundarySketch/>}
 </group>;
}
function FilmCamera(){
 const {camera,size}=useThree(),controls=useRef<OrbitControlsImpl>(null),prev=useRef({rise:0,scale:1});
 const preset=useFlight(s=>s.camera),version=useFlight(s=>s.cameraVersion);
 const delta=new Vector3();
 useLayoutEffect(()=>{const s=frame(),fit=Math.max(1,1.1/(size.width/size.height)),scale=s.cameraScale*fit;
 const offsets={cinematic:[7,2.25,11],side:[0,.9,13],detail:[4,1,8]} as const;const [x,y,z]=offsets[preset];camera.position.set(x*scale,s.rise+y*scale,z*scale);camera.lookAt(0,s.rise,0);controls.current?.target.set(0,s.rise,0);controls.current?.update();prev.current={rise:s.rise,scale:s.cameraScale};
 },[camera,preset,version,size.width,size.height]);
 useFrame(()=>{const s=frame(),c=controls.current;if(!c)return;
 const dy=s.rise-prev.current.rise;camera.position.y+=dy;c.target.y+=dy;
 const ratio=s.cameraScale/prev.current.scale;if(ratio!==1){delta.copy(camera.position).sub(c.target).multiplyScalar(ratio);camera.position.copy(c.target).add(delta)}
 prev.current.rise=s.rise;prev.current.scale=s.cameraScale;c.update();
 });
 return <OrbitControls ref={controls} makeDefault enablePan enableDamping dampingFactor={.12} minDistance={5} maxDistance={36}/>;
}
export function FlightScene(){
 const low=useFlight(s=>s.quality==='economy');
 return <Guard><Canvas aria-label="Interactive 3D flight film" frameloop="demand" dpr={low?.75:1} camera={{position:[7,2.25,11],fov:36,near:.1,far:220}} gl={{antialias:false,alpha:false,preserveDrawingBuffer:false}} fallback={<div role="alert" className="scene-error">WebGL is required for the flight film.</div>}>
 <Sky/><Planet/><Clouds low={low}/><Platform/><Display low={low}/><FilmCamera/><Invalidate/>
 </Canvas></Guard>
}
