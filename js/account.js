/* Optional Google sign-in, and keeping progress in step between devices.
   Progress always lives on the device first, so lessons never wait for the network. Signed-in students also get a copy
   in Firestore (one document each, see firestore.rules). Every sync combines both sides, so no device erases another. */
(function () {
  const E = window.Eureka, h = E.h, store = E.store;
  const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
  const EVERY = 30000; // at most one upload per half minute while a student works
  const on = !!E.firebase && /^http/.test(location.protocol); // Google sign-in can't run from a file on disk

  /* ── Combining two copies ────────────────────────── */
  const ver = l => l.version || 1;
  const mergeLesson = (a, b) => {
    if (!a || !b) return a || b;
    const done = !!(a.done || b.done);
    if (ver(a) !== ver(b)) return { ...(ver(a) > ver(b) ? a : b), done };
    const [ahead, behind] = (b.step || 0) > (a.step || 0) ? [b, a] : [a, b]; // a tie goes to this device
    const out = { ...behind, ...ahead, done, notes: { ...behind.notes, ...ahead.notes }, paid: { ...behind.paid, ...ahead.paid } };
    if (!ahead.run) delete out.run;
    return out;
  };
  const merge = (mine, theirs) => {
    const lessons = {};
    for (const id of new Set([...Object.keys(mine.lessons || {}), ...Object.keys(theirs.lessons || {})])) lessons[id] = mergeLesson((mine.lessons || {})[id], (theirs.lessons || {})[id]);
    return { days: [...new Set([...(mine.days || []), ...(theirs.days || [])])].sort(), lessons };
  };
  const played = d => d.xp > 0 || Object.values(d.lessons).some(l => l.done || l.step > 0);

  // What gets uploaded, as text. Keys are sorted, so equal progress always gives equal text.
  const pack = d => {
    const lessons = {};
    for (const [id, l] of Object.entries(d.lessons)) {
      const o = { step: l.step || 0, done: !!l.done, paid: l.paid || {}, version: ver(l) };
      if (!l.done) { o.notes = l.notes || {}; if (l.run) o.run = l.run; } // a finished lesson starts with empty editors anyway
      if (o.done || o.step || Object.values(o.notes).some(Boolean)) lessons[id] = o;
    }
    const text = x => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
    const all = { xp: d.xp, days: d.days.slice(-400), lessons }, s = text(all);
    if (s.length < 250000) return s;
    for (const l of Object.values(lessons)) delete l.notes;
    return text(all);
  };

  /* ── Firebase, downloaded only when it's needed ──── */
  let fb = null, starting = null;
  const start = () => starting || (starting = (async () => {
    const [app, auth, fs] = await E.account.sdk(), a = app.initializeApp(E.firebase);
    fb = { ...auth, ...fs, auth: auth.getAuth(a), db: fs.getFirestore(a) };
    fb.provider = new auth.GoogleAuthProvider();
    fb.provider.setCustomParameters({ prompt: 'select_account' }); // on a shared computer, always ask which account
    await fb.auth.authStateReady();
  })().catch(e => { starting = null; throw e; }));
  const doc = uid => fb.doc(fb.db, 'progress', uid);

  /* ── Syncing ─────────────────────────────────────── */
  let status = 'saved', syncing = null, queued = null, timer = 0, last = '', behind = false;
  const inLesson = () => document.body.classList.contains('in-lesson');
  const playing = () => { const m = inLesson() && location.hash.match(/^#\/learn\/(\d+)/), l = m && E.course.lessons[+m[1] - 1]; return l && l.id; };
  const redraw = () => { if (!inLesson()) E.home(document.getElementById('app')); };
  const look = d => JSON.stringify([d.xp, d.days.length, Object.entries(d.lessons).filter(([, l]) => l.done || l.step).map(([id, l]) => [id, !!l.done, l.step]).sort()]);

  async function syncNow() {
    const who = store.who, d = store.data, mine = JSON.parse(pack(d)), sent = d.sent || 0;
    let text = '';
    const all = await fb.runTransaction(fb.db, async tx => {
      const snap = await tx.get(doc(who.uid)), old = snap.exists() ? snap.data().data : '', theirs = old ? JSON.parse(old) : { xp: 0 };
      const both = merge(mine, theirs);
      both.xp = theirs.xp + Math.max(0, mine.xp - (old ? sent : 0)); // only the XP this account doesn't have yet
      text = pack(both);
      if (text !== old) tx.set(doc(who.uid), { data: text, updated: fb.serverTimestamp() });
      return both;
    });
    if (!store.who || store.who.uid !== who.uid) return;
    const was = look(d), open = playing();
    d.xp = all.xp + (d.xp - mine.xp); d.sent = all.xp; d.days = [...new Set([...all.days, ...d.days])].sort();
    behind = false;
    for (const id in all.lessons) {
      if (id === open) { behind = true; continue; } // never move a lesson while someone is in it
      d.lessons[id] = mergeLesson(d.lessons[id], all.lessons[id]);
    }
    last = text; store.save(true);
    if (look(d) !== was) redraw();
  }
  const run = () => (syncing = (async () => {
    if (!store.who) return true;
    clearTimeout(timer); timer = 0; status = 'saving'; draw();
    try { await start(); await syncNow(); status = 'saved'; return true; }
    catch (e) { status = navigator.onLine === false || /unavailable|network|failed to fetch/i.test(e.code + e.message) ? 'offline' : 'failed'; later(60000); return false; }
    finally { syncing = null; draw(); }
  })());
  // An upload that's already running may have missed the latest work, so asking again means one more after it
  const sync = () => (syncing ? queued || (queued = syncing.then(() => { queued = null; return run(); })) : run());
  const later = ms => { if (!timer) timer = setTimeout(() => { timer = 0; if (store.who && (status !== 'saved' || pack(store.data) !== last)) sync(); }, ms); };
  const soon = () => { if (store.who && timer) sync(); };

  /* ── Signing in and out ──────────────────────────── */
  let view = 'main', error = '', answer = null, opened = false;
  const WHY = {
    'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site, then try again.',
    'auth/network-request-failed': 'There\'s no connection right now. Check your internet and try again.',
    'auth/unauthorized-domain': 'Sign-in isn\'t set up for this web address yet.',
    'auth/user-disabled': 'This account has been turned off.',
  };
  const QUIET = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'];
  const show = (v, why = '') => { view = v; error = why; draw(); };
  const attempt = async work => {
    show('busy');
    try { await work(); show('main'); }
    catch (e) { show('main', QUIET.includes(e.code) ? '' : WHY[e.code] || (navigator.onLine === false ? WHY['auth/network-request-failed'] : 'That didn\'t work. Try again in a moment.')); }
  };

  const signIn = () => attempt(async () => {
    if (!fb) await start(); // already loaded in most cases, so the browser still connects the pop-up to the click
    const { user } = await fb.signInWithPopup(fb.auth, fb.provider);
    try {
      const guest = store.peek(null), fresh = !(await fb.getDoc(doc(user.uid))).exists();
      // Someone else may have used this device before, so ask before adding its progress to an existing account
      const bring = played(guest) && (fresh || await new Promise(done => { answer = done; show('ask'); }));
      show('busy');
      store.use({ uid: user.uid, name: user.displayName || '', email: user.email || '', photo: user.photoURL || '' });
      if (bring) {
        const d = store.data, both = merge(d, guest);
        d.xp += guest.xp; d.days = both.days; d.lessons = both.lessons;
        store.save(true); store.forget(null);
      }
    } catch (e) { await fb.signOut(fb.auth).catch(() => {}); throw e; }
    await sync(); redraw();
  });

  const leave = clear => { const { uid } = store.who; clearTimeout(timer); timer = 0; last = ''; store.use(null); if (clear) store.forget(uid); redraw(); };
  const signOut = () => attempt(async () => {
    const saved = await sync(); // if this fails, the copy on this device stays and is added at the next sign-in
    await start(); await fb.signOut(fb.auth); leave(saved);
  });
  const remove = () => attempt(async () => {
    await start();
    await fb.reauthenticateWithPopup(fb.auth.currentUser, fb.provider);
    clearTimeout(timer); timer = 0; await (queued || syncing); // nothing may be written after the delete
    await fb.deleteDoc(doc(store.who.uid)); await fb.deleteUser(fb.auth.currentUser);
    leave(true);
  });

  /* ── The button and its panel ────────────────────── */
  const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  const STATUS = { saved: 'Progress saved to your account', saving: 'Saving your progress…', offline: 'You\'re offline. Progress is kept on this device for now.', failed: 'Couldn\'t save to your account. Progress is kept on this device for now.' };
  const face = who => `<span class="face">${E.esc((who.name || who.email || '?')[0].toUpperCase())}${who.photo ? `<img src="${E.esc(who.photo)}" alt="" referrerpolicy="no-referrer">` : ''}</span>`;
  const panel = who => {
    if (view === 'busy') return `<p class="a-wait">${who ? 'One moment…' : 'Waiting for Google…'}</p>`;
    if (view === 'ask') return '<h2>Add this device\'s progress?</h2><p>There\'s progress here from before you signed in. If it\'s yours, add it to your account.</p><div class="a-two"><button type="button" class="a-b main" data-do="add">Add it</button><button type="button" class="a-b" data-do="skip">Leave it out</button></div>';
    if (view === 'delete') return '<h2>Delete your account?</h2><p>This permanently deletes your Eureka account and all its progress. Google will ask you to confirm it\'s you.</p><div class="a-two"><button type="button" class="a-b bad" data-do="delete-yes">Delete it</button><button type="button" class="a-b" data-do="back">Keep it</button></div>';
    const oops = error ? `<p class="a-oops" role="alert">${E.esc(error)}</p>` : '';
    if (!who) return `<h2>Save your progress</h2><p>Sign in to keep your progress and continue on any device.</p><button type="button" class="g-b" data-do="in">${G}Sign in with Google</button>${oops}<p class="a-small">Signing in is optional. Eureka gets your name, email and photo from Google, and saves your lesson progress and code.</p>`;
    return `<div class="a-who">${face(who)}<div><b>${E.esc(who.name || 'Signed in')}</b><span>${E.esc(who.email)}</span></div></div><p class="a-status ${status}">${STATUS[status]}</p>${oops}<div class="a-list"><button type="button" data-do="out">Sign out</button><button type="button" class="quiet" data-do="delete">Delete account</button></div>`;
  };
  const acts = {
    in: signIn, out: signOut, delete: () => show('delete'), 'delete-yes': remove, back: () => show('main'),
    add: () => answer(true), skip: () => answer(false),
  };
  let el = null;
  function draw() {
    if (!el) return;
    const who = store.who, b = el.querySelector('.acct-b'), box = el.querySelector('.a-panel'), key = `${opened}${view}${error}${status}${who && who.uid}`;
    if (box.dataset.key === key) return;
    const had = box.contains(document.activeElement);
    box.dataset.key = key;
    b.className = `acct-b ${who ? 'in' : ''}`; b.innerHTML = who ? face(who) : 'Sign in';
    b.setAttribute('aria-label', who ? `Your account, ${who.name || who.email}` : 'Sign in'); b.setAttribute('aria-expanded', opened);
    box.hidden = !opened; box.innerHTML = opened ? panel(who) : '';
    el.querySelectorAll('.face img').forEach(i => { i.onerror = () => i.remove(); }); // the initial is underneath
    if (had && opened) (box.querySelector('button') || box).focus();
  }
  const toggle = to => { if (view === 'busy' || view === 'ask') return; opened = to; view = 'main'; error = ''; draw(); };

  E.account = {
    on, merge, mergeLesson, pack, sync,
    sdk: () => Promise.all(['app', 'auth', 'firestore-lite'].map(n => import(`${SDK}${n}.js`))),
    // The top bar puts this next to the sound button
    button() {
      if (!on) return null;
      el = h('<div class="acct"><button type="button" class="acct-b"></button><div class="a-panel" tabindex="-1" role="dialog" aria-label="Your account" hidden></div></div>');
      el.querySelector('.acct-b').onclick = () => { E.sound('tap'); toggle(!opened); if (opened) start().catch(() => {}); };
      el.querySelector('.a-panel').onclick = e => { const b = e.target.closest('[data-do]'); if (b) acts[b.dataset.do](); };
      draw();
      return el;
    },
    // Called each time the course map opens
    home() { if (on && store.who && (timer || behind)) sync(); },
  };
  if (!on) return;

  store.onSave = () => { if (store.who) later(EVERY); };
  addEventListener('pointerdown', e => { if (opened && el && !el.contains(e.target)) toggle(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && opened) { toggle(false); el.querySelector('.acct-b').focus(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) soon(); });
  addEventListener('online', () => { if (store.who) sync(); });
  addEventListener('storage', e => { if (e.key === store.WHO) location.reload(); }); // signed in or out in another tab

  if (store.who) start().then(() => {
    const user = fb.auth.currentUser;
    if (user && user.uid === store.who.uid) return sync();
    store.use(null); // Google ended the session. The copy on this device stays for the next sign-in.
    if (inLesson()) location.reload(); else redraw();
  }).catch(() => { status = 'offline'; draw(); });
})();
