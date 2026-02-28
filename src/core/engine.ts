import type { AlgorithmStep, Point2D } from './types';

export interface AlgorithmEngine {
  name: string;
  initialize(data: Point2D[], params: Record<string, number | string>): void;
  getSteps(): AlgorithmStep[];
  reset(): void;
}
