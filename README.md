# AeroLab — Product 1: Interactive 3D Rocket Aerodynamics Experience

**IB MYP5 Personal Project:** *From Propulsion to Aerodynamics: An Inquiry into Rocket Motion.*

AeroLab is a fictional cinematic rocket flight documentary built with React 18, TypeScript, Vite, Three.js, React Three Fiber, Drei, React Three Postprocessing, Zustand, and Tailwind CSS. It opens directly into a 3D viewport with editor-like replay controls.

> This is an **educational scripted animation**, not a trajectory calculator, CFD application, measured pressure map, or simulation of an actual launch.

## Installation

Node.js 20 or newer recommended, npm, WebGL2-compatible browser.

```bash
npm install
npm run dev
# http://localhost:5173
npm run typecheck
npm test
npm run build
npm run preview
```

Vite generates `dist/`. For Vercel, import this GitHub repository, select framework **Vite**, install command `npm install`, build command `npm run build`, output directory `dist`. The repository includes a compatible `vercel.json`. GitHub Actions runs TypeScript checks, Vitest and production build on `main`.

## Experience and controls

Four chapters form a 180-second fictional flight: Pre-launch (0–35 s), Lift-off (35–80 s), Atmospheric ascent (80–137 s), Upper atmosphere (137–180 s).

The persistent editor footer provides play/pause, restart, chapter selection, rewind/forward by one 30-fps frame, forward and reverse speeds, scrubbing, chapter replay, and timecodes. The camera selector switches between directorial motion and user inspection. Drag to orbit and scroll to zoom in inspection mode. Toggle notes and fullscreen. Six visuals: airflow, pressure, drag, wake, flow separation, and atmospheric density.

**Determinism:** `src/cinematic/Clock.tsx` advances exactly one Zustand timestamp; `src/lib/flight.ts` computes chapter, environment, rocket position, pitch and visual strengths from that timestamp. Tracer positions derive from fixed seed and timestamp, not accumulated particle velocity. Seeking backwards recomputes the same scene. The user-selectable mode and camera are deliberate independent presentation choices.

## Architecture

- `src/App.tsx`: Product 1 application entry.
- `src/cinematic/Player.tsx`: full-screen experience and transport HUD.
- `src/cinematic/store.ts`: shared Zustand transport/presentation state.
- `src/cinematic/Clock.tsx`: single wall-clock driver for shared film time.
- `src/lib/flight.ts`: pure, reversible scripted state.
- `src/cinematic/Scene.tsx`: R3F camera direction, launch tower, sky, clouds, lighting, exhaust and postprocessing.
- `src/cinematic/RocketModel.tsx`: custom procedural rocket body, surface detailing, fins, nozzle, pressure colour variant.
- `src/cinematic/Visuals.tsx`: qualitative aerodynamics overlays.
- `src/lib/flight.test.ts`: deterministic clock and chapter unit tests.
- `.github/workflows/ci.yml`: automated install, typecheck, tests, production build.

Legacy fixed-rocket wind-tunnel source is preserved in `src/workspace/`, `src/components/`, `src/lib/aero.ts`, and `src/data/` for reference. Neither archival branch is modified.

## Science integrity

**Established physical principles:** drag acts opposite motion relative to air; airflow and pressure distribution around bodies depend on geometry and conditions; adverse pressure gradients can cause boundary layer separation; disturbed wakes can occur behind bodies; air density generally falls with altitude.

**Conceptual only:** scripted trajectory, simplified rocket shape and aerodynamic overlays, pressure-colour mapping (no pascals or pressure coefficients), drag arrow length (not Newtons), streamline and particle trajectories, illustrative wake and separation, altitude-to-density visual mapping. Render units do not equal metres; speed, Reynolds numbers, shock waves, thrust, real atmospheric values, stability and trajectory are not solved. Do not interpret the imagery as validated CFD.

Scientific background (not a validation of the fictional animation):
- [NASA Glenn Beginner's Guide to Aeronautics](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/)
- [NASA Glenn drag equation](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag-equation/)
- [NASA Glenn boundary layer](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/boundary-layer/)
- [NASA Glenn Earth atmosphere relations](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/earth-atmosphere-equation/)
- [OpenStax Physics, drag forces](https://openstax.org/books/university-physics-volume-1/pages/6-4-drag-force-and-terminal-speed)

## Asset attribution

No third-party rocket model, imported rocket texture, HDRI, photography, video, or music. Rocket, cloud placement, surface detailing, flow particle geometry, and interface are original procedural code. Runtime dependencies are open-source packages with their own respective licensing terms; consult the package licenses before redistributing the vendor bundle.

## Validation

See [docs/TESTING.md](docs/TESTING.md). The GitHub commit and workflow are not evidence of a passing build by themselves. CI and a real WebGL browser must be checked before claiming release quality.

## Known limitations

This is a stylised procedural documentary, not a photorealistic scan or calibrated physical solution. Pressure colouring is simplistic; flow is not CFD, and flow separation is a teaching illustration. Atmosphere and cloud layers are visual rather than geospatially accurate. 3D GPU quality, responsiveness and accessible control behaviour require manual browser acceptance on the intended devices.
