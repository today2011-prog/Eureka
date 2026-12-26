/* The course map, and the list of courses. */
(function () {
  const E = window.Eureka, h = E.h;
  const ZIG = [0, -78, 0, 78];
  const built = id => !!(E.lessons && E.lessons[id]);

  /* Course-map button: a round key seen from above, with a state icon on its face.
     Colours come from the unit (--c, --cd). The shading is shared and lies on top. */
  const SHADES = `<svg class="d-defs" aria-hidden="true"><defs>
    <linearGradient id="d-wall"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".24" stop-color="#fff" stop-opacity=".2"/><stop offset=".55" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
    <linearGradient id="d-face" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
    <linearGradient id="d-dish" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".7" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
    <linearGradient id="d-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>
    <radialGradient id="d-floor"><stop offset=".55" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs></svg>`;
  const disc = (state, part) => {
    const icon = { done: E.icon.check, now: E.icon.play, locked: E.icon.lock }[state], w = state === 'locked' ? 30 : 42, t = w * 0.8;
    const put = (dy, cls) => icon.replace('<svg ', `<svg class="${cls}" x="${80 - w / 2}" y="${46 - t / 2 + dy}" width="${w}" height="${t}" preserveAspectRatio="none" `);
    return `<span class="disc ${state}"><svg viewBox="0 0 160 112" aria-hidden="true">
      <ellipse cx="80" cy="84" rx="70" ry="26" fill="url(#d-floor)"/>
      ${state === 'now' ? `<ellipse class="d-ring" cx="80" cy="54" rx="74" ry="51"/>${part ? `<path class="d-part" d="M80 3a74 51 0 010 102a74 51 0 010-102" pathLength="100" stroke-dasharray="${part * 100} 100"/>` : ''}` : ''}
      <path class="d-side" d="M24 46v16a56 33 0 00112 0V46z"/><path d="M24 46v16a56 33 0 00112 0V46z" fill="url(#d-wall)"/>
      <g class="d-cap"><ellipse class="d-top" cx="80" cy="46" rx="56" ry="33"/><ellipse cx="80" cy="46" rx="56" ry="33" fill="url(#d-face)"/><ellipse cx="80" cy="46" rx="55" ry="32" fill="none" stroke="url(#d-rim)" stroke-width="1.6"/>
        <ellipse cx="80" cy="46" rx="43" ry="24.500" fill="url(#d-dish)"/><path d="M37 46a43 24.500 0 0086 0" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.4"/>
        ${put(2.4, 'd-under')}${put(0, 'd-icon')}<ellipse class="d-pick" cx="80" cy="46" rx="58" ry="35"/></g></svg></span>`;
  };

  E.topbar = () => {
    const el = h(`<nav class="top"><a class="brand" href="#/">Eureka</a><div class="top-r">
      <span class="stat days" title="Days in a row">${E.icon.flame}<b>${E.store.streak()}</b></span><span class="stat spark" title="Total XP">${E.icon.spark}<b>${E.store.data.xp}</b></span>
      <button type="button" class="ib snd-b" aria-label="Sound on or off">${E.icon.sound}</button></div></nav>`);
    const b = el.querySelector('.snd-b'), draw = () => b.classList.toggle('muted', !E.store.data.sound);
    b.onclick = () => { E.store.data.sound = !E.store.data.sound; E.store.save(); draw(); E.sound('pop'); };
    draw();
    const account = E.account.button(); if (account) el.querySelector('.top-r').appendChild(account);
    return el;
  };

  const isDone = l => { const s = E.store.data.lessons[l.id]; return !!(s && s.done); };
  const progress = c => {
    const n = c.lessons.filter(isDone).length, all = c.lessons.length;
    return `<div class="course-bar" role="img" aria-label="${n} of ${all} lessons complete"><i style="width:${Math.max(n ? 1.5 : 0, (n / all) * 100)}%"></i></div><p class="tiny">${n} of ${all} complete</p>`;
  };
  const facts = c => `<div class="facts"><span>${c.lessons.length} lessons</span><span>${c.units.length} units</span></div>`;

  /* ── The list of courses: shown until one has been opened, and at #/courses ── */
  const list = root => {
    const started = c => c.lessons.some(l => { const s = E.store.data.lessons[l.id]; return s && (s.done || s.step > 0); });
    const el = h(`<div class="pick-course">${SHADES}<h1>Choose a course</h1><div class="pc-grid">${E.courses.map(c => `<a class="pc c-${c.color}" href="#/${c.id}">${disc('now', 0)}<h2>${E.esc(c.title)}</h2><p>${E.esc(c.blurb)}</p>${facts(c)}${progress(c)}<span class="btn purple main">${started(c) ? 'Continue' : 'Open'}</span></a>`).join('')}</div>
      <p class="tiny">You can switch at any time. XP and your streak count for all courses.</p></div>`);
    el.querySelectorAll('.pc').forEach(a => { a.onclick = () => E.sound('whoosh'); });
    root.replaceChildren(E.topbar(), el); scrollTo(0, 0);
  };
  // Above the course title: one tap to change course
  const tabs = c => (E.courses.length < 2 ? '' : `<nav class="switch" aria-label="Courses">${E.courses.map(x => `<a href="#/${x.id}"${x === c ? ' aria-current="page"' : ''}>${E.esc(x.title)}</a>`).join('')}</nav>`);

  E.home = root => {
    if (!E.course) return list(root);
    const c = E.course, saved = E.store.data.lessons;
    const current = c.lessons.find(l => !isDone(l)) || c.lessons[0];
    let picked = current;

    const node = (l, k) => {
      const u = c.units[l.unit - 1], state = isDone(l) ? 'done' : l === current ? 'now' : 'locked', dx = ZIG[k % 4], s = saved[l.id];
      const part = state === 'now' && built(l.id) && s && (s.version || 1) === (E.lessons[l.id].version || 1) ? s.step / E.lessons[l.id].steps.length : 0;
      return `<button type="button" class="node ${state} ${dx > 0 ? 'flip' : ''}" data-id="${l.id}" style="--dx:${dx}px">${disc(state, part)}<span class="node-t"><small>Lesson ${l.n}</small>${E.esc(l.title)}</span></button>`;
    };
    let part = '';
    const path = c.units.map(u => {
      const head = u.part !== part ? `<h2 class="part"><span>${E.esc((part = u.part))}</span></h2>` : '';
      return `${head}<section class="unit c-${u.color}"><header class="unit-chip"><small>Unit ${u.n}</small>${E.esc(u.title)}</header>${u.lessons.map(node).join('')}</section>`;
    }).join('');

    const el = h(`<div class="home">${SHADES}
      <aside class="course"><div class="course-card">${tabs(c)}<h1>${E.esc(c.title)}</h1><p>${E.esc(c.blurb)}</p>
        ${facts(c)}${progress(c)}${c.note ? `<p class="tiny">${E.esc(c.note)}</p>` : ''}</div></aside>
      <div class="trail"><div class="path">${path}</div><div class="dock"><div class="home-glow" aria-hidden="true"></div><div class="dock-card" aria-live="polite"></div></div></div></div>`);
    root.replaceChildren(E.topbar(), el);
    el.querySelectorAll('.switch a').forEach(a => { a.onclick = () => E.sound('pick'); });

    const dock = el.querySelector('.dock-card');
    const show = l => {
      picked = l;
      el.querySelectorAll('.node').forEach(n => n.classList.toggle('sel', n.dataset.id === l.id));
      const s = saved[l.id], ready = built(l.id), playable = ready && (isDone(l) || l === current), going = ready && s && s.step > 0 && !s.done && (s.version || 1) === (E.lessons[l.id].version || 1);
      dock.innerHTML = `<h3>${E.esc(l.title)}</h3>
        ${playable && !going && !isDone(l) ? '' : `<p>${E.esc(l.handsOn)}</p>`}
        ${playable ? '' : `<p class="dock-learn"><b>You'll learn</b> ${E.esc(l.concepts)}</p>`}
        ${playable ? `<button type="button" class="btn purple main">${isDone(l) ? 'Play again' : going ? 'Continue' : 'Start'}</button>` : `<button type="button" class="btn main" disabled>${ready ? 'Finish the lesson before this one' : 'Planned, not built yet'}</button>`}`;
      const b = dock.querySelector('.btn.purple');
      if (b) b.onclick = () => { E.sound('whoosh'); location.hash = E.lessonLink(c, l.n); };
      dock.animate && !E.calm() && dock.animate([{ transform: 'translateY(10px)', opacity: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' });
    };
    el.querySelector('.path').onclick = e => {
      const n = e.target.closest('.node'); if (!n) return;
      E.sound('pick'); show(c.lessons.find(l => l.id === n.dataset.id));
    };
    show(picked);
    requestAnimationFrame(() => {
      const now = el.querySelector(`[data-id="${current.id}"]`);
      if (current.n > 3) now.scrollIntoView({ block: 'center' }); else scrollTo(0, 0);
    });
  };
})();
