
/* ===================== PAGE: pictures and tabs ===================== */
const { C } = DRILL;
const { S, PW, NUM } = ROWS;
const done = V => V.phase === 'right' || V.phase === 'show';
const rad = d => d * Math.PI / 180;
function circle(A, cx, cy, R) {
  A.el('circle', { cx, cy, r: R, fill: 'none', stroke: C.blue, 'stroke-width': 3 }, A.svg);
  A.el('circle', { cx, cy, r: 5, fill: C.text }, A.svg);
  A.tx(A.svg, cx + 14, cy - 14, "O", { 'font-size': 18, fill: C.muted, 'font-style': 'italic', class: 'm' });
  return a => [cx + R * Math.cos(rad(a)), cy - R * Math.sin(rad(a))];
}
const seg = (A, p, q, col, w, a) => A.el('line', Object.assign({ x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: col, 'stroke-width': w || 3, 'stroke-linecap': 'round' }, a || {}), A.svg);
const pt = (A, p, col, lab, off) => { A.el('circle', { cx: p[0], cy: p[1], r: 6, fill: col || C.text, stroke: C.stage, 'stroke-width': 2 }, A.svg); if (lab) A.tx(A.svg, p[0] + (off ? off[0] : 0), p[1] + (off ? off[1] : -16), lab, { 'font-size': 18, fill: C.muted, 'font-style': 'italic', class: 'm' }); };
function rightMark(A, at, u, v, s) { s = s || 14; const p1 = [at[0] + u[0] * s, at[1] + u[1] * s], p2 = [p1[0] + v[0] * s, p1[1] + v[1] * s], p3 = [at[0] + v[0] * s, at[1] + v[1] * s]; A.el('path', { d: 'M' + p1 + 'L' + p2 + 'L' + p3, stroke: C.text, 'stroke-width': 2, fill: 'none' }, A.svg); }
// Angle mark at vertex V between rays to P and Q (the smaller turn), with a label.
function angleMark(A, Vx, P, Q, r, col, lab, cls) {
  let a1 = Math.atan2(-(P[1] - Vx[1]), P[0] - Vx[0]), a2 = Math.atan2(-(Q[1] - Vx[1]), Q[0] - Vx[0]);
  let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const s = [Vx[0] + r * Math.cos(a1), Vx[1] - r * Math.sin(a1)], e = [Vx[0] + r * Math.cos(a1 + d), Vx[1] - r * Math.sin(a1 + d)];
  A.el('path', { d: 'M' + s + 'A' + r + ' ' + r + ' 0 0 ' + (d > 0 ? 0 : 1) + ' ' + e, stroke: col, 'stroke-width': 3, fill: 'none', class: cls || null }, A.svg);
  const m = a1 + d / 2, L = r + 22;
  if (lab != null) A.mtx(A.svg, Vx[0] + L * Math.cos(m), Vx[1] - L * Math.sin(m), lab, { 'font-size': 20, fill: col, class: cls || null });
}
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const unit = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };
// A small tick across a segment at its middle (equal lengths).
function tick(A, p, q, col) { const m = mid(p, q), u = unit(p, q), n = [-u[1], u[0]]; seg(A, [m[0] - n[0] * 8, m[1] - n[1] * 8], [m[0] + n[0] * 8, m[1] + n[1] * 8], col || C.text, 2.5); }

/* Level 3 lines of working: on the right of the picture, none while asking, two after a miss, all when done. */
const eq = (L, R) => ({ L, R });
const sq = b => PW(b, 2);
function work(A, rows, V) {
  const n = rows.length, gap = n >= 5 ? 58 : 66, y = Math.max(64, 215 - (n - 1) * gap / 2);
  ROWS.drawEq(A, rows, V, { y, gap, fs: 28, left: 352, right: 632, show: V.phase === 'ask' ? 0 : V.phase === 'wrong' ? Math.min(2, n) : n });
}
// a² = r² − h² = d² ; a = d  (a leg from the hypotenuse and the other leg)
const legRows = (a, r, h, d) => [eq([sq(a)], [sq(r), S('−'), sq(h), S('='), NUM(d * d)]), eq([S(a)], [NUM(d)])];
const hypRows = (a, p, q, o) => [eq([sq(a)], [sq(p), S('+'), sq(q), S('='), NUM(o * o)]), eq([S(a)], [NUM(o)])];

