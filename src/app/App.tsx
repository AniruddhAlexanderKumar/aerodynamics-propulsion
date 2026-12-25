
import {useState} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {type ExperienceId} from '../content/exhibits';
import {useReplay} from '../stores/replay';
import {Experience} from '../components/Experience';
import {FlightExperience} from '../experiences/flight/FlightExperience';
export default function App(){
 const [active,setActive]=useState<ExperienceId|null>(null);
 const enter=(id:ExperienceId)=>{if(id===active)return;useReplay.getState().enter(id);setActive(id)};
 const home=()=>{useReplay.getState().pause();setActive(null)};
 if(active==='aerodynamics')return <FlightExperience onHome={home} onSwitch={enter}/>;
 if(active)return <Experience onHome={home} onSwitch={enter}/>;
 return <main className="selection"><header className="selection-header"><span className="wordmark">AEROLAB</span><span>IB Personal Project · Aerospace</span></header>
 <div className="selection-body"><h1>Select an experience</h1><div className="experience-choices">
 <button className="choice aero-choice" onClick={()=>enter('aerodynamics')}><div className="choice-art" aria-hidden="true"><div className="flight-choice-art"><div className="flight-choice-orbit"/><div className="capsule"/></div></div><div className="choice-caption"><div><h2>Aerodynamics</h2><p>Explore how air interacts with an aerospace body.</p></div><ArrowUpRight size={27}/></div></button>
 <button className="choice prop-choice" onClick={()=>enter('propulsion')}><div className="choice-art" aria-hidden="true"><div className="orbit o1"/><div className="orbit o2"/><div className="orbit o3"/><div className="energy-core"/></div><div className="choice-caption"><div><h2>Propulsion</h2><p>Explore momentum, forces and propulsion concepts.</p></div><ArrowUpRight size={27}/></div></button>
 </div></div><footer>Conceptual educational visualisations · No measured or simulated flight data</footer></main>
}
