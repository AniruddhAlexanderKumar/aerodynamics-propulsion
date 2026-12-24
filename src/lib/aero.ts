/**
 * AeroLab qualitative aerodynamics model.
 *
 * SCIENTIFIC INTEGRITY: everything in this module is an *illustrative,
 * conceptual* representation for education. There are deliberately:
 *   - no CFD equations, no solved flow field;
 *   - no pressure values in Pa, no Cp, Cd or Cl numbers presented as results;
 *   - no measured or experimental data of any kind.
 * The functions below encode only well-known qualitative behaviour:
 * a stagnation region at the nose, a suction peak just behind the nose
 * shoulder, pressure recovery along the body, low base pressure, boundary
 * layer growth downstream, earlier transition to turbulence at higher
 * speed, and aft flow separation becoming likely at larger angles of
 * attack. Ordinal indicators ("drag trend") are normalised teaching aids,
 * labelled as qualitative everywhere they appear in the UI.
 *
 * All functions are pure so the geometry/logic can be unit-tested
 * (`aero.test.ts`) without rendering.
 */

export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smooth (cosine) interpolation between station data. */
function stationInterp(stations: readonly (readonly [number, number])[], x: number): number {
  if (x <= stations[0][0]) return stations[0][1];
  for (let i = 1; i < stations.length; i++) {
    if (x <= stations[i][0]) {
      const [x0, y0] = stations[i - 1];
      const [x1, y1] = stations[i];
      const t = (x - x0) / (x1 - x0);
      const s = 0.5 - 0.5 * Math.cos(t * Math.PI); // smoothstep-ish, zero slope at ends
      return y0 + (y1 - y0) * s;
    }
  }
  return stations[stations.length - 1][1];
}

/* ------------------------------------------------------------------ */
/* Rocket body profile (axial coordinate u: nose −3.2 → base +2.8 m) */
/* ------------------------------------------------------------------ */

export const NOSE_U = -3.2;
export const BASE_U = 2.8;

const PROFILE: readonly (readonly [number, number])[] = [
  [-3.2, 0.02],
  [-3.05, 0.16],
  [-2.8, 0.34],
  [-2.45, 0.55],
  [-2.05, 0.76],
  [-1.6, 0.9],
  [-1.0, 0.985],
  [-0.2, 1.0],
  [0.8, 1.0],
  [1.6, 1.0],
  [2.15, 0.94],
  [2.55, 0.8],
  [2.8, 0.62],
];

/** Body radius (m, scene units) at axial station u. 0 outside the body. */
export function profileRadius(u: number): number {
  if (u < NOSE_U - 0.001 || u > BASE_U + 0.001) return 0;
  return Math.max(0, stationInterp(PROFILE, clamp(u, NOSE_U, BASE_U)));
}

export const BASE_RADIUS = profileRadius(BASE_U); // 0.62
export const MAX_RADIUS = 1.0;

/* ------------------------------------------------------------------ */
/* Illustrative pressure proxy (unitless, −1 low … +1 high)            */
/* ------------------------------------------------------------------ */

const PRESSURE_PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 1.0], // stagnation point at the nose tip
  [0.06, 0.55],
  [0.18, -0.55], // suction peak just behind the shoulder
  [0.32, -0.25],
  [0.6, -0.05], // recovery along the parallel body
  [0.85, -0.18],
  [1.0, -0.55], // low base pressure
];

/**
 * Qualitative surface-pressure proxy. `radialYNorm` is the local radial
 * direction's vertical component (−1 underside … +1 top); at positive
 * angle of attack (nose up) the underside increasingly faces the flow,
 * so its pressure rises relative to the leeward top side. Unitless and
 * illustrative only — never converted to physical units in the UI.
 */
export function pressureProxy(u: number, radialYNorm: number, aoaDeg: number): number {
  const s = clamp((u - NOSE_U) / (BASE_U - NOSE_U), 0, 1);
  const base = stationInterp(PRESSURE_PROFILE, s);
  const asym = -radialYNorm * clamp(Math.sin((aoaDeg * Math.PI) / 180) * 2.2, -0.6, 0.6);
  return clamp(base + asym * (1 - s * 0.35), -1, 1);
}

