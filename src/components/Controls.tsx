
import {useState} from 'react';
import {Play,Pause,SkipBack,SkipForward,Rewind,FastForward,RotateCcw,StepBack,StepForward} from 'lucide-react';
import {useReplay} from '../stores/replay';
import {exhibits} from '../content/exhibits';
import {sample,duration,stamp,FPS} from '../engine/timeline/model';
export function Controls(){
 const [expanded,setExpanded]=useState(false);const mode=useReplay(s=>s.experience);const snapshot=useReplay(s=>[s.playing,s.speed,(!expanded&&mode==='aerodynamics')?0:s.time].join('|'));const s=useReplay.getState();void snapshot;const chapters=exhibits[s.experience],end=duration(chapters.length),index=sample(s.time,chapters.length).index;
 const jump=(n:number)=>s.chapter(Math.max(0,Math.min(chapters.length-1,index+n)));
 const run=(rate:number)=>{s.rate(rate);s.play()};
 const aero=s.experience==='aerodynamics';
 return <section className={aero?'transport tunnel-transport':'transport'} aria-label="Playback controls">
 {(!aero||expanded)&&<><div className="chapter-strip" aria-label="Chapters">{chapters.map((chapter,i)=><button type="button" key={chapter.id} aria-current={index===i?'step':undefined} onClick={()=>s.chapter(i)}>{chapter.title}</button>)}</div>
 <div className="scrub"><output aria-label="Current time">{stamp(s.time)}</output><input aria-label="Timeline" type="range" min={0} max={end} step={1/FPS} value={s.time} onChange={e=>s.seek(Number(e.target.value))}/><span>{stamp(end)}</span></div></>}
 <div className="transport-row">
 <div className="transport-buttons">
 {(!aero||expanded)&&<><button title="Restart" aria-label="Restart" onClick={()=>s.seek(0)}><RotateCcw size={16}/></button>
 <button title="Previous chapter" aria-label="Previous chapter" onClick={()=>jump(-1)} disabled={index===0}><SkipBack size={17}/></button>
 <button title="Reverse playback" aria-label="Reverse playback" onClick={()=>run(-Math.abs(s.speed))}><Rewind size={18}/></button>
 <button title="Previous frame" aria-label="Previous frame" onClick={()=>s.seek(s.time-1/FPS)}><StepBack size={17}/></button></>}
 <button className="play" title={s.playing?'Pause':'Play'} aria-label={s.playing?'Pause':'Play'} onClick={s.playing?s.pause:s.play}>{s.playing?<Pause size={19}/>:<Play size={19}/>}</button>
 {(!aero||expanded)&&<><button title="Next frame" aria-label="Next frame" onClick={()=>s.seek(s.time+1/FPS)}><StepForward size={17}/></button>
 <button title="Forward playback" aria-label="Forward playback" onClick={()=>run(Math.abs(s.speed))}><FastForward size={18}/></button>
 <button title="Next chapter" aria-label="Next chapter" onClick={()=>jump(1)} disabled={index===chapters.length-1}><SkipForward size={17}/></button></>}
 </div>
 {aero&&<button className="advanced-toggle" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>Timeline {expanded?"−":"+"}</button>}
 <label className="speed">Speed <select aria-label="Playback speed" value={s.speed} onChange={e=>s.rate(Number(e.target.value))}>{[-2,-1,-.5,.5,1,2].map(n=><option key={n} value={n}>{n}×</option>)}</select></label>
 </div>
 </section>
}
