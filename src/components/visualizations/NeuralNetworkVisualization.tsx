import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { DataPoint3D } from '../primitives/DataPoint3D';
import { ConnectionLine3D } from '../primitives/ConnectionLine3D';
import type { LineElement } from '../../core/types';

export function NeuralNetworkVisualization() {
  const steps = useAlgorithmStore((s) => s.steps);
  const currentStep = useAlgorithmStore((s) => s.currentStepIndex);
  const step = steps[currentStep];

  if (!step) return null;

  const lines = step.elements.filter((e): e is LineElement => e.type === 'line');

  return (
    <group rotation={[0, 0, 0]}>
      <DataPoint3D points={step.points} />
      <ConnectionLine3D lines={lines} />
    </group>
  );
}
