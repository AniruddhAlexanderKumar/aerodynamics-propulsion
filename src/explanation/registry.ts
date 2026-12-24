/**
 * Reserved extension point for Phase 2 — the 3D Explanation System.
 *
 * Product 1 intentionally ships NO explanation modules and no UI entry for
 * them (the workspace is simulation-only; explanations are Product 2).
 * This registry reserves the code-level space so Phase 2 guided explanation
 * scenes can later register modules here and render through the existing
 * viewport/camera/instrumentation components — without touching the
 * visualisation workspace or the aero model.
 *
 * Planned (not implemented) Phase 2 directions:
 *  - propulsion physics behind thrust and reaction forces
 *  - aerodynamic force systems (lift/drag/thrust/weight) as conceptual models
 *  - step-through guided 3D explanations with annotations
 */

export interface ExplanationModuleSlot {
  id: string;
  title: string;
  status: 'reserved';
}

/** Empty for Product 1 by design. Do not fabricate entries here. */
export const EXPLANATION_MODULES: ExplanationModuleSlot[] = [];
