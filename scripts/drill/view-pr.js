
/* ===================== PAGE: pictures and tabs ===================== */
const { C, qHTML } = DRILL;
const done = V => V.phase === 'right' || V.phase === 'show';
const lab = (A, x, y, s, col, a) => A.mtx(A.svg, x, y, s, Object.assign({ 'font-size': 20, fill: col || C.text }, a || {}));
const CC = { red: C.red, blue: C.blue, green: C.green };
const word = (c, s) => '<span style="color:' + (CC[c] || 'inherit') + ';font-family:inherit;font-weight:700">' + (s || c) + '</span>';
// A bag of marbles centred at cx. list = colour names. ring(i) marks a marble.
function bag(A, cx, cy, list, o) {
  o = o || {}; const per = o.per || 4, rows = Math.ceil(list.length / per), w = per * 40 + 40, h = rows * 40 + 50;
  A.el('path', { d: 'M' + (cx - w / 2) + ' ' + (cy - h / 2 + 20) + 'Q' + (cx - w / 2 - 14) + ' ' + (cy + h / 2) + ' ' + cx + ' ' + (cy + h / 2) + 'Q' + (cx + w / 2 + 14) + ' ' + (cy + h / 2) + ' ' + (cx + w / 2) + ' ' + (cy - h / 2 + 20), fill: C.panel, stroke: C.muted, 'stroke-width': 2 }, A.svg);
  A.el('path', { d: 'M' + (cx - w / 2 + 6) + ' ' + (cy - h / 2 + 18) + 'Q' + cx + ' ' + (cy - h / 2) + ' ' + (cx + w / 2 - 6) + ' ' + (cy - h / 2 + 18), stroke: C.muted, 'stroke-width': 2, fill: 'none' }, A.svg);
  list.forEach((c, i) => {
    const x = cx - (Math.min(per, list.length - Math.floor(i / per) * per) - 1) * 20 + (i % per) * 40, y = cy - h / 2 + 48 + Math.floor(i / per) * 40;
    const gone = o.gone && o.gone.includes(i);
    A.el('circle', { cx: x, cy: y, r: 15, fill: CC[c], 'fill-opacity': gone ? .12 : .85, stroke: gone ? CC[c] : C.stage, 'stroke-width': 2, 'stroke-dasharray': gone ? '4 4' : null }, A.svg);
    if (o.ring && o.ring(c, i)) A.el('circle', { cx: x, cy: y, r: 20, fill: 'none', stroke: C.yellow, 'stroke-width': 3, class: 'pop' }, A.svg);
  });
}
const bagList = counts => ['red', 'blue', 'green'].flatMap(c => Array(counts[c] || 0).fill(c));
const CN = { R: 'red', B: 'blue', G: 'green' };
const valSlot = () => ['=', { k: 'v', label: 'probability', wide: true }];

