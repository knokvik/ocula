import { useEffect } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { useKeyboardControls } from './hooks/useKeyboardControls';
import { useAppStore } from './store/useAppStore';
import { useAlgorithmStore } from './store/useAlgorithmStore';
import { useDataStore } from './store/useDataStore';
import { ALGORITHM_REGISTRY } from './core/registry';
import { generateDataset } from './utils/generators';
import { getDatasetsForAlgorithm, getDefaultDatasetForAlgorithm } from './core/datasets';
import './styles/globals.css';

export default function App() {
  const selectedAlgorithm = useAppStore((s) => s.selectedAlgorithm);

  useKeyboardControls();

  useEffect(() => {
    const meta = ALGORITHM_REGISTRY.find((a) => a.type === selectedAlgorithm);
    if (!meta) return;

    const algorithmStore = useAlgorithmStore.getState();
    const hasAllDefaults = meta.hyperParameters.every((hp) => algorithmStore.hyperParams[hp.name] !== undefined);
    if (!hasAllDefaults) {
      const defaults: Record<string, number | string> = {};
      for (const hp of meta.hyperParameters) defaults[hp.name] = hp.default;
      algorithmStore.setHyperParams(defaults);
    }

    const dataStore = useDataStore.getState();
    const supportedDatasets = getDatasetsForAlgorithm(selectedAlgorithm);
    const datasetType = supportedDatasets.includes(dataStore.datasetType)
      ? dataStore.datasetType
      : getDefaultDatasetForAlgorithm(selectedAlgorithm);

    if (datasetType !== dataStore.datasetType) {
      dataStore.setDatasetType(datasetType);
    }

    if (dataStore.points.length === 0) {
      dataStore.setPoints(generateDataset(datasetType, dataStore.numPoints, selectedAlgorithm));
    }
  }, [selectedAlgorithm]);

  return <AppLayout />;
}
