import {create} from 'zustand';
import type {Mode} from './displayPaths';

export type Illustration = {
  pace: 'slow'|'normal'|'fast';
  density: 'sparse'|'standard'|'dense';
  pressure: 'nose'|'recovery';
  drag: 'resultant'|'contributions';
  boundary: 'laminar'|'turbulent';
  separation: 'attached'|'separated';
  wake: 'outer'|'disturbed';
};
export const defaults: Illustration = {
  pace:'normal',density:'standard',pressure:'nose',drag:'resultant',
  boundary:'laminar',separation:'attached',wake:'disturbed'
};
type Cases = Record<Mode, Illustration>;
const fresh = ():Cases => Object.fromEntries(
  ['airflow','pressure','drag','boundary','separation','wake'].map(m=>[m,{...defaults}])
) as Cases;
interface Investigation {
  cases: Cases;
  comparing: Mode|null;
  change: <K extends keyof Illustration>(mode:Mode,key:K,value:Illustration[K])=>void;
  reset: (mode:Mode)=>void;
  compare: (mode:Mode)=>void;
  resetAll:()=>void;
}
export const useInvestigation = create<Investigation>(set=>({
  cases:fresh(),comparing:null,
  change:(mode,key,value)=>set(s=>({cases:{...s.cases,[mode]:{...s.cases[mode],[key]:value}},comparing:null})),
  reset:mode=>set(s=>({cases:{...s.cases,[mode]:{...defaults}},comparing:null})),
  compare:mode=>set(s=>({comparing:s.comparing===mode?null:mode})),
  resetAll:()=>set({cases:fresh(),comparing:null})
}));
export function selected(s:Investigation,mode:Mode):Illustration {
  return s.comparing===mode?defaults:s.cases[mode];
}
// These are animation/diagram settings, not a velocity field or test conditions.
export const markerPace = (pace:Illustration['pace'])=>({slow:.5,normal:1,fast:1.8}[pace]);
export const densityCount = (density:Illustration['density'],low:boolean)=>
  ({sparse:2,standard:low?3:4,dense:low?4:6}[density]);
