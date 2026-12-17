
/**
 * Built-in quiz questions (V0.6). They work without the tutor server.
 *
 * Every lesson in modules 1 to 4 has at least three questions. Each question has
 * the checked answer, a hint to show before the answer, and an explanation of why.
 *
 * Types:
 * - mcq: pick one option (answer is the option index).
 * - scenario: a real-world situation, answered like mcq.
 * - short: a short conceptual answer, typed (answer plus other accepted spellings).
 * - math: a numeric answer, typed.
 * - explain: explain in your own words. Compared with key ideas, and can be checked by the tutor.
 */

export type QuestionType = 'mcq' | 'scenario' | 'short' | 'math' | 'explain'

interface Base {
  id: string
  lessonId: string
  prompt: string
  hint: string
  explanation: string
}

export interface ChoiceQuestion extends Base {
  type: 'mcq' | 'scenario'
  options: string[]
  answer: number
}

export interface TextQuestion extends Base {
  type: 'short' | 'math'
  answer: string
  accept?: string[]
}

export interface ExplainQuestion extends Base {
  type: 'explain'
  /** The model answer, shown after answering. */
  answer: string
  /** Key ideas a good answer mentions. Each entry lists alternative wordings. */
  keyPoints: string[][]
}

export type Question = ChoiceQuestion | TextQuestion | ExplainQuestion

