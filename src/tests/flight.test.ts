import {describe,it,expect,beforeEach} from 'vitest';
import {sampleFlight,chapters,cues,END} from '../experiences/flight/story';
import {useFlight} from '../experiences/flight/state';
const state=()=>useFlight.getState();
describe('fictional film timeline',()=>{
 beforeEach(()=>state().reset());
 it('starts and remains stationary during the opening chapter',()=>{expect(sampleFlight(0)).toMatchObject({stage:0,rise:0,air:0,light:0});expect(sampleFlight(4.99).rise).toBe(0)});
 it('changes chapters at the exact authored cuts',()=>chapters.forEach((c,i)=>expect(sampleFlight(c.at).stage).toBe(i)));
 it('shows all scientific cues in order',()=>cues.forEach((c,i)=>expect(sampleFlight(c.at).cue).toBe(i)));
 it('reconstructs earlier states without history',()=>{const before=sampleFlight(16.7);sampleFlight(39);sampleFlight(0);expect(sampleFlight(16.7)).toEqual(before)});
 it('fades but does not erase the air illustration at the end',()=>{expect(sampleFlight(16).air).toBe(1);expect(sampleFlight(END).air).toBeGreaterThan(0);expect(sampleFlight(END).air).toBeLessThan(.25);expect(sampleFlight(END).cameraScale).toBeGreaterThan(1)});
 it('advances across chapters without looping and stops at the end',()=>{state().play();state().tick(13);expect(state().time).toBe(13);state().tick(100);expect(state()).toMatchObject({time:END,playing:false});state().play();expect(state()).toMatchObject({time:0,playing:true})});
 it('pauses, seeks, resumes, restarts and navigates chapters',()=>{state().play();state().tick(8);state().pause();state().tick(5);expect(state().time).toBe(8);state().seek(2);expect(state().time).toBe(2);state().play();state().tick(1);expect(state().time).toBe(3);state().chapter(3);expect(state()).toMatchObject({time:32,playing:false});state().reset();expect(state().time).toBe(0)});
 it('bounds invalid timestamps and preserves settings during seek',()=>{state().view('detail');state().toggle();state().seek(Infinity);expect(state()).toMatchObject({time:0,camera:'detail',overlays:false});state().seek(-10);expect(state().time).toBe(0);state().seek(100);expect(state().time).toBe(END)});
});