/* PR1 probability */
const T_PROB = {
  id: 'prob', code: 'PR1', name: 'Probability', sec: 1, q: it => it.type === 'run' ? 'Experimental probability' : 'Find the probability', kind: 'slots',
  gen: MODEL.genProb,
  prompt: it => it.type === 'run' ? ICON[it.exp] + ' ' + it.hits + ' ' + it.ev + ' in ' + it.trials + ' tries'
    : 'P(' + (it.type === 'bag' ? word(it.ask) : it.type === 'or' ? word(it.pair[0]) + ' or ' + word(it.pair[1]) : '<span style="font-family:inherit;font-weight:700">' + it.ev + '</span>') + ')',
  slots: valSlot, check: MODEL.checkProb, answer: it => ({ v: it.v }),
  draw(A, it, V) {
    const hint = V.phase !== 'ask';
    if (it.type === 'run') {   // the results: one cell per try, the hits shaded
      const per = 25, rows = Math.ceil(it.trials / per), cw = 20, x0 = 320 - per * cw / 2, y0 = 200 - rows * 13;
      for (let i = 0; i < it.trials; i++) A.el('rect', { x: x0 + (i % per) * cw + 1, y: y0 + Math.floor(i / per) * 26, width: cw - 2, height: 22, rx: 3, fill: i < it.hits ? C.blue : C.stage, 'fill-opacity': i < it.hits ? .55 : 1, stroke: C.edge }, A.svg);
      lab(A, 320, y0 - 24, it.hits + ' ' + it.ev + ' out of ' + it.trials + ' tries', C.blue, { 'font-size': 19 });
      if (hint) lab(A, 320, 330, 'in theory ' + Q.str(it.th) + ', but these are the results', C.muted, { class: 'fade', 'font-size': 18 });
      if (done(V)) lab(A, 320, 372, 'P = ' + it.hits + '/' + it.trials + (Q.str(it.v) !== it.hits + '/' + it.trials ? ' = ' + Q.str(it.v) : ''), C.green, { 'font-size': 26, class: 'fade' });
      return;
    }
    if (it.type === 'or') {
      bag(A, 320, 190, bagList(it.counts), { ring: hint ? c => it.pair.includes(c) : null });
      if (hint) lab(A, 320, 330, it.counts[it.pair[0]] + ' + ' + it.counts[it.pair[1]] + ' favourable out of ' + it.n, C.muted, { class: 'fade' });
      if (done(V)) lab(A, 320, 372, 'P = ' + Q.str(it.v), C.green, { 'font-size': 26, class: 'fade' });
      return;
    }
    if (it.type === 'bag') bag(A, 320, 190, bagList(it.counts), { ring: hint ? c => c === it.ask : null });
    else for (let k = 1; k <= 6; k++) { const x = 320 + (k - 3.5) * 80, fav = it.fav.includes(k); A.el('rect', { x: x - 30, y: 150, width: 60, height: 60, rx: 10, fill: C.panel, stroke: hint && fav ? C.yellow : C.muted, 'stroke-width': hint && fav ? 4 : 2 }, A.svg); lab(A, x, 181, String(k), C.text, { 'font-size': 28 }); }
    if (hint) lab(A, 320, 330, (it.type === 'bag' ? it.counts[it.ask] : it.fav.length) + ' favourable out of ' + it.n, C.muted, { class: 'fade' });
    if (done(V)) lab(A, 320, 372, 'P = ' + Q.str(it.v), C.green, { 'font-size': 26, class: 'fade' });
  }
};

/* PR1 complement */
const T_NOT = {
  id: 'not', code: 'PR1', name: 'Not', sec: 1, q: it => it.form === 'three' ? 'Three outcomes: P(C)' : 'P(not A)', kind: 'slots',
  gen: MODEL.genNot,
  prompt: it => { const f = x => it.form === 'dec' || it.dec ? String(Q.val(x)) : qHTML(x); return it.form === 'three' ? 'P(A) = ' + f(it.p) + ', P(B) = ' + f(it.p2) : 'P(A) = ' + f(it.p); },
  slots: valSlot, check: MODEL.checkNot, answer: it => ({ v: it.form === 'dec' || it.dec ? String(Q.val(it.v)) : it.v }),
  draw(A, it, V) {
    if (it.form === 'three') {   // one bar: A, B and the missing C fill 1 whole
      const x0 = 60, W = 520, y = 180, a = Q.val(it.p), b = Q.val(it.p2), f = x => it.dec ? String(Q.val(x)) : Q.str(x);
      [[0, a, C.blue, 'A', f(it.p)], [a, b, C.teal, 'B', f(it.p2)], [a + b, 1 - a - b, C.gold, 'C', done(V) ? f(it.v) : '?']].forEach(([s0, w, col, nm, t], k) => {
        A.el('rect', { x: x0 + W * s0, y, width: W * w, height: 60, fill: k === 2 && V.phase === 'ask' ? C.stage : col, 'fill-opacity': .3, stroke: col, 'stroke-width': 2 }, A.svg);
        lab(A, x0 + W * (s0 + w / 2), y + 31, nm, col); lab(A, x0 + W * (s0 + w / 2), y - 26 - (k === 1 && w < .12 ? 24 : 0), t, k === 2 && done(V) ? C.green : col);
      });
      lab(A, x0, y + 90, '0', C.muted); lab(A, x0 + W, y + 90, '1', C.muted);
      if (V.phase !== 'ask') lab(A, 320, 360, 'C = 1 − (A + B)', C.muted, { class: 'fade' });
      return;
    }
    const x0 = 60, W = 520, p = Q.val(it.p), y = 180;
    A.el('rect', { x: x0, y, width: W * p, height: 60, fill: C.blue, 'fill-opacity': .35, stroke: C.blue, 'stroke-width': 2 }, A.svg);
    A.el('rect', { x: x0 + W * p, y, width: W * (1 - p), height: 60, fill: V.phase !== 'ask' ? C.gold : C.stage, 'fill-opacity': .3, stroke: C.gold, 'stroke-width': 2 }, A.svg);
    lab(A, x0 + W * p / 2, y + 31, 'A', C.blue); lab(A, x0 + W * p + W * (1 - p) / 2, y + 31, 'not A', C.gold);
    lab(A, x0, y + 90, '0', C.muted); lab(A, x0 + W, y + 90, '1', C.muted);
    lab(A, x0 + W * p / 2, y - 26, it.form === 'dec' ? String(p) : Q.str(it.p), C.blue);
    lab(A, x0 + W * p + W * (1 - p) / 2, y - 26, done(V) ? (it.form === 'dec' ? String(Q.val(it.v)) : Q.str(it.v)) : '?', done(V) ? C.green : C.gold);
    if (V.phase !== 'ask') lab(A, 320, 360, 'the two parts make 1 whole', C.muted, { class: 'fade' });
  }
};

