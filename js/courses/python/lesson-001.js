/* Lesson 1: Your First Program.  print(), strings, running order, first errors. */
(function () {
  const E = window.Eureka;
  const bare = src => src.replace(/"[^"\n]*"|'[^'\n]*'/g, '""'); // the code with the contents of every string removed
  const rows = out => out.replace(/\n+$/, '').split('\n').map(l => l.trimEnd());

  E.lessons = E.lessons || {};
  E.lessons['py-001'] = {
    id: 'py-001',
    version: 2, // raise this when steps are added, removed or reordered
    steps: [
      { id: 'run', kind: 'code', title: 'Run your first program',
        text: ['This is a complete Python program. It\'s one line long.', 'Press **Run** and watch the output.'],
        fixed: 'print("Hello, world!")', want: 'Hello, world!',
        done: 'That was real Python, running in your browser.',
        why: '`print` is a function: a named action Python already knows how to do. This one displays text on the screen.\n\nThe name is a leftover. Early computers had no screens, so programs printed their results on paper.' },

      { id: 'edit', kind: 'code', title: 'Change it',
        text: 'Edit the text between the quotes so the program prints something else, then run it again.',
        starter: 'print("Hello, world!")', lines: 2, solution: 'print("Hello, Python!")',
        test: r => (r.out.trim() === '' ? 'It ran, but the output is empty. Put some text between the quotes.' : r.out.trim() === 'Hello, world!' ? 'That\'s still the original text. Change what\'s between the quotes.' : null),
        hints: ['Click just after `world` and start typing. Leave the quotes and the parentheses where they are.'] },

      { id: 'parts', kind: 'hotspots', title: 'The parts of a print line',
        text: 'Every `print` line is built the same way. Select each part to see what it does.',
        html: '<div class="big"><span class="t-fn" data-hot="fn">print</span><span class="t-pun" data-hot="par">(</span><span class="t-str" data-hot="str">"Hello, world!"</span><span class="t-pun" data-hot="par">)</span></div>',
        spots: {
          fn: { title: 'Function name', text: 'This tells Python which function to use. Capital letters count: `Print` is a different name, and Python doesn\'t know it.' },
          par: { title: 'Parentheses', text: 'These tell Python to run the function now. Whatever is between them gets handed to the function.' },
          str: { title: 'Argument', text: 'The value you hand to a function is called an argument. This one is text in quotes, which Python calls a **string**.' },
        } },

      { id: 'tiles', kind: 'tiles', title: 'Build a line',
        text: 'Put the pieces in order so the output matches the goal. You won\'t need all of them.',
        goal: 'Download complete', lines: [[null, null, null, null]],
        bank: ['(', 'Print', '"Download complete"', ')', 'print', 'Download complete'], solution: ['print', '(', '"Download complete"', ')'],
        hints: ['Start with the function name, and check its capitals.', 'Text needs quotes around it.'],
        why: 'Without quotes, Python would treat `Download` and `complete` as names of things in the program. Quotes are what make it text.' },

      { id: 'type', kind: 'code', title: 'Write one yourself',
        text: 'Type the whole line this time. The output has to match exactly, including capitals and spaces.',
        goal: 'Battery low: 10%', starter: '', placeholder: 'Type your code here', lines: 2, solution: 'print("Battery low: 10%")',
        hints: ['Function name, opening parenthesis, string, closing parenthesis.', 'It has the same shape as `print("Hello, world!")`.'] },

      { id: 'letters', kind: 'letters', title: 'What gets printed?',
        text: 'Select every character that will show up in the output. You can click or drag.',
        code: 'print("Due 5/9 (Fri)")', range: [7, 20],
        hints: ['The string starts after the first `"` and ends before the second one.', 'Everything between those two marks is printed, including spaces and symbols.'],
        why: 'The quotes mark where the string starts and ends. They aren\'t part of the text, so they aren\'t printed.\n\nInside a string, parentheses are ordinary characters. Python stops looking for code when a string opens and starts again when it closes.' },

      { id: 'quotes', kind: 'sort', title: 'Valid string or not?',
        text: 'Python accepts double quotes and single quotes. Decide whether each of these is a valid string.',
        yes: 'Valid', no: 'Not valid',
        items: [
          { t: '"Room 204"', ok: true, why: 'Double quotes at both ends.' },
          { t: '\'Room 204\'', ok: true, why: 'Single quotes do the same job.' },
          { t: '"Room 204\'', ok: false, why: 'It opens with a double quote, so only a double quote can close it.' },
          { t: '"42"', ok: true, why: 'Digits inside quotes are still text.' },
          { t: '"don\'t"', ok: true, why: 'Between double quotes, an apostrophe is just another character.' },
          { t: 'Room 204"', ok: false, why: 'Nothing opens the string.' },
          { t: '\'don\'t\'', ok: false, why: 'The apostrophe closes the string after `don`. Python can\'t make sense of what\'s left.' },
          { t: '""', ok: true, why: 'No characters between the quotes gives an empty string. It\'s valid, and you\'ll use it soon.' },
        ],
        why: 'A string ends at the first quote mark that matches the one that opened it.\n\nThat gives you a simple choice. If your text has an apostrophe, use double quotes. If it has double quotes, use single quotes.' },

      { id: 'scrub', kind: 'scrub', title: 'One line at a time',
        text: 'Move the slider to run one line at a time. Stop when the password has been accepted but Sam hasn\'t been welcomed yet.',
        code: ['print("Enter your password")', 'print("Checking...")', 'print("Password accepted")', 'print("Welcome back, Sam")', 'print("3 new messages")'],
        out: ['Enter your password', 'Checking...', 'Password accepted', 'Welcome back, Sam', '3 new messages'], stopAt: 3,
        nudge: v => (v < 3 ? 'Too early. The password hasn\'t been accepted yet.' : 'Too far. Sam has already been welcomed.'),
        hints: ['Watch the output, not the code. You want "Password accepted" to be the last thing printed.'],
        why: 'Python starts at line 1, finishes it, then moves to line 2, and so on to the end. The order of the lines is the order things happen.' },

      { id: 'rows', kind: 'rows', title: 'Count the lines',
        text: 'How many lines of output will this program produce? Blank lines count.',
        code: ['print("Results")', 'print()', 'print("Maya 12")', 'print("")', 'print("Leo 9")'], answer: 5,
        nudge: n => (n === 3 ? 'Three lines have text. What do the other two `print` calls do?' : n < 5 ? 'It\'s more than that. Every `print` produces at least one line.' : 'It\'s fewer than that. Each `print` here produces exactly one line.'),
        hints: ['Go through the program one `print` at a time. Each one finishes its line, even if there\'s nothing on it.'],
        why: '`print` always moves to a new line when it\'s done. With no argument, or with an empty string, that\'s all it does, so you get a blank line.' },

      { id: 'blank', kind: 'code', title: 'Use a blank line',
        text: 'Match the goal. It takes three lines of code.',
        goal: 'NOW PLAYING\n\nTrack 3 of 12', starter: '', placeholder: 'Type your code here', lines: 4, solution: 'print("NOW PLAYING")\nprint()\nprint("Track 3 of 12")',
        hints: ['Press Enter to start a new line of code. Each line needs its own `print`.', 'For the blank line, use `print()` with nothing between the parentheses.'] },

      { id: 'maths', kind: 'predict', title: 'Quotes change the meaning',
        text: 'These two lines look almost the same. Type exactly what each one prints.',
        code: ['print("2 + 3")', 'print(2 + 3)'], answers: ['2 + 3', '5'],
        nudges: ['Line 1 has quotes, so it\'s text. Text is printed exactly as written.', 'Line 2 has no quotes, so Python works out the value before printing it.'],
        hints: ['Which of these is a string?', 'Python doesn\'t calculate anything inside quotes.'],
        why: 'Python evaluates an argument before it hands it over. A string already is a value, so nothing changes. `2 + 3` is an **expression**, so Python works it out and `print` receives `5`.' },

      { id: 'order', kind: 'order', title: 'Put it in order',
        text: 'Drag the lines so the output matches the goal.',
        goal: '4 + 6 =\n10\n\nDone', lines: ['print("Done")', 'print(4 + 6)', 'print()', 'print("4 + 6 =")'], solution: [3, 1, 2, 0],
        hints: ['Two of the lines mention `4 + 6`. Only one of them is a string.', 'The blank line comes just before `Done`.'] },

      { id: 'commas', kind: 'tiles', title: 'Print more than one value',
        text: ['Separate values with commas, and `print` puts a space between them.', 'Fill in the line so that Python calculates the 5.'],
        goal: 'Items in cart: 5', lines: [['print(', null, null, null, ')']],
        bank: ['"2 + 3"', '+', '"Items in cart:"', 'Items in cart:', ',', '2 + 3'], solution: ['"Items in cart:"', ',', '2 + 3'],
        hints: ['The first value is text, so it needs quotes.', 'The second value should be calculated, so it can\'t have quotes.'],
        why: 'Each comma separates one argument from the next. `print` accepts any mix of text and numbers and adds the space for you.\n\n`+` wouldn\'t work here. It can add two numbers or join two strings, but not one of each.' },

      { id: 'mix', kind: 'predict', title: 'Read carefully',
        text: '`*` means multiply. Type what each line prints.',
        code: ['print("Total:", 4 * 25)', 'print("Total: 4 * 25")', 'print("4", "*", "25")', 'print(4 * 25, "points")'], answers: ['Total: 100', 'Total: 4 * 25', '4 * 25', '100 points'],
        nudges: ['Line 1 has two values: a string, then a calculation.', 'Line 2 is a single string. Look at where the quotes start and end.', 'Line 3 has three separate strings. What goes between values?', 'Line 4 starts with a calculation, then a string.'],
        hints: ['Find the quotes first. Anything inside them is printed as written.', 'Then look at commas outside the quotes. Each one becomes a space.'],
        why: 'Lines 2 and 3 look like calculations, but every character of them is inside quotes. Python only does maths with numbers, and `"4"` is a string.' },

      { id: 'score', kind: 'code', title: 'Let Python add it up',
        text: ['A test has three sections. You scored 18, 11 and 13, out of 50 in total.', 'Print the line in the goal, and make Python calculate the 42.'],
        goal: 'Score: 42 of 50', starter: '', placeholder: 'Type your code here', lines: 2, solution: 'print("Score:", 18 + 11 + 13, "of 50")',
        test: (r, src) => (/\b42\b/.test(src) || !/18.*11.*13|\+/.test(bare(src)) ? 'The output is right, but you worked out the 42 yourself. Give Python the three scores and let it add them.' : null),
        hints: ['You need three values with commas between them: text, a calculation, then more text.', 'The middle value is `18 + 11 + 13`, with no quotes.'] },

      { id: 'week', kind: 'code', title: 'Seconds in a week',
        text: 'How many seconds are there in one week? Write a line that calculates it and prints the answer.',
        starter: '', placeholder: 'Type your code here', lines: 2, solution: 'print(7 * 24 * 60 * 60)',
        test: (r, src) => {
          const n = (r.out.replace(/,/g, '').match(/\d+/g) || []);
          if (/604[ ,_]?800/.test(src)) return 'That\'s the right number, but have Python calculate it.';
          if (n.includes('604800')) return null;
          if (n.includes('10080')) return 'That\'s the number of minutes in a week. One more step.';
          if (n.includes('86400')) return 'That\'s the number of seconds in one day.';
          if (n.includes('168')) return 'That\'s the number of hours in a week.';
          return r.out.trim() === '' ? 'It ran, but nothing was printed.' : /\*/.test(r.out) ? 'It printed the calculation as text. Take the quotes off.' : 'That isn\'t it. Build up from 60 seconds in a minute.';
        },
        done: '604,800 seconds.',
        hints: ['There are 60 seconds in a minute, 60 minutes in an hour, 24 hours in a day and 7 days in a week.', 'Multiply all four numbers inside one `print`.'] },

      { id: 'error', kind: 'hotspots', title: 'Read an error message', wide: true,
        text: 'This program has a mistake on line 2. Python printed the first line, then stopped and explained what went wrong. Select each highlighted part.',
        html: `<div class="codepane">${E.listing(['print("Loading")', 'Print("Connected")', 'print("Done")']).outerHTML}</div><pre class="trace">Traceback (most recent call last):
  File "main.py", <span data-hot="line">line 2</span>, in &lt;module&gt;
    Print("Connected")
    <span data-hot="mark">^^^^^</span>
<span data-hot="type">NameError</span>: <span data-hot="msg">name 'Print' is not defined.</span> <span data-hot="tip">Did you mean: 'print'?</span></pre>`,
        spots: {
          line: { title: 'Where it stopped', text: 'The line Python was running when it failed. The mistake is usually here, or just above.' },
          mark: { title: 'The exact spot', text: 'These marks point at the part of the line that caused the problem.' },
          type: { title: 'The kind of error', text: 'A `NameError` means Python met a name it doesn\'t know. That\'s often a typo, or text with missing quotes.' },
          msg: { title: 'The details', text: 'What went wrong, in a sentence. Read the last line of an error first, because it tells you the most.' },
          tip: { title: 'A suggestion', text: 'Python guesses what you meant when it finds a similar name. It\'s often right, but not always.' },
        } },

      { id: 'bugs', kind: 'bughunt', title: 'Find the mistake',
        text: 'Each line has one mistake. Select the exact spot where it needs fixing.',
        rounds: [
          { parts: ['Print', '(', '"Saved"', ')'], at: ['p0'], fixed: 'print("Saved")', hint: 'The string and the parentheses are fine.', why: 'Function names are case-sensitive, so it has to be `print`.' },
          { parts: ['print', '(', '"Battery full', ')'], at: ['g3'], fixed: 'print("Battery full")', hint: 'Look at where the string starts, and where it should stop.', why: 'The closing quote was missing, so the string never ended.' },
          { parts: ['print', '(', '"Exit code:"', '0', ')'], at: ['g3'], fixed: 'print("Exit code:", 0)', hint: 'Every piece is right. Something is missing between two of them.', why: 'Two values need a comma between them.' },
          { parts: ['print', '(', '"Loading"', ')', ')'], at: ['p3', 'p4'], fixed: 'print("Loading")', hint: 'Count the opening and closing parentheses.', why: 'One opening parenthesis needs exactly one closing parenthesis.' },
          { parts: ['print', '(', '\'', 'It', '\'', 's 5 pm', '\'', ')'], at: ['p4'], fixed: 'print("It\'s 5 pm")', hint: 'One of these marks ends the string too early.', why: 'The apostrophe closed the string. Double quotes on the outside fix it.' },
        ] },

      { id: 'crash', kind: 'lines', title: 'What still runs?',
        text: ['There are no quotes around `username`, and nothing in this program says what it means, so line 3 causes an error.', 'Select every line that still produces output.'],
        code: ['print("Connecting")', 'print("Signed in")', 'print(username)', 'print("Goodbye")'], answer: [1, 2],
        nudge: p => (p.includes(3) ? 'Line 3 is the one that fails, so it prints nothing.' : p.includes(4) ? 'Python stops at the first error. Does it ever reach line 4?' : 'Python runs from the top. What happens before it gets to line 3?'),
        hints: ['Python doesn\'t know about line 3 until it gets there.', 'An error ends the program on the spot.'],
        why: 'Lines 1 and 2 had already run by the time Python reached the problem, so their output stays. Everything after the error is skipped.' },

      { id: 'syntax', kind: 'choice', title: 'A different kind of error',
        text: 'Now the mistake is a missing quote on the last line. What will this program output?',
        code: ['print("Connecting")', 'print("Signed in")', 'print("Goodbye)'],
        options: [
          { out: ['Connecting', 'Signed in', { err: 'SyntaxError' }], why: 'That would be true for a `NameError`. A missing quote breaks the rules of the language itself, and Python checks for that at a different moment.' },
          { out: ['Connecting', 'Signed in', 'Goodbye'], why: 'Python never guesses where a string was supposed to end.' },
          { out: [{ err: 'SyntaxError' }], why: '' },
          { out: ['Connecting', 'Signed in'], why: 'Python doesn\'t skip a broken line quietly. It always reports an error.' },
        ], answer: 2,
        hints: ['Before running anything, Python has to read the whole file and work out its structure.'],
        why: 'Python reads the entire file before it runs line 1. If any line breaks the grammar of the language, that\'s a `SyntaxError`, and nothing runs at all.\n\nA `NameError` is different. `print(username)` is correct grammar, so Python only finds the problem when it gets there.' },

      { id: 'fix', kind: 'code', title: 'Fix three mistakes', patient: true,
        text: 'There\'s one mistake on each line. Run it as often as you like and use the error messages. That\'s how programmers do it too.',
        goal: 'Order #118\nCan\'t deliver today\nDays until delivery: 5',
        starter: 'Print("Order #118")\nprint(\'Can\'t deliver today\')\nprint("Days until delivery:" 2 + 3)', lines: 3,
        solution: 'print("Order #118")\nprint("Can\'t deliver today")\nprint("Days until delivery:", 2 + 3)',
        hints: ['Python reports one problem at a time. Fix it, run again, and read the next message.', 'Line 2 has an apostrophe inside single quotes.', 'Line 3 has two values with nothing between them.'] },

      { id: 'inner', kind: 'choice', title: 'Quotes inside quotes',
        text: 'Which line prints exactly `Type "exit" to quit`?',
        options: [
          { code: 'print("Type \'exit\' to quit")', why: 'This runs, but it prints single quotes around exit.' },
          { code: 'print(\'Type "exit" to quit\')', why: '' },
          { code: 'print("Type "exit" to quit")', why: 'The second `"` closes the string right after `Type`, so this is a SyntaxError.' },
          { code: 'print("Type", "exit", "to quit")', why: 'This runs, but all the quotes here mark strings, so none of them are printed.' },
        ], answer: 1,
        hints: ['The output has to contain double quotes. Which outer quotes leave those alone?'],
        why: 'With single quotes on the outside, a double quote inside is just a character. It\'s the same rule that lets `"don\'t"` work.' },

      { id: 'own', kind: 'code', title: 'Write your own program', keep: 'program',
        text: ['Print anything you like, in at least four lines. Include at least one number that Python calculates.', 'Some ideas: a match report, your screen time this week, or a playlist with its total length.'],
        starter: '', placeholder: 'Type your code here', lines: 6,
        solution: 'print("Screen time this week")\nprint("School days:", 5 * 3, "hours")\nprint("Weekend:", 2 * 5, "hours")\nprint("Total:", 5 * 3 + 2 * 5, "hours")',
        test: (r, src) => {
          const n = rows(r.out).filter(Boolean).length;
          if (n < 4) return `So far it prints ${n} line${n === 1 ? '' : 's'} of text. Aim for four or more.`;
          return /\d\s*[-+*/%]+\s*\(?\s*\d/.test(bare(src)) ? null : 'Good so far. Now add a calculation outside the quotes, such as `print("Total:", 12 * 3)`.';
        },
        done: 'Nice work. You\'ll see this one again at the end.',
        hints: ['Start with a title line, then add details under it.', 'A line with a calculation can look like this: `print("Total:", 12 * 3, "minutes")`.'] },

      /* ── Final problems ── */
      { id: 'final-1', final: true, kind: 'code', title: 'System notice',
        text: 'Match this notice exactly. Watch the punctuation.',
        goal: 'SYSTEM NOTICE\nDon\'t unplug the router.\n\nPress "Enter" to continue.', starter: '', placeholder: 'Type your code here', lines: 5,
        solution: 'print("SYSTEM NOTICE")\nprint("Don\'t unplug the router.")\nprint()\nprint(\'Press "Enter" to continue.\')',
        hints: ['Two of the lines contain quote marks of their own. Choose the outer quotes for each line separately.', 'Line 2 contains an apostrophe, so use double quotes outside. Line 4 is the other way round.'],
        why: 'No single type of quote works for the whole program. You choose line by line, depending on what the text contains.' },

      { id: 'final-2', final: true, kind: 'code', title: 'Repair the match report', patient: true, wide: true,
        text: 'Someone wrote this in a hurry. Get it to match the goal, and keep the calculation on line 4 as a calculation. Not every mistake causes an error.',
        goal: 'Match report\nHome 3\nAway 1\nGoals scored: 4\n\nIt\'s full time.',
        starter: 'print("Match report)\nPrint("Home", 3)\nprint("Away" 1)\nprint("Goals scored:", "3 + 1")\nprint(\'It\'s full time.\')\nprint()', lines: 6,
        solution: 'print("Match report")\nprint("Home", 3)\nprint("Away", 1)\nprint("Goals scored:", 3 + 1)\nprint()\nprint("It\'s full time.")',
        test: (r, src) => (/[31]\s*\+\s*[13]/.test(bare(src)) ? null : 'The output matches, but line 4 should still calculate 3 + 1.'),
        hints: ['Clear the errors first, one at a time, starting from the top.', 'Once it runs, compare the output with the goal line by line. One calculation is still text, and one line is in the wrong place.'],
        why: 'You fixed three kinds of mistake. A `SyntaxError` stops everything before it starts. A `NameError` stops the program partway. The last kind gives no error at all: the program runs and does the wrong thing, and only checking the output will catch it.' },

      { id: 'final-3', final: true, kind: 'code', title: 'Will it fit?',
        text: ['You want to film on a phone with 10,000 MB of free space. Video takes up 130 MB per minute, and you plan to record 4 clips of 12 minutes each.', 'Print three lines, starting with `One clip:`, `All clips:` and `Space left:`. Each one ends with its size and `MB`. Python has to calculate every size.'],
        starter: '', placeholder: 'Type your code here', lines: 4,
        solution: 'print("One clip:", 12 * 130, "MB")\nprint("All clips:", 4 * 12 * 130, "MB")\nprint("Space left:", 10000 - 4 * 12 * 130, "MB")',
        test: (r, src) => {
          const out = rows(r.out).filter(Boolean), want = [['One clip:', 1560, 'One clip is 12 minutes at 130 MB per minute.'], ['All clips:', 6240, 'That\'s 4 clips, each the size on line 1.'], ['Space left:', 3760, 'Start from the free space and take away the size of all the clips.']];
          if (/10\s*,\s*000/.test(bare(src))) return 'In code, a comma separates two values. Write ten thousand as `10000`.';
          for (let i = 0; i < 3; i++) {
            const [label, n, tip] = want[i], line = out[i];
            if (!line) return `That's ${i} of 3 lines. The next one starts with \`${label}\``;
            if (!line.startsWith(label)) return `Line ${i + 1} should start with \`${label}\``;
            const got = line.slice(label.length).trim();
            if (!new RegExp(`^${n}(\\.0)?\\s*MB$`).test(got)) return /^-?[\d.]+\s*MB$/.test(got) ? `The size on line ${i + 1} isn't right. ${tip}` : /^-?[\d.]+$/.test(got) ? `Line ${i + 1} needs \`MB\` at the end.` : `After \`${label}\` there should be one number, then \`MB\`.`;
            if (got !== `${n} MB`) return `Line ${i + 1} needs a single space before \`MB\`.`;
          }
          if (/1560|6240|3760/.test(src)) return 'The numbers are right, but at least one is typed in. Use only the numbers from the question and let Python do the rest.';
          return out.length > 3 ? 'The first three lines are right. Remove the extra output after them.' : null;
        },
        hints: ['Each line has three values: a label, a calculation and `"MB"`.', 'One clip takes 12 minutes times 130 MB. For all the clips, multiply that by 4.', 'For the last line, subtract the whole size of all the clips from 10000. Multiplication happens before subtraction.'],
        why: 'It fits, with 3,760 MB to spare.\n\nNotice that you wrote `12 * 130` three times. If the clips were 15 minutes long, you\'d have to change all three. The next lesson fixes that: you\'ll store a value once and use it by name.' },
    ],
    finale: {
      text: 'You wrote, ran and debugged real Python programs.',
      keep: 'program', keepTitle: 'Your program\'s output',
      learned: ['Print text, numbers and blank lines with `print()`.', 'Predict the order in which a program does things.', 'Choose quotes that work for any text.', 'Tell a string like `"2 + 3"` from an expression like `2 + 3`.', 'Use an error message to find and fix a mistake.'],
    },
  };
})();
