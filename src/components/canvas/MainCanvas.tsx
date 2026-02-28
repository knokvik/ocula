import { Canvas } from '@react-three/fiber';
import { Scene } from './Scene';
import { Suspense } from 'react';

export function MainCanvas() {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [8, 6, 8], fov: 50, near: 0.1, far: 200 }}
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#090a12']} />
        <fog attach="fog" args={['#090a12', 20, 60]} />
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}
