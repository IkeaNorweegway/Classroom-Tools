
/* ===================== PAGE: pictures and tabs ===================== */
const { C, qHTML, fracHTML } = DRILL;
const done = V => V.phase === 'right' || V.phase === 'show';
const valSlot = () => ['=', { k: 'v', label: 'answer', wide: true }];
const absQ = v => Q.q(Math.abs(v.n), v.d);
// A rational number as HTML, in one of its written forms. nn/dd show it unreduced.
function rnHTML(v, form, nn, dd) {
  if (nn != null && dd != null) { const neg = nn < 0; return (neg ? '−' : '') + fracHTML(Math.abs(nn), dd); }
  v = Q.of(v); const neg = v.n < 0, a = Math.abs(v.n);
  if (v.d === 1) return (neg ? '−' : '') + a;
  if (form === 'dec') return MODEL.decStr(v);
  if (form === 'negden') return fracHTML(a, '−' + v.d);
  if (form === 'negnum') return fracHTML('−' + a, v.d);
  return (neg ? '−' : '') + fracHTML(a, v.d);
}
const par = (v, form) => Q.val(v) < 0 ? '(' + rnHTML(v, form) + ')' : rnHTML(v, form);
// The same in SVG. nn/dd show it unreduced.
function rnSVG(A, x, y, v, form, a, nn, dd) {
  a = Object.assign({ 'font-size': 26 }, a || {}); const fs = +a['font-size'];
  if (nn != null && dd != null) { const g = A.el('g', { class: a.class || null }, A.svg); if (nn < 0) A.mtx(g, x - fs * .55 - String(Math.max(Math.abs(nn), dd)).length * fs * .25, y, '−', a); A.frac(g, x, y, String(Math.abs(nn)), String(dd), a); return g; }
  v = Q.of(v); const neg = v.n < 0, ab = Math.abs(v.n);
  if (v.d === 1 || form === 'dec') return A.mtx(A.svg, x, y, v.d === 1 ? (neg ? '−' : '') + ab : MODEL.decStr(v), a);
  const g = A.el('g', { class: a.class || null }, A.svg);
  if (form === 'negden') A.frac(g, x, y, String(ab), '−' + v.d, a);
  else if (form === 'negnum') A.frac(g, x, y, '−' + ab, String(v.d), a);
  else { if (neg) A.mtx(g, x - fs * .55 - String(Math.max(ab, v.d)).length * fs * .25, y, '−', a); A.frac(g, x, y, String(ab), String(v.d), a); }
  return g;
}
// A mixed number as HTML and as SVG (value kept improper, shown whole + fraction).
// Under 1 in size is a plain fraction; a whole value is a plain number.
const mixedHTML = v => { const m = MODEL.mixedParts(v); if (!m.w) return (m.neg ? '−' : '') + fracHTML(m.p, m.d); return (m.neg ? '−' : '') + m.w + (m.p ? ' ' + fracHTML(m.p, m.d) : ''); };
function mixedSVG(A, x, y, v, a) {
  const m = MODEL.mixedParts(v); a = Object.assign({ 'font-size': 26 }, a || {});
  if (!m.w) return rnSVG(A, x, y, v, 'frac', a);
  if (!m.p) return A.mtx(A.svg, x, y, (m.neg ? '−' : '') + m.w, a);
  const g = A.el('g', { class: a.class || null }, A.svg);
  A.mtx(g, x - 16, y, (m.neg ? '−' : '') + m.w, Object.assign({}, a, { 'text-anchor': 'end' }));
  A.frac(g, x + 26, y, String(m.p), String(m.d), a);
  return g;
}
const termHTML = (t, form) => form === 'mixed' ? mixedHTML(t) : rnHTML(t, form);
// Terms joined by their operations; a later negative term is bracketed.
function joinTermsHTML(terms, ops, forms) {
  return terms.map((t, i) => {
    const h = termHTML(t, forms ? forms[i] : 'frac');
    return i === 0 ? h : ' ' + ops[i - 1] + ' ' + (Q.val(t) < 0 ? '(' + h + ')' : h);
  }).join('');
}
const oneHTML = (v, form) => form === 'dec' ? MODEL.decStr(v) : rnHTML(v, 'frac');
const exHTML = ex => oneHTML(ex.x, ex.fx) + ' ' + ex.op + ' ' + (Q.val(ex.y) < 0 ? '(' + oneHTML(ex.y, ex.fy) + ')' : oneHTML(ex.y, ex.fy));
// A number line from lo to hi with ticks every 1/sub.
function line(A, lo, hi, sub, y, o) {
  o = o || {}; const x0 = 60, x1 = 580, X = v => x0 + ((typeof v === 'number' ? v : Q.val(v)) - lo) / (hi - lo) * (x1 - x0);
  A.el('line', { x1: x0 - 16, x2: x1 + 16, y1: y, y2: y, stroke: C.axis, 'stroke-width': 2.5, 'marker-end': 'url(#aA)', 'marker-start': 'url(#aAs)' }, A.svg);
  for (let k = lo * sub; k <= hi * sub; k++) {
    const whole = k % sub === 0, x = X(k / sub);
    A.el('line', { x1: x, x2: x, y1: y - (whole ? 11 : 6), y2: y + (whole ? 11 : 6), stroke: whole ? C.axis : C.tick, 'stroke-width': whole ? 2 : 1 }, A.svg);
    if (whole && (o.every ? (k / sub) % o.every === 0 : true)) A.tx(A.svg, x, y + 28, A.fmt(k / sub), { 'font-size': 15, fill: k === 0 ? C.text : C.tick });
  }
  return X;
}
function dotAt(A, x, y, col, cls) { return A.el('circle', { cx: x, cy: y, r: 9, fill: col, stroke: C.stage, 'stroke-width': 2.5, class: cls || null }, A.svg); }
function jump(A, x1, x2, y, col, h) { return A.el('path', { d: 'M' + x1 + ' ' + y + 'Q' + (x1 + x2) / 2 + ' ' + (y - (h || 70)) + ' ' + x2 + ' ' + y, stroke: col, 'stroke-width': 3, fill: 'none', 'marker-end': col === C.gold ? 'url(#aG)' : col === C.teal ? 'url(#aB)' : col === C.green ? 'url(#aN)' : 'url(#aL)', class: 'draw', pathLength: 1 }, A.svg); }
// One centred row of parts: {s}, {v, form, col}, or {nn, dd, col} for an unreduced fraction.
function exprSVG(A, cx, y, parts, fs) {
  fs = fs || 34;
  const tw = s => { const e = A.mtx(A.svg, -9999, -9999, s, { 'font-size': fs }); let w = 0; try { w = e.getComputedTextLength ? e.getComputedTextLength() : 0; } catch (x) { /* not rendered yet */ } if (!w) w = String(s).length * fs * .55; if (e.parentNode) e.parentNode.removeChild(e); return w; };
  const fw = v => Math.max(String(Math.abs(v.n)).length, String(v.d).length) * fs * .55 + 8;
  const minusW = tw('−') + fs * .1, bw = tw('(') * 1.15 + 2, gap = fs * .5;
  const lay = parts.map((p, idx) => {
    if (p.s != null) return { kind: 's', s: p.s, col: p.col || C.text, w: tw(p.s), iw: tw(p.s), br: false };
    const after = idx > 0 && !(parts[idx - 1].s === '=');   // brackets round a negative that follows an operation
    if (p.nn != null && p.dd === 1) p = { v: Q.q(p.nn), col: p.col };
    if (p.nn != null) { const neg = p.nn < 0, iw = (neg ? minusW : 0) + fw({ n: p.nn, d: p.dd }), br = neg && after; return { kind: 'raw', nn: p.nn, dd: p.dd, neg, iw, w: iw + (br ? 2 * bw : 0), br, col: p.col || C.text }; }
    const v = Q.of(p.v), form = p.form || 'frac', neg = Q.val(v) < 0, m = MODEL.mixedParts(v);
    let kind, iw;
    if (form === 'dec') { kind = 'dec'; iw = tw(MODEL.decStr(v)); }
    else if (form === 'mixed' && m.w > 0 && v.d > 1) { kind = 'mixed'; iw = (neg ? minusW : 0) + tw(String(m.w)) + fs * .16 + fw(v); }
    else if (v.d === 1) { kind = 'num'; iw = tw((neg ? '−' : '') + Math.abs(v.n)); }
    else { kind = 'frac'; iw = (neg ? minusW : 0) + fw(v); }
    const br = neg && after;
    return { kind, v, m, neg, iw, w: iw + (br ? 2 * bw : 0), br, col: p.col || C.text };
  });
  const total = lay.reduce((a, p) => a + p.w, 0) + gap * Math.max(0, lay.length - 1);
  const g = A.el('g', {}, A.svg), centers = [];
  if (total <= 600) cx = Math.min(626 - total / 2, Math.max(14 + total / 2, cx));
  let x = cx - total / 2;
  lay.forEach(p => {
    let px = x;
    centers.push(x + p.w / 2);
    if (p.br) { A.mtx(g, px + bw / 2, y, '(', { 'font-size': fs * 1.15, fill: p.col }); px += bw; }
    if (p.kind === 's') A.mtx(g, px + p.iw / 2, y, p.s, { 'font-size': fs, fill: p.col });
    else if (p.kind === 'num') A.mtx(g, px + p.iw / 2, y, (p.neg ? '−' : '') + Math.abs(p.v.n), { 'font-size': fs, fill: p.col });
    else if (p.kind === 'dec') A.mtx(g, px + p.iw / 2, y, MODEL.decStr(p.v), { 'font-size': fs, fill: p.col });
    else if (p.kind === 'raw') { let q = px; if (p.neg) { A.mtx(g, q + minusW / 2, y, '−', { 'font-size': fs, fill: p.col }); q += minusW; } A.frac(g, q + fw({ n: p.nn, d: p.dd }) / 2, y, String(Math.abs(p.nn)), String(p.dd), { 'font-size': fs, fill: p.col }); }
    else if (p.kind === 'frac') { let q = px; if (p.neg) { A.mtx(g, q + minusW / 2, y, '−', { 'font-size': fs, fill: p.col }); q += minusW; } A.frac(g, q + fw(p.v) / 2, y, String(Math.abs(p.v.n)), String(p.v.d), { 'font-size': fs, fill: p.col }); }
    else { let q = px; if (p.neg) { A.mtx(g, q + minusW / 2, y, '−', { 'font-size': fs, fill: p.col }); q += minusW; } const ww = tw(String(p.m.w)); A.mtx(g, q + ww / 2, y, String(p.m.w), { 'font-size': fs, fill: p.col }); A.frac(g, q + ww + fs * .16 + fw(p.v) / 2, y, String(p.m.p), String(p.m.d), { 'font-size': fs, fill: p.col }); }
    if (p.br) A.mtx(g, px + p.iw + bw / 2, y, ')', { 'font-size': fs * 1.15, fill: p.col });
    x += p.w + gap;
  });
  if (total > 600) { const r = 600 / total; g.setAttribute('transform', 'translate(' + (cx * (1 - r)) + ',' + (y * (1 - r)) + ') scale(' + r + ')'); }
  return { g, centers };
}
// A product shown as all its tops over all its bottoms, joined by dots, with a sign in front.
function prodRow(A, cx, y, nums, dens, neg, fs) {
  const tw = s => { const e = A.mtx(A.svg, -9999, -9999, s, { 'font-size': fs }); let w = 0; try { w = e.getComputedTextLength ? e.getComputedTextLength() : 0; } catch (x) { /* not rendered yet */ } if (!w) w = String(s).length * fs * .55; if (e.parentNode) e.parentNode.removeChild(e); return w; };
  const ns = nums.join(' · '), ds = dens.join(' · '), wn = tw(ns), wd = tw(ds), w = Math.max(wn, wd) + 10;
  const mw = neg ? tw('−') + fs * .2 : 0, left = cx - (w + mw) / 2, fx = left + mw + w / 2;
  const g = A.el('g', {}, A.svg);
  if (neg) A.mtx(g, left + mw / 2, y, '−', { 'font-size': fs, fill: C.text });
  A.mtx(g, fx, y - fs * .55, ns, { 'font-size': fs, fill: C.text });
  A.mtx(g, fx, y + fs * .6, ds, { 'font-size': fs, fill: C.text });
  A.el('line', { x1: fx - w / 2, x2: fx + w / 2, y1: y, y2: y, stroke: C.text, 'stroke-width': 2 }, g);
  return g;
}

