
# AeroLab

IB MYP5 Personal Project — From Propulsion to Aerodynamics: An Inquiry into Rocket Motion.

A unified React/TypeScript application with exactly two experiences: Aerodynamics and Propulsion. The three-dimensional scenes are conceptual teaching exhibits, not a flight, engine or CFD simulator.

## Run locally
Use Node 22 and npm. Run `npm ci`, `npm run dev`, then open http://localhost:5173. Run `npm run build` and `npm run preview` to preview the production bundle at http://localhost:4173. No API keys or external assets are required. Deploy the `dist/` directory to a static host (Vercel: framework Vite, build command npm run build, output dist).

## Architecture
- `src/app`: selection screen, active experience.
- `src/components`: shared transport, annotations and camera controls.
- `src/content/exhibits.ts`: exhibit metadata, explanations and references.
- `src/stores/replay.ts`: Zustand replay state and actions.
- `src/engine/timeline`: pure time sampling and the single requestAnimationFrame clock.
- `src/engine/rendering`: Canvas, camera, common marks.
- `src/engine/models`: original fictional exterior model.
- `src/experiences`: independent aerodynamics and propulsion scenes.
- `src/tests`, `tests/browser`: deterministic time tests and Chromium interaction tests.

Each chapter is 14 illustrative seconds. Scenes derive their display from chapter-local time, phase and deterministic seeded markers. There are no scene-local animation clocks. Scrubbing pauses playback; resume or reverse at the selected point. The camera is an independent inspection control and is intentionally not reset when seeking. The end stops playback. The arrows and legend are qualitative. Drag and orbit with the mouse; scroll to zoom. View presets and reset are available. 

## Science and assumptions
Aerodynamics illustrates relative airflow, qualitative pressure differences, drag direction, a symbolic boundary layer, possible separation, a disturbed wake and decreasing atmospheric density. The shapes, colours, particle spacing and motion are illustrative, not measured. The boundary-layer and pressure models do not resolve a physical flow field; wake markers are not calculated turbulent eddies.

Propulsion illustrates Newton's third law, momentum exchange, thrust, mass flow terminology, exhaust velocity, specific impulse, chemical/electric energy categories and solid/liquid/hybrid material categories. Material samples and energy symbols are deliberately non-operational, isolated exhibits; no engine geometry, propellant chemistry, operating parameters, performance calculations, or instructions are provided. No quantitative comparisons or validated numerical data.

