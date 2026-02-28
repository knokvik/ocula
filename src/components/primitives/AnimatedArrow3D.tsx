import * as THREE from 'three';
import type { ArrowElement } from '../../core/types';

interface Props {
  arrows: ArrowElement[];
}

export function AnimatedArrow3D({ arrows }: Props) {
  if (arrows.length === 0) return null;

  return (
    <group>
      {arrows.map((arrow) => (
        <SingleArrow key={arrow.id} arrow={arrow} />
      ))}
    </group>
  );
}

function SingleArrow({ arrow }: { arrow: ArrowElement }) {
  const from = new THREE.Vector3(...arrow.from);
  const to = new THREE.Vector3(...arrow.to);
  const direction = to.clone().sub(from);
  const length = direction.length();
  direction.normalize();

  const quaternion = new THREE.Quaternion();
  quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);

  const shaftLen = length * 0.75;
  const headLen = length * 0.25;

  return (
    <group>
      {/* Shaft */}
      <mesh position={[arrow.from[0] + direction.x * shaftLen / 2, arrow.from[1] + direction.y * shaftLen / 2, arrow.from[2] + direction.z * shaftLen / 2]} quaternion={quaternion}>
        <cylinderGeometry args={[arrow.thickness * 0.02, arrow.thickness * 0.02, shaftLen, 6]} />
        <meshStandardMaterial color={arrow.color} transparent opacity={arrow.opacity} emissive={arrow.color} emissiveIntensity={0.4} />
      </mesh>
      {/* Head */}
      <mesh position={[arrow.to[0] - direction.x * headLen / 2, arrow.to[1] - direction.y * headLen / 2, arrow.to[2] - direction.z * headLen / 2]} quaternion={quaternion}>
        <coneGeometry args={[arrow.thickness * 0.06, headLen, 8]} />
        <meshStandardMaterial color={arrow.color} transparent opacity={arrow.opacity} emissive={arrow.color} emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}
