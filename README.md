# Eureka

Interactive courses for high school students who learn best by doing. There are two so far: **Python** and **HL Physics**. Plain HTML, CSS and JavaScript, no build step.

**Try it online: <https://today2011-prog.github.io/Eureka/>**

## Open it

Double-click `index.html`. It needs an internet connection the first time, because the fonts and, for the Python course only, real Python (about 6 MB, via [Pyodide](https://pyodide.org)) are downloaded and then cached by the browser.

For development, serve the folder instead: `python -m http.server 8123`, then open <http://localhost:8123>.

Progress is stored in the browser (localStorage key `eureka:v1`), separately for each address you open it from. All courses share it, and with it the XP and the streak. To start over, delete that key. The key `eureka:course` remembers which course was open last on this device.

## What is where

| Path | What it is |
| --- | --- |
| `CURRICULUM.md` | The full Python plan: 142 lessons in 18 units |
| `CURRICULUM-PHYSICS.md` | The full HL Physics plan: 206 lessons in 28 units |
| `js/courses/python-plan.js`, `js/courses/physics-plan.js` | Sources of those plans. After editing, run `node tools/make-curriculum.js` |
| `js/courses/python/lesson-001.js` to `lesson-003.js` | The Python lessons built so far: Your First Program, Variables, Numbers and Arithmetic |
| `js/courses/physics/lesson-001.js` | The physics lesson built so far: Motion in a Straight Line |
| `js/courses.js` | The list of courses, which one is open, and how addresses are read |
| `docs/STYLE_GUIDE.md` | Tone, look, and when an illustration is allowed |
| `docs/LESSON_AUTHORING.md` | How to write the next lesson in either course |
| `js/kinds.js` | The 15 exercise types made for Python. Some also work without code |
| `js/kinds-physics.js`, `js/physics.js` | The 7 exercise types made for physics, and the graphs, number lines and equations they use |
| `js/output.js` | Goal and output panels, plain-language error messages |
| `js/player.js`, `js/home.js` | Lesson screen; course list and course map |
| `js/python.js` | Runs learner code in a worker, stops it after 6 seconds |
| `js/account.js`, `js/account-config.js`, `firestore.rules` | Optional Google sign-in, which Firebase project it uses, and who may read what |

## Sign-in

Signing in is optional. Progress is always saved on the device first. Signed-in students also get a copy in Firestore, so it follows them between devices. While `firebase` in `js/account-config.js` is `null`, there is no sign-in button.

The live site uses the Firebase project `eureka-80adb` on the free plan, with its data stored in the United States. After changing `firestore.rules`, publish the new version in the Firebase console too: pushing to GitHub doesn't do that.

To set it up again elsewhere: create a Firebase project, enable Google under Authentication, add the site's address to Authentication's authorized domains, create a Firestore database, publish `firestore.rules`, and put the web app's config in `js/account-config.js`. Sign-in needs a web address, so it stays hidden when `index.html` is opened as a file.

## Addresses

| Address | Opens |
| --- | --- |
| `#/` | The course that was open last |
| `#/courses` | The list of courses |
| `#/python`, `#/physics` | The map of that course |
| `#/learn/physics/1` | A lesson, even if the ones before it aren't finished |
| `#/learn/physics/1/12` | Step 12 of that lesson, handy while testing |
| `#/learn/1`, `#/learn/1/12` | The same for Python. Links from before there were two courses keep working |

To add another course, copy the shape of `js/courses/physics-plan.js` and add its script to `index.html`.

## HL Physics

The course covers the content of IB Diploma Physics, Higher Level (first assessment 2025). Eureka is independent: it isn't affiliated with or endorsed by the International Baccalaureate. All explanations and problems are written for Eureka.

`archive/illustrated-v1/` is the earlier version with characters and scenes. It stays on the author's computer (see `.gitignore`), so it isn't part of this repository or the website.
