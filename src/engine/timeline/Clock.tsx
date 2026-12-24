
import {useEffect} from 'react';
import {useReplay} from '../../stores/replay';
export function Clock(){
 useEffect(()=>{let frame=0;let last=performance.now();const loop=(now:number)=>{const delta=Math.min(.1,(now-last)/1000);last=now;useReplay.getState().tick(delta);frame=requestAnimationFrame(loop)};frame=requestAnimationFrame(loop);return()=>cancelAnimationFrame(frame)},[]);
 return null;
}