/* CG1 name the part */
const NAMES = { radius: 'Radius', diameter: 'Diameter', chord: 'Chord', tangent: 'Tangent' };
function nameEnds(P, O, kind, a, span) {
  if (kind === 'radius') return [O, P(a)];
  if (kind === 'diameter') return [P(a), P(a + 180)];
  if (kind === 'chord') return [P(a), P(a + span)];
  const T = P(a), u = [-Math.sin(rad(a)), -Math.cos(rad(a))]; return [[T[0] - u[0] * 150, T[1] - u[1] * 150], [T[0] + u[0] * 150, T[1] + u[1] * 150]];
}
function nameAfter(A, it, P, O, p, q, R) {
  const [cx, cy] = O;
  if (it.kind === 'chord') { const M = mid(p, q); seg(A, O, M, C.muted, 2, { 'stroke-dasharray': '5 5', class: 'fade' }); A.mtx(A.svg, (O[0] + M[0]) / 2 + 14, (O[1] + M[1]) / 2, 'misses O', { 'font-size': 16, fill: C.muted, 'text-anchor': 'start', class: 'fade' }); }
  if (it.kind === 'diameter' || it.kind === 'radius') A.el('circle', { cx, cy, r: 13, fill: 'none', stroke: C.green, 'stroke-width': 3, class: 'pop' }, A.svg);
  if (it.kind === 'tangent') { const a = it.form === 'lab' ? it.parts.tangent.angs[0] : it.a, T = P(a); seg(A, O, T, C.muted, 2, { 'stroke-dasharray': '5 5', class: 'fade' }); const ur = [(O[0] - T[0]) / R, (O[1] - T[1]) / R], ut = [-ur[1], ur[0]]; rightMark(A, T, ur, ut); }
  A.mtx(A.svg, 560, 60, NAMES[it.kind], { 'font-size': 30, fill: C.green, class: 'pop' });
}
// Level 3: all four parts in one colour, ends lettered. The tangent runs from its touching point to a lettered point outside.
function drawNameLab(A, it, V) {
  const cx = 300, cy = 215, R = 150, P = circle(A, cx, cy, R), O = [cx, cy], hit = done(V);
  const out = (p, k) => { const u = unit(O, p); return [p[0] + u[0] * (k || 24), p[1] + u[1] * (k || 24) + 6]; };
  const lbl = (p, s) => A.tx(A.svg, p[0], p[1], s, { 'font-size': 20, fill: C.text, 'font-style': 'italic', 'font-weight': 600, class: 'm', 'text-anchor': 'middle' });
  const at = {};
  KIND_ORDER.forEach(k => {
    const pr = it.parts[k], col = hit && k === it.kind ? C.yellow : C.text, w = hit && k === it.kind ? 5 : 3;
    if (k === 'radius') { const E = P(pr.angs[0]); seg(A, O, E, col, w); pt(A, E, col); lbl(out(E), pr.ends[1]); at[k] = [O, E]; }
    if (k === 'diameter' || k === 'chord') { const E1 = P(pr.angs[0]), E2 = P(pr.angs[1]); seg(A, E1, E2, col, w); pt(A, E1, col); pt(A, E2, col); lbl(out(E1), pr.ends[0]); lbl(out(E2), pr.ends[1]); at[k] = [E1, E2]; }
    if (k === 'tangent') {
      const T = P(pr.angs[0]), a = rad(pr.angs[0]), u = [-Math.sin(a), -Math.cos(a)];
      // the outside point goes the way that stays on the stage
      let best = null;
      [1, -1].forEach(sg => [150, 130, 110, 90].forEach(L => { const Q = [T[0] + sg * u[0] * L, T[1] + sg * u[1] * L]; if (!best && Q[0] > 30 && Q[0] < 610 && Q[1] > 30 && Q[1] < 395) best = { Q, sg }; }));
      const { Q, sg } = best || { Q: [T[0] + u[0] * 90, T[1] + u[1] * 90], sg: 1 };
      seg(A, [T[0] - sg * u[0] * 50, T[1] - sg * u[1] * 50], Q, col, w); pt(A, T, col); pt(A, Q, col);
      lbl(out(T), pr.ends[0]); lbl([Q[0] + sg * u[0] * 22, Q[1] + sg * u[1] * 22 + 6], pr.ends[1]); at[k] = [T, Q];
    }
  });
  if (!hit) return;
  const [p, q] = at[it.kind];
  nameAfter(A, it, P, O, p, q, R);
}
const KIND_ORDER = ['diameter', 'chord', 'radius', 'tangent'];
const T_NAME = {
  id: 'name', code: 'CG1', name: 'Name it', sec: 1, q: it => it.form === 'lab' ? it.lab + ' is a…' : 'The yellow part is a…', kind: 'choice',
  gen: MODEL.genName, typeOf: it => (it.form || 'one') + ':' + it.kind,
  choices: () => MODEL.KINDS.map(k => ({ v: k, label: NAMES[k] })),
  check: MODEL.checkName, answer: it => ({ v: it.kind }),
  draw(A, it, V) {
    if (it.form === 'lab') return drawNameLab(A, it, V);
    const cx = 300, cy = 215, R = 150, P = circle(A, cx, cy, R), O = [cx, cy];
    if (it.extra) { const [e1, e2] = nameEnds(P, O, it.extra, it.ea, it.espan); seg(A, e1, e2, C.edge, 3); }
    const [p, q] = nameEnds(P, O, it.kind, it.a, it.span);
    seg(A, p, q, C.yellow, 5);
    if (it.kind !== 'tangent') { if (it.kind !== 'radius') pt(A, p, C.yellow); pt(A, q, C.yellow); } else pt(A, P(it.a), C.yellow);
    if (V.phase === 'ask') return;
    nameAfter(A, it, P, O, p, q, R);
  }
};

