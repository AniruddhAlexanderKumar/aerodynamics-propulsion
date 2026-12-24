import { describe, expect, it } from 'vitest';
import {
  BASE_RADIUS,
  BASE_U,
  NOSE_U,
  buildStreamlinePaths,
  classifyFlow,
  generateStreamline,
  pressureColor,
  pressureProxy,
  profileRadius,
  qualitativeDragIndex,
  separationStation,
  transitionStation,
} from './aero';

/**
 * Tests for the qualitative aero model. These verify *internal consistency
 * of the illustration* (geometry stays outside the body, pressure ordering
 * nose > shoulder, monotonic regime rules) — they do not and cannot verify
 * aerodynamic accuracy, because no CFD/physical prediction is claimed.
 */

const near = (actual: number, expected: number, tol = 1e-9) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tol);

describe('body profile', () => {
  it('radius is ~0 at the nose tip, 1.0 amidships, and 0.62 at the base', () => {
    near(profileRadius(NOSE_U), 0.02, 1e-12);
    near(profileRadius(0), 1.0, 1e-9);
    near(profileRadius(BASE_U), 0.62, 1e-12);
    near(BASE_RADIUS, 0.62, 1e-12);
  });

  it('radius is zero outside the body and never exceeds the max radius', () => {
    expect(profileRadius(NOSE_U - 1)).toBe(0);
    expect(profileRadius(BASE_U + 1)).toBe(0);
    for (let u = NOSE_U; u <= BASE_U; u += 0.05) {
      const r = profileRadius(u);
      expect(r).toBeGreaterThanOrEqual(0);
      expect(r).toBeLessThanOrEqual(1.0 + 1e-9);
    }
  });

  it('the parallel section keeps radius 1.0 between stations', () => {
    near(profileRadius(-0.2), 1.0);
    near(profileRadius(0.8), 1.0);
    near(profileRadius(1.6), 1.0);
  });
});

describe('illustrative pressure proxy (ordering only)', () => {
  it('nose stagnation is the highest pressure region', () => {
    const nose = pressureProxy(NOSE_U + 0.05, 0, 0);
    const shoulder = pressureProxy(-2.2, 0, 0);
    const mid = pressureProxy(0.5, 0, 0);
    expect(nose).toBeGreaterThan(0.8);
    expect(shoulder).toBeLessThan(-0.3); // suction peak
    expect(mid).toBeGreaterThan(shoulder);
    expect(mid).toBeLessThan(nose);
  });

  it('base pressure is low', () => {
    expect(pressureProxy(BASE_U - 0.05, 0, 0)).toBeLessThan(-0.3);
  });

  it('positive AoA raises underside (windward) pressure relative to the top', () => {
    const bottom = pressureProxy(-1.5, -1, 12);
    const top = pressureProxy(-1.5, 1, 12);
    expect(bottom).toBeGreaterThan(top);
    // and reversing incidence reverses the asymmetry
    expect(pressureProxy(-1.5, -1, -12)).toBeLessThan(pressureProxy(-1.5, 1, -12));
  });

  it('values stay in [−1, 1] over the whole surface and colour ramp is finite', () => {
    for (let u = NOSE_U; u <= BASE_U; u += 0.2) {
      for (const ry of [-1, -0.5, 0, 0.5, 1]) {
        const p = pressureProxy(u, ry, 15);
        expect(p).toBeGreaterThanOrEqual(-1);
        expect(p).toBeLessThanOrEqual(1);
        for (const c of pressureColor(p)) {
          expect(Number.isFinite(c)).toBe(true);
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThanOrEqual(1);
        }
      }
    }
  });
});

