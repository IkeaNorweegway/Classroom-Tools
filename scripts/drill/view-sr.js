
/* ===================== PAGE: pictures and tabs ===================== */
const { C, fracHTML } = DRILL;
const done = V => V.phase === 'right' || V.phase === 'show';
const rt = s => '√<span style="text-decoration:overline">' + s + '</span>';
const valSlot = () => ['=', { k: 'v', label: 'answer', wide: true }];

/* One row layout for every Level 3 expression. Parts: {s,col} text; {n,d,col} a stacked
   fraction; {w,n,d,col} a mixed number; {rt:parts,col} a root whose bar covers its parts. */
const partHTML = p => {
  if (p.s != null) return p.s;
  if (p.rt != null) return p.rt.length === 1 && p.rt[0].n != null && p.rt[0].w == null ? '√' + fracHTML(p.rt[0].n, p.rt[0].d) : rt(rowHTML(p.rt));
  if (p.w != null) return p.w + ' ' + fracHTML(p.n, p.d);
  if (p.n != null) return fracHTML(p.n, p.d);
  return '';
};
// An operation between two parts has a space each side; a leading minus does not.
const rowHTML = parts => parts.map((p, i) => i && p.s != null && /^[+−×·÷]$/.test(String(p.s).trim()) ? ' ' + String(p.s).trim() + ' ' : partHTML(p)).join('');
function row(A, cx, y, parts, fs, cls) {
  fs = fs || 34;
  const tw = s => { const e = A.mtx(A.svg, -9999, -9999, s, { 'font-size': fs }); let w = 0; try { w = e.getComputedTextLength ? e.getComputedTextLength() : 0; } catch (x) { /* not rendered yet */ } if (!w) w = String(s).length * fs * .55; if (e.parentNode) e.parentNode.removeChild(e); return w; };
  const fw = (n, d) => Math.max(String(Math.abs(n)).length, String(d).length) * fs * .55 + 8;
  const gap = fs * .5;
  const opTxt = p => p && p.s != null && /^[+−\-×÷=<>]$/.test(String(p.s).trim());
  const coeffTxt = p => p && p.s != null && /^[−\-]?\d+$/.test(String(p.s).trim());
  const isVal = p => p && (p.rt != null || p.n != null || p.w != null || (p.s != null && /^[−\-]?\d+$/.test(String(p.s).trim())));
  const gBetween = (a, b, i, list) => {
    const prev = i > 0 ? list[i - 1] : null;
    const aOp = opTxt(a) && !(i === 0 && String(a.s).trim() === '−');
    if (b && b.rt != null && a && a.s != null && String(a.s).trim() === '−' && !isVal(prev)) return 2;
    if (aOp || opTxt(b)) return gap;
    if (b && b.rt != null && coeffTxt(a)) return 2;
    return gap;
  };
  function lay(list) {
    const items = list.map(p => {
      const col = p.col || C.text;
      if (p.s != null) { const w = tw(p.s); return { w, asc: fs * .75, desc: fs * .3, draw: x => A.mtx(A.svg, x + w / 2, y, p.s, { 'font-size': fs, fill: col }) }; }
      if (p.rt != null) {
        const inner = lay(p.rt.map(q => Object.assign({ col: p.col }, q))), hw = fs * .55, w = hw + inner.w + fs * .15, asc = inner.asc + fs * .22, desc = inner.desc;
        return { w, asc, desc, draw: x => {
          const barY = y - inner.asc - fs * .16, barR = x + hw + inner.w + fs * .12;
          A.el('path', { d: 'M' + x + ' ' + (y - fs * .08) + 'L' + (x + fs * .16) + ' ' + (y + fs * .38) + 'L' + (x + hw) + ' ' + barY + 'L' + barR + ' ' + barY, stroke: col, 'stroke-width': 2.5, fill: 'none', 'stroke-linejoin': 'round' }, A.svg);
          let ix = x + hw + fs * .06; inner.items.forEach((ip, k) => { ip.draw(ix); ix += ip.w + (inner.gaps[k] != null ? inner.gaps[k] : 0); });
        } };
      }
      if (p.w != null) {
        const ww = tw(String(p.w)), w = ww + fs * .16 + fw(p.n, p.d), asc = fs * 1.05, desc = fs * 1.05;
        return { w, asc, desc, draw: x => { A.mtx(A.svg, x + ww / 2, y, String(p.w), { 'font-size': fs, fill: col }); A.frac(A.svg, x + ww + fs * .16 + fw(p.n, p.d) / 2, y, String(p.n), String(p.d), { 'font-size': fs, fill: col }); } };
      }
      const neg = p.n < 0, n = Math.abs(p.n), mw = neg ? tw('−') + fs * .1 : 0, w = mw + fw(p.n, p.d), asc = fs * 1.05, desc = fs * 1.05;
      return { w, asc, desc, draw: x => { if (neg) A.mtx(A.svg, x + mw / 2, y, '−', { 'font-size': fs, fill: col }); A.frac(A.svg, x + mw + fw(p.n, p.d) / 2, y, String(n), String(p.d), { 'font-size': fs, fill: col }); } };
    });
    const gaps = [];
    for (let i = 0; i < items.length - 1; i++) gaps.push(gBetween(list[i], list[i + 1], i, list));
    return { items, gaps, w: items.reduce((a, p) => a + p.w, 0) + gaps.reduce((a, x) => a + x, 0), asc: Math.max(0, ...items.map(p => p.asc || 0)), desc: Math.max(0, ...items.map(p => p.desc || 0)) };
  }
  const L = lay(parts), g = A.el('g', { class: cls || null }, A.svg);
  let x = cx - L.w / 2; if (L.w <= 600) x = Math.min(626 - L.w, Math.max(14, x));
  L.items.forEach((p, i) => { p.draw(x); x += p.w + (L.gaps[i] != null ? L.gaps[i] : 0); });
  if (L.w > 600) { const r = 600 / L.w; g.setAttribute('transform', 'translate(' + (cx * (1 - r)) + ',' + (y * (1 - r)) + ') scale(' + r + ')'); }
  return g;
}

