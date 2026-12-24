import { create } from 'zustand';
import { clamp, DURATION, FPS, type Mode } from '../lib/flight';
export type CameraMode = 'director' | 'orbit' | 'close' | 'wide';
type FilmState = { time:number; playing:boolean; speed:number; mode:Mode; camera:CameraMode; annotations:boolean; range:[number,number]|null;
 setTime:(v:number)=>void; setPlaying:(v:boolean)=>void; setSpeed:(v:number)=>void; setMode:(v:Mode)=>void; setCamera:(v:CameraMode)=>void; setAnnotations:(v:boolean)=>void;
 step:(frames:number)=>void; setRange:(v:[number,number]|null)=>void; };
export const useFilm = create<FilmState>(set=>({
 time:0, playing:false, speed:1, mode:'airflow', camera:'director', annotations:true, range:null,
 setTime:time=>set({time:clamp(time,0,DURATION)}), setPlaying:playing=>set({playing}), setSpeed:speed=>set({speed}),
 setMode:mode=>set({mode}), setCamera:camera=>set({camera}), setAnnotations:annotations=>set({annotations}), setRange:range=>set({range}),
 step:frames=>set(s=>({time:clamp(s.time+frames/FPS,0,DURATION),playing:false}))
}));
