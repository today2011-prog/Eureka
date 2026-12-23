# Eureka style guide

For high school students.

## Tone

- Write the way a good teacher talks to a 16-year-old: direct, friendly, never cute.
- No mascots, no storylines, no pretend missions, no talking to the learner as if they were small.
- Use the real terms (function, argument, string, expression) as soon as the learner has seen the thing they name.
- Set exercises in things students know: school, phones, sport, music, games, money, travel.
- Praise is short and true: "Correct.", "Exactly." No exclamation marks.
- When an answer is wrong, talk about that mistake. Don't console and don't joke.

## Analogies

- Default: none. Explain what Python does, with an example that can be run.
- Use one only when the plain explanation has been tried and is still hard to follow. One sentence, then drop it.

## Illustrations

- One is in use: a variable drawn as a name pointing at a box that holds its value (lesson 2).
- A drawing has to explain the concept itself, as that one does. No scenery, no characters, no decoration.
- `CURRICULUM.md` marks the lessons where a diagram would earn its place.
- Draw diagrams with the interface's own colours, line weights and fonts.

## Look

| Thing | Value |
| --- | --- |
| Background, panels | `#141414`, `#1e1e1e`; output panels `#0f0f10` |
| Lines | 2px `#3a3a3a`, rounded corners |
| Action | purple `#9b5cff` for selected and current |
| Correct, wrong, hint | green `#2bcf5a`, red `#ff6b7d`, amber `#ffb020` |
| Type | Onest for text, JetBrains Mono for code. Fraunces italic only for the word "Eureka" |
| Course map | Each lesson is a round key: full colour when done or current, muted when locked. A ring around the current one shows how far through it you are |

Code panels always read top to bottom: a "Python" bar, the code, then the output. When there is a goal, it sits beside the output so the two are easy to compare. Variable boxes take the same place in steps that show them. `frame()` in `js/kinds.js` builds this.

All colours are variables at the top of `css/app.css`.

## Motion and sound

- Motion shows a result: a line of output appearing, a tile moving into place, progress filling up.
- A correct answer gets a green glow, a short chord and a small burst. The end of a lesson gets one larger burst.
- Nothing loops or wobbles for decoration, except the slow shine on the Start button.
- Everything respects the reduced-motion setting, and sound can be switched off.
