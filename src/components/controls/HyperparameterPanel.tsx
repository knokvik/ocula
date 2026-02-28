import { useAppStore } from '../../store/useAppStore';
import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { ALGORITHM_REGISTRY } from '../../core/registry';
import { useDataStore } from '../../store/useDataStore';
import { runAlgorithm } from '../../hooks/useAlgorithm';

export function HyperparameterPanel() {
  const selectedAlgo = useAppStore((s) => s.selectedAlgorithm);
  const autoRun = useAppStore((s) => s.autoRun);
  const hyperParams = useAlgorithmStore((s) => s.hyperParams);
  const setHyperParam = useAlgorithmStore((s) => s.setHyperParam);
  const points = useDataStore((s) => s.points);

  const meta = ALGORITHM_REGISTRY.find((a) => a.type === selectedAlgo);
  if (!meta || meta.hyperParameters.length === 0) return null;

  const handleChange = (name: string, value: number | string) => {
    setHyperParam(name, value);
    if (autoRun && points.length > 0) runAlgorithm();
  };

  return (
    <div className="rounded-xl bg-gradient-to-b from-purple/10 to-space-700/65 border border-purple/25 p-3.5 shadow-[0_10px_22px_-18px_rgba(139,92,246,0.9)]">
      <label className="text-[11px] font-semibold text-purple uppercase tracking-wider mb-2 block">
        Hyperparameters
      </label>
      <div className="flex flex-col gap-3">
        {meta.hyperParameters.map((hp) => {
          const value = hyperParams[hp.name] ?? hp.default;
          return (
            <div key={hp.name} className="rounded-md border border-space-600 bg-space-800/68 p-2.5">
              <div className="flex justify-between mb-1.5">
                <span className="text-xs text-space-300">{hp.label}</span>
                <span className="text-xs font-mono text-purple">{String(value)}</span>
              </div>
              {hp.type === 'number' && (
                <input
                  type="range"
                  min={hp.min}
                  max={hp.max}
                  step={hp.step}
                  value={Number(value)}
                  onChange={(e) => handleChange(hp.name, Number(e.target.value))}
                  className="w-full accent-purple h-1"
                />
              )}
              {hp.type === 'select' && hp.options && (
                <select
                  value={String(value)}
                  onChange={(e) => handleChange(hp.name, e.target.value)}
                  className="w-full rounded border border-space-600 bg-space-900/60 text-xs text-space-100 px-2 py-1 outline-none focus:border-purple/70"
                >
                  {hp.options.map((option) => (
                    <option key={String(option.value)} value={String(option.value)}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}
              <p className="text-[10px] text-space-400 mt-1">{hp.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
