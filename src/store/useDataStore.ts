import { create } from 'zustand';
import type { DatasetType, Point2D } from '../core/types';

interface DataState {
  points: Point2D[];
  numPoints: number;
  datasetType: DatasetType;
  setPoints: (points: Point2D[]) => void;
  setNumPoints: (n: number) => void;
  setDatasetType: (datasetType: DatasetType) => void;
}

export const useDataStore = create<DataState>((set) => ({
  points: [],
  numPoints: 150,
  datasetType: 'blobs',
  setPoints: (points) => set({ points }),
  setNumPoints: (n) => set({ numPoints: n }),
  setDatasetType: (datasetType) => set({ datasetType }),
}));
