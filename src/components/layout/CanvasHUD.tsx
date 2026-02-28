import { ALGORITHM_REGISTRY } from '../../core/registry';
import { getDatasetMeta } from '../../core/datasets';
import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { useAppStore } from '../../store/useAppStore';
import { useDataStore } from '../../store/useDataStore';

export function CanvasHUD() {
  const selectedAlgorithm = useAppStore((s) => s.selectedAlgorithm);
  const datasetType = useDataStore((s) => s.datasetType);
  const points = useDataStore((s) => s.points);
  const steps = useAlgorithmStore((s) => s.steps);
  const currentStepIndex = useAlgorithmStore((s) => s.currentStepIndex);
  const executionState = useAlgorithmStore((s) => s.executionState);
  const runDurationMs = useAlgorithmStore((s) => s.runDurationMs);

  const meta = ALGORITHM_REGISTRY.find((item) => item.type === selectedAlgorithm);
  const dataset = getDatasetMeta(datasetType);
  const currentStep = steps[currentStepIndex];
  const progress = steps.length > 0 ? Math.round(((currentStepIndex + 1) / steps.length) * 100) : 0;

  return (
    <div className="pointer-events-none absolute inset-x-2 top-2 sm:inset-x-4 sm:top-4 z-20 flex flex-col gap-2">
      <div className="self-start max-w-[88vw] pointer-events-auto rounded-lg border border-space-500/80 bg-space-900/72 backdrop-blur-md px-3 py-2">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-semibold text-cyan">{meta?.name ?? 'Algorithm'}</span>
          <span className="px-1.5 py-0.5 rounded bg-space-700 border border-space-600 text-space-200 uppercase">
            {executionState}
          </span>
          <span className="text-space-300">
            {dataset?.label ?? datasetType} | {points.length} points
          </span>
          <span className="text-space-400">Steps: {steps.length}</span>
          {steps.length > 0 && <span className="text-orange">{progress}% progress</span>}
          {runDurationMs !== null && (
            <span className="text-solar">Build {runDurationMs.toFixed(1)}ms</span>
          )}
        </div>
      </div>

      {currentStep && (
        <div className="self-start max-w-[min(88vw,560px)] pointer-events-auto rounded-lg border border-space-500/70 bg-space-900/65 backdrop-blur-md px-3 py-2">
          <div className="text-xs text-white font-medium">
            Step {currentStep.index + 1}: {currentStep.title}
          </div>
          <p className="text-[11px] text-space-200 mt-1">{currentStep.description}</p>
        </div>
      )}
    </div>
  );
}