/* PR1 expected count */
const T_EXP = {
  id: 'exp', code: 'PR1', name: 'Expected', sec: 1, q: it => it.form === 'trials' ? 'How many trials?' : 'Expected count in the long run', kind: 'slots',
  gen: MODEL.genExp,
  prompt: it => it.form === 'trials' ? 'P = ' + qHTML(it.p) + ', expected ' + it.k + ' times' : 'P = ' + (it.form === 'dec' ? String(Q.val(it.p)) : qHTML(it.p)) + ', ' + it.n + ' trials',
  slots: it => it.form === 'trials' ? ['=', { k: 'v', label: 'trials', wide: true }, 'trials'] : ['≈', { k: 'v', label: 'expected count', wide: true }], check: MODEL.checkExp, answer: it => ({ v: MODEL.EXPS && Number.isInteger(it.v) ? String(it.v) : (Math.round(it.v * 10) / 10).toString() }),
  draw(A, it, V) {
    const x0 = 80, W = 480, s = W / it.n, y = 200;
    A.el('rect', { x: x0, y: y - 20, width: W, height: 40, rx: 6, fill: 'none', stroke: C.muted, 'stroke-width': 2 }, A.svg);
    if (it.form === 'trials') {   // the length of the run is what is asked; the expected count is a share of it
      lab(A, x0, y + 46, '0', C.muted); lab(A, x0 + W, y + 46, done(V) ? String(it.n) : '?', done(V) ? C.green : C.gold); lab(A, x0 + W / 2, y + 74, 'trials', C.muted, { 'font-size': 16 });
      A.el('rect', { x: x0, y: y - 20, width: W * Q.val(it.p), height: 40, rx: 6, fill: C.blue, 'fill-opacity': .35 }, A.svg);
      lab(A, x0 + W * Q.val(it.p) / 2, y - 40, 'expected ' + it.k, C.blue, { 'font-size': 17 });
      lab(A, x0 + W * Q.val(it.p) + 30, y, Q.str(it.p) + ' of the bar', C.muted, { 'font-size': 16, 'text-anchor': 'start' });
      if (V.phase !== 'ask') lab(A, 320, y + 120, done(V) ? it.k + ' ÷ ' + Q.str(it.p) + ' = ' + it.n : 'trials · ' + Q.str(it.p) + ' = ' + it.k, done(V) ? C.green : C.muted, { class: 'fade' });
      return;
    }
    lab(A, x0, y + 46, '0', C.muted); lab(A, x0 + W, y + 46, String(it.n), C.muted); lab(A, x0 + W / 2, y + 74, 'trials', C.muted, { 'font-size': 16 });
    if (V.phase === 'ask') return;
    A.el('rect', { x: x0, y: y - 20, width: it.hits * s, height: 40, rx: 6, fill: C.blue, 'fill-opacity': .35, class: 'fade' }, A.svg);
    lab(A, x0 + it.hits * s, y - 40, 'one run: ' + it.hits, C.blue, { 'font-size': 17, class: 'fade' });
    A.el('line', { x1: x0 + it.v * s, x2: x0 + it.v * s, y1: y - 30, y2: y + 30, stroke: C.green, 'stroke-width': 3, class: 'fade' }, A.svg);
    lab(A, x0 + it.v * s, y + 110, done(V) ? 'expected ' + it.n + ' · ' + (it.form === 'dec' ? String(Q.val(it.p)) : Q.str(it.p)) + ' = ' + (Math.round(it.v * 10) / 10) : 'expected = ?', done(V) ? C.green : C.muted, { class: 'fade' });
  }
};

