# NeuroScape ML Visualizer

Interactive 3D visualizer for machine learning algorithms, built with React, TypeScript, Vite, Three.js (R3F), and Zustand.

## Included Algorithms

- K-Means
- K-Nearest Neighbors
- DBSCAN
- Linear Regression
- Decision Tree
- Support Vector Machine
- PCA
- Neural Network (MLP)

## UI and Workflow Features

- Refined control panel with search, richer metadata, and responsive behavior
- Dataset type selector with algorithm-aware dataset options
- Auto-run mode for instant recomputation when data/parameters change
- Keyboard shortcuts modal (`?`) and keyboard control workflow
- Canvas HUD with runtime stats, current step context, and execution status
- Timeline scrubber with step progress and metric count

## Keyboard Shortcuts

- `Space`: Play/Pause timeline
- `R`: Run algorithm
- `D`: Regenerate dataset
- `P`: Toggle controls panel
- `ArrowLeft` / `ArrowRight`: Previous/next step
- `Home` / `End`: First/last step
- `?`: Open/close shortcuts
- `Esc`: Close shortcuts

## Development

```bash
npm install
npm run dev
```

## Quality Checks

```bash
npm run lint
npm run build
```
