import type { AlgorithmEngine } from '../core/engine';
import type { AlgorithmStep, Point2D, PointState, LineElement } from '../core/types';

export function createLinearRegressionEngine(): AlgorithmEngine {
  let data: Point2D[] = [];
  let lr = 0.01;
  let maxIter = 50;

  return {
    name: 'linear-regression',
    initialize(d, params) {
      data = d;
      lr = Number(params.learningRate) || 0.01;
      maxIter = Number(params.maxIterations) || 50;
    },
    getSteps() {
      const steps: AlgorithmStep[] = [];
      if (data.length === 0) return steps;

      // Normalize data for stable gradient descent
      const xs = data.map((p) => p.x);
      const ys = data.map((p) => p.y);
      const xMean = xs.reduce((a, b) => a + b, 0) / xs.length;
      const yMean = ys.reduce((a, b) => a + b, 0) / ys.length;
      const xStd = Math.sqrt(xs.reduce((s, x) => s + (x - xMean) ** 2, 0) / xs.length) || 1;
      const yStd = Math.sqrt(ys.reduce((s, y) => s + (y - yMean) ** 2, 0) / ys.length) || 1;
      const xn = xs.map((x) => (x - xMean) / xStd);
      const yn = ys.map((y) => (y - yMean) / yStd);

      let w = (Math.random() - 0.5) * 0.5;
      let b = (Math.random() - 0.5) * 0.5;
      const n = data.length;

      // Step 0: data
      steps.push(makeStep(0, 'Data Points', 'Showing the raw dataset for regression.', data, w, b, xMean, xStd, yMean, yStd, false));

      // Step 1: initial random line
      steps.push(makeStep(1, 'Random Initialization', 'Starting with random weights for the regression line.', data, w, b, xMean, xStd, yMean, yStd, true, { loss: computeLoss(xn, yn, w, b) }));

      for (let iter = 0; iter < maxIter; iter++) {
        // Compute gradients
        let dw = 0, db = 0;
        for (let i = 0; i < n; i++) {
          const pred = w * xn[i] + b;
          const error = pred - yn[i];
          dw += error * xn[i];
          db += error;
        }
        dw /= n;
        db /= n;

        w -= lr * dw;
        b -= lr * db;

        const loss = computeLoss(xn, yn, w, b);

        if (iter % Math.max(1, Math.floor(maxIter / 15)) === 0 || iter === maxIter - 1) {
          steps.push(makeStep(
            steps.length,
            `Iteration ${iter + 1}`,
            `Gradient descent step. Loss: ${loss.toFixed(4)}`,
            data, w, b, xMean, xStd, yMean, yStd, true,
            { loss, iteration: iter + 1 }, true
          ));
        }
      }

      return steps;
    },
    reset() { data = []; },
  };
}

function computeLoss(xn: number[], yn: number[], w: number, b: number): number {
  let sum = 0;
  for (let i = 0; i < xn.length; i++) {
    sum += (w * xn[i] + b - yn[i]) ** 2;
  }
  return sum / (2 * xn.length);
}

function makeStep(
  index: number, title: string, description: string,
  data: Point2D[], w: number, b: number,
  xMean: number, xStd: number, yMean: number, yStd: number,
  showLine: boolean, metrics: Record<string, number> = {},
  showResiduals: boolean = false
): AlgorithmStep {
  const points: PointState[] = data.map((p) => ({
    id: p.id,
    position: [p.x, 0, p.y] as [number, number, number],
    color: '#ffffff',
    size: 0.1,
    opacity: 0.8,
  }));

  const elements: LineElement[] = [];

  if (showLine) {
    // Convert normalized line back to original space
    const xMin = Math.min(...data.map((p) => p.x)) - 1;
    const xMax = Math.max(...data.map((p) => p.x)) + 1;
    const yAtXMin = (w * ((xMin - xMean) / xStd)) * yStd + b * yStd + yMean;
    const yAtXMax = (w * ((xMax - xMean) / xStd)) * yStd + b * yStd + yMean;

    elements.push({
      type: 'line', id: 'regression-line',
      from: [xMin, 0.05, yAtXMin],
      to: [xMax, 0.05, yAtXMax],
      color: '#00ffff', opacity: 0.9, thickness: 2,
    });

    if (showResiduals) {
      data.forEach((p, i) => {
        const predicted = (w * ((p.x - xMean) / xStd)) * yStd + b * yStd + yMean;
        elements.push({
          type: 'line', id: `residual-${i}`,
          from: [p.x, 0.02, p.y],
          to: [p.x, 0.02, predicted],
          color: '#ff4444', opacity: 0.35, thickness: 1,
        });
      });
    }
  }

  return { index, title, description, points, elements, metrics, highlights: [] };
}
