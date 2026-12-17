/**
 * Built-in lesson visuals (V0.5). These are written by hand, so they are accurate
 * and work without the tutor server, even offline.
 *
 * Mermaid flowcharts, small graphs (drawn as SVG), and a structured neural network.
 */
import type { Visual } from '../visual/spec'

const round = (n: number) => Number(n.toFixed(2))

/** Gradient descent on the loss L(w) = (w - 3)^2 + 1, starting at w = -1 with learning rate 0.15. */
function gradientDescent() {
  const loss = (w: number) => (w - 3) ** 2 + 1
  const curve: [number, number][] = []
  for (let w = -1.5; w <= 6.01; w += 0.25) curve.push([round(w), round(loss(w))])
  const markers: [number, number][] = []
  let w = -1
  for (let i = 0; i < 6; i++) {
    markers.push([round(w), round(loss(w))])
    w = w - 0.15 * 2 * (w - 3)
  }
  return { curve, markers }
}

const gd = gradientDescent()

function bell(): [number, number][] {
  const pts: [number, number][] = []
  for (let x = -3.5; x <= 3.5; x += 0.25) pts.push([round(x), round(Math.exp(-(x * x) / 2))])
  return pts
}

function sigmoid(): [number, number][] {
  const pts: [number, number][] = []
  for (let x = -6; x <= 6; x += 0.5) pts.push([x, round(1 / (1 + Math.exp(-x)))])
  return pts
}

function fitCurves(): { train: [number, number][]; valid: [number, number][] } {
  // Made-up but typical shapes: training error keeps falling, validation error falls then rises.
  const train: [number, number][] = []
  const valid: [number, number][] = []
  for (let d = 1; d <= 10; d++) {
    train.push([d, round(0.9 / d ** 0.6)])
    valid.push([d, round(0.9 / d ** 0.6 + 0.012 * (d - 3) ** 2 * (d > 3 ? 1 : 0.3))])
  }
  return { train, valid }
}
const fits = fitCurves()

