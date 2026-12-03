
/* ===================== PAGE: pictures and tabs ===================== */
const { C, qHTML, fracHTML, mathHTML } = DRILL;
const { S, NUM } = ROWS;
const { sg, SYM } = MODEL;
const fm = v => Q.str(v);
const coef = a => a === 1 ? 'x' : a === -1 ? '−x' : fm(a) + 'x';
function side(s) {
  const k = Q.of(s.k || 0), kv = Q.val(k);
  if (!s.x) return fm(k);
  return coef(s.x) + (kv === 0 ? '' : (kv < 0 ? ' − ' : ' + ') + fm(Q.q(Math.abs(k.n), k.d)));
}
const eqStr = (L, R) => side(L) + ' = ' + side(R);
const cHTML = a => a === 1 ? '' : a === -1 ? '−' : (a < 0 ? '−' : '') + Math.abs(a);
const kHTML = (k, first) => { k = Q.of(k); const v = Q.val(k); if (v === 0 && !first) return ''; const abs = Q.q(Math.abs(k.n), k.d); return (first ? (v < 0 ? '−' : '') : (v < 0 ? ' − ' : ' + ')) + qHTML(abs); };
function pill(A, p, x, y, s, col) {
  const g = A.el('g', { class: 'pop' }, p), w = 18 + String(s).length * 12;
  A.el('rect', { x: x - w / 2, y: y - 16, width: w, height: 32, rx: 16, fill: '#2a2110', stroke: col || C.gold, 'stroke-width': 2 }, g);
  A.mtx(g, x, y + 1, s, { 'font-size': 21, fill: col || C.gold });
  return g;
}

/* ---------- parts helpers for the rows kit (Level 3) ---------- */
function pushX(P, a, col) {
  if (!a) return P;
  const c = (Math.abs(a) === 1 ? '' : Math.abs(a)) + 'x';
  if (!P.length) { if (a < 0) P.push(S('−', col), S(c, col)); else P.push(S(c, col)); }
  else P.push(S(a < 0 ? '−' : '+', col), S(c, col));
  return P;
}
function pushNum(P, v, col) {
  if (!v) { if (!P.length) P.push(S('0', col)); return P; }
  if (!P.length) { if (v < 0) P.push(S('−', col), S(-v, col)); else P.push(S(v, col)); }
  else P.push(S(v < 0 ? '−' : '+', col), S(Math.abs(v), col));
  return P;
}
function lin(a, c) { const P = []; pushX(P, a); pushNum(P, c); return P; }
function br(a, p, c) {
  const P = [];
  if (a !== 1) { if (a === -1) P.push(S('−')); else if (a < 0) P.push(S('−'), S(-a)); else P.push(S(a)); }
  P.push({ open: true }); P.push(...lin(p, c)); P.push({ close: true });
  return P;
}
const opMove = c => c > 0 ? '−' + c : '+' + (-c);
const opDiv = a => a < 0 ? '÷ (' + sg(a) + ')' : '÷ ' + a;
const ansRow = (k, c0) => { const P = []; pushX(P, k); pushNum(P, c0); return P; };

/* ---------- the balance, with the written steps beside it ---------- */
function blocks(A, p, cx, baseY, s) {
  const list = [], xn = s.x || 0, k = Q.of(s.k || 0), kv = Q.val(k);
  if (xn) { if (Math.abs(xn) <= 4) for (let i = 0; i < Math.abs(xn); i++) list.push({ w: 40, t: xn > 0 ? 'x' : '−x', c: xn > 0 ? C.blue : C.red }); else list.push({ w: 64, t: coef(xn), c: xn > 0 ? C.blue : C.red }); }
  if (kv !== 0 || !xn) { const t = fm(k); list.push({ w: 26 + t.length * 15, t, c: kv > 0 ? C.yellow : kv < 0 ? C.red : C.muted }); }
  const rows = [[]]; let w = 0;
  list.forEach(b => { if (w + b.w > 160 && rows[rows.length - 1].length) { rows.push([]); w = 0; } rows[rows.length - 1].push(b); w += b.w + 5; });
  rows.forEach((row, r) => {
    const tw = row.reduce((s2, b) => s2 + b.w + 5, -5); let x = cx - tw / 2; const y = baseY - 46 * (r + 1);
    row.forEach(b => {
      A.el('rect', { x, y, width: b.w, height: 40, rx: 7, fill: b.c, 'fill-opacity': .18, stroke: b.c, 'stroke-width': 2.5 }, p);
      A.mtx(p, x + b.w / 2, y + 20, b.t, { 'font-size': 24, fill: b.c });
      x += b.w + 5;
    });
  });
}
function balance(A, p, L, R, op) {
  const cx = 210, by = 118, py = 296;
  A.el('path', { d: 'M' + cx + ' ' + by + 'l-22 34h44z', fill: C.edge, stroke: C.muted, 'stroke-width': 2 }, p);
  A.el('line', { x1: cx, x2: cx, y1: by + 34, y2: 352, stroke: C.muted, 'stroke-width': 4 }, p);
  A.el('rect', { x: cx - 70, y: 352, width: 140, height: 9, rx: 4.5, fill: C.muted }, p);
  A.el('line', { x1: 48, x2: 372, y1: by, y2: by, stroke: C.text, 'stroke-width': 5, 'stroke-linecap': 'round' }, p);
  A.el('circle', { cx, cy: by, r: 6, fill: C.text }, p);
  [[92, L], [328, R]].forEach(([px, s]) => {
    A.el('path', { d: 'M' + px + ' ' + by + 'L' + (px - 78) + ' ' + py + 'M' + px + ' ' + by + 'L' + (px + 78) + ' ' + py, stroke: C.muted, 'stroke-width': 1.5, opacity: .5, fill: 'none' }, p);
    A.el('path', { d: 'M' + (px - 86) + ' ' + py + 'Q' + px + ' ' + (py + 30) + ' ' + (px + 86) + ' ' + py + 'Z', fill: C.panel, stroke: C.muted, 'stroke-width': 2 }, p);
    blocks(A, p, px, py - 2, s);
    if (op) pill(A, p, px, by - 40, op);
  });
}
// Play the steps: balance on the left, each line written on the right.
function playSteps(A, S, upto, anim) {
  const bal = A.el('g', {}, A.svg), tr = A.el('g', {}, A.svg), gap = Math.min(64, 300 / Math.max(1, S.length - 1));
  A.el('line', { x1: 425, x2: 425, y1: 30, y2: 390, stroke: C.edge, 'stroke-width': 1.5 }, A.svg);
  const frame = i => {
    bal.innerHTML = ''; balance(A, bal, S[i].L, S[i].R, S[i].op);
    const y = 60 + i * gap;
    if (S[i].op) pill(A, tr, 478, y - gap / 2, S[i].op);
    const t = A.mtx(tr, 532, y, eqStr(S[i].L, S[i].R), { 'font-size': 26, fill: i === S.length - 1 && upto === S.length - 1 ? C.green : C.text, class: anim && i ? 'fade' : null });
    if (t.getComputedTextLength && t.getComputedTextLength() > 190) t.setAttribute('font-size', 21);
  };
  for (let i = 0; i <= upto; i++) { if (i === 0 || !anim) frame(i); else A.later(i * 1100, () => frame(i)); }
}

/* LE1 two-step */
function rowsTwo(it) {
  const { form, a, c, d, x } = it;
  if (form === 'like') {
    const s = a + it.b, L0 = lin(a, 0); pushNum(L0, c); pushX(L0, it.b);
    const L1 = []; pushX(L1, s); pushNum(L1, c);
    const L2 = []; pushX(L2, s);
    return [{ L: L0, rel: '=', R: [NUM(d)] }, { L: L1, rel: '=', R: [NUM(d)] }, { L: L2, rel: '=', R: [NUM(d - c)], op: opMove(c) }, { L: [S('x')], rel: '=', R: [NUM(x)], op: opDiv(s) }];
  }
  if (form === 'brack') {
    const L2 = []; pushX(L2, a);
    return [{ L: br(a, 1, c), rel: '=', R: [NUM(d)] }, { L: lin(a, a * c), rel: '=', R: [NUM(d)] }, { L: L2, rel: '=', R: [NUM(d - a * c)], op: opMove(a * c) }, { L: [S('x')], rel: '=', R: [NUM(x)], op: opDiv(a) }];
  }
  if (form === 'over') {
    const F = [{ top: lin(1, c), bot: [S(a)] }];
    return [{ L: F, rel: '=', R: [NUM(d)] }, { L: lin(1, c), rel: '=', R: [NUM(a * d)], op: '· ' + a }, { L: [S('x')], rel: '=', R: [NUM(x)], op: opMove(c) }];
  }
  if (form === 'part') {
    const F = [{ top: lin(it.p, 0), bot: [S(it.k)] }], L0 = [F[0]]; pushNum(L0, c);
    return [{ L: L0, rel: '=', R: [NUM(d)] }, { L: [F[0]], rel: '=', R: [NUM(d - c)], op: opMove(c) }, { L: lin(it.p, 0), rel: '=', R: [NUM((d - c) * it.k)], op: '· ' + it.k }, { L: [S('x')], rel: '=', R: [NUM(x)], op: opDiv(it.p) }];
  }
  const L0 = []; pushNum(L0, c); L0.push(S('−'), S(a + 'x'));
  return [{ L: L0, rel: '=', R: [NUM(d)] }, { L: [S('−'), S(a + 'x')], rel: '=', R: [NUM(d - c)], op: opMove(c) }, { L: [S('x')], rel: '=', R: [NUM(x)], op: opDiv(-a) }];
}
function startTwo(it) { const r = rowsTwo(it)[0]; return r.L.concat([S(r.rel)], r.R); }
function drawTwo3(A, it, V) { const rows = rowsTwo(it), n = rows.length, gap = it.form === 'part' || it.form === 'over' ? 92 : 72, y = 210 - (n - 1) * gap / 2; ROWS.drawEq(A, rows, V, { y, gap, fs: it.form === 'part' ? 32 : 36 }); }
const T_TWO = {
  id: 'two', code: 'LE1', name: 'Two-step', sec: 1, q: 'Solve', kind: 'slots',
  gen: MODEL.genTwo, typeOf: it => it.form || (it.a < 0 ? "neg" : "pos"), prompt: it => it.form ? ROWS.rowHTML(startTwo(it)) : mathHTML(cHTML(it.a) + 'x') + kHTML(it.c) + ' = ' + kHTML(it.d, true),
  slots: () => ['x =', { k: 'x', label: 'x' }], check: MODEL.checkTwo, answer: it => ({ x: Q.q(it.x) }),
  draw(A, it, V) {
    if (it.form) return drawTwo3(A, it, V);
    const St = MODEL.steps(it.a, it.c, 0, it.d);
    if ((it.c === 0 || it.a === 1) && V.phase === 'wrong') { playSteps(A, St, 0, false); pill(A, A.svg, 92, 78, St[1].op); pill(A, A.svg, 328, 78, St[1].op); return; }
    playSteps(A, St, V.phase === 'ask' ? 0 : V.phase === 'wrong' ? 1 : St.length - 1, V.anim);
  }
};

