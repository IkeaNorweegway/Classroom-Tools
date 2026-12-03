<script>
window.EXTRA = ok => {
  const M = MODEL, q = Q.q;
  const distinct = (fn, lv) => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(fn(0, lv))); return s.size; };
  ok(mixedHTML(q(-5, 6)).indexOf('0') < 0, 'mixed: a value under 1 is a plain fraction, with no whole 0');
  ok(mixedHTML(q(-3)) === '−3' && mixedHTML(q(3)) === '3', 'mixed: a whole value is plain');
  ok(M.checkCmp({ a: q(-3, 4), b: q(-2, 3), ans: '<' }, { v: '>' }).code === 'abs', 'compare: negatives by size named');
  ok(M.checkCmp({ a: q(-3, 4), b: q(-3, 4), ans: '=' }, { v: '<' }).code === 'same', 'compare: same number named');
  let badF = 0; for (let i = 0; i < 300; i++) { const it = M.genCmp(); if (Q.eq(it.a, it.b) && it.fa === it.fb && it.a.d > 1 && !(it.a.n > 0 && !M.terminates(it.a.d))) badF++; }
  ok(badF === 0, 'compare: equal pairs use two forms where a second form exists');
  let badC1 = 0, neg1 = 0, eq1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genCmp(0, 1); if (it.form) badC1++;
    if (it.fa !== it.fb || !['frac', 'dec'].includes(it.fa)) badC1++;
    const va = Q.val(it.a), vb = Q.val(it.b);
    if (Math.abs(va) >= 3 || Math.abs(vb) >= 3 || Number.isInteger(va) || Number.isInteger(vb)) badC1++;
    if (![2, 3, 4, 5, 6, 8, 10].includes(it.a.d) || ![2, 3, 4, 5, 6, 8, 10].includes(it.b.d)) badC1++;
    const da = it.a.d, db = it.ans === '=' ? it.bd : it.b.d;
    if (!(da === db || da % db === 0 || db % da === 0)) badC1++;
    if (it.fa === 'dec' && (!M.terminates(it.a.d) || !M.terminates(it.b.d) || it.ans === '=')) badC1++;
    if (it.ans !== (va < vb ? '<' : va > vb ? '>' : '=')) badC1++;
    if (it.ans === '=') { eq1++; if (it.bn == null || it.bd == null || Math.abs(it.bn / it.bd - vb) > 1e-9 || it.bd <= it.a.d) badC1++; }
    if (va < 0 && vb < 0) neg1++;
  }
  ok(badC1 === 0 && neg1 >= 150 && neg1 <= 250 && eq1 >= 35 && eq1 <= 105, 'cmp L1: same form, small denominators, not whole, about half both negative, = about 1 in 6 (' + neg1 + '/' + eq1 + ')');
  const DV = [q(1, 2), q(1, 4), q(3, 4), q(1, 5), q(2, 5), q(3, 5), q(4, 5)];
  let badC3 = 0, eq3 = 0; const formsC = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genCmp(0, 3); formsC[it.form] = (formsC[it.form] || 0) + 1;
    if (it.form !== 'expr' || !it.ex) { badC3++; continue; }
    const ex = it.ex, b = it.b;
    if (!['+', '−', '·'].includes(ex.op) || (ex.fx === 'frac') === (ex.fy === 'frac')) badC3++;
    if (Math.abs(Q.val(b)) > 3 || Math.abs(Q.val(b) - Q.val(it.a)) > 1 + 1e-9) badC3++;
    if (!Number.isInteger(it.a.n) || !Number.isInteger(it.a.d) || !Number.isInteger(b.n) || !Number.isInteger(b.d)) badC3++;
    const fr = ex.fx === 'frac' ? ex.x : ex.y, dc = ex.fx === 'dec' ? ex.x : ex.y;
    if (![2, 4, 5, 10].includes(fr.d)) badC3++;
    if (!DV.some(e => Math.abs(Math.abs(Q.val(dc)) - Q.val(e)) < 1e-9)) badC3++;
    if (ex.op === '·' && !(Math.abs(Math.abs(Q.val(fr)) - .5) < 1e-9 || Math.abs(Math.abs(Q.val(dc)) - .5) < 1e-9)) badC3++;
    if (![2, 4, 5, 8, 10].includes(it.a.d)) badC3++;
    const pv = ex.op === '+' ? Q.val(ex.x) + Q.val(ex.y) : ex.op === '−' ? Q.val(ex.x) - Q.val(ex.y) : Q.val(ex.x) * Q.val(ex.y);
    if (Math.abs(pv - Q.val(b)) > 1e-9) badC3++;
    const ans = Q.val(it.a) < Q.val(b) ? '<' : Q.val(it.a) > Q.val(b) ? '>' : '=';
    if (it.ans !== ans) badC3++;
    if (ans === '=') eq3++;
  }
  ok(badC3 === 0 && formsC.expr === 400 && eq3 >= 35 && eq3 <= 105, 'cmp L3: expr form, one fraction and one decimal, ranges, · has a 1/2, = about 1 in 6, decimal check (' + eq3 + ')');
  ok(M.checkCmp({ a: q(1, 2), b: q(5, 3), ans: '<', ex: { x: q(1), op: '−', y: q(2, 3), fx: 'frac', fy: 'frac' } }, { v: '>' }).cue === 'Work out the right side first', 'cmp L3: else cue');
  const c2 = M.genCmp();
  ok(!c2.form && !c2.ex && distinct(M.genCmp, 1) >= 25 && distinct(M.genCmp, 2) >= 25 && distinct(M.genCmp, 3) >= 25, 'cmp: genCmp() is level 2, 25+ different items at every level');
  const af = { a: 1, b: 2, c: 1, d: 3, op: '+', L: 6, v: q(5, 6) };
  ok(M.checkAddF(af, { v: q(2, 5) }).code === 'adddenoms', 'add fractions: 1/2 + 1/3 = 2/5 named');
  ok(M.checkAddF(af, { v: q(2, 6) }).code === 'rename', 'add fractions: tops not renamed named');
  ok(M.checkAddF(af, { v: Q.parse('10/12') }).ok, 'add fractions: unsimplified accepted');
  let badA1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genAddF(0, 1); if (it.form) badA1++;
    if (it.a < 1 || it.a >= it.b || it.c < 1 || it.c >= it.d) badA1++;
    if (!(it.b % it.d === 0 || it.d % it.b === 0) || it.L > 12) badA1++;
    const x = it.a / it.b, y = it.c / it.d, v = it.op === '+' ? x + y : x - y;
    if (v < 0 || Math.abs(v - Q.val(it.v)) > 1e-9) badA1++;
  }
  ok(badA1 === 0 && !M.genAddF().form, 'addf L1: positive proper fractions, one denominator a multiple, LCD 12, answer 0 or more; genAddF() is level 2');
  const groups = [[2, 3, 4, 6, 12], [2, 4, 8], [2, 3, 6], [2, 5, 10]];
  let badA3 = 0; const formsA = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genAddF(0, 3); formsA[it.form] = (formsA[it.form] || 0) + 1;
    if (it.form !== 'three' && it.form !== 'mixed') { badA3++; continue; }
    if (Math.abs(Q.val(it.v)) > 3 || Math.abs(it.v.n) > 16 || it.v.d > 16) badA3++;
    let pv = Q.val(it.terms[0]);
    for (let j = 1; j < it.terms.length; j++) pv = it.ops[j - 1] === '+' ? pv + Q.val(it.terms[j]) : pv - Q.val(it.terms[j]);
    if (Math.abs(pv - Q.val(it.v)) > 1e-9) badA3++;
    if (it.form === 'three') {
      if (it.terms.length !== 3 || it.ops.length !== 2) badA3++;
      const ds = it.terms.map(t => t.d);
      if (new Set(ds).size !== 3 || !groups.some(g => ds.every(d => g.includes(d)))) badA3++;
      if (it.L !== Q.lcm(Q.lcm(ds[0], ds[1]), ds[2]) || it.L > 24) badA3++;
      it.terms.forEach(t => { if (Math.abs(t.n) >= t.d) badA3++; });
      if (!(it.terms.some(t => t.n < 0) || it.ops.includes('−'))) badA3++;
    }
    if (it.form === 'mixed') {
      if (it.terms.length !== 2 || it.ops.length !== 1) badA3++;
      const ds = it.terms.map(t => t.d);
      if (ds[0] === ds[1] || Q.lcm(ds[0], ds[1]) > 12 || it.L !== Q.lcm(ds[0], ds[1])) badA3++;
      it.terms.forEach(t => { const m = M.mixedParts(t); if (m.w < 1 || m.w > 3 || m.p < 1) badA3++; });
      const negs = it.terms.filter(t => t.n < 0).length;
      if (negs > 1 || (negs === 0 && it.ops[0] !== '−')) badA3++;
    }
  }
  ok(badA3 === 0 && formsA.three > 0 && formsA.mixed > 0, 'addf L3: three and mixed forms, ranges, proper fractions, LCD limits, decimal check (' + JSON.stringify(formsA) + ')');
  const a3 = { form: 'three', terms: [q(1, 2), q(1, 3), q(1, 4)], ops: ['−', '+'], L: 12, v: q(5, 12) };
  ok(M.checkAddF(a3, { v: q(1, 6) }).code === 'stop', 'addf L3: stopped early named (1/2 − 1/3 = 1/6)');
  ok(M.checkAddF(a3, { v: q(13, 12) }).code === 'signs', 'addf L3: every minus as plus named');
  ok(M.checkAddF(a3, { v: q(1, 3) }).code === 'adddenoms', 'addf L3: tops over bottoms added named');
  ok(M.checkAddF(a3, { v: q(-5, 12) }).code === 'sign', 'addf L3: negative of the answer named');
  ok(M.checkAddF(a3, { v: q(7, 5) }).cue === 'Rename all over 12', 'addf L3: else cue');
  const m3 = { form: 'mixed', terms: [q(-7, 4), q(1, 2)], ops: ['+'], L: 4, v: q(-5, 4) };
  ok(M.checkAddF(m3, { v: q(1, 4) }).code === 'mixedneg', 'addf L3: minus covers the whole number named (−1 3/4 read as −1 + 3/4)');
  ok(M.checkAddF(m3, { v: q(5, 4) }).code === 'sign', 'addf L3: mixed negative of the answer named');
  ok(distinct(M.genAddF, 1) >= 25 && distinct(M.genAddF, 2) >= 25 && distinct(M.genAddF, 3) >= 25, 'addf: 25+ different items at every level');
  ok(M.checkSigns({ a: q(-25, 10), b: q(-41, 10), op: '−', v: q(16, 10) }, { v: q(-66, 10) }).code === 'minusneg', 'signs: minus a negative named');
  let badS1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genSigns(0, 1); if (it.form) badS1++;
    for (const v of [it.a, it.b]) { const x = Q.val(v); if (!Number.isInteger(x) || x < -12 || x > 12 || x === 0) badS1++; }
  }
  const s2 = M.genSigns();
  ok(badS1 === 0 && !s2.form, 'signs L1: whole numbers -12 to 12, not 0, no form; genSigns() is level 2');
  const formsS = {}; let badS3 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genSigns(0, 3); formsS[it.form] = (formsS[it.form] || 0) + 1;
    if (!it.form || !it.forms || it.forms.length !== it.terms.length) badS3++;
    if (it.form === 'three') {
      if (it.terms.length !== 3 || it.ops.length !== 2) badS3++;
      it.terms.forEach(t => { if (Math.abs(Q.val(t)) > 9.5 || (Q.val(t) * 2) % 1 !== 0) badS3++; });
      if (it.terms.filter(t => t.d !== 1).length < 2) badS3++;
      if (Q.val(it.v) === 0) badS3++;
      if (!it.ops.some((o, j) => o === '−' && it.terms[j + 1].n < 0)) badS3++;
      if (!it.forms.every(f => f === 'dec')) badS3++;
    }
    if (it.form === 'mix') {
      if (it.terms.length !== 2 || it.ops.length !== 1) badS3++;
      if (!it.forms.includes('frac') || !it.forms.includes('dec')) badS3++;
      if (Number.isInteger(Q.val(it.terms[it.forms.indexOf('dec')]))) badS3++;
      if (!(Q.val(it.terms[0]) < 0 || Q.val(it.terms[1]) < 0)) badS3++;
      if (100 % it.v.d !== 0 || it.v.d > 16) badS3++;
    }
    let pv = Q.val(it.terms[0]);
    for (let j = 1; j < it.terms.length; j++) pv = it.ops[j - 1] === '+' ? pv + Q.val(it.terms[j]) : pv - Q.val(it.terms[j]);
    if (Math.abs(pv - Q.val(it.v)) > 1e-9) badS3++;
    if (Math.abs(Q.val(it.v)) > 20) badS3++;
  }
  ok(badS3 === 0 && formsS.three > 0 && formsS.mix > 0, 'signs L3: three and mix forms, ranges, terminating answer, decimal check (' + JSON.stringify(formsS) + ')');
  const sg3 = { form: 'three', terms: [q(2), q(1), q(-3)], ops: ['+', '−'], forms: ['dec', 'dec', 'dec'], v: q(6) };
  ok(M.checkSigns(sg3, { v: q(0) }).cue === 'Minus a negative: add', 'signs L3: minus a negative named (2 + 1 − (−3) read as 2 + 1 − 3)');
  ok(M.checkSigns(sg3, { v: q(3) }).cue === 'One more number to go', 'signs L3: stopped after two named (2 + 1 = 3)');
  ok(M.checkSigns(sg3, { v: q(-6) }).cue === 'Right size, wrong sign', 'signs L3: negative of the answer named');
  ok(M.checkSigns(sg3, { v: q(100) }).cue === 'Left to right, one move each', 'signs L3: else cue');
  ok(distinct(M.genSigns, 1) >= 25 && distinct(M.genSigns, 2) >= 25 && distinct(M.genSigns, 3) >= 25, 'signs: 25+ different items at every level');
  ok(M.checkMul({ x: q(-2, 3), y: q(-3, 4), v: q(1, 2) }, { v: q(-1, 2) }).code === 'sign', 'multiply: sign named');
  ok(M.checkMul({ x: q(2, 3), y: q(3, 5), v: q(2, 5) }, { v: q(10, 9) }).code === 'cross', 'multiply: cross-multiplied named');
  let badM1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genMul(0, 1); if (it.form) badM1++;
    for (const t of [it.x, it.y]) { if (t.d < 2 || t.d > 5 || Math.abs(t.n) >= t.d) badM1++; }
    if (it.x.n < 0 && it.y.n < 0) badM1++;
    if (Math.abs(it.x.n / it.x.d * (it.y.n / it.y.d) - Q.val(it.v)) > 1e-9) badM1++;
  }
  ok(badM1 === 0 && !M.genMul().form, 'mul L1: denominators 2..5, at most one negative; genMul() is level 2');
  const formsM = {}; let badM3 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genMul(0, 3); formsM[it.form] = (formsM[it.form] || 0) + 1;
    const pv = Q.val(it.x) * Q.val(it.y) * (it.z != null ? Q.val(it.z) : 1);
    if (Math.abs(pv - Q.val(it.v)) > 1e-9) badM3++;
    if (Math.abs(it.v.n) > 16 || it.v.d > 16) badM3++;
    if (it.form === 'cancel') {
      const [[n1, g1], [d1, g2]] = it.fx, [[n2, g2b], [d2, g1b]] = it.fy;
      if (g1 === g2 || ![2, 3, 5, 7].includes(g1) || ![2, 3, 5, 7].includes(g2)) badM3++;
      if (![n1, d1, n2, d2].every(x => x >= 1 && x <= 4)) badM3++;
      if (Math.abs(it.x.n) !== n1 * g1 || it.x.d !== d1 * g2 || Math.abs(it.y.n) !== n2 * g2b || it.y.d !== d2 * g1b) badM3++;
      if (Math.max(n1 * g1, d1 * g2, n2 * g2b, d2 * g1b) > 60) badM3++;
      if (Math.max(n1 * g1, d1 * g2) < 10 || Math.max(n2 * g2b, d2 * g1b) < 10) badM3++;
      if (Q.gcd(n1 * n2, d1 * d2) !== 1) badM3++;
      if (Math.abs(Q.val(it.v)) === 1) badM3++;
      if (it.x.d === 1 || it.y.d === 1) badM3++;
    }
    if (it.form === 'three') {
      [it.x, it.y, it.z].forEach(t => { if (t.d < 2 || t.d > 6 || Math.abs(t.n) >= t.d) badM3++; });
      if (![it.x, it.y, it.z].some(t => t.n < 0)) badM3++;
      const rawN = it.x.n * it.y.n * it.z.n, rawD = it.x.d * it.y.d * it.z.d;
      if (Q.gcd(Math.abs(rawN), rawD) < 4) badM3++;
    }
    if (it.form === 'mixed') {
      const m1 = M.mixedParts(it.x); if (m1.w < 1 || m1.w > 3 || m1.p < 1 || m1.d < 2 || m1.d > 5) badM3++;
      const m2 = M.mixedParts(it.y); if (m2.d < 2 || m2.d > 5 || m2.p < 1) badM3++;
      if (Math.abs(it.y.n) > it.y.d && (m2.w < 1 || m2.w > 3)) badM3++;
      if (Q.gcd(Math.abs(it.x.n * it.y.n), it.x.d * it.y.d) < 2) badM3++;
    }
  }
  ok(badM3 === 0 && formsM.cancel > 0 && formsM.three > 0 && formsM.mixed > 0, 'mul L3: cancel, three and mixed forms, factor limits, cancellation, decimal check (' + JSON.stringify(formsM) + ')');
  const mx = { form: 'mixed', x: q(5, 2), y: q(4, 3), v: q(10, 3) };
  ok(M.checkMul(mx, { v: q(13, 6) }).code === 'improper', 'mul L3: whole · whole + part · part named (2 1/2 · 1 1/3 as 2 + 1/6)');
  const th = { form: 'three', x: q(1, 2), y: q(2, 3), z: q(3, 4), v: q(1, 4) };
  ok(M.checkMul(th, { v: q(1, 3) }).code === 'twoterms', 'mul L3: one factor left out named');
  ok(M.checkMul(th, { v: q(-1, 4) }).code === 'sign', 'mul L3: wrong sign only named');
  ok(M.checkMul(th, { v: q(23, 12) }).code === 'added', 'mul L3: added named');
  ok(M.checkMul(th, { v: q(7, 5) }).cue === 'Cancel first, then multiply', 'mul L3: else cue');
  ok(distinct(M.genMul, 1) >= 25 && distinct(M.genMul, 2) >= 25 && distinct(M.genMul, 3) >= 25, 'mul: 25+ different items at every level');
  ok(M.checkDiv({ x: q(1, 2), y: q(1, 3), v: q(3, 2) }, { v: q(1, 6) }).code === 'noflip', 'divide: no flip named');
  ok(M.checkDiv({ x: q(1, 2), y: q(1, 3), v: q(3, 2) }, { v: q(2, 3) }).code === 'flipfirst', 'divide: flipped the first named');
  let badD1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genDiv(0, 1); if (it.form) badD1++;
    for (const t of [it.x, it.y]) { if (t.d < 2 || t.d > 5 || Math.abs(t.n) >= t.d) badD1++; }
    if (it.x.n < 0 && it.y.n < 0) badD1++;
    if (Math.abs(Q.val(it.x) / Q.val(it.y) - Q.val(it.v)) > 1e-9 || Math.abs(Q.val(it.v)) > 6) badD1++;
  }
  ok(badD1 === 0 && !M.genDiv().form, 'div L1: denominators 2..5, at most one negative; genDiv() is level 2');
  const formsD = {}; let badD3 = 0, dmFirst = 0, dmSecond = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genDiv(0, 3); formsD[it.form] = (formsD[it.form] || 0) + 1;
    const pv = it.form === 'two' ? Q.val(it.x) / Q.val(it.y) * Q.val(it.z) : Q.val(it.x) / Q.val(it.y);
    if (Math.abs(pv - Q.val(it.v)) > 1e-9) badD3++;
    if (Math.abs(it.v.n) > 16 || it.v.d > 16) badD3++;
    if (it.form === 'cancel') {
      const [[n1, g1], [d1, g2]] = it.fx, [[n2, g1b], [d2, g2b]] = it.fy;
      if (g1 === g2 || ![2, 3, 5, 7].includes(g1) || ![2, 3, 5, 7].includes(g2)) badD3++;
      if (![n1, d1, n2, d2].every(x => x >= 1 && x <= 4)) badD3++;
      if (Math.abs(it.x.n) !== n1 * g1 || it.x.d !== d1 * g2 || Math.abs(it.y.n) !== n2 * g1b || it.y.d !== d2 * g2b) badD3++;
      if (Math.max(n1 * g1, d1 * g2) < 10 || Math.max(n2 * g1b, d2 * g2b) < 10) badD3++;
      if (Q.gcd(n1 * d2, d1 * n2) !== 1) badD3++;
      if (Math.abs(Q.val(it.v)) === 1) badD3++;
      if (it.x.d === 1 || it.y.d === 1) badD3++;
    }
    if (it.form === 'mixed') {
      const xm = Math.abs(it.x.n) > it.x.d, ym = Math.abs(it.y.n) > it.y.d;
      if (xm === ym) badD3++;
      if (xm) dmFirst++; else if (ym) dmSecond++;
      const mm = M.mixedParts(xm ? it.x : it.y);
      if (mm.w < 1 || mm.w > 3 || mm.p < 1 || mm.d < 2 || mm.d > 5) badD3++;
      const ff = xm ? it.y : it.x;
      if (Math.abs(ff.n) >= ff.d || ff.d < 2 || ff.d > 5) badD3++;
      if (Q.gcd(Math.abs(it.x.n * it.y.d), Math.abs(it.x.d * it.y.n)) < 2) badD3++;
      if (Math.abs(Q.val(it.v)) === 1) badD3++;
    }
    if (it.form === 'two') {
      [it.x, it.y, it.z].forEach(t => { if (t.d < 2 || t.d > 6 || Math.abs(t.n) >= t.d) badD3++; });
      if (Math.abs(Q.val(it.v)) > 6) badD3++;
    }
  }
  ok(badD3 === 0 && formsD.cancel > 0 && formsD.mixed > 0 && formsD.two > 0 && dmFirst > 30 && dmSecond > 30 && Math.abs(dmFirst - dmSecond) < 40, 'div L3: cancel, mixed and two forms, factor limits, mixed first/second about half, decimal check (' + JSON.stringify(formsD) + ', ' + dmFirst + '/' + dmSecond + ')');
  const dt = { form: 'two', x: q(1, 2), y: q(2, 3), z: q(3, 4), v: q(9, 16) };
  ok(M.checkDiv(dt, { v: q(1) }).code === 'ltr', 'div L3: times done first named');
  ok(M.checkDiv({ form: 'cancel', x: q(2, 3), y: q(2, 3), v: q(1) }, { v: q(4, 9) }).code === 'noflip', 'div L3: not flipped named');
  ok(M.checkDiv({ form: 'cancel', x: q(1, 2), y: q(3, 5), v: q(5, 6) }, { v: q(6, 5) }).code === 'flipfirst', 'div L3: first one flipped named');
  const dm = { form: 'mixed', x: q(2, 3), y: q(3, 2), v: q(4, 9) };
  ok(M.checkDiv(dm, { v: q(2) }).code === 'partflip', 'div L3: only the fraction part flipped named');
  ok(M.checkDiv({ form: 'mixed', x: q(5, 2), y: q(1, 3), v: q(15, 2) }, { v: q(5, 6) }).code !== 'partflip', 'div L3: part-flipped error does not apply when the mixed number is first');
  ok(M.checkDiv(dm, { v: q(-4, 9) }).code === 'sign', 'div L3: wrong sign only named');
  ok(M.checkDiv(dm, { v: q(7, 5) }).cue === 'Multiply by the reciprocal', 'div L3: else cue');
  ok(distinct(M.genDiv, 1) >= 25 && distinct(M.genDiv, 2) >= 25 && distinct(M.genDiv, 3) >= 25, 'div: 25+ different items at every level');
  ok(M.checkBig({ n: 6, op: '÷', f: q(1, 2), v: q(12), ans: 'bigger' }, { v: 'smaller' }).cue.indexOf('more fit') > 0, 'bigger: ÷ by less than 1 cue');
  const BIGSET = [q(1, 2), q(1, 3), q(2, 3), q(1, 4), q(3, 4), q(3, 2), q(4, 3), q(5, 4)];
  let badB1 = 0, nd = 0, nx = 0, fsmall = 0, fwhole = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genBig(0, 1); if (it.form) badB1++;
    if (it.n < 2 || it.n > 12) badB1++;
    if (it.op === '÷') nd++; else nx++;
    const fv = Q.val(it.f);
    if (fv < 1) { fsmall++; if (!(fv >= 1 / 6 - 1e-9 && fv <= 1 / 2 + 1e-9 && Math.abs(1 / fv - Math.round(1 / fv)) < 1e-9)) badB1++; }
    else { fwhole++; if (!(fv >= 2 && fv <= 5 && Number.isInteger(fv))) badB1++; }
    const vv = it.op === '÷' ? it.n / fv : it.n * fv;
    if (Math.abs(vv - Q.val(it.v)) > 1e-9) badB1++;
    if (it.ans !== (vv > it.n ? 'bigger' : 'smaller')) badB1++;
  }
  ok(badB1 === 0 && Math.abs(nd - nx) < 80 && Math.abs(fsmall - fwhole) < 80, 'big L1: n 2..12, ÷/× and small/whole about equally often (' + nd + '/' + nx + ', ' + fsmall + '/' + fwhole + ')');
  const formsB = {}; let badB3 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genBig(0, 3); formsB[it.form] = (formsB[it.form] || 0) + 1;
    if (it.form !== 'two') badB3++;
    if (![12, 24, 36].includes(it.n)) badB3++;
    if (!BIGSET.some(x => Q.eq(x, it.f)) || !BIGSET.some(x => Q.eq(x, it.g))) badB3++;
    if (Q.eq(it.f, it.g)) badB3++;
    const pv = it.op === '÷' ? it.n / Q.val(it.f) : it.n * Q.val(it.f);
    const pv2 = it.op2 === '÷' ? pv / Q.val(it.g) : pv * Q.val(it.g);
    if (Math.abs(pv2 - Q.val(it.v)) > 1e-9) badB3++;
    if (it.v.d !== 1 || Q.val(it.v) === it.n || Q.val(it.v) > 100 || Q.val(it.v) <= 0) badB3++;
    if (it.ans !== (Q.val(it.v) > it.n ? 'bigger' : 'smaller')) badB3++;
  }
  ok(badB3 === 0 && formsB.two === 400, 'big L3: two form, n 12/24/36, f and g distinct, whole value not n, at most 100, decimal check');
  const bi = M.genBig(0, 3);
  ok(M.checkBig(bi, { v: bi.ans === 'bigger' ? 'smaller' : 'bigger' }).cue === 'Work left to right, then compare', 'big L3: cue');
  ok(!M.genBig().form && distinct(M.genBig, 1) >= 25 && distinct(M.genBig, 2) >= 25 && distinct(M.genBig, 3) >= 25, 'big: genBig() is level 2, 25+ different items at every level');
  let badO = 0; const kinds = {};
  for (let i = 0; i < 500; i++) {
    const it = M.genOrder(), ts = it.ts; kinds[ts.map(t => t.t === 'op' ? t.o : t.t).join('')] = 1;
    if (!it.opts.includes(+it.ans)) badO++;
    if (it.steps[it.steps.length - 1].length !== 1) badO++;
  }
  ok(badO === 0 && Object.keys(kinds).length >= 8 && Object.keys(kinds).some(k => k.includes('(')), 'first step: right step is always an option, every item reduces to one number, brackets at level 2 (' + Object.keys(kinds).length + ' shapes)');
  const t1 = [{ t: 'n', v: q(2) }, { t: 'op', o: '+' }, { t: 'n', v: q(3) }, { t: 'op', o: '·' }, { t: 'n', v: q(4) }];
  ok(M.firstOp(t1) === 3, 'first step: 2 + 3 · 4 starts with ×');
  ok(Q.eq(M.apply(M.apply(t1, 3), 1)[0].v, 14), 'first step: 2 + 3 · 4 = 14');
  const t2 = [{ t: 'n', v: q(8) }, { t: 'op', o: '÷' }, { t: 'n', v: q(2) }, { t: 'op', o: '·' }, { t: 'n', v: q(4) }];
  ok(M.firstOp(t2) === 1 && M.checkOrder({ ts: t2, ans: '1' }, { v: '3' }).code === 'ltr', 'first step: 8 ÷ 2 · 4 left to right named');
  let badO1 = 0; const shapes1 = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genOrder(0, 1), ts = it.ts; if (it.form) badO1++;
    if (ts.filter(t => t.t === 'op').length !== 2 || ts.some(t => t.t === '^')) badO1++;
    ts.forEach(t => { if (t.t === 'n' && !Number.isInteger(Q.val(t.v))) badO1++; });
    if (!it.opts.includes(+it.ans) || it.steps[it.steps.length - 1].length !== 1 || !Number.isInteger(Q.val(it.v))) badO1++;
    if (Math.abs(Q.val(it.v)) > 50) badO1++;
    shapes1[ts.map(t => t.t === 'op' ? t.o : t.t).join('')] = 1;
  }
  ok(badO1 === 0 && Object.keys(shapes1).length >= 4 && Object.keys(shapes1).some(k => k.includes('(')), 'order L1: whole numbers, two operations, no exponent, exact divisions, answer 50 or less, brackets turn up (' + Object.keys(shapes1).length + ' shapes)');
  let badO3 = 0; const shapes3 = {};
  for (let i = 0; i < 400; i++) {
    const it = M.genOrder(0, 3), ts = it.ts; if (it.form !== 'long') badO3++;
    const opsN = ts.filter(t => t.t === 'op' || t.t === '^').length;
    if (opsN < 4 || opsN > 5 || !ts.some(t => t.t === '(') || !ts.some(t => t.t === '^')) badO3++;
    let halves = 0;
    ts.forEach(t => { if (t.t === 'n') { const v = Q.val(t.v); if (v === 0 || Math.abs(v) > 6) badO3++; if (Q.eq(t.v, q(1, 2))) halves++; else if (t.v.d !== 1) badO3++; } });
    if (halves > 0) badO3++;
    for (let j = 0; j < ts.length; j++) if (ts[j].t === '(') { let e = j + 1; while (ts[e].t !== ')') e++; let v = Q.val(ts[j + 1].v); for (let k = j + 2; k < e; k += 2) v = ts[k].o === '+' ? v + Q.val(ts[k + 1].v) : v - Q.val(ts[k + 1].v); if (Math.abs(v) < 1e-9) badO3++; }
    it.steps.forEach(st => st.forEach(t => { if (t.t === 'n' && Math.abs(Q.val(t.v)) > 144) badO3++; if (t.t === 'n' && t.v.d !== 1) badO3++; }));
    if (it.steps[it.steps.length - 1].length !== 1 || !it.opts.includes(+it.ans)) badO3++;
    shapes3[ts.map(t => t.t === 'op' ? t.o : t.t).join('')] = 1;
  }
  ok(badO3 === 0 && Object.keys(shapes3).length >= 6, 'order L3: long form, four ops with brackets and a power, whole numbers -6..6 only, every step whole and at most 144 (' + Object.keys(shapes3).length + ' shapes)');
  ok(tokS([{ t: 'n', v: q(-2) }, { t: '^' }], 0) === '(−2)', 'order: a negative at the start is bracketed before a power');
  ok(tokS([{ t: 'n', v: q(-2) }, { t: 'op', o: '+' }, { t: 'n', v: q(3) }], 0) === '−2', 'order: a negative at the start is not bracketed without a power');
  ok(tokS([{ t: '(' }, { t: 'n', v: q(-4) }, { t: 'op', o: '+' }, { t: 'n', v: q(2) }, { t: ')' }], 1) === '−4', 'order: a negative straight after ( has no brackets of its own');
  const lex = [{ t: 'n', v: q(1) }, { t: 'op', o: '−' }, { t: 'n', v: q(4) }, { t: 'op', o: '·' }, { t: '(' }, { t: 'n', v: q(-4) }, { t: 'op', o: '+' }, { t: 'n', v: q(2) }, { t: ')' }, { t: '^' }];
  ok([1, 3, 6, 9].map(i => optLabel(lex, i)).join('|') === '1 − 4|4 · (−4 + 2)²|−4 + 2|(−4 + 2)²', 'order: labels show the operation with what is on each side');
  [1, 2, 3].forEach(lv => {
    let dup = 0;
    for (let i = 0; i < 400; i++) { const it = M.genOrder(0, lv), labs = it.opts.map(j => optLabel(it.ts, j)); if (new Set(labs).size !== labs.length) dup++; }
    ok(dup === 0, 'order L' + lv + ': choice labels are all different (' + dup + ' items with a repeat)');
  });
  ok(!M.genOrder().form && distinct(M.genOrder, 1) >= 25 && distinct(M.genOrder, 2) >= 25 && distinct(M.genOrder, 3) >= 25, 'order: genOrder() is level 2, 25+ different items at every level');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 7, 'seven tabs');
};
</script>
