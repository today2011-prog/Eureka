/* Exercise types for physics. Same contract as js/kinds.js: kinds[name](host, step, ctx) returns
     { label, check() → {ok, msg, free}, reveal(), focus(), destroy(), control }
   docs/LESSON_AUTHORING.md describes the data each one takes. js/physics.js draws the graphs and number lines. */
(function () {
  const E = window.Eureka, h = E.h, K = E.kinds, num = E.num;
  const near = (a, b, tol) => Math.abs(a - b) <= tol + 1e-9;
  const VEL = 'm s⁻¹', per = v => `${num(v, 1)} ${VEL}`;
  const again = (host, text, fn) => {
    const b = h(`<button class="again" type="button">${E.icon.undo}${text}</button>`);
    b.onclick = () => { E.sound('back'); fn(); }; host.appendChild(b); return b;
  };
  const ticker = () => { // moves a clock in real time, and pauses while the page isn't visible
    let id = 0;
    return {
      stop() { id++; },
      start(fn) { const me = ++id; let last = performance.now(); const tick = now => { if (me !== id) return; const dt = Math.min(0.12, Math.max(0, now - last) / 1000); last = now; if (fn(dt) !== false) E.frame(tick); }; E.frame(tick); },
    };
  };

  /* ── number: type a value and choose its unit ─────────────────────
     asks: [{ label, v, tol, unit, units, slips: [[value, message], …], sign, unitTip, tip }] */
  // Each unit: its size in the base unit, and the base unit. Units with the same base are the same kind of quantity.
  const UNITS = { m: [1, 'm'], cm: [0.01, 'm'], km: [1000, 'm'], s: [1, 's'], min: [60, 's'], h: [3600, 's'], 'm s⁻¹': [1, 'm s⁻¹'], 'km h⁻¹': [1 / 3.6, 'm s⁻¹'], 'm s': [1, 'm s'], 's m⁻¹': [1, 's m⁻¹'] };
  const KINDS = { m: 'is a unit of length', s: 'is a unit of time', 'm s⁻¹': 'is a unit of velocity and speed', 'm s': 'means metres multiplied by seconds', 's m⁻¹': 'means seconds for each metre' };
  // Reads "-2.5", "−2.5", "2,5", "3e8" and "3 × 10^8". Returns a number, or a message that says what to change.
  const read = raw => {
    let s = raw.trim().replace(/[−–—]/g, '-').replace(/\s*[x×*·]\s*10\s*\^?\s*\(?([-+]?\d+)\)?$/i, 'e$1').replace(/\s+/g, '');
    if (/^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) return 'Write large numbers without a comma, such as `1500`.';
    s = s.replace(/,(?=\d+(e|$))/i, '.');
    if (/^[-+]?\d+(\.\d+)?\/\d+(\.\d+)?$/.test(s)) return 'Work out the division and type the result as a decimal.';
    if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return +s;
    return /[a-z]/i.test(s) ? 'Type only the number here. The unit has its own buttons.' : 'Type a number, such as `4.5` or `−3`.';
  };
  K.number = (host, step, ctx) => {
    const el = h(`<div class="asks">${step.asks.map((a, i) => `<div class="ask" data-i="${i}"><span class="ask-l" id="ask-${i}">${E.rich(a.label)}</span>
      <span class="ask-in"><button type="button" class="pm" aria-label="Change the sign">±</button><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-labelledby="ask-${i}"></span>
      ${a.units ? `<span class="units" role="radiogroup" aria-label="Unit">${a.units.map(u => `<button type="button" role="radio" aria-checked="false" data-u="${u}">${u}</button>`).join('')}</span>` : `<span class="ask-u">${a.unit}</span>`}</div>`).join('')}</div>`);
    host.appendChild(el);
    const rows = [...el.children].map((r, i) => ({ r, a: step.asks[i], input: r.querySelector('input'), unit: step.asks[i].units ? null : step.asks[i].unit }));
    const ready = () => ctx.ready(rows.every(x => x.input.value.trim() !== '' && x.unit));
    const unmark = x => { x.r.classList.remove('bad', 'fine'); };
    const pick = (x, u) => { x.unit = u; x.r.querySelectorAll('[data-u]').forEach(b => { const on = b.dataset.u === u; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); };
    rows.forEach((x, i) => {
      x.input.oninput = () => { unmark(x); ready(); };
      x.input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (rows[i + 1]) rows[i + 1].input.focus(); else ctx.press(); } };
      x.r.querySelector('.pm').onclick = () => { const v = x.input.value.trim(); x.input.value = /^[-−]/.test(v) ? v.slice(1) : '−' + v; E.sound('tap'); unmark(x); ready(); x.input.focus({ preventScroll: true }); };
      const box = x.r.querySelector('.units'); if (box) box.onclick = e => { const b = e.target.closest('[data-u]'); if (b) { pick(x, b.dataset.u); unmark(x); E.sound('pick'); ready(); } };
    });
    // The answer to one row, or a message about what's wrong with it
    const judge = x => {
      const { a } = x, typed = read(x.input.value);
      if (typeof typed === 'string') return { msg: typed, free: true };
      const [size, base] = UNITS[x.unit], [want, wantBase] = UNITS[a.unit], tol = a.tol != null ? a.tol : Math.abs(a.v) * 0.006;
      if (base !== wantBase) {
        const right = near(typed, a.v, tol) || (a.v !== 0 && near(typed, -a.v, tol));
        return { msg: `${right ? 'Look at the unit again. ' : ''}${x.unit} ${KINDS[base]}. ${a.unitTip || ''}`.trim() };
      }
      const v = typed * size / want;
      if (near(v, a.v, tol)) return {};
      const slip = (a.slips || []).find(([s]) => near(v, s, Math.max(tol, Math.abs(s) * 0.006)));
      if (slip) return { msg: slip[1] };
      if (a.v && near(v, -a.v, tol)) return { msg: a.sign || (a.v < 0 ? 'The size is right. Which way did it move, and what does that do to the sign?' : 'The size is right, but the sign isn\'t.') };
      return { msg: typeof a.tip === 'function' ? a.tip(v) : a.tip };
    };
    const prove = () => { if (step.proof && !host.querySelector('.proof')) { const f = E.figure(step.proof, E.roomIn(host)); f.classList.add('proof'); host.appendChild(f); } };
    return {
      label: 'Check', focus: () => rows[0].input.focus({ preventScroll: true }),
      get control() { return el.querySelector('.bad'); },
      async check() {
        const got = rows.map(judge), at = got.findIndex(g => g.msg);
        rows.forEach((x, i) => { x.r.classList.toggle('bad', !!got[i].msg); x.r.classList.toggle('fine', !got[i].msg); });
        if (at >= 0) return { ok: false, free: got[at].free, msg: got[at].msg };
        prove(); return { ok: true };
      },
      async reveal() { rows.forEach(x => { x.input.value = num(x.a.v, 4); pick(x, x.a.unit); x.r.classList.remove('bad'); x.r.classList.add('fine'); }); prove(); },
    };
  };

  /* ── motion: a clock moves bodies along a line while their graph is drawn ──
     bodies: [{ name, pts: [[t, x], …] }], rail, graph (or null), stop: [from, to], nudge(t) */
  K.motion = (host, step, ctx) => {
    const W = E.roomIn(host), end = step.bodies[0].pts[step.bodies[0].pts.length - 1][0], tones = ['a', 'b'];
    const R = E.rail({ lanes: step.path, ...step.rail }, W), G = step.graph && E.graph(step.graph, W);
    const trail = step.path && R.trail(), arrow = step.path && R.arrow();
    if (step.path) R.body('a', '', true).put(step.bodies[0].pts[0][1]);
    const parts = step.bodies.map((b, i) => {
      if (G && step.show === 'all') G.line(b.pts, `${tones[i]} faint`, G.under);
      return { b, body: R.body(tones[i], b.name), line: G && G.line([], tones[i]), dot: G && G.dot(tones[i]) };
    });
    const rig = E.panel(step.title2 || 'Track', step.path && h('<div class="keys"><span><i class="k-arrow"></i>Displacement</span><span><i class="k-trail"></i>Path</span></div>'), R.svg, G && G.svg);
    const ctl = h(`<div class="track"><button type="button" class="play" aria-label="Play or pause">${E.icon.play}</button><input type="range" class="slider" min="0" max="${end}" step="0.1" value="0" aria-label="Time in seconds"></div>`);
    host.append(rig, ctl);
    const slider = ctl.querySelector('input'), play = ctl.querySelector('.play'), clock = ticker();
    let moved = false, running = false, t = 0;
    const draw = v => {
      t = v; slider.value = v; slider.style.setProperty('--p', v / end); slider.setAttribute('aria-valuetext', `${num(v, 1)} seconds`);
      parts.forEach(p => { const x = E.at(p.b.pts, v); p.body.put(x); if (G) { p.line.redraw(E.upTo(p.b.pts, v)); p.dot.put(v, x); } });
      if (step.path) { const pts = E.upTo(step.bodies[0].pts, v); trail.put(pts); arrow.put(pts[0][1], pts[pts.length - 1][1]); }
      rig.read(`<span class="mx"><i>t</i></span> = ${v.toFixed(1)} s`);
      if (moved) ctx.ready(!running);
    };
    const pause = () => { running = false; clock.stop(); play.classList.remove('on'); play.innerHTML = E.icon.play; draw(+slider.value); };
    play.onclick = () => {
      if (running) return pause();
      E.sound('tap'); moved = running = true; play.classList.add('on'); play.innerHTML = E.icon.pause;
      let at = t >= end ? 0 : t;
      clock.start(dt => { at = Math.min(end, at + dt); draw(at); if (at >= end) { pause(); return false; } });
    };
    slider.oninput = () => { if (running) { const v = +slider.value; pause(); slider.value = v; } moved = true; draw(+slider.value); };
    slider.onpointerdown = () => { if (running) pause(); };
    draw(0);
    return {
      label: 'Check', control: rig,
      async check() { const v = +slider.value; return v >= step.stop[0] - 1e-6 && v <= step.stop[1] + 1e-6 ? { ok: true } : { ok: false, msg: step.nudge(v) }; },
      async reveal() { moved = true; draw((step.stop[0] + step.stop[1]) / 2); },
      destroy: clock.stop,
    };
  };

  /* ── walk: move the body by hand while the clock runs, and make a graph ──
     rail, graph, start, target: [[t, x], …] with band and need, or test(run) for a free recording */
  K.walk = (host, step, ctx) => {
    const W = E.roomIn(host), end = step.graph.x[1], target = step.target, band = step.band || 1, need = step.need || 0.75, start = target ? target[0][1] : step.start || 0;
    const R = E.rail(step.rail, W), G = E.graph(step.graph, W), [lo, hi] = step.rail.x;
    if (target) {
      const up = target.map(([t, x]) => [t, x + band]), down = target.map(([t, x]) => [t, x - band]).reverse();
      G.make('polygon', { class: 'g-band', points: G.px([...up, ...down]).map(p => p.join()).join(' ') }, G.under); G.line(target, 'goal', G.under);
    }
    const good = G.make('path', { class: 'g-line t-a' }, G.mid), off = G.make('path', { class: 'g-line t-off' }, G.mid), dot = G.dot('a'), body = R.body('a');
    const rig = E.panel('Track', R.svg, G.svg), clock = ticker();
    R.svg.classList.add('grab'); R.svg.setAttribute('tabindex', 0); R.svg.setAttribute('role', 'slider'); R.svg.setAttribute('aria-label', 'Position of the body in metres. Hold the left or right arrow key to move it.');
    host.append(rig);
    const tip = [target && 'The clock starts when you drag the body.', matchMedia('(hover: hover)').matches && 'You can also hold the ← and → keys.'].filter(Boolean).join(' ');
    if (tip) host.append(h(`<p class="legend">${tip}</p>`));
    const isIn = (t, x) => !target || Math.abs(x - E.at(target, t)) <= band;
    let run = [], t = 0, x = start, state = 'idle', key = 0, d = ['', ''], wasIn = true;
    const put = () => { body.put(x); dot.put(t, x); R.svg.setAttribute('aria-valuenow', num(x, 1)); };
    const share = () => { let n = 0; run.forEach(p => { if (isIn(p[0], p[1])) n++; }); return n / Math.max(1, run.length); };
    const reset = () => { clock.stop(); run = []; d = ['', '']; wasIn = true; good.setAttribute('d', ''); off.setAttribute('d', ''); t = 0; x = start; state = 'idle'; put(); rig.read(`${end} seconds`); };
    const point = () => {
      const now = isIn(t, x), at = `${G.X(t).toFixed(1)} ${G.Y(x).toFixed(1)}`, prev = run[run.length - 1], k = now ? 0 : 1;
      d[k] += (!run.length || now !== wasIn) ? `M${prev ? `${G.X(prev[0]).toFixed(1)} ${G.Y(prev[1]).toFixed(1)}L` : ''}${at}` : `L${at}`;
      wasIn = now; run.push([t, x]); good.setAttribute('d', d[0]); off.setAttribute('d', d[1]); put();
    };
    const finish = () => { state = 'over'; key = 0; G.svg.classList.remove('rec'); if (target) rig.read(`${Math.round(share() * 100)}% inside the band`); ctx.ready(true); ctx.press(); };
    const go = () => {
      if (state === 'run' || state === 'busy') return;
      reset(); state = 'run'; ctx.say(''); point();
      clock.start(dt => {
        t = Math.min(end, t + dt); x = Math.max(lo, Math.min(hi, x + key * 2 * dt)); point();
        rig.read(`<span class="mx"><i>t</i></span> = ${t.toFixed(1)} s`);
        if (t >= end) { finish(); return false; }
      });
    };
    let grab = null;
    R.svg.addEventListener('pointerdown', e => { if (state === 'busy') return; e.preventDefault(); R.svg.classList.add('by-hand'); R.svg.focus({ preventScroll: true }); R.svg.setPointerCapture(e.pointerId); go(); grab = [e.clientX, x]; body.classList.add('held'); E.sound('pick'); });
    R.svg.addEventListener('pointermove', e => { if (grab && state === 'run') x = Math.max(lo, Math.min(hi, grab[1] + R.metres(e.clientX - grab[0]))); });
    const drop = () => { grab = null; body.classList.remove('held'); };
    R.svg.addEventListener('pointerup', drop); R.svg.addEventListener('pointercancel', drop);
    R.svg.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return; e.preventDefault(); R.svg.classList.remove('by-hand'); if (state !== 'run') { if (e.repeat) return; go(); } key = k; });
    R.svg.addEventListener('keyup', e => { if (/^Arrow(Left|Right)$/.test(e.key)) key = 0; });
    reset();
    // The first part of the line that went wrong (later parts often go wrong because of it), and what should have been different there
    const advice = () => {
      let worst = 1, most = -1;
      for (let i = 1; i < target.length; i++) { const part = run.filter(p => p[0] >= target[i - 1][0] && p[0] <= target[i][0]), out = part.filter(p => !isIn(p[0], p[1])).length / Math.max(1, part.length); if (out > most) { most = out; worst = i; } if (out > 0.4) break; }
      const [a, b] = [target[worst - 1], target[worst]], want = (b[1] - a[1]) / (b[0] - a[0]), mine = (E.at(run, b[0]) - E.at(run, a[0])) / (b[0] - a[0]), when = `Between ${num(a[0])} s and ${num(b[0])} s`;
      if (!want) return Math.abs(mine) > 0.3 ? `${when} the line is flat, so the position shouldn't change. Hold the body still.` : `${when} you held the body still, but in the wrong place. The line is at ${num(a[1])} m.`;
      if (Math.abs(mine) < 0.2) return `${when} the line ${want > 0 ? 'rises' : 'falls'}, but the body hardly moved.`;
      if (mine * want < 0) return `${when} the line ${want > 0 ? 'rises, so the position has to increase: move right' : 'falls, so the position has to decrease: move left'}.`;
      if (Math.abs(mine - want) > 0.25 * Math.abs(want) + 0.1) return `${when} you moved too ${Math.abs(mine) > Math.abs(want) ? 'fast' : 'slowly'}. The line is ${Math.abs(mine) > Math.abs(want) ? 'less steep' : 'steeper'} than yours.`;
      return `${when} your speed was about right, but you were ${(E.at(run, (a[0] + b[0]) / 2) - E.at(target, (a[0] + b[0]) / 2)) * want > 0 ? 'ahead of' : 'behind'} the line.`;
    };
    return {
      label: 'Drag the body', control: rig,
      async check() {
        const s = share(), msg = target ? (s >= need ? null : `${Math.round(s * 100)}% of your graph is inside the band, and it takes ${need * 100}%. ${advice()}`) : step.test(run);
        if (!msg) { state = 'busy'; return { ok: true }; }
        return { ok: false, free: true, msg }; // trying again is the exercise, so it costs nothing
      },
      async reveal() {
        const pts = target || step.sample; reset(); state = 'busy';
        await E.tween(2400, p => { t = p * end; x = E.at(pts, t); point(); }, E.ease.linear);
        rig.read('Solution');
      },
      destroy() { clock.stop(); },
    };
  };

  /* ── plot: build a graph by dragging its points up and down ───────
     graph, at: [times], from: [starting values], snap, fixed: how many points can't move, answer: [values] or test(points), tips, rail */
  K.plot = (host, step, ctx) => {
    const W = E.roomIn(host), G = E.graph({ gap: 16, ...step.graph }, W), snap = step.snap || 1, [lo, hi] = step.graph.y, R = step.rail && E.rail(step.rail, W), body = R && R.body('a');
    const vals = step.from.slice(), pts = () => step.at.map((t, i) => [t, vals[i]]), line = G.line([], 'a'), now = G.dot('a', 7), clock = ticker();
    now.style.display = 'none';
    const rig = E.panel(step.bar || 'Position-time graph', R && R.svg, G.svg);
    host.appendChild(rig); G.svg.classList.add('plots');
    let busy = false;
    const dots = step.at.map((t, i) => {
      if (i < (step.fixed || 0)) { G.dot('a', 5).put(t, vals[i]); return null; }
      const g = G.make('g', { class: 'g-handle', tabindex: 0, role: 'slider', 'aria-label': `Position at ${num(t)} seconds, in metres`, 'aria-valuemin': lo, 'aria-valuemax': hi }, G.over);
      G.make('circle', { r: 20, class: 'hit' }, g); G.make('circle', { r: 9 }, g);
      g.addEventListener('keydown', e => { const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (!k || busy) return; e.preventDefault(); set(i, vals[i] + k * snap); });
      return g;
    });
    const draw = () => { line.redraw(pts()); dots.forEach((g, i) => { if (g) { g.setAttribute('transform', `translate(${G.X(step.at[i])} ${G.Y(vals[i])})`); g.setAttribute('aria-valuenow', vals[i]); } }); if (body) body.put(vals[0]); };
    const set = (i, v) => { const n = Math.max(lo, Math.min(hi, +(Math.round(v / snap) * snap).toFixed(6))); if (n === vals[i]) return; vals[i] = n; line.classList.remove('t-off'); E.sound('line', (n - lo) / (hi - lo) * 9); draw(); ctx.ready(true); };
    // A press anywhere picks up the nearest point, so small dots are easy to catch on a phone
    let held = -1;
    G.svg.addEventListener('pointerdown', e => {
      if (busy) return; const [t] = G.value(e); let best = -1;
      dots.forEach((g, i) => { if (g && (best < 0 || Math.abs(step.at[i] - t) < Math.abs(step.at[best] - t))) best = i; });
      if (best < 0) return; e.preventDefault(); held = best; G.svg.setPointerCapture(e.pointerId); dots[held].focus({ preventScroll: true }); dots[held].classList.add('held'); set(held, G.value(e)[1]);
    });
    G.svg.addEventListener('pointermove', e => { if (held >= 0) set(held, G.value(e)[1]); });
    const drop = () => { if (held >= 0) { dots[held].classList.remove('held'); held = -1; E.sound('place'); } };
    G.svg.addEventListener('pointerup', drop); G.svg.addEventListener('pointercancel', drop);
    again(host, 'Start over', () => { if (busy) return; step.from.forEach((v, i) => { vals[i] = v; }); draw(); ctx.ready(!step.answer); });
    draw(); if (!step.answer) ctx.ready(true);
    // Play the graph as a motion before judging it
    const play = async () => {
      if (!R) return; busy = true; now.style.display = ''; const a = step.at[0], b = step.at[step.at.length - 1], p = pts();
      await new Promise(done => { let t = a; clock.start(dt => { t = Math.min(b, t + dt * (b - a) / (E.calm() ? 0.2 : 2.6)); const x = E.at(p, t); body.put(x); now.put(t, x); rig.read(`<span class="mx"><i>t</i></span> = ${t.toFixed(1)} s`); if (t >= b) { done(); return false; } }); });
      busy = false; now.style.display = 'none';
    };
    const wrong = () => {
      if (step.test) return step.test(pts());
      const i = step.answer.findIndex((v, k) => v !== vals[k]); if (i < 0) return null;
      if (!i) return step.tips[0];
      const t0 = step.at[i - 1], t1 = step.at[i], v = (vals[i] - vals[i - 1]) / (t1 - t0);
      return `Look at ${num(t0)} s to ${num(t1)} s. ${v ? `There your line has a velocity of ${per(v)}.` : 'There your line shows a body at rest.'} ${step.tips[i]}`;
    };
    return {
      label: R ? 'Run' : 'Check', control: rig,
      async check() { await play(); const msg = wrong(); if (msg) line.classList.add('t-off'); return { ok: !msg, msg }; },
      async reveal() { (step.answer || step.sample).forEach((v, i) => { vals[i] = v; }); line.classList.remove('t-off'); draw(); await play(); },
      destroy: clock.stop,
    };
  };

  /* ── arrow: draw a vector along a number line ─────────────────────
     rail, path: the positions a body went through, from, to, place: [tail, tip] at the start */
  K.arrow = (host, step, ctx) => {
    const W = E.roomIn(host), R = E.rail({ lanes: true, ...step.rail }, W), [lo, hi] = step.rail.x, snap = step.snap || 1, end = [...(step.place || [0, 1])], y = 15;
    if (step.path) { R.trail().put(step.path.map((x, i) => [i, x])); R.body('a', '', true).put(step.path[0]); R.body('a').put(step.path[step.path.length - 1]); }
    const arrow = R.arrow('r-arrow', y);
    const rig = E.panel(step.bar || 'Track', step.path && h('<div class="keys"><span><i class="k-ghost"></i>Start</span><span><i class="k-body"></i>Finish</span><span><i class="k-trail"></i>Path</span></div>'), R.svg);
    host.appendChild(rig); R.svg.classList.add('grab');
    const grips = ['Tail', 'Tip'].map((name, i) => {
      const g = R.make('g', { class: `r-grip ${i ? 'tip' : 'tail'}`, tabindex: 0, role: 'slider', 'aria-label': `${name} of the arrow, in metres` }, R.over);
      R.make('circle', { r: 22, class: 'hit' }, g); if (!i) R.make('circle', { r: 7 }, g);
      g.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); const n = end[i] + k * snap; set(i, n === end[1 - i] ? n + k * snap : n); }); // steps over the other end
      return g;
    });
    const draw = () => { arrow.put(end[0], end[1]); grips.forEach((g, i) => { g.setAttribute('transform', `translate(${R.X(end[i])} ${y})`); g.setAttribute('aria-valuenow', end[i]); }); };
    const set = (i, v) => { const n = Math.max(lo, Math.min(hi, Math.round(v / snap) * snap)); if (n === end[i] || n === end[1 - i]) return; end[i] = n; arrow.classList.remove('off'); E.sound('line', (n - lo) / (hi - lo) * 9); draw(); ctx.ready(true); };
    let held = -1;
    R.svg.addEventListener('pointerdown', e => { const x = R.value(e); e.preventDefault(); const [a, b] = end.map(v => Math.abs(v - x)); held = b <= a ? 1 : 0; R.svg.setPointerCapture(e.pointerId); grips[held].focus({ preventScroll: true }); set(held, x); });
    R.svg.addEventListener('pointermove', e => { if (held >= 0) set(held, R.value(e)); });
    const drop = () => { if (held >= 0) E.sound('place'); held = -1; };
    R.svg.addEventListener('pointerup', drop); R.svg.addEventListener('pointercancel', drop);
    draw();
    const wrong = () => {
      const [a, b] = end, { from, to } = step;
      if (a === from && b === to) return null;
      if (a === to && b === from) return 'That\'s the right length, but it points backwards. An arrow goes from the start to the finish.';
      if (b - a === to - from) return 'The length and direction are right. Now put the tail where the motion started.';
      if (a !== from) return b === to ? 'The tip is right. The tail belongs at the starting position.' : 'Begin with the tail. Where was the body at the start?';
      return step.tip || 'The tail is right. The tip belongs where the body finished, however it got there.';
    };
    return {
      label: 'Check', control: rig,
      async check() { const msg = wrong(); arrow.classList.toggle('off', !!msg); return { ok: !msg, msg }; },
      async reveal() { end[0] = step.from; end[1] = step.to; arrow.classList.remove('off'); draw(); },
    };
  };

  /* ── sections: select parts of a graph, or whole lines ────────────
     graph: { …, lines }, by: 'line' or 'part' (one part per straight section of the first line), answer: ['B', 'D'], nudge(picked) */
  K.sections = (host, step, ctx) => {
    const W = E.roomIn(host), whole = step.by === 'line', G = E.graph({ ...step.graph, guide: false, lines: whole ? step.graph.lines : step.graph.lines.map(l => ({ ...l, name: '' })) }, W);
    host.appendChild(E.panel(step.bar || 'Position-time graph', G.svg));
    const pts = step.graph.lines[0].pts, on = new Set(), { top, bottom } = G.box;
    const items = whole ? step.graph.lines.map(l => ({ id: l.name, pts: l.pts })) : pts.slice(1).map((p, i) => ({ id: 'ABCDEFGH'[i], pts: [pts[i], p] }));
    items.forEach(it => {
      const [a, b] = [G.px(it.pts)[0], G.px(it.pts)[it.pts.length - 1]], g = G.make('g', { class: 'g-pick', tabindex: 0, role: 'checkbox', 'aria-checked': false, 'aria-label': whole ? `Line ${it.id}` : `Section ${it.id}, from ${num(it.pts[0][0])} to ${num(it.pts[1][0])} seconds` }, G.over);
      const d = G.px(it.pts).map((p, i) => `${i ? 'L' : 'M'}${p}`).join('');
      if (whole) G.make('path', { d, class: 'hit' }, g); else { G.make('rect', { x: a[0], y: 0, width: b[0] - a[0], height: bottom, class: 'hit' }, g); G.make('rect', { x: a[0], y: top, width: b[0] - a[0], height: bottom - top, class: 'wash' }, g); }
      G.make('path', { d, class: 'mark' }, g);
      if (!whole) G.tag((a[0] + b[0]) / 2, top - 15, it.id, '', g); // a row of letters above the graph, clear of the line
      it.g = g;
      const flip = () => { on.has(it.id) ? on.delete(it.id) : on.add(it.id); const is = on.has(it.id); g.classList.toggle('on', is); g.classList.remove('wrong'); g.setAttribute('aria-checked', is); E.sound(is ? 'pick' : 'back'); ctx.ready(on.size > 0); };
      g.addEventListener('click', () => { if (step.one && !on.has(it.id)) items.forEach(o => { if (on.has(o.id)) { on.delete(o.id); o.g.classList.remove('on', 'wrong'); o.g.setAttribute('aria-checked', false); } }); flip(); });
      g.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); g.dispatchEvent(new MouseEvent('click')); } });
    });
    return {
      label: 'Check',
      async check() {
        const picked = items.map(i => i.id).filter(id => on.has(id)), ok = picked.join() === step.answer.join();
        items.forEach(i => { i.g.classList.toggle('wrong', !ok && on.has(i.id) && !step.answer.includes(i.id)); i.g.classList.toggle('right', ok && on.has(i.id)); });
        return { ok, msg: ok ? '' : step.nudge(picked) };
      },
      async reveal() { on.clear(); items.forEach(i => { const is = step.answer.includes(i.id); if (is) on.add(i.id); i.g.classList.remove('wrong'); i.g.classList.toggle('on', is); i.g.classList.toggle('right', is); }); },
    };
  };

  /* ── arrange: put the steps of some working in order ──────────────
     lines, after: { line: [[line it needs first, message], …] }, solution: one valid order */
  K.arrange = (host, step, ctx) => {
    const list = h('<div class="olist steps" role="list"></div>'), GAP = 8, PAD = 12;
    host.appendChild(E.panel(step.bar || 'Working', list));
    let order = step.start || step.lines.map((_, i) => i);
    const items = step.lines.map((l, i) => { const e = h(`<div class="oline" tabindex="0" role="listitem"><span class="grip"></span><span class="o-t">${E.rich(l)}</span></div>`); e.setAttribute('aria-label', `${e.textContent.trim()}. Use the arrow keys to move.`); list.appendChild(e); return e; });
    const tops = () => { let y = PAD; const out = {}; order.forEach(id => { out[id] = y; y += items[id].offsetHeight + GAP; }); list.style.height = `${y - GAP + PAD}px`; return out; };
    const lay = skip => { const y = tops(); order.forEach(id => { if (id !== skip) items[id].style.transform = `translateY(${y[id]}px)`; }); };
    const moved = () => { items.forEach(e => e.classList.remove('off')); ctx.ready(true); };
    lay(); ctx.ready(true); requestAnimationFrame(() => lay());
    const watch = window.ResizeObserver && new ResizeObserver(() => lay()); if (watch) watch.observe(list);
    items.forEach((el, id) => {
      el.addEventListener('pointerdown', e => {
        e.preventDefault(); el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId); el.classList.add('drag'); E.sound('pick');
        const y0 = e.clientY, base = tops()[id];
        const mv = ev => {
          const y = Math.max(0, Math.min(list.offsetHeight - el.offsetHeight, base + ev.clientY - y0)), at = order.indexOf(id), mid = y + el.offsetHeight / 2, now = tops();
          el.style.transform = `translateY(${y}px)`;
          const up = order[at - 1], down = order[at + 1];
          if (up !== undefined && mid < now[up] + items[up].offsetHeight / 2 + 1) { order[at] = up; order[at - 1] = id; lay(id); E.sound('tap'); }
          else if (down !== undefined && mid > now[down] + items[down].offsetHeight / 2 - 1) { order[at] = down; order[at + 1] = id; lay(id); E.sound('tap'); }
        };
        const drop = () => { el.classList.remove('drag'); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', drop); el.removeEventListener('pointercancel', drop); lay(); E.sound('place'); moved(); };
        el.addEventListener('pointermove', mv); el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
      });
      el.addEventListener('keydown', e => {
        const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault();
        const k = order.indexOf(id); if (order[k + d] === undefined) return;
        [order[k], order[k + d]] = [order[k + d], order[k]]; lay(); E.sound('place'); moved();
      });
    });
    return {
      label: 'Check',
      // Any order works in which every line comes after the lines it needs
      async check() {
        for (const id of order) for (const [first, msg] of step.after[id] || []) if (order.indexOf(first) > order.indexOf(id)) { items[id].classList.add('off'); return { ok: false, msg }; }
        return { ok: true };
      },
      async reveal() { order = step.solution.slice(); items.forEach(e => e.classList.remove('off')); lay(); },
      destroy() { if (watch) watch.disconnect(); },
    };
  };
})();
