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

describe('classroom ratios across all supported conditions',()=>{
 it.each([
 ['half','half',.125],['half','reference',.25],['half','double',.5],
 ['reference','half',.5],['reference','reference',1],['reference','double',2],
 ['double','half',2],['double','reference',4],['double','double',8],
 ] as const)('motion %s and density %s yield %s times the reference',(v,rho,expected)=>{
  expect(pressureComparison(v,rho)).toBe(expected);
 });
 it('checks profile ordering and rejects unknown profiles',()=>{
  expect(()=>profileFraction('unknown' as never,.5)).toThrow(RangeError);
  for(const d of [.01,.1,.25,.5,.75,.99]){
   expect(profileFraction('turbulent',d)).toBeGreaterThan(profileFraction('laminar',d));
  }
 });
});
