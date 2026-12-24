import { useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import Viewport from '../components/Viewport';
import { MODES, type LegendRow } from '../data/modes';
import { pressureColor } from '../lib/aero';
import { downloadCanvasPng, timestampSlug } from '../lib/export';
import type { ClockRef, ModeId } from '../types';

/**
 * AeroLab — a minimalist interactive exhibit.
 * Four elements only: slim navigation, the full-screen 3D viewport,
 * a floating mode toolbar, and one small contextual panel.
 * Flow visualisations are illustrative concepts, not CFD.
 */

function LegendRowView({ row }: { row: LegendRow }) {
  return (
    <div className="flex items-center gap-2.5">
      {row.kind === 'line' && (
        <span className="h-[2px] w-5 shrink-0 rounded-full" style={{ backgroundColor: row.colour }} aria-hidden />
      )}
      {row.kind === 'dot' && (
        <span className="ml-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: row.colour }} aria-hidden />
      )}
      {row.kind === 'swatch' && (
        <span className="h-2.5 w-5 shrink-0 rounded-[3px] border border-black/5" style={{ backgroundColor: row.colour }} aria-hidden />
      )}
      <span className="text-[11px] text-neutral-500">{row.label}</span>
    </div>
  );
}

export default function AerodynamicsLab() {
  const [mode, setMode] = useState<ModeId>('airflow');
  const [playing, setPlaying] = useState(true);
  const clock = useRef({ t: 0 }) as ClockRef;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const active = MODES.find((m) => m.id === mode) ?? MODES[0];
  const pressureStops = Array.from({ length: 9 }, (_, i) => pressureColor(-1 + (i / 8) * 2));
  const css = (c: [number, number, number]) =>
    `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;

  const capturePng = () => {
    if (canvasRef.current) downloadCanvasPng(canvasRef.current, `aerolab-${mode}-${timestampSlug()}.png`);
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#f5f5f3] font-sans text-neutral-900">
      {/* 3D viewport — full screen */}
      <div className="absolute inset-0">
        <Viewport
          layers={active.layers}
          playing={playing}
          clock={clock}
          onCanvasReady={(c) => {
            canvasRef.current = c;
          }}
        />
      </div>

      {/* 1 · Slim navigation */}
      <header className="absolute inset-x-0 top-0 z-20 flex h-14 items-center justify-between border-b border-black/[0.06] bg-[#f5f5f3]/80 px-5 backdrop-blur-md sm:px-7">
        <div className="flex items-baseline gap-2.5">
          <span className="text-[15px] font-semibold tracking-tight text-neutral-900">AeroLab</span>
          <span className="hidden text-[11px] font-normal text-neutral-400 sm:inline">Aerodynamics Laboratory</span>
        </div>
        <button
          type="button"
          onClick={capturePng}
          title="Save viewport image (PNG)"
          aria-label="Save viewport image as PNG"
          className="rounded-full px-3 py-1.5 text-[11px] font-medium text-neutral-500 transition hover:bg-black/[0.04] hover:text-neutral-900"
        >
          Save image
        </button>
      </header>

      {/* 4 · Contextual information panel */}
      <aside
        key={mode}
        className="panel-enter absolute right-4 top-[68px] z-20 w-[min(248px,calc(100vw-2rem))] rounded-2xl border border-black/[0.08] bg-white/75 p-4 shadow-[0_12px_40px_rgba(23,23,23,0.07)] backdrop-blur-md sm:right-6 sm:top-[76px] sm:w-[264px]"
        aria-label={`${active.label} mode information`}
      >
        <h2 className="text-[13px] font-semibold tracking-tight text-neutral-900">{active.label}</h2>
        <p className="mt-1.5 text-[12px] leading-relaxed text-neutral-500">{active.description}</p>

        {mode === 'pressure' ? (
          <div className="mt-3">
            <div className="flex overflow-hidden rounded-md border border-black/[0.06]" aria-hidden>
              {pressureStops.map((c, i) => (
                <div key={i} className="h-2 flex-1" style={{ backgroundColor: css(c) }} />
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[9px] uppercase tracking-wider text-neutral-400">
              <span>Low</span>
              <span>Relative pressure</span>
              <span>High</span>
            </div>
          </div>
        ) : (
          active.legend.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {active.legend.map((row) => (
                <LegendRowView key={row.label} row={row} />
              ))}
            </div>
          )
        )}

        <p className="mt-3.5 border-t border-black/[0.06] pt-2.5 text-[10px] leading-relaxed text-neutral-400">
          Illustrative visualisation · not CFD
        </p>
      </aside>

      {/* rotate/zoom hint */}
      <p className="pointer-events-none absolute bottom-7 right-6 z-10 hidden text-[10px] tracking-wide text-neutral-400 xl:block">
        Drag to rotate · Scroll to zoom
      </p>

      {/* 3 · Floating mode toolbar */}
      <div className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2 sm:bottom-7">
        <div className="flex items-center gap-1 rounded-full border border-black/[0.08] bg-white/85 p-1.5 shadow-[0_10px_36px_rgba(23,23,23,0.09)] backdrop-blur-md">
          {MODES.map((m) => {
            const isActive = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setMode(m.id)}
                className={`h-8 rounded-full px-3.5 text-[12px] font-medium transition-all duration-200 sm:px-4 ${
                  isActive
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'text-neutral-500 hover:bg-black/[0.04] hover:text-neutral-900'
                }`}
              >
                {m.label}
              </button>
            );
          })}
          <span className="mx-1 h-5 w-px bg-neutral-200" aria-hidden />
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-pressed={playing}
            aria-label={playing ? 'Pause animation' : 'Play animation'}
            title={playing ? 'Pause animation' : 'Play animation'}
            className="grid h-8 w-8 place-items-center rounded-full text-neutral-600 transition hover:bg-black/[0.04] hover:text-neutral-900"
          >
            {playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
          </button>
        </div>
      </div>
    </div>
  );
}
