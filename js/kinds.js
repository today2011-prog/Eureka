/* Exercise types. Each is kinds[name](host, step, ctx) and returns a controller:
     { label, check() → {ok, msg, free, offline}, reveal(), focus(), destroy() }
   ctx: ready(bool) turns the main button on; done() finishes steps with nothing to check;
        say(text, tone) shows feedback (tone: good, bad, tip); notes is storage shared across the lesson.
   docs/LESSON_AUTHORING.md describes the data each one takes. */
(function () {
  const E = window.Eureka, h = E.h;
  const K = (E.kinds = {});
  const animate = (el, frames, o) => (el.animate && !E.calm() && !document.hidden ? el.animate(frames, o).finished.catch(() => {}) : Promise.resolve());

  /* Slide an element from an old position to where it now sits */
  const flyFrom = (el, from) => {
    const to = el.getBoundingClientRect();
    animate(el, [{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' });
  };
  const startOver = (host, fn) => {
    const b = h(`<button class="again" type="button">${E.icon.undo}Start over</button>`);
    b.onclick = () => { E.sound('back'); fn(); };
    host.appendChild(b);
    return b;
  };
  /* Every code panel looks the same: a "Python" bar, the code, then the goal and output underneath */
  const frame = (code, out, bar = 'Python') => {
    const rig = h(`<div class="rig"><div class="codebar"><span>${E.rich(bar)}</span></div></div>`);
    rig.append(code); if (out) rig.append(out.el);
    return rig;
  };
  /* Run a whole program into a panel. Returns the result. */
  const demo = async (panel, lines) => { const r = await E.runOn(panel, [].concat(lines).join('\n')); if (!r.offline) await panel.show(r); return r; };
  const OFF = { ok: false, offline: true, msg: E.OFFLINE };
  const pips = n => `<div class="pips">${'<i></i>'.repeat(n)}</div>`;

  /* ── custom: anything a lesson builds for itself, such as a concept diagram ── */
  K.custom = (host, step, ctx) => step.mount(host, ctx) || {};

  /* ── hotspots: tap each part to find out what it does ───────────── */
  K.hotspots = (host, step, ctx) => {
    const box = frame(h(`<div class="hotbox">${step.html}</div>`), null, step.bar);
    const ids = Object.keys(step.spots), seen = new Set();
    const card = h(`<div class="spot-card">${pips(ids.length)}<div class="spot-text"><p class="dim">${E.rich(step.prompt || 'Select a highlighted part.')}</p></div></div>`);
    host.append(box, card);
    box.querySelectorAll('[data-hot]').forEach(el => {
      el.tabIndex = 0; el.setAttribute('role', 'button');
      const open = () => {
        const id = el.dataset.hot, spot = step.spots[id], fresh = !seen.has(id);
        box.querySelectorAll('[data-hot]').forEach(x => x.classList.toggle('sel', x.dataset.hot === id));
        seen.add(id); box.querySelectorAll(`[data-hot="${id}"]`).forEach(x => x.classList.add('seen'));
        card.querySelectorAll('.pips i').forEach((p, i) => p.classList.toggle('on', i < seen.size));
        const t = card.querySelector('.spot-text');
        t.innerHTML = `<h3>${E.rich(spot.title)}</h3><p>${E.rich(spot.text)}</p>`;
        animate(t, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
        card.scrollIntoView({ behavior: E.calm() ? 'auto' : 'smooth', block: 'nearest' });
        E.sound(fresh ? 'pick' : 'tap');
        if (fresh && seen.size === ids.length) setTimeout(() => ctx.done(), 350);
      };
      el.addEventListener('click', open);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    return {};
  };

  /* ── tiles: build code from blocks ──────────────────────────────── */
  K.tiles = (host, step, ctx) => {
    const out = E.output({ goal: step.goal, rows: step.rows });
    const code = h('<div class="codepane"></div>'), bank = h('<div class="bank"></div>');
    host.append(frame(code, out), bank);
    let n = 0;
    code.innerHTML = step.lines.map((parts, i) => `<div class="tline"><i>${i + 1}</i>${parts.map(p => (p === null ? `<span class="slot" data-s="${n++}"></span>` : `<span class="fixed">${E.colour(p)}</span>`)).join('')}</div>`).join('');
    const slots = [...code.querySelectorAll('.slot')], filled = slots.map(() => null);
    const tiles = step.bank.map((t, i) => {
      const cell = h('<span class="cell"></span>'), b = h(`<button class="tile code" type="button"></button>`);
      b.innerHTML = E.colour(t).replace(/ /g, m => m); b.dataset.t = i; cell.appendChild(b); bank.appendChild(cell);
      const move = () => {
        const from = b.getBoundingClientRect(), s = filled.indexOf(i);
        if (s >= 0) { filled[s] = null; cell.appendChild(b); slots[s].classList.remove('full'); E.sound('back'); }
        else { const k = filled.indexOf(null); if (k < 0) return E.shake(code); filled[k] = i; slots[k].appendChild(b); slots[k].classList.add('full'); E.sound('place'); }
        flyFrom(b, from); out.clear();
        ctx.ready(!filled.includes(null));
      };
      b.onclick = move;
      requestAnimationFrame(() => { cell.style.minWidth = b.offsetWidth + 'px'; });
      return { move, i };
    });
    const clear = () => filled.slice().forEach(i => i != null && tiles[i].move());
    startOver(host, clear);
    const source = () => { let k = 0; return step.lines.map(parts => parts.map(p => (p === null ? (filled[k] != null ? step.bank[filled[k++]] : (k++, '')) : p)).join('')).join('\n'); };
    async function check() {
      const r = await E.runOn(out, source());
      if (r.offline) return OFF;
      await out.show(r);
      if (r.error) return { ok: false, msg: E.explain(r.error) };
      const msg = E.sameOutput(r.out, step.goal) ? step.test && step.test(r, source()) : E.nameSlip(r, source(), step.goal) || E.whatDiffers(r.out, step.goal);
      if (!msg) out.pass();
      return { ok: !msg, msg };
    }
    return { label: 'Run', check, reveal: async () => { clear(); step.solution.forEach(t => tiles.find(x => step.bank[x.i] === t && !filled.includes(x.i)).move()); await check(); } };
  };

  /* ── code: write real Python ────────────────────────────────────── */
  K.code = (host, step, ctx) => {
    const out = E.output({ goal: step.goal, rows: step.rows });
    let ed = null;
    if (step.fixed) { const pane = h('<div class="codepane"></div>'); pane.appendChild(E.listing(step.fixed)); host.appendChild(frame(pane, out)); ctx.ready(true); }
    else {
      const key = 'draft:' + step.id;
      ed = E.editor({ value: ctx.notes[key] != null ? ctx.notes[key] : step.starter || '', placeholder: step.placeholder || '', rows: step.lines || 3 });
      host.appendChild(frame(ed.el, out));
      const sync = () => { ctx.notes[key] = ed.value; ctx.saveNotes(); ctx.ready(ed.value.trim() !== ''); };
      ed.onChange = sync;
      ed.onRun = () => ctx.press();
      sync();
    }
    if (ed) startOver(host, () => { ed.value = step.starter || ''; out.clear(); ed.onChange(); ed.focus(); });
    if (step.legend) host.appendChild(h(`<p class="legend">${E.rich(step.legend)}</p>`));
    let last = null;
    async function check() {
      const src = ed ? ed.value : step.fixed, repeat = src === last;
      last = src;
      const r = await E.runOn(out, src);
      if (r.offline) return OFF;
      await out.show(r);
      if (r.error) { if (ed) ed.markLine(r.error.line); return { ok: false, free: repeat || step.patient, msg: E.explain(r.error) }; }
      const want = step.want != null ? step.want : step.goal;
      let msg = want != null && !E.sameOutput(r.out, want) ? (step.slip && step.slip(r, src)) || E.nameSlip(r, src, want) || E.whatDiffers(r.out, want) : null;
      if (!msg && step.test) msg = await step.test(r, src);
      if (msg) { return { ok: false, free: repeat, msg }; }
      out.pass();
      if (step.keep) { ctx.notes[step.keep] = r.out.replace(/\n+$/, ''); ctx.saveNotes(); }
      return { ok: true };
    }
    return { label: 'Run', check, focus: () => ed && ed.focus(), reveal: async () => { if (ed) { ed.value = step.solution; ed.onChange(); } await check(); } };
  };

  /* ── letters: select the characters that get printed ────────────── */
  K.letters = (host, step, ctx) => {
    const out = E.output({ rows: 1 }), chars = [...step.code];
    const pane = h(`<div class="codepane letters">${chars.map((c, i) => `<button type="button" class="chr" data-i="${i}" aria-pressed="false" aria-label="${c === ' ' ? 'space' : E.esc(c)}">${c === ' ' ? '<em>␣</em>' : E.esc(c)}</button>`).join('')}</div>`);
    host.appendChild(frame(pane, out));
    const cells = [...pane.children], [from, to] = step.range;
    let paint = null;
    const set = (el, on) => {
      if (el.classList.contains('on') === on) return;
      el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); el.classList.remove('wrong'); E.sound(on ? 'pick' : 'back');
      ctx.ready(cells.some(c => c.classList.contains('on')));
    };
    pane.addEventListener('pointerdown', e => { const b = e.target.closest('.chr'); if (!b) return; e.preventDefault(); paint = !b.classList.contains('on'); set(b, paint); });
    pane.addEventListener('pointermove', e => { if (paint == null) return; const b = document.elementFromPoint(e.clientX, e.clientY); const c = b && b.closest('.chr'); if (c && pane.contains(c)) set(c, paint); });
    const stop = () => { paint = null; };
    addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
    pane.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const b = e.target.closest('.chr'); if (b) { e.preventDefault(); e.stopPropagation(); set(b, !b.classList.contains('on')); } } });
    startOver(host, () => cells.forEach(c => set(c, false)));
    const send = () => out.show({ out: chars.slice(from, to).join('') });
    return {
      label: 'Check',
      async check() {
        const extra = cells.filter((c, i) => c.classList.contains('on') && (i < from || i >= to)), missing = cells.filter((c, i) => !c.classList.contains('on') && i >= from && i < to);
        extra.forEach(c => c.classList.add('wrong'));
        if (!extra.length && !missing.length) { await send(); out.pass(); return { ok: true }; }
        const n = missing.length, parts = [];
        if (extra.length) parts.push(`The marked ${extra.length === 1 ? 'character is' : 'characters are'} part of the code, not the text.`);
        if (n) parts.push(`${n} ${n === 1 ? 'character is' : 'characters are'} still missing.`);
        return { ok: false, msg: parts.join(' ') };
      },
      async reveal() { cells.forEach((c, i) => { c.classList.remove('wrong'); c.classList.toggle('on', i >= from && i < to); }); await send(); },
      destroy() { removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); },
    };
  };

  /* ── sort: judge items one at a time ────────────────────────────── */
  K.sort = (host, step, ctx) => {
    const el = h(`<div class="sorter"><div class="rig"><div class="lane"></div></div>${pips(step.items.length)}
      <div class="bins"><button type="button" class="bin" data-v="1">${E.esc(step.yes)}</button><button type="button" class="bin" data-v="0">${E.esc(step.no)}</button></div></div>`);
    host.appendChild(el);
    const lane = el.querySelector('.lane'), dots = [...el.querySelectorAll('.pips i')], queue = step.items.slice();
    let right = 0, busy = false;
    const next = () => {
      lane.innerHTML = step.words ? `<p>${E.rich(queue[0].t)}</p>` : `<code>${E.esc(queue[0].t)}</code>`;
      animate(lane.firstChild, [{ opacity: 0, transform: 'translateX(36px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' });
    };
    el.querySelector('.bins').onclick = async e => {
      const b = e.target.closest('.bin'); if (!b || busy || !queue.length) return;
      busy = true;
      const it = queue[0], ok = (b.dataset.v === '1') === it.ok, mine = lane.firstChild;
      ctx.say(it.why, ok ? 'good' : 'bad');
      lane.classList.add(ok ? 'yes' : 'nope');
      if (ok) { E.sound('step', right); dots[right++].classList.add('on'); queue.shift(); await E.wait(420); }
      else { E.sound('bad'); E.shake(mine); ctx.slip(); queue.push(queue.shift()); await E.wait(900); } // a missed item comes round again
      lane.classList.remove('yes', 'nope'); busy = false;
      if (queue.length) next(); else { lane.innerHTML = '<span class="dim">All sorted.</span>'; ctx.done(); }
    };
    next();
    return {};
  };

  /* ── scrub: move through a program one line at a time ───────────── */
  K.scrub = (host, step, ctx) => {
    const n = step.code.length, sets = step.sets, out = E.output({ rows: step.out.filter(l => l != null).length, boxes: sets && new Set(sets.filter(Boolean).map(s => s[0])).size }), pane = h('<div class="codepane"></div>'), list = E.listing(step.code);
    pane.append(list);
    const rig = frame(pane, out), next = h('<em></em>'); rig.firstElementChild.append(next);
    const range = h(`<input type="range" class="slider" min="0" max="${n}" value="0" step="1" aria-label="Lines executed so far">`), track = h('<div class="track"><span>Start</span><span>End</span></div>');
    track.insertBefore(range, track.lastChild); host.append(rig, track);
    let at = 0;
    const draw = () => {
      const v = +range.value;
      range.style.setProperty('--p', v / n);
      [...list.children].forEach((r, j) => { r.classList.toggle('past', j < v); r.classList.toggle('now', j === v); });
      next.textContent = v === n ? 'Finished' : `Next: line ${v + 1}`;
      out.clear(); out.screen.innerHTML = step.out.slice(0, v).filter(l => l != null).map(l => `<div class="sl still">${E.esc(l) || '&nbsp;'}</div>`).join('');
      if (sets) out.vars(Object.fromEntries(sets.slice(0, v).filter(Boolean)), v > at && sets[v - 1] ? sets[v - 1][0] : null);
      if (v !== at) E.sound('line', v); at = v;
      ctx.ready(v > 0);
    };
    // The slider stays at the bottom of the screen, so keep the variables and output above it while it moves
    range.oninput = () => { draw(); out.el.scrollIntoView({ block: 'nearest' }); };
    draw();
    return {
      label: 'Check', control: out.el,
      async check() {
        const v = +range.value;
        if (v === step.stopAt) { out.pass(); return { ok: true }; }
        return { ok: false, msg: step.nudge ? step.nudge(v) : `At this point the program has printed ${v} line${v === 1 ? '' : 's'}.` };
      },
      reveal() { range.value = step.stopAt; draw(); out.pass(); },
    };
  };

  /* ── order: drag lines into place ───────────────────────────────── */
  K.order = (host, step, ctx) => {
    const out = E.output({ goal: step.goal }), list = h('<div class="codepane olist" role="list"></div>');
    host.appendChild(frame(list, out));
    const H = 50;
    let order = step.lines.map((_, i) => i);
    const items = step.lines.map(l => { const e = h(`<div class="oline" tabindex="0" role="listitem" aria-label="${E.esc(l)}. Use the arrow keys to move."><span class="grip"></span><code>${E.colour(l)}</code></div>`); list.appendChild(e); return e; });
    list.style.height = step.lines.length * H + 14 + 'px';
    const lay = skip => order.forEach((id, k) => { if (id !== skip) items[id].style.transform = `translateY(${k * H + 10}px)`; });
    const moved = () => { out.clear(); ctx.ready(true); };
    lay(); ctx.ready(true);
    items.forEach((el, id) => {
      el.addEventListener('pointerdown', e => {
        e.preventDefault(); el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId); el.classList.add('drag'); E.sound('pick');
        const y0 = e.clientY, base = order.indexOf(id) * H + 10;
        const mv = ev => {
          const y = Math.max(0, Math.min((order.length - 1) * H + 20, base + ev.clientY - y0));
          el.style.transform = `translateY(${y}px)`;
          const k = Math.max(0, Math.min(order.length - 1, Math.round((y - 10) / H))), cur = order.indexOf(id);
          if (k !== cur) { order.splice(cur, 1); order.splice(k, 0, id); lay(id); E.sound('tap'); }
        };
        const up = () => { el.classList.remove('drag'); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); lay(); E.sound('place'); moved(); };
        el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      });
      el.addEventListener('keydown', e => {
        const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault();
        const k = order.indexOf(id); if (!order[k + d] && order[k + d] !== 0) return;
        [order[k], order[k + d]] = [order[k + d], order[k]]; lay(); E.sound('place'); moved();
      });
    });
    async function check() {
      const r = await demo(out, order.map(i => step.lines[i]));
      if (r.offline) return OFF;
      if (r.error) return { ok: false, msg: E.explain(r.error) };
      const ok = E.sameOutput(r.out, step.goal);
      if (ok) out.pass();
      return { ok, msg: ok ? '' : E.whatDiffers(r.out, step.goal) };
    }
    return { label: 'Run', check, reveal: async () => { order = step.solution.slice(); lay(); await check(); } };
  };

  /* ── rows: how many lines will it print? ────────────────────────── */
  K.rows = (host, step, ctx) => {
    const out = E.output(), pane = h('<div class="codepane"></div>'); // one row tall, so its size doesn't hint at the answer
    pane.appendChild(E.listing(step.code));
    let n = 0;
    const ctl = h('<div class="stepper"><button type="button" aria-label="One line fewer">−</button><output></output><button type="button" aria-label="One line more">+</button></div>');
    host.append(frame(pane, out), ctl);
    const draw = () => { ctl.querySelector('output').textContent = `${n} line${n === 1 ? '' : 's'}`; };
    const [less, more] = ctl.querySelectorAll('button');
    const by = d => { n = Math.max(0, Math.min(12, n + d)); E.sound(d > 0 ? 'pick' : 'back'); draw(); ctx.ready(n > 0); };
    less.onclick = () => by(-1); more.onclick = () => by(1);
    draw();
    return {
      label: 'Check', control: ctl,
      async check() {
        if (n !== step.answer) return { ok: false, msg: step.nudge ? step.nudge(n) : n < step.answer ? 'It prints more lines than that.' : 'It prints fewer lines than that.' };
        const r = await demo(out, step.code); if (r.offline) return OFF;
        out.pass(); return { ok: true };
      },
      async reveal() { n = step.answer; draw(); await demo(out, step.code); },
    };
  };

  /* ── predict: type what each line will print ────────────────────── */
  K.predict = (host, step, ctx) => {
    const at = step.code.map((_, i) => i).filter(i => step.answers[i] != null), out = E.output({ rows: at.length, boxes: step.boxes });
    const pane = h(`<div class="codepane predict">${step.code.map((c, i) => `<div class="pline"><code><i>${i + 1}</i>${E.colour(c)}</code>${step.answers[i] == null ? '' : `<label><span>prints</span><input type="text" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="What line ${i + 1} prints"></label>`}</div>`).join('')}</div>`);
    host.appendChild(frame(pane, out));
    const ins = [...pane.querySelectorAll('input')], want = at.map(i => step.answers[i]), wrong = i => ins[i].value.trim() !== want[i];
    const prove = async () => { const r = await demo(out, step.code); if (step.boxes && r.vars) out.vars(r.vars); return r; };
    ins.forEach((x, i) => {
      x.oninput = () => { x.parentElement.classList.remove('bad', 'fine'); ctx.ready(ins.every(y => y.value.trim() !== '')); };
      x.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (ins[i + 1]) ins[i + 1].focus(); else ctx.press(); } };
    });
    return {
      label: 'Check', focus: () => ins[0].focus({ preventScroll: true }),
      async check() {
        ins.forEach((x, i) => { x.parentElement.classList.toggle('bad', wrong(i)); x.parentElement.classList.toggle('fine', !wrong(i)); });
        const bad = ins.findIndex((x, i) => wrong(i));
        if (bad >= 0) {
          const v = ins[bad].value.trim(), a = want[bad], tip = step.nudges[at[bad]];
          return { ok: false, msg: /^["'].*["']$/.test(v) && !/^["']/.test(a) ? 'The outer quotes mark where the text starts and ends. They aren\'t printed.' : v.replace(/\s/g, '') === a.replace(/\s/g, '') ? `Close. Check the spacing on line ${at[bad] + 1}.` : typeof tip === 'function' ? tip(v) : tip };
        }
        const r = await prove(); if (r.offline) return OFF;
        out.pass(); return { ok: true };
      },
      async reveal() { ins.forEach((x, i) => { x.value = want[i]; x.parentElement.classList.remove('bad'); }); await prove(); },
    };
  };

  /* ── table: trace a program by hand, one row per line ─────────────
     answers[i] is [variable, value] for a line that assigns, or a string for a line that prints */
  K.table = (host, step, ctx) => {
    const out = E.output({ rows: 1 }), box = label => `<input type="text" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="${label}">`;
    const pane = h(`<div class="codepane"><div class="tt" style="--cols:${step.vars.length}"><small>Value after this line</small>${step.vars.map(v => `<b>${v}</b>`).join('')}${step.code.map((c, i) => {
      const a = step.answers[i];
      return `<i>${i + 1}</i><code>${E.colour(c)}</code>` + (Array.isArray(a) ? step.vars.map(v => (v === a[0] ? box(`${v} after line ${i + 1}`) : '<u></u>')).join('') : `<label><span>prints</span>${box(`What line ${i + 1} prints`)}</label>`);
    }).join('')}</div></div>`);
    host.appendChild(frame(pane, out));
    const ins = [...pane.querySelectorAll('input')], want = step.answers.map(a => (Array.isArray(a) ? a[1] : a)), clean = x => x.value.trim().replace(/[\u2212\u2013]/g, '-').replace(/\s+/g, ' ');
    const unmark = () => ins.forEach(x => x.classList.remove('bad', 'fine'));
    ins.forEach((x, i) => {
      x.oninput = () => { unmark(); ctx.ready(ins.every(y => y.value.trim() !== '')); };
      x.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (ins[i + 1]) ins[i + 1].focus(); else ctx.press(); } };
    });
    return {
      label: 'Check', focus: () => ins[0].focus({ preventScroll: true }),
      get control() { return pane.querySelector('.bad'); }, // the player scrolls to this after a miss
      async check() {
        // Later rows depend on earlier ones, so only the first wrong row is marked
        const bad = ins.findIndex((x, i) => clean(x) !== want[i]);
        ins.forEach((x, i) => { x.classList.toggle('bad', i === bad); x.classList.toggle('fine', bad < 0 || i < bad); });
        if (bad >= 0) return { ok: false, msg: `${bad ? `Right up to line ${bad}. ` : ''}Line ${bad + 1}: ${step.nudges[bad]}` };
        const r = await demo(out, step.code); if (r.offline) return OFF;
        out.pass(); return { ok: true };
      },
      async reveal() { unmark(); ins.forEach((x, i) => { x.value = want[i]; }); await demo(out, step.code); },
    };
  };

  /* ── bughunt: select the exact spot that is broken ─────────────────── */
  K.bughunt = (host, step, ctx) => {
    const el = h(`<div class="hunt"><div class="rig"><div class="codebar"><span>Python</span></div><div class="hunt-line"></div></div>${pips(step.rounds.length)}<p class="hunt-note dim"></p></div>`);
    host.appendChild(el);
    const line = el.querySelector('.hunt-line'), dots = [...el.querySelectorAll('.pips i')], note = el.querySelector('.hunt-note');
    let r = 0, busy = false;
    const draw = () => {
      const R = step.rounds[r];
      note.textContent = 'Select a piece of code, or a gap between two pieces.';
      line.innerHTML = R.parts.map((p, i) => `<button type="button" class="gap" data-k="g${i}" aria-label="Gap before ${E.esc(p)}"></button><button type="button" class="bit" data-k="p${i}">${E.colour(p)}</button>`).join('') + `<button type="button" class="gap" data-k="g${R.parts.length}" aria-label="Gap at the end"></button>`;
      animate(line, [{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
    };
    line.onclick = async e => {
      const b = e.target.closest('button'); if (!b || busy) return;
      const R = step.rounds[r];
      if (!R.at.includes(b.dataset.k)) { E.sound('bad'); E.shake(b); ctx.say(R.hint, 'bad'); ctx.slip(); return; }
      busy = true; E.sound('step', r); dots[r].classList.add('on');
      line.innerHTML = `<div class="fixed-line">${E.colour(R.fixed)}</div>`;
      animate(line.firstElementChild, [{ transform: 'scale(.97)' }, { transform: 'none' }], { duration: 280, easing: 'ease-out' });
      note.textContent = ''; ctx.say(R.why, 'good');
      await E.wait(R.why.length * 22 + 900);
      busy = false; r++;
      if (r < step.rounds.length) draw(); else { note.textContent = 'All fixed.'; ctx.done(); }
    };
    draw();
    return {};
  };

  /* ── reduce: pick the operator that runs first, until one number is left ──
     Any operator that could run now counts as right, so 2 * 3 + 4 * 5 can start at either `*`. */
  const RANK = { '**': 3, '*': 2, '/': 2, '//': 2, '%': 2, '+': 1, '-': 1 };
  const number = (v, float) => ({ v, float, text: float && Number.isInteger(v) ? v.toFixed(1) : String(v) });
  const OPS = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '//': (a, b) => Math.floor(a / b), '%': (a, b) => a - b * Math.floor(a / b), '**': (a, b) => a ** b };
  K.reduce = (host, step, ctx) => {
    const el = h(`<div class="reduce"><div class="rig"><div class="codebar"><span>Python</span></div><div class="work"></div></div>${pips(step.rounds.length)}</div>`);
    host.appendChild(el);
    const work = el.querySelector('.work'), dots = [...el.querySelectorAll('.pips i')];
    const read = src => src.match(/\d+\.\d+|\d+|\*\*|\/\/|[-+*/%()]/g).map(t => (/\d/.test(t) ? number(+t, t.includes('.')) : t));
    work.style.setProperty('--n', Math.max(...step.rounds.map(([src]) => read(src).filter(t => RANK[t]).length)) + 1);
    let r = 0, now = [], busy = false;
    const show = t => (t.text ? `<span class="t-num">${t.text}</span>` : RANK[t] ? `<span class="t-op">${E.esc(t)}</span>` : `<span class="t-pun">${t}</span>`);
    // What has to happen before operator i can run? Returns a message, or null when it can run now.
    const blocked = i => {
      const op = now[i], left = now[i - 2], right = now[i + 2];
      if (!now[i - 1].text || !now[i + 1].text) return 'Python needs a number on both sides first. Work out the part in parentheses.';
      for (const [o, tie] of [[left, op !== '**'], [right, op === '**']]) {
        if (RANK[o] > RANK[op]) return `\`${o}\` comes before \`${op}\`.`;
        if (RANK[o] === RANK[op] && tie) return `\`${o}\` and \`${op}\` rank the same, so Python works from left to right.`;
      }
      return null;
    };
    const line = fresh => {
      const last = now.length === 1, row = h(`<div class="w-line ${last ? 'last' : ''}">${now.map((t, i) => (RANK[t] ? `<button type="button" class="w-op t-op" data-i="${i}">${E.esc(t)}</button>` : i === fresh ? `<b>${show(t)}</b>` : show(t))).join('')}</div>`);
      work.appendChild(row);
      if (fresh != null) animate(row, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    };
    const start = () => { now = read(step.rounds[r][0]); work.innerHTML = ''; line(); };
    work.onclick = async e => {
      const b = e.target.closest('.w-op'); if (!b || busy) return;
      const i = +b.dataset.i, why = blocked(i);
      if (why) { E.sound('bad'); E.shake(b); ctx.say(why, 'bad'); ctx.slip(); return; }
      const a = now[i - 1], c = now[i + 1], float = a.float || c.float || now[i] === '/', wrapped = now[i - 2] === '(' && now[i + 2] === ')';
      const from = wrapped ? i - 2 : i - 1, to = wrapped ? i + 2 : i + 1, parts = now.map(show);
      // The line just used stays as working, with the part that was worked out underlined
      work.lastElementChild.className = 'w-line old'; work.lastElementChild.innerHTML = parts.slice(0, from).join('') + `<u>${parts.slice(from, to + 1).join('')}</u>` + parts.slice(to + 1).join('');
      now.splice(from, to - from + 1, number(OPS[now[i]](a.v, c.v), float));
      line(from); E.sound('step', step.rounds[r][0].length - now.length); ctx.say('');
      if (now.length > 1) return;
      busy = true; dots[r].classList.add('on'); const note = step.rounds[r][1];
      ctx.say(note, 'good'); await E.wait(note.length * 22 + 900);
      busy = false; r++;
      if (r < step.rounds.length) { ctx.say(''); start(); } else ctx.done();
    };
    start();
    return {};
  };

  /* ── lines: pick the lines that produce output ──────────────────── */
  K.lines = (host, step, ctx) => {
    const out = E.output({ rows: step.rows || 2 }), pane = h('<div class="codepane pick"></div>'), list = E.listing(step.code);
    pane.appendChild(list); host.appendChild(frame(pane, out));
    const rows = [...list.children];
    rows.forEach(r => { r.tabIndex = 0; r.setAttribute('role', 'checkbox'); r.setAttribute('aria-checked', 'false');
      const flip = () => { const on = r.classList.toggle('on'); r.setAttribute('aria-checked', on); E.sound(on ? 'pick' : 'back'); ctx.ready(rows.some(x => x.classList.contains('on'))); };
      r.onclick = flip; r.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } }; });
    return {
      label: 'Check',
      async check() {
        const picked = rows.map((r, i) => (r.classList.contains('on') ? i + 1 : 0)).filter(Boolean);
        if (picked.join() !== step.answer.join()) return { ok: false, msg: step.nudge(picked) };
        const r = await demo(out, step.code);
        return r.offline ? OFF : { ok: true };
      },
      async reveal() { rows.forEach((r, i) => r.classList.toggle('on', step.answer.includes(i + 1))); await demo(out, step.code); },
    };
  };

  /* ── choice: pick one. With `code`, the program runs once the answer is right ── */
  K.choice = (host, step, ctx) => {
    let out = null;
    if (step.code) { const pane = h('<div class="codepane"></div>'); out = E.output({ rows: 2 }); out.el.hidden = true; pane.appendChild(E.listing(step.code)); host.appendChild(frame(pane, out)); }
    const el = h(`<div class="opts ${step.options.every(o => o.out) ? 'two-up' : ''}" role="radiogroup">${step.options.map((o, i) => `<button type="button" class="opt" role="radio" aria-checked="false"><i>${'ABCD'[i]}</i><span>${o.code ? `<code>${E.colour(o.code)}</code>` : o.out ? `<span class="tinyout">${o.out.map(l => `<b class="${l.err ? 'e' : ''}">${E.esc(l.err || l)}</b>`).join('')}</span>` : E.rich(o.text)}</span></button>`).join('')}</div>`);
    host.appendChild(el);
    let pick = -1;
    const btns = [...el.children];
    btns.forEach((b, i) => { b.onclick = () => { pick = i; btns.forEach((x, j) => { x.classList.toggle('on', j === i); x.classList.remove('wrong'); x.setAttribute('aria-checked', j === i); }); E.sound('pick'); ctx.ready(true); }; });
    const prove = async () => { if (out) { out.el.hidden = false; await demo(out, step.code); } };
    return {
      label: 'Check',
      async check() {
        const ok = pick === step.answer;
        btns[pick].classList.add(ok ? 'right' : 'wrong');
        if (ok) await prove();
        return { ok, msg: ok ? '' : step.options[pick].why };
      },
      async reveal() { btns.forEach((x, j) => { x.classList.remove('wrong', 'on'); x.classList.toggle('right', j === step.answer); }); await prove(); },
    };
  };
})();
