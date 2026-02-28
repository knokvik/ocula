import { MainCanvas } from '../canvas/MainCanvas';
import { TimelineScrubber } from '../timeline/TimelineScrubber';
import { CanvasHUD } from './CanvasHUD';
import { VisualizationLegend } from './VisualizationLegend';
import { useAlgorithmStore } from '../../store/useAlgorithmStore';

export function RightPanel() {
  const steps = useAlgorithmStore((s) => s.steps);

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 min-h-0 relative">
        <MainCanvas />
        <CanvasHUD />
        <VisualizationLegend />
        {steps.length === 0 && (
          <div className="absolute bottom-3 left-3 right-3 sm:left-4 sm:right-auto sm:max-w-md rounded-lg border border-space-600 bg-space-900/70 backdrop-blur-md px-3 py-2">
            <p className="text-xs text-space-200">
              Use <span className="text-cyan font-medium">Generate Data</span> and then <span className="text-lime font-medium">Run Algorithm</span> to inspect each training step.
            </p>
          </div>
        )}
      </div>
      <TimelineScrubber />
    </div>
  );
}
