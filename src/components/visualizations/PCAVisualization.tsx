import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { DataPoint3D } from '../primitives/DataPoint3D';
import { ConnectionLine3D } from '../primitives/ConnectionLine3D';
import { AnimatedArrow3D } from '../primitives/AnimatedArrow3D';
import type { LineElement, ArrowElement } from '../../core/types';

export function PCAVisualization() {
  const steps = useAlgorithmStore((s) => s.steps);
  const currentStep = useAlgorithmStore((s) => s.currentStepIndex);
  const step = steps[currentStep];

  if (!step) return null;

  const lines = step.elements.filter((e): e is LineElement => e.type === 'line');
  const arrows = step.elements.filter((e): e is ArrowElement => e.type === 'arrow');

  return (
    <group>
      <DataPoint3D points={step.points} />
      <ConnectionLine3D lines={lines} />
      <AnimatedArrow3D arrows={arrows} />
    </group>
  );
}