/* RN1 compare */
const T_CMP = {
  id: 'cmp', code: 'RN1', name: 'Compare', sec: 1, q: 'Which sign?', kind: 'choice',
  gen: MODEL.genCmp, typeOf: it => it.ans + (Q.val(it.a) < 0 && Q.val(it.b) < 0 ? "bothneg" : ""),
  prompt: it => it.ex ? (rnHTML(it.a, 'frac') + ' <span style="color:var(--yellow)">▢</span> ' + exHTML(it.ex)) : (rnHTML(it.a, it.fa) + ' <span style="color:var(--yellow)">▢</span> ' + rnHTML(it.b, it.fb, it.bn, it.bd)),
  choices: () => ['<', '=', '>'].map(v => ({ v, label: v, math: true })),
  check: MODEL.checkCmp, answer: it => ({ v: it.ans }),
  draw(A, it, V) {
    const X = line(A, -3, 3, 4, 250);
    if (it.ex) {
      rnSVG(A, 200, 100, it.a, 'frac', { 'font-size': 40, fill: C.blue });
      exprSVG(A, 440, 100, [{ v: it.ex.x, form: it.ex.fx, col: C.gold }, { s: it.ex.op, col: C.gold }, { v: it.ex.y, form: it.ex.fy, col: C.gold }], 28);
      if (V.phase !== 'ask') A.mtx(A.svg, 440, 160, '= ' + MODEL.decStr(it.b), { 'font-size': 22, fill: C.muted, class: 'fade' });
    } else {
      rnSVG(A, 210, 100, it.a, it.fa, { 'font-size': 44, fill: C.blue });
      rnSVG(A, 430, 100, it.b, it.fb, { 'font-size': 44, fill: C.gold }, it.bn, it.bd);
    }
    A.mtx(A.svg, 320, 100, V.phase === 'ask' ? '?' : it.ans, { 'font-size': 48, fill: V.phase === 'ask' ? C.yellow : C.green });
    if (V.phase === 'ask') return;
    const xa = X(it.a), xb = X(it.b), same = Q.eq(it.a, it.b), xa0 = it.ex ? 200 : 210, xb0 = it.ex ? 440 : 430, top = it.ex ? 176 : 136;
    A.el('path', { d: 'M' + xa0 + ' ' + top + 'L' + xa + ' 236', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '4 4', class: 'fade' }, A.svg);
    A.el('path', { d: 'M' + xb0 + ' ' + top + 'L' + xb + ' 236', stroke: C.gold, 'stroke-width': 1.5, 'stroke-dasharray': '4 4', class: 'fade' }, A.svg);
    dotAt(A, xa, 250, C.blue, 'pop'); if (!same) dotAt(A, xb, 250, C.gold, 'pop'); else A.el('circle', { cx: xb, cy: 250, r: 14, fill: 'none', stroke: C.gold, 'stroke-width': 3, class: 'pop' }, A.svg);
    A.mtx(A.svg, 320, 340, same ? 'same point' : (Q.val(it.a) < Q.val(it.b) ? 'left' : 'right') + ' is ' + (Q.val(it.a) < Q.val(it.b) ? 'smaller' : 'bigger'), { 'font-size': 22, fill: C.muted, class: 'fade' });
  }
};

