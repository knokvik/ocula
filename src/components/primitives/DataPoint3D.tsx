import type { PointState } from '../../core/types';

interface Props {
  points: PointState[];
}

function clamp01(value: number | undefined): number {
  if (value === undefined) return 1;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export function DataPoint3D({ points }: Props) {
  if (points.length === 0) return null;

  return (
    <group>
      {points.map((point) => {
        const opacity = clamp01(point.opacity);
        const glow = point.glow ?? 0;
        const baseSize = Math.max(0.04, point.size);
        const highlightSize = point.highlight ? baseSize * 1.35 : baseSize * 1.12;

        return (
          <group key={point.id} position={point.position}>
            <mesh>
              <sphereGeometry args={[baseSize, 18, 18]} />
              <meshStandardMaterial
                color={point.color}
                transparent
                opacity={Math.max(0.08, opacity)}
                emissive={point.color}
                emissiveIntensity={point.highlight ? 0.45 : 0.08 + Math.min(0.55, glow * 0.55)}
                roughness={0.3}
                metalness={0.18}
              />
            </mesh>

            {(point.highlight || glow > 0.01) && (
              <mesh>
                <sphereGeometry args={[highlightSize, 14, 14]} />
                <meshBasicMaterial
                  color={point.color}
                  transparent
                  opacity={point.highlight ? 0.2 : Math.min(0.2, glow * 0.15)}
                  depthWrite={false}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
