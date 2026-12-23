# Python

Learn to program by writing real code, from your first line to finished projects.

**142 lessons in 18 units.** Each lesson takes 20 to 40 minutes: about 20 to 25 short interactive steps, then 3 final problems that get harder (426 final problems in all).

- **Do** is what the learner builds or works on.
- **Final three** are the closing problems, easiest first.
- **Diagram** appears only where a drawing would explain the concept itself. None are drawn yet.
- `project` marks a unit project. `own computer` marks lessons where part of the work runs outside the browser.

_Generated from `js/courses/python-plan.js`. Edit that file, then run `node tools/make-curriculum.js`._

---

# Part: Foundations

## Unit 1: Getting Started

### 1. Your First Program
- **Learn:** What a program is, print(), strings and quotes, running order, first errors
- **Do:** Write, run and debug short programs that print text and calculations.
- **Final three:** (1) Match a notice that needs both kinds of quotes; (2) Repair a six-line match report; (3) Work out whether your videos will fit on a phone

### 2. Variables
- **Learn:** Assignment, reassignment, naming rules, NameError
- **Do:** Store values once and reuse them in a phone storage calculator.
- **Final three:** (1) Swap two values; (2) Trace six reassignments by hand; (3) Fix a receipt that uses an old total
- **Diagram:** A name pointing at a box that holds a value, before and after reassignment

### 3. Numbers and Arithmetic
- **Learn:** int and float, + - * / // % **, precedence, round()
- **Do:** Convert seconds into hours, minutes and seconds.
- **Final three:** (1) Split a bill fairly; (2) Give change with the fewest coins; (3) Find the weekday 1,000 days from now

### 4. Working with Text
- **Learn:** Joining and repeating strings, f-strings, escape characters, multi-line strings
- **Do:** Generate personalised event tickets from a template.
- **Final three:** (1) Fill in a letter template; (2) Draw a box that fits any name; (3) Print a receipt with aligned columns

### 5. User Input
- **Learn:** input(), text versus number, int() float() str(), type()
- **Do:** Write a tip calculator that asks for the bill.
- **Final three:** (1) Fix the program that says 2 + 2 = 22; (2) Temperature converter; (3) Unit converter that handles decimals

### 6. Reading Errors
- **Learn:** Tracebacks, error types, comments, print debugging
- **Do:** Debug five broken programs using only their error messages and output.
- **Final three:** (1) One program, three separate mistakes; (2) Runs fine, wrong answer; (3) Explain and repair someone else's script

### 7. Project: Trip Planner  `project`
- **Learn:** Everything so far in one program
- **Do:** Build a planner that asks about a trip and prints its distance, time and cost.
- **Final three:** (1) Add fuel cost; (2) Split the cost between friends; (3) Print a formatted summary

## Unit 2: Making Decisions

### 8. Comparisons
- **Learn:** Booleans, comparison operators, == versus =, comparing text
- **Do:** Write tests for ages, scores and passwords, and predict each result.
- **Final three:** (1) Make every comparison true; (2) Find the comparison that gives the wrong result; (3) One expression that is true only on weekends

### 9. if and else
- **Learn:** if, else, indentation, blocks
- **Do:** Work out ticket prices from a customer's age.
- **Final three:** (1) Free delivery over a minimum; (2) Repair broken indentation; (3) Two separate decisions in a row
- **Diagram:** A flowchart with one test and two branches

### 10. elif
- **Learn:** elif chains, order of tests, unreachable branches
- **Do:** Turn scores into grades, then find a branch that can never run.
- **Final three:** (1) Shipping price bands; (2) Reorder a chain that always gives a C; (3) Rock paper scissors in the fewest branches

### 11. and, or, not
- **Learn:** Boolean operators, truth tables, short-circuiting, De Morgan's laws
- **Do:** Write the rules for who can log in, and when.
- **Final three:** (1) Theme-park ride rules; (2) Rewrite a condition without "not"; (3) Stop a crash using short-circuiting

### 12. Truthiness and None
- **Learn:** Truthy and falsy values, None, chained comparisons, conditional expressions
- **Do:** Shorten a ten-line check to two.
- **Final three:** (1) Default name when nothing is typed; (2) Tell 0 apart from "missing"; (3) Leap-year rule in one line

### 13. Nested Decisions
- **Learn:** Decisions inside decisions, flattening, handling special cases first
- **Do:** Work out eligibility for a driving licence, then simplify the code.
- **Final three:** (1) Three-question quiz logic; (2) Flatten four levels into two; (3) Tax brackets

### 14. Project: Text Adventure  `project`
- **Learn:** Branching stories, state, input checking
- **Do:** Write a playable text adventure with three endings.
- **Final three:** (1) Add an item that unlocks a path; (2) Handle bad input; (3) Add a hidden fourth ending

## Unit 3: Loops