References: [NASA Glenn Beginner's Guide](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/), [NASA boundary layer](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/boundary-layer/), [NASA chemical and electric propulsion overview](https://www.nasa.gov/humans-in-space/the-propulsion-were-supplying-its-electrifying/), [OpenStax Newton's third law](https://openstax.org/books/university-physics-volume-1/pages/5-5-newtons-third-law), [OpenStax momentum conservation](https://openstax.org/books/university-physics-volume-1/pages/9-3-conservation-of-linear-momentum). Each exhibit contains a relevant source link.

## Assets and limitations
All mesh geometry, material swatches and graphics are generated procedurally in source for this project; no external models, image textures or recordings. Libraries retain their upstream licences. The rocket is a fictional exterior sculpture, not a real vehicle model. Pressure colours are a qualitative legend, not a CFD contour result. There is no atmosphere simulation or real launch sequence in the restructured product. The viewport requires WebGL; runtime limitations are shown as a visible message. GPU quality and performance depend on the device. Mobile controls retain every interaction but require vertical scrolling. No sound is included.

## Verification
Run `npm run typecheck`, `npm test`, `npm run build`, `npx playwright install --with-deps chromium`, then `npm run test:browser`. Browser tests use Chromium with software WebGL, exercise each exhibit, seek, frame-step, reverse, play, navigation, camera controls, toggles, fullscreen and narrow viewport layout. See the GitHub Actions run for actual results; do not treat this checklist as evidence of passed tests.

Archived branches are maintained separately; this restructure only changes main.

## Aerodynamics wind tunnel reconstruction

Aerodynamics contains six standalone conceptual investigations; atmospheric density is no longer a primary exhibit. The fictional, stationary exterior is sealed and is not a flight-ready or operational model. The supplied visual references informed the palette and presentation; their images and numerical CFD data are not incorporated. Dye tracks are artistic schematic paths. The pressure palette, near-wall velocity diagram, force arrows and downstream spirals are not computed flow, predictions or measurements. Scene units are solely for display. No aerodynamic design or testing capability is provided.

The wind tunnel uses cached line segments, a dynamic point buffer, demand rendering, a one-frame procedural studio environment, and Standard/Economy quality. The original central timeline drives animation, looping inside the selected Aerodynamics investigation; Propulsion retains its existing sequence; the full replay controls are available under Timeline. The Propulsion scene is unchanged. Playwright records six screenshots under test-results/wind-tunnel and the workflow publishes browser evidence.


### Contextual comparisons

Aerodynamics has a separate illustration state per investigation. Change trace
density or tracer pace, compare pressure teaching overlays and drag arrow
categories, compare conceptual velocity-profile and detachment sketches, or
isolate the outer flow from the illustrative wake. **Compare default** temporarily
shows the reference illustration without discarding changes; **Reset experiment**
returns only that exhibit to its default and rewinds its animation.

These controls change artwork and animation, not real flow conditions. The
sealed display sculpture has no physical scale; there are no aerodynamic
coefficients, force values, or predictions of pressure, separation or wake.
The generic physical relationships discussed in the references do not constitute
a numerical aerodynamic solver for this vehicle. The profile comparison is an
exaggerated diagram, not a computed boundary layer.

Browser tests capture all six modified illustrations and use a short Chromium
CDP/animation-frame profile for baseline and current revisions on the same CI
runner. This is a main-thread/software-rendering observation, not a GPU benchmark
or a guarantee of device performance.

### V4 classroom relationships and presentation

The display is a sealed, unscaled sculpture with an original canvas-painted
exhibit livery. The basic exterior silhouette is retained and the presentation
uses fewer radial segments, a static line grid, a closer camera and bounded DPR.
No external model or texture license is needed.

The separate classroom comparison in Pressure and Drag illustrates the
mathematical dependence of dynamic pressure on relative density and squared
relative motion. Its factors (half, reference, double) are dimensionless, its
reference is unspecified, and the result is a ratio, not pascals or newtons.
The relationship is **not** evaluated against the rocket geometry, and the
colour overlays and arrows are schematic. No vehicle dimensions, coefficients,
force values, Reynolds numbers, or operating conditions are inferred. The
two normalized boundary-layer curves are generic diagram shapes illustrating
no slip and fuller profiles, not empirical correlations or a prediction.

Sources:
- NASA Glenn, Dynamic Pressure: https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/dynamic-pressure/
- NASA Glenn, Drag Equation: https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag-equation/
- OpenStax University Physics, 14.6 Bernoulli's Equation: https://openstax.org/books/university-physics-volume-1/pages/14-6-bernoullis-equation
- NASA Glenn, Boundary Layer: https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/boundary-layer/

The browser profiling workflow compares the same 1.5-second CDP/RAF test (three active samples, reporting medians) on
the previous ab9150f revision and the current revision on the same runner.
An opt-in `?renderProfile=1` diagnostics view reports Three.js draw calls,
triangles, lines, points, geometries and textures; these are renderer counters,
not GPU timings. Paused playback no longer schedules an idle clock loop; the
Aero viewport avoids invalidating static exhibits on animation-only ticks.

### V5 studio presentation and render cost

V5 retains the sealed, unscaled display form rather than introducing a real
aerospace design asset. The original procedural livery and studio matcap
texture are authored in source (no third-party assets or licence obligations).
The fixed view-space shading approximates softbox highlights without an
environment-map generation pass or physically based lighting shader. It is an
artistic presentation, not PBR or a physical material measurement. The grid
and muted tracers are designed to leave the display legible. The absent
foreground tracer sectors are a presentation cutaway, not missing computed
flow data. Standard rendering uses DPR 1; Economy uses DPR 0.75 plus existing
reduced geometry and tracer counts. No actual vehicle performance is computed.
The classroom ratio test now covers all nine supported motion/density
combinations and validates the two schematic profile types.

The CI profile now compares V4 (1ec9f2d0) to the current revision on the same
runner, using the same existing fixture; GPU timings and physical GPU
performance are not inferred from software-rendered frame cadence.

A first visual review of the six V5 investigation screenshots found excessive
darkening of the qualitative pressure palette, repeated livery markings, and
traces crossing viewport labels. The follow-up uses a lighter overlay-specific
studio finish, one marking per side, and opaque caption backgrounds for
readability. The pressure legend remains qualitative.


## Flight Study 001 (chronological replacement for the wind tunnel)

Aerodynamics now opens a single, fictional 40-second film. Its four chapters
are pre-launch, liftoff, atmospheric ascent and upper atmosphere. The six
explanations appear in chronological cues within the same sequence. Propulsion
retains the original module and replay store. The legacy wind-tunnel source
and unit tests remain for reference but are not exposed as a primary experience.

`src/experiences/flight/story.ts` is a pure, deterministic storyboard sampler.
Time is **screen time**, not mission time. Rise, camera scale, backdrop and
illustration fades use unitless art keys; nothing is a prediction or real
vehicle dimension. The scenic plinth and abstract amber transition light are
fictional visual props, not launch infrastructure or propulsion modelling.
The artwork includes a stylized atmospheric gradient, painted cloud textures
and a symbolic planet horizon (no external assets or geographic data).
The stage uses demand rendering, cached geometry, and a dynamic tracer buffer;
the timeline is independent from the existing Propulsion replay store.
Camera tracking follows the authored scene shift while preserving manual orbit.
Seek reconstructs each cue and the scene state directly from the selected time.

The scientific references in the contextual bar are NASA Glenn educational
resources. The dynamic-pressure relationship is discussed qualitatively.
The pressure overlay, resistance arrow, near-wall diagram, detachment and wake
are educational illustrations, not measurements, CFD or operational guidance.

Run `npm run typecheck`, `npm test`, `npm run build` and
`npm run test:browser`. The Actions artifact contains cue screenshots,
a rewind screenshot, a mobile screenshot and a browser-recorded WebM of
the uninterrupted film. The original wind-tunnel performance numbers above
are historical; this is a different scene and cannot be compared directly.

### Flight presentation refinement

The Flight Study interface now keeps stage text and its qualitative legend in
one explanation bar below the canvas. View, overlay, rendering-quality and
fullscreen controls are grouped under the header settings button. Playback
and the chapter indicators use a single compact transport area. The film
uses an optional flight-only material finish, original painted cloud and
planet textures, a shaded display platform and a soft symbolic transition
light. The storyboard, time sampler, cue order, replay actions, and Propulsion
module are unchanged. The planet is artistic, not a geographic texture.

### V6 visual reconstruction

The flight-only `FlightVehicle`, `FlightWorld`, and `FlightDiagrams`
components replace the previous shared display mesh and layered scene art.
The model is a sealed original fictional educational sculpture, not a real
vehicle, operational engine, dimensional blueprint, or engineering model.
Its ceramic/metal-inspired livery and material lighting are baked, artistic
textures. The environment is original procedural artwork: a rectangular
scenic display deck, painted sky, landscape silhouettes and an imaginary
Earth-like planetary backdrop (not geographic imagery). No third-party models
or textures are used. The amber transition light is symbolic, not exhaust or
propulsion modelling. No new flight physics, engineering predictions, or
operational launch infrastructure are represented.

The flight clock, storyboard, educational equations and cue timestamps remain
unchanged. A camera framing offset derived from the same screen time makes
the motion apparent and reconstructs on seek. The explanatory diagrams
differentiate the direction of relative airflow, qualitative pressure
colours, resistance, near-wall velocity gradient, illustrative detachment,
and downstream wake. These are authored diagrams only, not CFD.

The atmosphere uses one background draw in place of several transparent
cloud planes; the model uses cached geometry and baked material response.
The CI workflow profiles the V5 commit with the identical Chromium fixture
on the same runner before the V6 full browser suite. Recordings, screenshots,
and regression results are uploaded as browser evidence.
