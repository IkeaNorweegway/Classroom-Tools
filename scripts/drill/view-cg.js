
/* ===================== PAGE: pictures and tabs ===================== */
const { C } = DRILL;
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
function rightMark(A, at, u, v, s, a) { s = s || 14; const p1 = [at[0] + u[0] * s, at[1] + u[1] * s], p2 = [p1[0] + v[0] * s, p1[1] + v[1] * s], p3 = [at[0] + v[0] * s, at[1] + v[1] * s]; A.el('path', { d: 'M' + p1 + 'L' + p2 + 'L' + p3, stroke: C.text, 'stroke-width': 2, fill: 'none', ...(a || {}) }, A.svg); }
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
const onC = (cx, cy, R, a) => [cx + R * Math.cos(rad(a)), cy - R * Math.sin(rad(a))];
const circ = (A, cx, cy, R) => A.el('circle', { cx, cy, r: R, fill: 'none', stroke: C.blue, 'stroke-width': 3 }, A.svg);
function outLab(A, cx, cy, p, t) { letter([cx, cy], p, t); }
// Level 3 labels are put in after the picture, where they touch nothing (ROWS.free). a: direction in degrees (up is +).
let LATE = [];
const lb = (p, t, col, deg, o) => LATE.push([p, t, col, deg, o || {}]);
const flush = A => { const L = LATE, ink = L.length ? ROWS.inkOf(A) : null; LATE = []; L.forEach(([p, t, col, deg, o]) => ROWS.free(A, p[0], p[1], t, { 'font-size': o.fs || 20, fill: col, class: 'm' }, Object.assign({ ink, dir: deg == null ? null : -rad(deg), box: [14, 14, 376, 406] }, o))); };
const dirOf = (p, q) => Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI;
// the direction halfway between the rays V→P and V→Q
function bis(Vx, P, Q) { const a = dirOf(Vx, P), b = dirOf(Vx, Q); let d = b - a; while (d > 180) d -= 360; while (d < -180) d += 360; return a + d / 2; }
const letter = (O, p, t) => lb(p, t, C.muted, dirOf(O, p), { fs: 18, r0: 10, turn: 30 });
const angLab = (Vx, P, Q, t, col, fit, r) => lb(Vx, t, col, bis(Vx, P, Q), { r0: r || 40, turn: 12, fit, max: 150, clear: 5, cone: Math.max(.05, half(Vx, P, Q) * .8) });
function half(Vx, P, Q) { let d = Math.abs(dirOf(Vx, P) - dirOf(Vx, Q)); if (d > 180) d = 360 - d; return rad(d / 2); }
const hide = (A, V) => V.phase === 'ask' ? { 'stroke-opacity': 0 } : {};
// Level 3 working: picture on the left, rows on the right at x 490.
function W(A, rows, V) {
  flush(A);
  const n = rows.length, show = V.phase === 'ask' ? 0 : V.phase === 'wrong' ? 1 : n;
  const st = r => r.text == null && (r.p || []).some(p => p && (p.n != null || p.top != null));
  const gaps = []; for (let i = 1; i < n; i++) gaps.push(st(rows[i - 1]) || st(rows[i]) ? 90 : 76);
  let y = 210 - gaps.reduce((a, b) => a + b, 0) / 2;
  rows.forEach((r, i) => {
    if (i < show) {
      const col = i === n - 1 ? C.green : (r.col || C.text);
      if (r.text != null) A.mtx(A.svg, 490, y, r.text, { 'font-size': r.fs || 24, fill: col, class: 'fade' });
      else {
        const fs = r.fs || 25, lg = ROWS.log, at = A.svg.childNodes.length;
        ROWS.log = []; const w = ROWS.row(A, 490, y, r.p, fs, 'fade', col); ROWS.log = lg;
        if (w > 250) { while (A.svg.childNodes.length > at) A.svg.removeChild(A.svg.lastChild); ROWS.log = []; ROWS.row(A, 490, y, r.p, Math.max(19, Math.floor(fs * 250 / w)), 'fade', col); ROWS.log = lg; }
        if (lg) lg.push(ROWS.rowHTML(r.p));
      }
    }
    y += i < n - 1 ? gaps[i] : 0;
  });
}
function tick(A, p, q) {
  const m = mid(p, q), dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d * 7, ny = dx / d * 7;
  seg(A, [m[0] - nx, m[1] - ny], [m[0] + nx, m[1] + ny], C.text, 2);
}
function wedge(A, O, a1, sweep, R, col) {
  const p1 = [O[0] + R * Math.cos(rad(a1)), O[1] - R * Math.sin(rad(a1))], p2 = [O[0] + R * Math.cos(rad(a1 + sweep)), O[1] - R * Math.sin(rad(a1 + sweep))];
  A.el('path', { d: 'M' + O + 'L' + p1 + 'A' + R + ' ' + R + ' 0 ' + (sweep > 180 ? 1 : 0) + ' 0 ' + p2 + 'Z', fill: col, 'fill-opacity': .13, stroke: 'none' }, A.svg);
}
function sweepMark(A, O, a1, sweep, lab, col, rr) {  rr = rr || 40;
  const s = [O[0] + rr * Math.cos(rad(a1)), O[1] - rr * Math.sin(rad(a1))], e = [O[0] + rr * Math.cos(rad(a1 + sweep)), O[1] - rr * Math.sin(rad(a1 + sweep))];
  A.el('path', { d: 'M' + s + 'A' + rr + ' ' + rr + ' 0 ' + (sweep > 180 ? 1 : 0) + ' 0 ' + e, stroke: col || C.gold, 'stroke-width': 3, fill: 'none' }, A.svg);
  const m = rad(a1 + sweep / 2);
  A.mtx(A.svg, O[0] + (rr + 22) * Math.cos(m), O[1] - (rr + 22) * Math.sin(m), lab, { 'font-size': 20, fill: col || C.gold });
}