/* RN2 add or subtract fractions */
// The whole sum as moves, each in its jump's colour; over L, every term is renamed.
function moveRow(A, it, V, L) {
  const cols = [C.blue, C.gold, C.teal], parts = [];
  it.terms.forEach((t, i) => {
    const m = i && it.ops[i - 1] === '−' ? Q.neg(t) : t, col = cols[i];
    if (i) parts.push({ s: Q.val(m) < 0 ? '−' : '+', col });
    const v = i ? absQ(m) : m;
    parts.push(L ? { nn: v.n * L / v.d, dd: L, col } : { v, form: it.forms[i], col });
  });
  if (done(V)) { parts.push({ s: '=', col: C.green }); if (L && it.v.d !== L) parts.push({ nn: it.v.n * L / it.v.d, dd: L, col: C.green }); else parts.push({ v: it.v, form: L ? 'frac' : 'dec', col: C.green }); }
  exprSVG(A, 320, 96, parts, 24);
}
function drawAddF3(A, it, V) {
  const form = it.form === 'mixed' ? 'mixed' : 'three';
  const cum = [it.terms[0]];
  for (let i = 1; i < it.terms.length; i++) cum.push(it.ops[i - 1] === '+' ? Q.add(cum[i - 1], it.terms[i]) : Q.sub(cum[i - 1], it.terms[i]));
  const vals = [0].concat(cum.map(Q.val));
  const lo = Math.floor(Math.min(...vals)), hi0 = Math.ceil(Math.max(...vals)), hi = hi0 - lo < 2 ? lo + 2 : hi0;
  const sub = (hi - lo) * it.L <= 96 ? it.L : 1;
  const X = line(A, lo, hi, sub, 260);
  dotAt(A, X(cum[0]), 260, C.blue);
  const first = [{ v: it.terms[0], form: form === 'mixed' ? 'mixed' : 'frac', col: C.blue }];
  if (form === 'mixed' && V.phase !== 'ask') first.push({ s: '=', col: C.muted }, { v: it.terms[0], form: 'frac', col: C.muted });
  exprSVG(A, X(cum[0]), 330, first, 22);
  if (V.phase === 'ask') return;
  const cols = [C.gold, C.teal], hs = [90, 170];
  for (let j = 1; j < cum.length; j++) {
    const col = cols[(j - 1) % 2], h = hs[(j - 1) % 2];
    jump(A, X(cum[j - 1]) + (j > 1 ? 8 * Math.sign(Q.val(cum[j]) - Q.val(cum[j - 1])) : 0), X(cum[j]), 248, col, h);
    dotAt(A, X(cum[j]), 260, col, 'fade');
  }
  moveRow(A, it, V, it.L);
  A.tx(A.svg, 70, 40, sub === it.L ? 'LCD ' + it.L + ': ticks are 1/' + it.L + 's' : 'LCD ' + it.L, { 'font-size': 16, fill: C.muted, 'text-anchor': 'start', class: 'fade' });
  if (done(V)) {
    dotAt(A, X(it.v), 260, C.green, 'pop');
    exprSVG(A, X(it.v), 385, [{ v: it.v, form: form === 'mixed' ? 'mixed' : 'frac', col: C.green }], 24);
  }
}
const T_ADDF = {
  id: 'addf', code: 'RN2', name: 'Add fractions', sec: 2, q: 'Calculate', kind: 'slots',
  gen: MODEL.genAddF, typeOf: it => it.form || '',
  prompt: it => it.form ? joinTermsHTML(it.terms, it.ops, it.terms.map(() => it.form === 'mixed' ? 'mixed' : 'frac')) : rnHTML(Q.q(it.a, it.b)) + ' ' + it.op + ' ' + par(Q.q(it.c, it.d)),
  slots: valSlot, check: MODEL.checkAddF, answer: it => ({ v: it.v }),
  draw(A, it, V) {
    if (it.form) return drawAddF3(A, it, V);
    const x = Q.q(it.a, it.b), y = Q.q(it.c, it.d), vals = [0, Q.val(x), Q.val(it.v)];
    let lo = Math.floor(Math.min(...vals)), hi = Math.ceil(Math.max(...vals)); if (hi - lo < 2) { lo -= 1; hi += hi - lo < 2 ? 1 : 0; }
    const sub = (hi - lo) * it.L <= 96 ? it.L : 1;
    const X = line(A, lo, hi, sub, 260);
    dotAt(A, X(x), 260, C.blue); rnSVG(A, X(x), 320, x, 'frac', { 'font-size': 22, fill: C.blue });
    if (V.phase === 'ask') return;
    const A1 = it.a * it.L / it.b, C1 = it.c * it.L / it.d, step = it.op === '+' ? C1 : -C1;
    if (it.b !== it.L) {
      A.frac(A.svg, X(x), 372, (A1 < 0 ? '−' : '') + Math.abs(A1), String(it.L), { 'font-size': 20, fill: C.blue, class: 'fade' });
      A.mtx(A.svg, X(x) - 30, 372, '=', { 'font-size': 20, fill: C.blue, class: 'fade' });
    }
    const end = X(it.v);
    jump(A, X(x), end, 248, C.gold, 90);
    A.frac(A.svg, (X(x) + end) / 2, 150, (step < 0 ? '−' : '+') + Math.abs(C1), String(it.L), { 'font-size': 22, fill: C.gold, class: 'fade' });
    A.tx(A.svg, 70, 40, 'LCD ' + it.L + ': ticks are 1/' + it.L + 's', { 'font-size': 16, fill: C.muted, 'text-anchor': 'start', class: 'fade' });
    if (done(V)) { dotAt(A, end, 260, C.green, 'pop'); A.frac(A.svg, end, 66, String(A1 + step).replace('-', '−'), String(it.L), { 'font-size': 26, fill: C.green, class: 'pop' }); }
  }
};

