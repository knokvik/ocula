import type { AlgorithmEngine } from '../core/engine';
import type { AlgorithmStep, Point2D, PointState, ArrowElement, LineElement } from '../core/types';

export function createPCAEngine(): AlgorithmEngine {
  let data: Point2D[] = [];
  let nComponents = 2;

  return {
    name: 'pca',
    initialize(d, params) {
      data = d;
      nComponents = Number(params.nComponents) || 2;
    },
    getSteps() {
      const steps: AlgorithmStep[] = [];
      if (data.length === 0) return steps;
      const activeComponents = Math.max(1, Math.min(2, nComponents));

      const n = data.length;
      const xs = data.map((p) => p.x);
      const ys = data.map((p) => p.y);
      const xMean = xs.reduce((a, b) => a + b, 0) / n;
      const yMean = ys.reduce((a, b) => a + b, 0) / n;

      // Step 0: original data
      steps.push({
        index: 0,
        title: 'Original Data',
        description: 'The raw data cloud in 2D feature space.',
        points: data.map((p) => ({
          id: p.id, position: [p.x, 0, p.y] as [number, number, number],
          color: '#ffffff', size: 0.1, opacity: 0.8,
        })),
        elements: [], metrics: {}, highlights: [],
      });

      // Step 1: show mean
      steps.push({
        index: 1,
        title: 'Compute Mean',
        description: `Mean: (${xMean.toFixed(2)}, ${yMean.toFixed(2)}). Centering data.`,
        points: [
          ...data.map((p) => ({
            id: p.id, position: [p.x, 0, p.y] as [number, number, number],
            color: '#ffffff', size: 0.1, opacity: 0.6,
          })),
          {
            id: 'mean', position: [xMean, 0.2, yMean] as [number, number, number],
            color: '#ff8800', size: 0.25, opacity: 1, highlight: true,
          },
        ],
        elements: [], metrics: { meanX: xMean, meanY: yMean }, highlights: ['mean'],
      });

      // Center data
      const cx = xs.map((x) => x - xMean);
      const cy = ys.map((y) => y - yMean);

      // Step 2: centered data
      steps.push({
        index: 2,
        title: 'Center Data',
        description: 'Subtracting the mean from all points to center at origin.',
        points: data.map((p, i) => ({
          id: p.id, position: [cx[i], 0, cy[i]] as [number, number, number],
          color: '#ffffff', size: 0.1, opacity: 0.8,
        })),
        elements: [], metrics: {}, highlights: [],
      });

      // Covariance matrix (2x2)
      let cxx = 0, cxy = 0, cyy = 0;
      for (let i = 0; i < n; i++) {
        cxx += cx[i] * cx[i];
        cxy += cx[i] * cy[i];
        cyy += cy[i] * cy[i];
      }
      cxx /= n; cxy /= n; cyy /= n;

      // Eigenvalues of 2x2 matrix [[cxx, cxy], [cxy, cyy]]
      const trace = cxx + cyy;
      const det = cxx * cyy - cxy * cxy;
      const disc = Math.sqrt(Math.max(0, (trace / 2) ** 2 - det));
      const lambda1 = trace / 2 + disc;
      const lambda2 = trace / 2 - disc;

      // Eigenvectors
      let ev1: [number, number], ev2: [number, number];
      if (cxy !== 0) {
        ev1 = [lambda1 - cyy, cxy];
        ev2 = [lambda2 - cyy, cxy];
      } else {
        ev1 = cxx >= cyy ? [1, 0] : [0, 1];
        ev2 = cxx >= cyy ? [0, 1] : [1, 0];
      }
      // Normalize
      const norm1 = Math.sqrt(ev1[0] ** 2 + ev1[1] ** 2) || 1;
      ev1 = [ev1[0] / norm1, ev1[1] / norm1];
      const norm2 = Math.sqrt(ev2[0] ** 2 + ev2[1] ** 2) || 1;
      ev2 = [ev2[0] / norm2, ev2[1] / norm2];

      const totalVar = lambda1 + lambda2 || 1;

      // Step 3: eigenvectors
      const scale1 = Math.sqrt(lambda1) * 2;
      const scale2 = Math.sqrt(lambda2) * 2;

      const arrows: ArrowElement[] = [
        {
          type: 'arrow', id: 'pc1',
          from: [0, 0.1, 0],
          to: [ev1[0] * scale1, 0.1, ev1[1] * scale1],
          color: '#00ffff', opacity: 1, thickness: 3,
          label: `PC1 (${((lambda1 / totalVar) * 100).toFixed(1)}%)`,
        },
        {
          type: 'arrow', id: 'pc2',
          from: [0, 0.1, 0],
          to: [ev2[0] * scale2, 0.1, ev2[1] * scale2],
          color: '#ff00ff', opacity: 1, thickness: 3,
          label: `PC2 (${((lambda2 / totalVar) * 100).toFixed(1)}%)`,
        },
      ];

      steps.push({
        index: 3,
        title: 'Principal Components',
        description: `PC1 explains ${((lambda1 / totalVar) * 100).toFixed(1)}% of variance. PC2 explains ${((lambda2 / totalVar) * 100).toFixed(1)}%.`,
        points: data.map((p, i) => ({
          id: p.id, position: [cx[i], 0, cy[i]] as [number, number, number],
          color: '#ffffff', size: 0.1, opacity: 0.7,
        })),
        elements: arrows,
        metrics: { variancePC1: (lambda1 / totalVar) * 100, variancePC2: (lambda2 / totalVar) * 100, components: activeComponents },
        highlights: [],
      });

      // Step 4: project onto selected components
      const projectionsPC1 = cx.map((x, i) => x * ev1[0] + cy[i] * ev1[1]);
      const projectionsPC2 = cx.map((x, i) => x * ev2[0] + cy[i] * ev2[1]);
      const projectedPoints: PointState[] = data.map((p, i) => ({
        id: p.id,
        position: activeComponents === 1
          ? [projectionsPC1[i] * ev1[0], 0, projectionsPC1[i] * ev1[1]] as [number, number, number]
          : [
            projectionsPC1[i] * ev1[0] + projectionsPC2[i] * ev2[0],
            0,
            projectionsPC1[i] * ev1[1] + projectionsPC2[i] * ev2[1],
          ] as [number, number, number],
        color: '#00ffff', size: 0.1, opacity: 0.9,
      }));

      const projectionLines: LineElement[] = activeComponents === 1 ? data.map((_, i) => ({
        type: 'line' as const, id: `proj-${i}`,
        from: [cx[i], 0.02, cy[i]] as [number, number, number],
        to: [projectionsPC1[i] * ev1[0], 0.02, projectionsPC1[i] * ev1[1]] as [number, number, number],
        color: '#444466', opacity: 0.3, thickness: 1,
      })) : [];

      steps.push({
        index: 4,
        title: activeComponents === 1 ? 'Project onto PC1' : 'Project onto PC1 + PC2',
        description: activeComponents === 1
          ? 'Projecting all points onto the first principal component.'
          : 'Using two principal components preserves the centered 2D structure.',
        points: [
          ...data.map((p, i) => ({
            id: `orig-${p.id}`, position: [cx[i], 0, cy[i]] as [number, number, number],
            color: '#ffffff', size: 0.08, opacity: 0.3,
          })),
          ...projectedPoints,
        ],
        elements: [...arrows, ...projectionLines],
        metrics: {
          reconstructionLoss: activeComponents === 1 ? lambda2 : 0,
          retainedVariance: activeComponents === 1 ? (lambda1 / totalVar) * 100 : 100,
        },
        highlights: [],
      });

      return steps;
    },
    reset() { data = []; },
  };
}
