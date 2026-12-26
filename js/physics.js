/* Drawing for physics lessons: equations, graphs, and a number line that bodies move along.
   Everything is SVG at its real size on screen, in the colours of css/physics.css. */
(function () {
  const E = window.Eureka, NS = 'http://www.w3.org/2000/svg';
  const make = (tag, at, parent, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in at) n.setAttribute(k, at[k]);
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  };

  // 3 → "3", -2.50 → "−2.5" (with a real minus sign)
  E.num = (v, dp = 2) => String(+(+v).toFixed(dp)).replace('-', '−');

  /* ── Equations: «v_{avg} = frac{Δx}{Δt}» in any text ─────────────
     Letters become italic variables. _ and ^ make subscripts and superscripts, with { } around more than one character.
     frac{a}{b}, sqrt{a} and text{upright words} also work. E.rich has already escaped the text. */
  E.math = src => {
    let i = 0;
    const group = () => { // the next { … } or single character
      if (src[i] !== '{') return one();
      i++; let out = '', prev = ''; while (i < src.length && src[i] !== '}') { const s = i; out += one(prev); prev = src.slice(s, i).trim() || prev; } i++;
      return out;
    };
    const one = (prev = '=') => {
      const rest = src.slice(i), word = rest.match(/^(frac|sqrt|text)(?=\{)/), ent = rest.match(/^&\w+;/);
      if (word) {
        i += 4;
        if (word[1] === 'frac') return `<span class="m-frac"><span>${group()}</span><span>${group()}</span></span>`;
        if (word[1] === 'sqrt') return `<span class="m-root">√<span>${group()}</span></span>`;
        const end = src.indexOf('}', i), t = src.slice(i + 1, end); i = end + 1;
        return `<span class="m-up">${t}</span>`;
      }
      const c = ent ? ent[0] : src[i]; i += c.length;
      if (c === '_' || c === '^') {
        const long = /^\{[A-Za-z]{2,}\}/.test(src.slice(i)), tag = c === '_' ? 'sub' : 'sup'; // sub_{avg} is a word, not a × v × g
        if (long) { const end = src.indexOf('}', i), t = src.slice(i + 1, end); i = end + 1; return `<${tag} class="m-up">${t}</${tag}>`; }
        return `<${tag}>${group()}</${tag}>`;
      }
      if (/[A-Za-zα-ωΑ-Ω]/.test(c)) return c === 'Δ' ? c : `<i>${c}</i>`;
      if (c === '-' && /[=(×+]$/.test(prev)) return '−'; // a sign, not a subtraction
      if (/^(=|\+|-|×|÷|≈|≤|≥|&lt;|&gt;)$/.test(c)) return `<span class="m-op">${c === '-' ? '−' : c}</span>`;
      return c === ' ' ? '' : c;
    };
    let out = '', prev = '=';
    while (i < src.length) { const s = i; out += one(prev); prev = src.slice(s, i).trim() || prev; }
    return `<span class="mx">${out}</span>`;
  };

  /* ── Motion as points [t, x], joined by straight lines ─────────── */
  E.at = (pts, t) => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
    return pts[pts.length - 1][1];
  };
  E.upTo = (pts, t) => [...pts.filter(p => p[0] < t), [Math.max(t, pts[0][0]), E.at(pts, t)]];
  // Calls fn once a frame. Also works in a window that isn't being painted, where frames never come.
  E.frame = fn => { let ran = false; const go = () => { if (!ran) { ran = true; fn(performance.now()); } }; requestAnimationFrame(go); setTimeout(go, 120); };

  const label = (g, x, y, text, anchor) => { // "x / m": the quantity in italics, the unit upright
    const [q, u] = text.split(' / '), t = make('text', { x, y, class: 'g-name', 'text-anchor': anchor }, g);
    make('tspan', { class: 'g-var' }, t, q); if (u) make('tspan', {}, t, ` / ${u}`);
  };
  const range = ([from, to, step]) => { const out = []; for (let k = 0; from + k * step <= to + 1e-9; k++) out.push(+(from + k * step).toFixed(6)); return out; };
  const path = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  const inside = (svg, W, e) => { const r = svg.getBoundingClientRect(), k = W / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };

  // A round letter that names a line or a section
  const tag = (layer, x, y, name, tone = '') => { const g = make('g', { class: `g-tag t-${tone}`, transform: `translate(${x} ${y})` }, layer); make('circle', { r: 11 }, g); make('text', { y: 5, 'text-anchor': 'middle' }, g, name); return g; };

  /* ── Graph ───────────────────────────────────────────────────────
     spec: { x: [from, to, step], y: [from, to, step], names: ['t / s', 'x / m'], lines: [{ pts, tone, name }], h, guide, gap: space between the axis and its numbers } */
  E.graph = (spec, W) => {
    const [x0, x1] = spec.x, [y0, y1] = spec.y, names = spec.names || ['t / s', 'x / m'];
    const H = spec.h || (W < 460 ? 236 : innerHeight < 880 ? 252 : 296), gap = spec.gap || 9, L = 33 + gap, R = 46, T = 32, B = 28;
    const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => T + (y1 - v) / (y1 - y0) * (H - T - B);
    const svg = make('svg', { viewBox: `0 0 ${W} ${H}`, class: 'graph', role: 'img' });
    const grid = make('g', { class: 'g-grid' }, svg), under = make('g', {}, svg), mid = make('g', {}, svg), over = make('g', {}, svg);
    const xs = range(spec.x), ys = range(spec.y), skip = (W - L - R) / (xs.length - 1) < 22 ? 2 : 1;
    xs.forEach((v, i) => { make('path', { d: `M${X(v)} ${T}V${H - B}` }, grid); if (i % skip === 0) make('text', { x: X(v), y: H - 9, 'text-anchor': 'middle' }, grid, E.num(v)); });
    ys.forEach(v => { make('path', { d: `M${L} ${Y(v)}H${W - R}`, class: v === 0 ? 'g-zero' : '' }, grid); make('text', { x: L - gap, y: Y(v) + 5, 'text-anchor': 'end' }, grid, E.num(v)); });
    make('path', { d: `M${L} ${T - 8}V${H - B}`, class: 'g-zero' }, grid);
    label(grid, 6, 17, names[1], 'start'); label(grid, W - 4, H - 9, names[0], 'end');

    const G = {
      svg, X, Y, W, H, under, mid, over, make,
      box: { left: L, right: W - R, top: T, bottom: H - B },
      px: pts => pts.map(p => [X(p[0]), Y(p[1])]),
      line: (pts, tone = 'a', layer = mid) => { const p = make('path', { class: `g-line t-${tone}`, d: path(G.px(pts)) }, layer); p.redraw = q => p.setAttribute('d', q.length ? path(G.px(q)) : ''); return p; },
      dot: (tone = 'a', r = 6, layer = over) => { const c = make('circle', { class: `g-dot t-${tone}`, r }, layer); c.put = (x, y) => { c.setAttribute('cx', X(x)); c.setAttribute('cy', Y(y)); }; return c; },
      tag: (x, y, name, tone, layer = over) => tag(layer, x, y, name, tone),
      value: e => { const [px, py] = inside(svg, W, e); return [x0 + (px - L) / (W - L - R) * (x1 - x0), y1 - (py - T) / (H - T - B) * (y1 - y0)]; },
    };
    (spec.lines || []).forEach(l => {
      G.line(l.pts, l.tone);
      if (l.name) { const [x, y] = l.pts[l.pts.length - 1]; G.tag(X(x) + 16, Y(y), l.name, l.tone); }
    });
    svg.setAttribute('aria-label', `Graph of ${names[1]} against ${names[0]}. ${(spec.lines || []).map(l => `${l.name ? l.name + ': ' : ''}${l.pts.map(p => `${E.num(p[1])} at ${E.num(p[0])}`).join(', ')}`).join('. ')}`);
    // Moving over a finished graph draws lines to both axes. They help with reading a value, but don't say what it is.
    if (spec.guide !== false && spec.lines) {
      const g = make('g', { class: 'g-guide' }, over), v = make('path', {}, g), hs = spec.lines.map(l => [make('path', {}, g), make('circle', { r: 4.5, class: `g-dot t-${l.tone || 'a'}` }, g), l]);
      const show = e => {
        const t = Math.max(x0, Math.min(x1, G.value(e)[0])); let low = H - B; g.style.opacity = 1;
        hs.forEach(([p, c, l]) => { const on = t >= l.pts[0][0] && t <= l.pts[l.pts.length - 1][0], y = Y(E.at(l.pts, t)); p.setAttribute('d', on ? `M${X(t)} ${y}H${L}` : ''); c.setAttribute('cx', on ? X(t) : -9); c.setAttribute('cy', y); if (on) low = Math.min(low, y); });
        v.setAttribute('d', `M${X(t)} ${low}V${H - B}`);
      };
      svg.addEventListener('pointermove', show); svg.addEventListener('pointerdown', show); svg.addEventListener('pointerleave', () => { g.style.opacity = 0; });
    }
    return G;
  };
  /* ── Number line ─────────────────────────────────────────────────
     spec: { x: [from, to, step], name: 'x / m', lanes: room above for a path and an arrow } */
  E.rail = (spec, W) => {
    const [x0, x1] = spec.x, lanes = spec.lanes ? 46 : 0, H = 82 + lanes, base = H - 34, L = 24, R = 54;
    const X = v => L + (v - x0) / (x1 - x0) * (W - L - R);
    const svg = make('svg', { viewBox: `0 0 ${W} ${H}`, class: 'rail' }), axis = make('g', { class: 'g-grid' }, svg), under = make('g', {}, svg), over = make('g', {}, svg);
    make('path', { d: `M${X(x0) - 10} ${base}H${X(x1) + 10}`, class: 'g-zero' }, axis);
    const xs = range(spec.x), skip = (W - L - R) / (xs.length - 1) < 21 ? 2 : 1;
    xs.forEach((v, i) => { make('path', { d: `M${X(v)} ${base - (v === 0 ? 8 : 5)}V${base + (v === 0 ? 8 : 5)}`, class: 'g-zero' }, axis); if (Math.round(v / spec.x[2]) % skip === 0) make('text', { x: X(v), y: base + 24, 'text-anchor': 'middle' }, axis, E.num(v)); });
    label(axis, W - 4, base + 5, spec.name || 'x / m', 'end');

    return {
      svg, X, W, H, base, over, under, make,
      metres: dx => dx * (W / svg.getBoundingClientRect().width) / (W - L - R) * (x1 - x0), // a drag in screen pixels → a change in position
      value: e => x0 + (inside(svg, W, e)[0] - L) / (W - L - R) * (x1 - x0),
      body(tone = 'a', name = '', ghost) {
        const g = make('g', { class: `r-body t-${tone} ${ghost ? 'ghost' : ''}` }, ghost ? under : over);
        make('path', { d: `M0 ${base - 1}l-7 -9h14z` }, g); make('circle', { cy: base - 21, r: 14 }, g);
        if (name) make('text', { y: base - 16, 'text-anchor': 'middle' }, g, name);
        g.put = x => g.setAttribute('transform', `translate(${X(x)} 0)`);
        return g;
      },
      // An arrow from a to b. Too short to draw means no arrow.
      arrow(cls = 'r-arrow', y = 13) {
        const g = make('g', { class: cls }, over), line = make('path', { class: 'shaft' }, g), head = make('path', { class: 'head' }, g);
        g.put = (a, b) => { const [p, q] = [X(a), X(b)], d = Math.sign(q - p), on = Math.abs(q - p) > 4, k = Math.min(13, Math.abs(q - p)); line.setAttribute('d', on ? `M${p} ${y}H${q - d * k * 0.8}` : ''); head.setAttribute('d', on ? `M${q} ${y}l${-d * k} -7v14z` : ''); };
        return g;
      },
      // The way a body has gone. Each turn moves the line up a little, so that no part is hidden.
      trail() {
        const p = make('path', { class: 'r-trail' }, under), y0 = base - 42;
        p.put = pts => {
          let y = y0, dir = 0, d = `M${X(pts[0][1])} ${y}`;
          for (let i = 1; i < pts.length; i++) { const s = Math.sign(pts[i][1] - pts[i - 1][1]); if (!s) continue; if (dir && s !== dir) { d += `V${y - 7}`; y -= 7; } dir = s; d += `H${X(pts[i][1])}`; }
          p.setAttribute('d', d);
        };
        return p;
      },
    };
  };

  /* ── Panels and figures ──────────────────────────────────────────
     The same frame as a code panel, with a bar that says what is shown */
  E.panel = (title, ...parts) => {
    const el = E.h(`<div class="rig phys"><div class="codebar"><span>${E.rich(title)}</span><em></em></div></div>`);
    parts.filter(Boolean).forEach(p => el.appendChild(p));
    el.read = text => { el.firstElementChild.lastElementChild.innerHTML = text; };
    return el;
  };
  E.roomIn = host => Math.round(Math.min(host.clientWidth || 676, 860)) - 4; // inside the frame's border
  // step.figure: { title, graph } or { title, rail, path } or { title, table: [[…], …] }, whose first row is the heading
  E.figure = (spec, W) => {
    if (spec.table) return E.panel(spec.title, E.h(`<div class="p-table"><table>${spec.table.map((r, i) => `<tr>${r.map((c, j) => { const t = i && j ? 'td' : 'th'; return `<${t}>${E.rich(String(c))}</${t}>`; }).join('')}</tr>`).join('')}</table></div>`));
    if (spec.graph) return E.panel(spec.title, E.graph(spec.graph, W).svg);
    const R = E.rail({ lanes: !!spec.path, ...spec.rail }, W);
    if (spec.path) { R.trail().put(spec.path.map((x, i) => [i, x])); R.body('a', '', true).put(spec.path[0]); R.body('a').put(spec.path[spec.path.length - 1]); }
    return E.panel(spec.title, R.svg);
  };
})();
