import * as THREE from 'three';
import type { PlaneElement } from '../../core/types';

interface Props {
  planes: PlaneElement[];
}

export function DecisionSurface3D({ planes }: Props) {
  if (planes.length === 0) return null;

  return (
    <group>
      {planes.map((plane) => (
        <group key={plane.id} position={plane.position} rotation={new THREE.Euler(...plane.rotation)}>
          <mesh>
            <planeGeometry args={plane.size} />
            <meshStandardMaterial
              color={plane.color}
              transparent
              opacity={Math.max(0.05, plane.opacity)}
              emissive={plane.color}
              emissiveIntensity={0.12}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <lineSegments>
            <edgesGeometry args={[new THREE.PlaneGeometry(...plane.size)]} />
            <lineBasicMaterial
              color={plane.color}
              transparent
              opacity={Math.min(0.95, plane.opacity + 0.2)}
            />
          </lineSegments>
        </group>
      ))}
    </group>
  );
}
