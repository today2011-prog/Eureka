/* The course map. */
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

  E.home = root => {
    const c = E.course, saved = E.store.data.lessons, isDone = l => !!(saved[l.id] && saved[l.id].done);
    const doneCount = c.lessons.filter(isDone).length;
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
      <aside class="course"><div class="course-card"><h1>${E.esc(c.title)}</h1><p>${E.esc(c.blurb)}</p>
        <div class="facts"><span>${c.lessons.length} lessons</span><span>${c.units.length} units</span></div>
        <div class="course-bar" aria-label="${doneCount} of ${c.lessons.length} lessons complete"><i style="width:${Math.max(doneCount ? 1.5 : 0, (doneCount / c.lessons.length) * 100)}%"></i></div><p class="tiny">${doneCount} of ${c.lessons.length} complete</p></div></aside>
      <div class="trail"><div class="path">${path}</div><div class="dock"><div class="home-glow" aria-hidden="true"></div><div class="dock-card" aria-live="polite"></div></div></div></div>`);
    root.replaceChildren(E.topbar(), el);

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
      if (b) b.onclick = () => { E.sound('whoosh'); location.hash = `#/learn/${l.n}`; };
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