/* LE2 expand a(px + c) */
const LV3_BR = new Set(['two', 'minus', 'frac']);
function exprBr(it) {
  if (it.form === 'two') { const P = br(it.a, it.p, it.c); P.push(S(it.op)); P.push(...br(it.b, it.s, it.d)); return P; }
  if (it.form === 'minus') { const P = lin(it.n, it.m); P.push(S('−')); P.push(...br(it.a, it.p, it.c)); return P; }
  const P = []; if (it.s < 0) P.push(S('−'));
  P.push({ top: [S(it.u)], bot: [S(it.w)] }, ...br(1, it.p, it.c));
  return P;
}
function expBr(it) {
  const P = [];
  if (it.form === 'two') { const t = it.op === '+' ? 1 : -1; pushX(P, it.a * it.p); pushNum(P, it.a * it.c); pushX(P, t * it.b * it.s, C.gold); pushNum(P, t * it.b * it.d, C.gold); }
  else if (it.form === 'minus') { pushX(P, it.n); pushNum(P, it.m); pushX(P, -it.a * it.p, C.gold); pushNum(P, -it.a * it.c, C.gold); }
  else {
    const neg1 = it.s * it.p < 0, neg2 = it.s * it.c < 0;
    if (neg1) P.push(S('−'));
    P.push({ top: [S(it.u)], bot: [S(it.w)] }, S('·'), S(Math.abs(it.p) + 'x'));
    P.push(S(neg2 ? '−' : '+'));
    P.push({ top: [S(it.u)], bot: [S(it.w)] }, S('·'), S(Math.abs(it.c)));
  }
  return P;
}
function drawBr3(A, it, V) { const b = MODEL.brKey(it); ROWS.drawRows(A, [{ p: exprBr(it) }, { p: expBr(it) }, { p: ansRow(b.k, b.c0), col: C.green }], V); }
const T_BR = {
  id: 'br', code: 'LE2', name: 'Brackets', sec: 2, q: it => it.form ? 'Expand and simplify' : 'Expand', kind: 'slots',
  gen: MODEL.genBr, typeOf: it => it.form || (it.a < 0 ? "neg" : "pos") + (it.p > 1 ? "p" : "") + (it.c < 0 ? "-" : "+"), prompt: it => it.form ? ROWS.rowHTML(exprBr(it)) : cHTML(it.a) + '(' + mathHTML(cHTML(it.p) + 'x') + kHTML(it.c) + ')',
  slots: () => [{ k: 'k', label: 'x coefficient' }, 'x +', { k: 'c0', label: 'number' }], check: MODEL.checkBr,
  answer: it => { if (it.form) { const b = MODEL.brKey(it); return { k: Q.q(b.k), c0: Q.q(b.c0) }; } return { k: Q.q(it.a * it.p), c0: Q.q(it.a * it.c) }; },
  draw(A, it, V) {
    if (it.form) return drawBr3(A, it, V);
    const done = V.phase === 'right' || V.phase === 'show', code = V.res && V.res.code, aS = it.a === -1 ? '−' : fm(it.a);
    const t1 = coef(it.p), t2 = (it.c < 0 ? '− ' : '+ ') + Math.abs(it.c);
    // the bracket, with arrows from the outside number to each term
    const ex = A.el('text', { x: 320, y: 96, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'm', 'font-size': 50, fill: C.text }, A.svg);
    const sp = (s, a) => { const e = A.el('tspan', a || {}, ex); e.textContent = s; return e; };
    sp(aS, { fill: C.gold }); sp('(');
    if (it.p !== 1) sp(String(it.p), { fill: C.teal }); sp('x', { fill: C.teal, 'font-style': 'italic' });
    sp(' ' + t2, { fill: C.yellow }); sp(')');
    // centres of the outside number and each term, measured from the text
    const pos = i => ex.getStartPositionOfChar(i).x, end = i => ex.getEndPositionOfChar(i).x, la = aS.length, l1 = t1.length;
    let cA = 260, c1 = 320, c2 = 390;
    try { cA = (pos(0) + end(la - 1)) / 2; c1 = (pos(la + 1) + end(la + l1)) / 2; c2 = (pos(la + l1 + 2) + end(la + l1 + 1 + t2.length)) / 2; } catch (e) { /* not laid out */ }
    if (V.phase !== 'ask') [c1, c2].forEach((x2, i) => A.el('path', { d: 'M' + cA + ' 62Q' + (cA + x2) / 2 + ' ' + (i ? 0 : 18) + ' ' + x2 + ' 60', stroke: code === 'first' && i ? C.red : C.gold, 'stroke-width': 2.5, fill: 'none', 'marker-end': code === 'first' && i ? 'url(#aR)' : 'url(#aG)', class: 'fade' }, A.svg));
    // area model: height a, width (px | c)
    const x0 = 190, y0 = 160, h = 120, w1 = 190, w2 = 130;
    A.mtx(A.svg, x0 - 26, y0 + h / 2, aS, { 'font-size': 32, fill: C.gold });
    A.mtx(A.svg, x0 + w1 / 2, y0 - 22, t1, { 'font-size': 28, fill: C.teal });
    A.mtx(A.svg, x0 + w1 + w2 / 2, y0 - 22, fm(it.c), { 'font-size': 28, fill: C.yellow });
    const cells = [[x0, w1, C.teal, coef(it.a * it.p)], [x0 + w1, w2, C.yellow, fm(it.a * it.c)]];
    cells.forEach(([x, w, col, prod], i) => {
      const bad = V.phase === 'wrong' && ((code === 'first' && i === 1) || (code === 'xterm' && i === 0));
      A.el('rect', { x, y: y0, width: w, height: h, fill: col, 'fill-opacity': .12, stroke: bad ? C.red : col, 'stroke-width': bad ? 4 : 2, class: bad ? 'pulse' : null }, A.svg);
      if (done) A.mtx(A.svg, x + w / 2, y0 + h / 2, prod, { 'font-size': 34, fill: col, class: V.anim ? 'pop' : null, style: 'animation-delay:' + i * 250 + 'ms' });
      else if (V.phase === 'wrong') A.mtx(A.svg, x + w / 2, y0 + h / 2, '?', { 'font-size': 34, fill: C.muted });
    });
    if (done) A.mtx(A.svg, 320, 350, coef(it.a * it.p) + (it.a * it.c < 0 ? ' − ' : ' + ') + Math.abs(it.a * it.c), { 'font-size': 36, fill: C.green, class: V.anim ? 'fade' : null, style: 'animation-delay:600ms' });
  }
};

