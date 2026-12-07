
/* ===================== PAGE: pictures and tabs ===================== */
const { C, mathHTML } = DRILL;
const { S, NUM, rowHTML } = ROWS;
// a long prompt breaks only before = or before a bracket, never inside one
const rowNB = parts => rowHTML(parts).split(/ (?== )| (?=[+−] \d*\()/).map(s => '<span style="white-space:nowrap">' + s + '</span>').join(' ');
const SUP = ['', '', '²', '³'], DCOL = { 3: C.pink, 2: C.blue, 1: C.teal, 0: C.yellow };
const vr = e => e === 0 ? '' : 'x' + SUP[e];
function termStr(t, first) { const a = Math.abs(t.c), body = (a === 1 && t.e > 0 ? '' : a) + vr(t.e); return first ? (t.c < 0 ? '−' : '') + body : (t.c < 0 ? '− ' : '+ ') + body; }
const polyStr = ts => ts.map((t, i) => termStr(t, i === 0)).join(' ');
const pStr = p => { const ts = [3, 2, 1, 0].filter(e => p[e]).map(e => ({ c: p[e], e })); return ts.length ? polyStr(ts) : '0'; };
const stdSlots = () => [{ k: 'c2', label: 'x squared coefficient', narrow: true }, 'x² +', { k: 'c1', label: 'x coefficient', narrow: true }, 'x +', { k: 'c0', label: 'constant', narrow: true }];
function pp(terms, first, colOf) {
  const out = [];
  terms.forEach((t, i) => {
    const col = colOf ? colOf(t) : undefined, a = Math.abs(t.c);
    const body = (a === 1 && t.e > 0 ? '' : String(a)) + vr(t.e);
    if (i === 0 && first) { if (t.c < 0) out.push(S('−', col)); out.push(S(body, col)); }
    else { out.push(S(t.c < 0 ? '−' : '+', col)); out.push(S(body, col)); }
  });
  return out;
}

/* ---------- algebra tiles ---------- */
const SH = { 2: { w: 58, h: 58 }, 1: { w: 16, h: 58 }, 0: { w: 16, h: 16 } };
function tileEl(A, p, e, neg) {
  const s = SH[e], col = neg ? C.red : DCOL[e], g = A.el('g', {}, p);
  const r = A.el('rect', { x: 0, y: -s.h, width: s.w, height: s.h, rx: 3, fill: col, 'fill-opacity': .28, stroke: col, 'stroke-width': 2 }, g);
  const m = A.el('line', { x1: s.w / 2 - Math.min(6, s.w / 2 - 3), x2: s.w / 2 + Math.min(6, s.w / 2 - 3), y1: -s.h / 2, y2: -s.h / 2, stroke: C.text, 'stroke-width': 2, opacity: neg ? 1 : 0 }, g);
  return { g, recolor: n => { const c2 = n ? C.red : DCOL[e]; r.setAttribute('fill', c2); r.setAttribute('stroke', c2); m.setAttribute('opacity', n ? 1 : 0); } };
}
// Lay terms out left to right from x0, wrapping at x1. Returns tiles and a label per term.
function flowTerms(ts, x0, x1, y, rowH, startFirst) {
  const tiles = [], labels = []; let x = x0;
  ts.forEach((t, i) => {
    const s = SH[t.e], n = Math.abs(t.c), w = n * (s.w + 4) - 4;
    if (x + w > x1 && x > x0) { x = x0; y += rowH; }
    const a = x;
    for (let k = 0; k < n; k++) { tiles.push({ e: t.e, neg: t.c < 0, x, y }); x += s.w + 4; }
    labels.push({ x: (a + x - 4) / 2, y: y + 20, s: termStr(t, startFirst && i === 0) });
    x += 22;
  });
  return { tiles, labels };
}
// Sorted: one column per shape, positives then negatives; zero pairs are the first k of each.
function sortedSpots(tiles) {
  const cols = { 2: { x: 48, w: 236 }, 1: { x: 322, w: 132 }, 0: { x: 476, w: 132 } }, spots = new Map(), pairs = [];
  [2, 1, 0].forEach(e => {
    const s = SH[e], per = Math.max(1, Math.floor((cols[e].w + 4) / (s.w + 4))), pos = tiles.filter(t => t.e === e && !t.neg), neg = tiles.filter(t => t.e === e && t.neg);
    let y = 96 + (e === 0 ? 0 : 0);
    const place = (list, y0) => { list.forEach((t, i) => spots.set(t, { x: cols[e].x + (i % per) * (s.w + 4), y: y0 + s.h + Math.floor(i / per) * (s.h + 6) })); return y0 + Math.ceil(list.length / per) * (s.h + 6); };
    y = place(pos, y); place(neg, y + 12);
    for (let i = 0; i < Math.min(pos.length, neg.length); i++) pairs.push([pos[i], neg[i]]);
  });
  return { spots, pairs, cols };
}
function tileScene(A, it, V, mode) {
  const done = V.phase === 'right' || V.phase === 'show', wrong = V.phase === 'wrong';
  const flip = mode === 'sub' && (wrong || done), sortIt = (mode !== 'sub' && wrong) || done;
  let tiles = [], labels = [];
  const signs = [];
  if (mode === 'like' || mode === 'tiles3') ({ tiles, labels } = flowTerms(it.groups[0], 40, 600, 110, 112, true));
  else {
    it.groups.forEach((ts, gi) => { const r = flowTerms(ts, 90, 610, gi ? 270 : 130, 0, true); r.tiles.forEach(t => { t.group = gi; }); tiles = tiles.concat(r.tiles); labels = labels.concat(r.labels); });
    signs.push({ x: 50, y: 240, s: mode === 'sub' ? '−' : '+' });
    A.el('rect', { class: 'grp', x: 76, y: 52, width: 548, height: 112, rx: 14, fill: 'none', stroke: C.edge, 'stroke-width': 1.5, 'stroke-dasharray': '6 6' }, A.svg);
    A.el('rect', { class: 'grp', x: 76, y: 192, width: 548, height: 112, rx: 14, fill: 'none', stroke: mode === 'sub' ? C.gold : C.edge, 'stroke-width': mode === 'sub' ? 2 : 1.5, 'stroke-dasharray': '6 6' }, A.svg);
  }
  const g = A.el('g', {}, A.svg), labG = A.el('g', {}, A.svg);
  tiles.forEach(t => { t.v = tileEl(A, g, t.e, t.neg); t.v.g.setAttribute('transform', 'translate(' + t.x + ' ' + t.y + ')'); });
  if (!sortIt && !(mode === 'tiles3' && V.phase === 'ask')) labels.forEach(l => A.mtx(labG, l.x, l.y + 6, l.s, { 'font-size': 20, fill: C.muted }));
  const signEls = signs.map(s => A.mtx(A.svg, s.x, s.y - 10, s.s, { 'font-size': 52, fill: mode === 'sub' ? C.gold : C.text }));
  // flip the second bracket's tiles
  const doFlip = () => {
    const B = tiles.filter(t => t.group === 1);
    A.tween(600, k => {
      B.forEach(t => { const w = SH[t.e].w, sx = Math.abs(1 - 2 * k) || .02; t.v.g.setAttribute('transform', 'translate(' + (t.x + w / 2) + ' ' + t.y + ') scale(' + sx + ' 1) translate(' + (-w / 2) + ' 0)'); if (k >= .5 && !t.flipped) { t.flipped = true; t.neg = !t.neg; t.v.recolor(t.neg); } });
      if (k >= .5 && signEls[0]) signEls[0].textContent = '+';
    });
  };
  const doSort = () => {
    labG.innerHTML = ''; A.svg.querySelectorAll('.grp').forEach(r => r.setAttribute('opacity', 0));
    const { spots, pairs, cols } = sortedSpots(tiles);
    A.tween(800, k => tiles.forEach(t => { const s = spots.get(t); t.v.g.setAttribute('transform', 'translate(' + (t.x + (s.x - t.x) * k) + ' ' + (t.y + (s.y - t.y) * k) + ')'); }), () => {
      if (signEls[0]) signEls[0].setAttribute('opacity', 0);
      if (!done) return;
      pairs.forEach(([a, b]) => { a.v.g.setAttribute('opacity', .18); b.v.g.setAttribute('opacity', .18); });
      [2, 1, 0].forEach(e => A.mtx(A.svg, cols[e].x + cols[e].w / 2 - 10, 392, it.p[e] ? termStr({ c: it.p[e], e }, true) : '0', { 'font-size': 28, fill: it.p[e] ? C.green : C.muted, class: 'pop' }));
    });
  };
  if (flip && sortIt) { doFlip(); A.later(V.anim ? 750 : 0, doSort); }
  else if (flip) doFlip();
  else if (sortIt) doSort();
}

/* ---------- area model ---------- */
function areaModel(A, tops, lefts, V, opt) {
  const W = { 2: 120, 1: 100, 0: 64 }, H = { 1: 100, 0: 64 };
  const tw = tops.reduce((s, t) => s + W[t.e], 0), lh = lefts.reduce((s, t) => s + H[t.e], 0);
  const x0 = Math.round((640 - tw) / 2) + 24, y0 = Math.max(70, Math.round((330 - lh) / 2) + 20);
  const done = V.phase === 'right' || V.phase === 'show', code = V.res && V.res.code;
  let x = x0; tops.forEach((t, i) => { A.mtx(A.svg, x + W[t.e] / 2, y0 - 24, termStr(t, true), { 'font-size': 26, fill: DCOL[t.e] }); x += W[t.e]; });
  let y = y0; lefts.forEach(t => { A.mtx(A.svg, x0 - 34, y + H[t.e] / 2, termStr(t, true), { 'font-size': 26, fill: DCOL[t.e], 'text-anchor': 'middle' }); y += H[t.e]; });
  let k = 0; y = y0;
  lefts.forEach(L => {
    x = x0;
    tops.forEach(T => {
      const e = L.e + T.e, c = L.c * T.c, col = DCOL[e], w = W[T.e], h = H[L.e];
      const hot = V.phase === 'wrong' && opt.hot && opt.hot(e, code);
      A.el('rect', { x, y, width: w, height: h, fill: col, 'fill-opacity': .13, stroke: hot ? C.red : col, 'stroke-width': hot ? 4 : 2, class: hot ? 'pulse' : null }, A.svg);
      if (done) A.mtx(A.svg, x + w / 2, y + h / 2, termStr({ c, e }, true), { 'font-size': 24, fill: col, class: V.anim ? 'pop' : null, style: 'animation-delay:' + (k * 180) + 'ms' });
      else if (V.phase === 'wrong') A.mtx(A.svg, x + w / 2, y + h / 2, '?' + vr(e), { 'font-size': 22, fill: C.muted });
      x += w; k++;
    });
    y += H[L.e];
  });
  if (done) A.mtx(A.svg, 320, Math.min(396, y + 46), pStr(opt.result), { 'font-size': 32, fill: C.green, class: V.anim ? 'fade' : null, style: 'animation-delay:' + (k * 180 + 200) + 'ms' });
}

/* ---------- term chips (parts of a polynomial) ---------- */
const PQ = { degree: 'Degree?', terms: 'How many terms?', constant: 'Constant term?', lead: 'Leading coefficient?' };
const PQ3 = { degree: 'Degree, simplified?', terms: 'How many terms, simplified?', constant: 'Constant term, simplified?', lead: 'Leading coefficient, simplified?' };
function parts3(A, it, V) {
  const grouped = [2, 1, 0].reduce((a, e) => a.concat(it.ts.filter(t => t.e === e)), []);
  ROWS.drawRows(A, [
    { p: pp(it.ts, true) },
    { p: pp(grouped, true, t => DCOL[t.e]) },
    { p: pp(MODEL.pTerms(it.p), true, () => C.green) }
  ], V);
}
const T_PARTS = {
  id: 'parts', code: 'PO1', name: 'Parts', sec: 1, q: 'Parts', kind: 'slots',
  gen: MODEL.genParts, typeOf: it => it.form || ('kind:' + it.kind),
  prompt: it => it.form ? '<span style="font-family:inherit;font-size:25px;font-weight:650">' + PQ3[it.kind] + '</span>' : '<span style="font-family:inherit;font-size:25px;font-weight:650">' + (it.kind === 'coef' ? 'Coefficient of ' + mathHTML(vr(it.k)) + '?' : PQ[it.kind]) + '</span>',
  slots: () => [{ k: 'n', label: 'answer' }], check: MODEL.checkParts, answer: it => ({ n: Q.q(MODEL.partsAnswer(it)) }),
  draw(A, it, V) {
    if (it.form) return parts3(A, it, V);
    const done = V.phase === 'right' || V.phase === 'show', wrong = V.phase === 'wrong', ts = it.ts, top = ts.reduce((a, t) => t.e > a.e ? t : a);
    const g = A.el('g', {}, A.svg), parts = ts.map((t, i) => ({ t, el: A.mtx(g, 0, 210, termStr(t, i === 0), { 'font-size': 50 }) }));
    let total = 0; parts.forEach(p => { p.w = (p.el.getComputedTextLength ? p.el.getComputedTextLength() : 80) + 26; total += p.w + 10; });
    let x = 320 - (total - 10) / 2;
    const showDeg = (done && (it.kind === 'degree' || it.kind === 'lead')) || (wrong && it.kind !== 'terms');
    parts.forEach((p, i) => {
      p.cx = x + p.w / 2; p.el.setAttribute('x', p.cx);
      const hl = done && ((it.kind === 'constant' && p.t.e === 0) || (it.kind === 'lead' && p.t === top) || (it.kind === 'coef' && p.t.e === it.k));
      const outline = hl || (it.kind === 'terms' && (done || wrong));
      const r = A.el('rect', { x, y: 168, width: p.w, height: 84, rx: 14, fill: hl ? '#1d2a3a' : 'none', stroke: hl ? C.gold : outline ? C.muted : 'none', 'stroke-width': hl ? 3 : 2, class: hl && V.anim ? 'pop' : null }, g);
      g.insertBefore(r, g.firstChild);
      if (showDeg) {
        const isTop = p.t === top && done && it.kind === 'degree';
        A.el('circle', { cx: p.cx, cy: 128, r: 17, fill: isTop ? C.gold : C.panel, stroke: isTop ? C.gold : DCOL[p.t.e], 'stroke-width': 2, class: V.anim ? 'pop' : null, style: 'animation-delay:' + i * 120 + 'ms' }, A.svg);
        A.tx(A.svg, p.cx, 129, String(p.t.e), { 'font-size': 18, fill: isTop ? C.stage : C.text, class: V.anim ? 'pop' : null, style: 'animation-delay:' + i * 120 + 'ms' });
      }
      if (it.kind === 'terms' && done) {
        A.el('circle', { cx: p.cx, cy: 292, r: 17, fill: C.gold, class: V.anim ? 'pop' : null, style: 'animation-delay:' + i * 150 + 'ms' }, A.svg);
        A.tx(A.svg, p.cx, 293, String(i + 1), { 'font-size': 18, fill: C.stage, class: V.anim ? 'pop' : null, style: 'animation-delay:' + i * 150 + 'ms' });
      }
      x += p.w + 10;
    });
  }
};

/* PO2 like terms, PO3 add, PO4 subtract (algebra tiles) */
function hidIdx(it) { let c = 0; for (let i = 0; i < it.ts.length; i++) { if (it.ts[i].e === it.hide) { c++; if (c === 2) return i; } } return -1; }
function termBody(c, e) { const a = Math.abs(c); return (a === 1 && e > 0 ? '' : String(a)) + vr(e); }
function xyParts(ts, first, colOf) {
  const out = [];
  ts.forEach((t, i) => {
    const col = colOf ? colOf(t) : undefined, a = Math.abs(t.c), body = (a === 1 && t.v ? '' : String(a)) + t.v;
    if (i === 0 && first) { if (t.c < 0) out.push(S('−', col)); out.push(S(body, col)); }
    else { out.push(S(t.c < 0 ? '−' : '+', col)); out.push(S(body, col)); }
  });
  return out;
}
function missParts(it) {
  const hi = hidIdx(it), out = [];
  it.ts.forEach((t, i) => {
    if (i === hi) { out.push(S('+')); out.push(S(it.hide === 1 ? '?x' : '?x²')); return; }
    if (!out.length) { if (t.c < 0) out.push(S('−')); }
    else out.push(S(t.c < 0 ? '−' : '+'));
    out.push(S(termBody(t.c, t.e)));
  });
  out.push(S('='));
  return out.concat(pp(MODEL.pTerms(it.p), true));
}
const xySlots = () => [{ k: 'a', label: 'x coefficient', narrow: true }, 'x +', { k: 'b', label: 'y coefficient', narrow: true }, 'y +', { k: 'k', label: 'constant', narrow: true }];
function drawLike3(A, it, V) {
  if (it.form === 'xy') {
    const grp = ['x', 'y', ''].reduce((a, v) => a.concat(it.ts.filter(t => t.v === v)), []);
    const col = t => t.v === 'x' ? C.teal : t.v === 'y' ? C.blue : C.yellow;
    ROWS.drawRows(A, [
      { p: xyParts(it.ts, true) },
      { p: xyParts(grp, true, col) },
      { p: xyParts([{ c: it.a, v: 'x' }, { c: it.b, v: 'y' }, { c: it.k, v: '' }], true, () => C.green) }
    ], V);
    return;
  }
  const hs = it.ts.filter(t => t.e === it.hide), vis = hs[0].c, pv = it.p[it.hide];
  const one = [S(it.hide === 1 ? '?x' : '?x²'), S(vis < 0 ? '−' : '+'), S(termBody(vis, it.hide)), S('=')].concat(pp([{ c: pv, e: it.hide }], true));
  const two = [S('?'), S(vis < 0 ? '−' : '+'), NUM(Math.abs(vis)), S('='), NUM(pv)];
  const three = [S('?'), S('='), NUM(pv), S(vis < 0 ? '+' : '−'), NUM(Math.abs(vis)), S('='), NUM(it.n)];
  ROWS.drawRows(A, [{ p: missParts(it) }, { p: one }, { p: two }, { p: three }], V);
}
const T_LIKE = {
  id: 'like', code: 'PO2', name: 'Like terms', sec: 2, q: it => it.form === 'tiles' ? 'Write it, simplified' : it.form === 'miss' ? 'Find the missing number' : 'Simplify', kind: 'slots',
  gen: MODEL.genLike,
  prompt: it => it.form === 'tiles' ? '' : it.form === 'xy' ? rowHTML(xyParts(it.ts, true)) : it.form === 'miss' ? rowNB(missParts(it)) : mathHTML(polyStr(it.groups[0])),
  slots: it => it.form === 'xy' ? xySlots() : it.form === 'miss' ? ['? =', { k: 'n', label: 'missing number' }] : stdSlots(),
  check: MODEL.checkCollect,
  answer: it => it.form === 'xy' ? { a: Q.q(it.a), b: Q.q(it.b), k: Q.q(it.k) } : it.form === 'miss' ? { n: Q.q(it.n) } : MODEL.toResp(it.p),
  draw(A, it, V) { if (it.form === 'xy' || it.form === 'miss') return drawLike3(A, it, V); tileScene(A, it, V, it.form === 'tiles' ? 'tiles3' : 'like'); }
};
function addMultParts(it) {
  const A = it.groups[0], B = it.groups[1], out = [S(String(it.k)), { open: true }].concat(pp(A, true), [{ close: true }, S('+')]);
  if (it.m === 1) out.push({ open: true }, ...pp(B, true), { close: true });
  else out.push(S(String(it.m)), { open: true }, ...pp(B, true), { close: true });
  return out;
}
function addMissParts(it) {
  if (it.first) return [S('?'), S('+'), { open: true }].concat(pp(it.A, true), [{ close: true }, S('=')], pp(it.C, true));
  return [{ open: true }].concat(pp(it.A, true), [{ close: true }, S('+'), S('?'), S('=')], pp(it.C, true));
}
function drawAddMult(A, it, V) {
  const prod = it.groups[0].map(t => ({ c: t.c * it.k, e: t.e })).concat(it.groups[1].map(t => ({ c: t.c * it.m, e: t.e })));
  ROWS.drawRows(A, [{ p: addMultParts(it) }, { p: pp(prod, true) }, { p: pp(MODEL.pTerms(it.p), true, () => C.green) }], V);
}
function drawAddMiss(A, it, V) {
  const cf = it.C, one = addMissParts(it);
  const two = [S('?'), S('=')].concat(pp(cf, true), [S('−'), { open: true }], pp(it.A, true), [{ close: true }]);
  const three = [S('?'), S('=')].concat(pp(cf, true), it.A.map(t => { const c = -t.c; return [S(c < 0 ? '−' : '+'), S(termBody(c, t.e))]; }).reduce((a, b) => a.concat(b), []));
  const four = [S('?'), S('=')].concat(pp(MODEL.pTerms(it.p), true, () => C.green));
  ROWS.drawRows(A, [{ p: one }, { p: two }, { p: three }, { p: four }], V);
}
function drawPeri(A, it, V) {
  const g = it.groups, done = V.phase === 'right' || V.phase === 'show';
  if (it.shape === 'rect') {
    A.el('rect', { x: 180, y: 60, width: 280, height: 150, fill: 'none', stroke: C.text, 'stroke-width': 2 }, A.svg);
    A.mtx(A.svg, 320, 34, polyStr(g[0]), { 'font-size': 24, fill: C.text });
    A.mtx(A.svg, 472, 135, polyStr(g[1]), { 'font-size': 24, fill: C.text, 'text-anchor': 'start' });
  } else {
    A.el('path', { d: 'M320 50 L170 215 L470 215 Z', fill: 'none', stroke: C.text, 'stroke-width': 2 }, A.svg);
    A.mtx(A.svg, 195, 132, polyStr(g[0]), { 'font-size': 24, fill: C.text });
    A.mtx(A.svg, 445, 132, polyStr(g[1]), { 'font-size': 24, fill: C.text });
    A.mtx(A.svg, 320, 237, polyStr(g[2]), { 'font-size': 24, fill: C.text });
  }
  const hint = [];
  if (it.shape === 'rect') hint.push(S('2'), { open: true }, ...pp(g[0], true), { close: true }, S('+'), S('2'), { open: true }, ...pp(g[1], true), { close: true });
  else g.forEach((ts, i) => { if (i) hint.push(S('+')); hint.push({ open: true }, ...pp(ts, true), { close: true }); });
  if (V.phase !== 'ask') ROWS.row(A, 320, 310, hint, 30, 'fade');
  if (done) ROWS.row(A, 320, 375, pp(MODEL.pTerms(it.p), true), 28, 'fade', C.green);
}
const T_ADD = {
  id: 'add', code: 'PO3', name: 'Add', sec: 3, q: it => it.form === 'peri' ? 'Perimeter' : it.form === 'miss' ? 'Missing polynomial' : it.form === 'mult' ? 'Simplify' : 'Add', kind: 'slots',
  gen: MODEL.genAdd, typeOf: it => it.form || '',
  prompt: it => it.form === 'mult' ? rowNB(addMultParts(it)) : it.form === 'miss' ? rowNB(addMissParts(it)) : it.form === 'peri' ? '' : it.groups.map(ts => '(' + mathHTML(polyStr(ts)) + ')').join(' + '), slots: stdSlots, check: MODEL.checkCollect,
  answer: it => MODEL.toResp(it.p),
  draw(A, it, V) {
    if (it.form === 'mult') return drawAddMult(A, it, V);
    if (it.form === 'miss') return drawAddMiss(A, it, V);
    if (it.form === 'peri') return drawPeri(A, it, V);
    tileScene(A, it, V, 'add');
  }
};
function subMultParts(it) {
  const A = it.groups[0], B = it.groups[1], out = [];
  if (it.k === 1) out.push({ open: true }, ...pp(A, true), { close: true });
  else out.push(S(String(it.k)), { open: true }, ...pp(A, true), { close: true });
  out.push(S('−'), S(String(it.m)), { open: true }, ...pp(B, true), { close: true });
  return out;
}
function subThreeParts(it) {
  const out = [];
  it.groups.forEach((ts, i) => { if (i) out.push(S('−')); out.push({ open: true }, ...pp(ts, true), { close: true }); });
  return out;
}
function subMissParts(it) {
  return [{ open: true }].concat(pp(it.A, true), [{ close: true }, S('−'), S('?'), S('=')], pp(it.C, true));
}
function drawSubMult(A, it, V) {
  const ap = it.groups[0].map(t => ({ c: t.c * it.k, e: t.e })), bp = it.groups[1].map(t => ({ c: -t.c * it.m, e: t.e }));
  ROWS.drawRows(A, [{ p: subMultParts(it) }, { p: pp(ap, true).concat(pp(bp, false, () => C.gold)) }, { p: pp(MODEL.pTerms(it.p), true, () => C.green) }], V);
}
function drawSubThree(A, it, V) {
  const g = it.groups, bp = g[1].map(t => ({ c: -t.c, e: t.e })), cp = g[2].map(t => ({ c: -t.c, e: t.e }));
  ROWS.drawRows(A, [{ p: subThreeParts(it) }, { p: pp(g[0], true).concat(pp(bp, false, () => C.gold), pp(cp, false, () => C.gold)) }, { p: pp(MODEL.pTerms(it.p), true, () => C.green) }], V);
}
function drawSubMiss(A, it, V) {
  const one = subMissParts(it);
  const two = [S('?'), S('='), { open: true }].concat(pp(it.A, true), [{ close: true }, S('−'), { open: true }], pp(it.C, true), [{ close: true }]);
  const cp = it.C.map(t => ({ c: -t.c, e: t.e }));
  const three = [S('?'), S('=')].concat(pp(it.A, true), cp.map(t => [S(t.c < 0 ? '−' : '+'), S(termBody(t.c, t.e))]).reduce((a, b) => a.concat(b), []));
  const four = [S('?'), S('=')].concat(pp(MODEL.pTerms(it.p), true, () => C.green));
  ROWS.drawRows(A, [{ p: one }, { p: two }, { p: three }, { p: four }], V);
}
const T_SUB = {
  id: 'sub', code: 'PO4', name: 'Subtract', sec: 4, q: it => it.form === 'mult' ? 'Simplify' : it.form === 'miss' ? 'Missing polynomial' : 'Subtract', kind: 'slots',
  gen: MODEL.genSub,
  prompt: it => it.form === 'mult' ? rowNB(subMultParts(it)) : it.form === 'three' ? rowNB(subThreeParts(it)) : it.form === 'miss' ? rowNB(subMissParts(it)) : it.groups.map(ts => '(' + mathHTML(polyStr(ts)) + ')').join(' − '), slots: stdSlots, check: MODEL.checkSub,
  answer: it => MODEL.toResp(it.p),
  draw(A, it, V) {
    if (it.form === 'mult') return drawSubMult(A, it, V);
    if (it.form === 'three') return drawSubThree(A, it, V);
    if (it.form === 'miss') return drawSubMiss(A, it, V);
    tileScene(A, it, V, 'sub');
  }
};

/* PO5 monomial · polynomial, PO6 binomial · binomial (area model) */
function monoTwoParts(it) {
  const m1 = it.m[0], m2 = it.m[1], P1 = it.P[0], P2 = it.P[1];
  const sgn = (it.op === '+' ? 1 : -1) * m2.c, m2d = { c: Math.abs(m2.c), e: m2.e };
  return pp([m1], true).concat([{ open: true }], pp(P1, true), [{ close: true }, S(sgn < 0 ? '−' : '+')], pp([m2d], true), [{ open: true }], pp(P2, true), [{ close: true }]);
}
function drawMonoTwo(A, it, V) {
  const m1 = it.m[0], m2 = it.m[1], P1 = it.P[0], P2 = it.P[1], se = it.op === '+' ? 1 : -1;
  const p1 = P1.map(t => ({ c: m1.c * t.c, e: t.e + m1.e })), p2 = P2.map(t => ({ c: se * m2.c * t.c, e: t.e + m2.e }));
  ROWS.drawRows(A, [{ p: monoTwoParts(it) }, { p: pp(p1, true).concat(pp(p2, false, () => C.gold)) }, { p: pp(MODEL.pTerms(it.p), true, () => C.green) }], V);
}
function crossT(A, B) { const out = []; A.forEach(a => B.forEach(b => out.push({ c: a.c * b.c, e: a.e + b.e }))); return out; }
function drawMonoCut(A, it, V) {
  const done = V.phase === 'right' || V.phase === 'show';
  A.el('path', { d: 'M110 40H360V120H470V240H110Z', fill: C.blue, 'fill-opacity': .13, stroke: C.blue, 'stroke-width': 2 }, A.svg);
  A.el('rect', { x: 360, y: 40, width: 110, height: 80, fill: 'none', stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '7 6' }, A.svg);
  A.mtx(A.svg, 290, 268, polyStr(it.W), { 'font-size': 24, fill: C.text });
  A.mtx(A.svg, 98, 140, polyStr(it.H), { 'font-size': 24, fill: C.text, 'text-anchor': 'end' });
  A.mtx(A.svg, 415, 24, polyStr(it.w), { 'font-size': 24, fill: C.text });
  A.mtx(A.svg, 482, 80, polyStr(it.h), { 'font-size': 24, fill: C.text, 'text-anchor': 'start' });
  const hint = pp(it.H, true).concat([{ open: true }], pp(it.W, true), [{ close: true }, S('−')], pp(it.w, true), [S('·')], pp(it.h, true));
  if (V.phase !== 'ask') ROWS.row(A, 320, 320, hint, 30, 'fade');
  if (done) {
    const wh = crossT(it.w, it.h).map(t => ({ c: -t.c, e: t.e }));
    const parts = pp(crossT(it.W, it.H), true).concat(pp(wh, false), [S('=')], pp(MODEL.pTerms(it.p), true));
    ROWS.row(A, 320, 385, parts, 28, 'fade', C.green);
  }
}
const T_MONO = {
  id: 'mono', code: 'PO5', name: 'Monomial ·', sec: 5, q: it => it.form === 'cut' ? 'Area left' : it.form === 'two' ? 'Expand and simplify' : 'Multiply', kind: 'slots',
  gen: MODEL.genMono, typeOf: it => it.form || "e" + it.m.e + (it.m.c < 0 ? "-" : "+"),
  prompt: it => it.form === 'two' ? rowHTML(monoTwoParts(it)) : it.form === 'cut' ? '' : mathHTML(termStr(it.m, true)) + '(' + mathHTML(polyStr(it.P)) + ')',
  slots: () => [{ k: 'c3', label: 'x cubed coefficient', narrow: true }, 'x³ +', { k: 'c2', label: 'x squared coefficient', narrow: true }, 'x² +', { k: 'c1', label: 'x coefficient', narrow: true }, 'x +', { k: 'c0', label: 'constant', narrow: true }],
  check: MODEL.checkMono, answer: it => MODEL.toResp(it.p),
  draw(A, it, V) {
    if (it.form === 'two') return drawMonoTwo(A, it, V);
    if (it.form === 'cut') return drawMonoCut(A, it, V);
    areaModel(A, it.P, [it.m], V, { result: it.p, hot: (e, code) => code === 'xx' && e >= 2 || code === 'firstonly' });
  }
};
function coefParts(c) { if (c === 1) return []; if (c === -1) return [S('−')]; return c < 0 ? [S('−'), S(String(-c))] : [S(String(c))]; }
function binMultParts(it) {
  const xa = [{ c: 1, e: 1 }, { c: it.a, e: 0 }], xb = [{ c: 1, e: 1 }, { c: it.b, e: 0 }];
  return coefParts(it.k).concat([{ open: true }], pp(xa, true), [{ close: true }, { open: true }], pp(xb, true), [{ close: true }]);
}
function binLessParts(it) {
  const xa = [{ c: 1, e: 1 }, { c: it.a, e: 0 }], xb = [{ c: 1, e: 1 }, { c: it.b, e: 0 }], xc = [{ c: it.c, e: 1 }, { c: it.d, e: 0 }];
  return [{ open: true }].concat(pp(xa, true), [{ close: true }, { open: true }], pp(xb, true), [{ close: true }, S('−'), { open: true }], pp(xc, true), [{ close: true }]);
}
function drawBinMult(A, it, V) {
  const q = [it.a * it.b, it.a + it.b, 1];
  ROWS.drawRows(A, [
    { p: binMultParts(it) },
    { p: coefParts(it.k).concat([{ open: true }], pp(MODEL.pTerms(q), true), [{ close: true }]) },
    { p: pp(MODEL.pTerms(it.r), true, () => C.green) }
  ], V);
}
function drawBinLess(A, it, V) {
  const base = [{ c: 1, e: 2 }, { c: it.a, e: 1 }, { c: it.b, e: 1 }, { c: it.a * it.b, e: 0 }];
  const turned = [{ c: -it.c, e: 1 }, { c: -it.d, e: 0 }];
  ROWS.drawRows(A, [
    { p: binLessParts(it) },
    { p: pp(base, true).concat(pp(turned, false, () => C.gold)) },
    { p: pp(MODEL.pTerms(it.r), true, () => C.green) }
  ], V);
}
const T_BIN = {
  id: 'bin', code: 'PO6', name: 'Binomial ·', sec: 6, q: it => it.form === 'less' ? 'Expand and simplify' : 'Multiply', kind: 'slots',
  gen: MODEL.genBin, typeOf: it => it.form || ((it.p * it.s > 1 ? "coef" : "plain") + (it.a < 0 || it.b < 0 ? "-" : "+")),
  prompt: it => it.form === 'sq' ? '(' + mathHTML(termStr({ c: it.p, e: 1 }, true) + ' ' + termStr({ c: it.a, e: 0 }, false)) + ')<sup>2</sup>' : it.form === 'mult' ? rowHTML(binMultParts(it)) : it.form === 'less' ? rowHTML(binLessParts(it)) : '(' + mathHTML(termStr({ c: it.p, e: 1 }, true) + ' ' + termStr({ c: it.a, e: 0 }, false)) + ')(' + mathHTML(termStr({ c: it.s, e: 1 }, true) + ' ' + termStr({ c: it.b, e: 0 }, false)) + ')',
  slots: stdSlots, check: MODEL.checkBin, answer: it => MODEL.toResp(it.r),
  draw(A, it, V) {
    if (it.form === 'mult') return drawBinMult(A, it, V);
    if (it.form === 'less') return drawBinLess(A, it, V);
    if (it.form === 'sq') return areaModel(A, [{ c: it.p, e: 1 }, { c: it.a, e: 0 }], [{ c: it.p, e: 1 }, { c: it.a, e: 0 }], V, { result: it.r, hot: (e, code) => code === 'onemid' && e === 1 });
    areaModel(A, [{ c: it.p, e: 1 }, { c: it.a, e: 0 }], [{ c: it.s, e: 1 }, { c: it.b, e: 0 }], V, { result: it.r, hot: (e, code) => (code === 'middle' || code === 'onemid') && e === 1 });
  }
};

const PAGE = {
  key: 'math9-polynomials-trainer-v2', course: 'Math 9 · Algebra', title: 'Polynomials',
  notes: '../notes/polynomials/math9-polynomials-notes-answers-v1.html',
  levels: 3,
  tabs: [T_PARTS, T_LIKE, T_ADD, T_SUB, T_MONO, T_BIN]
};
DRILL.boot(PAGE);