/* CG1 name the part */
const NAMES = { radius: 'Radius', diameter: 'Diameter', chord: 'Chord', tangent: 'Tangent' };
const T_NAME = {
  id: 'name', code: 'CG1', name: 'Name it', sec: 1,
  q: it => it.form === 'arc' ? 'The yellow arc is a…' : it.form === 'ang' ? 'The yellow angle is…' : it.form === 'num' ? 'This segment is a…' : it.form === 'letters' ? { radius: 'OA is a…', diameter: 'BC is a…', chord: 'DE is a…', tangent: 'FG is a…' }[it.part] : 'The yellow part is a…',
  kind: 'choice',
  gen: MODEL.genName,
  choices: it => it.form === 'arc' ? [{ v: 'minor', label: 'Minor arc' }, { v: 'semi', label: 'Semicircle' }, { v: 'major', label: 'Major arc' }]
    : it.form === 'ang' ? [{ v: 'central', label: 'Central' }, { v: 'ins', label: 'Inscribed' }, { v: 'nei', label: 'Neither' }]
    : MODEL.KINDS.map(k => ({ v: k, label: NAMES[k] })),
  check: MODEL.checkName,
  answer: it => it.form === 'arc' ? { v: it.arc } : it.form === 'ang' ? { v: it.ang } : it.part ? { v: it.part } : { v: it.kind },
  draw(A, it, V) {
    if (it.form === 'letters') return drawNameLetters(A, it, V);
    if (it.form === 'num') return drawNameNum(A, it, V);
    if (it.form === 'arc') return drawArcQ(A, it, V);
    if (it.form === 'ang') return drawAngQ(A, it, V);
    drawName2(A, it, V);
  }
};
function drawName2(A, it, V) {
  const cx = 300, cy = 215, R = 150, P = circle(A, cx, cy, R), O = [cx, cy];
  const ends = (kind, a, span) => {
    if (kind === 'radius') return [O, P(a)];
    if (kind === 'diameter') return [P(a), P(a + 180)];
    if (kind === 'chord') return [P(a), P(a + span)];
    const T = P(a), u = [-Math.sin(rad(a)), -Math.cos(rad(a))]; return [[T[0] - u[0] * 150, T[1] - u[1] * 150], [T[0] + u[0] * 150, T[1] + u[1] * 150]];
  };
  if (it.extra) { const [e1, e2] = ends(it.extra, it.ea, it.espan); seg(A, e1, e2, C.edge, 3); }
  const [p, q] = ends(it.kind, it.a, it.span);
  seg(A, p, q, C.yellow, 5);
  if (it.kind !== 'tangent') { if (it.kind !== 'radius') pt(A, p, C.yellow); pt(A, q, C.yellow); } else pt(A, P(it.a), C.yellow);
  if (V.phase === 'ask') return;
  if (it.kind === 'chord') { const M = mid(p, q); seg(A, O, M, C.muted, 2, { 'stroke-dasharray': '5 5', class: 'fade' }); A.mtx(A.svg, (O[0] + M[0]) / 2 + 14, (O[1] + M[1]) / 2, 'misses O', { 'font-size': 16, fill: C.muted, 'text-anchor': 'start', class: 'fade' }); }
  if (it.kind === 'diameter') A.el('circle', { cx, cy, r: 13, fill: 'none', stroke: C.green, 'stroke-width': 3, class: 'pop' }, A.svg);
  if (it.kind === 'radius') A.el('circle', { cx, cy, r: 13, fill: 'none', stroke: C.green, 'stroke-width': 3, class: 'pop' }, A.svg);
  if (it.kind === 'tangent') { const T = P(it.a); seg(A, O, T, C.muted, 2, { 'stroke-dasharray': '5 5', class: 'fade' }); const ur = [(O[0] - T[0]) / R, (O[1] - T[1]) / R], ut = [-ur[1], ur[0]]; rightMark(A, T, ur, ut); }
  A.mtx(A.svg, 560, 60, NAMES[it.kind], { 'font-size': 30, fill: C.green, class: 'pop' });
}

