
/* ===================== PAGE: pictures and tabs ===================== */
const { C, fracHTML } = DRILL;
const done = V => V.phase === 'right' || V.phase === 'show';
const F = MODEL.ans1;
const lab = (A, x, y, s, col, a) => A.mtx(A.svg, x, y, s, Object.assign({ 'font-size': 20, fill: col || C.text }, a || {}));
const poly = (A, pts, a) => A.el('polygon', Object.assign({ points: pts.map(p => p.join(',')).join(' '), 'stroke-linejoin': 'round' }, a), A.svg);
// A triangle from its three sides: A at origin, B along the x-axis, C above.
function triPts(ab, bc, ca) { const x = (ab * ab + ca * ca - bc * bc) / (2 * ab), y = Math.sqrt(Math.max(.01, ca * ca - x * x)); return [[0, 0], [ab, 0], [x, y]]; }
function triFromAngles(ab, A1, B1) { const a = A1 * Math.PI / 180, b = B1 * Math.PI / 180, ca = ab * Math.sin(b) / Math.sin(a + b); return [[0, 0], [ab, 0], [ca * Math.cos(a), ca * Math.sin(a)]]; }
// Draw a triangle (math coords) at x0, y0 (bottom-left) with scale s. Returns screen points.
function drawTri(A, pts, x0, y0, s, cols, labels, names) {
  const P = pts.map(p => [x0 + p[0] * s, y0 - p[1] * s]);
  poly(A, P, { fill: C.blue, 'fill-opacity': .08, stroke: 'none' });
  [[0, 1], [1, 2], [2, 0]].forEach(([i, j], k) => {
    A.el('line', { x1: P[i][0], y1: P[i][1], x2: P[j][0], y2: P[j][1], stroke: cols[k], 'stroke-width': 3.5, 'stroke-linecap': 'round' }, A.svg);
    if (labels && labels[k] != null) {
      const m = [(P[i][0] + P[j][0]) / 2, (P[i][1] + P[j][1]) / 2], cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
      const dx = m[0] - cx, dy = m[1] - cy, d = Math.hypot(dx, dy) || 1;
      lab(A, m[0] + dx / d * 20, m[1] + dy / d * 20, labels[k], cols[k], { 'font-size': 19 });
    }
  });
  if (names) names.forEach((n, i) => { const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3, dx = P[i][0] - cx, dy = P[i][1] - cy, d = Math.hypot(dx, dy) || 1; lab(A, P[i][0] + dx / d * 18, P[i][1] + dy / d * 18, n, C.muted, { 'font-size': 17, 'font-style': 'italic' }); });
  return P;
}
function angleArc(A, P, i, lab_, col) {
  const V = P[i], a = P[(i + 1) % 3], b = P[(i + 2) % 3], a1 = Math.atan2(a[1] - V[1], a[0] - V[0]), a2 = Math.atan2(b[1] - V[1], b[0] - V[0]);
  let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const r = 24, s = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)], e = [V[0] + r * Math.cos(a1 + d), V[1] + r * Math.sin(a1 + d)];
  A.el('path', { d: 'M' + s + 'A' + r + ' ' + r + ' 0 0 ' + (d > 0 ? 1 : 0) + ' ' + e, stroke: col || C.yellow, 'stroke-width': 3, fill: 'none' }, A.svg);
  if (lab_) { const m = a1 + d / 2; lab(A, V[0] + 44 * Math.cos(m), V[1] + 44 * Math.sin(m), lab_, col || C.yellow, { 'font-size': 16 }); }
}
const COLS = [C.blue, C.gold, C.teal];

/* ---------- Level 3 pictures and working ----------
   Labels are queued with lb and put in last, where they touch nothing (ROWS.free). Working beside a picture: W at x 490;
   under two pictures: WR, side by side at y. eqF: a ratio as a stacked fraction and, if it reduces, its lowest terms. */
let LATE = [];
const lb = (p, t, col, deg, o) => LATE.push([p, String(t), col || C.text, deg, o || {}]);
const flush = A => { const L = LATE, ink = L.length ? ROWS.inkOf(A) : null; LATE = []; L.forEach(([p, t, col, deg, o]) => ROWS.free(A, p[0], p[1], t, { 'font-size': o.fs || 20, fill: col, class: 'm' }, Object.assign({ ink, dir: -deg * Math.PI / 180, box: [14, 14, 626, 406] }, o))); };
const dirOf = (p, q) => Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI;
const md = (p, q, t) => [p[0] + (q[0] - p[0]) * (t == null ? .5 : t), p[1] + (q[1] - p[1]) * (t == null ? .5 : t)];
const ln = (A, p, q, col, w, a) => A.el('line', Object.assign({ x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: col, 'stroke-width': w || 3, 'stroke-linecap': 'round' }, a || {}), A.svg);
function eqF(n, d, col) { const r = Q.q(n, d), a = [ROWS.FR(n, d, false, null, col)]; if (r.d !== d) a.push(ROWS.S('=', col), r.d === 1 ? ROWS.S(String(r.n), col) : ROWS.FR(r.n, r.d, false, null, col)); return a; }
function WR(A, rows, V, y, plain) {
  if (V.phase === 'ask') return;
  const n = rows.length, show = V.phase === 'wrong' ? 1 : n;
  rows.forEach((p, i) => { if (i < show) ROWS.row(A, n === 1 ? 320 : n === 2 ? 190 + 260 * i : 120 + 200 * i, y, p, 23, 'fade', !plain && i === n - 1 ? C.green : null); });
}
// The ratios of sorted sides; on a pair that is not similar the odd one out (or both of two) is red.
function ratioRows(a, b, bad) {
  const r = b.map((x, i) => x / a[i]), same = i => r.filter(z => Math.abs(z - r[i]) < 1e-9).length;
  return a.map((x, i) => eqF(b[i], x, bad && (a.length === 2 || same(i) === 1) ? C.red : bad ? null : C.green));
}
const fitIn = (P, x0, y0, x1, y1) => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), s = Math.min((x1 - x0) / w, (y1 - y0) / h), ox = (x0 + x1 - w * s) / 2, oy = (y0 + y1 + h * s) / 2; return P.map(p => [ox + (p[0] - Math.min(...xs)) * s, oy - (p[1] - Math.min(...ys)) * s]); };
const spin = (P, deg, flip) => { const t = deg * Math.PI / 180; return P.map(([x, y]) => { const X = flip ? -x : x; return [X * Math.cos(t) - y * Math.sin(t), X * Math.sin(t) + y * Math.cos(t)]; }); };
// a closed shape (screen points) with a label on the outside of each side
function shape(A, P, col, labels, cols, names) {
  const n = P.length, c = [P.reduce((s, p) => s + p[0], 0) / n, P.reduce((s, p) => s + p[1], 0) / n];
  poly(A, P, { fill: col, 'fill-opacity': .1, stroke: 'none' });
  P.forEach((p, i) => { const q = P[(i + 1) % n]; ln(A, p, q, cols ? cols[i] : col, 3.5); if (labels && labels[i] != null) lb(md(p, q), labels[i], (Array.isArray(labels[i]) ? null : cols ? cols[i] : col), dirOf(c, md(p, q)), { r0: 12 }); });
  if (names) P.forEach((p, i) => lb(p, names[i], C.muted, dirOf(c, p), { fs: 18, r0: 10 }));
}
// an angle at corner i of P, with its number inside the angle
function corner(A, P, i, t, col) {
  const n = P.length, V = P[i], a = P[(i + 1) % n], b = P[(i + n - 1) % n], a1 = dirOf(V, a), a2 = dirOf(V, b); let d = a2 - a1; while (d > 180) d -= 360; while (d < -180) d += 360;
  const r = Math.min(26, Math.hypot(a[0] - V[0], a[1] - V[1]) * .3, Math.hypot(b[0] - V[0], b[1] - V[1]) * .3), at = g => [V[0] + r * Math.cos(g * Math.PI / 180), V[1] - r * Math.sin(g * Math.PI / 180)];
  A.el('path', { d: 'M' + at(a1) + 'A' + r + ' ' + r + ' 0 0 ' + (d > 0 ? 0 : 1) + ' ' + at(a1 + d), stroke: col, 'stroke-width': 3, fill: 'none' }, A.svg);
  if (t) lb(V, t, col, a1 + d / 2, { fs: 18, r0: r + 4, clear: 4, max: 120, cone: Math.max(.05, Math.abs(d) / 2 * .8 * Math.PI / 180), turn: 12 });
}
function nestPic(A, AD, DB, par) {
  const a = [190, 50], b = [65, 350], c = [325, 350], f = AD / (AD + DB), d = md(a, b, f), e = md(a, c, f);
  poly(A, [a, b, c], { fill: C.blue, 'fill-opacity': .07, stroke: 'none' }); ln(A, a, b, C.gold); ln(A, a, c, C.teal); ln(A, b, c, C.blue); ln(A, d, e, C.blue);
  if (par) [[d, e], [b, c]].forEach(([p, q]) => { const m = md(p, q, .62); A.el('path', { d: 'M' + (m[0] - 8) + ' ' + (m[1] - 8) + 'L' + m[0] + ' ' + m[1] + 'L' + (m[0] - 8) + ' ' + (m[1] + 8), stroke: C.blue, 'stroke-width': 2.5, fill: 'none' }, A.svg); });
  const bx = { fs: 18, r0: 10, box: [14, 14, 366, 406] };
  lb(a, 'A', C.muted, 90, bx); lb(b, 'B', C.muted, 225, bx); lb(c, 'C', C.muted, -45, bx); lb(d, 'D', C.muted, 180, bx); lb(e, 'E', C.muted, 0, bx);
  return { a, b, c, d, e };
}

