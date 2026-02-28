import type { AlgorithmMeta } from './types';

export const ALGORITHM_REGISTRY: AlgorithmMeta[] = [
  {
    type: 'kmeans',
    name: 'K-Means Clustering',
    description: 'Partitions data into K clusters by iteratively assigning points to nearest centroid and updating centroid positions until convergence.',
    category: 'clustering',
    defaultDataset: 'blobs',
    hyperParameters: [
      { name: 'k', label: 'K (Clusters)', type: 'number', default: 3, min: 2, max: 8, step: 1, description: 'Number of clusters' },
      { name: 'maxIterations', label: 'Max Iterations', type: 'number', default: 20, min: 5, max: 100, step: 5, description: 'Maximum number of iterations' },
    ],
  },
  {
    type: 'knn',
    name: 'K-Nearest Neighbors',
    description: 'Classifies a query point by majority vote of its K nearest neighbors in the training set.',
    category: 'classification',
    defaultDataset: 'blobs',
    hyperParameters: [
      { name: 'k', label: 'K (Neighbors)', type: 'number', default: 5, min: 1, max: 20, step: 1, description: 'Number of neighbors to consider' },
    ],
  },
  {
    type: 'dbscan',
    name: 'DBSCAN',
    description: 'Density-based clustering that discovers clusters of arbitrary shape by finding core points with sufficient neighbors within epsilon radius.',
    category: 'clustering',
    defaultDataset: 'blobs',
    hyperParameters: [
      { name: 'epsilon', label: 'Epsilon (ε)', type: 'number', default: 0.5, min: 0.1, max: 3.0, step: 0.1, description: 'Neighborhood radius' },
      { name: 'minPts', label: 'Min Points', type: 'number', default: 4, min: 2, max: 15, step: 1, description: 'Minimum points to form cluster' },
    ],
  },
  {
    type: 'linear-regression',
    name: 'Linear Regression',
    description: 'Fits a line to data by minimizing mean squared error using gradient descent optimization.',
    category: 'regression',
    defaultDataset: 'linear',
    hyperParameters: [
      { name: 'learningRate', label: 'Learning Rate', type: 'number', default: 0.01, min: 0.001, max: 0.1, step: 0.001, description: 'Gradient descent step size' },
      { name: 'maxIterations', label: 'Iterations', type: 'number', default: 50, min: 10, max: 200, step: 10, description: 'Number of gradient descent steps' },
    ],
  },
  {
    type: 'decision-tree',
    name: 'Decision Tree',
    description: 'Recursively partitions feature space using axis-aligned splits that maximize information gain.',
    category: 'classification',
    defaultDataset: 'blobs',
    hyperParameters: [
      { name: 'maxDepth', label: 'Max Depth', type: 'number', default: 4, min: 1, max: 8, step: 1, description: 'Maximum tree depth' },
    ],
  },
  {
    type: 'svm',
    name: 'Support Vector Machine',
    description: 'Finds the optimal hyperplane that maximizes the margin between two classes.',
    category: 'classification',
    defaultDataset: 'blobs',
    hyperParameters: [
      { name: 'learningRate', label: 'Learning Rate', type: 'number', default: 0.01, min: 0.001, max: 0.1, step: 0.001, description: 'Gradient descent step size' },
      { name: 'lambda', label: 'Lambda (λ)', type: 'number', default: 0.01, min: 0.001, max: 0.1, step: 0.001, description: 'Regularization strength' },
      { name: 'maxIterations', label: 'Iterations', type: 'number', default: 50, min: 10, max: 200, step: 10, description: 'Training iterations' },
    ],
  },
  {
    type: 'pca',
    name: 'Principal Component Analysis',
    description: 'Reduces dimensionality by projecting data onto the directions of maximum variance (principal components).',
    category: 'dimensionality-reduction',
    defaultDataset: 'high-dim',
    hyperParameters: [
      { name: 'nComponents', label: 'Components', type: 'number', default: 2, min: 1, max: 3, step: 1, description: 'Number of principal components to keep' },
    ],
  },
  {
    type: 'neural-network',
    name: 'Neural Network (MLP)',
    description: 'Multi-layer perceptron that learns non-linear decision boundaries through layered transformations with backpropagation.',
    category: 'neural-network',
    defaultDataset: 'spiral',
    hyperParameters: [
      { name: 'hiddenSize', label: 'Hidden Neurons', type: 'number', default: 6, min: 2, max: 16, step: 1, description: 'Neurons per hidden layer' },
      { name: 'learningRate', label: 'Learning Rate', type: 'number', default: 0.1, min: 0.01, max: 1.0, step: 0.01, description: 'Learning rate' },
      { name: 'epochs', label: 'Epochs', type: 'number', default: 30, min: 5, max: 100, step: 5, description: 'Number of training epochs' },
    ],
  },
];
