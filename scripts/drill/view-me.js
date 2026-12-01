
/* ===================== PAGE: pictures and tabs ===================== */
const { C } = DRILL;
const { S, PW, rowHTML } = ROWS;
const done = V => V.phase === 'right' || V.phase === 'show';
const valSlot = () => ['=', { k: 'v', label: 'answer', wide: true }];
const piSlot = () => ['=', { k: 'v', label: 'number in front of π', wide: true }, 'π'];
const twoSlot = sign => ['=', { k: 'n', label: 'number' }, sign, { k: 'p', label: 'number in front of π' }, 'π'];
const TYPE_FIELDS = ['form', 'kind', 'shape', 'type', 'rep', 'ask', 'what', 'mode', 'rule', 'ans', 'useD', 'back', 'direct', 'flip', 'rat', 'idCol'];
const defKey = it => TYPE_FIELDS.filter(k => typeof it[k] === 'string' || typeof it[k] === 'boolean').map(k => k + ':' + it[k]).join('|');
const typeKey = it => it.form || defKey(it);
const piReady = (errs, r, it) => MODEL.leavePi(it, r.v, errs) ? 'Leave π in' : '';
const poly = (A, pts, a) => A.el('polygon', Object.assign({ points: pts.map(p => p.join(',')).join(' '), 'stroke-linejoin': 'round' }, a), A.svg);
const lab = (A, x, y, s, col, a) => A.mtx(A.svg, x, y, s, Object.assign({ 'font-size': 20, fill: col || C.text }, a || {}));
function W(A, rows, V) {
  rows = rows.map(r => r.map(p => p.s === '1π' ? S('π') : p));
  const n = rows.length, st = rows.map(r => r.some(p => p && (p.n != null || p.top != null)));
  const gaps = []; for (let i = 1; i < n; i++) gaps.push(st[i - 1] || st[i] ? 90 : 76);
  const span = gaps.reduce((a, b) => a + b, 0);
  let y = 210 - span / 2;
  const show = V.phase === 'ask' ? 0 : V.phase === 'wrong' ? 1 : n;
  for (let i = 0; i < n; i++) {
    if (i < show) {
      const col = i === n - 1 ? C.green : C.text;
      const rw = ROWS.row(A, 490, y, rows[i], 25, i ? 'fade' : null, col);
      if (rw > 250) { const g = A.svg.lastChild; if (g) A.svg.removeChild(g); ROWS.row(A, 490, y, rows[i], Math.max(19, Math.floor(25 * 250 / rw)), i ? 'fade' : null, col); }
    }
    y += i < n - 1 ? gaps[i] : 0;
  }
}

