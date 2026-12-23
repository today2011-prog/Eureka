// Turns js/courses/python-plan.js into CURRICULUM.md.  Run: node tools/make-curriculum.js
const fs = require('fs');
const path = require('path');
const course = require('../js/courses/python-plan.js');

const total = course.lessons.length;
const out = [];
out.push(`# ${course.title}`, '');
out.push(`${course.blurb}`, '');
out.push(`**${total} lessons in ${course.units.length} units.** Each lesson takes 20 to 40 minutes: about 20 to 25 short interactive steps, then 3 final problems that get harder (${total * 3} final problems in all).`, '');
out.push('- **Do** is what the learner builds or works on.');
out.push('- **Final three** are the closing problems, easiest first.');
out.push('- **Diagram** appears only where a drawing would explain the concept itself. None are drawn yet.');
out.push('- `project` marks a unit project. `own computer` marks lessons where part of the work runs outside the browser.', '');
out.push('_Generated from `js/courses/python-plan.js`. Edit that file, then run `node tools/make-curriculum.js`._', '');

let part = '';
for (const u of course.units) {
  if (u.part !== part) { part = u.part; out.push('---', '', `# Part: ${part}`, ''); }
  out.push(`## Unit ${u.n}: ${u.title}`, '');
  for (const l of u.lessons) {
    const tags = [l.project && '`project`', l.local && '`own computer`'].filter(Boolean).join(' ');
    out.push(`### ${l.n}. ${l.title}${tags ? '  ' + tags : ''}`);
    out.push(`- **Learn:** ${l.concepts}`);
    out.push(`- **Do:** ${l.handsOn}`);
    out.push(`- **Final three:** (1) ${l.problems[0]}; (2) ${l.problems[1]}; (3) ${l.problems[2]}`);
    if (l.diagram) out.push(`- **Diagram:** ${l.diagram}`);
    out.push('');
  }
}
fs.writeFileSync(path.join(__dirname, '..', 'CURRICULUM.md'), out.join('\n'));
console.log(`CURRICULUM.md written: ${total} lessons, ${course.units.length} units`);