/* SI1 proportion */
const isPropL3 = it => it.form === 'down' || it.form === 'reduce' || it.form === 'plus' || it.form === 'coef';
function propRows(it) {
  const S = ROWS.S, FR = ROWS.FR, frac = (top, bot) => ({ top, bot });
  const eq = it.form === 'plus'
    ? [frac([S('x'), S(it.c < 0 ? '−' : '+'), S(String(Math.abs(it.c)))], [S(String(it.b))]), S('='), frac([S(String(it.a))], [S(String(it.d))])]
    : it.form === 'coef'
      ? [frac([S(it.n + 'x')], [S(String(it.b))]), S('='), frac([S(String(it.a))], [S(String(it.d))])]
      : [frac([S(String(it.a))], [S(String(it.b))]), S('='), frac([S('x')], [S(String(it.d))])];
  if (it.form === 'down') {
    const m = it.b / it.a;
    return [eq, [S(String(it.b)), S('÷'), S(String(it.a)), S('='), S(String(m))], [S('x'), S('='), S(String(it.d)), S('÷'), S(String(m))], [S('x'), S('='), S(String(it.v))]];
  }
  if (it.form === 'reduce') return [eq, [FR(it.a, it.b), S('='), FR(it.p, it.q)], [FR(it.p, it.q), S('='), frac([S('x')], [S(String(it.d))])], [S('x'), S('='), S(String(it.v))]];
  if (it.form === 'plus') {
    const t = it.v + it.c;
    return [eq, [S(String(it.a)), S('×'), S(String(it.b / it.d)), S('='), S(String(t))], [S('x'), S(it.c < 0 ? '−' : '+'), S(String(Math.abs(it.c))), S('='), S(String(t))], [S('x'), S('='), S(String(it.v))]];
  }
  return [eq, [S(String(it.a)), S('×'), S(String(it.b / it.d)), S('='), S(String(it.n * it.v))], [S(it.n + 'x'), S('='), S(String(it.n * it.v))], [S('x'), S('='), S(String(it.v))]];
}

const T_PROP = {
  id: 'prop', code: 'SI1', name: 'Proportion', sec: 1, q: 'Solve for x', kind: 'slots',
  gen: MODEL.genProp,
  prompt: it => {
    const fr = fracHTML;
    if (it.form === 'plus') return fr('<i>x</i> ' + (it.c > 0 ? '+ ' + it.c : '− ' + (-it.c)), it.b) + ' = ' + fr(it.a, it.d);
    if (it.form === 'coef') return fr(it.n + '<i>x</i>', it.b) + ' = ' + fr(it.a, it.d);
    if (isPropL3(it)) return fr(it.a, it.b) + ' = ' + fr('<i>x</i>', it.d);
    return it.form === 'num' ? fr(it.a, it.b) + ' = ' + fr('<i>x</i>', it.d) : fr(it.a, it.b) + ' = ' + fr(it.c, '<i>x</i>');
  },
  slots: () => ['x =', { k: 'v', label: 'x', wide: true }], check: MODEL.checkProp, answer: it => ({ v: F(it.v) }),
  draw(A, it, V) {
    if (isPropL3(it)) {
      const rows = propRows(it), show = done(V);
      rows.forEach((p, i) => {
        if (i === 0 || (i === 1 && V.phase !== 'ask') || (i > 1 && show)) ROWS.row(A, 320, 60 + i * 90, p, i === 0 ? 34 : 25, i > 0 ? 'fade' : null, i === rows.length - 1 ? C.green : null);
      });
      return;
    }
    const hint = V.phase !== 'ask', k = it.form === 'num' ? it.d / it.b : it.c / it.a, top2 = it.form === 'num' ? (done(V) ? F(it.v) : 'x') : String(it.c), bot2 = it.form === 'num' ? String(it.d) : (done(V) ? F(it.v) : 'x');
    const cell = (x, y, s, col) => { A.el('rect', { x: x - 50, y: y - 32, width: 100, height: 64, rx: 12, fill: C.stage, stroke: col || C.edge, 'stroke-width': 2 }, A.svg); lab(A, x, y + 2, s, col || C.text, { 'font-size': 30 }); };
    cell(200, 150, String(it.a), C.blue); cell(200, 270, String(it.b), C.gold); cell(440, 150, top2, it.form === 'num' ? C.yellow : C.blue); cell(440, 270, bot2, it.form === 'num' ? C.gold : C.yellow);
    if (!hint) return;
    const known = it.form === 'num' ? 270 : 150, other = it.form === 'num' ? 150 : 270;
    [known, other].forEach((y, i) => { if (i && !done(V)) return; A.el('path', { d: 'M256 ' + y + 'H382', stroke: C.green, 'stroke-width': 2.5, 'marker-end': 'url(#aN)', class: 'fade' }, A.svg); lab(A, 320, y - 16, '× ' + F(k), C.green, { class: 'fade' }); });
    if (!done(V)) lab(A, 320, other - 16, '× same', C.muted, { class: 'fade' });
  }
};

