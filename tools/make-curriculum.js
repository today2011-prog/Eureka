// Turns the course plans in js/courses/ into readable documents.  Run: node tools/make-curriculum.js
const fs = require('fs');
const path = require('path');

const COURSES = [
  { plan: 'python', file: 'CURRICULUM.md', local: 'own computer',
    notes: ['`project` marks a unit project. `own computer` marks lessons where part of the work runs outside the browser.'] },
  { plan: 'physics', file: 'CURRICULUM-PHYSICS.md', local: 'real equipment',
    notes: ['`A.1` to `E.5` is the topic of the IB guide a lesson belongs to. `Tools` marks maths, data and lab skills.',
      '`HL` marks content that only Higher Level students need. `project` marks a unit project. `real equipment` marks lessons that can be done with things from home or school.'] },
];

for (const { plan, file, local, notes } of COURSES) {
  const course = require(`../js/courses/${plan}-plan.js`), total = course.lessons.length;
  const out = [];
  out.push(`# ${course.title}`, '');
  out.push(`${course.blurb}`, '');
  if (course.note) out.push(course.note, '');
  out.push(`**${total} lessons in ${course.units.length} units.** Each lesson takes 20 to 40 minutes: about 20 to 25 short interactive steps, then 3 final problems that get harder (${total * 3} final problems in all).`, '');
  out.push('- **Do** is what the learner builds or works on.');
  out.push('- **Final three** are the closing problems, easiest first.');
  out.push(`- **Diagram** appears only where a drawing would explain the concept itself. ${plan === 'python' ? 'None are drawn yet.' : 'Graphs are part of most lessons, so they aren\'t listed.'}`);
  notes.forEach((n, i) => out.push(`- ${n}`, ...(i === notes.length - 1 ? [''] : [])));
  out.push(`_Generated from \`js/courses/${plan}-plan.js\`. Edit that file, then run \`node tools/make-curriculum.js\`._`, '');

  if (course.lessons.some(l => l.topic)) {
    // Where each topic of the guide is covered, so gaps are easy to spot
    const where = {};
    for (const l of course.lessons) (where[l.topic] = where[l.topic] || []).push(l.n);
    const spans = ns => ns.reduce((a, n) => { const last = a[a.length - 1]; if (last && last[1] === n - 1) last[1] = n; else a.push([n, n]); return a; }, []).map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', ');
    out.push('| Topic | Lessons |', '| --- | --- |', ...Object.keys(where).sort().map(t => `| ${t} | ${spans(where[t])} |`), '');
  }

  let part = '';
  for (const u of course.units) {
    if (u.part !== part) { part = u.part; out.push('---', '', `# Part: ${part}`, ''); }
    out.push(`## Unit ${u.n}: ${u.title}`, '');
    for (const l of u.lessons) {
      const tags = [l.topic && `\`${l.topic}\``, l.hl && '`HL`', l.project && '`project`', l.local && `\`${local}\``].filter(Boolean).join(' ');
      out.push(`### ${l.n}. ${l.title}${tags ? '  ' + tags : ''}`);
      out.push(`- **Learn:** ${l.concepts}`);
      out.push(`- **Do:** ${l.handsOn}`);
      out.push(`- **Final three:** (1) ${l.problems[0]}; (2) ${l.problems[1]}; (3) ${l.problems[2]}`);
      if (l.diagram) out.push(`- **Diagram:** ${l.diagram}`);
      out.push('');
    }
  }
  fs.writeFileSync(path.join(__dirname, '..', file), out.join('\n'));
  console.log(`${file} written: ${total} lessons, ${course.units.length} units`);
}
