import { useEffect, useCallback } from 'react';
import { useTimelineStore } from '../store/useTimelineStore';
import { useAlgorithmStore } from '../store/useAlgorithmStore';
import { useAppStore } from '../store/useAppStore';
import { useDataStore } from '../store/useDataStore';
import { runAlgorithm } from './useAlgorithm';
import { generateDataset } from '../utils/generators';

function regenerateDataset() {
  const { selectedAlgorithm, autoRun } = useAppStore.getState();
  const dataStore = useDataStore.getState();
  const algorithmStore = useAlgorithmStore.getState();
  const timelineStore = useTimelineStore.getState();

  timelineStore.pause();
  algorithmStore.reset();
  dataStore.setPoints(generateDataset(dataStore.datasetType, dataStore.numPoints, selectedAlgorithm));

  if (autoRun) runAlgorithm();
}

export function useKeyboardControls() {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const { steps, currentStepIndex, setCurrentStep } = useAlgorithmStore.getState();
    const { togglePlay } = useTimelineStore.getState();
    const { toggleLeftPanel, toggleShortcuts, shortcutsOpen, setShortcutsOpen, toggleCameraMode } = useAppStore.getState();

    const questionMarkPressed = e.key === '?' || (e.key === '/' && e.shiftKey);

    switch (e.key) {
      case ' ':
        e.preventDefault();
        if (steps.length > 0) togglePlay();
        return;
      case 'ArrowRight':
        e.preventDefault();
        if (currentStepIndex < steps.length - 1) setCurrentStep(currentStepIndex + 1);
        return;
      case 'ArrowLeft':
        e.preventDefault();
        if (currentStepIndex > 0) setCurrentStep(currentStepIndex - 1);
        return;
      case 'Home':
        e.preventDefault();
        if (steps.length > 0) setCurrentStep(0);
        return;
      case 'End':
        e.preventDefault();
        if (steps.length > 0) setCurrentStep(steps.length - 1);
        return;
      case 'r':
      case 'R':
        e.preventDefault();
        runAlgorithm();
        return;
      case 'd':
      case 'D':
        e.preventDefault();
        regenerateDataset();
        return;
      case 'p':
      case 'P':
        e.preventDefault();
        toggleLeftPanel();
        return;
      case 'v':
      case 'V':
        e.preventDefault();
        toggleCameraMode();
        return;
      case 'Escape':
        if (shortcutsOpen) {
          e.preventDefault();
          setShortcutsOpen(false);
        }
        return;
      default:
        if (questionMarkPressed) {
          e.preventDefault();
          toggleShortcuts();
        }
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
