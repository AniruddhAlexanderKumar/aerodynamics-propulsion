import type { FlowLayers, ModeId } from '../types';

/**
 * The four AeroLab visualisation modes. Each is a preset of flow layers
 * (see components/Flow.tsx) plus a one-line contextual description and a
 * minimal legend for the information panel. All are illustrative
 * conceptual visualisations — not CFD results.
 */

export interface LegendRow {
  label: string;
  colour: string;
  kind: 'line' | 'dot' | 'swatch';
}

export interface ModeInfo {
  id: ModeId;
  label: string;
  description: string;
  layers: FlowLayers;
  legend: LegendRow[];
}

export const MODES: ModeInfo[] = [
  {
    id: 'airflow',
    label: 'Airflow',
    description: 'Streamlines bend around the fixed model at a slight incidence, guiding tracer particles smoothly from nose to wake.',
    layers: { streamlines: true, particles: true, pressure: false, forces: false, wake: false },
    legend: [
      { label: 'Streamline', colour: '#3f6ea6', kind: 'line' },
      { label: 'Tracer particle', colour: '#2f6fb4', kind: 'dot' },
    ],
  },
  {
    id: 'pressure',
    label: 'Pressure',
    description: 'Colour shows relative pressure ordering only: highest at the nose stagnation point, a suction dip behind the shoulder, recovery along the body, lowest at the base.',
    layers: { streamlines: false, particles: false, pressure: true, forces: false, wake: false },
    legend: [],
  },
  {
    id: 'drag',
    label: 'Drag',
    description: 'Air resistance acts downstream on the model. At this slight incidence a smaller normal force also acts across the body axis.',
    layers: { streamlines: false, particles: true, pressure: false, forces: true, wake: false },
    legend: [
      { label: 'Drag', colour: '#b0483e', kind: 'line' },
      { label: 'Normal force', colour: '#2563a8', kind: 'line' },
      { label: 'Freestream', colour: '#737373', kind: 'line' },
    ],
  },
  {
    id: 'wake',
    label: 'Wake',
    description: 'Behind the base the flow separates into a slower, swirling wake that contracts, then gradually fills out downstream.',
    layers: { streamlines: false, particles: true, pressure: false, forces: false, wake: true },
    legend: [
      { label: 'Wake region', colour: '#93a5b8', kind: 'swatch' },
      { label: 'Recirculating flow', colour: '#7488a3', kind: 'line' },
      { label: 'Tracer particle', colour: '#2f6fb4', kind: 'dot' },
    ],
  },
];
