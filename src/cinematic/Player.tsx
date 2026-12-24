import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Pause, Play, RotateCcw, Rewind, FastForward, Info, Camera, Repeat2 } from 'lucide-react';
import Scene from './Scene';
import Clock from './Clock';
import { useFilm, type CameraMode } from './store';
import { CHAPTERS, DURATION, FPS, MODES, chapterAt, flightAt, formatTime } from '../lib/flight';
const speeds=[-2,-1,0.25,0.5,1,1.5,2];
export default function Player(){
 const root=useRef<HTMLDivElement>(null);
 const [full,setFull]=useState(false),[error,setError]=useState(''),[references,setReferences]=useState(false);
 const time=useFilm(s=>s.time),playing=useFilm(s=>s.playing),speed=useFilm(s=>s.speed),mode=useFilm(s=>s.mode),camera=useFilm(s=>s.camera),annotations=useFilm(s=>s.annotations),range=useFilm(s=>s.range);
 const chapter=chapterAt(time),f=flightAt(time),active=MODES.find(m=>m.id===mode)!;
 useEffect(()=>{const change=()=>setFull(Boolean(document.fullscreenElement));document.addEventListener('fullscreenchange',change);return()=>document.removeEventListener('fullscreenchange',change);},[]);
 const toggleFull=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.current?.requestFullscreen();}catch{setError('Fullscreen unavailable in this browser or embed.');}};
 const startChapter=(i:number)=>{const c=CHAPTERS[i];useFilm.setState({time:c.start,playing:false,range:null});};
 const moveChapter=(direction:number)=>startChapter(Math.max(0,Math.min(CHAPTERS.length-1,CHAPTERS.findIndex(c=>c.id===chapter.id)+direction)));
 const togglePlayback=()=>{if(time>=(range?.[1]??DURATION)&&speed>0)useFilm.getState().setTime(range?.[0]??0);if(time<=(range?.[0]??0)&&speed<0)useFilm.getState().setTime(range?.[1]??DURATION);useFilm.getState().setPlaying(!playing);};
 const replay=()=>useFilm.setState({range:[chapter.start,chapter.end],time:chapter.start,playing:true,speed:1});
 return <div ref={root} className="experience">
  <Clock/><Scene onError={setError}/>
  {error&&<div className="render-error" role="alert">3D rendering issue: {error}. Enable WebGL or try a current browser.</div>}
  <header className="topbar"><div className="brand"><strong>AEROLAB<span>.</span></strong><small>FLIGHT STUDY / 001</small></div><div className="chapter-title"><small>CHAPTER {String(chapter.id).padStart(2,'0')} / 04</small><strong>{chapter.title}</strong></div><button className="round-icon" onClick={toggleFull} aria-label={full?'Exit fullscreen':'Enter fullscreen'}>{full?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button></header>
  <div className="chapter-caption"><span className="eyebrow">ASTERIA / FICTIONAL FLIGHT</span><h1>{chapter.subtitle}</h1><p>Conceptual aerospace visualisation — not a simulated launch</p></div>
  {annotations&&<aside className="science-note" aria-live="polite"><span className="eyebrow">FLIGHT ANNOTATION / {chapter.id>2?'AERODYNAMICS':'FLIGHT'}</span><h2>{chapter.id<=2?(chapter.id===1?'The vehicle at rest':'Propulsion and motion'):active.name}</h2><p>{chapter.id===1?'At rest on the launch platform, the vehicle has no drag from motion through still air.':chapter.id===2?'Thrust initiates ascent. Motion relative to the air creates aerodynamic forces.':active.caption}</p><a href={chapter.id<=2?'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/forces-on-a-rocket/':active.reference} target="_blank" rel="noreferrer">NASA Glenn · scientific source ↗</a>{mode==='pressure'&&chapter.id>2&&<div className="pressure-legend"><div/><small>LOW · RELATIVE PRESSURE · HIGH</small></div>}</aside>}
  <div className="tools"><div className="tools-label">VISUALISE</div><div className="mode-stack" role="group" aria-label="Aerodynamic visualisation">
   {MODES.map((m,i)=><button className={mode===m.id?'mode active':'mode'} key={m.id} aria-pressed={mode===m.id} onClick={()=>useFilm.getState().setMode(m.id)}><span>0{i+1}</span> {m.name}</button>)}
  </div><div className="tools-divider"/><label className="tools-label" htmlFor="camera">CAMERA</label>
  <select id="camera" value={camera} onChange={e=>useFilm.getState().setCamera(e.target.value as CameraMode)}><option value="director">Director</option><option value="orbit">Inspect / orbit</option><option value="close">Inspect / close</option><option value="wide">Inspect / wide</option></select>
  <button className="quiet-action" onClick={()=>useFilm.getState().setAnnotations(!annotations)} aria-pressed={annotations}><Info size={15}/>{annotations?'Hide':'Show'} notes</button>
  <button className="quiet-action" onClick={()=>setReferences(v=>!v)} aria-expanded={references}><Info size={15}/>Sources</button></div>
  {references&&<aside className="sources"><button className="close" aria-label="Close scientific sources" onClick={()=>setReferences(false)}>×</button><h3>Science & assumptions</h3><p>Scripted flight, pressure colours, drag arrows, flow, wake, separation and atmospheric density are conceptual. No CFD, numerical aerodynamics, actual flight trajectory or validated atmospheric values are calculated.</p><p><a href="https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/" target="_blank" rel="noreferrer">NASA Glenn Beginner's Guide</a> · <a href="https://openstax.org/books/university-physics-volume-1/pages/6-4-drag-force-and-terminal-speed" target="_blank" rel="noreferrer">OpenStax Physics</a></p><p>All rocket and environment geometry is original procedural work.</p></aside>}
  <footer className="editor"><div className="editor-top"><span>FLIGHT TIMELINE <i>/ SCRIPTED SEQUENCE</i></span><span className="timecode">{formatTime(time)} <i>/ {formatTime(DURATION)}</i></span></div>
  <div className="chapter-track">{CHAPTERS.map((c,i)=><button key={c.id} className={chapter.id===c.id?'track-chapter selected':'track-chapter'} style={{width:`${(c.end-c.start)/DURATION*100}%`}} onClick={()=>startChapter(i)} title={`Jump to ${c.title}`}><span>{String(i+1).padStart(2,'0')} — {c.title}</span></button>)}</div>
  <div className="scrub"><input type="range" min={0} max={DURATION} step={1/FPS} value={time} onChange={e=>useFilm.getState().setTime(Number(e.target.value))} aria-label="Flight timeline scrubber" style={{'--progress':`${time/DURATION*100}%`} as CSSProperties}/></div>
  <div className="transport"><div className="transport-group">
   <button className="icon-button" aria-label="Restart" title="Restart" onClick={()=>useFilm.setState({time:0,playing:false,range:null})}><RotateCcw size={17}/></button>
   <button className="icon-button" aria-label="Previous chapter" title="Previous chapter" onClick={()=>moveChapter(-1)}><ChevronLeft size={18}/></button>
   <button className="icon-button" aria-label="Previous frame" title="Previous frame" onClick={()=>useFilm.getState().step(-1)}><Rewind size={17}/></button>
   <button className="play-button" aria-label={playing?'Pause':'Play'} onClick={togglePlayback}>{playing?<Pause size={18} fill="currentColor"/>:<Play size={18} fill="currentColor"/>}</button>
   <button className="icon-button" aria-label="Next frame" title="Next frame" onClick={()=>useFilm.getState().step(1)}><FastForward size={17}/></button>
   <button className="icon-button" aria-label="Next chapter" title="Next chapter" onClick={()=>moveChapter(1)}><ChevronRight size={18}/></button>
   <button className={range?'icon-button replay-selected':'icon-button'} aria-label="Replay current chapter" title="Replay current chapter" onClick={replay}><Repeat2 size={17}/></button>
  </div><div className="transport-settings"><span>{f.atmosphere<0.2?'THIN AIR / CONCEPTUAL':'AERODYNAMIC EXHIBIT'}</span><label htmlFor="speed">SPEED</label>
   <select id="speed" value={speed} onChange={e=>useFilm.getState().setSpeed(Number(e.target.value))}>{speeds.map(v=><option key={v} value={v}>{v>0?`${v}×`:`${Math.abs(v)}× reverse`}</option>)}</select>
   <button className="icon-button" aria-label="Toggle camera inspection" title="Toggle camera inspection" onClick={()=>useFilm.getState().setCamera(camera==='director'?'orbit':'director')}><Camera size={17}/></button>
  </div></div></footer><span className="render-note">PROCEDURAL VISUALS · NOT CFD</span>
 </div>;
}
