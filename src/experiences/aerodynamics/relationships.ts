/**
 * Abstract classroom relationships, intentionally independent of all 3D geometry.
 * Ratios compare an unspecified reference condition; no dimensions, coefficients,
 * physical velocities, fluids, vehicle forces, or physical design outputs.
 */
export type RelativeSetting='half'|'reference'|'double';
const factors:Record<RelativeSetting,number>={half:.5,reference:1,double:2};
export function factor(setting:RelativeSetting):number {
 const f=factors[setting];
 if(!Number.isFinite(f))throw new RangeError('Invalid relative classroom setting');
 return f;
}
export function pressureComparison(motion:RelativeSetting,density:RelativeSetting):number {
 const v=factor(motion),rho=factor(density);
 return rho*v*v;
}
/** General teaching curves, not empirical or CFD boundary-layer laws.
 * Both have zero velocity at the diagram wall and reach the reference value.
 */
export function profileFraction(kind:'laminar'|'turbulent',distance:number):number{
 if(kind!=='laminar'&&kind!=='turbulent')throw new RangeError('Unknown teaching profile');
 if(!Number.isFinite(distance)||distance<0||distance>1)throw new RangeError('Diagram distance must be between zero and one');
 return kind==='laminar'?distance:Math.sqrt(distance);
}
