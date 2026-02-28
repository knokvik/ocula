import { Grid, OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { PostProcessing } from './PostProcessing';
import { AlgorithmScene } from './AlgorithmScene';
import { useAppStore } from '../../store/useAppStore';

const DEFAULT_CAMERA = new THREE.Vector3(8, 6, 8);
const TOP_CAMERA = new THREE.Vector3(0, 16, 0.001);
const CAMERA_TARGET = new THREE.Vector3(0, 0, 0);

export function Scene() {
  const controlsRef = useRef<import('three-stdlib').OrbitControls | null>(null);
  const cameraMode = useAppStore((s) => s.cameraMode);
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const destination = cameraMode === 'top' ? TOP_CAMERA : DEFAULT_CAMERA;
    camera.position.copy(destination);
    controls.target.copy(CAMERA_TARGET);
    controls.update();
  }, [cameraMode, camera]);

  return (
    <>
      <ambientLight intensity={0.2} color="#11173a" />
      <directionalLight position={[5, 10, 5]} intensity={0.92} color="#7df8ff" />
      <directionalLight position={[-5, 5, -5]} intensity={0.5} color="#ffc288" />
      <directionalLight position={[0, 5, -10]} intensity={0.3} color="#5ca2ff" />

      <Grid
        position={[0, -0.01, 0]}
        args={[40, 40]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#1d2a52"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#2ab9df"
        fadeDistance={34}
        fadeStrength={1.45}
        infiniteGrid
      />
      <axesHelper args={[5]} />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={3}
        maxDistance={40}
        maxPolarAngle={cameraMode === 'top' ? Math.PI / 2 : Math.PI / 2 + 0.2}
      />

      <AlgorithmScene />
      <PostProcessing />
    </>
  );
}