const visual = {
  pythonFlow: {
    kind: 'mermaid',
    title: 'How Python runs your code',
    source: 'flowchart TD\n  A[Your code] --> B[Python reads line 1]\n  B --> C{Is there an error?}\n  C -- Yes --> D[Stop and show the error]\n  C -- No --> E[Run the line]\n  E --> F{More lines?}\n  F -- Yes --> B\n  F -- No --> G[Finished]',
  },
  gitFlow: {
    kind: 'mermaid',
    title: 'Saving a change with Git',
    source: 'flowchart LR\n  A[Edit files] --> B[git add]\n  B --> C[git commit]\n  C --> D[git push]\n  D --> E[(GitHub)]',
  },
  apiFlow: {
    kind: 'mermaid',
    title: 'Calling an API',
    source: 'flowchart LR\n  A[Your Python code] -- request --> B[API server]\n  B -- response: JSON --> A\n  B --> C{Status code}\n  C -- 200 --> D[Use the data]\n  C -- 4xx or 5xx --> E[Handle the error]',
  },
  cleaningFlow: {
    kind: 'mermaid',
    title: 'A data cleaning routine',
    source: 'flowchart TD\n  A[Load the data] --> B[Check shape and column types]\n  B --> C[Find missing values]\n  C --> D[Find duplicates]\n  D --> E[Fix or remove bad rows]\n  E --> F[Check again]\n  F --> G[Clean data ready for analysis]',
  },
  splitFlow: {
    kind: 'mermaid',
    title: 'Scaling and encoding without leaking',
    source: 'flowchart TD\n  A[Full dataset] --> B{Split first}\n  B --> C[Training set]\n  B --> D[Test set]\n  C --> E[Fit scaler or encoder on training data]\n  E --> F[Transform training data]\n  E --> G[Transform test data with the same fitted scaler]\n  F --> H[Train the model]\n  G --> I[Evaluate the model]',
  },
  mlLoop: {
    kind: 'mermaid',
    title: 'The machine learning loop',
    source: 'flowchart TD\n  A[Collect data with examples] --> B[Split into train and test]\n  B --> C[Choose a model]\n  C --> D[Train: adjust to reduce the loss]\n  D --> E[Evaluate on the test set]\n  E --> F{Good enough?}\n  F -- No --> C\n  F -- Yes --> G[Use the model on new data]',
  },
  treeFlow: {
    kind: 'mermaid',
    title: 'A small decision tree: will it rain?',
    source: 'flowchart TD\n  A{Humidity above 70%?} -- Yes --> B{Cloudy?}\n  A -- No --> C[No rain]\n  B -- Yes --> D[Rain]\n  B -- No --> E[No rain]',
  },
  forestFlow: {
    kind: 'mermaid',
    title: 'How a random forest decides',
    source: 'flowchart TD\n  A[One new example] --> B[Tree 1]\n  A --> C[Tree 2]\n  A --> D[Tree 3]\n  A --> E[More trees...]\n  B --> F[Vote]\n  C --> F\n  D --> F\n  E --> F\n  F --> G[Majority answer]',
  },
  cvFlow: {
    kind: 'mermaid',
    title: 'k-fold cross-validation (k = 3)',
    source: 'flowchart TD\n  A[Training data in 3 folds] --> B[Round 1: test on fold 1, train on 2 and 3]\n  A --> C[Round 2: test on fold 2, train on 1 and 3]\n  A --> D[Round 3: test on fold 3, train on 1 and 2]\n  B --> E[Average the 3 scores]\n  C --> E\n  D --> E',
  },
  kmeansFlow: {
    kind: 'mermaid',
    title: 'How k-means finds groups',
    source: 'flowchart TD\n  A[Pick k starting centres] --> B[Assign each point to its nearest centre]\n  B --> C[Move each centre to the middle of its points]\n  C --> D{Did the centres move?}\n  D -- Yes --> B\n  D -- No --> E[Done: k clusters]',
  },
  gdChart: {
    kind: 'chart',
    title: 'Gradient descent rolling down to the lowest loss',
    chart: {
      type: 'line',
      xLabel: 'weight w',
      yLabel: 'loss',
      series: [{ name: 'Loss', points: gd.curve }],
      markers: gd.markers,
    },
  },
  gdFlow: {
    kind: 'mermaid',
    title: 'One step of gradient descent',
    source: 'flowchart TD\n  A[Start with a weight] --> B[Work out the loss]\n  B --> C[Work out the gradient: which way is uphill]\n  C --> D[Step a little the other way]\n  D --> E{Loss small enough?}\n  E -- No --> B\n  E -- Yes --> F[Stop]',
  },
  slopeChart: {
    kind: 'chart',
    title: 'y = x squared: flat at the bottom, steeper further out',
    chart: {
      type: 'line',
      xLabel: 'x',
      yLabel: 'y',
      series: [{ name: 'y = x²', points: Array.from({ length: 17 }, (_, i) => [i - 4, round(((i - 4) ** 2) / 4)] as [number, number]) }],
    },
  },
  bellChart: {
    kind: 'chart',
    title: 'The normal (bell) curve',
    chart: { type: 'line', xLabel: 'standard deviations from the mean', yLabel: 'how common', series: [{ name: 'Normal', points: bell() }] },
  },
  sigmoidChart: {
    kind: 'chart',
    title: 'The sigmoid curve turns any number into a probability',
    chart: { type: 'line', xLabel: 'score z', yLabel: 'probability', series: [{ name: 'sigmoid', points: sigmoid() }] },
  },
  regressionChart: {
    kind: 'chart',
    title: 'Study hours and marks, with the fitted line',
    chart: {
      type: 'scatter',
      xLabel: 'hours studied',
      yLabel: 'mark',
      series: [
        { name: 'Students', points: [[1, 45], [2, 50], [3, 60], [4, 65], [5, 75]] },
        { name: 'Fitted line', points: [[1, 44], [5, 74]] },
      ],
    },
  },
  barChart: {
    kind: 'chart',
    title: 'A bar chart compares amounts',
    chart: {
      type: 'bar',
      xLabel: 'day of the week (1 = Monday)',
      yLabel: 'study minutes',
      series: [{ name: 'Minutes', points: [[1, 30], [2, 45], [3, 20], [4, 60], [5, 50]] }],
    },
  },
  fitChart: {
    kind: 'chart',
    title: 'Overfitting: validation error starts to rise',
    chart: {
      type: 'line',
      xLabel: 'model complexity',
      yLabel: 'error',
      series: [
        { name: 'Training error', points: fits.train },
        { name: 'Validation error', points: fits.valid },
      ],
    },
  },
  vectorCards: {
    kind: 'cards',
    title: 'Vectors and matrices at a glance',
    cards: {
      items: [
        { title: 'Vector', text: 'A list of numbers, like [2, 3]. One data row is often stored as a vector.' },
        { title: 'Matrix', text: 'A grid of numbers with rows and columns. A table of data is a matrix.' },
        { title: 'Dot product', text: 'Multiply matching entries and add them up: [2, 3] · [4, 1] = 8 + 3 = 11.' },
      ],
    },
  },
  neuralNet: {
    kind: 'network',
    title: 'A small neural network',
    network: {
      layers: [
        { name: 'Input', size: 3 },
        { name: 'Hidden 1', size: 4 },
        { name: 'Hidden 2', size: 4 },
        { name: 'Output', size: 2 },
      ],
    },
  },
  neuralCards: {
    kind: 'cards',
    title: 'From one model to a neural network',
    cards: {
      items: [
        { title: 'Each neuron', text: 'Takes inputs, multiplies them by weights, adds a bias, then applies an activation function.' },
        { title: 'Layers', text: 'Neurons are stacked in layers. Each layer passes its results to the next.' },
        { title: 'Learning', text: 'Gradient descent adjusts all the weights to reduce the loss, the same idea as in module 2.' },
      ],
    },
  },
} satisfies Record<string, Visual>

/** Lesson id -> visuals shown under the explanation. */
export const lessonVisuals: Record<string, Visual[]> = {
  'py-refresh': [visual.pythonFlow],
  git: [visual.gitFlow],
  apis: [visual.apiFlow],
  vectors: [visual.vectorCards],
  derivatives: [visual.slopeChart],
  statistics: [visual.bellChart],
  optimisation: [visual.gdChart, visual.gdFlow],
  cleaning: [visual.cleaningFlow],
  visualisation: [visual.barChart],
  preprocessing: [visual.splitFlow],
  'ml-intro': [visual.mlLoop, visual.neuralNet, visual.neuralCards],
  'linear-regression': [visual.regressionChart],
  'logistic-regression': [visual.sigmoidChart],
  'decision-trees': [visual.treeFlow],
  'random-forests': [visual.forestFlow],
  kmeans: [visual.kmeansFlow],
  'cross-validation': [visual.cvFlow],
  overfitting: [visual.fitChart],
}
