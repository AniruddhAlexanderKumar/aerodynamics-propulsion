import AerodynamicsLab from './workspace/AerodynamicsLab';

/**
 * AeroLab application shell — intentionally just the Aerodynamics
 * Laboratory workspace. The app opens directly into the wind tunnel.
 * Detailed explanations belong to the separate Phase 2 product and are
 * reserved architecturally in src/explanation/, not duplicated here.
 */
export default function App() {
  return <AerodynamicsLab />;
}
