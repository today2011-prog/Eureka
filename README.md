# Eureka

An interactive course that teaches Python by doing, for high school students. Plain HTML, CSS and JavaScript, no build step.

**Try it online: <https://today2011-prog.github.io/Eureka/>**

## Open it

Double-click `index.html`. It needs an internet connection the first time, because real Python (about 6 MB, via [Pyodide](https://pyodide.org)) and the fonts are downloaded and then cached by the browser.

For development, serve the folder instead: `python -m http.server 8123`, then open <http://localhost:8123>.

Progress is stored in the browser (localStorage key `eureka:v1`), separately for each address you open it from. To start over, delete that key.

## What is where

| Path | What it is |
| --- | --- |
| `CURRICULUM.md` | The full plan: 142 lessons in 18 units |
| `js/courses/python-plan.js` | Source of that plan. After editing, run `node tools/make-curriculum.js` |
| `js/courses/python/lesson-001.js` to `lesson-003.js` | The lessons built so far: Your First Program, Variables, Numbers and Arithmetic |
| `docs/STYLE_GUIDE.md` | Tone, look, and when an illustration is allowed |
| `docs/LESSON_AUTHORING.md` | How to write the next lesson |
| `js/kinds.js` | The 15 exercise types |
| `js/output.js` | Goal and output panels, plain-language error messages |
| `js/player.js`, `js/home.js` | Lesson screen and course map |
| `js/python.js` | Runs learner code in a worker, stops it after 6 seconds |

Handy while testing: `#/learn/2` opens lesson 2 even if lesson 1 isn't finished, and `#/learn/1/12` opens step 12 of lesson 1.

`archive/illustrated-v1/` is the earlier version with characters and scenes. It stays on the author's computer (see `.gitignore`), so it isn't part of this repository or the website.
