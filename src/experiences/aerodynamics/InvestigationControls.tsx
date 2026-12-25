import {useInvestigation,selected,type Illustration} from './investigation';
import type {Mode} from './displayPaths';
import {useReplay} from '../../stores/replay';
import {pressureComparison} from './relationships';
import {RotateCcw} from 'lucide-react';
const descriptions:Record<Mode,string>={
 airflow:'Compare tracer motion and line spacing. The drawn path is unchanged; faster markers do not imply a different flow solution.',
 pressure:'Compare two teaching overlays: nose stagnation and a general pressure-recovery illustration. Neither is a computed surface field.',
 drag:'Compare the overall resistance direction with its two conceptual contributions. Arrow lengths are symbols, not force magnitudes.',
 boundary:'Compare two idealised profile sketches. Both start at zero wall speed; turbulent mixing generally produces a fuller profile.',
 separation:'Switch between attached and detached-flow sketches. This does not predict where separation occurs on a real vehicle.',
 wake:'Isolate the outer-flow illustration or reveal the disturbed downstream tracks. Density changes the number of displayed tracers only.'
};
export function InvestigationControls({mode}:{mode:Mode}){
 const settings=useInvestigation(s=>selected(s,mode));
 const compare=useInvestigation(s=>s.comparing===mode);
 const actions=useInvestigation.getState();
 const pick=<K extends Exclude<keyof Illustration,'lines'|'tracers'>>(key:K,label:string,options:readonly [Illustration[K],string][])=>
  <label className="experiment-field">{label}<select aria-label={label} value={settings[key]} onChange={e=>actions.change(mode,key,e.target.value as Illustration[K])}>{options.map(([v,name])=><option key={v} value={v}>{name}</option>)}</select></label>;
 return <section className="experiment-strip" aria-label="Investigation controls">
 <div className="experiment-row">
 {mode==='airflow'&&<>{pick('pace','Tracer speed',[['slow','Slow'],['normal','Normal'],['fast','Fast']])}{pick('density','Trace density',[['sparse','Sparse'],['standard','Standard'],['dense','Dense']])}<label className="experiment-check"><input type="checkbox" checked={settings.lines} onChange={e=>actions.change(mode,'lines',e.target.checked)}/> Streamlines</label><label className="experiment-check"><input type="checkbox" checked={settings.tracers} onChange={e=>actions.change(mode,'tracers',e.target.checked)}/> Tracers</label></>}
 {mode==='pressure'&&pick('pressure','Pressure illustration',[['nose','Nose stagnation'],['recovery','Pressure recovery']])}
 {mode==='drag'&&pick('drag','Force illustration',[['resultant','Overall resistance'],['contributions','Pressure & friction']])}
 {mode==='boundary'&&pick('boundary','Velocity profile',[['laminar','Laminar sketch'],['turbulent','Turbulent sketch']])}
 {mode==='separation'&&pick('separation','Flow illustration',[['attached','Attached'],['separated','Separated']])}
 {mode==='wake'&&<>{pick('wake','Wake illustration',[['outer','Outer flow'],['disturbed','Disturbed wake']])}{pick('density','Trace density',[['sparse','Sparse'],['standard','Standard'],['dense','Dense']])}</>}
 <div className="experiment-actions"><button aria-pressed={compare} onClick={()=>actions.compare(mode)}>{compare?'Return to my settings':'Compare default'}</button>
 <button onClick={()=>{actions.reset(mode);useReplay.getState().chapter(['airflow','pressure','drag','boundary','separation','wake'].indexOf(mode))}}><RotateCcw size={13}/> Reset experiment</button></div>
 </div>
 {(mode==='pressure'||mode==='drag')&&<div className="principle-row" aria-label="Classroom relationship example">
 <span className="principle-label">Classroom example <small>Independent of the 3D model</small></span>
 {pick('exampleMotion','Relative motion',[['half','Half'],['reference','Reference'],['double','Double']])}
 {pick('exampleDensity','Relative density',[['half','Half'],['reference','Reference'],['double','Double']])}
 <output aria-label="Relative dynamic pressure"><strong>{pressureComparison(settings.exampleMotion,settings.exampleDensity).toFixed(2)}×</strong> reference dynamic pressure</output>
 <a href="https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/dynamic-pressure/" target="_blank" rel="noreferrer">q ∝ ρv² ↗</a>
 </div>}
 <p className="experiment-note" aria-live="polite">{compare?'Default illustration · ':''}{descriptions[mode]}</p>
 </section>;
}