### 15. while Loops
- **Learn:** Conditions, counters, infinite loops and how to stop one
- **Do:** Find out how long savings take to reach a target.
- **Final three:** (1) Doubling bacteria; (2) Repair an endless loop; (3) Collatz steps

### 16. for Loops and range()
- **Learn:** for, range() with start, stop and step
- **Do:** Print timetables and countdowns with exact spacing.
- **Final three:** (1) Every third number; (2) Countdown by twos; (3) Find the off-by-one error

### 17. Totals and Counts
- **Learn:** Accumulators: sums, counts, best so far, building text
- **Do:** Summarise a season of match scores.
- **Final three:** (1) Count vowels; (2) Longest streak of heads; (3) Running average

### 18. break and continue
- **Learn:** break, continue, for/else, while True
- **Do:** Search a list of flights and stop at the first match.
- **Final three:** (1) First multiple of 7 and 9; (2) Prime check with for/else; (3) Menu loop that quits cleanly

### 19. Nested Loops
- **Learn:** Rows and columns, tracing, counting iterations
- **Do:** Draw patterns and tables one row at a time.
- **Final three:** (1) Multiplication table; (2) Triangle and diamond; (3) Checkerboard of any size

### 20. Randomness and Simulation
- **Learn:** random, simulation, repeating an experiment
- **Do:** Simulate a game 10,000 times to find out whether it is fair.
- **Final three:** (1) Average of two dice; (2) Shared birthdays; (3) Estimate pi with random points

### 21. Project: Guessing Game  `project`
- **Learn:** Loops, conditions and random together
- **Do:** Build a number-guessing game with hints, limited attempts and replay.
- **Final three:** (1) Limit the guesses; (2) Swap roles so Python guesses; (3) Show that 7 guesses are enough for 1 to 100

## Unit 4: Functions

### 22. Defining Functions
- **Learn:** def, calling, bodies, order of definition
- **Do:** Turn repeated code into a function you can call.
- **Final three:** (1) Draw a row of houses; (2) Untangle call order; (3) Shrink 30 lines to 12

### 23. Parameters
- **Learn:** Parameters, arguments, positional order
- **Do:** Write one function that formats any score line.
- **Final three:** (1) Arguments in the wrong order; (2) Resizable banner; (3) Draw any rectangle

### 24. Return Values
- **Learn:** return versus print, using results, early return
- **Do:** Chain functions so the result of one feeds the next.
- **Final three:** (1) Fix a function that returns None; (2) Keep a number within limits; (3) Combine three conversions

### 25. Default and Keyword Arguments
- **Learn:** Default values, keyword arguments, keyword-only and positional-only
- **Do:** Design an ordering function that is hard to misuse.
- **Final three:** (1) Optional greeting; (2) Force a risky option to be named; (3) Redesign a confusing 7-argument function

### 26. Scope
- **Learn:** Local and global scope, shadowing, LEGB
- **Do:** Predict which value Python finds when names overlap.
- **Final three:** (1) Predict four prints; (2) Fix an UnboundLocalError; (3) Remove every global
- **Diagram:** Nested frames showing which names each function can see

### 27. Designing Functions
- **Learn:** Breaking problems down, docstrings, pure functions, side effects
- **Do:** Split a 40-line program into named pieces.
- **Final three:** (1) Name these five functions; (2) Separate calculating from printing; (3) Reorganise without changing behaviour

### 28. Project: Calculator  `project`
- **Learn:** Functions working together
- **Do:** Build a calculator where each operation is a function.
- **Final three:** (1) Add memory; (2) Handle division by zero; (3) Read "3 + 4" as text and solve it

## Unit 5: Lists and Tuples

### 29. Lists and Indexing
- **Learn:** Lists, zero-based and negative indexes, len(), IndexError
- **Do:** Look up and change songs in a playlist.
- **Final three:** (1) Swap first and last; (2) Middle item; (3) Safe lookup past the end
- **Diagram:** A row of cells with positive and negative indexes

### 30. Slicing
- **Learn:** Slices, steps, reversing, slice assignment
- **Do:** Cut sections out of a week of temperature readings.
- **Final three:** (1) Every other item; (2) Rotate a list; (3) Remove the middle without a loop
- **Diagram:** Index marks sitting between cells

### 31. Changing Lists
- **Learn:** append, insert, pop, remove, extend, del, in
- **Do:** Manage the queue for an online game.
- **Final three:** (1) Undo button; (2) Remove while looping, safely; (3) Merge two sorted lists

### 32. Looping over Lists
- **Learn:** for over lists, enumerate, zip
- **Do:** Match runners with their times and print the top three.
- **Final three:** (1) Numbered to-do list; (2) Weighted grade average; (3) Find every position of a value