/* RN2 signs with decimals */
function drawSigns3(A, it, V) {
  const forms = it.forms || it.terms.map(() => 'frac');
  const cum = [it.terms[0]];
  for (let i = 1; i < it.terms.length; i++) cum.push(it.ops[i - 1] === '+' ? Q.add(cum[i - 1], it.terms[i]) : Q.sub(cum[i - 1], it.terms[i]));
  const vals = [0].concat(cum.map(Q.val));
  const lo = Math.floor(Math.min(...vals)) - 1, hi = Math.ceil(Math.max(...vals)) + 1;
  const X = line(A, lo, hi, 1, 260, { every: hi - lo > 14 ? 2 : 1 });
  dotAt(A, X(cum[0]), 260, C.blue); exprSVG(A, X(cum[0]), 322, [{ v: it.terms[0], form: forms[0], col: C.blue }], 20);
  if (V.phase === 'ask') return;
  const cols = [C.gold, C.teal], hs = [90, 170];
  for (let j = 1; j < cum.length; j++) {
    const col = cols[(j - 1) % 2], h = hs[(j - 1) % 2];
    jump(A, X(cum[j - 1]) + (j > 1 ? 8 * Math.sign(Q.val(cum[j]) - Q.val(cum[j - 1])) : 0), X(cum[j]), 248, col, h);
    dotAt(A, X(cum[j]), 260, col, 'fade');
  }
  moveRow(A, it, V);
  if (done(V)) { dotAt(A, X(it.v), 260, C.green, 'pop'); exprSVG(A, X(it.v), 385, [{ v: it.v, form: 'dec', col: C.green }], 26); }
}
const T_SIGNS = {
  id: 'signs', code: 'RN2', name: 'Signs', sec: 2, q: 'Calculate', kind: 'slots',
  gen: MODEL.genSigns, typeOf: it => it.form || (it.op + (Q.val(it.b) < 0 ? "neg" : "pos")),
  prompt: it => it.form ? joinTermsHTML(it.terms, it.ops, it.forms) : MODEL.decStr(it.a) + ' ' + it.op + ' ' + (Q.val(it.b) < 0 ? '(' + MODEL.decStr(it.b) + ')' : MODEL.decStr(it.b)),
  slots: valSlot, check: MODEL.checkSigns, answer: it => ({ v: MODEL.decStr(it.v).replace('−', '-') }),
  draw(A, it, V) {
    if (it.form) return drawSigns3(A, it, V);
    const vals = [0, Q.val(it.a), Q.val(it.v)]; let lo = Math.floor(Math.min(...vals)) - 1, hi = Math.ceil(Math.max(...vals)) + 1;
    const X = line(A, lo, hi, 1, 260, { every: hi - lo > 14 ? 2 : 1 });
    dotAt(A, X(it.a), 260, C.blue); A.mtx(A.svg, X(it.a), 312, MODEL.decStr(it.a), { 'font-size': 20, fill: C.blue });
    if (V.phase === 'ask') return;
    const move = it.op === '+' ? it.b : Q.neg(it.b), flip = it.op === '−' && Q.val(it.b) < 0;
    const lab = flip ? '− (' + MODEL.decStr(it.b) + ') → + ' + MODEL.decStr(Q.neg(it.b)) : (Q.val(move) < 0 ? '− ' : '+ ') + MODEL.decStr(absQ(move));
    const g = A.el('g', { class: 'pop' }, A.svg), w = 30 + lab.length * 11;
    A.el('rect', { x: 320 - w / 2, y: 54, width: w, height: 40, rx: 20, fill: '#2a2110', stroke: C.gold, 'stroke-width': 2 }, g);
    A.mtx(g, 320, 75, lab, { 'font-size': 22, fill: C.gold });
    jump(A, X(it.a), X(it.v), 248, C.gold, 100);
    A.el('path', { d: 'M320 96L' + (X(it.a) + X(it.v)) / 2 + ' 196', stroke: C.gold, 'stroke-width': 1.5, 'stroke-dasharray': '4 4', class: 'fade' }, A.svg);
    if (done(V)) { dotAt(A, X(it.v), 260, C.green, 'pop'); A.mtx(A.svg, X(it.v), 340, MODEL.decStr(it.v), { 'font-size': 26, fill: C.green, class: 'pop' }); }
  }
};

