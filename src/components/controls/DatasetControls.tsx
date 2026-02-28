import { Database, Shuffle, PlayCircle } from 'lucide-react';
import { useDataStore } from '../../store/useDataStore';
import { useAppStore } from '../../store/useAppStore';
import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { useTimelineStore } from '../../store/useTimelineStore';
import { generateDataset } from '../../utils/generators';
import { getDatasetMeta, getDatasetsForAlgorithm } from '../../core/datasets';
import type { DatasetType } from '../../core/types';
import { runAlgorithm } from '../../hooks/useAlgorithm';

export function DatasetControls() {
  const numPoints = useDataStore((s) => s.numPoints);
  const setNumPoints = useDataStore((s) => s.setNumPoints);
  const setPoints = useDataStore((s) => s.setPoints);
  const datasetType = useDataStore((s) => s.datasetType);
  const setDatasetType = useDataStore((s) => s.setDatasetType);
  const points = useDataStore((s) => s.points);

  const selectedAlgo = useAppStore((s) => s.selectedAlgorithm);
  const autoRun = useAppStore((s) => s.autoRun);
  const reset = useAlgorithmStore((s) => s.reset);
  const pause = useTimelineStore((s) => s.pause);

  const options = getDatasetsForAlgorithm(selectedAlgo);
  const datasetMeta = getDatasetMeta(datasetType);

  const regenerate = () => {
    pause();
    reset();
    const pts = generateDataset(datasetType, numPoints, selectedAlgo);
    setPoints(pts);
    if (autoRun) runAlgorithm();
  };

  const handleDatasetChange = (value: DatasetType) => {
    pause();
    reset();
    setDatasetType(value);
    const pts = generateDataset(value, numPoints, selectedAlgo);
    setPoints(pts);
    if (autoRun) runAlgorithm();
  };

  return (
    <div className="rounded-xl bg-gradient-to-b from-orange/8 to-space-700/65 border border-orange/25 p-3.5 shadow-[0_10px_22px_-18px_rgba(255,136,0,0.8)]">
      <label className="text-[11px] font-semibold text-cyan uppercase tracking-wider mb-2 block">
        Dataset
      </label>

      <div className="mb-3">
        <label className="text-[11px] text-space-300 mb-1 block">Dataset Type</label>
        <select
          value={datasetType}
          onChange={(e) => handleDatasetChange(e.target.value as DatasetType)}
          className="w-full rounded-md border border-space-600 bg-space-900/70 text-xs text-space-100 px-2.5 py-2 outline-none focus:border-orange/60 focus:ring-1 focus:ring-orange/30"
        >
          {options.map((option) => {
            const meta = getDatasetMeta(option);
            return (
              <option key={option} value={option}>
                {meta?.label ?? option}
              </option>
            );
          })}
        </select>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <label className="text-xs text-space-300 w-16">Points</label>
        <input
          type="range"
          min={30}
          max={700}
          step={10}
          value={numPoints}
          onChange={(e) => setNumPoints(Number(e.target.value))}
          className="flex-1 accent-cyan h-1"
        />
        <span className="text-xs font-mono text-cyan w-10 text-right">{numPoints}</span>
      </div>

      <p className="text-[10px] text-space-300 mb-3 min-h-[28px] leading-relaxed">
        {datasetMeta?.description ?? 'Generate data for your selected algorithm.'}
      </p>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={regenerate}
          className="w-full flex items-center justify-center gap-1.5 px-2 py-2 rounded-md bg-cyan/10 border border-cyan/35 text-cyan text-xs font-medium hover:bg-cyan/20 transition-colors"
        >
          <Database size={13} />
          Generate
          <Shuffle size={13} />
        </button>
        <button
          onClick={runAlgorithm}
          disabled={points.length === 0}
          className="w-full flex items-center justify-center gap-1.5 px-2 py-2 rounded-md bg-lime/10 border border-lime/35 text-lime text-xs font-medium hover:bg-lime/20 transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
        >
          <PlayCircle size={13} />
          Run
        </button>
      </div>
    </div>
  );
}
