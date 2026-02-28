import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { useDataStore } from '../../store/useDataStore';
import { useTimelineStore } from '../../store/useTimelineStore';
import { ALGORITHM_REGISTRY } from '../../core/registry';
import type { AlgorithmType } from '../../core/types';
import { getDefaultDatasetForAlgorithm } from '../../core/datasets';
import { generateDataset } from '../../utils/generators';
import { runAlgorithm } from '../../hooks/useAlgorithm';

function categoryLabel(category: string): string {
  return category.replace('-', ' ');
}

export function AlgorithmSelector() {
  const selected = useAppStore((s) => s.selectedAlgorithm);
  const setAlgorithm = useAppStore((s) => s.setAlgorithm);
  const autoRun = useAppStore((s) => s.autoRun);

  const reset = useAlgorithmStore((s) => s.reset);
  const setHyperParams = useAlgorithmStore((s) => s.setHyperParams);

  const numPoints = useDataStore((s) => s.numPoints);
  const setPoints = useDataStore((s) => s.setPoints);
  const setDatasetType = useDataStore((s) => s.setDatasetType);

  const pause = useTimelineStore((s) => s.pause);

  const [query, setQuery] = useState('');

  const filteredAlgorithms = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return ALGORITHM_REGISTRY;

    return ALGORITHM_REGISTRY.filter((algo) =>
      algo.name.toLowerCase().includes(term)
      || algo.description.toLowerCase().includes(term)
      || algo.category.toLowerCase().includes(term),
    );
  }, [query]);

  const handleChange = (type: AlgorithmType) => {
    pause();
    setAlgorithm(type);
    reset();

    const meta = ALGORITHM_REGISTRY.find((a) => a.type === type);
    if (!meta) return;

    const defaults: Record<string, number | string> = {};
    for (const hp of meta.hyperParameters) {
      defaults[hp.name] = hp.default;
    }
    setHyperParams(defaults);

    const defaultDataset = getDefaultDatasetForAlgorithm(type);
    setDatasetType(defaultDataset);
    setPoints(generateDataset(defaultDataset, numPoints, type));

    if (autoRun) runAlgorithm();
  };

  return (
    <div className="rounded-xl bg-gradient-to-b from-cyan/8 to-space-700/65 border border-cyan/25 p-3.5 shadow-[0_10px_22px_-18px_rgba(0,255,255,0.75)]">
      <label className="text-[11px] font-semibold text-cyan uppercase tracking-wider mb-2 block">
        Algorithm
      </label>

      <div className="relative mb-2">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-space-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search algorithm..."
          className="w-full rounded-md border border-space-600 bg-space-900/70 text-xs text-space-100 px-8 py-2 outline-none focus:border-cyan/70 focus:ring-1 focus:ring-cyan/40"
        />
      </div>

      <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
        {filteredAlgorithms.map((algo) => (
          <button
            key={algo.type}
            onClick={() => handleChange(algo.type)}
            className={`rounded-md border px-2.5 py-2.5 transition-all text-left ${
              selected === algo.type
                ? 'bg-cyan/16 border-cyan/60 text-cyan shadow-[0_8px_20px_-16px_rgba(0,255,255,0.8)]'
                : 'bg-space-800/75 border-space-600 text-space-300 hover:border-space-300 hover:bg-space-800 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium truncate">{algo.name}</span>
              <span className="text-[9px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-space-900/60 border border-space-600 text-space-400 shrink-0">
                {categoryLabel(algo.category)}
              </span>
            </div>
            <p className="text-[10px] mt-1 text-space-400 leading-relaxed">
              {algo.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
