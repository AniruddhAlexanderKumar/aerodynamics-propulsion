import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  BASE_RADIUS,
  BASE_U,
  clamp,
  qualitativeDragIndex,
} from '../lib/aero';
import type { ClockRef, FlowLayers } from '../types';
import { Arrow } from './three-helpers';

/**
 * Illustrative flow layers around the fixed rocket (see lib/aero.ts):
 * streamlines, advected tracer particles, a translucent swirling wake,
 * and qualitative force arrows. No CFD, no physical quantities.
 */

const FIXED_AOA = 5; // degrees, nose up — presentation incidence only
const FIXED_FREESTREAM = 18; // visual advection speed only

export interface FlowProps {
  layers: FlowLayers;
  playing: boolean;
  clock: ClockRef;
  paths: [number, number, number][][];
}

export default function FlowVisuals({ layers, playing, clock, paths }: FlowProps) {
  return (
    <>
      {layers.streamlines && <Streamlines paths={paths} />}
      {layers.particles && (
        <Particles paths={paths} playing={playing} clock={clock} />
      )}
      {layers.wake && <WakeVisual aoa={FIXED_AOA} clock={clock} />}
      {layers.forces && <ForcesVisual aoa={FIXED_AOA} clock={clock} />}
    </>
  );
}

export { FIXED_AOA, FIXED_FREESTREAM };

/* ---------------- streamlines ---------------- */

function Streamlines({ paths }: { paths: [number, number, number][][] }) {
  const geo = useMemo(() => {
    const positions: number[] = [];
    const colours: number[] = [];
    const cUp = new THREE.Color('#7d9cbd');
    const cBody = new THREE.Color('#3f6ea6');
    const cWake = new THREE.Color('#8d94a8');
    const tmp = new THREE.Color();
    for (const path of paths) {
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1];
        const b = path[i];
        positions.push(...a, ...b);
        for (const pt of [a, b]) {
          const x = pt[0];
          tmp.copy(cUp).lerp(cBody, clamp((x + 12) / 9, 0, 1));
          if (x > BASE_U) tmp.lerp(cWake, 1 - Math.exp(-(x - BASE_U) / 4));
          colours.push(tmp.r, tmp.g, tmp.b);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
    return g;
  }, [paths]);

  return (
    <lineSegments geometry={geo} renderOrder={3}>
      <lineBasicMaterial vertexColors transparent opacity={0.85} depthWrite={false} />
    </lineSegments>
  );
}

/* ---------------- particles ---------------- */

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function spriteTexture(): THREE.Texture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.8)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

const PARTICLE_COUNT = 900;

function Particles({
  paths,
  playing,
  clock,
}: {
  paths: [number, number, number][][];
  playing: boolean;
  clock: ClockRef;
}) {
  const flat = useMemo(() => {
    const per = paths[0]?.length ?? 0;
    const arr = new Float32Array(paths.length * per * 3);
    paths.forEach((path, pi) => {
      path.forEach((pt, i) => {
        const o = (pi * per + i) * 3;
        arr[o] = pt[0];
        arr[o + 1] = pt[1];
        arr[o + 2] = pt[2];
      });
    });
    return { arr, per, pathCount: paths.length };
  }, [paths]);

  const seeds = useMemo(() => {
    const rnd = mulberry32(987654321);
    return Array.from({ length: PARTICLE_COUNT }, () => ({
      path: Math.floor(rnd() * Math.max(flat.pathCount, 1)),
      phase: rnd(),
      jitter: rnd() * Math.PI * 2,
    }));
  }, [flat.pathCount]);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const attr = new THREE.BufferAttribute(new Float32Array(PARTICLE_COUNT * 3), 3);
    attr.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', attr);
    return g;
  }, []);

  const texture = useMemo(spriteTexture, []);

  useEffect(() => {
    clock.current.t = 0;
  }, [clock]);

  useFrame((_, delta) => {
    if (playing) clock.current.t += Math.min(delta, 0.05);
    const t = clock.current.t;
    const rate = 0.03 + FIXED_FREESTREAM * 0.0035;
    const attr = geometry.attributes.position as THREE.BufferAttribute;
    const { arr, per } = flat;
    if (per === 0) return;
    const wakeX = BASE_U * Math.cos((FIXED_AOA * Math.PI) / 180);
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      let prog = (s.phase + t * rate) % 1;
      if (prog < 0) prog += 1;
      const f = prog * (per - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(i0 + 1, per - 1);
      const frac = f - i0;
      const o0 = (s.path * per + i0) * 3;
      const o1 = (s.path * per + i1) * 3;
      const x = arr[o0] + (arr[o1] - arr[o0]) * frac;
      let y = arr[o0 + 1] + (arr[o1 + 1] - arr[o0 + 1]) * frac;
      let z = arr[o0 + 2] + (arr[o1 + 2] - arr[o0 + 2]) * frac;
      if (x > wakeX) {
        const amp = 0.05 * clamp((x - wakeX) / 4, 0, 1);
        y += Math.sin(t * 6 + s.jitter * 7) * amp;
        z += Math.cos(t * 5.2 + s.jitter * 9) * amp;
      }
      attr.setXYZ(i, x, y, z);
    }
    attr.needsUpdate = true;
  });

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={6}>
      <pointsMaterial
        size={0.09}
        map={texture}
        transparent
        depthWrite={false}
        color="#2f6fb4"
        opacity={0.85}
        sizeAttenuation
      />
    </points>
  );
}