/* LE2 x on both sides */
const opMoveX = b => b > 0 ? '−' + (b === 1 ? '' : b) + 'x' : '+' + (-b === 1 ? '' : -b) + 'x';
function rowsBoth(it) {
  const { form, x } = it;
  if (form === 'br2') {
    const A = it.a, B = it.b;
    const L1 = lin(A, A * it.c), R1 = lin(B, B * it.d);
    const L2 = []; pushX(L2, A - B); pushNum(L2, A * it.c);
    const L3 = []; pushX(L3, A - B);
    return [{ L: br(A, 1, it.c), rel: '=', R: br(B, 1, it.d) }, { L: L1, rel: '=', R: R1 }, { L: L2, rel: '=', R: [NUM(B * it.d)], op: opMoveX(B) }, { L: L3, rel: '=', R: [NUM(B * it.d - A * it.c)], op: opMove(A * it.c) }, { L: [S('x')], rel: '=', R: [NUM(x)], op: opDiv(A - B) }];
  }
  if (form === 'br1') {
    const ap = it.a * it.p, L0 = br(it.a, it.p, it.c); pushNum(L0, it.k);
    const L1 = []; pushX(L1, ap); pushNum(L1, it.a * it.c + it.k);
    const L2 = []; pushX(L2, ap - it.b); pushNum(L2, it.a * it.c + it.k);
    const L3 = []; pushX(L3, ap - it.b);
    return [{ L: L0, rel: '=', R: lin(it.b, it.d) }, { L: L1, rel: '=', R: lin(it.b, it.d) }, { L: L2, rel: '=', R: [NUM(it.d)], op: opMoveX(it.b) }, { L: L3, rel: '=', R: [NUM(it.d - it.a * it.c - it.k)], op: opMove(it.a * it.c + it.k) }, { L: [S('x')], rel: '=', R: [NUM(x)], op: opDiv(ap - it.b) }];
  }
  if (form === 'like') {
    const s = it.a + it.e, L0 = lin(it.a, 0); pushNum(L0, it.c); pushX(L0, it.e);
    const L1 = []; pushX(L1, s); pushNum(L1, it.c);
    const L2 = []; pushX(L2, s - it.b); pushNum(L2, it.c);
    const L3 = []; pushX(L3, s - it.b);
    return [{ L: L0, rel: '=', R: lin(it.b, it.d) }, { L: L1, rel: '=', R: lin(it.b, it.d) }, { L: L2, rel: '=', R: [NUM(it.d)], op: opMoveX(it.b) }, { L: L3, rel: '=', R: [NUM(it.d - it.c)], op: opMove(it.c) }, { L: [S('x')], rel: '=', R: [NUM(x)], op: opDiv(s - it.b) }];
  }
  const L0 = []; pushNum(L0, it.c); L0.push(S('−'), S(it.a + 'x'));
  const R1 = []; pushX(R1, it.a + it.b); pushNum(R1, it.d);
  return [{ L: L0, rel: '=', R: lin(it.b, it.d) }, { L: [NUM(it.c)], rel: '=', R: R1, op: '+' + (it.a === 1 ? 'x' : it.a + 'x') }, { L: [NUM(it.c - it.d)], rel: '=', R: lin(it.a + it.b, 0), op: opMove(it.d) }, { L: [S('x')], rel: '=', R: [NUM(x)], op: opDiv(it.a + it.b) }];
}
function drawBoth3(A, it, V) { const rows = rowsBoth(it), n = rows.length, gap = n === 5 ? 64 : 72, y = 210 - (n - 1) * gap / 2; ROWS.drawEq(A, rows, V, { y, gap, fs: 36 }); }
const T_BOTH = {
  id: 'both', code: 'LE2', name: 'Both sides', sec: 2, q: 'Solve', kind: 'slots',
  gen: MODEL.genBoth, typeOf: it => it.form || (it.a > it.b ? "left" : "right"), prompt: it => it.form ? ROWS.rowHTML(rowsBoth(it)[0].L.concat([S('=')], rowsBoth(it)[0].R)) : mathHTML(cHTML(it.a) + 'x') + kHTML(it.c) + ' = ' + mathHTML(cHTML(it.b) + 'x') + kHTML(it.d),
  slots: () => ['x =', { k: 'x', label: 'x' }], check: MODEL.checkBoth, answer: it => ({ x: Q.q(it.x) }),
  draw(A, it, V) { if (it.form) return drawBoth3(A, it, V); const St = MODEL.steps(it.a, it.c, it.b, it.d); playSteps(A, St, V.phase === 'ask' ? 0 : V.phase === 'wrong' ? 1 : St.length - 1, V.anim); }
};

/* LE3 clear the fractions */
function termTile(A, x, y, v, isX, signed, o) {
  o = o || {}; const g = A.el('g', { class: o.cls || null, style: o.delay ? 'animation-delay:' + o.delay + 'ms' : null }, A.svg);
  A.el('rect', { x: x - 58, y: y - 44, width: 116, height: 88, rx: 12, fill: C.stage, stroke: o.stroke || C.edge, 'stroke-width': o.stroke ? 3 : 1.5, class: o.pulse ? 'pulse' : null }, g);
  v = Q.of(v); const neg = Q.val(v) < 0, abs = Q.q(Math.abs(v.n), v.d), col = o.fill || (isX ? C.teal : C.yellow);
  const sign = neg ? '−' : signed ? '+' : '', sx = x - (abs.d === 1 ? 14 + String(abs.n).length * 6 : 28);
  if (sign) A.mtx(g, sx - (isX ? 6 : 0), y, sign, { 'font-size': 28, fill: col });
  const off = sign ? 8 : 0;
  if (abs.d === 1) A.mtx(g, x + off, y, isX ? (abs.n === 1 ? 'x' : abs.n + 'x') : String(abs.n), { 'font-size': 30, fill: col });
  else A.frac(g, x + off, y, isX ? (abs.n === 1 ? 'x' : abs.n + 'x') : String(abs.n), String(abs.d), { 'font-size': 26, fill: col });
  return g;
}
function tileTop(A, x, y, it, o) {
  o = o || {}; const g = A.el('g', { class: o.cls || null, style: o.delay ? 'animation-delay:' + o.delay + 'ms' : null }, A.svg);
  A.el('rect', { x: x - 58, y: y - 44, width: 116, height: 88, rx: 12, fill: C.stage, stroke: o.stroke || C.edge, 'stroke-width': o.stroke ? 3 : 1.5, class: o.pulse ? 'pulse' : null }, g);
  A.frac(g, x, y, (it.c < 0 ? 'x − ' : 'x + ') + Math.abs(it.c), String(it.p), { 'font-size': 24, fill: o.fill || C.teal });
  return g;
}
function tileTopMul(A, x, y, it, o) {
  o = o || {}; const g = A.el('g', { class: o.cls || null }, A.svg);
  A.el('rect', { x: x - 66, y: y - 44, width: 132, height: 88, rx: 12, fill: C.stage, stroke: o.stroke || C.edge, 'stroke-width': o.stroke ? 3 : 1.5 }, g);
  A.frac(g, x, y, it.L + '(x ' + (it.c < 0 ? '− ' : '+ ') + Math.abs(it.c) + ')', String(it.p), { 'font-size': 18, fill: o.fill || C.green });
  return g;
}
const xOver = A => ({ top: [S((Math.abs(A.n) === 1 ? '' : Math.abs(A.n)) + 'x')], bot: [S(A.d)] });
function fracXCoeff(A) {
  A = Q.of(A); const P = [];
  if (A.d === 1) pushX(P, A.n);
  else { if (A.n < 0) P.push(S('−')); P.push(xOver(A)); }
  return P;
}
function addFracX(P, B) {
  B = Q.of(B);
  if (B.d === 1) { pushX(P, B.n); return P; }
  P.push(S(B.n < 0 ? '−' : '+')); P.push(xOver(B));
  return P;
}
function pushVal(P, v) {
  v = Q.of(v);
  if (v.d === 1) return pushNum(P, v.n);
  if (!P.length) { if (v.n < 0) P.push(S('−')); }
  else P.push(S(v.n < 0 ? '−' : '+'));
  P.push({ top: [S(Math.abs(v.n))], bot: [S(v.d)] });
  return P;
}
function startFrac(it) {
  if (it.form === 'both') { const L = fracXCoeff(it.A); pushVal(L, it.K); const R = fracXCoeff(it.B); pushVal(R, it.R); return L.concat([S('=')], R); }
  if (it.form === 'xx') { const L = fracXCoeff(it.A); addFracX(L, it.B); const R = []; pushVal(R, it.R); return L.concat([S('=')], R); }
  const L = [{ top: lin(1, it.c), bot: [S(it.p)] }]; pushVal(L, it.K); const R = []; pushVal(R, it.R); return L.concat([S('=')], R);
}
function drawFrac3(A, it, V) {
  const done = V.phase === 'right' || V.phase === 'show', wrong = V.phase === 'wrong', ans = MODEL.fracAns(it), form = it.form;
  const xs = form === 'both' ? [80, 220, 400, 540] : [130, 310, 490], eqx = form === 'both' ? 310 : 400;
  if (form === 'both') [it.A, it.K, it.B, it.R].forEach((v, i) => termTile(A, xs[i], 80, v, i === 0 || i === 2, i % 2 === 1, {}));
  else if (form === 'xx') [it.A, it.B, it.R].forEach((v, i) => termTile(A, xs[i], 80, v, i < 2, i === 1, {}));
  else { tileTop(A, xs[0], 80, it, {}); termTile(A, xs[1], 80, it.K, false, true, {}); termTile(A, xs[2], 80, it.R, false, false, {}); }
  A.mtx(A.svg, eqx, 80, '=', { 'font-size': 34 });
  if (V.phase !== 'ask') {
    A.tx(A.svg, 40, 24, 'LCD = ' + it.L, { fill: C.gold, 'font-size': 18, 'text-anchor': 'start', class: 'fade' });
    xs.forEach(x => {
      A.el('path', { d: 'M' + x + ' 142V218', stroke: C.gold, 'stroke-width': 2.5, 'marker-end': 'url(#aG)', class: 'fade' }, A.svg);
      pill(A, A.svg, x + 44, 180, '·' + it.L);
    });
  }
  if (done) {
    if (form === 'both') { [ans.A, ans.K, ans.B, ans.R].forEach((v, i) => termTile(A, xs[i], 276, v, i === 0 || i === 2, i % 2 === 1, { fill: C.green, cls: V.anim ? 'pop' : null, delay: i * 120 })); A.mtx(A.svg, eqx, 276, '=', { 'font-size': 34, fill: C.green }); }
    else if (form === 'xx') { [Q.mul(it.A, it.L), Q.mul(it.B, it.L), Q.mul(it.R, it.L)].forEach((v, i) => termTile(A, xs[i], 276, v, i < 2, i === 1, { fill: C.green, cls: V.anim ? 'pop' : null, delay: i * 120 })); A.mtx(A.svg, eqx, 276, '=', { 'font-size': 34, fill: C.green }); }
    else { tileTopMul(A, xs[0], 276, it, {}); termTile(A, xs[1], 276, Q.mul(it.K, it.L), false, true, { fill: C.green }); termTile(A, xs[2], 276, Q.mul(it.R, it.L), false, false, { fill: C.green }); A.mtx(A.svg, eqx, 276, '=', { 'font-size': 34, fill: C.green }); }
    if (form !== 'both') {
      const P = form === 'xx' ? ansRow(Q.val(ans.A), 0) : ansRow(Q.val(ans.A), Q.val(ans.K));
      P.push(S('='), NUM(Q.val(ans.R)));
      ROWS.row(A, 320, 380, P, 30, null, C.green);
    }
  } else if (wrong) xs.forEach(x => A.mtx(A.svg, x, 262, '?', { 'font-size': 34, fill: C.muted }));
}
const T_FRAC = {
  id: 'frac', code: 'LE3', name: 'Fractions', sec: 3, q: it => it.form === 'xx' || it.form === 'top' ? 'Clear and collect' : 'Clear the fractions', kind: 'slots',
  gen: MODEL.genFrac,
  prompt: it => it.form ? ROWS.rowHTML(startFrac(it)) : (it.A.n === 1 ? fracHTML('<i>x</i>', it.A.d) : fracHTML(it.A.n + '<i>x</i>', it.A.d)) + kHTML(it.K) + ' = ' + kHTML(it.R, true),
  slots: it => it.form === 'both' ? [{ k: 'A', label: 'x coefficient', narrow: true }, { h: '<span style="font-size:18px"><i>x</i>+</span>' }, { k: 'K', label: 'number on the left', narrow: true }, { h: '<span style="font-size:18px">=</span>' }, { k: 'B', label: 'x coefficient', narrow: true }, { h: '<span style="font-size:18px"><i>x</i>+</span>' }, { k: 'R', label: 'number on the right', narrow: true }] : it.form === 'xx' ? [{ k: 'A', label: 'x coefficient' }, 'x =', { k: 'R', label: 'number' }] : it.form === 'top' ? [{ k: 'A', label: 'x coefficient', narrow: true }, 'x +', { k: 'K', label: 'number on the left', narrow: true }, '=', { k: 'R', label: 'number on the right', narrow: true }] : [{ k: 'A', label: 'x coefficient', narrow: true }, 'x +', { k: 'K', label: 'number on the left', narrow: true }, '=', { k: 'R', label: 'number on the right', narrow: true }],
  check: MODEL.checkFrac,
  answer: it => MODEL.fracAns(it),
  draw(A, it, V) {
    if (it.form) return drawFrac3(A, it, V);
    const xs = [130, 290, 470], code = V.res && V.res.code, done = V.phase === 'right' || V.phase === 'show', ans = this.answer(it);
    const vals = [it.A, it.K, it.R];
    vals.forEach((v, i) => termTile(A, xs[i], 92, v, i === 0, i === 1, { stroke: V.phase === 'wrong' && code === 'lcd' && V.res.miss === i ? C.red : null, pulse: V.phase === 'wrong' && code === 'lcd' && V.res.miss === i }));
    A.mtx(A.svg, 380, 92, '=', { 'font-size': 34 });
    if (V.phase !== 'ask') {
      A.tx(A.svg, 70, 26, 'LCD = ' + it.L, { fill: C.gold, 'font-size': 18, 'text-anchor': 'start', class: 'fade' });
      xs.forEach((x, i) => {
        const miss = V.phase === 'wrong' && code === 'lcd' && V.res.miss === i, col = miss ? C.red : C.gold;
        A.el('path', { d: 'M' + x + ' 142V218', stroke: col, 'stroke-width': 2.5, 'marker-end': miss ? 'url(#aR)' : 'url(#aG)', class: 'fade' }, A.svg);
        pill(A, A.svg, x + 44, 180, '·' + it.L, col);
      });
    }
    if (done) {
      [ans.A, ans.K, ans.R].forEach((v, i) => termTile(A, xs[i], 272, v, i === 0, i === 1, { fill: C.green, cls: V.anim ? 'pop' : null, delay: i * 200 }));
      A.mtx(A.svg, 380, 272, '=', { 'font-size': 34, fill: C.green });
    } else if (V.phase === 'wrong') xs.forEach(x => A.mtx(A.svg, x, 272, '?', { 'font-size': 34, fill: C.muted }));
  }
};

