
import {describe,it,expect} from 'vitest';
import {traces,sampleTrace} from '../experiences/aerodynamics/displayPaths';
describe('illustrative dye tracks',()=>{
 it('provides distinct coherent paths and reduced economy counts',()=>{for(const m of ['airflow','separation','wake','boundary'] as const){const lines=traces(m);expect(lines.length).toBeGreaterThan(0);for(const line of lines)expect(line.points.every(p=>p.every(Number.isFinite))).toBe(true)}expect(traces('airflow',true).length).toBeLessThan(traces('airflow').length);expect(traces('wake').length).toBeGreaterThan(traces('airflow').length)});
 it('samples deterministically and wraps backwards',()=>{const t=traces('airflow')[0];expect(sampleTrace(t,.2)).toEqual(sampleTrace(t,.2));expect(sampleTrace(t,-.25)).toEqual(sampleTrace(t,.75));expect(t.points[0][0]).toBeGreaterThan(t.points[t.points.length-1][0])});
});