/* ---------------- wake ---------------- */

function WakeVisual({ aoa, clock }: { aoa: number; clock: ClockRef }) {
  const helixRef = useRef<THREE.Group>(null!);
  const aoaRad = (aoa * Math.PI) / 180;
  const baseCentre: [number, number, number] = [
    BASE_U * Math.cos(aoaRad),
    -BASE_U * Math.sin(aoaRad),
    0,
  ];

  const alphaTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#2a2a2a');
    grad.addColorStop(0.18, '#e8e8e8');
    grad.addColorStop(0.7, '#5a5a5a');
    grad.addColorStop(1, '#000000');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 2, 128);
    return new THREE.CanvasTexture(canvas);
  }, []);

  const coneGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(1.5, BASE_RADIUS, 8.5, 48, 1, true);
    g.rotateZ(-Math.PI / 2);
    return g;
  }, []);
  const coreGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.95, 0.5, 8.5, 40, 1, true);
    g.rotateZ(-Math.PI / 2);
    return g;
  }, []);
  const helixGeo = useMemo(() => {
    const positions: number[] = [];
    for (let h = 0; h < 3; h++) {
      const phase = (h * Math.PI * 2) / 3;
      let prev: [number, number, number] | null = null;
      for (let s = 0.2; s <= 8.4; s += 0.28) {
        const r = 0.3 + s * 0.1;
        const ang = phase + s * 1.7;
        const pt: [number, number, number] = [s, r * Math.cos(ang), r * Math.sin(ang)];
        if (prev) positions.push(...prev, ...pt);
        prev = pt;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame(() => {
    if (helixRef.current) helixRef.current.rotation.x = clock.current.t * 0.85;
  });

  return (
    <group position={baseCentre} rotation={[0, 0, -aoaRad]}>
      <mesh geometry={coneGeo} position={[4.25, 0, 0]} renderOrder={1}>
        <meshStandardMaterial
          color="#93a5b8"
          transparent
          opacity={0.18}
          alphaMap={alphaTex}
          side={THREE.DoubleSide}
          depthWrite={false}
          roughness={1}
          metalness={0}
        />
      </mesh>
      <mesh geometry={coreGeo} position={[4.25, 0, 0]} renderOrder={2}>
        <meshStandardMaterial
          color="#7d94ad"
          transparent
          opacity={0.13}
          alphaMap={alphaTex}
          side={THREE.DoubleSide}
          depthWrite={false}
          roughness={1}
          metalness={0}
        />
      </mesh>
      <group ref={helixRef}>
        <lineSegments geometry={helixGeo} renderOrder={3}>
          <lineBasicMaterial color="#7488a3" transparent opacity={0.65} depthWrite={false} />
        </lineSegments>
      </group>
    </group>
  );
}

/* ---------------- force vectors (qualitative) ---------------- */

function ForcesVisual({ aoa, clock }: { aoa: number; clock: ClockRef }) {
  const dragPulseRef = useRef<THREE.Group>(null!);
  const aoaRad = (aoa * Math.PI) / 180;
  const dragIdx = qualitativeDragIndex(aoa, FIXED_FREESTREAM);
  const dragLen = 1.7 + 2.6 * dragIdx;

  const normalLen = clamp(Math.sin(Math.abs(aoaRad)) * 10, 0, 3.4);
  const perp = { x: Math.sin(aoaRad), y: Math.cos(aoaRad) };
  const sign = aoa >= 0 ? 1 : -1;
  const normalAngle = Math.atan2(sign * perp.y, sign * perp.x);

  useFrame(() => {
    if (dragPulseRef.current) {
      dragPulseRef.current.scale.x = 1 + 0.04 * Math.sin(clock.current.t * 2.1);
    }
  });

  return (
    <group>
      <Arrow origin={[-9.2, 2.4, 1.7]} angleZ={0} length={3.2} colour="#737373" label="Freestream" />
      <group ref={dragPulseRef} position={[0.2, 0, 1.7]}>
        <Arrow origin={[0, 0, 0]} angleZ={0} length={dragLen} colour="#b0483e" label="Drag" />
      </group>
      {normalLen > 0.2 && (
        <Arrow origin={[0.2, 0, 1.7]} angleZ={normalAngle} length={normalLen} colour="#2563a8" label="Normal force" />
      )}
    </group>
  );
}
