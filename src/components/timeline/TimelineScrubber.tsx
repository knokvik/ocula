import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { useTimelineStore } from '../../store/useTimelineStore';
import { useEffect, useRef } from 'react';

export function TimelineScrubber() {
  const steps = useAlgorithmStore((s) => s.steps);
  const currentStep = useAlgorithmStore((s) => s.currentStepIndex);
  const setCurrentStep = useAlgorithmStore((s) => s.setCurrentStep);
  const isPlaying = useTimelineStore((s) => s.isPlaying);
  const speed = useTimelineStore((s) => s.playbackSpeed);
  const pause = useTimelineStore((s) => s.pause);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isPlaying && steps.length > 0) {
      intervalRef.current = setInterval(() => {
        const store = useAlgorithmStore.getState();
        if (store.currentStepIndex < store.steps.length - 1) {
          store.setCurrentStep(store.currentStepIndex + 1);
        } else {
          pause();
        }
      }, 1000 / speed);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, speed, steps.length, pause]);

  if (steps.length === 0) {
    return (
      <div className="h-14 bg-space-800/80 backdrop-blur-md border-t border-space-600 flex items-center justify-center px-4">
        <span className="text-xs text-space-400">Run an algorithm to inspect timeline playback</span>
      </div>
    );
  }

  const step = steps[currentStep];
  const progress = steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 100;

  return (
    <div className="h-16 bg-space-800/80 backdrop-blur-md border-t border-space-600 flex items-center px-3 sm:px-4 gap-3 shrink-0">
      <span className="text-xs font-mono text-cyan w-14 text-right shrink-0">
        {currentStep + 1}/{steps.length}
      </span>
      <div className="flex-1 relative">
        <div className="h-1.5 bg-space-600 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan to-solar rounded-full transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={steps.length - 1}
          step={1}
          value={currentStep}
          onChange={(e) => setCurrentStep(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
        />
        <div className="flex justify-between mt-0.5">
          {steps.length <= 30 &&
            steps.map((_, i) => (
              <div
                key={i}
                className={`w-1 h-1 rounded-full transition-colors ${
                  i <= currentStep ? 'bg-cyan' : 'bg-space-600'
                }`}
              />
            ))}
        </div>
      </div>
      <div className="hidden sm:block text-right max-w-[280px] shrink-0">
        <div className="text-xs text-space-200 truncate">{step?.title ?? ''}</div>
        <div className="text-[10px] text-space-400">
          {Object.keys(step?.metrics ?? {}).length} metrics
        </div>
      </div>
    </div>
  );
}