const hex = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16) / 255,
  parseInt(h.slice(3, 5), 16) / 255,
  parseInt(h.slice(5, 7), 16) / 255,
];
const COL_LOW = hex('#d9e2ee');
const COL_MID = hex('#8fa9c4');
const COL_HIGH = hex('#1f4f9c');

/** Diverging colour ramp for the pressure proxy (low → neutral → high). */
export function pressureColor(p: number): [number, number, number] {
  const t = clamp(p, -1, 1);
  if (t < 0) {
    const k = -t;
    return [lerp(COL_MID[0], COL_LOW[0], k), lerp(COL_MID[1], COL_LOW[1], k), lerp(COL_MID[2], COL_LOW[2], k)];
  }
  return [lerp(COL_MID[0], COL_HIGH[0], t), lerp(COL_MID[1], COL_HIGH[1], t), lerp(COL_MID[2], COL_HIGH[2], t)];
}

/* ------------------------------------------------------------------ */
/* Qualitative flow-regime indicators (ordinal, illustrative rules)    */
/* ------------------------------------------------------------------ */

export interface FlowRegime {
  level: 0 | 1 | 2;
  label: string;
  note: string;
}

/**
 * Conceptual regime from angle of attack alone. Real separation depends on
 * Reynolds number, surface finish, Mach number and geometry — none of which
 * are modelled. The UI presents this strictly as a teaching classification.
 */
export function classifyFlow(aoaDeg: number): FlowRegime {
  const a = Math.abs(aoaDeg);
  if (a >= 8)
    return {
      level: 2,
      label: 'Separated aft flow likely',
      note: 'At this incidence the leeward boundary layer would typically separate before the base, widening the wake.',
    };
  if (a >= 4)
    return {
      level: 1,
      label: 'Transitional — separation possible',
      note: 'Flow is nearing the limit of attachment; aft separation can begin on the leeward side.',
    };
  return {
    level: 0,
    label: 'Attached flow (conceptual)',
    note: 'At small incidence the boundary layer follows the surface to the base in this illustration.',
  };
}

/**
 * Where the boundary layer is illustrated as transitioning from laminar
 * (smooth streaks) to turbulent (disturbed streaks). Higher speed moves
 * transition upstream; incidence shifts it slightly. Illustrative only.
 */
export function transitionStation(freestreamMs: number, aoaDeg: number): number {
  const speedNorm = clamp((freestreamMs - 5) / 35, 0, 1);
  return clamp(-0.1 - speedNorm * 1.7 + Math.abs(aoaDeg) * 0.05, -2.3, 1.6);
}

/** Axial station where illustrative separation lines begin (leeward earlier). */
export function separationStation(aoaDeg: number, radialYNorm: number): number {
  const a = Math.abs(aoaDeg);
  const leewardBonus = radialYNorm > 0.3 ? 0.55 : 0; // top (leeward) separates first
  return clamp(BASE_U - 0.25 - Math.max(0, a - 2) * 0.18 - leewardBonus * Math.max(0, a - 3) * 0.12, -0.4, BASE_U - 0.15);
}

/**
 * Ordinal drag-trend indicator in [0, 1]. NOT a drag coefficient and not a
 * force in newtons — it only encodes "drag grows with incidence and speed"
 * for the qualitative bar/arrow in the UI.
 */
export function qualitativeDragIndex(aoaDeg: number, freestreamMs: number): number {
  const speedNorm = clamp((freestreamMs - 5) / 35, 0, 1);
  const incidence = Math.sin((Math.min(Math.abs(aoaDeg), 15) * Math.PI) / 180); // 0 … ~0.26
  return clamp(0.22 + incidence * 1.9 + speedNorm * 0.28, 0, 1);
}

/** Illustrative boundary-layer thickness growth along the body (scene units). */
export function boundaryThickness(u: number): number {
  const s = clamp((u - NOSE_U) / (BASE_U - NOSE_U), 0, 1);
  return 0.025 + 0.14 * Math.pow(s, 0.75);
}

