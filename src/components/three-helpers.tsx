import type { ReactNode } from 'react';
import { Html } from '@react-three/drei';

/* Shared in-scene helpers: small annotation tags and vector arrows. */

const labelStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.92)',
  border: '1px solid rgba(23,23,23,0.10)',
  borderRadius: 999,
  padding: '2px 8px',
  fontSize: 10,
  lineHeight: 1.4,
  color: '#262626',
  whiteSpace: 'nowrap',
  pointerEvents: 'none',
  fontFamily: 'Inter, Geist, system-ui, sans-serif',
  boxShadow: '0 2px 8px rgba(23,23,23,0.06)',
};

export function Tag({
  position,
  children,
}: {
  position: [number, number, number];
  children: ReactNode;
}) {
  return (
    <Html position={position} center zIndexRange={[20, 0]}>
      <div style={labelStyle}>{children}</div>
    </Html>
  );
}

/**
 * Shaft+cone arrow along local +X, rotated by angleZ in the XY plane.
 * Lengths are scene units; callers scale qualitative quantities and
 * label them as such.
 */
export function Arrow({
  origin,
  angleZ,
  length,
  colour,
  label,
  showLabel = true,
}: {
  origin: [number, number, number];
  angleZ: number;
  length: number;
  colour: string;
  label?: string;
  showLabel?: boolean;
}) {
  if (length < 0.15) return null;
  const shaftLen = Math.max(length - 0.32, 0.08);
  return (
    <group position={origin} rotation={[0, 0, angleZ]}>
      <mesh position={[shaftLen / 2 + 0.04, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, shaftLen, 10]} />
        <meshStandardMaterial color={colour} emissive={colour} emissiveIntensity={0.08} roughness={0.5} />
      </mesh>
      <mesh position={[shaftLen + 0.2, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.11, 0.3, 14]} />
        <meshStandardMaterial color={colour} emissive={colour} emissiveIntensity={0.08} roughness={0.5} />
      </mesh>
      {showLabel && label && <Tag position={[length / 2, 0.34, 0]}>{label}</Tag>}
    </group>
  );
}
