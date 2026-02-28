export interface Point2D {
  x: number;
  y: number;
  id: string;
  label?: number;
  clusterId?: number;
}

export interface Point3D extends Point2D {
  z: number;
}

export type DatasetType = 'blobs' | 'linear' | 'moons' | 'spiral' | 'high-dim';

export type PointState = {
  id: string;
  position: [number, number, number];
  color: string;
  size: number;
  opacity: number;
  label?: number;
  clusterId?: number;
  highlight?: boolean;
  glow?: number;
};

export type LineElement = {
  type: 'line';
  id: string;
  from: [number, number, number];
  to: [number, number, number];
  color: string;
  opacity: number;
  thickness: number;
  dashed?: boolean;
};

export type PlaneElement = {
  type: 'plane';
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  size: [number, number];
  color: string;
  opacity: number;
};

export type ArrowElement = {
  type: 'arrow';
  id: string;
  from: [number, number, number];
  to: [number, number, number];
  color: string;
  opacity: number;
  thickness: number;
  label?: string;
};

export type CircleElement = {
  type: 'circle';
  id: string;
  center: [number, number, number];
  radius: number;
  color: string;
  opacity: number;
};

export type VisualizationElement = LineElement | PlaneElement | ArrowElement | CircleElement;

export interface AlgorithmStep {
  index: number;
  title: string;
  description: string;
  points: PointState[];
  elements: VisualizationElement[];
  metrics: Record<string, number>;
  highlights: string[];
}

export type AlgorithmType = 'kmeans' | 'knn' | 'dbscan' | 'linear-regression' | 'decision-tree' | 'svm' | 'pca' | 'neural-network';

export interface HyperParameter {
  name: string;
  label: string;
  type: 'number' | 'select';
  default: number | string;
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string | number; label: string }[];
  description: string;
}

export interface AlgorithmMeta {
  type: AlgorithmType;
  name: string;
  description: string;
  category: 'clustering' | 'classification' | 'regression' | 'dimensionality-reduction' | 'neural-network';
  hyperParameters: HyperParameter[];
  defaultDataset: DatasetType;
}
