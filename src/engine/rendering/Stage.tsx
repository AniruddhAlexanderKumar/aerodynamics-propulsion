
import {Component,useEffect,type ReactNode} from 'react';
import {Canvas,useThree} from '@react-three/fiber';
import {OrbitControls,Grid,ContactShadows} from '@react-three/drei';
import {useReplay} from '../../stores/replay';
import {exhibits} from '../../content/exhibits';
import {sample} from '../timeline/model';
import {AeroScene} from '../../experiences/aerodynamics/AeroScene';
import {PropulsionScene} from '../../experiences/propulsion/PropulsionScene';
class SceneGuard extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<div role="alert" className="scene-error">3D rendering is unavailable. Enable WebGL and reload to inspect the exhibit.</div>:this.props.children}
}
function Camera(){
 const preset=useReplay(s=>s.camera),rev=useReplay(s=>s.cameraRevision);
 const {camera}=useThree();
 useEffect(()=>{const positions={overview:[6,3.5,9.6],side:[0,0,11.5],detail:[3,2,6.8]} as const;const [x,y,z]=positions[preset];camera.position.set(x,y,z);camera.lookAt(0,0,0);camera.updateProjectionMatrix()},[camera,preset,rev]);
 return <OrbitControls key={rev} makeDefault enablePan enableDamping={false} minDistance={4} maxDistance={24}/>;
}
function Exhibit(){
 const experience=useReplay(s=>s.experience),time=useReplay(s=>s.time),visuals=useReplay(s=>s.visuals);
 const chapters=exhibits[experience],state=sample(time,chapters.length),id=chapters[state.index].id;
 const props={id,t:state.local,phase:state.phase,visuals};
 return experience==='aerodynamics'?<AeroScene {...props}/>:<PropulsionScene {...props}/>;
}
export function Stage(){
 return <SceneGuard><Canvas aria-label="Interactive 3D exhibit" shadows dpr={[1,1.5]} camera={{position:[6,3.5,9.6],fov:43,near:.1,far:80}} gl={{antialias:true,alpha:false,preserveDrawingBuffer:true}} fallback={<div role="alert" className="scene-error">WebGL is required for the 3D exhibit.</div>}>
 <color attach="background" args={['#101820']}/><fog attach="fog" args={['#101820',14,36]}/>
 <ambientLight intensity={.65}/><hemisphereLight args={['#d9ebff','#28343b',1.3]}/><directionalLight position={[4,7,5]} intensity={3.2} color="#e1efff"/><directionalLight position={[-4,1,-5]} intensity={2.1} color="#87b8df"/><directionalLight position={[1,1,7]} intensity={.8} color="#fff1db"/>
 <Grid position={[0,-2.8,0]} args={[12,12]} cellSize={.5} cellColor="#263944" sectionSize={2} sectionColor="#3b515d" fadeDistance={16} fadeStrength={1.8}/>
 <ContactShadows position={[0,-2.77,0]} opacity={.45} scale={13} blur={3} far={5} resolution={256}/>
 <Exhibit/><Camera/>
 </Canvas></SceneGuard>;
}