/* SI1 scale factor */
const qp = v => { v = Q.of(v); return v.d === 1 ? ROWS.S(String(v.n)) : ROWS.FR(v.n, v.d); };
function W(A, rows, V, plain) {
  if (V.phase === 'ask') return;
  const n = rows.length, st = rows.map(p => p.some(x => x.n != null || x.top != null)), gaps = [];
  for (let i = 1; i < n; i++) gaps.push(st[i - 1] || st[i] ? 90 : 76);
  const span = gaps.reduce((a, b) => a + b, 0);
  let y = 210 - span / 2;
  const show = V.phase === 'wrong' ? 1 : n;
  for (let i = 0; i < n; i++) { if (i < show) ROWS.row(A, 490, y, rows[i], 25, 'fade', !plain && i === n - 1 ? C.green : null); y += gaps[i] || 0; }
}
function scaleRows(it) {
  const S = ROWS.S, FR = ROWS.FR;
  if (it.form === 'frac') {
    const hint = it.want === 'k' ? 'image ÷ original' : it.want === 'img' ? 'k × original' : 'image ÷ k';
    const doneRow = it.want === 'k' ? [S('k'), S('='), ...eqF(it.i, it.o)]
      : it.want === 'img' ? [S(String(it.o)), S('×'), qp(it.k), S('='), S(String(it.i))]
        : [S(String(it.i)), S('÷'), qp(it.k), S('='), S(String(it.o))];
    return [[S(hint)], doneRow];
  }
  if (it.form === 'unit') {
    const R = Q.of(it.R), cm = 100 * Q.val(R);
    return [[S(F(Q.val(R))), S('×'), S('100'), S('='), S(String(cm))], [S('k'), S('='), ...eqF(it.M, cm)]];
  }
  if (it.form === 'peri') {
    const P0 = 2 * (it.a + it.b);
    const first = [S('2'), S('×'), { open: true }, S(String(it.a)), S('+'), S(String(it.b)), { close: true }, S('='), S(String(P0))];
    return [first, it.want === 'k' ? [S('k'), S('='), ...eqF(it.P, P0)] : [S(String(P0)), S('×'), qp(it.k), S('='), S(String(it.P))]];
  }
  const mid = Q.mul(it.o, it.k1), fin = Q.mul(mid.n, it.k2);
  if (it.want === 'k') return [[S('one, then the other')], [qp(it.k1), S('×'), qp(it.k2), S('='), qp(it.v)]];
  return [[S(String(it.o)), S('×'), qp(it.k1), S('='), S(String(mid.n))], [S(String(mid.n)), S('×'), qp(it.k2), S('='), S(String(fin.n))]];
}
function scalePic(A, it, V) {
  const ask = V.phase === 'ask', dn = done(V), S = k => Q.str(k);
  if (it.form === 'unit') {
    const R = Q.of(it.R);
    A.tx(A.svg, 30, 130, 'real: ' + F(Q.val(R)) + ' m', { fill: C.muted, 'text-anchor': 'start', 'font-size': 19 });
    A.el('rect', { x: 30, y: 146, width: 290, height: 14, rx: 7, fill: C.muted, 'fill-opacity': .2, stroke: C.muted, 'stroke-width': 2 }, A.svg);
    A.tx(A.svg, 30, 220, 'model: ' + it.M + ' cm', { fill: C.blue, 'text-anchor': 'start', 'font-size': 19 });
    A.el('rect', { x: 30, y: 236, width: 150, height: 14, rx: 7, fill: C.blue, 'fill-opacity': .2, stroke: C.blue, 'stroke-width': 2 }, A.svg);
    A.tx(A.svg, 190, 300, 'not to scale', { fill: C.muted, 'font-size': 16 });
    return;
  }
  if (it.form === 'peri') {
    const kv = Q.val(it.k), u = Math.min(120 / (it.a * Math.max(1, kv)), 150 / (it.b * Math.max(1, kv))), w = it.a * u, h = it.b * u, w2 = w * kv, h2 = h * kv, y = 320;
    A.el('rect', { x: 70, y: y - h, width: w, height: h, fill: C.muted, 'fill-opacity': .15, stroke: C.muted, 'stroke-width': 2.5 }, A.svg);
    A.mtx(A.svg, 70 + w / 2, y + 22, String(it.a), { fill: C.muted, 'font-size': 20 }); A.mtx(A.svg, 58, y - h / 2, String(it.b), { fill: C.muted, 'font-size': 20, 'text-anchor': 'end' });
    A.el('rect', { x: 230, y: y - h2, width: w2, height: h2, fill: C.blue, 'fill-opacity': .15, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
    A.mtx(A.svg, 230 + w2 / 2, y + 22, 'P = ' + (it.want === 'P' && !dn ? '?' : it.P), { fill: it.want === 'P' && dn ? C.green : C.blue, 'font-size': 20 });
    A.tx(A.svg, 70 + w / 2, y + 50, 'original', { fill: C.muted, 'font-size': 16 }); A.tx(A.svg, 230 + w2 / 2, y + 50, 'image', { fill: C.blue, 'font-size': 16 });
    A.el('path', { d: 'M110 100H270', stroke: C.gold, 'stroke-width': 2.5, fill: 'none', 'marker-end': 'url(#aG)' }, A.svg);
    A.mtx(A.svg, 190, 68, '× ' + (it.want === 'k' && !dn ? '?' : S(it.k)), { fill: it.want === 'k' && dn ? C.green : C.gold, 'font-size': 22 });
    return;
  }
  if (it.form === 'chain') {
    const mid = Q.mul(it.o, it.k1), fin = Q.mul(mid.n, it.k2), vs = [it.o, mid.n, fin.n], mx = Math.max(...vs), xs = [70, 190, 310];
    vs.forEach((v, i) => {
      const h = 170 * v / mx, col = i === 2 ? C.blue : C.muted;
      A.el('rect', { x: xs[i] - 22, y: 300 - h, width: 44, height: h, fill: col, 'fill-opacity': .16, stroke: col, 'stroke-width': 2.5 }, A.svg);
      const unk = i > 0 && ask, ans = i === 2 && it.want === 'len' && dn;
      A.tx(A.svg, xs[i], 324, unk ? '?' : String(v), { fill: ans ? C.green : col, 'font-size': 19 });
    });
    A.el('path', { d: 'M96 108H164', stroke: C.gold, 'stroke-width': 2.5, fill: 'none', 'marker-end': 'url(#aG)' }, A.svg);
    A.el('path', { d: 'M216 108H284', stroke: C.gold, 'stroke-width': 2.5, fill: 'none', 'marker-end': 'url(#aG)' }, A.svg);
    A.tx(A.svg, 130, 76, '× ' + S(it.k1), { fill: C.gold, 'font-size': 19 });
    A.tx(A.svg, 250, 76, '× ' + S(it.k2), { fill: C.gold, 'font-size': 19 });
    return;
  }
  const o = it.o, i = it.i, wk = it.want || it.form, big = it.form !== 'frac', s = (big ? 240 : 140) / Math.max(o, i), x2 = big ? 340 : 220, w1 = o * s, w2 = i * s, y = big ? 270 : 300;
  A.el('rect', { x: 60, y: y - w1 * .6, width: w1, height: w1 * .6, fill: C.muted, 'fill-opacity': .15, stroke: C.muted, 'stroke-width': 2.5 }, A.svg);
  A.el('rect', { x: x2, y: y - w2 * .6, width: w2, height: w2 * .6, fill: C.blue, 'fill-opacity': .18, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
  const unkO = wk === 'orig' && !dn, unkI = wk === 'img' && !dn;
  A.tx(A.svg, 60 + w1 / 2, y + 26, unkO ? '?' : String(o), { fill: unkO && dn ? C.green : C.muted, 'font-size': 20 });
  A.tx(A.svg, x2 + w2 / 2, y + 26, unkI ? '?' : String(i), { fill: unkI && dn ? C.green : C.blue, 'font-size': 20 });
  A.tx(A.svg, 60 + w1 / 2, y + 52, 'original', { fill: C.muted, 'font-size': 16 });
  A.tx(A.svg, x2 + w2 / 2, y + 52, 'image', { fill: C.blue, 'font-size': 16 });
  A.el('path', { d: 'M' + (60 + w1 / 2) + ' 100Q' + (big ? 320 : 190) + ' 76 ' + (x2 + w2 / 2) + ' 100', stroke: C.gold, 'stroke-width': 2.5, fill: 'none', 'marker-end': 'url(#aG)' }, A.svg);
  A.tx(A.svg, big ? 320 : 190, 56, '× ' + (wk === 'k' && !dn ? '?' : S(it.k)), { fill: wk === 'k' && dn ? C.green : C.gold, 'font-size': 22 });
}

const T_SCALE = {
  id: 'scale', code: 'SI1', name: 'Scale factor', sec: 1,
  q: it => {
    const w = it.form === 'unit' ? 'k' : (it.want || it.form);
    return w === 'k' ? 'Scale factor k' : w === 'img' ? 'Length on the image' : w === 'orig' ? 'Length on the original' : w === 'P' ? 'Perimeter of the image' : 'Final length';
  }, kind: 'slots',
  gen: MODEL.genScale,
  slots: it => [it.form === 'unit' || it.form === 'k' || it.want === 'k' ? 'k =' : '=', { k: 'v', label: 'answer', wide: true }],
  check: MODEL.checkScale, answer: it => ({ v: it.v }),
  draw(A, it, V) {
    scalePic(A, it, V);
    if (['frac', 'unit', 'peri', 'chain'].includes(it.form)) { W(A, scaleRows(it), V); return; }
    if (V.phase !== 'ask') lab(A, 320, 390, 'image = k × original', C.muted, { class: 'fade' });
  }
};

/* SI2 missing side */
function sideIdx(name, second) {
  const a = second.indexOf(name[0]), b = second.indexOf(name[1]);
  const lo = Math.min(a, b), hi = Math.max(a, b);
  return lo === 0 && hi === 1 ? 0 : lo === 1 && hi === 2 ? 1 : 2;
}
function sideRows(it) {
  const S = (...a) => a.flat().map(x => typeof x === 'object' ? x : ROWS.S(String(x)));
  if (it.form === 'nest') { const AB = it.AD + it.DB; return [S(it.AD, '+', it.DB, '=', AB), S('k', '=', eqF(AB, it.AD)), S(it.DE, '×', qp(it.k), '=', it.v)]; }
  if (it.form === 'part') { const AB = it.AD * it.BC / it.DE; return [S('k', '=', eqF(it.BC, it.DE)), S(it.AD, '×', qp(it.k), '=', AB), S(AB, '−', it.AD, '=', it.v)]; }
  const second = it.form === 'turn' ? 'DEF' : it.names[1], ki = sideIdx(it.known, second), wi = sideIdx(it.want, second), kv = Q.val(it.k);
  return [S('k', '=', eqF(it.s[ki] * kv, it.s[ki])), S(it.s[wi], '×', qp(it.k), '=', it.v)];
}
function drawNest(A, it, V) {
  const dn = done(V), n = it.form === 'nest', g = nestPic(A, it.AD, n ? it.DB : it.v, true), unk = t => dn ? [t, C.green] : ['?', C.yellow], bx = { box: [14, 14, 366, 406] };
  if (V.phase !== 'ask') poly(A, [g.a, g.d, g.e], { fill: C.gold, 'fill-opacity': .18, stroke: 'none' });
  lb(md(g.a, g.d), it.AD, C.gold, 160, bx); lb(md(g.d, g.b), ...(n ? [it.DB, C.gold] : unk(it.v)), 160, bx); lb(md(g.d, g.e, .4), it.DE, C.blue, 90, bx); lb(md(g.b, g.c), ...(n ? unk(it.v) : [it.BC, C.blue]), -90, bx);
  flush(A);
}
function drawOrder(A, it, V) {
  const second = it.names[1], ki = sideIdx(it.known, second), wi = sideIdx(it.want, second), kv = Q.val(it.k);
  const fs = i => it.names[0][i] + it.names[0][(i + 1) % 3];
  const lines = ['△' + it.names[0] + ' ~ △' + second, fs(ki) + ' = ' + it.s[ki], fs(wi) + ' = ' + it.s[wi], it.known + ' = ' + F(it.s[ki] * kv), it.want + ' = ' + (done(V) ? F(it.v) : '?')];
  lines.forEach((t, i) => A.tx(A.svg, 190, 88 + i * 52, t, { fill: i === 4 && done(V) ? C.green : i >= 3 ? C.yellow : C.text, 'font-size': 21, 'text-anchor': 'middle' }));
}
function drawTurn(A, it, V) {
  const kv = Q.val(it.k), base = triPts(...it.s), cols = V.phase === 'ask' ? [C.muted, C.muted, C.muted] : COLS, ki = sideIdx(it.known, 'DEF'), wi = sideIdx(it.want, 'DEF'), L2 = [null, null, null];
  L2[ki] = String(it.s[ki] * kv); L2[wi] = done(V) ? String(it.v) : '?';
  const c2 = cols.slice(); c2[wi] = done(V) ? C.green : C.yellow;
  shape(A, fitIn(base, 60, 50, 280, 270), C.blue, it.s.map(String), cols, ['A', 'B', 'C']); shape(A, fitIn(spin(base, it.rot, it.flip), 360, 50, 580, 270), C.blue, L2, c2, ['D', 'E', 'F']);
  flush(A); WR(A, sideRows(it), V, 360);
}
const T_SIDE = {
  id: 'side', code: 'SI2', name: 'Missing side', sec: 2,
  q: it => it.form === 'nest' ? 'Find BC' : it.form === 'part' ? 'Find DB' : it.form ? 'Find ' + it.want : '△ABC ~ △DEF. Find ' + it.ask, kind: 'slots',
  gen: MODEL.genSide,
  slots: it => { const a = it.form === 'nest' ? 'BC' : it.form === 'part' ? 'DB' : it.form ? it.want : it.ask; return [a + ' =', { k: 'v', label: a, wide: true }]; },
  check: MODEL.checkSide, answer: it => ({ v: F(it.v) }),
  draw(A, it, V) {
    if (it.form === 'nest' || it.form === 'part') { drawNest(A, it, V); W(A, sideRows(it), V); return; }
    if (it.form === 'order') { drawOrder(A, it, V); W(A, sideRows(it), V); return; }
    if (it.form === 'turn') { drawTurn(A, it, V); return; }
    const kv = Q.val(it.k);
    const pts = triPts(it.AB, it.BC, it.CA), big = Math.max(1, kv), maxW = Math.max(it.AB, pts[2][0]) - Math.min(0, pts[2][0]), maxH = pts[2][1];
    const s = Math.min(230 / (maxW * big), 260 / (maxH * big), 230 / maxW);
    drawTri(A, pts, 50 - Math.min(0, pts[2][0]) * s, 330, s, COLS, [String(it.AB), String(it.BC), String(it.CA)], ['A', 'B', 'C']);
    const p2 = pts.map(p => [p[0] * kv, p[1] * kv]), ask = it.ask === 'EF' ? 1 : 2;
    const L2 = [F(it.DE), ask === 1 ? (done(V) ? F(it.v) : '?') : null, ask === 2 ? (done(V) ? F(it.v) : '?') : null];
    drawTri(A, p2, 340 - Math.min(0, p2[2][0]) * s, 330, s, COLS, L2, ['D', 'E', 'F']);
    if (V.phase !== 'ask') lab(A, 320, 386, 'k = DE ÷ AB = ' + F(it.DE) + ' ÷ ' + it.AB + ' = ' + F(kv), C.green, { class: 'fade' });
  }
};

/* SI2 congruent, similar, neither */
const simFrac = (n, d, col) => { const v = Q.q(n, d); return v.d === 1 ? ROWS.S(String(v.n), col) : ROWS.FR(v.n, v.d, false, null, col); };
function simRows(it) {
  const S = (...a) => a.map(x => typeof x === 'object' ? x : ROWS.S(String(x))), sort = x => x.slice().sort((p, r) => p - r), no = it.kind === 'neither';
  if (it.form === 'ang') return [it.a, it.b].map(p => S('180°', '−', p[0] + '°', '−', p[1] + '°', '=', (180 - p[0] - p[1]) + '°'));
  const a = sort(it.a), b = sort(it.b);
  if (it.form === 'poly') {
    const offR = Math.abs(b[0] * a[1] - b[1] * a[0]) > 1e-9, rows = ratioRows(a, b, offR);
    if (it.ang2 !== it.ang1) rows.push(S('180°', '−', it.ang1 + '°', '=', (180 - it.ang1) + '°'));
    return rows;
  }
  return ratioRows(a, b, no);
}
function simPic(A, it, V) {
  const box1 = [60, 60, 270, 265], box2 = [370, 60, 580, 265];
  if (it.form === 'list') {
    [[it.a, 170, C.text, 'First triangle'], [it.b, 470, C.blue, 'Second triangle']].forEach(([x, cx, col, t]) => { A.tx(A.svg, cx, 120, t, { fill: C.muted, 'font-size': 19 }); A.mtx(A.svg, cx, 175, x.join(', '), { fill: col, 'font-size': 34 }); });
    return;
  }
  if (it.form === 'ang') {
    const P1 = fitIn(triFromAngles(5, it.a[0], it.a[1]), ...box1), P2 = fitIn(triFromAngles(5, it.b[0], it.b[1]), ...box2);
    shape(A, P1, C.muted); shape(A, P2, C.blue); corner(A, P1, 0, it.a[0] + '°', C.yellow); corner(A, P1, 1, it.a[1] + '°', C.teal); corner(A, P2, 0, it.b[0] + '°', C.teal); corner(A, P2, 1, it.b[1] + '°', C.gold);
    return flush(A);
  }
  // the longer side is drawn at most 2.2 times the shorter, so a thin shape still shows its labels
  const big = Math.max(...it.a, ...it.b), rel = x => { const m = Math.max(...x) / big; return .55 + .45 * m; };
  const inBox = (P, b, f) => { const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, w = (b[2] - b[0]) / 2 * f, h = (b[3] - b[1]) / 2 * f; return fitIn(P, cx - w, cy - h, cx + w, cy + h); };
  if (it.form === 'poly') {
    const para = (x, an) => { const r = an * Math.PI / 180; return [[0, 0], [x[0], 0], [x[0] + x[1] * Math.cos(r), x[1] * Math.sin(r)], [x[1] * Math.cos(r), x[1] * Math.sin(r)]]; };
    [[it.a, it.ang1, box1, C.muted], [it.b, it.ang2, box2, C.blue]].forEach(([x, an, b, col]) => { const P = inBox(para(x, an), b, rel(x)); shape(A, P, col, [x[0], null, null, x[1]]); corner(A, P, 0, an + '°', C.yellow); });
    return flush(A);
  }
  if (it.shape === 'rect') {
    const R = (w, h) => [[0, 0], [w, 0], [w, h], [0, h]];
    shape(A, inBox(R(it.a[1], it.a[0]), box1, rel(it.a)), C.muted, [it.a[1], null, null, it.a[0]]); shape(A, inBox(R(it.b[0], it.b[1]), box2, rel(it.b)), C.blue, [it.b[0], null, null, it.b[1]]);
  } else {
    shape(A, inBox(triPts(...it.a), box1, rel(it.a)), C.muted, it.a); shape(A, inBox(spin(triPts(...it.b), it.rot), box2, rel(it.b)), C.blue, it.b);
  }
  flush(A);
}
const T_SIM = {
  id: 'sim', code: 'SI2', name: 'Similar?', sec: 2, q: 'Congruent, similar or neither?', kind: 'choice',
  gen: MODEL.genSim, typeOf: it => it.form || (it.kind + ':' + it.shape),
  choices: () => [{ v: 'cong', label: 'Congruent' }, { v: 'sim', label: 'Similar' }, { v: 'neither', label: 'Neither' }],
  check: MODEL.checkSim, answer: it => ({ v: it.kind }),
  draw(A, it, V) {
    if (it.form) { simPic(A, it, V); WR(A, simRows(it), V, it.form === 'list' ? 290 : 350, true); return; }
    const big = Math.max(...it.a, ...it.b), s = 200 / big;
    if (it.shape === 'rect') {
      [[it.a, 60, C.muted], [it.b, 360, C.blue]].forEach(([d, x, col]) => { A.el('rect', { x, y: 285 - d[1] * s, width: d[0] * s, height: d[1] * s, fill: col, 'fill-opacity': .15, stroke: col, 'stroke-width': 2.5 }, A.svg); lab(A, x + d[0] * s / 2, 309, F(d[0]), col); lab(A, x - 18, 285 - d[1] * s / 2, F(d[1]), col); });
    } else {
      const p1 = triPts(...it.a), p2 = triPts(...it.b), s2 = Math.min(s, 240 / Math.max(it.a[0], it.b[0]));
      drawTri(A, p1, 50, 285, s2, [C.muted, C.muted, C.muted], it.a.map(F)); drawTri(A, p2, 340, 285, s2, [C.blue, C.blue, C.blue], it.b.map(F));
    }
    const up = x => x.slice().sort((p, r) => p - r);
    WR(A, ratioRows(up(it.a), up(it.b), it.kind === 'neither'), V, 365, true);
  }
};

/* SI3 which test? (levels) */
function ruleRows(it) {
  const S = (...a) => a.map(x => typeof x === 'object' ? x : ROWS.S(String(x))), no = it.rule === 'none';
  if (it.form === 'third') return [S('180°', '−', it.p + '°', '−', it.q + '°', '=', (180 - it.p - it.q) + '°')];
  if (it.form === 'nest') return it.rule === 'AA' ? [] : ratioRows([it.DB, it.EC], [it.AD, it.AE], no);
  const ix = it.form === 'ratio' ? [0, 1, 2] : [it.v, (it.v + 2) % 3], o = ix.slice().sort((x, y) => it.s[x] - it.s[y]), b = o.map(i => it.b[i]).sort((x, y) => x - y);
  return ratioRows(o.map(i => it.s[i]), b, no && it.why !== 'angle');
}
function rulePic(A, it, V) {
  const box1 = [60, 55, 275, 270], box2 = [370, 55, 585, 270], show = V.phase !== 'ask', note = (t, y) => { if (show) lab(A, 320, y || 385, t, it.rule === 'none' ? C.red : C.green, { class: 'fade' }); };
  if (it.form === 'third') {
    const P1 = fitIn(triFromAngles(5, it.p, it.q), ...box1), P2 = fitIn(triFromAngles(5, it.q, it.r), ...box2);
    shape(A, P1, C.muted); shape(A, P2, C.blue); corner(A, P1, 0, it.p + '°', C.yellow); corner(A, P1, 1, it.q + '°', C.teal); corner(A, P2, 0, it.q + '°', C.teal); corner(A, P2, 1, it.r + '°', C.gold);
    note('the other triangle has ' + it.r + '°'); return flush(A);
  }
  if (it.form === 'nest') {
    const g = nestPic(A, it.AD, it.DB, it.rule === 'AA'), bx = { box: [14, 14, 366, 406] };
    if (it.rule === 'AA') { if (show) { A.mtx(A.svg, 490, 180, 'angle A is shared', { 'font-size': 23, fill: C.green, class: 'fade' }); A.mtx(A.svg, 490, 235, 'angle D = angle B', { 'font-size': 23, fill: C.green, class: 'fade' }); } }
    else { lb(md(g.a, g.d), it.AD, C.gold, 160, bx); lb(md(g.d, g.b), it.DB, C.gold, 160, bx); lb(md(g.a, g.e), it.AE, C.teal, 20, bx); lb(md(g.e, g.c), it.EC, C.teal, 20, bx); lab(A, 195, 396, 'not to scale', C.muted, { 'font-size': 15 }); }
    return flush(A);
  }
  // between: the hidden side may not fit, so the picture is drawn from the first triangle; its labels carry the facts
  const P1 = fitIn(triPts(...it.s), ...box1), P2 = fitIn(spin(triPts(...(it.form === 'ratio' ? it.b : it.s)), it.rot, it.flip), ...box2), all = it.form === 'ratio', keep = i => all || i === it.v || i === (it.v + 2) % 3;
  shape(A, P1, C.muted, it.s.map((x, i) => keep(i) ? x : null)); shape(A, P2, C.blue, it.b.map((x, i) => keep(i) ? x : null));
  if (!all) {
    const u = triPts(...it.s), an = i => { const a = u[(i + 1) % 3], b = u[(i + 2) % 3], x = [a[0] - u[i][0], a[1] - u[i][1]], y = [b[0] - u[i][0], b[1] - u[i][1]]; return Math.round(Math.acos((x[0] * y[0] + x[1] * y[1]) / (Math.hypot(...x) * Math.hypot(...y))) * 180 / Math.PI) + '°'; };
    corner(A, P1, it.v, an(it.v), C.yellow); corner(A, P2, it.v2 == null ? it.v : it.v2, an(it.v), C.yellow); lab(A, 320, 24, 'not to scale', C.muted, { 'font-size': 15 });
    if (it.rule === 'SAS') note('angle between the two sides', 396); else if (it.why === 'angle') note('second angle: not between the sides', 396);
  }
  flush(A);
}
/* SI3 which test? */
const T_RULE = {
  id: 'rule', code: 'SI3', name: 'Which rule?', sec: 3, q: 'Which shows they are similar?', kind: 'choice',
  gen: MODEL.genRule, typeOf: it => it.form || ('rule:' + it.rule + '|flip:' + it.flip),
  choices: it => it && it.form ? [{ v: 'AA', label: 'AA' }, { v: 'SSS', label: 'SSS' }, { v: 'SAS', label: 'SAS' }, { v: 'none', label: 'None of these' }] : [{ v: 'AA', label: 'AA' }, { v: 'SSS', label: 'SSS' }, { v: 'SAS', label: 'SAS' }, { v: 'none', label: 'Not enough' }],
  check: MODEL.checkRule, answer: it => ({ v: it.rule }),
  draw(A, it, V) {
    if (it.form) { rulePic(A, it, V); const r = ruleRows(it); if (it.form === 'nest') W(A, r, V, true); else WR(A, r, V, it.form === 'third' ? 335 : 345, true); return; }
    // side k joins vertex k and k + 1 (AB, BC, CA); vertex v sits between sides v + 2 and v
    const base = it.rule === 'AA' ? triFromAngles(5, it.A1, it.B1) : triPts(...it.s), k = Q.val(it.k);
    const len = (P, i) => Math.hypot(P[(i + 1) % 3][0] - P[i][0], P[(i + 1) % 3][1] - P[i][1]);
    const ang = (P, i) => { const a = P[(i + 1) % 3], b = P[(i + 2) % 3], u = [a[0] - P[i][0], a[1] - P[i][1]], w = [b[0] - P[i][0], b[1] - P[i][1]]; return Math.round(Math.acos((u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))) * 180 / Math.PI); };
    // the copy: scaled, turned, maybe flipped, then moved so its lowest-left corner is at the origin
    const t = it.rot * Math.PI / 180, raw = base.map(([x, y]) => { const X = (it.flip ? -x : x) * k, Y = y * k; return [X * Math.cos(t) - Y * Math.sin(t), X * Math.sin(t) + Y * Math.cos(t)]; });
    const mx = Math.min(...raw.map(p => p[0])), my = Math.min(...raw.map(p => p[1])), p2 = raw.map(([x, y]) => [x - mx, y - my]);
    const size = P => Math.max(Math.max(...P.map(p => p[0])) - Math.min(...P.map(p => p[0])), Math.max(...P.map(p => p[1])) - Math.min(...P.map(p => p[1])));
    const s = Math.min(220 / size(base), 220 / size(p2)), bx = -Math.min(0, ...base.map(p => p[0]));
    const v = it.v, keep = [0, 1, 2].map(i => it.rule === 'SSS' || ((it.rule === 'SAS' || it.rule === 'none') && (i === v || i === (v + 2) % 3)));
    const L1 = [0, 1, 2].map(i => keep[i] && it.rule !== 'AA' ? F(len(base, i)) : null), L2 = [0, 1, 2].map(i => keep[i] && it.rule !== 'AA' ? F(len(base, i) * k) : null);
    const P1 = drawTri(A, base, 50 + bx * s, 330, s, [C.muted, C.muted, C.muted], L1, ['A', 'B', 'C']), P2 = drawTri(A, p2, 340, 330, s, [C.blue, C.blue, C.blue], L2, ['D', 'E', 'F']);
    if (it.rule === 'SAS' || it.rule === 'none') { const w = it.rule === 'SAS' ? v : (v + 1) % 3; angleArc(A, P1, w, ang(base, w) + '°'); angleArc(A, P2, w, ang(base, w) + '°'); }
    if (it.rule === 'AA') { [v, (v + 1) % 3].forEach((w, j) => { angleArc(A, P1, w, ang(base, w) + '°', j ? C.teal : null); angleArc(A, P2, w, ang(base, w) + '°', j ? C.teal : null); }); }
    if (V.phase !== 'ask') lab(A, 320, 390, { AA: '2 angles equal', SSS: '3 side ratios equal', SAS: '2 side ratios + the angle between', none: 'the angle is not between the sides' }[it.rule], C.green, { class: 'fade' });
  }
};

/* SI4 shadows */
function shadowRows(it) {
  const S = ROWS.S, FR = ROWS.FR, f = x => F(Q.val(Q.of(x)));
  if (it.form === 'total') {
    const m = (it.gap + it.s) / it.s, T = it.gap + it.s;
    return [[S(String(it.gap)), S('+'), S(String(it.s)), S('='), S(String(T))],
      [S(String(T)), S('÷'), S(String(it.s)), S('='), S(String(m))],
      [S(f(it.h)), S('×'), S(String(m)), S('='), S(String(it.v))]];
  }
  if (it.form === 'units') {
    const r = Q.q(it.hc, it.sc);
    return [eqF(it.hc, it.sc), [S(String(it.S)), S('×'), qp(r), S('='), S(String(it.v))]];
  }
  if (it.form === 'back') {
    const m = Q.div(it.H, Q.of(it.h));
    return [[S(String(it.H)), S('÷'), S(f(it.h)), S('='), qp(m)],
      [S(String(it.s)), S('×'), qp(m), S('='), S(String(it.v))]];
  }
  const m = it.S / it.s, tree = Q.mul(Q.of(it.h), m);
  return [[S(String(it.S)), S('÷'), S(String(it.s)), S('='), S(String(m))],
    [S(f(it.h)), S('×'), S(String(m)), S('='), S(f(tree))],
    [S(f(tree)), S('−'), S(f(it.h)), S('='), S(f(it.v))]];
}
function shadowPic(A, it, V) {
  const g = 260, dn = done(V), f = x => F(Q.val(Q.of(x)));
  let hP, sP, hT, sT, x1, x2, kind;
  if (it.form === 'total') { hP = Q.val(it.h); sP = it.s; hT = it.v; sT = it.gap + it.s; x1 = 90; kind = 'total'; }
  else if (it.form === 'units') { hP = it.hc / 100; sP = it.sc / 100; hT = it.v; sT = it.S; x1 = 90; kind = 'units'; }
  else if (it.form === 'back') { hP = Q.val(it.h); sP = it.s; hT = it.H; sT = it.v; x1 = 90; kind = 'back'; }
  else { hP = Q.val(it.h); sP = it.s; hT = Q.val(Q.mul(Q.of(it.h), it.S / it.s)); sT = it.S; x1 = 90; kind = 'more'; }
  const sc = Math.min((600 - 90 - 70) / Math.max(.01, sP + sT), (g - 40) / Math.max(.01, hP, hT));
  x2 = kind === 'total' ? x1 + it.gap * sc : x1 + sP * sc + 70;
  const treeX = kind === 'total' ? x1 : x2, personX = kind === 'total' ? x2 : x1;
  A.el('line', { x1: 20, x2: 620, y1: g, y2: g, stroke: C.axis, 'stroke-width': 2 }, A.svg);
  A.tx(A.svg, 600, 40, '☀', { 'font-size': 40, fill: C.yellow, stroke: 'none' });
  const vline = (x, h, col) => A.el('line', { x1: x, x2: x, y1: g, y2: g - h * sc, stroke: col, 'stroke-width': 5 }, A.svg);
  const sh = (x, s, col) => A.el('line', { x1: x, x2: x + s * sc, y1: g + 6, y2: g + 6, stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round' }, A.svg);
  const ray = (x, h, s, col) => A.el('line', { x1: x, x2: x + s * sc, y1: g - h * sc, y2: g, stroke: col, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, A.svg);
  vline(treeX, hT, C.green); sh(treeX, sT, C.muted); ray(treeX, hT, sT, C.yellow);
  vline(personX, hP, C.gold); sh(personX, sP, kind === 'total' ? C.gold : C.muted);
  if (kind !== 'total') ray(personX, hP, sP, C.yellow);
  const tx = (x, y, t, col, an, sz) => A.tx(A.svg, x, y, t, { fill: col, 'text-anchor': an || 'middle', 'font-size': sz || 18 });
  const treeH = kind === 'back' ? String(it.H) + ' m' : dn ? f(it.v) + ' m' : '?';
  const treeHC = kind === 'back' || dn ? C.green : C.yellow;
  if (kind === 'more') { if (dn) tx(treeX - 12, g - hT * sc / 2, f(hT) + ' m', C.muted, 'end', 18); }
  else tx(treeX - 12, g - hT * sc / 2, treeH, treeHC, 'end', 20);
  tx(personX - 12, g - Math.max(hP * sc / 2, 14), kind === 'units' ? it.hc + ' cm' : f(it.h) + ' m', C.gold, 'end', 18);
  if (kind === 'total') {
    tx((treeX + personX) / 2, g + 24, it.gap + ' m', C.muted, 'middle', 17);
    tx(personX + sP * sc / 2, g + 24, it.s + ' m', C.gold, 'middle', 17);
  } else if (kind === 'units') {
    tx(personX + sP * sc / 2, g + 24, it.sc + ' cm', C.muted, 'middle', 17);
    tx(treeX + sT * sc / 2, g + 24, it.S + ' m', C.muted, 'middle', 17);
  } else if (kind === 'back') {
    tx(personX + sP * sc / 2, g + 24, it.s + ' m', C.muted, 'middle', 17);
    tx(treeX + sT * sc / 2, g + 24, dn ? f(it.v) + ' m' : '?', dn ? C.green : C.yellow, 'middle', 17);
  } else {
    tx(personX + sP * sc / 2, g + 24, it.s + ' m', C.muted, 'middle', 17);
    tx(treeX + sT * sc / 2, g + 24, it.S + ' m', C.muted, 'middle', 17);
    const bx = treeX + 16;
    A.el('line', { x1: bx, x2: bx, y1: g - hP * sc, y2: g - hT * sc, stroke: C.teal, 'stroke-width': 2 }, A.svg);
    tx(bx + 8, g - (hP + hT) * sc / 2, dn ? f(it.v) + ' m' : '?', dn ? C.green : C.teal, 'start', 17);
  }
}
const T_SHADOW = {
  id: 'shadow', code: 'SI4', name: 'Shadows', sec: 4,
  q: it => it && it.form === 'back' ? 'Length of the tree’s shadow (m)' : it && it.form === 'more' ? 'How much taller is the tree? (m)' : 'Height of the tree (m)', kind: 'slots',
  gen: MODEL.genShadow,
  slots: it => it && it.form === 'back' ? ['S =', { k: 'v', label: 'shadow', wide: true }] : it && it.form === 'more' ? ['H − h =', { k: 'v', label: 'taller', wide: true }] : ['H =', { k: 'v', label: 'height', wide: true }],
  check: MODEL.checkShadow, answer: it => ({ v: F(Q.val(Q.of(it.v))) }),
  draw(A, it, V) {
    if (it.form) {
      shadowPic(A, it, V);
      const rows = shadowRows(it), xs = [120, 320, 520];
      const show = V.phase === 'ask' ? 0 : V.phase === 'wrong' ? 1 : rows.length;
      rows.forEach((p, i) => { if (i < show) ROWS.row(A, xs[i], 370, p, 23, 'fade', i === rows.length - 1 ? C.green : null); });
      return;
    }
    const H = it.v, hv = Q.val(Q.of(it.h)), s = Math.min(280 / H, 220 / it.S, 120 / it.s), g = 350, x1 = 60, x2 = 320;
    A.el('line', { x1: 30, x2: 620, y1: g, y2: g, stroke: C.axis, 'stroke-width': 2 }, A.svg);
    const tri = (x, h, sh, col) => { poly(A, [[x, g], [x, g - h * s], [x + sh * s, g]], { fill: col, 'fill-opacity': V.phase !== 'ask' ? .2 : .05, stroke: 'none' }); A.el('line', { x1: x, x2: x, y1: g, y2: g - h * s, stroke: col, 'stroke-width': 5 }, A.svg); A.el('line', { x1: x, x2: x + sh * s, y1: g + 6, y2: g + 6, stroke: C.muted, 'stroke-width': 5 }, A.svg); A.el('line', { x1: x, x2: x + sh * s, y1: g - h * s, y2: g, stroke: C.yellow, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, A.svg); };
    tri(x1, hv, it.s, C.gold); tri(x2, H, it.S, C.green);
    A.el('circle', { cx: x2, cy: g - H * s - 10, r: 18, fill: C.green, 'fill-opacity': .4 }, A.svg);
    A.tx(A.svg, x1 - 8, g - hv * s / 2, hv + ' m', { fill: C.gold, 'text-anchor': 'end', 'font-size': 18 }); A.tx(A.svg, x1 + it.s * s / 2, g + 28, it.s + ' m', { fill: C.muted, 'font-size': 18 });
    A.tx(A.svg, x2 - 10, g - H * s / 2, done(V) ? F(H) + ' m' : 'H', { fill: done(V) ? C.green : C.yellow, 'text-anchor': 'end', 'font-size': 20 }); A.tx(A.svg, x2 + it.S * s / 2, g + 28, it.S + ' m', { fill: C.muted, 'font-size': 18 });
    A.tx(A.svg, 600, 40, '☀', { 'font-size': 40, fill: C.yellow, stroke: 'none' });
    if (V.phase !== 'ask') lab(A, 600, 90, 'H ÷ ' + it.S + ' = ' + hv + ' ÷ ' + it.s, C.muted, { 'text-anchor': 'end', class: 'fade' });
  }
};

/* SI4 map scale */
function mapRows(it) {
  const S = ROWS.S;
  if (it.form === 'km') {
    const p = it.m * it.n;
    return [[S(String(it.m)), S('×'), S(String(it.n)), S('='), S(String(p))], [S(String(p)), S('÷'), S('100000'), S('='), qp(it.v)]];
  }
  if (it.form === 'legs') {
    const t = it.a + it.b, p = t * it.n;
    return [[S(String(it.a)), S('+'), S(String(it.b)), S('='), S(String(t))], [S(String(t)), S('×'), S(String(it.n)), S('='), S(String(p))], [S(String(p)), S('÷'), S('100000'), S('='), qp(it.v)]];
  }
  const k = it.un === 'm' ? 100 : 100000, real = it.K * k;
  return it.form === 'find'
    ? [[S(String(it.K)), S('×'), S(String(k)), S('='), S(String(real))], [S(String(real)), S('÷'), S(String(it.m)), S('='), S(String(it.n))]]
    : [[S(String(it.K)), S('×'), S(String(k)), S('='), S(String(real))], [S(String(real)), S('÷'), S(String(it.n)), S('='), S(String(it.m))]];
}
const T_MAP = {
  id: 'map', code: 'SI4', name: 'Map scale', sec: 4,
  q: it => it.form === 'km' || it.form === 'legs' ? 'Real length in km' : it.form === 'find' ? 'Scale of the map' : it.form === 'back' ? 'Length on the map in cm' : 'Real length in metres', kind: 'slots',
  gen: MODEL.genMap,
  prompt: it => it.form === 'find' ? '1 : ?' : '1 : ' + it.n.toLocaleString('en-CA'),
  slots: it => it.form === 'find' ? ['1 :', { k: 'v', label: 'scale', wide: true }]
    : it.form === 'back' ? ['=', { k: 'v', label: 'cm', wide: true }, { h: '<span style="font-family:inherit">cm</span>' }]
      : it.form === 'km' || it.form === 'legs' ? ['=', { k: 'v', label: 'km', wide: true }, { h: '<span style="font-family:inherit">km</span>' }]
        : ['=', { k: 'v', label: 'metres', wide: true }, { h: '<span style="font-family:inherit">m</span>' }],
  check: MODEL.checkMap, answer: it => ({ v: F(Q.val(Q.of(it.v))) }),
  draw(A, it, V) {
    const cm = 38, mv = it.m == null ? 0 : Q.val(Q.of(it.m)), ask = V.phase === 'ask', dn = done(V);
    if (!it.form) {
      A.el('rect', { x: 40, y: 40, width: 560, height: 240, rx: 14, fill: '#0f1a14', stroke: C.edge }, A.svg);
      A.el('path', { d: 'M80 220C180 120 260 260 360 160S520 120 ' + (80 + mv * cm > 560 ? 560 : 80 + mv * cm) + ' 110', stroke: C.muted, 'stroke-width': 2, fill: 'none', opacity: .3 }, A.svg);
      const len = mv * cm, x0 = 320 - len / 2;
      A.el('line', { x1: x0, x2: x0 + len, y1: 160, y2: 160, stroke: C.yellow, 'stroke-width': 5, 'stroke-linecap': 'round' }, A.svg);
      lab(A, 320, 136, F(mv) + ' cm on the map', C.yellow);
      for (let i = 0; i <= 4; i++) { A.el('line', { x1: 80 + i * cm, x2: 80 + i * cm, y1: 250, y2: 262, stroke: C.text, 'stroke-width': 2 }, A.svg); }
      A.el('line', { x1: 80, x2: 80 + 4 * cm, y1: 262, y2: 262, stroke: C.text, 'stroke-width': 2 }, A.svg); lab(A, 80 + 2 * cm, 240, '0 – 4 cm', C.muted, { 'font-size': 14 });
      if (ask) return;
      A.tx(A.svg, 320, 320, '1 cm on the map = ' + it.n.toLocaleString('en-CA') + ' cm = ' + F(it.n / 100) + ' m', { fill: C.muted, 'font-size': 20, class: 'fade' });
      if (dn) A.tx(A.svg, 320, 362, F(mv) + ' × ' + F(it.n / 100) + ' = ' + F(it.v) + ' m', { fill: C.green, 'font-size': 24, class: 'fade' });
      return;
    }
    A.el('rect', { x: 40, y: 30, width: 560, height: 190, rx: 14, fill: '#0f1a14', stroke: C.edge }, A.svg);
    if (it.form === 'legs') {
      const u = Math.min(26, 430 / (it.a + it.b * .75)), up = Math.min(u, 150 / (it.b * .64)), p = [90, 195], q1 = [p[0] + it.a * u, 195], q2 = [q1[0] + it.b * u * .75, 195 - it.b * up * .64];
      ln(A, p, q1, C.yellow, 5); ln(A, q1, q2, C.yellow, 5); lb(md(p, q1), it.a + ' cm', C.yellow, 90, { box: [50, 40, 590, 210] }); lb(md(q1, q2), it.b + ' cm', C.yellow, 130, { box: [50, 40, 590, 210] }); flush(A);
    } else {
      const len = mv * cm, x0 = 320 - len / 2;
      A.el('line', { x1: x0, x2: x0 + len, y1: 150, y2: 150, stroke: C.yellow, 'stroke-width': 5, 'stroke-linecap': 'round' }, A.svg);
      const unknown = it.form === 'back', shown = unknown ? (dn ? F(mv) + ' cm' : '?') : F(mv) + ' cm';
      lab(A, 320, 120, shown + ' on the map', unknown && dn ? C.green : C.yellow);
      if (it.form === 'find' || it.form === 'back') A.tx(A.svg, 320, 245, 'real: ' + it.K.toLocaleString('en-CA') + ' ' + it.un, { fill: C.muted, 'font-size': 19, class: 'fade' });
    }
    if (ask) return;
    const rows = mapRows(it), show = V.phase === 'wrong' ? 1 : rows.length, sz = it.form === 'legs' ? 22 : 25;
    rows.forEach((p, i) => { if (i < show) ROWS.row(A, 320, 295 + i * 46, p, sz, 'fade', i === rows.length - 1 ? C.green : null); });
  }
};

const PAGE = {
  key: 'math9-similarity-trainer-v1', course: 'Math 9 · Measurement & Geometry', title: 'Similarity & Scale',
  notes: '../notes/similarity/math9-similarity-notes-v1.html',
  levels: 3,
  tabs: [T_PROP, T_SCALE, T_SIDE, T_SIM, T_RULE, T_SHADOW, T_MAP]
};
DRILL.boot(PAGE);
