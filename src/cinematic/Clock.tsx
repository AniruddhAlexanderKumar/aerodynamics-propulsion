import { useEffect } from 'react';
import { useFilm } from './store';
import { advance, DURATION } from '../lib/flight';
/** Single clock for rocket, camera, environment, effects and text. */
export default function Clock() {
 useEffect(()=>{
  let frame=0,last=0;
  const tick=(now:number)=>{ if(last){ const dt=Math.min((now-last)/1000,0.08); const s=useFilm.getState();
    if(s.playing){const result=advance(s.time,dt,s.speed,s.range??[0,DURATION]);s.setTime(result.time);if(result.ended)s.setPlaying(false);}
  }last=now;frame=requestAnimationFrame(tick);};
  frame=requestAnimationFrame(tick);
  const visibility=()=>{if(document.hidden)useFilm.getState().setPlaying(false);last=0;};
  document.addEventListener('visibilitychange',visibility);
  return ()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',visibility);};
 },[]);
 return null;
}
