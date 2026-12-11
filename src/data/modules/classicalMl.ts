import { resource } from '../resource'
import type { Module } from '../types'

const r = resource

/** Module 4. Classical methods for tables, before neural networks. */
export const classicalMl: Module = {
  id: 'classical-ml',
  number: 4,
  title: 'Classical Machine Learning',
  shortTitle: 'Classical ML',
  description: 'Predict a number or a category, find groups, and judge a model without fooling yourself.',
  status: 'available',
  prerequisiteIds: ['mathematics', 'data-analysis'],
  topics: [
    {
      id: 'ml-intro',
      title: 'Introduction to machine learning',
      summary: 'What a model is, and what it is not.',
      prerequisiteIds: [],
      lessons: [
        {
          id: 'ml-intro',
          title: 'What a model is actually doing',
          minutes: 20,
          objectives: [
            'Define a model as a function whose details were learned from examples',
            'Name the three ingredients: data, a question, and a way to check',
            'Say why a good score on the training rows is not the finish line',
          ],
          explanation: `
A model is a function. You give it inputs, it returns a guess. In ordinary programming you write the function yourself. In machine learning you choose the shape of the function (a line, a tree, a forest) and an algorithm sets the details from examples.

"Classical" machine learning means the methods that came before deep learning: linear models, trees, forests, support vector machines, clustering. They are still the right first tool when your data is a table of rows and columns. Deep learning earns its cost on images, audio, and huge text, which is a later module.

Every project in this module has three parts.

- Examples: the rows, already cleaned
- A question: a number to predict, a category to predict, or a structure to find
- A check: a score on rows the model did not train on

A model that recites the training rows has not learned the pattern. It has memorised. The rest of this module is a set of patterns, plus the habits that tell you whether the pattern will hold on new rows.
`,
          resources: [
            r(
              'ml-intro-video',
              'video',
              'A Gentle Introduction to Machine Learning',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=Gv9_4yMHFhI',
              'The big picture in one sitting: what machine learning is for, before any algorithm.',
              'beginner',
            ),
            r(
              'ml-intro-alt',
              'alternative',
              'Machine Learning Crash Course',
              'Google',
              'https://developers.google.com/machine-learning/crash-course',
              'Google’s free course overview. The modules are short and you can skip around once this introduction makes sense.',
              'beginner',
            ),
            r(
              'ml-intro-reading',
              'reading',
              'Getting started',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/getting_started.html',
              'The official first page: fit and predict, in a few lines. This is the library the later lessons use.',
              'beginner',
            ),
            r(
              'ml-intro-practice',
              'practical',
              'Intro to Machine Learning',
              'Kaggle Learn',
              'https://www.kaggle.com/learn/intro-to-machine-learning',
              'A free browser course that builds one model end to end. Do the first lessons alongside this module, not all in one night.',
              'beginner',
            ),
          ],
        },
      ],
    },
    {
      id: 'supervised-unsupervised',
      title: 'Supervised and unsupervised learning',
      summary: 'Learning with answers, and learning without them.',
      prerequisiteIds: ['ml-intro'],
      lessons: [
        {
          id: 'supervised',
          title: 'With labels and without them',
          minutes: 25,
          objectives: [
            'Tell supervised learning from unsupervised learning',
            'Tell regression from classification',
            'Pick which of the three fits a new question',
          ],
          explanation: `
Supervised learning means each training row comes with the answer, called the label. The model’s job is to predict that label on new rows. If the label is a number (a fare, a mark, a temperature), the task is regression. If the label is a category (pass or fail, spam or not), the task is classification.

Unsupervised learning means there is no label. You ask the algorithm to find structure: groups of similar rows, or a simpler set of directions in the data. You cannot score it by "how many labels did you get right", because there were no labels. You judge whether the structure is useful.

\`\`\`python
# Supervised: we know who passed.
supervised = [{"hours": 5, "passed": 1}, {"hours": 1, "passed": 0}]

# Unsupervised: same students, no pass column. We can only look for groups.
unsupervised = [{"hours": 5}, {"hours": 1}]
\`\`\`

A question can be asked either way, and the choice matters. "Which students look alike?" is unsupervised. "Will this student pass?" is supervised, and only honest if you have past students whose results you know. Do not throw away labels and cluster if what you actually needed was a prediction.
`,
          resources: [
            r(
              'sup-video',
              'video',
              'A Gentle Introduction to Machine Learning',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=Gv9_4yMHFhI',
              'Watch the part where supervised and unsupervised learning are split apart. It is the clearest short version of this lesson.',
              'beginner',
            ),
            r(
              'sup-alt',
              'alternative',
              'Choosing the right estimator',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/tutorial/machine_learning_map/index.html',
              'A one-page flowchart. Use it as a map of the module: regression, classification, and clustering are different paths.',
              'beginner',
            ),
            r(
              'sup-reading',
              'reading',
              'Supervised learning',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/supervised_learning.html',
              'The official list of supervised methods. Read the introductions, not every formula.',
              'intermediate',
            ),
            r(
              'sup-practice',
              'practical',
              'Classifier comparison',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/auto_examples/classification/plot_classifier_comparison.html',
              'One picture of several supervised classifiers on the same toy data. Notice how the boundary shape changes with the algorithm.',
              'intermediate',
            ),
          ],
        },
      ],
    },
    {
      id: 'linear-regression',
      title: 'Linear regression',
      summary: 'Predict a number with a weighted sum.',
      prerequisiteIds: ['supervised-unsupervised'],
      lessons: [
        {
          id: 'linear-regression',
          title: 'Fitting a line to predict a number',
          minutes: 30,
          objectives: [
            'Write a prediction as weight times feature, plus a bias',
            'Explain least squares as "make the squared misses small"',
            'Name one pattern a straight line cannot capture',
          ],
          explanation: `
Linear regression predicts a number with a straight relationship. One feature looks like \`guess = weight * x + bias\`. Many features look like the dot product from the vectors lesson, plus a bias. The bias is the guess when every feature is zero. The weight is how much the guess moves when that feature grows by 1.

Least squares picks the weights that make the squared errors small. Squaring treats a miss of 4 as much worse than two misses of 2, and it treats overshooting and undershooting the same. That is a choice, not a law. It is a good default and a bad fit when a few wild points should not dominate.

\`\`\`python
def predict(hours, weight, bias):
    return weight * hours + bias

# A guess we might start with: 40 points, plus 5 per study hour.
print(predict(4, weight=5, bias=40))  # 60
\`\`\`

Training replaces our guessed weight and bias with ones that fit the rows. If the true pattern bends (marks rise quickly, then flatten once someone is already well prepared), a straight line will systematically miss. Plot the errors against the feature. A curve in that plot means the straight line was the wrong shape, not that you need more decimal places.
`,
          resources: [
            r(
              'lin-video',
              'video',
              'Linear Regression, Clearly Explained',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=7ArmBVF2dCs',
              'Fitting the line, R-squared, and what the p-value is doing. The fitting part is the one to linger on.',
              'beginner',
            ),
            r(
              'lin-alt',
              'alternative',
              'Linear regression',
              'Google Machine Learning Crash Course',
              'https://developers.google.com/machine-learning/crash-course/linear-regression',
              'The same model in Google’s words: loss, gradient descent, and what the weight and bias mean.',
              'beginner',
              '80 min',
            ),
            r(
              'lin-reading',
              'reading',
              'Ordinary least squares',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/modules/linear_model.html',
              'The official LinearRegression page. Read the ordinary least squares section and the short example.',
              'intermediate',
            ),
            r(
              'lin-practice',
              'practical',
              'Linear regression programming exercise',
              'Google Machine Learning Crash Course',
              'https://developers.google.com/machine-learning/crash-course/linear-regression/programming-exercise',
              'Train a small linear model in Colab, in the browser. Change the learning rate and watch the loss.',
              'beginner',
            ),
          ],
        },
      ],
    },
    {
      id: 'logistic-regression',
      title: 'Logistic regression',
      summary: 'A line that outputs a probability, used for categories.',
      prerequisiteIds: ['linear-regression'],
      lessons: [
        {
          id: 'logistic-regression',
          title: 'Probabilities for yes-or-no questions',
          minutes: 30,
          objectives: [
            'Explain why a straight line is a poor way to output a probability',
            'Describe the S-shaped curve as a squash from any number into 0–1',
            'Turn a probability into a class with a threshold, and say what the threshold changes',
          ],
          explanation: `
Logistic regression is a classifier, despite the name. It answers questions like "will they pass?" The raw weighted sum can be any number, negative or huge. A probability cannot. Logistic regression runs that sum through an S-shaped function, the sigmoid, which squashes any number into a value between 0 and 1.

\`\`\`python
import math

def probability(score):
    return 1 / (1 + math.exp(-score))

print(round(probability(0), 2))    # 0.50, an even chance
print(round(probability(2.2), 2))  # about 0.90
\`\`\`

A threshold turns the probability into a class. At 0.5, anything more likely than not becomes "yes". If missing a real case is expensive (a student who needs help, a sick patient), you might lower the threshold so you flag more people, accepting more false alarms. The threshold is a decision. It is not part of the maths that fitted the curve.

The boundary between classes is still straight in the feature space, because the score inside the sigmoid is a weighted sum. If the classes wrap around each other, this model will struggle. That limitation is why later lessons exist. It is also why logistic regression is a good first classifier: you can explain it.
`,
          resources: [
            r(
              'log-video',
              'video',
              'Logistic Regression',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=yIYKR4sgzI8',
              'Why the curve is S-shaped, and how it is used to classify. The mice example is worth following slowly.',
              'beginner',
            ),
            r(
              'log-alt',
              'alternative',
              'Logistic regression',
              'Google Machine Learning Crash Course',
              'https://developers.google.com/machine-learning/crash-course/logistic-regression',
              'Google’s lesson: the sigmoid, log loss, and why regularisation shows up even on this simple model.',
              'beginner',
              '35 min',
            ),
            r(
              'log-reading',
              'reading',
              'Logistic regression',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/modules/linear_model.html#logistic-regression',
              'The official page. Notice the solver and the regularisation parameter; you will meet that idea again.',
              'intermediate',
            ),
            r(
              'log-practice',
              'practical',
              'Logistic regression on the iris dataset',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/auto_examples/linear_model/plot_iris_logistic.html',
              'A short official example that draws the decision boundary. Run it, then change nothing except the data in your head: which points are close to the line?',
              'intermediate',
            ),
          ],
        },
      ],
    },
    {
      id: 'decision-trees',
      title: 'Decision trees',
      summary: 'A sequence of yes-or-no questions.',
      prerequisiteIds: ['logistic-regression'],
      lessons: [
        {
          id: 'decision-trees',
          title: 'Predicting with yes-or-no questions',
          minutes: 25,
          objectives: [
            'Read a small tree as a set of questions and answers',
            'Explain a leaf as the prediction for the rows that arrived there',
            'Say why a very deep tree can memorise the training rows',
          ],
          explanation: `
A decision tree predicts by asking questions. "Were study hours greater than 4?" If yes, ask another. If no, predict fail. Each question splits the rows. A leaf is a stopping point, and its prediction is whatever is most common there (for a category) or the average (for a number).

Trees are easy to explain to someone else, which matters. "Students with more than 4 study hours and more than 6 hours of sleep were predicted to pass" is a sentence a person can argue with. A pile of weights is harder to argue with.

The failure mode is a tree that keeps splitting until each leaf holds a single training row. It is perfect on those rows and brittle on new ones. That is overfitting, and a tree does it eagerly because every extra question can only make the training rows look cleaner.

You limit it on purpose: a maximum depth, or a minimum number of rows before a leaf is allowed. Those limits are hyperparameters, choices you make rather than numbers the algorithm fits. Cross-validation, a later lesson, is how you pick them without peeking at the test set.
`,
          resources: [
            r(
              'tree-video',
              'video',
              'Decision and Classification Trees, Clearly Explained',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=_L39rN6gz7Y',
              'How a tree splits, and why an unlimited tree is not automatically a better tree.',
              'beginner',
            ),
            r(
              'tree-alt',
              'alternative',
              'Classification Trees in Python from Start to Finish',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=q90UDEgYqeI',
              'The same idea carried into code, with a notebook you can follow after the cartoon explanation.',
              'intermediate',
            ),
            r(
              'tree-reading',
              'reading',
              'Decision trees',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/modules/tree.html',
              'The official guide, including the parameters that stop a tree from growing forever.',
              'intermediate',
            ),
            r(
              'tree-practice',
              'practical',
              'Plot the decision surface of a decision tree',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/auto_examples/tree/plot_iris_dtc.html',
              'An official example that draws the regions a tree claims. Compare a shallow tree with a deeper one.',
              'intermediate',
            ),
          ],
        },
      ],
    },
    {
      id: 'random-forests',
      title: 'Random forests',
      summary: 'Many trees, a vote, and less memorising.',
      prerequisiteIds: ['decision-trees'],
      lessons: [
        {
          id: 'random-forests',
          title: 'A vote across many trees',
          minutes: 25,
          objectives: [
            'Explain why one deep tree is unstable',
            'Describe the two kinds of randomness in a forest',
            'Say what you give up when you move from one tree to a forest',
          ],
          explanation: `
One deep tree changes its mind when a few training rows change. A random forest grows many trees and lets them vote (for a class) or average (for a number). The vote is steadier than any single tree.

Each tree is trained on a bootstrap sample: a random draw of rows, with replacement, so some rows repeat and some are left out. At each split, the tree may only look at a random subset of the columns. Those two lotteries make the trees disagree. Disagreement is the point. If every tree were identical, voting would not help.

You give up a simple story. A forest is harder to explain than one tree. When a decision must be audited in plain language, a shallow tree can be the better model even if the forest scores higher. When you mainly need a reliable prediction on a table, the forest is often the first strong model to try.

The left-out rows, called out-of-bag rows, give a rough score without a separate validation set. It is a useful estimate. It is not a substitute for a final test set you truly never trained on.
`,
          resources: [
            r(
              'rf-video',
              'video',
              'Random Forests Part 1: Building, Using and Evaluating',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=J4Wdy0Wc_xQ',
              'Bootstrap samples, random columns, voting, and the out-of-bag score. This is the video to watch for this lesson.',
              'beginner',
            ),
            r(
              'rf-alt',
              'alternative',
              'Decision and Classification Trees, Clearly Explained',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=_L39rN6gz7Y',
              'Rewatch the tree video first if the forest video feels like it skipped a step. A forest is only as clear as the tree inside it.',
              'beginner',
            ),
            r(
              'rf-reading',
              'reading',
              'Random forests',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/modules/ensemble.html#random-forests',
              'The official parameters. n_estimators is how many trees. max_depth still matters inside each one.',
              'intermediate',
            ),
            r(
              'rf-practice',
              'practical',
              'Plot the decision surfaces of ensembles of trees',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/auto_examples/ensemble/plot_forest_iris.html',
              'An official example comparing a forest with other tree ensembles on the iris data. Notice the smoother regions.',
              'intermediate',
            ),
          ],
        },
      ],
    },
    {
      id: 'svm',
      title: 'Support vector machines',
      summary: 'A boundary with the widest comfortable gap.',
      prerequisiteIds: ['random-forests'],
      lessons: [
        {
          id: 'svm',
          title: 'Margins and support vectors',
          minutes: 30,
          objectives: [
            'Describe the margin as the gap between the boundary and the nearest points',
            'Say which points actually decide the boundary',
            'Explain, in words, what a kernel is for',
          ],
          explanation: `
A support vector machine (SVM) for classification looks for a boundary that separates the classes with the widest possible gap. That gap is the margin. The points that touch the margin are the support vectors. Move one of them, and the boundary can move. Points sitting far away, safely inside their class, do not decide the line. The model is named after the points that do.

Why the widest gap, rather than any line that separates the classes? A line that squeezes past the nearest points has no room when a new point lands nearby. A wider margin is a bet that new points will look roughly like the old ones.

When a straight line cannot separate the classes, a kernel lets the SVM behave as if it had extra features, without you writing those features out. A common choice is the RBF kernel, which can draw a curved boundary. The cost is that the result is harder to explain, and training gets slow when the table is huge.

SVMs were a default strong model for smaller datasets for years. On a large table, a forest is often easier and fast enough. Learn the margin idea anyway. "Be as far as you can from the nearest mistakes" shows up in other algorithms too.
`,
          resources: [
            r(
              'svm-video',
              'video',
              'Support Vector Machines Part 1: Main Ideas',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=efR1C6CvhmE',
              'The margin and the support vectors, drawn rather than derived. Part 1 is enough for this lesson.',
              'intermediate',
            ),
            r(
              'svm-alt',
              'alternative',
              'Support Vector Machines in Python from Start to Finish',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=8A7L0GsBiLQ',
              'A code-first second explanation, after the pictures. Useful if the geometry did not stick.',
              'intermediate',
            ),
            r(
              'svm-reading',
              'reading',
              'Support vector machines',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/modules/svm.html',
              'The official guide. Read the classification section and the note on scaling your features first.',
              'intermediate',
            ),
            r(
              'svm-practice',
              'practical',
              'Plot different SVM classifiers in the iris dataset',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/auto_examples/svm/plot_iris_svc.html',
              'An official example of linear and RBF kernels on the same data. Compare the boundaries.',
              'intermediate',
            ),
          ],
        },
      ],
    },
    {
      id: 'kmeans',
      title: 'k-means clustering',
      summary: 'Group rows around centres you did not label in advance.',
      prerequisiteIds: ['svm'],
      lessons: [
        {
          id: 'kmeans',
          title: 'Grouping points around centres',
          minutes: 25,
          objectives: [
            'Run through one round of assign-then-update in words',
            'Explain why you have to choose k',
            'Name one shape of cluster that k-means handles badly',
          ],
          explanation: `
k-means is unsupervised. You do not tell it the groups. You tell it how many groups, k, and it places k centres.

Repeat two steps. Assign each point to the nearest centre. Move each centre to the average of the points that chose it. Stop when the centres barely move. The result is a label for every row, invented by the algorithm, not read from a column.

\`\`\`python
from sklearn.cluster import KMeans

points = [[1, 2], [1.2, 1.8], [5, 6], [5.2, 5.8]]
model = KMeans(n_clusters=2, n_init=10, random_state=0)
model.fit(points)
print(model.labels_)
\`\`\`

\`n_init=10\` tries 10 different starting centres and keeps the best, because a bad start can stick. \`random_state\` makes that lottery repeatable.

k-means looks for blobs of similar size. A long curved cluster, or two groups where one is much larger, can be cut badly. And k is your choice. Trying several values and looking at the groups is part of the work, not a failure to know the formula. There is no true k hiding in the maths unless you already know the groups, in which case you might have wanted a classifier instead.
`,
          resources: [
            r(
              'km-video',
              'video',
              'K-means clustering',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=4b5d3muPQmA',
              'The assign-and-update loop, drawn step by step, including why the starting centres matter.',
              'beginner',
            ),
            r(
              'km-alt',
              'alternative',
              'Unsupervised learning',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/unsupervised_learning.html',
              'Where clustering sits among the other methods that do not use labels. Read the clustering paragraphs.',
              'intermediate',
            ),
            r(
              'km-reading',
              'reading',
              'K-means',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/modules/clustering.html#k-means',
              'The official details: what is minimised, and the assumptions the pictures in the video were hinting at.',
              'intermediate',
            ),
            r(
              'km-practice',
              'practical',
              'K-means clustering on the iris dataset',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/auto_examples/cluster/plot_cluster_iris.html',
              'An official example. The iris labels are hidden from the algorithm. Compare the groups it finds with the real species afterwards.',
              'intermediate',
            ),
          ],
        },
      ],
    },
    {
      id: 'evaluation',
      title: 'Model evaluation',
      summary: 'Scores that survive an unbalanced dataset.',
      prerequisiteIds: ['kmeans'],
      lessons: [
        {
          id: 'evaluation',
          title: 'Accuracy is not enough',
          minutes: 30,
          objectives: [
            'Show a case where accuracy is high and the model is useless',
            'Fill a confusion matrix in words: true positive, false positive, false negative, true negative',
            'Choose precision or recall based on which mistake is costlier',
          ],
          explanation: `
Accuracy is the fraction of rows you got right. It is the right headline when the classes are balanced and every mistake costs about the same. It is a trap when they are not. If 99 of 100 messages are not spam, a model that says "not spam" every time is 99% accurate and never catches spam.

A confusion matrix counts the four outcomes. For "spam" as the positive class: true positive (spam caught), false positive (a real message flagged), true negative (a real message left alone), false negative (spam missed).

Precision asks: of the rows you flagged, how many were actually positive? Recall asks: of the real positives, how many did you catch? Raising the threshold usually raises precision and lowers recall. You are choosing which mistake you would rather make.

\`\`\`python
# 100 messages, 1 of them spam. Predict "not spam" every time.
accuracy = 99 / 100
recall_on_spam = 0 / 1  # the only spam was missed
print(accuracy, recall_on_spam)
\`\`\`

Pick the metric before you train, from the cost of the mistake, not from whichever number looks kindest after you have seen the scores.
`,
          resources: [
            r(
              'eval-video',
              'video',
              'The Confusion Matrix',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=Kdsp6soqA7o',
              'The four counts, slowly, which is the foundation for every metric in this lesson.',
              'beginner',
            ),
            r(
              'eval-alt',
              'alternative',
              'Classification',
              'Google Machine Learning Crash Course',
              'https://developers.google.com/machine-learning/crash-course/classification',
              'Accuracy, precision, recall, and ROC curves, in Google’s lesson. A second explanation after the matrix.',
              'beginner',
            ),
            r(
              'eval-reading',
              'reading',
              'Model evaluation',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/modules/model_evaluation.html',
              'The official catalogue of metrics. Use it to look up a definition, not to read straight through.',
              'intermediate',
            ),
            r(
              'eval-practice',
              'practical',
              'Confusion matrix',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/auto_examples/model_selection/plot_confusion_matrix.html',
              'An official example that draws the matrix. Read the off-diagonal cells. Those are the mistakes.',
              'intermediate',
            ),
          ],
        },
      ],
    },
    {
      id: 'cross-validation',
      title: 'Cross-validation',
      summary: 'A steadier score than one lucky split.',
      prerequisiteIds: ['evaluation'],
      lessons: [
        {
          id: 'cross-validation',
          title: 'More than one train-and-test split',
          minutes: 25,
          objectives: [
            'Explain why one split can flatter a model',
            'Describe k-fold cross-validation as rotating the held-out part',
            'Say when shuffling rows would be a mistake',
          ],
          explanation: `
A single split into train and test can be kind or cruel by luck. A model might look strong because the hard rows happened to land in training. Cross-validation repeats the experiment.

In k-fold cross-validation you cut the data into k parts. Train on all but one part, score on the leftover, then rotate so each part is the leftover once. The result is k scores. Report the average and how much they vary. A high average with wild variation is not the same news as a high average that barely moves.

Five or ten folds is the usual choice. More folds means more training runs. On a phone-sized project that is fine. On a huge table it is a cost.

Do not shuffle rows when the order is the point. Tomorrow’s weather is not a random draw from last year, and a random split will train on "the future" and test on "the past". Time series need a split that respects time. The same caution applies to several rows from the same person: if their rows appear on both sides of the split, you have partly memorised that person.

Use cross-validation to choose models and hyperparameters. Keep one final test set out of that loop for the number you will actually quote.
`,
          resources: [
            r(
              'cv-video',
              'video',
              'Cross Validation',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=fSytzGwwBVw',
              'Why one split is noisy, and how the folds rotate. This is the video that matches the lesson.',
              'beginner',
            ),
            r(
              'cv-alt',
              'alternative',
              'Visualizing cross-validation behavior',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/auto_examples/model_selection/plot_cv_indices.html',
              'Pictures of which rows land in train and test for several splitting strategies. Look at the time-series one.',
              'intermediate',
            ),
            r(
              'cv-reading',
              'reading',
              'Cross-validation',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/modules/cross_validation.html',
              'The official guide to cross_val_score and the splitters. Read the section on what they return.',
              'intermediate',
            ),
            r(
              'cv-practice',
              'practical',
              'Intermediate Machine Learning',
              'Kaggle Learn',
              'https://www.kaggle.com/learn/intermediate-machine-learning',
              'Free browser lessons that use cross-validation while you compare models. Do the validation lessons, not only the missing-value ones.',
              'intermediate',
            ),
          ],
        },
      ],
    },
    {
      id: 'overfitting',
      title: 'Overfitting and regularisation',
      summary: 'Memorising noise, and a penalty that asks the model to stay simpler.',
      prerequisiteIds: ['cross-validation'],
      lessons: [
        {
          id: 'overfitting',
          title: 'When a model memorises, and how to hold it back',
          minutes: 30,
          objectives: [
            'Define overfitting and underfitting with training error and test error',
            'Explain a regularisation penalty as a cost for huge weights',
            'Choose the penalty strength with validation, not with the test set',
          ],
          explanation: `
Underfitting means the model is too simple to capture the pattern. Training error and test error are both poor. Overfitting means the model has fitted the noise in the training rows. Training error looks wonderful. Error on new rows is worse. The gap between those two errors is the clue.

A deeper tree, more features, or a more flexible kernel all move you toward overfitting. A shallower tree or fewer features move you back. Regularisation is another way to move back, without deleting features by hand.

Ridge regression (L2) adds a penalty for large weights to the loss. The model is asked to fit the data and to keep weights small. Small weights make a smoother, less dramatic function. The strength of the penalty is a hyperparameter. Too strong and you underfit: the weights shrink toward zero and the model ignores the data. Too weak and you are back to ordinary least squares.

Pick that strength with cross-validation. If you try twenty strengths and keep the one that looks best on the test set, the test set has become part of training. Quote a test number only after the choice is locked.

Regularisation does not fix bad data, leakage, or the wrong question. It only discourages a flexible model from using its flexibility to memorise.
`,
          resources: [
            r(
              'overfit-video',
              'video',
              'Bias and Variance',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=EuBBz3bI-aA',
              'The clearest account of underfitting and overfitting, under their other names: bias and variance.',
              'beginner',
            ),
            r(
              'overfit-alt',
              'alternative',
              'Ridge (L2) Regression',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=Q81RR3yKn30',
              'What the penalty actually does to the weights. Watch this after the bias-and-variance video.',
              'intermediate',
            ),
            r(
              'overfit-reading',
              'reading',
              'Overfitting',
              'Google Machine Learning Crash Course',
              'https://developers.google.com/machine-learning/crash-course/overfitting',
              'Google’s lesson on spotting overfitting and on regularisation, with short checks.',
              'beginner',
            ),
            r(
              'overfit-practice',
              'practical',
              'Plot ridge coefficients as a function of the regularization',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/auto_examples/linear_model/plot_ridge_path.html',
              'An official plot of weights shrinking as the penalty grows. That picture is the whole lesson.',
              'intermediate',
            ),
          ],
        },
      ],
    },
  ],
}
