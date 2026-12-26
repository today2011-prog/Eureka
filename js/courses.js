/* Which courses exist, which one is open, and the addresses of their lessons.
   Each plan in js/courses/ adds itself to E.courses. Lesson ids carry the course's own prefix (py-, ph-),
   because saved progress is stored under them. XP and streak belong to the student, not to a course. */
(function () {
  const E = window.Eureka;
  const LAST = 'eureka:course'; // the course opened last on this device. Kept apart from progress, which js/core.js saves
  E.courses = E.courses || [];
  E.course = null; // the course on screen. While it's null, the list of courses is shown

  const byId = id => E.courses.find(c => c.id === id) || null;
  let last = null;
  try { last = localStorage.getItem(LAST); } catch (e) { /* storage blocked */ }

  E.openCourse = id => {
    E.course = byId(id);
    if (!E.course) return null;
    last = id;
    try { localStorage.setItem(LAST, id); } catch (e) { /* storage blocked */ }
    return E.course;
  };
  // Students who started before there was a second course have progress in Python but no remembered course
  E.lastCourse = () => byId(last) || E.courses.find(c => c.lessons.some(l => { const s = E.store.data.lessons[l.id]; return s && (s.done || s.step > 0); })) || null;

  E.findLesson = id => {
    for (const course of E.courses) { const plan = course.lessons.find(l => l.id === id); if (plan) return { course, plan }; }
    return {};
  };

  /* Addresses:  #/                        the course opened last, or the list of courses
                 #/courses                 the list of courses
                 #/physics                 the map of one course
                 #/learn/physics/1/12      step 12 of a lesson
                 #/learn/1/12              the same for Python. These links are older than the other courses */
  E.lessonLink = (course, n) => `#/learn/${course.id}/${n}`;
  E.readAddress = hash => {
    const m = hash.match(/^#\/learn\/(?:([a-z]+)\/)?(\d+)(?:\/(\d+))?/);
    if (!m) return { course: byId(hash.slice(2)), list: hash === '#/courses' };
    const course = byId(m[1] || 'python');
    return { course, plan: course && course.lessons[+m[2] - 1], step: m[3] ? +m[3] - 1 : null };
  };
})();
