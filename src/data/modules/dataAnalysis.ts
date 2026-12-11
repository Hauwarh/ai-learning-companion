import { resource } from '../resource'
import type { Module } from '../types'

const r = resource

/** Module 3. Working with a real table before any model. */
export const dataAnalysis: Module = {
  id: 'data-analysis',
  number: 3,
  title: 'Data Science and Analysis',
  shortTitle: 'Data Analysis',
  description: 'Clean a messy table, look at it properly, build useful columns, and prepare it for a model.',
  status: 'available',
  prerequisiteIds: ['programming'],
  topics: [
    {
      id: 'cleaning',
      title: 'Data cleaning',
      summary: 'Missing values, duplicates, and numbers that arrived as text.',
      prerequisiteIds: [],
      lessons: [
        {
          id: 'cleaning',
          title: 'Finding and fixing messy values',
          minutes: 30,
          objectives: [
            'List three ways a table is usually messy',
            'Count missing values before you drop or fill them',
            'Explain why "always delete missing rows" is not a rule',
          ],
          explanation: `
Real tables are messy. Values are missing, the same row appears twice, and a "number" is actually the text \`"1,200"\` or \`"n/a"\`. A model will happily train on that mess and give you a confident, wrong answer. Cleaning is deciding what the table should mean, then making it match.

Start by counting the problems. Do not drop rows until you know how many you would lose.

\`\`\`python
import pandas as pd

df = pd.DataFrame({
    "fare": ["200", "350", None, "350"],
    "minutes": [20, 35, 15, 35],
})
print(df.duplicated().sum())     # 1 repeated row
print(df["fare"].isna().sum())   # 1 missing fare
clean = df.drop_duplicates().copy()
clean["fare"] = pd.to_numeric(clean["fare"])
\`\`\`

\`to_numeric\` turns the text into numbers and turns a missing value into NaN, which pandas understands as "not a number".

When a value is missing you have choices. Dropping the row is simple and throws information away. Filling it (with the median, for example) keeps the row but invents a number. The right choice depends on why it is missing. If fares are missing only for cancelled trips, the missingness itself is a clue, and filling it with the average fare would hide that.

There is no universal cleaning script. There is a habit: look, count, decide, and write down what you did.
`,
          resources: [
            r(
              'clean-video',
              'video',
              'Data Analysis with Python (cleaning section)',
              'Santiago Basulto (freeCodeCamp)',
              'https://www.youtube.com/watch?v=r-uOLxNrNk8',
              'A full course. For this lesson, start at the data cleaning part, about 2 hours 47 minutes in.',
              'beginner',
              '4 hr 22 min',
            ),
            r(
              'clean-alt',
              'alternative',
              'Working with missing data',
              'pandas development team',
              'https://pandas.pydata.org/docs/user_guide/missing_data.html',
              'The official written guide to how pandas represents missing values and how to fill or drop them.',
              'intermediate',
            ),
            r(
              'clean-reading',
              'reading',
              '10 minutes to pandas (missing data section)',
              'pandas development team',
              'https://pandas.pydata.org/docs/user_guide/10min.html',
              'A short official reminder of dropna, fillna, and the other table operations around them.',
              'beginner',
            ),
            r(
              'clean-practice',
              'practical',
              'Data Cleaning',
              'Rachael Tatman (Kaggle)',
              'https://www.kaggle.com/learn/data-cleaning',
              'Browser exercises on missing values, dates, and inconsistent text. The course is free. Some older lessons warn that packages have aged; the ideas have not.',
              'beginner',
              '4 hours',
            ),
          ],
        },
      ],
    },
    {
      id: 'eda',
      title: 'Exploratory data analysis',
      summary: 'Questions first, then summaries and charts, before any model.',
      prerequisiteIds: ['cleaning'],
      lessons: [
        {
          id: 'eda',
          title: 'Look before you model',
          minutes: 25,
          objectives: [
            'Ask three questions of a new table before fitting anything',
            'Use shape, dtypes, and a numeric summary',
            'Treat a surprising chart as a question, not as a result to skip',
          ],
          explanation: `
Exploratory data analysis (EDA) means getting to know a table before you ask a model to explain it. The point is not a pile of charts. The point is questions: How many rows? What type is each column? What is a typical value? What is impossible, and is it in the data anyway?

A mark of 700 on a test scored out of 100 is a data error. A model will treat it as a real student. You only notice if you look.

\`\`\`python
print(df.shape)
print(df.dtypes)
print(df.describe())
\`\`\`

\`describe\` shows count, mean, and the smallest and largest values for numeric columns. Read the min and max first. They are where impossible values show up. Then look at one chart: a histogram if you care about shape, a scatter if you care about a relationship.

Correlation, a number from -1 to 1, says whether two numeric columns move together. It does not say that one causes the other. Hours of study and marks can rise together because both are caused by a third thing, such as a quieter term. EDA generates suspicions. It does not finish the argument.
`,
          resources: [
            r(
              'eda-video',
              'video',
              'Histograms, Clearly Explained',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=qBigTkBLU6g',
              'How to read the chart you should make first: the shape of one column.',
              'beginner',
            ),
            r(
              'eda-alt',
              'alternative',
              'Boxplots are Awesome',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=fHLhBnmwUM0',
              'A different summary picture: median, spread, and the points that sit far away.',
              'beginner',
            ),
            r(
              'eda-reading',
              'reading',
              'Essential basic functionality',
              'pandas development team',
              'https://pandas.pydata.org/docs/user_guide/basics.html',
              'The official page for describe, dtypes, and the other first-look tools. Search the page for "descriptive statistics".',
              'beginner',
            ),
            r(
              'eda-practice',
              'practical',
              'Learn Pandas (summary functions)',
              'Aleksey Bilogur (Kaggle)',
              'https://www.kaggle.com/learn/pandas',
              'Do lesson 3, Summary Functions and Maps. It is the hands-on version of describe and of looking at a column.',
              'beginner',
              '4 hours',
            ),
          ],
        },
      ],
    },
    {
      id: 'features',
      title: 'Feature engineering',
      summary: 'Build columns that make the pattern easier for a model to see.',
      prerequisiteIds: ['eda'],
      lessons: [
        {
          id: 'features',
          title: 'Making columns a model can use',
          minutes: 30,
          objectives: [
            'Define a feature as an input column',
            'Build one new column from columns you already have',
            'Explain one-hot encoding and when it leaks the answer',
          ],
          explanation: `
A feature is an input the model is allowed to use. Feature engineering means building columns that make the pattern easier to see. A raw timestamp is hard for a simple model. The hour of the day, or whether it was a weekend, is often what actually matters.

Keep the new column something you could have known before the outcome. If you include "final grade" as a feature for predicting whether someone passed, the model is cheating. That is leakage. It looks brilliant in training and fails on new students.

Categories need a translation. A column of subjects (\`"maths"\`, \`"english"\`) is not a number. One-hot encoding makes a 0/1 column per subject. A maths row gets 1 in the maths column and 0 in the others.

\`\`\`python
import pandas as pd

df = pd.DataFrame({"trips": [4, 10, 2], "minutes": [80, 150, 30]})
df["minutes_per_trip"] = df["minutes"] / df["trips"]
print(df["minutes_per_trip"].round(1).tolist())
\`\`\`

Divide only when the denominator cannot be zero. A ratio can be a better feature than the two raw numbers, because it already states the relationship you hope the model will find. It can also be noise. EDA is how you tell.
`,
          resources: [
            r(
              'feat-video',
              'video',
              'One-Hot, Label, Target and K-Fold Target Encoding',
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=589nCGeWG1w',
              'How to turn categories into numbers, and why some clever encodings quietly leak the answer.',
              'intermediate',
            ),
            r(
              'feat-alt',
              'alternative',
              'Categorical data',
              'Google Machine Learning Crash Course',
              'https://developers.google.com/machine-learning/crash-course/categorical-data',
              'Google’s lesson on representing categories, with short checks. A different voice from StatQuest.',
              'beginner',
            ),
            r(
              'feat-reading',
              'reading',
              'Preprocessing data',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/modules/preprocessing.html',
              'The official guide to encoding categories and scaling numbers. Read the encoding section with this lesson.',
              'intermediate',
            ),
            r(
              'feat-practice',
              'practical',
              'Feature Engineering',
              'Ryan Holbrook (Kaggle)',
              'https://www.kaggle.com/learn/feature-engineering',
              'Browser exercises on building features. The mutual-information lesson helps you see which columns carry signal.',
              'intermediate',
              '5 hours',
            ),
          ],
        },
      ],
    },
    {
      id: 'visualisation',
      title: 'Visualisation',
      summary: 'Pick the chart that matches the question.',
      prerequisiteIds: ['features'],
      lessons: [
        {
          id: 'visualisation',
          title: 'Choosing a chart that answers the question',
          minutes: 25,
          objectives: [
            'Match histogram, bar, and scatter to three different questions',
            'Write a title that states the pattern, not the chart type',
            'Say why a pie chart fails when there are many slices',
          ],
          explanation: `
You already know how to call a plotting library. This lesson is about the choice. Start from the question.

Use a histogram when you ask "how is this one column spread out?" Use a bar chart when you compare amounts across categories, such as average mark by subject. Use a scatter plot when you ask whether two numbers move together. A line chart is a scatter plot where the horizontal axis is ordered, usually time.

\`\`\`python
import seaborn as sns
import matplotlib.pyplot as plt

tips = sns.load_dataset("tips")
sns.scatterplot(data=tips, x="total_bill", y="tip")
plt.title("Larger bills tend to come with larger tips")
plt.show()
\`\`\`

Seaborn's \`tips\` table is a small example that ships with the library (Colab and Kaggle already have seaborn; the first call downloads that table). The title says what you see. If you cannot write that sentence, you do not know what the chart is for yet.

Pie charts hide the comparison once there are more than a few slices, because angles are hard to compare. A bar chart of the same numbers is easier to read on a phone. Decoration is not insight. One honest chart beats a dashboard of six.
`,
          resources: [
            r(
              'viz-video',
              'video',
              "Pearson's Correlation, Clearly Explained",
              'Josh Starmer (StatQuest)',
              'https://www.youtube.com/watch?v=xZ_z8KWkhXE',
              'How to read a relationship between two numbers, which is what a scatter plot is asking you to see.',
              'beginner',
            ),
            r(
              'viz-alt',
              'alternative',
              'An introduction to seaborn',
              'Michael Waskom and the seaborn developers',
              'https://seaborn.pydata.org/tutorial/introduction.html',
              'A written tour of the chart functions, organised by the kind of question each one answers.',
              'beginner',
            ),
            r(
              'viz-reading',
              'reading',
              'Overview of seaborn plotting functions',
              'Michael Waskom and the seaborn developers',
              'https://seaborn.pydata.org/tutorial/function_overview.html',
              'A map of which function to reach for. Useful when you know the question and not the function name.',
              'beginner',
            ),
            r(
              'viz-practice',
              'practical',
              'Data Visualization',
              'Alexis Cook (Kaggle)',
              'https://www.kaggle.com/learn/data-visualization',
              'Browser exercises: line charts, bars, scatters, and histograms in seaborn. Do the chart that matches each prompt, not the fanciest one.',
              'beginner',
              '4 hours',
            ),
          ],
        },
      ],
    },
    {
      id: 'preprocessing',
      title: 'Preprocessing',
      summary: 'Scale numbers, encode categories, and keep a fair test set.',
      prerequisiteIds: ['visualisation'],
      lessons: [
        {
          id: 'preprocessing',
          title: 'Scaling, encoding, and a fair split',
          minutes: 30,
          objectives: [
            'Explain why features on very different scales can distort a model',
            'Standardise using the training rows only',
            'Hold out a test set before you fit anything',
          ],
          explanation: `
Preprocessing is the last preparation before a model. It is not the same as feature engineering. Engineering invents columns. Preprocessing puts the columns you already have into the form the algorithm expects, and it protects a fair test.

Many algorithms compare distances or take steps whose size depends on the numbers. If age runs from 18 to 30 and income runs from 20,000 to 200,000, income will dominate just because its numbers are bigger. Standardising subtracts the mean and divides by the spread, so a typical column has mean 0 and spread 1. The column is still the same information. The units no longer bully the maths.

Fit that mean and spread on the training rows only. If you compute them on the whole table, the test rows have already influenced the transformation. The test is no longer unseen. The same rule applies to one-hot encoding's list of categories: learn it from the training data.

\`\`\`python
from sklearn.model_selection import train_test_split

X = [[1], [2], [3], [4], [5], [6]]
y = [2, 4, 5, 4, 6, 8]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=0
)
print(len(X_train), "train rows,", len(X_test), "test rows")
\`\`\`

\`random_state\` makes the split repeatable, so a bug is not confused with a lucky shuffle. You will reuse this split in the modelling module. Build it once, here, and do not refit your scaler on the test rows later.
`,
          resources: [
            r(
              'prep-video',
              'video',
              'Numerical data',
              'Google Machine Learning Crash Course',
              'https://developers.google.com/machine-learning/crash-course/numerical-data',
              'Short videos and text on scaling and transforming numbers. This is the primary walk-through for this lesson.',
              'beginner',
            ),
            r(
              'prep-alt',
              'alternative',
              'Categorical data',
              'Google Machine Learning Crash Course',
              'https://developers.google.com/machine-learning/crash-course/categorical-data',
              'The companion lesson on encoding categories, if the feature-engineering video went by too fast.',
              'beginner',
            ),
            r(
              'prep-reading',
              'reading',
              'Standardization',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/modules/preprocessing.html#standardization-or-mean-removal-and-variance-scaling',
              'The official explanation of StandardScaler, including the warning about fitting on the training data only.',
              'intermediate',
            ),
            r(
              'prep-practice',
              'practical',
              'Compare the effect of different scalers',
              'scikit-learn developers',
              'https://scikit-learn.org/stable/auto_examples/preprocessing/plot_all_scaling.html',
              'An official example that draws the same data under several scalers. Read the pictures, then run the script in Colab if you can.',
              'intermediate',
            ),
          ],
        },
      ],
    },
  ],
}