/* CG2 chords */
const CHORD_Q = { full: 'Length of the chord', half: 'Half the chord, marked ?', legD: 'Distance from the centre', legH: 'Half the chord, marked ?',
  chord: 'Length of the chord', dist: 'Distance from the centre', radius: 'The radius',
  same: 'Distance between the two chords', opp: 'Distance between the two chords', gap: 'Length of the gap marked ?', diam: 'Diameter of the circle' };
// Levels 1 and 2: one chord below O; it.lab says which lengths are written.
function drawChord12(A, it, V) {
  const cx = 280, cy = 170, R = 150, s = R / it.r, hint = V.phase !== 'ask', lab = it.lab;
  circle(A, cx, cy, R);
  const y = cy + it.d * s, L = [cx - it.h * s, y], Rt = [cx + it.h * s, y], M = [cx, y], O = [cx, cy];
  const pyth = it.form !== 'full' && it.form !== 'half';
  if (hint && pyth) A.el('polygon', { points: [O, M, Rt].map(p => p.join(',')).join(' '), fill: C.gold, 'fill-opacity': .18, class: 'fade' }, A.svg);
  seg(A, L, Rt, C.yellow, 4); seg(A, O, M, C.teal, 3);
  if (lab.r || pyth) seg(A, O, Rt, C.gold, 3);
  rightMark(A, M, [0, -1], [1, 0]);
  pt(A, L, C.yellow); pt(A, Rt, C.yellow);
  if (!pyth) pt(A, M, C.teal, 'M', [-18, -10]);
  const say = (k, v) => lab[k] === '?' ? (done(V) ? MODEL.ans1(v) : '?') : MODEL.ans1(v);
  if (lab.r) A.mtx(A.svg, (O[0] + Rt[0]) / 2 + 16, (O[1] + Rt[1]) / 2 - 12, 'r = ' + say('r', it.r), { 'font-size': 20, fill: C.gold, 'text-anchor': 'start' });
  if (lab.d) A.mtx(A.svg, cx - 16, Math.max((cy + y) / 2, cy + 22), 'd = ' + say('d', it.d), { 'font-size': 20, fill: C.teal, 'text-anchor': 'end' });
  if (lab.c) A.mtx(A.svg, cx, y + 28, 'chord = ' + say('c', 2 * it.h), { 'font-size': 20, fill: C.yellow });
  if (lab.h) A.mtx(A.svg, (M[0] + Rt[0]) / 2, y - 16, say('h', it.h), { 'font-size': 20, fill: C.yellow });
  else if (hint && pyth) A.mtx(A.svg, (M[0] + Rt[0]) / 2, y - 16, MODEL.ans1(it.h), { 'font-size': 18, fill: C.gold, class: 'fade' });
  if (hint && !lab.h && !pyth) A.mtx(A.svg, (M[0] + Rt[0]) / 2, y - 16, MODEL.ans1(it.h), { 'font-size': 18, fill: C.gold, class: 'fade' });
  if (hint) A.mtx(A.svg, 610, 390, pyth ? 'r² = d² + (½ chord)²' : 'the perpendicular from O halves the chord', { 'font-size': 20, fill: C.muted, 'text-anchor': 'end', class: 'fade' });
}
// Level 3: the picture on the left, the working on the right.
function drawChord3(A, it, V) {
  const cx = 175, cy = 215, R = 135, s = R / it.r, O = [cx, cy], hit = done(V), hint = V.phase !== 'ask';
  circle(A, cx, cy, R);
  const lab = (x, y, t, col, anc, cls) => A.mtx(A.svg, x, y, t, { 'font-size': 19, fill: col, 'text-anchor': anc || 'middle', class: cls || null });
  const rLab = (E, t, cls) => { const u = unit(O, E), m = [O[0] + (E[0] - O[0]) * .38, O[1] + (E[1] - O[1]) * .38], n = [u[1], -u[0]]; lab(m[0] + n[0] * 16, m[1] + n[1] * 16, t, C.gold, 'start', cls); };
  const chordAt = (d, h, up) => { const y = cy + (up ? -1 : 1) * d * s, L = [cx - h * s, y], Rt = [cx + h * s, y]; seg(A, L, Rt, C.yellow, 4); pt(A, L, C.yellow); pt(A, Rt, C.yellow); rightMark(A, [cx, y], [0, up ? 1 : -1], [1, 0], 11); return { y, L, Rt }; };
  if (it.form === 'same' || it.form === 'opp') {
    const up2 = it.form === 'opp', c1 = chordAt(it.d1, it.h1, false), c2 = chordAt(it.d2, it.h2, up2);
    const lo = Math.max(c1.y, c2.y), hi = Math.min(c1.y, c2.y), ylo = up2 ? hi : (c1.y < c2.y ? c1.y : c2.y);
    seg(A, [cx, Math.min(cy, hi)], [cx, Math.max(cy, lo)], C.teal, 2.5, { 'stroke-dasharray': '6 5' });
    seg(A, O, c1.Rt, C.gold, 3); rLab(c1.Rt, 'r = ' + it.r);
    if (hint) seg(A, O, c2.Rt, C.gold, 2, { 'stroke-dasharray': '4 5', class: 'fade' });
    // chord lengths: the upper chord's above it, the lower chord's below it
    const [top, bot] = c1.y < c2.y ? [[c1, it.h1], [c2, it.h2]] : [[c2, it.h2], [c1, it.h1]];
    lab(cx - top[1] * s * .5, top[0].y - 12, String(2 * top[1]), C.yellow);
    lab(cx - bot[1] * s * .5, bot[0].y + 26, String(2 * bot[1]), C.yellow);
    // the distance between the chords, on the far left
    const bx = cx - R - 14;
    seg(A, [bx, c1.y], [bx, c2.y], C.pink, 3); seg(A, [bx - 6, c1.y], [bx + 6, c1.y], C.pink, 3); seg(A, [bx - 6, c2.y], [bx + 6, c2.y], C.pink, 3);
    seg(A, [bx, c1.y], c1.L, C.pink, 1.5, { 'stroke-dasharray': '3 5' }); seg(A, [bx, c2.y], c2.L, C.pink, 1.5, { 'stroke-dasharray': '3 5' });
    lab(bx - 8, (c1.y + c2.y) / 2 + 7, hit ? String(it.v) : '?', C.pink, 'end');
    if (hint) { lab(cx + 8, (cy + c1.y) / 2 + 7, 'a', C.teal, 'start', 'fade'); lab(cx + 8, (cy + c2.y) / 2 + 7, 'b', C.teal, 'start', 'fade'); }
    const last = it.form === 'same' ? eq([S('x')], [NUM(Math.max(it.d1, it.d2)), S('−'), NUM(Math.min(it.d1, it.d2)), S('='), NUM(it.v)]) : eq([S('x')], [NUM(it.d1), S('+'), NUM(it.d2), S('='), NUM(it.v)]);
    if (hint) [c1, c2].forEach((c, i) => lab((cx + c.Rt[0]) / 2, c.y + (c.y < cy ? 26 : -10), String(i ? it.h2 : it.h1), C.gold, 'middle', 'fade'));
    work(A, legRows('a', it.r, it.h1, it.d1).concat(legRows('b', it.r, it.h2, it.d2), [last]), V);
    return;
  }
  const c = chordAt(it.d, it.h, false);
  lab(cx - it.h * s * .5, c.y + 26, String(2 * it.h), C.yellow);
  if (hint) lab((cx + c.Rt[0]) / 2, c.y + 26, String(it.h), C.gold, 'middle', 'fade');
  if (it.form === 'gap') {
    const B = [cx, cy + R];
    seg(A, O, [cx, c.y], C.teal, 2.5, { 'stroke-dasharray': '6 5' });
    seg(A, [cx, c.y], B, C.pink, 4); pt(A, B, C.pink);
    lab(cx + 12, (c.y + B[1]) / 2 + 7, hit ? String(it.v) : '?', C.pink, 'start');
    seg(A, O, c.Rt, C.gold, 3); rLab(c.Rt, 'r = ' + it.r);
    if (hint) lab(cx - 10, (cy + c.y) / 2 + 7, 'd', C.teal, 'end', 'fade');
    work(A, legRows('d', it.r, it.h, it.d).concat([eq([S('x')], [NUM(it.r), S('−'), NUM(it.d), S('='), NUM(it.v)])]), V);
    return;
  }
  // diam: the chord and its distance are given; the diameter is drawn across, unlabelled
  seg(A, O, [cx, c.y], C.teal, 3); lab(cx - 10, (cy + c.y) / 2 + 7, String(it.d), C.teal, 'end');
  seg(A, [cx - R, cy], [cx + R, cy], C.pink, 3); pt(A, [cx - R, cy], C.pink); pt(A, [cx + R, cy], C.pink);
  lab(cx + R * .45, cy - 12, hit ? String(it.v) : '?', C.pink);
  if (hint) { seg(A, O, c.Rt, C.gold, 3, { class: 'fade' }); rLab(c.Rt, 'r', 'fade'); }
  work(A, hypRows('r', it.d, it.h, it.r).concat([eq([S('x')], [NUM(2), S('·'), NUM(it.r), S('='), NUM(it.v)])]), V);
}
const T_CHORD = {
  id: 'chord', code: 'CG2', name: 'Chords', sec: 2, q: it => CHORD_Q[it.form], kind: 'slots',
  gen: MODEL.genChord,
  slots: () => ['=', { k: 'v', label: 'answer', wide: true }], check: MODEL.checkChord, answer: it => ({ v: MODEL.ans1(it.v) }),
  draw(A, it, V) { if (it.lab) drawChord12(A, it, V); else drawChord3(A, it, V); }
};

