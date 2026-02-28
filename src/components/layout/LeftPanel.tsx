import { AlgorithmSelector } from '../controls/AlgorithmSelector';
import { DatasetControls } from '../controls/DatasetControls';
import { HyperparameterPanel } from '../controls/HyperparameterPanel';
import { PlaybackControls } from '../controls/PlaybackControls';
import { InfoPanel } from '../controls/InfoPanel';
import { MetricsDisplay } from '../controls/MetricsDisplay';

export function LeftPanel() {
  return (
    <div className="h-full flex flex-col bg-space-800/64 backdrop-blur-xl border-r border-space-600 overflow-y-auto">
      <div className="px-4 pt-4 pb-3 border-b border-space-600/70 bg-space-900/35">
        <h2 className="text-sm font-semibold text-space-100 tracking-wide">Control Center</h2>
        <p className="text-[11px] text-space-400 mt-1">Pick an algorithm, generate data, and step through model behavior.</p>
      </div>
      <div className="flex flex-col gap-4 p-3 sm:p-4">
        <AlgorithmSelector />
        <DatasetControls />
        <HyperparameterPanel />
        <PlaybackControls />
        <MetricsDisplay />
        <InfoPanel />
      </div>
    </div>
  );
}
