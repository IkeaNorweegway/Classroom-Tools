
/* ===================== PAGE: pictures and tabs ===================== */
const { C } = DRILL;
const done = V => V.phase === 'right' || V.phase === 'show';
const A1 = MODEL.ans1, F = MODEL.fmt;
const { S, PW, NUM } = ROWS;
// The answer boxes: a number, a number before π, or a ± (number)π. π stays in the answer: no calculator.
const valSlot = it => { const k = MODEL.keys(it); return k.length === 2 ? ['=', { k: 'a', label: 'number', wide: true }, it.sg < 0 ? '−' : '+', { k: 'p', label: 'times π' }, 'π'] : k[0] === 'p' ? ['=', { k: 'p', label: 'times π', wide: true }, 'π'] : ['=', { k: 'a', label: 'answer', wide: true }]; };
const ansOf = it => { const o = {}; MODEL.keys(it).forEach(k => { o[k] = F(it[k]); }); return o; };
// exact text of a + p·π, such as 48 + 8π or (32/3)π
const piT = p => (/\//.test(F(p)) ? '(' + F(p) + ')' : p === 1 ? '' : F(p)) + 'π';
const ex = it => it.p === 0 ? F(it.a) : it.a === 0 ? piT(it.p) : F(it.a) + (it.sg < 0 ? ' − ' : ' + ') + piT(it.p);
const poly = (A, pts, a) => A.el('polygon', Object.assign({ points: pts.map(p => p.join(',')).join(' '), 'stroke-linejoin': 'round' }, a), A.svg);
const lab = (A, x, y, s, col, a) => A.mtx(A.svg, x, y, s, Object.assign({ 'font-size': 20, fill: col || C.text }, a || {}));

/* ---------- 3D drawings (oblique) ---------- */
function oblique(x0, y0, s) { return (x, y, z) => [x0 + (x + z * .5) * s, y0 - (y + z * .36) * s]; }
function drawBox(A, it, o) {
  o = o || {}; const { l: L, w: W, h: H } = it, s = o.s || Math.min(320 / (L + W * .5), 260 / (H + W * .36)), P = oblique(o.x0 || 320 - (L + W * .5) * s / 2, o.y0 || 210 + (H + W * .36) * s / 2, s);
  const col = o.col || C.blue, fo = o.fill || .12;
  if (o.base) poly(A, [P(0, 0, 0), P(L, 0, 0), P(L, 0, W), P(0, 0, W)], { fill: C.gold, 'fill-opacity': .45, stroke: C.gold, 'stroke-width': 2 });
  poly(A, [P(0, 0, 0), P(L, 0, 0), P(L, H, 0), P(0, H, 0)], { fill: col, 'fill-opacity': fo, stroke: col, 'stroke-width': 2.5 });
  poly(A, [P(0, H, 0), P(L, H, 0), P(L, H, W), P(0, H, W)], { fill: col, 'fill-opacity': fo * 1.6, stroke: col, 'stroke-width': 2.5 });
  poly(A, [P(L, 0, 0), P(L, 0, W), P(L, H, W), P(L, H, 0)], { fill: col, 'fill-opacity': fo * .7, stroke: col, 'stroke-width': 2.5 });
  if (o.labels !== false) {
    const a = P(L / 2, 0, 0), b = P(L, 0, W / 2), c = P(0, H / 2, 0);
    const say = (v, d) => v != null ? v : d;
    lab(A, a[0], a[1] + 20, say(o.lL, 'l = ' + L)); lab(A, b[0] + 12, b[1] + 8, say(o.lW, 'w = ' + W), null, { 'text-anchor': 'start' }); lab(A, c[0] - 12, c[1], say(o.lH, 'h = ' + H), null, { 'text-anchor': 'end' });
  }
  return P;
}
function drawCyl(A, r, h, o) {
  o = o || {}; const s = Math.min(150 / r, 270 / (h + r * .7)), cx = o.cx || 300, yb = 210 + (h * s) / 2 + 10, yt = yb - h * s, rx = r * s, ry = r * s * .32;
  if (o.base) A.el('ellipse', { cx, cy: yb, rx, ry, fill: C.gold, 'fill-opacity': .45, stroke: C.gold, 'stroke-width': 2 }, A.svg);
  A.el('path', { d: 'M' + (cx - rx) + ' ' + yt + 'V' + yb + 'A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + yb + 'V' + yt, fill: C.blue, 'fill-opacity': .12, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
  A.el('path', { d: 'M' + (cx - rx) + ' ' + yb + 'A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + yb, fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, A.svg);
  A.el('ellipse', { cx, cy: yt, rx, ry, fill: C.blue, 'fill-opacity': .2, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
  if (o.labels !== false) {
    if (o.useD) { A.el('line', { x1: cx - rx, x2: cx + rx, y1: yt, y2: yt, stroke: C.gold, 'stroke-width': 2.5 }, A.svg); lab(A, cx, yt - 16, 'd = ' + 2 * r, C.gold); }
    else { A.el('line', { x1: cx, x2: cx + rx, y1: yt, y2: yt, stroke: C.gold, 'stroke-width': 2.5 }, A.svg); lab(A, cx + rx / 2, yt - 16, 'r = ' + r, C.gold); }
    lab(A, cx + rx + 14, (yt + yb) / 2, 'h = ' + h, null, { 'text-anchor': 'start' });
  }
  return { cx, yb, yt, rx, ry, s };
}
function drawTri(A, it, o) {
  o = o || {}; const { ta: a, tb: b, L } = it, s = Math.min((o.mw || 330) / (a + L * .5), 270 / (b + L * .36)), P = oblique((o.cx || 300) - (a + L * .5) * s / 2, 215 + (b + L * .36) * s / 2, s);
  poly(A, [P(0, 0, 0), P(a, 0, 0), P(0, b, 0)], { fill: o.base ? C.gold : C.blue, 'fill-opacity': o.base ? .45 : .2, stroke: o.base ? C.gold : C.blue, 'stroke-width': 2.5 });
  poly(A, [P(a, 0, 0), P(a, 0, L), P(0, b, L), P(0, b, 0)], { fill: C.blue, 'fill-opacity': .12, stroke: C.blue, 'stroke-width': 2.5 });
  poly(A, [P(0, b, 0), P(0, b, L), P(0, 0, L), P(0, 0, 0)], { fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' });
  const pa = P(a / 2, 0, 0), pb = P(0, b / 2, 0), pc = P(a / 2, b / 2, 0), pl = P(a, 0, L / 2);
  lab(A, pa[0], pa[1] + 20, String(a)); lab(A, pb[0] - 14, pb[1], String(b), null, { 'text-anchor': 'end' }); lab(A, pc[0] + 6, pc[1] - 10, o.hideC ? '?' : String(it.c), o.hideC ? C.yellow : C.muted); lab(A, pl[0] + 14, pl[1] + 6, 'L = ' + L, null, { 'text-anchor': 'start' });
}
function drawSolid(A, it, o) { if (it.shape === 'box') drawBox(A, it, o); else if (it.shape === 'cyl') drawCyl(A, it.r, it.h, Object.assign({ useD: it.useD }, o)); else drawTri(A, it, o); }

/* ---------- nets for surface area ---------- */
function faceRect(A, x, y, w, h, val, V, col) {
  A.el('rect', { x, y, width: w, height: h, fill: col || C.blue, 'fill-opacity': .14, stroke: col || C.blue, 'stroke-width': 2, class: 'fade' }, A.svg);
  lab(A, x + w / 2, y + h / 2, done(V) ? (typeof val === 'string' ? val : A1(val)) : '?', done(V) ? C.green : C.muted, { 'font-size': Math.max(13, Math.min(20, w / 4, h / 2)) });
}
function net(A, it, V) {
  if (it.shape === 'box') {
    const { l: L, w: W, h: H } = it, s = Math.min(560 / (2 * L + 2 * W), 360 / (H + 2 * W)), x0 = 320 - (L + W) * s, y0 = 210 - (H / 2 + W) * s;
    const xs = [x0, x0 + W * s, x0 + (W + L) * s, x0 + (2 * W + L) * s], ws = [W, L, W, L];
    xs.forEach((x, i) => faceRect(A, x, y0 + W * s, ws[i] * s, H * s, ws[i] * H, V));
    faceRect(A, xs[1], y0, L * s, W * s, L * W, V, C.teal); faceRect(A, xs[1], y0 + (W + H) * s, L * s, W * s, L * W, V, C.teal);
  } else if (it.shape === 'cyl') {
    const r = it.r, h = it.h, C2 = 2 * Math.PI * r, s = Math.min(480 / C2, 330 / (h + 4 * r)), x0 = 320 - C2 * s / 2, y0 = 210 - (h / 2) * s;
    faceRect(A, x0, y0, C2 * s, h * s, piT(2 * r * h), V);
    [y0 - r * s, y0 + h * s + r * s].forEach(cy => { A.el('circle', { cx: 320, cy, r: r * s, fill: C.teal, 'fill-opacity': .14, stroke: C.teal, 'stroke-width': 2, class: 'fade' }, A.svg); lab(A, 320, cy, done(V) ? piT(r * r) : '?', done(V) ? C.green : C.muted, { 'font-size': 16 }); });
    lab(A, 320, y0 + h * s / 2 + 24, '2πr · h', C.muted, { "font-size": 15 });
  } else {
    const { ta: a, tb: b, c, L } = it, s = Math.min(380 / (a + b + c), 300 / (L + Math.max(a, b))), x0 = 300 - (a + b + c) * s / 2, y0 = 230 - L * s / 2;
    let x = x0; [a, b, c].forEach(w => { faceRect(A, x, y0, w * s, L * s, w * L, V); x += w * s; });
    poly(A, [[x0, y0], [x0 + a * s, y0], [x0, y0 - b * s]], { fill: C.teal, 'fill-opacity': .14, stroke: C.teal, 'stroke-width': 2, class: 'fade' });
    poly(A, [[x0, y0 + L * s], [x0 + a * s, y0 + L * s], [x0, y0 + L * s + b * s]], { fill: C.teal, 'fill-opacity': .14, stroke: C.teal, 'stroke-width': 2, class: 'fade' });
    lab(A, x0 + a * s / 3, y0 - b * s / 3, done(V) ? A1(a * b / 2) : '?', done(V) ? C.green : C.muted, { 'font-size': 14 });
    lab(A, x0 + a * s / 3, y0 + L * s + b * s / 3, done(V) ? A1(a * b / 2) : '?', done(V) ? C.green : C.muted, { 'font-size': 14 });
  }
  if (done(V)) lab(A, 30, 34, "SA = " + ex(it), C.green, { "font-size": 24, "text-anchor": "start", class: "fade" });
}
const solidQ = it => ({ box: 'rectangular prism', cyl: 'cylinder', tri: 'triangular prism' })[it.shape];

/* ---------- Level 3: the picture on the left, the lines of working on the right ---------- */
const eq = (L, R) => ({ L, R });
const sq = b => PW(b, 2);
const piP = k => S(k === 1 ? 'π' : k + 'π');                  // a whole number times π, as one part
const exParts = it => it.p === 0 ? [NUM(it.a)] : it.a === 0 ? [piP(it.p)] : [NUM(it.a), S(it.sg < 0 ? '−' : '+'), piP(it.p)];
const dot = (...ns) => { const o = []; ns.forEach((n, i) => { if (i) o.push(S('·')); o.push(typeof n === 'number' ? NUM(n) : n); }); return o; };
const br = parts => [{ open: true }].concat(parts, [{ close: true }]);
function work(A, rows, V) {
  const n = rows.length, gap = n >= 4 ? 60 : 68, y = Math.max(70, 215 - (n - 1) * gap / 2);
  ROWS.drawEq(A, rows, V, { y, gap, fs: 26, left: 350, right: 632, show: V.phase === 'ask' ? 0 : V.phase === 'wrong' ? Math.min(2, n) : n });
}
const lbl = (A, x, y, t, col, anc, cls) => lab(A, x, y, t, col, { 'text-anchor': anc || 'middle', class: cls || null });
const qv = (V, t) => done(V) ? t : '?';
function boxAt(A, b, cx, cy, mw, mh, o) {
  const s = Math.min(mw / (b.l + b.w * .5), mh / (b.h + b.w * .36));
  return { s, P: drawBox(A, b, Object.assign({ s, x0: Math.max(70, cx - (b.l + b.w * .5) * s / 2), y0: cy + (b.h + b.w * .36) * s / 2 }, o || {})) };
}
// a cylinder standing on the point (cx, yb) of the picture, radius rx, height ht (pixels)
function cylPx(A, cx, yb, rx, ht, col, o) {
  o = o || {}; const ry = rx * .32, yt = yb - ht;
  A.el('path', { d: 'M' + (cx - rx) + ' ' + yt + 'V' + yb + 'A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + yb + 'V' + yt, fill: col, 'fill-opacity': .14, stroke: col, 'stroke-width': 2.5 }, A.svg);
  A.el('ellipse', { cx, cy: yt, rx, ry, fill: o.open ? C.stage : col, 'fill-opacity': o.open ? 1 : .22, stroke: col, 'stroke-width': 2.5 }, A.svg);
  return yt;
}
function cone(A, cx, yb, rx, ht, col, dashBase) {
  const ry = rx * .3;
  A.el('ellipse', { cx, cy: yb, rx, ry, fill: col, 'fill-opacity': .16, stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': dashBase ? '6 5' : null }, A.svg);
  A.el('path', { d: 'M' + (cx - rx) + ' ' + yb + 'L' + cx + ' ' + (yb - ht) + 'L' + (cx + rx) + ' ' + yb, fill: col, 'fill-opacity': .12, stroke: col, 'stroke-width': 2.5 }, A.svg);
}

/* ME1 Level 3: composite 2D shapes */
function drawArea3(A, it, V) {
  const f = poly, fill = { fill: C.blue, 'fill-opacity': .2, stroke: C.blue, 'stroke-width': 3 }, cx = 175, X = 'A';
  if (it.shape === 'house') {
    const s = Math.min(240 / it.b, 280 / (it.h + it.t)), w = it.b * s, x0 = cx - w / 2, y0 = 360, yh = y0 - it.h * s, ya = yh - it.t * s;
    f(A, [[x0, y0], [x0 + w, y0], [x0 + w, yh], [cx, ya], [x0, yh]], fill);
    A.el('line', { x1: x0, x2: x0 + w, y1: yh, y2: yh, stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, A.svg);
    A.el('line', { x1: cx, x2: cx, y1: yh, y2: ya, stroke: C.gold, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, A.svg);
    lbl(A, cx, y0 + 26, String(it.b)); lbl(A, x0 + w + 12, (y0 + yh) / 2, String(it.h), null, 'start'); lbl(A, cx + 10, (yh + ya) / 2 + 8, String(it.t), C.gold, 'start');
    return work(A, [eq([S(X)], dot(it.b, it.h).concat([S('+')], dot(it.b, it.t), [S('÷'), NUM(2)])), eq([S(X)], [NUM(it.a)])], V);
  }
  if (it.shape === 'rectSemi') {
    const s = Math.min(250 / (it.l + it.r), 260 / (2 * it.r)), L = it.l * s, R = it.r * s, x0 = cx - (L + R) / 2, yc = 215;
    A.el('path', { d: 'M' + x0 + ' ' + (yc - R) + 'H' + (x0 + L) + 'A' + R + ' ' + R + ' 0 0 1 ' + (x0 + L) + ' ' + (yc + R) + 'H' + x0 + 'Z', fill: C.blue, 'fill-opacity': .2, stroke: C.blue, 'stroke-width': 3 }, A.svg);
    A.el('line', { x1: x0 + L, x2: x0 + L, y1: yc - R, y2: yc + R, stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, A.svg);
    lbl(A, x0 + L / 2, yc + R + 26, String(it.l)); lbl(A, x0 - 10, yc + 7, String(2 * it.r), null, 'end');
    if (V.phase !== 'ask') { A.el('line', { x1: x0 + L, x2: x0 + L + R, y1: yc, y2: yc, stroke: C.gold, 'stroke-width': 2.5, class: 'fade' }, A.svg); lbl(A, x0 + L + R / 2, yc - 10, 'r = ' + it.r, C.gold, 'middle', 'fade'); }
    return work(A, [eq([S(X)], dot(it.l, 2 * it.r).concat([S('+'), sq(it.r), S('π'), S('÷'), NUM(2)])), eq([S(X)], exParts(it))], V);
  }
  if (it.shape === 'ring') {
    const s = 140 / it.R;
    A.el('circle', { cx, cy: 215, r: it.R * s, fill: C.blue, 'fill-opacity': .2, stroke: C.blue, 'stroke-width': 3 }, A.svg);
    A.el('circle', { cx, cy: 215, r: it.r * s, fill: C.stage, stroke: C.blue, 'stroke-width': 3 }, A.svg);
    A.el('line', { x1: cx, x2: cx + it.R * s, y1: 215, y2: 215, stroke: C.gold, 'stroke-width': 2.5 }, A.svg);
    A.el('line', { x1: cx, x2: cx - it.r * s * .7071, y1: 215, y2: 215 + it.r * s * .7071, stroke: C.teal, 'stroke-width': 2.5 }, A.svg);
    lbl(A, cx + it.R * s * .72, 205, 'R = ' + it.R, C.gold); lbl(A, cx - it.r * s * .35 - 8, 215 + it.r * s * .35 + 24, 'r = ' + it.r, C.teal, 'end');
    A.el('circle', { cx, cy: 215, r: 4, fill: C.text }, A.svg);
    return work(A, [eq([S(X)], [sq(it.R), S('π'), S('−'), sq(it.r), S('π')]), eq([S(X)], exParts(it))], V);
  }
  const s = 250 / it.s, w = it.s * s, x0 = cx - w / 2, y0 = 215 + w / 2;
  A.el('path', { d: 'M' + x0 + ' ' + (y0 - w) + 'H' + (x0 + w) + 'V' + y0 + 'A' + w + ' ' + w + ' 0 0 0 ' + x0 + ' ' + (y0 - w) + 'Z', fill: C.blue, 'fill-opacity': .2, stroke: C.blue, 'stroke-width': 3 }, A.svg);
  A.el('path', { d: 'M' + x0 + ' ' + y0 + 'V' + (y0 - w) + 'M' + x0 + ' ' + y0 + 'H' + (x0 + w), stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 5', fill: 'none' }, A.svg);
  lbl(A, cx, y0 + 26, String(it.s)); lbl(A, x0 + w + 12, y0 - w / 2, String(it.s), null, 'start');
  if (V.phase !== 'ask') lbl(A, x0 + w * .25, y0 - w * .2, '¼ circle cut out', C.muted, 'middle', 'fade');
  return work(A, [eq([S(X)], [sq(it.s), S('−'), sq(it.s), S('π'), S('÷'), NUM(4)]), eq([S(X)], exParts(it))], V);
}

/* ME2 Level 3 */
const SA_Q = { openBox: 'Surface area of the open box (no lid)', openCyl: 'Surface area of the open cylinder (no top)', cubeV: 'Surface area of the cube', triHyp: 'Surface area of the triangular prism' };
function drawSA3(A, it, V) {
  const X = 'SA', last = eq([S(X)], exParts(it));
  if (it.form === 'openBox') {
    const { P } = boxAt(A, it, 175, 225, 290, 260);
    poly(A, [P(0, it.h, 0), P(it.l, it.h, 0), P(it.l, it.h, it.w), P(0, it.h, it.w)], { fill: C.stage, stroke: C.blue, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' });
    const t = P(it.l / 2, it.h, it.w / 2); lbl(A, t[0], t[1] + 6, 'open', C.muted);
    return work(A, [eq([S(X)], dot(it.l, it.w).concat([S('+')], dot(2, it.l, it.h), [S('+')], dot(2, it.w, it.h))), last], V);
  }
  if (it.form === 'openCyl') {
    const s = Math.min(130 / it.r, 260 / (it.h + it.r * .7)), yb = 215 + it.h * s / 2 + 10, yt = cylPx(A, 175, yb, it.r * s, it.h * s, C.blue, { open: true });
    A.el('line', { x1: 175, x2: 175 + it.r * s, y1: yb, y2: yb, stroke: C.gold, 'stroke-width': 2.5 }, A.svg); lbl(A, 175 + it.r * s / 2, yb + 26, 'r = ' + it.r, C.gold);
    lbl(A, 175 + it.r * s + 12, (yt + yb) / 2, 'h = ' + it.h, null, 'start'); lbl(A, 175, yt + 6, 'open', C.muted);
    return work(A, [eq([S(X)], [sq(it.r), S('π'), S('+')].concat(dot(2, it.r, piP(it.h)))), last], V);
  }
  if (it.form === 'cubeV') {
    boxAt(A, it, 175, 225, 260, 260, { lL: 'e = ' + qv(V, String(it.l)), lW: '', lH: '' });
    lbl(A, 30, 50, 'V = ' + it.V, C.gold, 'start');
    return work(A, [eq([PW('e', 3)], [NUM(it.V)]), eq([S('e')], [NUM(it.l)]), eq([S(X)], [NUM(6), S('·'), sq(it.l), S('='), NUM(it.a)])], V);
  }
  drawTri(A, it, { cx: 175, mw: 300, hideC: !done(V) });
  return work(A, [eq([sq('c')], [sq(it.ta), S('+'), sq(it.tb), S('='), NUM(it.c * it.c)]), eq([S('c')], [NUM(it.c)]), eq([S(X)], dot(it.ta, it.tb).concat([S('+')], br([NUM(it.ta), S('+'), NUM(it.tb), S('+'), NUM(it.c)]), [S('·'), NUM(it.L)])), last], V);
}

/* ME3 Level 3 */
const VOL_Q = { hollow: 'Volume of the block with a round hole', hFromV: 'Height of the box', stack: 'Volume of the whole object', cylH: 'Height of the cylinder' };
function drawVol3(A, it, V) {
  const X = 'V', last = eq([S(X)], exParts(it));
  if (it.form === 'cylH') {
    const s = Math.min(130 / it.r, 260 / (it.h + it.r * .7)), yb = 215 + it.h * s / 2 + 10, yt = cylPx(A, 175, yb, it.r * s, it.h * s, C.blue);
    A.el('line', { x1: 175, x2: 175 + it.r * s, y1: yt, y2: yt, stroke: C.gold, 'stroke-width': 2.5 }, A.svg); lbl(A, 175 + it.r * s / 2, yt - 14, 'r = ' + it.r, C.gold);
    lbl(A, 175 + it.r * s + 12, (yt + yb) / 2, 'h = ' + qv(V, String(it.h)), C.yellow, 'start'); lbl(A, 30, 50, 'V = ' + piT(it.Vp), C.gold, 'start');
    return work(A, [eq([sq(it.r), S('π'), S('·'), S('h')], [piP(it.Vp)]), eq([NUM(it.r * it.r), S('h')], [NUM(it.Vp)]), eq([S('h')], [NUM(it.h)])], V);
  }
  if (it.form === 'hFromV') {
    boxAt(A, it, 175, 225, 290, 260, { lH: 'h = ' + qv(V, String(it.h)) });
    lbl(A, 30, 50, 'V = ' + it.V, C.gold, 'start');
    return work(A, [eq(dot(it.l, it.w, S('h')), [NUM(it.V)]), eq([NUM(it.l * it.w), S('h')], [NUM(it.V)]), eq([S('h')], [NUM(it.h)])], V);
  }
  const { P, s } = boxAt(A, { l: it.l, w: it.w, h: it.h }, 175, it.form === 'stack' ? 270 : 225, 290, it.form === 'stack' ? 150 : 250);
  const c = P(it.l / 2, it.h, it.w / 2), rx = it.r * s, ry = rx * .32;
  if (it.form === 'hollow') {
    A.el('ellipse', { cx: c[0], cy: c[1], rx, ry, fill: C.stage, stroke: C.teal, 'stroke-width': 2.5 }, A.svg);
    const b = P(it.l / 2, 0, it.w / 2);
    A.el('path', { d: 'M' + (c[0] - rx) + ' ' + c[1] + 'V' + b[1] + 'M' + (c[0] + rx) + ' ' + c[1] + 'V' + b[1], stroke: C.teal, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, A.svg);
    lbl(A, c[0], c[1] - ry - 10, 'hole r = ' + it.r, C.teal);
    return work(A, [eq([S(X)], dot(it.l, it.w, it.h).concat([S('−'), sq(it.r), S('π'), S('·'), NUM(it.h)])), last], V);
  }
  const yt = cylPx(A, c[0], c[1], rx, it.ch * s, C.teal);
  lbl(A, c[0] + rx + 10, (yt + c[1]) / 2, String(it.ch), C.teal, 'start'); lbl(A, c[0], yt - ry - 10, 'r = ' + it.r, C.teal);
  return work(A, [eq([S(X)], dot(it.l, it.w, it.h).concat([S('+'), sq(it.r), S('π'), S('·'), NUM(it.ch)])), last], V);
}

/* ME4 ⅓ rule Level 3 */
const THIRD_Q = { coneSlant: 'Volume of the cone (leave π in)', pyrSlant: 'Volume of the square pyramid', silo: 'Volume of the silo (leave π in)', coneH: 'Height of the cone' };
function drawThird3(A, it, V) {
  const X = 'V', last = eq([S(X)], exParts(it)), hint = V.phase !== 'ask', cx = 175, yb = 340;
  if (it.form === 'pyrSlant') {
    const a = it.s / 2, s = Math.min(100 / a, 230 / it.h), P = oblique(cx - a * s * 1.25, 330, s), S2 = it.s, top = P(a, it.h, a);
    poly(A, [P(0, 0, 0), P(S2, 0, 0), P(S2, 0, S2), P(0, 0, S2)], { fill: C.blue, 'fill-opacity': .18, stroke: C.blue, 'stroke-width': 2 });
    [[0, 0, 0], [S2, 0, 0], [S2, 0, S2]].forEach(q => A.el('line', { x1: P(...q)[0], y1: P(...q)[1], x2: top[0], y2: top[1], stroke: C.blue, 'stroke-width': 2.5 }, A.svg));
    const m = P(a, 0, 0), e = P(S2 / 2, 0, 0); A.el('line', { x1: m[0], y1: m[1], x2: top[0], y2: top[1], stroke: C.pink, 'stroke-width': 2.5 }, A.svg);
    lbl(A, (m[0] + top[0]) / 2 - 10, (m[1] + top[1]) / 2, 'slant ' + it.l, C.pink, 'end'); lbl(A, e[0], e[1] + 24, 's = ' + it.s, C.gold);
    if (hint) { const b = P(a, 0, a); A.el('line', { x1: b[0], y1: b[1], x2: top[0], y2: top[1], stroke: C.yellow, 'stroke-width': 2.5, 'stroke-dasharray': '6 4', class: 'fade' }, A.svg); lbl(A, b[0] + 10, (b[1] + top[1]) / 2, 'h', C.yellow, 'start', 'fade'); }
    return work(A, [eq([sq('h')], [sq(it.l), S('−'), sq(a), S('='), NUM(it.h * it.h)]), eq([S('h')], [NUM(it.h)]), eq([S(X)], [sq(it.s), S('·'), NUM(it.h), S('÷'), NUM(3)]), last], V);
  }
  if (it.form === 'silo') {
    const s = Math.min(110 / it.r, 290 / (it.H + it.h)), rx = it.r * s, yt = cylPx(A, cx, 370, rx, it.H * s, C.blue);
    cone(A, cx, yt, rx, it.h * s, C.teal, true);
    lbl(A, cx + rx + 10, (yt + 370) / 2, String(it.H), null, 'start'); lbl(A, cx + rx * .6 + 12, yt - it.h * s / 2, String(it.h), C.teal, 'start');
    A.el('line', { x1: cx, x2: cx + rx, y1: 370, y2: 370, stroke: C.gold, 'stroke-width': 2.5 }, A.svg); lbl(A, cx + rx / 2, 396, 'r = ' + it.r, C.gold);
    return work(A, [eq([S(X)], [sq(it.r), S('π'), S('·'), NUM(it.H), S('+'), sq(it.r), S('π'), S('·'), NUM(it.h), S('÷'), NUM(3)]), last], V);
  }
  const s = Math.min(140 / it.r, 250 / it.h), rx = it.r * s, ht = it.h * s;
  cone(A, cx, yb, rx, ht, C.blue);
  A.el('line', { x1: cx, x2: cx + rx, y1: yb, y2: yb, stroke: C.gold, 'stroke-width': 2.5 }, A.svg); lbl(A, cx + rx / 2, yb + 26, 'r = ' + it.r, C.gold);
  if (it.form === 'coneH' || hint) { A.el('line', { x1: cx, x2: cx, y1: yb, y2: yb - ht, stroke: C.yellow, 'stroke-width': 2.5, 'stroke-dasharray': '6 4', class: it.form === 'coneH' ? null : 'fade' }, A.svg); lbl(A, cx - 10, yb - ht / 2, it.form === 'coneH' ? 'h = ' + qv(V, String(it.h)) : 'h', C.yellow, 'end', it.form === 'coneH' ? null : 'fade'); }
  if (it.form === 'coneH') {
    lbl(A, 30, 50, 'V = ' + piT(it.Vp), C.gold, 'start');
    return work(A, [eq([sq(it.r), S('π'), S('·'), S('h'), S('÷'), NUM(3)], [piP(it.Vp)]), eq([NUM(it.r * it.r), S('h')], [NUM(3 * it.Vp)]), eq([S('h')], [NUM(it.h)])], V);
  }
  lbl(A, cx + rx / 2 + 16, yb - ht / 2, 'slant ' + it.l, C.pink, 'start');
  return work(A, [eq([sq('h')], [sq(it.l), S('−'), sq(it.r), S('='), NUM(it.h * it.h)]), eq([S('h')], [NUM(it.h)]), eq([S(X)], [sq(it.r), S('π'), S('·'), NUM(it.h), S('÷'), NUM(3)]), last], V);
}

/* ME4 sphere Level 3 */
const SPH_Q = { hemiV: 'Volume of the hemisphere (leave π in)', hemiSA: 'Surface area of the hemisphere, flat face included', ballBox: 'Empty space in the box around the ball', fromSA: 'Radius of the sphere' };
function drawSph3(A, it, V) {
  const cx = 175, cy = 220, R = 130, X = it.what === 'V' ? 'V' : 'SA', last = eq([S(X)], exParts(it));
  const rline = t => { A.el('line', { x1: cx, x2: cx + R, y1: cy, y2: cy, stroke: C.gold, 'stroke-width': 3 }, A.svg); lbl(A, cx + R / 2, cy - 14, t, C.gold); };
  if (it.form === 'hemiV' || it.form === 'hemiSA') {
    A.el('path', { d: 'M' + (cx - R) + ' ' + cy + 'A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy, fill: C.blue, 'fill-opacity': .18, stroke: C.blue, 'stroke-width': 3 }, A.svg);
    A.el('ellipse', { cx, cy, rx: R, ry: R * .28, fill: C.teal, 'fill-opacity': it.form === 'hemiSA' ? .3 : .12, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
    rline('r = ' + it.r);
    return work(A, it.form === 'hemiV' ? [eq([S(X)], [NUM(4), S('·'), PW(it.r, 3), S('π'), S('÷'), NUM(3), S('÷'), NUM(2)]), last]
      : [eq([S(X)], [NUM(2), S('·'), sq(it.r), S('π'), S('+'), sq(it.r), S('π')]), last], V);
  }
  if (it.form === 'ballBox') {
    boxAt(A, { l: it.s, w: it.s, h: it.s }, cx, cy, 300, 300, { lL: 's = ' + it.s, lW: '', lH: '', fill: .06 });
    A.el('circle', { cx: cx - 22, cy: cy + 6, r: 82, fill: C.teal, 'fill-opacity': .25, stroke: C.teal, 'stroke-width': 2.5 }, A.svg);
    lbl(A, cx - 22, cy + 12, 'ball touches every face', C.muted);
    return work(A, [eq([S('r')], [NUM(it.s), S('÷'), NUM(2), S('='), NUM(it.r)]), eq([S(X)], [PW(it.s, 3), S('−'), NUM(4), S('·'), PW(it.r, 3), S('π'), S('÷'), NUM(3)]), last], V);
  }
  A.el('circle', { cx, cy, r: R, fill: C.blue, 'fill-opacity': .1, stroke: C.blue, 'stroke-width': 4 }, A.svg);
  A.el('ellipse', { cx, cy, rx: R, ry: R * .28, fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, A.svg);
  rline('r = ' + qv(V, String(it.r))); lbl(A, 30, 50, 'SA = ' + piT(it.SAp), C.gold, 'start');
  return work(A, [eq([NUM(4), sq('r'), S('π')], [piP(it.SAp)]), eq([sq('r')], [NUM(it.SAp / 4)]), eq([S('r')], [NUM(it.r)])], V);
}

/* ME5 composite Level 3 */
function drawComp3(A, it, V) {
  const X = 'SA', last = eq([S(X)], exParts(it)), sa = (l, w, h) => [NUM(2)].concat(br(dot(l, w).concat([S('+')], dot(l, h), [S('+')], dot(w, h))));
  if (it.form === 'cylOnBox') {
    const { P, s } = boxAt(A, { l: it.L, w: it.W, h: it.H }, 175, 280, 290, 140, { lL: String(it.L), lW: String(it.W), lH: String(it.H) });
    const c = P(it.L / 2, it.H, it.W / 2), rx = it.r * s, yt = cylPx(A, c[0], c[1], rx, it.h * s, C.teal);
    lbl(A, c[0] + rx + 10, (yt + c[1]) / 2, String(it.h), C.teal, 'start'); lbl(A, c[0], yt - rx * .32 - 10, 'r = ' + it.r, C.teal);
    return work(A, [eq([S(X)], sa(it.L, it.W, it.H).concat([S('+')], dot(2, it.r, piP(it.h)))), last], V);
  }
  if (it.form === 'side') {
    const s = Math.min(300 / (it.L + it.l + it.W * .5), 260 / (it.H + it.W * .36)), x0 = Math.max(70, 175 - (it.L + it.l + it.W * .5) * s / 2), y0 = 330;
    const P = drawBox(A, { l: it.L, w: it.W, h: it.H }, { s, x0, y0, lL: String(it.L), lW: String(it.W), lH: String(it.H) });
    const b = P(it.L, 0, (it.W - it.w) / 2);
    drawBox(A, { l: it.l, w: it.w, h: it.h }, { s, x0: b[0], y0: b[1], col: C.teal, lL: String(it.l), lW: String(it.w), lH: String(it.h) });
    return work(A, [eq(sa(it.L, it.W, it.H), [NUM(it.s1)]), eq(sa(it.l, it.w, it.h), [NUM(it.s2)]), eq([S(X)], [NUM(it.s1), S('+'), NUM(it.s2), S('−')].concat(dot(2, it.w, it.h))), last], V);
  }
  const s = Math.min(290 / (it.L + it.W * .5), 270 / (it.H + it.h + it.j + it.W * .36)), x0 = Math.max(70, 175 - (it.L + it.W * .5) * s / 2), y0 = 370;
  const P = drawBox(A, { l: it.L, w: it.W, h: it.H }, { s, x0, y0, lL: String(it.L), lW: String(it.W), lH: String(it.H) });
  const b = P((it.L - it.l) / 2, it.H, (it.W - it.w) / 2);
  const P2 = drawBox(A, { l: it.l, w: it.w, h: it.h }, { s, x0: b[0], y0: b[1], col: C.teal, lL: String(it.l), lW: String(it.w), lH: String(it.h) });
  const c = P2((it.l - it.m) / 2, it.h, (it.w - it.k) / 2);
  drawBox(A, { l: it.m, w: it.k, h: it.j }, { s, x0: c[0], y0: c[1], col: C.gold, lL: String(it.m), lW: String(it.k), lH: String(it.j) });
  return work(A, [eq([S(X)], [NUM(it.s1), S('+'), NUM(it.s2), S('+'), NUM(it.s3), S('−')].concat(dot(2, it.l, it.w), [S('−')], dot(2, it.m, it.k))), last], V);
}

/* SA or V? Level 3: which unit */
function drawUnit(A, it, V) {
  A.tx(A.svg, 320, V.phase === 'ask' ? 210 : 90, it.icon, { 'font-size': V.phase === 'ask' ? 120 : 60, stroke: 'none' });
  if (V.phase === 'ask') return;
  if (it.ans === 'm') { poly(A, [[200, 330], [440, 330], [440, 200], [200, 200]], { fill: 'none', stroke: C.gold, 'stroke-width': 5 }); lab(A, 320, 395, 'around the edge: a length, m', C.green, { class: 'fade' }); }
  else if (it.ans === 'm2') { poly(A, [[200, 330], [440, 330], [440, 200], [200, 200]], { fill: C.gold, 'fill-opacity': .35, stroke: C.gold, 'stroke-width': 2 }); lab(A, 320, 395, 'covers a surface: m²', C.green, { class: 'fade' }); }
  else { for (let k = 0; k < 4; k++) drawBox(A, { l: 6, w: 4, h: k + 1 }, { s: 34, x0: 200, y0: 350, labels: false, col: C.teal, fill: .1 }); lab(A, 320, 395, 'fills a space: m³', C.green, { class: 'fade' }); }
}

/* ME1 area */
const T_AREA = {
  id: 'area', code: 'ME1', name: 'Area', sec: 1, q: it => it.p && it.a ? 'Area (exact, with π)' : it.p ? 'Area (leave π in)' : 'Area', kind: 'slots',
  gen: MODEL.genArea, slots: valSlot, check: MODEL.checkArea, answer: ansOf,
  draw(A, it, V) {
    if (['house', 'rectSemi', 'ring', 'cutQ'].indexOf(it.shape) >= 0) return drawArea3(A, it, V);
    const hint = V.phase !== 'ask';
    if (it.shape === 'circle') {
      const R = 140; A.el('circle', { cx: 300, cy: 210, r: R, fill: C.blue, 'fill-opacity': hint ? .2 : .08, stroke: C.blue, 'stroke-width': 3 }, A.svg);
      if (it.useD) { A.el('line', { x1: 160, x2: 440, y1: 210, y2: 210, stroke: C.gold, 'stroke-width': 3 }, A.svg); lab(A, 300, 192, 'd = ' + 2 * it.r, C.gold); if (hint) lab(A, 370, 236, 'r = ' + it.r, C.yellow, { class: 'fade' }); }
      else { A.el('line', { x1: 300, x2: 440, y1: 210, y2: 210, stroke: C.gold, 'stroke-width': 3 }, A.svg); lab(A, 370, 192, 'r = ' + it.r, C.gold); }
      A.el('circle', { cx: 300, cy: 210, r: 4, fill: C.text }, A.svg);
      if (hint) lab(A, 600, 380, 'A = π · ' + it.r + ' · ' + it.r + (done(V) ? ' = ' + ex(it) : ''), done(V) ? C.green : C.muted, { 'text-anchor': 'end', class: 'fade' });
      return;
    }
    const w = it.shape === 'rect' ? it.l : it.b, h = it.shape === 'rect' ? it.w : it.h, s = Math.min(420 / (w + (it.shape === 'para' ? 3 : 0)), 280 / h), x0 = 300 - w * s / 2, y0 = 210 + h * s / 2;
    const off = it.shape === 'para' ? Math.sqrt(it.s * it.s - it.h * it.h) * s : 0;
    const pts = it.shape === 'rect' ? [[x0, y0], [x0 + w * s, y0], [x0 + w * s, y0 - h * s], [x0, y0 - h * s]] : it.shape === 'tri' ? [[x0, y0], [x0 + w * s, y0], [x0 + w * s * .3, y0 - h * s]] : [[x0, y0], [x0 + w * s, y0], [x0 + w * s + off, y0 - h * s], [x0 + off, y0 - h * s]];
    if (it.shape === 'tri' && hint) poly(A, [[x0, y0], [x0 + w * s, y0], [x0 + w * s, y0 - h * s], [x0, y0 - h * s]], { fill: 'none', stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '6 5', class: 'fade' });
    poly(A, pts, { fill: C.blue, 'fill-opacity': hint ? .22 : .1, stroke: C.blue, 'stroke-width': 3 });
    lab(A, x0 + w * s / 2, y0 + 24, (it.shape === 'rect' ? 'l = ' : 'b = ') + w);
    if (it.shape !== 'rect') { const hx = it.shape === 'tri' ? x0 + w * s * .3 : x0 + off; A.el('line', { x1: hx, x2: hx, y1: y0, y2: y0 - h * s, stroke: C.gold, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, A.svg); lab(A, hx + 10, y0 - h * s / 2, 'h = ' + h, C.gold, { 'text-anchor': 'start' }); }
    else lab(A, x0 + w * s + 12, y0 - h * s / 2, 'w = ' + h, null, { 'text-anchor': 'start' });
    if (it.shape === 'para') lab(A, x0 + w * s + off / 2 + 14, y0 - h * s / 2, String(it.s), C.muted, { 'text-anchor': 'start' });
    if (hint) lab(A, 600, 390, { rect: 'l · w', tri: '½ · b · h', para: 'b · h' }[it.shape] + (done(V) ? ' = ' + A1(it.v) : ''), done(V) ? C.green : C.muted, { 'text-anchor': 'end', class: 'fade' });
  }
};

/* ME2 surface area */
const T_SA = {
  id: 'sa', code: 'ME2', name: 'Surface area', sec: 2, q: it => it.form ? SA_Q[it.form] : 'Surface area of the ' + solidQ(it) + (it.p ? ' (leave π in)' : ''), kind: 'slots',
  gen: MODEL.genSA, slots: valSlot, check: MODEL.checkSA, answer: ansOf,
  draw(A, it, V) { if (it.form) return drawSA3(A, it, V); if (V.phase === 'ask') drawSolid(A, it); else net(A, it, V); }
};

/* ME3 volume */
const T_VOL = {
  id: 'vol', code: 'ME3', name: 'Volume', sec: 3, q: it => it.form ? VOL_Q[it.form] : 'Volume of the ' + solidQ(it) + (it.p ? ' (leave π in)' : ''), kind: 'slots',
  gen: MODEL.genVol, slots: valSlot, check: MODEL.checkVol, answer: ansOf,
  draw(A, it, V) {
    if (it.form) return drawVol3(A, it, V);
    const hint = V.phase !== 'ask'; drawSolid(A, it, { base: hint });
    if (!hint) return;
    const B = it.shape === 'box' ? F(it.l * it.w) : it.shape === 'cyl' ? piT(it.r * it.r) : F(it.ta * it.tb / 2), h = it.shape === 'tri' ? it.L : it.h;
    lab(A, 40, 40, 'B = ' + (done(V) ? B : '?'), C.gold, { 'text-anchor': 'start', 'font-size': 24, class: 'fade' });
    lab(A, 40, 76, 'V = B · ' + h + (done(V) ? ' = ' + ex(it) : ''), done(V) ? C.green : C.muted, { 'text-anchor': 'start', 'font-size': 24, class: 'fade' });
  }
};

/* ME4 one third */
const T_THIRD = {
  id: 'third', code: 'ME4', name: '⅓ rule', sec: 4, q: it => it.form ? THIRD_Q[it.form] : 'Volume of the ' + (it.shape === 'cone' ? 'cone (leave π in)' : 'pyramid'), kind: 'slots',
  gen: MODEL.genThird, slots: valSlot, check: MODEL.checkThird, answer: ansOf,
  draw(A, it, V) {
    if (it.form) return drawThird3(A, it, V);
    const hint = V.phase !== 'ask', a = it.shape === 'cone' ? it.r : it.s / 2, s = Math.min((it.shape === "cone" ? 150 : 100) / a, 240 / it.h), cx = 280, yb = 330, yt = yb - it.h * s;
    if (it.shape === 'cone') {
      const rx = a * s, ry = rx * .3;
      if (hint) { A.el('path', { d: 'M' + (cx - rx) + ' ' + yt + 'V' + yb + 'M' + (cx + rx) + ' ' + yt + 'V' + yb, stroke: C.muted, 'stroke-dasharray': '6 5', 'stroke-width': 1.5, class: 'fade' }, A.svg); A.el('ellipse', { cx, cy: yt, rx, ry, fill: 'none', stroke: C.muted, 'stroke-dasharray': '6 5', class: 'fade' }, A.svg); }
      A.el('ellipse', { cx, cy: yb, rx, ry, fill: C.blue, 'fill-opacity': .18, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
      A.el('path', { d: 'M' + (cx - rx) + ' ' + yb + 'L' + cx + ' ' + yt + 'L' + (cx + rx) + ' ' + yb, fill: C.blue, 'fill-opacity': .12, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
      A.el('line', { x1: cx, x2: cx + rx, y1: yb, y2: yb, stroke: C.gold, 'stroke-width': 2.5 }, A.svg); lab(A, cx + rx / 2, yb + 26, 'r = ' + it.r, C.gold);
    } else {
      const P = oblique(cx - a * s * 1.25, yb + a * s * .36, s), S = 2 * a, top = P(a, it.h, a);
      if (hint) poly(A, [P(0, it.h, 0), P(S, it.h, 0), P(S, it.h, S), P(0, it.h, S)], { fill: 'none', stroke: C.muted, 'stroke-dasharray': '6 5', class: 'fade' });
      if (hint) [[0, 0], [S, 0], [S, S], [0, S]].forEach(([x, z]) => { const p = P(x, 0, z), t = P(x, it.h, z); A.el("line", { x1: p[0], y1: p[1], x2: t[0], y2: t[1], stroke: C.muted, "stroke-dasharray": "6 5", class: "fade" }, A.svg); });
      poly(A, [P(0, 0, 0), P(S, 0, 0), P(S, 0, S), P(0, 0, S)], { fill: C.blue, 'fill-opacity': .18, stroke: C.blue, 'stroke-width': 2 });
      [[0, 0, 0], [S, 0, 0], [S, 0, S]].forEach(q => A.el('line', { x1: P(...q)[0], y1: P(...q)[1], x2: top[0], y2: top[1], stroke: C.blue, 'stroke-width': 2.5 }, A.svg));
      const e = P(S / 2, 0, 0); lab(A, e[0], e[1] + 24, 's = ' + it.s, C.gold);
    }
    const base = it.shape === 'cone' ? [cx, yb] : oblique(cx - a * s * 1.25, yb + a * s * .36, s)(a, 0, a), apex = it.shape === 'cone' ? [cx, yt] : oblique(cx - a * s * 1.25, yb + a * s * .36, s)(a, it.h, a);
    A.el('line', { x1: base[0], y1: base[1], x2: apex[0], y2: apex[1], stroke: C.yellow, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, A.svg);
    lab(A, base[0] - 10, (base[1] + apex[1]) / 2, 'h = ' + it.h, C.yellow, { 'text-anchor': 'end' });
    if (it.l) lab(A, 610, 110, "slant l = " + it.l, C.muted, { "text-anchor": "end", "font-size": 18 });
    if (hint) lab(A, 610, 392, "3 of them fill the dashed shape", C.muted, { "text-anchor": "end", "font-size": 18, class: "fade" });
    if (hint) lab(A, 40, 40, 'V = ⅓ · B · h' + (done(V) ? ' = ' + ex(it) : ''), done(V) ? C.green : C.muted, { 'text-anchor': 'start', 'font-size': 24, class: 'fade' });
  }
};

/* ME4 sphere */
const T_SPHERE = {
  id: 'sphere', code: 'ME4', name: 'Sphere', sec: 4, q: it => it.form ? SPH_Q[it.form] : (it.what === 'V' ? 'Volume' : 'Surface area') + ' of the sphere (leave π in)', kind: 'slots',
  gen: MODEL.genSphere, slots: valSlot, check: MODEL.checkSphere, answer: ansOf,
  draw(A, it, V) {
    if (it.form) return drawSph3(A, it, V);
    const R = 150, cx = 280, cy = 215, hint = V.phase !== 'ask';
    A.el('circle', { cx, cy, r: R, fill: C.blue, 'fill-opacity': it.what === 'V' ? .22 : .06, stroke: C.blue, 'stroke-width': it.what === 'SA' ? 5 : 3 }, A.svg);
    A.el('ellipse', { cx, cy, rx: R, ry: R * .28, fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, A.svg);
    if (it.useD) { A.el('line', { x1: cx - R, x2: cx + R, y1: cy, y2: cy, stroke: C.gold, 'stroke-width': 3 }, A.svg); lab(A, cx, cy - 18, 'd = ' + 2 * it.r, C.gold); }
    else { A.el('line', { x1: cx, x2: cx + R, y1: cy, y2: cy, stroke: C.gold, 'stroke-width': 3 }, A.svg); lab(A, cx + R / 2, cy - 18, 'r = ' + it.r, C.gold); }
    if (hint) lab(A, 600, 60, it.what === 'V' ? 'V = ⁴⁄₃ π r³' : 'SA = 4 π r²', C.muted, { 'text-anchor': 'end', 'font-size': 24, class: 'fade' });
    if (hint && it.useD) lab(A, 600, 100, 'r = ' + it.r, C.yellow, { 'text-anchor': 'end', class: 'fade' });
    if (done(V)) lab(A, 600, 380, '= ' + ex(it), C.green, { 'text-anchor': 'end', 'font-size': 28, class: 'pop' });
  }
};

/* ME5 composite */
const T_COMP = {
  id: 'comp', code: 'ME5', name: 'Composite', sec: 5, q: it => it.form === 'cylOnBox' ? 'Surface area of the whole object (exact, with π)' : 'Surface area of the whole object', kind: 'slots',
  gen: MODEL.genComp, slots: valSlot, check: MODEL.checkComp, answer: ansOf,
  draw(A, it, V) {
    if (it.form) return drawComp3(A, it, V);
    const hint = V.phase !== 'ask', s = Math.min(330 / (it.L + it.W * .5), 250 / (it.H + it.h + it.W * .36 + (hint ? 3 : 0))), x0 = 300 - (it.L + it.W * .5) * s / 2, y0 = 360;
    const P = drawBox(A, { l: it.L, w: it.W, h: it.H }, { s, x0, y0, lL: String(it.L), lW: String(it.W), lH: String(it.H) });
    const ox = (it.L - it.l) / 2, oz = (it.W - it.w) / 2, lift = hint ? 3 : 0;
    if (hint) poly(A, [P(ox, it.H, oz), P(ox + it.l, it.H, oz), P(ox + it.l, it.H, oz + it.w), P(ox, it.H, oz + it.w)], { fill: C.red, 'fill-opacity': .45, stroke: C.red, 'stroke-width': 2, class: 'pulse' });
    const b = P(ox, it.H + lift, oz);
    drawBox(A, { l: it.l, w: it.w, h: it.h }, { s, x0: b[0], y0: b[1], col: C.teal, lL: String(it.l), lW: String(it.w), lH: String(it.h) });
    if (hint) { const q = P(ox, it.H + lift, oz); poly(A, [[q[0], q[1]], P(ox + it.l, it.H + lift, oz), P(ox + it.l, it.H + lift, oz + it.w), P(ox, it.H + lift, oz + it.w)], { fill: C.red, 'fill-opacity': .3, stroke: C.red, 'stroke-width': 2, 'stroke-dasharray': '5 4', class: 'fade' }); }
    if (hint) lab(A, 30, 34, it.s1 + ' + ' + it.s2 + ' − 2 · ' + (it.l * it.w) + (done(V) ? ' = ' + it.v : ''), done(V) ? C.green : C.muted, { 'text-anchor': 'start', 'font-size': 22, class: 'fade' });
  }
};

/* SA or V? */
const T_JOB = {
  id: 'job', code: 'ME2–3', name: 'SA or V?', sec: 2, kind: 'choice',
  gen: MODEL.genJob, q: it => it.form === 'unit' ? 'Which unit?' : 'Surface area or volume?', prompt: it => '<span style="font-family:inherit;font-size:24px;font-weight:650">' + it.text + '</span>',
  choices: it => it.form === 'unit' ? [{ v: 'm', label: 'm' }, { v: 'm2', label: 'm²' }, { v: 'm3', label: 'm³' }] : [{ v: 'sa', label: 'Surface area' }, { v: 'v', label: 'Volume' }], check: MODEL.checkJob, answer: it => ({ v: it.ans }),
  draw(A, it, V) {
    if (it.form === 'unit') return drawUnit(A, it, V);
    A.tx(A.svg, 320, V.phase === 'ask' ? 210 : 90, it.icon, { 'font-size': V.phase === 'ask' ? 120 : 60, stroke: 'none' });
    if (V.phase === 'ask') return;
    const it2 = { l: 6, w: 4, h: 4 };
    if (it.ans === 'v') {
      for (let k = 0; k < 4; k++) drawBox(A, { l: 6, w: 4, h: k + 1 }, { s: 40, x0: 160, y0: 360, labels: false, col: C.teal, fill: .1 });
      lab(A, 320, 395, 'fills the inside: cm³', C.green, { class: 'fade' });
    } else {
      drawBox(A, it2, { s: 40, x0: 160, y0: 360, labels: false, col: C.gold, fill: .05 });
      lab(A, 320, 395, 'covers the outside: cm²', C.green, { class: 'fade' });
    }
  }
};

const PAGE = {
  key: 'math9-measurement-trainer-v1', course: 'Math 9 · Measurement & Geometry', title: 'Surface Area & Volume', levels: 3,
  notes: '../notes/measurement/math9-measurement-notes-answers-v1.html',
  tabs: [T_AREA, T_SA, T_VOL, T_THIRD, T_SPHERE, T_COMP, T_JOB]
};
DRILL.boot(PAGE);
