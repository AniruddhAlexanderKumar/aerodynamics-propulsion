
import {Component,useEffect,type ReactNode} from 'react';
import {Canvas,useThree} from '@react-three/fiber';
import {OrbitControls,Grid,ContactShadows,Environment,Lightformer} from '@react-three/drei';
import {useReplay} from '../../stores/replay';
import {exhibits} from '../../content/exhibits';
import {sample} from '../timeline/model';
import {useInvestigation} from '../../experiences/aerodynamics/investigation';
import {AeroScene} from '../../experiences/aerodynamics/AeroScene';
import {PropulsionScene} from '../../experiences/propulsion/PropulsionScene';
class SceneGuard extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<div role="alert" className="scene-error">3D rendering is unavailable. Enable WebGL and reload to inspect the exhibit.</div>:this.props.children}
}
function Camera({aero=false}:{aero?:boolean}){
 const preset=useReplay(s=>s.camera),rev=useReplay(s=>s.cameraRevision);
 const {camera,size}=useThree();const fit=aero?Math.max(1,1.45/(size.width/size.height)):1;
 useEffect(()=>{const positions=aero?{overview:[-2.1,2.6,9.4],side:[0,0,10.0],detail:[2,1.4,5.8]} as const:{overview:[6,3.5,9.6],side:[0,0,11.5],detail:[3,2,6.8]} as const;const [x,y,z]=positions[preset];camera.position.set(x*fit,y*fit,z*fit);camera.lookAt(0,0,0);camera.updateProjectionMatrix()},[camera,preset,rev,aero,fit]);
 return <OrbitControls key={rev} makeDefault enablePan enableDamping={aero} dampingFactor={.10} minDistance={aero?2.5:4} maxDistance={24}/>;
}
function Exhibit(){
 const experience=useReplay(s=>s.experience),time=useReplay(s=>s.time),visuals=useReplay(s=>s.visuals);
 const chapters=exhibits[experience],state=sample(time,chapters.length),id=chapters[state.index].id;
 const props={id,t:state.local,phase:state.phase,visuals};
 return <PropulsionScene {...props}/>;
}
function PropulsionStage(){
 return <SceneGuard><Canvas aria-label="Interactive 3D exhibit" shadows dpr={[1,1.5]} camera={{position:[6,3.5,9.6],fov:43,near:.1,far:80}} gl={{antialias:true,alpha:false,preserveDrawingBuffer:true}} fallback={<div role="alert" className="scene-error">WebGL is required for the 3D exhibit.</div>}>
 <color attach="background" args={['#101820']}/><fog attach="fog" args={['#101820',14,36]}/>
 <ambientLight intensity={.65}/><hemisphereLight args={['#d9ebff','#28343b',1.3]}/><directionalLight position={[4,7,5]} intensity={3.2} color="#e1efff"/><directionalLight position={[-4,1,-5]} intensity={2.1} color="#87b8df"/><directionalLight position={[1,1,7]} intensity={.8} color="#fff1db"/>
 <Grid position={[0,-2.8,0]} args={[12,12]} cellSize={.5} cellColor="#263944" sectionSize={2} sectionColor="#3b515d" fadeDistance={16} fadeStrength={1.8}/>
 <ContactShadows position={[0,-2.77,0]} opacity={.45} scale={13} blur={3} far={5} resolution={256}/>
 <Exhibit/><Camera/>
 </Canvas></SceneGuard>;
}

function Tunnel(){
 const id=useReplay(s=>exhibits.aerodynamics[sample(s.time,exhibits.aerodynamics.length).index].id),visuals=useReplay(s=>s.visuals),quality=useReplay(s=>s.quality);
 return <AeroScene id={id} visuals={visuals} low={quality==='economy'}/>;
}
function Invalidate(){
 const invalidate=useThree(s=>s.invalidate);
 useEffect(()=>{const a=useReplay.subscribe((s,p)=>{if(s.time!==p.time||s.cameraRevision!==p.cameraRevision||s.visuals!==p.visuals||s.quality!==p.quality)invalidate()});const b=useInvestigation.subscribe(()=>invalidate());return()=>{a();b()}},[invalidate]);
 return null;
}
function WindTunnel(){
 const quality=useReplay(s=>s.quality),low=quality==='economy';
 return <SceneGuard><Canvas aria-label="Interactive 3D exhibit" dpr={low?1:[1,1.5]} frameloop="demand" camera={{position:[-2.1,2.6,9.4],fov:37,near:.1,far:65}} gl={{antialias:!low,alpha:false,preserveDrawingBuffer:false}} fallback={<div role="alert" className="scene-error">WebGL is required for the 3D exhibit.</div>}>
 <color attach="background" args={['#121a21']}/><fog attach="fog" args={['#121a21',19,40]}/>
 <ambientLight intensity={.4}/><hemisphereLight args={['#c5dbe9','#34404b',1.35]}/>
 <directionalLight position={[2,5,5]} intensity={2.5} color="#f3f5f2"/><directionalLight position={[-5,1,-4]} intensity={2.2} color="#91c9ed"/>
 <Environment resolution={low?64:128} frames={1}><Lightformer form="rect" intensity={3.5} position={[0,4,3]} scale={5} target={[0,0,0]}/><Lightformer form="rect" intensity={1.8} position={[0,-2,-3]} scale={4} target={[0,0,0]} color="#8cb4d1"/></Environment>
 <Grid position={[0,-2.05,0]} args={[16,8]} cellSize={.5} cellColor="#273b47" sectionSize={2} sectionColor="#48616d" fadeDistance={22} fadeStrength={1.4}/>
 <Tunnel/><Camera aero/><Invalidate/>
 </Canvas></SceneGuard>;
}
export function Stage(){const experience=useReplay(s=>s.experience);return experience==='aerodynamics'?<WindTunnel/>:<PropulsionStage/>}
