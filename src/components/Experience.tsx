
import {useRef,useState,useEffect,lazy,Suspense} from 'react';
import {Maximize,Minimize,ArrowLeft} from 'lucide-react';
import {exhibits,type ExperienceId} from '../content/exhibits';
import {useReplay} from '../stores/replay';
import {sample} from '../engine/timeline/model';
import {Clock} from '../engine/timeline/Clock';
const Stage=lazy(()=>import('../engine/rendering/Stage').then(m=>({default:m.Stage})));
import {InvestigationControls} from '../experiences/aerodynamics/InvestigationControls';
import type {Mode} from '../experiences/aerodynamics/displayPaths';
import {Controls} from './Controls';
export function Experience({onHome,onSwitch}:{onHome:()=>void;onSwitch:(id:ExperienceId)=>void}){
 const experience=useReplay(s=>s.experience),chapters=exhibits[experience],index=useReplay(s=>sample(s.time,chapters.length).index),chapter=chapters[index];
 const state=useReplay(s=>[s.camera,s.annotations,s.visuals,s.quality].join('|')); const s=useReplay.getState(); void state;
 const aero=experience==='aerodynamics';
 const container=useRef<HTMLDivElement>(null);const [fullscreen,setFullscreen]=useState(false);const [message,setMessage]=useState('');
 useEffect(()=>{const sync=()=>setFullscreen(document.fullscreenElement===container.current);document.addEventListener('fullscreenchange',sync);return()=>document.removeEventListener('fullscreenchange',sync)},[]);
 const toggleFullscreen=async()=>{try{setMessage('');if(document.fullscreenElement)await document.exitFullscreen();else if(container.current?.requestFullscreen)await container.current.requestFullscreen();else setMessage('Fullscreen is not available in this browser.')}catch{setMessage('Fullscreen request was unavailable.')}};
 const toolbar=<div className="tools-row">
 <label>Exhibit <select aria-label="Exhibit" value={index} onChange={e=>s.chapter(Number(e.target.value))}>{chapters.map((c,i)=><option key={c.id} value={i}>{c.title}</option>)}</select></label>
 <label>Camera <select aria-label="Camera" value={s.camera} onChange={e=>s.setCamera(e.target.value as typeof s.camera)}><option value="overview">Overview</option><option value="side">Side</option><option value="detail">Detail</option></select></label>
 <button onClick={()=>s.setCamera(s.camera)}>Reset camera</button>{aero&&<label>Quality <select aria-label="Rendering quality" value={s.quality} onChange={e=>s.setQuality(e.target.value as typeof s.quality)}><option value="standard">Standard</option><option value="economy">Economy</option></select></label>}
 <label className="toggle"><input type="checkbox" checked={s.visuals} onChange={s.toggleVisuals}/> Visualisation</label>
 <label className="toggle"><input type="checkbox" checked={s.annotations} onChange={s.toggleAnnotations}/> Annotations</label>
 </div>;
 return <main className={aero?"experience wind-lab":"experience"} ref={container}>
 <Clock/>
 <header className="topbar"><button className="wordmark" onClick={onHome}><ArrowLeft size={18}/> AEROLAB</button><nav aria-label="Experiences">{(['aerodynamics','propulsion'] as const).map(id=><button key={id} aria-current={id===s.experience?'page':undefined} onClick={()=>onSwitch(id)}>{id}</button>)}</nav><button aria-label={fullscreen?'Exit fullscreen':'Fullscreen'} title="Fullscreen" onClick={toggleFullscreen}>{fullscreen?<Minimize size={19}/>:<Maximize size={19}/>}</button></header>
 <div className="workspace">
 {aero&&<div className="aero-toolbar">{toolbar}</div>}
 <section className="viewport" aria-label="3D viewport"><Suspense fallback={<div className="scene-error" role="status">Loading 3D exhibit…</div>}><Stage/></Suspense>
 <div className="scene-title"><p>{aero?'VIRTUAL WIND TUNNEL':s.experience+' / '+String(index+1).padStart(2,'0')}</p><h1>{chapter.title}</h1></div>
 <div className="scene-bottom"><span>{aero?"Stationary display model · conceptual":"Conceptual · not a simulation"}</span>{s.visuals&&<span className={"legend "+(aero&&chapter.id==="pressure"?"pressure-key":"")}>{aero&&chapter.id==="pressure"?<><i/><span>Lower · relative pressure · Higher</span></>:chapter.legend}</span>}</div>
 {message&&<p role="status" className="fullscreen-message">{message}</p>}
 </section>
 <div className="tools">{aero&&<InvestigationControls mode={chapter.id as Mode}/>}{!aero&&toolbar}{s.annotations&&<aside className="annotation" aria-label="Scientific annotation"><div><h2>{chapter.title}</h2><p>{chapter.explanation}</p></div><div><p>{chapter.reference}</p><a href={chapter.source} target="_blank" rel="noreferrer">Scientific reference ↗</a></div></aside>}</div>
 </div><Controls/>
 </main>;
}
