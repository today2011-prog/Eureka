/* Syntax colouring and the small code editor. */
(function () {
  const E = window.Eureka;

  const KEYWORDS = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda match case nonlocal not or pass raise return try while with yield'.split(' '));
  const BUILTINS = new Set('print input len range int float str bool list dict set tuple type sum min max abs round sorted reversed enumerate zip map filter open any all isinstance repr'.split(' '));
  const RULES = [
    ['com', /#[^\n]*/y],
    ['str', /[rbfuRBFUtT]{0,2}("""[\s\S]*?"""|'''[\s\S]*?''')/y],
    ['str', /[rbfuRBFUtT]{0,2}("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/y],
    ['str open', /["'][^\n]*/y],
    ['num', /\b\d[\d_]*(\.\d+)?\b/y],
    ['word', /[A-Za-z_]\w*/y],
    ['op', /[+\-*\/%=<>!&|^~@]+/y],
    ['pun', /[()[\]{},:.;]/y],
    ['ws', /\s+/y],
  ];

  E.KEYWORDS = KEYWORDS;

  function tokens(src) {
    const out = [];
    let i = 0;
    outer: while (i < src.length) {
      for (const [kind, re] of RULES) {
        re.lastIndex = i;
        const m = re.exec(src);
        if (!m) continue;
        const text = m[0];
        let k = kind;
        if (kind === 'word') k = KEYWORDS.has(text) ? 'kw' : BUILTINS.has(text) ? 'fn' : 'name';
        out.push([k, text]);
        i += text.length;
        continue outer;
      }
      out.push(['name', src[i++]]);
    }
    return out;
  }
  E.colour = src => tokens(src).map(([k, t]) => (k === 'ws' ? E.esc(t) : `<span class="t-${k}">${E.esc(t)}</span>`)).join('');

  /* Read-only listing with line numbers. Each line is a .ln element. */
  E.listing = (src, cls = '') => {
    const lines = Array.isArray(src) ? src : src.split('\n');
    return E.h(`<div class="listing ${cls}">${lines.map((l, i) =>
      `<div class="ln" data-line="${i + 1}"><i>${i + 1}</i><code>${E.colour(l) || '&nbsp;'}</code></div>`).join('')}</div>`);
  };

  /* Editable code. Returns { el, value, focus(), markLine(n), onChange, onRun } */
  E.editor = function ({ value = '', placeholder = '', rows = 3 }) {
    const el = E.h(`
      <div class="editor">
        <div class="ed-nums" aria-hidden="true"></div>
        <div class="ed-body">
          <pre class="ed-view" aria-hidden="true"></pre>
          <textarea class="ed-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Python code"></textarea>
        </div>
      </div>`);
    const ta = el.querySelector('textarea'), view = el.querySelector('.ed-view'), nums = el.querySelector('.ed-nums');
    ta.placeholder = placeholder;
    let marked = 0;
    const api = { el, onChange: null, onRun: null,
      get value() { return ta.value; },
      set value(v) { ta.value = v; draw(); },
      focus() { ta.focus({ preventScroll: true }); },
      markLine(n) { marked = n || 0; draw(); },
      lock(on) { ta.readOnly = on; },
    };
    function draw() {
      const lines = ta.value.split('\n');
      const count = Math.max(lines.length, rows);
      nums.innerHTML = Array.from({ length: count }, (_, i) => `<i class="${i + 1 === marked ? 'bad' : ''}">${i + 1}</i>`).join('');
      view.innerHTML = E.colour(ta.value) + '\n';
      el.style.setProperty('--rows', count);
      view.style.transform = `translateX(${-ta.scrollLeft}px)`;
    }
    ta.addEventListener('scroll', () => { view.style.transform = `translateX(${-ta.scrollLeft}px)`; });
    ta.addEventListener('input', () => {
      // Phones love to insert curly quotes, which Python rejects.
      if (/[\u2018\u2019\u201C\u201D]/.test(ta.value)) {
        const at = ta.selectionStart;
        ta.value = ta.value.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
        ta.setSelectionRange(at, at);
      }
      marked = 0; draw(); if (api.onChange) api.onChange();
    });
    ta.addEventListener('keydown', e => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (api.onRun) api.onRun(); return; }
      if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); insert('    '); }
      else if (e.key === 'Enter') {
        const line = ta.value.slice(0, ta.selectionStart).split('\n').pop();
        const indent = line.match(/^\s*/)[0] + (/:\s*$/.test(line) ? '    ' : '');
        if (indent) { e.preventDefault(); insert('\n' + indent); }
      }
    });
    function insert(text) {
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    }
    ta.value = value;
    draw();
    return api;
  };
})();
