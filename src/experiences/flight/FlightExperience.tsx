import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import {ArrowLeft,Maximize,Minimize,Play,Pause,RotateCcw,Eye,EyeOff,Settings2,SkipBack,SkipForward} from 'lucide-react';
import type {ExperienceId} from '../../content/exhibits';
import {chapters,cues,END,formatTime,sampleFlight} from './story';
import {useFlight,type Perspective} from './state';
import './flight.css';
const Film=lazy(()=>import('./FlightScene').then(m=>({default:m.FlightScene})));
function Clock(){
 useEffect(()=>{let id=0,last=0;
 const frame=(now:number)=>{id=0;const elapsed=(now-last)/1000;last=now;useFlight.getState().tick(Math.min(elapsed,.25));if(useFlight.getState().playing)id=requestAnimationFrame(frame)};
 const sync=()=>{if(useFlight.getState().playing&&!id){last=performance.now();id=requestAnimationFrame(frame)}else if(!useFlight.getState().playing&&id){cancelAnimationFrame(id);id=0}};
 const off=useFlight.subscribe((s,p)=>{if(s.playing!==p.playing)sync()});sync();return()=>{off();cancelAnimationFrame(id)}},[]);
 return null;
}
function Transport(){
 const time=useFlight(s=>s.time),playing=useFlight(s=>s.playing),stage=sampleFlight(time).stage;
 const s=useFlight.getState();
 return <div className="flight-transport" aria-label="Playback controls">
 <div className="flight-chapters" aria-label="Flight chapters">{chapters.map((c,i)=><button key={c.at} aria-current={stage===i?'step':undefined} onClick={()=>s.chapter(i)}><span>0{i+1}</span>{c.title}</button>)}</div>
 <div className="flight-control-row"><div className="flight-buttons"><button title="Previous chapter" aria-label="Previous chapter" onClick={()=>s.chapter(Math.max(0,stage-1))}><SkipBack size={17}/></button>
 <button className="flight-play" onClick={playing?s.pause:s.play} aria-label={playing?'Pause':time===0?'Launch':'Play'}>{playing?<Pause size={17}/>:<Play size={17}/>}<span>{playing?'Pause':time===0?'LAUNCH':time===END?'Replay':'Play'}</span></button>
 <button title="Next chapter" aria-label="Next chapter" onClick={()=>s.chapter(Math.min(3,stage+1))}><SkipForward size={17}/></button><button aria-label="Restart" title="Restart film" onClick={()=>s.reset()}><RotateCcw size={17}/></button></div><div className="flight-scrub"><span aria-label="Current film time">{formatTime(time)}</span><input aria-label="Flight timeline" type="range" min={0} max={END} step={.01} value={time} onChange={e=>s.seek(Number(e.target.value))}/><span>{formatTime(END)}</span></div></div>
 </div>;
}
export function FlightExperience({onHome,onSwitch}:{onHome:()=>void;onSwitch:(id:ExperienceId)=>void}){
 const stage=useFlight(s=>sampleFlight(s.time).stage),cue=useFlight(s=>sampleFlight(s.time).cue),overlays=useFlight(s=>s.overlays),camera=useFlight(s=>s.camera),quality=useFlight(s=>s.quality);
 const [full,setFull]=useState(false),[settings,setSettings]=useState(false);const root=useRef<HTMLElement>(null);
 useEffect(()=>{useFlight.getState().reset();const sync=()=>setFull(document.fullscreenElement===root.current);document.addEventListener('fullscreenchange',sync);return()=>{useFlight.getState().pause();document.removeEventListener('fullscreenchange',sync)}},[]);
 const c=cues[cue];
 return <main className="flight-lab" ref={root}><Clock/>
 <header className="topbar flight-header">
 <div className="flight-brand"><button className="wordmark" onClick={onHome}><ArrowLeft size={16}/> AEROLAB</button><span className="film-name">Flight study / 001</span></div>
 <nav aria-label="Experiences"><button aria-current="page">Aerodynamics</button><button onClick={()=>onSwitch('propulsion')}>Propulsion</button></nav>
 <div className="flight-header-actions"><button aria-label="Camera and quality settings" aria-expanded={settings} title="View settings" onClick={()=>setSettings(v=>!v)}><Settings2 size={18}/></button></div></header>
 <section className="flight-viewport" aria-label="3D viewport">
 <Suspense fallback={<div className="scene-error" role="status">Loading flight film…</div>}><Film/></Suspense>
 {settings&&<div className="flight-settings"><label>View<select aria-label="Camera" value={camera} onChange={e=>useFlight.getState().view(e.target.value as Perspective)}><option value="cinematic">Cinematic</option><option value="side">Side</option><option value="detail">Detail</option></select></label><label>Quality<select aria-label="Rendering quality" value={quality} onChange={e=>useFlight.getState().setQuality(e.target.value as typeof quality)}><option value="standard">Standard</option><option value="economy">Economy</option></select></label><button onClick={()=>useFlight.getState().view(camera)}>Reset camera</button><button aria-pressed={overlays} aria-label="Aerodynamic overlays" onClick={()=>useFlight.getState().toggle()}>{overlays?<Eye size={15}/>:<EyeOff size={15}/>} Aerodynamic overlays</button><button aria-label={full?'Exit fullscreen':'Fullscreen'} onClick={()=>{if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{});else void root.current?.requestFullscreen?.().catch(()=>{})}}>{full?<Minimize size={15}/>:<Maximize size={15}/>} {full?'Exit fullscreen':'Fullscreen'}</button></div>}
 </section>
 <aside className="flight-explanation" aria-label="Scientific annotation">
 <div className="flight-explanation-title"><h1>{chapters[stage].title}</h1><h2>{c.title}</h2></div>
 <div className="flight-description"><p>{c.text}</p><div className="flight-legend">{overlays&&c.id==='pressure'?<><i/>Lower · qualitative pressure · Higher</>:overlays&&c.id==='drag'?'Amber arrow · resistance opposes motion':overlays&&c.id==='boundary'?'Amber wall · cyan arrows show increasing relative speed away from it':overlays&&c.id==='separation'?'Cyan · attached-flow illustration / amber · conceptual detachment':overlays&&c.id==='wake'?'Blue / cyan · illustrative downstream wake':overlays&&stage>0?'Cyan paths · nose to tail (illustrative relative airflow)':'Fictional display · not a simulation'}</div></div>
 <a href={c.source} target="_blank" rel="noreferrer">Learn more ↗</a></aside>
 <Transport/>
 </main>;
}
