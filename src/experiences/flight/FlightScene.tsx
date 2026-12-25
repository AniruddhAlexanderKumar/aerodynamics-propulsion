import {Component,useEffect,useLayoutEffect,useMemo,useRef,type ReactNode} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import type {OrbitControls as OrbitControlsImpl} from 'three-stdlib';
import {CanvasTexture,Group,Sprite,SpriteMaterial,Vector3} from 'three';
import {FlightVehicle} from './FlightVehicle';
import {FlightWorld} from './FlightWorld';
import {FlightDiagrams} from './FlightDiagrams';
import {sampleFlight,cues} from './story';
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
function Display({low}:{low:boolean}){
 const index=useFlight(s=>sampleFlight(s.time).cue),on=useFlight(s=>s.overlays),id=cues[index].id;
 const carrier=useRef<Group>(null),flash=useRef<Sprite>(null);
 // Abstract cinematic transition light, not a combustion or exhaust model.
 const halo=useMemo(()=>{const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d')!,g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,236,196,.95)');g.addColorStop(.28,'rgba(236,184,106,.43)');g.addColorStop(1,'rgba(236,184,106,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new CanvasTexture(c)},[]);useEffect(()=>()=>halo.dispose(),[halo]);
 useFrame(()=>{const s=frame();if(carrier.current)carrier.current.position.y=s.rise;if(flash.current){flash.current.visible=s.light>.01;(flash.current.material as SpriteMaterial).opacity=s.light*.83;flash.current.scale.set(1.5+s.light*.6,1.8+s.light*.4,1)}});
 return <group ref={carrier}><FlightVehicle low={low} pressure={on&&id==='pressure'}/>
 <sprite ref={flash} visible={false} position={[0,-3.55,0]}><spriteMaterial map={halo} transparent opacity={0} depthWrite={false}/></sprite>
 {on&&<FlightDiagrams id={id} low={low}/>}
 </group>
}
/** Deterministic art direction: the camera initially shows the scenic deck,
 * then catches up with the display. No physical flight trajectory is calculated. */
function FilmCamera(){
 const {camera,size}=useThree(),controls=useRef<OrbitControlsImpl>(null),prev=useRef({targetY:0,scale:1});
 const preset=useFlight(s=>s.camera),version=useFlight(s=>s.cameraVersion);
 const delta=useMemo(()=>new Vector3(),[]);
 function storyboard(){const s=frame(),ease=(v:number)=>{const x=Math.max(0,Math.min(1,v));return x*x*(3-2*x)};const downstream=ease((s.time-23)/2)*(1-ease((s.time-30)/3));return {targetY:s.rise-.70+1.45*Math.min(1,s.rise/10)-.45*s.upper-1.75*downstream,scale:1+(s.cameraScale-1)*.57+.09*downstream}}
 useLayoutEffect(()=>{const s=storyboard(),fit=Math.max(1,.94/(size.width/size.height)),scale=s.scale*fit;
 const offsets={cinematic:[7.2,2.0,11.5],side:[0,.9,13],detail:[4,1,8]} as const;const [x,y,z]=offsets[preset];camera.position.set(x*scale,s.targetY+y*scale,z*scale);camera.lookAt(0,s.targetY,0);controls.current?.target.set(0,s.targetY,0);controls.current?.update();prev.current=s;
 },[camera,preset,version,size.width,size.height]);
 useFrame(()=>{const s=storyboard(),c=controls.current;if(!c)return;
 const dy=s.targetY-prev.current.targetY;camera.position.y+=dy;c.target.y+=dy;
 const ratio=s.scale/prev.current.scale;if(ratio!==1){delta.copy(camera.position).sub(c.target).multiplyScalar(ratio);camera.position.copy(c.target).add(delta)}
 prev.current=s;c.update();
 });
 return <OrbitControls ref={controls} makeDefault enablePan enableDamping dampingFactor={.12} minDistance={5} maxDistance={36}/>;
}
export function FlightScene(){
 const low=useFlight(s=>s.quality==='economy');
 return <Guard><Canvas aria-label="Interactive 3D flight film" frameloop="demand" dpr={low?.75:1} camera={{position:[7,2.25,11],fov:36,near:.1,far:220}} gl={{antialias:false,alpha:false,preserveDrawingBuffer:false}} fallback={<div role="alert" className="scene-error">WebGL is required for the flight film.</div>}>
 <FlightWorld/><Display low={low}/><FilmCamera/><Invalidate/>
 </Canvas></Guard>
}
