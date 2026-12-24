import { Component, Suspense, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Cloud } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import RocketModel from './RocketModel';
import Visuals from './Visuals';
import { useFilm } from './store';
import { flightAt, smooth } from '../lib/flight';
class RenderBoundary extends Component<{children:ReactNode;onFailure:(s:string)=>void},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error:Error){this.props.onFailure(error.message);}
 render(){return this.state.failed?null:this.props.children;}
}
function CameraRig({time,inspection}:{time:number;inspection:boolean}){
 const camera=useThree(s=>s.camera);
 const controls=useRef<any>(null);
 const focus=useMemo(()=>new THREE.Vector3(),[]);
 useFrame(()=>{
  const f=flightAt(time);
  focus.set(0,f.y+0.6,0);
  if(inspection){if(controls.current){controls.current.target.copy(focus);controls.current.update();}return;}
  const start=new THREE.Vector3(12,7.8,17),lift=new THREE.Vector3(16,f.y+1.5,19),climb=new THREE.Vector3(11,f.y+3.9,15),upper=new THREE.Vector3(7,f.y+6.7,17);
  start.lerp(lift,smooth(21,46,time)).lerp(climb,smooth(64,99,time)).lerp(upper,smooth(131,170,time));
  camera.position.copy(start);camera.lookAt(focus);
 });
 return inspection?<OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.08} minDistance={5} maxDistance={65} enablePan/>:null;
}
function Pad({time}:{time:number}) {
 const opacity=1-smooth(45,93,time);
 if(opacity<0.004)return null;
 return <group position={[0,-1.4,0]}>
  <mesh position={[0,-0.17,0]} receiveShadow><cylinderGeometry args={[4.9,5.3,0.7,10]}/><meshStandardMaterial color="#303942" metalness={0.65} roughness={0.78} transparent opacity={opacity}/></mesh>
  <mesh position={[0,0.22,0]} receiveShadow><cylinderGeometry args={[2.4,2.7,0.22,12]}/><meshStandardMaterial color="#6d7880" metalness={0.7} roughness={0.53} transparent opacity={opacity}/></mesh>
  <mesh position={[-3.5,7.3,-1.4]} castShadow><boxGeometry args={[0.7,15,0.7]}/><meshStandardMaterial color="#4d5960" metalness={0.7} roughness={0.55} transparent opacity={opacity}/></mesh>
  {Array.from({length:8},(_,i)=><mesh key={i} position={[-3.5,1+i*1.6,-1.4]} rotation={[0,0,Math.PI/4]}><boxGeometry args={[0.12,1.4,0.15]}/><meshStandardMaterial color="#7e8a92" metalness={0.6} transparent opacity={opacity}/></mesh>)}
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.52,0]} receiveShadow><planeGeometry args={[500,500]}/><meshStandardMaterial color="#66727c" roughness={1} transparent opacity={opacity}/></mesh>
 </group>;
}
function Exhaust({time}:{time:number}) {
 const f=flightAt(time);if(f.exhaust<0.005)return null;
 const pulse=1+Math.sin(time*9)*0.085;
 return <group position={[0,-4.5,0]}>
  <mesh position={[0,-1.5*f.exhaust,0]} scale={[pulse,f.exhaust,pulse]}><coneGeometry args={[0.65,3.1,32,1,true]}/><meshBasicMaterial color="#6dbcf5" transparent opacity={0.27} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false}/></mesh>
  <mesh position={[0,-1.05*f.exhaust,0]} scale={[pulse*0.7,f.exhaust,pulse*0.7]}><coneGeometry args={[0.52,2.2,32,1,true]}/><meshBasicMaterial color="#ffe6b1" transparent opacity={0.77} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false}/></mesh>
  <pointLight color="#ffaa6c" intensity={5*f.exhaust} distance={13}/>
 </group>;
}
function Environment({time}:{time:number}){
 const f=flightAt(time);
 const background=new THREE.Color('#7893a6').lerp(new THREE.Color('#253e57'),f.skyMix*0.7).lerp(new THREE.Color('#030914'),f.stars);
 const cloud=1-smooth(90,150,time);
 return <>
  <color attach="background" args={[background]}/>
  <fog attach="fog" args={[background,38+90*f.skyMix,240+130*f.skyMix]}/>
  {f.stars>0.03&&<Stars radius={130} depth={65} count={1600} factor={3*f.stars} saturation={0} fade speed={0}/>}
  {cloud>0.015&&<group position={[0,f.y-9,-25]}>
   <Cloud position={[-16,0,0]} opacity={0.18*cloud} speed={0} width={35} depth={7} segments={12}/>
   <Cloud position={[13,4,-12]} opacity={0.13*cloud} speed={0} width={28} depth={5} segments={12}/>
  </group>}
  <hemisphereLight args={['#f4f4ed','#354356',1.4-f.skyMix*0.55]}/>
  <directionalLight position={[16,25,9]} intensity={3-f.skyMix*0.7} color="#fff2dc" castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={35} shadow-camera-bottom={-25}/>
  <directionalLight position={[-10,7,-11]} intensity={1.1} color="#87bce5"/>
 </>;
}
function FilmScene({time}:{time:number}){
 const mode=useFilm(s=>s.mode),camera=useFilm(s=>s.camera);
 const f=flightAt(time);
 return <>
  <Environment time={time}/>
  <CameraRig time={time} inspection={camera!=='director'}/>
  <Pad time={time}/>
  <group position={[0,f.y,0]} rotation={[0,0,-f.pitch]}>
   <RocketModel pressure={mode==='pressure'&&f.visualStrength>0.02}/>
   <Visuals mode={mode} time={time}/>
   <Exhaust time={time}/>
  </group>
  <EffectComposer multisampling={0}><Bloom luminanceThreshold={1.2} intensity={0.27} mipmapBlur/><Vignette eskil={false} offset={0.2} darkness={0.42}/></EffectComposer>
 </>;
}
export default function Scene({onError}:{onError:(message:string)=>void}){
 const time=useFilm(s=>s.time);
 return <div className="film-canvas" role="img" aria-label="Interactive cinematic 3D fictional rocket ascent controlled by the replay timeline">
  <RenderBoundary onFailure={onError}>
   <Canvas shadows dpr={[1,1.7]} camera={{fov:38,near:0.1,far:600,position:[12,7.8,17]}} gl={{antialias:true,powerPreference:'high-performance'}}>
    <Suspense fallback={null}><FilmScene time={time}/></Suspense>
   </Canvas>
  </RenderBoundary>
 </div>;
}
