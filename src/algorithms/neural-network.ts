import type { AlgorithmEngine } from '../core/engine';
import type { AlgorithmStep, Point2D, PointState, LineElement } from '../core/types';
import { CLASS_COLORS } from '../core/colors';

export function createNeuralNetworkEngine(): AlgorithmEngine {
  let data: Point2D[] = [];
  let hiddenSize = 6;
  let lr = 0.1;
  let epochs = 30;

  return {
    name: 'neural-network',
    initialize(d, params) {
      data = d;
      hiddenSize = Number(params.hiddenSize) || 6;
      lr = Number(params.learningRate) || 0.1;
      epochs = Number(params.epochs) || 30;
    },
    getSteps() {
      const steps: AlgorithmStep[] = [];
      if (data.length === 0) return steps;

      const n = data.length;
      const numClasses = Math.max(...data.map((p) => (p.label ?? 0))) + 1;

      // Normalize inputs
      const xs = data.map((p) => p.x);
      const ys = data.map((p) => p.y);
      const xMean = xs.reduce((a, b) => a + b, 0) / n;
      const yMean = ys.reduce((a, b) => a + b, 0) / n;
      const xStd = Math.sqrt(xs.reduce((s, x) => s + (x - xMean) ** 2, 0) / n) || 1;
      const yStd = Math.sqrt(ys.reduce((s, y) => s + (y - yMean) ** 2, 0) / n) || 1;

      const X = data.map((p) => [(p.x - xMean) / xStd, (p.y - yMean) / yStd]);
      const Y = data.map((p) => p.label ?? 0);

      // Initialize weights (Xavier)
      const initWeight = (rows: number, cols: number) => {
        const scale = Math.sqrt(2 / (rows + cols));
        return Array.from({ length: rows }, () =>
          Array.from({ length: cols }, () => (Math.random() - 0.5) * 2 * scale)
        );
      };

      const W1 = initWeight(2, hiddenSize);
      const b1 = new Array(hiddenSize).fill(0);
      const W2 = initWeight(hiddenSize, numClasses);
      const b2 = new Array(numClasses).fill(0);

      // Build network layout positions
      const layerX = [-3, 0, 3];
      const inputNeurons = [{ x: layerX[0], y: 1 }, { x: layerX[0], y: -1 }];
      const hiddenNeurons = Array.from({ length: hiddenSize }, (_, i) => ({
        x: layerX[1],
        y: (i - (hiddenSize - 1) / 2) * (4 / Math.max(hiddenSize - 1, 1)),
      }));
      const outputNeurons = Array.from({ length: numClasses }, (_, i) => ({
        x: layerX[2],
        y: (i - (numClasses - 1) / 2) * 2,
      }));

      // Step 0: network architecture
      steps.push(makeNetworkStep(0, 'Network Architecture',
        `MLP: 2 -> ${hiddenSize} -> ${numClasses}. Random weights initialized.`,
        inputNeurons, hiddenNeurons, outputNeurons,
        new Array(hiddenSize).fill(0), new Array(numClasses).fill(0),
        W1, W2, {}
      ));

      for (let epoch = 0; epoch < epochs; epoch++) {
        let totalLoss = 0;

        for (let i = 0; i < n; i++) {
          // Forward pass
          const hidden = new Array(hiddenSize);
          for (let h = 0; h < hiddenSize; h++) {
            hidden[h] = Math.max(0, X[i][0] * W1[0][h] + X[i][1] * W1[1][h] + b1[h]); // ReLU
          }

          const output = new Array(numClasses);
          let maxOut = -Infinity;
          for (let o = 0; o < numClasses; o++) {
            let sum = b2[o];
            for (let h = 0; h < hiddenSize; h++) sum += hidden[h] * W2[h][o];
            output[o] = sum;
            if (sum > maxOut) maxOut = sum;
          }

          // Softmax
          const expOut = output.map((o) => Math.exp(o - maxOut));
          const sumExp = expOut.reduce((a, b) => a + b, 0);
          const probs = expOut.map((e) => e / sumExp);

          totalLoss -= Math.log(Math.max(probs[Y[i]], 1e-10));

          // Backward pass
          const dOutput = probs.map((p, o) => p - (o === Y[i] ? 1 : 0));

          const dHidden = new Array(hiddenSize).fill(0);
          for (let h = 0; h < hiddenSize; h++) {
            for (let o = 0; o < numClasses; o++) {
              dHidden[h] += dOutput[o] * W2[h][o];
            }
            if (hidden[h] <= 0) dHidden[h] = 0; // ReLU grad
          }

          // Update W2, b2
          for (let h = 0; h < hiddenSize; h++) {
            for (let o = 0; o < numClasses; o++) {
              W2[h][o] -= lr * dOutput[o] * hidden[h];
            }
          }
          for (let o = 0; o < numClasses; o++) b2[o] -= lr * dOutput[o];

          // Update W1, b1
          for (let j = 0; j < 2; j++) {
            for (let h = 0; h < hiddenSize; h++) {
              W1[j][h] -= lr * dHidden[h] * X[i][j];
            }
          }
          for (let h = 0; h < hiddenSize; h++) b1[h] -= lr * dHidden[h];
        }

        totalLoss /= n;

        // Compute accuracy
        let correct = 0;
        const lastHidden = new Array(hiddenSize);
        const lastOutput = new Array(numClasses);
        for (let i = 0; i < n; i++) {
          for (let h = 0; h < hiddenSize; h++) {
            lastHidden[h] = Math.max(0, X[i][0] * W1[0][h] + X[i][1] * W1[1][h] + b1[h]);
          }
          for (let o = 0; o < numClasses; o++) {
            let sum = b2[o];
            for (let h = 0; h < hiddenSize; h++) sum += lastHidden[h] * W2[h][o];
            lastOutput[o] = sum;
          }
          const pred = lastOutput.indexOf(Math.max(...lastOutput));
          if (pred === Y[i]) correct++;
        }
        const accuracy = correct / n;

        // Record step for key epochs
        if (epoch % Math.max(1, Math.floor(epochs / 15)) === 0 || epoch === epochs - 1) {
          // Sample hidden activations for first data point
          const sampleHidden = new Array(hiddenSize);
          for (let h = 0; h < hiddenSize; h++) {
            sampleHidden[h] = Math.max(0, X[0][0] * W1[0][h] + X[0][1] * W1[1][h] + b1[h]);
          }
          const sampleOutput = new Array(numClasses);
          for (let o = 0; o < numClasses; o++) {
            let sum = b2[o];
            for (let h = 0; h < hiddenSize; h++) sum += sampleHidden[h] * W2[h][o];
            sampleOutput[o] = sum;
          }

          steps.push(makeNetworkStep(
            steps.length,
            epoch === epochs - 1 ? 'Training Complete' : `Epoch ${epoch + 1}`,
            `Loss: ${totalLoss.toFixed(4)}, Accuracy: ${(accuracy * 100).toFixed(1)}%`,
            inputNeurons, hiddenNeurons, outputNeurons,
            sampleHidden, sampleOutput, W1, W2,
            { loss: totalLoss, accuracy, epoch: epoch + 1 }
          ));
        }
      }

      return steps;
    },
    reset() { data = []; },
  };
}

