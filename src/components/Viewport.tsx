import { useEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import Rocket from './Rocket';
import FlowVisuals, { FIXED_AOA } from './Flow';
import { buildStreamlinePaths } from '../lib/aero';
import type { ClockRef, FlowLayers } from '../types';

/**
 * Studio viewport: the fixed rocket on an off-white cyclorama floor with
 * a faint coordinate grid, soft shadows and gentle fog. No tunnel walls,
 * no panels — the model and flow are unobstructed. Rotate/zoom only.
 */

function EnvSetup() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const tex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    return () => {
      scene.environment = null;
      tex.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function ResponsiveFov() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const fov = aspect >= 1 ? 38 : clampFov(38 / Math.pow(aspect, 0.75));
    if (Math.abs(camera.fov - fov) > 0.1) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);
  return null;
}

const clampFov = (v: number) => Math.min(64, Math.max(38, v));

export interface ViewportProps {
  layers: FlowLayers;
  playing: boolean;
  clock: ClockRef;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
}

function Scene({ layers, playing, clock }: ViewportProps) {
  const aoaRad = (FIXED_AOA * Math.PI) / 180;
  const paths = useMemo(
    () => (layers.streamlines || layers.particles ? buildStreamlinePaths(2, FIXED_AOA) : []),
    [layers.streamlines, layers.particles],
  );

  return (
    <>
      <color attach="background" args={['#f5f5f3']} />
      <fog attach="fog" args={['#f5f5f3', 20, 46]} />
      <EnvSetup />
      <ResponsiveFov />

      <hemisphereLight args={['#ffffff', '#dcdcd6', 0.85]} />
      <directionalLight
        position={[6, 11, 7]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0004}
        shadow-radius={4}
      />
      <directionalLight position={[-9, 4, -7]} intensity={0.55} color="#dbe7f5" />
      <directionalLight position={[0, 3, -11]} intensity={0.7} color="#ffffff" />

      {/* studio floor: shadow catcher + faint grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.72, 0]} receiveShadow>
        <planeGeometry args={[70, 70]} />
        <shadowMaterial opacity={0.13} />
      </mesh>
      <Grid
        position={[0, -2.7, 0]}
        args={[10, 10]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#dededb"
        sectionSize={5}
        sectionThickness={0.8}
        sectionColor="#cfcfc9"
        fadeDistance={34}
        fadeStrength={1.6}
        followCamera={false}
        infiniteGrid
      />

      {/* fixed rocket at a slight presentation incidence */}
      <group rotation={[0, 0, -aoaRad]}>
        <Rocket pressure={layers.pressure} playing={playing} aoa={FIXED_AOA} />
      </group>

      <FlowVisuals layers={layers} playing={playing} clock={clock} paths={paths} />
    </>
  );
}

export default function Viewport({ onCanvasReady, ...sceneProps }: ViewportProps) {
  return (
    <div className="h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 38, near: 0.1, far: 200, position: [-8.2, 2.9, 10.4] }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        onCreated={({ gl }) => onCanvasReady?.(gl.domElement)}
        aria-label="Interactive 3D rocket model. Drag to rotate, scroll to zoom."
      >
        <Scene {...sceneProps} />
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.07}
          rotateSpeed={0.65}
          enablePan={false}
          minDistance={4}
          maxDistance={26}
          minPolarAngle={Math.PI * 0.06}
          maxPolarAngle={Math.PI * 0.54}
          target={[0, 0, 0]}
        />
      </Canvas>
    </div>
  );
}
