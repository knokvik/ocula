import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { useAppStore } from '../../store/useAppStore';
import { ALGORITHM_REGISTRY } from '../../core/registry';

export function InfoPanel() {
  const selectedAlgo = useAppStore((s) => s.selectedAlgorithm);
  const steps = useAlgorithmStore((s) => s.steps);
  const currentStep = useAlgorithmStore((s) => s.currentStepIndex);
  const runDurationMs = useAlgorithmStore((s) => s.runDurationMs);

  const meta = ALGORITHM_REGISTRY.find((a) => a.type === selectedAlgo);
  const step = steps[currentStep];

  return (
    <div className="rounded-xl bg-gradient-to-b from-orange/10 to-space-700/65 border border-orange/25 p-3.5 shadow-[0_10px_22px_-18px_rgba(255,136,0,0.85)]">
      <label className="text-[11px] font-semibold text-orange uppercase tracking-wider mb-2 block">
        Info
      </label>
      {meta && (
        <p className="text-xs text-space-300 mb-2 leading-relaxed">{meta.description}</p>
      )}
      {step && (
        <div className="border-t border-space-600 pt-2 mt-2">
          <div className="text-xs font-semibold text-white mb-1">
            Step {step.index + 1}: {step.title}
          </div>
          <p className="text-xs text-space-300 leading-relaxed">{step.description}</p>
          {runDurationMs !== null && (
            <div className="mt-2 text-[11px] text-space-400">
              Step graph computed in <span className="text-orange font-mono">{runDurationMs.toFixed(1)}ms</span>
            </div>
          )}
          {Object.keys(step.metrics).length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.entries(step.metrics).map(([key, val]) => (
                <div key={key} className="text-xs bg-space-800 rounded px-2 py-1 border border-space-600">
                  <span className="text-space-400">{key}: </span>
                  <span className="font-mono text-orange">{typeof val === 'number' ? val.toFixed(4) : val}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {!step && steps.length === 0 && (
        <p className="text-xs text-space-400 italic">Generate data and run the algorithm to see step-by-step execution.</p>
      )}
    </div>
  );
}
