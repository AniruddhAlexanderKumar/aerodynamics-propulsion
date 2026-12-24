import { describe,it,expect } from 'vitest';
import { flightAt, chapterAt, CHAPTERS, DURATION, advance, tracerAt, FPS } from './flight';
describe('deterministic cinematic flight',()=>{
 it('has contiguous chapters',()=>{expect(CHAPTERS[0].start).toBe(0);expect(CHAPTERS[3].end).toBe(DURATION);CHAPTERS.slice(1).forEach((c,i)=>expect(c.start).toBe(CHAPTERS[i].end));});
 it('seeking backward reproduces state',()=>{const before=flightAt(112.5);flightAt(170);flightAt(6);expect(flightAt(112.5)).toEqual(before);expect(tracerAt(7,112.5)).toBe(tracerAt(7,112.5));});
 it('clamps time at ends',()=>{expect(flightAt(-10)).toEqual(flightAt(0));expect(flightAt(200)).toEqual(flightAt(180));});
 it('handles chapter boundaries',()=>{expect(chapterAt(35).id).toBe(2);expect(chapterAt(80).id).toBe(3);expect(chapterAt(137).id).toBe(4);});
 it('advances in both directions',()=>{expect(advance(179,2,1)).toEqual({time:180,ended:true});expect(advance(1,2,-1)).toEqual({time:0,ended:true});expect(advance(90,1/FPS,1).time).toBeCloseTo(90+1/FPS);});
 it('respects section replay',()=>{expect(advance(79,2,1,[35,80])).toEqual({time:80,ended:true});});
 it('depicts thinning air',()=>{expect(flightAt(170).atmosphere).toBeLessThan(flightAt(90).atmosphere);});
});