/* RN3 multiply: sign rule beside an area model */
function signs(A, x, y, s1, s2, show) {
  const S = s => s < 0 ? '(−)' : '(+)';
  A.mtx(A.svg, x, y, S(s1) + ' · ' + S(s2) + ' = ' + (show ? S(s1 * s2) : '?'), { 'font-size': 26, fill: show ? (s1 * s2 < 0 ? C.red : C.green) : C.muted });
}
const mixOrFracHTML = t => Math.abs(t.n) > t.d ? mixedHTML(t) : rnHTML(t, 'frac');
const mixForm = t => Math.abs(t.n) > t.d ? 'mixed' : 'frac';
function tokRow(A, cx, y, toks, fs) {
  const g = A.el('g', {}, A.svg); let x = 0; const items = [];
  toks.forEach((t, i) => { const s = typeof t === 'string' ? t : t.s, col = typeof t === 'string' ? C.text : (t.col || C.text); const e = A.mtx(g, 0, y, s, { 'font-size': fs, fill: col, 'text-anchor': 'start' }); const w = e.getComputedTextLength ? e.getComputedTextLength() : s.length * fs * .55; items.push({ e, x, w, t }); x += w + (i < toks.length - 1 ? fs * .22 : 0); });
  const off = cx - x / 2;
  items.forEach(it => it.e.setAttribute('x', off + it.x));
  return items.map(it => ({ x1: off + it.x, x2: off + it.x + it.w, y1: y - fs * .6, y2: y + fs * .6, t: it.t }));
}
function factorFrac(A, cx, cy, neg, top, bot, fs) {
  const T = tokRow(A, cx, cy - fs * .8, top, fs), B = tokRow(A, cx, cy + fs * .8, bot, fs);
  const w = Math.max(T[T.length - 1].x2 - T[0].x1, B[B.length - 1].x2 - B[0].x1) + 14;
  A.el('line', { x1: cx - w / 2, x2: cx + w / 2, y1: cy, y2: cy, stroke: C.text, 'stroke-width': 2 }, A.svg);
  if (neg) A.mtx(A.svg, cx - w / 2 - fs * .38, cy, '−', { 'font-size': fs, fill: C.text });
  return T.concat(B);
}
function strike(A, rows, key) { rows.forEach(r => { if (typeof r.t === 'object' && r.t.g === key) A.el('line', { x1: r.x1, x2: r.x2, y1: (r.y1 + r.y2) / 2, y2: (r.y1 + r.y2) / 2, stroke: r.t.col, 'stroke-width': 3, class: 'fade' }, A.svg); }); }
// '= product = answer' in green (the product is left out when it is already the answer).
function answerRow(A, y, nn, dd, v) {
  const p = [{ s: '=', col: C.green }];
  if (nn !== v.n || dd !== v.d) p.push({ nn, dd, col: C.green }, { s: '=', col: C.green });
  p.push({ v, col: C.green });
  exprSVG(A, 320, y, p, 30);
}
function drawMulCancel(A, it, V) {
  if (V.phase === 'ask') {
    exprSVG(A, 320, 140, [{ v: it.x, form: 'frac', col: C.blue }, { s: '·' }, { v: it.y, form: 'frac', col: C.gold }], 46);
    return;
  }
  const [[n1, g1], [d1, g2]] = it.fx, [[n2, g2b], [d2, g1b]] = it.fy;
  const sx = it.x.n < 0 ? -1 : 1, sy = it.y.n < 0 ? -1 : 1;
  const nn = sx * sy * n1 * n2, dd = d1 * d2;
  if (done(V)) answerRow(A, 290, nn, dd, it.v);
  const top1 = [{ s: String(n1) }, { s: '·' }, { s: String(g1), col: C.gold, g: 'g1' }];
  const bot1 = [{ s: String(d1) }, { s: '·' }, { s: String(g2), col: C.teal, g: 'g2' }];
  const top2 = [{ s: String(n2) }, { s: '·' }, { s: String(g2b), col: C.teal, g: 'g2' }];
  const bot2 = [{ s: String(d2) }, { s: '·' }, { s: String(g1b), col: C.gold, g: 'g1' }];
  const rows = factorFrac(A, 180, 140, sx < 0, top1, bot1, 30).concat(factorFrac(A, 460, 140, sy < 0, top2, bot2, 30));
  A.mtx(A.svg, 320, 140, '·', { 'font-size': 46 });
  strike(A, rows, 'g1'); strike(A, rows, 'g2');
}
function drawMulRows(A, it, V) {
  if (it.form === 'three') {
    exprSVG(A, 320, 100, [{ v: it.x, form: 'frac', col: C.blue }, { s: '·' }, { v: it.y, form: 'frac', col: C.gold }, { s: '·' }, { v: it.z, form: 'frac', col: C.teal }], 38);
    if (V.phase === 'ask') return;
    const neg = [it.x, it.y, it.z].filter(t => t.n < 0).length % 2 === 1, nn = it.x.n * it.y.n * it.z.n, dd = it.x.d * it.y.d * it.z.d;
    prodRow(A, 320, 210, [it.x, it.y, it.z].map(t => String(Math.abs(t.n))), [it.x, it.y, it.z].map(t => String(t.d)), neg, 30);
    if (done(V)) answerRow(A, 292, nn, dd, it.v);
    return;
  }
  exprSVG(A, 320, 100, [{ v: it.x, form: mixForm(it.x), col: C.blue }, { s: '·' }, { v: it.y, form: mixForm(it.y), col: C.gold }], 40);
  if (V.phase === 'ask') return;
  exprSVG(A, 320, 180, [{ v: it.x, form: 'frac', col: C.blue }, { s: '·' }, { v: it.y, form: 'frac', col: C.gold }], 34);
  const neg = (it.x.n < 0) !== (it.y.n < 0), nn = it.x.n * it.y.n, dd = it.x.d * it.y.d;
  prodRow(A, 320, 265, [String(Math.abs(it.x.n)), String(Math.abs(it.y.n))], [String(it.x.d), String(it.y.d)], neg, 28);
  if (done(V)) answerRow(A, 347, nn, dd, it.v);
}
const T_MUL = {
  id: 'mul', code: 'RN3', name: 'Multiply', sec: 3, q: 'Calculate', kind: 'slots',
  gen: MODEL.genMul, typeOf: it => it.form || (Math.sign(it.x.n) * Math.sign(it.y.n) < 0 ? "neg" : "pos"),
  prompt: it => it.form === 'three' ? joinTermsHTML([it.x, it.y, it.z], ['·', '·'], ['frac', 'frac', 'frac']) : it.form === 'mixed' ? mixOrFracHTML(it.x) + ' · ' + (Q.val(it.y) < 0 ? '(' + mixOrFracHTML(it.y) + ')' : mixOrFracHTML(it.y)) : rnHTML(it.x) + ' · ' + par(it.y),
  slots: valSlot, check: MODEL.checkMul, answer: it => ({ v: it.v }),
  draw(A, it, V) {
    if (it.form === 'cancel') return drawMulCancel(A, it, V);
    if (it.form) return drawMulRows(A, it, V);
    const x0 = 320, y0 = 80, S = 260, cx = Math.abs(it.x.n), dx = it.x.d, cy = Math.abs(it.y.n), dy = it.y.d, hint = V.phase !== 'ask';
    signs(A, 160, 210, Math.sign(it.x.n), Math.sign(it.y.n), hint);
    A.el('rect', { x: x0, y: y0, width: S, height: S, fill: 'none', stroke: C.text, 'stroke-width': 2 }, A.svg);
    for (let i = 1; i < dx; i++) A.el('line', { x1: x0 + i * S / dx, x2: x0 + i * S / dx, y1: y0, y2: y0 + S, stroke: C.grid2, 'stroke-width': 1 }, A.svg);
    for (let j = 1; j < dy; j++) A.el('line', { x1: x0, x2: x0 + S, y1: y0 + j * S / dy, y2: y0 + j * S / dy, stroke: C.grid2, 'stroke-width': 1 }, A.svg);
    A.frac(A.svg, x0 + cx * S / dx / 2, y0 - 30, String(cx), String(dx), { 'font-size': 20, fill: C.blue });
    A.frac(A.svg, x0 - 28, y0 + cy * S / dy / 2, String(cy), String(dy), { 'font-size': 20, fill: C.gold });
    if (!hint) return;
    A.el('rect', { x: x0, y: y0, width: cx * S / dx, height: S, fill: C.blue, 'fill-opacity': .18, class: 'fade' }, A.svg);
    A.el('rect', { x: x0, y: y0, width: S, height: cy * S / dy, fill: C.gold, 'fill-opacity': .18, class: 'fade' }, A.svg);
    A.el('rect', { x: x0, y: y0, width: cx * S / dx, height: cy * S / dy, fill: C.green, 'fill-opacity': .45, stroke: C.green, 'stroke-width': 2, class: 'fade' }, A.svg);
    if (done(V)) { A.frac(A.svg, 160, 300, String(cx * cy), String(dx * dy), { 'font-size': 28, fill: C.green, class: 'pop' }); A.mtx(A.svg, 160, 360, '= ' + Q.str(it.v), { 'font-size': 26, fill: C.green, class: 'fade' }); }
  }
};