/* CG3 inscribed and central angles */
function drawAngle12(A, it, V) {
  const cx = 300, cy = 215, R = 150, P = circle(A, cx, cy, R), O = [cx, cy];
  const c = it.form === 'diam' ? 180 : it.c, a0 = it.start, Ap = P(a0), Bp = P(a0 + c), Pp = P(a0 + c + (360 - c) / 2), Qp = P(a0 + c + (360 - c) * 0.25);
  const hint = V.phase !== 'ask';
  seg(A, Pp, Ap, C.text, 2.5); seg(A, Pp, Bp, C.text, 2.5);
  pt(A, Ap, C.text, 'A', [Ap[0] < cx ? -16 : 16, Ap[1] < cy ? -14 : 18]); pt(A, Bp, C.text, 'B', [Bp[0] < cx ? -16 : 16, Bp[1] < cy ? -14 : 18]); pt(A, Pp, C.text, 'P', [0, Pp[1] < cy ? -18 : 22]);
  const iv = it.c / 2, ins = it.form === 'toIns' || it.form === 'diam' ? (done(V) ? it.v + '°' : '?') : iv + '°';
  if (it.form === 'diam') { seg(A, Ap, Bp, C.gold, 3); if (hint) A.mtx(A.svg, cx, cy - 26, '180°', { 'font-size': 20, fill: C.gold, class: 'fade' }); }
  else if (it.form !== 'same' || hint) {
    seg(A, O, Ap, C.gold, 3); seg(A, O, Bp, C.gold, 3);
    angleMark(A, O, Ap, Bp, 30, C.gold, it.form === 'toCen' ? (done(V) ? it.c + '°' : '?') : it.c + '°', it.form === 'same' ? 'fade' : null);
  }
  angleMark(A, Pp, Ap, Bp, 34, C.yellow, it.form === 'same' ? iv + '°' : ins);
  if (it.form === 'same') { seg(A, Qp, Ap, C.teal, 2.5); seg(A, Qp, Bp, C.teal, 2.5); pt(A, Qp, C.teal, 'Q', [Qp[0] < cx ? -16 : 16, -12]); angleMark(A, Qp, Ap, Bp, 34, C.teal, done(V) ? it.v + '°' : '?'); }
  if (hint) A.mtx(A.svg, 600, 380, it.form === 'diam' ? '½ · 180° = 90°' : it.form === 'same' ? 'same arc AB, same angle' : 'inscribed = ½ · central', { 'font-size': 20, fill: C.muted, 'text-anchor': 'end', class: 'fade' });
}
const deg = n => S(n + '°');
function drawAngle3(A, it, V) {
  const cx = 175, cy = 200, R = 135, P = circle(A, cx, cy, R), O = [cx, cy], hit = done(V), hint = V.phase !== 'ask';
  const q = hit ? it.v + '°' : '?';
  const off = (p, k) => { const u = unit(O, p); return [u[0] * (k || 20), u[1] * (k || 20) + 6]; };
  if (it.form === 'semi') {
    const A0 = it.flip ? 0 : 180, B0 = it.flip ? 180 : 0, Pa = it.flip ? 180 - 2 * it.a : 2 * it.a;
    const Ap = P(A0), Bp = P(B0), Pp = P(Pa);
    seg(A, Ap, Bp, C.gold, 3); seg(A, Pp, Ap, C.text, 2.5); seg(A, Pp, Bp, C.text, 2.5);
    pt(A, Ap, C.text, 'A', off(Ap)); pt(A, Bp, C.text, 'B', off(Bp)); pt(A, Pp, C.text, 'P', off(Pp));
    angleMark(A, Ap, Pp, Bp, 40, C.teal, it.a + '°'); angleMark(A, Bp, Pp, Ap, 40, C.yellow, q);
    if (hint) { const g = A.el('g', { class: 'fade' }, A.svg), sv = A.svg; A.svg = g; rightMark(A, Pp, unit(Pp, Ap), unit(Pp, Bp), 14); A.svg = sv; A.mtx(A.svg, 20, 395, 'AB is a diameter: 90° at P', { 'font-size': 18, fill: C.muted, 'text-anchor': 'start', class: 'fade' }); }
    work(A, [eq([S('x'), S('+'), deg(90), S('+'), deg(it.a)], [deg(180)]), eq([S('x')], [deg(it.v)])], V);
    return;
  }
  const c = it.c, base = 270 + it.rot, Ap = P(base - c / 2), Bp = P(base + c / 2);
  seg(A, O, Ap, C.gold, 3); seg(A, O, Bp, C.gold, 3); seg(A, Ap, Bp, C.text, 2.5);
  tick(A, O, Ap, C.gold); tick(A, O, Bp, C.gold);
  pt(A, Ap, C.text, 'A', off(Ap)); pt(A, Bp, C.text, 'B', off(Bp));
  angleMark(A, Ap, O, Bp, 36, C.yellow, q);
  if (it.form === 'iso') {
    angleMark(A, O, Ap, Bp, 30, C.gold, c + '°');
    if (hint) angleMark(A, Bp, O, Ap, 36, C.yellow, null, 'fade');
    work(A, [eq([S('2x'), S('+'), deg(c)], [deg(180)]), eq([S('2x')], [deg(180 - c)]), eq([S('x')], [deg(it.v)])], V);
    return;
  }
  const Pp = P(base + 180 + it.rot * .5);
  seg(A, Pp, Ap, C.teal, 2.5); seg(A, Pp, Bp, C.teal, 2.5); pt(A, Pp, C.teal, 'P', off(Pp));
  angleMark(A, Pp, Ap, Bp, 36, C.teal, it.i + '°');
  if (hint) angleMark(A, O, Ap, Bp, 30, C.gold, hit ? c + '°' : null, 'fade');
  work(A, [eq([S('c')], [NUM(2), S('·'), deg(it.i), S('='), deg(c)]), eq([S('2x'), S('+'), deg(c)], [deg(180)]), eq([S('x')], [deg(it.v)])], V);
}
const T_ANGLE = {
  id: 'angle', code: 'CG3', name: 'Angles', sec: 3, q: 'Find the angle marked ?', kind: 'slots',
  gen: MODEL.genAngle,
  slots: () => ['=', { k: 'v', label: 'degrees' }, '°'], check: MODEL.checkAngle, answer: it => ({ v: Q.q(it.v) }),
  draw(A, it, V) { if (it.form === 'iso' || it.form === 'insBase' || it.form === 'semi') drawAngle3(A, it, V); else drawAngle12(A, it, V); }
};

