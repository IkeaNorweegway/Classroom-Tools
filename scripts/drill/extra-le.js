<script>
window.WRONG = (t, it) => {
  if (t.id === 'ineq') { const a = MODEL.ineqAnswer(it); return { at: a.at, closed: !a.closed, dir: a.dir }; }
  return null;
};
window.EXTRA = ok => {
  const M = MODEL, q = Q.q;
  let it = { a: 3, c: 5, d: 20, x: 5 };
  ok(M.checkTwo(it, { x: q(25, 3) }).code === 'inverse', 'two-step: wrong inverse named');
  ok(M.checkTwo(it, { x: q(20, 3).n ? Q.sub(q(20, 3), 5) : 0 }).code === 'divone', 'two-step: divided one term named');
  ok(M.checkTwo(it, { x: q(15) }).code === 'nodiv', 'two-step: forgot to divide named');
  it = { a: 3, p: 1, c: 4 };
  ok(M.checkBr(it, { k: q(3), c0: q(4) }).code === 'first', 'brackets: first term only named');
  ok(M.checkBr({ a: -2, p: 1, c: -3 }, { k: q(-2), c0: q(-6) }).code === 'sign', 'brackets: negative times negative named');
  it = { a: 5, b: 2, c: 3, d: 12, x: 3 };
  ok(M.checkBoth(it, { x: q(9, 7) }).code === 'addx', 'both sides: added the x term named');
  it = { A: q(1, 4), K: q(3, 2), R: q(5), L: 4 };
  ok(M.checkFrac(it, { A: q(1), K: q(6), R: q(5) }).code === 'lcd' && M.checkFrac(it, { A: q(1), K: q(6), R: q(5) }).miss === 2, 'fractions: whole number left out named, tile 3 marked');
  ok(M.checkFrac(it, { A: q(2), K: q(12), R: q(40) }).ok, 'fractions: any common multiple accepted');
  ok(M.checkFrac(it, { A: q(2), K: q(12), R: q(40) }).cue, 'fractions: bigger multiple gets a note');
  ok(M.checkFrac(it, { A: q(1, 2), K: q(3), R: q(10) }).code === 'notint', 'fractions: still fractions named');
  // flip: every kind, both directions, test point satisfies the start
  let badT = 0, kinds = {};
  for (let i = 0; i < 600; i++) { const f = M.genFlip(); kinds[f.kind] = 1; if (!M.holds(f.rel, Q.val(M.startAt(f, f.t)), f.start.rhs)) badT++; if (!M.holds(f.ans, f.t, f.v)) badT++; }
  ok(badT === 0 && Object.keys(kinds).length === 6, 'flip: test point is true in both lines (600 items, 6 kinds)');
  ok(M.checkFlip({ flip: true, ans: '>', kind: 'divneg', op: '÷ (−3)' }, { v: '<' }).code === 'noflip', 'flip: missed flip named');
  ok(M.checkFlip({ flip: false, ans: '<', kind: 'add', op: '+ 3' }, { v: '>' }).code === 'flipped', 'flip: flip when adding named');
  it = { b: 3, rel: '>', back: true };
  ok(M.checkIneq(it, { at: 3, closed: false, dir: 'L' }).code === 'readback', 'graph: 3 < x read backwards named');
  ok(M.checkIneq(it, { at: 3, closed: true, dir: 'R' }).code === 'dot', 'graph: closed dot for > named');
  // steps always end at x = answer
  let badS = 0;
  for (let i = 0; i < 500; i++) { const b = M.genBoth(), S = M.steps(b.a, b.c, b.b, b.d), last = S[S.length - 1]; const v = last.L.x ? last.R.k : last.L.k; if (!Q.eq(v, b.x)) badS++; const t2 = M.genTwo(), S2 = M.steps(t2.a, t2.c, 0, t2.d), l2 = S2[S2.length - 1]; if (!Q.eq(l2.R.k, t2.x) || l2.L.x !== 1) badS++; }
  ok(badS === 0, 'balance steps end at the answer (1000 problems)');
  /* ---- tab 1: two-step, three levels ---- */
  {
    let bad1 = 0; const seen1 = { one: 0, add: 0, rest: 0 };
    for (let i = 0; i < 400; i++) {
      const g = M.genTwo(0, 1), x = g.x;
      if (!(x >= 1 && x <= 12 && Number.isInteger(x))) bad1++;
      if (g.c === 0) { seen1.one++; if (g.a < 2 || g.a > 9 || g.d !== g.a * x) bad1++; }
      else if (g.a === 1) { seen1.add++; if (g.c < -12 || g.c > 12 || !g.c || g.d !== x + g.c) bad1++; }
      else { seen1.rest++; if (g.a < 2 || g.a > 6 || g.c < 1 || g.c > 12 || g.d !== g.a * x + g.c) bad1++; }
      if (Math.abs(g.d) > 60) bad1++;
    }
    ok(bad1 === 0 && seen1.one > 40 && seen1.add > 40 && seen1.rest > 120, 'two L1: one-step forms and ranges (' + JSON.stringify(seen1) + ')');
    let bad2 = 0;
    for (let i = 0; i < 400; i++) { const g = M.genTwo(0, 2); if (!g.x || g.x < -9 || g.x > 9 || Math.abs(g.a) < 2 || Math.abs(g.a) > 6 || !g.c || g.d !== g.a * g.x + g.c) bad2++; }
    ok(bad2 === 0, 'two L2: today’s ranges and d');
    const F = ['like', 'brack', 'over', 'part', 'rev'], cnt = {}, opp = { n: 0, d: 0 }; let bad3 = 0;
    for (let i = 0; i < 800; i++) {
      const g = M.genTwo(0, 3); cnt[g.form] = (cnt[g.form] || 0) + 1;
      const x = g.x;
      if (!x || !Number.isInteger(x)) bad3++;
      if (g.form === 'like') {
        opp.d++; if ((g.a > 0) !== (g.b > 0)) opp.n++; if (Math.abs(g.d) > 60) bad3++;
        if (g.a < -6 || g.a > 8 || g.b < -6 || g.b > 8 || !g.a || !g.b) bad3++;
        const s = g.a + g.b; if (!s || s === 1 || s === -1 || !g.c || g.c < -12 || g.c > 12) bad3++;
        if (g.d !== s * x + g.c || x < -9 || x > 9) bad3++;
      } else if (g.form === 'brack') {
        if (Math.abs(g.a) < 2 || Math.abs(g.a) > 6 || !g.c || g.c < -9 || g.c > 9 || g.d !== g.a * (x + g.c) || Math.abs(g.d) > 60 || x < -9 || x > 9) bad3++;
      } else if (g.form === 'over') {
        if (g.a < 2 || g.a > 6 || !g.c || g.c < -12 || g.c > 12 || !g.d || g.d < -6 || g.d > 6 || x < -30 || x > 30 || g.d !== (x + g.c) / g.a) bad3++;
      } else if (g.form === 'part') {
        if (g.p < 2 || g.p > 5 || g.k < 2 || g.k > 6 || Q.gcd(g.p, g.k) !== 1 || !g.c || g.c < -9 || g.c > 9) bad3++;
        if (!x || Math.abs(x) > 24 || x % g.k !== 0 || g.d !== (g.p / g.k) * x + g.c) bad3++;
      } else {
        if (g.a < 2 || g.a > 6 || !g.c || g.c < -12 || g.c > 12 || g.d !== g.c - g.a * x || x < -9 || x > 9) bad3++;
      }
    }
    ok(bad3 === 0 && F.every(f => cnt[f] >= 80 && cnt[f] <= 320), 'two L3: forms, ranges and values by arithmetic (' + JSON.stringify(cnt) + ')');
    ok(opp.n > opp.d * .35 && opp.n < opp.d * .65, 'two L3 like: a and b have opposite signs about half the time (' + opp.n + '/' + opp.d + ')');
    ok(!M.genTwo().form, 'two: genTwo() is level 2');
    const dT = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genTwo(0, lv))); return s.size; };
    ok(dT(1) >= 25 && dT(2) >= 25 && dT(3) >= 25, 'two: 25+ different items at every level');
    const hand = g => { if (g.form === 'like') return Q.div(g.d - g.c, g.a + g.b); if (g.form === 'brack') return Q.sub(Q.div(g.d, g.a), g.c); if (g.form === 'over') return Q.sub(Q.mul(g.a, g.d), g.c); if (g.form === 'part') return Q.div(Q.mul(g.d - g.c, g.k), g.p); return Q.div(g.c - g.d, g.a); };
    let badA = 0;
    for (let i = 0; i < 400; i++) { const g = M.genTwo(0, 3); const r = M.checkTwo(g, { x: hand(g) }); if (!r.ok) badA++; }
    ok(badA === 0, 'two L3: right answer by plain arithmetic passes');
    const cue = (g, x) => { const r = M.checkTwo(g, { x: Q.of(x) }); return (r.code || 'ok') + '|' + (r.cue || ''); };
    const LK = { form: 'like', a: 3, b: 5, c: 7, d: 23, x: 2 };
    ok(cue(LK, Q.q(16, 3)) === 'add|Add both x terms', 'two L3 like: both x terms not added named');
    ok(cue(LK, -8) === 'between|Check the sign between', 'two L3 like: sign between named');
    ok(cue(LK, Q.q(15, 4)) === 'undo|Undo +7 with −7', 'two L3 like: number moved the wrong way named');
    const BK = { form: 'brack', a: 3, c: 4, d: 18, x: 2 };
    ok(cue(BK, Q.q(14, 3)) === 'inside|Multiply every term inside', 'two L3 brack: c not multiplied named');
    ok(cue(BK, 10) === 'undo|Undo +4 with −4', 'two L3 brack: number moved the wrong way named');
    ok(cue(BK, 6) === 'undotoo|Undo +4 too', 'two L3 brack: number left unmoved named');
    const OK = { form: 'over', a: 4, c: 5, d: 2, x: 3 };
    ok(cue(OK, 13) === 'undo|Undo +5 with −5', 'two L3 over: number moved the wrong way named');
    ok(cue(OK, -12) === 'first|Multiply by 4 first', 'two L3 over: multiplied before moving named');
    ok(cue(OK, Q.q(-9, 2)) === 'divmult|÷ 4 is undone by × 4', 'two L3 over: divided instead of multiplied named');
    const PK = { form: 'part', p: 2, k: 3, c: 1, d: 5, x: 6 };
    ok(cue(PK, 12) === 'divtoo|Divide by 2 too', 'two L3 part: dividend not divided named');
    ok(cue(PK, 2) === 'multtoo|Multiply by 3 too', 'two L3 part: not multiplied by k named');
    ok(cue(PK, Q.q(8, 3)) === 'order|Multiply by 3, divide by 2', 'two L3 part: order named');
    ok(cue(PK, 9) === 'undo|Undo +1 with −1', 'two L3 part: number moved the wrong way named');
    const RK = { form: 'rev', a: 3, c: 10, d: 4, x: 2 };
    ok(cue(RK, -2) === 'negx|The x term is negative', 'two L3 rev: negative x term named');
    ok(cue(RK, Q.q(14, 3)) === 'undo|Undo +10 with −10', 'two L3 rev: number moved the wrong way named');
    ok(cue(LK, 100).indexOf('Undo one step at a time') >= 0, 'two L3: else cue');
    ok(cue({ a: 3, c: 0, d: 12, x: 4 }, 7) === 'other|Divide by 3', 'two L1 one-step: else cue divides');
    ok(cue({ a: 1, c: 5, d: 9, x: 4 }, 14) === 'inverse|Undo +5 with −5', 'two L1 one-step: wrong inverse named');
    ok(cue({ a: 1, c: 5, d: 9, x: 4 }, 3).indexOf('Undo +5 with −5') >= 0, 'two L1 one-step: else cue');
    let badCue = 0;
    for (let i = 0; i < 400; i++) { const g = M.genTwo(0, 1); for (const x of [0, 1, -1, 7, -7]) { const r = M.checkTwo(g, { x: Q.q(x) }); if (!r.ok && (/÷ 1\b/.test(r.cue) || /[+−]0\b/.test(r.cue))) badCue++; } }
    ok(badCue === 0, 'two L1: no “÷ 1” or “+0” in a cue');
    SHOWN.run(ok, 'two', 300, it => ({ yes: [{ x: it.x }], no: [{ x: it.x + 1 }] }));
  }
  /* ---- tab 2: brackets, three levels ---- */
  {
    let bad = 0;
    for (let i = 0; i < 400; i++) { const g = M.genBr(0, 1); if (g.a < 2 || g.a > 6 || g.p !== 1 || !g.c || g.c < -9 || g.c > 9) bad++; const r = M.checkBr(g, { k: Q.q(g.a), c0: Q.q(g.a * g.c) }); if (!r.ok) bad++; }
    ok(bad === 0, 'brackets L1: ranges and answer');
    let bad2 = 0;
    for (let i = 0; i < 400; i++) { const g = M.genBr(0, 2); if (!g.c || g.c < -9 || g.c > 9) bad2++; const r = M.checkBr(g, { k: Q.q(g.a * g.p), c0: Q.q(g.a * g.c) }); if (!r.ok) bad2++; }
    ok(bad2 === 0, 'brackets L2: today’s ranges and answer');
    const F = ['two', 'minus', 'frac'], cnt = {}, negC = { n: 0, d: 0 }; let bad3 = 0;
    for (let i = 0; i < 800; i++) {
      const g = M.genBr(0, 3); cnt[g.form] = (cnt[g.form] || 0) + 1;
      const key = M.brKey(g);
      if (!Number.isInteger(key.k) || !Number.isInteger(key.c0) || !key.k || !key.c0) bad3++;
      if (Math.abs(key.k) > 60 || Math.abs(key.c0) > 60) bad3++;
      if (g.form === 'two') {
        if (g.a < 2 || g.a > 5 || g.b < 2 || g.b > 5 || g.p < 1 || g.p > 3 || g.s < 1 || g.s > 3 || !g.c || Math.abs(g.c) > 6 || !g.d || Math.abs(g.d) > 6 || !['+', '−'].includes(g.op)) bad3++;
      } else if (g.form === 'minus') {
        negC.d++; if (g.c < 0) negC.n++;
        if (g.n < 2 || g.n > 9 || !g.m || Math.abs(g.m) > 9 || g.a < 1 || g.a > 5 || g.p < 1 || g.p > 3 || !g.c || Math.abs(g.c) > 6) bad3++;
      } else {
        if (g.u < 1 || g.u > 3 || g.w < 2 || g.w > 5 || Q.gcd(g.u, g.w) !== 1 || ![1, -1].includes(g.s) || !g.p || !g.c || Math.abs(g.p) > 24 || Math.abs(g.c) > 24 || g.p % g.w || g.c % g.w) bad3++;
      }
      if (!M.checkBr(g, { k: Q.q(key.k), c0: Q.q(key.c0) }).ok) bad3++;
    }
    ok(bad3 === 0 && F.every(f => cnt[f] >= 133 && cnt[f] <= 534), 'brackets L3: forms, ranges and answer by arithmetic (' + JSON.stringify(cnt) + ')');
    ok(negC.n > negC.d * .35 && negC.n < negC.d * .65, 'brackets L3 minus: about half have c negative (' + negC.n + '/' + negC.d + ')');
    ok(!M.genBr().form, 'brackets: genBr() is level 2');
    const dT = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genBr(0, lv))); return s.size; };
    ok(dT(1) >= 25 && dT(2) >= 25 && dT(3) >= 25, 'brackets: 25+ different items at every level');
    const two = { form: 'two', a: 2, p: 3, c: 4, op: '−', b: 5, s: 2, d: 3 };
    ok(M.checkBr(two, { k: -4, c0: 5 }).code === 'second', 'brackets L3 two: second number not multiplied named');
    ok(M.checkBr(two, { k: -4, c0: -11 }).code === 'firstnum', 'brackets L3 two: first number not multiplied named');
    ok(M.checkBr(two, { k: -4, c0: 23 }).code === 'minusone', 'brackets L3 two: minus on the first term only named');
    ok(M.checkBr(two, { k: 16, c0: 23 }).code === 'asplus', 'brackets L3 two: minus read as plus named');
    ok(M.checkBr(two, { k: 4, c0: 7 }).code === 'signs', 'brackets L3 two: both signs wrong named');
    const mi = { form: 'minus', n: 5, m: 7, a: 3, p: 2, c: 4 };
    ok(M.checkBr(mi, { k: -1, c0: 19 }).code === 'minusnum', 'brackets L3 minus: number not negated named');
    ok(M.checkBr(mi, { k: 11, c0: 19 }).code === 'noplus', 'brackets L3 minus: minus dropped named');
    ok(M.checkBr(mi, { k: -1, c0: 3 }).code === 'inside', 'brackets L3 minus: constant not multiplied named');
    ok(M.checkBr(mi, { k: 4, c0: 15 }).code === 'before', 'brackets L3 minus: multiplied and subtracted at once named');
    const fr = { form: 'frac', u: 2, w: 3, s: 1, p: 6, c: -9 };
    ok(M.checkBr(fr, { k: 4, c0: -9 }).code === 'inside', 'brackets L3 frac: constant not multiplied named');
    ok(M.checkBr(fr, { k: 9, c0: Q.q(-27, 2) }).code === 'byfrac', 'brackets L3 frac: multiplied by the fraction upside down named');
    ok(M.checkBr(fr, { k: -4, c0: 6 }).code === 'signs', 'brackets L3 frac: both signs wrong named');
    ok(M.checkBr(fr, { k: 12, c0: -18 }).code === 'dividew', 'brackets L3 frac: not divided by w named');
    ok(M.checkBr(two, { k: 1, c0: 1 }).code === 'other', 'brackets L3: else cue');
    SHOWN.run(ok, 'br', 300, (it, an) => { const k = Q.val(an.k), c = Q.val(an.c0); return { want: v => k * v.x + c, yes: [{ x: 2 }, { x: -3 }] }; });
  }
  /* ---- tab 3: both sides, three levels ---- */
  {
    let bad = 0, c0 = 0;
    for (let i = 0; i < 400; i++) {
      const g = M.genBoth(0, 1);
      if (!(g.a > g.b && g.a > 0 && g.b > 0 && g.x >= 1 && g.x <= 9)) bad++;
      if (g.c === 0) c0++; else if (g.c < 1 || g.c > 10) bad++;
      if (!g.d || Math.abs(g.d) > 60 || g.d !== g.a * g.x + g.c - g.b * g.x) bad++;
      if (!M.checkBoth(g, { x: Q.q(g.x) }).ok) bad++;
    }
    ok(bad === 0 && c0 > 130 && c0 < 270, 'both L1: ranges, half with c = 0, and answer (' + c0 + '/400 c = 0)');
    let bad2 = 0;
    for (let i = 0; i < 400; i++) { const g = M.genBoth(0, 2); if (!g.x || Math.abs(g.x) > 8 || g.a === g.b || !g.c || !g.d) bad2++; if (!M.checkBoth(g, { x: Q.q(g.x) }).ok) bad2++; }
    ok(bad2 === 0, 'both L2: today’s ranges and answer');
    const F = ['br2', 'br1', 'like', 'neg'], cnt = {}; let bad3 = 0;
    const hand = g => {
      if (g.form === 'br2') return Q.div(g.b * g.d - g.a * g.c, g.a - g.b);
      if (g.form === 'br1') return Q.div(g.d - g.k - g.a * g.c, g.a * g.p - g.b);
      if (g.form === 'like') return Q.div(g.d - g.c, g.a + g.e - g.b);
      return Q.div(g.c - g.d, g.a + g.b);
    };
    for (let i = 0; i < 800; i++) {
      const g = M.genBoth(0, 3); cnt[g.form] = (cnt[g.form] || 0) + 1;
      const x = g.x; if (!x || !Number.isInteger(x) || x < -9 || x > 9) bad3++;
      if (g.form === 'br2') {
        if (Math.abs(g.a) < 2 || Math.abs(g.a) > 6 || Math.abs(g.b) < 2 || Math.abs(g.b) > 6 || g.a === g.b || !g.c || Math.abs(g.c) > 9 || !g.d || Math.abs(g.d) > 9) bad3++;
        if (g.a * (x + g.c) !== g.b * (x + g.d) || Math.abs(g.a * g.c) > 60 || Math.abs(g.b * g.d) > 60) bad3++;
      } else if (g.form === 'br1') {
        if (![2, 3, 4, 5, -2, -3].includes(g.a) || ![1, 2].includes(g.p) || !g.c || Math.abs(g.c) > 6 || !g.k || Math.abs(g.k) > 9 || !g.b || Math.abs(g.b) > 8 || g.b === g.a * g.p) bad3++;
        if (g.a * (g.p * x + g.c) + g.k !== g.b * x + g.d || Math.abs(g.d) > 60) bad3++;
      } else if (g.form === 'like') {
        const s = g.a + g.e; if (!s || s === 1 || s === -1 || s === g.b || g.a < -6 || g.a > 8 || g.e < -6 || g.e > 8 || g.b < 2 || g.b > 9 || !g.c || !g.d) bad3++;
        if (g.a * x + g.c + g.e * x !== g.b * x + g.d || Math.abs(g.d) > 60) bad3++;
      } else {
        if (g.a < 1 || g.a > 7 || g.b < 1 || g.b > 7 || !g.c || !g.d || Math.abs(g.c) > 15 || Math.abs(g.d) > 15 || g.a + g.b === 1) bad3++;
        if (g.c - g.a * x !== g.b * x + g.d) bad3++;
      }
      if (!M.checkBoth(g, { x: hand(g) }).ok) bad3++;
    }
    ok(bad3 === 0 && F.every(f => cnt[f] >= 100 && cnt[f] <= 400), 'both L3: forms, ranges and answer by arithmetic (' + JSON.stringify(cnt) + ')');
    ok(!M.genBoth().form, 'both: genBoth() is level 2');
    const dT = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genBoth(0, lv))); return s.size; };
    ok(dT(1) >= 25 && dT(2) >= 25 && dT(3) >= 25, 'both: 25+ different items at every level');
    const b2 = { form: 'br2', a: 4, c: 5, b: 2, d: 12, x: 2 };
    ok(M.checkBoth(b2, { x: Q.q(7, 2) }).code === 'inside', 'both L3 br2: constants not multiplied named');
    ok(M.checkBoth(b2, { x: Q.q(2, 3) }).code === 'addx', 'both L3 br2: x terms added named');
    const b1 = { form: 'br1', a: 3, p: 2, c: 4, k: 5, b: 1, d: 27, x: 2 };
    ok(M.checkBoth(b1, { x: Q.q(18, 5) }).code === 'inside', 'both L3 br1: c not multiplied named');
    ok(M.checkBoth(b1, { x: 4 }).code === 'undo', 'both L3 br1: k not undone named');
    ok(M.checkBoth(b1, { x: Q.q(10, 7) }).code === 'addx', 'both L3 br1: x terms added named');
    const lk = { form: 'like', a: 3, e: 2, c: 5, b: 2, d: 11, x: 2 };
    ok(M.checkBoth(lk, { x: 6 }).code === 'collect', 'both L3 like: x terms not added first named');
    ok(M.checkBoth(lk, { x: Q.q(6, 7) }).code === 'addx', 'both L3 like: x terms added named');
    const ng = { form: 'neg', a: 2, b: 3, c: 9, d: 4, x: 1 };
    ok(M.checkBoth(ng, { x: 5 }).code === 'addax', 'both L3 neg: x term not added named');
    ok(M.checkBoth(ng, { x: Q.q(13, 5) }).code === 'undo', 'both L3 neg: number undone the wrong way named');
    ok(M.checkBoth({ form: 'neg', a: 1, b: 2, c: 9, d: 3, x: 2 }, { x: 6 }).cue === 'Add x to both sides', 'both L3 neg: a = 1 cue says x');
    ok(M.checkBoth(lk, { x: -2 }).code === 'sign', 'both L3: negative of the answer named');
    ok(M.checkBoth(lk, { x: 100 }).cue === 'Expand, collect, then solve', 'both L3: else cue');
    SHOWN.run(ok, 'both', 300, it => ({ yes: [{ x: it.x }], no: [{ x: it.x + 1 }] }));
  }
  /* ---- tab 4: fractions, three levels ---- */
  {
    let bad = 0;
    for (let i = 0; i < 400; i++) {
      const g = M.genFrac(0, 1);
      if (g.A.d < 2 || g.A.d > 6 || g.A.n !== 1 || !Q.val(g.K) || Math.abs(Q.val(g.K)) > 6 || !Q.val(g.R) || Math.abs(Q.val(g.R)) > 6 || g.L !== g.A.d || g.mode !== 'kfrac') bad++;
      const an = M.fracAns(g); if (!M.checkFrac(g, an).ok) bad++;
    }
    ok(bad === 0, 'fractions L1: ranges and answer');
    let bad2 = 0;
    for (let i = 0; i < 400; i++) { const g = M.genFrac(0, 2); if (g.form) bad2++; if (!M.checkFrac(g, M.fracAns(g)).ok) bad2++; }
    ok(bad2 === 0, 'fractions L2: today’s items and answer, no form');
    const F = ['both', 'xx', 'top'], cnt = {}; let bad3 = 0;
    const sol = g => g.form === 'both' ? Q.div(Q.sub(g.R, g.K), Q.sub(g.A, g.B)) : g.form === 'xx' ? Q.div(g.R, Q.add(g.A, g.B)) : Q.sub(Q.mul(g.p, Q.sub(g.R, g.K)), g.c);
    for (let i = 0; i < 800; i++) {
      const g = M.genFrac(0, 3); cnt[g.form] = (cnt[g.form] || 0) + 1;
      const x = sol(g); if (g.form !== 'top' && (!Q.isInt(x) || !Q.val(x) || Math.abs(Q.val(x)) > 9)) bad3++;
      if (g.form === 'both') {
        if (g.A.d < 2 || g.A.d > 6 || g.B.d < 2 || g.B.d > 6 || g.A.d === g.B.d || Q.eq(g.A, g.B)) bad3++;
        if (g.L !== Q.lcm(g.A.d, g.B.d) || g.L > 24) bad3++;
        if (!Q.isInt(g.K) || !Q.isInt(g.R) || !Q.val(g.K) || !Q.val(g.R) || Math.abs(Q.val(g.K)) > 6 || Math.abs(Q.val(g.R)) > 6) bad3++;
        if (Math.abs(Q.val(Q.mul(g.K, g.L))) > 60 || Math.abs(Q.val(Q.mul(g.R, g.L))) > 60) bad3++;
      } else if (g.form === 'xx') {
        if (g.A.d < 2 || g.A.d > 6 || g.B.d < 2 || g.B.d > 6 || g.A.d === g.B.d || Q.eq(Q.add(g.A, g.B), 0)) bad3++;
        if (!(g.R.d === 1 || g.A.d % g.R.d === 0 || g.B.d % g.R.d === 0)) bad3++;
        if (g.L !== Q.lcm(Q.lcm(g.A.d, g.B.d), g.R.d) || g.L > 24) bad3++;
      } else {
        if (g.p < 2 || g.p > 6 || g.K.d < 2 || g.K.d > 6 || g.K.d === g.p || !g.c || Math.abs(g.c) > 6) bad3++;
        if (!Q.isInt(g.R) || !Q.val(g.R) || Math.abs(Q.val(g.R)) > 6 || g.L !== Q.lcm(g.p, g.K.d) || g.L > 24 || g.L === g.p) bad3++;
      }
      let an;
      if (g.form === 'both') an = { A: Q.mul(g.A, g.L), K: Q.mul(g.K, g.L), B: Q.mul(g.B, g.L), R: Q.mul(g.R, g.L) };
      else if (g.form === 'xx') an = { A: Q.mul(Q.add(g.A, g.B), g.L), R: Q.mul(g.R, g.L) };
      else an = { A: Q.q(g.L, g.p), K: Q.add(Q.div(Q.mul(g.L, g.c), g.p), Q.mul(g.K, g.L)), R: Q.mul(g.R, g.L) };
      if (g.form === 'top' && !Q.val(an.K)) bad3++;
      if (Math.abs(Q.val(an.A)) > 60 || Math.abs(Q.val(an.R)) > 60 || Math.abs(Q.val(an.K || 0)) > 60) bad3++;
      if (!M.checkFrac(g, an).ok) bad3++;
    }
    ok(bad3 === 0 && F.every(f => cnt[f] >= 133 && cnt[f] <= 534), 'fractions L3: forms, ranges and answer by arithmetic (' + JSON.stringify(cnt) + ')');
    ok(!M.genFrac().form, 'fractions: genFrac() is level 2');
    const dT = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genFrac(0, lv))); return s.size; };
    ok(dT(1) >= 25 && dT(2) >= 25 && dT(3) >= 25, 'fractions: 25+ different items at every level');
    const bo = { form: 'both', A: Q.q(1, 2), K: Q.q(1), B: Q.q(1, 3), R: Q.q(2), L: 6 };
    ok(M.checkFrac(bo, { A: Q.q(3), K: Q.q(6), B: Q.q(2), R: Q.q(12) }).ok, 'fractions L3 both: right answer');
    ok(M.checkFrac(bo, { A: Q.q(6), K: Q.q(12), B: Q.q(4), R: Q.q(24) }).ok && /Smallest is × 6/.test(M.checkFrac(bo, { A: Q.q(6), K: Q.q(12), B: Q.q(4), R: Q.q(24) }).cue), 'fractions L3 both: a bigger multiple accepted with a note');
    ok(M.checkFrac(bo, { A: Q.q(3), K: Q.q(6), B: Q.q(2), R: Q.q(2) }).code === 'lcd' && M.checkFrac(bo, { A: Q.q(3), K: Q.q(6), B: Q.q(2), R: Q.q(2) }).miss === 3, 'fractions L3 both: one term left unchanged named');
    ok(M.checkFrac(bo, { A: Q.q(3), K: Q.q(1), B: Q.q(2), R: Q.q(12) }).code === 'lcd', 'fractions L3 both: the number term left unchanged named');
    ok(M.checkFrac(bo, { A: Q.q(3, 2), K: Q.q(3), B: Q.q(1), R: Q.q(6) }).code === 'notint', 'fractions L3 both: still fractions named');
    ok(M.checkFrac(bo, { A: Q.q(1), K: Q.q(1), B: Q.q(1), R: Q.q(1) }).code === 'other', 'fractions L3 both: else cue');
    const xx = { form: 'xx', A: Q.q(1, 2), B: Q.q(1, 6), R: Q.q(2), L: 6 };
    ok(M.checkFrac(xx, { A: Q.q(4), R: Q.q(12) }).ok, 'fractions L3 xx: right answer');
    ok(M.checkFrac(xx, { A: Q.q(8), R: Q.q(24) }).ok && /Smallest is × 6/.test(M.checkFrac(xx, { A: Q.q(8), R: Q.q(24) }).cue), 'fractions L3 xx: a bigger multiple accepted');
    ok(M.checkFrac(xx, { A: Q.q(4), R: Q.q(2) }).code === 'rmul', 'fractions L3 xx: R not multiplied named');
    ok(M.checkFrac(xx, { A: Q.q(3), R: Q.q(12) }).code === 'collect', 'fractions L3 xx: x terms not collected named');
    ok(M.checkFrac(xx, { A: Q.q(2), R: Q.q(12) }).code === 'tops', 'fractions L3 xx: tops added named');
    ok(M.checkFrac(xx, { A: Q.q(1), R: Q.q(1) }).code === 'other', 'fractions L3 xx: else cue');
    const tp = { form: 'top', p: 2, c: 3, K: Q.q(1, 3), R: Q.q(4), L: 6 };
    ok(M.checkFrac(tp, { A: Q.q(3), K: Q.q(11), R: Q.q(24) }).ok, 'fractions L3 top: right answer');
    ok(M.checkFrac(tp, { A: Q.q(6), K: Q.q(22), R: Q.q(48) }).ok && /Smallest is × 6/.test(M.checkFrac(tp, { A: Q.q(6), K: Q.q(22), R: Q.q(48) }).cue), 'fractions L3 top: a bigger multiple accepted');
    ok(M.checkFrac(tp, { A: Q.q(3), K: Q.q(5), R: Q.q(24) }).code === 'topmul', 'fractions L3 top: c not multiplied named');
    ok(M.checkFrac(tp, { A: Q.q(3), K: Q.q(28, 3), R: Q.q(24) }).code === 'klost', 'fractions L3 top: K left out named');
    ok(M.checkFrac(tp, { A: Q.q(3), K: Q.q(11), R: Q.q(4) }).code === 'rmul', 'fractions L3 top: R not multiplied named');
    ok(M.checkFrac(tp, { A: Q.q(3), K: Q.q(9), R: Q.q(24) }).code === 'collect', 'fractions L3 top: numbers not collected named');
    ok(M.checkFrac(tp, { A: Q.q(1), K: Q.q(1), R: Q.q(1) }).code === 'other', 'fractions L3 top: else cue');
    SHOWN.run(ok, 'frac', 300, it => ({ yes: [{ x: Q.val(sol(it)) }] }));
  }
  /* ---- tab 5: flip?, three levels ---- */
  {
    const relT = (rel, a, b) => ({ '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[rel]);
    const L1K = ['divneg', 'divpos', 'add', 'sub'];
    let bad = 0, neg1 = 0;
    for (let i = 0; i < 400; i++) {
      const g = M.genFlip(0, 1);
      if (!L1K.includes(g.kind) || !['<', '>'].includes(g.rel) || g.form) bad++;
      if (g.kind === 'divneg') neg1++;
      if (g.ans !== (g.flip ? MODEL.FLIP[g.rel] : g.rel)) bad++;
      if (!relT(g.ans, g.t, g.v)) bad++;
    }
    ok(bad === 0 && neg1 > 40, 'flip L1: four kinds, < and > only, sign and test point (' + neg1 + ' divides by a negative)');
    let bad2 = 0;
    for (let i = 0; i < 400; i++) { const g = M.genFlip(0, 2); if (g.form) bad2++; if (g.ans !== (g.flip ? MODEL.FLIP[g.rel] : g.rel)) bad2++; }
    ok(bad2 === 0, 'flip L2: today’s items have no form');
    const F = ['two', 'both', 'over', 'right'], cnt = {}; let bad3 = 0; const negc = { two: 0, both: 0, over: 0 };
    const ansOf = g => {
      if (g.form === 'right') { const up = relT(g.rel, g.d, g.a * (g.v + 1) + g.c); return up ? (g.rel.length === 2 ? '>=' : '>') : (g.rel.length === 2 ? '<=' : '<'); }
      const neg = g.form === 'both' ? g.a - g.b < 0 : g.form === 'over' ? g.s < 0 : g.a < 0;
      return neg ? MODEL.FLIP[g.rel] : g.rel;
    };
    for (let i = 0; i < 800; i++) {
      const g = M.genFlip(0, 3); cnt[g.form] = (cnt[g.form] || 0) + 1;
      if (!g.v || !Number.isInteger(g.v) || g.v < -9 || g.v > 9) bad3++;
      if (g.form === 'two') {
        negc.two += g.a < 0 ? 1 : 0;
        if (Math.abs(g.a) < 2 || Math.abs(g.a) > 6 || !g.c || Math.abs(g.c) > 9 || g.d !== g.a * g.v + g.c || Math.abs(g.d) > 60) bad3++;
      } else if (g.form === 'both') {
        negc.both += g.a - g.b < 0 ? 1 : 0;
        if (!g.a || !g.b || Math.abs(g.a) > 6 || Math.abs(g.b) > 6 || g.a - g.b === 0 || g.a - g.b === 1 || !g.c || !g.d || Math.abs(g.c) > 9 || Math.abs(g.d) > 60) bad3++;
        if (g.d !== (g.a - g.b) * g.v + g.c) bad3++;
      } else if (g.form === 'over') {
        negc.over += g.s < 0 ? 1 : 0;
        if (g.w < 2 || g.w > 5 || ![1, -1].includes(g.s) || !g.c || Math.abs(g.c) > 9 || g.v % g.w !== 0 || Math.abs(g.v) > 9) bad3++;
        if (g.d !== g.s * (g.v / g.w) + g.c || !Q.eq(g.a, Q.q(g.s, g.w))) bad3++;
      } else {
        if (Math.abs(g.a) < 2 || Math.abs(g.a) > 6 || !g.c || Math.abs(g.c) > 9 || g.d !== g.a * g.v + g.c || Math.abs(g.d) > 60) bad3++;
      }
      if (g.ans !== ansOf(g) || g.flip !== (g.ans !== g.rel)) bad3++;
      if (!M.checkFlip(g, { v: ansOf(g) }).ok) bad3++;
      if (!relT(g.ans, g.t, g.v)) bad3++;
    }
    ok(bad3 === 0 && F.every(f => cnt[f] >= 100 && cnt[f] <= 400), 'flip L3: forms, ranges, sign by arithmetic (' + JSON.stringify(cnt) + ')');
    ok(negc.two > 60 && negc.two < 160 && negc.both > 60 && negc.both < 160 && negc.over > 60 && negc.over < 160, 'flip L3: negative coefficients about half the time (' + JSON.stringify(negc) + ')');
    ok(!M.genFlip().form, 'flip: genFlip() is level 2');
    const dT = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genFlip(0, lv))); return s.size; };
    ok(dT(1) >= 25 && dT(2) >= 25 && dT(3) >= 25, 'flip: 25+ different items at every level');
    let badE = 0;
    for (let i = 0; i < 400; i++) {
      const g = M.genFlip(0, 3);
      for (let t = g.v - 3; t <= g.v + 3; t++) {
        let l, r;
        if (g.form === 'two') { l = g.a * t + g.c; r = g.d; }
        else if (g.form === 'both') { l = g.a * t + g.c; r = g.b * t + g.d; }
        else if (g.form === 'over') { l = (g.s * t) / g.w + g.c; r = g.d; }
        else { l = g.d; r = g.a * t + g.c; }
        if (relT(g.rel, l, r) !== relT(g.ans, t, g.v)) badE++;
      }
    }
    ok(badE === 0, 'flip L3: the start line is true at t exactly when x ans v is (v − 3 … v + 3, 400 items)');
    const neg = { form: 'two', kind: 'two-step', rel: '<', a: -3, c: 5, b: 0, d: -1, v: 2, flip: true, ans: '>', t: 3 };
    ok(M.checkFlip(neg, { v: '<' }).cue === '÷ by a negative: flip it', 'flip L3 two: missed flip named');
    const pos = { form: 'two', kind: 'two-step', rel: '<', a: 3, c: 5, b: 0, d: 11, v: 2, flip: false, ans: '<', t: 1 };
    ok(M.checkFlip(pos, { v: '>' }).cue === '÷ by a positive: no flip', 'flip L3 two: flipped a positive named');
    const bo = { form: 'both', kind: 'two-step', rel: '<', a: 1, c: 5, b: 4, d: -1, v: 2, flip: true, ans: '>', t: 3 };
    ok(M.checkFlip(bo, { v: '<' }).cue === '÷ by a negative: flip it', 'flip L3 both: missed flip named');
    const on = { form: 'over', kind: 'two-step', rel: '<', a: Q.q(-1, 2), w: 2, s: -1, c: 1, b: 0, d: 0, v: 2, flip: true, ans: '>', t: 3 };
    ok(M.checkFlip(on, { v: '<' }).cue === '· by a negative: flip it', 'flip L3 over: missed flip named');
    const op = { form: 'over', kind: 'two-step', rel: '<', a: Q.q(1, 2), w: 2, s: 1, c: 1, b: 0, d: 2, v: 2, flip: false, ans: '<', t: 1 };
    ok(M.checkFlip(op, { v: '>' }).cue === '· by a positive: no flip', 'flip L3 over: flipped a positive named');
    const ri = { form: 'right', kind: 'two-step', rel: '<', a: 2, c: 1, b: 0, d: 7, v: 3, flip: true, ans: '>', t: 4 };
    ok(M.checkFlip(ri, { v: '<' }).cue === 'Read it from x', 'flip L3 right: wrong pick named');
    ok(M.checkFlip({ ...ri, a: -2, c: 13, flip: false, ans: '<' }, { v: '>' }).cue === 'Flip it, then read from x', 'flip L3 right: negative x term named');
  }
  /* ---- tab 6: graph it, three levels ---- */
  {
    const relT = (rel, a, b) => ({ '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[rel]);
    let bad = 0;
    for (let i = 0; i < 400; i++) { const g = M.genIneq(0, 1); if (g.back !== false || g.form) bad++; const an = { at: g.b, closed: g.rel.length === 2, dir: g.rel[0] === '>' ? 'R' : 'L' }; if (!M.checkIneq(g, an).ok) bad++; }
    ok(bad === 0, 'graph L1: back is false and the answer passes');
    let bad2 = 0;
    for (let i = 0; i < 400; i++) { const g = M.genIneq(0, 2); if (g.form) bad2++; const an = { at: g.b, closed: g.rel.length === 2, dir: g.rel[0] === '>' ? 'R' : 'L' }; if (!M.checkIneq(g, an).ok) bad2++; }
    ok(bad2 === 0, 'graph L2: today’s items and answer');
    const F = ['two', 'right', 'both', 'brack'], cnt = {}; let bad3 = 0;
    const sides = (g, x) => g.form === 'two' ? [g.a * x + g.c, g.d] : g.form === 'right' ? [g.d, g.a * x + g.c] : g.form === 'both' ? [g.a * x + g.c, g.e * x + g.d] : [g.a * (x + g.c), g.d];
    for (let i = 0; i < 800; i++) {
      const g = M.genIneq(0, 3); cnt[g.form] = (cnt[g.form] || 0) + 1;
      if (!g.b || g.b < -6 || g.b > 6 || g.back !== false) bad3++;
      if (g.form === 'two') {
        if (Math.abs(g.a) < 2 || Math.abs(g.a) > 5 || !g.c || Math.abs(g.c) > 9 || g.d !== g.a * g.b + g.c || Math.abs(g.d) > 60) bad3++;
        if (g.rel !== (g.a < 0 ? MODEL.FLIP[g.srel] : g.srel) || g.flip !== (g.a < 0)) bad3++;
      } else if (g.form === 'right') {
        if (Math.abs(g.a) < 2 || Math.abs(g.a) > 5 || !g.c || Math.abs(g.c) > 9 || g.d !== g.a * g.b + g.c || Math.abs(g.d) > 60) bad3++;
        if (g.rel !== (g.a > 0 ? MODEL.FLIP[g.srel] : g.srel) || g.flip !== (g.a > 0)) bad3++;
      } else if (g.form === 'both') {
        if (!g.a || !g.e || Math.abs(g.a) > 6 || Math.abs(g.e) > 6 || g.a - g.e === 0 || g.a - g.e === 1 || !g.c || !g.d || Math.abs(g.c) > 9 || Math.abs(g.d) > 60) bad3++;
        if (g.d !== (g.a - g.e) * g.b + g.c || g.rel !== (g.a - g.e < 0 ? MODEL.FLIP[g.srel] : g.srel)) bad3++;
      } else {
        if (Math.abs(g.a) < 2 || Math.abs(g.a) > 5 || !g.c || Math.abs(g.c) > 6 || g.d !== g.a * (g.b + g.c) || Math.abs(g.d) > 60) bad3++;
        if (g.rel !== (g.a < 0 ? MODEL.FLIP[g.srel] : g.srel)) bad3++;
      }
      const an = { at: g.b, closed: g.rel.length === 2, dir: g.rel[0] === '>' ? 'R' : 'L' };
      if (!M.checkIneq(g, an).ok) bad3++;
      for (const x of [g.b - 1, g.b, g.b + 1]) { const s = sides(g, x); if (relT(g.srel, s[0], s[1]) !== relT(g.rel, x, g.b)) bad3++; }
    }
    ok(bad3 === 0 && F.every(f => cnt[f] >= 100 && cnt[f] <= 400), 'graph L3: forms, ranges, solved sign and boundary by arithmetic (' + JSON.stringify(cnt) + ')');
    ok(!M.genIneq().form, 'graph: genIneq() is level 2');
    const dT = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genIneq(0, lv))); return s.size; };
    ok(dT(1) >= 25 && dT(2) >= 25 && dT(3) >= 25, 'graph: 25+ different items at every level');
    const fl = { form: 'two', a: -3, c: 5, d: -1, b: 2, rel: '>', srel: '<', flip: true };
    ok(M.checkIneq(fl, { at: 2, closed: false, dir: 'L' }).cue === '÷ by a negative: flip it', 'graph L3: missed flip named');
    const ri = { form: 'right', a: 2, c: 1, d: 7, b: 3, rel: '>', srel: '<', flip: true };
    ok(M.checkIneq(ri, { at: 3, closed: false, dir: 'L' }).cue === 'Read it from x', 'graph L3 right: not flipped named');
    ok(M.checkIneq({ ...ri, a: -2, c: 13, rel: '<', flip: false }, { at: 3, closed: false, dir: 'R' }).cue === 'Flip it, then read from x', 'graph L3 right: negative x term named');
    const pl = { form: 'two', a: 3, c: 5, d: 11, b: 2, rel: '<', srel: '<', flip: false };
    ok(M.checkIneq(pl, { at: 2, closed: false, dir: 'R' }).cue === 'Test a point: which side works?', 'graph L3: side chosen the wrong way named');
    ok(M.checkIneq(pl, { at: -2, closed: false, dir: 'L' }).cue === 'Check the sign of the boundary', 'graph L3: boundary sign named');
    ok(M.checkIneq(pl, { at: 5, closed: true, dir: 'R' }).cue === 'Solve it: boundary first', 'graph L3: boundary not solved named');
    ok(M.checkIneq(pl, { at: 2, closed: true, dir: 'L' }).cue === '< or >: open dot ○', 'graph L3: closed dot for a strict sign named');
    ok(M.checkIneq(pl, { at: 2, closed: true, dir: 'R' }).cue === 'Check the dot and the side', 'graph L3: both wrong named');
    SHOWN.run(ok, 'ineq', 300, (it, an) => {
      const d = an.dir === 'R' ? 1 : -1, yes = [{ x: it.b + d }], no = [{ x: it.b - d }];
      if (an.closed) yes.push({ x: it.b }); else no.push({ x: it.b });
      return { yes, no };
    });
  }
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 6, 'six tabs');
  /* ---- worked answers: the balance steps (WORK) ---- */
  {
    const W = WORK, tabs = { two: M.genTwo, both: M.genBoth, frac: M.genFrac, flip: M.genFlip, ineq: M.genIneq, br: M.genBr };
    const isX1 = P => P.length === 1 && P[0].t === 'x' && Q.eq(P[0].n, 1), kOf = P => P.length === 1 && P[0].t === 'k' ? P[0].v : null;
    let bad = 0, err = '', n = 0;
    const fail = (it, why) => { bad++; if (!err) err = why + ' ' + JSON.stringify(it); };
    for (const id in tabs) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
      const it = tabs[id](0, lv); n++;
      try {
        const lines = W.worked(id, it);
        if (!lines.length || lines.some(l => /undefined|NaN|null|✗/.test(l))) fail(it, id + ' L' + lv + ' line');
        if (id === 'br') continue;
        const F = W.frames(id, it), drawn = F.filter(f => !f.text), last = drawn[drawn.length - 1], end = F[F.length - 1];
        if (drawn.length > 5) fail(it, id + ' too many balances');
        if (id === 'two' || id === 'both') {
          // every balance stays level at the answer, and the last one reads x = answer
          if (F.some(f => !Q.eq(W.wt(f.L, it.x), W.wt(f.R, it.x)))) fail(it, id + ' not level');
          if (!isX1(end.L) || !Q.eq(kOf(end.R), it.x)) fail(it, id + ' end');
        } else if (id === 'frac') {
          const a = M.fracAns(it), L = last.L, R = last.R, x0 = L.filter(p => p.t === 'x'), k0 = L.filter(p => p.t === 'k');
          // the same equation at two values of x, times the LCD
          [2, 7].forEach(v => { if (!Q.eq(W.wt(L, v), Q.mul(W.wt(F[0].L, v), it.L)) || !Q.eq(W.wt(R, v), Q.mul(W.wt(F[0].R, v), it.L))) fail(it, 'frac not times L'); });
          if (it.form === 'both') { if (!Q.eq(L[0].n, a.A) || !Q.eq(L[1].v, a.K) || !Q.eq(R[0].n, a.B) || !Q.eq(R[1].v, a.R)) fail(it, 'frac both ans'); }
          else { if (x0.length !== 1 || !Q.eq(x0[0].n, a.A) || !Q.eq(k0.length ? k0[0].v : 0, a.K || 0) || !Q.eq(kOf(R), a.R)) fail(it, 'frac ans'); }
          if (last.L.concat(last.R).some(p => (p.t === 'x' && !Q.isInt(p.n)) || (p.t === 'k' && !Q.isInt(p.v)) || p.t === 'd')) fail(it, 'frac not whole');
        } else {
          // every line has the same solutions as the first; the last reads x (rel) answer
          const rel = id === 'flip' ? it.ans : it.rel, at = id === 'flip' ? it.v : it.b;
          if (!isX1(end.L) || end.rel !== rel || !Q.eq(kOf(end.R), at)) fail(it, id + ' end ' + end.rel);
          for (let t = at - 6; t <= at + 6; t += 0.5) { const tr = F.map(f => M.holds(f.rel, Q.val(W.wt(f.L, t)), Q.val(W.wt(f.R, t)))); if (tr.some(b => b !== tr[0])) { fail(it, id + ' not equivalent at ' + t); break; } }
          const t = W.testAt(id, it); if (!M.holds(F[0].rel, Q.val(W.wt(F[0].L, t)), Q.val(W.wt(F[0].R, t)))) fail(it, id + ' test point');
          if (F.some(f => f.flip) !== F.slice(1).some(f => f.op && /\((−|-)/.test(f.op) && /[÷·]/.test(f.op))) fail(it, id + ' flip mark');
        }
      } catch (e) { fail(it, id + ' L' + lv + ' threw ' + e.message); }
    }
    ok(bad === 0, 'worked answers: every balance level or equivalent, ends at the answer (' + n + ' items)' + (err ? ' ' + err : ''));
  }
};
</script>