/* ---------- 3D drawings (oblique) ---------- */
function oblique(x0, y0, s) { return (x, y, z) => [x0 + (x + z * .5) * s, y0 - (y + z * .36) * s]; }
function drawBox(A, it, o) {
  o = o || {}; const { l: L, w: W, h: H } = it, s = o.s || Math.min(320 / (L + W * .5), 260 / (H + W * .36)), P = oblique(o.x0 || 320 - (L + W * .5) * s / 2, o.y0 || 210 + (H + W * .36) * s / 2, s);
  const col = o.col || C.blue, fo = o.fill || .12;
  if (o.base) poly(A, [P(0, 0, 0), P(L, 0, 0), P(L, 0, W), P(0, 0, W)], { fill: C.gold, 'fill-opacity': .45, stroke: C.gold, 'stroke-width': 2 });
  poly(A, [P(0, 0, 0), P(L, 0, 0), P(L, H, 0), P(0, H, 0)], { fill: col, 'fill-opacity': fo, stroke: col, 'stroke-width': 2.5 });
  if (o.open) poly(A, [P(0, H, 0), P(L, H, 0), P(L, H, W), P(0, H, W)], { fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-dasharray': '6 5' });
  else poly(A, [P(0, H, 0), P(L, H, 0), P(L, H, W), P(0, H, W)], { fill: col, 'fill-opacity': fo * 1.6, stroke: col, 'stroke-width': 2.5 });
  poly(A, [P(L, 0, 0), P(L, 0, W), P(L, H, W), P(L, H, 0)], { fill: col, 'fill-opacity': fo * .7, stroke: col, 'stroke-width': 2.5 });
  if (o.labels !== false) {
    const a = P(L / 2, 0, 0), b = P(L, 0, W / 2), c = P(0, H / 2, 0);
    lab(A, a[0], a[1] + 20, o.lL || 'l = ' + L); lab(A, b[0] + 12, b[1] + 8, o.lW || 'w = ' + W, null, { 'text-anchor': 'start' }); lab(A, c[0] - 12, c[1], o.lH || 'h = ' + H, null, { 'text-anchor': 'end' });
  }
  return P;
}
function drawCyl(A, r, h, o) {
  o = o || {}; const s = Math.min((o.maxR || 150) / r, (o.maxH || 270) / (h + r * .7)), cx = o.cx || 300, yb = 210 + (h * s) / 2 + 10, yt = yb - h * s, rx = r * s, ry = r * s * .32;
  if (o.base) A.el('ellipse', { cx, cy: yb, rx, ry, fill: C.gold, 'fill-opacity': .45, stroke: C.gold, 'stroke-width': 2 }, A.svg);
  A.el('path', { d: 'M' + (cx - rx) + ' ' + yt + 'V' + yb + 'A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + yb + 'V' + yt, fill: C.blue, 'fill-opacity': .12, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
  A.el('path', { d: 'M' + (cx - rx) + ' ' + yb + 'A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + yb, fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, A.svg);
  if (o.open) A.el('ellipse', { cx, cy: yt, rx, ry, fill: 'none', stroke: C.blue, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, A.svg);
  else A.el('ellipse', { cx, cy: yt, rx, ry, fill: C.blue, 'fill-opacity': .2, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
  if (o.labels !== false) {
    if (o.useD) { A.el('line', { x1: cx - rx, x2: cx + rx, y1: yt, y2: yt, stroke: C.gold, 'stroke-width': 2.5 }, A.svg); lab(A, cx, yt - 16, 'd = ' + 2 * r, C.gold); }
    else { A.el('line', { x1: cx, x2: cx + rx, y1: yt, y2: yt, stroke: C.gold, 'stroke-width': 2.5 }, A.svg); lab(A, cx + rx / 2, yt - 16, o.rLabel || 'r = ' + r, C.gold); }
    lab(A, cx + rx + 14, (yt + yb) / 2, o.hLabel || 'h = ' + h, null, { 'text-anchor': 'start' });
  }
  return { cx, yb, yt, rx, ry, s };
}
function drawTri(A, it, o) {
  o = o || {}; const { a, b, L } = it, cx = o.cx || 300, s = Math.min(330 / (a + L * .5), 270 / (b + L * .36)), P = oblique(cx - (a + L * .5) * s / 2, 215 + (b + L * .36) * s / 2, s);
  poly(A, [P(0, 0, 0), P(a, 0, 0), P(0, b, 0)], { fill: o.base ? C.gold : C.blue, 'fill-opacity': o.base ? .45 : .2, stroke: o.base ? C.gold : C.blue, 'stroke-width': 2.5 });
  poly(A, [P(a, 0, 0), P(a, 0, L), P(0, b, L), P(0, b, 0)], { fill: C.blue, 'fill-opacity': .12, stroke: C.blue, 'stroke-width': 2.5 });
  poly(A, [P(0, b, 0), P(0, b, L), P(0, 0, L), P(0, 0, 0)], { fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' });
  const pa = P(a / 2, 0, 0), pb = P(0, b / 2, 0), pc = P(a / 2, b / 2, 0), pl = P(a, 0, L / 2);
  lab(A, pa[0], pa[1] + 20, o.la || String(a)); lab(A, pb[0] - 14, pb[1], o.lb || String(b), null, { 'text-anchor': 'end' }); lab(A, pc[0] + 6, pc[1] - 10, o.lc || String(it.c), C.muted); lab(A, pl[0] + 14, pl[1] + 6, o.lL || 'L = ' + L, null, { 'text-anchor': 'start' });
}
function drawSolid(A, it, o) { if (it.shape === 'box') drawBox(A, it, o); else if (it.shape === 'cyl') drawCyl(A, it.r, it.h, Object.assign({ useD: it.useD }, o)); else drawTri(A, it, o); }

/* ---------- nets for surface area ---------- */
function faceRect(A, x, y, w, h, val, V, col) {
  A.el('rect', { x, y, width: w, height: h, fill: col || C.blue, 'fill-opacity': .14, stroke: col || C.blue, 'stroke-width': 2, class: 'fade' }, A.svg);
  lab(A, x + w / 2, y + h / 2, done(V) ? String(val) : '?', done(V) ? C.green : C.muted, { 'font-size': Math.max(13, Math.min(20, w / 4, h / 2)) });
}
function net(A, it, V) {
  if (it.shape === 'box') {
    const { l: L, w: W, h: H } = it, s = Math.min(560 / (2 * L + 2 * W), 360 / (H + 2 * W)), x0 = 320 - (L + W) * s, y0 = 210 - (H / 2 + W) * s;
    const xs = [x0, x0 + W * s, x0 + (W + L) * s, x0 + (2 * W + L) * s], ws = [W, L, W, L];
    xs.forEach((x, i) => faceRect(A, x, y0 + W * s, ws[i] * s, H * s, ws[i] * H, V));
    faceRect(A, xs[1], y0, L * s, W * s, L * W, V, C.teal); faceRect(A, xs[1], y0 + (W + H) * s, L * s, W * s, L * W, V, C.teal);
  } else if (it.shape === 'cyl') {
    const r = it.r, h = it.h, C2 = 2 * Math.PI * r, s = Math.min(480 / C2, 330 / (h + 4 * r)), x0 = 320 - C2 * s / 2, y0 = 210 - (h / 2) * s;
    faceRect(A, x0, y0, C2 * s, h * s, (2 * r * h) + 'π', V);
    [y0 - r * s, y0 + h * s + r * s].forEach(cy => { A.el('circle', { cx: 320, cy, r: r * s, fill: C.teal, 'fill-opacity': .14, stroke: C.teal, 'stroke-width': 2, class: 'fade' }, A.svg); lab(A, 320, cy, done(V) ? r * r + 'π' : '?', done(V) ? C.green : C.muted, { 'font-size': 16 }); });
    lab(A, 320, y0 + h * s / 2 + 24, '2πr × h', C.muted, { "font-size": 15 });
  } else {
    const { a, b, c, L } = it, s = Math.min(380 / (a + b + c), 300 / (L + Math.max(a, b))), x0 = 300 - (a + b + c) * s / 2, y0 = 230 - L * s / 2;
    let x = x0; [a, b, c].forEach(w => { faceRect(A, x, y0, w * s, L * s, w * L, V); x += w * s; });
    poly(A, [[x0, y0], [x0 + a * s, y0], [x0, y0 - b * s]], { fill: C.teal, 'fill-opacity': .14, stroke: C.teal, 'stroke-width': 2, class: 'fade' });
    poly(A, [[x0, y0 + L * s], [x0 + a * s, y0 + L * s], [x0, y0 + L * s + b * s]], { fill: C.teal, 'fill-opacity': .14, stroke: C.teal, 'stroke-width': 2, class: 'fade' });
    lab(A, x0 + a * s / 3, y0 - b * s / 3, done(V) ? String(a * b / 2) : '?', done(V) ? C.green : C.muted, { 'font-size': 14 });
    lab(A, x0 + a * s / 3, y0 + L * s + b * s / 3, done(V) ? String(a * b / 2) : '?', done(V) ? C.green : C.muted, { 'font-size': 14 });
  }
  if (done(V)) lab(A, 30, 34, "SA = " + it.v + (it.pi ? 'π' : ''), C.green, { "font-size": 24, "text-anchor": "start", class: "fade" });
}
const solidQ = it => ({ box: 'rectangular prism', cyl: 'cylinder', tri: 'triangular prism' })[it.shape];

/* ---------- Level 3 pictures: the solid on the left (x 20 to 350), the working on the right ----------
   Labels are queued with lb and put in last, where they touch nothing (ROWS.free). deg: the wanted direction, up is 90. */
let LATE = [];
const lb = (p, t, col, deg, o) => LATE.push([p, String(t), col || C.text, deg, o || {}]);
const flush = A => { const L = LATE, ink = L.length ? ROWS.inkOf(A) : null; LATE = []; L.forEach(([p, t, col, deg, o]) => ROWS.free(A, p[0], p[1], t, { 'font-size': o.fs || 20, fill: col, class: 'm' }, Object.assign({ ink, dir: -deg * Math.PI / 180, box: [12, 12, 362, 408] }, o))); };
const ln = (A, p, q, col, w, a) => A.el('line', Object.assign({ x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: col, 'stroke-width': w || 2.5 }, a || {}), A.svg);
const DASH = { 'stroke-dasharray': '6 5' };
const md = (p, q, t) => [p[0] + (q[0] - p[0]) * (t == null ? .5 : t), p[1] + (q[1] - p[1]) * (t == null ? .5 : t)];
const ttl = (A, t, col) => lab(A, 190, 32, t, col || C.muted, { 'font-size': 22 });
const unk = (V, v, deg) => [done(V) ? String(v) : '?', done(V) ? C.green : C.yellow];
const face = (A, pts, op, col) => { poly(A, pts, { fill: C.stage, stroke: 'none' }); poly(A, pts, { fill: col || C.blue, 'fill-opacity': op, stroke: col || C.blue, 'stroke-width': 2.5 }); };
// oblique axes for a solid l × h × w, centred at (180, 225) inside bw × bh
function fit(l, h, w, bw, bh, cx) { const s = Math.min((bw || 240) / (l + w * .5), (bh || 270) / (h + w * .36)); const P = oblique((cx || 180) - (l + w * .5) * s / 2, 228 + (h + w * .36) * s / 2, s); P.s = s; return P; }
function block(A, P, x, y, z, l, h, w, o) {
  o = o || {}; const q = (a, b, c) => P(x + a, y + b, z + c);
  if (o.open) { poly(A, [q(0, h, 0), q(l, h, 0), q(l, h, w), q(0, h, w)], Object.assign({ fill: C.blue, 'fill-opacity': .05, stroke: C.blue, 'stroke-width': 2 }, DASH)); ln(A, q(0, 0, w), q(0, h, w), C.blue, 1.5, DASH); ln(A, q(0, 0, w), q(l, 0, w), C.blue, 1.5, DASH); ln(A, q(0, 0, w), q(0, 0, 0), C.blue, 1.5, DASH); }
  else face(A, [q(0, h, 0), q(l, h, 0), q(l, h, w), q(0, h, w)], .22, o.col);
  if (o.open) { poly(A, [q(0, 0, 0), q(l, 0, 0), q(l, h, 0), q(0, h, 0)], { fill: C.blue, 'fill-opacity': .13, stroke: C.blue, 'stroke-width': 2.5 }); poly(A, [q(l, 0, 0), q(l, 0, w), q(l, h, w), q(l, h, 0)], { fill: C.blue, 'fill-opacity': .08, stroke: C.blue, 'stroke-width': 2.5 }); }
  else { face(A, [q(0, 0, 0), q(l, 0, 0), q(l, h, 0), q(0, h, 0)], .13, o.col); face(A, [q(l, 0, 0), q(l, 0, w), q(l, h, w), q(l, h, 0)], .08, o.col); }
}
function boxLabs(P, l, h, w, tl, th, tw, ch) { lb(md(P(0, 0, 0), P(l, 0, 0)), tl, null, -90); lb(md(P(0, 0, 0), P(0, h, 0)), th, ch, 180); lb(md(P(l, 0, 0), P(l, 0, w)), tw, null, -35); }
// A cylinder drawn from its true r and h, but never too flat or too thin to read.
function can(A, r, h, o) {
  o = o || {}; const k = Math.min(2, Math.max(.75, h / r)), R = Math.min(105, 235 / (k + .64)), H = k * R, ry = R * .3, cx = 165, yt = (o.top || 228 - H / 2 + (o.dy || 0)), yb = yt + H;
  A.el('path', { d: 'M' + (cx - R) + ' ' + yt + 'V' + yb + 'A' + R + ' ' + ry + ' 0 0 0 ' + (cx + R) + ' ' + yb + 'V' + yt, fill: C.blue, 'fill-opacity': .12, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
  A.el('path', { d: 'M' + (cx - R) + ' ' + yb + 'A' + R + ' ' + ry + ' 0 0 1 ' + (cx + R) + ' ' + yb, fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, A.svg);
  A.el('ellipse', Object.assign({ cx, cy: yt, rx: R, ry, fill: C.blue, 'fill-opacity': o.open ? .04 : .2, stroke: C.blue, 'stroke-width': 2.5 }, o.open ? DASH : {}), A.svg);
  return { cx, R, H, ry, yt, yb };
}
function canR(A, c, t, col) { ln(A, [c.cx, c.yt], [c.cx + c.R, c.yt], C.gold); lb([c.cx + c.R * .5, c.yt - c.ry], t, col || C.gold, 90, { r0: 6 }); }
function canD(A, c, t) { ln(A, [c.cx - c.R, c.yt], [c.cx + c.R, c.yt], C.gold); lb([c.cx, c.yt - c.ry], t, C.gold, 90, { r0: 6 }); }
const canH = (c, t, col) => lb([c.cx + c.R, (c.yt + c.yb) / 2], t, col, 0);
function cone(A, cx, yb, R, H, op) {
  const ry = R * .28, T = [cx, yb - H];
  A.el('path', { d: 'M' + (cx - R) + ' ' + yb + 'A' + R + ' ' + ry + ' 0 0 1 ' + (cx + R) + ' ' + yb, fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, A.svg);
  A.el('path', { d: 'M' + (cx - R) + ' ' + yb + 'L' + T + 'L' + (cx + R) + ' ' + yb + 'A' + R + ' ' + ry + ' 0 0 1 ' + (cx - R) + ' ' + yb, fill: C.blue, 'fill-opacity': op || .14, stroke: C.blue, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, A.svg);
  return { T, ry };
}
// A square pyramid on oblique axes: base S, height h (picture units).
function pyr(A, P, S0, y, h) {
  const T = P(S0 / 2, y + h, S0 / 2);
  [[0, 0], [S0, 0], [S0, S0]].forEach(([x, z], i, a) => { if (i < 2) poly(A, [P(x, y, z), P(a[i + 1][0], y, a[i + 1][1]), T], { fill: C.blue, 'fill-opacity': i ? .08 : .15, stroke: C.blue, 'stroke-width': 2.5 }); });
  ln(A, P(0, y, S0), T, C.blue, 1.5, DASH); ln(A, P(0, y, S0), P(0, y, 0), C.blue, 1.5, DASH); ln(A, P(0, y, S0), P(S0, y, S0), C.blue, 1.5, DASH);
  return T;
}
function drawArea3(A, it, V) {
  const FB = { fill: C.blue, 'fill-opacity': .14, stroke: C.blue, 'stroke-width': 3 };
  if (it.form === 'semi') {
    const s = Math.min(270 / (it.l + it.r), 250 / (2 * it.r)), w = it.l * s, h = 2 * it.r * s, x0 = 195 - (it.l + it.r) * s / 2, y0 = 215 - h / 2;
    A.el('path', Object.assign({ d: 'M' + (x0 + w) + ' ' + y0 + 'H' + x0 + 'V' + (y0 + h) + 'H' + (x0 + w) + 'A' + h / 2 + ' ' + h / 2 + ' 0 0 0 ' + (x0 + w) + ' ' + y0 }, FB), A.svg);
    ln(A, [x0 + w, y0], [x0 + w, y0 + h], C.muted, 2, DASH);
    lb([x0 + w / 2, y0 + h], it.l, null, -90); lb([x0, y0 + h / 2], 2 * it.r, null, 180);
    if (V.phase !== 'ask') { ln(A, [x0 + w, y0 + h / 2], [x0 + w + h / 2, y0 + h / 2], C.gold); lb([x0 + w + h / 4, y0 + h / 2], it.r, C.gold, 90); }
    if (done(V)) ttl(A, 'A = ' + it.n + ' + ' + it.p + 'π', C.green);
  } else if (it.form === 'ring') {
    const cx = 185, cy = 218, R = 140, r = Math.max(R * it.r / it.R, 0);
    A.el('circle', Object.assign({ cx, cy, r: R }, FB), A.svg); A.el('circle', { cx, cy, r, fill: C.stage, stroke: C.blue, 'stroke-width': 3 }, A.svg);
    const yg = cy + R + 12; ln(A, [cx - R, yg], [cx + R, yg], C.gold, 2.5, { 'marker-start': 'url(#aG)', 'marker-end': 'url(#aG)' }); lb([cx, yg], 2 * it.R, C.gold, -90, { r0: 10 });
    ln(A, [cx - r, cy], [cx + r, cy], C.teal, 2.5); lb([cx, cy], 2 * it.r, C.teal, r < 40 ? 45 : 90);
    if (done(V)) ttl(A, 'A = ' + it.v + 'π', C.green);
  } else if (it.form === 'turn' && it.sh === 'c') {
    A.el('circle', Object.assign({ cx: 185, cy: 225, r: 135 }, FB), A.svg); ln(A, [50, 225], [320, 225], C.gold, 3); const [t, c] = unk(V, it.v); lb([185, 225], t, c, 90); ttl(A, 'A = ' + it.A + 'π');
  } else if (it.form === 'turn' && it.sh === 't') {
    const s = Math.min(270 / it.g, 250 / it.v), w = it.g * s, h = it.v * s, x0 = 185 - w / 2, y0 = 225 + h / 2, ax = x0 + w * .35;
    poly(A, [[x0, y0], [x0 + w, y0], [ax, y0 - h]], FB); ln(A, [ax, y0], [ax, y0 - h], C.gold, 2.5, DASH); const [t, c] = unk(V, it.v); lb([ax, y0 - h * .3], t, c, 0); lb([x0 + w / 2, y0], it.g, null, -90); ttl(A, 'A = ' + it.A);
  } else if (it.form === 'turn') {
    // the slant is drawn shorter than its length says when the base is small, so the picture stays readable
    const off0 = Math.sqrt(it.s * it.s - it.g * it.g), off = Math.min(off0, it.v * .8 + 1), s = Math.min(270 / (it.v + off), 210 / it.g), w = it.v * s, h = it.g * s, o = off * s, x0 = 190 - (w + o) / 2, y0 = 225 + h / 2, hx = x0 + o;
    poly(A, [[x0, y0], [x0 + w, y0], [x0 + w + o, y0 - h], [hx, y0 - h]], FB); ln(A, [hx, y0], [hx, y0 - h], C.gold, 2.5, DASH); if (hx > x0 + w) ln(A, [x0 + w, y0], [hx, y0], C.muted, 1.5, DASH);
    lb([x0 + o / 2, y0 - h / 2], it.s, C.muted, 180); lb([hx, y0 - h * .55], it.g, C.gold, 0); const [t, c] = unk(V, it.v); lb([x0 + w / 2, y0], t, c, -90); ttl(A, 'A = ' + it.A); lab(A, 190, 392, 'not to scale', C.muted, { 'font-size': 15 });
  } else {
    const s = Math.min(260 / it.a, 260 / it.b), w = it.a * s, h = it.b * s, x0 = 185 - w / 2, y0 = 218 - h / 2, cw = it.c * s, ch = it.e * s;
    poly(A, [[x0, y0], [x0 + w - cw, y0], [x0 + w - cw, y0 + ch], [x0 + w, y0 + ch], [x0 + w, y0 + h], [x0, y0 + h]], FB);
    if (V.phase !== 'ask') { poly(A, [[x0 + w - cw, y0], [x0 + w, y0], [x0 + w, y0 + ch], [x0 + w - cw, y0 + ch]], Object.assign({ fill: C.gold, 'fill-opacity': .08, stroke: C.gold, 'stroke-width': 1.5, class: 'fade' }, DASH)); lb([x0 + w - cw / 2, y0], it.c, C.gold, 90, { r0: 8 }); if (done(V)) lb([x0 + w, y0 + ch / 2], it.e, C.gold, 0); }
    lb([x0 + w / 2, y0 + h], it.a, null, -90); lb([x0, y0 + h / 2], it.b, null, 180); lb([x0 + (w - cw) / 2, y0], it.a - it.c, null, 90); lb([x0 + w, y0 + (ch + h) / 2], it.b - it.e, null, 0);
  }
  flush(A);
}
function drawPrism3(A, it, V) {
  const { a, b, L } = it, P = fit(a, b, Math.max(L, 3), 250, 280), w = Math.max(L, 3), T = P(0, b, 0);
  poly(A, [P(a, 0, 0), P(a, 0, w), P(0, b, w), T], { fill: C.blue, 'fill-opacity': .1, stroke: C.blue, 'stroke-width': 2.5 });
  poly(A, [P(0, 0, 0), P(a, 0, 0), T], { fill: C.blue, 'fill-opacity': .22, stroke: C.blue, 'stroke-width': 2.5 });
  ln(A, P(0, 0, w), P(0, 0, 0), C.blue, 1.5, DASH); ln(A, P(0, 0, w), P(0, b, w), C.blue, 1.5, DASH); ln(A, P(0, 0, w), P(a, 0, w), C.blue, 1.5, DASH);
  const o = P(0, 0, 0); A.el('path', { d: 'M' + (o[0] + 12) + ' ' + o[1] + 'v-12h-12', fill: 'none', stroke: C.text, 'stroke-width': 1.5 }, A.svg);
  const [t, c] = unk(V, b); lb(md(o, T), t, c, 180); lb(md(o, P(a, 0, 0)), a, null, -90); lb(md(P(a, 0, 0), T, .35), it.c, C.gold, 215, { turn: 30 }); lb(md(P(a, 0, 0), P(a, 0, w)), L, null, -35);
  flush(A);
}
function drawSA3(A, it, V) {
  if (it.form === 'leg') return drawPrism3(A, it, V);
  if (it.form === 'net') {
    const w = 190, h = Math.min(130, Math.max(60, w * it.h / (6.28 * it.r))), R = 44, x0 = 180 - w / 2, y0 = 215 - h / 2, fc = { fill: C.teal, 'fill-opacity': .14, stroke: C.teal, 'stroke-width': 2.5 };
    A.el('rect', { x: x0, y: y0, width: w, height: h, fill: C.blue, 'fill-opacity': .14, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
    [y0 - R, y0 + h + R].forEach(cy => A.el('circle', Object.assign({ cx: 180, cy, r: R }, fc), A.svg));
    if (V.phase !== 'ask') { ln(A, [180, y0 - R], [180 + R, y0 - R], C.gold); lb([180 + R, y0 - R], 'r = ' + it.r, C.gold, 0, { r0: 10 }); }
    lb([x0 + w * .25, y0 + h], it.C + 'π', null, -90); lb([x0 + w, y0 + h / 2], it.h, null, 0);
    if (done(V)) ttl(A, 'SA = ' + it.v + 'π', C.green); else lab(A, 60, 392, 'not to scale', C.muted, { 'font-size': 15 });
    return flush(A);
  }
  const find = it.form === 'find';
  ttl(A, find ? 'SA = ' + it.S + (it.sd === 'cyl' ? 'π' : '') : 'no lid');
  if (it.sd === 'cyl') { const c = can(A, it.r, find ? it.v : it.h, { open: !find }); if (find) { canR(A, c, it.r); canH(c, ...unk(V, it.v)); } else { canD(A, c, 2 * it.r); canH(c, it.h); } }
  else { const h = find ? it.v : it.h, P = fit(it.l, h, it.w); block(A, P, 0, 0, 0, it.l, h, it.w, { open: !find }); const [t, c] = find ? unk(V, h) : [h, null]; boxLabs(P, it.l, h, it.w, it.l, t, it.w, c); }
  flush(A);
}
function drawPipe(A, it, V) {
  const c = can(A, it.R, it.h, { dy: 6 }), r = c.R * it.r / it.R, ry = r * .3;
  A.el('path', { d: 'M' + (c.cx - r) + ' ' + c.yt + 'V' + c.yb + 'M' + (c.cx + r) + ' ' + c.yt + 'V' + c.yb, stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, A.svg);
  A.el('ellipse', { cx: c.cx, cy: c.yb, rx: r, ry, fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, A.svg);
  A.el('ellipse', { cx: c.cx, cy: c.yt, rx: r, ry, fill: C.stage, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
  const dim = (y, w, col, t) => { ln(A, [c.cx - w, y], [c.cx + w, y], col, 2.5, { 'marker-start': 'url(#a' + (col === C.gold ? 'G' : 'B') + ')', 'marker-end': 'url(#a' + (col === C.gold ? 'G' : 'B') + ')' }); ln(A, [c.cx - w, y + 4], [c.cx - w, c.yt], col, 1, { 'stroke-dasharray': '3 4' }); ln(A, [c.cx + w, y + 4], [c.cx + w, c.yt], col, 1, { 'stroke-dasharray': '3 4' }); lb([c.cx + w, y], t, col, 0, { r0: 8, turn: 30 }); };
  const top = c.yt - c.ry - 14; dim(top, r, C.teal, 2 * it.r); dim(top - 24, c.R, C.gold, 2 * it.R); canH(c, it.h);
  if (done(V)) lab(A, 190, 20, 'V = ' + it.v + 'π', C.green, { 'font-size': 20 });
  flush(A);
}
function drawPart(A, it, V) {
  const f = it.t / it.b;
  if (it.sd === 'box') {
    const { l, w, H } = it, P = fit(l, H, w, 200, 270, 150), y = f * H, W0 = { fill: C.teal, 'fill-opacity': .3, stroke: C.teal, 'stroke-width': 1.5 };
    block(A, P, 0, 0, 0, l, H, w);
    poly(A, [P(0, 0, 0), P(l, 0, 0), P(l, y, 0), P(0, y, 0)], W0); poly(A, [P(l, 0, 0), P(l, 0, w), P(l, y, w), P(l, y, 0)], W0);
    boxLabs(P, l, H, w, l, H, w);
  } else {
    const c = can(A, it.r, it.H), y = c.yb - f * c.H;
    A.el('path', { d: 'M' + (c.cx - c.R) + ' ' + y + 'V' + c.yb + 'A' + c.R + ' ' + c.ry + ' 0 0 0 ' + (c.cx + c.R) + ' ' + c.yb + 'V' + y + 'A' + c.R + ' ' + c.ry + ' 0 0 1 ' + (c.cx - c.R) + ' ' + y, fill: C.teal, 'fill-opacity': .3, stroke: C.teal, 'stroke-width': 1.5 }, A.svg);
    A.el('ellipse', { cx: c.cx, cy: y, rx: c.R, ry: c.ry, fill: C.teal, 'fill-opacity': .25, stroke: C.teal, 'stroke-width': 1.5 }, A.svg);
    canR(A, c, it.r); canH(c, it.H);
  }
  A.frac(A.svg, 290, 40, it.t, it.b, { fill: C.teal, 'font-size': 22 }); lab(A, 308, 40, 'full', C.teal, { 'text-anchor': 'start', 'font-size': 19 });
  if (done(V)) lab(A, 100, 32, 'V = ' + it.v + (it.pi ? 'π' : ''), C.green, { 'font-size': 22 });
  flush(A);
}
function drawVol3(A, it, V) {
  if (it.form === 'pipe') return drawPipe(A, it, V);
  if (it.form === 'leg') return drawPrism3(A, it, V);
  if (it.form === 'part') return drawPart(A, it, V);
  ttl(A, 'V = ' + it.S + (it.sd === 'box' ? '' : 'π'));
  if (it.sd === 'box') { const P = fit(it.l, it.v, it.w); block(A, P, 0, 0, 0, it.l, it.v, it.w); const [t, c] = unk(V, it.v); boxLabs(P, it.l, it.v, it.w, it.l, t, it.w, c); }
  else if (it.sd === 'cylh') { const c = can(A, it.r, it.v); canD(A, c, 2 * it.r); canH(c, ...unk(V, it.v)); }
  else { const c = can(A, it.v, it.h); canR(A, c, ...unk(V, it.v)); canH(c, it.h); }
  flush(A);
}
function drawThird3(A, it, V) {
  const fin = done(V);
  if (it.form === 'share') {
    const cx = 185, R = 100, yb = 345, H = 235, ry = R * .28, pre = it.sd, val = (t, known) => known ? [t + 'π', C.text] : [fin ? it.v + 'π' : '?', fin ? C.green : C.yellow];
    if (pre === 'rest') A.el('path', { d: 'M' + (cx - R) + ' ' + (yb - H) + 'V' + yb + 'A' + R + ' ' + ry + ' 0 0 0 ' + (cx + R) + ' ' + yb + 'V' + (yb - H) + 'A' + R + ' ' + ry + ' 0 0 1 ' + (cx - R) + ' ' + (yb - H), fill: C.teal, 'fill-opacity': .28, stroke: 'none' }, A.svg);
    A.el('path', { d: 'M' + (cx - R) + ' ' + (yb - H) + 'V' + yb + 'M' + (cx + R) + ' ' + (yb - H) + 'V' + yb, stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, A.svg);
    A.el('ellipse', Object.assign({ cx, cy: yb - H, rx: R, ry, fill: 'none', stroke: C.muted, 'stroke-width': 2 }, DASH), A.svg);
    if (pre === 'rest') A.el('path', { d: 'M' + (cx - R) + ' ' + yb + 'L' + cx + ' ' + (yb - H) + 'L' + (cx + R) + ' ' + yb + 'A' + R + ' ' + ry + ' 0 0 1 ' + (cx - R) + ' ' + yb, fill: C.stage }, A.svg);
    cone(A, cx, yb, R, H, pre === 'rest' ? .02 : .25);
    const cyl = pre === 'cyl' ? val(0, false) : val(it.S, true);
    lab(A, cx, 32, 'cylinder: ' + cyl[0], cyl[1], { 'font-size': 22 });
    if (pre === 'rest') { const [t, c] = val(0, false); lab(A, cx, 398, 'shaded part: ' + t, c, { 'font-size': 20 }); }
    else { const [t, c] = pre === 'cone' ? val(0, false) : val(it.S, true); lab(A, cx, 398, 'cone: ' + t, c, { 'font-size': 20 }); }
    return;
  }
  if (it.form === 'silo') {
    if (it.sd === 'cyl') {
      const R = 90, cx = 165, H = Math.max(70, Math.min(150, 150 * it.H / (it.H + it.k) + 10)), K = Math.max(60, Math.min(130, 260 - H - 40)), yb = 355, yt = yb - H, ry = R * .28;
      A.el('path', { d: 'M' + (cx - R) + ' ' + yt + 'V' + yb + 'A' + R + ' ' + ry + ' 0 0 0 ' + (cx + R) + ' ' + yb + 'V' + yt, fill: C.blue, 'fill-opacity': .12, stroke: C.blue, 'stroke-width': 2.5 }, A.svg);
      A.el('path', { d: 'M' + (cx - R) + ' ' + yb + 'A' + R + ' ' + ry + ' 0 0 1 ' + (cx + R) + ' ' + yb, fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, A.svg);
      const k = cone(A, cx, yt, R, K, .2); ln(A, [cx, yt], k.T, C.teal, 2, DASH); ln(A, [cx, yt], [cx + R, yt], C.gold);
      lb(md([cx, yt], k.T, .45), it.k, C.teal, 180); lb([cx + R, (yt + yb) / 2 + 8], it.H, null, 0); lb([cx + R * .5, yt + ry], it.r, C.gold, -90, { r0: 6 });
    } else {
      const P = fit(6, 11, 6, 190, 285, 160); block(A, P, 0, 0, 0, 6, 6, 6); poly(A, [P(0, 6, 0), P(6, 6, 0), P(6, 6, 6), P(0, 6, 6)], { fill: C.stage, stroke: 'none' });
      const T = pyr(A, P, 6, 6, 5), m = P(3, 6, 3); ln(A, P(0, 6, 0), P(6, 6, 0), C.blue, 2.5); ln(A, P(6, 6, 0), P(6, 6, 6), C.blue, 2.5); ln(A, m, T, C.teal, 2, DASH);
      lb(md(P(0, 0, 0), P(6, 0, 0)), it.s, C.gold, -90); lb(md(P(6, 0, 0), P(6, 0, 6)), it.s, C.gold, -35); lb(md(P(0, 0, 0), P(0, 6, 0)), it.H, null, 180); lb(md(m, T, .4), it.k, C.teal, 180);
    }
    ttl(A, fin ? 'V = ' + it.v + (it.pi ? 'π' : '') : 'not to scale', fin ? C.green : C.muted); return flush(A);
  }
  const slant = it.form === 'slant', rise = (a, h) => Math.max(1, Math.min(2.2, h / a));
  ttl(A, slant ? (fin ? 'V = ' + it.v + (it.pi ? 'π' : '') : '') : 'V = ' + it.S + (it.sd === 'cone' ? 'π' : ''), slant ? C.green : C.muted);
  const h0 = slant ? it.h : it.v, [t, c] = slant ? (V.phase === 'ask' ? ['h', C.yellow] : fin ? [String(it.h), C.green] : ['h', C.yellow]) : unk(V, it.v);
  if (it.sd === 'cone') {
    const a = slant ? it.a : it.r, k = rise(a, h0), R = Math.min(115, 265 / (k + .28)), H = k * R, cx = 175, yb = 225 + H / 2, co = cone(A, cx, yb, R, H);
    ln(A, [cx, yb], co.T, C.yellow, 2, DASH);
    if (slant) { ln(A, [cx - R, yb], [cx + R, yb], C.gold); ln(A, [cx + R, yb], co.T, C.teal, 3); lb([cx + R / 2, yb - H / 2], it.l, C.teal, 35); lb([cx, yb + co.ry], 2 * a, C.gold, -90, { r0: 8 }); }
    else { ln(A, [cx, yb], [cx + R, yb], C.gold); lb([cx + R / 2, yb + co.ry], a, C.gold, -90, { r0: 8 }); }
    lb(md([cx, yb], co.T, .4), t, c, 180);
  } else {
    const S0 = slant ? 2 * it.a : it.s, k = rise(S0 / 2, h0), hh = k * S0 / 2, P = fit(S0, hh, S0, 250, 280), T = pyr(A, P, S0, 0, hh), m = P(S0 / 2, 0, S0 / 2), e = P(S0 / 2, 0, 0);
    ln(A, m, T, C.yellow, 2, DASH);
    if (slant) { ln(A, e, T, C.teal, 3); lb(md(e, T, .3), it.l, C.teal, 180); }
    lb(md(P(0, 0, 0), P(S0, 0, 0), slant ? .75 : .5), S0, C.gold, -90); lb(md(P(S0, 0, 0), P(S0, 0, S0)), S0, C.gold, -35); lb(md(m, T, .35), t, c, 0);
  }
  flush(A);
}
function drawSphere3(A, it, V) {
  const fin = done(V), R = 135, cx = 180, cy = 222;
  if (it.form === 'find' || it.form === 'both') {
    const sa = it.sd === 'sa';
    A.el('circle', { cx, cy, r: R, fill: C.blue, 'fill-opacity': .14, stroke: C.blue, 'stroke-width': 3 }, A.svg);
    A.el('path', { d: 'M' + (cx - R) + ' ' + cy + 'A' + R + ' ' + R * .28 + ' 0 0 0 ' + (cx + R) + ' ' + cy, fill: 'none', stroke: C.blue, 'stroke-width': 1.5 }, A.svg);
    A.el('path', { d: 'M' + (cx - R) + ' ' + cy + 'A' + R + ' ' + R * .28 + ' 0 0 1 ' + (cx + R) + ' ' + cy, fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, A.svg);
    ttl(A, (sa ? 'SA = ' : 'V = ') + it.S + 'π');
    if (it.form === 'both') { if (V.phase !== 'ask') { ln(A, [cx, cy], [cx + R, cy], C.gold); lb([cx + R / 2, cy], fin ? it.r : 'r', C.gold, -90); } lab(A, cx, 392, (sa ? 'V = ' : 'SA = ') + (fin ? it.v + 'π' : '?'), fin ? C.green : C.yellow, { 'font-size': 22 }); }
    else { ln(A, [sa ? cx - R : cx, cy], [cx + R, cy], C.gold, 3); lb([sa ? cx : cx + R / 2, cy], ...unk(V, it.v), -90); }
    return flush(A);
  }
  if (it.form === 'hemi') {
    const yb = 285, ry = R * .26, flat = it.sd === 'sa';
    A.el('path', { d: 'M' + (cx - R) + ' ' + yb + 'A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + yb + 'A' + R + ' ' + ry + ' 0 0 1 ' + (cx - R) + ' ' + yb, fill: C.blue, 'fill-opacity': .16, stroke: C.blue, 'stroke-width': 3 }, A.svg);
    A.el('path', { d: 'M' + (cx - R) + ' ' + yb + 'A' + R + ' ' + ry + ' 0 0 1 ' + (cx + R) + ' ' + yb, fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, A.svg);
    if (flat) A.el('ellipse', { cx, cy: yb, rx: R, ry, fill: C.teal, 'fill-opacity': V.phase === 'ask' ? .12 : .35, stroke: 'none' }, A.svg);
    ln(A, [cx - R, yb], [cx + R, yb], C.gold); lb([cx, yb + ry], 2 * it.r, C.gold, -90, { r0: 8 });
    if (fin) ttl(A, (flat ? 'SA = ' : 'V = ') + it.v + 'π', C.green);
    return flush(A);
  }
  const k = it.h / it.r, r = Math.min(80, 300 / (k + 2)), w = k * r, x0 = 185 - w / 2, x1 = 185 + w / 2, yc = 222;
  A.el('path', { d: 'M' + x0 + ' ' + (yc - r) + 'H' + x1 + 'A' + r + ' ' + r + ' 0 0 1 ' + x1 + ' ' + (yc + r) + 'H' + x0 + 'A' + r + ' ' + r + ' 0 0 1 ' + x0 + ' ' + (yc - r) + 'Z', fill: C.blue, 'fill-opacity': .14, stroke: C.blue, 'stroke-width': 3 }, A.svg);
  [x0, x1].forEach(x => ln(A, [x, yc - r], [x, yc + r], C.blue, 1.5, DASH));
  lb([185, yc + r], it.h, null, -90);
  if (w > 30) ln(A, [x0, yc + r + 8], [x1, yc + r + 8], C.text, 1.5); else lb([185, yc + r], '', null, -90);
  if (it.showD) { ln(A, [x1, yc - r], [x1, yc + r], C.gold, 3); lb([x1, yc], 2 * it.r, C.gold, 0, { r0: 8 }); } else { ln(A, [x1, yc], [x1 + r, yc], C.gold, 3); lb([x1 + r / 2, yc], it.r, C.gold, 90, { r0: 8 }); }
  if (fin) ttl(A, 'V = ' + it.v + 'π', C.green);
  flush(A);
}
function drawComp3(A, it, V) {
  const fin = done(V), hint = V.phase !== 'ask', RED = { fill: C.red, 'fill-opacity': .45, stroke: C.red, 'stroke-width': 2 };
  if (fin) ttl(A, 'SA = ' + (it.form === 'cyl' ? it.n + ' + ' + it.p + 'π' : it.v), C.green);
  if (it.form === 'three') {
    const [a, b, c] = it.b, H = a[2] + b[2] + c[2], P = fit(a[0], H, a[1], 200, 290, 125); let y = 0, px = 0, pz = 0; const bot = P(0, 0, 0);
    [a, b, c].forEach(([l, w, h], i) => {
      const x = (a[0] - l) / 2, z = (a[1] - w) / 2;
      if (i && hint) poly(A, [P(x, y, z), P(x + l, y, z), P(x + l, y, z + w), P(x, y, z + w)], RED);
      block(A, P, x, y, z, l, h, w); if (i && hint) { ln(A, P(x, y, z), P(x + l, y, z), C.red, 4); ln(A, P(x + l, y, z), P(x + l, y, z + w), C.red, 4); }
      const e = P(x + l, y + h / 2, z + w / 2), yy = P(0, y + h / 2, a[1] * .5)[1];
      ln(A, [e[0] + 6, e[1]], [246, e[1]], C.muted, 1, { 'stroke-dasharray': '2 4' });
      lab(A, 250, e[1], l + ' × ' + w + ', ' + h + ' high', null, { 'text-anchor': 'start', 'font-size': 17 }); y += h;
    });
    return;
  }
  if (it.form === 'cubes') {
    const mx = Math.max(...it.cells.map(c => c[0])) + 1, mz = Math.max(...it.cells.map(c => c[1])) + 1, P = fit(mx, 1, mz, 290, 260);
    it.cells.slice().sort((p, q) => q[1] - p[1] || p[0] - q[0]).forEach(([x, z]) => block(A, P, x, 0, z, 1, 1, 1));
    const has = (x, z) => it.cells.some(c => c[0] === x && c[1] === z);
    if (hint) it.cells.forEach(([x, z]) => { if (has(x + 1, z)) { ln(A, P(x + 1, 1, z), P(x + 1, 1, z + 1), C.red, 5); if (!has(x, z - 1) && !has(x + 1, z - 1)) ln(A, P(x + 1, 0, z), P(x + 1, 1, z), C.red, 5); } if (has(x, z + 1)) ln(A, P(x, 1, z + 1), P(x + 1, 1, z + 1), C.red, 5); });
    const f = it.cells.slice().sort((p, q) => p[1] - q[1] || p[0] - q[0])[0]; lb(md(P(f[0], 0, f[1]), P(f[0] + 1, 0, f[1])), it.a, C.gold, -90);
    lab(A, 180, 392, 'equal cubes', C.muted, { 'font-size': 16 }); return flush(A);
  }
  if (it.form === 'hole') {
    const { L, W, H, s } = it, P = fit(L, H, W, 260, 270), x = (L - s) / 2, z = (W - s) / 2, q = y => [P(x, y, z), P(x + s, y, z), P(x + s, y, z + s), P(x, y, z + s)];
    block(A, P, 0, 0, 0, L, H, W);
    q(H).forEach((p, i) => ln(A, p, q(0)[i], hint ? C.gold : C.blue, 1.5, DASH)); poly(A, q(0), Object.assign({ fill: 'none', stroke: hint ? C.gold : C.blue, 'stroke-width': 1.5 }, DASH));
    poly(A, q(H), { fill: '#05070c', stroke: hint ? C.gold : C.blue, 'stroke-width': 2.5 });
    boxLabs(P, L, H, W, L, H, W); lb(md(q(H)[2], q(H)[3]), s, C.gold, 90, { r0: 8 }); lab(A, 180, 392, 'square hole, right through', C.muted, { 'font-size': 16 });
    return flush(A);
  }
  const { L, W, H, r, h } = it, P = fit(L, H + h, W, 250, 270), m = P(L / 2, H, W / 2), R = r * P.s * .8, ry = R * .5, yt = m[1] - Math.max(h * P.s, 26);
  block(A, P, 0, 0, 0, L, H, W);
  if (hint) A.el('ellipse', Object.assign({ cx: m[0], cy: m[1], rx: R, ry }, RED), A.svg);
  A.el('path', { d: 'M' + (m[0] - R) + ' ' + yt + 'V' + m[1] + 'A' + R + ' ' + ry + ' 0 0 0 ' + (m[0] + R) + ' ' + m[1] + 'V' + yt + 'A' + R + ' ' + ry + ' 0 0 0 ' + (m[0] - R) + ' ' + yt, fill: hint ? 'none' : C.stage, stroke: 'none' }, A.svg);
  A.el('path', { d: 'M' + (m[0] - R) + ' ' + yt + 'V' + m[1] + 'A' + R + ' ' + ry + ' 0 0 0 ' + (m[0] + R) + ' ' + m[1] + 'V' + yt, fill: C.teal, 'fill-opacity': .16, stroke: C.teal, 'stroke-width': 2.5 }, A.svg);
  A.el('ellipse', { cx: m[0], cy: yt, rx: R, ry, fill: C.teal, 'fill-opacity': .22, stroke: C.teal, 'stroke-width': 2.5 }, A.svg);
  ln(A, [m[0], yt], [m[0] + R, yt], C.gold); boxLabs(P, L, H, W, L, H, W); lb([m[0], yt - ry], 'r = ' + r, C.gold, 90, { r0: 8 }); lb([m[0] - R, (m[1] + yt) / 2], h, C.teal, 180, { r0: 8 });
  flush(A);
}

/* ME1 area */
function areaRows(it) {
  if (it.form === 'semi') return [
    [S(String(2 * it.r)), S('÷'), S('2'), S('='), S(String(it.r))],
    [S(String(it.l)), S('×'), S(String(2 * it.r)), S('='), S(String(it.n))],
    [S(it.r * it.r + 'π'), S('÷'), S('2'), S('='), S(it.p + 'π')]
  ];
  if (it.form === 'ring') return [
    [S(String(2 * it.R)), S('÷'), S('2'), S('='), S(String(it.R))],
    [S(String(2 * it.r)), S('÷'), S('2'), S('='), S(String(it.r))],
    [S(it.R * it.R + 'π'), S('−'), S(it.r * it.r + 'π'), S('='), S(it.v + 'π')]
  ];
  if (it.form === 'turn' && it.sh === 'c') { const k = Math.round(Math.sqrt(it.A)); return [[S('r'), S('×'), S('r'), S('='), S(String(it.A))], [S('r'), S('='), S(String(k))], [S('2'), S('×'), S(String(k)), S('='), S(String(it.v))]]; }
  if (it.form === 'turn' && it.sh === 't') return [[S('h'), S('×'), S(String(it.g)), S('÷'), S('2'), S('='), S(String(it.A))], [S('h'), S('×'), S(String(it.g)), S('='), S(String(2 * it.A))], [S('h'), S('='), S(String(it.v))]];
  if (it.form === 'turn' && it.sh === 'p') return [[S('b'), S('×'), S(String(it.g)), S('='), S(String(it.A))], [S('b'), S('='), S(String(it.v))]];
  return [
    [S(String(it.a)), S('−'), S(String(it.a - it.c)), S('='), S(String(it.c))],
    [S(String(it.b)), S('−'), S(String(it.b - it.e)), S('='), S(String(it.e))],
    [S(String(it.a)), S('×'), S(String(it.b)), S('−'), S(String(it.c)), S('×'), S(String(it.e)), S('='), S(String(it.v))]
  ];
}
const labSlot = pre => [pre, { k: 'v', label: 'answer', wide: true }];
const T_AREA = {
  id: 'area', code: 'ME1', name: 'Area', sec: 1, q: it => it.form === 'semi' ? 'Area of the shape' : it.form === 'ring' ? 'Area of the ring' : it.form === 'ell' ? 'Area of the L shape' : it.form === 'turn' ? (it.sh === 'c' ? 'Diameter' : it.sh === 't' ? 'Height' : 'Base') : 'Area', kind: 'slots',
  gen: MODEL.genArea, typeOf: typeKey, check: MODEL.checkArea,
  slots: it => it.form === 'semi' ? twoSlot('+') : it.pi ? piSlot() : it.form === 'turn' && it.sh === 'c' ? labSlot('d =') : it.form === 'turn' && it.sh === 't' ? labSlot('h =') : it.form === 'turn' && it.sh === 'p' ? labSlot('b =') : valSlot(),
  answer: it => it.form === 'semi' ? { n: Q.q(it.n), p: Q.q(it.p) } : { v: Q.q(it.v) },
  ready: (r, it) => piReady(MODEL.errsArea, r, it),
  draw(A, it, V) {
    if (it.form) { drawArea3(A, it, V); W(A, areaRows(it), V); return; }
    const hint = V.phase !== 'ask';
    if (it.shape === 'circle') {
      const R = 140; A.el('circle', { cx: 300, cy: 210, r: R, fill: C.blue, 'fill-opacity': hint ? .2 : .08, stroke: C.blue, 'stroke-width': 3 }, A.svg);
      if (it.useD) { A.el('line', { x1: 160, x2: 440, y1: 210, y2: 210, stroke: C.gold, 'stroke-width': 3 }, A.svg); lab(A, 300, 192, 'd = ' + 2 * it.r, C.gold); if (hint) lab(A, 370, 236, 'r = ' + it.r, C.yellow, { class: 'fade' }); }
      else { A.el('line', { x1: 300, x2: 440, y1: 210, y2: 210, stroke: C.gold, 'stroke-width': 3 }, A.svg); lab(A, 370, 192, 'r = ' + it.r, C.gold); }
      A.el('circle', { cx: 300, cy: 210, r: 4, fill: C.text }, A.svg);
      if (hint) lab(A, 600, 380, 'A = π × ' + it.r + ' × ' + it.r + (done(V) ? ' = ' + it.v + 'π' : ''), done(V) ? C.green : C.muted, { 'text-anchor': 'end', class: 'fade' });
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
    if (hint) lab(A, 600, 390, { rect: 'l × w', tri: '½ × b × h', para: 'b × h' }[it.shape] + (done(V) ? ' = ' + it.v : ''), done(V) ? C.green : C.muted, { 'text-anchor': 'end', class: 'fade' });
  }
};

/* ME2 surface area */
function saRows(it) {
  if (it.form === 'open') {
    if (it.sd === 'cyl') { const r = it.r, h = it.h, v = it.v; return [[S(String(2 * r)), S('÷'), S('2'), S('='), S(String(r))], [S(r * r + 'π'), S('+'), S('2'), S('×'), S(r + 'π'), S('×'), S(String(h)), S('='), S(v + 'π')]]; }
    const { l, w, h, v } = it; return [[S(String(l)), S('×'), S(String(w)), S('='), S(String(l * w))], [S('2'), S('×'), S(String(l)), S('×'), S(String(h)), S('='), S(String(2 * l * h))], [S('2'), S('×'), S(String(w)), S('×'), S(String(h)), S('='), S(String(2 * w * h))], [S(String(l * w)), S('+'), S(String(2 * l * h)), S('+'), S(String(2 * w * h)), S('='), S(String(v))]];
  }
  if (it.form === 'find') {
    if (it.sd === 'cyl') { const r = it.r, S0 = it.S, h = it.v, two = 2 * r * r; return [[S('2'), S('×'), S(r * r + 'π'), S('='), S(two + 'π')], [S(S0 + 'π'), S('−'), S(two + 'π'), S('='), S((S0 - two) + 'π')], [S(String(S0 - two)), S('÷'), S(String(2 * r)), S('='), S(String(h))], [S('h'), S('='), S(String(h))]]; }
    const { l, w, S: S0, v: h } = it, two = 2 * l * w; return [[S('2'), S('×'), S(String(l)), S('×'), S(String(w)), S('='), S(String(two))], [S(String(S0)), S('−'), S(String(two)), S('='), S(String(S0 - two))], [S(String(S0 - two)), S('÷'), S(String(2 * (l + w))), S('='), S(String(h))]];
  }
  if (it.form === 'leg') { const { a, b, c, L, v } = it; return [[PW(c, 2), S('−'), PW(a, 2), S('='), PW(b, 2)], [S(String(a)), S('×'), S(String(b)), S('='), S(String(a * b))], [{ open: true }, S(String(a)), S('+'), S(String(b)), S('+'), S(String(c)), { close: true }, S('×'), S(String(L)), S('='), S(String((a + b + c) * L))], [S(String(a * b)), S('+'), S(String((a + b + c) * L)), S('='), S(String(v))]]; }
  const { C, r, h, v } = it; return [[S(String(C)), S('÷'), S('2'), S('='), S(String(r))], [S('2'), S('×'), S(r * r + 'π'), S('='), S(2 * r * r + 'π')], [S(C + 'π'), S('×'), S(String(h)), S('='), S(C * h + 'π')], [S(2 * r * r + 'π'), S('+'), S(C * h + 'π'), S('='), S(v + 'π')]];
}
const T_SA = {
  id: 'sa', code: 'ME2', name: 'Surface area', sec: 2, kind: 'slots',
  q: it => it.form === 'find' ? 'Height' : it.form === 'open' ? 'Surface area, no lid' : it.form === 'net' ? 'Surface area of the cylinder' : 'Surface area of the ' + (it.form === 'leg' ? 'triangular prism' : solidQ(it)),
  gen: MODEL.genSA, typeOf: typeKey, check: MODEL.checkSA,
  slots: it => it.form === 'find' ? labSlot('h =') : it.pi ? piSlot() : valSlot(),
  answer: it => ({ v: Q.q(it.v) }),
  ready: (r, it) => piReady(MODEL.errsSA, r, it),
  draw(A, it, V) { if (it.form) { drawSA3(A, it, V); W(A, saRows(it), V); return; } if (V.phase === 'ask') drawSolid(A, it); else net(A, it, V); }
};

/* ME3 volume */
function volRows(it) {
  if (it.form === 'find') {
    if (it.sd === 'cylh') { const r = it.r, h = it.v; return [[S(String(2 * r)), S('÷'), S('2'), S('='), S(String(r))], [S('h'), S('×'), S(String(r * r)), S('='), S(String(it.S))], [S('h'), S('='), S(String(h))]]; }
    if (it.sd === 'cylr') { const r = it.v; return [[S('r'), S('×'), S('r'), S('×'), S(String(it.h)), S('='), S(String(it.S))], [S('r'), S('×'), S('r'), S('='), S(String(it.S / it.h))], [S('r'), S('='), S(String(r))]]; }
    const { l, w, h } = it; return [[S('h'), S('×'), S(String(l * w)), S('='), S(String(it.S))], [S('h'), S('='), S(String(h))]];
  }
  if (it.form === 'pipe') { const { R, r, h, v } = it; return [[S(String(2 * R)), S('÷'), S('2'), S('='), S(String(R))], [S(String(2 * r)), S('÷'), S('2'), S('='), S(String(r))], [S(R * R + 'π'), S('−'), S(r * r + 'π'), S('='), S((R * R - r * r) + 'π')], [S((R * R - r * r) + 'π'), S('×'), S(String(h)), S('='), S(v + 'π')]]; }
  if (it.form === 'leg') { const { a, b, c, L, v } = it; return [[PW(c, 2), S('−'), PW(a, 2), S('='), PW(b, 2)], [S(String(a)), S('×'), S(String(b)), S('÷'), S('2'), S('='), S(String(a * b / 2))], [S(String(a * b / 2)), S('×'), S(String(L)), S('='), S(String(v))]]; }
  if (it.sd === 'box') { const full = it.l * it.w * it.H, v = it.v; const r1 = [S(String(it.l)), S('×'), S(String(it.w)), S('×'), S(String(it.H)), S('='), S(String(full))]; const r2 = it.t > 1 ? [S(String(full)), S('÷'), S(String(it.b)), S('×'), S(String(it.t)), S('='), S(String(v))] : [S(String(full)), S('÷'), S(String(it.b)), S('='), S(String(v))]; return [r1, r2]; }
  const full = it.r * it.r * it.H, v = it.v; const r1 = [S(it.r * it.r + 'π'), S('×'), S(String(it.H)), S('='), S(full + 'π')]; const r2 = it.t > 1 ? [S(full + 'π'), S('÷'), S(String(it.b)), S('×'), S(String(it.t)), S('='), S(v + 'π')] : [S(full + 'π'), S('÷'), S(String(it.b)), S('='), S(v + 'π')]; return [r1, r2];
}
const T_VOL = {
  id: 'vol', code: 'ME3', name: 'Volume', sec: 3, kind: 'slots',
  q: it => it.form === 'find' ? (it.sd === 'cylr' ? 'Radius' : 'Height') : it.form === 'part' ? 'Volume of the water' : it.form === 'pipe' ? 'Volume of the pipe’s wall' : 'Volume of the ' + (it.form === 'leg' ? 'triangular prism' : solidQ(it)),
  gen: MODEL.genVol, typeOf: typeKey, check: MODEL.checkVol,
  slots: it => it.form === 'find' ? labSlot(it.sd === 'cylr' ? 'r =' : 'h =') : it.pi ? piSlot() : valSlot(),
  answer: it => ({ v: Q.q(it.v) }),
  ready: (r, it) => piReady(MODEL.errsVol, r, it),
  draw(A, it, V) {
    if (it.form) { drawVol3(A, it, V); W(A, volRows(it), V); return; }
    const hint = V.phase !== 'ask'; drawSolid(A, it, { base: hint });
    if (!hint) return;
    const B = it.shape === 'box' ? it.l * it.w : it.shape === 'cyl' ? it.r * it.r : it.a * it.b / 2, h = it.shape === 'tri' ? it.L : it.h;
    lab(A, 40, 40, 'B = ' + (done(V) ? B + (it.pi ? 'π' : '') : '?'), C.gold, { 'text-anchor': 'start', 'font-size': 24, class: 'fade' });
    lab(A, 40, 76, 'V = B × ' + h + (done(V) ? ' = ' + it.v + (it.pi ? 'π' : '') : ''), done(V) ? C.green : C.muted, { 'text-anchor': 'start', 'font-size': 24, class: 'fade' });
  }
};

/* ME4 one third */
function thirdRows(it) {
  if (it.form === 'slant') {
    const { a, h, l, v } = it, cone = it.sd === 'cone';
    return [[PW(l, 2), S('−'), PW(a, 2), S('='), PW(h, 2)], cone ? [S(a * a + 'π'), S('×'), S(String(h)), S('÷'), S('3'), S('='), S(v + 'π')] : [S(String(4 * a * a)), S('×'), S(String(h)), S('÷'), S('3'), S('='), S(String(v))]];
  }
  if (it.form === 'find') {
    const base = it.sd === 'cone' ? it.r * it.r : it.s * it.s, h = it.v;
    return [[S('h'), S('×'), S(String(base)), S('÷'), S('3'), S('='), S(String(it.S))], [S('h'), S('×'), S(String(base)), S('='), S(String(3 * it.S))], [S('h'), S('='), S(String(h))]];
  }
  if (it.form === 'silo') {
    if (it.sd === 'cyl') { const b = it.r * it.r, t = b * it.k / 3, v = it.v; return [[S(b + 'π'), S('×'), S(String(it.H)), S('='), S(b * it.H + 'π')], [S(b + 'π'), S('×'), S(String(it.k)), S('÷'), S('3'), S('='), S(t + 'π')], [S(b * it.H + 'π'), S('+'), S(t + 'π'), S('='), S(v + 'π')]]; }
    const b = it.s * it.s, t = b * it.k / 3, v = it.v; return [[S(String(b)), S('×'), S(String(it.H)), S('='), S(String(b * it.H))], [S(String(b)), S('×'), S(String(it.k)), S('÷'), S('3'), S('='), S(String(t))], [S(String(b * it.H)), S('+'), S(String(t)), S('='), S(String(v))]];
  }
  const S0 = it.S, v = it.v;
  if (it.sd === 'cone') return [[S(S0 + 'π'), S('÷'), S('3'), S('='), S(v + 'π')]];
  if (it.sd === 'cyl') return [[S(S0 + 'π'), S('×'), S('3'), S('='), S(v + 'π')]];
  return [[S(S0 + 'π'), S('÷'), S('3'), S('='), S(S0 / 3 + 'π')], [S(S0 + 'π'), S('−'), S(S0 / 3 + 'π'), S('='), S(v + 'π')]];
}
function drawThird12(A, it, V) {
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
    if (hint) lab(A, 40, 40, 'V = ⅓ × B × h' + (done(V) ? ' = ' + it.v + (it.pi ? 'π' : '') : ''), done(V) ? C.green : C.muted, { 'text-anchor': 'start', 'font-size': 24, class: 'fade' });
}
const T_THIRD = {
  id: 'third', code: 'ME4', name: '⅓ rule', sec: 4, kind: 'slots',
  q: it => it.form === 'find' ? 'Height' : it.form === 'silo' ? 'Volume of the silo' : it.form === 'share' ? (it.sd === 'cone' ? 'Volume of the cone' : it.sd === 'cyl' ? 'Volume of the cylinder' : 'Volume of the shaded part') : 'Volume of the ' + ((it.sd || it.shape) === 'cone' ? 'cone' : 'pyramid'),
  gen: MODEL.genThird, typeOf: typeKey, check: MODEL.checkThird,
  slots: it => it.form === 'find' ? labSlot('h =') : it.pi ? piSlot() : valSlot(),
  answer: it => ({ v: Q.q(it.v) }),
  ready: (r, it) => piReady(MODEL.errsThird, r, it),
  draw(A, it, V) {
    if (!it.form) { drawThird12(A, it, V); return; }
    drawThird3(A, it, V);
    if (it.form === 'share') { if (V.phase !== 'ask') lab(A, 490, 110, 'cone = ⅓ of the cylinder', C.text, { 'font-size': 21, class: 'fade' }); if (done(V)) W(A, thirdRows(it), V); }
    else W(A, thirdRows(it), V);
  }
};

/* ME4 sphere */
function sphereRows(it) {
  if (it.form === 'find') {
    if (it.sd === 'sa') { const r = it.r, S0 = it.S; return [[S('4'), S('×'), S('r'), S('×'), S('r'), S('='), S(String(S0))], [S('r'), S('×'), S('r'), S('='), S(String(S0 / 4))], [S('r'), S('='), S(String(r))], [S('2'), S('×'), S(String(r)), S('='), S(String(2 * r))]]; }
    const r = it.r, S0 = it.S; return [[S('4'), S('×'), PW('r', 3), S('÷'), S('3'), S('='), S(String(S0))], [PW('r', 3), S('='), S(String(S0 * 3 / 4))], [S('r'), S('='), S(String(r))]];
  }
  if (it.form === 'hemi') {
    const r = it.r;
    if (it.sd === 'v') { const full = 4 * r * r * r / 3; return [[S(String(2 * r)), S('÷'), S('2'), S('='), S(String(r))], [S('4'), S('×'), S(r * r * r + 'π'), S('÷'), S('3'), S('='), S(full + 'π')], [S(full + 'π'), S('÷'), S('2'), S('='), S(it.v + 'π')]]; }
    return [[S(String(2 * r)), S('÷'), S('2'), S('='), S(String(r))], [S('4'), S('×'), S(r * r + 'π'), S('÷'), S('2'), S('='), S(2 * r * r + 'π')], [S(2 * r * r + 'π'), S('+'), S(r * r + 'π'), S('='), S(it.v + 'π')]];
  }
  if (it.form === 'both') {
    const r = it.r;
    if (it.sd === 'sa') return [[S('4'), S('×'), S('r'), S('×'), S('r'), S('='), S(String(it.S))], [S('r'), S('='), S(String(r))], [S('4'), S('×'), S(r * r * r + 'π'), S('÷'), S('3'), S('='), S(it.v + 'π')]];
    return [[S('4'), S('×'), PW('r', 3), S('÷'), S('3'), S('='), S(String(it.S))], [S('r'), S('='), S(String(r))], [S('4'), S('×'), S(r * r + 'π'), S('='), S(it.v + 'π')]];
  }
  const r = it.r, h = it.h, full = 4 * r * r * r / 3;
  return [[S(r * r + 'π'), S('×'), S(String(h)), S('='), S(r * r * h + 'π')], [S('4'), S('×'), S(r * r * r + 'π'), S('÷'), S('3'), S('='), S(full + 'π')], [S(r * r * h + 'π'), S('+'), S(full + 'π'), S('='), S(it.v + 'π')]];
}
const T_SPHERE = {
  id: 'sphere', code: 'ME4', name: 'Sphere', sec: 4, kind: 'slots',
  q: it => it.form === 'find' ? (it.sd === 'sa' ? 'Diameter of the sphere' : 'Radius of the sphere') : it.form === 'hemi' ? (it.sd === 'v' ? 'Volume of the half sphere' : 'Surface area of the half sphere, with the flat face') : it.form === 'both' ? (it.sd === 'sa' ? 'Volume of the sphere' : 'Surface area of the sphere') : it.form === 'caps' ? 'Volume of the tank' : (it.what === 'V' ? 'Volume of the sphere' : 'Surface area of the sphere'),
  gen: MODEL.genSphere, typeOf: typeKey, check: MODEL.checkSphere,
  slots: it => it.form === 'find' ? labSlot(it.sd === 'sa' ? 'd =' : 'r =') : piSlot(),
  answer: it => ({ v: Q.q(it.v) }),
  ready: (r, it) => piReady(MODEL.errsSphere, r, it),
  draw(A, it, V) {
    if (it.form) { drawSphere3(A, it, V); W(A, sphereRows(it), V); return; }
    const R = 150, cx = 280, cy = 215, hint = V.phase !== 'ask';
    A.el('circle', { cx, cy, r: R, fill: C.blue, 'fill-opacity': it.what === 'V' ? .22 : .06, stroke: C.blue, 'stroke-width': it.what === 'SA' ? 5 : 3 }, A.svg);
    A.el('ellipse', { cx, cy, rx: R, ry: R * .28, fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, A.svg);
    if (it.useD) { A.el('line', { x1: cx - R, x2: cx + R, y1: cy, y2: cy, stroke: C.gold, 'stroke-width': 3 }, A.svg); lab(A, cx, cy - 18, 'd = ' + 2 * it.r, C.gold); }
    else { A.el('line', { x1: cx, x2: cx + R, y1: cy, y2: cy, stroke: C.gold, 'stroke-width': 3 }, A.svg); lab(A, cx + R / 2, cy - 18, 'r = ' + it.r, C.gold); }
    if (hint) lab(A, 600, 60, it.what === 'V' ? 'V = ⁴⁄₃ π r³' : 'SA = 4 π r²', C.muted, { 'text-anchor': 'end', 'font-size': 24, class: 'fade' });
    if (hint && it.useD) lab(A, 600, 100, 'r = ' + it.r, C.yellow, { 'text-anchor': 'end', class: 'fade' });
    if (done(V)) lab(A, 600, 380, '= ' + it.v + 'π', C.green, { 'text-anchor': 'end', 'font-size': 28, class: 'pop' });
  }
};

/* ME5 composite */
function compRows(it) {
  if (it.form === 'three') {
    const [b1, b2, b3] = it.b, [l1, w1, h1] = b1, [l2, w2, h2] = b2, [l3, w3, h3] = b3;
    const s1 = 2 * (l1 * w1 + l1 * h1 + w1 * h1), s2 = 2 * h2 * (l2 + w2), s3 = 2 * h3 * (l3 + w3);
    return [[S('2'), S('×'), { open: true }, S(String(l1 * w1)), S('+'), S(String(l1 * h1)), S('+'), S(String(w1 * h1)), { close: true }, S('='), S(String(s1))], [S('2'), S('×'), S(String(h2)), S('×'), { open: true }, S(String(l2)), S('+'), S(String(w2)), { close: true }, S('='), S(String(s2))], [S('2'), S('×'), S(String(h3)), S('×'), { open: true }, S(String(l3)), S('+'), S(String(w3)), { close: true }, S('='), S(String(s3))], [S(String(s1)), S('+'), S(String(s2)), S('+'), S(String(s3)), S('='), S(String(it.v))]];
  }
  if (it.form === 'cubes') { const n = it.cells.length, j = it.joins, a = it.a, faces = 6 * n - 2 * j; return [[S('6'), S('×'), S(String(n)), S('='), S(String(6 * n))], [S(String(6 * n)), S('−'), S('2'), S('×'), S(String(j)), S('='), S(String(faces))], [S(String(faces)), S('×'), S(String(a * a)), S('='), S(String(it.v))]]; }
  if (it.form === 'hole') { const { L, W, H, s } = it, S0 = 2 * (L * W + L * H + W * H), op = 2 * s * s, wall = 4 * s * H; return [[S('2'), S('×'), { open: true }, S(String(L * W)), S('+'), S(String(L * H)), S('+'), S(String(W * H)), { close: true }, S('='), S(String(S0))], [S('2'), S('×'), S(String(s)), S('×'), S(String(s)), S('='), S(String(op))], [S('4'), S('×'), S(String(s)), S('×'), S(String(H)), S('='), S(String(wall))], [S(String(S0)), S('−'), S(String(op)), S('+'), S(String(wall)), S('='), S(String(it.v))]]; }
  const { L, W, H, r, h, n, p } = it;
  return [[S('2'), S('×'), { open: true }, S(String(L * W)), S('+'), S(String(L * H)), S('+'), S(String(W * H)), { close: true }, S('='), S(String(n))], [S('2'), S('×'), S(String(r) + 'π'), S('×'), S(String(h)), S('='), S(p + 'π')]];
}
const T_COMP = {
  id: 'comp', code: 'ME5', name: 'Composite', sec: 5, kind: 'slots',
  q: it => it.form === 'three' ? 'Surface area of the stack' : it.form === 'cubes' ? 'Surface area of the cubes' : it.form === 'hole' ? 'Surface area with the hole' : it.form === 'cyl' ? 'Surface area of the tank' : 'Surface area of the whole object',
  gen: MODEL.genComp, typeOf: typeKey, check: MODEL.checkComp,
  slots: it => it.form === 'cyl' ? twoSlot('+') : valSlot(),
  answer: it => it.form === 'cyl' ? { n: Q.q(it.n), p: Q.q(it.p) } : { v: Q.q(it.v) },
  draw(A, it, V) {
    if (it.form) { drawComp3(A, it, V); W(A, compRows(it), V); return; }
    const hint = V.phase !== 'ask', s = Math.min(330 / (it.L + it.W * .5), 250 / (it.H + it.h + it.W * .36 + (hint ? 3 : 0))), x0 = 300 - (it.L + it.W * .5) * s / 2, y0 = 360;
    const P = drawBox(A, { l: it.L, w: it.W, h: it.H }, { s, x0, y0, lL: String(it.L), lW: String(it.W), lH: String(it.H) });
    const ox = (it.L - it.l) / 2, oz = (it.W - it.w) / 2, lift = hint ? 3 : 0;
    if (hint) poly(A, [P(ox, it.H, oz), P(ox + it.l, it.H, oz), P(ox + it.l, it.H, oz + it.w), P(ox, it.H, oz + it.w)], { fill: C.red, 'fill-opacity': .45, stroke: C.red, 'stroke-width': 2, class: 'pulse' });
    const b = P(ox, it.H + lift, oz);
    drawBox(A, { l: it.l, w: it.w, h: it.h }, { s, x0: b[0], y0: b[1], col: C.teal, lL: String(it.l), lW: String(it.w), lH: String(it.h) });
    if (hint) { const q = P(ox, it.H + lift, oz); poly(A, [[q[0], q[1]], P(ox + it.l, it.H + lift, oz), P(ox + it.l, it.H + lift, oz + it.w), P(ox, it.H + lift, oz + it.w)], { fill: C.red, 'fill-opacity': .3, stroke: C.red, 'stroke-width': 2, 'stroke-dasharray': '5 4', class: 'fade' }); }
    if (hint) lab(A, 30, 34, it.s1 + ' + ' + it.s2 + ' − 2 × ' + (it.l * it.w) + (done(V) ? ' = ' + it.v : ''), done(V) ? C.green : C.muted, { 'text-anchor': 'start', 'font-size': 22, class: 'fade' });
  }
};

/* SA or V? */
function wrapText(s, max) { const out = []; let cur = ''; s.split(' ').forEach(w => { if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }); if (cur) out.push(cur); return out; }
const T_JOB = {
  id: 'job', code: 'ME2–3', name: 'SA or V?', sec: 2, kind: 'choice',
  q: it => it.form === 'rate' ? 'To use this, which do you need?' : 'Surface area or volume?',
  gen: MODEL.genJob, typeOf: it => it.form || ('ans:' + it.ans),
  prompt: it => it.form ? '' : '<span style="font-family:inherit;font-size:24px;font-weight:650">' + it.text + '</span>',
  choices: () => [{ v: 'sa', label: 'Surface area' }, { v: 'v', label: 'Volume' }], check: MODEL.checkJob, answer: it => ({ v: it.w || it.ans }),
  draw(A, it, V) {
    if (it.form) {
      const show = V.phase !== 'ask', lines = wrapText(it.text, 42), fs = show ? 26 : it.text.length > 30 ? 28 : 34, y0 = show ? 90 : 210;
      lines.forEach((ln, i) => A.tx(A.svg, 320, y0 + i * (fs + 4), ln, { 'font-size': fs, fill: C.text }));
      if (!show) return;
      if (it.w === 'v') {
        for (let k = 0; k < 4; k++) drawBox(A, { l: 6, w: 4, h: k + 1 }, { s: 40, x0: 160, y0: 360, labels: false, col: C.teal, fill: .1 });
        lab(A, 320, 395, 'fills the inside: cubic units', C.green, { class: 'fade' });
      } else {
        drawBox(A, { l: 6, w: 4, h: 4 }, { s: 40, x0: 160, y0: 360, labels: false, col: C.gold, fill: .05 });
        lab(A, 320, 395, 'covers the outside: square units', C.green, { class: 'fade' });
      }
      return;
    }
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
  key: 'math9-measurement-trainer-v1', course: 'Math 9 · Measurement & Geometry', title: 'Surface Area & Volume',
  levels: 3,
  notes: '../notes/measurement/math9-measurement-notes-v1.html',
  tabs: [T_AREA, T_SA, T_VOL, T_THIRD, T_SPHERE, T_COMP, T_JOB]
};
DRILL.boot(PAGE);
