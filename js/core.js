/* Core helpers: DOM, saved progress, sound, particles, tweening. */
(function () {
  const E = (window.Eureka = window.Eureka || {});

  /* ── DOM ─────────────────────────────────────────── */
  E.h = function (html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };
  E.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  E.wait = ms => new Promise(r => setTimeout(r, ms));
  E.calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // `text` with **bold**, `code` and «equation» marks → HTML. Equations are drawn by js/physics.js.
  E.rich = s => E.esc(s)
    .replace(/`([^`]+)`/g, (m, c) => `<code${c.length <= 26 ? ' class="nb"' : ''}>${c}</code>`) // short code never breaks across lines
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/«([^»]+)»/g, (m, x) => E.math(x))
    .replace(/<code[^]*?<\/code>|(\d) (?=(?:km|m|s|h)(?![\w']))|([mh]) (?=[a-z]⁻)/g, (m, a, b) => (a || b ? (a || b) + '\u00a0' : m)); // a number stays on the same line as its unit

  E.ease = {
    out: t => 1 - Math.pow(1 - t, 3),
    inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
    linear: t => t,
  };
  // Runs fn(0..1). Jumps to the end when the page is hidden, so nothing ever hangs.
  E.tween = (ms, fn, ease = E.ease.out) => new Promise(done => {
    if (document.hidden || ms <= 0) { fn(1); return done(); }
    const t0 = performance.now();
    let over = false;
    const end = () => { if (!over) { over = true; fn(1); done(); } };
    const tick = now => {
      if (over) return;
      const t = Math.min(1, (now - t0) / ms);
      if (t >= 1) return end();
      fn(ease(t));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(end, ms + 400);
  });

  /* ── Saved progress ──────────────────────────────── */
  // Without an account, progress is under KEY. Each signed-in student has their own copy under KEY:uid.
  const KEY = 'eureka:v1', WHO = 'eureka:who';
  const blank = () => ({ xp: 0, days: [], sound: true, lessons: {} });
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const slot = uid => (uid ? `${KEY}:${uid}` : KEY), load = uid => Object.assign(blank(), read(slot(uid)));
  let who = E.firebase ? read(WHO) : null, data = load(who && who.uid);
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  E.store = {
    get data() { return data; },
    save(quiet) {
      try { localStorage.setItem(slot(who && who.uid), JSON.stringify(data)); } catch (e) { /* storage blocked */ }
      if (!quiet && this.onSave) this.onSave();
    },
    WHO,
    get who() { return who; },
    peek: load,
    forget(uid) { try { localStorage.removeItem(slot(uid)); } catch (e) { /* storage blocked */ } },
    // Switches to a signed-in student's progress, or back to the progress without an account (null)
    use(next) {
      const { sound } = data;
      who = next; data = load(who && who.uid); data.sound = sound;
      try { if (who) localStorage.setItem(WHO, JSON.stringify(who)); else localStorage.removeItem(WHO); } catch (e) { /* storage blocked */ }
    },
    lesson(id) { return (data.lessons[id] = data.lessons[id] || { step: 0, done: false, notes: {} }); },
    addXp(n) {
      data.xp += n;
      const today = dayKey(new Date());
      if (!data.days.includes(today)) data.days.push(today);
      this.save();
    },
    streak() {
      const set = new Set(data.days);
      const d = new Date();
      if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
      let n = 0;
      while (set.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
  };

  /* ── Sound: a tiny synth, no audio files ─────────── */
  let ac, out;
  const audio = () => {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ac = new C();
      out = ac.createGain(); out.gain.value = 0.5;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
      const delay = ac.createDelay(0.5); delay.delayTime.value = 0.16;
      const fb = ac.createGain(); fb.gain.value = 0.22;
      const wet = ac.createGain(); wet.gain.value = 0.2;
      out.connect(lp); lp.connect(ac.destination);
      lp.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  const note = (f, at = 0, dur = 0.18, vol = 0.18, type = 'triangle', slide) => {
    const t = ac.currentTime + at;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.03);
  };
  const noise = (at, dur, vol, from, to) => {
    const t = ac.currentTime + at;
    const buf = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.9;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t);
  };
  const bell = (f, at, vol = 0.16) => { note(f, at, 0.5, vol, 'sine'); note(f * 2, at, 0.3, vol * 0.4, 'triangle'); note(f * 3.01, at, 0.12, vol * 0.15, 'sine'); };
  const sounds = {
    tap: () => note(520, 0, 0.06, 0.12, 'sine', 700),
    pick: () => note(420, 0, 0.07, 0.14, 'triangle', 640),
    place: () => { note(300, 0, 0.08, 0.2, 'triangle', 220); noise(0, 0.04, 0.1, 2400, 1200); },
    back: () => note(500, 0, 0.08, 0.12, 'triangle', 300),
    line: i => note(392 * Math.pow(2, Math.min(i, 9) * 2 / 12), 0, 0.09, 0.07, 'sine'),
    step: i => bell(440 * Math.pow(2, Math.min(i, 9) * 2 / 12), 0, 0.12),
    good: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(f, i * 0.075)),
    great: () => { [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) => bell(f, i * 0.07)); noise(0.3, 0.6, 0.06, 3000, 7000); },
    bad: () => { note(233, 0, 0.16, 0.2, 'triangle', 208); note(196, 0.13, 0.26, 0.2, 'triangle', 165); },
    pop: () => note(260, 0, 0.1, 0.22, 'sine', 880),
    whoosh: () => noise(0, 0.42, 0.22, 400, 2600),
    finale: () => {
      [[261.6, 329.6, 392], [349.2, 440, 523.3], [392, 493.9, 587.3], [523.3, 659.3, 784, 1046.5]].forEach((ch, i) =>
        ch.forEach((f, j) => { note(f, i * 0.24, i === 3 ? 1.4 : 0.3, 0.11, 'triangle'); bell(f * 2, i * 0.24 + j * 0.03, 0.05); }));
      noise(0.7, 1.1, 0.09, 2500, 8000);
    },
  };
  E.sound = (name, arg = 0) => {
    if (!data.sound || !sounds[name]) return;
    try { if (audio()) sounds[name](arg); } catch (e) { /* audio unavailable */ }
  };

  /* ── Particles: pills and dots ─── */
  const COLORS = ['#2BCF5A', '#8CF0A9', '#FFFFFF', '#9B5CFF'];
  let cv, cx, parts = [], running = false;
  const loop = () => {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter(p => p.life > 0);
    for (const p of parts) {
      p.life -= 1 / 60; p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag;
      p.x += p.vx; p.y += p.vy; p.a += p.va;
      cx.save();
      cx.globalAlpha = Math.min(1, p.life * 2.2);
      cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c;
      cx.beginPath();
      if (p.kind === 0) cx.roundRect(-p.s * 1.3, -p.s * 0.45, p.s * 2.6, p.s * 0.9, p.s * 0.45);
      else cx.arc(0, 0, p.s * 0.5, 0, 7);
      cx.fill(); cx.restore();
    }
    if (parts.length) requestAnimationFrame(loop);
    else { running = false; cx.clearRect(0, 0, cv.width, cv.height); }
  };
  const canvas = () => {
    if (!cv) {
      cv = document.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cv); cx = cv.getContext('2d');
    }
    if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
  };
  E.burst = (x, y, o = {}) => {
    if (E.calm() || document.hidden) return;
    canvas();
    const n = o.count || 26, speed = o.speed || 9;
    for (let i = 0; i < n; i++) {
      const a = o.angle != null ? o.angle + (Math.random() - 0.5) * (o.spread || 1) : Math.random() * Math.PI * 2;
      const v = speed * (0.35 + Math.random() * 0.8);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.gravity == null ? 0.22 : o.gravity, drag: 0.975,
        a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, s: (o.size || 6) * (0.6 + Math.random() * 0.8),
        c: (o.colors || COLORS)[Math.floor(Math.random() * (o.colors || COLORS).length)], life: (o.life || 1.1) * (0.7 + Math.random() * 0.6), kind: Math.floor(Math.random() * 2) });
    }
    if (!running) { running = true; requestAnimationFrame(loop); }
  };
  E.burstAt = (el, o) => { const r = el.getBoundingClientRect(); E.burst(r.left + r.width / 2, r.top + r.height / 2, o); };
  E.confetti = () => {
    const h = innerHeight * 0.75;
    E.burst(0, h, { count: 70, angle: -1.05, spread: 0.7, speed: 22, life: 2, size: 7 });
    E.burst(innerWidth, h, { count: 70, angle: -2.09, spread: 0.7, speed: 22, life: 2, size: 7 });
  };

  E.shake = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500); };
})();
