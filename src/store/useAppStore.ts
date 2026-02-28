import { create } from 'zustand';
import type { AlgorithmType } from '../core/types';

interface AppState {
  selectedAlgorithm: AlgorithmType;
  leftPanelCollapsed: boolean;
  autoRun: boolean;
  shortcutsOpen: boolean;
  cameraMode: 'perspective' | 'top';
  setAlgorithm: (algo: AlgorithmType) => void;
  toggleLeftPanel: () => void;
  setAutoRun: (autoRun: boolean) => void;
  toggleShortcuts: () => void;
  setShortcutsOpen: (open: boolean) => void;
  setCameraMode: (mode: AppState['cameraMode']) => void;
  toggleCameraMode: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedAlgorithm: 'kmeans',
  leftPanelCollapsed: false,
  autoRun: false,
  shortcutsOpen: false,
  cameraMode: 'perspective',
  setAlgorithm: (algo) => set({ selectedAlgorithm: algo }),
  toggleLeftPanel: () => set((s) => ({ leftPanelCollapsed: !s.leftPanelCollapsed })),
  setAutoRun: (autoRun) => set({ autoRun }),
  toggleShortcuts: () => set((s) => ({ shortcutsOpen: !s.shortcutsOpen })),
  setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),
  setCameraMode: (cameraMode) => set({ cameraMode }),
  toggleCameraMode: () =>
    set((s) => ({ cameraMode: s.cameraMode === 'perspective' ? 'top' : 'perspective' })),
}));
