# Writing a lesson

1. Start from the plan entry in `CURRICULUM.md` (Python) or `CURRICULUM-PHYSICS.md` (HL Physics). It fixes the concepts and the three final problems.
2. Read `docs/STYLE_GUIDE.md` for tone. The audience is high school students.
3. Create the lesson file, which sets `E.lessons[id] = { id, version, steps, finale }`:
   - Python: `js/courses/python/lesson-NNN.js`, id `py-NNN`
   - HL Physics: `js/courses/physics/lesson-NNN.js`, id `ph-NNN`
4. Add a `<script>` line for it in `index.html`, before `js/main.js`. The map unlocks it by itself.

Lesson ids are the keys of students' saved progress. Never change one that has been published.

Raise `version` whenever steps are added, removed or reordered. Half-finished attempts then restart instead of resuming at the wrong step.

## Shape of a lesson

- 20 to 40 minutes: about 20 to 25 steps, then 3 steps with `final: true`, each harder than the last.
- Do first, explain second. Let the learner try something, then name it. The reasoning goes in `why`.
- One new idea per step. Every idea comes back at least twice, once in a different exercise type.
- No more than 3 `choice` steps. Prefer typing, building, dragging and predicting.
- No analogies by default. Python lessons use one drawing, the variable box (`sets` and `boxes` below). Physics lessons use graphs, number lines and vectors, because those are the subject itself.
- Wrong answers get a reply about *that* mistake. Never just "wrong".

### Choices that are not obvious

- Every wrong option is something a real beginner would believe.
- Same length, same style, no joke options, no "all of the above".
- Each wrong option has its own `why` that points to the clue without giving the answer.
- Move the right answer around between questions.

## Fields every step can have

| Field | Meaning |
| --- | --- |
| `id`, `kind` | Unique name in the lesson, exercise type |
| `title` | Short heading |
| `text` | A string, or a list of paragraphs. `**bold**`, `` `code` `` and `«equations»` work |
| `figure` | A graph, number line or table shown above the exercise. See "Figures" below |
| `hints` | Shown one at a time by the Hint button. The last one nearly gives it away |
| `why` | Behind the "Why?" button after solving. A blank line starts a new paragraph |
| `done` | Replaces the standard "Correct." for this step |
| `final` | One of the three closing problems |
| `wide` | Wider column, for long lines |

## Exercise types

| Kind | What the learner does | Data |
| --- | --- | --- |
| `code` | Writes and runs real Python | `goal` (shown) or `want` (hidden), `solution`, `starter`, `placeholder`, `lines`, `slip(result, source)`, `test(result, source)`, `fixed`, `keep`, `patient` |
| `tiles` | Builds code from pieces | `goal`, `lines` (with `null` for a slot), `bank`, `solution`, optional `test(result, source)` |
| `predict` | Types what each line prints | `code`, `answers` (`null` for a line that prints nothing), `nudges` (text, or a function of the answer), optional `boxes`: how many variables to show afterwards |
| `table` | Traces a program, one value per line | `code`, `vars`, `answers` (`['x', '3']` for an assignment, `'3 8'` for a print), `nudges` |
| `order` | Drags lines into order | `goal`, `lines`, `solution` |
| `reduce` | Works out an expression, picking which operator runs first | `rounds: [['2 + 3 * 4', note], …]`. Order, results and replies to wrong picks are worked out for you |
| `bughunt` | Selects the broken spot | `rounds: [{ parts, at, fixed, hint, why }]`. `p0` is a piece, `g1` the gap before piece 1 |
| `letters` | Selects the characters that get printed | `code`, `range: [from, to]` |
| `sort` | Judges items one by one | `items: [{ t, ok, why }]`, `yes`, `no`, optional `words: true` when the items are sentences and not code |
| `scrub` | Steps through a program with a slider | `code`, `out` (`null` for a line that prints nothing), `stopAt`, `nudge(position)`, optional `sets`: `['x', '3']` or `null` per line, which draws the variables |
| `rows` | Counts the lines of output | `code`, `answer`, `nudge(count)` |
| `lines` | Selects lines of a program | `code`, `answer`, `nudge(picked)`, `rows` of output to leave room for |
| `choice` | Picks one option | `options: [{ code, out or text, why }]`, `answer`, optional `code` that runs once the answer is right |
| `hotspots` | Selects parts of some code, an error or an equation | `html` with `data-hot="id"` on each part, `spots: { id: { title, text } }`, optional `bar` to replace the word "Python" |
| `custom` | Anything else, such as a concept diagram | `mount(host, ctx)`; call `ctx.done()` |

Notes on `code`:

- `test` returns a message to reject an answer that prints the right thing the wrong way, or `null` to accept. `result.facts` holds `prints`, `maths`, `numbers`, `strings`, `names`, `ops` (operator names such as `FloorDiv`), `reads` (names whose value is used) and `sets` (each assigned name with the names used to calculate it) found in the source. `result.vars` holds the final value of every variable, written as Python shows it.
- `slip` runs when the output is wrong. Return a message about a specific mistake, or `null` for the standard comparison with the goal.
- `test` can be `async`. `await Eureka.runWith(source, { total: 10000 })` runs the program again with another starting value, which catches results that were typed in by hand.
- `patient: true` makes crashes free. Use it when running, reading the error and trying again is the exercise.
- `keep: 'name'` saves the output so a later step or the finale can use it.

