/* Lesson 2: Variables.  Assignment, names, reassignment, NameError. */
(function () {
  const E = window.Eureka;
  const bare = src => src.replace(/"[^"\n]*"|'[^'\n]*'/g, '""'); // the code with the contents of every string removed
  const times = (src, n) => (bare(src).match(new RegExp(`(?<![\\w.])${n}(?![\\w.])`, 'g')) || []).length; // how often a number is typed
  const reads = (r, name) => r.facts.reads.includes(name);
  const usesFor = (r, name) => r.facts.sets.filter(s => s[0] === name).flatMap(s => s[1]); // names used to work out a variable

  const STORAGE = 'total = 128\nsystem = 22\nphotos = 41\napps = 37\n';
  const FREE = STORAGE + 'free = total - system - photos - apps\nprint("Free space:", free, "GB")\n';

  E.lessons = E.lessons || {};
  E.lessons['py-002'] = {
    id: 'py-002',
    version: 1, // raise this when steps are added, removed or reordered
    steps: [
      { id: 'copies', kind: 'code', title: 'Change every copy',
        text: 'This is the storage program from the end of lesson 1. The clips are now 15 minutes long instead of 12. Update it to match the goal.',
        goal: 'One clip: 1950 MB\nAll clips: 7800 MB\nSpace left: 2200 MB', lines: 3,
        starter: 'print("One clip:", 12 * 130, "MB")\nprint("All clips:", 4 * 12 * 130, "MB")\nprint("Space left:", 10000 - 4 * 12 * 130, "MB")',
        solution: 'print("One clip:", 15 * 130, "MB")\nprint("All clips:", 4 * 15 * 130, "MB")\nprint("Space left:", 10000 - 4 * 15 * 130, "MB")',
        test: (r, src) => (times(src, 15) >= 3 || Object.keys(r.vars).length ? null : 'The output is right, but keep the calculations. Only the length of a clip needs to change.'),
        hints: ['The length of a clip appears once on every line.', 'Change all three `12`s to `15` and leave the other numbers alone.'],
        why: 'The same number was written in three places. Miss one, and the program still runs but gives a wrong answer without any warning.\n\nA **variable** fixes this. It stores a value under a name, so you write the value once and use the name everywhere else.' },

      { id: 'once', kind: 'code', title: 'Change it once',
        text: 'Here is the same program with the length stored in a variable on line 1. Make the clips 10 minutes long.',
        goal: 'One clip: 1300 MB\nAll clips: 5200 MB\nSpace left: 4800 MB', lines: 4,
        starter: 'minutes = 15\nprint("One clip:", minutes * 130, "MB")\nprint("All clips:", 4 * minutes * 130, "MB")\nprint("Space left:", 10000 - 4 * minutes * 130, "MB")',
        solution: 'minutes = 10\nprint("One clip:", minutes * 130, "MB")\nprint("All clips:", 4 * minutes * 130, "MB")\nprint("Space left:", 10000 - 4 * minutes * 130, "MB")',
        test: r => (r.vars.minutes === '10' && r.facts.reads.filter(n => n === 'minutes').length >= 3 ? null : 'The output matches, but line 1 is the only line that needs to change.'),
        done: 'One change instead of three.',
        hints: ['Lines 2 to 4 all use `minutes`, so you only need to change what it stores.', 'Line 1 should be `minutes = 10`.'] },

      { id: 'parts', kind: 'hotspots', title: 'The parts of an assignment',
        text: 'A line that stores a value is called an **assignment**. Select each part.',
        html: '<div class="big"><span class="t-name" data-hot="name">minutes</span> <span class="t-op" data-hot="eq">=</span> <span class="t-num" data-hot="val">15</span></div>',
        spots: {
          name: { title: 'Variable name', text: 'A name you choose. After this line, you can write `minutes` wherever you want the value.' },
          eq: { title: 'Assignment operator', text: 'An instruction: store the value on the right under the name on the left. In maths, `=` says two things are equal. In Python it doesn\'t.' },
          val: { title: 'Value', text: 'What gets stored. It can be a number, a string or a calculation. Python works a calculation out first and stores the result.' },
        } },

      { id: 'boxes', kind: 'scrub', title: 'What Python remembers',
        text: ['Each variable is drawn as a name pointing at a box that holds its value.', 'Stop the slider at the last moment before `coins` exists.'],
        code: ['player = "Maya"', 'level = 7', 'coins = 250', 'print(player, coins)'],
        sets: [['player', '"Maya"'], ['level', '7'], ['coins', '250'], null], out: [null, null, null, 'Maya 250'], stopAt: 2,
        nudge: v => (v < 2 ? '`coins` doesn\'t exist here, but there\'s a later moment when it still doesn\'t.' : '`coins` already has a box at this point.'),
        hints: ['Watch for the moment the `coins` box appears, then go back one line.'],
        why: 'A variable doesn\'t exist until Python runs the line that assigns it. Using its name before that causes a `NameError`.\n\nLines 1 to 3 didn\'t print anything. Storing a value and showing it are separate jobs.' },

      { id: 'tiles', kind: 'tiles', title: 'Store it, then print it',
        text: 'Store the room number in a variable called `room`, then print the variable. You won\'t need every piece.',
        goal: 'Next class: B12', lines: [[null, null, null], ['print("Next class:", ', null, ')']],
        bank: ['B12', '=', '"room"', 'room', '"B12"', 'room'], solution: ['room', '=', '"B12"', 'room'],
        test: r => (r.vars.room === '\'B12\'' && reads(r, 'room') ? null : 'The output matches, but `room` should store the room number, and line 2 should use `room`.'),
        hints: ['The name goes on the left of the `=`. It never has quotes.', 'The room number is text, so it does need quotes.'],
        why: 'On line 1, `room` is being given a value. On line 2, Python meets the same name, looks up what it holds and hands `"B12"` to `print`.' },

      { id: 'store', kind: 'code', title: 'Write both lines',
        text: 'Store the number 64 in a variable called `battery`. Then use the variable to print the line in the goal.',
        goal: 'Battery level: 64', starter: '', placeholder: 'Type your code here', lines: 3, solution: 'battery = 64\nprint("Battery level:", battery)',
        test: r => (!('battery' in r.vars) ? 'The output is right, but there\'s no variable called `battery` yet.' : !reads(r, 'battery') ? 'The output is right, but the `print` line has its own 64. Use `battery` there instead.' : null),
        hints: ['Line 1 stores the number: name, `=`, value.', 'Line 2 prints two values with a comma between them: some text, then the variable.'] },

      { id: 'quoted', kind: 'predict', title: 'Name or text?',
        text: 'Type exactly what each `print` line outputs.',
        code: ['city = "Oslo"', 'print(city)', 'print("city")', 'print("city:", city)'], answers: [null, 'Oslo', 'city', 'city: Oslo'],
        nudges: [null, 'Line 2 has no quotes, so `city` is a name. What does it hold?', 'The quotes on line 3 make it a string, so Python doesn\'t look anything up.', 'Line 4 prints two values: a string, then whatever the variable holds.'],
        hints: ['Find the quotes first. A word inside quotes is only text.', 'A word without quotes is a name. Python replaces it with the value it holds.'],
        why: 'Quotes decide how Python reads a word. With quotes it\'s text. Without quotes it\'s a name, and Python looks up its value.' },

      { id: 'silent', kind: 'rows', title: 'Count the lines',
        text: 'How many lines of output will this program produce? Blank lines count.',
        code: ['team = "Falcons"', 'print("Team")', 'print(team)', 'points = 12', 'print()', 'print("Points", points)'], answer: 4,
        nudge: n => (n === 6 ? 'There are six lines of code. Do all of them print something?' : n === 5 ? 'It\'s fewer than that. Line 6 has two values, but it\'s a single `print`.' : n === 3 ? 'Close. What does `print()` do with nothing between its parentheses?' : n < 3 ? 'It\'s more than that. Count every `print`.' : 'It\'s fewer than that. Only `print` produces output here.'),
        hints: ['Go through line by line and ask whether it stores something or prints something.'],
        why: 'Assignments are silent. They change what Python remembers, and nothing shows up until a `print` asks for it.' },

      { id: 'names', kind: 'sort', title: 'Valid name or not?',
        text: 'Python has rules about what a variable can be called. Decide whether each name is allowed.',
        yes: 'Valid', no: 'Not valid',
        items: [
          { t: 'high_score', ok: true, why: 'Letters and underscores are fine. An underscore is the usual way to separate words.' },
          { t: 'high score', ok: false, why: 'A name can\'t contain a space. Python would see two names side by side.' },
          { t: 'player2', ok: true, why: 'Digits are allowed after the first character.' },
          { t: '2nd_player', ok: false, why: 'A name can\'t start with a digit.' },
          { t: 'high-score', ok: false, why: 'Python reads the hyphen as a minus sign: `high` minus `score`.' },
          { t: 'Score', ok: true, why: 'It\'s allowed, but `Score` and `score` are two different names.' },
          { t: 'class', ok: false, why: '`class` is one of 35 words Python keeps for itself. The editor shows them in green.' },
          { t: 'x', ok: true, why: 'One letter is enough, though a longer name usually tells the reader more.' },
          { t: 'price_in_$', ok: false, why: 'Symbols such as `$` aren\'t allowed. Only letters, digits and underscores are.' },
        ],
        why: 'The rules: letters, digits and underscores only, with no digit at the start. Capitals count, and reserved words such as `class`, `if` and `for` are taken.\n\nMost Python programmers also follow a habit: lowercase words joined by underscores, like `high_score`. Pick names that say what the value is.' },

      { id: 'hunt', kind: 'bughunt', title: 'Find the mistake',
        text: 'Each line has one mistake. Select the exact spot where it needs fixing.',
        rounds: [
          { parts: ['"team"', '=', '"Falcons"'], at: ['p0'], fixed: 'team = "Falcons"', hint: 'One side is a name and the other side is text. Which one should have quotes?', why: 'With quotes, `"team"` is a string. You can\'t store a value in a string.' },
          { parts: ['country', '=', 'Norway'], at: ['p2'], fixed: 'country = "Norway"', hint: 'Python looks up every word that has no quotes.', why: 'Without quotes, Python looks for a variable called `Norway` and doesn\'t find one.' },
          { parts: ['top', 'speed', '=', '90'], at: ['g1'], fixed: 'top_speed = 90', hint: 'The value is fine. Look at the name.', why: 'A name can\'t contain a space, so join the words with an underscore.' },
          { parts: ['48', '=', 'score'], at: ['p0', 'p2'], fixed: 'score = 48', hint: 'The equals sign is fine. Look at what\'s on each side of it.', why: 'The two sides were swapped. The name goes on the left and the value on the right.' },
          { parts: ['2nd_lap', '=', '58'], at: ['p0'], fixed: 'lap_2 = 58', hint: 'Check the name against the rules from the last step.', why: 'A name can\'t start with a digit. Moving the number to the end fixes it.' },
        ] },

      { id: 'typo', kind: 'code', title: 'Fix the names', patient: true,
        text: 'Two names in this program don\'t match the variables above them. Run it and follow the error messages.',
        goal: 'Player: Ines\nHigh score: 920', lines: 4,
        starter: 'high_score = 920\nplayer = "Ines"\nprint("Player:", Player)\nprint("High score:", highscore)',
        solution: 'high_score = 920\nplayer = "Ines"\nprint("Player:", player)\nprint("High score:", high_score)',
        hints: ['The last line of the error names the word Python couldn\'t find, and often suggests the right one.', 'Compare each name in the `print` lines with lines 1 and 2, letter by letter.'],
        why: 'Python never guesses. `Player` and `player` are different names, and so are `highscore` and `high_score`.\n\nMost `NameError`s you\'ll see are exactly this: a small difference between where a name was created and where it\'s used.' },

      { id: 'before', kind: 'order', title: 'Order matters',
        text: 'This program uses variables before they have values. Drag the lines so it works.',
        goal: 'Total: 36', lines: ['print("Total:", total)', 'total = tickets * price', 'price = 12', 'tickets = 3'], solution: [2, 3, 1, 0],
        hints: ['Before a line can use a name, an earlier line has to assign it.', 'The line that calculates `total` needs both `tickets` and `price`.'],
        why: 'Python works out the right side first, so `tickets` and `price` both need values before that line runs. Which of those two comes first makes no difference.\n\n`total` stores the result, 36. It doesn\'t store the calculation.' },

      { id: 'free', kind: 'code', title: 'Phone storage calculator',
        text: ['Lines 1 to 4 store the size of a phone and what\'s on it, in GB.', 'Work out the space that\'s left and store it in a variable called `free`. Then print the line in the goal.'],
        goal: 'Free space: 28 GB', starter: STORAGE, lines: 7, solution: FREE.trimEnd(),
        slip: r => (r.vars.free === '184' ? 'Everything on the phone has to be subtracted. `+` adds it back.' : null),
        test: (r, src) => {
          if (/\b28\b/.test(bare(src))) return 'You worked out the 28 yourself. Let Python calculate it from the four variables.';
          if (r.vars.free !== '28') return 'The output is right. Now store the result in a variable called `free` before you print it.';
          if (new Set(usesFor(r, 'free')).size < 4) return 'The result is right. Use the four names in the calculation instead of typing the numbers again.';
          return reads(r, 'free') ? null : 'You\'ve stored the result in `free`. Now use `free` in the `print` line.';
        },
        hints: ['Start from `total` and subtract the other three.', 'Line 5 starts with `free = total - system`. Keep going from there.', 'The `print` line has three values: `"Free space:"`, `free` and `"GB"`.'] },

      { id: 'games', kind: 'code', title: 'Build on a result',
        text: 'You want to install 2 games of 9 GB each. Store the size of one game in `game`, then print the space left after installing both.',
        goal: 'Free space: 28 GB\nAfter installing: 10 GB', starter: FREE, lines: 9, solution: FREE + 'game = 9\nprint("After installing:", free - 2 * game, "GB")',
        slip: r => (/After installing: 19 GB/.test(r.out) ? 'That\'s the space left after one game. You\'re installing two.' : null),
        test: (r, src) => (/\b10\b/.test(bare(src)) ? 'You worked out the 10 yourself. Let Python calculate it.' : r.vars.game !== '9' ? 'The output is right, but store the size of one game in a variable called `game`.' : !reads(r, 'game') ? 'You\'ve stored `game`. Now use it in the calculation.' : null),
        hints: ['`free` already holds the space left before installing. Start from that.', 'Two games take `2 * game`.'],
        why: '`free` holds the result of the first calculation, so the new line can start from it. Larger programs grow this way: small results with clear names, used by the lines below them.' },

      { id: 'update', kind: 'scrub', title: 'Replace a value',
        text: ['You can assign to the same name again. The new value replaces the old one.', 'Stop when the last thing printed is 25, but `score` holds something else.'],
        code: ['score = 10', 'score = 25', 'print(score)', 'score = 40', 'print(score)'],
        sets: [['score', '10'], ['score', '25'], null, ['score', '40'], null], out: [null, null, '25', null, '40'], stopAt: 4,
        nudge: v => (v < 3 ? 'Nothing has been printed yet.' : v === 3 ? 'The last thing printed is 25, but `score` is still 25 too.' : 'Now the last thing printed is 40.'),
        hints: ['You need a moment after a `print` and after another assignment.'],
        why: 'There is only one `score`, and it holds one value at a time. Once line 2 runs, the 10 is gone.\n\nThe 25 stayed on the screen because `print` shows the value a variable has at that moment. Changing the variable later doesn\'t change what was already printed.' },

      { id: 'itself', kind: 'table', title: 'Update from the old value',
        text: 'Python works out the right side first, then stores the result under the name on the left. Fill in what `score` holds after each line.',
        code: ['score = 10', 'score = score + 5', 'score = score * 2', 'print(score)'], vars: ['score'], answers: [['score', '10'], ['score', '15'], ['score', '30'], '30'],
        nudges: ['this one stores the number exactly as written.', 'take the value from the row above and add 5.', 'the right side uses the current value of `score`, not the 10 from line 1.', 'it prints whatever `score` holds by now.'],
        hints: ['Cover up everything except the current line and the value in the row above it.'],
        why: 'As maths, `score = score + 5` is impossible, because no number is 5 more than itself. As an instruction it makes sense: take what `score` holds now, add 5, and store the result as the new `score`.' },

      { id: 'count', kind: 'code', title: 'Keep a count up to date',
        text: 'An account gains 340 followers, then loses 25. Replace the empty line with code that updates `followers`, so that Python does the calculation.',
        goal: 'Before: 1200\nAfter: 1515', lines: 5,
        starter: 'followers = 1200\nprint("Before:", followers)\n\nprint("After:", followers)',
        solution: 'followers = 1200\nprint("Before:", followers)\nfollowers = followers + 340 - 25\nprint("After:", followers)',
        slip: r => (/After: 1200\b/.test(r.out) ? '`followers` still holds 1200. A calculation only counts if you store it, so start the line with `followers =`.' : /After: (315|340|-25)\b/.test(r.out) ? 'That replaced the old count. Start from it instead: `followers + 340`.' : /After: 1540\b/.test(r.out) ? 'The 340 are in. Now take away the 25 who left.' : null),
        test: (r, src) => (times(src, 1515) ? 'You worked out the 1515 yourself. Let Python calculate it from the old value.' : r.vars.followers !== '1515' ? 'The output matches, but `followers` itself wasn\'t updated. Store the new count before the last line.' : !usesFor(r, 'followers').includes('followers') ? 'The output matches. Now use the old value of `followers` in the calculation, so you don\'t repeat the 1200.' : null),
        hints: ['The new line has the same shape as `score = score + 5`.', 'You can do it on one line or two. Both numbers have to be applied to `followers`.'] },

      { id: 'stale', kind: 'predict', title: 'Does the total follow?', boxes: 2,
        text: 'Read all four lines, then type what the last one prints.',
        code: ['price = 20', 'total = price * 3', 'price = 50', 'print(total)'], answers: [null, null, null, '60'],
        nudges: [null, null, null, v => (v === '150' ? 'What was `price` when line 2 ran? And does any later line assign to `total`?' : 'Go line by line. What does `total` hold once line 2 has run?')],
        hints: ['Write down `price` and `total` after each line.', 'Only a line that starts with `total =` can change `total`.'],
        why: 'Line 2 ran once, when `price` was 20, and stored 60. Python doesn\'t keep the calculation, so it can\'t run it again when `price` changes.\n\nA variable changes only when a line assigns to it.' },

      { id: 'fresh', kind: 'order', title: 'Use the new price',
        text: 'This is the same program. Move one line so that the total uses the new price.',
        goal: '150', lines: ['price = 20', 'total = price * 3', 'price = 50', 'print(total)'], solution: [0, 2, 1, 3],
        hints: ['When the calculation runs, `price` should already hold 50.'],
        why: 'No line changed, only the order. When a result looks out of date, check whether it was calculated before or after its inputs changed.' },

      { id: 'copy', kind: 'table', title: 'Copy a value',
        text: 'A variable can get its value from another variable. Fill in the table.',
        code: ['today = 52', 'best = today', 'today = 47', 'print(best, today)'], vars: ['today', 'best'], answers: [['today', '52'], ['best', '52'], ['today', '47'], '52 47'],
        nudges: ['this one stores the number exactly as written.', 'the right side is a name. What does it hold at this moment?', 'this one stores the number exactly as written.', 'two values with a space between them. Look up the column for the latest value of each.'],
        hints: ['Line 2 looks up `today`, finds a number and stores that number in `best`.', 'Line 3 only assigns to `today`.'],
        why: 'The two variables aren\'t linked. After line 2 they both hold 52, and line 3 changes only `today`.\n\nThat makes this a good way to keep an old value before you replace it.' },

      { id: 'which', kind: 'lines', title: 'What changes it?', rows: 3,
        text: 'Select every line that stores a value in `lives`.',
        code: ['lives = 3', 'print(lives - 1)', 'lives = lives - 1', 'lives + 5', 'bonus = lives + 1', 'print("lives = 9")', 'print(lives)'], answer: [1, 3],
        nudge: p => (p.includes(2) || p.includes(7) ? 'A `print` line shows a value. It doesn\'t store one.' : p.includes(4) ? 'Line 4 calculates something, but there\'s no `=` to store it.' : p.includes(5) ? 'Which name is on the left of the `=` on line 5?' : p.includes(6) ? 'Line 6 has an `=`, but it\'s inside quotes.' : 'There\'s one more. Look for `lives` on the left of an `=`.'),
        hints: ['Look for the name on the left of an `=`, outside any quotes.'],
        why: 'Only `lives =` changes `lives`. Printing it or using it in a calculation leaves it as it was.\n\nLine 4 is legal but useless: Python works out the result and throws it away.' },

      { id: 'space', kind: 'choice', title: 'What will it output?',
        text: 'There\'s a mistake on line 3. What appears when you run this program?',
        code: ['print("Checking out")', 'total_price = 30', 'print("Total:", total price)'],
        options: [
          { out: ['Checking out', { err: 'NameError' }], why: 'A `NameError` is about one name that Python can\'t find. How many names does Python see on line 3?' },
          { out: ['Checking out', { err: 'SyntaxError' }], why: 'That\'s the right kind of error. When does Python find it: before line 1 runs, or after?' },
          { out: ['Checking out', 'Total: 30'], why: 'To Python, `total price` and `total_price` have nothing to do with each other.' },
          { out: [{ err: 'SyntaxError' }], why: '' },
        ], answer: 3,
        hints: ['A name can\'t contain a space, so line 3 has two names side by side.', 'Think back to the missing quote in lesson 1. When did Python notice it?'],
        why: 'Two names with nothing between them break the grammar of the language. Python checks the grammar of the whole file first, so nothing runs.\n\nWith a typo such as `total_prise`, the grammar would be fine. Python would print `Checking out` and then stop with a `NameError`.' },

      { id: 'tidy', kind: 'code', title: 'Give the numbers names',
        text: ['This works out the cost of a concert for 4 people: $15 for each ticket, plus a booking fee of $2 each.', 'Rewrite it so that each number is stored once, in `people`, `ticket` and `fee`. Then change it to 6 people.'],
        goal: 'Tickets: 90\nFees: 12\nTotal: 102', lines: 7,
        starter: 'print("Tickets:", 4 * 15)\nprint("Fees:", 4 * 2)\nprint("Total:", 4 * 15 + 4 * 2)',
        solution: 'people = 6\nticket = 15\nfee = 2\nprint("Tickets:", people * ticket)\nprint("Fees:", people * fee)\nprint("Total:", people * ticket + people * fee)',
        test: (r, src) => {
          for (const [n, v] of [['people', '6'], ['ticket', '15'], ['fee', '2']]) {
            if (!(n in r.vars)) return `The output is right. Now store the ${v} in a variable called \`${n}\`.`;
            if (r.vars[n] !== v) return `The output matches, but \`${n}\` should hold ${v}.`;
            if (times(src, v) > 1) return `The number ${v} is still typed more than once. Use \`${n}\` in the calculations.`;
          }
          const extra = r.facts.numbers.find(n => ![6, 15, 2].includes(n));
          return extra != null ? `There's still a ${extra} typed into the code. Work it out from your variables.` : null;
        },
        hints: ['Put three assignments at the top, then replace the numbers in the `print` lines with names.', 'The first calculation becomes `people * ticket`.'],
        why: 'Now the names explain what the numbers mean, and each value lives in one place. Whoever changes this program next only needs to look at the top.' },

      { id: 'own', kind: 'code', title: 'Write your own calculator', keep: 'program',
        text: ['Use at least three variables, and calculate at least one of them from the others. Print the results with labels, on three or more lines.', 'Some ideas: how much you can save by summer, what a trip would cost, or how many hours you spend on your phone in a year.'],
        starter: '', placeholder: 'Type your code here', lines: 8,
        solution: 'hours_a_day = 3\ndays = 365\nhours = hours_a_day * days\nprint("Hours a day:", hours_a_day)\nprint("Hours a year:", hours)\nprint("After 5 years:", hours * 5)',
        test: r => {
          const names = Object.keys(r.vars), out = r.out.split('\n').filter(l => l.trim()).length;
          if (names.length < 3) return `That's ${names.length} variable${names.length === 1 ? '' : 's'} so far. Use at least three.`;
          if (!r.facts.sets.some(([n, used]) => used.some(u => u !== n && names.includes(u)))) return 'Good so far. Now calculate one variable from the others, such as `cost = nights * price`.';
          if (out < 3) return `So far it prints ${out} line${out === 1 ? '' : 's'}. Aim for three or more.`;
          return r.facts.reads.some(n => names.includes(n)) ? null : 'Use your variables in the `print` lines.';
        },
        done: 'Nice work. You\'ll see this one again at the end.',
        hints: ['Start with the numbers you know, one variable for each.', 'Then add a line that combines them, such as `total = weeks * saving`, and print it with a label.'] },

      /* ── Final problems ── */
      { id: 'final-1', final: true, kind: 'code', title: 'Swap two values',
        text: 'These players are on the wrong sides. Replace the empty line with code that swaps the two values. Leave the other lines alone, and don\'t type either player\'s name again.',
        goal: 'Left: Zoe\nRight: Kai', lines: 7,
        starter: 'left = "Kai"\nright = "Zoe"\n\nprint("Left:", left)\nprint("Right:", right)',
        solution: 'left = "Kai"\nright = "Zoe"\nold = left\nleft = right\nright = old\nprint("Left:", left)\nprint("Right:", right)',
        slip: r => (r.vars.left === r.vars.right ? `Now both variables hold ${r.vars.left.replace(/'/g, '"')}. The other value was replaced before you used it. Where could you keep it?` : r.vars.left === '\'Kai\'' && r.vars.right === '\'Zoe\'' ? 'Nothing has been swapped yet. `left` still holds `"Kai"`.' : null),
        test: (r, src) => ((src.match(/Kai/g) || []).length > 1 || (src.match(/Zoe/g) || []).length > 1 ? 'The output matches, but each player\'s name should be typed only once. Move the values using the variables.' : r.vars.left !== '\'Zoe\'' || r.vars.right !== '\'Kai\'' ? 'The output matches, but `left` and `right` still hold their old values. Swap the values, not the `print` lines.' : null),
        hints: ['Try `left = right` and run it. What happened to `"Kai"`?', 'Copy one value into a third variable before you replace it.', 'It takes three lines. The first could be `old = left`.'],
        why: 'Assigning to `left` wipes out its old value, so you have to save it somewhere first. That\'s what the third variable is for.\n\nPython also has a shortcut, which you\'ll meet when you get to tuples: `left, right = right, left`.' },

      { id: 'final-2', final: true, kind: 'table', title: 'Trace it by hand',
        text: 'Work out what each line stores, then what the last line prints. For a variable the line doesn\'t change, look back up its column.',
        code: ['x = 3', 'y = 8', 'x = x + y', 'y = x - y', 'x = x - y', 'y = y * x', 'x = x - 10', 'y = y + x', 'print(x, y)'], vars: ['x', 'y'],
        answers: [['x', '3'], ['y', '8'], ['x', '11'], ['y', '3'], ['x', '8'], ['y', '24'], ['x', '-2'], ['y', '22'], '-2 22'],
        nudges: ['this one stores the number exactly as written.', 'this one stores the number exactly as written.', 'add the latest values of `x` and `y`.', 'the right side uses the new `x` and the old `y`.', 'both variables have changed since line 2. Use their latest values.', 'multiply the latest values of `y` and `x`.', 'the answer is below zero, and that\'s fine.', 'adding a negative number makes the result smaller.', 'two values with a space between them, `x` first.'],
        hints: ['For each line, first replace the names on the right with their latest values. Then do the maths.', 'The latest value of a variable is the lowest one filled in above the current row.'],
        why: 'Look again at lines 3 to 5. `x` and `y` started as 3 and 8, and after line 5 they were 8 and 3. That\'s a swap without a third variable. It only works with numbers, so the version from the last problem is the one to remember.' },

      { id: 'final-3', final: true, kind: 'code', title: 'Fix the receipt',
        text: ['A pizza order went from 2 pizzas to 3, and the food is now $5 off. The program runs, but its receipt is out of date.', 'Fix it without typing any of the results. It has to stay correct if the number of pizzas changes again.'],
        goal: 'Food: 28\nDelivery: 4\nTotal: 32', lines: 10,
        starter: 'pizza = 11\ncount = 2\ndelivery = 4\nfood = pizza * count\ntotal = food + delivery\ncount = 3\nfood = food - 5\nprint("Food:", food)\nprint("Delivery:", delivery)\nprint("Total:", total)',
        solution: 'pizza = 11\ncount = 3\ndelivery = 4\nfood = pizza * count\nfood = food - 5\ntotal = food + delivery\nprint("Food:", food)\nprint("Delivery:", delivery)\nprint("Total:", total)',
        slip: r => {
          const { food, total } = r.vars;
          if (food === '28' && total === '37') return 'The food is right. `total` was calculated before the $5 came off, so it\'s out of date.';
          if (food === '28') return 'The food is right. When `total` was calculated, what did `food` hold?';
          if (food === '17') return 'The food is still the price of 2 pizzas, minus $5. What did `count` hold when `food` was calculated?';
          if (food === '33') return 'That\'s 3 pizzas at full price. The $5 still has to come off.';
          return null;
        },
        test: async (r, src) => {
          if (/(?<![\w.])(28|32|33|37)(?![\w.])/.test(bare(src))) return 'The output is right, but at least one result is typed in. Let Python calculate all of them.';
          const at = [...src.matchAll(/^count\s*=\s*\d+/gm)].pop();
          if (!at) return 'The output is right, but keep the number of pizzas in `count`, so that it can change.';
          // Run it again with a different order, to see whether everything still follows from `count`
          const again = await E.py.run(src.slice(0, at.index) + 'count = 7' + src.slice(at.index + at[0].length)).catch(() => null);
          if (!again || again.error) return null;
          const n = +again.vars.count, food = 11 * n - 5;
          return E.sameOutput(again.out, `Food: ${food}\nDelivery: 4\nTotal: ${food + 4}`) ? null : `It's right for 3 pizzas. With ${n} pizzas it should end with \`Total: ${food + 4}\`, but it prints \`${again.out.trim().split('\n').pop()}\`. Something still isn't calculated from \`count\`.`;
        },
        hints: ['Trace the program. What does `count` hold when `food` is calculated? What does `food` hold when `total` is calculated?', 'You can fix it by moving lines. Nothing has to be rewritten.', 'Set `count` to 3 before the line that calculates `food`, and calculate `total` after the $5 comes off.'],
        done: 'Correct. It also works for 7 pizzas.',
        why: 'Every line was valid, so Python had nothing to complain about. The problem was the order: `food` and `total` were both calculated before the values they depend on had changed.\n\nWhen a program runs but gives a wrong number, trace it. The first row that surprises you is where the mistake is.' },
    ],
    finale: {
      text: 'Your programs can now store values, reuse them and keep them up to date.',
      keep: 'program', keepTitle: 'Your calculator\'s output',
      learned: ['Store a value once and use it by name.', 'Choose names that are valid and easy to read.', 'Update a variable from its old value.', 'Trace a program line by line to see what each variable holds.', 'Spot a result that was calculated too early.', 'Swap two values without losing either one.'],
    },
  };
})();
