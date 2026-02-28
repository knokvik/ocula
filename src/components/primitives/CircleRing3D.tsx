import type { CircleElement } from '../../core/types';

interface Props {
  circles: CircleElement[];
}

export function CircleRing3D({ circles }: Props) {
  if (circles.length === 0) return null;

  return (
    <group>
      {circles.map((c) => (
        <group key={c.id} position={c.center} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh>
            <ringGeometry args={[Math.max(0.02, c.radius - 0.08), c.radius, 72]} />
            <meshBasicMaterial
              color={c.color}
              transparent
              opacity={Math.max(0.08, c.opacity)}
              side={2}
              depthWrite={false}
            />
          </mesh>
          <mesh>
            <ringGeometry args={[Math.max(0.02, c.radius - 0.02), c.radius + 0.02, 72]} />
            <meshBasicMaterial
              color={c.color}
              transparent
              opacity={Math.max(0.03, c.opacity * 0.35)}
              side={2}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
