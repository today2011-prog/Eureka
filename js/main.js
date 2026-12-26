/* Opens the right screen for each address. The addresses are listed in js/courses.js. */
(function () {
  const E = window.Eureka, app = document.getElementById('app');
  let leave = null;
  function route() {
    if (leave) { leave(); leave = null; }
    const { course, plan, step, list } = E.readAddress(location.hash), lesson = plan && E.lessons[plan.id];
    const open = list ? null : course || E.lastCourse();
    if (open) E.openCourse(open.id); else E.course = null;
    document.body.className = lesson ? 'in-lesson' : 'in-home';
    document.title = lesson ? `${plan.title} · Eureka` : `Eureka: learn ${open ? open.title + ' ' : ''}by doing`;
    if (lesson) { if (course.python) E.py.warmUp(); leave = E.play(app, lesson, step); }
    else { if (/^#\/learn/.test(location.hash)) history.replaceState(null, '', '#/'); E.home(app); E.account.home(); }
  }
  addEventListener('hashchange', route);
  route();
})();
