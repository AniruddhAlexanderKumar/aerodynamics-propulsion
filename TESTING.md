# AeroLab — Testing & QA record (minimalist exhibit redesign)

## How to run

```bash
npm install
npm test            # qualitative-model tests (Vitest) — src/lib/aero.test.ts
npm run typecheck   # strict TypeScript (tsc --noEmit)
npm run build       # production build
npm run dev         # browser interaction tests (http://localhost:5173)
```

## Development-environment checks executed

| Check | Command | Outcome |
|---|---|---|
| Automated model tests | `npm test` | **16/16 passed** |
| Type safety | `npm run typecheck` | **Clean, no errors** |
| Production build | `npm run build` | **Succeeded** (~1.0 MB JS, Three.js chunk-size advisory only) |
| Dev-server smoke check | `npm run dev` + HTTP GET `/` and module transforms | **HTTP 200**, subsequent HMR updates clean |

The underlying qualitative model (`src/lib/aero.ts`) is unchanged in behaviour except for the pressure
colour ramp (now pale→deep blue for the light theme); all 16 tests still pass. No classroom trials,
feedback or measured aerodynamic data are claimed.

## Automated tests (16) — internal consistency of the illustration

- **Profile (3):** radius ≈0.02 nose tip, 1.0 amidships, 0.62 base; zero outside; parallel section = 1.0.
- **Pressure ordering (4):** nose highest, shoulder suction, mid recovery, base low; underside > top at
  +α (reverses at −α); values clamped [−1, 1] with finite ramp colours everywhere at α = 15°.
- **Streamlines (5):** no point penetrates the body at α = 0; endpoints on seed circles at x = −12…13;
  core lines contract into the wake; outer line unaffected; incidence bends paths with the pitched centreline.
- **Regime rules (4):** classifyFlow thresholds/symmetry; transition moves upstream with speed; separation
  earlier leeward & with |α|; drag-trend ordinal increases with α and speed, clamped [0, 1].
  (These rules document the illustration logic; the minimalist UI displays none of them numerically.)

## Documented interaction tests (browser)

### IT-01 — Four modes are visually distinct
Click **Airflow → Pressure → Drag → Wake** in the floating toolbar. Pass: Airflow shows lines + moving
particles; Pressure recolours the rocket surface deep-to-pale blue with no other layers; Drag shows particles
plus labelled Drag/Normal/Freestream arrows in front of the model; Wake shows particles entering a translucent
swirling wake cone behind the base. The info panel cross-fades with a matching one-line description and legend.

### IT-02 — Pause / resume
Press the pause button in the toolbar. Pass: particles stop, wake helices stop, pressure pulse stops, drag
arrow pulse stops. Press play: motion resumes smoothly from the same configuration (clock-based, no jump).

### IT-03 — Rotate & zoom
Drag to orbit 360° (including a view from underneath-front), scroll to zoom in to the nose and out to the
full model. Pass: damped smooth camera, no gimbal flips at the top, model stays uncropped at default framing
on desktop and portrait-phone widths (responsive FOV).

### IT-04 — Pressure legend honesty
In Pressure mode, confirm the panel shows only a Low→High colour ramp with no numeric values, and the
footnote "Illustrative visualisation · not CFD" is visible. Confirm no other screen element shows pressures,
coefficients or measurements.

### IT-05 — Minimal chrome & responsive behaviour
Confirm the screen contains only: navigation bar, 3D viewport, floating toolbar, contextual panel.
Resize to a narrow/phone width: panel shrinks to the top-right corner, toolbar stays centred and tappable,
viewport remains full-bleed, "Save image" downloads the current view as PNG.

## Reviewer sign-off

| Test | Result (pass/fail) | Initials & date |
|---|---|---|
| IT-01 … IT-05 | to be completed by reviewer | |

## Known limitations

- Qualitative illustration only (fixed 5° incidence, axisymmetric body + fins); see README §Limitations.
- Pressure animation is a subtle colour pulse, not a time-varying pressure field.
- Drag/normal arrow lengths are ordinal teaching aids, not computed forces.