/* LE4 does the sign flip? */
function flipRow(it) {
  if (it.form === 'two') return { L: lin(it.a, it.c), rel: SYM[it.rel], R: [NUM(it.d)] };
  if (it.form === 'both') return { L: lin(it.a, it.c), rel: SYM[it.rel], R: lin(it.b, it.d) };
  if (it.form === 'over') { const L = []; if (it.s < 0) L.push(S('−')); L.push({ top: [S('x')], bot: [S(it.w)] }); pushNum(L, it.c); return { L, rel: SYM[it.rel], R: [NUM(it.d)] }; }
  return { L: [NUM(it.d)], rel: SYM[it.rel], R: lin(it.a, it.c) };
}
function startFlip(it) { const r = flipRow(it); return r.L.concat([S(r.rel)], r.R); }
function drawFlip3(A, it, V) {
  const row = flipRow(it), done = V.phase !== 'ask';
  ROWS.drawEq(A, [row], V, { y: 62, fs: 30, left: 20, right: 420, show: 1 });
  A.mtx(A.svg, 200, 190, 'x', { 'font-size': 44 });
  if (!done) A.el('rect', { x: 228, y: 166, width: 44, height: 48, rx: 8, fill: 'none', stroke: C.yellow, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, A.svg);
  else A.mtx(A.svg, 250, 190, SYM[it.ans], { 'font-size': 44, fill: C.green, class: V.anim ? 'pop' : null });
  A.mtx(A.svg, 290, 190, fm(it.v), { 'font-size': 44, 'text-anchor': 'start' });
  const lo = it.v - 10, N = A.numLine(A.svg, { x0: 60, x1: 580, y: 320, min: lo, max: it.v + 10, every: 2 });
  if (done) {
    const right = it.ans[0] === '>', X = N.X(it.v);
    A.el('path', { d: 'M' + X + ' 320H' + (right ? 598 : 42), stroke: C.blue, 'stroke-width': 7, 'stroke-linecap': 'round', 'marker-end': 'url(#aL)', class: V.anim ? 'draw' : null, pathLength: 1 }, A.svg);
    A.el('circle', { cx: X, cy: 320, r: 9, fill: it.ans.length === 2 ? C.blue : C.stage, stroke: C.blue, 'stroke-width': 3 }, A.svg);
    const t = it.t, sides = MODEL.startSides(it, t), l1 = MODEL.holds(it.rel, Q.val(sides.l), Q.val(sides.r));
    A.el('circle', { cx: N.X(t), cy: 320, r: 8, fill: C.yellow, stroke: C.stage, 'stroke-width': 2, class: 'pop' }, A.svg);
    A.mtx(A.svg, N.X(t), 288, 'x = ' + fm(t), { 'font-size': 18, fill: C.yellow, class: 'fade' });
    A.mtx(A.svg, 455, 62, fm(sides.l) + ' ' + SYM[it.rel] + ' ' + fm(sides.r) + (l1 ? ' ✓' : ' ✗'), { 'font-size': 22, fill: l1 ? C.green : C.red, class: 'fade', 'text-anchor': 'start' });
    A.mtx(A.svg, 455, 178, fm(t) + ' ' + SYM[it.ans] + ' ' + fm(it.v) + ' ✓', { 'font-size': 22, fill: C.green, class: 'fade', 'text-anchor': 'start' });
  }
}
const T_FLIP = {
  id: 'flip', code: 'LE4', name: 'Flip?', sec: 4, q: 'Which sign?', kind: 'choice',
  gen: MODEL.genFlip, prompt: it => it.form ? ROWS.rowHTML(startFlip(it)) : '',
  choices: it => it.rel.length === 2 ? [{ v: '<=', label: '≤', math: true, aria: 'less than or equal' }, { v: '>=', label: '≥', math: true, aria: 'greater than or equal' }] : [{ v: '<', label: '<', math: true, aria: 'less than' }, { v: '>', label: '>', math: true, aria: 'greater than' }],
  check: MODEL.checkFlip, answer: it => ({ v: it.ans }),
  draw(A, it, V) {
    if (it.form) return drawFlip3(A, it, V);
    const done = V.phase !== 'ask', pickd = V.resp.v, wrongPick = V.phase === 'show' && pickd && pickd !== it.ans;
    A.mtx(A.svg, 250, 62, it.start.lhs + ' ' + SYM[it.rel] + ' ' + fm(it.start.rhs), { 'font-size': 44 });
    A.el('path', { d: 'M250 98V150', stroke: C.gold, 'stroke-width': 3, 'marker-end': 'url(#aG)' }, A.svg);
    pill(A, A.svg, 330, 124, it.op);
    A.mtx(A.svg, 200, 190, 'x', { 'font-size': 44 });
    if (!done) A.el('rect', { x: 228, y: 166, width: 44, height: 48, rx: 8, fill: 'none', stroke: C.yellow, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, A.svg);
    else A.mtx(A.svg, 250, 190, SYM[it.ans], { 'font-size': 44, fill: C.green, class: V.anim ? 'pop' : null });
    A.mtx(A.svg, 290, 190, fm(it.v), { 'font-size': 44, 'text-anchor': 'start' });
    const lo = it.v - 10, N = A.numLine(A.svg, { x0: 60, x1: 580, y: 320, min: lo, max: it.v + 10, every: 2 });
    if (done) {
      // the answer on the number line
      const right = it.ans[0] === '>', X = N.X(it.v);
      A.el('path', { d: 'M' + X + ' 320H' + (right ? 598 : 42), stroke: C.blue, 'stroke-width': 7, 'stroke-linecap': 'round', 'marker-end': 'url(#aL)', class: V.anim ? 'draw' : null, pathLength: 1 }, A.svg);
      A.el('circle', { cx: X, cy: 320, r: 9, fill: it.ans.length === 2 ? C.blue : C.stage, stroke: C.blue, 'stroke-width': 3 }, A.svg);
      // test a point in both lines
      const t = it.t, lhs = MODEL.startAt(it, t), l1 = MODEL.holds(it.rel, Q.val(lhs), it.start.rhs);
      A.el('circle', { cx: N.X(t), cy: 320, r: 8, fill: C.yellow, stroke: C.stage, 'stroke-width': 2, class: 'pop' }, A.svg);
      A.mtx(A.svg, N.X(t), 288, 'x = ' + fm(t), { 'font-size': 18, fill: C.yellow, class: 'fade' });
      A.mtx(A.svg, 455, 62, fm(lhs) + ' ' + SYM[it.rel] + ' ' + fm(it.start.rhs) + (l1 ? ' ✓' : ' ✗'), { 'font-size': 22, fill: l1 ? C.green : C.red, class: 'fade', 'text-anchor': 'start' });
      A.mtx(A.svg, 455, 178, fm(t) + ' ' + SYM[it.ans] + ' ' + fm(it.v) + ' ✓', { 'font-size': 22, fill: C.green, class: 'fade', 'text-anchor': 'start' });
      if (wrongPick) A.mtx(A.svg, 455, 210, fm(t) + ' ' + SYM[pickd] + ' ' + fm(it.v) + ' ✗', { 'font-size': 22, fill: C.red, class: 'fade', 'text-anchor': 'start' });
    }
  }
};

/* LE4 graph an inequality */
function ineqStart(it) {
  if (it.form === 'two') return { L: lin(it.a, it.c), rel: SYM[it.srel], R: [NUM(it.d)] };
  if (it.form === 'right') return { L: [NUM(it.d)], rel: SYM[it.srel], R: lin(it.a, it.c) };
  if (it.form === 'both') return { L: lin(it.a, it.c), rel: SYM[it.srel], R: lin(it.e, it.d) };
  return { L: br(it.a, 1, it.c), rel: SYM[it.srel], R: [NUM(it.d)] };
}
function rowsIneq(it) {
  const st = ineqStart(it), rs = SYM[it.srel], rl = SYM[it.rel];
  if (it.form === 'two') { const L1 = []; pushX(L1, it.a); return [st, { L: L1, rel: rs, R: [NUM(it.d - it.c)], op: opMove(it.c) }, { L: [S('x')], rel: rl, R: [NUM(it.b)], op: opDiv(it.a) }]; }
  if (it.form === 'right') { const R1 = []; pushX(R1, it.a); return [st, { L: [NUM(it.d - it.c)], rel: rs, R: R1, op: opMove(it.c) }, { L: [S('x')], rel: rl, R: [NUM(it.b)], op: opDiv(it.a) }]; }
  if (it.form === 'both') {
    const q = it.a - it.e, L1 = []; pushX(L1, q); pushNum(L1, it.c); const L2 = []; pushX(L2, q);
    return [st, { L: L1, rel: rs, R: [NUM(it.d)], op: opMoveX(it.e) }, { L: L2, rel: rs, R: [NUM(it.d - it.c)], op: opMove(it.c) }, { L: [S('x')], rel: rl, R: [NUM(it.b)], op: opDiv(q) }];
  }
  return [st, { L: lin(1, it.c), rel: rl, R: [NUM(it.d / it.a)], op: opDiv(it.a) }, { L: [S('x')], rel: rl, R: [NUM(it.b)], op: opMove(it.c) }];
}
function drawIneq3(A, it, V) {
  const N = A.numLine(A.svg, { x0: 70, x1: 570, y: 320, min: -8, max: 8, every: 1 }), r = V.resp;
  ROWS.drawEq(A, rowsIneq(it), V, { y: 40, gap: 54, fs: 30, left: 20, right: 540, show: V.phase === 'ask' || V.phase === 'wrong' ? 1 : undefined });
  const graph = (g, y, col, dash, anim) => {
    if (g.at == null) return;
    const X = N.X(g.at);
    if (g.dir) A.el('path', { d: 'M' + X + ' ' + y + 'H' + (g.dir === 'R' ? 588 : 52), stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null, 'marker-end': col === C.red ? 'url(#aR)' : col === C.blue ? 'url(#aL)' : 'url(#aY)', class: anim ? 'draw' : null, pathLength: dash ? null : 1 }, A.svg);
    A.el('circle', { cx: X, cy: y, r: 10, fill: g.closed ? col : C.stage, stroke: col, 'stroke-width': 3.5, 'stroke-dasharray': g.closed == null ? '4 3' : null }, A.svg);
  };
  if (V.phase === 'show') { if (r.at != null) graph(r, 262, C.red, '9 7'); graph(MODEL.ineqAnswer(it), 320, C.blue, null, V.anim); }
  else graph(r, 320, V.phase === 'right' ? C.blue : C.yellow, null, V.phase === 'right' && V.anim);
  if (!A.locked) for (let v = -8; v <= 8; v++) {
    const h = A.el('circle', { cx: N.X(v), cy: 320, r: 15, fill: 'transparent', class: 'hit' }, A.svg);
    h.addEventListener('click', () => A.set('at', v));
  }
}
const T_INEQ = {
  id: 'ineq', code: 'LE4', name: 'Graph it', sec: 4, q: it => it.form ? 'Solve, then graph' : 'Graph it', kind: 'custom',
  gen: MODEL.genIneq,
  prompt: it => it.form ? ROWS.rowHTML(ineqStart(it).L.concat([S(ineqStart(it).rel)], ineqStart(it).R)) : it.back ? fm(it.b) + ' ' + SYM[MODEL.FLIP[it.rel]] + ' <i>x</i>' : '<i>x</i> ' + SYM[it.rel] + ' ' + fm(it.b),
  panel(box, it, A) {
    const mk = (k, opts) => {
      const s = document.createElement('div'); s.className = 'seg';
      opts.forEach(([v, lab, aria]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = lab; b.setAttribute('aria-label', aria); b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => { if (A.locked) return; s.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); A.set(k, v); });
        s.appendChild(b);
      });
      box.appendChild(s);
    };
    mk('closed', [[true, '●', 'closed dot'], [false, '○', 'open dot']]);
    mk('dir', [['L', '←', 'shade left'], ['R', '→', 'shade right']]);
  },
  ready: r => r.at == null ? 'Tap the number line' : r.closed == null ? 'Pick ● or ○' : r.dir == null ? 'Pick ← or →' : '',
  check: MODEL.checkIneq, answer: it => MODEL.ineqAnswer(it),
  draw(A, it, V) {
    if (it.form) return drawIneq3(A, it, V);
    const N = A.numLine(A.svg, { x0: 70, x1: 570, y: 230, min: -8, max: 8, every: 1 }), r = V.resp, done = V.phase === 'right' || V.phase === 'show', code = V.res && V.res.code;
    const graph = (g, y, col, dash, anim) => {
      if (g.at == null) return;
      const X = N.X(g.at);
      if (g.dir) A.el('path', { d: 'M' + X + ' ' + y + 'H' + (g.dir === 'R' ? 588 : 52), stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null, 'marker-end': col === C.red ? 'url(#aR)' : col === C.blue ? 'url(#aL)' : 'url(#aY)', class: anim ? 'draw' : null, pathLength: dash ? null : 1 }, A.svg);
      A.el('circle', { cx: X, cy: y, r: 10, fill: g.closed ? col : C.stage, stroke: col, 'stroke-width': 3.5, 'stroke-dasharray': g.closed == null ? '4 3' : null }, A.svg);
    };
    if (V.phase === 'show') { if (r.at != null) graph(r, 170, C.red, '9 7'); graph(this.answer(it), 230, C.blue, null, V.anim); }
    else graph(r, 230, V.phase === 'right' ? C.blue : C.yellow, null, V.phase === 'right' && V.anim);
    const test = dir => {
      const t = Math.max(-8, Math.min(8, it.b + (dir === 'R' ? 3 : -3))), holds = MODEL.holds(it.rel, t, it.b);
      A.el('circle', { cx: N.X(t), cy: 230, r: 7, fill: C.text, stroke: C.stage, 'stroke-width': 2, class: 'pop' }, A.svg);
      A.mtx(A.svg, N.X(t), 110, (it.back ? fm(it.b) + ' ' + SYM[MODEL.FLIP[it.rel]] + ' ' + fm(t) : fm(t) + ' ' + SYM[it.rel] + ' ' + fm(it.b)) + (holds ? ' ✓' : ' ✗'), { 'font-size': 24, fill: holds ? C.green : C.red, class: 'fade' });
      A.el('path', { d: 'M' + N.X(t) + ' 128V214', stroke: holds ? C.green : C.red, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, A.svg);
    };
    if (done) test(this.answer(it).dir);
    else if (V.phase === 'wrong' && (code === 'dir' || code === 'readback')) test(r.dir);
    if (!A.locked) for (let v = -8; v <= 8; v++) {
      const h = A.el('circle', { cx: N.X(v), cy: 230, r: 15, fill: 'transparent', class: 'hit' }, A.svg);
      h.addEventListener('click', () => A.set('at', v));
    }
  }
};

const PAGE = {
  key: 'math9-linear-equations-trainer-v2', course: 'Math 9 · Algebra', title: 'Equations & Inequalities',
  notes: '../notes/linear-equations/math9-linear-equations-notes-answers-v1.html',
  levels: 3,
  tabs: [T_TWO, T_BR, T_BOTH, T_FRAC, T_FLIP, T_INEQ]
};
/* ---------- worked answers: a balance model, with the written steps beside it ---------- */
// Each equation is worked as a row of balances: a bag is x, a cube is 1, red is negative. Every step does
// the same to both pans. An inequality's balance tips down on the heavier side; · or ÷ by a negative swaps the sides.
// WORK.frames(tab, item) gives the steps (also used by the tests); tab.worked writes them, tab.manip draws them.
const WORK = (() => {
  const { q, of, add, sub, mul, div, val, isInt, eq } = Q;
  const X = n => ({ t: 'x', n: of(n) }), K = v => ({ t: 'k', v: of(v) });
  const G = (m, inner) => ({ t: 'g', m: of(m), inner }), D = (d, inner) => ({ t: 'd', d, inner });   // m(inner), inner ÷ d
  const pan = (x, k) => { const P = []; if (val(of(x))) P.push(X(x)); if (val(of(k)) || !P.length) P.push(K(k)); return P; };
  const FL = MODEL.FLIP, REL = { '=': '=', '<': '&lt;', '>': '&gt;', '<=': '≤', '>=': '≥' }, RS = { '=': '=', '<': '<', '>': '>', '<=': '≤', '>=': '≥' };
  const absQ = v => q(Math.abs(v.n), v.d);
  // What a pan weighs when x = v.
  const wt = (P, v) => P.reduce((s, it) => add(s, it.t === 'x' ? mul(it.n, v) : it.t === 'k' ? it.v : it.t === 'g' ? mul(it.m, wt(it.inner, v)) : div(wt(it.inner, v), it.d)), q(0));

  /* ---------- the written steps ---------- */
  const xH = a => { a = absQ(a); const c = a.n === 1 ? '' : a.n; return a.d === 1 ? c + '<i>x</i>' : fracHTML(c + '<i>x</i>', a.d); };
  function term(it) {
    if (it.t === 'x') return [val(it.n) < 0, xH(it.n)];
    if (it.t === 'k') return [val(it.v) < 0, qHTML(absQ(it.v))];
    if (it.t === 'g') return [val(it.m) < 0, (eq(absQ(it.m), 1) ? '' : qHTML(absQ(it.m))) + '(' + sideH(it.inner) + ')'];
    return [false, fracHTML(sideH(it.inner), it.d)];
  }
  const sideH = P => P.map((it, i) => { const [s, b] = term(it); return i ? (s ? ' − ' : ' + ') + b : (s ? '−' : '') + b; }).join('');
  const note = t => '<small>' + t + '</small>';
  const xs = n => (Math.abs(n) === 1 ? '' : Math.abs(n)) + 'x';
  const take = c => ({ op: (c > 0 ? '−' : '+') + Math.abs(c), why: c > 0 ? 'take ' + c + ' from both sides' : 'add ' + -c + ' to both sides' });
  const takeX = b => ({ op: (b > 0 ? '−' : '+') + xs(b), why: (b > 0 ? 'take ' : 'add ') + mathHTML(xs(b)) + (b > 0 ? ' from' : ' to') + ' both sides' });
  const by = a => ({ op: a < 0 ? '÷(' + fm(a) + ')' : '÷' + a, why: 'divide both sides by ' + fm(a), k: a });
  const times = a => ({ op: a < 0 ? '·(' + fm(a) + ')' : '·' + a, why: 'multiply both sides by ' + fm(a), k: a });
  const COLLECT = { op: 'collect', why: 'collect the <i>x</i> terms' };
  const expand = a => ({ op: 'expand', why: 'expand: ' + fm(a) + ' times each term inside' });
  // A start, then moves [L, R, step]; a step that multiplies or divides by a negative flips an inequality.
  function run(L, R, rel, moves) {
    const F = [{ L, R, rel }];
    moves.forEach(([L2, R2, s]) => {
      const flip = rel !== '=' && s.k != null && s.k < 0; if (flip) rel = FL[rel];
      F.push({ L: L2, R: R2, rel, op: s.op, why: s.why + (flip ? ', so the sign flips' : ''), flip });
    });
    return F;
  }
  // x alone on the right: read it again from x (a text line, not drawn).
  function finish(F) {
    const f = F[F.length - 1];
    if (f.R.length === 1 && f.R[0].t === 'x' && eq(f.R[0].n, 1) && !f.L.some(i => i.t === 'x')) F.push({ L: f.R, R: f.L, rel: f.rel === '=' ? '=' : FL[f.rel], why: 'read it from <i>x</i>', text: true });
    return F;
  }
  function fromSteps(St) {
    const F = [{ L: pan(St[0].L.x, St[0].L.k), R: pan(St[0].R.x, St[0].R.k), rel: '=' }];
    for (let i = 1; i < St.length; i++) {
      const p = St[i - 1], s = St[i], m = s.op[0] === '÷' ? by(p.L.x !== 0 ? p.L.x : p.R.x) : /x$/.test(s.op) ? takeX(p.L.x - s.L.x) : take(val(sub(p.L.k, s.L.k)));
      F.push({ L: pan(s.L.x, s.L.k), R: pan(s.R.x, s.R.k), rel: '=', op: m.op, why: m.why });
    }
    return finish(F);
  }
  const X1 = () => [X(1)];
  function two(it) {
    if (!it.form) return fromSteps(MODEL.steps(it.a, it.c, 0, it.d));
    const { a, c, d, x } = it;
    if (it.form === 'like') { const s = a + it.b; return run([X(a), K(c), X(it.b)], [K(d)], '=', [[pan(s, c), [K(d)], COLLECT], [[X(s)], [K(d - c)], take(c)], [X1(), [K(x)], by(s)]]); }
    if (it.form === 'brack') return run([G(a, [X(1), K(c)])], [K(d)], '=', [[pan(a, a * c), [K(d)], expand(a)], [[X(a)], [K(d - a * c)], take(a * c)], [X1(), [K(x)], by(a)]]);
    if (it.form === 'over') return run([D(a, [X(1), K(c)])], [K(d)], '=', [[pan(1, c), [K(a * d)], times(a)], [X1(), [K(x)], take(c)]]);
    if (it.form === 'part') return run([X(q(it.p, it.k)), K(c)], [K(d)], '=', [[[X(q(it.p, it.k))], [K(d - c)], take(c)], [[X(it.p)], [K((d - c) * it.k)], times(it.k)], [X1(), [K(x)], by(it.p)]]);
    return run([K(c), X(-a)], [K(d)], '=', [[[X(-a)], [K(d - c)], take(c)], [X1(), [K(x)], by(-a)]]);
  }
  function both(it) {
    if (!it.form) return fromSteps(MODEL.steps(it.a, it.c, it.b, it.d));
    const { x } = it, end = (co, M) => co === 1 ? M : M.concat([[X1(), [K(x)], by(co)]]);
    if (it.form === 'br2') {
      const A = it.a, B = it.b;
      return run([G(A, [X(1), K(it.c)])], [G(B, [X(1), K(it.d)])], '=', end(A - B, [[pan(A, A * it.c), pan(B, B * it.d), { op: 'expand', why: 'expand both brackets' }], [pan(A - B, A * it.c), [K(B * it.d)], takeX(B)], [[X(A - B)], [K(B * it.d - A * it.c)], take(A * it.c)]]));
    }
    if (it.form === 'br1') {
      const ap = it.a * it.p, n = it.a * it.c + it.k;
      return run([G(it.a, [X(it.p), K(it.c)]), K(it.k)], pan(it.b, it.d), '=', end(ap - it.b, [[pan(ap, n), pan(it.b, it.d), { op: 'expand', why: 'expand, then collect the numbers' }], [pan(ap - it.b, n), [K(it.d)], takeX(it.b)], [[X(ap - it.b)], [K(it.d - n)], take(n)]]));
    }
    if (it.form === 'like') {
      const s = it.a + it.e, r = s - it.b;
      return run([X(it.a), K(it.c), X(it.e)], pan(it.b, it.d), '=', end(r, [[pan(s, it.c), pan(it.b, it.d), COLLECT], [pan(r, it.c), [K(it.d)], takeX(it.b)], [[X(r)], [K(it.d - it.c)], take(it.c)]]));
    }
    const s = it.a + it.b;
    return finish(run([K(it.c), X(-it.a)], pan(it.b, it.d), '=', [[[K(it.c)], pan(s, it.d), takeX(-it.a)], [[K(it.c - it.d)], [X(s)], take(it.d)], [[K(x)], X1(), by(s)]]));
  }
  function frac(it) {
    const L = it.L, all = { op: '·' + L, why: 'multiply every term by ' + L + ', the LCD' }, m = v => mul(v, L);
    if (!it.form) return run([X(it.A), K(it.K)], [K(it.R)], '=', [[[X(m(it.A)), K(m(it.K))], [K(m(it.R))], all]]);
    if (it.form === 'both') return run([X(it.A), K(it.K)], [X(it.B), K(it.R)], '=', [[[X(m(it.A)), K(m(it.K))], [X(m(it.B)), K(m(it.R))], all]]);
    if (it.form === 'xx') return run([X(it.A), X(it.B)], [K(it.R)], '=', [[[X(m(it.A)), X(m(it.B))], [K(m(it.R))], all], [[X(m(add(it.A, it.B)))], [K(m(it.R))], COLLECT]]);
    const Lp = L / it.p;
    return run([D(it.p, [X(1), K(it.c)]), K(it.K)], [K(it.R)], '=', [[[G(Lp, [X(1), K(it.c)]), K(m(it.K))], [K(m(it.R))], all], [pan(Lp, add(Lp * it.c, m(it.K))), [K(m(it.R))], { op: 'expand', why: 'expand, then collect the numbers' }]]);
  }
  function flip(it) {
    const { rel, v } = it;
    if (!it.form) {
      const s = it.start;
      if (it.kind === 'divneg' || it.kind === 'divpos') { const a = parseInt(s.lhs.replace('−', '-'), 10); return run([X(a)], [K(s.rhs)], rel, [[X1(), [K(v)], by(a)]]); }
      if (it.kind === 'mulneg') { const a = parseInt(s.lhs.split('/')[1], 10); return run([X(q(-1, a))], [K(s.rhs)], rel, [[X1(), [K(v)], times(-a)]]); }
      if (it.kind === 'negone') return run([X(-1)], [K(s.rhs)], rel, [[X1(), [K(v)], /·/.test(it.op) ? times(-1) : by(-1)]]);
      const n = parseInt(s.lhs.slice(2).replace('− ', '-').replace('+ ', ''), 10);
      return run(pan(1, n), [K(s.rhs)], rel, [[X1(), [K(v)], take(n)]]);
    }
    const { a, c, d } = it;
    if (it.form === 'two') return run(pan(a, c), [K(d)], rel, [[[X(a)], [K(d - c)], take(c)], [X1(), [K(v)], by(a)]]);
    if (it.form === 'both') { const r = a - it.b; return run(pan(a, c), pan(it.b, d), rel, [[pan(r, c), [K(d)], takeX(it.b)], [[X(r)], [K(d - c)], take(c)], [X1(), [K(v)], by(r)]]); }
    if (it.form === 'over') { const f = q(it.s, it.w); return run([X(f), K(c)], [K(d)], rel, [[[X(f)], [K(d - c)], take(c)], [X1(), [K(v)], times(it.s * it.w)]]); }
    return finish(run([K(d)], pan(a, c), rel, [[[K(d - c)], [X(a)], take(c)], [[K(v)], X1(), by(a)]]));
  }
  function ineq(it) {
    const { b } = it;
    if (!it.form) return it.back ? finish([{ L: [K(b)], R: X1(), rel: FL[it.rel] }]) : [{ L: X1(), R: [K(b)], rel: it.rel }];
    const { a, c, d, srel } = it;
    if (it.form === 'two') return run(pan(a, c), [K(d)], srel, [[[X(a)], [K(d - c)], take(c)], [X1(), [K(b)], by(a)]]);
    if (it.form === 'right') return finish(run([K(d)], pan(a, c), srel, [[[K(d - c)], [X(a)], take(c)], [[K(b)], X1(), by(a)]]));
    if (it.form === 'both') { const r = a - it.e; return run(pan(a, c), pan(it.e, d), srel, [[pan(r, c), [K(d)], takeX(it.e)], [[X(r)], [K(d - c)], take(c)], [X1(), [K(b)], by(r)]]); }
    return run([G(a, [X(1), K(c)])], [K(d)], srel, [[pan(1, c), [K(d / a)], by(a)], [X1(), [K(b)], take(c)]]);
  }
  const FR = { two, both, frac, flip, ineq };
  const frames = (id, it) => FR[id](it);
  const lines = F => F.map((f, i) => sideH(f.L) + ' ' + REL[f.rel] + ' ' + sideH(f.R) + (i && f.why ? note(f.why) : ''));
  const check = (F, x) => { const l = wt(F[0].L, x), r = wt(F[0].R, x); return note('Check <i>x</i> = ' + qHTML(x) + ': both sides are ' + qHTML(l) + (eq(l, r) ? ' ✓' : ' ✗')); };
  // A test point in the starting inequality.
  const test = (F, t) => { const l = wt(F[0].L, t), r = wt(F[0].R, t); return note('Test <i>x</i> = ' + fm(t) + ': ' + qHTML(l) + ' ' + REL[F[0].rel] + ' ' + qHTML(r) + (MODEL.holds(F[0].rel, val(l), val(r)) ? ' ✓' : ' ✗')); };
  const testAt = (id, it) => id === 'flip' ? it.t : it.b + (it.rel[0] === '>' ? 2 : -2);
  function brLines(it) {
    if (!it.form) {
      const ap = it.a * it.p, ac = it.a * it.c, pa = v => v < 0 ? '(' + fm(v) + ')' : fm(v);
      return [T_BR.prompt(it), '= ' + mathHTML(coef(ap)) + (ac < 0 ? ' − ' : ' + ') + Math.abs(ac) + note(pa(it.a) + ' · ' + mathHTML(coef(it.p)) + ' = ' + mathHTML(coef(ap)) + ', ' + pa(it.a) + ' · ' + pa(it.c) + ' = ' + fm(ac))];
    }
    const k = MODEL.brKey(it), mid = it.form === 'frac' ? 'multiply each term inside by the fraction' : it.form === 'minus' ? 'the minus goes to both terms inside' : 'multiply each term inside';
    return [ROWS.rowHTML(exprBr(it)), '= ' + ROWS.rowHTML(expBr(it)) + note(mid), '= ' + ROWS.rowHTML(ansRow(k.k, k.c0)) + note('collect like terms: opposites cancel')];
  }
  function worked(id, it) {
    if (id === 'br') return brLines(it);
    const F = frames(id, it), out = lines(F);
    if (id === 'two' || id === 'both') out.push(check(F, it.x));
    if (id === 'flip' || id === 'ineq') {
      out.push(test(F, testAt(id, it)));
      if (id === 'ineq') { const A = MODEL.ineqAnswer(it); out.push(note((A.closed ? 'closed dot: ' + fm(A.at) + ' is included' : 'open dot: ' + fm(A.at) + ' is not included') + '; shade ' + (A.dir === 'R' ? 'right' : 'left'))); }
    }
    return out;
  }

  /* ---------- the pictures: pieces, pans, balances ---------- */
  const blk = (w, h, draw) => ({ w, h, draw });
  function bag(A, g, x, y, w, h, col, label, dashed, ft, fb) {
    const cx = x + w / 2;
    A.el('path', { d: 'M' + (cx - 7) + ' ' + (y + 9) + 'L' + (cx - 4) + ' ' + y + 'H' + (cx + 4) + 'L' + (cx + 7) + ' ' + (y + 9) + 'Z', fill: col, 'fill-opacity': .55, stroke: col, 'stroke-width': 1.5 }, g);
    A.el('rect', { x, y: y + 8, width: w, height: h - 8, rx: 10, fill: col, 'fill-opacity': .2, stroke: col, 'stroke-width': 2, 'stroke-dasharray': dashed ? '4 3' : null }, g);
    if (label) A.mtx(g, cx, y + 8 + (h - 8) / 2, label, { 'font-size': label.length > 2 ? 16 : 19, fill: col });
    else A.frac(g, cx, y + 8 + (h - 8) / 2, ft, String(fb), { 'font-size': 12, fill: col });
  }
  function itemBlocks(A, it) {
    if (it.t === 'x') {
      const neg = val(it.n) < 0, col = neg ? C.red : C.blue, a = absQ(it.n), s = neg ? '−' : '';
      if (a.d === 1 && a.n <= 5) return Array.from({ length: a.n }, () => blk(30, 38, (g, x, y) => bag(A, g, x, y, 30, 38, col, s + 'x')));
      if (a.d === 1) return [blk(48, 38, (g, x, y) => bag(A, g, x, y, 48, 38, col, s + a.n + 'x'))];
      return [blk(40, 48, (g, x, y) => bag(A, g, x, y, 40, 48, col, null, true, s + (a.n === 1 ? '' : a.n) + 'x', a.d))];
    }
    if (it.t === 'k') {
      const neg = val(it.v) < 0, col = neg ? C.red : C.yellow, a = absQ(it.v), s = neg ? '−' : '';
      if (a.n === 0) return [];
      if (a.d === 1 && a.n <= 12) {
        const n = a.n, per = n <= 4 ? n : n <= 8 ? 4 : 5, rows = Math.ceil(n / per);
        return [blk(per * 18 - 3, rows * 18 - 3, (g, x, y) => { for (let i = 0; i < n; i++) A.el('rect', { x: x + (i % per) * 18, y: y + (rows - 1 - Math.floor(i / per)) * 18, width: 15, height: 15, rx: 2.5, fill: col, 'fill-opacity': .85, stroke: C.stage, 'stroke-width': 1 }, g); })];
      }
      if (a.d === 1) { const t = s + a.n, w = 20 + t.length * 11; return [blk(w, 30, (g, x, y) => { A.el('rect', { x, y, width: w, height: 30, rx: 6, fill: col, 'fill-opacity': .2, stroke: col, 'stroke-width': 2 }, g); A.mtx(g, x + w / 2, y + 15, t, { 'font-size': 18, fill: col }); })]; }
      const t = s + a.n, w = 16 + Math.max(t.length, String(a.d).length) * 9;
      return [blk(w, 40, (g, x, y) => { A.el('rect', { x, y, width: w, height: 40, rx: 6, fill: col, 'fill-opacity': .2, stroke: col, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g); A.frac(g, x + w / 2, y + 20, t, String(a.d), { 'font-size': 13, fill: col }); })];
    }
    if (it.t === 'g') {
      const box = boxBlock(A, blocks(A, it.inner), {}), m = val(it.m);
      if (isInt(it.m) && m >= 2 && m <= 4) return Array.from({ length: m }, () => box);
      const t = fm(it.m) + ' ×', tw = 8 + t.length * 10;
      return [blk(tw + box.w, box.h, (g, x, y) => { A.mtx(g, x + tw / 2 - 2, y + box.h / 2, t, { 'font-size': 18, fill: C.gold }); box.draw(g, x + tw, y); })];
    }
    const f = flow(blocks(A, it.inner), 110, 4), w = Math.max(f.w, 24) + 8;
    return [blk(w, f.h + 32, (g, x, y) => { drawFlow(g, f, x + (w - f.w) / 2, y); A.el('line', { x1: x, x2: x + w, y1: y + f.h + 7, y2: y + f.h + 7, stroke: C.text, 'stroke-width': 2.5 }, g); A.mtx(g, x + w / 2, y + f.h + 21, String(it.d), { 'font-size': 18, fill: C.gold }); })];
  }
  const blocks = (A, P) => P.flatMap(it => itemBlocks(A, it));
  // Blocks in rows, bottom up, each row centred and its blocks standing on one line.
  function flow(bs, maxW, gap) {
    const rows = [[]]; let w = 0;
    bs.forEach(b => { if (rows[rows.length - 1].length && w + b.w > maxW) { rows.push([]); w = 0; } rows[rows.length - 1].push(b); w += b.w + gap; });
    const rw = rows.map(r => r.reduce((s, b) => s + b.w + gap, -gap)), rh = rows.map(r => Math.max(0, ...r.map(b => b.h)));
    const W = Math.max(0, ...rw), H = Math.max(0, rh.reduce((s, h) => s + h + gap, -gap)), at = [];
    let yb = H;
    rows.forEach((r, i) => { let x = (W - rw[i]) / 2; r.forEach(b => { at.push([b, x, yb - b.h]); x += b.w + gap; }); yb -= rh[i] + gap; });
    return { w: W, h: H, at };
  }
  const drawFlow = (g, f, x, y) => f.at.forEach(([b, bx, by2]) => b.draw(g, x + bx, y + by2));
  function boxBlock(A, bs, o) {
    const f = flow(bs, o.maxW || 170, 4), p = 5, w = f.w + 2 * p, h = f.h + 2 * p;
    return blk(w, h, (g, x, y) => {
      const k = A.el('g', { opacity: o.dim ? .3 : null }, g);
      A.el('rect', { x, y, width: w, height: h, rx: 8, fill: 'none', stroke: o.col || C.muted, 'stroke-width': o.col ? 2.5 : 1.5, 'stroke-dasharray': o.col ? null : '5 4' }, k);
      drawFlow(k, f, x + p, y + p);
    });
  }
  function pill(A, g, x, y, s, col) {
    const w = 16 + s.length * 10.5;
    A.el('rect', { x: x - w / 2, y: y - 14, width: w, height: 28, rx: 14, fill: '#2a2110', stroke: col, 'stroke-width': 2 }, g);
    A.mtx(g, x, y + 1, s, { 'font-size': 17, fill: col });
  }
  // One balance, 300 by 222 before scaling.
  function balance(A, g, f, x0, y0, s, last) {
    const h = A.el('g', { transform: 'translate(' + x0 + ',' + y0 + ') scale(' + s + ')' }, g);
    const cx = 150, py = 58, arm = 92, tip = f.rel === '=' ? 0 : f.rel[0] === '<' ? -1 : 1, dy = tip * 12;   // tip 1: the left pan is heavier
    if (last) A.el('rect', { x: 2, y: 0, width: 296, height: 222, rx: 14, fill: 'none', stroke: C.green, 'stroke-width': 2.5 }, h);
    A.el('path', { d: 'M' + cx + ' ' + py + 'l-14 22h28z', fill: C.edge, stroke: C.muted, 'stroke-width': 2 }, h);
    A.el('line', { x1: cx, x2: cx, y1: py + 22, y2: 206, stroke: C.muted, 'stroke-width': 4 }, h);
    A.el('rect', { x: cx - 48, y: 206, width: 96, height: 7, rx: 3.5, fill: C.muted }, h);
    const e = (arm + 12) / arm;
    A.el('line', { x1: cx - arm * e, x2: cx + arm * e, y1: py + dy * e, y2: py - dy * e, stroke: C.text, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, h);
    A.el('circle', { cx, cy: py, r: 5, fill: C.text }, h);
    [[cx - arm, py + dy, f.L], [cx + arm, py - dy, f.R]].forEach(([px, top, P]) => {
      const bot = top + 112;
      A.el('path', { d: 'M' + px + ' ' + top + 'L' + (px - 52) + ' ' + bot + 'M' + px + ' ' + top + 'L' + (px + 52) + ' ' + bot, stroke: C.muted, 'stroke-width': 1.5, opacity: .5, fill: 'none' }, h);
      A.el('path', { d: 'M' + (px - 58) + ' ' + bot + 'Q' + px + ' ' + (bot + 24) + ' ' + (px + 58) + ' ' + bot + 'Z', fill: C.panel, stroke: C.muted, 'stroke-width': 2 }, h);
      // the widest wrap that lets the pieces fill the pan best
      const bs = blocks(A, P), fl = [110, 150, 200, 260, 340].map(m => flow(bs, m, 4)).reduce((b, f) => Math.min(124 / f.w, 96 / f.h) > Math.min(124 / b.w, 96 / b.h) ? f : b);
      if (!fl.at.length) return;
      const sc = Math.min(1, 124 / fl.w, 96 / fl.h), k = A.el('g', { transform: 'translate(' + (px - fl.w * sc / 2) + ',' + (bot - 2 - fl.h * sc) + ') scale(' + sc + ')' }, h);
      drawFlow(k, fl, 0, 0);
    });
    A.el('circle', { cx, cy: 150, r: 15, fill: C.stage, stroke: f.flip ? C.gold : C.edge, 'stroke-width': 2 }, h);
    A.mtx(h, cx, 151, RS[f.rel], { 'font-size': 22, fill: f.flip ? C.gold : C.text });
    if (f.op) pill(A, h, cx, 16, f.op, C.gold);
  }
  const group = (A, i) => A.el('g', { class: 'fade', style: 'animation-delay:' + i * .6 + 's' }, A.svg);
  const heading = (A, s, y, math) => (math ? A.mtx : A.tx)(group(A, 0), 320, y || 20, s, { 'font-size': 17, fill: C.muted });
  // The drawn steps in one or two rows inside box; the last one is the answer.
  function strip(A, F, box) {
    const S2 = F.filter(f => !f.text), n = S2.length, rows = n <= 2 ? 1 : 2, cols = Math.ceil(n / rows);
    const cw = box.w / cols, ch = box.h / rows, s = Math.min(1.15, cw / 300, ch / 222);
    S2.forEach((f, i) => {
      const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols);
      balance(A, group(A, i), f, box.x + (box.w - inRow * cw) / 2 + c * cw + (cw - 300 * s) / 2, box.y + r * ch + (ch - 222 * s) / 2, s, i === n - 1);
    });
    return n;
  }
  function eqManip(A, F, head) { heading(A, head); strip(A, F, { x: 8, y: 34, w: 624, h: 382 }); }
  function ineqManip(A, F, ans, t, line) {
    heading(A, F.some(f => f.flip) ? 'The heavier side sits lower. · or ÷ by a negative swaps which side is heavier' : 'The heavier side sits lower: the sign opens toward it');
    const n = strip(A, F, { x: 8, y: 30, w: 624, h: 278 }), g = group(A, n), y = 362;
    const N = A.numLine(g, Object.assign({ x0: 70, x1: 570, y }, line)), X0 = N.X(ans.at), right = ans.dir === 'R';
    A.el('path', { d: 'M' + X0 + ' ' + y + 'H' + (right ? 588 : 52), stroke: C.blue, 'stroke-width': 7, 'stroke-linecap': 'round', 'marker-end': 'url(#aL)' }, g);
    A.el('circle', { cx: X0, cy: y, r: 9, fill: ans.closed ? C.blue : C.stage, stroke: C.blue, 'stroke-width': 3 }, g);
    A.el('circle', { cx: N.X(t), cy: y, r: 7, fill: C.yellow, stroke: C.stage, 'stroke-width': 2 }, g);
    A.mtx(g, N.X(t), y - 26, 'x = ' + fm(t) + ' ✓', { 'font-size': 16, fill: C.yellow });
  }
  /* Brackets: groups of bags and cubes, then all of them collected. */
  const opp = P => P.map(it => it.t === 'x' ? X(Q.neg(it.n)) : K(Q.neg(it.v)));
  function tileRow(A, bs, y, h, i, label) {
    const g = group(A, i), f = flow(bs, 1100, 10);
    if (f.at.length) { const sc = Math.min(1.3, 600 / f.w, h / f.h); drawFlow(A.el('g', { transform: 'translate(' + (320 - f.w * sc / 2) + ',' + (y + (h - f.h * sc) / 2) + ') scale(' + sc + ')' }, g), f, 0, 0); }
    if (label) A.mtx(g, 320, y + h + 14, label[0], { 'font-size': 18, fill: label[1] });
  }
  const copies = (A, n, P, o) => Array.from({ length: n }, (_, i) => boxBlock(A, blocks(A, P), typeof o === 'function' ? o(i) : o || {}));
  function brManip(A, it) {
    const k = it.form ? MODEL.brKey(it) : { k: it.a * it.p, c0: it.a * it.c }, res = [[blocks(A, pan(k.k, k.c0)), ['= ' + side({ x: k.k, k: k.c0 }), C.green]]];
    const grp = (a, p, c) => { const P = [X(p), K(c)]; return copies(A, Math.abs(a), a < 0 ? opp(P) : P); }, inside = (p, c) => '(' + side({ x: p, k: c }) + ')';
    let rows, head;
    if (!it.form) {
      head = Math.abs(it.a) + (Math.abs(it.a) === 1 ? ' group of ' : ' groups of ') + inside(it.p, it.c) + (it.a < 0 ? ', each piece turned to its opposite' : '');
      rows = [[grp(it.a, it.p, it.c), null]].concat(res);
    } else if (it.form === 'two') {
      const m = it.op === '−';
      head = it.a + ' groups of ' + inside(it.p, it.c) + (m ? ', take away ' : ' and ') + it.b + ' groups of ' + inside(it.s, it.d);
      rows = [[grp(it.a, it.p, it.c), null], [grp(m ? -it.b : it.b, it.s, it.d), m ? ['taking away: every piece turns to its opposite', C.muted] : null]].concat(res);
    } else if (it.form === 'minus') {
      head = side({ x: it.n, k: it.m }) + ', take away ' + it.a + (it.a === 1 ? ' group of ' : ' groups of ') + inside(it.p, it.c);
      rows = [[blocks(A, pan(it.n, it.m)), null], [grp(-it.a, it.p, it.c), ['taking away: every piece turns to its opposite', C.muted]]].concat(res);
    } else {
      const P = [X(it.p / it.w), K(it.c / it.w)];
      head = it.u + '/' + it.w + ' of ' + inside(it.p, it.c) + ': ' + it.w + ' equal shares, keep ' + it.u + (it.s < 0 ? ', then the opposite' : '');
      rows = [[copies(A, it.w, P, i => i < it.u ? { col: C.gold } : { dim: true }), null]].concat(res);
    }
    heading(A, head, 22, true);
    const n = rows.length, top = 44, gapH = (404 - top) / n;
    rows.forEach(([bs, label], i) => tileRow(A, bs, top + i * gapH, gapH - 30, i, label));
  }
  function manip(id, A, it) {
    if (id === 'br') return brManip(A, it);
    const F = frames(id, it);
    if (id === 'flip') return ineqManip(A, F, { at: it.v, closed: it.ans.length === 2, dir: it.ans[0] === '>' ? 'R' : 'L' }, it.t, { min: it.v - 10, max: it.v + 10, every: 2 });
    if (id === 'ineq') return ineqManip(A, F, MODEL.ineqAnswer(it), testAt(id, it), { min: -8, max: 8, every: 1 });
    eqManip(A, F, id === 'frac' ? 'Multiply every term by ' + it.L + ': the fraction pieces become whole bags and cubes' : 'Do the same to both pans: the balance stays level');
  }
  return { frames, wt, worked, manip, testAt };
})();
PAGE.tabs.forEach(t => { t.worked = it => WORK.worked(t.id, it); t.manip = (A, it) => WORK.manip(t.id, A, it); });

DRILL.boot(PAGE);
