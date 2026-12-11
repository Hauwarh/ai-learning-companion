import { resource } from '../resource'
import type { Module } from '../types'

const r = resource

/** Module 2. Intuition first, then a few lines of NumPy or plain Python. */
export const mathematics: Module = {
  id: 'mathematics',
  number: 2,
  title: 'Mathematics for Machine Learning',
  shortTitle: 'Mathematics',
  description: 'The maths behind the models, in plain words: vectors, change, chance, summaries, and how training walks downhill.',
  status: 'available',
  prerequisiteIds: ['programming'],
  topics: [
    {
      id: 'vectors',
      title: 'Vectors and matrices',
      summary: 'Lists of numbers, grids of numbers, and the dot product that makes a prediction.',
      prerequisiteIds: [],
      lessons: [
        {
          id: 'vectors',
          title: 'Vectors, matrices, and a dot product',
          minutes: 30,
          objectives: [
            'Describe a vector as an ordered list of features',
            'Describe a matrix as a stack of those rows',
            'Compute a dot product and say why a linear model uses one',
          ],
          explanation: `
A vector is an ordered list of numbers. Order matters: \`[2, 5]\` is not \`[5, 2]\`. In machine learning, one vector is often one example. The numbers are features: hours studied, hours slept, number of practice tests.

A matrix is a grid. Picture one row per example and one column per feature. A class of 30 students with 3 features is a matrix with shape \`(30, 3)\`.

The dot product multiplies matching pairs and adds them up. A simple predictor is a dot product plus a constant: each feature has a weight, and the weights say how much that feature pushes the guess up or down.

\`\`\`python
import numpy as np

features = np.array([2.0, 5.0])  # hours studied, hours slept
weights = np.array([3.0, 1.0])
guess = features @ weights  # 2*3 + 5*1 = 11
print(guess)
\`\`\`

\`@\` is NumPy's matrix multiply. For two vectors it is the dot product. Changing a weight changes how much that feature matters. That is the whole idea of a linear model. The training algorithm's job, later, is to choose the weights.

You do not need to memorise every identity in a linear algebra course before you continue. You do need this picture: data as a matrix, a prediction as a weighted sum.
`,
          resources: [
            r(
              'vectors-video',
              'video',
              'Vectors',
              'Grant Sanderson (3Blue1Brown)',
              'https://www.youtube.com/watch?v=fNk_zzaMoSs',
              'What a vector is, from three points of view, with pictures rather than a list of rules.',
              'beginner',
              '10 min',
            ),
            r(
              'vectors-alt',
              'alternative',
              'Linear transformations and matrices',
              'Grant Sanderson (3Blue1Brown)',
              'https://www.youtube.com/watch?v=kYB8IZa5AuE',
              'The other half of this lesson: a matrix as something that moves space, not just a grid of numbers.',
              'beginner',
            ),
            r(
              'vectors-reading',
              'reading',
              'Mathematics for Machine Learning',
              'Marc Peter Deisenroth, A. Aldo Faisal, and Cheng Soon Ong',
              'https://mml-book.github.io/',
              'A free university textbook. The site links a PDF. Chapter 2 is the linear algebra chapter to dip into, not to finish in one sitting.',
              'intermediate',
            ),
            r(
              'vectors-practice',
              'practical',
              'Linear algebra',
              'Khan Academy',
              'https://www.khanacademy.org/math/linear-algebra',
              'Free practice on vectors and matrices. Do the first unit until the exercises feel routine, then come back.',
              'beginner',
            ),
          ],
        },
      ],
    },
    {
      id: 'derivatives',
      title: 'Derivatives and gradients',
      summary: 'How a function changes when you nudge the input, in one dimension and in many.',
      prerequisiteIds: ['vectors'],
      lessons: [
        {
          id: 'derivatives',
          title: 'Slope, derivatives, and the gradient',
          minutes: 30,
          objectives: [
            'Explain a derivative as the slope of a tiny step',
            'Estimate a slope with a small nudge in Python',
            'Say what a gradient tells you when there are many inputs',
          ],
          explanation: `
A derivative answers: if I nudge the input a tiny bit, how does the output move? On a graph, that is the slope. A positive slope means the output rises as the input rises. A negative slope means it falls.

"Instantaneous" slope sounds odd, because change needs two moments. The derivative is the slope those two moments approach as the gap between them shrinks. You can feel this by using a small gap yourself.

\`\`\`python
def loss(w):
    return (w - 3) ** 2

w = 1.0
step = 0.001
slope = (loss(w + step) - loss(w)) / step
print(round(slope, 2))  # about -4
\`\`\`

The loss is a bowl whose bottom sits at \`w = 3\`. At \`w = 1\` the slope is about -4, so increasing \`w\` moves you downhill, toward the bottom. That sign is the useful part.

When the function has many inputs, there is one slope per input. The vector of those slopes is the gradient. It points uphill. Training usually walks the other way. The next optimisation lesson is that walk. This lesson is only the slope.
`,
          resources: [
            r(
              'deriv-video',
              'video',
              'The paradox of the derivative',
              'Grant Sanderson (3Blue1Brown)',
              'https://www.youtube.com/watch?v=9vKqVkMQHKk',
              'Why "instantaneous rate of change" is a subtle idea, and what a derivative actually measures.',
              'beginner',
            ),
            r(
              'deriv-alt',
              'alternative',
              'The essence of calculus',
              'Grant Sanderson (3Blue1Brown)',
              'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              'The chapter before the derivative video. Watch it if the slope idea still feels unmotivated.',
              'beginner',
            ),
            r(
              'deriv-reading',
              'reading',
              'Mathematics for Machine Learning (calculus chapters)',
              'Marc Peter Deisenroth, A. Aldo Faisal, and Cheng Soon Ong',
              'https://mml-book.github.io/',
              'The same free book as the vectors lesson. The opening chapters cover the calculus machine learning actually uses.',
              'intermediate',
            ),
            r(
              'deriv-practice',
              'practical',
              'Calculus 1',
              'Khan Academy',
              'https://www.khanacademy.org/math/calculus-1',
              'Practice derivatives from the definition and the basic rules. Stop when you can read a slope from a simple function.',
              'beginner',
            ),
          ],
        },
      ],
    },
    {
      id: 'probability',
      title: 'Probability',
      summary: 'A number between 0 and 1, and how that number is spread out.',
      prerequisiteIds: ['derivatives'],
      lessons: [
        {
          id: 'probability',
          title: 'Probability and distributions',
          minutes: 25,
          objectives: [
            'State a probability as a number from 0 to 1 and in words',
            'Explain what a distribution adds beyond a single probability',
            'Read a conditional probability as "given that we know something"',
          ],
          explanation: `
A probability is how sure we are, written as a number from 0 (it will not happen) to 1 (it will). 0.5 is an even chance. Models that classify often output a probability: "0.8 chance this student passes", not just "pass".

A distribution is the full picture of how the probability is spread. A fair coin has probability 0.5 on heads and 0.5 on tails. That pair is the distribution. A single number cannot say both.

Conditional probability is a probability after you learn something. The chance of passing, given that someone studied more than four hours, can be very different from the chance of passing overall. The word "given" is the whole idea. Notation \`P(pass | studied)\` is read "probability of pass given studied".

\`\`\`python
# 10 students. 4 studied long hours, and 3 of those 4 passed.
p_pass_given_studied = 3 / 4
print(p_pass_given_studied)  # 0.75
\`\`\`

The denominator is the group you are now looking at (the 4 who studied), not the whole class. Using the wrong denominator is the usual mistake. Later, a confusion matrix is full of these "given" questions: given that we predicted pass, how often were we right?
`,
          resources: [
            r(
              'prob-video',
              'video',
              'The Main Ideas behind Probability Distributions',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=oI3hZJqXJuc',
              'A short, plain-language picture of what a distribution is. No calculus required.',
              'beginner',
            ),
            r(
              'prob-alt',
              'alternative',
              'Basic Probability',
              'Daniel Kunin (Seeing Theory)',
              'https://seeing-theory.brown.edu/basic-probability/index.html',
              'Interactive pictures from a Brown University project. Drag the examples and watch the probability change.',
              'beginner',
            ),
            r(
              'prob-reading',
              'reading',
              'Probability',
              'Khan Academy',
              'https://www.khanacademy.org/math/statistics-probability/probability-library',
              'Written lessons on basic probability and conditional probability, at a school pace.',
              'beginner',
            ),
            r(
              'prob-practice',
              'practical',
              'Basic theoretical probability',
              'Khan Academy',
              'https://www.khanacademy.org/math/statistics-probability/probability-library/basic-theoretical-probability',
              'Short exercises. Do them until "out of" and "given" stop getting mixed up.',
              'beginner',
            ),
          ],
        },
      ],
    },
    {
      id: 'statistics',
      title: 'Statistics',
      summary: 'Typical value, spread, and the normal curve you will see in every textbook.',
      prerequisiteIds: ['probability'],
      lessons: [
        {
          id: 'statistics',
          title: 'Mean, spread, and the normal curve',
          minutes: 25,
          objectives: [
            'Compute a mean and explain what a standard deviation adds',
            'Give two datasets with the same mean and different spread',
            'Treat the normal curve as a common shape, not a law',
          ],
          explanation: `
The mean is the usual average: add the numbers, divide by how many there are. It says where the middle of the pile sits, and it says nothing about whether the numbers agree with each other.

Spread answers that. The variance averages the squared distance from the mean. The standard deviation is the square root of the variance, so it is back in the original units (marks, naira, hours). A large standard deviation means the values are scattered. Two classes can both average 70 and still be completely different: one bunched around 70, one split between 40 and 100.

\`\`\`python
import numpy as np

scores = np.array([55, 70, 70, 85])
print(scores.mean())        # 70
print(scores.std(ddof=1))   # sample standard deviation, larger when scores scatter
\`\`\`

\`ddof=1\` divides by one less than the count. That is the usual sample standard deviation, the one you want when these scores are a sample of a larger group. NumPy's default divides by the count instead. The difference matters more in small samples. For a first reading, remember: mean is location, standard deviation is spread.

The normal distribution is a specific bell shape. A lot of textbook maths assumes it. Real data often is not normal. Look at a histogram before you assume the bell.
`,
          resources: [
            r(
              'stats-video',
              'video',
              'Calculating the Mean, Variance and Standard Deviation',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=SzZ6GpcfoQY',
              'Walks through the three numbers by hand, including why the sample version divides by n-1.',
              'beginner',
            ),
            r(
              'stats-alt',
              'alternative',
              'The Normal Distribution, Clearly Explained',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=rzFX5NWojp0',
              'What the bell curve is actually claiming, after you know the mean and the standard deviation.',
              'beginner',
            ),
            r(
              'stats-reading',
              'reading',
              'Summarizing quantitative data',
              'Khan Academy',
              'https://www.khanacademy.org/math/statistics-probability/summarizing-quantitative-data',
              'Written lessons on mean, median, and spread, with pictures of distributions.',
              'beginner',
            ),
            r(
              'stats-practice',
              'practical',
              'Probability Distributions',
              'Daniel Kunin (Seeing Theory)',
              'https://seeing-theory.brown.edu/probability-distributions/index.html',
              'Interactive distributions. Move the mean and the spread and watch the curve, instead of only calculating.',
              'beginner',
            ),
          ],
        },
      ],
    },
    {
      id: 'optimisation',
      title: 'Optimisation basics',
      summary: 'Training as walking downhill on a loss, one step at a time.',
      prerequisiteIds: ['statistics'],
      lessons: [
        {
          id: 'optimisation',
          title: 'Loss and gradient descent',
          minutes: 30,
          objectives: [
            'Describe training as making a loss smaller',
            'Take one gradient-descent step and say which way it moved',
            'Explain what a learning rate that is too large or too small does',
          ],
          explanation: `
Training a model means choosing parameters (the weights) that make the mistakes small. The loss is a single number that measures those mistakes. Squared error is a common loss: big misses count a lot.

Gradient descent is a way to shrink the loss when you cannot see the best weights directly. Look at the gradient (which way is uphill). Step the opposite way. Repeat.

\`\`\`python
def loss(w):
    return (w - 3) ** 2

w = 0.0
learning_rate = 0.1
for _ in range(20):
    slope = 2 * (w - 3)  # derivative of (w - 3)^2
    w = w - learning_rate * slope
print(round(w, 2))  # close to 3, where the loss is zero
\`\`\`

The learning rate is the step size. Too small and you need a huge number of steps. Too large and you jump over the bottom and the loss can grow. Choosing it is a practical skill, not a formula you memorise once.

This is the same idea deep learning uses on enormous models. The loss is more complicated and there are millions of weights, but each step is still "nudge downhill".
`,
          resources: [
            r(
              'opt-video',
              'video',
              'Gradient Descent, Step-by-Step',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=sDv4f4s2SB8',
              'One worked example of gradient descent, slowly enough to follow on a phone.',
              'beginner',
            ),
            r(
              'opt-alt',
              'alternative',
              'Gradient descent, how neural networks learn',
              'Grant Sanderson (3Blue1Brown)',
              'https://www.youtube.com/watch?v=IHZwWFHWa-w',
              'The same idea from a visual angle, tied to a loss surface. You can ignore the network details for now.',
              'intermediate',
              '21 min',
            ),
            r(
              'opt-reading',
              'reading',
              'Linear regression',
              'Google Machine Learning Crash Course',
              'https://developers.google.com/machine-learning/crash-course/linear-regression',
              'Google’s free lesson on loss and gradient descent, with short checks along the way.',
              'beginner',
              '80 min',
            ),
            r(
              'opt-practice',
              'practical',
              'Linear regression programming exercise',
              'Google Machine Learning Crash Course',
              'https://developers.google.com/machine-learning/crash-course/linear-regression/programming-exercise',
              'A Colab notebook in the browser. You train a tiny model and can see what the learning rate does.',
              'beginner',
            ),
          ],
        },
      ],
    },
  ],
}
