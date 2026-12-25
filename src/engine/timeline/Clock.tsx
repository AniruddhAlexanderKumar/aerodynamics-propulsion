import {useEffect} from 'react';
import {useReplay} from '../../stores/replay';
export function Clock(){
 useEffect(()=>{
  let frame=0,last=performance.now();
  const loop=(now:number)=>{frame=0;const delta=Math.min(.1,(now-last)/1000);last=now;useReplay.getState().tick(delta);if(useReplay.getState().playing&&!frame)frame=requestAnimationFrame(loop)};
  const sync=()=>{const {playing}=useReplay.getState();if(playing&&!frame){last=performance.now();frame=requestAnimationFrame(loop)}else if(!playing&&frame){cancelAnimationFrame(frame);frame=0}};
  const off=useReplay.subscribe((s,p)=>{if(s.playing!==p.playing)sync()});sync();
  return()=>{off();if(frame)cancelAnimationFrame(frame)};
 },[]);
 return null;
}