describe('streamlines stay outside the body', () => {
  it('at zero incidence no streamline point penetrates the body surface', () => {
    const paths = buildStreamlinePaths(2, 0);
    expect(paths.length).toBeGreaterThan(50);
    for (const path of paths) {
      for (const [x, y, z] of path) {
        if (x >= NOSE_U && x <= BASE_U) {
          const radial = Math.hypot(y, z);
          expect(radial).toBeGreaterThanOrEqual(profileRadius(x) - 1e-9);
        }
      }
    }
  });

  it('flow starts on the tunnel axis upstream and ends downstream', () => {
    const pts = generateStreamline(0.95, 0, 0);
    near(pts[0][0], -12, 1e-9);
    near(pts[pts.length - 1][0], 13, 1e-9);
    // first point sits on its seed circle around the tunnel axis
    near(Math.hypot(pts[0][1], pts[0][2]), 0.95, 1e-9);
  });

  it('core streamlines contract into the wake behind the base', () => {
    const pts = generateStreamline(0.45, 0, 0);
    const atBase = pts.find(([x]) => Math.abs(x - BASE_U) < 0.13)!;
    const farWake = pts[pts.length - 1];
    const rBase = Math.hypot(atBase[1], atBase[2]);
    const rWake = Math.hypot(farWake[1], farWake[2]);
    expect(rBase).toBeGreaterThanOrEqual(BASE_RADIUS); // pushed out at the base
    expect(rWake).toBeLessThan(rBase); // contracted into the wake core
  });

  it('outer streamlines are nearly unaffected far downstream', () => {
    const pts = generateStreamline(2.9, Math.PI / 2, 0);
    const last = pts[pts.length - 1];
    near(Math.hypot(last[1], last[2]), 2.9, 1e-9);
  });

  it('incidence bends the paths (top/bottom asymmetry appears)', () => {
    const up = generateStreamline(0.95, 0, 12); // seed above axis
    const down = generateStreamline(0.95, Math.PI, 12); // seed below axis
    const yUp = up.find(([x]) => Math.abs(x) < 0.13)![1];
    const yDown = down.find(([x]) => Math.abs(x) < 0.13)![1];
    // Nose-up pitch: at x≈−2 the body centreline sits at y = −x·tan12° ≈ +0.43.
    // The upper seed (rho 0.95, unpushed there) rides at ≈0.43+0.95 = 1.38,
    // while the lower seed mirrors it about the pitched centreline at
    // ≈0.43−0.95 = −0.52 — i.e. the whole bundle follows the pitched body,
    // which a horizontal (zero-incidence) path would not do.
    const yUpNose = up.find(([x]) => Math.abs(x + 2) < 0.13)![1];
    const yDownNose = down.find(([x]) => Math.abs(x + 2) < 0.13)![1];
    expect(Math.abs(yUp)).toBeGreaterThan(0);
    expect(yDownNose).toBeGreaterThan(-0.65);
    expect(yDownNose).toBeLessThan(-0.4);
    expect(yUpNose).toBeGreaterThan(1.25);
    expect(yUpNose).toBeLessThan(1.5);
  });
});

describe('qualitative regime rules (ordinal, illustrative)', () => {
  it('classifyFlow escalates with |AoA| and is sign-symmetric', () => {
    expect(classifyFlow(0).level).toBe(0);
    expect(classifyFlow(3.9).level).toBe(0);
    expect(classifyFlow(4).level).toBe(1);
    expect(classifyFlow(8).level).toBe(2);
    expect(classifyFlow(-10).level).toBe(2);
  });

  it('transition moves upstream (towards nose) as speed increases', () => {
    expect(transitionStation(40, 0)).toBeLessThan(transitionStation(5, 0));
  });

  it('separation moves upstream with incidence and earlier on the leeward (top) side', () => {
    expect(separationStation(12, 1)).toBeLessThan(separationStation(12, -1));
    expect(separationStation(12, 0)).toBeLessThan(separationStation(2, 0));
  });

  it('drag-trend index increases with incidence and speed, clamped elsewhere', () => {
    expect(qualitativeDragIndex(12, 20)).toBeGreaterThan(qualitativeDragIndex(0, 20));
    expect(qualitativeDragIndex(0, 40)).toBeGreaterThan(qualitativeDragIndex(0, 5));
    const v = qualitativeDragIndex(15, 40);
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThanOrEqual(1);
  });
});
