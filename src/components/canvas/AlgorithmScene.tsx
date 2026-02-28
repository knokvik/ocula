import { useAppStore } from '../../store/useAppStore';
import { KMeansVisualization } from '../visualizations/KMeansVisualization';
import { KNNVisualization } from '../visualizations/KNNVisualization';
import { DBSCANVisualization } from '../visualizations/DBSCANVisualization';
import { LinearRegressionVisualization } from '../visualizations/LinearRegressionVisualization';
import { DecisionTreeVisualization } from '../visualizations/DecisionTreeVisualization';
import { SVMVisualization } from '../visualizations/SVMVisualization';
import { PCAVisualization } from '../visualizations/PCAVisualization';
import { NeuralNetworkVisualization } from '../visualizations/NeuralNetworkVisualization';

const VISUALIZATIONS = {
  kmeans: KMeansVisualization,
  knn: KNNVisualization,
  dbscan: DBSCANVisualization,
  'linear-regression': LinearRegressionVisualization,
  'decision-tree': DecisionTreeVisualization,
  svm: SVMVisualization,
  pca: PCAVisualization,
  'neural-network': NeuralNetworkVisualization,
} as const;

export function AlgorithmScene() {
  const algo = useAppStore((s) => s.selectedAlgorithm);
  const Viz = VISUALIZATIONS[algo];
  return Viz ? <Viz /> : null;
}
