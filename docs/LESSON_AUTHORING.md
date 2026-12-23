# Writing a lesson

1. Start from the plan entry in `CURRICULUM.md`. It fixes the concepts and the three final problems.
2. Read `docs/STYLE_GUIDE.md` for tone. The audience is high school students.
3. Create `js/courses/python/lesson-NNN.js` with `E.lessons['py-NNN'] = { id, version, steps, finale }`.
4. Add a `<script>` line for it in `index.html`, before `js/main.js`. The map unlocks it by itself.

Raise `version` whenever steps are added, removed or reordered. Half-finished attempts then restart instead of resuming at the wrong step.

## Shape of a lesson

- 20 to 40 minutes: about 20 to 25 steps, then 3 steps with `final: true`, each harder than the last.
- Do first, explain second. Let the learner try something, then name it. The reasoning goes in `why`.
- One new idea per step. Every idea comes back at least twice, once in a different exercise type.
- No more than 3 `choice` steps. Prefer typing, building, dragging and predicting.
- No analogies by default. The only drawing in use is the variable box (`sets` and `boxes` below).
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
| `text` | A string, or a list of paragraphs. `**bold**` and `` `code` `` work |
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
| `sort` | Judges items one by one | `items: [{ t, ok, why }]`, `yes`, `no` |
| `scrub` | Steps through a program with a slider | `code`, `out` (`null` for a line that prints nothing), `stopAt`, `nudge(position)`, optional `sets`: `['x', '3']` or `null` per line, which draws the variables |
| `rows` | Counts the lines of output | `code`, `answer`, `nudge(count)` |
| `lines` | Selects lines of a program | `code`, `answer`, `nudge(picked)`, `rows` of output to leave room for |
| `choice` | Picks one option | `options: [{ code, out or text, why }]`, `answer`, optional `code` that runs once the answer is right |
| `hotspots` | Selects parts of some code or an error | `html` with `data-hot="id"` on each part, `spots: { id: { title, text } }` |
| `custom` | Anything else, such as a concept diagram | `mount(host, ctx)`; call `ctx.done()` |

Notes on `code`:

- `test` returns a message to reject an answer that prints the right thing the wrong way, or `null` to accept. `result.facts` holds `prints`, `maths`, `numbers`, `strings`, `names`, `ops` (operator names such as `FloorDiv`), `reads` (names whose value is used) and `sets` (each assigned name with the names used to calculate it) found in the source. `result.vars` holds the final value of every variable, written as Python shows it.
- `slip` runs when the output is wrong. Return a message about a specific mistake, or `null` for the standard comparison with the goal.
- `test` can be `async`. `await Eureka.runWith(source, { total: 10000 })` runs the program again with another starting value, which catches results that were typed in by hand.
- `patient: true` makes crashes free. Use it when running, reading the error and trying again is the exercise.
- `keep: 'name'` saves the output so a later step or the finale can use it.

## Before calling it finished

Play the lesson at desktop and phone width, getting each step wrong once. Then paste this in the browser console on any lesson page. It runs every built-in solution through its own checker:

```js
for (const s of Eureka.lessons['py-003'].steps) {
  if (['custom', 'hotspots', 'sort', 'bughunt', 'reduce', 'choice'].includes(s.kind)) continue;
  const host = document.createElement('div'), no = () => {}; document.body.append(host);
  const c = Eureka.kinds[s.kind](host, s, { notes: {}, saveNotes: no, ready: no, done: no, slip: no, say: no, setText: no, press: no });
  await c.reveal(); console.log(s.id, (await c.check()).ok ? 'ok' : 'FAILS'); host.remove();
}
```
