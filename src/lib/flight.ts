/** All values here are presentation units and conceptual illustrations, not flight measurements. */
export const DURATION = 180;
export const FPS = 30;
export type Mode = 'airflow' | 'pressure' | 'drag' | 'wake' | 'separation' | 'density';
export const CHAPTERS = [
  { id: 1, title: 'Pre-launch', start: 0, end: 35, subtitle: 'The quiet before flight' },
  { id: 2, title: 'Lift-off', start: 35, end: 80, subtitle: 'Leaving the launch platform' },
  { id: 3, title: 'Atmospheric ascent', start: 80, end: 137, subtitle: 'Moving through the air' },
  { id: 4, title: 'Upper atmosphere', start: 137, end: 180, subtitle: 'Where the air thins' },
] as const;
export const MODES: { id: Mode; name: string; caption: string; reference: string }[] = [
  { id: 'airflow', name: 'Airflow', caption: 'Qualitative streamlines curve around the nose, body and fins. Their pattern is not computed from CFD.', reference: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/streamlines/' },
  { id: 'pressure', name: 'Pressure', caption: 'Relative surface pressure is symbolised by colour, with high pressure near the stagnation region. No pressure values are calculated.', reference: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/pressure/' },
  { id: 'drag', name: 'Drag', caption: 'Drag acts against motion relative to the surrounding air. The arrow is directional, not a measured force.', reference: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag-equation/' },
  { id: 'wake', name: 'Wake', caption: 'Disturbed, potentially recirculating flow can form behind the rocket body. These wake rings are conceptual.', reference: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag/' },
  { id: 'separation', name: 'Flow separation', caption: 'Under adverse pressure gradients, a boundary layer can detach from a surface. The illustrated departure is a qualitative example.', reference: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/boundary-layer/' },
  { id: 'density', name: 'Atmospheric density', caption: 'Atmospheric density generally decreases with altitude. Particle abundance is a visual metaphor, not measured air density.', reference: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/earth-atmosphere-equation/' },
];
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export function smooth(a: number, b: number, x: number) { const t = clamp((x-a)/(b-a), 0, 1); return t*t*(3-2*t); }
export const chapterAt = (t: number) => CHAPTERS.find(c => t < c.end) ?? CHAPTERS[3];
export const formatTime = (t: number) => [Math.floor(t/60), Math.floor(t%60)].map(n => String(n).padStart(2,'0')).join(':');
export function flightAt(time: number) {
  const t = clamp(time, 0, DURATION);
  const sky = smooth(72, 171, t);
  return { t, chapter: chapterAt(t), y: 3.4 + 5.5*smooth(32,65,t) + 9.5*smooth(37,170,t), pitch: smooth(81,156,t)*0.17,
    altitude01: smooth(35,177,t), atmosphere: 1-0.94*smooth(87,177,t), exhaust: smooth(33,40,t)*(1-0.55*smooth(132,166,t)),
    skyMix: sky, stars: smooth(125,171,t), visualStrength: smooth(70,91,t)*(1-0.94*smooth(87,177,t)) };
}
export function tracerAt(seed: number, time: number, speed = 1) { return ((seed*0.61803398875 + time*speed*0.10)%1+1)%1; }
export function advance(time: number, dt: number, rate: number, range: [number,number] = [0,DURATION]) {
  const next = time+dt*rate;
  if(rate>=0 && next>=range[1]) return {time:range[1],ended:true};
  if(rate<0 && next<=range[0]) return {time:range[0],ended:true};
  return {time:clamp(next,range[0],range[1]),ended:false};
}
