import { useAlgorithmStore } from '../../store/useAlgorithmStore';

export function MetricsDisplay() {
  const steps = useAlgorithmStore((s) => s.steps);
  const currentStep = useAlgorithmStore((s) => s.currentStepIndex);

  const step = steps[currentStep];
  if (!step || Object.keys(step.metrics).length === 0) return null;

  return (
    <div className="rounded-xl bg-gradient-to-b from-solar/10 to-space-700/65 border border-solar/25 p-3.5 shadow-[0_10px_22px_-18px_rgba(255,255,0,0.85)]">
      <label className="text-[11px] font-semibold text-solar uppercase tracking-wider mb-2 block">
        Metrics
      </label>
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(step.metrics).map(([key, val]) => (
          <div key={key} className="bg-space-800/70 border border-space-600 rounded-md p-2">
            <div className="text-[10px] text-space-400 uppercase">{key}</div>
            <div className="text-sm font-mono text-solar">{typeof val === 'number' ? val.toFixed(4) : val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