/* Put a label beside the middle of side PQ, on the side away from `away`, at least 10 px clear. */
function sideLabel(A, P, Q, away, text, col, fs) {
  fs = fs || 22;
  const mx = (P.x + Q.x) / 2, my = (P.y + Q.y) / 2, dx = Q.x - P.x, dy = Q.y - P.y, len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len, ny = dx / len;
  if ((mx - away.x) * nx + (my - away.y) * ny < 0) { nx = -nx; ny = -ny; }
  const e = A.mtx(A.svg, -9999, -9999, text, { 'font-size': fs }); let w = 0;
  try { w = e.getComputedTextLength ? e.getComputedTextLength() : 0; } catch (x) { /* not rendered yet */ }
  if (!w) w = String(text).length * fs * .55; if (e.parentNode) e.parentNode.removeChild(e);
  const half = (w / 2) * Math.abs(nx) + (fs * .45) * Math.abs(ny), d = half + 10;
  A.mtx(A.svg, mx + nx * d, my + ny * d, text, { 'font-size': fs, fill: col });
}
/* A number with a stage-coloured box behind it, so axis labels do not touch it. */
function boxedLabel(A, x, y, text, col, fs) {
  fs = fs || 18;
  const e = A.mtx(A.svg, -9999, -9999, text, { 'font-size': fs }); let w = 0;
  try { w = e.getComputedTextLength ? e.getComputedTextLength() : 0; } catch (x) { /* not rendered yet */ }
  if (!w) w = String(text).length * fs * .55; if (e.parentNode) e.parentNode.removeChild(e);
  A.el('rect', { x: x - w / 2 - 4, y: y - fs * .72, width: w + 8, height: fs * 1.44, rx: 5, fill: C.stage }, A.svg);
  A.mtx(A.svg, x, y, text, { 'font-size': fs, fill: col });
}
/* SR1 perfect squares: a square of n tiles has side √n */
function tileSquare(A, cells, shade, unit, V, o) {
  // cells · cells grid, shade · shade filled; unit = cells per 1 (for fraction and decimal roots)
  o = o || {}; const S = Math.min(320, Math.max(220, 26 * cells)), cs = S / cells, x0 = 320 - S / 2 + (o.dx || 0), y0 = 210 - S / 2;
  const grid = o.grid !== false;
  A.el('rect', { x: x0, y: y0 + S - shade * cs, width: shade * cs, height: shade * cs, fill: C.blue, 'fill-opacity': .3, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
  if (grid) for (let i = 1; i < cells; i++) {
    A.el('line', { x1: x0 + i * cs, x2: x0 + i * cs, y1: y0, y2: y0 + S, stroke: C.grid2, 'stroke-width': 1, class: 'fade' }, A.svg);
    A.el('line', { x1: x0, x2: x0 + S, y1: y0 + i * cs, y2: y0 + i * cs, stroke: C.grid2, 'stroke-width': 1, class: 'fade' }, A.svg);
  }
  if (unit) A.el('rect', { x: x0, y: y0 + S - unit * cs, width: unit * cs, height: unit * cs, fill: 'none', stroke: C.text, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, A.svg);
  return { x0, y0, S, cs };
}
const perfParts = it => {
  if (it.form === 'sum') return [{ rt: [{ s: String(it.A) }, { s: '+' }, { s: String(it.B) }] }];
  if (it.form === 'diff') return [{ rt: [{ s: String(it.A) }, { s: '−' }, { s: String(it.B) }] }];
  if (it.form === 'expr') return [{ s: (it.k < 0 ? '−' : '') + Math.abs(it.k) }, { rt: [{ s: String(it.n) }] }, { s: it.op }, { s: String(it.j) }];
  if (it.form === 'two') return [{ rt: [{ s: String(it.n) }] }, { s: it.op }, { rt: [{ s: String(it.m) }] }];
  return [{ s: (it.form === 'neg' ? '−' : '') + it.k }];
};
function drawPerf3(A, it, V) {
  row(A, 320, 120, perfParts(it), 38);
  if (V.phase === 'ask') return;
  const a2 = it.A, b2 = it.B;
  let hint, res;
  if (it.form === 'sum') { hint = [{ s: String(a2) }, { s: '+' }, { s: String(b2) }, { s: '=' }, { s: String(a2 + b2), col: C.gold }]; res = [{ rt: [{ s: String(a2 + b2) }] }, { s: '=' }, { s: String(it.v) }]; }
  else if (it.form === 'diff') { hint = [{ s: String(a2) }, { s: '−' }, { s: String(b2) }, { s: '=' }, { s: String(a2 - b2), col: C.gold }]; res = [{ rt: [{ s: String(a2 - b2) }] }, { s: '=' }, { s: String(it.v) }]; }
  else if (it.form === 'expr') { hint = [{ s: (it.k < 0 ? '−' : '') + Math.abs(it.k) }, { s: '·' }, { s: String(it.r), col: C.gold }, { s: it.op }, { s: String(it.j) }]; res = [{ s: '=' }, { s: String(it.v).replace('-', '−') }]; }
  else { hint = [{ s: String(it.r), col: C.gold }, { s: it.op }, { s: String(it.s), col: C.gold }]; res = [{ s: '=' }, { s: String(it.v).replace('-', '−') }]; }
  row(A, 320, 230, hint, 34, 'fade');
  if (done(V)) row(A, 320, 340, res.map(p => Object.assign({ col: C.green }, p)), 38, 'fade');
}
const T_PERF = {
  id: 'perf', code: 'SR1', name: 'Perfect squares', sec: 1, q: 'Evaluate', kind: 'slots',
  gen: MODEL.genPerfect, prompt: it => pad((it.form === 'sum' || it.form === 'diff' || it.form === 'expr' || it.form === 'two') ? rowHTML(perfParts(it)) : (it.form === 'neg' ? '−' : '') + rt(it.n)),
  slots: valSlot, check: MODEL.checkPerfect, answer: it => ({ v: Q.q(it.v) }),
  draw(A, it, V) {
    if (it.form === 'sum' || it.form === 'diff' || it.form === 'expr' || it.form === 'two') { drawPerf3(A, it, V); return; }
    const g = tileSquare(A, it.k, it.k, 0, V, { grid: V.phase !== 'ask', dx: -40 });
    A.mtx(A.svg, g.x0 + g.S / 2, g.y0 + g.S / 2, String(it.n), { 'font-size': 40, fill: C.text });
    const side = done(V) ? String(it.k) : '?';
    A.mtx(A.svg, g.x0 + g.S / 2, g.y0 + g.S + 30, side, { 'font-size': 30, fill: done(V) ? C.green : C.yellow, class: done(V) ? 'pop' : null });
    A.mtx(A.svg, g.x0 - 30, g.y0 + g.S / 2, side, { 'font-size': 30, fill: done(V) ? C.green : C.yellow, class: done(V) ? 'pop' : null });
    if (done(V)) A.mtx(A.svg, 560, 210, (it.form === 'neg' ? '−' : '') + it.k, { 'font-size': 52, fill: C.green, class: 'pop' });
  }
};

/* SR2 between: the square ruler */
function ruler(A, lo, hi, n, V, mark, o) {
  o = o || {}; const dy = o.dy || 0;
  const a = Math.max(0, lo - 2), b = Math.min(21, hi + 2), X = v => 70 + (v - a) / (b - a) * 500;
  A.el('line', { x1: 50, x2: 590, y1: 150 + dy, y2: 150 + dy, stroke: C.gold, 'stroke-width': 2 }, A.svg);
  A.el('line', { x1: 50, x2: 590, y1: 290 + dy, y2: 290 + dy, stroke: C.axis, 'stroke-width': 2.5 }, A.svg);
  A.tx(A.svg, 40, 118 + dy, 'n', { 'font-size': 18, fill: C.gold, 'font-style': 'italic', class: 'm' });
  A.tx(A.svg, 40, 322 + dy, '√n', { 'font-size': 18, fill: C.muted, class: 'm' });
  for (let k = a; k <= b; k++) {
    A.el('line', { x1: X(k), x2: X(k), y1: 142 + dy, y2: 158 + dy, stroke: C.gold, 'stroke-width': 2 }, A.svg);
    A.mtx(A.svg, X(k), 124 + dy, String(k * k), { 'font-size': 18, fill: C.gold });
    A.el('line', { x1: X(k), x2: X(k), y1: 280 + dy, y2: 300 + dy, stroke: C.axis, 'stroke-width': 2 }, A.svg);
    A.mtx(A.svg, X(k), 322 + dy, String(k), { 'font-size': 20 });
    A.el('line', { x1: X(k), x2: X(k), y1: 160 + dy, y2: 278 + dy, stroke: C.grid2, 'stroke-width': 1 }, A.svg);
  }
  if (mark) {
    const x = X(Math.sqrt(n));
    A.el('circle', { cx: x, cy: 150 + dy, r: 8, fill: C.yellow, class: 'pop' }, A.svg);
    if (!o.noNum) A.mtx(A.svg, x, 82 + dy, String(n), { 'font-size': 26, fill: C.yellow, class: 'pop' });
    A.el('path', { d: 'M' + x + ' ' + (160 + dy) + 'V' + (280 + dy), stroke: C.yellow, 'stroke-width': 2, 'stroke-dasharray': '5 5', class: 'fade' }, A.svg);
    if (done(V)) {
      A.el('path', { d: 'M' + X(lo) + ' ' + (290 + dy) + 'H' + X(hi), stroke: C.green, 'stroke-width': 8, 'stroke-linecap': 'round', class: 'draw', pathLength: 1 }, A.svg);
      A.el('circle', { cx: x, cy: 290 + dy, r: 8, fill: C.yellow, class: 'pop' }, A.svg);
      if (o.doneRow) row(A, 320, 372 + dy, o.doneRow.map(p => Object.assign({ col: C.green }, p)), 30, 'fade');
      else A.mtx(A.svg, 320, 372 + dy, o.done || (lo + ' < √' + n + ' < ' + hi), { 'font-size': 30, fill: C.green, class: 'fade' });
    }
  }
  return X;
}
const betweenParts = it => {
  if (it.form === 'plus') return [{ s: String(it.k) }, { s: '+' }, { rt: [{ s: String(it.n) }] }];
  if (it.form === 'minus') return [{ s: String(it.k) }, { s: '−' }, { rt: [{ s: String(it.n) }] }];
  if (it.form === 'neg') return [{ s: '−' }, { rt: [{ s: String(it.n) }] }];
  return [{ rt: [{ s: String(it.a) }, { s: it.op }, { s: String(it.b) }] }];
};
const betweenHTML = it => rowHTML(betweenParts(it));
const T_BETWEEN = {
  id: 'between', code: 'SR2', name: 'Between', sec: 2, q: 'Between which whole numbers?', kind: 'slots',
  gen: MODEL.genBetween,
  slots: it => [{ k: 'a', label: 'lower whole number' }, { h: it.form ? '<span style="font-size:20px">&lt; ' + betweenHTML(it) + ' &lt;</span>' : '&lt; ' + rt(it.n) + ' &lt;' }, { k: 'b', label: 'upper whole number' }],
  check: MODEL.checkBetween, answer: it => ({ a: Q.q(it.lo), b: Q.q(it.hi) }),
  draw(A, it, V) {
    if (!it.form) { ruler(A, it.lo, it.hi, it.n, V, V.phase !== 'ask'); return; }
    const f = Math.floor(Math.sqrt(it.n)), c = f + 1;
    const L = um(String(it.lo)), H = um(String(it.hi)), RT = [{ rt: [{ s: String(it.n) }] }];
    const doneRow = it.form === 'plus' ? [{ s: L }, { s: '<' }, { s: String(it.k) }, { s: '+' }, ...RT, { s: '<' }, { s: H }]
      : it.form === 'minus' ? [{ s: L }, { s: '<' }, { s: String(it.k) }, { s: '−' }, ...RT, { s: '<' }, { s: H }]
      : it.form === 'neg' ? [{ s: L }, { s: '<' }, { s: '−' }, ...RT, { s: '<' }, { s: H }]
      : [{ s: L }, { s: '<' }, { rt: [{ s: String(it.a) }, { s: it.op }, { s: String(it.b) }] }, { s: '<' }, { s: H }];
    ruler(A, f, c, it.n, V, V.phase !== 'ask', { dy: -40, noNum: true, doneRow });
    row(A, 320, 44, betweenParts(it), 32);
  }
};

/* SR2 estimate: nearest whole, or to one decimal with the tenths between */
const oneDec = v => (Math.round(v * 10) / 10).toFixed(1);
const um = s => String(s).replace(/-/g, '−');
const pad = h => '<span style="display:inline-block;padding-top:8px">' + h + '</span>';
const estParts = it => {
  if (it.form === 'plus') return [{ s: String(it.k) }, { s: '+' }, { rt: [{ s: String(it.n) }] }];
  if (it.form === 'minus') return [{ s: String(it.k) }, { s: '−' }, { rt: [{ s: String(it.n) }] }];
  if (it.form === 'twice') return [{ s: '2' }, { rt: [{ s: String(it.n) }] }];
  return [{ rt: [{ s: String(it.n) }] }];
};
// The estimate as worked by hand: the root rounded first, then the rest, so the line of working is true.
const estShown = it => { const r = Number(oneDec(it.x)); return oneDec(it.form === 'plus' ? it.k + r : it.form === 'minus' ? it.k - r : 2 * r); };
const T_EST = {
  id: 'est', code: 'SR2', name: 'Estimate', sec: 2, q: it => it.whole ? 'Nearest whole number' : 'To one decimal place', kind: 'slots',
  gen: MODEL.genEst, prompt: it => pad(it.form ? rowHTML(estParts(it)) : rt(it.n)),
  slots: () => ['≈', { k: 'v', label: 'estimate', wide: true }], check: MODEL.checkEst,
  answer: it => it.whole ? { v: Q.q(it.v) } : { v: it.form ? estShown(it) : oneDec(it.x) },
  draw(A, it, V) {
    const X = v => 70 + (v - it.lo) * 500, y = 230;
    A.el('line', { x1: 50, x2: 590, y1: y, y2: y, stroke: C.axis, 'stroke-width': 2.5 }, A.svg);
    for (let t = 0; t <= 10; t++) {
      const v = it.lo + t / 10, whole = t === 0 || t === 10;
      A.el('line', { x1: X(v), x2: X(v), y1: y - (whole ? 14 : 7), y2: y + (whole ? 14 : 7), stroke: C.axis, 'stroke-width': whole ? 2.5 : 1.2 }, A.svg);
      A.mtx(A.svg, X(v), y + 34, whole ? String(Math.round(v)) : v.toFixed(1).slice(-2), { 'font-size': whole ? 22 : 15, fill: whole ? C.text : C.tick });
      if (V.phase !== 'ask' || whole) {
        const sq = Math.round(v * v * 100) / 100, below = sq <= it.n;
        A.mtx(A.svg, X(v), y - 38 - (t % 2 ? 0 : 18), String(sq), { 'font-size': whole ? 18 : 14, fill: whole ? C.gold : (below ? C.gold : C.muted), class: whole ? null : 'fade' });
      }
    }
    A.tx(A.svg, 40, y - 60, 'x²', { 'font-size': 15, fill: C.gold, class: 'm' });
    const g = V.resp && V.resp.v; if (g && V.phase !== 'ask') { const gv = Q.val(g); if (gv >= it.lo - .2 && gv <= it.hi + .2) A.el('circle', { cx: X(gv), cy: y, r: 8, fill: C.yellow, stroke: C.stage, 'stroke-width': 2 }, A.svg); }
    if (it.form) {
      row(A, 320, 60, estParts(it), 34);
      if (done(V)) {
        A.el('circle', { cx: X(it.x), cy: y, r: 9, fill: C.green, stroke: C.stage, 'stroke-width': 2, class: 'pop' }, A.svg);
        const w = it.form === 'plus' ? it.k + ' + ' + oneDec(it.x) + ' = ' + estShown(it) : it.form === 'minus' ? it.k + ' − ' + oneDec(it.x) + ' = ' + estShown(it) : '2 · ' + oneDec(it.x) + ' = ' + estShown(it);
        A.mtx(A.svg, 320, 120, w, { 'font-size': 24, fill: C.green, class: 'fade' });
        A.mtx(A.svg, X(it.x), y + 80, '√' + it.n + ' ≈ ' + oneDec(it.x), { 'font-size': 24, fill: C.green, class: 'fade' });
      }
      return;
    }
    A.mtx(A.svg, 320, 70, it.n + ' is between ' + it.lo * it.lo + ' and ' + it.hi * it.hi, { 'font-size': 22, fill: C.muted });
    if (done(V)) {
      A.el('circle', { cx: X(it.x), cy: y, r: 9, fill: C.green, stroke: C.stage, 'stroke-width': 2, class: 'pop' }, A.svg);
      if (it.whole) {
        A.el('circle', { cx: X(it.v), cy: y, r: 14, fill: 'none', stroke: C.green, 'stroke-width': 3, class: 'pop' }, A.svg);
        A.mtx(A.svg, Math.max(140, Math.min(500, X(it.v))), y + 80, '√' + it.n + ' ≈ ' + it.x.toFixed(2) + ' → ' + it.v, { 'font-size': 24, fill: C.green, class: 'fade' });
      } else A.mtx(A.svg, X(it.x), y + 80, '√' + it.n + ' ≈ ' + it.x.toFixed(2), { 'font-size': 24, fill: C.green, class: 'fade' });
    }
  }
};

/* SR2/SR4 rational or irrational? */
const ratPrompt = it => it.kind === 'int' ? rt(it.n) : it.kind === 'frac' ? '√' + fracHTML(it.a, it.b) : rt(String(it.d));
const ratParts = it => {
  if (it.form === 'unred') return [{ rt: [{ n: it.a, d: it.b }] }];
  if (it.form === 'inside') return [{ rt: [{ s: String(it.a) }, { s: it.op }, { s: String(it.b) }] }];
  if (it.form === 'plus') return [{ s: String(it.k) }, { s: it.op }, { rt: [{ s: String(it.n) }] }];
  return [{ rt: [{ s: String(it.d) }] }];
};
const ratReduced = it => { const g = Q.gcd(it.a, it.b); return { p: it.a / g, q: it.b / g }; };
function ratValue(it) {
  if (!it.rat) return null;
  if (it.form === 'dec') { const d = Q.of(it.d); return Q.q(Math.round(Math.sqrt(d.n)), Math.round(Math.sqrt(d.d))); }
  if (it.form === 'unred') { const r = ratReduced(it); return Q.q(Math.round(Math.sqrt(r.p)), Math.round(Math.sqrt(r.q))); }
  if (it.form === 'inside') return Q.q(Math.round(Math.sqrt(it.op === '+' ? it.a + it.b : it.a - it.b)));
  const r = Math.round(Math.sqrt(it.n)); return Q.q(it.op === '+' ? it.k + r : it.k - r);
}
function ratValParts(it) {
  if (!it.rat) return [{ s: um(it.x.toFixed(9)) + '…' }];
  const v = ratValue(it);
  if (it.form === 'dec') return [{ s: String(+(Q.val(v).toFixed(4))) }];
  return v.d === 1 ? [{ s: um(String(v.n)) }] : (v.n < 0 ? [{ s: '−' }, { n: -v.n, d: v.d }] : [{ n: v.n, d: v.d }]);
}
function ratLast(it) {
  if (!it.rat) return 'never ends, never repeats';
  const v = ratValue(it);
  if (v.d === 1) return 'whole number';
  if (it.form === 'dec') return 'ends';
  return 'fraction';
}
const T_RAT = {
  id: 'rat', code: 'SR2', name: 'Rational?', sec: 2, q: 'Rational or irrational?', kind: 'choice',
  gen: MODEL.genRat, prompt: it => pad(it.form ? rowHTML(ratParts(it)) : ratPrompt(it)),
  choices: () => [{ v: 'rat', label: 'Rational' }, { v: 'irr', label: 'Irrational' }],
  check: MODEL.checkRat, answer: it => ({ v: it.rat ? 'rat' : 'irr' }),
  draw(A, it, V) {
    if (it.form) {
      row(A, 320, 110, ratParts(it), 40);
      if (!done(V)) return;
      let mid = [];
      if (it.form === 'unred') { const r = ratReduced(it); mid.push({ rt: [{ n: r.p, d: r.q }] }); }
      else if (it.form === 'inside') mid.push({ rt: [{ s: String(it.op === '+' ? it.a + it.b : it.a - it.b) }] });
      mid.push({ s: '=' });
      row(A, 320, 215, mid.concat(ratValParts(it)), 34, 'fade');
      A.mtx(A.svg, 320, 315, ratLast(it), { 'font-size': 22, fill: C.muted, class: 'fade' });
      return;
    }
    if (V.phase === 'ask') { A.mtx(A.svg, 320, 210, '?', { 'font-size': 90, fill: C.edge }); return; }
    if (it.kind === 'frac') {
      A.mtx(A.svg, 320, 110, '√' + it.a + ' ÷ √' + it.b, { 'font-size': 36 });
      const pa = MODEL.isSq(it.a), pb = MODEL.isSq(it.b);
      A.mtx(A.svg, 220, 190, pa ? '= ' + Math.sqrt(it.a) : '√' + it.a + ' never ends', { 'font-size': 24, fill: pa ? C.green : C.red, class: 'fade' });
      A.mtx(A.svg, 440, 190, pb ? '= ' + Math.sqrt(it.b) : '√' + it.b + ' never ends', { 'font-size': 24, fill: pb ? C.green : C.red, class: 'fade' });
    }
    const s = it.rat ? String(Math.round(it.x * 1e6) / 1e6) : it.x.toFixed(9) + '…';
    A.mtx(A.svg, 320, 280, '= ' + s, { 'font-size': 40, fill: it.rat ? C.green : C.gold, class: 'pop' });
    A.mtx(A.svg, 320, 345, it.rat ? 'ends' : 'never ends, never repeats', { 'font-size': 22, fill: C.muted, class: 'fade' });
  }
};

/* SR3 Pythagorean: squares on the three sides */
function triSquares(A, a, b, V, o) {
  const s = Math.min(560 / (a + 2 * b), 360 / (2 * a + b)), ox = 320 - (a / 2) * s, oy = 210 + (b / 2) * s - (a / 2) * s * 0;
  const P = (x, y) => [ox + x * s, oy - y * s], pts = arr => arr.map(p => P(p[0], p[1]).join(',')).join(' ');
  const sq = (arr, col, lab, labCol, cls) => {
    A.el('polygon', { points: pts(arr), fill: col, 'fill-opacity': .16, stroke: col, 'stroke-width': 2.5, class: cls || null }, A.svg);
    const cx = arr.reduce((t, p) => t + p[0], 0) / 4, cy = arr.reduce((t, p) => t + p[1], 0) / 4, [X, Y] = P(cx, cy);
    A.mtx(A.svg, X, Y, lab, { 'font-size': Math.max(18, Math.min(30, s * 2.2)), fill: labCol || col, class: cls || null });
  };
  sq([[0, 0], [a, 0], [a, -a], [0, -a]], C.blue, o.la, null);
  sq([[0, 0], [0, b], [-b, b], [-b, 0]], C.gold, o.lb, null);
  sq([[a, 0], [0, b], [b, a + b], [a + b, a]], C.green, o.lc, o.lcCol);
  A.el('polygon', { points: pts([[0, 0], [a, 0], [0, b]]), fill: C.stage, stroke: C.text, 'stroke-width': 3 }, A.svg);
  const [rx, ry] = P(0, 0), m = Math.min(14, s * a / 3);
  A.el('path', { d: 'M' + (rx + m) + ' ' + ry + 'V' + (ry - m) + 'H' + rx, stroke: C.text, 'stroke-width': 2, fill: 'none' }, A.svg);
  const [ax, ay] = P(a / 2, 0), [bx, by] = P(0, b / 2), [cx, cy] = P(a / 2, b / 2);
  A.mtx(A.svg, ax, ay - 16, o.sa, { 'font-size': 22, fill: C.blue });
  A.mtx(A.svg, bx + 18, by, o.sb, { 'font-size': 22, fill: C.gold });
  const c = Math.hypot(a, b); A.mtx(A.svg, cx + b / c * 22, cy - a / c * 22, o.sc, { 'font-size': 22, fill: C.green });
}
/* Level 3 Hypotenuse pictures */
function drawHypRect(A, it, V) {
  const w = it.a, h = it.b, s = Math.min(420 / w, 270 / h), W = w * s, H = h * s, x0 = 320 - W / 2, y0 = 240 - H / 2, hint = V.phase !== 'ask';
  const c2 = w * w + h * h;
  const BL = { x: x0, y: y0 + H }, BR = { x: x0 + W, y: y0 + H }, TR = { x: x0 + W, y: y0 }, TL = { x: x0, y: y0 };
  A.el('rect', { x: x0, y: y0, width: W, height: H, fill: 'none', stroke: C.axis, 'stroke-width': 2.5 }, A.svg);
  if (hint) A.el('polygon', { points: [BL.x, BL.y, BR.x, BR.y, TR.x, TR.y].join(' '), fill: C.blue, 'fill-opacity': .14, class: 'fade' }, A.svg);
  A.el('path', { d: 'M' + (x0 + 16) + ' ' + (y0 + H) + 'V' + (y0 + H - 16) + 'H' + x0, stroke: C.text, 'stroke-width': 2, fill: 'none' }, A.svg);
  A.el('line', { x1: BL.x, y1: BL.y, x2: TR.x, y2: TR.y, stroke: C.green, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, A.svg);
  sideLabel(A, BL, BR, TL, String(w), C.blue);
  sideLabel(A, BL, TL, BR, String(h), C.gold);
  sideLabel(A, BL, TR, BR, done(V) ? (it.root ? '√' + c2 : String(it.c)) : '?', done(V) ? C.green : C.yellow, 26);
  if (hint) A.mtx(A.svg, 320, 34, w * w + ' + ' + h * h + ' = ' + (done(V) ? c2 : '?'), { 'font-size': 22, fill: C.muted, class: 'fade' });
  if (done(V)) A.mtx(A.svg, 320, 66, 'c = √' + c2 + (it.root ? '' : ' = ' + it.c), { 'font-size': 22, fill: C.green, class: 'fade' });
}
function drawHypGrid(A, it, V) {
  const P = A.plane(A.svg, { x0: 40, y0: 40, w: 340, h: 340, xmin: -5, xmax: 5, ymin: -5, ymax: 5, lab: 1 });
  const A0 = { x: P.X(it.x1), y: P.Y(it.y1) }, B = { x: P.X(it.x2), y: P.Y(it.y2) }, hint = V.phase !== 'ask', c2 = it.a * it.a + it.b * it.b;
  A.el('line', { x1: A0.x, y1: A0.y, x2: B.x, y2: B.y, stroke: C.green, 'stroke-width': 3 }, A.svg);
  A.el('circle', { cx: A0.x, cy: A0.y, r: 6, fill: C.blue }, A.svg);
  A.el('circle', { cx: B.x, cy: B.y, r: 6, fill: C.gold }, A.svg);
  if (hint) {
    const R = { x: B.x, y: A0.y }, clearOf = (v, axis, len) => len >= 3 && Math.abs(v - axis) < 26 ? axis - 30 : v;
    A.el('line', { x1: A0.x, y1: A0.y, x2: R.x, y2: R.y, stroke: C.yellow, 'stroke-width': 2, 'stroke-dasharray': '6 5', class: 'fade' }, A.svg);
    A.el('line', { x1: R.x, y1: R.y, x2: B.x, y2: B.y, stroke: C.yellow, 'stroke-width': 2, 'stroke-dasharray': '6 5', class: 'fade' }, A.svg);
    if (done(V)) {
      boxedLabel(A, clearOf((A0.x + R.x) / 2, P.X(0), it.a), A0.y + (B.y < A0.y ? 16 : -16), String(it.a), C.yellow, 18);
      boxedLabel(A, B.x + (B.x > A0.x ? 16 : -16), clearOf((R.y + B.y) / 2, P.Y(0), it.b), String(it.b), C.yellow, 18);
    }
  }
  if (done(V)) {
    A.mtx(A.svg, 540, 120, it.a + '² + ' + it.b + '² = ' + c2, { 'font-size': 17, fill: C.green, class: 'fade' });
    A.mtx(A.svg, 540, 190, 'c = √' + c2 + (it.root ? '' : ' = ' + it.c), { 'font-size': 17, fill: C.green, class: 'fade' });
  }
}
function drawHypTwo(A, it, V) {
  const a = it.a, b = it.b, x = it.x, d = it.d, hint = V.phase !== 'ask';
  const Dx = d * b / x, Dy = b + d * a / x, W = Math.max(a, Dx), H = Math.max(b, Dy), s = Math.min(400 / W, 330 / H);
  const Xp = v => 400 - W * s / 2 + v * s, Yp = v => 220 + H * s / 2 - v * s;
  const A0 = { x: Xp(0), y: Yp(0) }, B = { x: Xp(a), y: Yp(0) }, P2 = { x: Xp(0), y: Yp(b) }, D = { x: Xp(Dx), y: Yp(Dy) };
  const c2 = x * x + d * d;
  if (hint) A.el('polygon', { points: [A0.x, A0.y, B.x, B.y, P2.x, P2.y].join(' '), fill: C.blue, 'fill-opacity': .14, class: 'fade' }, A.svg);
  A.el('polygon', { points: [A0.x, A0.y, B.x, B.y, P2.x, P2.y].join(' '), fill: 'none', stroke: C.text, 'stroke-width': 2.5 }, A.svg);
  A.el('polygon', { points: [B.x, B.y, P2.x, P2.y, D.x, D.y].join(' '), fill: 'none', stroke: C.text, 'stroke-width': 2.5 }, A.svg);
  A.el('path', { d: 'M' + (A0.x + 12) + ' ' + A0.y + 'V' + (A0.y - 12) + 'H' + A0.x, stroke: C.text, 'stroke-width': 2, fill: 'none' }, A.svg);
  const l1 = Math.hypot(B.x - P2.x, B.y - P2.y) || 1, l2 = Math.hypot(D.x - P2.x, D.y - P2.y) || 1;
  const u1 = { x: (B.x - P2.x) / l1, y: (B.y - P2.y) / l1 }, u2 = { x: (D.x - P2.x) / l2, y: (D.y - P2.y) / l2 }, m = 12;
  A.el('path', { d: 'M' + (P2.x + u1.x * m) + ' ' + (P2.y + u1.y * m) + 'L' + (P2.x + (u1.x + u2.x) * m) + ' ' + (P2.y + (u1.y + u2.y) * m) + 'L' + (P2.x + u2.x * m) + ' ' + (P2.y + u2.y * m), stroke: C.text, 'stroke-width': 2, fill: 'none' }, A.svg);
  sideLabel(A, A0, B, P2, String(a), C.blue, 20);
  sideLabel(A, A0, P2, B, String(b), C.gold, 20);
  sideLabel(A, P2, D, B, String(d), C.gold, 20);
  sideLabel(A, B, P2, D, 'x', C.blue, 22);
  sideLabel(A, B, D, P2, done(V) ? (it.root ? '√' + c2 : String(it.c)) : 'y', done(V) ? C.green : C.yellow, 24);
  const col = done(V) ? C.green : C.muted;
  if (hint) A.mtx(A.svg, 110, 60, 'x² = ' + a * a + ' + ' + b * b, { 'font-size': 17, fill: col, 'text-anchor': 'start', class: 'fade' });
  if (done(V)) {
    A.mtx(A.svg, 110, 90, 'x = ' + x, { 'font-size': 17, fill: C.green, 'text-anchor': 'start', class: 'fade' });
    A.mtx(A.svg, 110, 120, 'y² = ' + x * x + ' + ' + d * d, { 'font-size': 17, fill: C.green, 'text-anchor': 'start', class: 'fade' });
    A.mtx(A.svg, 110, 150, 'y = √' + c2 + (it.root ? '' : ' = ' + it.c), { 'font-size': 17, fill: C.green, 'text-anchor': 'start', class: 'fade' });
  }
}
const T_HYP = {
  id: 'hyp', code: 'SR3', name: 'Hypotenuse', sec: 3, kind: 'slots',
  q: it => it.root ? 'Leave it as a root' : it.form === 'rect' ? 'Diagonal' : it.form === 'grid' ? 'Distance' : it.form === 'two' ? 'Second hypotenuse' : 'Hypotenuse',
  gen: MODEL.genHyp, typeOf: it => it.form || (it.root ? 'root' : 'whole'),
  prompt: it => it.form ? '' : pad('<i>a</i> = ' + it.a + ', <i>b</i> = ' + it.b),
  slots: it => [it.form === 'two' ? 'y =' : 'c ='].concat(it.root ? [{ h: '√' }, { k: 'v', label: 'number under the root', wide: true }] : [{ k: 'v', label: 'answer', wide: true }]),
  check: MODEL.checkHyp, answer: it => ({ v: Q.q(it.root ? (it.form === 'two' ? it.x * it.x + it.d * it.d : it.a * it.a + it.b * it.b) : it.c) }),
  draw(A, it, V) {
    if (it.form === 'rect') { drawHypRect(A, it, V); return; }
    if (it.form === 'grid') { drawHypGrid(A, it, V); return; }
    if (it.form === 'two') { drawHypTwo(A, it, V); return; }
    const hint = V.phase !== 'ask', c2 = it.a * it.a + it.b * it.b;
    const ans = done(V) ? (it.root ? '√' + c2 : String(it.c)) : 'c';
    triSquares(A, it.a, it.b, V, { la: hint ? String(it.a * it.a) : '', lb: hint ? String(it.b * it.b) : '', lc: hint ? (done(V) ? String(c2) : '?') : '', lcCol: done(V) ? C.green : C.yellow, sa: String(it.a), sb: String(it.b), sc: it.root ? 'c' : ans });
    if (hint) A.mtx(A.svg, 112, 34, it.a * it.a + ' + ' + it.b * it.b + ' = ' + (done(V) ? c2 : '?'), { 'font-size': 22, fill: C.muted, class: 'fade' });
    if (done(V)) A.mtx(A.svg, 112, 70, 'c = √' + c2 + (it.root ? '' : ' = ' + it.c), { 'font-size': 22, fill: C.green, class: 'fade' });
  }
};
/* Level 3 Leg pictures */
function drawLegRect(A, it, V) {
  const w = it.a, h = it.b, s = Math.min(420 / w, 270 / h), W = w * s, H = h * s, x0 = 320 - W / 2, y0 = 240 - H / 2, hint = V.phase !== 'ask';
  const b2 = it.c * it.c - it.a * it.a;
  const BL = { x: x0, y: y0 + H }, BR = { x: x0 + W, y: y0 + H }, TR = { x: x0 + W, y: y0 }, TL = { x: x0, y: y0 };
  A.el('rect', { x: x0, y: y0, width: W, height: H, fill: 'none', stroke: C.axis, 'stroke-width': 2.5 }, A.svg);
  if (hint) A.el('polygon', { points: [BL.x, BL.y, BR.x, BR.y, TR.x, TR.y].join(' '), fill: C.gold, 'fill-opacity': .14, class: 'fade' }, A.svg);
  A.el('path', { d: 'M' + (x0 + 16) + ' ' + (y0 + H) + 'V' + (y0 + H - 16) + 'H' + x0, stroke: C.text, 'stroke-width': 2, fill: 'none' }, A.svg);
  A.el('line', { x1: BL.x, y1: BL.y, x2: TR.x, y2: TR.y, stroke: C.green, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, A.svg);
  sideLabel(A, BL, BR, TL, String(w), C.blue);
  sideLabel(A, BL, TL, BR, done(V) ? (it.root ? '√' + b2 : String(it.b)) : 'b', done(V) ? C.green : C.yellow, 24);
  sideLabel(A, BL, TR, BR, String(it.c), C.green, 24);
  if (hint) A.mtx(A.svg, 320, 34, it.c * it.c + ' − ' + w * w + ' = ' + (done(V) ? b2 : '?'), { 'font-size': 22, fill: C.muted, class: 'fade' });
  if (done(V)) A.mtx(A.svg, 320, 66, 'b = √' + b2 + (it.root ? '' : ' = ' + it.b), { 'font-size': 22, fill: C.green, class: 'fade' });
}
function drawLegIso(A, it, V) {
  const a = it.a, b = it.b, c = it.c, s = Math.min(430 / (2 * a), 240 / b), W = 2 * a * s, H = b * s, Lx = 320 - W / 2, Rx = 320 + W / 2, By = 320, Ty = By - H, Mx = 320, hint = V.phase !== 'ask', b2 = c * c - a * a;
  const L = { x: Lx, y: By }, R = { x: Rx, y: By }, T = { x: Mx, y: Ty }, M = { x: Mx, y: By };
  A.el('polygon', { points: [L.x, L.y, R.x, R.y, T.x, T.y].join(' '), fill: 'none', stroke: C.text, 'stroke-width': 2.5 }, A.svg);
  A.el('line', { x1: T.x, y1: T.y, x2: M.x, y2: M.y, stroke: C.green, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, A.svg);
  A.el('line', { x1: Lx, x2: Rx, y1: By + 48, y2: By + 48, stroke: C.muted, 'stroke-width': 2 }, A.svg);
  A.el('line', { x1: Lx, x2: Lx, y1: By + 48, y2: By + 56, stroke: C.muted, 'stroke-width': 2 }, A.svg);
  A.el('line', { x1: Rx, x2: Rx, y1: By + 48, y2: By + 56, stroke: C.muted, 'stroke-width': 2 }, A.svg);
  A.mtx(A.svg, Mx, By + 72, String(2 * a), { 'font-size': 22, fill: C.blue });
  sideLabel(A, L, T, R, String(c), C.green, 22);
  sideLabel(A, R, T, L, String(c), C.green, 22);
  if (hint) {
    A.el('line', { x1: Mx - 7, x2: Mx - 7, y1: By - 8, y2: By + 8, stroke: C.yellow, 'stroke-width': 3 }, A.svg);
    A.el('line', { x1: (Lx + Mx) / 2 - 5, x2: (Lx + Mx) / 2 + 5, y1: By + 4, y2: By - 4, stroke: C.yellow, 'stroke-width': 2 }, A.svg);
    A.el('line', { x1: (Rx + Mx) / 2 - 5, x2: (Rx + Mx) / 2 + 5, y1: By + 4, y2: By - 4, stroke: C.yellow, 'stroke-width': 2 }, A.svg);
  }
  if (done(V)) {
    A.mtx(A.svg, (Lx + Mx) / 2, By + 22, String(a), { 'font-size': 20, fill: C.yellow, class: 'fade' });
    A.mtx(A.svg, (Rx + Mx) / 2, By + 22, String(a), { 'font-size': 20, fill: C.yellow, class: 'fade' });
    A.mtx(A.svg, 110, 40, 'h² = ' + c * c + ' − ' + a * a, { 'font-size': 18, fill: C.green, 'text-anchor': 'start', class: 'fade' });
    A.mtx(A.svg, 110, 70, 'h = √' + b2 + (it.root ? '' : ' = ' + it.b), { 'font-size': 18, fill: C.green, 'text-anchor': 'start', class: 'fade' });
  }
}
function drawLegTwo(A, it, V) {
  const a = it.a, h = it.h, r = it.c, b = it.b, hint = V.phase !== 'ask', b2 = r * r - h * h;
  const W = a + b, s = Math.min(480 / W, 230 / h), ox = 370 - W * s / 2, oy = 270 + h * s / 2;
  const Xp = v => ox + (v + a) * s, Yp = v => oy - v * s;
  const L = { x: Xp(-a), y: Yp(0) }, F = { x: Xp(0), y: Yp(0) }, R = { x: Xp(b), y: Yp(0) }, T = { x: Xp(0), y: Yp(h) };
  A.el('line', { x1: L.x - 10, x2: R.x + 10, y1: F.y, y2: F.y, stroke: C.axis, 'stroke-width': 2 }, A.svg);
  A.el('polygon', { points: [L.x, L.y, F.x, F.y, T.x, T.y].join(' '), fill: 'none', stroke: C.text, 'stroke-width': 2.5 }, A.svg);
  A.el('polygon', { points: [F.x, F.y, R.x, R.y, T.x, T.y].join(' '), fill: 'none', stroke: C.text, 'stroke-width': 2.5 }, A.svg);
  A.el('line', { x1: T.x, y1: T.y, x2: F.x, y2: F.y, stroke: C.green, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, A.svg);
  A.el('path', { d: 'M' + (F.x + 12) + ' ' + F.y + 'V' + (F.y - 12) + 'H' + F.x, stroke: C.text, 'stroke-width': 2, fill: 'none' }, A.svg);
  boxedLabel(A, F.x + 18, (T.y + F.y) / 2, 'h', C.green, 18);
  sideLabel(A, L, F, T, String(a), C.blue, 20);
  sideLabel(A, L, T, F, String(it.p), C.green, 20);
  sideLabel(A, R, T, F, String(r), C.green, 20);
  sideLabel(A, F, R, T, done(V) ? (it.root ? '√' + b2 : String(b)) : 'b', done(V) ? C.green : C.yellow, 22);
  const col = done(V) ? C.green : C.muted;
  if (hint) A.mtx(A.svg, 110, 50, 'h² = ' + it.p * it.p + ' − ' + a * a, { 'font-size': 17, fill: col, 'text-anchor': 'start', class: 'fade' });
  if (done(V)) {
    A.mtx(A.svg, 110, 80, 'h = ' + h, { 'font-size': 17, fill: C.green, 'text-anchor': 'start', class: 'fade' });
    A.mtx(A.svg, 110, 110, 'b² = ' + r * r + ' − ' + h * h, { 'font-size': 17, fill: C.green, 'text-anchor': 'start', class: 'fade' });
    A.mtx(A.svg, 110, 140, 'b = √' + b2 + (it.root ? '' : ' = ' + b), { 'font-size': 17, fill: C.green, 'text-anchor': 'start', class: 'fade' });
  }
}
const T_LEG = {
  id: 'leg', code: 'SR3', name: 'Leg', sec: 3, kind: 'slots',
  q: it => it.root ? 'Leave it as a root' : it.form === 'rect' ? 'Side' : it.form === 'iso' ? 'Height' : it.form === 'two' ? 'Missing leg' : 'Leg',
  gen: MODEL.genLeg, typeOf: it => it.form || (it.root ? 'root' : 'whole'),
  prompt: it => it.form ? '' : pad('<i>c</i> = ' + it.c + ', <i>a</i> = ' + it.a),
  slots: it => [it.form === 'iso' ? 'h =' : 'b ='].concat(it.root ? [{ h: '√' }, { k: 'v', label: 'number under the root', wide: true }] : [{ k: 'v', label: 'answer', wide: true }]),
  check: MODEL.checkLeg,
  answer: it => { const A = it.form === 'two' ? it.h : it.a; return { v: Q.q(it.root ? it.c * it.c - A * A : it.b) }; },
  draw(A, it, V) {
    if (it.form === 'rect') { drawLegRect(A, it, V); return; }
    if (it.form === 'iso') { drawLegIso(A, it, V); return; }
    if (it.form === 'two') { drawLegTwo(A, it, V); return; }
    const hint = V.phase !== 'ask', b2 = it.c * it.c - it.a * it.a;
    const ans = done(V) ? (it.root ? '√' + b2 : String(it.b)) : 'b';
    triSquares(A, it.a, it.b, V, { la: hint ? String(it.a * it.a) : '', lb: hint ? (done(V) ? String(b2) : '?') : '', lc: hint ? String(it.c * it.c) : '', sa: String(it.a), sb: it.root ? 'b' : ans, sc: String(it.c) });
    if (hint) A.mtx(A.svg, 112, 34, it.c * it.c + ' − ' + it.a * it.a + ' = ' + (done(V) ? b2 : '?'), { 'font-size': 22, fill: C.muted, class: 'fade' });
    if (done(V)) A.mtx(A.svg, 112, 70, 'b = √' + b2 + (it.root ? '' : ' = ' + it.b), { 'font-size': 22, fill: C.green, class: 'fade' });
  }
};

/* SR4 roots of fractions and decimals: the shaded square, or Level 3 rows of working */
const fdParts = it => {
  if (it.form === 'unred') return [{ rt: [{ n: it.k * it.p * it.p, d: it.k * it.q * it.q }] }];
  if (it.form === 'mixed') return [{ rt: [{ w: it.w, n: it.n, d: it.d }] }];
  if (it.form === 'dec') return [{ rt: [{ s: String(it.d) }] }];
  if (it.kind === 'frac') return [{ s: String(it.j) }, { rt: [{ n: it.p * it.p, d: it.q * it.q }] }];
  return [{ s: String(it.j) }, { rt: [{ s: String(it.d) }] }];
};
const fdDecFrac = it => { const s = String(it.d), dp = (s.split('.')[1] || '').length, den = dp >= 4 ? 10000 : 100; return { n: Math.round(parseFloat(s) * den), d: den === 10000 ? '10 000' : den }; };
const fdResult = it => {
  const v = Q.of(it.v);
  if (it.form === 'dec') return [{ s: '=' }, { s: String(+(Q.val(v).toFixed(4))) }];
  return v.d === 1 ? [{ s: '=' }, { s: String(v.n) }] : [{ s: '=' }, { n: v.n, d: v.d }];
};
function drawFD3(A, it, V) {
  row(A, 320, 105, fdParts(it), 40);
  if (V.phase === 'ask') return;
  let hint;
  if (it.form === 'unred') hint = [{ rt: [{ n: it.p * it.p, d: it.q * it.q }] }];
  else if (it.form === 'mixed') hint = [{ rt: [{ n: it.p * it.p, d: it.q * it.q }] }];
  else if (it.form === 'dec') { const f = fdDecFrac(it); hint = [{ rt: [{ n: f.n, d: f.d }] }]; }
  else hint = [{ s: String(it.j) }, { s: '·' }, it.kind === 'frac' ? { n: it.p, d: it.q, col: C.gold } : { s: String(Q.val(it.r)), col: C.gold }];
  row(A, 320, 210, hint, 34, 'fade');
  if (done(V)) row(A, 320, 320, fdResult(it).map(p => Object.assign({ col: C.green }, p)), 38, 'fade');
}
const T_FD = {
  id: 'fd', code: 'SR4', name: 'Fractions & decimals', sec: 4, q: 'Evaluate', kind: 'slots',
  gen: MODEL.genFD,
  prompt: it => pad(it.form ? rowHTML(fdParts(it)) : it.kind === 'frac' ? '√' + fracHTML(it.p * it.p, it.q * it.q) : rt(String(it.d))),
  slots: valSlot, check: MODEL.checkFD,
  answer: it => !it.form ? { v: it.kind === 'frac' ? it.v : String(it.k / 10) } : (it.form === 'dec' || (it.form === 'times' && it.kind === 'dec')) ? { v: String(+(Q.val(it.v).toFixed(6))) } : { v: it.v },
  draw(A, it, V) {
    if (it.form) { drawFD3(A, it, V); return; }
    const k = it.kind === 'frac' ? it.p : it.k, u = it.kind === 'frac' ? it.q : 10, cells = Math.max(k, u);
    const g = tileSquare(A, cells, k, u, V, { grid: V.phase !== 'ask', dx: -60 });
    const area = it.kind === 'frac' ? (it.p * it.p) + '/' + (it.q * it.q) : String(it.d);
    if (k * g.cs > 70) A.mtx(A.svg, g.x0 + k * g.cs / 2, g.y0 + g.S - k * g.cs / 2, area, { 'font-size': Math.min(30, 8 + k * g.cs / 5), fill: C.text });
    else { A.mtx(A.svg, g.x0 + k * g.cs + 40, g.y0 + g.S - k * g.cs - 30, area, { 'font-size': 22, fill: C.blue, 'text-anchor': 'start' }); A.el('path', { d: 'M' + (g.x0 + k * g.cs + 36) + ' ' + (g.y0 + g.S - k * g.cs - 24) + 'L' + (g.x0 + k * g.cs / 2 + 4) + ' ' + (g.y0 + g.S - k * g.cs / 2 - 4), stroke: C.blue, 'stroke-width': 1.5 }, A.svg); }
    A.mtx(A.svg, g.x0 + u * g.cs / 2, g.y0 + g.S - u * g.cs - 16, '1', { 'font-size': 20, fill: C.muted });
    const side = done(V) ? (it.kind === 'frac' ? it.p + '/' + it.q : String(it.k / 10)) : '?';
    A.mtx(A.svg, g.x0 + k * g.cs / 2, g.y0 + g.S + 30, side, { 'font-size': 28, fill: done(V) ? C.green : C.yellow, class: done(V) ? 'pop' : null });
    if (V.phase !== 'ask') A.mtx(A.svg, 560, 260, k + ' of ' + u + ' per side', { 'font-size': 20, fill: C.muted, class: 'fade' });
  }
};

const PAGE = {
  key: 'math9-square-roots-trainer-v1', course: 'Math 9 · Number', title: 'Square Roots',
  levels: 3,
  notes: '../notes/square-roots/math9-square-roots-notes-answers-v1.html',
  tabs: [T_PERF, T_BETWEEN, T_EST, T_RAT, T_HYP, T_LEG, T_FD]
};
/* ---------- worked answers: every step written out ---------- */
const WORKED = (() => {
  // A root drawn to the height of what is under it (the text √ sits badly in the math font).
  const rt = x => '<span class="rad"><svg viewBox="0 0 12 20" preserveAspectRatio="none" aria-label="square root of"><path d="M0 12L3 11L6 19L12 0"/></svg><span>' + x + '</span></span>';
  const m = v => String(v).replace(/-/g, '−');
  const fr = (n, d) => fracHTML(n, d);
  const sq = x => x + '<sup>2</sup>';
  const isq = n => Math.round(Math.sqrt(n));
  const note = t => '<small>' + t + '</small>';
  const dec = v => String(+v.toFixed(4));
  const qv = v => { v = Q.of(v); return v.d === 1 ? m(v.n) : (v.n < 0 ? '−' : '') + fr(Math.abs(v.n), v.d); };
  const times = (k, v) => k + ' · ' + k + ' = ' + v;
  const around = n => { const lo = Math.floor(Math.sqrt(n)); return [sq(lo) + ' = ' + lo * lo + ' and ' + sq(lo + 1) + ' = ' + (lo + 1) * (lo + 1), lo * lo + ' &lt; ' + n + ' &lt; ' + (lo + 1) * (lo + 1)]; };
  const between = n => { const lo = Math.floor(Math.sqrt(n)); return around(n).concat(lo + ' &lt; ' + rt(n) + ' &lt; ' + (lo + 1)); };
  function perf(it) {
    if (it.form === 'sum' || it.form === 'diff') {
      const op = it.form === 'sum' ? ' + ' : ' − ', t = it.form === 'sum' ? it.A + it.B : it.A - it.B;
      return [rt(it.A + op + it.B), '= ' + rt(t) + note(times(it.v, t)), '= ' + it.v];
    }
    if (it.form === 'expr') {
      const op = ' ' + it.op + ' ';
      return [m(it.k) + rt(it.n) + op + it.j, '= ' + m(it.k) + ' · ' + it.r + op + it.j + note(times(it.r, it.n)), '= ' + m(it.k * it.r) + op + it.j, '= ' + m(it.v)];
    }
    if (it.form === 'two') return [rt(it.n) + ' ' + it.op + ' ' + rt(it.m), '= ' + it.r + ' ' + it.op + ' ' + it.s + note(times(it.r, it.n) + ', ' + times(it.s, it.m)), '= ' + m(it.v)];
    const neg = it.form === 'neg', a = (neg ? '−' : '') + rt(it.n);
    return [a, '= ' + (neg ? '−' : '') + rt(it.k + ' · ' + it.k), '= ' + m(it.v)];
  }
  function betw(it) {
    const f = Math.floor(Math.sqrt(it.n)), c = f + 1, r = rt(it.n);
    if (it.form === 'plus') return between(it.n).concat(it.k + ' + ' + f + ' &lt; ' + it.k + ' + ' + r + ' &lt; ' + it.k + ' + ' + c, it.lo + ' &lt; ' + it.k + ' + ' + r + ' &lt; ' + it.hi);
    if (it.form === 'minus') return between(it.n).concat(it.k + ' − ' + c + ' &lt; ' + it.k + ' − ' + r + ' &lt; ' + it.k + ' − ' + f, it.lo + ' &lt; ' + it.k + ' − ' + r + ' &lt; ' + it.hi);
    if (it.form === 'neg') return between(it.n).concat(m(it.lo) + ' &lt; −' + r + ' &lt; ' + m(it.hi));
    if (it.form === 'inside') return [rt(it.a + ' ' + it.op + ' ' + it.b) + ' = ' + r].concat(between(it.n));
    return between(it.n);
  }
  function est(it) {
    const base = around(it.n), r = rt(it.n);
    if (it.whole) { const a = it.n - it.lo * it.lo, b = it.hi * it.hi - it.n; return base.concat(it.n + ' is ' + a + ' from ' + it.lo * it.lo + ' and ' + b + ' from ' + it.hi * it.hi, r + ' ≈ ' + it.v); }
    const d = oneDec(it.x), steps = between(it.n).concat(d + ' · ' + d + ' = ' + (d * d).toFixed(2) + note('close to ' + it.n), r + ' ≈ ' + d);
    if (!it.form) return steps;
    const e = estShown(it), line = it.form === 'plus' ? [it.k + ' + ' + r, it.k + ' + ' + d] : it.form === 'minus' ? [it.k + ' − ' + r, it.k + ' − ' + d] : ['2' + r, '2 · ' + d];
    return steps.concat(line[0] + ' ≈ ' + line[1], '≈ ' + e);
  }
  function rat(it) {
    const yes = '<strong>Rational</strong>' + note('the decimal ends or repeats'), no = '<strong>Irrational</strong>' + note('the decimal never ends or repeats');
    if (!it.form) {
      if (it.kind === 'int') { if (it.rat) { const k = isq(it.n); return [rt(it.n) + ' = ' + rt(k + ' · ' + k), '= ' + k, yes]; } return between(it.n).concat(it.n + ' is not a perfect square', no); }
      if (it.kind === 'frac') { if (it.rat) { const a = isq(it.a), b = isq(it.b); return [rt(fr(it.a, it.b)), '= ' + fr(rt(it.a), rt(it.b)), '= ' + fr(a, b), yes]; } return [rt(fr(it.a, it.b)), 'Top and bottom are not both perfect squares', no]; }
      if (it.rat) { const k = dec(Math.sqrt(it.d)); return [k + ' · ' + k + ' = ' + it.d, rt(it.d) + ' = ' + k, yes]; }
      return [rt(it.d), it.d + ' is not a perfect square', no];
    }
    if (it.form === 'unred') {
      const g = Q.gcd(it.a, it.b), p = it.a / g, q = it.b / g, top = [rt(fr(it.a, it.b)), '= ' + rt(fr(it.a + ' ÷ ' + g, it.b + ' ÷ ' + g)), '= ' + rt(fr(p, q))];
      return it.rat ? top.concat('= ' + fr(isq(p), isq(q)), yes) : top.concat('Not both perfect squares', no);
    }
    if (it.form === 'inside') { const t = it.op === '+' ? it.a + it.b : it.a - it.b, s = [rt(it.a + ' ' + it.op + ' ' + it.b), '= ' + rt(t)]; return it.rat ? s.concat('= ' + isq(t), yes) : s.concat(t + ' is not a perfect square', no); }
    if (it.form === 'plus') { const a = it.k + ' ' + it.op + ' ' + rt(it.n); if (!it.rat) return [a, it.n + ' is not a perfect square', no]; const r = isq(it.n); return [a, '= ' + it.k + ' ' + it.op + ' ' + r, '= ' + m(it.op === '+' ? it.k + r : it.k - r), yes]; }
    if (it.rat) { const k = dec(Math.sqrt(it.d)); return [k + ' · ' + k + ' = ' + it.d, rt(it.d) + ' = ' + k, yes]; }
    return [rt(it.d), it.d + ' is not a perfect square', no];
  }
  // The last line of a Pythagorean answer: left as a root, or the root taken.
  const finish = (k, c2, c, root) => { const v = '<i>' + k + '</i>'; return root ? [v + ' = ' + rt(c2)] : [v + ' = ' + rt(c2), v + ' = ' + c]; };
  const it_ = v => '<i>' + v + '</i>';
  const add = (k, a, b, v = it_(k)) => [sq(v) + ' = ' + sq(a) + ' + ' + sq(b), sq(v) + ' = ' + a * a + ' + ' + b * b, sq(v) + ' = ' + (a * a + b * b)];
  const take = (k, c, a, v = it_(k)) => [sq(v) + ' = ' + sq(c) + ' − ' + sq(a), sq(v) + ' = ' + c * c + ' − ' + a * a, sq(v) + ' = ' + (c * c - a * a)];
  function hyp(it) {
    if (it.form === 'two') return add('x', it.a, it.b).concat('<i>x</i> = ' + it.x, add('y', it.x, it.d), finish('y', it.x * it.x + it.d * it.d, it.c, it.root));
    const pre = it.form === 'grid' ? ['Across: ' + it.a + ', up or down: ' + it.b] : [];
    return pre.concat(add('c', it.a, it.b), finish('c', it.a * it.a + it.b * it.b, it.c, it.root));
  }
  function leg(it) {
    if (it.form === 'two') return take('h', it.p, it.a).concat('<i>h</i> = ' + it.h, take('b', it.c, it.h), finish('b', it.c * it.c - it.h * it.h, it.b, it.root));
    const v = it.form === 'iso' ? 'h' : 'b', pre = it.form === 'iso' ? ['Half the base: ' + it.base + ' ÷ 2 = ' + it.a] : [];
    return pre.concat(take(v, it.c, it.a), finish(v, it.c * it.c - it.a * it.a, it.b, it.root));
  }
  function fd(it) {
    if (it.form === 'unred') { const a = it.k * it.p * it.p, b = it.k * it.q * it.q; return [rt(fr(a, b)), '= ' + rt(fr(a + ' ÷ ' + it.k, b + ' ÷ ' + it.k)), '= ' + rt(fr(it.p * it.p, it.q * it.q)), '= ' + fr(rt(it.p * it.p), rt(it.q * it.q)), '= ' + qv(it.v)]; }
    if (it.form === 'mixed') { const a = it.p * it.p; return [rt(it.w + ' ' + fr(it.n, it.d)), '= ' + rt(fr(it.w + ' · ' + it.d + ' + ' + it.n, it.d)), '= ' + rt(fr(a, it.d)), '= ' + fr(rt(a), rt(it.d)), '= ' + qv(it.v)]; }
    if (it.form === 'dec') { const f = fdDecFrac(it), b = isq(parseFloat(String(f.d).replace(/ /g, ''))); return [rt(it.d), '= ' + rt(fr(f.n, f.d)), '= ' + fr(rt(f.n), rt(f.d)), '= ' + fr(isq(f.n), b), '= ' + dec(Q.val(it.v))]; }
    if (it.form === 'times') {
      if (it.kind === 'frac') { const a = it.p * it.p, b = it.q * it.q; return [it.j + rt(fr(a, b)), '= ' + it.j + ' · ' + fr(rt(a), rt(b)), '= ' + it.j + ' · ' + fr(it.p, it.q), '= ' + fr(it.j + ' · ' + it.p, it.q), '= ' + qv(it.v)]; }
      const r = dec(Q.val(it.r)); return [it.j + rt(it.d), '= ' + it.j + ' · ' + r + note(r + ' · ' + r + ' = ' + it.d), '= ' + dec(Q.val(it.v))];
    }
    if (it.kind === 'frac') { const a = it.p * it.p, b = it.q * it.q; return [rt(fr(a, b)), '= ' + fr(rt(a), rt(b)), '= ' + qv(it.v)]; }
    return [rt(it.d), '= ' + rt(fr(it.k * it.k, 100)), '= ' + fr(it.k, 10), '= ' + it.k / 10];
  }
  return { perf, between: betw, est, rat, hyp, leg, fd };
})();
PAGE.tabs.forEach(t => { t.worked = WORKED[t.id]; });

/* ---------- manipulatives: the worked answer built from tiles ---------- */
const MANIP = (() => {
  const isq = n => Math.floor(Math.sqrt(n) + 1e-9);
  const group = (A, i) => A.el('g', { class: 'fade', style: 'animation-delay:' + i * .6 + 's' }, A.svg);
  const text = (A, g, x, y, s, col, fs) => A.tx(g, x, y, s, { 'font-size': fs || 22, fill: col || A.C.text });
  /* n unit tiles packed as a square: the full square first, the leftovers wrapped round it.
     parts = [[count, colour], ...] colours the tiles in filling order. Returns the width used. */
  function tiles(A, g, x, y, size, parts, u) {
    const n = parts.reduce((a, p) => a + p[0], 0), f = isq(n), gap = u > 5 ? 1 : u > 2.5 ? .4 : 0;
    const cell = i => i < f * f ? [i % f, f - 1 - Math.floor(i / f)] : i - f * f < f ? [f, f - 1 - (i - f * f)] : [f - (i - f * f - f), -1];
    let i = 0;
    parts.forEach(([count, col]) => { for (let k = 0; k < count; k++, i++) { const [cx, cy] = cell(i); A.el('rect', { x: x + cx * u + gap / 2, y: y + (size - f + cy) * u + gap / 2, width: u - gap, height: u - gap, fill: col }, g); } });
  }
  const across = n => { const f = isq(n); return f * f === n ? f : f + 1; };
  const outline = (A, g, x, y, w, col) => A.el('rect', { x, y, width: w, height: w, fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g);
  /* One square, with its side length; a leftover strip shows a number that is not a perfect square. */
  function square(A, n, col) {
    const f = isq(n), exact = f * f === n, s = across(n), u = Math.min(26, 290 / s), w = s * u, x = 320 - w / 2, y = 205 - w / 2;
    const g = group(A, 0); tiles(A, g, x, y, s, [[f * f, col || A.C.blue]], u);
    text(A, g, x - 24, y + w - f * u / 2, String(f), A.C.green, 26); text(A, g, x + f * u / 2, y + w + 24, String(f), A.C.green, 26);
    text(A, g, 320, 24, exact ? n + ' tiles make a ' + f + ' by ' + f + ' square' : f * f + ' tiles make a ' + f + ' by ' + f + ' square', A.C.text, 20);
    if (!exact) {
      const h = group(A, 1); tiles(A, h, x, y, s, [[f * f, 'transparent'], [n - f * f, A.C.yellow]], u); outline(A, h, x, y, w, A.C.muted);
      text(A, h, 320, 400, (n - f * f) + ' left over: not enough for ' + s + ' by ' + s + ' (' + s * s + ')', A.C.yellow, 20);
    }
  }
  /* Two squares of tiles joined (op '+') or one taken from another (op '−'), rebuilt as one square. */
  function squares(A, g0, a2, b2, op, top, height, step) {
    const plus = op === '+', first = a2, res = plus ? a2 + b2 : a2 - b2;
    const sides = [across(first), across(b2), across(res)], u = Math.min(18, (height - 62) / Math.max(...sides), 500 / (sides[0] + sides[1] + sides[2]));
    const widths = sides.map(s => s * u), pad = (640 - widths[0] - widths[1] - widths[2]) / 4;
    const xs = [pad, 2 * pad + widths[0], 3 * pad + widths[0] + widths[1]], base = top + height - 34;
    const one = (i, k, n, parts, col, label) => { const g = group(A, step + k); tiles(A, g, xs[i], base - widths[i], sides[i], parts, u); text(A, g, xs[i] + widths[i] / 2, base + 18, label, col, 18); return g; };
    one(0, 0, first, [[first, A.C.blue]], A.C.blue, first + ' tiles');
    const g1 = one(1, 1, b2, [[b2, plus ? A.C.yellow : A.C.red]], plus ? A.C.yellow : A.C.red, b2 + ' tiles');
    text(A, g1, xs[1] - pad / 2, base - Math.max(widths[0], widths[1]) / 2, plus ? '+' : '−', A.C.text, 28);
    const g2 = one(2, 2, res, plus ? [[a2, A.C.blue], [b2, A.C.yellow]] : [[res, A.C.blue]], A.C.green, res + ' tiles');
    text(A, g2, xs[2] - pad / 2, base - Math.max(widths[1], widths[2]) / 2, '=', A.C.text, 28);
    const f = isq(res), exact = f * f === res;
    if (!exact) outline(A, g2, xs[2], base - widths[2], widths[2], A.C.muted);
    text(A, g2, xs[2] + widths[2] / 2, base - widths[2] - 16, exact ? f + ' by ' + f : 'side √' + res, A.C.green, 20);
  }
  const heading = (A, s, y) => text(A, group(A, 0), 320, y || 24, s, A.C.muted, 18);
  /* Rods of unit lengths on one line: parts = [[length, colour, label]]; a negative length goes back. */
  function rods(A, parts, total, y, step) {
    let at = 0, lo = 0, hi = 0; parts.forEach(p => { at += p[0]; lo = Math.min(lo, at); hi = Math.max(hi, at); });
    const u = Math.min(34, 560 / (hi - lo || 1)), X = v => 320 + (v - (lo + hi) / 2) * u;
    at = 0;
    parts.forEach(([len, col, label], i) => {
      const g = group(A, step + i), x = X(Math.min(at, at + len)), yy = y + i * 54;
      for (let k = 0; k < Math.floor(Math.abs(len) + 1e-9); k++) A.el('rect', { x: x + k * u + .5, y: yy, width: Math.max(.8, u - 1), height: 24, fill: col }, g);
      const rest = Math.abs(len) % 1; if (rest > 1e-9) A.el('rect', { x: x + Math.floor(Math.abs(len)) * u, y: yy, width: rest * u, height: 24, fill: col }, g);
      text(A, g, x + Math.abs(len) * u / 2, yy + 38, label, col, 17); at += len;
    });
    const g = group(A, step + parts.length), yy = y + parts.length * 54 + 12;
    A.el('line', { x1: X(lo) - 8, x2: X(hi) + 8, y1: yy, y2: yy, stroke: A.C.axis, 'stroke-width': 2 }, g);
    [0, at].forEach(v => { A.el('line', { x1: X(v), x2: X(v), y1: yy - 8, y2: yy + 8, stroke: A.C.axis, 'stroke-width': 2 }, g); });
    text(A, g, X(0), yy + 24, '0', A.C.muted, 18); text(A, g, X(at), yy + 24, total, A.C.green, 24);
  }
  /* The square of a fraction: p by p small squares shaded, where q of them make one whole. */
  function fracSquare(A, p, q, title) {
    const m = Math.max(p, q), s = 270, u = s / m, x = 320 - s / 2, y = 62, g = group(A, 0);
    heading(A, title || 'The big outlined square is 1 whole');
    for (let k = 0; k <= m; k++) if (u > 4) { A.el('line', { x1: x + k * u, x2: x + k * u, y1: y, y2: y + s, stroke: A.C.edge }, g); A.el('line', { x1: x, x2: x + s, y1: y + k * u, y2: y + k * u, stroke: A.C.edge }, g); }
    const h = group(A, 1); A.el('rect', { x, y: y + s - p * u, width: p * u, height: p * u, fill: A.C.blue, 'fill-opacity': .7, stroke: A.C.blue }, h);
    A.el('rect', { x, y: y + s - q * u, width: q * u, height: q * u, fill: 'none', stroke: A.C.text, 'stroke-width': 3 }, g);
    const k = group(A, 2);
    A.el('line', { x1: x, x2: x + p * u, y1: y + s + 10, y2: y + s + 10, stroke: A.C.green, 'stroke-width': 4 }, k);
    text(A, k, 320, y + s + 32, 'side: ' + p + ' of ' + q + ' equal parts = ' + p + '/' + q, A.C.green, 20);
    text(A, k, 320, y + s + 58, 'area: ' + p * p + ' of ' + q * q + ' small squares', A.C.blue, 18);
  }
  function perf(A, it) {
    if (it.form === 'sum' || it.form === 'diff') { heading(A, it.form === 'sum' ? 'Join the tiles, then make one square' : 'Take tiles away, then make one square'); return squares(A, null, it.A, it.B, it.form === 'sum' ? '+' : '−', 60, 300, 0); }
    if (it.form === 'two') { heading(A, 'Each root is the side of a square'); return rods(A, [[it.r, A.C.blue, 'side of ' + it.n + ' tiles: ' + it.r], [it.op === '+' ? it.s : -it.s, it.op === '+' ? A.C.yellow : A.C.red, 'side of ' + it.m + ' tiles: ' + it.s]], String(it.v).replace('-', '−'), 110, 0); }
    if (it.form === 'expr') {
      const n = Math.abs(it.k), j = it.op === '+' ? it.j : -it.j;
      heading(A, n + ' copies of the side of ' + it.n + ' tiles (' + it.r + ')' + (it.k < 0 ? ', going back' : ''));
      const parts = []; parts.push([it.k * it.r, it.k < 0 ? A.C.red : A.C.blue, n + ' · ' + it.r + ' = ' + n * it.r]); parts.push([j, j < 0 ? A.C.red : A.C.yellow, (j < 0 ? 'take away ' : 'add ') + it.j]);
      return rods(A, parts, String(it.v).replace('-', '−'), 110, 0);
    }
    square(A, it.n, it.form === 'neg' ? A.C.red : A.C.blue);
  }
  const between = (A, it) => square(A, it.n);
  const est = (A, it) => square(A, it.n);
  function rat(A, it) {
    const whole = n => Number.isInteger(Math.sqrt(n));
    if (it.form === 'unred') { const g = Q.gcd(it.a, it.b), p = it.a / g, q = it.b / g; if (it.rat) return fracSquare(A, isq(p), isq(q)); heading(A, 'Reduced: ' + p + ' tiles over ' + q + ' tiles'); return squares2(A, p, q); }
    if (it.form === 'inside') return square(A, it.op === '+' ? it.a + it.b : it.a - it.b);
    if (it.form === 'plus') return square(A, it.n);
    if (it.kind === 'int') return square(A, it.n);
    if (it.kind === 'frac') { if (it.rat) return fracSquare(A, isq(it.a), isq(it.b)); heading(A, 'Top and bottom, as tiles'); return squares2(A, it.a, it.b); }
    const h = Math.round(it.d * 10000);
    if (it.rat) return fracSquare(A, Math.round(Math.sqrt(it.d) * 100), 100);
    if (whole(h)) return fracSquare(A, isq(h), 100);
    heading(A, it.d + ' of 1 whole does not make a neat square');
    const g = group(A, 0), s = 270; A.el('rect', { x: 185, y: 60, width: s, height: s, fill: 'none', stroke: A.C.text, 'stroke-width': 3 }, g);
    const w = Math.sqrt(it.d) * s; if (w <= 330) A.el('rect', { x: 185, y: 60 + s - w, width: w, height: w, fill: A.C.yellow, 'fill-opacity': .6 }, group(A, 1));
    text(A, group(A, 2), 320, 380, 'side √' + it.d + ' never ends', A.C.yellow, 20);
  }
  function squares2(A, p, q) {
    [[p, 175, 'top'], [q, 465, 'bottom']].forEach(([n, cx, name], i) => {
      const f = isq(n), s = across(n), u = Math.min(24, 220 / s), w = s * u, g = group(A, i);
      tiles(A, g, cx - w / 2, 200 - w / 2, s, [[f * f, A.C.blue], [n - f * f, A.C.yellow]], u); if (f * f !== n) outline(A, g, cx - w / 2, 200 - w / 2, w, A.C.muted);
      text(A, g, cx, 360, name + ': ' + n + (f * f === n ? ' makes a square' : ' leaves ' + (n - f * f) + ' over'), f * f === n ? A.C.blue : A.C.yellow, 18);
    });
  }
  function pythag(A, rows) {
    heading(A, 'Each side has a square of tiles on it');
    const h = rows.length > 1 ? 180 : 300;
    rows.forEach((r, i) => { const y = rows.length > 1 ? 42 + i * 188 : 60; squares(A, null, r[0], r[1], r[2], y, h, i * 3); });
  }
  const hyp = (A, it) => pythag(A, it.form === 'two' ? [[it.a * it.a, it.b * it.b, '+'], [Math.round(it.x * it.x), it.d * it.d, '+']] : [[it.a * it.a, it.b * it.b, '+']]);
  const leg = (A, it) => pythag(A, it.form === 'two' ? [[it.p * it.p, it.a * it.a, '−'], [it.c * it.c, Math.round(it.h * it.h), '−']] : [[it.c * it.c, it.a * it.a, '−']]);
  function fd(A, it) {
    if (it.form === 'times') {
      const r = Q.val(it.r), each = it.kind === 'frac' ? it.p + '/' + it.q : String(+r.toFixed(4)), total = String(+Q.val(it.v).toFixed(4));
      heading(A, it.j + ' copies of ' + each);
      return rods(A, [[it.j * r, A.C.blue, it.j + ' · ' + each + ' = ' + total]], total, 150, 0);
    }
    if (it.form === 'dec') { const f = fdDecFrac(it), a = isq(f.n), b = isq(parseFloat(String(f.d).replace(/ /g, ''))); return fracSquare(A, a, b); }
    if (it.kind === 'dec' && !it.form) return fracSquare(A, it.k, 10);
    fracSquare(A, it.p, it.q);
  }
  return { perf, between, est, rat, hyp, leg, fd };
})();
PAGE.tabs.forEach(t => { t.manip = (A, it, V) => { A.C = C; MANIP[t.id](A, it, V); }; });

DRILL.boot(PAGE);