function drawNameLetters(A, it, V) {
  const cx = 320, cy = 210, R = 125, O = [cx, cy], a = it.a, bx = { box: [14, 14, 626, 406] };
  circ(A, cx, cy, R); pt(A, O, C.text);
  const at = d => onC(cx, cy, R, a + d), P1 = at(0), B = at(120), C2 = at(300), D = at(165), E = at(250), T = at(60);
  seg(A, O, P1, C.muted, 3); seg(A, B, C2, C.muted, 3); seg(A, D, E, C.muted, 3);
  const u = [-Math.sin(rad(a + 60)), -Math.cos(rad(a + 60))];
  const F = [T[0] + u[0] * 95, T[1] + u[1] * 95], G = [T[0] - u[0] * 95, T[1] - u[1] * 95];
  seg(A, F, G, C.muted, 3); pt(A, T, C.yellow);
  if (V.phase !== 'ask') { const [p, q] = { radius: [O, P1], diameter: [B, C2], chord: [D, E], tangent: [F, G] }[it.part]; seg(A, p, q, C.green, 5, { class: 'fade' }); if (it.part === 'tangent') pt(A, T, C.green); }
  [['A', P1], ['B', B], ['C', C2], ['D', D], ['E', E], ['T', T], ['F', F], ['G', G]].forEach(([t, p]) => lb(p, t, C.muted, dirOf(O, p), Object.assign({ fs: 18, r0: 10, turn: 30 }, bx)));
  lb(O, 'O', C.muted, a + 180 + 30, { fs: 18, r0: 10 });
  flush(A);
}
function drawNameNum(A, it, V) {
  const cx = 190, cy = 190, R = 130;
  circ(A, cx, cy, R);
  const p = onC(cx, cy, R, 192), q = onC(cx, cy, R, -3);   // always the same slightly-off segment: the picture must not tell
  seg(A, p, q, C.yellow, 5); pt(A, p, C.yellow); pt(A, q, C.yellow);
  lb(mid(p, q), String(it.len), C.yellow, 90, { fs: 22 });
  A.mtx(A.svg, cx, cy + R + 32, 'r = ' + it.r, { 'font-size': 22, fill: C.gold });
  A.mtx(A.svg, cx, 390, 'not to scale', { 'font-size': 15, fill: C.muted });
  flush(A);
  const eq = it.part === 'diameter';
  if (V.phase !== 'ask') W(A, [{ p: [ROWS.S('2'), ROWS.S('×'), ROWS.S(String(it.r)), ROWS.S('='), ROWS.S(String(2 * it.r))] }, ...(eq ? [] : [{ p: [ROWS.S(String(it.len)), ROWS.S('<'), ROWS.S(String(2 * it.r))] }])], { phase: 'show' });
}
function drawArcQ(A, it, V) {
  const cx = 190, cy = 210, R = 140, a1 = it.a, sw = it.sweep, O = [cx, cy];
  circ(A, cx, cy, R);
  const p = onC(cx, cy, R, a1), q = onC(cx, cy, R, a1 + sw);
  A.el('path', { d: 'M' + p + 'A' + R + ' ' + R + ' 0 ' + (sw > 180 ? 1 : 0) + ' 0 ' + q, stroke: C.yellow, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, A.svg);
  seg(A, O, p, C.muted, 2, { 'stroke-dasharray': '5 5' }); seg(A, O, q, C.muted, 2, { 'stroke-dasharray': '5 5' });
  pt(A, p, C.yellow); pt(A, q, C.yellow); pt(A, O, C.text);
  if (V.phase !== 'ask') sweepMark(A, O, a1, sw, sw + '°', C.yellow, 38);
  outLab(A, cx, cy, p, 'A'); outLab(A, cx, cy, q, 'B'); lb(O, 'O', C.muted, a1 + 180 + sw / 2, { fs: 18, r0: 10 }); flush(A);
}
function drawAngQ(A, it, V) {
  const cx = 190, cy = 210, R = 140, O = [cx, cy];
  circ(A, cx, cy, R); pt(A, O, C.text);
  if (it.ang === 'central') {
    const p = onC(cx, cy, R, it.a), q = onC(cx, cy, R, it.a + it.sweep);
    seg(A, O, p, C.yellow, 4); seg(A, O, q, C.yellow, 4);
    angleMark(A, O, p, q, 38, C.yellow, null);
    pt(A, p, C.yellow); pt(A, q, C.yellow); outLab(A, cx, cy, p, 'A'); outLab(A, cx, cy, q, 'B'); lb(O, 'O', C.muted, it.a + it.sweep / 2 + 180, { fs: 18, r0: 10 }); flush(A);
    return;
  }
  if (it.ang === 'ins') {
    const P = onC(cx, cy, R, it.at), A1 = onC(cx, cy, R, it.at + 40), B = onC(cx, cy, R, it.at + 40 + it.sweep);
    seg(A, P, A1, C.yellow, 4); seg(A, P, B, C.yellow, 4);
    angleMark(A, P, A1, B, 34, C.yellow, null);
    pt(A, P, C.yellow); pt(A, A1, C.yellow); pt(A, B, C.yellow);
    outLab(A, cx, cy, P, 'P'); outLab(A, cx, cy, A1, 'A'); outLab(A, cx, cy, B, 'B'); lb(O, 'O', C.muted, it.at + 180, { fs: 18, r0: 10 }); flush(A);
    return;
  }
  const k = 0.4 + (it.sweep - 60) / 100 * 0.25;
  const P = [cx + k * R * Math.cos(rad(it.at)), cy - k * R * Math.sin(rad(it.at))];
  const ray = deg => {
    const ux = Math.cos(rad(deg)), uy = -Math.sin(rad(deg)), px = P[0] - cx, py = P[1] - cy;
    const b = px * ux + py * uy, t = -b + Math.sqrt(b * b - (px * px + py * py - R * R));
    return [P[0] + ux * t, P[1] + uy * t];
  };
  const A1 = ray(it.at + 30), B = ray(it.at + 30 + it.sweep);
  seg(A, P, A1, C.yellow, 4); seg(A, P, B, C.yellow, 4);
  angleMark(A, P, A1, B, 34, C.yellow, null);
  pt(A, P, C.yellow); pt(A, A1, C.yellow); pt(A, B, C.yellow);
  lb(P, 'P', C.muted, it.at + 210 + it.sweep / 2, { fs: 18, r0: 10 }); outLab(A, cx, cy, A1, 'A'); outLab(A, cx, cy, B, 'B'); lb(O, 'O', C.muted, it.at + 180, { fs: 18, r0: 10 }); flush(A);
}

/* CG2 chords */
const T_CHORD = {
  id: 'chord', code: 'CG2', name: 'Chords', sec: 2,
  q: it => it.form === 'diam' ? (it.want === 'chord' ? 'Length of the chord' : 'Distance from O') : it.form === 'para' ? 'Distance between the chords' : it.form === 'move' ? 'Length of chord CD' : it.form === 'depth' ? 'Length of the chord' : ({ chord: 'Length of the chord', dist: 'Distance from the centre', radius: 'The radius' })[it.form],
  kind: 'slots',
  gen: MODEL.genChord,
  slots: () => ['=', { k: 'v', label: 'answer', wide: true }], check: MODEL.checkChord,
  answer: it => ({ v: ['diam', 'para', 'move', 'depth'].indexOf(it.form) >= 0 ? Q.q(it.v) : MODEL.ans1(it.v) }),
  draw(A, it, V) { if (['diam', 'para', 'move', 'depth'].indexOf(it.form) >= 0) return drawChord3(A, it, V); drawChord2(A, it, V); }
};
function drawChord2(A, it, V) {
  const cx = 280, cy = 170, R = 150, s = R / it.r, hint = V.phase !== 'ask';
  circle(A, cx, cy, R);
  const y = cy + it.d * s, L = [cx - it.h * s, y], Rt = [cx + it.h * s, y], M = [cx, y], O = [cx, cy];
  if (hint) A.el('polygon', { points: [O, M, Rt].map(p => p.join(',')).join(' '), fill: C.gold, 'fill-opacity': .18, class: 'fade' }, A.svg);
  seg(A, L, Rt, C.yellow, 4); seg(A, O, M, C.teal, 3); seg(A, O, Rt, C.gold, 3);
  rightMark(A, M, [0, -1], [1, 0]);
  pt(A, L, C.yellow); pt(A, Rt, C.yellow);
  const show = k => done(V) || it.form !== k;
  A.mtx(A.svg, (O[0] + Rt[0]) / 2 + 16, (O[1] + Rt[1]) / 2 - 12, 'r = ' + (show('radius') ? MODEL.ans1(it.r) : '?'), { 'font-size': 20, fill: C.gold, 'text-anchor': 'start' });
  A.mtx(A.svg, cx - 16, Math.max((cy + y) / 2, cy + 22), "d = " + (show('dist') ? MODEL.ans1(it.d) : '?'), { 'font-size': 20, fill: C.teal, 'text-anchor': 'end' });
  A.mtx(A.svg, cx, y + 28, 'chord = ' + (show('chord') ? MODEL.ans1(2 * it.h) : '?'), { 'font-size': 20, fill: C.yellow });
  if (hint && it.form !== 'chord') A.mtx(A.svg, (M[0] + Rt[0]) / 2, y - 16, MODEL.ans1(it.h), { 'font-size': 18, fill: C.gold, class: 'fade' });
  if (hint) A.mtx(A.svg, 610, 390, "r² = d² + (½ chord)²", { 'font-size': 20, fill: C.muted, 'text-anchor': 'end', class: 'fade' });
}
function drawChord3(A, it, V) {
  const cx = 190, cy = 210, R = 150, s = R / it.r, O = [cx, cy], fin = done(V), q = String(it.v);
  const S = (...a) => a.map(x => typeof x === 'object' ? x : ROWS.S(String(x))), sq = n => ROWS.PW(n, 2);
  const ask = (p, deg, o) => lb(p, fin ? q : '?', fin ? C.green : C.yellow, deg, Object.assign({ fit: q }, o));
  const chord = (y, h) => { seg(A, [cx - h * s, y], [cx + h * s, y], C.yellow, 4); };
  const ends = (y, h) => { pt(A, [cx - h * s, y], C.yellow); pt(A, [cx + h * s, y], C.yellow); };
  circ(A, cx, cy, R);
  if (it.form === 'diam') {
    const up = (it.r + it.d) % 2 ? -1 : 1, y = cy + up * it.d * s, wc = it.want === 'chord';
    seg(A, [cx - R, cy], [cx + R, cy], C.muted, 3); chord(y, it.h); seg(A, O, [cx, y], C.teal, 3); rightMark(A, [cx, y], [0, -up], [1, 0]); ends(y, it.h); pt(A, O, C.text);
    const cm = [cx - it.h * s * .5, y];
    if (wc) ask(cm, -up * 90); else lb(cm, String(2 * it.h), C.yellow, -up * 90);
    const dm = [cx, (cy + y) / 2]; if (wc) lb(dm, String(it.d), C.teal, 0); else lb(dm, fin ? q : '?', fin ? C.green : C.teal, 0, { fit: q });
    lb([cx + R * .5, cy], String(2 * it.r), C.muted, up * 90); lb(O, 'O', C.muted, up * 90 + 45, { fs: 18, r0: 10 });
    const rr = S('r', '=', 2 * it.r, '÷', 2, '=', it.r);
    return W(A, wc ? [{ p: rr }, { p: S(sq(it.r), '−', sq(it.d), '=', sq(it.h)) }, { p: S(2, '×', it.h, '=', it.v) }]
      : [{ p: rr }, { p: S(2 * it.h, '÷', 2, '=', it.h) }, { p: S(sq(it.r), '−', sq(it.h), '=', sq(it.d)) }, { p: S('d', '=', it.v) }], V);
  }
  if (it.form === 'para') {
    const opp = it.side === 'opp', y1 = cy - it.d1 * s, y2 = opp ? cy + it.d2 * s : cy - it.d2 * s, gx = 352;
    chord(y1, it.h1); chord(y2, it.h2); seg(A, O, [cx + it.h1 * s, y1], C.gold, 2.5); ends(y1, it.h1); ends(y2, it.h2); pt(A, O, C.text);
    [y1, y2].forEach(y => seg(A, [cx + R * .2, y], [gx + 8, y], C.teal, 1, { 'stroke-dasharray': '3 5', 'stroke-opacity': .6 }));
    A.el('path', { d: 'M' + gx + ' ' + y1 + 'V' + y2, stroke: C.teal, 'stroke-width': 2.5, 'marker-start': 'url(#aB)', 'marker-end': 'url(#aB)' }, A.svg);
    lb([gx, (y1 + y2) / 2], fin ? q : '?', fin ? C.green : C.teal, 0, { fit: q, box: [14, 14, 400, 406], turn: 40 });
    lb([cx + it.h1 * s * .5, (cy + y1) / 2], 'r = ' + it.r, C.gold, opp ? -20 : -20);
    lb([cx - it.h1 * s * .5, y1], String(2 * it.h1), C.yellow, opp || it.d1 > it.d2 ? 90 : -90); lb([cx - it.h2 * s * .5, y2], String(2 * it.h2), C.yellow, opp || it.d2 < it.d1 ? -90 : 90);
    lb(O, 'O', C.muted, 225, { fs: 18, r0: 10 });
    return W(A, [{ p: S(2 * it.h1, '÷', 2, '=', it.h1) }, { p: S(sq(it.r), '−', sq(it.h1), '=', sq(it.d1)) }, { p: S(2 * it.h2, '÷', 2, '=', it.h2) }, { p: S(sq(it.r), '−', sq(it.h2), '=', sq(it.d2)) },
      { p: opp ? S(it.d1, '+', it.d2, '=', it.v) : S(Math.max(it.d1, it.d2), '−', Math.min(it.d1, it.d2), '=', it.v) }], V);
  }
  if (it.form === 'move') {
    const y1 = cy - it.d1 * s, y2 = cy + it.d2 * s;
    chord(y1, it.h1); chord(y2, it.h2); seg(A, O, [cx, y1], C.teal, 3); seg(A, O, [cx, y2], C.teal, 3);
    rightMark(A, [cx, y1], [0, 1], [1, 0]); rightMark(A, [cx, y2], [0, -1], [1, 0]);
    if (fin) seg(A, O, [cx + it.h2 * s, y2], C.gold, 3);
    ends(y1, it.h1); ends(y2, it.h2); pt(A, O, C.text);
    lb([cx - it.h1 * s * .5, y1], String(2 * it.h1), C.yellow, 90); ask([cx - it.h2 * s * .5, y2], -90);
    lb([cx, (cy + y1) / 2], String(it.d1), C.teal, 180); lb([cx, (cy + y2) / 2], String(it.d2), C.teal, 180);
    lb([cx - it.h1 * s, y1], 'A', C.muted, 180, { fs: 18, r0: 10 }); lb([cx + it.h1 * s, y1], 'B', C.muted, 0, { fs: 18, r0: 10 }); lb([cx - it.h2 * s, y2], 'C', C.muted, 180, { fs: 18, r0: 10 }); lb([cx + it.h2 * s, y2], 'D', C.muted, 0, { fs: 18, r0: 10 });
    lb(O, 'O', C.muted, 45, { fs: 18, r0: 10 });
    if (fin) lb([cx + it.h2 * s * .5, (cy + y2) / 2], 'r = ' + it.r, C.gold, 60);
    return W(A, [{ p: S(2 * it.h1, '÷', 2, '=', it.h1) }, { p: S(sq('r'), '=', sq(it.d1), '+', sq(it.h1)) }, { p: S('r', '=', it.r) }, { p: S(sq(it.r), '−', sq(it.d2), '=', sq(it.h2)) }, { p: S(2, '×', it.h2, '=', it.v) }], V);
  }
  const y = cy + it.d * s, foot = [cx, y];
  chord(y, it.h); seg(A, O, foot, C.muted, 2, { 'stroke-dasharray': '5 5' }); rightMark(A, foot, [0, -1], [-1, 0], 12); seg(A, foot, [cx, cy + R], C.gold, 3); seg(A, O, [cx + it.h * s, y], C.gold, 2.5); ends(y, it.h); pt(A, O, C.text); pt(A, [cx, cy + R], C.gold);
  ask([cx - it.h * s * .5, y], 90);
  lb([cx + it.h * s * .5, (cy + y) / 2], String(it.r), C.gold, 40);
  lb([cx, (y + cy + R) / 2], String(it.m), C.gold, -90, { r0: Math.max(14, (cy + R - y) / 2 + 12), turn: 40 });
  if (fin) lb([cx, (cy + y) / 2], String(it.d), C.teal, 180);
  lb(O, 'O', C.muted, 120, { fs: 18, r0: 10 });
  return W(A, [{ p: S('d', '=', it.r, '−', it.m) }, { p: S(sq(it.r), '−', sq(it.d), '=', sq(it.h)) }, { p: S(2, '×', it.h, '=', it.v) }], V);
}

/* CG3 inscribed and central angles */
const T_ANGLE = {
  id: 'angle', code: 'CG3', name: 'Angles', sec: 3, q: 'Find the angle marked ?', kind: 'slots',
  gen: MODEL.genAngle,
  slots: () => ['=', { k: 'v', label: 'degrees' }, '°'], check: MODEL.checkAngle, answer: it => ({ v: Q.q(it.v) }),
  draw(A, it, V) { if (['semi', 'iso', 'major', 'sum'].indexOf(it.form) >= 0) return drawAngle3(A, it, V); drawAngle2(A, it, V); }
};
function drawAngle2(A, it, V) {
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
  if (hint) A.mtx(A.svg, 600, 380, it.form === 'diam' ? '½ × 180° = 90°' : it.form === 'same' ? 'same arc AB, same angle' : 'inscribed = ½ × central', { 'font-size': 20, fill: C.muted, 'text-anchor': 'end', class: 'fade' });
}
function drawAngle3(A, it, V) {
  const cx = 178, cy = 210, R = 134, O = [cx, cy], fin = done(V), st = it.start;
  circ(A, cx, cy, R); pt(A, O, C.text);
  const oLab = (...rays) => lb(O, 'O', C.muted, rays.length ? rays[0] : 225, { fs: 18, r0: 10, turn: 4 });
  const q = it.v + '°', qq = fin ? q : '?', qc = fin ? C.green : C.yellow;
  if (it.form === 'semi') {
    const Ap = onC(cx, cy, R, st + 180), Bp = onC(cx, cy, R, st), Pp = onC(cx, cy, R, st + 2 * it.a);
    seg(A, Ap, Bp, C.muted, 3); seg(A, Ap, Pp, C.text, 2.5); seg(A, Bp, Pp, C.text, 2.5);
    pt(A, Ap, C.text); pt(A, Bp, C.text); pt(A, Pp, C.text);
    outLab(A, cx, cy, Ap, 'A'); outLab(A, cx, cy, Bp, 'B'); outLab(A, cx, cy, Pp, 'P');
    angleMark(A, Ap, Bp, Pp, 36, C.gold); angleMark(A, Bp, Ap, Pp, 34, qc);
    angLab(Ap, Bp, Pp, it.a + '°', C.gold); angLab(Bp, Ap, Pp, qq, qc, q); oLab(st - 90);
    { const L = (z) => Math.hypot(z[0] - Pp[0], z[1] - Pp[1]), u = [(Ap[0] - Pp[0]) / L(Ap), (Ap[1] - Pp[1]) / L(Ap)], v = [(Bp[0] - Pp[0]) / L(Bp), (Bp[1] - Pp[1]) / L(Bp)]; rightMark(A, Pp, u, v, 14, hide(A, V)); }
    return W(A, [{ p: [ROWS.S('180°'), ROWS.S('÷'), ROWS.S('2'), ROWS.S('='), ROWS.S('90°')] },
      { p: [ROWS.S('180°'), ROWS.S('−'), ROWS.S('90°'), ROWS.S('−'), ROWS.S(it.a + '°'), ROWS.S('='), ROWS.S(it.v + '°')] }], V);
  }
  if (it.form === 'iso') {
    const half = 90 - it.a, Ap = onC(cx, cy, R, st + half), Bp = onC(cx, cy, R, st - half), Pp = onC(cx, cy, R, st + 180);
    seg(A, O, Ap, C.gold, 3); seg(A, O, Bp, C.gold, 3); tick(A, O, Ap); tick(A, O, Bp);
    seg(A, Ap, Bp, C.muted, 2.5); seg(A, Pp, Ap, C.text, 2.5); seg(A, Pp, Bp, C.text, 2.5);
    pt(A, Ap, C.text); pt(A, Bp, C.text); pt(A, Pp, C.text);
    outLab(A, cx, cy, Ap, 'A'); outLab(A, cx, cy, Bp, 'B'); outLab(A, cx, cy, Pp, 'P');
    angleMark(A, Ap, O, Bp, 40, C.gold); angleMark(A, Pp, Ap, Bp, 34, qc);
    angLab(Ap, O, Bp, it.a + '°', C.gold); angLab(Pp, Ap, Bp, qq, qc, q); oLab(st + 180);
    return W(A, [{ text: 'OA = OB' },
      { p: [ROWS.S('180°'), ROWS.S('−'), ROWS.S('2'), ROWS.S('×'), ROWS.S(it.a + '°'), ROWS.S('='), ROWS.S((180 - 2 * it.a) + '°')] },
      { p: [ROWS.S((180 - 2 * it.a) + '°'), ROWS.S('÷'), ROWS.S('2'), ROWS.S('='), ROWS.S(it.v + '°')] }], V);
  }
  if (it.form === 'major') {
    const Ap = onC(cx, cy, R, st), Bp = onC(cx, cy, R, st + it.c), Qp = onC(cx, cy, R, st + it.c / 2);
    if (V.phase === 'wrong' || fin) wedge(A, O, st + it.c, 360 - it.c, R, C.gold);
    seg(A, O, Ap, C.gold, 3); seg(A, O, Bp, C.gold, 3);
    seg(A, Qp, Ap, C.text, 2.5); seg(A, Qp, Bp, C.text, 2.5);
    pt(A, Ap, C.text); pt(A, Bp, C.text); pt(A, Qp, C.text);
    outLab(A, cx, cy, Ap, 'A'); outLab(A, cx, cy, Bp, 'B'); outLab(A, cx, cy, Qp, 'Q');
    angleMark(A, O, Ap, Bp, 26, C.gold); angleMark(A, Qp, Ap, Bp, 26, qc);
    angLab(O, Ap, Bp, it.c + '°', C.gold, null, 30); angLab(Qp, Ap, Bp, qq, qc, q, 30); oLab(st + it.c / 2 + 180);
    return W(A, [{ p: [ROWS.S('360°'), ROWS.S('−'), ROWS.S(it.c + '°'), ROWS.S('='), ROWS.S((360 - it.c) + '°')] },
      { p: [ROWS.S((360 - it.c) + '°'), ROWS.S('÷'), ROWS.S('2'), ROWS.S('='), ROWS.S(it.v + '°')] }], V);
  }
  const Ap = onC(cx, cy, R, st), Bp = onC(cx, cy, R, st + it.c), Pp = onC(cx, cy, R, st + it.c + 2 * it.a);
  seg(A, O, Ap, C.gold, 3); seg(A, O, Bp, C.gold, 3);
  seg(A, Ap, Bp, C.text, 2.5); seg(A, Ap, Pp, C.text, 2.5); seg(A, Bp, Pp, C.text, 2.5);
  pt(A, Ap, C.text); pt(A, Bp, C.text); pt(A, Pp, C.text);
  outLab(A, cx, cy, Ap, 'A'); outLab(A, cx, cy, Bp, 'B'); outLab(A, cx, cy, Pp, 'P');
  angleMark(A, O, Ap, Bp, 26, C.gold); angleMark(A, Ap, Pp, Bp, 40, C.teal); angleMark(A, Bp, Ap, Pp, 34, qc);
  angLab(O, Ap, Bp, it.c + '°', C.gold, null, 30); angLab(Ap, Pp, Bp, it.a + '°', C.teal, null, 44); angLab(Bp, Ap, Pp, qq, qc, q); oLab(st + it.c / 2 + 180);
  return W(A, [{ p: [ROWS.S(it.c + '°'), ROWS.S('÷'), ROWS.S('2'), ROWS.S('='), ROWS.S((it.c / 2) + '°')] },
    { p: [ROWS.S('180°'), ROWS.S('−'), ROWS.S((it.c / 2) + '°'), ROWS.S('−'), ROWS.S(it.a + '°'), ROWS.S('='), ROWS.S(it.v + '°')] }], V);
}

/* CG4 tangent and radius */
const T_TAN = {
  id: 'tan', code: 'CG4', name: 'Tangent', sec: 4,
  q: it => it.form === 'near' ? 'Distance PN' : it.form === 'gap' ? 'Length of the tangent PT' : it.form === 'pair' ? (it.want === 'P' ? 'Find the angle at P' : 'Find the angle at O') : it.form === 'kite' ? 'Perimeter of OAPB' : it.form === 'ang' ? 'Find the angle at P' : it.form === 'len' ? 'Length of the tangent PT' : 'Distance OP',
  kind: 'slots',
  gen: MODEL.genTan,
  slots: it => it.form === 'ang' || it.form === 'pair' ? ['=', { k: 'v', label: 'degrees' }, '°'] : ['=', { k: 'v', label: 'length', wide: true }],
  check: MODEL.checkTan,
  answer: it => ({ v: ['near', 'gap', 'pair', 'kite'].indexOf(it.form) >= 0 ? Q.q(it.v) : it.form === 'ang' ? Q.q(it.v) : MODEL.ans1(it.v) }),
  draw(A, it, V) { if (['near', 'gap', 'pair', 'kite'].indexOf(it.form) >= 0) return drawTan3(A, it, V); drawTan2(A, it, V); }
};
function drawTan2(A, it, V) {
  const r = it.form === 'ang' ? 5 : it.r, t = it.form === 'ang' ? 5 * Math.tan(rad(it.x)) : it.t, o = Math.hypot(r, t);
  const s = Math.min(130 / r, 380 / (r + t)), O = [150, 230], th = rad(100 + (it.a % 30) - 15);
  const T = [O[0] + r * s * Math.cos(th), O[1] - r * s * Math.sin(th)], ut = [Math.sin(th), Math.cos(th)];
  const Pp = [T[0] + ut[0] * t * s, T[1] + ut[1] * t * s];
  A.el('circle', { cx: O[0], cy: O[1], r: r * s, fill: 'none', stroke: C.blue, 'stroke-width': 3 }, A.svg);
  pt(A, O, C.text, 'O', [-14, 18]);
  seg(A, [T[0] - ut[0] * 60, T[1] - ut[1] * 60], [Pp[0] + ut[0] * 40, Pp[1] + ut[1] * 40], C.yellow, 3);
  seg(A, O, T, C.gold, 3); seg(A, O, Pp, C.teal, 2.5);
  rightMark(A, T, [(O[0] - T[0]) / (r * s), (O[1] - T[1]) / (r * s)], ut, 16);
  pt(A, T, C.text, 'T', [-4, -16]); pt(A, Pp, C.text, 'P', [16, -12]);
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
  const fin = done(V), pair = it.form === 'pair', q = it.v + (pair ? '°' : ''), qq = fin ? q : '?', qc = fin ? C.green : C.yellow;
  const S = (...a) => a.map(x => typeof x === 'object' ? x : ROWS.S(String(x))), sq = n => ROWS.PW(n, 2);
  // half the angle at O, then the biggest circle that fits (x 22 to 352, y 60 to 360)
  const ph = pair ? rad(it.want === 'P' ? it.c / 2 : (180 - it.c) / 2) : Math.acos(it.r / it.o), k = 1 / Math.cos(ph);
  const R = Math.min(130, 326 / (1 + k)), O = [20 + R + (326 - R * (1 + k)) / 2, 210], Pp = [O[0] + R * k, 210], N = [O[0] + R, 210];
  const T = sg => [O[0] + R * Math.cos(ph), O[1] - sg * R * Math.sin(ph)], A1 = T(1), B1 = T(-1);
  const unit = (p, z) => { const d = Math.hypot(z[0] - p[0], z[1] - p[1]); return [(z[0] - p[0]) / d, (z[1] - p[1]) / d]; };
  const rm = (p, a) => rightMark(A, p, unit(p, O), unit(p, Pp), Math.min(14, R * Math.tan(ph) * .4), a);
  circ(A, O[0], O[1], R);
  if (it.form === 'near' || it.form === 'gap') {
    seg(A, O, N, C.muted, 2.5); seg(A, N, Pp, it.form === 'near' ? C.yellow : C.teal, 4); seg(A, O, A1, C.gold, 3); seg(A, A1, Pp, it.form === 'near' ? C.teal : C.yellow, 4); rm(A1);
    pt(A, O, C.text); pt(A, N, C.text); pt(A, A1, C.text); pt(A, Pp, C.text);
    const tm = mid(A1, Pp), up = 90 - (90 - ph * 180 / Math.PI);
    lb(mid(N, Pp), it.form === 'near' ? qq : String(it.m), it.form === 'near' ? qc : C.teal, -90, { fit: it.form === 'near' ? q : null });
    lb(tm, it.form === 'near' ? String(it.t) : qq, it.form === 'near' ? C.teal : qc, up, { fit: it.form === 'near' ? null : q });
    lb(mid(O, A1), 'r = ' + it.r, C.gold, 180);
    lb(N, 'N', C.muted, -135, { fs: 18, r0: 10 }); lb(A1, 'T', C.muted, 90, { fs: 18, r0: 10 }); lb(Pp, 'P', C.muted, 45, { fs: 18, r0: 10 }); lb(O, 'O', C.muted, -135, { fs: 18, r0: 10 });
    if (it.form === 'near') return W(A, [{ text: 'OP² = ' + it.r + '² + ' + it.t + '²' }, { p: S(sq(it.r), '+', sq(it.t), '=', sq(it.o)) }, { p: S(it.o, '−', it.r, '=', it.v) }], V);
    return W(A, [{ p: S(it.r, '+', it.m, '=', it.o) }, { p: S(sq(it.o), '−', sq(it.r), '=', sq(it.t)) }, { text: 'PT = ' + it.t }], V);
  }
  seg(A, O, A1, C.gold, 3); seg(A, O, B1, C.gold, 3); seg(A, Pp, A1, C.yellow, 4); seg(A, Pp, B1, C.yellow, 4);
  if (!pair) seg(A, O, Pp, C.teal, 2, { 'stroke-dasharray': '6 5' });
  rm(A1, hide(A, V)); rm(B1, hide(A, V));
  [O, A1, B1, Pp].forEach(p => pt(A, p, C.text));
  if (!pair) {
    if (fin) { lb(mid(A1, Pp), String(it.t), C.green, 60); lb(mid(B1, Pp), String(it.t), C.green, -60); }
    lb(mid(O, A1), 'r = ' + it.r, C.gold, 180); A.mtx(A.svg, (O[0] + Pp[0]) / 2, O[1] + R + 36, 'OP = ' + it.o, { 'font-size': 20, fill: C.teal });
  } else {
    const pO = it.want === 'P', mr = Math.min(28, R * .3), m2 = Math.min(28, R * Math.tan(ph) * .35);
    angleMark(A, O, A1, B1, mr, pO ? C.gold : qc); angleMark(A, Pp, A1, B1, m2, pO ? qc : C.gold);
    angLab(O, A1, B1, pO ? it.c + '°' : qq, pO ? C.gold : qc, pO ? null : q, mr + 5); angLab(Pp, A1, B1, pO ? qq : it.c + '°', pO ? qc : C.gold, pO ? q : null, m2 + 5);
  }
  lb(A1, 'A', C.muted, 90, { fs: 18, r0: 10 }); lb(B1, 'B', C.muted, -90, { fs: 18, r0: 10 }); lb(Pp, 'P', C.muted, 0, { fs: 18, r0: 10 }); lb(O, 'O', C.muted, 180, { fs: 18, r0: 10 });
  if (!pair) return W(A, [{ text: 'PA² = ' + it.o + '² − ' + it.r + '²' }, { p: S(sq(it.o), '−', sq(it.r), '=', sq(it.t)) }, { p: S(2, '×', it.r, '+', 2, '×', it.t, '=', it.v) }], V);
  return W(A, [{ p: S('90°', '+', '90°', '=', '180°') }, { p: S('360°', '−', '180°', '−', it.c + '°', '=', it.v + '°') }], V);
}

const PAGE = {
  key: 'math9-circle-geometry-trainer-v1', course: 'Math 9 · Measurement & Geometry', title: 'Circle Geometry', levels: 3,
  notes: '../notes/circle-geometry/math9-circle-geometry-notes-v1.html',
  tabs: [T_NAME, T_CHORD, T_ANGLE, T_TAN]
};
DRILL.boot(PAGE);