### 33. References and Copies
- **Learn:** References, aliasing, copies, is versus ==, None as default
- **Do:** Track down why a list keeps changing.
- **Final three:** (1) Predict the result after b = a; (2) Fix a shared default list; (3) Shallow versus deep copy
- **Diagram:** Two names pointing at one list, then at two separate lists

### 34. Grids
- **Learn:** Lists of lists, rows and columns, the [[0]*3]*3 trap
- **Do:** Build a working tic-tac-toe board.
- **Final three:** (1) Sum a column; (2) Detect a win; (3) Rotate a grid 90 degrees
- **Diagram:** A grid labelled with row and column indexes

### 35. Tuples and Unpacking
- **Learn:** Tuples, packing, unpacking, star unpacking, returning several values
- **Do:** Work with map coordinates.
- **Final three:** (1) Swap in one line; (2) First, middle, last; (3) Minimum and maximum in one pass

### 36. Sorting
- **Learn:** sort versus sorted, key functions, reverse, stable sorting
- **Do:** Sort a music library three different ways.
- **Final three:** (1) Sort by length; (2) Sort by two rules; (3) Rank with ties

### 37. Project: Image Filters  `project`
- **Learn:** Grids, loops and functions on real pixels
- **Do:** Write filters that darken, invert, mirror and blur a photo.
- **Final three:** (1) Threshold filter; (2) Mirror; (3) Blur using neighbouring pixels

## Unit 6: Text in Depth

### 38. Strings as Sequences
- **Learn:** Indexing and slicing text, immutability, looping over characters
- **Do:** Pull usernames and codes out of longer text.
- **Final three:** (1) Reverse a word; (2) Palindrome check; (3) Read every fifth letter

### 39. String Methods
- **Learn:** split, join, strip, replace, find, startswith, count
- **Do:** Clean up messy sign-up form data.
- **Final three:** (1) Title case by hand; (2) Get the domain from an email; (3) Parse key=value text

### 40. Formatting Output
- **Learn:** Format specs: width, alignment, decimals, thousands, dates, t-strings
- **Do:** Print a departures board that lines up.
- **Final three:** (1) Price list; (2) Progress bar; (3) Safe templates with t-strings

### 41. Unicode and Bytes
- **Learn:** Unicode, ord, chr, encodings, bytes, garbled text
- **Do:** Repair text that was decoded with the wrong encoding.
- **Final three:** (1) Emoji code points; (2) UTF-8 byte counts; (3) Diagnose the wrong decoder

### 42. Project: Ciphers  `project`
- **Learn:** Caesar cipher, letter frequency, brute force
- **Do:** Encrypt a message, then break one without the key.
- **Final three:** (1) Encrypt with any shift; (2) Try all 26 shifts; (3) Break it with letter frequency

## Unit 7: Dictionaries and Sets

### 43. Dictionaries
- **Learn:** Keys and values, adding, updating, KeyError
- **Do:** Store and look up contacts by name.
- **Final three:** (1) Phone book; (2) Update or add; (3) Swap keys and values

### 44. Looping over Dictionaries
- **Learn:** items, keys, values, get, setdefault, merging with |
- **Do:** Update shop stock from a delivery list.
- **Final three:** (1) Cheapest item; (2) Merge two inventories; (3) Default without a KeyError

### 45. Counting and Grouping
- **Learn:** Frequency counts, grouping into lists, inverting
- **Do:** Find the most-used words in a set of song lyrics you write.
- **Final three:** (1) Letter counts; (2) Group by first letter; (3) Find anagrams

### 46. Nested Data
- **Learn:** Dictionaries and lists inside each other, walking real data
- **Do:** Answer questions about a season of league results.
- **Final three:** (1) Deep lookup; (2) Total across all teams; (3) Handle missing values safely
- **Diagram:** A nested structure drawn as a tree

### 47. Sets
- **Learn:** Membership, union, intersection, difference, frozenset
- **Do:** Compare who follows whom on a social network.
- **Final three:** (1) Unique visitors; (2) Missing numbers; (3) Friends in common
- **Diagram:** Overlapping circles for union, intersection and difference

### 48. How Lookup Works
- **Learn:** Hashing, hashable keys, choosing list, tuple, set or dict
- **Do:** Build a small hash table from lists and time it.
- **Final three:** (1) Choose the right container; (2) Why lists can't be keys; (3) Handle a collision
- **Diagram:** Keys hashed into numbered buckets

### 49. Project: Movie Database  `project`
- **Learn:** Modelling data with dictionaries
- **Do:** Build a searchable database with add, find and report commands.
- **Final three:** (1) Search by any field; (2) Top-five report; (3) Undo the last change

---

# Part: Fluency

## Unit 8: Writing Better Python

### 50. List Comprehensions
- **Learn:** Transforming, filtering, when not to use one
- **Do:** Rewrite six loops as comprehensions, and decide why the seventh should stay a loop.
- **Final three:** (1) Squares of even numbers; (2) Flatten a grid; (3) Rewrite an unreadable comprehension