/* PR2 outcomes of two experiments */
const ICON = { coin: '🪙', die: '🎲', spin3: '◔', spin4: '◕', spin5: '⬠' };
function grid(A, a, b, V, mark) {
  const cw = Math.min(70, 440 / b.n), ch = Math.min(46, 260 / a.n), x0 = 320 - b.n * cw / 2 + 20, y0 = 80;
  b.labs.forEach((l, j) => lab(A, x0 + j * cw + cw / 2, y0 - 18, l, C.gold, { 'font-size': 18 }));
  a.labs.forEach((l, i) => lab(A, x0 - 22, y0 + i * ch + ch / 2, l, C.blue, { 'font-size': 18 }));
  a.labs.forEach((la, i) => b.labs.forEach((lb, j) => {
    const on = mark ? mark(la, lb) : V.phase !== 'ask';
    A.el('rect', { x: x0 + j * cw + 2, y: y0 + i * ch + 2, width: cw - 4, height: ch - 4, rx: 6, fill: on ? (mark ? C.green : C.teal) : C.stage, 'fill-opacity': on ? .35 : 1, stroke: C.edge, class: on ? 'fade' : null, style: on && !mark ? 'animation-delay:' + (i * b.n + j) * 25 + 'ms' : null }, A.svg);
    if (V.phase !== 'ask' && ch > 26) A.mtx(A.svg, x0 + j * cw + cw / 2, y0 + i * ch + ch / 2, la + lb, { 'font-size': 13, fill: C.muted });
  }));
  return { x0, y0, cw, ch };
}
const T_OUT = {
  id: 'out', code: 'PR2', name: 'Outcomes', sec: 2, q: 'How many outcomes?', kind: 'slots',
  gen: MODEL.genOut, prompt: it => ICON[it.a.id] + ' ' + it.a.n + ' and ' + ICON[it.b.id] + ' ' + it.b.n + (it.c ? ' and ' + ICON[it.c.id] + ' ' + it.c.n : ''),
  slots: () => ['=', { k: 'v', label: 'outcomes' }], check: MODEL.checkOut, answer: it => ({ v: Q.q(it.v) }),
  draw(A, it, V) {
    if (it.c) {   // the grid of the first two, once for each outcome of the third: copies stacked behind it
      if (V.phase !== 'ask') for (let k = Math.min(it.c.n, 4) - 1; k > 0; k--) { const cw = Math.min(70, 440 / it.b.n), ch = Math.min(46, 260 / it.a.n), x0 = 320 - it.b.n * cw / 2 + 20; A.el('rect', { x: x0 + k * 10, y: 80 - k * 10, width: it.b.n * cw, height: it.a.n * ch, rx: 6, fill: C.panel, stroke: C.teal, 'stroke-opacity': .5, class: 'fade' }, A.svg); }
      grid(A, it.a, it.b, V);
      if (V.phase !== 'ask') lab(A, 320, 360, 'one grid for each of the ' + it.c.n + ' ' + ICON[it.c.id] + ' outcomes', C.muted, { 'font-size': 18, class: 'fade' });
      if (done(V)) lab(A, 320, 394, it.a.n + ' · ' + it.b.n + ' · ' + it.c.n + ' = ' + it.v, C.green, { 'font-size': 24, class: 'fade' });
      return;
    }
    grid(A, it.a, it.b, V); if (done(V)) lab(A, 320, 390, it.a.n + ' · ' + it.b.n + ' = ' + it.v, C.green, { 'font-size': 24, class: 'fade' });
  }
};