function makeNetworkStep(
  index: number, title: string, description: string,
  inputNeurons: { x: number; y: number }[],
  hiddenNeurons: { x: number; y: number }[],
  outputNeurons: { x: number; y: number }[],
  hiddenActivations: number[],
  outputActivations: number[],
  W1: number[][], W2: number[][],
  metrics: Record<string, number>
): AlgorithmStep {
  const points: PointState[] = [];
  const elements: LineElement[] = [];

  // Input neurons
  inputNeurons.forEach((n, i) => {
    points.push({
      id: `input-${i}`, position: [n.x, n.y, 0],
      color: '#ffffff', size: 0.25, opacity: 1,
    });
  });

  // Hidden neurons
  hiddenNeurons.forEach((n, i) => {
    const activation = hiddenActivations[i] || 0;
    const intensity = Math.min(1, activation / 2);
    points.push({
      id: `hidden-${i}`, position: [n.x, n.y, 0],
      color: intensity > 0.01 ? '#00ffff' : '#333333',
      size: 0.2 + intensity * 0.15, opacity: 0.5 + intensity * 0.5,
      glow: intensity,
    });
  });

  // Output neurons
  outputNeurons.forEach((n, i) => {
    const activation = outputActivations[i] || 0;
    const intensity = Math.min(1, Math.abs(activation) / 3);
    points.push({
      id: `output-${i}`, position: [n.x, n.y, 0],
      color: CLASS_COLORS[i % CLASS_COLORS.length],
      size: 0.25 + intensity * 0.15, opacity: 0.6 + intensity * 0.4,
      highlight: true,
    });
  });

  // Connections: input -> hidden
  for (let i = 0; i < inputNeurons.length; i++) {
    for (let h = 0; h < hiddenNeurons.length; h++) {
      const weight = W1[i]?.[h] ?? 0;
      const absW = Math.min(Math.abs(weight), 2);
      elements.push({
        type: 'line', id: `w1-${i}-${h}`,
        from: [inputNeurons[i].x, inputNeurons[i].y, 0],
        to: [hiddenNeurons[h].x, hiddenNeurons[h].y, 0],
        color: weight >= 0 ? '#00aaff' : '#ff4466',
        opacity: 0.1 + absW * 0.2,
        thickness: 1,
      });
    }
  }

  // Connections: hidden -> output
  for (let h = 0; h < hiddenNeurons.length; h++) {
    for (let o = 0; o < outputNeurons.length; o++) {
      const weight = W2[h]?.[o] ?? 0;
      const absW = Math.min(Math.abs(weight), 2);
      elements.push({
        type: 'line', id: `w2-${h}-${o}`,
        from: [hiddenNeurons[h].x, hiddenNeurons[h].y, 0],
        to: [outputNeurons[o].x, outputNeurons[o].y, 0],
        color: weight >= 0 ? '#00aaff' : '#ff4466',
        opacity: 0.1 + absW * 0.2,
        thickness: 1,
      });
    }
  }

  return { index, title, description, points, elements, metrics, highlights: [] };
}
