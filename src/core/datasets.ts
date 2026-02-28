import type { AlgorithmType, DatasetType } from './types';

export interface DatasetMeta {
  type: DatasetType;
  label: string;
  description: string;
}

export const DATASET_REGISTRY: DatasetMeta[] = [
  {
    type: 'blobs',
    label: 'Gaussian Blobs',
    description: 'Separated spherical groups. Great for clustering and baseline classification.',
  },
  {
    type: 'moons',
    label: 'Two Moons',
    description: 'Interleaving non-linear classes for boundary learning.',
  },
  {
    type: 'spiral',
    label: 'Spiral',
    description: 'Curved class structure. Useful for neural networks.',
  },
  {
    type: 'linear',
    label: 'Linear Trend',
    description: 'Noisy linear relationship for regression.',
  },
  {
    type: 'high-dim',
    label: 'Projected High-Dim',
    description: 'Anisotropic cloud ideal for PCA projection demos.',
  },
];

const ALGO_DATASET_MAP: Record<AlgorithmType, DatasetType[]> = {
  kmeans: ['blobs', 'moons', 'spiral', 'high-dim'],
  knn: ['blobs', 'moons', 'spiral'],
  dbscan: ['blobs', 'moons', 'spiral', 'high-dim'],
  'linear-regression': ['linear', 'high-dim'],
  'decision-tree': ['blobs', 'moons', 'spiral'],
  svm: ['blobs', 'moons'],
  pca: ['high-dim', 'blobs', 'moons', 'spiral'],
  'neural-network': ['spiral', 'moons', 'blobs'],
};

const ALGO_DEFAULT_DATASET: Record<AlgorithmType, DatasetType> = {
  kmeans: 'blobs',
  knn: 'blobs',
  dbscan: 'blobs',
  'linear-regression': 'linear',
  'decision-tree': 'blobs',
  svm: 'blobs',
  pca: 'high-dim',
  'neural-network': 'spiral',
};

export function getDatasetsForAlgorithm(algo: AlgorithmType): DatasetType[] {
  return ALGO_DATASET_MAP[algo];
}

export function getDefaultDatasetForAlgorithm(algo: AlgorithmType): DatasetType {
  return ALGO_DEFAULT_DATASET[algo];
}

export function getDatasetMeta(type: DatasetType): DatasetMeta | undefined {
  return DATASET_REGISTRY.find((d) => d.type === type);
}