### 51. Dict and Set Comprehensions
- **Learn:** Dict and set comprehensions, generator expressions
- **Do:** Build a lookup table in one expression.
- **Final three:** (1) Word lengths; (2) Invert with grouping; (3) Sum a million values without storing them

### 52. Functions as Values
- **Learn:** Passing functions, lambda, map, filter, key=
- **Do:** Write one sorter that can sort by anything.
- **Final three:** (1) Apply twice; (2) Sort by a computed score; (3) Lambda or def?

### 53. Built-in Functions
- **Learn:** any, all, sum, min, max, sorted, reversed with generators
- **Do:** Replace 60 lines of code with built-ins.
- **Final three:** (1) Valid password; (2) Closest value; (3) Longest common prefix

### 54. *args and **kwargs
- **Learn:** Variable numbers of arguments, unpacking in calls
- **Do:** Write your own version of print.
- **Final three:** (1) Average of any number of values; (2) Pass-through wrapper; (3) Merge settings with overrides

### 55. Pattern Matching
- **Learn:** match and case, patterns, guards, capturing
- **Do:** Interpret text commands for a drone.
- **Final three:** (1) Command parser; (2) Match nested data; (3) Replace a 12-branch if

### 56. Idiomatic Python
- **Learn:** Walrus operator, chained comparisons, unpacking idioms, the Zen of Python
- **Do:** Take correct but clumsy code and make it clear.
- **Final three:** (1) Read until blank; (2) Five idiom swaps; (3) Judge which version is clearer

## Unit 9: Handling Errors

### 57. try and except
- **Learn:** Catching specific errors, keeping try blocks small
- **Do:** Keep a program running when its input is bad.
- **Final three:** (1) Safe division; (2) Ask until valid; (3) Narrow an over-wide except

### 58. else and finally
- **Learn:** else, finally, several except clauses, order
- **Do:** Trace the path through code that fails partway.
- **Final three:** (1) Predict the prints; (2) Always close the file; (3) Order the handlers
- **Diagram:** The paths through try, except, else and finally

### 59. Raising Errors
- **Learn:** raise, custom exceptions, chaining with from
- **Do:** Design clear errors for a payment system.
- **Final three:** (1) Reject impossible ages; (2) Exception hierarchy; (3) Wrap a low-level error helpfully

### 60. Checking First or Trying First
- **Learn:** EAFP versus LBYL, assert, exception groups
- **Do:** Rewrite checks as attempts, and find where that is worse.
- **Final three:** (1) Convert LBYL to EAFP; (2) Assert what must be true; (3) Handle two failures at once

### 61. Using a Debugger
- **Learn:** breakpoint(), pdb, stepping, watching, bisecting a bug
- **Do:** Pause a buggy program and inspect it line by line.
- **Final three:** (1) Find the bad step; (2) Conditional breakpoint; (3) Halve the search until you find it

## Unit 10: The Standard Library

### 62. Importing Modules
- **Learn:** import, from, as, exploring with dir and help
- **Do:** Solve three problems by finding the right module.
- **Final three:** (1) Shuffle a deck; (2) Fix a name clash; (3) Explore an unknown module

### 63. Writing Your Own Module
- **Learn:** Splitting files, __name__ == "__main__", import order
- **Do:** Split a script into three files that still work.
- **Final three:** (1) Importable and runnable; (2) Fix a circular import; (3) Shared constants

### 64. Packages
- **Learn:** Folders, __init__.py, relative imports, project layout, lazy imports
- **Do:** Lay out a real project folder.
- **Final three:** (1) Fix a broken import path; (2) Decide what to expose; (3) src layout
- **Diagram:** A folder tree with import paths

### 65. Maths and Statistics
- **Learn:** math, random, statistics, seeding
- **Do:** Analyse sprint times and simulate a race.
- **Final three:** (1) Distance between points; (2) Repeatable randomness; (3) Median versus mean

### 66. Dates and Times
- **Learn:** datetime, timedelta, formatting, zoneinfo
- **Do:** Schedule a call between Tokyo, Lagos and Lima.
- **Final three:** (1) Days until; (2) Parse three date styles; (3) Handle a daylight-saving change

### 67. collections
- **Learn:** Counter, defaultdict, deque, namedtuple, ChainMap
- **Do:** Replace four hand-written structures.
- **Final three:** (1) Top three words; (2) Rolling window; (3) Rotate a rota

### 68. itertools
- **Learn:** count, cycle, chain, groupby, product, combinations, batched
- **Do:** Generate every possible menu, then find the best one.
- **Final three:** (1) All pairs; (2) Run-length encoding; (3) Every 4-digit code

### 69. functools
- **Learn:** partial, reduce, cache, singledispatch
- **Do:** Speed up a slow function with one line.
- **Final three:** (1) Preset converter; (2) Product of a list; (3) Cache and measure