## Exercise types for physics

These are in `js/kinds-physics.js`. They work in any lesson, and physics lessons can also use the types above. In all of them, a motion is a list of points `[time, position]` joined by straight lines.

| Kind | What the learner does | Data |
| --- | --- | --- |
| `number` | Types values and chooses their units | `asks` (see below), optional `proof`: a figure that appears once the answers are right |
| `motion` | Moves a clock, or plays it, and stops at the right moment | `rail`, `bodies: [{ name, pts }]` (one or two), `stop: [from, to]`, `nudge(time)`, optional `graph`, `show: 'all'` to show the whole graph from the start, `path: true` to draw the path and the displacement |
| `walk` | Drags a body in real time, which draws its graph | `rail`, `graph`, then either `target` (points to follow) with `band` (allowed distance) and `need` (share of the time inside it, 0.75), or `test(run)` with `start` and `sample` for a free recording |
| `plot` | Drags points up and down to build a graph, then runs it | `graph`, `at` (times), `from` (starting values), `fixed` (how many points can't move), then either `answer` with `tips` (one for each point, about the part that ends there) or `test(points)` with `sample`. Optional `rail` plays the motion, `snap` |
| `arrow` | Drags the ends of a displacement arrow | `rail`, `path` (positions in order), `from`, `to`, `place: [tail, tip]` at the start, optional `snap`, `tip` |
| `sections` | Selects sections of a graph, or whole lines | `graph`, `answer: ['C', 'F']`, `nudge(picked)`. The straight parts get the letters A, B, C… With `by: 'line'` the learner picks lines by their `name`. `one: true` allows one pick |
| `arrange` | Puts the steps of some working in order | `lines`, `after: { line: [[line it needs first, message], …] }`, `solution`. Every order that respects `after` is accepted. Optional `bar`, `start` |

Notes on `number`. Each entry of `asks` is one row:

| Field | Meaning |
| --- | --- |
| `label`, `v`, `unit` | What to find, the value, its unit |
| `tol` | How far off is still right. Without it, 0.6% of the value. Give one for values read from a graph |
| `units` | Units to choose from, when the unit is part of the question. Without it, the unit is printed beside the box |
| `slips` | `[[value, message], …]`: the values that typical mistakes lead to, in the row's own unit |
| `sign` | Message for the right size with the wrong sign |
| `unitTip` | Added to the message about a wrong unit |
| `tip` | For every other wrong value: how to start, without the answer |

- Work out every slip from a mistake that a student would really make, and check that none is within `tol` of the answer.
- Units of the same quantity convert: with `m` and `km` on offer, `1500` m and `1.5` km are both right. New units go in `UNITS` and `KINDS`.
- The box accepts `−2.5`, `-2,5`, `3e8` and `3 × 10^8`. It asks again, without counting a miss, for words, fractions and `1,500`.

### Figures

`figure` (above the exercise) and `proof` take one of these, each with a `title` for the bar:

| Shape | Data |
| --- | --- |
| Graph | `graph: { x: [from, to, step], y: [from, to, step], names: ['t / s', 'x / m'], lines: [{ pts, name, tone }] }`. `tone` is `'a'` (blue) or `'b'` (orange) |
| Number line | `rail: { x: [from, to, step] }`, optional `path: [positions]` |
| Table | `table: [[…], …]`, with the headings in the first row |

- Give the axes round steps, and put every point the learner has to read on a grid line.
- Moving over a graph shows lines to both axes, but no values, so reading them stays the learner's job.
- Labels are written "quantity / unit", as in `t / s`.

### Equations

Put them between `«` and `»` in any text: `«v_{avg} = frac{Δx}{Δt}»`. Letters become italic. `_` and `^` take one character or a group in `{ }`. `frac{}{}`, `sqrt{}` and `text{upright words}` also work. Write units outside the marks, with real superscripts: `m s⁻¹`.

### Physics content

- Follow the topics of the IB guide, but write every sentence, question and number yourself. Don't copy from the guide, from past papers or from mark schemes, and don't suggest that the IB endorses Eureka.
- Recompute every answer a second way, from the text and the figure as the learner sees them.
- Use SI units, a real minus sign (−) and the IB's data booklet values for constants.
- Say when a model stops being true ("only for constant velocity"), in the step that uses it.

## Before calling it finished

Play the lesson at desktop and phone width, getting each step wrong once. Then paste this in the browser console on any lesson page. It runs every built-in solution through its own checker, for both courses:

```js
for (const s of Eureka.lessons['py-003'].steps) {
  if (['custom', 'hotspots', 'sort', 'bughunt', 'reduce', 'choice', 'walk'].includes(s.kind)) continue;
  const host = document.createElement('div'), no = () => {}; document.body.append(host);
  const c = Eureka.kinds[s.kind](host, s, { notes: {}, saveNotes: no, ready: no, done: no, slip: no, say: no, setText: no, press: no });
  await c.reveal(); console.log(s.id, (await c.check()).ok ? 'ok' : 'FAILS'); host.remove();
}
```
