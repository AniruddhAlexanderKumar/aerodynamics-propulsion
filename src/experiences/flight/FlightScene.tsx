import {Component,useEffect,useLayoutEffect,useMemo,useRef,type ReactNode} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import type {OrbitControls as OrbitControlsImpl} from 'three-stdlib';
import {BackSide,BufferAttribute,BufferGeometry,CanvasTexture,Color,DoubleSide,DynamicDrawUsage,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial,ShaderMaterial,Sprite,SpriteMaterial,SRGBColorSpace,Vector3} from 'three';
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
 fragmentShader={'varying vec3 vDir; uniform float blend; uniform float upper; void main(){vec3 d=normalize(vDir); float h=clamp(d.y*1.3+.27,0.,1.); vec3 horizon=mix(vec3(.47,.57,.64),vec3(.065,.13,.19),blend); vec3 zenith=mix(vec3(.12,.22,.31),vec3(.008,.016,.029),blend); vec3 c=mix(horizon,zenith,h); c=mix(c,vec3(.006,.012,.023),upper*.75); float sun=pow(max(0.,dot(d,normalize(vec3(-.6,.42,-.7)))),22.); c+=sun*vec3(.16,.12,.08)*(1.-upper); gl_FragColor=vec4(c,1.);}'}/></mesh>;
}
/** Soft cloud illustration painted from original deterministic strokes, not weather data. */
// Deterministic painted texture; no external asset or atmospheric data.
const noise=(x:number,y:number)=>{const h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h)};
function softNoise(x:number,y:number){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,i=u*u*(3-2*u),j=v*v*(3-2*v);return (noise(a,b)*(1-i)+noise(a+1,b)*i)*(1-j)+(noise(a,b+1)*(1-i)+noise(a+1,b+1)*i)*j}
function fractal(x:number,y:number){return .57*softNoise(x,y)+.26*softNoise(x*2.13,y*2.13)+.12*softNoise(x*4.2,y*4.2)+.05*softNoise(x*8.1,y*8.1)}
function cloudTexture(){
 const c=document.createElement('canvas');c.width=512;c.height=224;const ctx=c.getContext('2d')!,im=ctx.createImageData(c.width,c.height);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const u=x/c.width,v=y/c.height,shape=Math.max(0,1-((u-.5)/.49)**2-((v-.53)/.44)**2);const f=fractal(u*10,v*5),alpha=Math.max(0,Math.min(1,(f-.30)*3.0))*shape*shape;const shade=171+65*f+19*(1-v),i=(y*c.width+x)*4;im.data[i]=shade;im.data[i+1]=shade+5;im.data[i+2]=shade+11;im.data[i+3]=alpha*175}
 ctx.putImageData(im,0,0);const tex=new CanvasTexture(c);tex.colorSpace=SRGBColorSpace;return tex;
}
function Clouds({low}:{low:boolean}){
 const texture=useMemo(cloudTexture,[]),group=useRef<Group>(null);useEffect(()=>()=>texture.dispose(),[texture]);
 useFrame(()=>{if(group.current){const s=frame();group.current.visible=s.upper<.93;group.current.children.forEach(child=>{const m=(child as Mesh).material as MeshBasicMaterial;m.opacity=(1-s.upper)*(.52+s.sky*.10)})}});
 return <group ref={group}>{Array.from({length:low?4:7},(_,i)=><mesh key={i} position={[(i%3-1)*16+((i%2)*4),1+Math.floor(i/3)*10+(i%2)*2,-22-(i%3)*7]} scale={[28+(i%3)*9,9+(i%2)*3,1]} rotation={[0,0,(i%3-1)*.09]}><planeGeometry/><meshBasicMaterial map={texture} transparent opacity={.7} depthWrite={false} toneMapped={false}/></mesh>)}</group>;
}
function Platform(){
 const group=useRef<Group>(null),ground=useRef<ShaderMaterial>(null);
 const uniforms=useMemo(()=>({alpha:{value:1}}),[]);
 useFrame(()=>{const alpha=1-Math.max(0,Math.min(1,(frame().rise-12)/5));if(group.current){group.current.visible=alpha>.001;group.current.children.forEach(child=>{const m=(child as Mesh).material as MeshBasicMaterial;if(m.type!=='ShaderMaterial')m.opacity=alpha})}if(ground.current)ground.current.uniforms.alpha.value=alpha});
 // Scenic plinth and contact shading: decorative display, not operational infrastructure.
 return <group ref={group}>
 <mesh position={[0,-4.1,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[75,64]}/><shaderMaterial ref={ground} uniforms={uniforms} transparent depthWrite={false} vertexShader="varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" fragmentShader="varying vec2 p;uniform float alpha;void main(){float d=length(p);float haze=smoothstep(8.,65.,d);vec3 col=mix(vec3(.10,.14,.16),vec3(.38,.47,.54),haze);float shade=exp(-d*d*.034);col*=1.-.25*shade;gl_FragColor=vec4(col,alpha*(1.-smoothstep(63.,75.,d)));}"/></mesh>
 <mesh position={[0,-3.86,0]}><cylinderGeometry args={[5.1,5.35,.48,64]}/><meshStandardMaterial color="#303b40" roughness={.77} metalness={.12} transparent/></mesh>
 <mesh position={[0,-3.55,0]}><cylinderGeometry args={[4.92,5.05,.16,64]}/><meshStandardMaterial color="#69757a" roughness={.82} metalness={.13} transparent/></mesh>
 <mesh position={[0,-3.29,0]}><cylinderGeometry args={[1.65,1.95,.42,64]}/><meshStandardMaterial color="#3d484f" roughness={.69} metalness={.28} transparent/></mesh>
 <mesh position={[0,-3.465,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[3.75,3.78,64]}/><meshBasicMaterial color="#b4c2c4" side={DoubleSide} transparent/></mesh>
 </group>;
}
function planetTexture(){
 const c=document.createElement('canvas');c.width=768;c.height=384;const ctx=c.getContext('2d')!,im=ctx.createImageData(c.width,c.height);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const u=x/c.width,v=y/c.height,land=fractal(u*9+12,v*6+4),detail=fractal(u*29+5,v*18),cloud=Math.max(0,Math.min(1,(fractal(u*24+60,v*11+detail*2)-.48)*3.3)),coast=Math.max(0,Math.min(1,(land-.59)*18)),i=(y*c.width+x)*4;const r=22+coast*(30+detail*38),g=62+coast*(26+detail*31),b=102-coast*30;im.data[i]=r+(207-r)*cloud*.63;im.data[i+1]=g+(220-g)*cloud*.63;im.data[i+2]=b+(227-b)*cloud*.63;im.data[i+3]=255}
 ctx.putImageData(im,0,0);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t;
}
function Planet(){
 const mesh=useRef<Mesh>(null),material=useRef<ShaderMaterial>(null);
 const texture=useMemo(planetTexture,[]);useEffect(()=>()=>texture.dispose(),[texture]);const uniforms=useMemo(()=>({alpha:{value:0},surface:{value:texture}}),[texture]);
 useFrame(()=>{const s=frame();if(mesh.current){mesh.current.visible=s.upper>.01;mesh.current.position.y=s.rise-29}if(material.current)material.current.uniforms.alpha.value=s.upper});
 return <mesh ref={mesh} position={[0,-29,-22]} rotation={[-.86,-1.15,.14]} visible={false}><sphereGeometry args={[27,48,32]}/><shaderMaterial ref={material} uniforms={uniforms} transparent depthWrite={false}
 vertexShader={'varying vec3 vN; varying vec2 vUv; void main(){vN=normalize(normalMatrix*normal);vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'}
 fragmentShader={'varying vec3 vN; varying vec2 vUv; uniform float alpha; uniform sampler2D surface; void main(){vec3 n=normalize(vN);float light=max(0.,dot(n,normalize(vec3(-.6,.8,.35))));float rim=pow(1.-max(0.,n.z),4.);vec3 col=texture2D(surface,vUv).rgb*(.40+.72*light);col=mix(col,vec3(.21,.48,.65),rim*.65);gl_FragColor=vec4(sqrt(max(col,vec3(0.))),alpha);}'}/></mesh>;
}
function TraceArt({id,low}:{id:CueId;low:boolean}){
 const mode:Mode=id==='separation'?'separation':id==='wake'?'wake':'airflow';
 const paths=useMemo(()=>traces(mode,low,{...defaults,density:'sparse',separation:'separated',wake:'disturbed'}).filter((_,i)=>i%2===0),[mode,low]);
 const line=useMemo(()=>{const pos:number[]=[],cols:number[]=[];for(const p of paths){const c=new Color(p.color);for(let i=1;i<p.points.length;i++){for(const a of [p.points[i-1],p.points[i]]){pos.push(-a[1],a[0],a[2]);cols.push(c.r,c.g,c.b)}}}const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setAttribute('color',new Float32BufferAttribute(cols,3));return g},[paths]);
 const n=low?1:2;
 const dots=useMemo(()=>{const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(paths.length*n*3),3).setUsage(DynamicDrawUsage));return g},[paths,n]);
 const group=useRef<Group>(null);
 useEffect(()=>()=>{line.dispose();dots.dispose()},[line,dots]);
 useFrame(()=>{const s=frame(),attr=dots.getAttribute('position') as BufferAttribute,a=attr.array as Float32Array;let k=0;
 for(const path of paths)for(let j=0;j<n;j++){const v=wrap(j/n+s.time*path.rate)*(path.points.length-1),i=Math.floor(v),f=v-i,p=path.points[i],q=path.points[Math.min(i+1,path.points.length-1)];a[k++]=-(p[1]+(q[1]-p[1])*f);a[k++]=p[0]+(q[0]-p[0])*f;a[k++]=p[2]+(q[2]-p[2])*f}
 attr.needsUpdate=true;if(group.current){group.current.visible=s.air>.01;group.current.children.forEach(o=>{const m=(o as Mesh).material as MeshBasicMaterial;m.opacity=s.air*(o.type==='Points'?.85:.50)})}});
 return <group ref={group}><lineSegments geometry={line}><lineBasicMaterial vertexColors transparent opacity={.65} depthWrite={false} toneMapped={false}/></lineSegments><points geometry={dots} frustumCulled={false}><pointsMaterial color="#b6ecf5" size={.038} transparent opacity={.9} depthWrite={false}/></points></group>;
}
function BoundarySketch(){
 return <group position={[1.45,-.3,.5]}>{[0,.18,.36,.54,.72].map((x,i)=><Arrow key={i} from={[x,1.3,0]} to={[x,1.3-(i===0?.08:.28+i*.22),0]} color={i===0?'#e5b87e':'#8bdce9'}/>)}<mesh position={[.02,.45,0]}><planeGeometry args={[.045,2.5]}/><meshBasicMaterial color="#e5b87e" transparent opacity={.75}/></mesh></group>
}
function Display({low}:{low:boolean}){
 const index=useFlight(s=>sampleFlight(s.time).cue),on=useFlight(s=>s.overlays),id=cues[index].id;
 const carrier=useRef<Group>(null),flash=useRef<Sprite>(null);
 const halo=useMemo(()=>{const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d')!,g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,224,176,.95)');g.addColorStop(.3,'rgba(240,190,126,.38)');g.addColorStop(1,'rgba(240,190,126,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new CanvasTexture(c)},[]);useEffect(()=>()=>halo.dispose(),[halo]);
 useFrame(()=>{const s=frame();if(carrier.current)carrier.current.position.y=s.rise;if(flash.current){flash.current.visible=s.light>.01;(flash.current.material as SpriteMaterial).opacity=s.light*.65;flash.current.scale.set(1.7+s.light*.5,1+s.light*.4,1)}});
 return <group ref={carrier}><group rotation={[0,0,Math.PI/2]}><Rocket film low={low} pressure={on&&id==='pressure'}/></group>
 {/* Abstract light cue for the film transition, not a motor or exhaust model. */}
 <sprite ref={flash} visible={false} position={[0,-3.25,0]}><spriteMaterial map={halo} transparent opacity={0} depthWrite={false}/></sprite>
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
 const offsets={cinematic:[6.8,1.65,11.8],side:[0,.9,13],detail:[4,1,8]} as const;const [x,y,z]=offsets[preset];camera.position.set(x*scale,s.rise+y*scale,z*scale);camera.lookAt(0,s.rise,0);controls.current?.target.set(0,s.rise,0);controls.current?.update();prev.current={rise:s.rise,scale:s.cameraScale};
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
 <hemisphereLight args={['#d9e9f5','#52636d',1.45]}/><directionalLight position={[-6,12,8]} intensity={2.2} color="#fff2df"/><directionalLight position={[8,6,-8]} intensity={1.65} color="#a5d5ef"/><Sky/><Planet/><Clouds low={low}/><Platform/><Display low={low}/><FilmCamera/><Invalidate/>
 </Canvas></Guard>
}