### 70. Regular Expressions
- **Learn:** Character classes, repetition, anchors
- **Do:** Pull every phone number out of a page of text.
- **Final three:** (1) Find years; (2) Validate a number plate; (3) Greedy versus lazy

### 71. Regex Groups and Substitution
- **Learn:** Groups, named groups, sub, flags, lookahead, when not to use regex
- **Do:** Reformat ten thousand inconsistent dates.
- **Final three:** (1) Swap first and last names; (2) Redact emails; (3) Split a sum into tokens

## Unit 11: Files and Data

### 72. Text Files
- **Learn:** Reading and writing, with, modes, encodings
- **Do:** Give a game a save file.
- **Final three:** (1) Line counter; (2) Append to a log; (3) Copy while cleaning

### 73. Paths and Folders
- **Learn:** pathlib, folders, globbing, moving files
- **Do:** Sort a downloads folder by file type.
- **Final three:** (1) Largest files; (2) Rename in bulk; (3) Undo a clean-up

### 74. CSV Files
- **Learn:** csv, headers, DictReader, quoting problems
- **Do:** Clean and summarise a café's sales data.
- **Final three:** (1) Total by item; (2) Handle commas in quotes; (3) Join two tables

### 75. JSON
- **Learn:** load, dump, nesting, what JSON can't store
- **Do:** Save and restore an app's settings.
- **Final three:** (1) Pretty-print; (2) Round-trip a date; (3) Reshape an API reply

### 76. Binary Data
- **Learn:** Binary files, bytes, bytearray, memoryview, struct, why pickle is risky
- **Do:** Read an image header by hand and hide a message in its pixels.
- **Final three:** (1) Identify file types; (2) Pack a record; (3) Why never to unpickle a stranger's file

### 77. SQL Databases
- **Learn:** sqlite3, tables, queries, parameters, injection
- **Do:** Build a searchable film collection.
- **Final three:** (1) Top rated; (2) Join two tables; (3) Prevent an injection

### 78. Command-Line Tools  `own computer`
- **Learn:** sys.argv, argparse, exit codes, environment variables, stdin
- **Do:** Make a tool you can run by name.
- **Final three:** (1) Word count clone; (2) Friendly errors; (3) Pipe two tools together

### 79. Project: Spending Tracker  `project`
- **Learn:** Files, dictionaries, dates and reporting
- **Do:** Turn a year of bank transactions into answers.
- **Final three:** (1) Monthly totals; (2) Find subscriptions; (3) Flag unusual payments

## Unit 12: Object-Oriented Python

### 80. Classes and Objects
- **Learn:** Classes, instances, __init__, self, attributes
- **Do:** Model players in a game, each with their own stats.
- **Final three:** (1) Two independent counters; (2) Fix a missing self; (3) Model a playing card
- **Diagram:** One class and two instances, each with its own attribute values

### 81. Methods
- **Learn:** Methods, state changes, objects using objects
- **Do:** Program a bank account that never loses money.
- **Final three:** (1) Thermostat; (2) Traffic light; (3) Deck that deals

### 82. Class Attributes and Class Methods
- **Learn:** Class versus instance attributes, classmethod, staticmethod
- **Do:** Count every user your program has created.
- **Final three:** (1) Shared-list trap; (2) Alternative constructors; (3) Which kind of method?

### 83. Properties
- **Learn:** Encapsulation, _names, @property, validation
- **Do:** Stop a sensor object from holding impossible temperatures.
- **Final three:** (1) Read-only field; (2) Celsius and Fahrenheit in sync; (3) Add a check without breaking callers

### 84. Inheritance
- **Learn:** Subclasses, overriding, super()
- **Do:** Model types of user account with different permissions.
- **Final three:** (1) Override one method; (2) Extend, not replace; (3) Fix a missing super()
- **Diagram:** A class tree showing where a method is found

### 85. Polymorphism
- **Learn:** Duck typing, designing to behaviour
- **Do:** Write one function that works with any shape.
- **Final three:** (1) Mixed shapes, total area; (2) A stand-in for a file; (3) Remove an isinstance ladder

### 86. Composition
- **Learn:** Building objects from other objects, delegation, composition versus inheritance
- **Do:** Replace a tangled class tree with smaller parts.
- **Final three:** (1) Swap a part while running; (2) Delegate cleanly; (3) Diagnose a bad hierarchy

### 87. Printing and Comparing Objects
- **Learn:** __repr__, __str__, __eq__, __hash__
- **Do:** Make your objects print and compare the way people expect.
- **Final three:** (1) Useful repr; (2) Equal but not identical; (3) Objects as dictionary keys

### 88. Operator Overloading
- **Learn:** __add__, __lt__, NotImplemented
- **Do:** Build vectors that work with +, * and ==.
- **Final three:** (1) Money that refuses to mix currencies; (2) Sortable versions; (3) Right-hand operators

