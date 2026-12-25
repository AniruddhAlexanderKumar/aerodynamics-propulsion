
import {create} from 'zustand';
import {exhibits,type ExperienceId} from '../content/exhibits';
import {advance,clamp,duration,CHAPTER_SECONDS} from '../engine/timeline/model';
type Camera='overview'|'side'|'detail';
interface Replay {quality:'standard'|'economy';setQuality:(quality:'standard'|'economy')=>void; experience:ExperienceId;time:number;playing:boolean;speed:number;annotations:boolean;visuals:boolean;camera:Camera;cameraRevision:number;
 enter:(id:ExperienceId)=>void;seek:(time:number)=>void;chapter:(index:number)=>void;play:()=>void;pause:()=>void;rate:(speed:number)=>void;tick:(delta:number)=>void;toggleAnnotations:()=>void;toggleVisuals:()=>void;setCamera:(camera:Camera)=>void; }
export const useReplay=create<Replay>((set,get)=>({
 quality:'standard',setQuality:quality=>set({quality}),experience:'aerodynamics',time:0,playing:false,speed:1,annotations:true,visuals:true,camera:'overview',cameraRevision:0,
 enter:experience=>set(s=>({experience,time:0,playing:false,speed:1,annotations:true,visuals:true,camera:'overview',cameraRevision:s.cameraRevision+1})),
 seek:time=>set(s=>({time:clamp(time,0,duration(exhibits[s.experience].length)),playing:false})),
 chapter:index=>get().seek(index*CHAPTER_SECONDS),
 play:()=>set(s=>{const end=duration(exhibits[s.experience].length);if(s.experience==='aerodynamics')return {playing:true,time:Math.min(s.time,end-1e-6)};return {playing:true,time:s.speed>0&&s.time>=end?0:s.speed<0&&s.time<=0?end:s.time}}),
 pause:()=>set({playing:false}),
 rate:speed=>set({speed}),
 tick:delta=>set(s=>{if(!s.playing)return s;const count=exhibits[s.experience].length;if(s.experience==='aerodynamics'){const start=Math.min(count-1,Math.floor(s.time/CHAPTER_SECONDS))*CHAPTER_SECONDS;const local=((s.time-start+delta*s.speed)%CHAPTER_SECONDS+CHAPTER_SECONDS)%CHAPTER_SECONDS;return {time:start+local,playing:true}}const time=advance(s.time,delta,s.speed,count);return {time,playing:time>0&&time<duration(count)};}),
 toggleAnnotations:()=>set(s=>({annotations:!s.annotations})),
 toggleVisuals:()=>set(s=>({visuals:!s.visuals})),
 setCamera:camera=>set(s=>({camera,cameraRevision:s.cameraRevision+1}))
}));
