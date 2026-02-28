import { Brain, PanelLeftClose, PanelLeft, HelpCircle, RefreshCw, PlayCircle, Camera } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { useDataStore } from '../../store/useDataStore';
import { ALGORITHM_REGISTRY } from '../../core/registry';
import { generateDataset } from '../../utils/generators';
import { runAlgorithm } from '../../hooks/useAlgorithm';
import { useTimelineStore } from '../../store/useTimelineStore';

function categoryBadgeClass(category: string | undefined): string {
  switch (category) {
    case 'classification':
      return 'text-rose-300 border-rose-400/40 bg-rose-500/10';
    case 'regression':
      return 'text-orange-300 border-orange-400/40 bg-orange-500/10';
    case 'clustering':
      return 'text-cyan border-cyan/45 bg-cyan/10';
    case 'dimensionality-reduction':
      return 'text-amber-200 border-amber-300/40 bg-amber-400/10';
    case 'neural-network':
      return 'text-purple-300 border-purple-400/45 bg-purple-500/12';
    default:
      return 'text-space-300 border-space-600 bg-space-700';
  }
}

export function TopBar() {
  const collapsed = useAppStore((s) => s.leftPanelCollapsed);
  const toggle = useAppStore((s) => s.toggleLeftPanel);
  const toggleShortcuts = useAppStore((s) => s.toggleShortcuts);
  const cameraMode = useAppStore((s) => s.cameraMode);
  const toggleCameraMode = useAppStore((s) => s.toggleCameraMode);
  const selectedAlgorithm = useAppStore((s) => s.selectedAlgorithm);

  const points = useDataStore((s) => s.points);
  const numPoints = useDataStore((s) => s.numPoints);
  const datasetType = useDataStore((s) => s.datasetType);
  const setPoints = useDataStore((s) => s.setPoints);

  const steps = useAlgorithmStore((s) => s.steps);
  const executionState = useAlgorithmStore((s) => s.executionState);
  const reset = useAlgorithmStore((s) => s.reset);
  const pause = useTimelineStore((s) => s.pause);

  const meta = ALGORITHM_REGISTRY.find((a) => a.type === selectedAlgorithm);

  const handleRegenerate = () => {
    pause();
    reset();
    setPoints(generateDataset(datasetType, numPoints, selectedAlgorithm));
  };

  return (
    <div className="h-14 flex items-center justify-between px-3 sm:px-4 border-b border-space-600/80 bg-space-800/78 backdrop-blur-xl shrink-0 z-30">
      <div className="flex items-center min-w-0">
        <button
          onClick={toggle}
          className="mr-3 p-1.5 rounded-md hover:bg-space-600 transition-colors text-cyan"
          title={collapsed ? 'Open controls panel (P)' : 'Collapse controls panel (P)'}
        >
          {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
        </button>

        <Brain size={20} className="text-cyan mr-2 shrink-0" />
        <div className="min-w-0">
          <div className="font-semibold text-sm sm:text-base tracking-wide truncate">
            <span className="text-cyan">Neuro</span>
            <span className="text-solar">Scape</span>
            <span className="text-space-500 ml-2 text-xs font-mono">ML Visualizer</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 mt-0.5">
            <span className={`text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded border ${categoryBadgeClass(meta?.category)}`}>
              {meta?.category.replace('-', ' ') ?? 'algorithm'}
            </span>
            <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-space-700 border border-space-600 text-cyan">
              {executionState}
            </span>
            <span className="text-[10px] text-space-300">
              {points.length} pts | {steps.length} steps
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={toggleCameraMode}
          className={`hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-md border transition-colors text-xs ${
            cameraMode === 'top'
              ? 'border-orange/60 text-orange bg-orange/10 hover:bg-orange/15'
              : 'border-space-500 text-space-200 hover:text-white hover:border-cyan/50 hover:bg-cyan/10'
          }`}
          title="Toggle camera view"
        >
          <Camera size={13} />
          {cameraMode === 'top' ? 'Top View' : '3D View'}
        </button>
        <button
          onClick={handleRegenerate}
          className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-space-500 text-space-200 hover:text-white hover:border-cyan/50 hover:bg-cyan/10 transition-colors text-xs"
          title="Regenerate dataset (D)"
        >
          <RefreshCw size={13} />
          Data
        </button>
        <button
          onClick={runAlgorithm}
          disabled={points.length === 0}
          className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-lime/50 text-lime hover:bg-lime/15 transition-colors text-xs disabled:opacity-40 disabled:cursor-not-allowed"
          title="Run algorithm (R)"
        >
          <PlayCircle size={13} />
          Run
        </button>
        <button
          onClick={toggleShortcuts}
          className="p-1.5 rounded-md hover:bg-space-600 transition-colors text-space-300 hover:text-white"
          title="Keyboard shortcuts (?)"
        >
          <HelpCircle size={16} />
        </button>
      </div>
    </div>
  );
}