### 89. Custom Containers
- **Learn:** __len__, __getitem__, __contains__, __iter__
- **Do:** Make a playlist class that slices, loops and answers "in".
- **Final three:** (1) Circular list; (2) Lazy squares; (3) Grid with [row, column]

### 90. Dataclasses
- **Learn:** dataclass, defaults, frozen, order, field()
- **Do:** Delete 40 lines from a class you already wrote.
- **Final three:** (1) Inventory item; (2) Mutable default done right; (3) Immutable updates with replace

### 91. Enums
- **Learn:** Enum, Flag, auto, replacing magic strings
- **Do:** Replace loose strings in an order-tracking system.
- **Final three:** (1) Compass turns; (2) Permission flags; (3) Remove magic numbers

### 92. Abstract Classes and Protocols
- **Learn:** Abstract base classes, Protocol, structural typing
- **Do:** Define what counts as a storage backend, then write two.
- **Final three:** (1) Refuse incomplete classes; (2) Protocol for closeable things; (3) Choose ABC or Protocol

### 93. Multiple Inheritance
- **Learn:** The method resolution order, mixins, cooperative super()
- **Do:** Predict which parent class answers, then check.
- **Final three:** (1) Read an MRO; (2) Logging mixin; (3) Untangle a diamond
- **Diagram:** A diamond of classes with the search order numbered

### 94. Project: Turn-Based Game  `project`
- **Learn:** Object design from scratch
- **Do:** Design characters, moves and a battle system that others can extend.
- **Final three:** (1) Status effects; (2) A new character without touching old code; (3) A computer opponent

---

# Part: Mastery

## Unit 13: Iterators and Decorators

### 95. Iterators
- **Learn:** Iterables, iterators, iter(), next(), StopIteration
- **Do:** Rebuild the for loop out of while.
- **Final three:** (1) Predict an exhausted iterator; (2) Countdown iterator; (3) Peek without consuming

### 96. Generators
- **Learn:** yield, generator state, infinite sequences
- **Do:** Generate an endless sequence and use only the part you need.
- **Final three:** (1) Fibonacci stream; (2) Read in chunks; (3) When does the code run?
- **Diagram:** A timeline of control passing between caller and generator

### 97. Generator Pipelines
- **Learn:** Chained generators, yield from, laziness and memory
- **Do:** Process a file that is bigger than memory.
- **Final three:** (1) Three-stage pipeline; (2) Flatten any depth; (3) Sliding windows

### 98. Two-Way Generators
- **Learn:** send, throw, close, generators as state machines
- **Do:** Build a running average that accepts values as they arrive.
- **Final three:** (1) Averager; (2) Traffic-light states; (3) Clean shutdown

### 99. Closures
- **Learn:** Closures, nonlocal, function factories, late binding
- **Do:** Write a function that creates other functions.
- **Final three:** (1) Counter without a class; (2) Loop-variable trap; (3) Closure or class?

### 100. Decorators
- **Learn:** Decorators, wraps, common uses
- **Do:** Time, log and retry any function without editing it.
- **Final three:** (1) Timer; (2) Require login; (3) Preserve the name

### 101. Advanced Decorators
- **Learn:** Decorators with arguments, stacking, class decorators
- **Do:** Build @retry(times=3) and a plugin registry.
- **Final three:** (1) Order of stacking; (2) Rate limiter; (3) Register plugins

### 102. Context Managers
- **Learn:** __enter__, __exit__, contextlib
- **Do:** Write a with block of your own.
- **Final three:** (1) Stopwatch; (2) Temporary folder change; (3) Roll back on error

### 103. Recursion
- **Learn:** Base cases, the call stack, limits
- **Do:** Draw a fractal tree with a function that calls itself.
- **Final three:** (1) Folder sizes; (2) Tower of Hanoi; (3) All arrangements
- **Diagram:** The call stack growing and shrinking

### 104. Dynamic Programming
- **Learn:** Memoisation, overlapping subproblems, tabulation
- **Do:** Take a program from hours to milliseconds.
- **Final three:** (1) Climbing stairs; (2) Fewest coins; (3) Edit distance
- **Diagram:** Repeated subproblems in a call tree

## Unit 14: How Python Works

### 105. From Source Code to Bytecode
- **Learn:** Parsing, bytecode, the evaluation loop, dis, specialisation
- **Do:** Run bytecode by hand, one instruction at a time.
- **Final three:** (1) Read a dis listing; (2) Write a small stack machine; (3) Why is one version quicker?
- **Diagram:** A value stack before and after each instruction

### 106. Memory and Garbage Collection
- **Learn:** References, reference counting, garbage collection, weakref
- **Do:** Watch reference counts change, then build a cycle that never reaches zero.
- **Final three:** (1) Predict the count; (2) Break a cycle; (3) A cache that forgets
- **Diagram:** Objects and the references between them

