# AeroLab Product 1 — test and acceptance checklist

Do not mark any item passed without executing it.

## Automated

On GitHub Actions, the `AeroLab quality` workflow for `main` runs `npm install`, `npm run typecheck`, `npm test`, and `npm run build`. Check the actual run status and logs; source inspection alone is not execution.

## Manual browser tests

- [ ] Pre-launch, lift-off, atmospheric ascent and upper-atmosphere scene transitions render.
- [ ] Asteria body, fins, nozzle, panel rings, platform, clouds, shadows and exhaust render on WebGL hardware.
- [ ] Play, pause, restart, chapter jump and 1/30-second frame step work.
- [ ] Speed settings 0.25, 0.5, 1, 1.5, 2, -1, -2 work.
- [ ] Scrub from 110s to 10s and back to 110s; verify identical scene state and particles.
- [ ] Replay chapter halts at selected chapter end.
- [ ] Director camera and inspection orbit/zoom work; test camera switching while paused.
- [ ] Airflow, pressure, drag, wake, flow separation, and density selector function during ascent.
- [ ] Pressure legend and explanatory NASA source links appear where relevant.
- [ ] Fullscreen, annotation toggle, sources and keyboard focus work.
- [ ] Responsive desktop, tablet and narrow mobile viewport controls remain usable.
- [ ] No runtime exceptions; record screenshots, browser versions, and performance measurements.

## Verification and evidence

Record test date, browser, GPU/CPU, screen dimensions, CI run link, failure logs and corrections. **Do not claim validated CFD, user feedback, real flight telemetry or tests that have not been run.**
