import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { DataPoint3D } from '../primitives/DataPoint3D';
import { CircleRing3D } from '../primitives/CircleRing3D';
import type { CircleElement } from '../../core/types';

export function DBSCANVisualization() {
  const steps = useAlgorithmStore((s) => s.steps);
  const currentStep = useAlgorithmStore((s) => s.currentStepIndex);
  const step = steps[currentStep];

  if (!step) return null;

  const circles = step.elements.filter((e): e is CircleElement => e.type === 'circle');

  return (
    <group>
      <DataPoint3D points={step.points} />
      <CircleRing3D circles={circles} />
    </group>
  );
}
