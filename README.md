# AeroLab — Aerodynamics Laboratory

**From Propulsion to Aerodynamics: An Inquiry into Rocket Motion** · IB MYP5 Personal Project · Product 1

AeroLab is a minimalist interactive exhibit: a beautifully rendered, fixed rocket model on an off-white
studio floor, with four illustrative aerodynamic visualisations you can switch between. It opens straight
into the 3D viewport — no sidebars, dashboards, settings or textbook content. Detailed explanations are
Product 2 (architecture reserved in `src/explanation/`).

> All flow visuals are **conceptual illustrations** generated from qualitative rules in `src/lib/aero.ts`.
> There is no CFD, no solved flow field, and no physical pressure/coefficient values anywhere in the app.
> The information panel and viewport footnote state this plainly.

## Experience

The screen contains only four elements:

1. **Slim navigation** — AeroLab wordmark (left), a quiet "Save image" action (right).
2. **Full-screen 3D viewport** — the rocket (procedural lathe body, swept fins, nozzle, panel rings,
   windows) in soft studio lighting with a faint floor grid and shadow. Drag to rotate, scroll to zoom.
   The model sits at a fixed slight incidence (5°) in a horizontal illustrative freestream; geometry never changes.
3. **Floating mode toolbar** (bottom centre) — **Airflow · Pressure · Drag · Wake**, plus play/pause.
4. **Contextual panel** (top right) — two sentences and a minimal legend per mode, a unitless pressure
   ramp in Pressure mode, and the footnote *"Illustrative visualisation · not CFD"*. It cross-fades on mode change.

| Mode | What you see |
|---|---|
| **Airflow** | Streamlines bending around the body into the wake, with tracer particles advected along them. |
| **Pressure** | The surface coloured by relative pressure ordering — deep blue stagnation at the nose, pale suction dip behind the shoulder, recovery amidships, low at the base — with a barely-perceptible breathing pulse. |
| **Drag** | Tracer particles plus three labelled arrows: freestream reference, downstream drag (gently pulsing), and the smaller normal force at this incidence. Lengths are qualitative. |
| **Wake** | Particles entering a translucent, contracting wake volume behind the base with slowly rotating helical streaks. |

## Quick start

Node.js ≥ 18 + npm. No environment variables, APIs, accounts or databases.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview
npm test           # 16 tests of the qualitative model (Vitest)
npm run typecheck  # strict TypeScript
```

**Vercel:** `vercel.json` is preconfigured (Vite · `npm run build` · `dist/`). Push the repo contents to
the root of the linked GitHub repo and Vercel deploys automatically.

## Scientific model (`src/lib/aero.ts`) — qualitative by design

- Body profile stations (nose −3.2 m → base +2.8 m) shared by the geometry, streamlines and pressure field.
- `pressureProxy(u, side, α)` — unitless (−1…+1) ordering only: stagnation high at the nose, suction peak
  behind the shoulder, recovery, low base pressure; incidence asymmetry windward vs leeward. Rendered with a
  pale-blue → deep-blue ramp. **Never converted to pascals or Cp.**
- `generateStreamline(ρ₀, φ, α)` — world-space paths: tunnel-centred upstream, pushed out to the body
  profile with a small stand-off gap, contracting into a slowly re-expanding wake core behind the base.
- `qualitativeDragIndex(α, V)` — an ordinal 0…1 used only to scale the drag arrow; it is not a coefficient
  and is not displayed numerically.
- `classifyFlow`, `transitionStation`, `separationStation` remain in the module (tested) as documentation of
  the underlying qualitative rules; the minimalist UI deliberately shows no such indicators.

16 Vitest tests assert internal consistency (paths never penetrate the body, pressure ordering, wake
contraction, incidence bending) — not aerodynamic accuracy, which is not claimed.

## Architecture

```
src/
├── App.tsx                     # renders the exhibit workspace
├── main.tsx · index.css        # entry; off-white theme, Inter/Geist/system font stack, panel transition
├── types.ts                    # ModeId, FlowLayers, animation clock type
├── lib/
│   ├── aero.ts                 # pure qualitative model + streamline generation (no CFD claims)
│   ├── aero.test.ts            # 16 consistency tests
│   └── export.ts               # PNG viewport capture
├── data/modes.ts               # the four modes: layers, one-line descriptions, legends
├── components/
│   ├── three-helpers.tsx       # in-scene labels + arrows (used by Drag mode)
│   ├── Rocket.tsx              # procedural rocket; pressure colouring + pulse variant
│   ├── Flow.tsx                # streamlines, particles, wake, force arrows
│   └── Viewport.tsx            # studio scene: lighting/env, floor+grid, camera, Canvas
├── workspace/AerodynamicsLab.tsx # the whole UI: nav + viewport + panel + floating toolbar
└── explanation/                # Product 2 reserve (registry + README); no UI seeded
```

Dependencies (pinned): React 18, Three.js + React Three Fiber + drei, Tailwind CSS, Lucide (play/pause
icons only), Vite, TypeScript, Vitest. **No external assets** — geometry, the particle sprite and the wake
fade texture are generated at runtime; image-based lighting uses Three.js's bundled `RoomEnvironment`.
No network calls are made at runtime.

## Testing & integrity

See **TESTING.md**: executed checks (16/16 tests, clean typecheck, successful build, dev-server smoke check)
and five short browser interaction tests (mode switching, pause, rotate/zoom, pressure legend, responsive).
No fabricated CFD/coefficients/measurements; supporting references (NASA Glenn Beginner's Guide; Khan
Academy physics) informed only the qualitative concepts. PNG exports should be captioned as illustrative
visualisations if used as evidence.

## Limitations

Fixed axisymmetric-plus-fins geometry at one slight incidence; steady, incompressible-looking illustrated
flow; pressure is ordering-only; drag/normal arrows are qualitative. This exhibit shows *what* the
phenomena look like — Product 2 will explain them.