/* PR3 independent events */
const T_AND = {
  id: 'and', code: 'PR3', name: 'And', sec: 3, q: 'Probability of both', kind: 'slots',
  gen: MODEL.genAnd,
  prompt: it => it.form === 'dec' ? 'P(A) = ' + Q.val(it.p1) + ', P(B) = ' + Q.val(it.p2) + ' → P(A and B)'
    : it.form === 'bagrep' ? 'P(' + word(it.ask[0] === 'R' ? 'red' : 'blue') + ', then ' + word(it.ask[1] === 'R' ? 'red' : 'blue') + '), put back'
    : 'P(' + ICON[it.a.id] + ' ' + it.e1.name + ' and ' + ICON[it.b.id] + ' ' + it.e2.name + ')',
  slots: valSlot, check: MODEL.checkAnd, answer: it => ({ v: it.form === 'dec' ? String(Q.val(it.v)) : it.v }),
  draw(A, it, V) {
    if (it.form === 'dec') {   // an area model: A across, B down, the overlap is both
      const s = 240, x0 = 200, y0 = 70, a = Q.val(it.p1), b = Q.val(it.p2);
      A.el('rect', { x: x0, y: y0, width: s, height: s, fill: C.stage, stroke: C.muted, 'stroke-width': 2 }, A.svg);
      A.el('rect', { x: x0, y: y0, width: s * a, height: s, fill: C.blue, 'fill-opacity': .22 }, A.svg);
      A.el('rect', { x: x0, y: y0, width: s, height: s * b, fill: C.gold, 'fill-opacity': .22 }, A.svg);
      if (V.phase !== 'ask') A.el('rect', { x: x0, y: y0, width: s * a, height: s * b, fill: C.green, 'fill-opacity': .5, stroke: C.green, 'stroke-width': 2, class: 'fade' }, A.svg);
      lab(A, x0 + s * a / 2, y0 - 18, 'A ' + a, C.blue, { 'font-size': 18 }); lab(A, x0 - 36, y0 + s * b / 2, 'B ' + b, C.gold, { 'font-size': 18 });
      if (V.phase !== 'ask') lab(A, 320, 360, a + ' · ' + b + (done(V) ? ' = ' + Q.val(it.v) : ''), done(V) ? C.green : C.muted, { 'font-size': 24, class: 'fade' });
      return;
    }
    if (it.form === 'bagrep') {   // put back: the second bag is the same as the first
      const list = bagList({ red: it.red, blue: it.blue }), c1 = it.ask[0] === 'R' ? 'red' : 'blue', c2 = it.ask[1] === 'R' ? 'red' : 'blue';
      bag(A, 170, 180, list); lab(A, 170, 330, 'first: ' + it.f1 + '/' + it.n, CC[c1], { 'font-size': 22 });
      if (V.phase === 'ask') return;
      A.el('path', { d: 'M300 180H360', stroke: C.muted, 'stroke-width': 2.5, 'marker-end': 'url(#aM)' }, A.svg); lab(A, 330, 160, 'put back', C.muted, { 'font-size': 15 });
      bag(A, 470, 180, list); lab(A, 470, 330, 'second: ' + it.f2 + '/' + it.n, CC[c2], { 'font-size': 22, class: 'fade' });
      if (done(V)) lab(A, 320, 385, it.f1 + '/' + it.n + ' · ' + it.f2 + '/' + it.n + ' = ' + Q.str(it.v), C.green, { 'font-size': 24, class: 'fade' });
      return;
    }
    grid(A, it.a, it.b, V, V.phase === 'ask' ? () => false : (la, lb) => it.e1.fav.includes(la) && it.e2.fav.includes(lb));
    if (V.phase !== 'ask') lab(A, 320, 390, Q.str(it.p1) + ' · ' + Q.str(it.p2) + (done(V) ? ' = ' + Q.str(it.v) : ''), done(V) ? C.green : C.muted, { 'font-size': 24, class: 'fade' });
  }
};

