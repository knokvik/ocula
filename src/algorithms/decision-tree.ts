import type { AlgorithmEngine } from '../core/engine';
import type { AlgorithmStep, Point2D, PlaneElement } from '../core/types';
import { CLASS_COLORS } from '../core/colors';

export function createDecisionTreeEngine(): AlgorithmEngine {
  let data: Point2D[] = [];
  let maxDepth = 4;

  return {
    name: 'decision-tree',
    initialize(d, params) {
      data = d;
      maxDepth = Number(params.maxDepth) || 4;
    },
    getSteps() {
      const steps: AlgorithmStep[] = [];
      if (data.length === 0) return steps;

      const indices = data.map((_, i) => i);
      const splits: { feature: 'x' | 'y'; threshold: number; depth: number }[] = [];

      // Step 0: initial data
      steps.push({
        index: 0,
        title: 'Training Data',
        description: 'Labeled data points ready for recursive partitioning.',
        points: data.map((p) => ({
          id: p.id, position: [p.x, 0, p.y] as [number, number, number],
          color: CLASS_COLORS[(p.label ?? 0) % CLASS_COLORS.length],
          size: 0.12, opacity: 1,
        })),
        elements: [], metrics: {}, highlights: [],
      });

      // Build tree recursively, recording steps
      buildTree(data, indices, 0, maxDepth, splits, steps);

      // Final step
      steps.push({
        index: steps.length,
        title: 'Tree Complete',
        description: `Decision tree built with ${splits.length} splits.`,
        points: data.map((p) => ({
          id: p.id, position: [p.x, 0, p.y] as [number, number, number],
          color: CLASS_COLORS[(p.label ?? 0) % CLASS_COLORS.length],
          size: 0.12, opacity: 1,
        })),
        elements: splits.map((s, i) => splitToPlane(s, i, data)),
        metrics: { splits: splits.length, depth: Math.max(...splits.map((s) => s.depth), 0) + 1 },
        highlights: [],
      });

      return steps;
    },
    reset() { data = []; },
  };
}

function gini(data: Point2D[], indices: number[]): number {
  if (indices.length === 0) return 0;
  const counts: Record<number, number> = {};
  for (const i of indices) {
    const l = data[i].label ?? 0;
    counts[l] = (counts[l] || 0) + 1;
  }
  let imp = 1;
  for (const c of Object.values(counts)) {
    imp -= (c / indices.length) ** 2;
  }
  return imp;
}

function buildTree(
  data: Point2D[], indices: number[], depth: number, maxDepth: number,
  splits: { feature: 'x' | 'y'; threshold: number; depth: number }[],
  steps: AlgorithmStep[]
) {
  if (depth >= maxDepth || indices.length < 4 || gini(data, indices) === 0) return;

  let bestGain = 0;
  let bestFeature: 'x' | 'y' = 'x';
  let bestThreshold = 0;
  let bestLeft: number[] = [];
  let bestRight: number[] = [];

  const parentGini = gini(data, indices);

  for (const feature of ['x', 'y'] as const) {
    const values = indices.map((i) => data[i][feature]).sort((a, b) => a - b);
    const nThresholds = Math.min(20, values.length);
    for (let t = 0; t < nThresholds; t++) {
      const threshold = values[Math.floor((t + 0.5) * values.length / nThresholds)];
      const left = indices.filter((i) => data[i][feature] <= threshold);
      const right = indices.filter((i) => data[i][feature] > threshold);
      if (left.length === 0 || right.length === 0) continue;

      const gain = parentGini
        - (left.length / indices.length) * gini(data, left)
        - (right.length / indices.length) * gini(data, right);

      if (gain > bestGain) {
        bestGain = gain;
        bestFeature = feature;
        bestThreshold = threshold;
        bestLeft = left;
        bestRight = right;
      }
    }
  }

  if (bestGain <= 0) return;

  splits.push({ feature: bestFeature, threshold: bestThreshold, depth });

  const splitPlanes = splits.map((s, i) => splitToPlane(s, i, data));

  steps.push({
    index: steps.length,
    title: `Split: ${bestFeature} <= ${bestThreshold.toFixed(2)}`,
    description: `Depth ${depth}: Split on ${bestFeature} at ${bestThreshold.toFixed(2)} (gain: ${bestGain.toFixed(3)}).`,
    points: data.map((p, i) => {
      const inLeft = bestLeft.includes(i);
      const inRight = bestRight.includes(i);
      const inSet = inLeft || inRight;
      return {
        id: p.id, position: [p.x, 0, p.y] as [number, number, number],
        color: CLASS_COLORS[(p.label ?? 0) % CLASS_COLORS.length],
        size: 0.12, opacity: inSet ? 1 : 0.3,
      };
    }),
    elements: splitPlanes,
    metrics: { infoGain: bestGain, gini: parentGini },
    highlights: [],
  });

  buildTree(data, bestLeft, depth + 1, maxDepth, splits, steps);
  buildTree(data, bestRight, depth + 1, maxDepth, splits, steps);
}

function splitToPlane(
  s: { feature: 'x' | 'y'; threshold: number; depth: number },
  i: number, data: Point2D[]
): PlaneElement {
  const xMin = Math.min(...data.map((p) => p.x)) - 1;
  const xMax = Math.max(...data.map((p) => p.x)) + 1;
  const yMin = Math.min(...data.map((p) => p.y)) - 1;
  const yMax = Math.max(...data.map((p) => p.y)) + 1;

  if (s.feature === 'x') {
    const height = yMax - yMin;
    return {
      type: 'plane', id: `split-${i}`,
      position: [s.threshold, 0.5, (yMin + yMax) / 2],
      rotation: [0, 0, 0],
      size: [0.02, height + 2],
      color: s.depth % 2 === 0 ? '#00ffff' : '#ff00ff',
      opacity: 0.4,
    };
  } else {
    const width = xMax - xMin;
    return {
      type: 'plane', id: `split-${i}`,
      position: [(xMin + xMax) / 2, 0.5, s.threshold],
      rotation: [0, Math.PI / 2, 0],
      size: [0.02, width + 2],
      color: s.depth % 2 === 0 ? '#00ffff' : '#ff00ff',
      opacity: 0.4,
    };
  }
}
