import {create} from 'zustand';
import {END,clamp,chapters} from './story';
export type Perspective='cinematic'|'side'|'detail';
interface State {time:number;playing:boolean;overlays:boolean;camera:Perspective;cameraVersion:number;quality:'standard'|'economy';reset:()=>void;seek:(t:number)=>void;chapter:(n:number)=>void;play:()=>void;pause:()=>void;tick:(dt:number)=>void;toggle:()=>void;view:(v:Perspective)=>void;setQuality:(q:State['quality'])=>void}
export const useFlight=create<State>((set,get)=>({
 time:0,playing:false,overlays:true,camera:'cinematic',cameraVersion:0,quality:'standard',
 reset:()=>set(s=>({time:0,playing:false,overlays:true,camera:'cinematic',cameraVersion:s.cameraVersion+1})),
 seek:t=>set({time:clamp(Number.isFinite(t)?t:0,0,END),playing:false}),
 chapter:n=>get().seek(chapters[n]?.at??0),
 play:()=>set(s=>({time:s.time>=END?0:s.time,playing:true})),
 pause:()=>set({playing:false}),
 tick:dt=>set(s=>{if(!s.playing)return s;const time=clamp(s.time+Math.max(0,Number.isFinite(dt)?dt:0),0,END);return {time,playing:time<END}}),
 toggle:()=>set(s=>({overlays:!s.overlays})),
 view:camera=>set(s=>({camera,cameraVersion:s.cameraVersion+1})),
 setQuality:quality=>set({quality})
}));
