/**
 * In-app Python exercises.
 *
 * A lesson gets a "Try it" button when it has an entry here.
 * The starter is what the editor shows the first time.
 * The check runs after the learner's code, in the same Python session,
 * and prints either OK or a line starting with "HINT:".
 */

export const SCRATCH_ID = "scratch"

export const SCRATCH_STARTER = `# Scratchpad
# Python runs on this phone. Print something, then press Run.
print("Hello from this phone")
`

export interface Exercise {
  lessonId: string
  title: string
  task: string
  starter: string
  check: string
}

export const exercises: Exercise[] = [
  {
    lessonId: "py-refresh",
    title: "Function",
    task: "Finish with_tax so it returns a new list: each price times (1 + rate), rounded to 2 decimals. fares itself should stay unchanged. Then press Run.",
    starter: `def with_tax(prices, rate):
    # Return a new list. Do not change the list that was passed in.
    return prices

fares = [200, 350, 500]
print(with_tax(fares, 0.075))
print("fares is still", fares)
`,
    check: `
try:
    got = [round(float(x), 2) for x in with_tax([200, 350, 500], 0.075)]
    original_ok = "fares" not in globals() or list(fares) == [200, 350, 500]
    if got == [215.0, 376.25, 537.5] and original_ok:
        print("OK")
    elif not original_ok:
        print("HINT: Build a new list. fares should stay [200, 350, 500].")
    else:
        print("HINT: with_tax([200, 350, 500], 0.075) should return [215.0, 376.25, 537.5].")
except Exception as err:
    print("HINT: Define with_tax(prices, rate). " + str(err))
`,
  },
  {
    lessonId: "numpy",
    title: "NumPy array",
    task: "with_tax is every price times 1.075, with no Python loop. Run it, then change 1.075 to another rate and check the new numbers by hand.",
    starter: `import numpy as np

prices = np.array([1200, 950, 1100])
with_tax = prices * 1.075
print(with_tax)
print(prices.shape)
`,
    check: `
try:
    import numpy as np
    if tuple(with_tax.shape) == (3,) and np.allclose(with_tax, prices * 1.075):
        print("OK")
    else:
        print("HINT: with_tax should be the whole prices array times 1.075. If you changed the rate on purpose, multiply 1200, 950, and 1100 by your rate.")
except Exception as err:
    print("HINT: Keep the names prices and with_tax. " + str(err))
`,
  },
  {
    lessonId: "pandas",
    title: "pandas table",
    task: "Keep the maths rows, then print the mean mark. The starter already does that. Change the filter to english and the mean should become 80.",
    starter: `import pandas as pd

scores = pd.DataFrame({
    "name": ["Ada", "Chidi", "Ada"],
    "subject": ["maths", "maths", "english"],
    "mark": [70, 55, 80],
})
maths = scores[scores["subject"] == "maths"]
answer = maths["mark"].mean()
print(maths)
print(answer)
`,
    check: `
try:
    value = float(answer)
    if abs(value - 62.5) < 1e-6:
        print("OK")
    else:
        print("HINT: The mean maths mark is 62.5. Filter with scores[scores[\\"subject\\"] == \\"maths\\"] before taking the mean.")
except Exception as err:
    print("HINT: Name the maths mean answer. " + str(err))
`,
  },
  {
    lessonId: "plotting",
    title: "Line chart",
    task: "Run this to draw the chart on the phone. Then change the title so it states the pattern you see, and keep the axis labels.",
    starter: `import matplotlib.pyplot as plt

tests = [1, 2, 3, 4]
marks = [48, 55, 61, 70]
plt.plot(tests, marks, marker="o")
plt.xlabel("Test")
plt.ylabel("Mark")
plt.title("Marks rose across the four tests")
plt.show()
`,
    check: `
try:
    import matplotlib.pyplot as plt
    nums = plt.get_fignums()
    if not nums:
        print("HINT: Call plt.plot before plt.show so there is a chart to look at.")
    else:
        ax = plt.figure(nums[0]).axes[0]
        title = ax.get_title().strip()
        if ax.get_xlabel().strip() and ax.get_ylabel().strip() and title and "chart" not in title.lower():
            print("OK")
        else:
            print("HINT: Add an xlabel, a ylabel, and a title that states the pattern. Leave the word chart out of the title.")
except Exception as err:
    print("HINT: " + str(err))
`,
  },
  {
    lessonId: "vectors",
    title: "Dot product",
    task: "Replace 0 with the dot product of features and weights. Two hours studied and five hours slept, with those weights, should print 11.",
    starter: `import numpy as np

features = np.array([2.0, 5.0])  # hours studied, hours slept
weights = np.array([3.0, 1.0])
guess = 0  # features @ weights
print(guess)
`,
    check: `
try:
    if abs(float(guess) - 11) < 1e-6:
        print("OK")
    else:
        print("HINT: The dot product is 2*3 + 5*1, which is 11. Use features @ weights.")
except Exception as err:
    print("HINT: " + str(err))
`,
  },
  {
    lessonId: "statistics",
    title: "Mean and spread",
    task: "Print the mean and the sample standard deviation (ddof=1). Run it, then add a 100 to the array and watch the spread grow. Put the four scores back to match the check.",
    starter: `import numpy as np

scores = np.array([55, 70, 70, 85])
mean = scores.mean()
spread = scores.std(ddof=1)
print(round(float(mean), 2))
print(round(float(spread), 2))
`,
    check: `
try:
    import numpy as np
    data = np.array([55.0, 70.0, 70.0, 85.0])
    if abs(float(mean) - float(data.mean())) < 1e-6 and abs(float(spread) - float(data.std(ddof=1))) < 1e-6:
        print("OK")
    else:
        print("HINT: mean is the average (70). spread should be scores.std(ddof=1), about 12.25 for the four starter scores.")
except Exception as err:
    print("HINT: Name them mean and spread. " + str(err))
`,
  },
  {
    lessonId: "eda",
    title: "Look at a table",
    task: "Run describe and look at the max. A mark of 700 cannot belong on a test out of 100. Change it to 70 and run again.",
    starter: `import pandas as pd

df = pd.DataFrame({
    "hours": [1, 2, 4, 5],
    "mark": [40, 55, 70, 700],
})
print(df.shape)
print(df.dtypes)
print(df.describe())
`,
    check: `
try:
    biggest = float(df["mark"].max())
    if biggest <= 100:
        print("OK")
    else:
        print("HINT: 700 is not a possible mark out of 100. The lesson meant 70. Change it and run again.")
except Exception as err:
    print("HINT: Keep the table in df with a mark column. " + str(err))
`,
  },
  {
    lessonId: "linear-regression",
    title: "Linear regression",
    task: "This fits guess = weight * hours + bias. Run it and read the weight and the bias. Then change the last mark and run again: the weight should move. Put 75 back to see the original fit.",
    starter: `from sklearn.linear_model import LinearRegression
import numpy as np

hours = np.array([1, 2, 3, 4, 5], dtype=float).reshape(-1, 1)
marks = np.array([45, 50, 60, 65, 75], dtype=float)

model = LinearRegression()
model.fit(hours, marks)
print("weight", round(float(model.coef_[0]), 2))
print("bias", round(float(model.intercept_), 2))
`,
    check: `
try:
    weight = round(float(model.coef_[0]), 2)
    bias = round(float(model.intercept_), 2)
    if weight == 7.5 and bias == 36.5:
        print("OK")
    else:
        print("HINT: With hours 1 to 5 and marks 45, 50, 60, 65, 75, the weight is 7.5 and the bias is 36.5. If you edited the marks, put them back to see that fit.")
except Exception as err:
    print("HINT: Fit LinearRegression as model. hours needs one column, so use reshape(-1, 1). " + str(err))
`,
  },
  {
    lessonId: "oop",
    title: "Class",
    task: "Finish the class Price. __init__ stores name and amount. with_tax(rate) returns the amount with tax added, rounded to 2 decimals. Then press Run.",
    starter: `class Price:
    def __init__(self, name, amount):
        # Store name and amount on self.
        pass

    def with_tax(self, rate):
        # Return the amount plus tax, rounded to 2 decimals.
        return 0

rice = Price("rice", 2000)
print(rice.name, rice.with_tax(0.075))
`,
    check: `
try:
    p = Price("rice", 2000)
    if p.name == "rice" and round(float(p.with_tax(0.075)), 2) == 2150.0:
        print("OK")
    else:
        print("HINT: Store self.name and self.amount in __init__, and return round(self.amount * (1 + rate), 2).")
except Exception as err:
    print("HINT: Define the class Price with __init__ and with_tax. " + str(err))
`,
  },
  {
    lessonId: "data-structures",
    title: "Dictionary counts",
    task: "Finish count_words so it returns a dictionary: each word mapped to how many times it appears in the list.",
    starter: `def count_words(words):
    counts = {}
    # Add each word to counts.
    return counts

print(count_words(["ai", "ml", "ai", "data", "ml", "ai"]))
`,
    check: `
try:
    got = count_words(["ai", "ml", "ai", "data", "ml", "ai"])
    if got == {"ai": 3, "ml": 2, "data": 1}:
        print("OK")
    else:
        print("HINT: For each word, counts[word] = counts.get(word, 0) + 1. Expected {'ai': 3, 'ml': 2, 'data': 1}.")
except Exception as err:
    print("HINT: Define count_words(words). " + str(err))
`,
  },
  {
    lessonId: "cleaning",
    title: "Fill missing values",
    task: "Fill the missing ages with the median age, then print how many missing values are left (it should be 0).",
    starter: `import pandas as pd
import numpy as np

df = pd.DataFrame({"age": [21, np.nan, 35, 28, np.nan, 42]})
# Fill missing ages with the median.

print("missing left:", int(df["age"].isna().sum()))
`,
    check: `
try:
    if int(df["age"].isna().sum()) == 0 and list(df["age"]) == [21, 31.5, 35, 28, 31.5, 42]:
        print("OK")
    else:
        print("HINT: Use df['age'] = df['age'].fillna(df['age'].median()). The median is 31.5.")
except Exception as err:
    print("HINT: Keep the DataFrame named df. " + str(err))
`,
  },
]

const byLesson = new Map(exercises.map((exercise) => [exercise.lessonId, exercise]))

export function exerciseByLessonId(id: string): Exercise | undefined {
  return byLesson.get(id)
}
