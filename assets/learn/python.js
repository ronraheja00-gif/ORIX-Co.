/* Study material for the Python internship training: goals, cheat sheets and warm-ups.
   Written for this site (not taken from CS50). One entry per week, in the same order as
   `weeks` in script.js. Check it after editing:  node tools/study-check.js
   goals: what the week teaches. sheets: { t: title, c: code, o: what it prints }.
   warm: { c: code, a: options, i: index of the right one, w: why }. */
window.ORIX_STUDY = window.ORIX_STUDY || {};
window.ORIX_STUDY.python = [
  {
    goals: ["Print text and read what a user types", "Store values in variables with clear names", "Convert between text and numbers", "Write your own functions and return a result"],
    sheets: [
      { t: "Text in, text out", c: `name = "  asha rao "
name = name.strip().title()
print(f"Hello, {name}!")`, o: `Hello, Asha Rao!` },
      { t: "Text is not a number", c: `age = "19"     # input() gives text
print(age + "1")
print(int(age) + 1)`, o: `191
20` },
      { t: "Your own function", c: `def total(price, count=1):
    return price * count

print(total(40))
print(total(40, count=3))`, o: `40
120` },
      { t: "Formatting numbers", c: `amount = 1234567.891
print(round(amount, 1))
print(f"{amount:,.2f}")`, o: `1234567.9
1,234,567.89` },
    ],
    warm: [
      { c: `x = "3"
y = "4"
print(x + y)`, a: ["7", "34", "An error", "3 4"], i: 1, w: "Both values are text, so + joins them. Use int() first if you want to add." },
      { c: `def double(n):
    n * 2

print(double(5))`, a: ["10", "5", "None", "An error"], i: 2, w: "There is no return, so the function gives back None." },
    ],
  },
  {
    goals: ["Choose between paths with if, elif and else", "Compare values and join conditions with and, or, not", "Write functions that answer True or False", "Replace long chains with match"],
    sheets: [
      { t: "One path out of many", c: `marks = 72
if marks >= 90:
    print("A")
elif marks >= 70:
    print("B")
else:
    print("Keep going")`, o: `B` },
      { t: "Ranges read like maths", c: `hour = 14
print(9 <= hour < 17)
print(hour < 9 or hour >= 17)`, o: `True
False` },
      { t: "Return the condition itself", c: `def is_even(n):
    return n % 2 == 0

print(is_even(10), is_even(7))`, o: `True False` },
      { t: "match for fixed choices", c: `def section(ext):
    match ext:
        case "png" | "jpg":
            return "image"
        case "txt":
            return "text"
        case _:
            return "unknown"

print(section("jpg"))
print(section("zip"))`, o: `image
unknown` },
    ],
    warm: [
      { c: `n = 15
if n > 10:
    print("big")
elif n > 5:
    print("medium")`, a: ["big", "medium", "big, then medium", "Nothing"], i: 0, w: "Python stops at the first condition that is true. The elif is never checked." },
      { c: `day = "Sun"
if day == "Sat" or "Sun":
    print("rest")
else:
    print("work")`, a: ["rest, but only on Sat and Sun", "work", "rest, whatever the day is", "An error"], i: 2, v: "rest", w: "The text \"Sun\" on its own counts as true, so this is always true. Write day == \"Sat\" or day == \"Sun\"." },
    ],
  },
  {
    goals: ["Repeat work with while and for", "Walk through lists and dictionaries", "Stop early with break and skip with continue", "Keep asking until the answer is usable"],
    sheets: [
      { t: "Count with range", c: `for i in range(3):
    print(i, end=" ")
print()
for i in range(2, 9, 3):
    print(i, end=" ")`, o: `0 1 2
2 5 8` },
      { t: "Number the items in a list", c: `langs = ["Python", "Go", "Rust"]
for i, lang in enumerate(langs, start=1):
    print(i, lang)`, o: `1 Python
2 Go
3 Rust` },
      { t: "Walk through a dictionary", c: `stock = {"pen": 12, "book": 0}
for item, left in stock.items():
    if left == 0:
        print(item, "is sold out")`, o: `book is sold out` },
      { t: "Loop until it is valid", c: `tries = ["-4", "0", "6"]     # stands in for input()
while True:
    n = int(tries.pop(0))
    if n > 0:
        break
print("Got", n)`, o: `Got 6` },
    ],
    warm: [
      { c: `total = 0
for n in range(1, 4):
    total += n
print(total)`, a: ["3", "6", "10", "4"], i: 1, w: "range(1, 4) gives 1, 2, 3. The end number is never included." },
      { c: `for c in "code":
    if c == "d":
        continue
    print(c, end="")`, a: ["co", "code", "coe", "d"], i: 2, w: "continue skips only that one letter. break would have stopped at \"co\"." },
    ],
  },
  {
    goals: ["Read an error message and find its cause", "Catch the errors you expect with try and except", "Use else for the path where nothing went wrong", "Raise your own errors when a value makes no sense"],
    sheets: [
      { t: "Catch the error you expect", c: `def to_int(text):
    try:
        return int(text)
    except ValueError:
        return None

print(to_int("42"), to_int("cat"))`, o: `42 None` },
      { t: "try, except, else, finally", c: `try:
    n = int("8")
except ValueError:
    print("not a number")
else:
    print("got", n)
finally:
    print("done")`, o: `got 8
done` },
      { t: "Raise your own", c: `def set_age(age):
    if age < 0:
        raise ValueError("age cannot be negative")
    return age

try:
    set_age(-3)
except ValueError as e:
    print("Problem:", e)`, o: `Problem: age cannot be negative` },
      { t: "Several kinds at once", c: `prices = {"tea": 20}
try:
    print(prices["coffee"] / 2)
except (KeyError, ZeroDivisionError) as e:
    print(type(e).__name__)`, o: `KeyError` },
    ],
    warm: [
      { c: `try:
    print("a")
    int("x")
    print("b")
except ValueError:
    print("c")`, a: ["a b c", "a c", "c", "a"], i: 1, w: "The line that fails ends the try block, so \"b\" is skipped and except runs." },
      { c: `try:
    n = int("5")
except ValueError:
    n = 0
else:
    n = n + 1
print(n)`, a: ["5", "0", "6", "1"], i: 2, w: "Nothing went wrong, so else runs after the try block." },
    ],
  },
  {
    goals: ["Bring in modules and pick what you need from them", "Use random, statistics and sys", "Install and use packages other people wrote", "Read data from a web API as JSON"],
    sheets: [
      { t: "Import only what you need", c: `from statistics import mean, median
marks = [55, 70, 100]
print(mean(marks), median(marks))`, o: `75 70` },
      { t: "Random, but repeatable", c: `import random
random.seed(7)
a = [random.randint(1, 6) for _ in range(5)]
random.seed(7)
b = [random.randint(1, 6) for _ in range(5)]
print(a == b)`, o: `True` },
      { t: "JSON to Python and back", c: `import json
reply = '{"user": "asha", "stars": [5, 4]}'
data = json.loads(reply)
print(data["user"], sum(data["stars"]))
print(json.dumps({"ok": True}))`, o: `asha 9
{"ok": true}` },
      { t: "Make a file you can import or run", c: `def greet(name):
    return f"Hi {name}"

if __name__ == "__main__":     # skipped when imported
    print(greet("Asha"))`, o: `Hi Asha` },
    ],
    warm: [
      { c: `import math
print(sqrt(16))`, a: ["4.0", "4", "16", "An error"], i: 3, w: "import math brings in the module, not its names. Write math.sqrt(16)." },
      { c: `import sys
# started with:  python app.py hello
sys.argv = ["app.py", "hello"]
print(sys.argv[1])`, a: ["app.py", "hello", "python", "An error"], i: 1, w: "argv[0] is the script's own name. What you type after it starts at 1." },
    ],
  },
  {
    goals: ["Check your code with assert", "Write tests that pytest can find and run", "Test the edges, not only the easy case", "Shape functions so they are easy to test"],
    sheets: [
      { t: "assert: silent when right", c: `def square(n):
    return n * n

assert square(3) == 9
assert square(-2) == 4
print("all good")`, o: `all good` },
      { t: "A test file for pytest", c: `# test_price.py    run it with:  pytest test_price.py
def add_tax(price):
    return round(price * 1.18, 2)

def test_normal():
    assert add_tax(100) == 118.0

def test_zero():
    assert add_tax(0) == 0` },
      { t: "Expect an error", c: `import pytest

def half(n):
    if n < 0:
        raise ValueError("no negatives")
    return n / 2

def test_negative():
    with pytest.raises(ValueError):
        half(-1)` },
      { t: "Return, then print", c: `def label(n):            # easy to test
    return f"Item {n}"

def main():              # only this one prints
    print(label(3))

main()`, o: `Item 3` },
    ],
    warm: [
      { c: `def add(a, b):
    return a - b

assert add(5, 0) == 5
print("passed")`, a: ["passed", "AssertionError", "5", "Nothing"], i: 0, w: "The function is wrong, but this test cannot see it: 5 - 0 is also 5. Test more than the easy case." },
      { c: `def shout(s):
    print(s.upper())

assert shout("hi") == "HI"`, a: ["HI, and the test passes", "HI, then an AssertionError", "Nothing", "hi"], i: 1, v: "HI\n!AssertionError", w: "It prints HI but returns None, and None is not equal to \"HI\". Return the value instead." },
    ],
  },
  {
    goals: ["Open files safely using with", "Read and write text line by line", "Work with CSV files as rows of data", "Sort records by the field you choose"],
    sheets: [
      { t: "Write, then read back", c: `with open("notes.txt", "w") as f:
    f.write("one\\n")
    f.write("two\\n")

with open("notes.txt") as f:
    for line in f:
        print(line.rstrip())`, o: `one
two` },
      { t: "Add without erasing", c: `with open("log.txt", "w") as f:
    f.write("start\\n")
with open("log.txt", "a") as f:      # "a" adds, "w" wipes
    f.write("stop\\n")
print(open("log.txt").read().split())`, o: `['start', 'stop']` },
      { t: "CSV rows as dictionaries", c: `import csv
with open("team.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["name", "city"])
    w.writeheader()
    w.writerow({"name": "Asha", "city": "Pune"})

with open("team.csv") as f:
    for row in csv.DictReader(f):
        print(row["name"], "from", row["city"])`, o: `Asha from Pune` },
      { t: "Sort by any field", c: `team = [{"n": "Zoya", "age": 21}, {"n": "Arun", "age": 24}]
by_name = sorted(team, key=lambda p: p["n"])
print([p["n"] for p in by_name])`, o: `['Arun', 'Zoya']` },
    ],
    warm: [
      { c: `with open("a.txt", "w") as f:
    f.write("x")
with open("a.txt", "w") as f:
    f.write("y")
print(open("a.txt").read())`, a: ["xy", "y", "x", "An error"], i: 1, w: "Mode \"w\" starts the file again from empty. Use \"a\" to add to the end." },
      { c: `with open("b.txt", "w") as f:
    f.write("one")
    f.write("two")
print(len(open("b.txt").readlines()))`, a: ["2", "1", "6", "0"], i: 1, w: "write() does not add a new line for you, so the file holds one line: onetwo." },
    ],
  },
  {
    goals: ["Describe a pattern with a regular expression", "Check whether text matches", "Pull out the parts you need with groups", "Clean messy input with sub"],
    sheets: [
      { t: "Check the whole text", c: `import re
pin = r"[1-9]\\d{5}"
print(bool(re.fullmatch(pin, "411001")))
print(bool(re.fullmatch(pin, "4110")))`, o: `True
False` },
      { t: "Pull parts out by name", c: `import re
m = re.search(r"(?P<day>\\d+)/(?P<month>\\d+)", "Due 24/12, 5 pm")
if m:
    print(m["day"], m["month"])`, o: `24 12` },
      { t: "Clean it up with sub", c: `import re
phone = "+91 98765-43210"
print(re.sub(r"\\D", "", phone))`, o: `919876543210` },
      { t: "Symbols worth remembering", c: `import re
text = "cat cot coat c9t"
print(re.findall(r"c.t", text))      # . any one character
print(re.findall(r"c[ao]t", text))   # [] one of these
print(re.findall(r"co?a?t", text))   # ? may be missing`, o: `['cat', 'cot', 'c9t']
['cat', 'cot']
['cat', 'cot', 'coat']` },
    ],
    warm: [
      { c: `import re
print(re.findall(r"\\d+", "a1b22c333"))`, a: ["['1', '2', '2', '3', '3', '3']", "['1', '22', '333']", "[1, 22, 333]", "['a', 'b', 'c']"], i: 1, w: "+ takes as many digits as it can at a time, and findall always gives back text." },
      { c: `import re
print(bool(re.search(r"a.c", "a.c abc")))
print(bool(re.fullmatch(r"a\\.c", "abc")))`, a: ["True, then True", "True, then False", "False, then True", "False, then False"], i: 1, v: "True\nFalse", w: "A plain dot matches any character. With a backslash it matches only a real dot." },
    ],
  },
  {
    goals: ["Group data and behaviour in a class", "Set objects up properly with __init__", "Protect values with properties", "Share behaviour through inheritance"],
    sheets: [
      { t: "A class of your own", c: `class Student:
    def __init__(self, name, week=0):
        self.name = name
        self.week = week

    def __str__(self):
        return f"{self.name}, week {self.week}"

print(Student("Asha", 8))`, o: `Asha, week 8` },
      { t: "Guard a value with a property", c: `class Account:
    def __init__(self):
        self._balance = 0

    @property
    def balance(self):
        return self._balance

    def deposit(self, n):
        if n <= 0:
            raise ValueError("deposit must be positive")
        self._balance += n

a = Account()
a.deposit(50)
print(a.balance)`, o: `50` },
      { t: "Build on another class", c: `class Person:
    def __init__(self, name):
        self.name = name

class Intern(Person):
    def __init__(self, name, team):
        super().__init__(name)
        self.team = team

i = Intern("Ravi", "Elements")
print(i.name, i.team, isinstance(i, Person))`, o: `Ravi Elements True` },
      { t: "Teach + what to do", c: `class Money:
    def __init__(self, rupees):
        self.rupees = rupees

    def __add__(self, other):
        return Money(self.rupees + other.rupees)

print((Money(30) + Money(12)).rupees)`, o: `42` },
    ],
    warm: [
      { c: `class Dog:
    def __init__(self, name):
        name = name

d = Dog("Bruno")
print(d.name)`, a: ["Bruno", "name", "None", "An error"], i: 3, w: "name = name changes nothing. The object only remembers self.name = name." },
      { c: `class Counter:
    count = 0
    def add(self):
        Counter.count += 1

a, b = Counter(), Counter()
a.add()
b.add()
print(a.count)`, a: ["1", "2", "0", "An error"], i: 1, w: "count belongs to the class, so every object shares the same one." },
    ],
  },
  {
    goals: ["Use sets, constants and type hints", "Unpack values with * and **", "Write short loops as comprehensions", "Produce values one at a time with generators"],
    sheets: [
      { t: "A list in one line", c: `nums = [3, 8, 5, 12]
print([n * n for n in nums if n % 2 == 0])
print({n: n > 5 for n in nums})`, o: `[64, 144]
{3: False, 8: True, 5: False, 12: True}` },
      { t: "Sets drop the repeats", c: `a = {"ml", "web", "ml"}
b = {"web", "data"}
print(len(a), a & b, sorted(a | b))`, o: `2 {'web'} ['data', 'ml', 'web']` },
      { t: "Any number of arguments", c: `def report(*scores, **info):
    print(sum(scores), info["name"])

week = [4, 5, 5]
report(*week, name="Asha")`, o: `14 Asha` },
      { t: "Generators and type hints", c: `def countdown(n: int):
    while n > 0:
        yield n        # hands over one value, then waits
        n -= 1

print(list(countdown(3)))`, o: `[3, 2, 1]` },
    ],
    warm: [
      { c: `first, *rest = [1, 2, 3]
print(rest)`, a: ["[2, 3]", "3", "[1, 2, 3]", "An error"], i: 0, w: "The star gathers everything that is left into a list." },
      { c: `def add(n: int) -> int:
    return n + n

print(add("ha"))`, a: ["An error", "haha", "ha", "None"], i: 1, w: "Type hints are notes for people and tools like mypy. Python itself does not enforce them." },
    ],
  },
];