/* PR4 without replacement */
const T_NOREP = {
  id: 'norep', code: 'PR4', name: 'No replacement', sec: 4, q: it => it.form === 'three' ? 'Draw three, don’t put back' : 'Draw two, don’t put back', kind: 'slots',
  gen: MODEL.genNoRep, prompt: it => 'P(' + [...it.ask].map(c => word(CN[c])).join(', then ') + ')',
  slots: valSlot, check: MODEL.checkNoRep, answer: it => ({ v: it.v }),
  draw(A, it, V) {
    if (it.form === 'three') {   // three bags, each one marble lighter than the one before
      const list = bagList({ red: it.counts.R, blue: it.counts.B, green: it.counts.G }), gone = [];
      [...it.ask].forEach((c, k) => {
        const show = k === 0 || V.phase !== 'ask', cx = 110 + k * 210;
        if (!show) return;
        bag(A, cx, 170, list, { per: 3, gone: gone.slice() });
        lab(A, cx, 330, it.fs[k] + '/' + (it.n - k), CC[CN[c]], { 'font-size': 22, class: k ? 'fade' : null });
        gone.push(list.findIndex((x, i) => x === CN[c] && !gone.includes(i)));
      });
      if (done(V)) lab(A, 320, 385, it.fs.map((f, k) => f + '/' + (it.n - k)).join(' · ') + ' = ' + Q.str(it.v), C.green, { 'font-size': 22, class: 'fade' });
      return;
    }
    const list = bagList({ red: it.red, blue: it.blue }), first = it.ask[0] === 'R' ? 'red' : 'blue', second = it.ask[1] === 'R' ? 'red' : 'blue';
    bag(A, 170, 180, list);
    lab(A, 170, 330, 'first: ' + it.f1 + '/' + it.n, CC[first], { 'font-size': 22 });
    if (V.phase === 'ask') return;
    const gi = list.indexOf(first);
    A.el('path', { d: 'M300 180H360', stroke: C.muted, 'stroke-width': 2.5, 'marker-end': 'url(#aM)' }, A.svg);
    bag(A, 470, 180, list, { gone: [gi] });
    lab(A, 470, 330, 'second: ' + it.f2 + '/' + (it.n - 1), CC[second], { 'font-size': 22, class: 'fade' });
    if (done(V)) lab(A, 320, 385, it.f1 + '/' + it.n + ' · ' + it.f2 + '/' + (it.n - 1) + ' = ' + Q.str(it.v), C.green, { 'font-size': 24, class: 'fade' });
  }
};

