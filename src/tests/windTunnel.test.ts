
import {describe,it,expect} from 'vitest';
import {traces,sampleTrace} from '../experiences/aerodynamics/displayPaths';
describe('illustrative dye tracks',()=>{
 it('provides distinct coherent paths and reduced economy counts',()=>{for(const m of ['airflow','separation','wake','boundary'] as const){const lines=traces(m);expect(lines.length).toBeGreaterThan(0);for(const line of lines)expect(line.points.every(p=>p.every(Number.isFinite))).toBe(true)}expect(traces('airflow',true).length).toBeLessThan(traces('airflow').length);expect(traces('wake').length).toBeGreaterThan(traces('airflow').length)});
 it('samples deterministically and wraps backwards',()=>{const t=traces('airflow')[0];expect(sampleTrace(t,.2)).toEqual(sampleTrace(t,.2));expect(sampleTrace(t,-.25)).toEqual(sampleTrace(t,.75));expect(t.points[0][0]).toBeGreaterThan(t.points[t.points.length-1][0])});
});


import {defaults,selected,useInvestigation,markerPace} from '../experiences/aerodynamics/investigation';
describe('independent conceptual investigations',()=>{
 it('compares default without losing the user case and resets only one exhibit',()=>{
  const s=useInvestigation.getState();s.resetAll();s.change('airflow','density','dense');s.change('boundary','boundary','turbulent');
  s.compare('airflow');expect(selected(useInvestigation.getState(),'airflow')).toEqual(defaults);
  s.compare('airflow');expect(selected(useInvestigation.getState(),'airflow').density).toBe('dense');
  s.reset('airflow');expect(selected(useInvestigation.getState(),'airflow')).toEqual(defaults);expect(selected(useInvestigation.getState(),'boundary').boundary).toBe('turbulent');
 });
 it('changes display density and pace without claiming a new physical flow field',()=>{
  const a=traces('airflow'),b=traces('airflow',false,{...defaults,density:'dense'}),c=traces('airflow',false,{...defaults,pace:'fast'});
  expect(b.length).toBeGreaterThan(a.length);expect(c[0].points).toEqual(a[0].points);expect(c[0].rate).toBeGreaterThan(a[0].rate);expect(markerPace('slow')).toBeLessThan(markerPace('fast'));
 });
 it('compares distinct schematic profiles and downstream patterns',()=>{
  const a=traces('boundary'),b=traces('boundary',false,{...defaults,boundary:'turbulent'});
  expect(a[0].rate).toBe(0);expect(b[0].rate).toBe(0);expect(b[2].rate).toBeGreaterThan(a[2].rate);
  expect(traces('separation',false,{...defaults,separation:'separated'}).length).toBeGreaterThan(traces('separation').length);
  expect(traces('wake',false,{...defaults,wake:'outer'}).length).toBeLessThan(traces('wake').length);
 });
});
