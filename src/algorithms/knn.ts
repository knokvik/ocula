import type { AlgorithmEngine } from '../core/engine';
import type { AlgorithmStep, Point2D, LineElement } from '../core/types';
import { CLASS_COLORS } from '../core/colors';
import { euclidean } from '../utils/math';

export function createKNNEngine(): AlgorithmEngine {
  let data: Point2D[] = [];
  let k = 5;

  return {
    name: 'knn',
    initialize(d, params) {
      data = d;
      k = Number(params.k) || 5;
    },
    getSteps() {
      const steps: AlgorithmStep[] = [];
      if (data.length < 2) return steps;

      // Pick a random query point that we'll classify
      const queryIdx = Math.floor(Math.random() * data.length);
      const query = data[queryIdx];
      const training = data.filter((_, i) => i !== queryIdx);

      // Step 0: show training data
      steps.push({
        index: 0,
        title: 'Training Data',
        description: 'All labeled training points in the dataset.',
        points: training.map((p) => ({
          id: p.id, position: [p.x, 0, p.y] as [number, number, number],
          color: CLASS_COLORS[(p.label ?? 0) % CLASS_COLORS.length],
          size: 0.12, opacity: 1,
        })),
        elements: [], metrics: {}, highlights: [],
      });

      // Step 1: show query point
      steps.push({
        index: 1,
        title: 'Query Point',
        description: 'A new point arrives that needs classification.',
        points: [
          ...training.map((p) => ({
            id: p.id, position: [p.x, 0, p.y] as [number, number, number],
            color: CLASS_COLORS[(p.label ?? 0) % CLASS_COLORS.length],
            size: 0.12, opacity: 0.6,
          })),
          {
            id: 'query', position: [query.x, 0.2, query.y] as [number, number, number],
            color: '#ffffff', size: 0.22, opacity: 1, highlight: true, glow: 1,
          },
        ],
        elements: [], metrics: {}, highlights: ['query'],
      });

      // Step 2: compute distances
      const distances = training.map((p) => ({
        point: p,
        dist: euclidean([p.x, p.y], [query.x, query.y]),
      }));

      const distLines: LineElement[] = distances.map((d, i) => ({
        type: 'line' as const, id: `dist-${i}`,
        from: [query.x, 0.1, query.y] as [number, number, number],
        to: [d.point.x, 0, d.point.y] as [number, number, number],
        color: '#444466', opacity: Math.max(0.05, 0.3 - d.dist * 0.03), thickness: 1,
      }));

      steps.push({
        index: 2,
        title: 'Compute Distances',
        description: 'Computing Euclidean distance from query point to all training points.',
        points: [
          ...training.map((p) => ({
            id: p.id, position: [p.x, 0, p.y] as [number, number, number],
            color: CLASS_COLORS[(p.label ?? 0) % CLASS_COLORS.length],
            size: 0.12, opacity: 0.5,
          })),
          {
            id: 'query', position: [query.x, 0.2, query.y] as [number, number, number],
            color: '#ffffff', size: 0.22, opacity: 1, highlight: true,
          },
        ],
        elements: distLines, metrics: {}, highlights: [],
      });

      // Step 3: select K nearest
      const sorted = [...distances].sort((a, b) => a.dist - b.dist);
      const kNearest = sorted.slice(0, k);
      const kIds = new Set(kNearest.map((d) => d.point.id));

      const nearestLines: LineElement[] = kNearest.map((d, i) => ({
        type: 'line' as const, id: `near-${i}`,
        from: [query.x, 0.1, query.y] as [number, number, number],
        to: [d.point.x, 0, d.point.y] as [number, number, number],
        color: CLASS_COLORS[(d.point.label ?? 0) % CLASS_COLORS.length],
        opacity: 0.7, thickness: 2,
      }));

      steps.push({
        index: 3,
        title: `Select ${k} Nearest`,
        description: `Highlighting the ${k} closest neighbors to the query point.`,
        points: [
          ...training.map((p) => ({
            id: p.id, position: [p.x, 0, p.y] as [number, number, number],
            color: CLASS_COLORS[(p.label ?? 0) % CLASS_COLORS.length],
            size: kIds.has(p.id) ? 0.18 : 0.1,
            opacity: kIds.has(p.id) ? 1 : 0.25,
            highlight: kIds.has(p.id),
          })),
          {
            id: 'query', position: [query.x, 0.2, query.y] as [number, number, number],
            color: '#ffffff', size: 0.22, opacity: 1, highlight: true,
          },
        ],
        elements: nearestLines,
        metrics: { avgDistance: kNearest.reduce((s, d) => s + d.dist, 0) / k },
        highlights: [],
      });

      // Step 4: vote and classify
      const votes: Record<number, number> = {};
      for (const d of kNearest) {
        const label = d.point.label ?? 0;
        votes[label] = (votes[label] || 0) + 1;
      }
      const predicted = Number(Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0]);

      steps.push({
        index: 4,
        title: 'Classification',
        description: `Majority vote: class ${predicted} wins. Query point is classified.`,
        points: [
          ...training.map((p) => ({
            id: p.id, position: [p.x, 0, p.y] as [number, number, number],
            color: CLASS_COLORS[(p.label ?? 0) % CLASS_COLORS.length],
            size: kIds.has(p.id) ? 0.16 : 0.1,
            opacity: kIds.has(p.id) ? 1 : 0.3,
          })),
          {
            id: 'query', position: [query.x, 0.2, query.y] as [number, number, number],
            color: CLASS_COLORS[predicted % CLASS_COLORS.length],
            size: 0.28, opacity: 1, highlight: true, glow: 1,
          },
        ],
        elements: nearestLines,
        metrics: { predicted, ...votes },
        highlights: ['query'],
      });

      return steps;
    },
    reset() { data = []; },
  };
}