/* PR3/PR4 does the chance change? */
const T_NEXT = {
  id: 'next', code: 'PR3–4', name: 'Next one?', sec: 3, q: it => it.form === 'val' ? 'P(next one) =' : 'The chance next time is…', kind: it => it.form === 'val' ? 'slots' : 'choice', slots: valSlot,
  gen: MODEL.genNext,
  prompt: it => {
    const sb = s => '<span style="font-family:inherit;font-weight:700;color:' + (s[0] === '♥' || s[0] === '♦' ? 'var(--red)' : 'inherit') + '">' + s[0] + '</span>';
    return ({
      coin: '🪙 ' + (it.face + ' ').repeat(it.k) + '→ ' + it.face + '?',
      die: it.miss ? '🎲 no ' + it.face + ' in ' + it.k + ' rolls → ' + it.face + '?' : '🎲 ' + it.face + ' · ' + it.k + ' in a row → ' + it.face + '?',
      spin: '◔ ' + word(it.col) + ' · ' + it.k + ' in a row → ' + word(it.col) + '?',
      bagout: word('red') + ' · ' + it.k + ' drawn, kept out → ' + word('red') + '?', bagback: word('red') + ' · ' + it.k + ' drawn, put back → ' + word('red') + '?', bagother: word('blue') + ' · ' + it.k + ' drawn, kept out → ' + word('red') + '?',
      cardout: '🂠 ' + sb(it.drawn || ['']) + ' · ' + it.k + ' drawn, kept out → ' + sb(it.ask || ['']) + '?', cardback: '🂠 ' + sb(it.drawn || ['']) + ' · ' + it.k + ' drawn, put back → ' + sb(it.ask || ['']) + '?', cardother: '🂠 ' + sb(it.drawn || ['']) + ' · ' + it.k + ' drawn, kept out → ' + sb(it.ask || ['']) + '?'
    })[it.kind];
  },
  choices: () => [{ v: 'higher', label: 'Higher' }, { v: 'same', label: 'Same' }, { v: 'lower', label: 'Lower' }],
  check: MODEL.checkNext, answer: it => ({ v: it.form === 'val' ? it.v : it.ans }),
  draw(A, it, V) {
    if (it.kind === 'coin' || it.kind === 'die' || it.kind === 'spin') {
      const k = it.k, sp = Math.min(56, 600 / k), face = it.kind === 'coin' ? it.face : it.kind === 'die' ? (it.miss ? '✗' : String(it.face)) : '', col = it.kind === 'spin' ? CC[it.col] : C.gold;
      for (let i = 0; i < k; i++) { A.el('circle', { cx: 320 + (i - (k - 1) / 2) * sp, cy: 150, r: Math.min(24, sp / 2 - 3), fill: col, 'fill-opacity': .25, stroke: col, 'stroke-width': 2 }, A.svg); lab(A, 320 + (i - (k - 1) / 2) * sp, 151, face, col); }   // every roll is drawn, as many as the prompt says
      if (V.phase !== 'ask') { const p = MODEL.nextOdds(it)[0]; lab(A, 320, 280, 'P = ' + Q.str(p) + ' every time', C.green, { 'font-size': 26, class: 'fade' }); lab(A, 320, 330, 'no memory', C.muted, { class: 'fade' }); }
      return;
    }
    if (it.kind.startsWith('card')) {
      const [p0, p1] = MODEL.nextOdds(it), red = s => s[0] === '♥' || s[0] === '♦' ? C.red : C.text;
      const deck = (x, n, suitLeft, lb) => {
        for (let i = 0; i < 4; i++) A.el('rect', { x: x - 60 + i * 6, y: 90 + i * 6, width: 110, height: 150, rx: 10, fill: C.panel, stroke: C.muted, 'stroke-width': 2 }, A.svg);
        A.tx(A.svg, x + 13, 192, it.ask[0], { 'font-size': 56, fill: red(it.ask), stroke: 'none' });
        lab(A, x + 13, 290, suitLeft + ' / ' + n, red(it.ask), { 'font-size': 24 }); lab(A, x + 13, 320, lb, C.muted, { 'font-size': 16 });
      };
      deck(170, 52, 13, 'before');
      if (V.phase === 'ask') return;
      A.el('path', { d: 'M290 170H350', stroke: C.muted, 'stroke-width': 2.5, 'marker-end': 'url(#aM)' }, A.svg);
      deck(470, p1.d === 1 && p1.n === 0 ? 52 : (it.kind === 'cardback' ? 52 : 52 - it.k), it.kind === 'cardout' ? 13 - it.k : 13, it.kind === 'cardback' ? 'put back' : it.k + ' ' + it.drawn[0] + ' kept out');
      lab(A, 320, 372, Q.val(p1) > Q.val(p0) + 1e-9 ? 'higher' : Q.val(p1) < Q.val(p0) - 1e-9 ? 'lower' : 'the same', C.green, { 'font-size': 24, class: 'fade' });
      return;
    }
    const before = bagList({ red: it.red, blue: it.blue }), removed = it.kind === 'bagother' ? 'blue' : 'red';
    bag(A, 170, 170, before);
    lab(A, 170, 315, 'red ' + it.red + '/' + (it.red + it.blue), C.red);
    if (V.phase === 'ask') return;
    const gone = it.kind === 'bagback' ? [] : before.map((c, i) => c === removed ? i : -1).filter(i => i >= 0).slice(0, it.k);
    bag(A, 470, 170, before, { gone });
    const r2 = it.kind === 'bagout' ? it.red - it.k : it.red, n2 = it.kind === 'bagback' ? it.red + it.blue : it.red + it.blue - it.k;
    lab(A, 470, 315, 'red ' + r2 + '/' + n2, C.red, { class: 'fade' });
    lab(A, 320, 372, Q.val(Q.q(r2, n2)) > Q.val(Q.q(it.red, it.red + it.blue)) + 1e-9 ? 'higher' : Q.val(Q.q(r2, n2)) < Q.val(Q.q(it.red, it.red + it.blue)) - 1e-9 ? 'lower' : 'the same', C.green, { 'font-size': 24, class: 'fade' });
  }
};

const PAGE = {
  key: 'math9-probability-trainer-v1', course: 'Math 9 · Statistics & Probability', title: 'Probability',
  notes: '../notes/probability/math9-probability-notes-answers-v1.html', levels: 3,
  tabs: [T_PROB, T_NOT, T_EXP, T_OUT, T_AND, T_NOREP, T_NEXT]
};
DRILL.boot(PAGE);