/* RN4 divide: flip the second, and how many pieces fit */
function drawDivCancel(A, it, V) {
  if (V.phase === 'ask') {
    exprSVG(A, 320, 140, [{ v: it.x, form: 'frac', col: C.blue }, { s: '÷' }, { v: it.y, form: 'frac', col: C.gold }], 46);
    return;
  }
  const [[n1, g1], [d1, g2]] = it.fx, [[n2, g1b], [d2, g2b]] = it.fy;
  const sx = it.x.n < 0 ? -1 : 1, sy = it.y.n < 0 ? -1 : 1;
  const nn = sx * sy * n1 * d2, dd = d1 * n2;
  if (done(V)) answerRow(A, 290, nn, dd, it.v);
  const top1 = [{ s: String(n1) }, { s: '·' }, { s: String(g1), col: C.gold, g: 'g1' }];
  const bot1 = [{ s: String(d1) }, { s: '·' }, { s: String(g2), col: C.teal, g: 'g2' }];
  const top2 = [{ s: String(d2) }, { s: '·' }, { s: String(g2b), col: C.teal, g: 'g2' }];
  const bot2 = [{ s: String(n2) }, { s: '·' }, { s: String(g1b), col: C.gold, g: 'g1' }];
  const rows = factorFrac(A, 180, 150, sx < 0, top1, bot1, 30).concat(factorFrac(A, 460, 150, sy < 0, top2, bot2, 30));
  A.mtx(A.svg, 320, 150, '·', { 'font-size': 46 });
  strike(A, rows, 'g1'); strike(A, rows, 'g2');
  A.tx(A.svg, 460, 92, 'flip', { 'font-size': 16, fill: C.gold, class: 'fade' });
}
function drawDivRows(A, it, V) {
  if (it.form === 'two') {
    exprSVG(A, 320, 90, [{ v: it.x, form: 'frac', col: C.blue }, { s: '÷' }, { v: it.y, form: 'frac', col: C.gold }, { s: '·' }, { v: it.z, form: 'frac', col: C.teal }], 38);
    if (V.phase === 'ask') return;
    const row = exprSVG(A, 320, 190, [{ v: it.x, form: 'frac', col: C.blue }, { s: '·' }, { v: Q.div(1, it.y), form: 'frac', col: C.gold }, { s: '·' }, { v: it.z, form: 'frac', col: C.teal }], 34);
    A.tx(A.svg, row.centers[2], 190 - 34 * 1.5, 'flip', { 'font-size': 16, fill: C.gold, class: 'fade' });
    const nn = (it.y.n < 0 ? -1 : 1) * it.x.n * it.y.d * it.z.n, dd = it.x.d * Math.abs(it.y.n) * it.z.d;
    prodRow(A, 320, 285, [String(Math.abs(it.x.n)), String(it.y.d), String(Math.abs(it.z.n))], [String(it.x.d), String(Math.abs(it.y.n)), String(it.z.d)], nn < 0, 28);
    if (done(V)) answerRow(A, 367, nn, dd, it.v);
    return;
  }
  exprSVG(A, 320, 90, [{ v: it.x, form: mixForm(it.x), col: C.blue }, { s: '÷' }, { v: it.y, form: mixForm(it.y), col: C.gold }], 40);
  if (V.phase === 'ask') return;
  const row = exprSVG(A, 320, 190, [{ v: it.x, form: 'frac', col: C.blue }, { s: '·' }, { v: Q.div(1, it.y), form: 'frac', col: C.gold }], 34);
  A.tx(A.svg, row.centers[2], 190 - 34 * 1.5, 'flip', { 'font-size': 16, fill: C.gold, class: 'fade' });
  const nn = (it.y.n < 0 ? -1 : 1) * it.x.n * it.y.d, dd = it.x.d * Math.abs(it.y.n);
  prodRow(A, 320, 280, [String(Math.abs(it.x.n)), String(it.y.d)], [String(it.x.d), String(Math.abs(it.y.n))], nn < 0, 28);
  if (done(V)) answerRow(A, 362, nn, dd, it.v);
}
const T_DIV = {
  id: 'div', code: 'RN4', name: 'Divide', sec: 4, q: 'Calculate', kind: 'slots',
  gen: MODEL.genDiv, typeOf: it => it.form || (Math.sign(it.x.n) * Math.sign(it.y.n) < 0 ? "neg" : "pos"),
  prompt: it => it.form === 'two' ? joinTermsHTML([it.x, it.y, it.z], ['÷', '·'], ['frac', 'frac', 'frac']) : it.form === 'mixed' ? mixOrFracHTML(it.x) + ' ÷ ' + (Q.val(it.y) < 0 ? '(' + mixOrFracHTML(it.y) + ')' : mixOrFracHTML(it.y)) : rnHTML(it.x) + ' ÷ ' + par(it.y),
  slots: valSlot, check: MODEL.checkDiv, answer: it => ({ v: it.v }),
  draw(A, it, V) {
    if (it.form === 'cancel') return drawDivCancel(A, it, V);
    if (it.form) return drawDivRows(A, it, V);
    rnSVG(A, 150, 80, it.x, 'frac', { 'font-size': 34 }); A.mtx(A.svg, 220, 80, '÷', { 'font-size': 34 }); rnSVG(A, 290, 80, it.y, 'frac', { 'font-size': 34, fill: C.gold });
    if (V.phase === 'ask') return;
    const r = Q.div(1, it.y);
    A.mtx(A.svg, 360, 80, '→', { 'font-size': 32, fill: C.muted, class: 'fade' });
    rnSVG(A, 430, 80, it.x, 'frac', { 'font-size': 34, class: 'fade' }); A.mtx(A.svg, 494, 80, '·', { 'font-size': 34, fill: C.gold, class: 'fade' });
    rnSVG(A, 560, 80, r, 'frac', { 'font-size': 34, fill: C.gold, class: 'pop' });
    A.el('path', { d: 'M300 120Q430 170 556 122', stroke: C.gold, 'stroke-width': 2, fill: 'none', 'stroke-dasharray': '5 5', 'marker-end': 'url(#aG)', class: 'fade' }, A.svg);
    A.tx(A.svg, 430, 166, 'flip', { 'font-size': 16, fill: C.gold, class: 'fade' });
    // measuring bar: how many |y| fit in |x|
    const ax = Q.val(absQ(it.x)), ay = Q.val(absQ(it.y)), s = 480 / Math.max(ax, ay * Math.ceil(ax / ay)), y0 = 250;
    A.el('rect', { x: 80, y: y0, width: ax * s, height: 34, rx: 6, fill: C.blue, 'fill-opacity': .25, stroke: C.blue, 'stroke-width': 2 }, A.svg);
    const k = Math.ceil(ax / ay - 1e-9);
    A.mtx(A.svg, 66, y0 + 17, Q.str(absQ(it.x)), { 'font-size': 20, fill: C.blue, 'text-anchor': 'end' });
    A.mtx(A.svg, 66, y0 + 58, Q.str(absQ(it.y)), { 'font-size': 20, fill: C.gold, 'text-anchor': 'end' });
    for (let i = 0; i < k; i++) {
      const g = A.el('g', { class: 'pop', style: 'animation-delay:' + i * 120 + 'ms' }, A.svg), fit = Math.min(ay, ax - i * ay);
      A.el('rect', { x: 80 + i * ay * s, y: y0 + 44, width: ay * s - 3, height: 28, rx: 6, fill: 'none', stroke: C.gold, 'stroke-width': 2, 'stroke-dasharray': fit < ay - 1e-9 ? '5 4' : null }, g);
      A.el('rect', { x: 80 + i * ay * s, y: y0 + 44, width: Math.max(0, fit * s - 3), height: 28, rx: 6, fill: C.gold, 'fill-opacity': .35 }, g);
    }
    if (done(V)) A.mtx(A.svg, 320, 372, Q.str(absQ(it.x)) + ' holds ' + Q.str(absQ(it.v)) + ' of ' + Q.str(absQ(it.y)) + '  →  ' + Q.str(it.v), { 'font-size': 24, fill: C.green, class: 'fade' });
  }
};

