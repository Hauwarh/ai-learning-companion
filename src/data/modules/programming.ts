import { resource } from '../resource'
import type { Module } from '../types'

const r = resource

/** Module 1. Hauwa already writes Python, so this is a refresh aimed at data work. */
export const programming: Module = {
  id: 'programming',
  number: 1,
  title: 'Programming Foundations',
  shortTitle: 'Programming',
  description: 'A Python refresh, then the tools you will use on every later project: NumPy, pandas, charts, Git, and APIs.',
  status: 'available',
  prerequisiteIds: [],
  topics: [
    {
      id: 'python-refresh',
      title: 'Python refresh',
      summary: 'Functions, loops, and comprehensions, aimed at the code that shows up in data work.',
      prerequisiteIds: [],
      lessons: [
        {
          id: 'py-refresh',
          title: 'Python for data work',
          minutes: 25,
          objectives: [
            'Write a small function that transforms a list of numbers',
            'Use an f-string and a comprehension without looking them up',
            'Say what a snippet returns before you run it',
          ],
          explanation: `
You already write Python. Machine learning code rarely invents a new kind of program. It is functions, lists, and dictionaries, applied to tables of data. This lesson is a refresh of the pieces you will type every week.

A function packages a step you want to repeat. Give it a clear name and a return value. Printing is for you; returning is for the next step in the program.

A comprehension is a short loop that builds a new list. Read it as "new list, item by item". It does not change the original list.

\`\`\`python
def with_tax(prices, rate):
    return [round(price * (1 + rate), 2) for price in prices]

fares = [200, 350, 500]  # naira
print(with_tax(fares, 0.075))
print(f"{len(fares)} fares, first one is {fares[0]}")
\`\`\`

Before you run code, say what you expect. Here the list should be three slightly larger numbers, and the original \`fares\` list should be unchanged. That habit catches more bugs than memorising syntax.

If a line is unfamiliar later, use \`help(len)\` or the official tutorial. You do not need to finish a 4 hour course before Module 2. Skim what you already know, and slow down on functions and comprehensions.
`,
          resources: [
            r(
              'py-refresh-video',
              'video',
              'Python for Beginners – Full Course',
              'Beau Carnes (freeCodeCamp)',
              'https://www.youtube.com/watch?v=eWRfhZUzrAc',
              'A full beginner course. If you already write Python, skip setup and watch functions, lists, and comprehensions.',
              'beginner',
              '4 hr 40 min',
            ),
            r(
              'py-refresh-alt',
              'alternative',
              'The Python Handbook',
              'Flavio Copes (freeCodeCamp)',
              'https://www.freecodecamp.org/news/the-python-handbook/',
              'A written tour of the same ideas, useful when a video is hard to watch on a small screen.',
              'beginner',
            ),
            r(
              'py-refresh-reading',
              'reading',
              'The Python Tutorial',
              'Python Software Foundation',
              'https://docs.python.org/3/tutorial/index.html',
              'The official language tutorial. Chapters 3 to 5 cover the control flow and data structures you just used.',
              'beginner',
            ),
            r(
              'py-refresh-practice',
              'practical',
              'Learn Python',
              'Colin Morris (Kaggle)',
              'https://www.kaggle.com/learn/python',
              'Short browser exercises on functions, lists, and comprehensions. No install. Do lessons 2, 4, and 5.',
              'beginner',
              '5 hours',
            ),
          ],
        },
      ],
    },
    {
      id: 'oop',
      title: 'Object-oriented programming',
      summary: 'Classes hold both data and the actions that belong with that data.',
      prerequisiteIds: ['python-refresh'],
      lessons: [
        {
          id: 'oop',
          title: 'Classes, objects, and why libraries use them',
          minutes: 25,
          objectives: [
            'Explain the difference between a class and an object',
            'Store data on an object and read it back after a method runs',
            'Recognise this pattern in a library that "fits" a model',
          ],
          explanation: `
A class is a blueprint. An object is one thing built from that blueprint. The blueprint says what data each object keeps and what it can do. Two objects of the same class do not share that data.

Libraries such as scikit-learn use this idea. A model object is empty at first. After you call \`fit\`, it remembers what it learned (the weights, the split points) on itself. Predicting later uses that memory. A loose function could not remember anything between calls unless you passed the memory around yourself.

\`\`\`python
class FareLog:
    def __init__(self):
        self.trips = []

    def add(self, naira):
        self.trips.append(naira)

    def total(self):
        return sum(self.trips)

log = FareLog()
log.add(200)
log.add(450)
print(log.total())  # 650, remembered on this object
\`\`\`

\`__init__\` runs when the object is created. \`self\` is that object. You do not need deep inheritance for machine learning. You do need to be comfortable reading \`model.fit(X, y)\` and knowing the result lives on \`model\`.
`,
          resources: [
            r(
              'oop-video',
              'video',
              'Python OOP Tutorial 1: Classes and Instances',
              'Corey Schafer',
              'https://www.youtube.com/watch?v=ZDa-Z5JzLYM',
              'A clear first video on classes and instances. Watch this one before the rest of his OOP series.',
              'beginner',
            ),
            r(
              'oop-alt',
              'alternative',
              'Python Classes and Objects',
              'W3Schools',
              'https://www.w3schools.com/python/python_classes.asp',
              'A short written explanation with a "Try it Yourself" editor if you would rather read than watch.',
              'beginner',
            ),
            r(
              'oop-reading',
              'reading',
              'Classes',
              'Python Software Foundation',
              'https://docs.python.org/3/tutorial/classes.html',
              'The official chapter on classes, scopes, and inheritance. Use it as the reference when a detail is fuzzy.',
              'intermediate',
            ),
            r(
              'oop-practice',
              'practical',
              'Scientific Computing with Python',
              'freeCodeCamp',
              'https://www.freecodecamp.org/learn/scientific-computing-with-python',
              'Free exercises in the browser. The object-oriented section asks you to write small classes and methods.',
              'intermediate',
            ),
          ],
        },
      ],
    },
    {
      id: 'data-structures',
      title: 'Data structures',
      summary: 'Lists, dictionaries, tuples, and sets, and which one fits a row of data.',
      prerequisiteIds: ['oop'],
      lessons: [
        {
          id: 'data-structures',
          title: 'Lists, dictionaries, and choosing a structure',
          minutes: 25,
          objectives: [
            'Pick a list, dict, tuple, or set for a small problem and say why',
            'Represent one row of a table as a dictionary',
            'Look up a value by key instead of scanning a list',
          ],
          explanation: `
The structure you choose decides what is easy. A list keeps order and allows duplicates: a column of scores, a queue of tasks. A dictionary maps a key to a value: one row of a table, where \`"name"\` leads to a person. A set keeps unique items and answers "have I seen this?" quickly. A tuple is like a list you promise not to change, often used for a pair such as a coordinate.

A tiny dataset is a list of dictionaries. Each dictionary is one row. That is the idea of a table, before pandas gives you a faster version.

\`\`\`python
rows = [
    {"name": "Ada", "hours": 4, "passed": True},
    {"name": "Chidi", "hours": 1, "passed": False},
]
by_name = {row["name"]: row for row in rows}
print(by_name["Ada"]["hours"])  # 4, without scanning the list
\`\`\`

If you need order and you will loop over everything, use a list. If you need to jump to one item by a label, use a dictionary. Building the dictionary above is one pass. Looking up a name afterwards does not walk the whole list.
`,
          resources: [
            r(
              'ds-video',
              'video',
              'Lists, Tuples, and Sets',
              'Corey Schafer',
              'https://www.youtube.com/watch?v=W8KRzm-HUcc',
              'Shows how lists, tuples, and sets differ, with the operations you will actually use.',
              'beginner',
            ),
            r(
              'ds-alt',
              'alternative',
              'Dictionaries: Working with Key-Value Pairs',
              'Corey Schafer',
              'https://www.youtube.com/watch?v=daefaLgNkw0',
              'A follow-up that focuses on dictionaries, which is how a row of data is usually stored.',
              'beginner',
            ),
            r(
              'ds-reading',
              'reading',
              'Data Structures',
              'Python Software Foundation',
              'https://docs.python.org/3/tutorial/datastructures.html',
              'The official reference for list methods, dicts, sets, and comprehensions.',
              'beginner',
            ),
            r(
              'ds-practice',
              'practical',
              'Python Lists',
              'W3Schools',
              'https://www.w3schools.com/python/python_lists.asp',
              'Short examples with a "Try it Yourself" button. Change the list and predict the result before you run it.',
              'beginner',
            ),
          ],
        },
      ],
    },
    {
      id: 'numpy',
      title: 'NumPy',
      summary: 'Arrays and doing the same arithmetic to every number at once.',
      prerequisiteIds: ['data-structures'],
      lessons: [
        {
          id: 'numpy',
          title: 'NumPy arrays and vectorised operations',
          minutes: 30,
          objectives: [
            'Explain how a NumPy array differs from a Python list',
            'Add and multiply whole arrays without writing a loop',
            'Read the shape of an array and say what it means',
          ],
          explanation: `
A Python list can hold anything: numbers, strings, other lists. That freedom makes it slow and awkward for maths on thousands of values. A NumPy array holds one type, usually numbers, in a tight block of memory. Operations then apply to every element.

That style is called vectorisation. You write the maths as if the array were one number. NumPy does the loop in fast code underneath.

\`\`\`python
import numpy as np

prices = np.array([1200, 950, 1100])
with_tax = prices * 1.075
print(with_tax)
print(prices.shape)  # (3,) one axis, three values
\`\`\`

\`shape\` tells you the axes. \`(3,)\` is a vector of length 3. \`(2, 3)\` is a matrix with 2 rows and 3 columns. Most machine learning data is one of those two. Later, a table of examples becomes a 2D array: one row per example, one column per feature.

You do not need every NumPy function. Creating arrays, reading \`shape\`, and doing arithmetic on the whole array will carry you through the maths module.
`,
          resources: [
            r(
              'numpy-video',
              'video',
              'Complete Python NumPy Tutorial',
              'Keith Galli',
              'https://www.youtube.com/watch?v=GB9ByFAIAH4',
              'Creating arrays, indexing, and the maths you will use. Pause and retype the examples.',
              'beginner',
            ),
            r(
              'numpy-alt',
              'alternative',
              'Introduction to NumPy',
              'Jake VanderPlas',
              'https://jakevdp.github.io/PythonDataScienceHandbook/02.00-introduction-to-numpy.html',
              'A free book chapter that builds the same ideas more slowly, with pictures of array shapes.',
              'beginner',
            ),
            r(
              'numpy-reading',
              'reading',
              'NumPy: Absolute Beginners',
              'NumPy developers',
              'https://numpy.org/doc/stable/user/absolute_beginners.html',
              'The official starting guide. Use it as the reference for creating arrays and reading shapes.',
              'beginner',
            ),
            r(
              'numpy-practice',
              'practical',
              'The Basics of NumPy Arrays (Colab)',
              'Jake VanderPlas',
              'https://colab.research.google.com/github/jakevdp/PythonDataScienceHandbook/blob/master/notebooks/02.02-The-Basics-Of-NumPy-Arrays.ipynb',
              'A notebook that opens in Google Colab on your phone browser. Run the cells, then change an index and see what breaks.',
              'beginner',
            ),
          ],
        },
      ],
    },
    {
      id: 'pandas',
      title: 'pandas',
      summary: 'DataFrames: selecting columns, filtering rows, and simple summaries.',
      prerequisiteIds: ['numpy'],
      lessons: [
        {
          id: 'pandas',
          title: 'DataFrames, columns, and summaries',
          minutes: 30,
          objectives: [
            'Build a small DataFrame and select one column',
            'Filter rows with a condition',
            'Compute a mean grouped in plain words: what is being averaged',
          ],
          explanation: `
pandas is the library you will use to hold a table. A DataFrame is a table with named columns. A Series is one column. Underneath, the numbers are often NumPy arrays, which is why the previous lesson matters.

You will mostly do three things: pick columns, keep some rows, and summarise.

\`\`\`python
import pandas as pd

scores = pd.DataFrame({
    "name": ["Ada", "Chidi", "Ada"],
    "subject": ["maths", "maths", "english"],
    "mark": [70, 55, 80],
})
maths = scores[scores["subject"] == "maths"]
print(maths["mark"].mean())  # 62.5
\`\`\`

Read the filter from the inside. \`scores["subject"] == "maths"\` makes a column of True and False. Putting that inside \`scores[...] \` keeps the True rows. Then \`["mark"].mean()\` averages one column.

The trap for beginners is chaining too many steps on one line. Name the intermediate table, as \`maths\` is named here, and print its head when you are unsure. \`.head()\` shows the first rows and is the safest way to see what a step did.
`,
          resources: [
            r(
              'pandas-video',
              'video',
              'Pandas Tutorial (Part 1): Getting Started with Data Analysis',
              'Corey Schafer',
              'https://www.youtube.com/watch?v=ZyhVh-qRZPA',
              'How to load a table and take a first look. The later parts of his series go further when you are ready.',
              'beginner',
            ),
            r(
              'pandas-alt',
              'alternative',
              'What kind of data does pandas handle?',
              'pandas development team',
              'https://pandas.pydata.org/docs/getting_started/intro_tutorials/01_table_oriented.html',
              'The official intro, written as a short lesson about tables rather than a list of methods.',
              'beginner',
            ),
            r(
              'pandas-reading',
              'reading',
              '10 minutes to pandas',
              'pandas development team',
              'https://pandas.pydata.org/docs/user_guide/10min.html',
              'A compact official tour of the operations you will use most. Keep it bookmarked.',
              'beginner',
            ),
            r(
              'pandas-practice',
              'practical',
              'Learn Pandas',
              'Aleksey Bilogur (Kaggle)',
              'https://www.kaggle.com/learn/pandas',
              'Hands-on exercises in the browser: creating frames, selecting, and summarising. Do the first four lessons.',
              'beginner',
              '4 hours',
            ),
          ],
        },
      ],
    },
    {
      id: 'plotting',
      title: 'Matplotlib and Seaborn',
      summary: 'One chart that answers a question, with readable labels.',
      prerequisiteIds: ['pandas'],
      lessons: [
        {
          id: 'plotting',
          title: 'Your first charts with Matplotlib and Seaborn',
          minutes: 25,
          objectives: [
            'Make a line or bar chart with labelled axes and a title',
            'Say which library is drawing and which one is styling',
            'Choose a chart because it answers a question, not because it is familiar',
          ],
          explanation: `
A chart is an argument you can see. Before you plot, write the question: "did the marks rise across the four tests?" A line chart fits that. "How do the subjects compare?" A bar chart fits that.

Matplotlib is the engine. Seaborn sits on top of it and makes common statistical charts with less code, and with colours and labels that are easier to read. You will meet both. When something looks wrong, the fix is often a Matplotlib setting underneath.

\`\`\`python
import matplotlib.pyplot as plt

tests = [1, 2, 3, 4]
marks = [48, 55, 61, 70]
plt.plot(tests, marks, marker="o")
plt.xlabel("Test")
plt.ylabel("Mark")
plt.title("Marks rose across the four tests")
plt.show()
\`\`\`

The title states the pattern, not the chart type. "Marks rose across the four tests" is more useful than "Line chart of marks". On a phone, keep charts simple: one series, large labels, no 3D.

The next data module goes deeper on which chart answers which question. Here, the goal is to be able to produce a labelled chart at all.
`,
          resources: [
            r(
              'plot-video',
              'video',
              'Matplotlib Tutorial (Part 1): Creating and Customizing Our First Plots',
              'Corey Schafer',
              'https://www.youtube.com/watch?v=UO98lJQ3QGI',
              'Your first Matplotlib figure, then titles, labels, and colours. Retype the plot instead of only watching.',
              'beginner',
            ),
            r(
              'plot-alt',
              'alternative',
              'An introduction to seaborn',
              'Michael Waskom and the seaborn developers',
              'https://seaborn.pydata.org/tutorial/introduction.html',
              'Shows the other library from this lesson: statistical plots with less boilerplate than raw Matplotlib.',
              'beginner',
            ),
            r(
              'plot-reading',
              'reading',
              'Quick start guide',
              'Matplotlib development team',
              'https://matplotlib.org/stable/users/explain/quick_start.html',
              'The official first page. It is short and matches the way current Matplotlib is meant to be used.',
              'beginner',
            ),
            r(
              'plot-practice',
              'practical',
              'Simple Line Plots (Colab)',
              'Jake VanderPlas',
              'https://colab.research.google.com/github/jakevdp/PythonDataScienceHandbook/blob/master/notebooks/04.01-Simple-Line-Plots.ipynb',
              'A Colab notebook of line plots. Change the data and the title so the chart answers a question of yours.',
              'beginner',
            ),
          ],
        },
      ],
    },
    {
      id: 'git',
      title: 'Git and GitHub',
      summary: 'Save points for your code, and a copy you can get back to.',
      prerequisiteIds: ['plotting'],
      lessons: [
        {
          id: 'git',
          title: 'Save points with Git and GitHub',
          minutes: 25,
          objectives: [
            'Explain the difference between Git and GitHub',
            'Describe what add, commit, and push each do',
            'Say why small commits are easier to understand later',
          ],
          explanation: `
Git is a program on your computer that remembers versions of a folder. GitHub is a website that stores a copy of that history, so you can get it back if the phone or laptop is lost, and so other people can see the work.

A commit is a save point with a message. The message should say why the change exists: "Add a chart of weekly study hours", not "update". Small commits are easier to understand than one giant save at the end of the month.

The everyday loop is short.

\`\`\`bash
git status
git add scores.py
git commit -m "Plot weekly study hours"
git push
\`\`\`

\`status\` shows what changed. \`add\` chooses what goes into the next save. \`commit\` writes the save. \`push\` sends the new saves to GitHub.

You do not need branches, rebasing, or a perfect history to start. You do need the habit: when a notebook works, commit it before the next experiment. Machine learning work is full of experiments that you will want to undo.
`,
          resources: [
            r(
              'git-video',
              'video',
              'Git and GitHub for Beginners - Crash Course',
              'Gwen Faraday (freeCodeCamp)',
              'https://www.youtube.com/watch?v=RGOj5yH7evk',
              'What version control is, then the basic commands through branching. The first half is enough for this lesson.',
              'beginner',
              '1 hr 9 min',
            ),
            r(
              'git-alt',
              'alternative',
              'Learn Git Branching',
              'Peter Cottle',
              'https://learngitbranching.js.org/',
              'An interactive picture of commits. Try the first level. It is fiddly on a phone, so turn the screen sideways.',
              'beginner',
            ),
            r(
              'git-reading',
              'reading',
              'About Git',
              'GitHub',
              'https://docs.github.com/en/get-started/using-git/about-git',
              'GitHub’s own short explanation of repositories, commits, and how Git relates to GitHub.',
              'beginner',
            ),
            r(
              'git-practice',
              'practical',
              'Hello World',
              'GitHub',
              'https://docs.github.com/en/get-started/using-github/hello-world',
              'A 10-minute official exercise: create a repository, make a branch, and open a pull request in the browser.',
              'beginner',
            ),
          ],
        },
      ],
    },
    {
      id: 'apis',
      title: 'APIs',
      summary: 'Ask another computer for data and read the JSON it sends back.',
      prerequisiteIds: ['git'],
      lessons: [
        {
          id: 'apis',
          title: 'Calling an API from Python',
          minutes: 30,
          objectives: [
            'Describe a request and a response in one sentence each',
            'Call a public API and read one field from the JSON',
            'Check the status code before you trust the body',
          ],
          explanation: `
An API is a doorway another computer leaves open so your program can ask for data. You send a request. You get a response. The response has a status code (200 means OK, 404 means not found) and a body. For data work the body is often JSON: text that looks like nested dictionaries and lists.

The \`requests\` library does the network part. You still have to check that the call worked before you treat the body as data.

\`\`\`python
import requests

url = "https://api.github.com/repos/numpy/numpy"
response = requests.get(url, timeout=10)
response.raise_for_status()
data = response.json()
print(data["full_name"], data["stargazers_count"])
\`\`\`

\`raise_for_status()\` stops you when the server reports an error, instead of letting you crash later on missing keys. \`timeout\` matters on a slow connection: without it, a stuck request can hang.

This is the same shape you will use for weather data, public datasets, and, much later, an AI model’s API. The idea does not change. The URL, the keys, and the rules of that particular API do.
`,
          resources: [
            r(
              'api-video',
              'video',
              'Python Requests Tutorial',
              'Corey Schafer',
              'https://www.youtube.com/watch?v=tb8gHvYlCFs',
              'GET and POST, status codes, and reading JSON. Follow along with a public URL that does not need a key.',
              'beginner',
            ),
            r(
              'api-alt',
              'alternative',
              'Lecture 4: Libraries',
              'David J. Malan (CS50)',
              'https://cs50.harvard.edu/python/notes/4/',
              'Harvard’s free notes on libraries, requests, and JSON. A different teacher, mostly text, with small examples.',
              'beginner',
            ),
            r(
              'api-reading',
              'reading',
              'An overview of HTTP',
              'MDN',
              'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview',
              'What a request and a response actually contain. Short, and not tied to one Python library.',
              'beginner',
            ),
            r(
              'api-practice',
              'practical',
              'Quickstart',
              'requests contributors',
              'https://requests.readthedocs.io/en/latest/user/quickstart/',
              'Copy one example into a notebook or Colab, point it at a public JSON URL, and print a single field.',
              'beginner',
            ),
          ],
        },
      ],
    },
  ],
}
