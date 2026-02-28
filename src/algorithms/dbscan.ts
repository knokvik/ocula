import type { AlgorithmEngine } from '../core/engine';
import type { AlgorithmStep, Point2D, PointState, CircleElement } from '../core/types';
import { CLUSTER_COLORS } from '../core/colors';
import { euclidean } from '../utils/math';

export function createDBSCANEngine(): AlgorithmEngine {
  let data: Point2D[] = [];
  let epsilon = 0.5;
  let minPts = 4;

  return {
    name: 'dbscan',
    initialize(d, params) {
      data = d;
      epsilon = Number(params.epsilon) || 0.5;
      minPts = Number(params.minPts) || 4;
    },
    getSteps() {
      const steps: AlgorithmStep[] = [];
      if (data.length === 0) return steps;

      const n = data.length;
      const labels = new Array(n).fill(-2); // -2 = unvisited, -1 = noise, >= 0 = cluster
      let clusterId = 0;

      // Step 0: all unvisited
      steps.push(makeStep(0, 'Initial Data', 'All points are unvisited.', data, labels, null));

      for (let i = 0; i < n; i++) {
        if (labels[i] !== -2) continue;

        const neighbors = regionQuery(data, i, epsilon);

        // Show epsilon neighborhood
        steps.push(makeStep(
          steps.length,
          `Check Point ${i}`,
          `Examining point ${i}: found ${neighbors.length} neighbors within epsilon=${epsilon}. Need ${minPts} for core point.`,
          data, labels, i,
          [{ type: 'circle', id: `eps-${i}`, center: [data[i].x, 0.02, data[i].y], radius: epsilon, color: '#ffff00', opacity: 0.3 }]
        ));

        if (neighbors.length < minPts) {
          labels[i] = -1; // noise
          steps.push(makeStep(
            steps.length,
            `Noise Point`,
            `Point ${i} has only ${neighbors.length} neighbors (< ${minPts}). Marked as noise.`,
            data, labels, i
          ));
          continue;
        }

        // Expand cluster
        labels[i] = clusterId;
        const queue = [...neighbors.filter((ni) => ni !== i)];
        const visited = new Set<number>([i]);

        while (queue.length > 0) {
          const j = queue.shift()!;
          if (visited.has(j)) continue;
          visited.add(j);

          if (labels[j] === -1) labels[j] = clusterId; // noise -> border
          if (labels[j] !== -2) continue;

          labels[j] = clusterId;
          const jNeighbors = regionQuery(data, j, epsilon);
          if (jNeighbors.length >= minPts) {
            for (const nj of jNeighbors) {
              if (!visited.has(nj)) queue.push(nj);
            }
          }
        }

        steps.push(makeStep(
          steps.length,
          `Cluster ${clusterId} Formed`,
          `Cluster ${clusterId} expanded with ${labels.filter((l) => l === clusterId).length} points.`,
          data, labels, null,
          [], { clusterSize: labels.filter((l) => l === clusterId).length }
        ));

        clusterId++;
      }

      // Final
      const numClusters = clusterId;
      const noiseCount = labels.filter((l) => l === -1).length;
      steps.push(makeStep(
        steps.length,
        'Complete',
        `Found ${numClusters} clusters and ${noiseCount} noise points.`,
        data, labels, null,
        [], { clusters: numClusters, noise: noiseCount }
      ));

      return steps;
    },
    reset() { data = []; },
  };
}

function regionQuery(data: Point2D[], idx: number, eps: number): number[] {
  const neighbors: number[] = [];
  const p = data[idx];
  for (let j = 0; j < data.length; j++) {
    if (euclidean([p.x, p.y], [data[j].x, data[j].y]) <= eps) {
      neighbors.push(j);
    }
  }
  return neighbors;
}

function makeStep(
  index: number, title: string, description: string,
  data: Point2D[], labels: number[], currentIdx: number | null,
  circles: CircleElement[] = [], metrics: Record<string, number> = {}
): AlgorithmStep {
  const points: PointState[] = data.map((p, i) => {
    const label = labels[i];
    let color = '#555555';
    if (label >= 0) color = CLUSTER_COLORS[label % CLUSTER_COLORS.length];
    else if (label === -1) color = '#ff2244';

    return {
      id: p.id,
      position: [p.x, 0, p.y] as [number, number, number],
      color,
      size: i === currentIdx ? 0.2 : 0.12,
      opacity: label === -1 ? 0.4 : 1,
      highlight: i === currentIdx,
    };
  });

  return { index, title, description, points, elements: circles, metrics, highlights: [] };
}