/* RN4 bigger or smaller? */
function drawBig3(A, it, V) {
  const v1 = it.op === '÷' ? Q.div(it.n, it.f) : Q.mul(it.n, it.f);
  const vmax = Math.max(it.n, Q.val(v1), Q.val(it.v)), s = 480 / vmax;
  const bar = (y, len, col, lab, cls) => {
    A.el('rect', { x: 80, y, width: len * s, height: 40, rx: 6, fill: col, 'fill-opacity': .22, stroke: col, 'stroke-width': 2, class: cls || null }, A.svg);
    for (let i = 1; i < len; i++) if (i * s < len * s - 2) A.el('line', { x1: 80 + i * s, x2: 80 + i * s, y1: y, y2: y + 40, stroke: col, 'stroke-opacity': .5 }, A.svg);
    A.mtx(A.svg, 70, y + 20, lab, { 'font-size': 24, fill: col, 'text-anchor': 'end' });
  };
  bar(110, it.n, C.blue, String(it.n));
  A.el('line', { x1: 80 + it.n * s, x2: 80 + it.n * s, y1: 88, y2: 334, stroke: C.blue, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, A.svg);
  if (V.phase === 'ask') return;
  bar(190, Q.val(v1), C.gold, Q.str(v1), 'fade');
  bar(270, Q.val(it.v), C.teal, Q.str(it.v), 'fade');
  if (done(V)) A.el('rect', { x: 80, y: 270, width: Q.val(it.v) * s, height: 40, rx: 6, fill: 'none', stroke: C.green, 'stroke-width': 3, class: 'pop' }, A.svg);
  exprSVG(A, 320, 360, [{ v: Q.q(it.n), form: 'dec', col: C.muted }, { s: it.op, col: C.muted }, { v: it.f, form: 'frac', col: C.muted }, { s: it.op2, col: C.muted }, { v: it.g, form: 'frac', col: C.muted }, { s: '=', col: C.muted }, { v: it.v, form: 'dec', col: C.muted }], 22);
}
const T_BIG = {
  id: 'big', code: 'RN4', name: 'Bigger?', sec: 4, q: it => 'Bigger or smaller than ' + it.n + '?', kind: 'choice',
  gen: MODEL.genBig, typeOf: it => it.form || (it.op + (Q.val(it.f) < 1 ? "<1" : ">1")),
  prompt: it => it.form ? it.n + ' ' + it.op + ' ' + rnHTML(it.f) + ' ' + it.op2 + ' ' + rnHTML(it.g) : it.n + ' ' + it.op + ' ' + rnHTML(it.f),
  choices: () => [{ v: 'bigger', label: 'Bigger' }, { v: 'smaller', label: 'Smaller' }],
  check: MODEL.checkBig, answer: it => ({ v: it.ans }),
  draw(A, it, V) {
    if (it.form) return drawBig3(A, it, V);
    const vmax = Math.max(it.n, Q.val(it.v)), s = 480 / vmax, bar = (y, len, col, lab, cls) => {
      A.el('rect', { x: 80, y, width: len * s, height: 40, rx: 6, fill: col, 'fill-opacity': .22, stroke: col, 'stroke-width': 2, class: cls || null }, A.svg);
      for (let i = 1; i < len; i++) if (i * s < len * s - 2) A.el('line', { x1: 80 + i * s, x2: 80 + i * s, y1: y, y2: y + 40, stroke: col, 'stroke-opacity': .5 }, A.svg);
      A.mtx(A.svg, 70, y + 20, lab, { 'font-size': 24, fill: col, 'text-anchor': 'end' });
    };
    bar(140, it.n, C.blue, String(it.n));
    if (V.phase === 'ask') return;
    bar(240, Q.val(it.v), C.green, Q.str(it.v), 'fade');
    A.el('line', { x1: 80 + it.n * s, x2: 80 + it.n * s, y1: 120, y2: 300, stroke: C.blue, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, A.svg);
    A.mtx(A.svg, 320, 352, it.n + ' ' + it.op + ' ' + Q.str(it.f) + ' = ' + Q.str(it.v), { 'font-size': 26, fill: C.green, class: 'fade' });
  }
};

/* RN5 order of operations: which step first? */
const tokS = (ts, i) => {
  const t = ts[i];
  if (t.t === '(') return '(';
  if (t.t === ')') return ')';
  if (t.t === '^') return '²';
  if (t.t === 'op') return t.o;
  const v = t.v, s = Q.str(v), nextPow = ts[i + 1] && ts[i + 1].t === '^', prevLP = i > 0 && ts[i - 1].t === '(';
  const need = v.d > 1 || nextPow || (Q.val(v) < 0 && i > 0 && !prevLP);
  return ts.length > 1 && need ? '(' + s + ')' : s;
};
function closeBracket(ts, o) { let d = 0; for (let k = o; k < ts.length; k++) { if (ts[k].t === '(') d++; else if (ts[k].t === ')') { d--; if (!d) return k; } } return ts.length - 1; }
function openBracket(ts, c) { let d = 0; for (let k = c; k >= 0; k--) { if (ts[k].t === ')') d++; else if (ts[k].t === '(') { d--; if (!d) return k; } } return 0; }
// First and last token of the operand starting at i / ending at j.
function sideEnd(ts, i) { if (ts[i].t === '(') { const c = closeBracket(ts, i); return ts[c + 1] && ts[c + 1].t === '^' ? c + 1 : c; } return ts[i + 1] && ts[i + 1].t === '^' ? i + 1 : i; }
function sideStart(ts, j) { if (ts[j].t === '^') return sideStart(ts, j - 1); if (ts[j].t === ')') return openBracket(ts, j); return j; }
function innerText(ts, from, to) { const a = []; for (let k = from; k <= to; k++) a.push(ts[k].t === 'op' ? ts[k].o : tokS(ts, k)); return a.join(' '); }
function sideText(ts, from, to) {
  if (ts[from].t === '(') { const c = closeBracket(ts, from), s = '(' + innerText(ts, from + 1, c - 1) + ')'; return ts[c + 1] && ts[c + 1].t === '^' ? s + '²' : s; }
  if (from !== to && ts[to].t === '^') return tokS(ts, from) + '²';
  return tokS(ts, from);
}
// The base of a power, without the exponent.
function baseText(ts, from) {
  if (ts[from].t === '(') { const c = closeBracket(ts, from); return '(' + innerText(ts, from + 1, c - 1) + ')'; }
  return tokS(ts, from);
}
// One label for every level: the operation with what is on each side.
const optLabel = (ts, i) => {
  const t = ts[i];
  if (t.t === '^') return baseText(ts, sideStart(ts, i - 1)) + '²';
  return sideText(ts, sideStart(ts, i - 1), i - 1) + ' ' + t.o + ' ' + sideText(ts, i + 1, sideEnd(ts, i + 1));
};
function exprRow(A, ts, y, fs, hiFrom, hiTo, col, cls) {
  const g = A.el('g', { class: cls || null }, A.svg), parts = []; let x = 0;
  ts.forEach((t, i) => { const s = tokS(ts, i), e = A.mtx(g, 0, y, s, { 'font-size': t.t === '^' ? fs * .7 : fs, 'text-anchor': 'start', dy: t.t === '^' ? -fs * .35 : null }); const w = e.getComputedTextLength ? e.getComputedTextLength() : s.length * fs * .5; parts.push({ e, x, w }); x += w + (t.t === '(' || (ts[i + 1] && (ts[i + 1].t === ')' || ts[i + 1].t === '^')) ? 3 : fs * .3); });
  const total = x, off = 320 - total / 2;
  parts.forEach((p, i) => { p.e.setAttribute('x', off + p.x); if (ts[i].t === 'op') p.e.setAttribute('x', off + p.x); });
  if (hiFrom != null) {
    const a = parts[hiFrom], b = parts[hiTo];
    const r = A.el('rect', { x: off + a.x - 6, y: y - fs * .7, width: b.x + b.w - a.x + 12, height: fs * 1.4, rx: 8, fill: col, 'fill-opacity': .15, stroke: col, 'stroke-width': 2 }, g);
    g.insertBefore(r, g.firstChild);
  }
  if (total > 600) { const r = 600 / total; g.setAttribute('transform', 'translate(' + (320 * (1 - r)) + ',' + (y * (1 - r)) + ') scale(' + r + ')'); }
  return g;
}
const T_ORDER = {
  id: 'order', code: 'RN5', name: 'First step', sec: 5, q: 'Which step first?', kind: 'choice',
  gen: MODEL.genOrder, typeOf: it => it.form || it.ts.map(t => t.t === "op" ? t.o : t.t).join(""),
  choices: it => it.opts.map(i => { const l = optLabel(it.ts, i); return { v: String(i), label: '<span class="math">' + l + '</span>', aria: l }; }),
  check: MODEL.checkOrder, answer: it => ({ v: it.ans }),
  draw(A, it, V) {
    const n = it.steps.length, gap = Math.min(66, 300 / Math.max(1, n - 1));
    if (V.phase === 'ask') { exprRow(A, it.ts, 120, 44); return; }
    const pick = V.resp.v != null ? +V.resp.v : null;
    it.steps.forEach((ts, k) => {
      if (k === n - 1) { exprRow(A, ts, 60 + k * gap, 34, 0, 0, C.green, 'fade'); return; }
      const i = MODEL.firstOp(ts), from = ts[i].t === '^' ? i - 1 : i - 1, to = ts[i].t === '^' ? i : i + 1;
      exprRow(A, ts, 60 + k * gap, k ? 30 : 36, from, to, C.yellow, k ? 'fade' : null);
    });
    if (pick != null && String(pick) !== it.ans) {
      const from = sideStart(it.ts, pick - 1), to = it.ts[pick].t === '^' ? pick : sideEnd(it.ts, pick + 1);
      const g = exprRow(A, it.ts, 60, 36, from, to, C.red);
      g.querySelectorAll('text').forEach(t => t.setAttribute('opacity', 0));
    }
  }
};

const PAGE = {
  key: 'math9-rational-numbers-trainer-v1', course: 'Math 9 · Number', title: 'Rational Numbers',
  levels: 3,
  notes: '../notes/rational-numbers/math9-rational-numbers-notes-answers-v1.html',
  tabs: [T_CMP, T_ADDF, T_SIGNS, T_MUL, T_DIV, T_BIG, T_ORDER]
};
DRILL.boot(PAGE);
