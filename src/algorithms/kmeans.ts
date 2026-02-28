import type { AlgorithmEngine } from '../core/engine';
import type { AlgorithmStep, Point2D, PointState, LineElement } from '../core/types';
import { CLUSTER_COLORS } from '../core/colors';
import { euclidean } from '../utils/math';

export function createKMeansEngine(): AlgorithmEngine {
  let data: Point2D[] = [];
  let k = 3;
  let maxIter = 20;

  return {
    name: 'kmeans',
    initialize(d, params) {
      data = d;
      k = Number(params.k) || 3;
      maxIter = Number(params.maxIterations) || 20;
    },
    getSteps() {
      const steps: AlgorithmStep[] = [];
      const n = data.length;
      if (n === 0 || k <= 0) return steps;

      // Random centroid initialization
      const shuffled = [...data].sort(() => Math.random() - 0.5);
      let centroids: [number, number][] = shuffled.slice(0, k).map((p) => [p.x, p.y]);
      let assignments = new Array(n).fill(-1);

      // Step 0: Initial data
      steps.push(makeStep(0, 'Initial Data', 'Showing all data points before clustering begins.', data, assignments, centroids, []));

      // Step 1: Initial centroids
      steps.push(makeStep(1, 'Initialize Centroids', `Randomly placed ${k} centroids in the data space.`, data, assignments, centroids, []));

      for (let iter = 0; iter < maxIter; iter++) {
        // Assignment step
        const newAssignments = data.map((p) => {
          let minDist = Infinity;
          let minIdx = 0;
          for (let c = 0; c < k; c++) {
            const dist = euclidean([p.x, p.y], centroids[c]);
            if (dist < minDist) { minDist = dist; minIdx = c; }
          }
          return minIdx;
        });

        const assignmentLines: LineElement[] = data.map((p, i) => ({
          type: 'line' as const,
          id: `assign-${i}`,
          from: [p.x, 0.05, p.y] as [number, number, number],
          to: [centroids[newAssignments[i]][0], 0.05, centroids[newAssignments[i]][1]] as [number, number, number],
          color: CLUSTER_COLORS[newAssignments[i] % CLUSTER_COLORS.length],
          opacity: 0.15,
          thickness: 1,
        }));

        steps.push(makeStep(
          steps.length,
          `Iteration ${iter + 1}: Assign`,
          'Each point is assigned to the nearest centroid.',
          data, newAssignments, centroids, assignmentLines
        ));

        // Update step
        const newCentroids: [number, number][] = [];
        for (let c = 0; c < k; c++) {
          const clusterPoints = data.filter((_, i) => newAssignments[i] === c);
          if (clusterPoints.length === 0) {
            newCentroids.push(centroids[c]);
          } else {
            const mx = clusterPoints.reduce((s, p) => s + p.x, 0) / clusterPoints.length;
            const my = clusterPoints.reduce((s, p) => s + p.y, 0) / clusterPoints.length;
            newCentroids.push([mx, my]);
          }
        }

        // Inertia
        let inertia = 0;
        for (let i = 0; i < n; i++) {
          inertia += euclidean([data[i].x, data[i].y], newCentroids[newAssignments[i]]) ** 2;
        }

        // Check convergence
        let converged = true;
        for (let c = 0; c < k; c++) {
          if (euclidean(centroids[c], newCentroids[c]) > 1e-6) { converged = false; break; }
        }

        steps.push(makeStep(
          steps.length,
          `Iteration ${iter + 1}: Update`,
          converged ? 'Centroids have converged! Algorithm complete.' : 'Centroids moved to the mean of their assigned points.',
          data, newAssignments, newCentroids, [],
          { inertia, iteration: iter + 1 }
        ));

        assignments = newAssignments;
        centroids = newCentroids;

        if (converged) break;
      }

      return steps;
    },
    reset() { data = []; },
  };
}

function makeStep(
  index: number, title: string, description: string,
  data: Point2D[], assignments: number[], centroids: [number, number][],
  lines: LineElement[], metrics: Record<string, number> = {}
): AlgorithmStep {
  const points: PointState[] = data.map((p, i) => {
    const cluster = assignments[i];
    return {
      id: p.id,
      position: [p.x, 0, p.y],
      color: cluster >= 0 ? CLUSTER_COLORS[cluster % CLUSTER_COLORS.length] : '#666666',
      size: 0.12,
      opacity: 1,
    };
  });

  // Add centroids as larger points
  centroids.forEach((c, ci) => {
    points.push({
      id: `centroid-${ci}`,
      position: [c[0], 0.3, c[1]],
      color: CLUSTER_COLORS[ci % CLUSTER_COLORS.length],
      size: 0.3,
      opacity: 1,
      highlight: true,
      glow: 1,
    });
  });

  return { index, title, description, points, elements: lines, metrics, highlights: [] };
}
