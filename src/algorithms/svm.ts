import type { AlgorithmEngine } from '../core/engine';
import type { AlgorithmStep, Point2D, PointState, LineElement, PlaneElement } from '../core/types';
import { CLASS_COLORS } from '../core/colors';

export function createSVMEngine(): AlgorithmEngine {
  let data: Point2D[] = [];
  let lr = 0.01;
  let lambda = 0.01;
  let maxIter = 50;

  return {
    name: 'svm',
    initialize(d, params) {
      data = d;
      lr = Number(params.learningRate) || 0.01;
      lambda = Number(params.lambda) || 0.01;
      maxIter = Number(params.maxIterations) || 50;
    },
    getSteps() {
      const steps: AlgorithmStep[] = [];
      if (data.length === 0) return steps;

      // Convert labels to +1/-1
      const labels = data.map((p) => (p.label ?? 0) === 0 ? -1 : 1);
      const n = data.length;

      // Normalize
      const xArr = data.map((p) => p.x);
      const yArr = data.map((p) => p.y);
      const xMean = xArr.reduce((a, b) => a + b, 0) / n;
      const yMean = yArr.reduce((a, b) => a + b, 0) / n;
      const xStd = Math.sqrt(xArr.reduce((s, x) => s + (x - xMean) ** 2, 0) / n) || 1;
      const yStd = Math.sqrt(yArr.reduce((s, y) => s + (y - yMean) ** 2, 0) / n) || 1;
      const X = data.map((p) => [(p.x - xMean) / xStd, (p.y - yMean) / yStd]);

      const w = [0, 0];
      let b = 0;

      // Step 0: data
      steps.push(makeStep(0, 'Training Data', 'Binary classified data points.', data, w, b, xMean, yMean, xStd, yStd, false, []));

      for (let iter = 0; iter < maxIter; iter++) {
        for (let i = 0; i < n; i++) {
          const margin = labels[i] * (w[0] * X[i][0] + w[1] * X[i][1] + b);
          if (margin < 1) {
            w[0] -= lr * (lambda * w[0] - labels[i] * X[i][0]);
            w[1] -= lr * (lambda * w[1] - labels[i] * X[i][1]);
            b -= lr * (-labels[i]);
          } else {
            w[0] -= lr * lambda * w[0];
            w[1] -= lr * lambda * w[1];
          }
        }

        // Find support vectors
        const margins = X.map((x, i) => labels[i] * (w[0] * x[0] + w[1] * x[1] + b));
        const svIndices = margins.map((m, i) => Math.abs(m - 1) < 0.5 ? i : -1).filter((i) => i >= 0);

        const hingeLoss = margins.reduce((s, m) => s + Math.max(0, 1 - m), 0) / n;

        if (iter % Math.max(1, Math.floor(maxIter / 12)) === 0 || iter === maxIter - 1) {
          steps.push(makeStep(
            steps.length,
            iter === maxIter - 1 ? 'Converged' : `Iteration ${iter + 1}`,
            `Training SVM. Hinge loss: ${hingeLoss.toFixed(4)}`,
            data, w, b, xMean, yMean, xStd, yStd, true, svIndices,
            { hingeLoss, iteration: iter + 1 }
          ));
        }
      }

      return steps;
    },
    reset() { data = []; },
  };
}

function makeStep(
  index: number, title: string, description: string,
  data: Point2D[], w: number[], b: number,
  xMean: number, yMean: number, xStd: number, yStd: number,
  showPlane: boolean, svIndices: number[],
  metrics: Record<string, number> = {}
): AlgorithmStep {
  const svSet = new Set(svIndices);

  const points: PointState[] = data.map((p, i) => ({
    id: p.id,
    position: [p.x, 0, p.y] as [number, number, number],
    color: CLASS_COLORS[(p.label ?? 0) % CLASS_COLORS.length],
    size: svSet.has(i) ? 0.2 : 0.12,
    opacity: 1,
    highlight: svSet.has(i),
  }));

  const elements: (LineElement | PlaneElement)[] = [];

  if (showPlane && (w[0] !== 0 || w[1] !== 0)) {
    // Decision boundary line in original space
    // w[0]*(x-xMean)/xStd + w[1]*(y-yMean)/yStd + b = 0
    const xMin = Math.min(...data.map((p) => p.x)) - 1;
    const xMax = Math.max(...data.map((p) => p.x)) + 1;

    const getY = (x: number, offset: number = 0) => {
      const xn = (x - xMean) / xStd;
      const yn = -(w[0] * xn + b + offset) / (w[1] || 1e-8);
      return yn * yStd + yMean;
    };

    // Decision boundary
    elements.push({
      type: 'line', id: 'hyperplane',
      from: [xMin, 0.05, getY(xMin)],
      to: [xMax, 0.05, getY(xMax)],
      color: '#ffffff', opacity: 0.8, thickness: 2,
    });

    // Margin lines
    elements.push({
      type: 'line', id: 'margin-pos',
      from: [xMin, 0.03, getY(xMin, -1)],
      to: [xMax, 0.03, getY(xMax, -1)],
      color: '#ffff00', opacity: 0.3, thickness: 1, dashed: true,
    });
    elements.push({
      type: 'line', id: 'margin-neg',
      from: [xMin, 0.03, getY(xMin, 1)],
      to: [xMax, 0.03, getY(xMax, 1)],
      color: '#ffff00', opacity: 0.3, thickness: 1, dashed: true,
    });
  }

  return { index, title, description, points, elements, metrics, highlights: [] };
}
