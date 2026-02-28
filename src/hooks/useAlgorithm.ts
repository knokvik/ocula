import { useAppStore } from '../store/useAppStore';
import { useAlgorithmStore } from '../store/useAlgorithmStore';
import { useDataStore } from '../store/useDataStore';
import { useTimelineStore } from '../store/useTimelineStore';
import { createKMeansEngine } from '../algorithms/kmeans';
import { createKNNEngine } from '../algorithms/knn';
import { createDBSCANEngine } from '../algorithms/dbscan';
import { createLinearRegressionEngine } from '../algorithms/linear-regression';
import { createDecisionTreeEngine } from '../algorithms/decision-tree';
import { createSVMEngine } from '../algorithms/svm';
import { createPCAEngine } from '../algorithms/pca';
import { createNeuralNetworkEngine } from '../algorithms/neural-network';
import { ALGORITHM_REGISTRY } from '../core/registry';
import type { AlgorithmEngine } from '../core/engine';
import type { AlgorithmType } from '../core/types';

const ENGINE_FACTORIES: Record<AlgorithmType, () => AlgorithmEngine> = {
  kmeans: createKMeansEngine,
  knn: createKNNEngine,
  dbscan: createDBSCANEngine,
  'linear-regression': createLinearRegressionEngine,
  'decision-tree': createDecisionTreeEngine,
  svm: createSVMEngine,
  pca: createPCAEngine,
  'neural-network': createNeuralNetworkEngine,
};

export function runAlgorithm() {
  const algo = useAppStore.getState().selectedAlgorithm;
  const points = useDataStore.getState().points;
  const store = useAlgorithmStore.getState();

  if (points.length === 0) return;

  const meta = ALGORITHM_REGISTRY.find((a) => a.type === algo);
  if (!meta) return;

  // Ensure default hyperparams
  const params = { ...store.hyperParams };
  for (const hp of meta.hyperParameters) {
    if (params[hp.name] === undefined) {
      params[hp.name] = hp.default;
    }
  }

  useAlgorithmStore.getState().setExecutionState('running');
  const startedAt = performance.now();

  const factory = ENGINE_FACTORIES[algo];
  const engine = factory();
  engine.initialize(points, params);
  const steps = engine.getSteps();

  const durationMs = performance.now() - startedAt;
  const algorithmStore = useAlgorithmStore.getState();
  algorithmStore.setSteps(steps);
  algorithmStore.setRunStats(durationMs);
  algorithmStore.setExecutionState(steps.length > 0 ? 'completed' : 'idle');
  useTimelineStore.getState().pause();
}
