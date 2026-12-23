/* The output panel: shows what a program printed, next to the goal when there is one.
   Also turns Python errors and near misses into plain hints. */
(function () {
  const E = window.Eureka;

  const toLines = out => (out === '' ? [] : out.replace(/\n$/, '').split('\n'));
  const tidy = out => toLines(out).map(l => l.trimEnd()).join('\n').replace(/\n+$/, '');
  E.sameOutput = (a, b) => tidy(a) === tidy(b);
  const dots = s => s.replace(/ /g, '·');

  /* What differs between what the learner printed and the goal? */
  E.whatDiffers = (got, want) => {
    const g = tidy(got).split('\n'), w = tidy(want).split('\n');
    if (tidy(got) === '') return 'The program ran, but it didn\'t print anything.';
    for (let i = 0; i < Math.max(g.length, w.length); i++) {
      if (g[i] === w[i]) continue;
      if (g[i] === undefined) return w[i] === '' ? `Line ${i + 1} should be blank, but the output ends too soon.` : `The first ${i} line${i === 1 ? ' is' : 's are'} right. Line ${i + 1} is missing.`;
      if (w[i] === undefined) return `Everything matches, then there is an extra line ${i + 1}.`;
      if (w[i] === '') return `Line ${i + 1} should be blank.`;
      if (g[i] === '') return `Line ${i + 1} is blank, but it should say \`${w[i]}\`.`;
      if (g[i].toLowerCase() === w[i].toLowerCase()) return `Line ${i + 1} has the right letters. Check the capitals.`;
      if (g[i].replace(/\s/g, '') === w[i].replace(/\s/g, '')) return `Only the spacing is off on line ${i + 1}. You have \`${dots(g[i])}\` and the goal is \`${dots(w[i])}\` (each · is a space).`;
      let k = 0; while (g[i][k] === w[i][k]) k++;
      return k > 2 ? `Line ${i + 1} is right up to \`${w[i].slice(0, k).trimEnd()}\`, then it changes.` : `Line ${i + 1} doesn't match yet. The goal is \`${w[i]}\`.`;
    }
    return 'Close, but not quite the same.';
  };

  /* Slips with variables that run without an error but print the wrong thing. Returns a message or null. */
  E.nameSlip = (r, src, want) => {
    const bare = src.replace(/"[^"\n]*"|'[^'\n]*'/g, '""');
    if (/\d,\s?\d{3}\b/.test(bare) && /\(\d+, \d+/.test(r.out + Object.values(r.vars || {}))) return 'In code, a comma separates two values. Write large numbers without one, like `10000`.';
    if (/\d\s*\^|\^\s*\d/.test(bare)) return '`^` isn\'t "to the power of" in Python. Use `**`.';
    const n = Object.keys(r.vars || {}).find(v => new RegExp(`(["'])${v}\\1`).test(src) && new RegExp(`\\b${v}\\b`).test(r.out) && !new RegExp(`\\b${v}\\b`).test(want));
    return n ? `\`"${n}"\` in quotes is just text. Without the quotes, Python looks up the value stored in \`${n}\`.` : null;
  };

  /* Runs the learner's program again with other starting values, to see whether every result is really calculated.
     Returns the result, { missing: name } if a value isn't stored in its variable any more, or null if it can't tell. */
  E.runWith = async (src, values) => {
    for (const name in values) {
      const line = new RegExp(`^${name}[ \\t]*=[ \\t]*[\\d.]+[ \\t]*$`, 'm');
      if (!line.test(src)) return { missing: name };
      src = src.replace(line, `${name} = ${values[name]}`);
    }
    const r = await E.py.run(src).catch(() => null);
    return r && !r.error ? r : null;
  };

  /* A plain-language reading of the most common beginner errors */
  E.explain = err => {
    const m = err.message || '', at = err.line ? ` on line ${err.line}` : '';
    if (err.type === 'Timeout') return m;
    const on = `On line ${err.line}, `, src = (err.src || '').split('\n'), line = src[(err.line || 0) - 1] || '';
    const setOn = name => src.findIndex(l => new RegExp(`^\\s*${name}\\s*=(?!=)`).test(l)) + 1; // the line that first assigns a name, or 0
    if (err.type === 'NameError') {
      const name = (m.match(/name '([^']+)'/) || [])[1], tip = ((err.text || '').match(/Did you mean: '([^']+)'/) || [])[1];
      if (name && name.toLowerCase() === 'print') return `Python doesn't know \`${name}\`${at}. Capitals matter: the function is \`print\`, all lowercase.`;
      if (new RegExp(`^\\s*${name}\\s*==`).test(line)) return `${on}\`==\` compares two values. To store one, use a single \`=\`.`;
      if (src.some(l => new RegExp(`^\\s*${name}\\s*:`).test(l))) return `\`${name}\` has no value yet. To store one, use \`=\` instead of \`:\`.`;
      if (setOn(name) > err.line) return `Line ${err.line} uses \`${name}\`, but it doesn't get a value until line ${setOn(name)}.`;
      if (setOn(name) === err.line) return `Line ${err.line} uses \`${name}\` before it has a value.`;
      if (tip && (tip === 'print' || tip === name.toLowerCase() || setOn(tip))) return `Python doesn't recognise the name \`${name}\`${at}. Did you mean \`${tip}\`?`;
      return `Python doesn't recognise the name \`${name}\`${at}. If it's meant to be text, it needs quotes.`;
    }
    if (err.type === 'ZeroDivisionError') return `${on}something is divided by zero, which has no answer.`;
    if (/'(int|float)' object is not callable/.test(m) && !setOn('print')) return `${on}a number sits right next to a \`(\`. Python never assumes multiplication, so write the \`*\`.`;
    if (/not callable/.test(m) && setOn('print')) return `Line ${setOn('print')} uses \`print\` as a variable name, so the function is gone. Pick another name.`;
    if (err.syntax) {
      const bare = line.replace(/"[^"]*"|'[^']*'/g, '""'), left = (bare.match(/^([^=]+)=(?!=)/) || [, ''])[1].trim();
      if (left === '""') return `${on}the variable name has quotes around it. Names never do.`;
      if (/^\d+(\.\d+)?$/.test(left)) return `${on}the two sides are swapped. The name goes on the left of the \`=\` and the value on the right.`;
      if (E.KEYWORDS.has(left)) return `${on}\`${left}\` can't be a variable name. It's a word Python keeps for itself.`;
      if (/^\w+(-\w+)+$/.test(left)) return `${on}Python reads the hyphen as a minus sign. Use an underscore in names.`;
      if (/^[A-Za-z_]\w*(\s+\w+)+$/.test(left)) return `${on}the variable name contains a space. Use an underscore instead.`;
      if (/cannot assign/.test(m)) return `${on}only a single name can go on the left of the \`=\`.`;
      if (/=\s*$/.test(bare)) return `${on}there's nothing to the right of the \`=\`.`;
      if (/\$/.test(bare)) return `${on}there's a currency sign. Write just the number.`;
      if (/[\d)\w]\s*%\s*($|[-+*/),])/.test(bare)) return `${on}\`%\` is used like a percent sign. In Python it finds a remainder. Write 25 percent as \`25 / 100\`.`;
      if (/\u00d7|[\d)]\s+x\s+[\d(]|\d\s*x\s*\d/.test(bare)) return `${on}use \`*\` to multiply.`;
      if (/\u00f7/.test(bare)) return `${on}use \`/\` to divide.`;
      if (/invalid decimal literal/.test(m)) return `${on}a number runs straight into letters. Names can't start with a digit, and text needs quotes.`;
    }
    if (/unterminated string/.test(m) && /'[^'\n]*\w'\w[^'\n]*'/.test(err.text || '')) return `The apostrophe${at} ends the string too early. Put double quotes around text that contains an apostrophe.`;
    if (/unterminated string/.test(m)) return `A quote opens${at} and never closes. Check that it ends with the same mark it started with.`;
    if (/was never closed/.test(m)) return `An opening \`(\`${at} has no matching \`)\`.`;
    if (/unmatched|does not match/.test(m)) return `There's an extra closing bracket${at}.`;
    if (/Missing parentheses/.test(m)) return `\`print\` needs parentheses around what it prints${at}.`;
    if (/forgot a comma/.test(m)) return `Two things sit side by side${at} with nothing between them. Look for missing quotes, a missing comma, or a quote that closed too early.`;
    if (/unexpected indent/.test(m)) return `Line ${err.line} starts with a space. Move it back to the left edge.`;
    const op = (m.match(/unsupported operand type\(s\) for (\S+?):/) || [])[1];
    if (op && op.startsWith('^')) return `${on}\`^\` isn't "to the power of" in Python. Use \`**\`.`;
    if (op && op !== '+') return `${on}\`${op.split(' ')[0]}\` needs a number on both sides, and one of these is text.`;
    if (/concatenate|unsupported operand/.test(m)) return `\`+\` can't join text to a number${at}. Use a comma between them instead.`;
    if (err.syntax) return `Python couldn't parse the code${at}. Look for a stray or missing quote, bracket or comma.`;
    return `${err.type}${at}: ${m}`;
  };

  /* A value the way it would be typed in code: Python reports 'Maya', the lessons write "Maya" */
  const asCode = v => (/^'[^"]*'$/.test(v) ? `"${v.slice(1, -1)}"` : v);

  /* opts: { goal, rows, boxes }. boxes = how many variables to leave room for */
  E.output = (opts = {}) => {
    const want = opts.goal == null ? null : opts.goal.split('\n');
    const longest = Math.max(12, ...(want || []).map(l => l.length));
    const el = E.h(`
      <div class="io ${want ? 'has-goal' : opts.boxes ? 'has-vars' : ''}" style="--boxes:${opts.boxes || 0};--rows:${Math.max(opts.rows || 1, want ? want.length : 1)};--fit:${longest}">
        ${want ? `<section class="io-goal"><h4>Goal</h4><pre>${want.map(l => `<span>${E.esc(l) || ' '}</span>`).join('')}</pre></section>` : opts.boxes ? '<section class="io-vars"><h4>Variables</h4><div class="vars"></div></section>' : ''}
        <section class="io-out"><h4>Output</h4><div class="screen" role="status" aria-live="polite"></div></section>
      </div>`);
    const screen = el.querySelector('.screen'), vars = el.querySelector('.vars');
    const api = {
      el, screen,
      clear() { el.classList.remove('err', 'ok'); screen.innerHTML = ''; },
      idle(text) { api.clear(); screen.innerHTML = `<p class="idle">${E.esc(text)}</p>`; },
      pass() { el.classList.add('ok'); },
      /* Draw each variable as a name pointing at a box with its value. `fresh` is the one that just changed. */
      vars(now, fresh) {
        if (!vars) return;
        vars.innerHTML = Object.keys(now).map(n => `<span class="v-name">${E.esc(n)}</span><i class="v-arrow"></i><span class="v-box ${n === fresh ? 'fresh' : ''}"><b>${E.colour(asCode(now[n]))}</b></span>`).join('') || '<p class="idle">None yet.</p>';
        const b = vars.querySelector('.fresh b');
        if (b && b.animate && !E.calm() && !document.hidden) b.animate([{ opacity: 0, transform: 'translateY(-16px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
      },
      /* Lines appear one after another. With a goal, each is marked as matching or not. */
      async show(result) {
        api.clear();
        const lines = toLines(result.out);
        const hit = lines.map((l, i) => want && l.trimEnd() === (want[i] || '').trimEnd() && i < want.length);
        screen.innerHTML = lines.map((l, i) => `<div class="sl ${want ? (hit[i] ? 'hit' : 'miss') : ''}" style="--i:${i}">${E.esc(l) || '&nbsp;'}</div>`).join('');
        for (let i = 0; i < lines.length; i++) { E.sound('line', hit[i] ? i : 0); await E.wait(Math.min(90, 500 / lines.length)); }
        if (result.error) {
          const t = result.error.text.split('\n'), last = t.pop(); // code lines scroll so the ^ marks stay lined up; the message wraps
          screen.insertAdjacentHTML('beforeend', `<pre class="trace"><span>${E.esc(t.join('\n'))}</span><b>${E.esc(last)}</b></pre>`);
          el.classList.add('err'); screen.scrollTop = screen.scrollHeight;
        } else if (!lines.length) screen.innerHTML = '<p class="idle">(nothing printed)</p>';
        await E.wait(120);
        return lines;
      },
    };
    api.idle('Nothing has run yet.'); api.vars({});
    return api;
  };

  /* Runs code and keeps the panel honest about waiting and connection problems */
  E.runOn = async (panel, code, stdin) => {
    if (E.py.state !== 'ready') panel.idle('Starting Python…');
    try { const r = await E.py.run(code, stdin); if (r.error) r.error.src = code; return r; }
    catch (e) {
      panel.idle('Python could not load.');
      return { offline: true, out: '', error: null, facts: null };
    }
  };
  E.OFFLINE = 'Python could not load. It comes from the internet the first time, so check your connection and press the button again.';
})();
