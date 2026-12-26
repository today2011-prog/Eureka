/* The lesson player: progress, checking, feedback, hints, XP and the finale. */
(function () {
  const E = window.Eureka, h = E.h;
  const PRAISE = ['Correct.', 'That\'s right.', 'Exactly.', 'Yes.', 'Good.', 'Right.'];
  const COMBO = { 3: 'Correct. Three in a row.', 5: 'Correct. Five in a row.', 8: 'Correct. Eight in a row.', 12: 'Correct. Twelve in a row.' };

  E.play = function (root, lesson, startAt) {
    const { course, plan } = E.findLesson(lesson.id), save = E.store.lesson(lesson.id);
    // A rewritten lesson has different steps, so a half-finished old run starts again
    const version = lesson.version || 1;
    if ((save.version || 1) !== version) { save.step = 0; save.notes = {}; save.paid = {}; delete save.run; save.version = version; }
    if (save.done && startAt == null) save.notes = {}; // playing again starts with empty editors
    save.notes = save.notes || {};
    const steps = lesson.steps, firstFinal = steps.findIndex(s => s.final), nMain = firstFinal;
    let i = startAt != null ? startAt : save.done ? 0 : Math.min(save.step, steps.length - 1);
    if (!(i >= 0 && i < steps.length)) i = 0;
    let ctl = {}, mode = 'off', tries = 0, stuck = 0, slips = 0, hintAt = 0, combo = 0, token = 0;
    const run = save.run && !save.done && save.step > 0 ? save.run : (save.run = { xp: 0, marks: {}, ms: 0 });
    let clock = Date.now();

    const el = h(`
      <div class="player">
        <header class="p-top">
          <button class="ib p-close" type="button" aria-label="Leave the lesson">${E.icon.close}</button>
          <div class="p-prog"><div class="bar" role="progressbar" aria-label="Lesson progress"><i></i></div>${steps.filter(s => s.final).map(() => '<b class="dot"></b>').join('')}</div>
          <div class="p-xp"><span class="xp-n">${run.xp}</span><span class="xp-i">${E.icon.spark}</span><span class="bolt" title="Answers in a row">${E.icon.bolt}</span></div>
        </header>
        <main class="p-card">
          <div class="p-side"><button class="ib p-back" type="button" aria-label="Previous step">${E.icon.back}</button><button class="ib p-snd" type="button" aria-label="Sound on or off">${E.icon.sound}</button></div>
          <div class="p-scroll" tabindex="-1"></div>
          <footer class="p-foot">
            <div class="feedback" role="status" aria-live="polite"></div>
            <div class="p-btns"><button type="button" class="btn grey hint-b">${E.icon.bulb}<span>Hint</span></button><button type="button" class="btn grey why-b" hidden>Why?</button><button type="button" class="btn main" disabled>Check</button></div>
          </footer>
        </main>
      </div>`);
    root.replaceChildren(el);
    const $ = q => el.querySelector(q);
    const scroll = $('.p-scroll'), main = $('.btn.main'), why = $('.why-b'), note = $('.feedback'), card = $('.p-card'), hintBtn = $('.hint-b');

    /* ── Feedback and hints ── */
    const say = (text, tone = 'tip') => {
      if (!text) { note.className = 'feedback'; note.innerHTML = ''; return; }
      note.innerHTML = `${{ good: E.icon.check, bad: E.icon.close, tip: E.icon.bulb }[tone]}<p>${E.rich(text)}</p>`;
      note.className = 'feedback'; void note.offsetWidth; note.className = `feedback show ${tone}`;
    };
    hintBtn.onclick = () => {
      const hints = steps[i].hints; if (!hints || mode === 'won') return;
      const k = Math.min(hintAt, hints.length - 1);
      E.sound('tap'); hintAt++;
      say((hints.length > 1 ? `**Hint ${k + 1} of ${hints.length}.** ` : '') + hints[k], 'tip');
      hintBtn.classList.remove('nudge');
    };

    /* ── Buttons ── */
    const setMain = (label, state) => { main.textContent = label; main.disabled = state === 'off'; main.dataset.state = state; };
    const enable = on => { if (mode === 'check') setMain(ctl.label || 'Check', on ? 'ready' : 'off'); };

    const progress = () => {
      const p = Math.min(1, (i + (mode === 'won' ? 1 : 0)) / nMain);
      $('.bar i').style.width = Math.max(3, p * 100) + '%';
      $('.bar').setAttribute('aria-valuenow', Math.round(p * 100));
      el.querySelectorAll('.dot').forEach((d, k) => { const at = firstFinal + k; d.classList.toggle('now', i === at); d.classList.toggle('on', i > at || (i === at && mode === 'won')); });
      const b = $('.bolt'); b.style.setProperty('--lv', Math.min(1, combo / 5)); b.classList.toggle('hot', combo >= 3);
    };

    const addXp = n => {
      if (!n) return;
      const from = run.xp; run.xp += n; E.store.addXp(n);
      const box = $('.p-xp'), num = $('.xp-n'), a = main.getBoundingClientRect(), b = $('.xp-i').getBoundingClientRect();
      const fly = h(`<div class="xpfly">+${n}${E.icon.spark}</div>`);
      document.body.appendChild(fly);
      const x0 = a.left + a.width / 2 - 30, y0 = a.top - 10, x1 = b.left - 26, y1 = b.top;
      E.tween(720, t => { fly.style.transform = `translate(${x0 + (x1 - x0) * t}px,${y0 + (y1 - y0) * t - 90 * Math.sin(Math.PI * t)}px) scale(${1.15 - 0.35 * t})`; }, E.ease.inOut).then(() => {
        fly.remove(); box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump'); E.sound('pop');
        E.tween(420, t => { num.textContent = Math.round(from + n * t); });
      });
    };

    /* ── Outcomes ── */
    function win({ revealed } = {}) {
      const step = steps[i], first = tries === 0 && slips === 0 && !revealed;
      mode = 'won';
      if (save.step <= i) { save.step = i + 1; }
      const soft = step.kind === 'custom' || step.kind === 'hotspots';
      if (!soft && !(step.id in run.marks)) run.marks[step.id] = first ? 1 : 0;
      // Each step pays out once, less for every miss along the way
      const table = step.final ? [40, 30, 20] : soft ? [5] : [15, 10, 5];
      const paid = (save.paid = save.paid || {}), xp = revealed || paid[step.id] ? 0 : table[Math.min(tries + slips, table.length - 1)];
      paid[step.id] = 1;
      combo = first ? combo + (soft ? 0 : 1) : 0;
      E.store.save();
      const judged = !!ctl.check || ['sort', 'bughunt', 'reduce'].includes(step.kind);
      card.classList.remove('missed'); card.classList.toggle('won', judged && !revealed);
      setMain('Continue', judged && !revealed ? 'win' : 'go');
      why.textContent = 'Why?'; why.onclick = openWhy; // it may still say "Show me" after several misses
      why.hidden = !step.why; hintBtn.classList.remove('nudge'); hintBtn.hidden = true;
      if (!revealed && judged) {
        E.sound(step.final ? 'great' : 'good');
        E.burstAt(main, { count: step.final ? 44 : 18, angle: -Math.PI / 2, spread: 2.2, speed: step.final ? 13 : 9 });
        say(step.done || (!soft && COMBO[combo]) || PRAISE[(i * 5 + combo) % PRAISE.length], 'good');
      } else if (revealed) { say('Read through the solution before you move on. The same idea comes up again later.', 'tip'); openWhy(); }
      addXp(xp);
      progress();
      main.focus({ preventScroll: true });
    }
    function miss(r) {
      if (!r.offline) stuck++;
      if (!r.free && !r.offline) { tries++; combo = 0; progress(); }
      say(r.msg || 'Not yet. Have another look.', r.offline ? 'tip' : 'bad');
      E.sound('bad'); E.shake(scroll.querySelector('.rig,.opts') || scroll.firstElementChild);
      card.classList.add('missed'); setTimeout(() => card.classList.remove('missed'), 700);
      const keepOn = ctl.label === 'Run' || r.offline;
      mode = 'check'; setMain(ctl.label || 'Check', keepOn ? 'ready' : 'off');
      const slack = steps[i].patient ? 3 : 0; // steps where running and re-running is the point
      if (stuck >= 1 + slack && steps[i].hints) hintBtn.classList.add('nudge');
      if (stuck >= 3 + slack && ctl.reveal) { why.hidden = false; why.textContent = 'Show me'; why.onclick = reveal; }
    }
    async function reveal() {
      why.hidden = true; mode = 'busy'; setMain('…', 'off'); const t = token;
      await ctl.reveal(); if (t !== token) return;
      why.textContent = 'Why?'; why.onclick = openWhy;
      win({ revealed: true });
    }
    function openWhy() {
      const step = steps[i]; if (!step.why || scroll.querySelector('.why')) return;
      const box = h(`<section class="why"><h3>Why?</h3>${step.why.split('\n\n').map(p => `<p>${E.rich(p)}</p>`).join('')}</section>`);
      scroll.querySelector('.p-col').appendChild(box); why.hidden = true; E.sound('pop');
      requestAnimationFrame(() => box.scrollIntoView({ behavior: E.calm() ? 'auto' : 'smooth', block: 'nearest' }));
    }

    async function press() {
      if (mode === 'won') return go(i + 1);
      if (mode !== 'check' || main.disabled) return;
      const t = token, label = ctl.label || 'Check';
      mode = 'busy'; setMain(label === 'Run' ? 'Running…' : 'Checking…', 'off'); say('');
      if (label === 'Run') { E.sound('whoosh'); showOutput(scroll.querySelector('.io')); }
      let r;
      try { r = await ctl.check(); } catch (err) { console.error(err); r = { ok: false, free: true, msg: 'Something went wrong on our side. Try once more.' }; }
      if (t !== token) return;
      if (r.ok) win(); else miss(r);
      // After a miss, steps with a slider or stepper keep that in view instead, so it can be used again
      requestAnimationFrame(() => showOutput((!r.ok && ctl.control) || scroll.querySelector('.io-out')));
    }
    // Keep the output in sight while the program runs (matters on phones)
    let settle = 0;
    function showOutput(box) {
      if (!box) return;
      box.scrollIntoView({ behavior: E.calm() ? 'auto' : 'smooth', block: 'nearest' });
      // The page can change height while it scrolls, so look again once it has stopped
      clearTimeout(settle); settle = setTimeout(() => { if (box.isConnected) box.scrollIntoView({ block: 'nearest' }); }, 650);
    }
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) scroll.addEventListener(type, () => clearTimeout(settle), { passive: true }); // the learner is moving, so leave it alone
    main.onclick = press;

    /* ── Moving between steps ── */
    async function go(n) {
      const t = ++token;
      run.ms += Math.min(Date.now() - clock, 6 * 60000); clock = Date.now(); E.store.save();
      if (n >= steps.length) return finale();
      const old = scroll.firstElementChild, dir = n >= i ? 1 : -1;
      if (ctl.destroy) ctl.destroy();
      i = n; tries = slips = stuck = hintAt = 0; ctl = {}; mode = 'off';
      card.classList.remove('won'); why.hidden = true; why.textContent = 'Why?'; why.onclick = openWhy; hintBtn.classList.remove('nudge'); hintBtn.hidden = !steps[i].hints; say('');
      setMain('Continue', 'off'); $('.p-back').disabled = i === 0; progress();
      // The time limit matters: a window that isn't being painted never finishes its animations
      if (old && !E.calm() && !document.hidden) await Promise.race([E.wait(260), old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-50 * dir}px)` }], { duration: 170, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {})]);
      if (t !== token) return;
      const step = steps[i];
      const col = h(`<div class="p-col kind-${step.kind} ${step.wide ? 'wide' : ''}">
        ${step.final ? `<div class="final-tag"><i>${[1, 2, 3].map(k => `<b class="${k <= i - firstFinal + 1 ? 'on' : ''}"></b>`).join('')}</i>Final problem ${i - firstFinal + 1} of 3</div>` : ''}
        ${step.title ? `<h1>${E.rich(step.title)}</h1>` : ''}
        <div class="p-text">${[].concat(step.text || []).map(p => `<p>${E.rich(p)}</p>`).join('')}</div><div class="p-host"></div></div>`);
      scroll.replaceChildren(col); scroll.scrollTop = 0;
      if (step.figure) { const host = col.querySelector('.p-host'); host.before(E.figure(step.figure, E.roomIn(host))); }
      const text = col.querySelector('.p-text');
      const ctx = {
        lesson, notes: save.notes, saveNotes: () => E.store.save(), press, text,
        ready: on => { if (t === token) { if (!on || mode !== 'won') enable(on); } },
        done: () => { if (t === token && mode !== 'won') win(); },
        slip: () => { slips++; combo = 0; progress(); },
        say: (a, b) => { if (t === token) say(a, b); },
        setText: ps => { text.innerHTML = [].concat(ps).map(p => `<p>${E.rich(p)}</p>`).join(''); text.classList.remove('in'); void text.offsetWidth; text.classList.add('in'); },
      };
      mode = 'check';
      let pendingReady = false; const realReady = ctx.ready; ctx.ready = on => { pendingReady = on; };
      ctl = E.kinds[step.kind](col.querySelector('.p-host'), step, ctx) || {};
      ctx.ready = realReady;
      if (!ctl.check) { mode = 'explore'; setMain('Continue', 'off'); if (step.free) win(); }
      else enable(pendingReady);
      // Kinds captured ctx, so later calls to ctx.ready go through realReady
      // Short steps sit a little lower. Set once, so nothing jumps when feedback appears.
      col.style.marginTop = Math.round(Math.max(0, Math.min(110, (scroll.clientHeight - col.offsetHeight - 110) * 0.4))) + 'px';
      if (!E.calm() && !document.hidden) col.animate([{ opacity: 0, transform: `translateX(${60 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 330, easing: 'cubic-bezier(.2,.9,.3,1)' });
      if (ctl.focus && matchMedia('(hover: hover)').matches) setTimeout(() => t === token && ctl.focus(), 380);
    }

    /* ── The end ── */
    function finale() {
      if (ctl.destroy) ctl.destroy();
      save.done = true; save.step = steps.length; E.store.save();
      const firsts = Object.values(run.marks).filter(Boolean).length, mins = Math.max(1, Math.round(run.ms / 60000));
      const next = course.lessons[plan.n];
      const kept = lesson.finale.keep && save.notes[lesson.finale.keep];
      const fin = h(`<div class="finale"><div class="fin-body"><p class="fin-kick">${E.icon.check}Lesson ${plan.n} complete</p><h1>${E.rich(plan.title)}</h1><p class="fin-text">${E.rich(lesson.finale.text)}</p>
        <div class="fin-stats"><div><b data-to="${run.xp || E.store.data.xp}">0</b><span>${run.xp ? 'XP earned' : 'total XP'}</span></div><div><b data-to="${firsts}">0</b><span>solved first try</span></div><div><b data-to="${mins}">0</b><span>minute${mins === 1 ? '' : 's'}</span></div></div>
        <button type="button" class="btn main purple fin-go">Back to the course</button>${next ? `<p class="dim">Next: ${E.esc(next.title)}</p>` : ''}
        ${kept ? `<h2 class="fin-head">${E.rich(lesson.finale.keepTitle)}</h2><pre class="fin-out">${E.esc(kept)}</pre>` : ''}
        <h2 class="fin-head">What you can do now</h2><ul class="fin-list">${lesson.finale.learned.map((l, k) => `<li style="--d:${500 + k * 90}ms">${E.rich(l)}</li>`).join('')}</ul></div></div>`);
      root.replaceChildren(fin);
      E.sound('finale'); E.confetti();
      fin.querySelectorAll('[data-to]').forEach((b, k) => setTimeout(() => E.tween(900, t => { b.textContent = Math.round(+b.dataset.to * t) + (b.dataset.s || ''); }), 400 + k * 220));
      delete save.run; E.store.save();
      fin.querySelector('.fin-go').onclick = () => { E.sound('tap'); location.hash = '#/'; };
      fin.querySelector('.fin-go').focus({ preventScroll: true });
    }

    $('.p-close').onclick = () => { E.sound('back'); location.hash = '#/'; };
    $('.p-back').onclick = () => { if (i > 0) { E.sound('back'); go(i - 1); } };
    const snd = $('.p-snd'), drawSnd = () => snd.classList.toggle('muted', !E.store.data.sound);
    snd.onclick = () => { E.store.data.sound = !E.store.data.sound; E.store.save(); drawSnd(); E.sound('pop'); };
    drawSnd();
    const keys = e => { if (e.key === 'Enter' && !e.defaultPrevented && !e.target.closest('textarea,input,button,[role=button],[role=checkbox]')) { e.preventDefault(); press(); } };
    addEventListener('keydown', keys);

    go(i);
    return () => { token++; removeEventListener('keydown', keys); if (ctl.destroy) ctl.destroy(); run.ms += Math.min(Date.now() - clock, 6 * 60000); if (!save.done) E.store.save(); };
  };
})();