/* ------------------------------------------------------------------ */
/* Streamlines around the body (world space, flow along +x)            */
/* ------------------------------------------------------------------ */

const X_MIN = -12;
const X_MAX = 13;
const X_STEP = 0.25;
const GAP = 0.16; // stand-off from the surface so lines stay visible

const smoothstep = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

/** Centreline y of the rocket axis at world x (before wake relaxation). */
function axisCentreY(x: number, aoaRad: number): number {
  return -x * Math.tan(aoaRad);
}

/**
 * One streamline: seeded upstream at radial offset `rho0` and azimuth
 * `azimuth` (in the world YZ plane) around the tunnel axis. Near the body
 * it is pushed out to the surface profile (+gap); behind the base, core
 * streamlines converge into a contracting wake that slowly re-expands,
 * while outer streamlines pass by almost unaffected. The whole path is
 * bent by the angle of attack (rocket pitched, flow horizontal).
 */
export function generateStreamline(
  rho0: number,
  azimuth: number,
  aoaDeg: number,
): [number, number, number][] {
  const aoa = (aoaDeg * Math.PI) / 180;
  const cosA = Math.cos(aoa);
  const baseWorldX = BASE_U * cosA;
  const baseCentreY = axisCentreY(baseWorldX, aoa);
  const points: [number, number, number][] = [];

  for (let x = X_MIN; x <= X_MAX + 1e-6; x += X_STEP) {
    const u = x / cosA; // axial station of the rocket at this world x
    // Centreline influence: flow is tunnel-centred far upstream, follows
    // the pitched axis near the body, then relaxes in the wake.
    const wIn = smoothstep((x + 9) / 4.5); // 0 at x≤−9 → 1 at x≥−4.5
    let cy = axisCentreY(x, aoa) * wIn;
    let rho = rho0;

    if (u >= NOSE_U && u <= BASE_U) {
      rho = Math.max(rho0, profileRadius(u) + GAP);
    } else if (u > BASE_U) {
      const s = u - BASE_U; // downstream distance behind the base
      // Relax wake centre towards the base centreline height.
      cy = baseCentreY + (axisCentreY(x, aoa) - baseCentreY) * Math.exp(-s / 3);
      if (rho0 <= 1.5) {
        // Core streamline: contract from its base radius towards a narrow
        // wake core, then slowly re-expand (entrainment, illustrative).
        const rhoAtBase = Math.max(rho0, BASE_RADIUS + GAP);
        const coreTarget = rho0 * 0.55 + 0.045 * s;
        const k = 1 - Math.exp(-s / 2.4);
        rho = lerp(rhoAtBase, coreTarget, k);
      }
    }

    points.push([x, cy + rho * Math.cos(azimuth), rho * Math.sin(azimuth)]);
  }
  return points;
}

const RADII_BY_DENSITY: Record<number, number[]> = {
  1: [0.45, 0.95, 1.55, 2.35],
  2: [0.45, 0.7, 0.95, 1.25, 1.55, 2.0, 2.35, 2.9],
  3: [0.4, 0.55, 0.7, 0.82, 0.95, 1.1, 1.25, 1.45, 1.65, 1.9, 2.2, 2.55, 2.9],
};
const AZIMUTHS_BY_DENSITY: Record<number, number> = { 1: 10, 2: 16, 3: 24 };

/** All streamlines for a density level at a given angle of attack. */
export function buildStreamlinePaths(density: number, aoaDeg: number): [number, number, number][][] {
  const radii = RADII_BY_DENSITY[density] ?? RADII_BY_DENSITY[2];
  const count = AZIMUTHS_BY_DENSITY[density] ?? 16;
  const paths: [number, number, number][][] = [];
  for (const rho of radii) {
    for (let i = 0; i < count; i++) {
      const azimuth = (i / count) * Math.PI * 2 + rho; // slight twist avoids aligned spokes
      paths.push(generateStreamline(rho, azimuth, aoaDeg));
    }
  }
  return paths;
}

/** Particle counts per density level. */
export const PARTICLE_COUNTS: Record<number, number> = { 1: 350, 2: 900, 3: 1800 };
