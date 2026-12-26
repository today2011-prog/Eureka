/* Lesson 1: Motion in a Straight Line.  Position, displacement, distance, position-time graphs, average velocity and speed. */
(function () {
  const E = window.Eureka;
  const V = 'm s⁻¹';
  const LEN = ['m', 's', V], RATE = ['m', V, 's m⁻¹', 'm s'];
  const sum = a => a.reduce((x, y) => x + y, 0);

  E.lessons = E.lessons || {};
  E.lessons['ph-001'] = {
    id: 'ph-001',
    version: 1, // raise this when steps are added, removed or reordered
    steps: [
      { id: 'free', kind: 'walk', title: 'Make a graph',
        text: 'Drag the body left and right along the track. You have 6 seconds, and the graph records its position the whole time.',
        rail: { x: [-4, 8, 1] }, graph: { x: [0, 6, 1], y: [-4, 8, 2] }, start: 0, sample: [[0, 0], [2, 5], [3, 5], [6, -2]],
        test: run => (sum(run.slice(1).map((p, i) => Math.abs(p[1] - run[i][1]))) < 3 ? 'The body hardly moved. Take hold of it again and go further this time.' : null),
        done: 'Every point on that line is a time and a position.',
        why: 'This is a **position-time graph**. It doesn\'t show the path of the body, which only ever moved left and right. The line runs from left to right because time does.\n\nIn physics, a **body** is any thing whose motion we follow: a ball, a car, a person.' },

      { id: 'read', kind: 'number', title: 'Read a position',
        text: ['The position «x» of a body is its place on the axis, measured from zero. The label «x» / m means that the numbers on that axis are in metres.', 'Read these two positions from the graph.'],
        figure: { title: 'Position-time graph', graph: { x: [0, 8, 1], y: [-2, 6, 1], lines: [{ pts: [[0, 1], [2, 5], [4, 5], [7, -1], [8, -1]] }] } },
        asks: [
          { label: 'Position at «t = 1 text{ s}»', v: 3, tol: 0.15, unit: 'm', units: LEN, unitTip: 'Which axis did you read the answer from?', slips: [[1, 'The body is at 1 m at the start. Go across to 1 s first, then up to the line.'], [0, 'At 0 m the body would be on the time axis. Go across to 1 s, then up to the line.']], tip: 'Find 1 s on the time axis, go straight up to the line, then across to the position axis.' },
          { label: 'Position at «t = 7 text{ s}»', v: -1, tol: 0.15, unit: 'm', units: LEN, unitTip: 'Which axis did you read the answer from?', sign: 'Look at which side of zero the line is on.', slips: [[7, 'That\'s the time. The position is on the other axis.']], tip: 'Find 7 s on the time axis, go straight down to the line, then across to the position axis.' },
        ],
        hints: ['Move over the graph to see lines that lead to both axes.', 'Time runs across and position runs up. Start from the time you were given.'],
        why: 'A negative position isn\'t less than nothing. It means the body is on the other side of the point we chose to call zero.\n\nThat point is called the **origin**. You can put it wherever it helps.' },

      { id: 'second', kind: 'motion', title: 'Follow the motion',
        text: 'Move the clock and compare the track with the graph. Stop when the body passes 2 m for the **second** time.',
        rail: { x: [-3, 7, 1] }, graph: { x: [0, 9, 1], y: [-2, 6, 2] }, bodies: [{ pts: [[0, 0], [3, 6], [5, 6], [9, -2]] }], stop: [6.9, 7.1],
        nudge: t => (t >= 0.8 && t <= 1.2 ? 'That\'s the first time. The body comes back later.' : t < 6.9 ? 'Not yet. The body still has to come back to 2 m.' : 'The body has already gone past 2 m.'),
        hints: ['The body goes out, waits, and comes back. You want 2 m on the way back.', 'The body leaves 6 m after 5 s, and comes back 2 m every second.'],
        why: 'One position can belong to several times: this line crosses 2 m twice. One time always has exactly one position, because a body can\'t be in two places at once.' },

      { id: 'arrow', kind: 'arrow', title: 'Draw a displacement',
        text: ['**Displacement** is the change in position from the start to the finish. It has a size and a direction, so we draw it as an arrow.', 'This body started at 5 m, turned round at 8 m and finished at 1 m. Drag the two ends of the arrow to show its displacement.'],
        rail: { x: [-1, 9, 1] }, path: [5, 8, 1], from: 5, to: 1, place: [0, 2],
        hints: ['Only two positions matter: the first and the last.', 'The tail goes at 5 m and the tip at 1 m.'],
        why: 'The trip to 8 m doesn\'t appear in the arrow at all. Displacement only compares the start with the finish.\n\nA quantity with a size and a direction is called a **vector**.' },

      { id: 'signs', kind: 'number', title: 'Give it a sign',
        text: ['On a straight line, a plus or minus sign is enough to show the direction. The symbol Δ means "change in":', '«Δx = x_{final} - x_{initial}»', 'Calculate both displacements.'],
        asks: [
          { label: 'From −3 m to 4 m', v: 7, unit: 'm', slips: [[1, 'That\'s 4 − 3. Here you subtract −3, and subtracting a negative number adds it.'], [-1, 'Final minus initial is 4 − (−3). Subtracting a negative number adds it.']], tip: 'Start from the final position, 4, and subtract the initial one, −3.' },
          { label: 'From 4 m to −3 m', v: -7, unit: 'm', slips: [[1, 'That\'s 4 − 3. The final position is −3, so work out −3 − 4.'], [-1, 'Final minus initial is −3 − 4. Both parts are negative, so they add up.']], tip: 'Start from the final position, −3, and subtract the initial one, 4.' },
        ],
        hints: ['Picture the arrow first. How long is it, and which way does it point?', 'The first is 4 − (−3). The second is −3 − 4.'],
        why: 'It\'s the same trip in opposite directions, so the size is the same and the sign flips.\n\nThe sign says nothing about where the body is. It only tells you which way it ended up moving.' },

      { id: 'path', kind: 'motion', title: 'Path and displacement', path: true,
        text: ['**Distance** is the length of the path, however often the body turns. The path is drawn in grey and the displacement as an arrow.', 'Stop when the body has travelled 8 m, but its displacement is zero.'],
        rail: { x: [-3, 7, 1] }, bodies: [{ pts: [[0, 2], [2, 6], [6, -2], [8, 0]] }], stop: [3.9, 4.1],
        nudge: t => (t < 0.1 ? 'The displacement is zero here, but the body hasn\'t gone anywhere yet.' : t < 2 ? 'The body is still moving away from its start, so the arrow is growing.' : t < 3.9 ? 'The arrow is getting shorter, but it hasn\'t disappeared yet.' : 'The body has gone past its starting point, so there\'s an arrow in the other direction.'),
        hints: ['The displacement is zero whenever the body is back where it started.', 'It started at 2 m. When is it there again?'],
        why: 'After 4 s the body has travelled 4 m out and 4 m back. The distance is 8 m and the displacement is 0.\n\nDistance can only grow. Displacement can grow, shrink, reach zero or change sign.' },

      { id: 'both', kind: 'number', title: 'Two different answers',
        text: 'Find the distance and the displacement for the whole 8 seconds.',
        figure: { title: 'Position-time graph', graph: { x: [0, 8, 1], y: [-2, 7, 1], lines: [{ pts: [[0, 3], [2, 7], [5, -2], [6, -2], [8, 2]] }] } },
        asks: [
          { label: 'Distance', v: 17, tol: 0.2, unit: 'm', sign: 'A distance is a length, so it\'s never negative.', slips: [[1, 'That\'s the size of the displacement. For the distance, add up every part of the path.'], [-1, 'That\'s the displacement. For the distance, add up every part of the path.'], [13, 'Check two things. The body moves three times, and the second move goes all the way from 7 m to −2 m.'], [15, 'Check the last part. The body goes from −2 m to 2 m.'], [8, 'That\'s the time.']], tip: 'Add the lengths of all three moves: from 3 m to 7 m, from there to −2 m, and back up to 2 m.' },
          { label: 'Displacement', v: -1, tol: 0.1, unit: 'm', slips: [[2, 'That\'s the final position. How far is it from the starting position, and in which direction?'], [17, 'That\'s the distance. For the displacement, compare only the first and last points.'], [5, 'Subtract the starting position. Don\'t add it.']], tip: 'Use only the first and last points of the line: final position minus initial position.' },
        ],
        hints: ['For the distance, write down how far the body goes between one corner of the graph and the next.', 'The three moves are 4 m, 9 m and 4 m. The body starts at 3 m and finishes at 2 m.'],
        why: 'The distance is 4 + 9 + 4 = 17 m. The displacement is 2 − 3 = −1 m.\n\nThe flat part adds nothing to either. Time passes, but the position doesn\'t change.' },

      { id: 'always', kind: 'sort', title: 'Always true?', words: true,
        text: 'Decide whether each statement is true for every motion along a line.',
        yes: 'Always true', no: 'Not always',
        items: [
          { t: 'The distance is at least as large as the size of the displacement.', ok: true, why: 'The straight way from start to finish is the shortest one. Turning round only adds to it.' },
          { t: 'If the displacement is zero, the body didn\'t move.', ok: false, why: 'It may have left and come back.' },
          { t: 'A negative displacement means the body finished at a negative position.', ok: false, why: 'From 9 m to 4 m is a displacement of −5 m, and both positions are positive.' },
          { t: 'If the distance is zero, the displacement is zero too.', ok: true, why: 'A body that never moved can\'t have changed its position.' },
          { t: 'If the body never turns round, its distance equals the size of its displacement.', ok: true, why: 'Then the path and the arrow have the same length.' },
          { t: 'If you put the origin somewhere else, the displacement changes.', ok: false, why: 'Every position changes by the same amount, so the difference between two of them stays the same.' },
        ],
        why: 'Positions depend on where you put the origin. Displacements and distances don\'t.\n\nThat\'s why most laws of physics are about changes in position, and not about positions themselves.' },

      { id: 'rate', kind: 'number', title: 'How quickly does it change?',
        text: 'A body moves steadily from 2 m to 14 m in 4 s. By how much does its position change each second?',
        asks: [{ label: 'Change each second', v: 3, unit: V, units: RATE, unitTip: 'You divided metres by seconds, so the unit is metres per second.', slips: [[3.5, 'That\'s 14 ÷ 4. The body didn\'t start at zero, so use the change in position.'], [12, 'That\'s the change over all 4 seconds. How much is it for each one?'], [48, 'You multiplied by the time. "Each second" means dividing by it.'], [1 / 3, 'That\'s how many seconds it takes for each metre. You need metres for each second.'], [4, 'Use the change in position, from 2 m to 14 m, and divide it by the time.']], tip: 'Find the displacement first, then share it equally between the 4 seconds.' }],
        hints: ['The displacement is 14 − 2 = 12 m.', 'It takes 4 s, so divide 12 m by 4 s. Metres divided by seconds gives m s⁻¹.'],
        done: 'That\'s its velocity.',
        why: '**Velocity** tells you how much the position changes each second. Its unit is m s⁻¹, which is read as "metres per second". It means exactly the same as m/s: a power of −1 stands for dividing.' },

      { id: 'parts', kind: 'hotspots', title: 'Average velocity', bar: 'Definition',
        text: 'This is the calculation you just did, written as an equation. Select each part.',
        html: '<div class="big mx"><span data-hot="v"><i>v</i><sub class="m-up">avg</sub></span><span class="m-op">=</span><span class="m-frac"><span><span data-hot="dx">Δ<i>x</i></span></span><span><span data-hot="dt">Δ<i>t</i></span></span></span></div>',
        spots: {
          v: { title: 'Average velocity', text: 'One number for the whole interval: the constant velocity that would give the same displacement in the same time. It\'s a vector, so it has a sign too.' },
          dx: { title: 'Displacement', text: 'Final position minus initial position. It decides the sign of the velocity.' },
          dt: { title: 'Time interval', text: 'Final time minus initial time: how long it took, not what the clock showed. It\'s always positive.' },
        } },

      { id: 'clock', kind: 'number', title: 'Watch the clock',
        text: 'A body is at 9 m when the clock shows 2 s, and at 1 m when it shows 6 s. What is its average velocity between those moments?',
        asks: [{ label: 'Average velocity', v: -2, unit: V, units: RATE, unitTip: 'Displacement divided by time gives metres per second.', slips: [[-8 / 6, 'The clock shows 6 s at the end, but it was already at 2 s when you started. How much time passed?'], [8 / 6, 'How much time passed between 2 s and 6 s? Check the direction as well.'], [2.5, 'That adds the two positions. Subtract the initial one from the final one.'], [-8, 'That\'s the displacement. Now divide it by the time that passed.'], [1 / 6, 'That\'s the final position divided by the final time. Use the change in both.'], [-0.5, 'That\'s time divided by displacement. It\'s the other way round.']], tip: 'Work out «Δx» and «Δt» separately, each as final minus initial. Then divide.' }],
        hints: ['«Δx» is 1 − 9, and «Δt» is 6 − 2.', 'Divide −8 m by 4 s.'],
        why: 'The minus sign says that the body moved in the negative direction, 2 m each second.\n\nBoth Δs work the same way: final minus initial. The time interval is 4 s, although the clock never showed 4 s at either end.' },

      { id: 'slope', kind: 'number', title: 'Velocity from a line',
        text: 'Find the velocity of this body from its graph.',
        figure: { title: 'Position-time graph', graph: { x: [0, 7, 1], y: [-3, 7, 1], lines: [{ pts: [[0, -3], [6, 6]] }] } },
        asks: [{ label: 'Velocity', v: 1.5, tol: 0.04, unit: V, units: RATE, unitTip: 'Metres go up the graph and seconds go across.', sign: 'The line rises from left to right, so the position is increasing.', slips: [[1, 'That\'s 6 ÷ 6, which only uses the last point. Where did the body start?'], [0.5, 'The line starts at −3 m, not at 3 m. Subtracting −3 adds 3.'], [2 / 3, 'That\'s time divided by displacement. It\'s the other way round.'], [9, 'That\'s the displacement. Divide it by the time it took.']], tip: 'Pick two points on the line. Divide the change in position by the change in time.' }],
        hints: ['The two ends of the line are easy to read: −3 m at 0 s, and 6 m at 6 s.', 'The position changes by 6 − (−3) = 9 m in 6 s.'],
        why: 'You found the **gradient** of the line: how far it rises for each step across. On a position-time graph, the gradient is the velocity.\n\nAny two points on a straight line give the same gradient. Choose two that are easy to read and far apart.' },

      { id: 'match', kind: 'walk', title: 'Walk the line',
        text: 'Work out what the body has to do in each part of the dashed line. Then drag it so that your own graph stays inside the band.',
        rail: { x: [-1, 8, 1] }, graph: { x: [0, 8, 1], y: [-2, 8, 2] }, target: [[0, 0], [2, 0], [6, 6], [8, 6]], band: 1, need: 0.75,
        done: 'Flat means at rest. A straight slope means a constant velocity.',
        hints: ['Start by holding the body still at 0 m until the line begins to rise.', 'In the middle part the body moves 6 m in 4 s. That\'s 1.5 m every second, slower than you might expect.'],
        why: 'A flat line has a gradient of zero, so the velocity is zero. The steeper the line, the faster the motion.\n\nReal bodies can\'t change velocity in an instant, so on a real graph the corners would be slightly rounded.' },

      { id: 'fastest', kind: 'sections', title: 'Which is fastest?', by: 'line', one: true,
        text: '**Speed** is the size of the velocity, without its direction. Select the body with the greatest speed.',
        graph: { x: [0, 8, 1], y: [-6, 8, 2], lines: [{ name: 'A', pts: [[0, 6], [8, 8]] }, { name: 'B', pts: [[0, -2], [8, 4]] }, { name: 'C', pts: [[0, 4], [8, -4]] }] }, answer: ['C'],
        nudge: p => (p[0] === 'A' ? 'A is always the furthest from zero, but its position hardly changes.' : 'B moves faster than A. Now compare how steep B is with C, whichever way they slope.'),
        hints: ['Compare how far each line goes up or down in the same 8 seconds.', 'A changes by 2 m, B by 6 m and C by 8 m.'],
        why: 'The velocities are 0.25, 0.75 and −1 m s⁻¹. C has the smallest velocity, because −1 is less than 0.25. But it has the greatest speed, because speed ignores the sign.\n\nHow high a line is tells you where a body is. How steep it is tells you how fast it moves.' },

      { id: 'negative', kind: 'sections', title: 'Moving backwards',
        text: 'Select every section in which the velocity is negative.',
        graph: { x: [0, 10, 1], y: [-4, 8, 2], lines: [{ pts: [[0, 1], [2, 6], [3, 6], [5, -3], [6, -3], [8, 3], [10, 1]] }] }, answer: ['C', 'F'],
        nudge: p => (p.includes('D') ? 'In section D the position is negative. But is it changing?' : p.includes('E') ? 'Section E starts below zero. Which way is the body moving?' : p.includes('B') ? 'In section B the line is flat, so the velocity is zero.' : p.includes('A') ? 'In section A the position is increasing.' : p.includes('C') ? 'C is right, but there\'s one more. The line doesn\'t have to go below zero.' : 'F is right, but there\'s one more. Look for every part where the line falls.'),
        hints: ['Ignore whether the line is above or below zero. Look only at whether it rises or falls.'],
        why: 'Position and velocity have separate signs. In D the body rests at −3 m: negative position, zero velocity. In E it starts at a negative position but moves in the positive direction.\n\nThe velocity is negative wherever the line falls.' },

      { id: 'derive', kind: 'arrange', title: 'An equation for position', bar: 'Derivation',
        text: 'A body starts at position «x_0» when «t = 0» and moves with constant velocity «v». Put the steps in order to find its position «x» at any time «t».',
        lines: ['Add «x_0» to both sides: «x = x_0 + vt»', 'Put both of these in: «v = frac{x - x_0}{t}»', 'It started at «x_0», so «Δx = x - x_0». The clock started at 0, so «Δt = t».', 'Multiply both sides by «t»: «vt = x - x_0»', 'The velocity is constant, so it equals the average: «v = frac{Δx}{Δt}»'],
        after: {
          0: [[3, 'You can\'t add «x_0» to both sides yet. The step before has to have it on its own, without a fraction.']],
          1: [[2, '"Both of these" means «Δx» and «Δt». They have to be written with «x», «x_0» and «t» first.'], [4, 'There\'s no equation to put anything into yet. Which step introduces one?']],
          2: [[4, 'This step uses «Δx» and «Δt». Begin with the equation that contains them.']],
          3: [[1, 'There\'s no fraction with «t» underneath yet, so there\'s nothing to multiply away.']],
        }, solution: [4, 2, 1, 3, 0],
        hints: ['Start with what you know: the definition of velocity.', 'The last line should be the result, with «x» alone on the left.'],
        why: 'Read the result as a sentence: position equals starting position plus velocity times time. It\'s also the equation of a straight line, with gradient «v» and intercept «x_0».\n\nIt only holds for constant velocity. The first step used that.' },

      { id: 'use', kind: 'number', title: 'Predict the position',
        text: 'A body starts at 12 m and moves with a constant velocity of −2.5 m s⁻¹. Use «x = x_0 + vt».',
        asks: [
          { label: 'Position after 6 s', v: -3, unit: 'm', units: LEN, unitTip: 'The question asks for a position.', slips: [[27, 'That adds 15 m. The velocity is negative, so the position gets smaller.'], [-15, 'That\'s the displacement. Add it to the starting position.'], [9.5, 'That\'s the position after 1 s.']], sign: 'The body starts at 12 m and moves 15 m in the negative direction. Does it get past zero?', tip: 'Multiply the velocity by the time, sign included, and add the result to 12 m.' },
          { label: 'Time when it reaches 2 m', v: 4, unit: 's', units: LEN, unitTip: 'The question asks for a time.', slips: [[0.8, 'That\'s 2 ÷ 2.5. The body doesn\'t start at zero, so how far does it have to go?'], [5.6, 'That\'s 14 ÷ 2.5. The body goes from 12 m to 2 m. How far is that?'], [4.8, 'That\'s when it reaches 0 m. It gets to 2 m a little earlier.']], sign: 'A time after the start is positive. The displacement and the velocity are both negative here.', tip: 'Put 2 in place of «x» and solve for «t».' },
        ],
        hints: ['For the first one: «x = 12 + (-2.5 × 6)».', 'For the second one: «2 = 12 - 2.5t», so «2.5t = 10».'],
        why: 'The first answer is 12 − 15 = −3 m. The body passed zero along the way, which is nothing special for it.\n\nFor the second, the displacement is −10 m and the velocity is −2.5 m s⁻¹. Dividing one negative number by the other gives a positive time.' },

      { id: 'build', kind: 'plot', title: 'Build the graph',
        text: 'A body starts at 4 m. It moves at −3 m s⁻¹ for 2 s, rests for 3 s, and then moves at 2 m s⁻¹ for 4 s. Drag the points to draw its graph, then run it.',
        rail: { x: [-4, 8, 1] }, graph: { x: [0, 10, 1], y: [-4, 8, 2] }, at: [0, 2, 5, 9], from: [4, 4, 4, 4], fixed: 1, answer: [4, -2, -2, 6],
        tips: ['', 'It should move at −3 m s⁻¹, which changes the position by −6 m in 2 s.', 'It should be at rest there, so the position mustn\'t change.', 'It should move at 2 m s⁻¹ for 4 s.'],
        hints: ['Work out where the body is at the end of each part, one part at a time.', 'After 2 s it\'s at 4 − 6 = −2 m. It stays there until 5 s.'],
        why: 'Each part starts where the last one ended, so a mistake early on moves everything after it. Work from left to right.' },

      { id: 'averages', kind: 'number', title: 'Average speed',
        text: '**Average speed** is the distance divided by the time. Find both averages for the whole 10 seconds.',
        figure: { title: 'Position-time graph', graph: { x: [0, 10, 1], y: [-3, 7, 1], lines: [{ pts: [[0, 3], [2, 7], [4, 7], [9, -3], [10, -1]] }] } },
        asks: [
          { label: 'Average speed', v: 1.6, tol: 0.03, unit: V, slips: [[0.4, 'That uses the displacement. Average speed uses the whole distance.'], [-0.4, 'That\'s the average velocity. Average speed uses the whole distance.'], [2, 'That leaves out the 2 s at rest. The clock kept running, so they count.'], [1.4, 'The body turns round once more, near the end. Add that part to the distance.'], [16, 'That\'s the distance. Divide it by the time.'], [1, 'Check the long way down. It goes from 7 m to −3 m, which is 10 m.']], sign: 'A speed has no direction, so it\'s never negative.', tip: 'Add up the length of every part of the path, then divide by all 10 seconds.' },
          { label: 'Average velocity', v: -0.4, tol: 0.02, unit: V, slips: [[-1.6, 'That uses the distance. Average velocity uses the displacement.'], [-0.1, 'That\'s the final position divided by the time. Subtract the starting position first.'], [1.6, 'That\'s the average speed. Average velocity uses the displacement.'], [0.2, 'Final minus initial is −1 − 3, and not 3 − 1.'], [-4, 'That\'s the displacement. Divide it by the time.']], tip: 'Use only the first and last points: final position minus initial position, divided by 10 s.' },
        ],
        hints: ['The body moves 4 m, then 10 m, then 2 m.', 'It starts at 3 m and finishes at −1 m, so the displacement is −4 m.'],
        why: 'Average speed is 16 ÷ 10 = 1.6 m s⁻¹. Average velocity is −4 ÷ 10 = −0.4 m s⁻¹.\n\nWhile it moved, this body always had a speed of 2 m s⁻¹. The rest in the middle brings the average down.' },

      { id: 'lap', kind: 'number', title: 'One lap',
        text: 'A runner completes one lap of a 400 m track in 80 s and stops exactly where they started. A lap isn\'t a straight line, but the definitions stay the same.',
        asks: [
          { label: 'Average speed', v: 5, unit: V, units: RATE, unitTip: 'Distance divided by time gives metres per second.', slips: [[0, 'The runner covered 400 m, so the average speed can\'t be zero.'], [0.2, 'That\'s time divided by distance. It\'s the other way round.'], [32000, 'You multiplied. Speed is distance divided by time.']], tip: 'Divide the distance around the track by the time.' },
          { label: 'Average velocity', v: 0, tol: 0.001, unit: V, units: RATE, unitTip: 'Zero needs the right unit too: a velocity is in metres per second.', slips: [[5, 'That\'s the average speed. For the velocity, compare where the runner finished with where they started.'], [-5, 'Turning round isn\'t what matters here. Compare where the runner finished with where they started.']], tip: 'What is the displacement after one full lap?' },
        ],
        hints: ['One of these uses the length of the path. The other uses only the start and the finish.'],
        why: 'After a full lap the displacement is zero, so the average velocity is zero, however fast the runner was.\n\nAverage velocity answers one question only: how quickly did the runner get from the start to the finish? They ended where they began, so not at all.' },

      { id: 'same', kind: 'motion', title: 'Two bodies', show: 'all',
        text: 'Stop the clock at any moment when A and B have the same **velocity**.',
        rail: { x: [-3, 8, 1] }, graph: { x: [0, 10, 1], y: [-2, 8, 2] }, bodies: [{ name: 'A', pts: [[0, -2], [10, 8]] }, { name: 'B', pts: [[0, 6], [3, 0], [6, 0], [10, 4]] }], stop: [6, 10],
        nudge: t => (t >= 2.6 && t <= 2.75 ? 'Here they\'re at the same place. But one is moving forwards and the other backwards.' : t < 3 ? 'A moves in the positive direction here, and B in the negative direction.' : 'B is at rest here, but A is moving.'),
        hints: ['The gradient is the velocity, so look for the time when both lines are equally steep.', 'Same velocity means parallel lines. They don\'t have to touch.'],
        why: 'Where two lines cross, the bodies are at the same position at the same time: they meet. Where two lines are parallel, the bodies have the same velocity.\n\nFrom 6 s on, both move at 1 m s⁻¹, and the 4 m between them doesn\'t change.' },

      { id: 'table', kind: 'number', title: 'From a table',
        text: 'A trolley\'s position was recorded once a second. Calculate two average velocities.',
        figure: { title: 'Measurements', table: [['«t» / s', '0', '1', '2', '3', '4', '5', '6'], ['«x» / m', '0', '1.5', '4.0', '8.5', '8.5', '6.0', '3.0']] },
        asks: [
          { label: 'From 1 s to 3 s', v: 3.5, tol: 0.03, unit: V, slips: [[8.5 / 3, 'That starts from 0 s. This interval starts at 1 s, when the trolley was at 1.5 m.'], [7, 'That\'s the displacement. How long is the interval?'], [7 / 3, 'The interval runs from 1 s to 3 s. How long is that?'], [4.25, 'Subtract the position at 1 s before you divide.'], [5, 'Subtract the two positions. Don\'t add them.']], tip: 'Use the positions at 1 s and 3 s, and the time between them.' },
          { label: 'For all 6 s', v: 0.5, tol: 0.01, unit: V, slips: [[14 / 6, 'That\'s an average speed, because it uses the distance. Use the displacement.'], [8.5 / 6, 'The trolley comes back after 4 s. Where is it at the end?'], [3, 'That\'s the displacement. Divide it by the time.'], [-0.5, 'It finished at 3 m, on the positive side of its start.']], tip: 'Use only the first and last columns.' },
        ],
        hints: ['Between 1 s and 3 s the position changes from 1.5 m to 8.5 m.', 'Over the whole 6 s it changes from 0 m to 3.0 m.'],
        why: 'The table shows where the trolley was at seven moments. It doesn\'t say what happened in between.\n\nThe displacement is certain anyway. The distance isn\'t: if the trolley turned round between two readings, it went further than the table suggests.' },

      { id: 'match2', kind: 'walk', title: 'There and back',
        text: 'This line goes below zero. Look at it carefully before you start, then keep your graph inside the band.',
        rail: { x: [-3, 7, 1] }, graph: { x: [0, 8, 1], y: [-2, 6, 2] }, target: [[0, 5], [1, 5], [4, -1], [5, -1], [8, 5]], band: 1.1, need: 0.75,
        hints: ['Hold still for 1 s, go left for 3 s, hold still for 1 s, then go right for 3 s.', 'Both moves are 6 m in 3 s, so 2 m every second. Nothing changes when the body passes zero.'],
        why: 'The two slopes are equally steep, one falling and one rising. The velocities are −2 and +2 m s⁻¹: the same speed in opposite directions.' },

      { id: 'own', kind: 'plot', title: 'Design a motion',
        text: ['Drag the points to make a motion of your own that fits all three conditions:', 'the displacement is **−3 m**, the distance is **11 m**, and the body is at rest for **at least 2 s**.'],
        rail: { x: [-4, 8, 1] }, graph: { x: [0, 8, 1], y: [-4, 8, 2] }, at: [0, 1, 2, 3, 4, 5, 6, 7, 8], from: [2, 2, 2, 2, 2, 2, 2, 2, 2], sample: [2, 6, 6, 6, 3, -1, -1, -1, -1],
        test: p => {
          const x = p.map(q => q[1]), moves = x.slice(1).map((v, i) => v - x[i]), d = sum(moves), far = sum(moves.map(Math.abs)), rest = moves.filter(m => !m).length, m = E.num;
          if (d !== -3) return `Your body goes from ${m(x[0])} m to ${m(x[8])} m, a displacement of ${m(d)} m. It should be −3 m.`;
          if (far !== 11) return `The displacement is right. The distance is ${m(far)} m so far, and it should be 11 m. ${far < 11 ? 'How can a body travel further without changing where it ends?' : 'Make one of the detours shorter.'}`;
          return rest < 2 ? `Displacement and distance are right. The body is at rest for ${rest} s, and it should be at least 2 s.` : null;
        },
        done: 'That fits all three. There are many other ways to do it.',
        hints: ['Choose where it starts and finishes first. They have to be 3 m apart, with the finish lower.', 'A detour adds to the distance but not to the displacement. Going 4 m up means coming 7 m down.', 'For example, move it up 4 m, let it rest, then bring it down 7 m.'],
        why: 'The body has to move 4 m in the positive direction and 7 m in the negative direction in total. 4 + 7 gives 11 m of distance, and 4 − 7 gives a displacement of −3 m.\n\nHow it splits those moves up is free, so there are many correct graphs.' },

      /* ── Final problems ── */
      { id: 'final-1', final: true, kind: 'number', title: 'A robot\'s trip',
        text: 'A delivery robot drives along a straight corridor. The graph shows one trip.',
        figure: { title: 'Position-time graph', graph: { x: [0, 50, 5], y: [-20, 60, 10], lines: [{ pts: [[0, 10], [20, 50], [30, 50], [50, -10]] }] } },
        asks: [
          { label: 'Displacement', v: -20, tol: 0.8, unit: 'm', slips: [[-10, 'That\'s the final position. Where did the robot start?'], [100, 'That\'s the distance. Compare only the start and the finish.'], [0, 'It doesn\'t start at zero. Read both ends of the line again.']], tip: 'Read the first and last points of the line, then subtract.' },
          { label: 'Distance', v: 100, tol: 1.5, unit: 'm', slips: [[20, 'That\'s the size of the displacement. Add up both moves.'], [40, 'That\'s only the way out.'], [60, 'That\'s only the way back.'], [80, 'Check the way back. The robot goes past zero, down to −10 m.'], [90, 'Check the way back. The robot goes past zero, down to −10 m.'], [110, 'Check the way out. The robot starts at 10 m.']], sign: 'A distance is never negative.', tip: 'Add the lengths of the two moves: out to 50 m, and back to −10 m.' },
          { label: 'Average velocity', v: -0.4, tol: 0.02, unit: V, slips: [[2, 'That\'s the average speed. Average velocity uses the displacement.'], [-0.2, 'That\'s the final position divided by the time. Use the displacement.'], [-0.5, 'The clock runs for all 50 s, including the rest.'], [-2, 'That uses the distance. Average velocity uses the displacement.']], tip: 'Divide the displacement by the full 50 s.' },
          { label: 'Greatest speed', v: 3, tol: 0.08, unit: V, slips: [[-3, 'That\'s the velocity on the way back. Its speed has no sign.'], [2, 'That\'s the speed on the way out. Compare the two slopes.'], [60 / 50, 'That divides by the whole trip. How long did the way back take?']], sign: 'A speed has no sign.', tip: 'Find the steepest part, then divide its change in position by its own time.' },
        ],
        hints: ['Write down the four corners of the line, each with a time and a position.', 'The robot goes 40 m in 20 s, rests for 10 s, then goes 60 m in 20 s.', 'The way back is steeper: 60 m in 20 s.'],
        why: 'The displacement is −10 − 10 = −20 m, and the distance is 40 + 60 = 100 m. The average velocity is −20 ÷ 50 = −0.4 m s⁻¹.\n\nThe greatest speed is on the way back, 60 ÷ 20 = 3 m s⁻¹. An average says very little about the parts of a trip.' },

      { id: 'final-2', final: true, kind: 'number', title: 'Up slowly, down quickly',
        text: ['A cyclist rides 12 km up a straight hill at 8 km h⁻¹, turns round, and rides back down the same road at 24 km h⁻¹.', 'All the distances are in km and the speeds in km h⁻¹, so you can calculate in hours without converting anything. Take uphill as the positive direction.'],
        asks: [
          { label: 'Time for the whole ride', v: 2, unit: 'h', slips: [[1.5, 'That\'s the way up. Add the way down.'], [0.5, 'That\'s the way down. Add the way up.'], [0.75, 'That covers 24 km at 32 km h⁻¹. Work out a separate time for each direction.'], [1.75, 'Check each time separately: distance divided by speed.']], tip: 'Each direction has its own time: distance divided by speed. Add the two.' },
          { label: 'Average speed', v: 12, unit: 'km h⁻¹', slips: [[16, 'That\'s halfway between 8 and 24. But the cyclist spends three times as long at the slow speed, so the two don\'t count equally.'], [6, 'That uses one direction only. The whole ride is 24 km.'], [0, 'The cyclist covered a real distance, so the average speed isn\'t zero.']], tip: 'Go back to the definition: the whole distance divided by the whole time.' },
          { label: 'Average velocity on the way down', v: -24, unit: 'km h⁻¹', slips: [[24, 'Uphill is positive. What does that make downhill?'], [0, 'That\'s for the whole ride. This question is about the way down only.']], sign: 'Uphill is positive. What does that make downhill?', tip: 'The speed on the way down is given. Now add the direction.' },
        ],
        hints: ['The definition of average speed needs the total distance and the total time. Find those first.', '12 km at 8 km h⁻¹ takes 1.5 h. 12 km at 24 km h⁻¹ takes 0.5 h.'],
        proof: { title: 'The whole ride', graph: { x: [0, 2, 0.5], y: [0, 12, 2], names: ['t / h', 'x / km'], lines: [{ pts: [[0, 0], [1.5, 12], [2, 0]] }] } },
        why: 'The whole ride is 24 km in 2 h, so the average speed is 12 km h⁻¹. That\'s closer to 8 than to 24, because the cyclist rode at 8 km h⁻¹ for 1.5 h and at 24 km h⁻¹ for only half an hour.\n\nYou can only take the middle of two speeds when each one lasts for the same **time**. When in doubt, use total distance divided by total time.' },

      { id: 'final-3', final: true, kind: 'number', title: 'Where do they meet?',
        text: ['Two cyclists are on the same straight road. A passes «x = 0» at «t = 0» and keeps moving at 4 m s⁻¹.', 'B waits at «x = 90 text{ m}» until «t = 5 text{ s}», then rides towards A at a constant speed of 6 m s⁻¹.'],
        asks: [
          { label: 'Time when they meet', v: 12, unit: 's', slips: [[9, 'That would be right if B had left at «t = 0». B waits for 5 s, and only A moves during that time.'], [7, 'That\'s the time after B sets off. The clock already showed 5 s by then.'], [14, 'That\'s 9 s plus 5 s. But A keeps moving while B waits, so the gap is smaller than 90 m when B leaves.'], [22.5, 'That\'s when A alone would reach 90 m. B is coming the other way.'], [45, 'They ride towards each other, so the gap closes by 4 m and 6 m every second.']], tip: 'Find how far apart they are when B sets off. Then think about how quickly that gap closes.' },
          { label: 'Position where they meet', v: 48, unit: 'm', slips: [[36, 'That\'s where A is after 9 s. Check the time first.'], [28, 'That\'s how far A gets after B sets off. A had already covered some distance.'], [42, 'That\'s how far B rides. Where on the road is that?'], [56, 'That\'s where A is after 14 s. Check the time first.']], tip: 'A starts at zero and moves at 4 m s⁻¹ the whole time. Use the time you found.' },
          { label: 'Displacement of B until then', v: -42, unit: 'm', slips: [[42, 'The size is right. B moves towards smaller values of «x».'], [-72, 'That\'s 12 s at 6 m s⁻¹. B was waiting for the first 5 s.'], [-48, 'That\'s the size of A\'s displacement. B started at 90 m.'], [48, 'That\'s where they meet. How did B\'s position change?']], sign: 'The size is right. B moves towards smaller values of «x».', tip: 'Final position minus initial position. B started at 90 m.' },
        ],
        hints: ['Sketch both lines on one position-time graph. B\'s line is flat at first.', 'In the first 5 s, A covers 20 m. That leaves a gap of 70 m.', 'After that the gap closes by 4 + 6 = 10 m every second.'],
        proof: { title: 'Both cyclists', graph: { x: [0, 20, 2], y: [0, 90, 10], lines: [{ name: 'A', pts: [[0, 0], [18, 72]], tone: 'a' }, { name: 'B', pts: [[0, 90], [5, 90], [18, 12]], tone: 'b' }] } },
        done: 'Correct. The two lines cross at 12 s and 48 m.',
        why: 'When B sets off, A has covered 20 m, so the gap is 70 m. It closes by 10 m each second, which takes 7 s. They meet at 5 + 7 = 12 s, at 4 × 12 = 48 m.\n\nYou can also do it with equations. A is at «x = 4t» and B is at «x = 90 - 6(t - 5)». Setting them equal gives «10t = 120».\n\nBoth ways find the same thing: the point where the two lines cross.' },
    ],
    finale: {
      text: 'You can now describe any motion along a straight line with a graph, with an equation, or with your own hands.',
      learned: ['Tell position, displacement and distance apart, signs included.', 'Read a position-time graph: where a body is, which way it moves and how fast.', 'Calculate an average velocity from numbers, a graph or a table.', 'Tell average speed from average velocity, and know why the middle of two speeds is often wrong.', 'Predict a position with «x = x_0 + vt».', 'Find where and when two moving bodies meet.'],
    },
  };
})();
