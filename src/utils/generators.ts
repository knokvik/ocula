import type { AlgorithmType, DatasetType, Point2D } from '../core/types';

let _id = 0;
function nextId(): string {
  return `p${_id++}`;
}

function randn(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export function generateDataset(type: DatasetType, n: number, algo?: AlgorithmType): Point2D[] {
  _id = 0;
  switch (type) {
    case 'blobs': return generateBlobs(n, algo === 'svm' || algo === 'knn' ? 2 : 3, 0.6);
    case 'linear': return generateLinear(n, 0.4);
    case 'moons': return generateMoons(n, 0.15);
    case 'spiral': return generateSpiral(n, 2);
    case 'high-dim': return generateHighDim(n);
    default: return generateBlobs(n, 3, 0.6);
  }
}

export function generateBlobs(n: number, centers: number = 3, spread: number = 0.6): Point2D[] {
  const points: Point2D[] = [];
  const centerPositions: [number, number][] = [];
  const radius = 3;
  for (let c = 0; c < centers; c++) {
    const angle = (c / centers) * Math.PI * 2;
    centerPositions.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
  }
  const perCluster = Math.floor(n / centers);
  for (let c = 0; c < centers; c++) {
    const [cx, cy] = centerPositions[c];
    const count = c === centers - 1 ? n - perCluster * (centers - 1) : perCluster;
    for (let i = 0; i < count; i++) {
      points.push({
        id: nextId(),
        x: cx + randn() * spread,
        y: cy + randn() * spread,
        label: c,
      });
    }
  }
  return points;
}

export function generateLinear(n: number, noise: number = 0.3): Point2D[] {
  const points: Point2D[] = [];
  const slope = 0.7 + Math.random() * 0.6;
  const intercept = -1 + Math.random() * 2;
  for (let i = 0; i < n; i++) {
    const x = (i / n) * 8 - 4;
    const y = slope * x + intercept + randn() * noise;
    points.push({ id: nextId(), x, y });
  }
  return points;
}

export function generateMoons(n: number, noise: number = 0.15): Point2D[] {
  const points: Point2D[] = [];
  const half = Math.floor(n / 2);
  for (let i = 0; i < half; i++) {
    const angle = (i / half) * Math.PI;
    points.push({
      id: nextId(),
      x: Math.cos(angle) * 2 + randn() * noise,
      y: Math.sin(angle) * 2 + randn() * noise,
      label: 0,
    });
  }
  for (let i = 0; i < n - half; i++) {
    const angle = (i / (n - half)) * Math.PI;
    points.push({
      id: nextId(),
      x: 1 + Math.cos(angle) * 2 + randn() * noise,
      y: 1 - Math.sin(angle) * 2 + randn() * noise,
      label: 1,
    });
  }
  return points;
}

export function generateSpiral(n: number, classes: number = 2): Point2D[] {
  const points: Point2D[] = [];
  const perClass = Math.floor(n / classes);
  for (let c = 0; c < classes; c++) {
    const count = c === classes - 1 ? n - perClass * (classes - 1) : perClass;
    for (let i = 0; i < count; i++) {
      const t = (i / count) * 3 + (c * Math.PI * 2) / classes;
      const r = t * 0.8;
      points.push({
        id: nextId(),
        x: r * Math.cos(t) + randn() * 0.2,
        y: r * Math.sin(t) + randn() * 0.2,
        label: c,
      });
    }
  }
  return points;
}

export function generateHighDim(n: number): Point2D[] {
  const points: Point2D[] = [];
  const angle = Math.random() * Math.PI;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  for (let i = 0; i < n; i++) {
    const t = randn() * 2;
    const noise = randn() * 0.4;
    points.push({
      id: nextId(),
      x: t * cos - noise * sin,
      y: t * sin + noise * cos,
    });
  }
  return points;
}
