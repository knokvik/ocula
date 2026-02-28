import { Play, Pause, SkipForward, SkipBack, RotateCcw, Zap } from 'lucide-react';
import { useTimelineStore } from '../../store/useTimelineStore';
import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { useDataStore } from '../../store/useDataStore';
import { useAppStore } from '../../store/useAppStore';
import { runAlgorithm } from '../../hooks/useAlgorithm';

export function PlaybackControls() {
  const isPlaying = useTimelineStore((s) => s.isPlaying);
  const togglePlay = useTimelineStore((s) => s.togglePlay);
  const pause = useTimelineStore((s) => s.pause);
  const speed = useTimelineStore((s) => s.playbackSpeed);
  const setSpeed = useTimelineStore((s) => s.setSpeed);

  const steps = useAlgorithmStore((s) => s.steps);
  const currentStep = useAlgorithmStore((s) => s.currentStepIndex);
  const setCurrentStep = useAlgorithmStore((s) => s.setCurrentStep);
  const executionState = useAlgorithmStore((s) => s.executionState);
  const resetAlgorithm = useAlgorithmStore((s) => s.reset);

  const points = useDataStore((s) => s.points);

  const autoRun = useAppStore((s) => s.autoRun);
  const setAutoRun = useAppStore((s) => s.setAutoRun);

  const hasData = points.length > 0;
  const hasSteps = steps.length > 0;

  const handleRun = () => {
    pause();
    runAlgorithm();
  };

  const handleResetTimeline = () => {
    pause();
    if (hasSteps) {
      setCurrentStep(0);
      return;
    }
    resetAlgorithm();
  };

  const handleStepForward = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleStepBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="rounded-xl bg-gradient-to-b from-lime/8 to-space-700/65 border border-lime/25 p-3.5 shadow-[0_10px_22px_-18px_rgba(0,255,136,0.9)]">
      <div className="flex items-center justify-between mb-2">
        <label className="text-[11px] font-semibold text-lime uppercase tracking-wider">
          Controls
        </label>
        <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-space-800 border border-space-600 text-space-300">
          {executionState}
        </span>
      </div>

      <div className="flex flex-col gap-2.5">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleRun}
            disabled={!hasData}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-lime/10 border border-lime/35 text-lime text-xs font-medium hover:bg-lime/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Zap size={14} />
            Run
          </button>
          <button
            onClick={handleResetTimeline}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-space-800/70 border border-space-500 text-space-200 text-xs font-medium hover:border-space-300 hover:text-white transition-colors"
          >
            <RotateCcw size={13} />
            Reset
          </button>
        </div>

        <div className="flex items-center justify-center gap-1">
          <button
            onClick={handleStepBack}
            disabled={!hasSteps || currentStep === 0}
            className="p-2 rounded-md hover:bg-space-600 text-space-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <SkipBack size={16} />
          </button>
          <button
            onClick={togglePlay}
            disabled={!hasSteps}
            className="p-2 rounded-md bg-space-600 hover:bg-space-500 text-cyan disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button
            onClick={handleStepForward}
            disabled={!hasSteps || currentStep >= steps.length - 1}
            className="p-2 rounded-md hover:bg-space-600 text-space-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <SkipForward size={16} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-space-300 w-12">Speed</label>
          <input
            type="range"
            min={0.25}
            max={4}
            step={0.25}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="flex-1 accent-cyan h-1"
          />
          <span className="text-xs font-mono text-cyan w-8 text-right">{speed}x</span>
        </div>

        <button
          onClick={() => setAutoRun(!autoRun)}
          className={`w-full px-2 py-1.5 rounded-md text-xs border transition-colors ${
            autoRun
              ? 'bg-solar/10 border-solar/40 text-solar hover:bg-solar/15'
              : 'bg-space-800/70 border-space-500 text-space-300 hover:border-space-300 hover:text-white'
          }`}
        >
          Auto-run on data/parameter changes: {autoRun ? 'On' : 'Off'}
        </button>
      </div>
    </div>
  );
}
