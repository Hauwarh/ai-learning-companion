/** One beginner project per finished module (V0.6). */

export interface Project {
  id: string
  moduleId: string
  title: string
  goal: string
  steps: string[]
  checklist: string[]
  /** A lesson whose Code session is a good place to start. */
  codeLessonId?: string
}

export const projects: Project[] = [
  {
    id: 'project-programming',
    moduleId: 'programming',
    title: 'Market price helper',
    goal: 'Write a small Python program that stores market prices, works out totals with tax, and saves the result.',
    steps: [
      'Make a list of dictionaries, one per item, with name and price.',
      'Write a function add_tax(price, rate) that returns the price with tax.',
      'Use a loop or a list comprehension to add a "with_tax" value to each item.',
      'Print a neat summary: item name, price, and price with tax.',
      'Put the code in a Git repository and push it to GitHub.',
    ],
    checklist: ['Uses at least one function', 'Does not change the original prices', 'Summary is easy to read', 'Saved on GitHub'],
    codeLessonId: 'py-refresh',
  },
  {
    id: 'project-mathematics',
    moduleId: 'mathematics',
    title: 'Gradient descent by hand',
    goal: 'Use NumPy to find the lowest point of a simple loss curve with gradient descent, and plot the steps.',
    steps: [
      'Define the loss L(w) = (w - 3)² + 1 and its gradient 2(w - 3).',
      'Start at w = -1 and repeat w = w - 0.15 × gradient for 10 steps.',
      'Print w and the loss after each step.',
      'Plot the loss curve and mark each step.',
      'Try a learning rate of 1.1 and describe what happens.',
    ],
    checklist: ['Gradient is correct', 'w gets close to 3', 'Plot shows the steps', 'Explains the effect of a big learning rate'],
    codeLessonId: 'vectors',
  },
  {
    id: 'project-data-analysis',
    moduleId: 'data-analysis',
    title: 'Exploratory data analysis',
    goal: 'Explore a small dataset with pandas and charts, and write down what you found.',
    steps: [
      'Load a CSV dataset into a DataFrame (for example one from a lesson resource).',
      'Check the shape, column types and missing values.',
      'Clean missing values and duplicates, and say why you chose that method.',
      'Use describe() and at least two charts to look for patterns.',
      'Write three findings in plain sentences.',
    ],
    checklist: ['Missing values checked', 'Cleaning choices explained', 'Two or more charts with labels', 'Three written findings'],
    codeLessonId: 'eda',
  },
  {
    id: 'project-classical-ml',
    moduleId: 'classical-ml',
    title: 'Predict with a first model',
    goal: 'Train a simple model, evaluate it fairly, and compare it with a second model.',
    steps: [
      'Choose a small dataset with a numeric or yes/no target.',
      'Split into training and test sets before any scaling.',
      'Train linear or logistic regression and record a test score.',
      'Train a decision tree or random forest and compare.',
      'Write which model you would choose and why, mentioning overfitting if relevant.',
    ],
    checklist: ['Fair train/test split', 'Two models compared', 'Metric suits the task', 'Choice explained'],
    codeLessonId: 'linear-regression',
  },
]

export function projectById(id: string): Project | undefined {
  return projects.find((p) => p.id === id)
}

export function projectForModule(moduleId: string): Project | undefined {
  return projects.find((p) => p.moduleId === moduleId)
}
