/**
 * AeroLab types — deliberately minimal.
 * Four visualisation modes over five illustrative flow layers.
 * No physical quantities are modelled; layers are conceptual visualisations.
 */

export type ModeId = 'airflow' | 'pressure' | 'drag' | 'wake';

export interface FlowLayers {
  streamlines: boolean;
  particles: boolean;
  pressure: boolean;
  forces: boolean;
  wake: boolean;
}

export type ClockRef = React.MutableRefObject<{ t: number }>;
