import {describe,it,expect} from 'vitest';
import {factor,pressureComparison,profileFraction} from '../experiences/aerodynamics/relationships';
describe('independent classroom relationship comparisons',()=>{
 it('reproduces reference, linear density and square motion ratios',()=>{
  expect(pressureComparison('reference','reference')).toBe(1);
  expect(pressureComparison('reference','double')).toBe(2);
  expect(pressureComparison('double','reference')).toBe(4);
  expect(pressureComparison('double','half')).toBe(2);
  expect(pressureComparison('half','half')).toBe(.125);
 });
 it('rejects unknown settings and invalid diagram distances',()=>{
  expect(()=>factor('invalid' as never)).toThrow(RangeError);
  for(const n of [-.1,1.1,NaN,Infinity])expect(()=>profileFraction('laminar',n)).toThrow(RangeError);
 });
 it('both illustrative profiles meet wall and outer references',()=>{
  for(const kind of ['laminar','turbulent'] as const){
   expect(profileFraction(kind,0)).toBe(0);expect(profileFraction(kind,1)).toBe(1);
  }
  expect(profileFraction('turbulent',.25)).toBe(.5);
  expect(profileFraction('laminar',.25)).toBe(.25);
 });
});
