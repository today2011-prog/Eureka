/* Routes: #/ is the map, #/learn/1 is a lesson, #/learn/1/5 opens step 5. */
(function () {
  const E = window.Eureka, app = document.getElementById('app');
  let leave = null;
  function route() {
    if (leave) { leave(); leave = null; }
    const m = location.hash.match(/^#\/learn\/(\d+)(?:\/(\d+))?/);
    const plan = m && E.course.lessons[+m[1] - 1], lesson = plan && E.lessons[plan.id];
    document.body.className = lesson ? 'in-lesson' : 'in-home';
    document.title = lesson ? `${plan.title} · Eureka` : 'Eureka: learn Python by doing';
    if (lesson) { E.py.warmUp(); leave = E.play(app, lesson, m[2] ? +m[2] - 1 : null); }
    else { if (m) history.replaceState(null, '', '#/'); E.home(app); E.account.home(); }
  }
  addEventListener('hashchange', route);
  route();
})();