/* CG4 tangent and radius */
const TAN_Q = { ang: 'Find the angle at P', len: 'Length of the tangent PT', op: 'Distance OP',
  out: 'Distance from P to the circle, marked ?', fromOut: 'Length of the tangent PT', diam: 'Distance OP', two: 'Find the angle at P' };
// The radius OT, the tangent at T and the point P on it. o: { O, wide } wide = the stage width the picture may use.
function tanFrame(A, it, O, maxR, maxW) {
  const r = it.form === 'ang' ? 5 : it.r, t = it.form === 'ang' ? 5 * Math.tan(rad(it.x)) : it.t;
  const s = Math.min(maxR / r, maxW / (r + t)), th = rad(100 + (it.a % 30) - 15);
  const T = [O[0] + r * s * Math.cos(th), O[1] - r * s * Math.sin(th)], ut = [Math.sin(th), Math.cos(th)];
  const Pp = [T[0] + ut[0] * t * s, T[1] + ut[1] * t * s];
  A.el('circle', { cx: O[0], cy: O[1], r: r * s, fill: 'none', stroke: C.blue, 'stroke-width': 3 }, A.svg);
  seg(A, [T[0] - ut[0] * 50, T[1] - ut[1] * 50], [Pp[0] + ut[0] * 36, Pp[1] + ut[1] * 36], C.yellow, 3);
  rightMark(A, T, [(O[0] - T[0]) / (r * s), (O[1] - T[1]) / (r * s)], ut, 16);
  return { r, t, s, T, Pp, ut, th };
}
function drawTan12(A, it, V) {
  const O = [150, 230], f = tanFrame(A, it, O, 130, 380), { T, Pp } = f;
  seg(A, O, T, C.gold, 3); seg(A, O, Pp, C.teal, 2.5);
  pt(A, O, C.text, 'O', [-14, 18]); pt(A, T, C.text, 'T', [-4, -16]); pt(A, Pp, C.text, 'P', [16, -12]);
  const hint = V.phase !== 'ask';
  if (it.form === 'ang') {
    angleMark(A, O, T, Pp, 34, C.gold, it.x + '°');
    angleMark(A, Pp, O, T, 40, C.yellow, done(V) ? it.v + '°' : '?');
    if (hint) A.mtx(A.svg, 600, 380, '90° + ' + it.x + '° + ? = 180°', { 'font-size': 22, fill: C.muted, 'text-anchor': 'end', class: 'fade' });
    return;
  }
  A.mtx(A.svg, (O[0] + T[0]) / 2 - 18, (O[1] + T[1]) / 2, 'r = ' + it.r, { 'font-size': 20, fill: C.gold, 'text-anchor': 'end' });
  A.mtx(A.svg, (T[0] + Pp[0]) / 2 + 6, (T[1] + Pp[1]) / 2 - 22, it.form === 'len' ? (done(V) ? MODEL.ans1(it.t) : '?') : String(it.t), { 'font-size': 22, fill: C.yellow });
  A.mtx(A.svg, (O[0] + Pp[0]) / 2 + 10, (O[1] + Pp[1]) / 2 + 24, it.form === 'op' ? (done(V) ? MODEL.ans1(it.o) : '?') : MODEL.ans1(it.o), { 'font-size': 22, fill: C.teal });
  if (hint) A.mtx(A.svg, 600, 380, 'OP² = r² + PT²', { 'font-size': 22, fill: C.muted, 'text-anchor': 'end', class: 'fade' });
}
function drawTan3(A, it, V) {
  const hit = done(V), hint = V.phase !== 'ask', q = v => hit ? String(v) : '?';
  const lab = (x, y, t, col, anc, cls) => A.mtx(A.svg, x, y, t, { 'font-size': 20, fill: col, 'text-anchor': anc || 'middle', class: cls || null });
  if (it.form === 'two') {
    // the whole circle (O.x ≥ r + 20) and P (O.x + OP ≤ 330) stay left of the working
    const h = rad(it.c / 2), r = Math.min(110, 310 / (1 + 1 / Math.cos(h))), O = [r + 20, 215], ph = rad(it.rot), op = r / Math.cos(h);
    const at = a => [O[0] + r * Math.cos(a), O[1] - r * Math.sin(a)];
    const T = at(ph + h), U = at(ph - h), Pp = [O[0] + op * Math.cos(ph), O[1] - op * Math.sin(ph)];
    A.el('circle', { cx: O[0], cy: O[1], r, fill: 'none', stroke: C.blue, 'stroke-width': 3 }, A.svg);
    seg(A, Pp, T, C.yellow, 3); seg(A, Pp, U, C.yellow, 3); seg(A, O, T, C.gold, 3); seg(A, O, U, C.gold, 3);
    rightMark(A, T, unit(T, O), unit(T, Pp), 13); rightMark(A, U, unit(U, O), unit(U, Pp), 13);
    pt(A, O, C.text, 'O', [-16, 6]); pt(A, T, C.text, 'T', [0, -14]); pt(A, U, C.text, 'U', [0, 26]); pt(A, Pp, C.text, 'P', [18, it.c <= 100 ? -10 : 6]);
    angleMark(A, O, T, U, 26, C.gold, it.c + '°');
    // a small ∠O leaves P close to the circle: its label goes just outside P
    const pl = hit ? it.v + '°' : '?';
    if (it.c <= 100) { angleMark(A, Pp, T, U, 30, C.pink, null); lab(Pp[0] + Math.cos(ph) * 34 + 6, Pp[1] - Math.sin(ph) * 34 + 24, pl, C.pink, 'start'); }
    else angleMark(A, Pp, T, U, 38, C.pink, pl);
    if (hint) lab(20, 395, 'OTPU: four angles make 360°', C.muted, 'start', 'fade');
    work(A, [eq([S('x'), S('+'), deg(90), S('+'), deg(90), S('+'), deg(it.c)], [deg(360)]), eq([S('x')], [deg(it.v)])], V);
    return;
  }
  const O = [115, 240], f = tanFrame(A, it, O, 90, 225), { T, Pp, s } = f, u = unit(O, Pp), Qp = [O[0] + u[0] * it.r * s, O[1] + u[1] * it.r * s];
  pt(A, O, C.text, 'O', [-14, 20]); pt(A, T, C.text, 'T', [-4, -16]); pt(A, Pp, C.text, 'P', [16, -12]);
  const ptLab = v => lab((T[0] + Pp[0]) / 2 + 4, (T[1] + Pp[1]) / 2 - 20, v, C.yellow);
  if (it.form === 'out' || it.form === 'fromOut') {
    seg(A, O, T, C.gold, 3); lab((O[0] + T[0]) / 2 - 14, (O[1] + T[1]) / 2 + 4, String(it.r), C.gold, 'end');
    seg(A, O, Qp, C.teal, 2, { 'stroke-dasharray': '6 5' }); seg(A, Qp, Pp, C.pink, 4); pt(A, Qp, C.pink);
    const gm = mid(Qp, Pp), nrm = [u[1], -u[0]];
    lab(gm[0] - nrm[0] * 22, gm[1] - nrm[1] * 22 + 7, it.form === 'out' ? q(it.k) : String(it.k), C.pink);
    ptLab(it.form === 'out' ? String(it.t) : q(it.t));
    if (hint) lab((O[0] + Qp[0]) / 2 - nrm[0] * 20, (O[1] + Qp[1]) / 2 - nrm[1] * 20 + 7, 'r', C.teal, 'middle', 'fade');
    const rows = it.form === 'out'
      ? hypRows('OP', it.r, it.t, it.o).concat([eq([S('x')], [NUM(it.o), S('−'), NUM(it.r), S('='), NUM(it.k)])])
      : [eq([S('OP')], [NUM(it.r), S('+'), NUM(it.k), S('='), NUM(it.o)])].concat(legRows('PT', it.o, it.r, it.t));
    work(A, rows, V);
    return;
  }
  // diam: the diameter through T is given, not the radius
  const far = [2 * O[0] - T[0], 2 * O[1] - T[1]];
  seg(A, far, T, C.gold, 3); pt(A, far, C.gold);
  const dm = mid(O, far); lab(dm[0] + 12, dm[1] + 8, 'diameter ' + 2 * it.r, C.gold, 'start');
  seg(A, O, Pp, C.teal, 2.5); ptLab(String(it.t));
  const om = mid(O, Pp); lab(om[0] + 8, om[1] + 26, q(it.o), C.teal);
  if (hint) lab((O[0] + T[0]) / 2 + 14, (O[1] + T[1]) / 2 + 4, 'r', C.gold, 'start', 'fade');
  work(A, [eq([S('r')], [NUM(2 * it.r), S('÷'), NUM(2), S('='), NUM(it.r)])].concat(hypRows('OP', it.r, it.t, it.o)), V);
}
const T_TAN = {
  id: 'tan', code: 'CG4', name: 'Tangent', sec: 4, q: it => TAN_Q[it.form], kind: 'slots',
  gen: MODEL.genTan,
  slots: it => it.form === 'ang' || it.form === 'two' ? ['=', { k: 'v', label: 'degrees' }, '°'] : ['=', { k: 'v', label: 'length', wide: true }],
  check: MODEL.checkTan, answer: it => ({ v: it.form === 'ang' || it.form === 'two' ? Q.q(it.v) : MODEL.ans1(it.v) }),
  draw(A, it, V) { if (['out', 'fromOut', 'diam', 'two'].indexOf(it.form) >= 0) drawTan3(A, it, V); else drawTan12(A, it, V); }
};

const PAGE = {
  key: 'math9-circle-geometry-trainer-v1', course: 'Math 9 · Measurement & Geometry', title: 'Circle Geometry', levels: 3,
  notes: '../notes/circle-geometry/math9-circle-geometry-notes-answers-v1.html',
  tabs: [T_NAME, T_CHORD, T_ANGLE, T_TAN]
};
DRILL.boot(PAGE);
