<script>
window.EXTRA = ok => {
  const M = MODEL, q = Q.q;
  ok(M.checkBase({ a: 3, n: 4, form: 'neg', v: -81 }, { v: q(81) }).code === 'base', 'base: −3⁴ read as (−3)⁴ named');
  ok(M.checkBase({ a: 3, n: 4, form: 'paren', v: 81 }, { v: q(12) }).code === 'mult', 'base: 3 × 4 named');
  ok(M.checkBase({ a: 2, n: 3, form: 'paren', v: -8 }, { v: q(8) }).code === 'pairs', 'base: odd count of negatives named');
  const LVB = ['minus', 'sum', 'coef', 'frac'];
  ok(M.checkBase({ form: 'minus', a: 3, n: 2, v: -9 }, { v: q(9) }).code === 'outside', 'base L3: outside minus named');
  ok(M.checkBase({ form: 'minus', a: 3, n: 2, v: -9 }, { v: q(6) }).code === 'mult', 'base L3: −(−3)² as 3 · 2 named');
  const sumIt = { form: 'sum', P: { a: 3, n: 2, f: 'pos', v: 9 }, R: { a: 2, n: 3, f: 'paren', v: -8 }, op: '−', v: 17 };
  ok(M.checkBase(sumIt, { v: q(1) }).code === 'between', 'base L3 sum: op taken the other way named');
  ok(M.checkBase(sumIt, { v: q(-1) }).code === 'psign', 'base L3 sum: a power’s sign turned over named');
  ok(M.checkBase(sumIt, { v: q(14) }).code === 'mult', 'base L3 sum: power read as base · exponent named');
  const coefIt = { form: 'coef', k: 3, a: 2, n: 3, f: 'pos', v: 24 };
  ok(M.checkBase(coefIt, { v: q(216) }).code === 'bracket', 'base L3 coef: (k·a)ⁿ named');
  ok(M.checkBase(coefIt, { v: q(-24) }).code === 'sign', 'base L3 coef: negative of the answer named');
  ok(M.checkBase(coefIt, { v: q(18) }).code === 'mult', 'base L3 coef: k·a·n named');
  const fracIt = { form: 'frac', p: 2, q: 3, n: 2, f: 'pos', v: q(4, 9) };
  ok(M.checkBase(fracIt, { v: q(4, 3) }).code === 'powers', 'base L3 frac: pⁿ/q named');
  ok(M.checkBase(fracIt, { v: q(2, 9) }).code === 'powers', 'base L3 frac: p/qⁿ named');
  ok(M.checkBase(fracIt, { v: q(2, 3) }).code === 'mult', 'base L3 frac: p/q named');
  ok(M.checkBase(fracIt, { v: q(-4, 9) }).code === 'sign', 'base L3 frac: negative of the answer named');
  ok(M.checkBase(fracIt, { v: q(5, 9) }).cue === 'Write out the factors', 'base L3 frac: else cue');
  const vBase = t => t.form === 'paren' ? Math.pow(-t.a, t.n) : t.form === 'neg' ? -Math.pow(t.a, t.n) : Math.pow(t.a, t.n);
  let badB1 = 0, badB3 = 0; const formsB = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genBase(0, 1);
    if (!['pos', 'paren'].includes(it.form)) badB1++;
    if (it.form === 'pos') { if (it.n === 2 && (it.a < 2 || it.a > 12)) badB1++; if (it.n === 3 && ![2, 3, 4, 5, 10].includes(it.a)) badB1++; if (it.n === 4 && ![2, 3].includes(it.a)) badB1++; if (it.n === 5 && it.a !== 2) badB1++; if (![2, 3, 4, 5].includes(it.n)) badB1++; }
    else { if (it.n === 2 && (it.a < 2 || it.a > 9)) badB1++; if (it.n === 3 && ![2, 3].includes(it.a)) badB1++; if (![2, 3].includes(it.n)) badB1++; }
    if (it.v !== vBase(it)) badB1++;
    const j = M.genBase(0, 3); formsB[j.form] = 1;
    if (!LVB.includes(j.form)) { badB3++; continue; }
    const pv = t => t.f === 'paren' ? Math.pow(-t.a, t.n) : t.f === 'neg' ? -Math.pow(t.a, t.n) : Math.pow(t.a, t.n);
    if (j.form === 'minus') { if (j.v !== -Math.pow(-j.a, j.n) || Math.abs(j.v) > 125) badB3++; }
    if (j.form === 'sum') { if (Math.abs(pv(j.P)) > 64 || Math.abs(pv(j.R)) > 64 || j.R.f === 'neg' || pv(j.P) === pv(j.R) || j.v !== (j.op === '+' ? pv(j.P) + pv(j.R) : pv(j.P) - pv(j.R)) || j.v === 0) badB3++; }
    if (j.form === 'coef') { if ([0, 1, -1].includes(j.k) || j.k < -5 || j.k > 5 || j.v !== j.k * (j.f === 'paren' ? Math.pow(-j.a, j.n) : Math.pow(j.a, j.n)) || Math.abs(j.v) > 100) badB3++; }
    if (j.form === 'frac') { if (Math.abs(j.v.n) > 125 || j.v.d > 125 || !Number.isInteger(j.v.n) || Math.abs(Q.val(j.v) - (j.f === 'paren' ? (j.n % 2 ? -1 : 1) : j.f === 'neg' ? -1 : 1) * Math.pow(j.p / j.q, j.n)) > 1e-9) badB3++; }
  }
  ok(badB1 === 0, 'base L1: ranges for pos and paren, exact values');
  ok(badB3 === 0 && LVB.every(f => formsB[f]), 'base L3: minus, sum, coef and frac all appear, ranges and values by arithmetic (' + Object.keys(formsB).join(',') + ')');
  ok(!LVB.includes(M.genBase().form), 'base: genBase() is level 2');
  const distinctB = (lv) => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genBase(0, lv))); return s.size; };
  ok(distinctB(1) >= 25 && distinctB(2) >= 25 && distinctB(3) >= 25, 'base: 25+ different items at every level');
  window.DRILL.setTab('base'); window.DRILL.setLevel(3);
  window.DRILL.newItem({ form: 'sum', P: { a: 4, n: 2, f: 'neg', v: -16 }, R: { a: 8, n: 2, f: 'pos', v: 64 }, op: '−', v: -80 });
  window.DRILL.show();
  const stray = document.getElementById('svg').textContent;
  ok(stray.indexOf('(') < 0 && stray.indexOf(')') < 0, 'base sum: no brackets round a leading minus or a minus after =');
  ok(M.checkZero({ a: 7, form: 'plain', v: 1 }, { v: q(0) }).code === 'zero', 'zero: 7⁰ = 0 named');
  ok(M.checkZero({ a: 7, form: 'neg', v: -1 }, { v: q(1) }).code === 'neg', 'zero: −7⁰ = 1 named');
  ok(M.checkZero({ a: 7, form: 'one', v: 7 }, { v: q(1) }).cue === 'Exponent 1: one factor', 'zero L1: a¹ read as 1 named');
  ok(M.checkZero({ a: 7, form: 'one', v: 7 }, { v: q(0) }).cue === 'Exponent 1: one factor', 'zero L1: a¹ read as 0 named');
  ok(M.checkZero({ a: 7, form: 'one', v: 7 }, { v: q(5) }).cue === 'Exponent 1: one factor', 'zero L1: a¹ read as 5 named');
  const zk = { form: 'kx', s: 1, k: 4, j: 2, L: 'x', M: 'y', op: '+', v: 5 };
  ok(M.checkZero(zk, { v: q(0) }).code === 'zero', 'zero L3 kx: everything as 0 named');
  ok(M.checkZero(zk, { v: q(2) }).code === 'letter', 'zero L3 kx: first term read as 1 named');
  ok(M.checkZero(zk, { v: q(6) }).code === 'bracket', 'zero L3 kx: bracket read as its base named');
  ok(M.checkZero(zk, { v: q(3) }).code === 'between', 'zero L3 kx: sign between named');
  ok(M.checkZero({ form: 'mix', a: 3, k: 2, b: 5, op: '+', v: 11 }, { v: q(9) }).cue === 'Zero exponent gives 1, not 0', 'zero L3 mix: every zero power as 0 named');
  ok(M.checkZero({ form: 'quot', a: 4, m: 6, k: 5, op: '+', v: 6 }, { v: q(5) }).cue === 'Zero exponent gives 1, not 0', 'zero L3 quot: every zero power as 0 named');
  ok(M.checkZero({ form: 'mix', a: 3, k: 2, b: 5, op: '+', v: 11 }, { v: q(19) }).cue === 'Zero exponent gives 1', 'zero L3 mix: b⁰ read as b named');
  ok(M.checkZero({ form: 'mix', a: 3, k: 2, b: 5, op: '+', v: 11 }, { v: q(8) }).code === 'mult', 'zero L3 mix: a² read as 2a named');
  ok(M.checkZero({ form: 'mix', a: 3, k: 2, b: 5, op: '+', v: 11 }, { v: q(7) }).code === 'between', 'zero L3 mix: sign between named');
  ok(M.checkZero({ form: 'quot', a: 4, m: 6, k: 5, op: '+', v: 6 }, { v: q(9) }).cue === 'Zero exponent gives 1', 'zero L3 quot: a⁰ read as a named');
  ok(M.checkZero({ form: 'quot', a: 4, m: 6, k: 5, op: '+', v: 6 }, { v: q(4) }).code === 'between', 'zero L3 quot: sign between named');
  ok(M.checkZero({ form: 'pow', a: 4, m: 6, b: 3, k: 2, op: '+', v: 3 }, { v: q(0) }).code === 'zero', 'zero L3 pow: everything as 0 named');
  ok(M.checkZero({ form: 'pow', a: 4, m: 6, b: 3, k: 2, op: '+', v: 3 }, { v: q(-1) }).code === 'between', 'zero L3 pow: sign between named');
  let badZ1 = 0; const formsZ = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genZero(0, 1);
    if (!['plain', 'paren', 'one'].includes(it.form)) badZ1++;
    if (it.a < 2 || it.a > (it.form === 'one' ? 12 : 60)) badZ1++;
    if (it.v !== (it.form === 'one' ? it.a : 1)) badZ1++;
    const j = M.genZero(0, 3); formsZ[j.form] = 1;
    if (j.form === 'kx') { if (![1, -1].includes(j.s) || j.k < 2 || j.k > 9 || j.j < 2 || j.j > 9 || j.k === j.j || j.L === j.M || j.v !== j.s * j.k + (j.op === '+' ? 1 : -1)) badZ1++; }
    if (j.form === 'mix') { if (j.a < 2 || j.a > 9 || j.k < 2 || j.k > 9 || j.b < 2 || j.b > 40 || j.a === j.b || j.v !== j.a * j.a + (j.op === '+' ? j.k : -j.k) || j.v === 0) badZ1++; }
    if (j.form === 'quot') { if (j.k < 3 || j.k > 20 || j.a < 3 || j.a > 9 || j.m < 5 || j.m > 9 || j.v !== j.k + (j.op === '+' ? 1 : -1)) badZ1++; }
    if (j.form === 'pow') { if (j.a < 3 || j.a > 9 || j.m < 5 || j.m > 9 || j.k < 2 || j.k > 9 || j.b < 2 || j.b > 40 || j.v !== 1 + (j.op === '+' ? j.k : -j.k)) badZ1++; }
  }
  ok(badZ1 === 0 && ['kx', 'mix', 'quot', 'pow'].every(f => formsZ[f]), 'zero: L1 forms and ranges, L3 forms and values by arithmetic');
  ok(!['kx', 'mix', 'quot', 'pow'].includes(M.genZero().form), 'zero: genZero() is level 2');
  const distinctZ = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genZero(0, lv))); return s.size; };
  ok(distinctZ(1) >= 25 && distinctZ(2) >= 25 && distinctZ(3) >= 25, 'zero: 25+ different items at every level');
  let kxN = 0, kxBad = 0;
  window.DRILL.setTab('zero'); window.DRILL.setLevel(3);
  for (let i = 0; i < 400; i++) {
    window.DRILL.newItem(); const it = window.DRILL.state().item;
    if (it.form === 'kx') { kxN++; const h = document.getElementById('prompt').innerHTML; if (h.indexOf('(') < 0 || h.indexOf(')') < 0) kxBad++; }
  }
  ok(kxN > 0 && kxBad === 0, 'zero L3 kx: the prompt brackets the second factor (' + kxN + ' items)');
  window.DRILL.newItem({ form: 'kx', s: 1, k: 4, j: 8, L: 'x', M: 'm', op: '+', v: 5 });
  const kxPrompt = document.getElementById('prompt').textContent;
  ok(kxPrompt.indexOf('4') >= 0 && kxPrompt.indexOf('+') >= 0 && kxPrompt.indexOf('8') >= 0, 'zero L3 kx: prompt keeps both terms (' + kxPrompt + ')');
  const b = { s: '2', v: 2 };
  ok(M.checkProd({ b, m: 3, n: 4, e: 7 }, { b: q(4), e: q(7) }).code === 'basemul', 'multiply: base multiplied named');
  ok(M.checkProd({ b, m: 3, n: 4, e: 7 }, { b: q(2), e: q(12) }).code === 'mulexp', 'multiply: exponents multiplied named');
  ok(M.checkQuot({ b, m: 8, n: 2, e: 6 }, { b: q(2), e: q(4) }).code === 'divexp', 'divide: exponents divided named');
  const qB = { form: 'two', b: { s: '2', v: 2 }, m: 5, n: 2, p: 3, e: 4 };
  ok(M.checkQuot(qB, { b: q(2), e: q(7) }).code === 'last', 'divide L3 two: last power not divided named');
  ok(M.checkQuot(qB, { b: q(2), e: q(10) }).code === 'sumall', 'divide L3 two: all three added named');
  const qB2 = { form: 'two', b: { s: '2', v: 2 }, m: 4, n: 2, p: 3, e: 3 };
  ok(M.checkQuot(qB2, { b: q(2), e: q(5) }).code === 'mul', 'divide L3 two: first two multiplied named');
  ok(M.checkQuot(qB2, { b: q(2), e: q(-1) }).code === 'mul2', 'divide L3 two: bottom added named');
  const qS = { form: 'stack', b: { s: '2', v: 2 }, m: 7, n: 2, p: 3, e: 2 };
  ok(M.checkQuot(qS, { b: q(2), e: q(8) }).code === 'both', 'divide L3 stack: only one bottom exponent subtracted named');
  ok(M.checkQuot(qS, { b: q(2), e: q(5) }).code === 'one', 'divide L3 stack: bottom product added named');
  ok(M.checkQuot(qS, { b: q(2), e: q(1) }).cue === 'Bottom first: 2 + 3', 'divide L3 stack: bottom multiplied named');
  ok(M.checkQuot({ form: 'miss', b: { s: '2', v: 2 }, m: 6, n: 2, t: 4, top: true, e: 6 }, { e: q(2) }).code === 'addback', 'divide L3 miss: top missing read as t − n named');
  ok(M.checkQuot({ form: 'miss', b: { s: '2', v: 2 }, m: 6, n: 2, t: 4, top: true, e: 6 }, { e: q(4) }).code === 'result', 'divide L3 miss: result named');
  ok(M.checkQuot({ form: 'miss', b: { s: '2', v: 2 }, m: 6, n: 4, t: 2, top: false, e: 4 }, { e: q(8) }).code === 'sub', 'divide L3 miss: bottom missing added named');
  const qC = { form: 'coef', k: 6, j: 3, m: 5, n: 2, L: 'x', c: 2, e: 3 };
  ok(M.checkQuot(qC, { c: q(3), e: q(3) }).code === 'numdiv', 'divide L3 coef: numbers subtracted named');
  ok(M.checkQuot(qC, { c: q(-2), e: q(3) }).code === 'sign', 'divide L3 coef: sign named');
  ok(M.checkQuot(qC, { c: q(2), e: q(7) }).code === 'subexp', 'divide L3 coef: exponents added named');
  let badQ1 = 0; const formsQ = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genQuot(0, 1);
    if (it.n < 2 || it.n > 4 || it.m < it.n + 1 || it.m > it.n + 5 || it.e !== it.m - it.n) badQ1++;
    if (!it.b.letter && (it.b.v < 2 || it.b.v > 9)) badQ1++;
    const j = M.genQuot(0, 3); formsQ[j.form] = 1;
    if (j.form === 'two') { if (j.m < 1 || j.m > 7 || j.n < 1 || j.n > 7 || (j.m === 1 && j.n === 1) || j.p < 2 || j.p > 6 || j.e !== j.m + j.n - j.p || j.e < 1 || j.e > 9) badQ1++; }
    if (j.form === 'stack') { if (j.n < 1 || j.n > 4 || j.p < 1 || j.p > 4 || (j.n === 1 && j.p === 1) || j.m < 2 || j.m > 12 || j.e !== j.m - j.n - j.p || j.e < 1 || j.e > 6) badQ1++; }
    if (j.form === 'miss') {
      if (j.t < 2 || j.t > 8 || j.e < 2 || j.e > 12) badQ1++;
      if (j.top ? (j.m !== j.e || j.n < 2 || j.n > 12 || j.t !== j.e - j.n) : (j.n !== j.e || j.m < 2 || j.m > 12 || j.t !== j.m - j.e)) badQ1++;
    }
    if (j.form === 'coef') { if (Math.abs(j.j) < 2 || Math.abs(j.j) > 9 || Math.abs(j.c) < 2 || Math.abs(j.c) > 9 || j.k !== j.c * j.j || j.n < 1 || j.n > 5 || j.m - j.n < 1 || j.m - j.n > 6 || j.e !== j.m - j.n) badQ1++; }
  }
  ok(badQ1 === 0 && ['two', 'stack', 'miss', 'coef'].every(f => formsQ[f]), 'divide: L1 ranges, L3 forms and values (' + Object.keys(formsQ).join(',') + ')');
  ok(!M.genQuot().form, 'divide: genQuot() is level 2');
  const distinctQ = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genQuot(0, lv))); return s.size; };
  ok(distinctQ(1) >= 25 && distinctQ(2) >= 25 && distinctQ(3) >= 25, 'divide: 25+ different items at every level');
  ok(M.checkPow({ b, m: 3, n: 2, e: 6 }, { b: q(2), e: q(5) }).code === 'addexp', 'power of a power: added named');
  const pM = { form: 'mul', b: { s: '2', v: 2 }, m: 2, n: 3, p: 4, e: 10 };
  ok(M.checkPow(pM, { b: q(2), e: q(9) }).code === 'add', 'pow L3 mul: exponents added named');
  ok(M.checkPow(pM, { b: q(2), e: q(24) }).code === 'nop', 'pow L3 mul: last exponent stacked as a power named');
  ok(M.checkPow(pM, { b: q(2), e: q(6) }).code === 'last', 'pow L3 mul: last power left out named');
  const pD = { form: 'div', b: { s: '2', v: 2 }, m: 4, n: 3, p: 2, e: 10 };
  ok(M.checkPow(pD, { b: q(2), e: q(9) }).code === 'add', 'pow L3 div: exponents added named');
  ok(M.checkPow(pD, { b: q(2), e: q(12) }).code === 'last', 'pow L3 div: last power left out named');
  ok(M.checkPow(pD, { b: q(2), e: q(14) }).code === 'plus', 'pow L3 div: last power added named');
  ok(M.checkPow(pD, { b: q(2), e: q(6) }).code === 'divp', 'pow L3 div: last power divided named');
  ok(M.checkPow({ form: 'miss', b: { s: '2', v: 2 }, m: 3, n: 3, t: 9, inner: true, e: 3 }, { e: q(6) }).code === 'back', 'pow L3 miss: t − known named');
  ok(M.checkPow({ form: 'miss', b: { s: '2', v: 2 }, m: 3, n: 2, t: 6, inner: false, e: 2 }, { e: q(18) }).code === 'mulback', 'pow L3 miss: t · known named');
  const pR = { form: 'rew', b: 2, K: 8, r: 3, n: 2, e: 6 };
  ok(M.checkPow(pR, { e: q(2) }).cue === 'Write 8 as a power first', 'pow L3 rew: K left plain named');
  ok(M.checkPow(pR, { e: q(5) }).code === 'add', 'pow L3 rew: r + n named');
  let badW1 = 0; const formsW = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genPow(0, 1);
    if (it.m < 2 || it.m > 4 || ![2, 3].includes(it.n) || it.e !== it.m * it.n) badW1++;
    if (!it.b.letter && (it.b.v < 2 || it.b.v > 9)) badW1++;
    const j = M.genPow(0, 3); formsW[j.form] = 1;
    if (j.form === 'mul') { if (j.m < 2 || j.m > 5 || j.n < 2 || j.n > 4 || j.p < 1 || j.p > 6 || j.e !== j.m * j.n + j.p) badW1++; }
    if (j.form === 'div') { if (j.m < 2 || j.m > 5 || j.n < 2 || j.n > 4 || j.p < 2 || j.p > 8 || j.e !== j.m * j.n - j.p || j.e < 1 || j.e > 9) badW1++; }
    if (j.form === 'miss') {
      const known = j.inner ? j.n : j.m;
      if (known < 2 || known > 5 || j.e < 2 || j.e > 6 || j.t !== j.m * j.n) badW1++;
    }
    if (j.form === 'rew') {
      const okb = [[2, 4, 2], [2, 8, 3], [2, 16, 4], [3, 9, 2], [3, 27, 3], [5, 25, 2], [10, 100, 2], [10, 1000, 3]].some(r => r[0] === j.b && r[1] === j.K && r[2] === j.r);
      if (!okb || j.n < 2 || j.n > 5 || j.e !== j.r * j.n) badW1++;
    }
  }
  ok(badW1 === 0 && ['mul', 'div', 'miss', 'rew'].every(f => formsW[f]), 'pow: L1 ranges, L3 forms and values (' + Object.keys(formsW).join(',') + ')');
  ok(!M.genPow().form, 'pow: genPow() is level 2');
  const distinctW = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genPow(0, lv))); return s.size; };
  ok(distinctW(1) >= 25 && distinctW(2) >= 25 && distinctW(3) >= 25, 'pow: 25+ different items at every level');
  ok(M.checkProd({ b: { s: 'x', letter: true }, m: 5, n: 1, e: 6 }, { e: q(6) }).ok, 'multiply: letter base, x⁵ · x = x⁶');
  ok(M.checkProd({ form: 'three', b: { s: '3', v: 3 }, m: 1, n: 2, p: 4, e: 7 }, { b: q(27), e: q(7) }).code === 'basemul', 'multiply L3 three: base multiplied named');
  ok(M.checkProd({ form: 'three', b: { s: '3', v: 3 }, m: 1, n: 2, p: 4, e: 7 }, { b: q(3), e: q(8) }).code === 'mulexp', 'multiply L3 three: exponents multiplied named');
  ok(M.checkProd({ form: 'three', b: { s: '3', v: 3 }, m: 1, n: 2, p: 4, e: 7 }, { b: q(3), e: q(6) }).code === 'bare', 'multiply L3 three: bare base dropped named');
  ok(M.checkProd({ form: 'miss', b: { s: '2', v: 2 }, n: 3, t: 8, first: true, e: 5 }, { e: q(11) }).code === 'add', 'multiply L3 miss: added the known and the total named');
  ok(M.checkProd({ form: 'miss', b: { s: '2', v: 2 }, n: 2, t: 8, first: false, e: 6 }, { e: q(4) }).code === 'div', 'multiply L3 miss: divided named');
  ok(M.checkProd({ form: 'miss', b: { s: '2', v: 2 }, n: 3, t: 8, first: true, e: 5 }, { e: q(8) }).code === 'total', 'multiply L3 miss: total named');
  const mc = { form: 'coef', k: 2, j: 3, m: 2, n: 3, L: 'x', c: 6, e: 5 };
  ok(M.checkProd(mc, { c: q(5), e: q(5) }).code === 'numadd', 'multiply L3 coef: numbers added named');
  ok(M.checkProd(mc, { c: q(-6), e: q(5) }).code === 'sign', 'multiply L3 coef: sign named');
  ok(M.checkProd(mc, { c: q(6), e: q(6) }).code === 'addexp', 'multiply L3 coef: exponents multiplied named');
  const mr = { form: 'rew', b: 2, K: 8, r: 3, n: 2, first: true, e: 5 };
  ok(M.checkProd(mr, { e: q(2) }).cue === 'Write 8 as a power too', 'multiply L3 rew: K left as a plain number named');
  ok(M.checkProd(mr, { e: q(6) }).code === 'mul', 'multiply L3 rew: r · n named');
  ok(M.checkProd(mr, { e: q(3) }).cue === 'Write 8 as a power too', 'multiply L3 rew: K read as b¹ named');
  let badP1 = 0, negC = 0, coefN = 0; const formsP = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genProd(0, 1);
    if (it.m < 2 || it.m > 5 || it.n < 2 || it.n > 5 || it.e !== it.m + it.n) badP1++;
    if (!it.b.letter && (it.b.v < 2 || it.b.v > 9)) badP1++;
    const j = M.genProd(0, 3); formsP[j.form] = 1;
    if (j.form === 'three') {
      const ex = [j.m, j.n, j.p];
      if (ex.filter(x => x === 1).length !== 1 || ex.some(x => x !== 1 && (x < 2 || x > 6)) || j.e !== j.m + j.n + j.p) badP1++;
    }
    if (j.form === 'miss') { if (j.n < 2 || j.n > 6 || j.e < 2 || j.e > 8 || j.t !== j.n + j.e) badP1++; }
    if (j.form === 'coef') {
      if ([0, 1, -1].includes(j.k) || [0, 1, -1].includes(j.j) || j.k < -6 || j.k > 6 || j.j < -6 || j.j > 6 || j.m < 1 || j.m > 6 || j.n < 1 || j.n > 6 || (j.m === 1 && j.n === 1) || j.c !== j.k * j.j || j.e !== j.m + j.n) badP1++;
      if (j.k < 0 || j.j < 0) negC++;
      coefN++;
    }
    if (j.form === 'rew') {
      const okb = [[2, 4, 2], [2, 8, 3], [2, 16, 4], [3, 9, 2], [3, 27, 3], [5, 25, 2], [10, 100, 2], [10, 1000, 3]].some(r => r[0] === j.b && r[1] === j.K && r[2] === j.r);
      if (!okb || j.n < 2 || j.n > 6 || j.e !== j.r + j.n) badP1++;
    }
  }
  ok(badP1 === 0 && ['three', 'miss', 'coef', 'rew'].every(f => formsP[f]), 'multiply: L1 ranges, L3 forms, values and limits (' + Object.keys(formsP).join(',') + ')');
  ok(negC > coefN * .25 && negC < coefN * .72, 'multiply L3 coef: at least one number negative about half the time (' + negC + '/' + coefN + ')');
  ok(!M.genProd().form, 'multiply: genProd() is level 2');
  const distinctP = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genProd(0, lv))); return s.size; };
  ok(distinctP(1) >= 25 && distinctP(2) >= 25 && distinctP(3) >= 25, 'multiply: 25+ different items at every level');
  ok(M.checkBr({ k: 2, m: 3, n: 4, L: 'x', c: 16, e: 12 }, { c: q(2), e: q(12) }).code === 'coef', 'brackets: number not raised named');
  ok(M.checkBr({ k: 2, m: 3, n: 4, L: 'x', c: 16, e: 12 }, { c: q(8), e: q(12) }).code === 'coefmul', 'brackets: number · n named');
  ok(M.checkBr({ k: -3, m: 1, n: 3, L: 'x', c: -27, e: 3 }, { c: q(27), e: q(3) }).code === 'sign', 'brackets: sign named');
  const bC = { form: 'coef', j: 2, k: 3, m: 3, n: 2, L: 'x', c: 18, e: 6 };
  ok(M.checkBr(bC, { c: q(36), e: q(6) }).code === 'bracket', 'brackets L3 coef: whole bracket to the power named');
  ok(M.checkBr(bC, { c: q(6), e: q(6) }).cue === 'Raise the 3 to the 2 too', 'brackets L3 coef: k not raised named');
  ok(M.checkBr(bC, { c: q(12), e: q(6) }).cue === 'A power, not times 2', 'brackets L3 coef: k · n named');
  ok(M.checkBr(bC, { c: q(-18), e: q(6) }).code === 'sign', 'brackets L3 coef: sign named');
  ok(M.checkBr(bC, { c: q(18), e: q(5) }).code === 'powmul', 'brackets L3 coef: exponents added named');
  const bT = { form: 'two', k: 2, m: 3, p: 2, n: 2, L: 'x', M: 'y', c: 4, e: 6, f: 4 };
  ok(M.checkBr(bT, { c: q(2), e: q(6), f: q(4) }).cue === 'Raise the 2 to the 2 too', 'brackets L3 two: k not raised named');
  ok(M.checkBr(bT, { c: q(-4), e: q(6), f: q(4) }).code === 'sign', 'brackets L3 two: sign named');
  ok(M.checkBr(bT, { c: q(4), e: q(3), f: q(4) }).code === 'unchanged', 'brackets L3 two: x exponent not changed named');
  ok(M.checkBr(bT, { c: q(4), e: q(6), f: q(2) }).code === 'unchanged2', 'brackets L3 two: y exponent not changed named');
  ok(M.checkBr(bT, { c: q(4), e: q(5), f: q(4) }).code === 'powmul', 'brackets L3 two: exponents added named');
  const bF = { form: 'frac', p: 2, q: 3, m: 3, n: 2, L: 'x', c: q(4, 9), e: 6 };
  ok(M.checkBr(bF, { c: q(4, 3), e: q(6) }).code === 'topbottom', 'brackets L3 frac: pⁿ over q named');
  ok(M.checkBr(bF, { c: q(2, 9), e: q(6) }).code === 'topbottom', 'brackets L3 frac: p over qⁿ named');
  ok(M.checkBr(bF, { c: q(2, 3), e: q(6) }).code === 'topbottom2', 'brackets L3 frac: p over q named');
  ok(M.checkBr(bF, { c: q(4, 9), e: q(5) }).code === 'powmul', 'brackets L3 frac: exponents added named');
  const bD = { form: 'div', k: 4, m: 5, n: 2, j: 2, p: 3, L: 'x', c: 8, e: 7 };
  ok(M.checkBr(bD, { c: q(2), e: q(7) }).cue === 'Raise the 4 to the 2 first', 'brackets L3 div: k not powered first named');
  ok(M.checkBr(bD, { c: q(4), e: q(7) }).cue === 'A power, not times 2', 'brackets L3 div: k · n named');
  ok(M.checkBr(bD, { c: q(8), e: q(10) }).code === 'bottom', 'brackets L3 div: bottom exponent not subtracted named');
  ok(M.checkBr(bD, { c: q(8), e: q(13) }).code === 'bottom2', 'brackets L3 div: bottom exponent added named');
  ok(M.checkBr(bD, { c: q(8), e: q(4) }).code === 'powmul', 'brackets L3 div: exponents added then subtracted named');
  let badR1 = 0; const formsR = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genBr(0, 1);
    if (![2, 3, 4, 5, 10].includes(it.k) || ![1, 2].includes(it.m) || ![2, 3].includes(it.n) || it.c !== Math.pow(it.k, it.n) || it.e !== it.m * it.n) badR1++;
    const j = M.genBr(0, 3); formsR[j.form] = 1;
    if (j.form === 'coef') { if ([0, 1, -1].includes(j.j) || j.j < -5 || j.j > 5 || ![2, 3, 4, 5, -2, -3].includes(j.k) || j.n < 2 || j.n > 3 || j.m < 1 || j.m > 4 || j.c !== j.j * Math.pow(j.k, j.n) || Math.abs(j.c) > 200 || j.e !== j.m * j.n) badR1++; }
    if (j.form === 'two') { if (![2, 3, 5, -2, -3].includes(j.k) || j.m < 1 || j.m > 4 || j.p < 1 || j.p > 4 || j.m === j.p || j.n < 2 || j.n > 3 || j.c !== Math.pow(j.k, j.n) || j.e !== j.m * j.n || j.f !== j.p * j.n) badR1++; }
    if (j.form === 'frac') { if (j.p < 1 || j.p > 5 || j.q < 2 || j.q > 5 || Q.gcd(j.p, j.q) !== 1 || j.n < 2 || j.n > 3 || j.m < 1 || j.m > 4 || !Q.eq(j.c, q(Math.pow(j.p, j.n), Math.pow(j.q, j.n))) || j.e !== j.m * j.n) badR1++; }
    if (j.form === 'div') {
      if (j.k < 2 || j.k > 5 || j.n < 2 || j.n > 3 || j.j < 2 || j.j > 12 || Math.pow(j.k, j.n) % j.j !== 0 || j.j === Math.pow(j.k, j.n) || j.p < 1 || j.p > 6 || j.m < 1 || j.m > 4 || j.e !== j.m * j.n - j.p || j.e < 1 || j.e > 8 || j.c !== Math.pow(j.k, j.n) / j.j) badR1++;
    }
  }
  ok(badR1 === 0 && ['coef', 'two', 'frac', 'div'].every(f => formsR[f]), 'brackets: L1 ranges, L3 forms and values (' + Object.keys(formsR).join(',') + ')');
  ok(!M.genBr().form, 'brackets: genBr() is level 2');
  const distinctR = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genBr(0, lv))); return s.size; };
  ok(distinctR(1) >= 25 && distinctR(2) >= 25 && distinctR(3) >= 25, 'brackets: 25+ different items at every level');
  ok(M.checkNeg({ form: 'int', a: 2, n: 3, v: q(1, 8) }, { v: q(-8) }).code === 'negans', 'negative: negative answer named');
  ok(M.checkNeg({ form: 'int', a: 2, n: 3, v: q(1, 8) }, { v: q(8) }).code === 'noflip', 'negative: no reciprocal named');
  ok(M.checkNeg({ form: 'int', a: 2, n: 3, v: q(1, 8) }, { v: q(-6) }).code === 'mult', 'negative: 2 · −3 named');
  ok(M.checkNeg({ form: 'frac', p: 1, d: 3, n: 2, v: q(9) }, { v: Q.parse('9') }).ok, 'negative: (1/3)⁻² = 9');
  let bad = 0; for (let i = 0; i < 400; i++) { const it = M.genNeg(); if (it.form === 'negbase' && Q.val(it.v) * (it.n % 2 ? -1 : 1) < 0) bad++; }
  ok(bad === 0, 'negative: sign of (−a)⁻ⁿ follows n');
  ok(M.checkNeg({ form: 'negfrac', p: 2, q: 3, n: 2, v: q(9, 4) }, { v: q(4, 9) }).code === 'noflip', 'negative L3 negfrac: not flipped named');
  ok(M.checkNeg({ form: 'negfrac', p: 2, q: 3, n: 2, v: q(9, 4) }, { v: q(-9, 4) }).code === 'sign', 'negative L3 negfrac: negative of the answer named');
  const nc = { form: 'coef', k: 6, a: 2, n: 2, v: q(3, 2) };
  ok(M.checkNeg(nc, { v: q(24) }).cue === 'Negative exponent: 1 over', 'negative L3 coef: k·aⁿ named');
  ok(M.checkNeg(nc, { v: q(1, 24) }).cue === 'Only the base goes under', 'negative L3 coef: k pulled under named');
  ok(M.checkNeg(nc, { v: q(-24) }).code === 'flip', 'negative L3 coef: negative of k·aⁿ named');
  ok(M.checkNeg(nc, { v: q(1, 4) }).cue === 'Multiply by the 6 too', 'negative L3 coef: k left out named');
  const np = { form: 'prod', a: 2, m: 3, n: 5, op: '·', v: q(1, 4) };
  ok(M.checkNeg(np, { v: q(4) }).code === 'flip', 'negative L3 prod: reciprocal named');
  ok(M.checkNeg(np, { v: q(256) }).cue === 'Add 3 and −5', 'negative L3 prod: exponents added named');
  ok(M.checkNeg(np, { v: q(-1, 4) }).code === 'negans', 'negative L3 prod: negative answer named');
  ok(M.checkNeg({ form: 'prod', a: 2, m: 3, n: 5, op: '÷', v: q(1, 4) }, { v: q(256) }).cue === 'Subtract the exponents', 'negative L3 prod: divide cue for exponents added');
  const nr = { form: 'recip', k: 3, a: 3, n: 2, v: q(27) };
  ok(M.checkNeg(nr, { v: q(1, 27) }).code === 'flips', 'negative L3 recip: flipped back named');
  ok(M.checkNeg(nr, { v: q(1, 3) }).code === 'flips', 'negative L3 recip: k over aⁿ named');
  ok(M.checkNeg(nr, { v: q(-27) }).code === 'negans', 'negative L3 recip: negative answer named');
  ok(M.checkNeg(nr, { v: q(9) }).cue === 'Multiply by the 3 too', 'negative L3 recip: k left out named');
  ok(M.checkNeg(nr, { v: q(18) }).code === 'mult', 'negative L3 recip: k·a·n named');
  let badN1 = 0, bigP = 0, prodN = 0; const formsN = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genNeg(0, 1);
    if (it.form !== 'int' || it.a < 2 || it.a > 12 || it.n < 1 || it.n > 4) badN1++;
    if (it.n === 3 && ![2, 3, 4, 5, 10].includes(it.a)) badN1++;
    if (it.n === 4 && it.a !== 2) badN1++;
    if (Math.abs(Q.val(it.v) - Math.pow(it.a, -it.n)) > 1e-12) badN1++;
    const j = M.genNeg(0, 3); formsN[j.form] = 1;
    if (j.form === 'negfrac') { if (j.p < 1 || j.p > 4 || j.q < 2 || j.q > 5 || Q.gcd(j.p, j.q) !== 1 || j.p === j.q || j.n < 1 || j.n > 3) badN1++; }
    if (j.form === 'coef') { const an = Math.pow(j.a, j.n); if (![2, 3, 4, 5, 10].includes(j.a) || j.n < 1 || j.n > 3 || (j.a === 10 ? an > 100 : an > 125) || j.k < 2 || j.k > 60 || Q.gcd(j.k, an) < 2 || j.k === an || Math.abs(j.v.n) > 25 || j.v.d > 25) badN1++; }
    if (j.form === 'prod') {
      prodN++;
      if (j.a < 2 || j.a > 10 || j.m < 2 || j.m > 7 || j.n < 3 || j.n > 9) badN1++;
      const dm = j.m - j.n;
      if (j.op === '÷' && !(j.n > j.m && j.n - j.m >= 1 && j.n - j.m <= 3)) badN1++;
      if (j.op === '·' && !((dm < 0 && -dm >= 1 && -dm <= 3) || (dm > 0 && dm <= 2 && j.a <= 5))) badN1++;
      if (Math.abs(Q.val(j.v) - Math.pow(j.a, j.m - j.n)) > 1e-12 || Math.abs(j.v.n) > 125 || j.v.d > 125) badN1++;
      if (Math.pow(j.a, j.m) > 100) bigP++;
    }
    if (j.form === 'recip') { const v = j.k * Math.pow(j.a, j.n); if (j.k < 1 || j.k > 5 || ![2, 3, 4, 5, 10].includes(j.a) || j.n < 1 || j.n > 3 || v > 250 || j.v.n !== v) badN1++; }
  }
  ok(badN1 === 0 && ['negfrac', 'coef', 'prod', 'recip'].every(f => formsN[f]), 'negative: L1 ranges, L3 forms and values (' + Object.keys(formsN).join(',') + ')');
  ok(bigP >= prodN * .45, 'negative L3 prod: aᵐ over 100 at least half the time (' + bigP + '/' + prodN + ')');
  ok(!['negfrac', 'coef', 'prod', 'recip'].includes(M.genNeg().form), 'negative: genNeg() is level 2');
  const distinctN = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genNeg(0, lv))); return s.size; };
  ok(distinctN(1) >= 25 && distinctN(2) >= 25 && distinctN(3) >= 25, 'negative: 25+ different items at every level');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 8, 'eight tabs');
  ok(M.checkWhich({ kind: 'none', form: 'times', L: 'x', other: 'y', m: 3, n: 2 }, { v: 'add' }).cue === 'Different bases: no law', 'which L2: times form cue unchanged');
  ok(M.checkWhich({ kind: 'none', form: 'plus', L: 'x', other: 'y', m: 3, n: 2 }, { v: 'add' }).cue === 'Adding powers: no law', 'which L2: plus form cue unchanged');
  ok(M.checkWhich({ form: 'prodpow', kind: 'add-mul', L: 'x', other: 'y', m: 3, n: 2, p: 2, opts: ['add-mul', 'mul-add', 'none', 'mul-sub'] }, { v: 'mul-add' }).cue === 'Inside the brackets first', 'which L3: reverse order inside brackets named');
  ok(M.checkWhich({ form: 'powmul', kind: 'mul-add', L: 'x', other: 'y', m: 3, n: 2, p: 4, opts: [] }, { v: 'add-mul' }).cue === 'The power first', 'which L3: reverse order for a power named');
  ok(M.checkWhich({ form: 'muldiv', kind: 'add-sub', L: 'x', other: 'y', m: 5, n: 2, p: 3, opts: [] }, { v: 'none' }).cue === 'Same base: the laws work', 'which L3: no law picked on same base named');
  ok(M.checkWhich({ form: 'none', kind: 'none', L: 'x', other: 'y', m: 3, n: 2, p: 2, sub: 'a', opts: [] }, { v: 'add-mul' }).cue === 'Plus or different bases: no law', 'which L3: a law picked on unlike terms named');
  ok(M.checkWhich({ form: 'muldiv', kind: 'add-sub', L: 'x', other: 'y', m: 5, n: 2, p: 3, opts: [] }, { v: 'mul-sub' }).cue === 'Name each law, left to right', 'which L3: other wrong choice cue');
  const WK = ['add-sub', 'mul-add', 'mul-sub', 'add-mul', 'sub-mul', 'none'];
  let badWh1 = 0, noneW = 0, formsWh = {}, optsBad = 0, rightIn = 0, noneIn = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genWhich(0, 1);
    if (!['add', 'sub', 'mul'].includes(it.kind) || !it.three || it.form !== null) badWh1++;
    if (it.kind === 'sub' && !(it.m > it.n)) badWh1++;
    const j = M.genWhich(0, 3); formsWh[j.form] = 1;
    if (!WK.includes(j.kind)) badWh1++;
    if (j.kind === 'none') noneW++;
    if (new Set(j.opts).size !== 4 || !j.opts.includes(j.kind)) optsBad++;
    if (j.opts.includes(j.kind)) rightIn++;
    if (j.opts.includes('none')) noneIn++;
    if (j.form === 'muldiv' && !(j.m > j.p && j.m !== j.n)) badWh1++;
    if ((j.form === 'powmul' || j.form === 'powdiv') && !(j.m !== j.n)) badWh1++;
    if (j.form === 'prodpow' && !(j.m !== j.n && [2, 3].includes(j.p))) badWh1++;
    if (j.form === 'quotpow' && !(j.m > j.n && [2, 3].includes(j.p))) badWh1++;
    if (j.form === 'none' && j.sub === 'a' && ![2, 3].includes(j.p)) badWh1++;
    if (j.form === 'none' && !['a', 'b'].includes(j.sub)) badWh1++;
  }
  ok(badWh1 === 0 && ['muldiv', 'powmul', 'powdiv', 'prodpow', 'quotpow', 'none'].every(f => formsWh[f]), 'which: L1 three short kinds, L3 forms and ranges (' + Object.keys(formsWh).join(',') + ')');
  ok(noneW > 40 && noneW < 100, 'which L3: none about one item in six (' + noneW + ')');
  ok(optsBad === 0 && rightIn === 400 && noneIn === 400, 'which L3: four different choices, the right one and No law among them');
  const g2 = M.genWhich();
  ok(!g2.opts && !g2.three, 'which: genWhich() is level 2');
  [['base', M.genBase, ['minus', 'sum', 'coef', 'frac']], ['zero', M.genZero, ['kx', 'mix', 'quot', 'pow']], ['prod', M.genProd, ['three', 'miss', 'coef', 'rew']], ['quot', M.genQuot, ['two', 'stack', 'miss', 'coef']], ['pow', M.genPow, ['mul', 'div', 'miss', 'rew']], ['br', M.genBr, ['coef', 'two', 'frac', 'div']], ['neg', M.genNeg, ['negfrac', 'coef', 'prod', 'recip']]].forEach(([name, gen, forms]) => {
    const c = {}; for (let i = 0; i < 800; i++) { const f = gen(0, 3).form; c[f] = (c[f] || 0) + 1; }
    const bad = forms.filter(f => !(c[f] >= 144 && c[f] <= 256));
    ok(bad.length === 0, name + ' L3: each form 18–32% of 800 ' + JSON.stringify(c));
  });
  const cw = {}; for (let i = 0; i < 800; i++) { const f = M.genWhich(0, 3).form; cw[f] = (cw[f] || 0) + 1; }
  ok(cw.none >= 80 && cw.none <= 200 && ['muldiv', 'powmul', 'powdiv', 'prodpow', 'quotpow'].every(f => cw[f] >= 96 && cw[f] <= 200), 'which L3: none 10–25%, each shape present ' + JSON.stringify(cw));
  window.DRILL.PAGE.tabs.forEach(t => {
    window.DRILL.setTab(t.id); window.DRILL.setLevel(3);
    let bad = 0, sample = '';
    for (let i = 0; i < 60; i++) {
      window.DRILL.newItem();
      window.DRILL.show();
      const svg = document.getElementById('svg').textContent, pr = document.getElementById('prompt').textContent;
      if (/-\d/.test(svg) || (/-\d/.test(pr))) { bad++; sample = (svg + ' | ' + pr).slice(0, 160); }
    }
    ok(bad === 0, 'U+2212 only in ' + t.id + ' Level 3 pictures and prompts ' + sample);
  });
  const distinctWh = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genWhich(0, lv))); return s.size; };
  ok(distinctWh(1) >= 25 && distinctWh(2) >= 25 && distinctWh(3) >= 25, 'which: 25+ different items at every level');
  ok(/Section%201%20%C2%B7/.test(document.getElementById('notes').href) || /Section%20\d%20%C2%B7/.test(document.getElementById('notes').href), 'notes link uses the · separator');
  // What the student sees: every Level 3 prompt, and every line of working, works out to the answer.
  { const D = window.DRILL, vals = { x: 2, y: 3, a: 1.5, b: 2.5, m: 1.25, n: 1.75 };
    const ev = html => {
      const d = document.createElement('div'); d.innerHTML = html;
      const walk = nd => [...nd.childNodes].map(c => {
        if (c.nodeType === 3) return c.textContent;
        if (c.tagName === 'SUP') return '^(' + walk(c) + ')';
        if (c.classList.contains('fr')) return '((' + walk(c.children[0]) + ')/(' + walk(c.children[1]) + '))';
        return walk(c);
      }).join('');
      let s = walk(d).replace(/\s+/g, '').replace(/−/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/');
      // power before a minus sign, and a product written without a sign before a division
      let k = 0;
      const prim = () => { if (s[k] === '(') { k++; const v = sum(); if (s[k] !== ')') throw Error('bracket in ' + s); k++; return v; } const mt = /^(\d+(\.\d+)?|[a-z])/.exec(s.slice(k)); if (!mt) throw Error('? at ' + k + ' in ' + s); k += mt[0].length; return /[a-z]/.test(mt[0]) ? vals[mt[0]] : Number(mt[0]); };
      const pow = () => { let v = prim(); while (s[k] === '^') { k++; v = Math.pow(v, prim()); } return v; };
      const imp = () => { let v = pow(); while (k < s.length && /[\d(a-z]/.test(s[k])) v *= pow(); return v; };
      const un = () => { if (s[k] === '-') { k++; return -un(); } return imp(); };
      const prod = () => { let v = un(); while (s[k] === '*' || s[k] === '/') { const o = s[k++]; const w = un(); v = o === '*' ? v * w : v / w; } return v; };
      const sum = () => { let v = prod(); while (s[k] === '+' || s[k] === '-') { const o = s[k++]; const w = prod(); v = o === '+' ? v + w : v - w; } return v; };
      const v = sum(); if (k !== s.length) throw Error('left over in ' + s); return v;
    };
    const real = ROWS.drawRows; let rows = null; ROWS.drawRows = (A, r, V) => { rows = r; return real(A, r, V); };
    ['base', 'zero', 'prod', 'quot', 'pow', 'br', 'neg', 'which'].forEach(id => {
      D.setTab(id); D.setLevel(3); const tab = D.PAGE.tabs.find(x => x.id === id); let bad = 0, seen = 0, msg = '';
      for (let i = 0; i < 300; i++) {
        D.newItem(); const it = D.state().item, an = tab.answer(it), num = z => Q.val(z);
        let want = null;
        if (id === 'base' || id === 'zero' || id === 'neg') want = num(an.v);
        else if (it.form === 'miss' || it.form === 'none') want = null;
        else if (id === 'which') want = undefined;
        else { const base = it.b && it.b.letter ? vals[it.b.s] : it.b && it.b.s ? it.b.v : it.L ? vals[it.L] : it.b; want = (an.c ? num(an.c) : 1) * Math.pow(base, num(an.e)) * (an.f ? Math.pow(vals[it.M], num(an.f)) : 1); }
        rows = null; D.show();
        const lines = [document.getElementById('prompt').innerHTML].concat((rows || []).map(r => rowHTML(r.p)));
        if (!rows) { bad++; msg = 'no rows ' + JSON.stringify(it); continue; }
        if (it.form === 'none') continue;
        lines.forEach(h => {
          if (it.form === 'miss') { if (h.indexOf('?') >= 0) h = h.replace('?', String(num(an.e)).replace('-', '−')); h = h.replace(/<sup>\?<\/sup>/, '<sup>' + num(an.e) + '</sup>'); }
          const sides = h.split('=').length && h.replace(/(class|style)="[^"]*"/g, m => m.replace(/=/, '\u0001')).split('=').map(x => x.replace(/\u0001/g, '=')).filter(x => x.replace(/<[^>]*>/g, '').trim());
          try {
            const vs = sides.map(ev); seen++;
            const w = it.form === 'miss' ? vs[0] : want === undefined ? (want = vs[0]) : want;
            if (vs.some(v => Math.abs(v - w) > 1e-9 * Math.max(1, Math.abs(w)))) { bad++; msg = h.replace(/<[^>]*>/g, ' ') + ' gives ' + vs + ', wanted ' + w + ' ' + JSON.stringify(it); }
          } catch (e) { bad++; msg = e.message + ' ' + h + JSON.stringify(it); }
        });
      }
      ok(bad === 0 && seen > 500, id + ' L3: what is shown works out to the answer, ' + seen + ' lines, ' + bad + ' bad ' + msg.slice(0, 300));
    });
    ROWS.drawRows = real; }
};
</script>
