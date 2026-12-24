import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  BASE_RADIUS,
  BASE_U,
  NOSE_U,
  pressureColor,
  pressureProxy,
  profileRadius,
  clamp,
} from '../lib/aero';

/**
 * Procedural rocket model — no external assets.
 * Lathe body in four brushed-metal segments, four swept fins, panel
 * rings, windows and a nozzle bell. Geometry is fixed; the parent group
 * pitches it by a constant slight incidence. In Pressure mode the same
 * geometry carries unitless illustrative pressure vertex colours with a
 * very subtle breathing pulse (paused together with the flow animation).
 */

const SEGMENTS = [
  { u0: NOSE_U, u1: -1.55, colour: '#c9d2dc' },
  { u0: -1.55, u1: 1.95, colour: '#e2e7ee' },
  { u0: 1.95, u1: BASE_U, colour: '#ccd4de' },
  { u0: BASE_U, u1: 3.18, colour: '#7a838f' },
] as const;

function radiusAt(u: number): number {
  if (u <= BASE_U) return profileRadius(u);
  const t = clamp((u - BASE_U) / 0.38, 0, 1);
  return BASE_RADIUS + (0.34 - BASE_RADIUS) * t;
}

function latheSegment(u0: number, u1: number, samples: number, radialSegments = 96): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= samples; i++) {
    const u = u0 + ((u1 - u0) * i) / samples;
    pts.push(new THREE.Vector2(Math.max(radiusAt(u), 0.001), u));
  }
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.rotateZ(-Math.PI / 2);
  return geo;
}

function addPressureColours(geo: THREE.BufferGeometry, aoaDeg: number): THREE.BufferGeometry {
  const pos = geo.attributes.position;
  const colours = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(y, z);
    const radialYNorm = r > 1e-4 ? y / r : 0;
    const [cr, cg, cb] = pressureColor(pressureProxy(x, radialYNorm, aoaDeg));
    colours[i * 3] = cr;
    colours[i * 3 + 1] = cg;
    colours[i * 3 + 2] = cb;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  return geo;
}

function finGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(1.2, 0.72);
  shape.lineTo(2.72, 0.72);
  shape.lineTo(2.84, 1.92);
  shape.lineTo(2.3, 1.7);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.035);
  return geo;
}

const RINGS: { x: number; r: number; tube: number; colour: string }[] = [
  { x: -1.55, r: 0.905, tube: 0.02, colour: '#2563eb' },
  { x: -0.7, r: 1.0, tube: 0.008, colour: '#aeb8c4' },
  { x: 0.5, r: 1.0, tube: 0.008, colour: '#aeb8c4' },
  { x: 1.3, r: 1.0, tube: 0.008, colour: '#aeb8c4' },
  { x: 1.95, r: 0.985, tube: 0.016, colour: '#8d97a3' },
];

export interface RocketProps {
  pressure: boolean;
  playing: boolean;
  /** fixed incidence used only for the pressure asymmetry */
  aoa: number;
}

export default function Rocket({ pressure, playing, aoa }: RocketProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const pulseT = useRef(0);

  const plainGeos = useMemo(() => SEGMENTS.map((s) => latheSegment(s.u0, s.u1, 36)), []);
  const pressureGeos = useMemo(
    () => SEGMENTS.map((s) => addPressureColours(latheSegment(s.u0, s.u1, 36), aoa)),
    [aoa],
  );
  const finGeo = useMemo(finGeometry, []);

  // Subtle breathing of the pressure colours while the flow animates.
  useFrame((_, delta) => {
    if (!pressure || !groupRef.current) return;
    if (playing) pulseT.current += delta;
    const s = 0.96 + 0.05 * Math.sin(pulseT.current * 1.3);
    groupRef.current.traverse((o) => {
      if (o.userData.pressureMesh) {
        ((o as THREE.Mesh).material as THREE.MeshStandardMaterial).color.setScalar(s);
      }
    });
  });

  return (
    <group ref={groupRef}>
      {SEGMENTS.map((seg, i) => (
        <mesh
          key={i}
          geometry={pressure ? pressureGeos[i] : plainGeos[i]}
          castShadow
          receiveShadow
          userData={{ pressureMesh: pressure }}
        >
          {pressure ? (
            <meshStandardMaterial vertexColors metalness={0.35} roughness={0.5} envMapIntensity={0.45} />
          ) : (
            <meshStandardMaterial color={seg.colour} metalness={0.55} roughness={0.38} envMapIntensity={0.7} />
          )}
        </mesh>
      ))}

      {/* nozzle exit */}
      <mesh position={[3.17, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.33, 40]} />
        <meshStandardMaterial color="#4b5563" metalness={0.5} roughness={0.6} />
      </mesh>

      {RINGS.map((ring) => (
        <mesh key={ring.x} position={[ring.x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[ring.r, ring.tube, 8, 72]} />
          <meshStandardMaterial
            color={pressure ? '#5b6b7d' : ring.colour}
            metalness={0.6}
            roughness={0.4}
            envMapIntensity={0.6}
          />
        </mesh>
      ))}

      {[0, 1, 2, 3].map((k) => (
        <mesh
          key={k}
          geometry={finGeo}
          rotation={[Math.PI / 4 + (k * Math.PI) / 2, 0, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={pressure ? '#93a5b8' : '#b4bfca'}
            metalness={0.55}
            roughness={0.45}
            envMapIntensity={0.6}
          />
        </mesh>
      ))}

      {/* windows */}
      <mesh position={[-0.95, 0.3, 0.93]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.04, 28]} />
        <meshStandardMaterial color="#223044" metalness={0.3} roughness={0.15} envMapIntensity={0.9} />
      </mesh>
      <mesh position={[-0.35, 0.42, 0.885]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.04, 24]} />
        <meshStandardMaterial color="#223044" metalness={0.3} roughness={0.15} envMapIntensity={0.9} />
      </mesh>
    </group>
  );
}