### 107. Identity and Mutability
- **Learn:** Identity, interning, mutability, how arguments are passed
- **Do:** Explain five results that surprise experienced programmers.
- **Final three:** (1) Small-integer surprise; (2) Tuple holding a list; (3) What does += do here?

### 108. How Numbers Are Stored
- **Learn:** Float error, Decimal, Fraction, big integers, complex, bitwise
- **Do:** Find out why 0.1 + 0.2 isn't 0.3, and what banks do about it.
- **Final three:** (1) Compare floats safely; (2) Bit flags; (3) Exact change

### 109. Attribute Lookup
- **Learn:** __dict__, __getattr__, __slots__
- **Do:** Trace a lookup through the instance, its class and its parents.
- **Final three:** (1) Lazy attribute; (2) Slim down a million objects; (3) Proxy object

### 110. Descriptors
- **Learn:** __get__, __set__, __set_name__, how property and methods work
- **Do:** Rebuild @property from nothing.
- **Final three:** (1) Typed field; (2) Cached value; (3) Why methods know self

### 111. Metaclasses
- **Learn:** type(), metaclasses, __init_subclass__, class creation
- **Do:** Create a class without using the class keyword.
- **Final three:** (1) Auto-register subclasses; (2) Enforce a naming rule; (3) Choose the simplest tool

### 112. Inspecting Code
- **Learn:** inspect, ast, the risks of exec and eval, annotations at runtime
- **Do:** Write a tool that checks Python code.
- **Final three:** (1) List every function; (2) Find unused names; (3) A safe calculator with ast

## Unit 15: Professional Python

### 113. Type Hints
- **Learn:** Annotations, Optional, unions, checking with a type checker
- **Do:** Let a checker find three bugs before the program runs.
- **Final three:** (1) Annotate a function; (2) Fix a None bug; (3) Read a checker's complaint

### 114. Advanced Typing
- **Learn:** Generics, TypedDict, Literal, Callable, Self, type aliases
- **Do:** Type a cache that works for any kind of value.
- **Final three:** (1) Generic stack; (2) Type an API reply; (3) Overloads

### 115. Testing
- **Learn:** pytest, arrange-act-assert, edge cases, doctest
- **Do:** Write tests that catch a bug planted in the code.
- **Final three:** (1) Find the edge cases; (2) Test for an exception; (3) Test first, then write

### 116. Advanced Testing  `own computer`
- **Learn:** Fixtures, parametrize, mocks, coverage, property-based tests
- **Do:** Test a weather app without using the internet.
- **Final three:** (1) One test, ten cases; (2) Fake the clock; (3) Find what coverage misses

### 117. Logging
- **Learn:** logging, levels, handlers, warnings
- **Do:** Replace scattered prints with a proper log.
- **Final three:** (1) Choose the level; (2) File and screen at once; (3) Log an exception properly

### 118. Readable Code
- **Learn:** PEP 8, naming, linters, formatters, reviews, documentation
- **Do:** Review a pull request and improve it.
- **Final three:** (1) Rename for meaning; (2) Write a useful docstring; (3) Review a real change

### 119. Virtual Environments and pip  `own computer`
- **Learn:** Virtual environments, pip, uv, versions, lock files
- **Do:** Set up a project from an empty folder.
- **Final three:** (1) Resolve a conflict; (2) Reproduce a setup; (3) Pin or not?

### 120. Publishing a Package  `own computer`
- **Learn:** pyproject.toml, building, entry points, versioning, publishing
- **Do:** Package a tool that a friend can install.
- **Final three:** (1) Add a command; (2) Choose the next version; (3) Fix a broken build

## Unit 16: Concurrency

### 121. Concurrency and Parallelism
- **Learn:** I/O-bound versus CPU-bound work, choosing a tool
- **Do:** Schedule a set of tasks by hand and cut the total time.
- **Final three:** (1) Classify ten tasks; (2) Estimate the speed-up; (3) Choose threads, processes or async
- **Diagram:** Timelines of tasks overlapping and running side by side

### 122. Threads  `own computer`
- **Learn:** threading, races, locks, the GIL and free-threaded Python
- **Do:** Lose money to a race condition, then fix it with a lock.
- **Final three:** (1) Spot the race; (2) Producer and consumer; (3) Avoid a deadlock

### 123. Process Pools  `own computer`
- **Learn:** concurrent.futures, multiprocessing, interpreters, sharing data
- **Do:** Render a fractal on every core.
- **Final three:** (1) Map a pool; (2) Handle one failure; (3) When is it slower?

### 124. async and await
- **Learn:** Coroutines, the event loop, await, gather
- **Do:** Make fifty requests in about the time of one.
- **Final three:** (1) Order of prints; (2) Sequential to concurrent; (3) Find the blocking call

