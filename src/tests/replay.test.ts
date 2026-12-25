
import {describe,it,expect,beforeEach} from 'vitest';
import {sample,duration,advance,cycle,FPS,CHAPTER_SECONDS} from '../engine/timeline/model';
import {useReplay} from '../stores/replay';
import {exhibits} from '../content/exhibits';
const state=()=>useReplay.getState();
describe('deterministic replay',()=>{
 beforeEach(()=>state().enter('aerodynamics'));
 it('selects both experience chapter sets',()=>{expect(exhibits.aerodynamics).toHaveLength(6);expect(exhibits.propulsion).toHaveLength(11);state().enter('propulsion');expect(state().time).toBe(0);expect(state().experience).toBe('propulsion')});
 it('handles exact boundaries and end',()=>{expect(sample(CHAPTER_SECONDS,7).index).toBe(1);expect(sample(duration(7),7)).toMatchObject({index:6,phase:1})});
 it('restores identical derived state on rewind',()=>{state().seek(17.25);const original=sample(state().time,7);state().seek(72);state().seek(17.25);expect(sample(state().time,7)).toEqual(original)});
 it('clamps and stops at endpoints',()=>{state().enter('propulsion');state().seek(153);state().rate(2);state().play();state().tick(2);expect(state().time).toBe(154);expect(state().playing).toBe(false);state().rate(-1);state().seek(.2);state().play();state().tick(.4);expect(state().time).toBe(0);expect(state().playing).toBe(false)});
 it('loops within the selected aerodynamic investigation',()=>{state().chapter(2);state().play();state().tick(15);expect(state().time).toBe(29);expect(state().playing).toBe(true);state().rate(-1);state().tick(2);expect(state().time).toBe(41)});
 it('pauses on seeking, and steps frames',()=>{state().play();state().seek(2+1/FPS);expect(state().playing).toBe(false);expect(state().time).toBeCloseTo(2+1/FPS)});
 it('advances in either direction',()=>{expect(advance(8,2,-2,7)).toBe(4);expect(advance(4,2,2,7)).toBe(8);expect(cycle(-.1)).toBeCloseTo(.9)});
 it('resets and toggles independent inspection state',()=>{state().toggleVisuals();state().toggleAnnotations();state().setCamera('side');expect(state().visuals).toBe(false);expect(state().annotations).toBe(false);state().enter('propulsion');expect(state()).toMatchObject({visuals:true,annotations:true,camera:'overview',playing:false})});
});
