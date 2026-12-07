<script>
window.EXTRA = ok => {
  const M = MODEL, q = Q.q;
  const oneDecVar = v => (Math.round(v * 10) / 10).toFixed(1);
  ok(M.checkPerfect({ k: 7, n: 49, form: 'root', v: 7 }, { v: q(-7) }).code === 'negroot', 'perfect: negative root named');
  ok(M.checkPerfect({ k: 6, n: 36, form: 'root', v: 6 }, { v: q(18) }).code === 'half', 'perfect: half named');
  ok(M.checkPerfect({ k: 5, n: 25, form: 'neg', v: -5 }, { v: q(5) }).code === 'outside', 'perfect: − outside named');
  ok(M.checkBetween({ n: 40, lo: 6, hi: 7 }, { a: q(36), b: q(49) }).code === 'squares', 'between: squares instead of roots named');
  let badB1 = 0;
  for (let i = 0; i < 400; i++) { const it = M.genBetween(0, 1); if (it.form || it.n < 2 || it.n > 99 || it.lo !== Math.floor(Math.sqrt(it.n)) || it.hi !== it.lo + 1) badB1++; }
  ok(badB1 === 0, 'between L1: n 2..99, not square, lo/hi right');
  let badB3 = 0; const formsB = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genBetween(0, 3); formsB[it.form] = (formsB[it.form] || 0) + 1;
    const f = Math.floor(Math.sqrt(it.n));
    if (it.form === 'plus') { if (it.n < 2 || it.n > 150 || M.isSq(it.n) || it.k < 2 || it.k > 9 || it.lo !== it.k + f || it.hi !== it.lo + 1) badB3++; }
    else if (it.form === 'minus') { if (it.n < 2 || it.n > 60 || M.isSq(it.n) || it.k < 8 || it.k > 20 || it.lo !== it.k - f - 1 || it.hi !== it.k - f || it.lo < 1) badB3++; }
    else if (it.form === 'neg') { if (it.n < 2 || it.n > 150 || M.isSq(it.n) || it.lo !== -f - 1 || it.hi !== -f) badB3++; }
    else { const m = it.op === '+' ? it.a + it.b : it.a - it.b; if (it.a < 10 || it.a > 99 || it.b < 10 || it.b > 99 || m < 5 || m > 150 || M.isSq(m) || it.n !== m || it.lo !== f || it.hi !== f + 1) badB3++; }
  }
  ok(badB3 === 0 && formsB.plus > 0 && formsB.minus > 0 && formsB.neg > 0 && formsB.inside > 0, 'between L3: plus, minus, neg, inside forms, ranges and bounds (' + JSON.stringify(formsB) + ')');
  ok(M.checkBetween({ form: 'plus', k: 3, n: 40, lo: 9, hi: 10 }, { a: q(6), b: q(7) }).cue === 'Add the 3 too', 'between plus: root bounds without k named');
  ok(M.checkBetween({ form: 'minus', k: 10, n: 40, lo: 3, hi: 4 }, { a: q(4), b: q(3) }).cue === 'Smaller number on the left', 'between minus: swapped named');
  ok(M.checkBetween({ form: 'minus', k: 10, n: 40, lo: 3, hi: 4 }, { a: q(6), b: q(7) }).cue === 'Subtract from 10', 'between minus: root bounds named');
  ok(M.checkBetween({ form: 'minus', k: 10, n: 40, lo: 3, hi: 4 }, { a: q(16), b: q(17) }).cue === 'Subtract from 10', 'between minus: added instead named');
  ok(M.checkBetween({ form: 'neg', n: 40, lo: -7, hi: -6 }, { a: q(-6), b: q(-7) }).cue === 'Smaller number on the left', 'between neg: swapped named');
  ok(M.checkBetween({ form: 'neg', n: 40, lo: -7, hi: -6 }, { a: q(6), b: q(7) }).cue === 'Keep the minus sign', 'between neg: minus dropped named');
  ok(M.checkBetween({ form: 'inside', n: 13, a: 9, b: 4, op: '+', lo: 3, hi: 4 }, { a: q(5), b: q(5) }).cue === 'Work inside the root first', 'between inside: rooted each side named');
  ok(M.checkBetween({ form: 'inside', n: 13, a: 9, b: 4, op: '+', lo: 3, hi: 4 }, { a: q(4), b: q(3) }).cue === 'Smaller number on the left', 'between inside: swapped named');
  ok(M.checkEst({ n: 40, lo: 6, hi: 7, x: Math.sqrt(40) }, { v: Q.parse('6.3') }).ok, 'estimate: 6.3 accepted for √40');
  ok(M.checkEst({ n: 40, lo: 6, hi: 7, x: Math.sqrt(40) }, { v: Q.parse('6.6') }).code === 'high', 'estimate: too high named with its square');
  ok(M.checkEst({ n: 40, lo: 6, hi: 7, x: Math.sqrt(40) }, { v: Q.parse('20') }).code === 'half', 'estimate: half named');
  let badE1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genEst(0, 1);
    if (!it.whole || it.n < 2 || it.n > 150 || M.isSq(it.n) || it.v !== Math.round(it.x) || it.lo !== Math.floor(it.x)) badE1++;
    if (!M.checkEst(it, { v: q(it.v) }).ok) badE1++;
    if (M.checkEst(it, { v: q(it.v + 1) }).ok) badE1++;
  }
  ok(badE1 === 0, 'estimate L1: nearest whole number, exact, n 2..150');
  let badE3 = 0; const formsE = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genEst(0, 3); formsE[it.form] = (formsE[it.form] || 0) + 1;
    const tol = it.form === 'twice' ? .2 : .1;
    if (it.n < 2 || it.n > 110 || M.isSq(it.n) || it.lo !== Math.floor(it.x) || it.hi !== it.lo + 1) badE3++;
    if (it.form === 'plus') { if (it.k < 2 || it.k > 9 || Math.abs(it.t - (it.k + it.x)) > 1e-9) badE3++; }
    else if (it.form === 'minus') { if (it.k < 12 || it.k > 20 || Math.abs(it.t - (it.k - it.x)) > 1e-9) badE3++; }
    else if (Math.abs(it.t - 2 * it.x) > 1e-9) badE3++;
    if (!M.checkEst(it, { v: Q.parse(oneDecVar(it.t)) }).ok) badE3++;
    if (Math.abs(Q.val(Q.parse(oneDecVar(it.t))) - it.t) > tol + 1e-9) badE3++;
  }
  ok(badE3 === 0 && formsE.plus > 0 && formsE.minus > 0 && formsE.twice > 0, 'estimate L3: plus, minus, twice forms, ranges and t (' + JSON.stringify(formsE) + ')');
  const e1 = { n: 40, lo: 6, hi: 7, x: Math.sqrt(40), whole: true, v: 6 };
  ok(M.checkEst(e1, { v: q(7) }).cue === 'The other one is closer', 'estimate L1: other end named');
  ok(M.checkEst(e1, { v: q(20) }).cue === '√ is not half', 'estimate L1: half named');
  ok(M.checkEst(e1, { v: q(3) }).cue === 'It’s between 6 and 7', 'estimate L1: outside named');
  ok(M.checkEst(e1, { v: Q.parse('6.4') }).cue === 'A whole number', 'estimate L1: decimal named');
  ok(M.checkEst({ form: 'plus', k: 3, n: 40, lo: 6, hi: 7, x: Math.sqrt(40), t: 3 + Math.sqrt(40) }, { v: Q.parse('6.3') }).cue === 'Now add 3', 'estimate plus: added nothing named');
  ok(M.checkEst({ form: 'minus', k: 15, n: 40, lo: 6, hi: 7, x: Math.sqrt(40), t: 15 - Math.sqrt(40) }, { v: Q.parse('6.3') }).cue === 'Now subtract from 15', 'estimate minus: subtracted nothing named');
  ok(M.checkEst({ form: 'minus', k: 15, n: 40, lo: 6, hi: 7, x: Math.sqrt(40), t: 15 - Math.sqrt(40) }, { v: Q.parse('21.3') }).cue === 'Subtract the root from 15', 'estimate minus: added instead named');
  ok(M.checkEst({ form: 'twice', n: 40, lo: 6, hi: 7, x: Math.sqrt(40), t: 2 * Math.sqrt(40) }, { v: Q.parse('6.3') }).cue === 'Now double it', 'estimate twice: not doubled named');
  ok(M.checkEst({ form: 'twice', n: 40, lo: 6, hi: 7, x: Math.sqrt(40), t: 2 * Math.sqrt(40) }, { v: Q.parse('8.9') }).cue === 'Double the root, not 40', 'estimate twice: doubled inside named');
  ok(M.checkEst({ form: 'plus', k: 3, n: 40, lo: 6, hi: 7, x: Math.sqrt(40), t: 3 + Math.sqrt(40) }, { v: q(20) }).cue === '√40 is between 6 and 7', 'estimate L3: range named');
  ok(M.checkEst({ form: 'plus', k: 3, n: 40, lo: 6, hi: 7, x: Math.sqrt(40), t: 3 + Math.sqrt(40) }, { v: Q.parse('9.6') }).cue === 'Too high', 'estimate L3: too high named');
  ok(M.checkEst({ form: 'plus', k: 3, n: 40, lo: 6, hi: 7, x: Math.sqrt(40), t: 3 + Math.sqrt(40) }, { v: Q.parse('9.0') }).cue === 'Too low', 'estimate L3: too low named');
  let badR = 0;
  for (let i = 0; i < 600; i++) {
    const it = M.genRat(), truth = it.kind === 'int' ? M.isSq(it.n) : it.kind === 'frac' ? M.isSq(it.a) && M.isSq(it.b) : Math.abs(it.x * 10 - Math.round(it.x * 10)) < 1e-9;
    if (it.rat !== truth) badR++;
  }
  ok(badR === 0, 'rational?: every item classified right (600)');
  let badR1 = 0;
  for (let i = 0; i < 400; i++) { const it = M.genRat(0, 1); if (it.kind !== 'int' || it.n < 2 || it.n > 100 || it.rat !== M.isSq(it.n)) badR1++; }
  ok(badR1 === 0, 'rational? L1: kind int only, n 2..100, rated right');
  const RATDEC = [0.0004, 0.0009, 0.0016, 0.0025, 0.0036, 0.0049, 0.0064, 0.0081, 0.0121, 0.0144, 2.25, 6.25, 0.16, 0.36];
  const IRRDEC = [0.004, 0.009, 0.016, 0.025, 0.036, 0.049, 0.4, 0.9, 1.6, 2.5, 3.6, 4.9, 0.121, 14.4];
  const bal = {};
  let badR3 = 0; const formsR = {};
  for (let i = 0; i < 4000; i++) {
    const it = M.genRat(0, 3); formsR[it.form] = (formsR[it.form] || 0) + 1; bal[it.form] = bal[it.form] || [0, 0]; bal[it.form][it.rat ? 1 : 0]++;
    let truth;
    if (it.form === 'unred') { const g = Q.gcd(it.a, it.b); if (it.a < 1 || it.a > 100 || it.b < 1 || it.b > 100 || ![2, 3, 5, 6, 7, 8].includes(g)) badR3++; truth = M.isSq(it.a / g) && M.isSq(it.b / g); if (it.rat && (M.isSq(it.a) || M.isSq(it.b))) badR3++; }
    else if (it.form === 'inside') { const m = it.op === '+' ? it.a + it.b : it.a - it.b; if (it.a < 2 || it.a > 100 || it.b < 2 || it.b > 100 || m < 1) badR3++; truth = M.isSq(m); }
    else if (it.form === 'plus') { if (it.k < 2 || it.k > 12 || it.n < 2 || it.n > 150) badR3++; truth = M.isSq(it.n); }
    else { truth = RATDEC.includes(it.d); if (!RATDEC.includes(it.d) && !IRRDEC.includes(it.d)) badR3++; }
    if (it.rat !== truth) badR3++;
  }
  ok(badR3 === 0 && formsR.unred > 0 && formsR.inside > 0 && formsR.plus > 0 && formsR.dec > 0, 'rational? L3: unred, inside, plus, dec forms, ranges and truth (' + JSON.stringify(formsR) + ')');
  const balOk = ['unred', 'inside', 'plus', 'dec'].every(f => { const b = bal[f] || [0, 0], t = b[0] + b[1]; return t && b[1] / t >= .4 && b[1] / t <= .6; });
  ok(balOk, 'rational? L3: each form is 40-60% rational');
  ok(M.checkRat({ form: 'unred', a: 8, b: 18, rat: true, x: 2 / 3 }, { v: 'irr' }).cue === 'Reduce the fraction first', 'rational unred: said irrational named');
  ok(M.checkRat({ form: 'unred', a: 6, b: 8, rat: false, x: Math.sqrt(6 / 8) }, { v: 'rat' }).cue === 'Reduced, not both perfect squares', 'rational unred: said rational named');
  ok(M.checkRat({ form: 'inside', a: 9, b: 7, op: '+', rat: true, x: 4 }, { v: 'irr' }).cue === 'Work inside the root first', 'rational inside: said irrational named');
  ok(M.checkRat({ form: 'inside', a: 9, b: 4, op: '+', rat: false, x: Math.sqrt(13) }, { v: 'rat' }).cue === 'Work inside the root first', 'rational inside: said rational named');
  ok(M.checkRat({ form: 'plus', k: 3, op: '+', n: 25, rat: true, x: 8 }, { v: 'irr' }).cue === 'The root is a whole number', 'rational plus: said irrational named');
  ok(M.checkRat({ form: 'plus', k: 3, op: '+', n: 5, rat: false, x: 3 + Math.sqrt(5) }, { v: 'rat' }).cue === 'The root never ends', 'rational plus: said rational named');
  ok(M.checkRat({ form: 'dec', d: 0.0004, rat: true, x: 0.02 }, { v: 'irr' }).cue === 'A perfect square: the root ends', 'rational dec: said irrational named');
  ok(M.checkRat({ form: 'dec', d: 0.004, rat: false, x: Math.sqrt(0.004) }, { v: 'rat' }).cue === 'Not a perfect square: never ends', 'rational dec: said rational named');
  ok(M.checkHyp({ a: 6, b: 8, c: 10 }, { v: q(14) }).code === 'sides', 'hypotenuse: adding the sides named');
  ok(M.checkHyp({ a: 6, b: 8, c: 10 }, { v: q(100) }).code === 'noroot', 'hypotenuse: no root named');
  ok(M.checkHyp({ a: 2, b: 5, c: Math.sqrt(29), root: true }, { v: q(29) }).ok, 'hypotenuse root: c² accepted');
  ok(M.checkHyp({ a: 2, b: 5, c: Math.sqrt(29), root: true }, { v: q(7) }).cue === 'Add the squares, not the sides', 'hypotenuse root: sides named');
  ok(M.checkHyp({ a: 2, b: 5, c: Math.sqrt(29), root: true }, { v: q(49) }).cue === 'Add the squares, not the sides', 'hypotenuse root: sides squared named');
  ok(M.checkHyp({ a: 2, b: 5, c: Math.sqrt(29), root: true }, { v: q(21) }).cue === 'Hypotenuse: add the squares', 'hypotenuse root: difference of squares named');
  ok(M.checkHyp({ a: 2, b: 5, c: Math.sqrt(29), root: true }, { v: Q.parse('5.4') }).cue === 'Type the number under the √', 'hypotenuse root: typed the decimal named');
  ok(M.checkHyp({ a: 2, b: 5, c: Math.sqrt(29), root: true }, { v: q(14) }).cue === 'Square each side, not double', 'hypotenuse root: doubled named');
  const h1 = new Set();
  for (let i = 0; i < 400; i++) { const it = M.genHyp(0, 1); h1.add(JSON.stringify(it)); if (it.root || it.a * it.a + it.b * it.b !== it.c * it.c) throw new Error('hyp L1 ' + JSON.stringify(it)); }
  ok(h1.size >= 14, 'hypotenuse L1: triples only, 14+ different items (' + h1.size + ')');
  let badH2 = 0, hw = 0, hr = 0;
  for (let i = 0; i < 400; i++) { const it = M.genHyp(); if (it.form) badH2++; if (it.root) { hr++; if (it.a < 2 || it.a > 12 || it.b < 2 || it.b > 12 || M.isSq(it.a * it.a + it.b * it.b)) badH2++; } else { hw++; if (it.a * it.a + it.b * it.b !== it.c * it.c) badH2++; } }
  ok(badH2 === 0 && hw > 120 && hr > 120, 'hypotenuse L2: half whole triples, half roots, legs 2..12 (' + hw + '/' + hr + ')');
  let badH3 = 0; const formsH = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genHyp(0, 3); formsH[it.form] = (formsH[it.form] || 0) + 1;
    if (it.form === 'rect') { if (it.a === it.b || it.a < 2 || it.b < 2) badH3++; if (it.root && M.isSq(it.a * it.a + it.b * it.b)) badH3++; if (!it.root && it.c * it.c !== it.a * it.a + it.b * it.b) badH3++; }
    else if (it.form === 'grid') { if (it.x1 < -5 || it.x1 > 5 || it.x2 < -5 || it.x2 > 5 || it.y1 < -5 || it.y1 > 5 || it.y2 < -5 || it.y2 > 5) badH3++; if (Math.abs(it.x2 - it.x1) !== it.a || Math.abs(it.y2 - it.y1) !== it.b) badH3++; if (it.a < 1 || it.a > 9 || it.b < 1 || it.b > 9 || Math.abs(it.c * it.c - (it.a * it.a + it.b * it.b)) > 1e-9) badH3++; }
    else { const x = Math.sqrt(it.a * it.a + it.b * it.b), y2 = x * x + it.d * it.d; if (Math.abs(it.x - x) > 1e-9) badH3++; if (Math.abs(it.c * it.c - y2) > 1e-9) badH3++; }
  }
  ok(badH3 === 0 && formsH.rect > 0 && formsH.grid > 0 && formsH.two > 0, 'hypotenuse L3: rect, grid, two forms and ranges (' + JSON.stringify(formsH) + ')');
  ok(M.checkHyp({ form: 'two', a: 3, b: 4, x: 5, d: 12, c: 13, root: false }, { v: q(5) }).cue === 'That’s x. One more triangle', 'hyp two: stopped at x named');
  ok(M.checkHyp({ form: 'two', a: 3, b: 4, x: 5, d: 12, c: 13, root: false }, { v: q(153) }).cue === 'Use x, the first hypotenuse', 'hyp two: a² + d² named');
  ok(M.checkHyp({ form: 'two', a: 3, b: 4, x: 5, d: 2, c: Math.sqrt(29), root: true }, { v: q(25) }).cue === 'That’s x. One more triangle', 'hyp two root: stopped at x² named');
  ok(M.checkLeg({ c: 5, a: 3, b: 4, root: false }, { v: q(4) }).ok, 'leg whole: right answer');
  ok(M.checkLeg({ c: 5, a: 3, b: 4, root: false }, { v: q(2) }).cue === 'Subtract the squares, not the sides', 'leg whole: difference of sides named');
  ok(M.checkLeg({ c: 5, a: 3, b: 4, root: false }, { v: q(16) }).cue === 'That’s b². Take the square root', 'leg whole: b² not rooted named');
  ok(M.checkLeg({ c: 10, a: 4, b: Math.sqrt(84), root: true }, { v: q(84) }).ok, 'leg root: b² accepted');
  ok(M.checkLeg({ c: 10, a: 4, b: Math.sqrt(84), root: true }, { v: q(6) }).cue === 'Subtract the squares, not the sides', 'leg root: sides named');
  ok(M.checkLeg({ c: 10, a: 4, b: Math.sqrt(84), root: true }, { v: q(36) }).cue === 'Subtract the squares, not the sides', 'leg root: sides squared named');
  ok(M.checkLeg({ c: 10, a: 4, b: Math.sqrt(84), root: true }, { v: q(116) }).cue === 'Leg: c² minus a²', 'leg root: added the squares named');
  ok(M.checkLeg({ c: 10, a: 4, b: Math.sqrt(84), root: true }, { v: Q.parse('9.2') }).cue === 'Type the number under the √', 'leg root: typed the decimal named');
  ok(M.checkLeg({ c: 10, a: 4, b: Math.sqrt(84), root: true }, { v: q(12) }).cue === 'Square each side, not double', 'leg root: doubled named');
  const g1 = new Set();
  for (let i = 0; i < 400; i++) { const it = M.genLeg(0, 1); g1.add(JSON.stringify(it)); if (it.root || it.c * it.c !== it.a * it.a + it.b * it.b) throw new Error('leg L1 ' + JSON.stringify(it)); }
  ok(g1.size >= 14, 'leg L1: triples only, 14+ different items (' + g1.size + ')');
  let badG2 = 0, gw = 0, gr = 0;
  for (let i = 0; i < 400; i++) { const it = M.genLeg(); if (it.form) badG2++; if (it.root) { gr++; if (it.c < 4 || it.c > 20 || it.a < 2 || it.a >= it.c || M.isSq(it.c * it.c - it.a * it.a)) badG2++; } else { gw++; if (it.c * it.c !== it.a * it.a + it.b * it.b) badG2++; } }
  ok(badG2 === 0 && gw > 120 && gr > 120, 'leg L2: half whole triples, half roots, ranges (' + gw + '/' + gr + ')');
  let badG3 = 0; const formsG = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genLeg(0, 3); formsG[it.form] = (formsG[it.form] || 0) + 1;
    if (it.form === 'rect') { if (it.c < 2 || it.a < 2 || it.a >= it.c) badG3++; if (it.root && M.isSq(it.c * it.c - it.a * it.a)) badG3++; if (!it.root && it.c * it.c !== it.a * it.a + it.b * it.b) badG3++; }
    else if (it.form === 'iso') { if (it.base !== 2 * it.a || it.c <= it.a) badG3++; if (it.root && M.isSq(it.c * it.c - it.a * it.a)) badG3++; }
    else { if (it.root) { if (it.h < 3 || it.h > 12 || it.c <= it.h || it.c > 18 || M.isSq(it.c * it.c - it.h * it.h)) badG3++; } else if (!M.isSq(it.c * it.c - it.h * it.h) || it.b * it.b !== it.c * it.c - it.h * it.h) badG3++; }
  }
  ok(badG3 === 0 && formsG.rect > 0 && formsG.iso > 0 && formsG.two > 0, 'leg L3: rect, iso, two forms and ranges (' + JSON.stringify(formsG) + ')');
  ok(M.checkLeg({ form: 'iso', c: 13, a: 5, b: 12, base: 10, root: false }, { v: q(69) }).cue === 'Use half the base', 'leg iso: full base squared named');
  ok(M.checkLeg({ form: 'iso', c: 13, a: 5, b: 12, base: 10, root: false }, { v: q(269) }).cue === 'Use half the base', 'leg iso: base² + c² named');
  ok(M.checkLeg({ form: 'two', p: 15, a: 9, h: 12, c: 20, b: 16, root: false }, { v: q(12) }).cue === 'That’s the height. One more triangle', 'leg two: stopped at h named');
  ok(M.checkLeg({ form: 'two', p: 15, a: 9, h: 12, c: 20, b: 16, root: false }, { v: q(319) }).cue === 'Find the shared height first', 'leg two: r² − a² named');
  ok(M.checkLeg({ form: 'two', p: 5, a: 4, h: 3, c: 12, b: Math.sqrt(135), root: true }, { v: q(9) }).cue === 'That’s the height. One more triangle', 'leg two root: stopped at h² named');
  ok(M.checkFD({ kind: 'frac', p: 2, q: 3, v: q(2, 3) }, { v: q(2, 9) }).code === 'top', 'fractions: rooted the top only named');
  ok(M.checkFD({ kind: 'dec', k: 3, d: 0.09, v: q(3, 10) }, { v: Q.parse('0.03') }).code === 'place', 'decimals: 0.03 for √0.09 named');
  let badF1 = 0;
  for (let i = 0; i < 400; i++) { const it = M.genFD(0, 1); if (it.form) badF1++; if (it.kind === 'frac') { if (it.p < 1 || it.p >= it.q || it.q < 2 || it.q > 10 || Q.gcd(it.p, it.q) !== 1) badF1++; } else if (it.k < 1 || it.k > 9) badF1++; }
  ok(badF1 === 0, 'fractions L1: proper fractions q 2..10 in lowest terms, decimals k 1..9');
  let badF3 = 0; const formsF = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genFD(0, 3); formsF[it.form] = (formsF[it.form] || 0) + 1;
    if (it.form === 'unred') { const p2 = it.k * it.p * it.p, q2 = it.k * it.q * it.q; if (p2 > 180 || q2 > 180 || Q.gcd(it.p, it.q) !== 1 || it.p === it.q || it.k < 2 || ![2, 3, 5, 6].includes(it.k) || Math.abs(Q.val(it.v) - it.p / it.q) > 1e-9) badF3++; }
    else if (it.form === 'mixed') { if (it.q < 2 || it.q > 5 || it.p <= it.q || it.p > 4 * it.q || Q.gcd(it.p, it.q) !== 1 || it.w < 1 || it.w > 16 || it.d !== it.q * it.q || it.n !== it.p * it.p - it.w * it.d || Math.abs(Q.val(it.v) - it.p / it.q) > 1e-9) badF3++; }
    else if (it.form === 'dec') { if (Math.abs(parseFloat(it.d) - Q.val(it.root) * Q.val(it.root)) > 1e-9 || !Q.eq(Q.of(it.root), Q.of(it.v))) badF3++; }
    else { if (it.j < 2) badF3++; if (it.kind === 'frac') { if (it.j > 30 || it.j % it.q !== 0 || Math.abs(Q.val(it.v) - it.j * it.p / it.q) > 1e-9) badF3++; } else { if (![10, 20, 30, 40, 50, 100].includes(it.j) || Q.val(it.r) < 0.1 - 1e-9 || Q.val(it.r) > 1.2 + 1e-9 || Math.abs(Q.val(it.v) - it.j * Q.val(it.r)) > 1e-9) badF3++; } }
  }
  ok(badF3 === 0 && formsF.unred > 0 && formsF.mixed > 0 && formsF.dec > 0 && formsF.times > 0, 'fractions L3: unred, mixed, dec, times forms and ranges (' + JSON.stringify(formsF) + ')');
  ok(M.checkFD({ form: 'unred', p: 2, q: 3, k: 2, v: q(2, 3) }, { v: q(4, 9) }).cue === 'Now take the square root', 'fractions unred: fraction not rooted named');
  ok(M.checkFD({ form: 'unred', p: 2, q: 3, k: 2, v: q(2, 3) }, { v: q(2, 9) }).cue === 'Root the top and the bottom', 'fractions unred: parts named');
  ok(M.checkFD({ form: 'mixed', p: 11, q: 5, w: 4, n: 21, d: 25, v: q(11, 5) }, { v: q(71, 25) }).cue === 'Make it improper first', 'fractions mixed: improper first named');
  ok(M.checkFD({ form: 'mixed', p: 11, q: 5, w: 4, n: 21, d: 25, v: q(11, 5) }, { v: q(121, 25) }).cue === 'Now take the square root', 'fractions mixed: improper fraction not rooted named');
  ok(M.checkFD({ form: 'mixed', p: 11, q: 5, w: 4, n: 21, d: 25, v: q(11, 5) }, { v: q(11) }).cue === 'Root the top and the bottom', 'fractions mixed: parts named');
  ok(M.checkFD({ form: 'dec', d: '2.25', root: q(15, 10), v: q(15, 10) }, { v: q(15) }).cue === 'Count the decimal places', 'fractions dec: place named');
  ok(M.checkFD({ form: 'dec', d: '2.25', root: q(15, 10), v: q(15, 10) }, { v: q(1125, 1000) }).cue === '√ is not half', 'fractions dec: half named');
  ok(M.checkFD({ form: 'times', kind: 'frac', j: 6, p: 2, q: 3, d: null, r: q(2, 3), v: q(4) }, { v: q(2, 3) }).cue === 'Multiply by the 6 too', 'fractions times: forgot j named');
  ok(M.checkFD({ form: 'times', kind: 'frac', j: 6, p: 2, q: 3, d: null, r: q(2, 3), v: q(4) }, { v: q(8, 3) }).cue === 'Take the square root first', 'fractions times: kept the square named');
  ok(M.checkFD({ form: 'times', kind: 'dec', j: 20, p: null, q: null, d: 0.16, r: q(4, 10), v: q(8) }, { v: q(80) }).cue === 'Count the decimal places', 'fractions times dec: place named');
  // Perfect squares: levels
  let badP1 = 0; const p1 = new Set();
  for (let i = 0; i < 400; i++) { const it = M.genPerfect(0, 1); p1.add(it.k); if (it.form !== 'root' || it.n !== it.k * it.k || it.v !== it.k || it.k < 1 || it.k > 12) badP1++; }
  ok(badP1 === 0 && p1.size === 12, 'perfect L1: root only, k 1..12, 12 different items');
  const PAIRS = [[3, 4], [6, 8], [5, 12], [9, 12], [8, 15], [12, 16]], DL = { 5: [3, 4], 10: [6, 8], 13: [5, 12], 15: [9, 12], 17: [8, 15], 20: [12, 16] };
  let badP3 = 0; const formsP = {}, p3 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genPerfect(0, 3); formsP[it.form] = (formsP[it.form] || 0) + 1; p3.add(JSON.stringify(it));
    if (it.form === 'sum') { if (!PAIRS.some(p => (p[0] === it.a && p[1] === it.b) || (p[1] === it.a && p[0] === it.b))) badP3++; if (it.A !== it.a * it.a || it.B !== it.b * it.b) badP3++; if (it.v !== Math.sqrt(it.A + it.B)) badP3++; }
    else if (it.form === 'diff') { const c = it.a, a = it.b; if (!DL[c] || !DL[c].includes(a)) badP3++; if (it.A !== c * c || it.B !== a * a) badP3++; if (it.v !== Math.sqrt(it.A - it.B)) badP3++; }
    else if (it.form === 'expr') { if (it.n !== it.r * it.r || it.r < 2 || it.r > 12) badP3++; if (![2, 3, 4, 5, -2, -3].includes(it.k) || !['+', '−'].includes(it.op) || it.j < 1 || it.j > 12) badP3++; const v = it.op === '+' ? it.k * it.r + it.j : it.k * it.r - it.j; if (it.v !== v || v === 0 || Math.abs(v) > 60) badP3++; }
    else { if (it.n !== it.r * it.r || it.m !== it.s * it.s || it.r === it.s || it.r < 2 || it.r > 15 || it.s < 2 || it.s > 15) badP3++; const v = it.op === '+' ? it.r + it.s : it.r - it.s; if (it.v !== v) badP3++; }
  }
  ok(badP3 === 0 && formsP.sum > 0 && formsP.diff > 0 && formsP.expr > 0 && formsP.two > 0 && p3.size >= 25, 'perfect L3: sum, diff, expr, two forms, ranges and v by decimals (' + JSON.stringify(formsP) + ')');
  const ps = { form: 'sum', a: 3, b: 4, A: 9, B: 16, v: 5 };
  ok(M.checkPerfect(ps, { v: q(7) }).code === 'sides' && M.checkPerfect(ps, { v: q(7) }).cue === 'Add inside the root first', 'perfect sum: a + b named');
  ok(M.checkPerfect(ps, { v: q(25) }).code === 'noroot', 'perfect sum: c² not rooted named');
  ok(M.checkPerfect(ps, { v: q(12.5) }).code === 'half', 'perfect sum: half named');
  const pd = { form: 'diff', a: 5, b: 3, A: 25, B: 9, v: 4 };
  ok(M.checkPerfect(pd, { v: q(2) }).code === 'sides' && M.checkPerfect(pd, { v: q(2) }).cue === 'Subtract inside the root first', 'perfect diff: c − a named');
  ok(M.checkPerfect(pd, { v: q(16) }).code === 'noroot', 'perfect diff: c² − a² not rooted named');
  ok(M.checkPerfect(pd, { v: q(8) }).code === 'half', 'perfect diff: half named');
  const px = { form: 'expr', k: 2, n: 49, r: 7, op: '−', j: 5, v: 9 };
  ok(M.checkPerfect(px, { v: q(4) }).code === 'both' && M.checkPerfect(px, { v: q(4) }).cue === 'Multiply first, then subtract', 'perfect expr: k(r − j) named');
  ok(M.checkPerfect(px, { v: q(2) }).code === 'nomult', 'perfect expr: forgot · k named');
  ok(M.checkPerfect(px, { v: q(93) }).code === 'noroot', 'perfect expr: kept the square named');
  ok(M.checkPerfect(px, { v: q(44) }).code === 'half', 'perfect expr: half named');
  const pt = { form: 'two', n: 9, m: 16, r: 3, s: 4, op: '+', v: 7 };
  ok(M.checkPerfect(pt, { v: q(5) }).code === 'inside', 'perfect two: rooted the sum named');
  ok(M.checkPerfect(pt, { v: q(25) }).code === 'squares', 'perfect two: added the squares named');
  ok(M.checkPerfect(pt, { v: q(-1) }).code === 'sign', 'perfect two: wrong sign between named');
  ok(['sum', 'diff', 'expr', 'two'].indexOf(M.genPerfect().form) < 0, 'perfect: genPerfect() is level 2, no L3 form');
  const ratio = arr => Math.min(...arr) / Math.max(...arr);
  let badR4 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genHyp(0, 3);
    if (it.form === 'rect' && ratio([it.a, it.b]) < .2 - 1e-9) badR4++;
    else if (it.form === 'two' && ratio([it.a, it.b, it.x, it.d, it.c]) < .2 - 1e-9) badR4++;
  }
  for (let i = 0; i < 400; i++) {
    const it = M.genLeg(0, 3);
    if (it.form === 'rect' && ratio([it.a, it.b]) < .2 - 1e-9) badR4++;
    else if (it.form === 'iso' && ratio([it.b, 2 * it.a, it.c]) < .2 - 1e-9) badR4++;
    else if (it.form === 'two' && ratio([it.p, it.a, it.h, it.c, it.b]) < .2 - 1e-9) badR4++;
  }
  ok(badR4 === 0, 'geometry: the shortest drawn length is at least a fifth of the longest');
  const okSq = (sq, lv) => sq <= 400 || sq === 625 || (lv === 1 && (sq === 900 || sq === 1600));
  let badLegSq = 0;
  [1, 2].forEach(lv => { for (let i = 0; i < 400; i++) { const it = M.genLeg(0, lv); if (!it.root && !okSq(it.b * it.b, lv)) badLegSq++; } });
  for (let i = 0; i < 400; i++) { const it = M.genLeg(0, 3); if (!it.root && !okSq(it.b * it.b, 2)) badLegSq++; }
  ok(badLegSq === 0, 'leg whole: the square under the root is 400 or less, or 625, or 900/1600 at L1');
  const fdTab = window.DRILL.PAGE.tabs.find(t => t.id === 'fd'), hypTab = window.DRILL.PAGE.tabs.find(t => t.id === 'hyp'), legTab = window.DRILL.PAGE.tabs.find(t => t.id === 'leg');
  let badMix = '';
  for (let i = 0; i < 400; i++) { const it = M.genFD(0, 3); if (it.form !== 'mixed') continue; const h = fdTab.prompt(it); if (h.indexOf(String(it.w) + ' ') < 0) { badMix = h; break; } }
  ok(!badMix, 'FD mixed prompt keeps the whole number ' + badMix.slice(0, 120));
  let badDecA = '';
  for (let i = 0; i < 400; i++) { const it = M.genFD(0, 3); if (it.form === 'dec' || (it.form === 'times' && it.kind === 'dec')) { const v = fdTab.answer(it).v; if (typeof v !== 'string' || v.indexOf('/') >= 0 || !/^[−-]?\d+(\.\d+)?$/.test(v)) { badDecA = JSON.stringify(v); break; } } }
  ok(!badDecA, 'FD decimal answers are decimal strings ' + badDecA);
  ok(hypTab.q({ root: true, form: 'two' }) === 'Leave it as a root' && hypTab.q({ root: false, form: 'two' }) === 'Second hypotenuse' && legTab.q({ root: false, form: 'two' }) === 'Missing leg' && legTab.q({ root: true, form: 'iso' }) === 'Leave it as a root', 'q labels: no variable letters and the two-triangle names');
  const PAD = '<span style="display:inline-block;padding-top:8px">', padBad = [];
  ['perf', 'est', 'rat', 'fd'].forEach(id => { const t = window.DRILL.PAGE.tabs.find(x => x.id === id); for (let i = 0; i < 60; i++) { if (!t.prompt(t.gen(0, 3)).startsWith(PAD)) { padBad.push(id); break; } } });
  ['hyp', 'leg'].forEach(id => { const t = window.DRILL.PAGE.tabs.find(x => x.id === id); for (let i = 0; i < 60; i++) { if (!t.prompt(t.gen(0, 2)).startsWith(PAD)) { padBad.push(id); break; } } });
  ok(padBad.length === 0, 'every prompt that has a root is padded ' + padBad.join(','));
  const struct = [];
  try {
    ['perf', 'between', 'est', 'rat', 'hyp', 'leg', 'fd'].forEach(id => {
      const t = window.DRILL.PAGE.tabs.find(x => x.id === id);
      window.DRILL.setTab(id); window.DRILL.setLevel(3);
      let bad = '';
      for (let i = 0; i < 60 && !bad; i++) {
        window.DRILL.setTab(id); const it = t.gen(i, 3); window.DRILL.newItem(it); window.DRILL.show();
        const txt = [...document.querySelectorAll('#svg text')].map(e => e.textContent).join('|');
        if (/-\d/.test(txt)) bad = txt;
      }
      struct.push([id, bad]);
    });
  } catch (e) { struct.push(['crash', e.message]); }
  ok(struct.every(p => !p[1]), 'no hyphen before a digit in svg text at Level 3 ' + struct.filter(p => p[1]).map(p => p[0] + ':' + p[1].slice(0, 40)).join(' '));
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 7, 'seven tabs');
  // the two-triangle pictures show no working before an answer; prompts keep their spaces
  { const D = window.DRILL; let early = 0;
    ['hyp', 'leg'].forEach(id => { D.setTab(id); D.setLevel(3); for (let i = 0; i < 60; i++) { D.newItem(); if (/²/.test(document.getElementById('svg').textContent)) early++; } });
    ok(early === 0, 'hyp, leg L3: no working on the picture before an answer');
    D.setTab('perf'); D.setLevel(3); let tight = 0;
    for (let i = 0; i < 60; i++) { D.newItem(); if (/\d[+−]|[+−]√/.test(document.getElementById('prompt').textContent.replace(/^−/, ''))) tight++; }
    ok(tight === 0, 'perf L3: a space each side of + and −'); }
  ok(new Set(Array.from({ length: 60 }, () => window.DRILL.keyOf(M.genHyp(), window.DRILL.PAGE.tabs.find(t => t.id === 'hyp')))).size === 2, 'hyp L2: whole and root are two question types');
  { let off = 0; const tab = window.DRILL.PAGE.tabs.find(t => t.id === 'est');
    for (let i = 0; i < 400; i++) { const it = M.genEst(0, 3), r = Math.round(it.x * 10), v = Math.round(Number(tab.answer(it).v) * 10); if (v !== (it.form === 'plus' ? it.k * 10 + r : it.form === 'minus' ? it.k * 10 - r : 2 * r)) off++; }
    ok(off === 0, 'estimate L3: the shown answer agrees with its line of working'); }
};
</script>
