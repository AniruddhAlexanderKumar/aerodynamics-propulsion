# 3D Explanation System — reserved for Phase 2

This folder is architectural space reserved for the separate interactive 3D
explanation system planned as the second product of the Personal Project.

**Nothing is implemented here in Product 1**, deliberately. The Product 1
workspace (`src/workspace/AerodynamicsLab.tsx`) is visualisation-only and has no
explanation UI, navigation entry or placeholder page.

- `registry.ts` defines the module-slot type Phase 2 modules will register into.
- Future modules can reuse the existing building blocks without restructuring:
  the 3D viewport and camera system (`src/components/Viewport.tsx`), shared UI
  (`ui.tsx`), instrumentation, charts, and the qualitative aero model
  (`src/lib/aero.ts`).

When Phase 2 begins, add each explanation as a module under this folder,
register it in `EXPLANATION_MODULES`, and add its entry point to the shell.
