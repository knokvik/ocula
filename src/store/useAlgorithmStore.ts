import { create } from 'zustand';
import type { AlgorithmStep } from '../core/types';

interface AlgorithmState {
  steps: AlgorithmStep[];
  currentStepIndex: number;
  hyperParams: Record<string, number | string>;
  executionState: 'idle' | 'ready' | 'running' | 'completed';
  runDurationMs: number | null;
  lastRunAt: number | null;
  setSteps: (steps: AlgorithmStep[]) => void;
  setCurrentStep: (index: number) => void;
  setHyperParam: (name: string, value: number | string) => void;
  setHyperParams: (params: Record<string, number | string>) => void;
  setExecutionState: (state: AlgorithmState['executionState']) => void;
  setRunStats: (durationMs: number) => void;
  reset: () => void;
}

export const useAlgorithmStore = create<AlgorithmState>((set) => ({
  steps: [],
  currentStepIndex: 0,
  hyperParams: {},
  executionState: 'idle',
  runDurationMs: null,
  lastRunAt: null,
  setSteps: (steps) =>
    set({
      steps,
      currentStepIndex: 0,
      executionState: steps.length > 0 ? 'ready' : 'idle',
    }),
  setCurrentStep: (index) => set({ currentStepIndex: index }),
  setHyperParam: (name, value) => set((s) => ({ hyperParams: { ...s.hyperParams, [name]: value } })),
  setHyperParams: (params) => set({ hyperParams: params }),
  setExecutionState: (executionState) => set({ executionState }),
  setRunStats: (runDurationMs) => set({ runDurationMs, lastRunAt: Date.now() }),
  reset: () =>
    set({
      steps: [],
      currentStepIndex: 0,
      executionState: 'idle',
      runDurationMs: null,
      lastRunAt: null,
    }),
}));