### 125. Async in Practice
- **Learn:** TaskGroup, timeouts, cancellation, queues, async iteration
- **Do:** Build a crawler that respects limits.
- **Final three:** (1) Time out a slow task; (2) Limit to five at once; (3) Cancel cleanly

### 126. Running Other Programs  `own computer`
- **Learn:** subprocess, pipes, exit codes, safety
- **Do:** Automate a chain of command-line tools.
- **Final three:** (1) Capture output; (2) Handle failure; (3) Avoid shell injection

## Unit 17: Algorithms and Performance

### 127. Big-O
- **Learn:** Counting steps, growth, trade-offs
- **Do:** Time algorithms as the input grows and compare the curves.
- **Final three:** (1) Match code to its curve; (2) Hidden loop inside "in"; (3) Rescue a quadratic program
- **Diagram:** Growth curves on one set of axes

### 128. Searching and Sorting
- **Learn:** Binary search, bisect, merge sort, how Python sorts
- **Do:** Write binary search and test its edge cases.
- **Final three:** (1) Insert in order; (2) Search a rotated list; (3) Merge two halves
- **Diagram:** The search range halving at each step

### 129. Stacks, Queues and Heaps
- **Learn:** LIFO, FIFO, heapq, priority queues
- **Do:** Order patients in an emergency room by urgency.
- **Final three:** (1) Balanced brackets; (2) Top ten of a stream; (3) Task scheduler
- **Diagram:** Items entering and leaving each structure

### 130. Graphs
- **Learn:** Adjacency, breadth-first and depth-first search, shortest path
- **Do:** Find the fewest stops between two stations.
- **Final three:** (1) Escape a maze; (2) Count separate groups; (3) Cheapest route
- **Diagram:** A small network with the search order numbered

### 131. Trees
- **Learn:** Nested structures, traversal, tries, search trees
- **Do:** Build autocomplete.
- **Final three:** (1) Depth of a tree; (2) Print by level; (3) Autocomplete
- **Diagram:** A tree with three traversal orders

### 132. Profiling
- **Learn:** timeit, cProfile, tracemalloc, measuring before fixing
- **Do:** Make a program 100 times faster by changing two lines.
- **Final three:** (1) Guess, then measure; (2) Read a profile; (3) Reduce the memory

## Unit 18: Python in the World

### 133. Web APIs  `own computer`
- **Learn:** HTTP, status codes, requests, JSON APIs, keys and secrets
- **Do:** Fetch live weather data and display it.
- **Final three:** (1) Handle a 404; (2) Page through results; (3) Retry politely

### 134. Web Scraping
- **Learn:** HTML structure, parsing, scraping rules and ethics
- **Do:** Turn a messy page into a clean table.
- **Final three:** (1) Collect links; (2) Follow pages; (3) Respect robots.txt

### 135. Building a Web Server  `own computer`
- **Learn:** Requests, responses, routes, a small web framework
- **Do:** Serve a page that answers questions.
- **Final three:** (1) Add a route; (2) Accept a form; (3) Return JSON

### 136. NumPy
- **Learn:** Arrays, vectorised maths, shapes, broadcasting
- **Do:** Redo your image filters and make them far faster.
- **Final three:** (1) Normalise data; (2) Mask and replace; (3) Broadcast a grid

### 137. pandas
- **Learn:** Select, filter, group, join, missing data
- **Do:** Investigate a century of weather records.
- **Final three:** (1) Clean a column; (2) Group and rank; (3) Join and reshape

### 138. Charts
- **Learn:** matplotlib, choosing a chart, honest axes
- **Do:** Answer one question with one clear chart.
- **Final three:** (1) Fix a misleading chart; (2) Compare four cities; (3) Annotate the key point

### 139. Machine Learning Basics
- **Learn:** Training and test data, nearest neighbours, scikit-learn, overfitting
- **Do:** Write a classifier by hand, then use a library.
- **Final three:** (1) Measure accuracy honestly; (2) Choose k; (3) Spot the data leak
- **Diagram:** Labelled points with a new point and its neighbours

### 140. Capstone: Plan  `project` `own computer`
- **Learn:** Requirements, design, splitting work, first tests
- **Do:** Choose a project and turn the idea into a plan you can build.
- **Final three:** (1) Write the user stories; (2) Sketch the modules; (3) Set up the skeleton

### 141. Capstone: Build  `project` `own computer`
- **Learn:** Iterating, testing, debugging, refactoring
- **Do:** Build the working core of your project.
- **Final three:** (1) Core feature with tests; (2) Second feature; (3) Refactor safely

### 142. Capstone: Release  `project` `own computer`
- **Learn:** Polish, documentation, packaging, what to learn next
- **Do:** Release it and show somebody.
- **Final three:** (1) Write the readme; (2) Ship version 1.0; (3) Fix the first bug report
