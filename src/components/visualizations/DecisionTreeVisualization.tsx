import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { DataPoint3D } from '../primitives/DataPoint3D';
import { DecisionSurface3D } from '../primitives/DecisionSurface3D';
import type { PlaneElement } from '../../core/types';

export function DecisionTreeVisualization() {
  const steps = useAlgorithmStore((s) => s.steps);
  const currentStep = useAlgorithmStore((s) => s.currentStepIndex);
  const step = steps[currentStep];

  if (!step) return null;

  const planes = step.elements.filter((e): e is PlaneElement => e.type === 'plane');

  return (
    <group>
      <DataPoint3D points={step.points} />
      <DecisionSurface3D planes={planes} />
    </group>
  );
}
