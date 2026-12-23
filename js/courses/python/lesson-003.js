/* Lesson 3: Numbers and Arithmetic.  int and float, + - * / // % **, precedence, round(). */
(function () {
  const E = window.Eureka;
  const bare = src => src.replace(/"[^"\n]*"|'[^'\n]*'/g, '""'); // the code with the contents of every string removed
  const typed = (src, ...ns) => ns.find(n => new RegExp(`(?<![\\w.])${String(n).replace('.', '\\.')}(?![\\w.])`).test(bare(src))); // a result written by hand
  const lines = r => r.out.trim().split('\n').map(l => l.trim());
  const shown = r => lines(r).join(', ');
  // Checks a correct program again with other starting values. `want` is the output it should give then.
  const alsoWith = async (src, values, want, what) => {
    const r = await E.runWith(src, values);
    if (r && r.missing) return `The output is right, but keep the starting value in \`${r.missing}\` so that it can change.`;
    return !r || E.sameOutput(r.out, want) ? null : `It's right for these numbers. With ${what} it should print \`${want.replace(/\n/g, ', ')}\`, but it prints \`${shown(r)}\`. Use the variables in every calculation.`;
  };

  E.lessons = E.lessons || {};
  E.lessons['py-003'] = {
    id: 'py-003',
    version: 1, // raise this when steps are added, removed or reordered
    steps: [
      { id: 'divide', kind: 'code', title: 'Divide',
        text: 'The `/` operator divides. Four friends share a $90 bill equally. Write a line that calculates and prints what each person pays.',
        starter: '', placeholder: 'Type your code here', lines: 2, solution: 'print(90 / 4)',
        test: (r, src) => {
          if (typed(src, 22.5)) return 'That\'s the right amount, but have Python calculate it.';
          if (/22\.5\b/.test(r.out)) return null;
          return r.out.trim() === '' ? 'It ran, but nothing was printed.' : /\//.test(r.out) ? 'It printed the calculation as text. Take the quotes off.' : /0\.04/.test(r.out) ? 'That\'s 4 divided by 90. The amount being shared comes first.' : 'That isn\'t it. Divide the bill by the number of people.';
        },
        hints: ['The number being divided goes on the left of the `/`.', 'Put `90 / 4` between the parentheses of a `print`.'],
        why: 'Python has two main types of number. An **int** is a whole number, such as `90`. A **float** has a decimal point, such as `22.5`.\n\nYou divided two ints and got a float, because an int can\'t hold half a dollar.' },

      { id: 'types', kind: 'sort', title: 'int or float?',
        text: 'Decide which type of number each of these gives you.',
        yes: 'int', no: 'float',
        items: [
          { t: '365', ok: true, why: 'A whole number with no decimal point.' },
          { t: '0.5', ok: false, why: 'The decimal point makes it a float.' },
          { t: '3.0', ok: false, why: 'The value is whole, but it\'s written with a decimal point, so it\'s a float.' },
          { t: '-12', ok: true, why: 'Ints can be negative.' },
          { t: '8 * 5', ok: true, why: 'Multiplying two ints gives an int: 40.' },
          { t: '10 / 2', ok: false, why: '`/` always gives a float, even when the division is exact. The result is 5.0.' },
          { t: '2 + 1.0', ok: false, why: 'If one of the numbers is a float, so is the result: 3.0.' },
          { t: '7 - 7', ok: true, why: 'The result is 0, and zero is an int too.' },
        ],
        why: 'With `+`, `-` and `*`, two ints give an int, and a float anywhere makes the result a float.\n\n`/` is the exception. It always gives a float.' },

      { id: 'exact', kind: 'predict', title: 'Type it as Python would',
        text: 'Type exactly what each line prints.',
        code: ['print(12 / 4)', 'print(6 * 3)', 'print(4 + 0.0)', 'print(1.5 + 1.5)'], answers: ['3.0', '18', '4.0', '3.0'],
        nudges: [v => (v === '3' ? 'The value is right. What type of number does `/` always give?' : 'Work out 12 divided by 4, then think about the type.'), v => (v === '18.0' ? 'Both numbers are ints, and this isn\'t division.' : 'Multiply two ints.'), v => (v === '4' ? 'One of the two numbers is a float. What does that do to the result?' : 'Adding zero keeps the value. What about the type?'), v => (v === '3' ? 'Both numbers are floats, so the result is one too.' : 'Add the two numbers, then think about the type.')],
        hints: ['Work out the value first. Then decide whether it\'s an int or a float.', 'A float always shows a decimal point, even when the value is whole.'] },

      { id: 'first', kind: 'reduce', title: 'What runs first?',
        text: 'Select the operator that Python works out first. Keep going until there\'s one number left.',
        rounds: [
          ['2 + 3 * 4', 'Multiplication came first, even though the `+` is further left.'],
          ['20 - 6 / 2', '`/` ranks the same as `*`, so it also comes before `-`. It made the result a float.'],
          ['(2 + 3) * 4', 'Parentheses always come first. That\'s how you change the order.'],
          ['10 - 4 - 3', 'With equal rank, Python goes from left to right. From the right, you\'d have got 9.'],
          ['2 * (9 - 5) + 1', 'Parentheses first, then `*`, then `+`.'],
        ],
        why: 'The order is: parentheses, then `*` and `/`, then `+` and `-`. Operators of equal rank run from left to right.\n\nThese are the same rules you use in maths class.' },

      { id: 'average', kind: 'code', title: 'Fix the average',
        text: 'Three test scores should average 82, but this program disagrees. Fix the calculation.',
        goal: 'Average: 82.0', lines: 4,
        starter: 'a = 70\nb = 80\nc = 96\nprint("Average:", a + b + c / 3)', solution: 'a = 70\nb = 80\nc = 96\nprint("Average:", (a + b + c) / 3)',
        slip: r => (/182/.test(r.out) ? 'Only `c` is being divided by 3. Which part should happen before the division?' : /Average: 82$/m.test(r.out) ? 'The goal is a float, 82.0. Use `/` for the division.' : null),
        test: (r, src) => (typed(src, 82, '82.0', 246) ? 'The output matches, but let Python calculate the average from `a`, `b` and `c`.' : null),
        hints: ['Python divides before it adds.', 'Put parentheses around the part that has to happen first.'],
        why: 'An average is the total divided by how many there are, so the addition has to finish first. Without parentheses, Python worked out `c / 3` and added the other two scores to it.' },

      { id: 'group', kind: 'tiles', title: 'Build the calculation',
        text: 'Three friends each buy a $12 ticket and a $3 drink. Put the pieces in order to get the total. One piece is left over.',
        goal: 'Total: 45', lines: [['print("Total:", ', null, null, null, null, null, null, null, ')']],
        bank: ['12', ')', '*', '3', '2', '(', '+', '3'], solution: ['3', '*', '(', '12', '+', '3', ')'],
        hints: ['First work out what one person spends. That part needs to happen before the multiplication.', 'One person spends `(12 + 3)`.'],
        why: '`3 * 12 + 3` gives 39, because only the tickets get multiplied. With the parentheses, all three people pay for a ticket and a drink.' },

      { id: 'whole', kind: 'code', title: 'Two more ways to divide',
        text: ['A film is 135 minutes long. How many hours is that? Run this and compare the three answers.', '`//` divides and drops the decimals. `%` gives what\'s left over.'],
        fixed: 'print(135 / 60)\nprint(135 // 60)\nprint(135 % 60)', want: '2.25\n2\n15',
        done: '2.25 hours, or 2 full hours and 15 minutes.',
        why: '60 fits into 135 twice, which makes 120. That leaves 15.\n\n`//` is called **floor division** and gives the 2. `%` is called **modulo** and gives the 15. In Python, `%` has nothing to do with percentages.' },

      { id: 'leftover', kind: 'predict', title: 'How many, and what\'s left?',
        text: 'Type what each line prints.',
        code: ['print(17 // 5)', 'print(17 % 5)', 'print(20 % 5)', 'print(3 // 5)', 'print(3 % 5)'], answers: ['3', '2', '0', '0', '3'],
        nudges: [v => (/^3\.\d/.test(v) ? '`//` gives only the whole part of the answer.' : 'How many full fives fit into 17?'), 'Take away as many fives as you can from 17. What\'s left?', '5 goes into 20 exactly. What does that leave?', 'How many full fives fit into 3?', v => (v === '0' ? 'No fives fit into 3, so nothing gets taken away. What\'s left?' : 'Take away as many fives as you can from 3. What\'s left?')],
        hints: ['Count up in fives until the next one would be too many.', '`//` is how many fives fit. `%` is what remains after taking them away.'],
        why: 'The two operators belong together. `17 // 5` is 3 and `17 % 5` is 2, because 3 fives plus 2 makes 17.\n\nA remainder is always smaller than the number you divide by. When you divide by 5, `%` can only give 0, 1, 2, 3 or 4.' },

      { id: 'boxes', kind: 'code', title: 'Pack the boxes',
        text: 'You have 100 cans, and 12 fit in a box. Store the number of full boxes in `full` and the cans left over in `spare`. Then print both.',
        goal: 'Full boxes: 8\nCans left: 4', starter: 'cans = 100\nsize = 12\n', lines: 6,
        solution: 'cans = 100\nsize = 12\nfull = cans // size\nspare = cans % size\nprint("Full boxes:", full)\nprint("Cans left:", spare)',
        slip: r => (/8\.3/.test(r.out) ? 'You can\'t fill a third of a box. Which operator gives only the whole part?' : null),
        test: (r, src) => {
          if (r.vars.full !== '8') return 'The output is right. Now store the number of full boxes in a variable called `full`.';
          if (r.vars.spare !== '4') return 'The output is right. Now store the cans left over in a variable called `spare`.';
          return alsoWith(src, { cans: 50 }, 'Full boxes: 4\nCans left: 2', '50 cans');
        },
        hints: ['One of the new operators gives the full boxes and the other gives the cans left over.', '`full = cans // size`. The next line has the same shape.'] },

      { id: 'zero', kind: 'sort', title: 'Is anything left over?',
        text: 'Decide whether each result is zero or not. Try it without a calculator.',
        yes: 'Zero', no: 'Not zero',
        items: [
          { t: '24 % 8', ok: true, why: 'Three eights make 24 exactly.' },
          { t: '30 % 4', ok: false, why: 'Seven fours make 28, which leaves 2.' },
          { t: '1000 % 10', ok: true, why: 'Any number that ends in 0 can be divided by 10.' },
          { t: '5 % 9', ok: false, why: 'No nines fit into 5, so all 5 are left.' },
          { t: '7 % 7', ok: true, why: 'Seven goes into itself once, with nothing left.' },
          { t: '19 % 2', ok: false, why: '19 is odd, so dividing by 2 leaves 1.' },
          { t: '91 % 7', ok: true, why: '13 times 7 is 91.' },
        ],
        why: 'A remainder of zero means one number divides the other exactly. Programs use this all the time. For example, `n % 2` is 0 for every even number and 1 for every odd one.' },

      { id: 'song', kind: 'code', title: 'Minutes and seconds',
        text: 'A song is 227 seconds long. Print its length in minutes and seconds.',
        goal: 'Length: 3 min 47 s', starter: 'total = 227\n', lines: 5,
        solution: 'total = 227\nminutes = total // 60\nseconds = total % 60\nprint("Length:", minutes, "min", seconds, "s")',
        slip: r => (/Length: 3\.78/.test(r.out) ? '`/` keeps the decimals. You want the number of full minutes.' : /Length: 47 min 3/.test(r.out) ? 'The two results are the wrong way round.' : null),
        test: (r, src) => (typed(src, 47) ? 'The output is right, but at least one number is typed in. Calculate both from `total`.' : alsoWith(src, { total: 150 }, 'Length: 2 min 30 s', 'a song of 150 seconds')),
        hints: ['There are 60 seconds in a minute. How many full sixties are in `total`, and what\'s left?', 'The `print` has five values: a label, the minutes, `"min"`, the seconds and `"s"`.'] },

      { id: 'plan', kind: 'order', title: 'Hours, minutes, seconds',
        text: 'This program splits 7384 seconds into hours, minutes and seconds. Drag the lines into an order that works.',
        goal: '2 3 4', lines: ['minutes = rest // 60', 'print(hours, minutes, seconds)', 'hours = total // 3600', 'total = 7384', 'seconds = rest % 60', 'rest = total % 3600'], solution: [3, 2, 5, 0, 4, 1],
        hints: ['An hour has 3600 seconds. Take the hours out first.', '`rest` holds what\'s left after the full hours. The minutes and seconds both come from `rest`.'],
        why: 'Start with the biggest unit. `total // 3600` counts the full hours, and `total % 3600` keeps the seconds that didn\'t make a full hour.\n\nThen do the same with 60 on what\'s left.' },

      { id: 'clock', kind: 'code', title: 'Write the converter',
        text: 'Now write it yourself, for 5025 seconds.',
        goal: 'Hours: 1\nMinutes: 23\nSeconds: 45', starter: 'total = 5025\n', lines: 8,
        solution: 'total = 5025\nhours = total // 3600\nrest = total % 3600\nminutes = rest // 60\nseconds = rest % 60\nprint("Hours:", hours)\nprint("Minutes:", minutes)\nprint("Seconds:", seconds)',
        slip: r => (/Minutes: 83/.test(r.out) ? 'That\'s all the minutes in 5025 seconds, including the ones inside the full hour. Take the hour out first.' : /Hours: 1\.39/.test(r.out) ? '`/` keeps the decimals. You want the number of full hours.' : null),
        test: (r, src) => alsoWith(src, { total: 10000 }, 'Hours: 2\nMinutes: 46\nSeconds: 40', '10000 seconds'),
        done: 'Correct. It also works for 10,000 seconds.',
        hints: ['It has the same plan as the last step: hours, then what\'s left, then minutes and seconds.', '`hours = total // 3600`, then `rest = total % 3600`.', 'The minutes are `rest // 60` and the seconds are `rest % 60`.'] },

      { id: 'cash', kind: 'scrub', title: 'Use up the rest',
        text: ['A cash machine pays out $180 in fifties and twenties. This version keeps updating `cash`, so it always holds what\'s still to be paid.', 'Stop as soon as the fifties have been taken out of `cash`.'],
        code: ['cash = 180', 'fifties = cash // 50', 'cash = cash % 50', 'twenties = cash // 20', 'cash = cash % 20', 'print(fifties, twenties)'],
        sets: [['cash', '180'], ['fifties', '3'], ['cash', '30'], ['twenties', '1'], ['cash', '10'], null], out: [null, null, null, null, null, '3 1'], stopAt: 3,
        nudge: v => (v < 2 ? 'The fifties haven\'t been counted yet.' : v === 2 ? 'The fifties have been counted, but `cash` still holds all 180.' : 'That was already true a moment ago.'),
        hints: ['Watch the box for `cash`. When does it change for the first time?'],
        why: 'Each kind of note takes two lines: `//` counts the notes, then `cash = cash % 50` keeps only what they didn\'t cover.\n\nAt the end, `cash` holds $10 that this machine can\'t pay out.' },

      { id: 'power', kind: 'predict', title: 'Powers',
        text: '`**` means "to the power of", so `4 ** 2` is 4 squared. Type what each line prints.',
        code: ['print(2 ** 5)', 'print(10 ** 3)', 'print(2 * 3 ** 2)', 'print((2 * 3) ** 2)'], answers: ['32', '1000', '18', '36'],
        nudges: [v => (v === '10' ? 'That\'s 2 times 5. A power multiplies 2 by itself: 2 * 2 * 2 * 2 * 2.' : 'Multiply five twos together.'), v => (v === '30' ? 'That\'s 10 times 3. You need 10 * 10 * 10.' : 'Multiply three tens together.'), v => (v === '36' ? '`**` runs before `*`. What gets squared?' : 'Work out `3 ** 2` first, then double it.'), 'The parentheses run first. Then square the result.'],
        hints: ['Write the power out as a multiplication.', '`**` ranks above `*` and `/`. Only parentheses go before it.'],
        why: '`**` ranks higher than all the other operators here. On line 3, only the 3 gets squared.' },

      { id: 'pins', kind: 'code', title: 'How many PINs?',
        text: ['Each digit of a PIN can be anything from 0 to 9, so there are `10 ** 4` different 4-digit PINs.', 'How many more PINs are possible with 6 digits than with 4? Calculate the difference and print it.'],
        starter: '', placeholder: 'Type your code here', lines: 2, solution: 'print(10 ** 6 - 10 ** 4)',
        test: (r, src) => {
          if (typed(src, 990000, 1000000)) return 'That\'s the right idea, but use `**` and let Python work out the big numbers.';
          const n = (r.out.replace(/,/g, '').match(/-?\d+/g) || []);
          if (n.includes('990000')) return null;
          if (/\^/.test(bare(src))) return '`^` isn\'t "to the power of" in Python. Use `**`.';
          return n.includes('-990000') ? 'You have them the wrong way round. Start with the larger number.' : n.includes('1000000') ? 'That\'s how many 6-digit PINs there are. Now subtract the 4-digit ones.' : n.includes('10000') ? 'That\'s how many 4-digit PINs there are.' : n.includes('100') && n.length === 1 ? 'That\'s 100, or 10 to the power of 2. Work out both powers, then subtract.' : r.out.trim() === '' ? 'It ran, but nothing was printed.' : 'That isn\'t it. Work out both powers, then subtract one from the other.';
        },
        done: '990,000 more.',
        hints: ['Six digits give `10 ** 6` PINs.', 'You can do it all in one line. `**` runs before `-`, so you don\'t need parentheses.'] },

      { id: 'rank', kind: 'reduce', title: 'All the operators together',
        text: '`//` and `%` rank the same as `*` and `/`. Work out each one in the right order.',
        rounds: [
          ['5 + 2 ** 3', 'The power came first.'],
          ['17 % 5 * 2', '`%` and `*` rank the same, so Python went from left to right.'],
          ['50 - 24 // 4', '`//` came before `-`.'],
          ['(1 + 2) ** 2 - 4', 'Parentheses, then the power, then the subtraction.'],
          ['100 - 7 * 2 ** 3', 'Three levels: `**`, then `*`, then `-`.'],
        ],
        why: 'From first to last: parentheses, `**`, then `*` `/` `//` `%`, then `+` `-`.\n\nIf you\'re ever unsure, add parentheses. They cost nothing and make the order clear to anyone reading your code.' },

      { id: 'round', kind: 'code', title: 'Too many decimals',
        text: ['Three people split $50. Run this to see what each one owes.', '`round(share, 2)` rounds a value to 2 decimal places. Use it to match the goal.'],
        goal: 'Each pays: 16.67', lines: 3,
        starter: 'share = 50 / 3\nprint("Each pays:", share)', solution: 'share = 50 / 3\nprint("Each pays:", round(share, 2))',
        slip: r => (/16\.666/.test(r.out) ? (r.facts.names.includes('round') ? 'The rounded value has to be the one you print. `round(share, 2)` gives you a new number and leaves `share` as it was.' : 'That\'s the unrounded value. Now use `round` before it gets printed.') : /: 17(\.0)?$/m.test(r.out) ? 'That\'s rounded to a whole number. Tell `round` how many decimal places to keep.' : null),
        test: (r, src) => (typed(src, 16.67) ? 'The output is right, but let Python do the rounding.' : null),
        hints: ['`round` takes two values: the number, then how many decimal places to keep.', 'You can put `round(share, 2)` straight into the `print` line, where `share` is now.'],
        why: '`round` is a function, like `print`. Instead of showing something, it hands a value back, and you can print that value, store it or calculate with it.' },

      { id: 'places', kind: 'predict', title: 'Round it yourself',
        text: 'With no second value, `round` gives a whole number. Type what each line prints.',
        code: ['print(round(7.86, 1))', 'print(round(4.4))', 'print(round(9.96, 1))', 'print(round(10 / 4 + 0.1))'], answers: ['7.9', '4', '10.0', '3'],
        nudges: ['Keep one decimal place. Is 7.86 closer to 7.8 or 7.9?', v => (v === '4.0' ? 'Without a second value, `round` gives an int.' : 'Which whole number is closest to 4.4?'), v => (v === '10' ? 'The value is right. Rounding to 1 decimal place gives a float, so it keeps the point.' : 'Is 9.96 closer to 9.9 or to the next tenth up?'), v => (/^3\.0$/.test(v) ? 'Without a second value, `round` gives an int.' : 'Work out the calculation first, then find the closest whole number.')],
        hints: ['Count the decimal places the second value asks for.', 'No second value means an int, with no decimal point.'],
        why: '`round(x)` gives an int, and `round(x, 1)` gives a float.\n\nOne thing to know: when a number is exactly halfway, Python picks the even neighbour. `round(2.5)` is 2 and `round(3.5)` is 4.' },

      { id: 'tenth', kind: 'code', title: 'Not quite 0.3',
        text: 'What\'s 0.1 + 0.2? Run this and look closely at the first line.',
        fixed: 'print(0.1 + 0.2)\nprint(round(0.1 + 0.2, 2))', want: '0.30000000000000004\n0.3',
        done: 'That isn\'t a bug in Python.',
        why: 'Computers store floats in binary, and 0.1 can\'t be written exactly in binary, the same way 1/3 can\'t be written exactly as a decimal. The tiny errors sometimes show. Almost every programming language does this.\n\nRound a float when you show it. When every cent matters, programs often count in whole cents instead, because ints are always exact.' },

      { id: 'hunt', kind: 'bughunt', title: 'Find the mistake',
        text: 'Each line has one mistake. Select the exact spot where it needs fixing.',
        rounds: [
          { parts: ['area', '=', '8', 'x', '5'], at: ['p3'], fixed: 'area = 8 * 5', hint: 'Look at the symbol between the two numbers.', why: 'To Python, `x` is a name. Multiplication is `*`.' },
          { parts: ['cost', '=', '3', '(', '12', '+', '5', ')'], at: ['g3'], fixed: 'cost = 3 * (12 + 5)', hint: 'In maths you can leave this symbol out. In Python you can\'t.', why: 'Python never assumes a multiplication. You have to write the `*`.' },
          { parts: ['price', '=', '1', ',', '500'], at: ['p3'], fixed: 'price = 1500', hint: 'How does Python read a comma?', why: 'A comma separates two values, so this would store a 1 and a 500.' },
          { parts: ['volume', '=', '10', '^', '3'], at: ['p3'], fixed: 'volume = 10 ** 3', hint: 'This is meant to be 10 to the power of 3.', why: 'Power is `**`. `^` is a different operator, so you\'d get 9 and no error message.' },
          { parts: ['mean', '=', '(', '4', '+', '6', ')', ')', '/', '2'], at: ['p6', 'p7'], fixed: 'mean = (4 + 6) / 2', hint: 'Count the opening and closing parentheses.', why: 'One opening parenthesis needs exactly one closing parenthesis.' },
        ] },

      { id: 'sale', kind: 'code', title: 'Percent off',
        text: 'A jacket costs $80 and is 25% off. Calculate the sale price from the two variables and print it.',
        goal: 'Sale price: 60.0', starter: 'price = 80\noff = 25\n', lines: 5,
        solution: 'price = 80\noff = 25\nsaving = price * off / 100\nprint("Sale price:", price - saving)',
        slip: r => (/: 20(\.0)?$/m.test(r.out) ? 'That\'s how much you save. What do you still have to pay?' : /: 55$/m.test(r.out) ? 'That takes off $25. You need 25 percent of the price.' : /: 5$/m.test(r.out) ? '`%` gives a remainder, not a percentage.' : /: 60$/m.test(r.out) ? 'The amount is right, but the goal is a float. Use `/` when you divide by 100.' : null),
        test: async (r, src) => {
          if (typed(src, 60, '60.0', 20)) return 'The output is right, but at least one result is typed in. Calculate it from `price` and `off`.';
          const again = await E.runWith(src, { price: 50, off: 10 });
          if (again && again.missing) return `The output is right, but keep the starting value in \`${again.missing}\` so that it can change.`;
          return !again || Math.abs(parseFloat((again.out.match(/[\d.]+/) || [0])[0]) - 45) < 0.01 ? null : `It's right for this jacket. With \`price = 50\` and \`off = 10\` it should come to 45.0, but it prints \`${shown(again)}\`. Use both variables in the calculation.`;
        },
        hints: ['25 percent means 25 out of every 100, so 25% of the price is `price * 25 / 100`.', 'Work out the saving first, using `off` instead of 25. Then subtract it from `price`.'],
        why: 'There are other ways to write this. `price * (100 - off) / 100` goes straight to what you pay.' },

      { id: 'buses', kind: 'choice', title: 'Nobody left behind',
        text: 'A bus holds 48 students. Which calculation always gives the number of buses needed, with nobody left behind and no empty bus?',
        options: [
          { code: 'students // 48', why: 'With 100 students this gives 2, and two buses hold only 96.' },
          { code: '(students + 47) // 48', why: '' },
          { code: 'round(students / 48)', why: 'This works for 130 students. Now try 100: is 2.08 rounded up or down?' },
          { code: 'students // 48 + 1', why: 'This works for 100 students. Now try 96, which fills two buses exactly.' },
        ], answer: 1,
        hints: ['Test each one with 96 students and then with 100. The right answers are 2 and 3.'],
        why: 'Adding 47 pushes the total into the next group of 48 whenever there\'s at least one student left over. With exactly 96 it changes nothing: 143 // 48 is still 2.\n\nWhen you test a formula, try the numbers right at the edge. That\'s where the wrong ones fail.' },

      { id: 'own', kind: 'code', title: 'Write your own converter', keep: 'program',
        text: ['Pick a number and split it into larger and smaller units. Use `//` and `%` at least once each, and print the results with labels.', 'Some ideas: days until an exam into weeks and days, cents into dollars and cents, or pages of a book into days of reading.'],
        starter: '', placeholder: 'Type your code here', lines: 7,
        solution: 'pages = 340\nper_day = 25\ndays = pages // per_day\nextra = pages % per_day\nprint("Pages in the book:", pages)\nprint("Full days of reading:", days)\nprint("Pages on the last day:", extra)',
        test: r => {
          const ops = r.facts.ops, names = Object.keys(r.vars), out = lines(r).filter(Boolean).length;
          if (!names.length) return 'Start by storing your number in a variable.';
          if (!ops.includes('FloorDiv')) return 'Good so far. Use `//` to count how many of the larger unit fit.';
          if (!ops.includes('Mod')) return 'Good so far. Use `%` to find what\'s left over.';
          return out < 2 ? 'Print both results, each with a label.' : null;
        },
        done: 'Nice work. You\'ll see this one again at the end.',
        hints: ['Store the number first, such as `days = 45`.', 'With 7 days in a week, `days // 7` gives the weeks and `days % 7` gives the days left.'] },

      /* ── Final problems ── */
      { id: 'final-1', final: true, kind: 'code', title: 'Split the bill',
        text: 'Four people share a $64.50 bill and add an 18% tip. Print the total with the tip and what each person pays, both rounded to 2 decimal places.',
        goal: 'Total: 76.11\nEach pays: 19.03', starter: 'bill = 64.5\ntip = 18\npeople = 4\n', lines: 7,
        solution: 'bill = 64.5\ntip = 18\npeople = 4\ntotal = bill + bill * tip / 100\nprint("Total:", round(total, 2))\nprint("Each pays:", round(total / people, 2))',
        slip: r => (/Total: 82\.5/.test(r.out) ? 'That adds $18 instead of 18 percent of the bill.' : /Total: 11\.6/.test(r.out) ? 'That\'s only the tip. Add it to the bill.' : /pays: 16\.1/.test(r.out) ? 'That splits the bill without the tip.' : /76\.1\d{2,}|76\.10|19\.02\d/.test(r.out) ? 'The amounts are right. Now round them to 2 decimal places.' : null),
        test: (r, src) => (typed(src, 76.11, 19.03, 11.61) ? 'The output is right, but at least one result is typed in. Let Python calculate all of them.' : alsoWith(src, { bill: 50, people: 3 }, 'Total: 59.0\nEach pays: 19.67', 'a $50 bill and 3 people')),
        hints: ['The tip is `bill * tip / 100`.', 'Store the bill plus the tip in `total`. Then divide that by `people`.', 'Round when you print: `round(total, 2)`.'],
        why: 'Four times 19.03 is 76.12, one cent more than the total. Rounding each share separately does that, so the last person usually pays a cent less.\n\nIt also shows why it\'s better to round at the end. If you round early and keep calculating, small errors add up.' },

      { id: 'final-2', final: true, kind: 'code', title: 'Fewest coins',
        text: ['A machine has to give 94 cents in change with as few coins as possible. A quarter is 25 cents, a dime is 10, a nickel is 5 and a penny is 1.', 'Print how many of each coin it needs.'],
        goal: 'Quarters: 3\nDimes: 1\nNickels: 1\nPennies: 4', starter: 'change = 94\n', lines: 10,
        solution: 'change = 94\nprint("Quarters:", change // 25)\nchange = change % 25\nprint("Dimes:", change // 10)\nchange = change % 10\nprint("Nickels:", change // 5)\nprint("Pennies:", change % 5)',
        slip: r => (/Dimes: 9/.test(r.out) ? 'That\'s how many dimes fit into all 94 cents. The quarters have already covered some of it.' : /Quarters: 3\.7/.test(r.out) ? 'A machine can\'t give part of a coin. Use the operator that drops the decimals.' : /Dimes: 1\b/.test(r.out) && /Nickels: (3|18)\b/.test(r.out) ? 'The quarters and dimes are right. For the nickels, use only what\'s left after both of them.' : /Nickels: 1\b/.test(r.out) && /Pennies: (9|19|94)\b/.test(r.out) ? 'Almost. The pennies cover what\'s left after the nickels too.' : null),
        test: async (r, src) => (await alsoWith(src, { change: 68 }, 'Quarters: 2\nDimes: 1\nNickels: 1\nPennies: 3', '68 cents')) || alsoWith(src, { change: 30 }, 'Quarters: 1\nDimes: 0\nNickels: 1\nPennies: 0', '30 cents'),
        done: 'Correct. It also works for 68 and 30 cents.',
        hints: ['Start with the largest coin. How many quarters fit, and how many cents are left?', 'After the quarters, update the amount: `change = change % 25`.', 'Do the same for dimes and nickels. The pennies are whatever is left at the end.'],
        why: 'It\'s the converter again, with 25, 10 and 5 instead of 3600 and 60. Once you\'ve seen the pattern, count with `//` and keep the rest with `%`, you\'ll find it in many problems.\n\nTaking the largest coin first is called a **greedy** method. It gives the fewest coins for these four values, but not for every possible set of coins.' },

      { id: 'final-3', final: true, kind: 'code', title: '1,000 days from now',
        text: ['Number the days of the week from 0 for Sunday to 6 for Saturday. Today is Thursday, so `today` is 4.', 'Print three lines, starting with `Full weeks:`, `In 1000 days:` and `100 days ago:`. The first is how many full weeks fit into 1000 days. The other two are day numbers from 0 to 6.'],
        starter: 'today = 4\n', lines: 5,
        solution: 'today = 4\nprint("Full weeks:", 1000 // 7)\nprint("In 1000 days:", (today + 1000) % 7)\nprint("100 days ago:", (today - 100) % 7)',
        test: async (r, src) => {
          const out = lines(r).filter(Boolean);
          const want = [['Full weeks:', '142', () => 'Count how many full sevens fit into 1000.'],
            ['In 1000 days:', '3', n => (n === '10' ? 'There\'s no day 10. `%` ran before `+`, so only the 1000 was divided.' : n === '6' ? 'That\'s how many days are left after the full weeks. Count them from today, not from Sunday.' : n === '1004' ? 'Every 7 days the numbers start again at 0. Which operator does that?' : n === '9' || n === '11' ? 'Day numbers only go up to 6.' : 'Every full week brings you back to the same day. Add the days to `today`, then find the remainder.')],
            ['100 days ago:', '2', n => (n === '-96' ? 'Going back works the same way. Which operator brings the number back between 0 and 6?' : n === '6' ? 'That\'s 100 days from now. You need to go back.' : 'Go back 100 days from `today`, then find the remainder.')]];
          if (r.out.trim() === '') return 'It ran, but nothing was printed.';
          for (let i = 0; i < 3; i++) {
            const [label, n, tip] = want[i], line = out[i];
            if (!line) return `That's ${i} of 3 lines. The next one starts with \`${label}\``;
            if (!line.startsWith(label)) return `Line ${i + 1} should start with \`${label}\``;
            const got = line.slice(label.length).trim();
            if (got === n + '.0' || /^\d+\.\d+$/.test(got)) return `Line ${i + 1} should be a whole number. Use the operators that give ints.`;
            if (got !== n) return `Line ${i + 1} isn't right yet. ${tip(got)}`;
          }
          if (out.length > 3) return 'The first three lines are right. Remove the extra output after them.';
          return alsoWith(src, { today: 1 }, 'Full weeks: 142\nIn 1000 days: 0\n100 days ago: 6', '`today = 1`');
        },
        hints: ['Every 7 days you\'re back at the same day, so only the remainder after dividing by 7 matters.', 'Start from `today`, add 1000, and take the remainder of the whole sum. Think about what has to run first.', 'For the past, subtract instead of adding. Python\'s `%` still gives a number from 0 to 6.'],
        done: 'Correct. In 1,000 days it will be a Wednesday.',
        why: 'Day 3 is a Wednesday, and 100 days ago was day 2, a Tuesday.\n\nThe parentheses matter. `today + 1000 % 7` gives 10, because `%` runs before `+`.\n\n`today - 100` is negative, but dividing by 7 still leaves a remainder from 0 to 6 in Python. That makes `%` the right tool for anything that repeats: weekdays, clocks, or turns in a game.' },
    ],
    finale: {
      text: 'You can now calculate with whole numbers and decimals, and control the order things happen in.',
      keep: 'program', keepTitle: 'Your converter\'s output',
      learned: ['Tell an int from a float, and know which one a calculation gives.', 'Predict which operator runs first, and use parentheses to change it.', 'Split an amount into units with `//` and `%`.', 'Work out powers and percentages.', 'Round a result to the number of decimals you need.', 'Test a program with different numbers, including the ones at the edge.'],
    },
  };
})();
