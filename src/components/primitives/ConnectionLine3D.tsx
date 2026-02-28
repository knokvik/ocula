import { Line } from '@react-three/drei';
import type { LineElement } from '../../core/types';

interface Props {
  lines: LineElement[];
}

function resolveLineWidth(thickness: number): number {
  return Math.max(0.6, Math.min(4, thickness * 1.35));
}

export function ConnectionLine3D({ lines }: Props) {
  if (lines.length === 0) return null;

  return (
    <group>
      {lines.map((line) => (
        <Line
          key={line.id}
          points={[line.from, line.to]}
          color={line.color}
          transparent
          opacity={Math.max(0.03, Math.min(1, line.opacity))}
          lineWidth={resolveLineWidth(line.thickness)}
          dashed={Boolean(line.dashed)}
          dashSize={line.dashed ? 0.2 : 0}
          gapSize={line.dashed ? 0.15 : 0}
          depthWrite={false}
        />
      ))}
    </group>
  );
}