export const questions: Question[] = [
  // ---------------- Module 1: Programming Foundations
  { id: 'py-refresh-1', lessonId: 'py-refresh', type: 'mcq', prompt: 'What does len([4, 5, 6]) return?', options: ['2', '3', '6', 'An error'], answer: 1, hint: 'len counts items.', explanation: 'The list has three items, so len returns 3.' },
  { id: 'py-refresh-2', lessonId: 'py-refresh', type: 'short', prompt: 'Which keyword defines a function in Python?', answer: 'def', hint: 'It is three letters.', explanation: 'def starts a function definition, for example def area(w, h):.' },
  { id: 'py-refresh-3', lessonId: 'py-refresh', type: 'explain', prompt: 'In your own words, why should a function return a new list instead of changing the list it was given?', answer: 'Changing the given list (a side effect) can surprise code that still uses the original. Returning a new list keeps the original safe and makes the function easier to test.', keyPoints: [['side effect', 'surprise', 'unexpected', 'original', 'unchanged', 'safe'], ['test', 'predict', 'reason']], hint: 'Think about other code that still uses the original list.', explanation: 'If a function quietly changes its input, other parts of the program that use the same list see changes they did not expect.' },

  { id: 'oop-1', lessonId: 'oop', type: 'mcq', prompt: 'In a class, what is self?', options: ['The class itself', 'The object the method is working on', 'A copy of the class', 'A Python keyword for loops'], answer: 1, hint: 'It is the first parameter of a method.', explanation: 'self is the particular object the method was called on, so self.name is that object\'s own name.' },
  { id: 'oop-2', lessonId: 'oop', type: 'short', prompt: 'What is the name of the method that runs when you create an object, like Model()?', answer: '__init__', accept: ['init', '__init__()'], hint: 'It starts and ends with two underscores.', explanation: '__init__ is the constructor. It sets up the new object\'s starting values.' },
  { id: 'oop-3', lessonId: 'oop', type: 'scenario', prompt: 'A library gives you model = LinearRegression(). Which idea explains why model.fit(...) works?', options: ['model is an object that carries its own data and methods', 'fit is a loop', 'LinearRegression is a list', 'Python copies the data into a file'], answer: 0, hint: 'Libraries bundle data and actions together.', explanation: 'model is an object (an instance of the class). It stores what it learns and offers methods like fit and predict.' },

  { id: 'data-structures-1', lessonId: 'data-structures', type: 'mcq', prompt: 'Which structure stores pairs of keys and values?', options: ['List', 'Dictionary', 'Tuple', 'String'], answer: 1, hint: 'Think of a real dictionary: a word and its meaning.', explanation: 'A dictionary maps each key to a value, for example {"age": 21}.' },
  { id: 'data-structures-2', lessonId: 'data-structures', type: 'short', prompt: 'What is the index of the first item in a Python list?', answer: '0', accept: ['zero'], hint: 'Python starts counting from...', explanation: 'Python indexes start at 0, so items[0] is the first item.' },
  { id: 'data-structures-3', lessonId: 'data-structures', type: 'mcq', prompt: 'Which of these cannot be changed after it is created?', options: ['List', 'Dictionary', 'Tuple', 'Set'], answer: 2, hint: 'It is written with round brackets.', explanation: 'A tuple is immutable: once made, its items cannot be changed.' },

  { id: 'numpy-1', lessonId: 'numpy', type: 'mcq', prompt: 'What does np.array([1, 2, 3]) * 2 give?', options: ['[1, 2, 3, 1, 2, 3]', '[2, 4, 6]', '[1, 4, 9]', 'An error'], answer: 1, hint: 'NumPy works on every element.', explanation: 'Multiplying an array by a number multiplies every element: [2, 4, 6].' },
  { id: 'numpy-2', lessonId: 'numpy', type: 'short', prompt: 'What word describes doing an operation on a whole array at once, without a Python loop?', answer: 'vectorised', accept: ['vectorized', 'vectorisation', 'vectorization', 'vectorize', 'vectorise'], hint: 'It starts with "vector".', explanation: 'Vectorised operations run in fast compiled code and are usually much quicker than Python loops.' },
  { id: 'numpy-3', lessonId: 'numpy', type: 'math', prompt: 'If a = np.array([2, 4, 6]), what is a.mean()?', answer: '4', hint: 'Add the values and divide by how many there are.', explanation: '(2 + 4 + 6) / 3 = 4.' },

  { id: 'pandas-1', lessonId: 'pandas', type: 'mcq', prompt: 'What is a DataFrame?', options: ['A single number', 'A table with rows and named columns', 'A chart', 'A Python loop'], answer: 1, hint: 'Think of a spreadsheet.', explanation: 'A DataFrame is a table: rows are records and columns have names.' },
  { id: 'pandas-2', lessonId: 'pandas', type: 'short', prompt: 'Which DataFrame method shows the first 5 rows?', answer: 'head', accept: ['head()', 'df.head()', '.head()'], hint: 'The opposite of tail.', explanation: 'df.head() shows the first rows (5 by default).' },
  { id: 'pandas-3', lessonId: 'pandas', type: 'explain', prompt: 'In your own words, what is the difference between a pandas Series and a DataFrame?', answer: 'A Series is one column (one-dimensional). A DataFrame is a table of one or more columns (two-dimensional).', keyPoints: [['column', 'one column', '1d', 'one-dimensional', 'one dimensional'], ['table', 'columns', '2d', 'two-dimensional', 'two dimensional']], hint: 'One is a single column, the other is a whole table.', explanation: 'Selecting one column of a DataFrame gives a Series.' },

  { id: 'plotting-1', lessonId: 'plotting', type: 'mcq', prompt: 'Which chart is best to see the relationship between two numeric columns?', options: ['Pie chart', 'Scatter plot', 'Bar chart of counts', 'Table'], answer: 1, hint: 'Each point is one row.', explanation: 'A scatter plot puts one variable on each axis, so patterns between them are visible.' },
  { id: 'plotting-2', lessonId: 'plotting', type: 'short', prompt: 'Which Matplotlib function draws a line chart?', answer: 'plot', accept: ['plt.plot', 'plt.plot()', 'plot()'], hint: 'It has the same name as the chart.', explanation: 'plt.plot(x, y) draws a line chart. plt.scatter draws points and plt.bar draws bars.' },
  { id: 'plotting-3', lessonId: 'plotting', type: 'mcq', prompt: 'Which chart shows how the values of one numeric column are spread out?', options: ['Histogram', 'Line chart of dates', 'Scatter plot', 'Flowchart'], answer: 0, hint: 'It groups values into bins.', explanation: 'A histogram counts how many values fall in each range (bin).' },

  { id: 'git-1', lessonId: 'git', type: 'mcq', prompt: 'Which command saves a snapshot of your staged changes?', options: ['git push', 'git commit', 'git clone', 'git status'], answer: 1, hint: 'It comes after git add.', explanation: 'git commit records the staged changes in the project history with a message.' },
  { id: 'git-2', lessonId: 'git', type: 'short', prompt: 'Which command sends your commits to GitHub?', answer: 'git push', accept: ['push'], hint: 'The opposite of pull.', explanation: 'git push uploads local commits to the remote repository on GitHub.' },
  { id: 'git-3', lessonId: 'git', type: 'explain', prompt: 'In your own words, why is Git useful when you are working on a project?', answer: 'Git keeps the history of changes, so you can go back to an earlier version, see what changed, and share work through GitHub.', keyPoints: [['history', 'versions', 'save point', 'snapshot', 'back', 'undo'], ['share', 'collaborate', 'github', 'team']], hint: 'Think about going back to an earlier version.', explanation: 'Each commit is a save point you can return to or compare with.' },

  { id: 'apis-1', lessonId: 'apis', type: 'mcq', prompt: 'Which status code means the request worked?', options: ['200', '404', '500', '301'], answer: 0, hint: 'It is a round number.', explanation: '200 OK means success. 404 means not found and 500 means a server error.' },
  { id: 'apis-2', lessonId: 'apis', type: 'short', prompt: 'What common text format do APIs use to send data back?', answer: 'JSON', accept: ['json format'], hint: 'It looks like Python dictionaries.', explanation: 'Most web APIs return JSON, which Python can turn into dictionaries and lists.' },
  { id: 'apis-3', lessonId: 'apis', type: 'scenario', prompt: 'Your script calls an API and gets status 429. What should it do?', options: ['Retry straight away in a tight loop', 'Wait a while, then try again', 'Delete the API key', 'Ignore the status and read the data'], answer: 1, hint: '429 means too many requests.', explanation: '429 means you are sending requests too fast or used your quota. Waiting before retrying is the polite and reliable choice.' },

  // ---------------- Module 2: Mathematics for ML
  { id: 'vectors-1', lessonId: 'vectors', type: 'math', prompt: 'What is the dot product of [1, 2] and [3, 4]?', answer: '11', hint: 'Multiply matching entries, then add.', explanation: '1×3 + 2×4 = 3 + 8 = 11.' },
  { id: 'vectors-2', lessonId: 'vectors', type: 'mcq', prompt: 'A matrix has shape (3, 2). How many rows does it have?', options: ['2', '3', '5', '6'], answer: 1, hint: 'Shape is (rows, columns).', explanation: 'The first number in the shape is the number of rows, so 3.' },
  { id: 'vectors-3', lessonId: 'vectors', type: 'explain', prompt: 'In your own words, what is a vector?', answer: 'A vector is an ordered list of numbers. In machine learning one data example is often stored as a vector of its feature values.', keyPoints: [['list', 'array', 'sequence', 'collection'], ['number']], hint: 'Think of a list of numbers.', explanation: 'For example [height, weight, age] is a vector describing one person.' },

  { id: 'derivatives-1', lessonId: 'derivatives', type: 'mcq', prompt: 'What does a derivative tell you?', options: ['The total area', 'How fast something changes (the slope)', 'The average', 'The number of rows'], answer: 1, hint: 'Think of the steepness of a hill.', explanation: 'The derivative is the rate of change: the slope of the curve at a point.' },
  { id: 'derivatives-2', lessonId: 'derivatives', type: 'math', prompt: 'For f(x) = x², what is the derivative at x = 3?', answer: '6', hint: 'The derivative of x² is 2x.', explanation: 'f\'(x) = 2x, so at x = 3 it is 6.' },
  { id: 'derivatives-3', lessonId: 'derivatives', type: 'short', prompt: 'What is the name for the vector of partial derivatives of a function with several inputs?', answer: 'gradient', accept: ['the gradient'], hint: 'Gradient descent uses it.', explanation: 'The gradient points in the direction of steepest increase.' },

  { id: 'probability-1', lessonId: 'probability', type: 'math', prompt: 'A fair six-sided die is rolled. What is the probability of rolling a 3? Give a decimal.', answer: '0.1667', accept: ['0.17', '0.167', '1/6', '0.166', '0.16666'], hint: 'One favourable side out of six.', explanation: '1/6 ≈ 0.1667.' },
  { id: 'probability-2', lessonId: 'probability', type: 'mcq', prompt: 'Probabilities always lie between...', options: ['-1 and 1', '0 and 1', '0 and 100', '1 and 10'], answer: 1, hint: 'Impossible is one end, certain is the other.', explanation: '0 means impossible and 1 means certain.' },
  { id: 'probability-3', lessonId: 'probability', type: 'scenario', prompt: 'A model says there is a 0.8 probability that an email is spam. What does that mean?', options: ['The email is definitely spam', 'The model thinks spam is likely, but not certain', '80 emails are spam', 'The model is 80% accurate'], answer: 1, hint: 'A probability is not a guarantee.', explanation: 'A probability of 0.8 means the model finds spam likely, but it can still be wrong.' },

  { id: 'statistics-1', lessonId: 'statistics', type: 'math', prompt: 'What is the mean of 2, 4, 9?', answer: '5', hint: 'Add them and divide by 3.', explanation: '(2 + 4 + 9) / 3 = 5.' },
  { id: 'statistics-2', lessonId: 'statistics', type: 'short', prompt: 'Which middle value is less affected by an extreme outlier: the mean or the median?', answer: 'median', accept: ['the median'], hint: 'It is the middle value when sorted.', explanation: 'The median depends on position, so one huge value hardly moves it. The mean is pulled by outliers.' },
  { id: 'statistics-3', lessonId: 'statistics', type: 'mcq', prompt: 'What does the standard deviation measure?', options: ['The centre', 'How spread out the values are', 'The largest value', 'The number of values'], answer: 1, hint: 'Small means values are close together.', explanation: 'Standard deviation measures spread around the mean.' },

  { id: 'optimisation-1', lessonId: 'optimisation', type: 'mcq', prompt: 'What does a loss function measure?', options: ['Training time', 'How wrong the model\'s predictions are', 'The size of the dataset', 'The learning rate'], answer: 1, hint: 'Lower is better.', explanation: 'The loss compares predictions with the true answers. Training tries to make it small.' },
  { id: 'optimisation-2', lessonId: 'optimisation', type: 'explain', prompt: 'In your own words, how does gradient descent find good weights?', answer: 'It works out the gradient of the loss (which way is uphill), then moves the weights a small step in the opposite direction, repeating until the loss is low.', keyPoints: [['gradient', 'slope', 'derivative'], ['opposite', 'downhill', 'down', 'negative', 'against'], ['repeat', 'again', 'steps', 'iterate']], hint: 'Which way is downhill?', explanation: 'Each step is weight = weight - learning rate × gradient.' },
  { id: 'optimisation-3', lessonId: 'optimisation', type: 'scenario', prompt: 'Training loss jumps around and grows instead of falling. What is a likely cause?', options: ['The learning rate is too big', 'The learning rate is too small', 'The data is too clean', 'There are too few epochs but it converged'], answer: 0, hint: 'Steps that are too large can overshoot the bottom.', explanation: 'A learning rate that is too large makes steps overshoot the minimum, so the loss can bounce or grow.' },

  // ---------------- Module 3: Data Science and Analysis
  { id: 'cleaning-1', lessonId: 'cleaning', type: 'short', prompt: 'Which pandas method counts missing values in each column when used with .sum()?', answer: 'isna', accept: ['isnull', 'isna()', 'isnull()', 'df.isna().sum()'], hint: 'It starts with "is".', explanation: 'df.isna().sum() counts missing values per column.' },
  { id: 'cleaning-2', lessonId: 'cleaning', type: 'mcq', prompt: 'Which method removes repeated rows?', options: ['drop_duplicates', 'fillna', 'groupby', 'merge'], answer: 0, hint: 'Its name says what it drops.', explanation: 'drop_duplicates removes rows that repeat earlier rows.' },
  { id: 'cleaning-3', lessonId: 'cleaning', type: 'scenario', prompt: 'An age column has a few missing values, and ages are skewed by some very old people. Which fill is most sensible?', options: ['Fill with 0', 'Fill with the median', 'Delete the whole column', 'Fill with the maximum'], answer: 1, hint: 'Which centre is robust to skew?', explanation: 'The median is robust to skew and outliers, and 0 would be an unrealistic age.' },

  { id: 'eda-1', lessonId: 'eda', type: 'mcq', prompt: 'What is the main goal of exploratory data analysis?', options: ['To deploy a model', 'To understand the data before modelling', 'To delete outliers', 'To write an API'], answer: 1, hint: 'Look before you model.', explanation: 'EDA uses summaries and charts to understand patterns, problems and relationships.' },
  { id: 'eda-2', lessonId: 'eda', type: 'short', prompt: 'Which pandas method gives count, mean, std, min and max for numeric columns?', answer: 'describe', accept: ['describe()', 'df.describe()'], hint: 'It "describes" the data.', explanation: 'df.describe() shows summary statistics for numeric columns.' },
  { id: 'eda-3', lessonId: 'eda', type: 'explain', prompt: 'In your own words, why look at your data before training a model?', answer: 'Looking first reveals missing values, errors, outliers and patterns, so you can fix problems and choose sensible features and models.', keyPoints: [['missing', 'error', 'outlier', 'problem', 'wrong', 'mess'], ['pattern', 'understand', 'relationship', 'choose', 'feature']], hint: 'What problems could hide in the data?', explanation: 'A model trained on bad data learns the problems too.' },

  { id: 'features-1', lessonId: 'features', type: 'mcq', prompt: 'What is a feature?', options: ['An input column the model learns from', 'The model\'s output', 'A chart', 'A loss value'], answer: 0, hint: 'It describes each example.', explanation: 'Features are the input columns, like size or age, used to make predictions.' },
  { id: 'features-2', lessonId: 'features', type: 'scenario', prompt: 'You have a date column. Which new feature could help a model predict sales?', options: ['Day of the week', 'The row number', 'A random number', 'The file name'], answer: 0, hint: 'Sales often change on weekends.', explanation: 'Day of the week captures weekly patterns that the raw date hides.' },
  { id: 'features-3', lessonId: 'features', type: 'short', prompt: 'What is it called when information from the answer leaks into the features?', answer: 'data leakage', accept: ['leakage', 'target leakage', 'leak'], hint: 'It is a kind of "leak".', explanation: 'Data leakage makes test scores look great but the model fails on real new data.' },

  { id: 'visualisation-1', lessonId: 'visualisation', type: 'mcq', prompt: 'Which chart is best for comparing sales across 5 shops?', options: ['Bar chart', 'Scatter plot', 'Line chart over time', 'Pie chart with 20 slices'], answer: 0, hint: 'Compare lengths.', explanation: 'Bar charts make comparing amounts across categories easy.' },
  { id: 'visualisation-2', lessonId: 'visualisation', type: 'scenario', prompt: 'A bar chart starts its y-axis at 90 instead of 0. What is the risk?', options: ['Nothing changes', 'Small differences look much bigger than they are', 'The bars disappear', 'The chart becomes a line'], answer: 1, hint: 'Look at how long the bars appear.', explanation: 'Cutting the axis exaggerates differences and can mislead readers.' },
  { id: 'visualisation-3', lessonId: 'visualisation', type: 'short', prompt: 'Which chart shows change over time?', answer: 'line chart', accept: ['line', 'line plot', 'line graph'], hint: 'It joins points in time order.', explanation: 'Line charts show trends over time clearly.' },

  { id: 'preprocessing-1', lessonId: 'preprocessing', type: 'mcq', prompt: 'Why scale features before using k-means or SVM?', options: ['To make the file smaller', 'So a feature with big numbers does not dominate distances', 'To remove rows', 'Scaling is never needed'], answer: 1, hint: 'Think about distances.', explanation: 'Features with large ranges can dominate distance calculations, so scaling puts them on similar ranges.' },
  { id: 'preprocessing-2', lessonId: 'preprocessing', type: 'scenario', prompt: 'When should you fit a scaler?', options: ['On all data before splitting', 'On the training set only, then apply it to the test set', 'On the test set only', 'Never'], answer: 1, hint: 'The test set should stay unseen.', explanation: 'Fitting on all data leaks information from the test set into training.' },
  { id: 'preprocessing-3', lessonId: 'preprocessing', type: 'short', prompt: 'What encoding turns each category into its own 0/1 column?', answer: 'one-hot', accept: ['one hot', 'one-hot encoding', 'one hot encoding', 'onehot'], hint: 'It is named after a way of encoding bits.', explanation: 'One-hot encoding makes one column per category, with 1 for the category of that row.' },

  // ---------------- Module 4: Classical ML
  { id: 'ml-intro-1', lessonId: 'ml-intro', type: 'mcq', prompt: 'What does a machine learning model learn from?', options: ['Rules written by hand', 'Examples in data', 'The internet only', 'Random guesses'], answer: 1, hint: 'It finds patterns.', explanation: 'A model learns patterns from example data instead of following hand-written rules.' },
  { id: 'ml-intro-2', lessonId: 'ml-intro', type: 'explain', prompt: 'In your own words, what is a model in machine learning?', answer: 'A model is a mathematical function with adjustable parameters that learns from examples to make predictions on new data.', keyPoints: [['function', 'program', 'mathematical', 'equation', 'system'], ['learn', 'train', 'pattern', 'data', 'example'], ['predict', 'prediction']], hint: 'It learns from examples to predict.', explanation: 'Training adjusts the model\'s parameters so its predictions get closer to the real answers.' },
  { id: 'ml-intro-3', lessonId: 'ml-intro', type: 'mcq', prompt: 'Why keep a test set separate?', options: ['To make training faster', 'To check how the model does on data it has not seen', 'To store backups', 'It is not needed'], answer: 1, hint: 'Think of an exam with unseen questions.', explanation: 'Testing on unseen data shows whether the model generalises.' },

  { id: 'supervised-1', lessonId: 'supervised', type: 'mcq', prompt: 'Which is a supervised learning task?', options: ['Grouping customers without labels', 'Predicting house prices from past sales with known prices', 'Compressing files', 'Sorting a list'], answer: 1, hint: 'Supervised means the answers are known during training.', explanation: 'Supervised learning uses labelled examples: inputs with known answers.' },
  { id: 'supervised-2', lessonId: 'supervised', type: 'short', prompt: 'Predicting a category, like spam or not spam, is called what kind of task?', answer: 'classification', accept: ['classify', 'a classification task'], hint: 'It puts things into classes.', explanation: 'Classification predicts categories. Regression predicts numbers.' },
  { id: 'supervised-3', lessonId: 'supervised', type: 'mcq', prompt: 'Which is an unsupervised learning method?', options: ['Linear regression', 'Logistic regression', 'k-means clustering', 'Decision tree classifier'], answer: 2, hint: 'It finds groups without labels.', explanation: 'k-means groups points without using labels.' },

  { id: 'linear-regression-1', lessonId: 'linear-regression', type: 'mcq', prompt: 'Linear regression predicts...', options: ['A category', 'A number', 'A cluster', 'An image'], answer: 1, hint: 'Like a price or a mark.', explanation: 'Linear regression predicts a continuous number with a straight-line relationship.' },
  { id: 'linear-regression-2', lessonId: 'linear-regression', type: 'math', prompt: 'A model predicts mark = 7.5 × hours + 36.5. What mark does it predict for 2 hours?', answer: '51.5', hint: 'Put 2 in place of hours.', explanation: '7.5 × 2 + 36.5 = 15 + 36.5 = 51.5.' },
  { id: 'linear-regression-3', lessonId: 'linear-regression', type: 'explain', prompt: 'In your own words, what does the weight (slope) in linear regression tell you?', answer: 'The weight tells how much the prediction changes when the input increases by one unit.', keyPoints: [['change', 'increase', 'effect', 'affect'], ['one unit', 'each unit', 'per unit', 'by 1', 'by one', 'every']], hint: 'If the input goes up by one...', explanation: 'A weight of 7.5 means each extra hour adds about 7.5 marks.' },

  { id: 'logistic-regression-1', lessonId: 'logistic-regression', type: 'mcq', prompt: 'What does logistic regression output?', options: ['Any number', 'A probability between 0 and 1', 'A cluster number', 'Text'], answer: 1, hint: 'It answers yes-or-no questions.', explanation: 'The sigmoid turns the score into a probability between 0 and 1.' },
  { id: 'logistic-regression-2', lessonId: 'logistic-regression', type: 'short', prompt: 'What is the name of the S-shaped function used in logistic regression?', answer: 'sigmoid', accept: ['logistic', 'logistic function', 'sigmoid function'], hint: 'It starts with "sig".', explanation: 'The sigmoid function squashes any number into the range 0 to 1.' },
  { id: 'logistic-regression-3', lessonId: 'logistic-regression', type: 'math', prompt: 'A model gives probability 0.3 for "yes". Using a threshold of 0.5, what class is predicted? Answer yes or no.', answer: 'no', hint: 'Is 0.3 above 0.5?', explanation: '0.3 is below 0.5, so the prediction is no.' },

  { id: 'decision-trees-1', lessonId: 'decision-trees', type: 'mcq', prompt: 'How does a decision tree make a prediction?', options: ['By averaging all rows', 'By following yes-or-no questions down to a leaf', 'By clustering', 'By random guessing'], answer: 1, hint: 'Like a game of 20 questions.', explanation: 'Each node asks a question about a feature, and the path ends at a leaf with the prediction.' },
  { id: 'decision-trees-2', lessonId: 'decision-trees', type: 'scenario', prompt: 'A decision tree grows very deep and scores perfectly on training data but badly on test data. What happened?', options: ['Underfitting', 'Overfitting', 'Data leakage from scaling', 'The tree is too small'], answer: 1, hint: 'It memorised the training data.', explanation: 'A very deep tree can memorise noise in the training data and fail to generalise.' },
  { id: 'decision-trees-3', lessonId: 'decision-trees', type: 'short', prompt: 'What is the end of a branch in a decision tree called?', answer: 'leaf', accept: ['a leaf', 'leaf node', 'leaves'], hint: 'Like on a real tree.', explanation: 'A leaf holds the prediction.' },

  { id: 'random-forests-1', lessonId: 'random-forests', type: 'mcq', prompt: 'What is a random forest?', options: ['One very deep tree', 'Many trees whose predictions are combined by voting or averaging', 'A clustering method', 'A neural network'], answer: 1, hint: 'Many trees together.', explanation: 'A random forest trains many different trees and combines their answers.' },
  { id: 'random-forests-2', lessonId: 'random-forests', type: 'explain', prompt: 'In your own words, why can a forest be better than a single decision tree?', answer: 'Each tree sees a random sample of rows and features, so their mistakes differ. Combining many trees averages out the mistakes and reduces overfitting.', keyPoints: [['random', 'different', 'sample', 'subset'], ['average', 'vote', 'combine', 'majority'], ['overfit', 'mistake', 'error', 'stable', 'robust', 'variance']], hint: 'Different trees make different mistakes.', explanation: 'Averaging many varied trees gives a more stable prediction than one tree.' },
  { id: 'random-forests-3', lessonId: 'random-forests', type: 'short', prompt: 'What is the name of training each tree on a random sample of rows taken with replacement?', answer: 'bagging', accept: ['bootstrap', 'bootstrapping', 'bootstrap aggregating'], hint: 'It starts with "bag".', explanation: 'Bagging (bootstrap aggregating) gives each tree a slightly different training set.' },

  { id: 'svm-1', lessonId: 'svm', type: 'mcq', prompt: 'What does an SVM try to find?', options: ['The boundary with the widest margin between classes', 'The average of the data', 'Clusters', 'The shortest tree'], answer: 0, hint: 'Margin means gap.', explanation: 'An SVM finds the boundary that maximises the margin to the nearest points of each class.' },
  { id: 'svm-2', lessonId: 'svm', type: 'short', prompt: 'What are the training points closest to the boundary called?', answer: 'support vectors', accept: ['support vector'], hint: 'They give the method its name.', explanation: 'Support vectors are the points that decide where the boundary goes.' },
  { id: 'svm-3', lessonId: 'svm', type: 'scenario', prompt: 'Classes cannot be separated by a straight line. What can an SVM use?', options: ['A kernel to work in a higher dimension', 'Dropping all labels', 'A histogram', 'Nothing, SVMs only draw straight lines'], answer: 0, hint: 'The "kernel trick".', explanation: 'Kernels let an SVM find curved boundaries by working in a higher-dimensional space.' },

  { id: 'kmeans-1', lessonId: 'kmeans', type: 'mcq', prompt: 'What does k in k-means stand for?', options: ['The number of rows', 'The number of clusters', 'The learning rate', 'The number of features'], answer: 1, hint: 'You choose it before running.', explanation: 'k is the number of clusters (groups) to find.' },
  { id: 'kmeans-2', lessonId: 'kmeans', type: 'explain', prompt: 'In your own words, describe how k-means groups points.', answer: 'It starts with k centres, assigns each point to its nearest centre, moves each centre to the mean of its points, and repeats until the centres stop moving.', keyPoints: [['centre', 'center', 'centroid'], ['nearest', 'closest', 'assign'], ['mean', 'middle', 'average', 'move'], ['repeat', 'again', 'until', 'stop']], hint: 'Assign, move, repeat.', explanation: 'Repeating assign and move steps settles on stable clusters.' },
  { id: 'kmeans-3', lessonId: 'kmeans', type: 'scenario', prompt: 'Before running k-means on columns with very different ranges, what should you do?', options: ['Scale the features', 'Add labels', 'Remove all rows', 'Nothing'], answer: 0, hint: 'k-means uses distances.', explanation: 'Scaling stops large-range features from dominating the distances.' },

  { id: 'evaluation-1', lessonId: 'evaluation', type: 'scenario', prompt: 'Only 1% of transactions are fraud. A model says "not fraud" every time. What is its accuracy?', options: ['1%', '50%', '99%', '0%'], answer: 2, hint: 'It is right for every normal transaction.', explanation: 'It is right on the 99% that are not fraud, yet it never catches fraud. Accuracy alone is misleading here.' },
  { id: 'evaluation-2', lessonId: 'evaluation', type: 'short', prompt: 'Which metric is the share of predicted positives that are actually positive?', answer: 'precision', accept: [], hint: 'It starts with "prec".', explanation: 'Precision = true positives / (true positives + false positives).' },
  { id: 'evaluation-3', lessonId: 'evaluation', type: 'mcq', prompt: 'Which metric is the share of actual positives that the model found?', options: ['Recall', 'Precision', 'Accuracy', 'Loss'], answer: 0, hint: 'It asks: of all the real cases, how many did we catch?', explanation: 'Recall = true positives / (true positives + false negatives).' },

  { id: 'cross-validation-1', lessonId: 'cross-validation', type: 'mcq', prompt: 'In 5-fold cross-validation, how many times is the model trained?', options: ['1', '4', '5', '10'], answer: 2, hint: 'One round per fold.', explanation: 'Each fold is the test fold once, so the model is trained 5 times.' },
  { id: 'cross-validation-2', lessonId: 'cross-validation', type: 'explain', prompt: 'In your own words, why use cross-validation instead of one train-test split?', answer: 'One split can be lucky or unlucky. Cross-validation tests on every fold and averages the scores, giving a more reliable estimate.', keyPoints: [['lucky', 'unlucky', 'chance', 'depend', 'varies'], ['average', 'every', 'each fold', 'multiple', 'several', 'more reliable', 'reliable', 'stable']], hint: 'Could one split be lucky?', explanation: 'Averaging over folds reduces the effect of one unusual split.' },
  { id: 'cross-validation-3', lessonId: 'cross-validation', type: 'scenario', prompt: 'You tuned your model using cross-validation scores. How should you report the final performance?', options: ['Use the best cross-validation score', 'Evaluate once on a held-out test set that was never used for tuning', 'Use the training accuracy', 'Report nothing'], answer: 1, hint: 'Keep some data completely unseen.', explanation: 'Tuning on cross-validation means those scores are slightly optimistic, so a separate test set gives the honest final score.' },

  { id: 'overfitting-1', lessonId: 'overfitting', type: 'mcq', prompt: 'What is overfitting?', options: ['The model is too simple', 'The model memorises training data and does badly on new data', 'The data is too small to load', 'The model trains too fast'], answer: 1, hint: 'Good on training, bad on new data.', explanation: 'An overfitted model learns noise in the training data instead of the general pattern.' },
  { id: 'overfitting-2', lessonId: 'overfitting', type: 'short', prompt: 'What is the general name for techniques that discourage a model from becoming too complex?', answer: 'regularisation', accept: ['regularization'], hint: 'It starts with "regul".', explanation: 'Regularisation, like L1 or L2 penalties, keeps weights smaller and reduces overfitting.' },
  { id: 'overfitting-3', lessonId: 'overfitting', type: 'scenario', prompt: 'Training error is low but validation error is high and rising. What helps?', options: ['Use a simpler model or add regularisation', 'Train for much longer', 'Make the model more complex', 'Remove the validation set'], answer: 0, hint: 'The model is too flexible.', explanation: 'Simplifying the model or regularising reduces overfitting. More data can also help.' },
]

const byLesson = new Map<string, Question[]>()
for (const q of questions) byLesson.set(q.lessonId, [...(byLesson.get(q.lessonId) ?? []), q])

export function questionsForLesson(lessonId: string): Question[] {
  return byLesson.get(lessonId) ?? []
}

export function questionById(id: string): Question | undefined {
  return questions.find((q) => q.id === id)
}

export const TYPE_LABEL: Record<QuestionType, string> = {
  mcq: 'Multiple choice',
  scenario: 'Real-world scenario',
  short: 'Short answer',
  math: 'Maths problem',
  explain: 'Explain in your own words',
}
