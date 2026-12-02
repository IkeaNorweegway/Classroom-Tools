
/* ===================== PAGE: pictures and tabs ===================== */
const { C, qHTML } = DRILL;
const SQ = { x0: 110, y0: 30, w: 420, h: 360, xmin: -7, xmax: 7, ymin: -6, ymax: 6, lab: 2 };
const NUM = v => Q.val(v);

// y = mx + b, cut to the grid.
function lineD(P, m, b, x1, x2) {
  m = NUM(m); b = NUM(b); const o = P.o;
  let lo = x1 == null ? o.xmin : x1, hi = x2 == null ? o.xmax : x2;
  if (m !== 0) { const xa = (o.ymin - b) / m, xb = (o.ymax - b) / m; lo = Math.max(lo, Math.min(xa, xb)); hi = Math.min(hi, Math.max(xa, xb)); }
  return 'M' + P.X(lo) + ' ' + P.Y(m * lo + b) + 'L' + P.X(hi) + ' ' + P.Y(m * hi + b);
}
function line(A, P, m, b, a) { return A.el('path', Object.assign({ d: lineD(P, m, b), stroke: C.blue, 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none', pathLength: 1 }, a), A.svg); }
function dot(A, x, y, col, r, cls) { return A.el('circle', { cx: x, cy: y, r: r || 7, fill: col, stroke: C.stage, 'stroke-width': 2.5, class: cls || null }, A.svg); }
function yGlow(A, P) { A.el('line', { x1: P.X(0), x2: P.X(0), y1: P.Y(P.o.ymax), y2: P.Y(P.o.ymin), stroke: C.teal, 'stroke-width': 12, opacity: .35, class: 'pulse' }, A.svg); }
// Slope triangle from L to R: run across (white), rise up or down (gold).
function tri(A, P, L, R, o) {
  o = o || {}; const g = A.el('g', { class: o.anim ? 'fade' : null }, A.svg), cx = P.X(R.x), cy = P.Y(L.y), dash = o.dash ? '7 6' : null;
  const runC = o.red ? C.red : C.text, riseC = o.red ? C.red : C.gold;
  A.el('path', { d: 'M' + P.X(L.x) + ' ' + cy + 'H' + cx, stroke: runC, 'stroke-width': 3, fill: 'none', 'stroke-dasharray': dash, 'marker-end': o.red ? 'url(#aR)' : 'url(#aW)' }, g);
  if (R.y !== L.y) A.el('path', { d: 'M' + cx + ' ' + cy + 'V' + P.Y(R.y), stroke: riseC, 'stroke-width': 3, fill: 'none', 'stroke-dasharray': dash, 'marker-end': o.red ? 'url(#aR)' : 'url(#aG)' }, g);
  if (o.nums) {
    A.tx(g, (P.X(L.x) + cx) / 2, cy + (R.y > L.y ? 17 : -17), String(R.x - L.x), { fill: runC, 'font-size': 19 });
    if (R.y !== L.y) A.tx(g, cx + 10, (cy + P.Y(R.y)) / 2, (R.y > L.y ? '+' : '−') + Math.abs(R.y - L.y), { fill: riseC, 'font-size': 19, 'text-anchor': 'start' });
  }
  return g;
}
// m = rise/run in the right margin.
function slopeNote(A, rise, run, x) {
  const g = A.el('g', { class: 'fade' }, A.svg); x = x || 588;
  A.mtx(g, x, 120, 'm =', { 'font-size': 24, fill: C.gold });
  A.frac(g, x, 172, (rise < 0 ? '−' : '') + Math.abs(rise), String(run), { fill: C.gold, 'font-size': 24 });
  const s = Q.q(rise, run);
  if (s.d !== run || s.n !== rise) { A.mtx(g, x, 222, '=', { 'font-size': 24, fill: C.gold }); if (s.d === 1) A.mtx(g, x, 262, Q.str(s), { 'font-size': 26, fill: C.gold }); else A.frac(g, x, 268, (s.n < 0 ? '−' : '') + Math.abs(s.n), String(s.d), { fill: C.gold, 'font-size': 24 }); }
}
function eqHTML(m, b) {
  m = Q.of(m); const one = m.d === 1 && Math.abs(m.n) === 1;
  let s = '<i>y</i> = <span class="cM">' + (m.n === 0 ? '0' : one ? (m.n < 0 ? '−' : '') : qHTML(m)) + '</span><i>x</i>';
  if (b) s += ' <span class="cB">' + (b < 0 ? '− ' : '+ ') + Math.abs(b) + '</span>';
  return s;
}
const ruleSlots = () => ['y =', { k: 'm', tint: 'M', label: 'm, the slope' }, 'x +', { k: 'b', tint: 'B', label: 'b, the y-intercept' }];
function cell(A, x, y, w, s, o) {
  o = o || {}; const g = A.el('g', { class: o.cls || null }, A.svg);
  A.el('rect', { x: x - w / 2, y: y - 20, width: w, height: 40, rx: 8, fill: o.head ? C.panel : C.stage, stroke: o.stroke || C.edge, 'stroke-width': o.stroke ? 2.5 : 1.5, 'stroke-dasharray': o.dash ? '5 4' : null }, g);
  A.mtx(g, x, y + 1, s, { 'font-size': 22, fill: o.fill || C.text, 'font-style': o.head ? 'italic' : null });
  return g;
}
function arc(A, x1, x2, y, up, label, col) {
  const g = A.el('g', { class: 'fade' }, A.svg), h = up ? -10 : 10;
  A.el('path', { d: 'M' + (x1 + 8) + ' ' + y + 'Q' + (x1 + x2) / 2 + ' ' + (y + h * 2) + ' ' + (x2 - 8) + ' ' + y, stroke: col, 'stroke-width': 2.5, fill: 'none', 'marker-end': col === C.gold ? 'url(#aG)' : col === C.teal ? 'url(#aB)' : 'url(#aM)' }, g);
  A.tx(g, (x1 + x2) / 2, y + h * 2 + (up ? -9 : 9), label, { fill: col, 'font-size': 16 });
}
const sgn = n => (n < 0 ? '−' : '+') + Math.abs(n);
const numTxt = n => (n < 0 ? '−' : '') + Math.abs(n);
const ptTxt = (p, hide) => '(' + numTxt(p.x) + ', ' + (hide ? '?' : numTxt(p.y)) + ')';
const RN = v => ROWS.NUM(v);
const RS = s => ROWS.S(s);
function fracVal(v) { v = Q.of(v); return v.d === 1 ? RN(v.n) : ROWS.FR(Math.abs(v.n), v.d, v.n < 0); }
function valParts(v) {
  v = Q.of(v); const out = [];
  if (v.n < 0) out.push(RS('−'));
  out.push(v.d === 1 ? RN(Math.abs(v.n)) : ROWS.FR(Math.abs(v.n), v.d));
  return out;
}
function absCoef(m) {
  m = Q.of(m); const a = Math.abs(m.n);
  if (m.d === 1) return [RN(a)];
  return [ROWS.FR(a, m.d)];
}
function absCoefX(m) {
  m = Q.of(m);
  if (m.d === 1 && Math.abs(m.n) === 1) return [RS('x')];
  return absCoef(m).concat([RS('x')]);
}
function mCoefH(m) {
  m = Q.of(m); const one = m.d === 1 && Math.abs(m.n) === 1;
  return m.n === 0 ? '0' : one ? (m.n < 0 ? '−' : '') : qHTML(m);
}
function leadNum(v) { const out = []; if (v < 0) out.push(RS('−')); out.push(RN(Math.abs(v))); return out; }
function rearrParts(it) {
  const km = Q.mul(Q.of(it.m), it.k), kb = Q.of(it.k * it.b), out = [RN(it.k), RS('y'), RS('=')];
  if (it.flip) {
    out.push.apply(out, leadNum(kb.n));
    if (km.n) { out.push(RS(km.n < 0 ? '−' : '+')); out.push.apply(out, absCoefX(km)); }
  } else {
    if (km.n < 0) out.push(RS('−'));
    out.push.apply(out, absCoefX(km));
    out.push(RS(kb.n < 0 ? '−' : '+'));
    out.push(RN(Math.abs(kb.n)));
  }
  return out;
}
function stdParts(it) {
  const out = [], p = it.p, k = it.k;
  if (p < 0) out.push(RS('−'));
  out.push.apply(out, absCoefX(p));
  out.push(RS(k < 0 ? '−' : '+'));
  if (Math.abs(k) !== 1) out.push(RN(Math.abs(k)));
  out.push(RS('y'), RS('='));
  out.push.apply(out, leadNum(it.c));
  return out;
}
function firstParts(it) {
  const M = Q.of(it.m), out = [RS('y'), RS('=')];
  out.push.apply(out, leadNum(it.b));
  out.push(RS(M.n < 0 ? '−' : '+'));
  out.push.apply(out, absCoefX(M));
  return out;
}
function coefX(m) {
  m = Q.of(m); const one = m.d === 1 && Math.abs(m.n) === 1, out = [];
  if (m.n < 0) out.push(RS('−'));
  if (!one) { if (m.d === 1) out.push(RN(Math.abs(m.n))); else out.push(ROWS.FR(Math.abs(m.n), m.d)); }
  out.push(RS('x'));
  return out;
}
function eqParts(m, b) {
  const out = [RS('y'), RS('=')].concat(coefX(m));
  b = Q.of(b); if (b.n) out.push(RS(b.n < 0 ? '−' : '+'), RN(Math.abs(b.n)));
  return out;
}
function productParts(m, x) {
  m = Q.of(m); const out = [];
  if (m.d === 1) out.push(RN(m.n)); else out.push(ROWS.FR(Math.abs(m.n), m.d, m.n < 0));
  out.push(RS('·'), RN(x));
  return out;
}
function tableCells(A, it, V) {
  const done = V.phase === 'right' || V.phase === 'show', hint = V.phase === 'wrong' || done;
  if (it.form === 'side') {
    cell(A, 110, 60, 56, 'x', { head: true }); cell(A, 180, 60, 56, 'y', { head: true });
    it.xs.forEach((x, i) => { const y = 106 + i * 46; cell(A, 110, y, 62, A.fmt(x)); cell(A, 180, y, 62, A.fmt(it.ys[i]), { fill: C.yellow }); });
    if (hint) {
      [0, 1].forEach(i => { const y = 106 + i * 46; A.el('rect', { x: 76, y: y - 23, width: 138, height: 46, rx: 9, fill: 'none', stroke: C.gold, 'stroke-width': 2.5, class: 'fade' }, A.svg); });
      const dx = it.xs[1] - it.xs[0], dy = it.ys[1] - it.ys[0];
      A.el('path', { d: 'M70 128Q50 152 70 176', stroke: C.muted, 'stroke-width': 2.5, fill: 'none', 'marker-end': 'url(#aM)' }, A.svg);
      A.tx(A.svg, 40, 152, sgn(dx), { fill: C.muted, 'font-size': 16 });
      A.el('path', { d: 'M220 128Q240 152 220 176', stroke: C.gold, 'stroke-width': 2.5, fill: 'none', 'marker-end': 'url(#aG)' }, A.svg);
      A.tx(A.svg, 254, 152, sgn(dy), { fill: C.gold, 'font-size': 16 });
    }
  } else {
    const n = it.xs.length + 1, cw = 70, x0 = 320 - (n - 1) * cw / 2, X = i => x0 + i * cw;
    cell(A, X(0), 70, 56, 'x', { head: true }); cell(A, X(0), 118, 56, 'y', { head: true });
    it.xs.forEach((x, i) => { cell(A, X(i + 1), 70, 62, A.fmt(x)); cell(A, X(i + 1), 118, 62, A.fmt(it.ys[i]), { fill: C.yellow }); });
    if (hint) {
      const dx = it.xs[1] - it.xs[0], dy = it.ys[1] - it.ys[0];
      arc(A, X(1), X(2), 70 - 21, true, sgn(dx), C.muted); arc(A, X(1), X(2), 118 + 21, false, sgn(dy), C.gold);
    }
  }
  if (!done) return;
  const dx = it.xs[1] - it.xs[0], dy = it.ys[1] - it.ys[0], M = Q.of(it.m);
  const p1 = dx === 1 || M.d === dx ? [RS('m'), RS('=')].concat(valParts(M)) : [RS('m'), RS('='), { top: [RN(dy)], bot: [RN(dx)] }, RS('=')].concat(valParts(M));
  const p2 = [RS('b'), RS('='), RN(it.ys[0]), RS('−')].concat(productParts(M, it.xs[0]), [RS('='), RN(it.b)]);
  const p3 = eqParts(M, it.b);
  const sx = it.form === 'side' ? 430 : 320;
  const ys = it.form === 'side' ? [120, 210, 300] : [208, 292, 372];
  ROWS.row(A, sx, ys[0], p1, 24); ROWS.row(A, sx, ys[1], p2, 24); ROWS.row(A, sx, ys[2], p3, 24, null, C.green);
}

/* LR1 Table -> rule */
const T_TABLE = {
  id: 'table', code: 'LR1', name: 'Table', sec: 1, q: 'Write the rule', kind: 'slots',
  gen: MODEL.genTable, typeOf: it => it.form || ((it.x0 > 0 ? "late" : "zero") + (it.m < 0 ? "-" : "+")), slots: ruleSlots, check: MODEL.checkRule,
  answer: it => ({ m: Q.of(it.m), b: Q.of(it.b) }),
  draw(A, it, V) {
    if (it.form) return tableCells(A, it, V);
    const cw = 70, X = i => 260 + i * cw, r1 = 64, r2 = 110, done = V.phase === 'right' || V.phase === 'show', code = V.res && V.res.code;
    it.xs.forEach((x, i) => { cell(A, X(i), r1, 62, A.fmt(x)); cell(A, X(i), r2, 62, A.fmt(it.ys[i]), { fill: C.yellow, stroke: done && it.x0 === 0 && i === 0 ? C.teal : null }); });
    const showChange = done || (V.phase === 'wrong' && ['m', 'sign', 'recip', 'other', 'swap'].includes(code));
    const showStart = done || (V.phase === 'wrong' && ['yval', 'b', 'bsign', 'swap', 'other'].includes(code));
    const hx = X(-(showStart && it.x0 > 0 ? it.x0 : 0) - 1);
    cell(A, hx, r1, 56, 'x', { head: true }); cell(A, hx, r2, 56, 'y', { head: true });
    if (showChange) for (let i = 0; i < 4; i++) { arc(A, X(i), X(i + 1), r1 - 21, true, '+1', C.muted); arc(A, X(i), X(i + 1), r2 + 21, false, sgn(it.m), C.gold); }
    if (showStart && it.x0 > 0) {
      for (let k = 1; k <= it.x0; k++) {
        const i = -k; cell(A, X(i), r1, 62, A.fmt(it.xs[0] - k), { dash: true, fill: C.muted, cls: 'fade' });
        const last = k === it.x0;
        cell(A, X(i), r2, 62, last ? (done ? A.fmt(it.b) : '?') : (done ? A.fmt(it.ys[0] - k * it.m) : '?'), { dash: true, fill: last ? C.teal : C.muted, stroke: last ? C.teal : null, cls: 'fade' });
        if (done) arc(A, X(i + 1), X(i), r2 + 21, false, sgn(-it.m), C.teal);
      }
    } else if (showStart && it.x0 === 0 && V.phase === 'wrong') cell(A, X(0), r2, 62, A.fmt(it.ys[0]), { fill: C.yellow, stroke: C.teal, cls: 'pulse' });
    // the same points on a grid
    const vals = it.ys.concat([it.b, 0]); let lo = Math.min(...vals) - 1, hi = Math.max(...vals) + 1;
    const ys = hi - lo > 30 ? 5 : hi - lo > 14 ? 2 : 1; lo = Math.floor(lo / ys) * ys; hi = Math.ceil(hi / ys) * ys;
    const P = A.plane(A.svg, { x0: 150, y0: 180, w: 420, h: 214, xmin: -1, xmax: 7, ymin: lo, ymax: hi, ystep: ys, lab: 2, labx: 1 });
    if (done) {
      line(A, P, it.m, it.b, { class: V.anim ? 'draw' : null });
      dot(A, P.X(0), P.Y(it.b), C.teal, 8, V.anim ? 'pop' : null);
      A.tx(A.svg, P.X(0) + (it.m < 0 ? 14 : -14), P.Y(it.b) - 14, 'b', { fill: C.teal, 'font-size': 18, 'font-style': 'italic', class: 'm' });
    }
    it.xs.forEach((x, i) => dot(A, P.X(x), P.Y(it.ys[i]), C.yellow, 6));
  }
};

function drawSlope3(A, it, V) {
  const done = V.phase === 'right' || V.phase === 'show';
  if (it.form === 'scale') {
    const P = A.plane(A.svg, { x0: 110, y0: 30, w: 420, h: 350, xmin: 0, xmax: 8 * it.xs, ymin: 0, ymax: 8 * it.ys, xstep: it.xs, ystep: it.ys, lab: 2 });
    const L = it.P.x < it.Q.x ? it.P : it.Q, R = L === it.P ? it.Q : it.P;
    if (V.phase === 'wrong') tri(A, P, L, R, { dash: true, anim: true });
    if (done) { tri(A, P, L, R, { nums: true, anim: V.anim }); slopeNote(A, R.y - L.y, R.x - L.x); }
    [it.P, it.Q].forEach(p => dot(A, P.X(p.x), P.Y(p.y), C.yellow, 8));
    return;
  }
  if (it.form === 'coords') {
    A.mtx(A.svg, 320, 80, ptTxt(it.P) + ' and ' + ptTxt(it.Q), { 'font-size': 38 });
    const S = Q.q(it.rise, it.run), M = Q.of(S);
    if (V.phase !== 'ask') ROWS.row(A, 320, 175, [RS('m'), RS('='), { top: [RN(it.Q.y), RS('−'), RN(it.P.y)], bot: [RN(it.Q.x), RS('−'), RN(it.P.x)] }], 30);
    if (done) {
      if (M.d !== it.run || M.n !== it.rise) ROWS.row(A, 320, 275, [RS('m'), RS('='), { top: [RN(it.rise)], bot: [RN(it.run)] }], 30);
      ROWS.row(A, 320, M.d !== it.run || M.n !== it.rise ? 365 : 285, [RS('m'), RS('=')].concat(valParts(M)), 30, null, C.green);
    }
    return;
  }
  const M = Q.of(it.m), py = it.P.y, rise = it.rise;
  A.mtx(A.svg, 148, 70, 'm =', { 'font-size': 26, fill: C.gold });
  if (M.d === 1) A.mtx(A.svg, 215, 70, numTxt(M.n), { 'font-size': 26, fill: C.gold });
  else {
    if (M.n < 0) A.mtx(A.svg, 196, 70, '−', { 'font-size': 26, fill: C.gold });
    A.frac(A.svg, 215, 70, numTxt(Math.abs(M.n)), String(M.d), { 'font-size': 22, fill: C.gold });
  }
  A.mtx(A.svg, 400, 70, ptTxt(it.P) + ' and ' + ptTxt(it.Q, true), { 'font-size': 24 });
  if (V.phase !== 'ask') A.mtx(A.svg, 320, 160, 'run: ' + numTxt(it.Q.x) + ' − ' + numTxt(it.P.x) + ' = ' + numTxt(it.run), { 'font-size': 24 });
  if (done) {
    ROWS.row(A, 320, 250, valParts(M).concat([RS('·'), RN(it.run), RS('='), RN(rise)]), 26);
    ROWS.row(A, 320, 340, [RN(py), RS(rise < 0 ? '−' : '+'), RN(Math.abs(rise)), RS('='), RN(it.Q.y)], 26, null, C.green);
  }
}

/* LR2 Slope from two points */
const T_SLOPE = {
  id: 'slope', code: 'LR2', name: 'Slope', sec: 2, q: it => it.form === 'miss' ? 'Find the missing number' : 'Find the slope', kind: 'slots',
  gen: MODEL.genSlope, typeOf: it => it.form || (it.rise < 0 ? "down" : it.rise === 0 ? "flat" : "up"),
  slots: it => it.form === 'miss' ? ['y =', { k: 'y', label: 'missing y' }] : ['m =', { k: 'm', tint: 'M', wide: true, label: 'slope' }],
  check: MODEL.checkSlope,
  answer: it => it.form === 'miss' ? ({ y: Q.q(it.Q.y) }) : ({ m: Q.q(it.rise, it.run) }),
  prompt: it => {
    if (it.form === 'coords') return ptTxt(it.P) + ' and ' + ptTxt(it.Q);
    if (it.form === 'miss') return '<i>m</i> = ' + qHTML(it.m) + ', ' + ptTxt(it.P) + ' and ' + ptTxt(it.Q, true);
    return '';
  },
  draw(A, it, V) {
    if (it.form) return drawSlope3(A, it, V);
    const P = A.plane(A.svg, SQ), L = it.P.x < it.Q.x ? it.P : it.Q, R = L === it.P ? it.Q : it.P, done = V.phase === 'right' || V.phase === 'show';
    if (V.phase === 'wrong') tri(A, P, L, R, { dash: true, anim: true });
    if (done) { tri(A, P, L, R, { nums: true, anim: V.anim }); slopeNote(A, it.rise, it.run); }
    [it.P, it.Q].forEach(p => {
      dot(A, P.X(p.x), P.Y(p.y), C.yellow, 8);
      A.tx(A.svg, P.X(p.x) + (p === L ? -10 : 10), P.Y(p.y) + (p.y >= (p === L ? R : L).y ? -18 : 18), '(' + A.fmt(p.x) + ', ' + A.fmt(p.y) + ')', { 'font-size': 15, fill: C.muted, 'text-anchor': p === L ? 'end' : 'start' });
    });
  }
};

function drawGraph3(A, it, V) {
  const wide = it.form === 'rearr' || it.form === 'std';
  const box = wide ? { x0: 110, y0: 76, w: 420, h: 314, xmin: -7, xmax: 7, ymin: -6, ymax: 6, lab: 2 } : SQ;
  const P = A.plane(A.svg, box), pts = V.resp.pts || [], code = V.res && V.res.code, done = V.phase === 'right' || V.phase === 'show';
  if (it.form !== 'pt' && V.phase === 'wrong' && ['xaxis', 'b', 'bsign', 'other', 'vert', 'divk', 'xsign', 'swapped'].includes(code)) yGlow(A, P);
  if (pts.length === 2 && pts[0].x !== pts[1].x && V.phase !== 'right') {
    const s = Q.q(pts[1].y - pts[0].y, pts[1].x - pts[0].x), b = Q.sub(Q.q(pts[0].y), Q.mul(s, pts[0].x));
    line(A, P, s, b, { stroke: V.phase === 'ask' ? C.muted : C.red, 'stroke-width': 3, 'stroke-dasharray': '8 7', pathLength: null });
    if (V.phase === 'wrong' && ['sign', 'recip', 'slope', 'order', 'top'].includes(code)) { const L = pts[0].x < pts[1].x ? pts[0] : pts[1], R = L === pts[0] ? pts[1] : pts[0]; tri(A, P, L, R, { red: true, nums: true, dash: true, anim: true }); }
  }
  if (done) {
    line(A, P, it.m, it.b, { class: V.anim ? 'draw' : null });
    const [O, E] = it.at;
    const L = O.x <= E.x ? O : E, R = L === O ? E : O;
    tri(A, P, L, R, { nums: true, anim: V.anim });
    dot(A, P.X(O.x), P.Y(O.y), C.teal, 8, V.anim ? 'pop' : null);
    if (wide) ROWS.row(A, 320, 36, eqParts(it.m, it.b), 22, null, C.green);
  }
  pts.forEach(p => dot(A, P.X(p.x), P.Y(p.y), C.yellow, 8));
  if (!A.locked) {
    const hit = A.el('rect', { x: box.x0 - 10, y: box.y0 - 10, width: box.w + 20, height: box.h + 20, fill: 'transparent', class: 'hit' }, A.svg);
    hit.addEventListener('click', e => {
      const c = A.pt(e), g = P.inv(c.x, c.y), p = { x: Math.max(-7, Math.min(7, Math.round(g.x))), y: Math.max(-6, Math.min(6, Math.round(g.y))) };
      const list = (A.resp.pts || []).slice(), i = list.findIndex(u => u.x === p.x && u.y === p.y);
      if (i >= 0) list.splice(i, 1); else if (list.length < 2) list.push(p); else list[1] = p;
      A.set('pts', list);
    });
  }
}

/* LR3 Equation -> graph: tap two grid points */
const T_GRAPH = {
  id: 'graph', code: 'LR3', name: 'Graph it', sec: 3, q: 'Tap two points on the line', kind: 'custom',
  gen: MODEL.genGraph, typeOf: it => it.form || ((it.m.d > 1 ? "frac" : "int") + (it.m.n < 0 ? "-" : "+")),
  prompt: it => !it.form ? eqHTML(it.m, it.b) : it.form === 'pt' ? '<i>m</i> = ' + qHTML(it.m) + ', ' + ptTxt(it.p) : ROWS.rowHTML(it.form === 'rearr' ? rearrParts(it) : it.form === 'std' ? stdParts(it) : firstParts(it)),
  panel(box, it, A) {
    const s = document.createElement('div'); s.className = 'seg';
    s.innerHTML = '<button type="button" aria-label="Clear points" title="Clear">⟲</button>';
    s.firstChild.addEventListener('click', () => { if (!A.locked) A.set('pts', []); });
    box.appendChild(s);
  },
  ready: r => (r.pts || []).length < 2 ? 'Tap 2 points' : '',
  check: (it, r) => MODEL.checkGraph(it, r.pts),
  answer: it => it.form ? ({ pts: it.at }) : ({ pts: [{ x: 0, y: it.b }, { x: it.m.d, y: it.b + it.m.n }] }),
  draw(A, it, V) {
    if (it.form) return drawGraph3(A, it, V);
    const P = A.plane(A.svg, SQ), pts = V.resp.pts || [], code = V.res && V.res.code, done = V.phase === 'right' || V.phase === 'show';
    if (V.phase === 'wrong' && ['xaxis', 'b', 'bsign', 'other', 'vert'].includes(code)) yGlow(A, P);
    if (pts.length === 2 && pts[0].x !== pts[1].x && !(V.phase === 'right')) {
      const s = Q.q(pts[1].y - pts[0].y, pts[1].x - pts[0].x), b = Q.sub(Q.q(pts[0].y), Q.mul(s, pts[0].x));
      line(A, P, s, b, { stroke: V.phase === 'ask' ? C.muted : C.red, 'stroke-width': 3, 'stroke-dasharray': '8 7', pathLength: null });
      if (V.phase === 'wrong' && ['sign', 'recip', 'slope'].includes(code)) { const L = pts[0].x < pts[1].x ? pts[0] : pts[1], R = L === pts[0] ? pts[1] : pts[0]; tri(A, P, L, R, { red: true, nums: true, dash: true, anim: true }); }
    }
    if (done) {
      line(A, P, it.m, it.b, { class: V.anim ? 'draw' : null });
      tri(A, P, { x: 0, y: it.b }, { x: it.m.d, y: it.b + it.m.n }, { nums: true, anim: V.anim });
      dot(A, P.X(0), P.Y(it.b), C.teal, 8, V.anim ? 'pop' : null);
    }
    pts.forEach(p => dot(A, P.X(p.x), P.Y(p.y), C.yellow, 8));
    if (!A.locked) {
      const hit = A.el('rect', { x: SQ.x0 - 10, y: SQ.y0 - 10, width: SQ.w + 20, height: SQ.h + 20, fill: 'transparent', class: 'hit' }, A.svg);
      hit.addEventListener('click', e => {
        const c = A.pt(e), g = P.inv(c.x, c.y), p = { x: Math.max(-7, Math.min(7, Math.round(g.x))), y: Math.max(-6, Math.min(6, Math.round(g.y))) };
        const list = (A.resp.pts || []).slice(), i = list.findIndex(u => u.x === p.x && u.y === p.y);
        if (i >= 0) list.splice(i, 1); else if (list.length < 2) list.push(p); else list[1] = p;
        A.set('pts', list);
      });
    }
  }
};

/* LR3 Graph -> equation */
function coefOperand(M) { M = Q.of(M); return M.d === 1 ? RN(M.n) : ROWS.FR(Math.abs(M.n), M.d, M.n < 0); }
function drawRead3(A, it, V) {
  const done = V.phase === 'right' || V.phase === 'show', code = V.res && V.res.code;
  const M = Q.of(it.m);
  if (it.form === 'scale') {
    const P = A.plane(A.svg, { x0: 110, y0: 30, w: 420, h: 350, xmin: 0, xmax: 8 * it.xs, ymin: 0, ymax: 8 * it.ys, xstep: it.xs, ystep: it.ys, lab: 2 });
    const [L, R] = it.pts;
    if (V.phase === 'wrong' && ['b', 'bsign', 'other', 'yval', 'xaxis', 'swap'].includes(code)) yGlow(A, P);
    line(A, P, M, it.b);
    if (V.phase === 'wrong' && ['sign', 'recip', 'm', 'scale', 'other', 'swap'].includes(code)) tri(A, P, L, R, { dash: true, anim: true });
    if (done) {
      tri(A, P, L, R, { nums: true, anim: V.anim }); slopeNote(A, R.y - L.y, R.x - L.x);
      dot(A, P.X(0), P.Y(it.b), C.teal, 9, V.anim ? 'pop' : null);
      A.tx(A.svg, P.X(0) + 10, P.Y(it.b) + (M.n > 0 ? 20 : -16), 'b = ' + A.fmt(it.b), { fill: C.teal, 'font-size': 17, 'text-anchor': 'start' });
    }
    it.pts.forEach(p => dot(A, P.X(p.x), P.Y(p.y), C.text, 6));
    return;
  }
  if (it.form === 'win') {
    const P = A.plane(A.svg, { x0: 110, y0: 30, w: 420, h: 315, xmin: 2, xmax: 10, ymin: it.ymin, ymax: it.ymin + 8, lab: 1 });
    [[P.X(2), P.Y(Math.max(0, it.ymin)) + 14, 2, 'middle'], [P.X(2) - 8, P.Y(it.ymin), it.ymin, 'end']].concat(it.ymin < 0 ? [[P.X(2) - 8, P.Y(0), 0, 'end']] : []).forEach(([x, y, v, a]) => A.tx(A.svg, x, y, A.fmt(v), { 'font-size': 13, fill: C.tick, 'text-anchor': a }));
    const [L, R] = it.pts;
    line(A, P, M, it.b);
    if (V.phase === 'wrong' && ['sign', 'recip', 'm', 'win', 'other', 'swap'].includes(code)) tri(A, P, L, R, { dash: true, anim: true });
    if (done) {
      tri(A, P, L, R, { nums: true, anim: V.anim }); slopeNote(A, R.y - L.y, R.x - L.x);
      ROWS.row(A, 320, 396, [RS('b'), RS('='), RN(L.y), RS('−'), coefOperand(M), RS('·'), RN(L.x), RS('='), RN(it.b)], 24);
    }
    it.pts.forEach(p => dot(A, P.X(p.x), P.Y(p.y), C.text, 6));
    return;
  }
  if (it.form === 'two') {
    const [a, c] = it.pts;
    A.mtx(A.svg, 320, 50, ptTxt(a) + ' and ' + ptTxt(c), { 'font-size': 28 });
    if (V.phase !== 'ask') ROWS.row(A, 320, 122, [RS('m'), RS('='), { top: [RN(c.y), RS('−'), RN(a.y)], bot: [RN(c.x), RS('−'), RN(a.x)] }], 28);
    if (done) {
      ROWS.row(A, 320, 204, [RS('m'), RS('=')].concat(valParts(M)), 24);
      ROWS.row(A, 320, 288, [RS('b'), RS('='), RN(a.y), RS('−'), coefOperand(M), RS('·'), RN(a.x), RS('='), RN(it.b)], 24);
      ROWS.row(A, 320, 368, eqParts(M, it.b), 24, null, C.green);
    }
    return;
  }
  A.mtx(A.svg, 190, 70, 'm =', { 'font-size': 26, fill: C.gold });
  if (M.d === 1) A.mtx(A.svg, 250, 70, numTxt(M.n), { 'font-size': 26, fill: C.gold });
  else {
    if (M.n < 0) A.mtx(A.svg, 231, 70, '−', { 'font-size': 26, fill: C.gold });
    A.frac(A.svg, 250, 70, numTxt(Math.abs(M.n)), String(M.d), { 'font-size': 22, fill: C.gold });
  }
  A.mtx(A.svg, 420, 70, ptTxt(it.p), { 'font-size': 26 });
  if (V.phase !== 'ask') {
    const hint = [RN(it.p.y), RS('=')];
    if (M.n < 0) hint.push(RS('−'));
    hint.push.apply(hint, absCoef(M));
    hint.push(RS('·'), RN(it.p.x), RS('+'), RS('b'));
    ROWS.row(A, 320, 160, hint, 26);
  }
  if (done) {
    const mx = Q.val(Q.mul(M, it.p.x));
    ROWS.row(A, 320, 250, [RS('b'), RS('='), RN(it.p.y), RS('−'), RN(mx), RS('='), RN(it.b)], 26);
    ROWS.row(A, 320, 330, eqParts(M, it.b), 26, null, C.green);
  }
}

const T_READ = {
  id: 'read', code: 'LR3', name: 'Equation', sec: 3, q: 'Write the equation', kind: 'slots',
  gen: MODEL.genRead, typeOf: it => it.form || ((it.m.d > 1 ? "frac" : "int") + (it.m.n < 0 ? "-" : "+") + (it.xint != null ? "x" : "")),
  slots: it => it.form === 'mpt' ? ['y = ', { h: mCoefH(it.m) }, 'x +', { k: 'b', tint: 'B', label: 'b' }] : ruleSlots(), check: MODEL.checkRule,
  answer: it => it.form === 'mpt' ? ({ b: Q.of(it.b) }) : ({ m: Q.of(it.m), b: Q.of(it.b) }),
  prompt: it => it.form === 'mpt' ? '<i>m</i> = ' + qHTML(it.m) + ', ' + ptTxt(it.p) : '',
  draw(A, it, V) {
    if (it.form) return drawRead3(A, it, V);
    const P = A.plane(A.svg, SQ), code = V.res && V.res.code, done = V.phase === 'right' || V.phase === 'show';
    const [L, R] = it.pts;
    if (V.phase === 'wrong' && ['xaxis', 'b', 'bsign', 'swap', 'other', 'yval'].includes(code)) yGlow(A, P);
    line(A, P, it.m, it.b);
    if (V.phase === 'wrong' && ['sign', 'recip', 'm', 'other', 'swap'].includes(code)) tri(A, P, L, R, { dash: true, anim: true });
    if (done) {
      tri(A, P, L, R, { nums: true, anim: V.anim }); slopeNote(A, R.y - L.y, R.x - L.x);
      dot(A, P.X(0), P.Y(it.b), C.teal, 9, V.anim ? 'pop' : null);
      A.tx(A.svg, P.X(0) + (Q.val(it.m) < 0 ? 14 : -14), P.Y(it.b) - 16, 'b = ' + A.fmt(it.b), { fill: C.teal, 'font-size': 17, 'text-anchor': Q.val(it.m) < 0 ? 'start' : 'end' });
    }
    it.pts.forEach(p => dot(A, P.X(p.x), P.Y(p.y), C.text, 6));
  }
};

/* LR4 Direct or partial */
function varSign(v, abs) { return [RS(v < 0 ? '−' : '+'), RN(Math.abs(v))]; }
function drawVary3(A, it, V) {
  const done = V.phase === 'right' || V.phase === 'show', M = Q.of(it.m);
  if (it.form === 'br') {
    const r1 = [RS('y'), RS('=')];
    if (M.n < 0) r1.push(RS('−'));
    r1.push.apply(r1, absCoef(M));
    r1.push(RS('('), RS('x'));
    r1.push.apply(r1, varSign(it.c));
    r1.push(RS(')'));
    r1.push.apply(r1, varSign(it.k));
    const r2 = [RS('y'), RS('=')];
    if (M.n < 0) r2.push(RS('−'));
    r2.push.apply(r2, absCoefX(M));
    r2.push.apply(r2, varSign(it.m * it.c));
    r2.push.apply(r2, varSign(it.k));
    ROWS.drawRows(A, [{ p: r1 }, { p: r2 }, { p: eqParts(M, it.b), col: C.green }], V);
    return;
  }
  if (it.form === 'moved') {
    const r1 = [RS('y')];
    r1.push.apply(r1, varSign(it.c));
    r1.push(RS('='));
    if (M.n < 0) r1.push(RS('−'));
    r1.push.apply(r1, absCoefX(M));
    r1.push.apply(r1, varSign(it.d));
    const r2 = [RS('y'), RS('=')];
    if (M.n < 0) r2.push(RS('−'));
    r2.push.apply(r2, absCoefX(M));
    r2.push.apply(r2, varSign(it.d));
    r2.push(RS(it.c > 0 ? '−' : '+'), RN(Math.abs(it.c)));
    ROWS.drawRows(A, [{ p: r1 }, { p: r2 }, { p: eqParts(M, it.b), col: C.green }], V);
    return;
  }
  if (it.form === 'std') {
    const r1 = stdParts(it), r2 = [];
    if (it.p < 0) r2.push(RS('−'));
    r2.push(RN(Math.abs(it.p)), RS('·'), ROWS.NUM(0, C.gold), RS(it.k < 0 ? '−' : '+'));
    if (Math.abs(it.k) !== 1) r2.push(RN(Math.abs(it.k)));
    r2.push(RS('y'), RS('='), RN(it.c));
    const r3 = it.direct ? [RS('y'), RS('='), RN(0)] : [RS('y'), RS('=')].concat(valParts(Q.q(it.c, it.k)));
    ROWS.drawRows(A, [{ p: r1 }, { p: r2 }, { p: r3, col: C.green }], V);
    return;
  }
  if (it.form === 'gap') {
    const X = i => 176 + i * 120;
    cell(A, 80, 170, 60, 'x', { head: true }); cell(A, 80, 222, 60, 'y', { head: true });
    it.xs.forEach((x, i) => { cell(A, X(i), 170, 108, A.fmt(x)); cell(A, X(i), 222, 108, A.fmt(it.ys[i]), { fill: C.yellow }); });
    if (done) it.xs.forEach((x, i) => {
      const v = Q.q(it.ys[i], x);
      ROWS.row(A, X(i), 290, v.d === x ? valParts(v) : [{ top: [RN(it.ys[i])], bot: [RN(x)] }, RS('=')].concat(valParts(v)), 22);
    });
    return;
  }
  A.mtx(A.svg, 320, 130, ptTxt(it.pts[0]) + ' and ' + ptTxt(it.pts[1]), { 'font-size': 28 });
  if (done) it.pts.forEach((p, i) => {
    const v = Q.q(p.y, p.x);
    ROWS.row(A, i ? 420 : 220, 250, v.d === p.x ? valParts(v) : [{ top: [RN(p.y)], bot: [RN(p.x)] }, RS('=')].concat(valParts(v)), 26);
  });
}

const T_VARY = {
  id: 'vary', code: 'LR4', name: 'Direct?', sec: 4, q: 'Direct or partial?', kind: 'choice',
  gen: MODEL.genVary,
  choices: () => [{ v: 'direct', label: 'Direct' }, { v: 'partial', label: 'Partial' }],
  check: MODEL.checkVary,
  answer: it => ({ v: it.direct ? 'direct' : 'partial' }),
  draw(A, it, V) {
    if (['br', 'moved', 'std', 'gap', 'two'].includes(it.form)) return drawVary3(A, it, V);
    const done = V.phase !== 'ask';
    if (it.rep === 'graph') {
      const ys = [0, 10].map(x => it.m * x + it.b).concat([0, it.b]);
      let lo = Math.min(...ys), hi = Math.max(...ys); const st = hi - lo > 40 ? 10 : hi - lo > 20 ? 5 : 2;
      lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st + (hi % st === 0 ? st : 0);
      const P = A.plane(A.svg, { x0: 120, y0: 26, w: 420, h: 360, xmin: -1, xmax: 10, ymin: Math.min(lo, -st), ymax: hi, ystep: st, lab: 1, labx: 2 });
      A.el('path', { d: lineD(P, it.m, it.b, 0, 10), stroke: C.blue, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, A.svg);
      dot(A, P.X(0), P.Y(it.b), C.blue, 6);
      if (done) {
        A.el('circle', { cx: P.X(0), cy: P.Y(it.b), r: 16, fill: 'none', stroke: C.teal, 'stroke-width': 3, class: V.anim ? 'pop' : null }, A.svg);
        A.tx(A.svg, P.X(0) + 22, P.Y(it.b) + (it.m > 0 ? 18 : -18), '(0, ' + A.fmt(it.b) + ')', { fill: C.teal, 'font-size': 18, 'text-anchor': 'start' });
      }
    } else if (it.rep === 'table') {
      const cw = 76, X = i => 260 + i * cw;
      cell(A, 110, 170, 60, 'x', { head: true }); cell(A, 110, 222, 60, 'y', { head: true });
      it.xs.forEach((x, i) => { cell(A, X(i), 170, 68, A.fmt(x)); cell(A, X(i), 222, 68, A.fmt(it.ys[i]), { fill: C.yellow }); });
      if (done) {
        if (it.xs[0] === 0) cell(A, X(0), 222, 68, A.fmt(it.ys[0]), { fill: C.teal, stroke: C.teal, cls: 'pop' });
        else { cell(A, 184, 170, 60, '0', { dash: true, fill: C.muted, cls: 'fade' }); cell(A, 184, 222, 60, A.fmt(it.b), { dash: true, fill: C.teal, stroke: C.teal, cls: 'pop' }); }
        A.tx(A.svg, 320, 300, '(0, ' + A.fmt(it.b) + ')', { fill: C.teal, 'font-size': 22, class: 'fade' });
      }
    } else {
      const t = A.el('text', { x: 320, y: 190, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'm', 'font-size': 54, fill: C.text }, A.svg);
      const span = (s, a) => { const e = A.el('tspan', a || {}, t); e.textContent = s; };
      const mx = (it.m === 1 ? '' : String(it.m)), bcol = done ? { fill: C.teal } : {};
      span('y', { 'font-style': 'italic' }); span(' = ');
      if (it.form === 'bmx') { span(A.fmt(it.b), bcol); span((it.m < 0 ? ' − ' : ' + ') + (Math.abs(it.m) === 1 ? '' : Math.abs(it.m))); span('x', { 'font-style': 'italic' }); }
      else { span(it.m < 0 ? '−' + (it.m === -1 ? '' : Math.abs(it.m)) : mx); span('x', { 'font-style': 'italic' }); if (it.b) span((it.b < 0 ? ' − ' : ' + ') + Math.abs(it.b), bcol); }
      if (done) A.mtx(A.svg, 320, 280, 'b = ' + A.fmt(it.b), { fill: C.teal, 'font-size': 30, class: 'm fade' });
    }
  }
};

const PAGE = {
  key: 'math9-linear-relations-trainer-v1', course: 'Math 9 · Algebra', title: 'Linear Relations', levels: 3,
  notes: '../notes/linear-relations/math9-linear-relations-notes-answers-v1.html',
  tabs: [T_TABLE, T_SLOPE, T_GRAPH, T_READ, T_VARY]
};
DRILL.boot(PAGE);
