/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { q, eq, val, rnd, pick, chance, gcd } = Q;
  const isSq = n => Number.isInteger(Math.sqrt(n));
  const one = x => Math.round(x * 10) / 10;
  const near = (g, x, tol) => g != null && Math.abs(val(g) - x) <= tol + 1e-9;

  /* SR1 perfect squares */
  function genPerfect(n, lv = 2) {
    if (lv === 1) return genPerfect1();
    if (lv === 3) return genPerfect3();
    const k = rnd(2, 20), form = pick(['root', 'root', 'root', 'neg']); return { k, n: k * k, form, v: form === 'neg' ? -k : k };
  }
  function genPerfect1() { const k = rnd(1, 12); return { k, n: k * k, form: 'root', v: k }; }
  const SUM_PAIRS = [[3, 4], [6, 8], [5, 12], [9, 12], [8, 15], [12, 16]];
  const DIFF_LEGS = { 5: [3, 4], 10: [6, 8], 13: [5, 12], 15: [9, 12], 17: [8, 15], 20: [12, 16] };
  const DIFF_C = [5, 10, 13, 15, 17, 20];
  function genPerfect3() {
    const form = pick(['sum', 'diff', 'expr', 'two']);
    for (;;) {
      if (form === 'sum') {
        const p = pick(SUM_PAIRS), sw = chance(.5), a = sw ? p[1] : p[0], b = sw ? p[0] : p[1];
        const A = a * a, B = b * b; return { form, a, b, A, B, v: Math.sqrt(A + B) };
      }
      if (form === 'diff') {
        const c = pick(DIFF_C), legs = DIFF_LEGS[c], sw = chance(.5), a = sw ? legs[1] : legs[0];
        const A = c * c, B = a * a; return { form, a: c, b: a, A, B, v: Math.sqrt(A - B) };
      }
      if (form === 'expr') {
        const r = rnd(2, 12), n = r * r, k = pick([2, 3, 4, 5, -2, -3]), op = pick(['+', '−']), j = rnd(1, 12);
        const v = op === '+' ? k * r + j : k * r - j; if (v === 0 || Math.abs(v) > 60) continue;
        return { form, k, n, r, op, j, v };
      }
      const r = rnd(2, 15), s = rnd(2, 15); if (r === s) continue;
      const op = pick(['+', '−']), v = op === '+' ? r + s : r - s;
      return { form, n: r * r, m: s * s, r, s, op, v };
    }
  }
  function checkPerfect(it, r) {
    const g = r.v;
    if (eq(g, it.v)) return { ok: true };
    if (it.form === 'root' || it.form === 'neg') {
      if (it.form === 'root' && eq(g, -it.k)) return { code: 'negroot', cue: '√ means the positive root' };
      if (it.form === 'neg' && eq(g, it.k)) return { code: 'outside', cue: 'The − is outside: −(' + it.k + ')' };
      if (eq(g, it.n / 2) || eq(g, -it.n / 2)) return { code: 'half', cue: '√ is not half' };
      if (eq(g, it.n) || eq(g, it.n * it.n)) return { code: 'square', cue: 'Which number times itself?' };
      return { code: 'other', cue: 'Which number times itself?' };
    }
    const { A, B } = it;
    if (it.form === 'sum') {
      if (eq(g, it.a + it.b)) return { code: 'sides', cue: 'Add inside the root first' };
      if (eq(g, A + B)) return { code: 'noroot', cue: 'Now take the square root' };
      if (eq(g, (A + B) / 2) || eq(g, -(A + B) / 2)) return { code: 'half', cue: '√ is not half' };
    } else if (it.form === 'diff') {
      if (eq(g, it.a - it.b)) return { code: 'sides', cue: 'Subtract inside the root first' };
      if (eq(g, A - B)) return { code: 'noroot', cue: 'Now take the square root' };
      if (eq(g, (A - B) / 2) || eq(g, -(A - B) / 2)) return { code: 'half', cue: '√ is not half' };
    } else if (it.form === 'expr') {
      const word = it.op === '+' ? 'add' : 'subtract';
      if (eq(g, it.op === '+' ? it.k * (it.r + it.j) : it.k * (it.r - it.j))) return { code: 'both', cue: 'Multiply first, then ' + word };
      if (eq(g, it.op === '+' ? it.r + it.j : it.r - it.j)) return { code: 'nomult', cue: 'Multiply the root by ' + it.k };
      if (eq(g, it.op === '+' ? it.k * it.n + it.j : it.k * it.n - it.j)) return { code: 'noroot', cue: 'Take the square root first' };
      if (eq(g, it.op === '+' ? it.k * (it.n / 2) + it.j : it.k * (it.n / 2) - it.j)) return { code: 'half', cue: '√ is not half' };
    } else if (it.form === 'two') {
      const sum = it.op === '+' ? it.n + it.m : it.n - it.m;
      if (sum >= 0 && isSq(sum) && eq(g, Math.sqrt(sum))) return { code: 'inside', cue: 'Root each one first' };
      if (eq(g, sum)) return { code: 'squares', cue: 'Take each square root first' };
      if (eq(g, it.op === '+' ? it.r - it.s : it.r + it.s)) return { code: 'sign', cue: 'Check the sign between' };
    }
    return { code: 'other', cue: 'Work out each root' };
  }

  /* SR2 between which whole numbers? */
  function genBetween(n, lv = 2) {
    if (lv === 1) return genBetween1();
    if (lv === 3) return genBetween3();
    let m; do { m = rnd(2, 400); } while (isSq(m)); const lo = Math.floor(Math.sqrt(m)); return { n: m, lo, hi: lo + 1 };
  }
  function genBetween1() { let n; do { n = rnd(2, 99); } while (isSq(n)); const lo = Math.floor(Math.sqrt(n)); return { n, lo, hi: lo + 1 }; }
  function genBetween3() {
    const form = pick(['plus', 'minus', 'neg', 'inside']);
    for (;;) {
      if (form === 'plus') { const k = rnd(2, 9); let n; do { n = rnd(2, 150); } while (isSq(n)); const f = Math.floor(Math.sqrt(n)); return { form, k, n, lo: k + f, hi: k + f + 1 }; }
      if (form === 'minus') { const k = rnd(8, 20); let n; do { n = rnd(2, 60); } while (isSq(n)); const f = Math.floor(Math.sqrt(n)); if (k - f <= 1) continue; return { form, k, n, lo: k - f - 1, hi: k - f }; }
      if (form === 'neg') { let n; do { n = rnd(2, 150); } while (isSq(n)); const f = Math.floor(Math.sqrt(n)); return { form, n, lo: -f - 1, hi: -f }; }
      const a = rnd(10, 99), b = rnd(10, 99), op = pick(['+', '−']), m = op === '+' ? a + b : a - b;
      if (m < 5 || m > 150 || isSq(m)) continue;
      const f = Math.floor(Math.sqrt(m)); return { form, n: m, a, b, op, lo: f, hi: f + 1 };
    }
  }
  function checkBetween(it, r) {
    if (eq(r.a, it.lo) && eq(r.b, it.hi)) return { ok: true };
    const f = Math.floor(Math.sqrt(it.n)), c = f + 1, swapped = eq(r.a, it.hi) && eq(r.b, it.lo);
    if (it.form === 'plus') {
      if (eq(r.a, f) && eq(r.b, c)) return { code: 'noadd', cue: 'Add the ' + it.k + ' too' };
    } else if (it.form === 'minus') {
      if (eq(r.a, f) && eq(r.b, c)) return { code: 'nosub', cue: 'Subtract from ' + it.k };
      if (eq(r.a, it.k - f) && eq(r.b, it.k - c)) return { code: 'swap', cue: 'Smaller number on the left' };
      if (eq(r.a, it.k + f) && eq(r.b, it.k + c)) return { code: 'plus', cue: 'Subtract from ' + it.k };
    } else if (it.form === 'neg') {
      if (eq(r.a, -f) && eq(r.b, -c)) return { code: 'swap', cue: 'Smaller number on the left' };
      if (eq(r.a, f) && eq(r.b, c)) return { code: 'sign', cue: 'Keep the minus sign' };
    } else if (it.form === 'inside') {
      const p = Math.sqrt(it.a), q2 = Math.sqrt(it.b), w = it.op === '+' ? p + q2 : p - q2;
      if (eq(r.a, Math.floor(w)) && eq(r.b, Math.ceil(w)) && !(Math.floor(w) === it.lo && Math.ceil(w) === it.hi)) return { code: 'inside', cue: 'Work inside the root first' };
    } else {
      if (eq(r.a, it.lo * it.lo) && eq(r.b, it.hi * it.hi)) return { code: 'squares', cue: 'Those are squares: take their roots' };
      if (swapped) return { code: 'swap', cue: 'Smaller number on the left' };
      return { code: 'other', cue: 'Find squares just below and above ' + it.n };
    }
    if (swapped) return { code: 'swap', cue: 'Smaller number on the left' };
    if (eq(r.a, f * f) && eq(r.b, c * c)) return { code: 'squares', cue: 'Those are squares: take their roots' };
    return { code: 'other', cue: 'Find squares just below and above ' + it.n };
  }

  /* SR2 estimate: nearest whole, or to one decimal */
  function genEst(n, lv = 2) {
    if (lv === 1) return genEst1();
    if (lv === 3) return genEst3();
    let m; do { m = rnd(2, 150); } while (isSq(m)); const lo = Math.floor(Math.sqrt(m)); return { n: m, lo, hi: lo + 1, x: Math.sqrt(m) };
  }
  function genEst1() { let n; do { n = rnd(2, 150); } while (isSq(n)); const x = Math.sqrt(n), lo = Math.floor(x); return { n, lo, hi: lo + 1, x, whole: true, v: Math.round(x) }; }
  function genEst3() {
    const form = pick(['plus', 'minus', 'twice']);
    for (;;) {
      let n; do { n = rnd(2, 110); } while (isSq(n));
      const x = Math.sqrt(n), lo = Math.floor(x), hi = lo + 1;
      if (form === 'plus') { const k = rnd(2, 9); return { form, k, n, lo, hi, x, t: k + x }; }
      if (form === 'minus') { const k = rnd(12, 20), t = k - x; if (t <= 0) continue; return { form, k, n, lo, hi, x, t }; }
      return { form, n, lo, hi, x, t: 2 * x };
    }
  }
  function checkEst(it, r) {
    const g = r.v, gv = val(g);
    if (it.whole) {
      if (eq(g, it.v)) return { ok: true };
      const other = it.v === it.lo ? it.hi : it.lo;
      if (eq(g, other)) return { code: 'other', cue: 'The other one is closer' };
      if (eq(g, it.n / 2) || eq(g, -it.n / 2)) return { code: 'half', cue: '√ is not half' };
      if (gv < it.lo || gv > it.hi) return { code: 'range', cue: 'It’s between ' + it.lo + ' and ' + it.hi };
      if (!Number.isInteger(gv)) return { code: 'whole', cue: 'A whole number' };
      return { code: 'other', cue: 'The other one is closer' };
    }
    if (it.form) {
      const tol = it.form === 'twice' ? .2 : .1;
      if (near(g, it.t, tol)) return { ok: true };
      if (it.form === 'plus' && near(g, it.x, .1)) return { code: 'noadd', cue: 'Now add ' + it.k };
      if (it.form === 'minus' && near(g, it.x, .1)) return { code: 'nosub', cue: 'Now subtract from ' + it.k };
      if (it.form === 'twice' && near(g, it.x, .1)) return { code: 'nodouble', cue: 'Now double it' };
      if (it.form === 'minus' && near(g, it.k + it.x, .1)) return { code: 'plus', cue: 'Subtract the root from ' + it.k };
      if (it.form === 'twice' && near(g, Math.sqrt(2 * it.n), .05)) return { code: 'doubled', cue: 'Double the root, not ' + it.n };
      const half = it.form === 'plus' ? it.k + it.n / 2 : it.form === 'minus' ? it.k - it.n / 2 : it.n;
      if (near(g, half, .1)) return { code: 'half', cue: '√ is not half' };
      const resid = it.form === 'plus' ? gv - it.k : it.form === 'minus' ? it.k - gv : gv / 2;
      if (resid < it.lo || resid > it.hi) return { code: 'range', cue: '√' + it.n + ' is between ' + it.lo + ' and ' + it.hi };
      return { code: resid > it.x ? 'high' : 'low', cue: resid > it.x ? 'Too high' : 'Too low' };
    }
    if (near(g, it.x, .1)) return { ok: true };
    if (Math.abs(gv - it.n / 2) < .05) return { code: 'half', cue: '√ is not half' };
    if (gv < it.lo || gv > it.hi) return { code: 'range', cue: 'It’s between ' + it.lo + ' and ' + it.hi };
    const sq = Math.round(gv * gv * 100) / 100;
    return { code: gv > it.x ? 'high' : 'low', cue: String(gv) + '² = ' + sq + ': too ' + (gv > it.x ? 'high' : 'low') };
  }

  /* SR2/SR4 rational or irrational? */
  function genRat(n, lv = 2) {
    if (lv === 1) return genRat1();
    if (lv === 3) return genRat3();
    return genRat2();
  }
  function genRat1() { const sq = chance(.5); let n; do { n = rnd(2, 100); } while (isSq(n) !== sq); return { kind: 'int', n, rat: sq, x: Math.sqrt(n) }; }
  function genRat2() {
    const kind = pick(['int', 'int', 'frac', 'dec']);
    if (kind === 'int') { const sq = chance(.5); let n; do { n = rnd(2, 200); } while (isSq(n) !== sq); return { kind, n, rat: sq, x: Math.sqrt(n) }; }
    if (kind === 'frac') { const a = chance(.6) ? Math.pow(rnd(1, 9), 2) : rnd(2, 30), b = chance(.7) ? Math.pow(rnd(2, 10), 2) : rnd(2, 30); if (gcd(a, b) !== 1 || a === b) return genRat2(); return { kind, a, b, rat: isSq(a) && isSq(b), x: Math.sqrt(a / b) }; }
    if (chance(.5)) { const k = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15]); return { kind, d: k * k / 100, rat: true, x: k / 10 }; }
    const d = pick([0.1, 0.4, 0.9, 0.2, 0.5, 1.6, 2.5, 0.8, 3.6, 0.03]);
    return { kind, d, rat: false, x: Math.sqrt(d) };
  }
  const UNRED_K = [2, 3, 5, 6, 7, 8];
  function genUnred() {
    if (chance(.5)) {
      for (;;) {
        const u = rnd(1, 6), w = rnd(1, 6); if (u === w || gcd(u, w) !== 1) continue;
        const k = pick(UNRED_K), a = u * u * k, b = w * w * k;
        if (a > 100 || b > 100) continue;
        return { form: 'unred', a, b, rat: true, x: Math.sqrt(a / b) };
      }
    }
    for (;;) {
      const g = pick(UNRED_K), lim = Math.floor(100 / g); if (lim < 2) continue;
      const p = rnd(1, lim), q2 = rnd(1, lim); if (p === q2 || gcd(p, q2) !== 1) continue;
      const a = p * g, b = q2 * g; if (a > 100 || b > 100) continue;
      if (isSq(p) && isSq(q2)) continue;
      if (chance(1 / 3) !== (isSq(a) || isSq(b))) continue;
      return { form: 'unred', a, b, rat: false, x: Math.sqrt(a / b) };
    }
  }
  function genInside() {
    if (chance(.5)) {
      for (;;) {
        const a = rnd(2, 100), b = rnd(2, 100), op = pick(['+', '−']), m = op === '+' ? a + b : a - b;
        if (m < 1 || !isSq(m)) continue;
        if (chance(.5) !== (!isSq(a) && !isSq(b))) continue;
        return { form: 'inside', a, b, op, rat: true, x: Math.sqrt(m) };
      }
    }
    for (;;) {
      const a = rnd(2, 100), b = rnd(2, 100), op = pick(['+', '−']), m = op === '+' ? a + b : a - b;
      if (m < 1 || isSq(m)) continue;
      if (chance(1 / 3) !== (isSq(a) && isSq(b))) continue;
      return { form: 'inside', a, b, op, rat: false, x: Math.sqrt(m) };
    }
  }
  function genPlus() {
    const square = chance(.5), k = rnd(2, 12), op = pick(['+', '−']);
    if (square) { const r = rnd(2, 12); return { form: 'plus', k, op, n: r * r, rat: true, x: op === '+' ? k + r : k - r }; }
    let n; do { n = rnd(2, 150); } while (isSq(n));
    return { form: 'plus', k, op, n, rat: false, x: op === '+' ? k + Math.sqrt(n) : k - Math.sqrt(n) };
  }
  const RAT_DEC = [0.0004, 0.0009, 0.0016, 0.0025, 0.0036, 0.0049, 0.0064, 0.0081, 0.0121, 0.0144, 2.25, 6.25, 0.16, 0.36];
  const IRR_DEC = [0.004, 0.009, 0.016, 0.025, 0.036, 0.049, 0.4, 0.9, 1.6, 2.5, 3.6, 4.9, 0.121, 14.4];
  function genDec() {
    if (chance(.5)) { const d = pick(RAT_DEC); return { form: 'dec', d, rat: true, x: Math.sqrt(d) }; }
    const d = pick(IRR_DEC); return { form: 'dec', d, rat: false, x: Math.sqrt(d) };
  }
  function genRat3() { const f = pick(['unred', 'inside', 'plus', 'dec']); return f === 'unred' ? genUnred() : f === 'inside' ? genInside() : f === 'plus' ? genPlus() : genDec(); }
  function checkRat(it, r) {
    if ((r.v === 'rat') === it.rat) return { ok: true };
    if (!it.form) {
      if (it.rat) return { code: 'saidirr', cue: it.kind === 'frac' ? 'Top and bottom are perfect squares' : 'A perfect square: the root ends' };
      return { code: 'saidrat', cue: 'Not a perfect square: never ends' };
    }
    if (it.rat) {
      const c = { unred: 'Reduce the fraction first', inside: 'Work inside the root first', plus: 'The root is a whole number', dec: 'A perfect square: the root ends' };
      return { code: 'saidirr', cue: c[it.form] };
    }
    const c = { unred: 'Reduced, not both perfect squares', inside: 'Work inside the root first', plus: 'The root never ends', dec: 'Not a perfect square: never ends' };
    return { code: 'saidrat', cue: c[it.form] };
  }

  /* SR3 Pythagorean theorem */
  const TRIPLES2 = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25]];
  const TRIPLES1 = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [30, 40, 50], [5, 12, 13], [8, 15, 17]];
  const TWO_WHOLE = [[3, 4, 12], [9, 12, 8], [9, 12, 20], [12, 16, 15]];
  const X_LEGS = { 5: [3, 4], 10: [6, 8], 13: [5, 12] };
  const ratioOk = arr => { const lo = Math.min(...arr), hi = Math.max(...arr); return hi > 0 && lo / hi >= .2 - 1e-9; };
  function genHyp(n, lv = 2) {
    if (lv === 1) return genHyp1();
    if (lv === 3) return genHyp3();
    return genHyp2();
  }
  function genHyp1() { const t = pick(TRIPLES1); return chance(.5) ? { a: t[0], b: t[1], c: t[2], root: false } : { a: t[1], b: t[0], c: t[2], root: false }; }
  function genHyp2() {
    if (chance(.5)) { const t = pick(TRIPLES2); return chance(.5) ? { a: t[0], b: t[1], c: t[2], root: false } : { a: t[1], b: t[0], c: t[2], root: false }; }
    let a, b; do { a = rnd(2, 12); b = rnd(2, 12); } while (isSq(a * a + b * b));
    return { a, b, c: Math.sqrt(a * a + b * b), root: true };
  }
  function genHyp3() {
    const form = pick(['rect', 'grid', 'two']);
    if (form === 'rect') { for (;;) { const it = genHyp2(); if (it.a !== it.b && ratioOk([it.a, it.b])) return Object.assign({}, it, { form: 'rect' }); } }
    if (form === 'grid') {
      for (;;) {
        let a, b;
        if (chance(.5)) { const p = pick([[3, 4], [4, 3], [6, 8], [8, 6]]); a = p[0]; b = p[1]; }
        else { do { a = rnd(1, 9); b = rnd(1, 9); } while (isSq(a * a + b * b)); }
        const dx = chance(.5) ? 1 : -1, x1 = dx > 0 ? rnd(-5, 5 - a) : rnd(-5 + a, 5), x2 = x1 + dx * a;
        const down = chance(.5), y1 = down ? rnd(-5 + b, 5) : rnd(-5, 5 - b), y2 = y1 + (down ? -b : b);
        const c2 = a * a + b * b;
        return { form, a, b, c: Math.sqrt(c2), root: !isSq(c2), x1, y1, x2, y2 };
      }
    }
    if (chance(.5)) {
      for (;;) {
        const t = pick(TWO_WHOLE), sw = chance(.5), a = sw ? t[1] : t[0], b = sw ? t[0] : t[1];
        const x = Math.sqrt(a * a + b * b), c = Math.sqrt(x * x + t[2] * t[2]);
        if (!ratioOk([a, b, x, t[2], c])) continue;
        return { form: 'two', a, b, x, d: t[2], c, root: false };
      }
    }
    for (;;) {
      const X = pick([5, 10, 13]), legs = X_LEGS[X], sw = chance(.5), a = sw ? legs[1] : legs[0], b = sw ? legs[0] : legs[1];
      const d = rnd(2, 12), c2 = X * X + d * d, c = Math.sqrt(c2); if (isSq(c2) || !ratioOk([a, b, X, d, c])) continue;
      return { form: 'two', a, b, x: X, d, c, root: true };
    }
  }
  function checkHyp(it, r) {
    const g = r.v;
    const A = it.form === 'two' ? it.x : it.a, B = it.form === 'two' ? it.d : it.b, c2 = A * A + B * B;
    if (it.root ? eq(g, c2) : eq(g, it.c)) return { ok: true };
    if (it.form === 'two') {
      if (it.root ? eq(g, it.x * it.x) : eq(g, it.x)) return { code: 'xonly', cue: 'That’s x. One more triangle' };
      if (eq(g, it.a + it.b + it.d) || eq(g, A + B)) return { code: 'sides', cue: 'Add the squares, not the sides' };
      const s1 = it.a * it.a + it.d * it.d, s2 = it.b * it.b + it.d * it.d;
      if (eq(g, s1) || eq(g, s2) || (isSq(s1) && eq(g, Math.sqrt(s1))) || (isSq(s2) && eq(g, Math.sqrt(s2)))) return { code: 'nouse', cue: 'Use x, the first hypotenuse' };
    }
    if (it.root) {
      if (eq(g, A + B) || eq(g, (A + B) * (A + B))) return { code: 'sides', cue: 'Add the squares, not the sides' };
      if (eq(g, Math.abs(A * A - B * B))) return { code: 'sub', cue: 'Hypotenuse: add the squares' };
      if (Math.abs(val(g) - Math.sqrt(c2)) <= .06) return { code: 'typed', cue: 'Type the number under the √' };
      if (eq(g, 2 * A + 2 * B)) return { code: 'double', cue: 'Square each side, not double' };
      return { code: 'other', cue: 'c² = a² + b²' };
    }
    if (eq(g, A + B)) return { code: 'sides', cue: 'Add the squares, not the sides' };
    if (eq(g, c2)) return { code: 'noroot', cue: 'That’s c². Take the square root' };
    const d = Math.abs(A * A - B * B);
    if (isSq(d) && eq(g, Math.sqrt(d))) return { code: 'sub', cue: 'Hypotenuse: add the squares' };
    return { code: 'other', cue: 'c² = a² + b²' };
  }
  const LEG_TWO = [{ h: 12, o: 9, p: 15 }, { h: 12, o: 5, p: 13 }, { h: 12, o: 16, p: 20 }, { h: 8, o: 6, p: 10 }, { h: 8, o: 15, p: 17 }, { h: 15, o: 8, p: 17 }, { h: 15, o: 20, p: 25 }, { h: 3, o: 4, p: 5 }, { h: 4, o: 3, p: 5 }];
  function genLeg(n, lv = 2) {
    if (lv === 1) return genLeg1();
    if (lv === 3) return genLeg3();
    return genLeg2();
  }
  function genLeg1() { const t = pick(TRIPLES1); return chance(.5) ? { c: t[2], a: t[0], b: t[1], root: false } : { c: t[2], a: t[1], b: t[0], root: false }; }
  const legWhole = t => { let a = t[0], b = t[1]; if (a === 7 && b === 24) { a = 24; b = 7; } else if (chance(.5)) { const s = a; a = b; b = s; } return { a, b, c: t[2] }; };
  function genLeg2() {
    if (chance(.5)) { const w = legWhole(pick(TRIPLES2)); return { c: w.c, a: w.a, b: w.b, root: false }; }
    let c, a; do { c = rnd(4, 20); a = rnd(2, c - 1); } while (isSq(c * c - a * a));
    return { c, a, b: Math.sqrt(c * c - a * a), root: true };
  }
  function genLeg3() {
    const form = pick(['rect', 'iso', 'two']);
    if (form === 'rect') {
      if (chance(.5)) { for (;;) { const w = legWhole(pick(TRIPLES2)); if (ratioOk([w.a, w.b])) return { form, c: w.c, a: w.a, b: w.b, root: false }; } }
      let c, a; do { c = rnd(5, 20); a = rnd(2, c - 1); } while (isSq(c * c - a * a) || !ratioOk([a, Math.sqrt(c * c - a * a)]));
      return { form, c, a, b: Math.sqrt(c * c - a * a), root: true };
    }
    if (form === 'iso') {
      if (chance(.5)) { for (;;) { const w = legWhole(pick(TRIPLES2)); if (ratioOk([w.b, 2 * w.a, w.c])) return { form, c: w.c, a: w.a, b: w.b, base: 2 * w.a, root: false }; } }
      let c, a; do { c = rnd(5, 20); a = rnd(2, c - 1); } while (isSq(c * c - a * a) || !ratioOk([Math.sqrt(c * c - a * a), 2 * a, c]));
      return { form, c, a, b: Math.sqrt(c * c - a * a), base: 2 * a, root: true };
    }
    if (chance(.5)) {
      for (;;) {
        const h = pick([8, 12, 15]), grp = LEG_TWO.filter(e => e.h === h); if (grp.length < 2) continue;
        const i = rnd(0, grp.length - 1); let j = rnd(0, grp.length - 2); if (j >= i) j++;
        const L = grp[i], R = grp[j];
        if (!ratioOk([L.p, L.o, h, R.p, R.o])) continue;
        return { form: 'two', p: L.p, a: L.o, h, c: R.p, b: R.o, root: false };
      }
    }
    for (;;) {
      const L = pick(LEG_TWO.filter(e => e.h >= 3 && e.h <= 12));
      const r = rnd(L.h + 1, 18), b2 = r * r - L.h * L.h, b = Math.sqrt(b2); if (isSq(b2) || !ratioOk([L.p, L.o, L.h, r, b])) continue;
      return { form: 'two', p: L.p, a: L.o, h: L.h, c: r, b, root: true };
    }
  }
  function checkLeg(it, r) {
    const g = r.v;
    const A = it.form === 'two' ? it.h : it.a, C = it.c, b2 = C * C - A * A;
    if (it.root ? eq(g, b2) : eq(g, it.b)) return { ok: true };
    if (it.form === 'iso') {
      const base = it.base, d = it.c * it.c - base * base;
      if (d > 0 && (eq(g, d) || (isSq(d) && eq(g, Math.sqrt(d))))) return { code: 'fullbase', cue: 'Use half the base' };
      if (eq(g, base * base + it.c * it.c)) return { code: 'fullbase', cue: 'Use half the base' };
    }
    if (it.form === 'two') {
      if (it.root ? eq(g, it.h * it.h) : eq(g, it.h)) return { code: 'height', cue: 'That’s the height. One more triangle' };
      const d = it.c * it.c - it.a * it.a;
      if (eq(g, d) || (isSq(d) && eq(g, Math.sqrt(d)))) return { code: 'heightfirst', cue: 'Find the shared height first' };
    }
    if (it.root) {
      if (eq(g, C - A) || eq(g, (C - A) * (C - A))) return { code: 'sides', cue: 'Subtract the squares, not the sides' };
      if (eq(g, C * C + A * A)) return { code: 'add', cue: 'Leg: c² minus a²' };
      if (Math.abs(val(g) - Math.sqrt(b2)) <= .06) return { code: 'typed', cue: 'Type the number under the √' };
      if (eq(g, 2 * C - 2 * A)) return { code: 'double', cue: 'Square each side, not double' };
      return { code: 'other', cue: 'b² = c² − a²' };
    }
    if (eq(g, C - A)) return { code: 'sides', cue: 'Subtract the squares, not the sides' };
    if (eq(g, b2)) return { code: 'noroot', cue: 'That’s b². Take the square root' };
    const d = C * C + A * A; if (isSq(d) && eq(g, Math.sqrt(d))) return { code: 'add', cue: 'Leg: c² minus a²' };
    return { code: 'other', cue: 'b² = c² − a²' };
  }

  /* SR4 square roots of fractions and decimals */
  function genFD(n, lv = 2) {
    if (lv === 1) return genFD1();
    if (lv === 3) return genFD3();
    return genFD2();
  }
  function genFD1() {
    if (chance(.5)) { for (;;) { const p = rnd(1, 9), qq = rnd(2, 10); if (p >= qq || gcd(p, qq) !== 1) continue; return { kind: 'frac', p, q: qq, v: q(p, qq) }; } }
    const k = rnd(1, 9); return { kind: 'dec', k, d: k * k / 100, v: q(k, 10) };
  }
  function genFD2() {
    if (chance(.5)) { for (;;) { const p = rnd(1, 9), qq = rnd(2, 10); if (gcd(p, qq) !== 1) continue; return { kind: 'frac', p, q: qq, v: q(p, qq) }; } }
    const k = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15]); return { kind: 'dec', k, d: k * k / 100, v: q(k, 10) };
  }
  function genFDUnred() {
    for (;;) {
      const p = rnd(1, 6), qq = rnd(2, 7), k = pick([2, 3, 5, 6]);
      if (p === qq || gcd(p, qq) !== 1) continue;
      if (k * p * p > 180 || k * qq * qq > 180) continue;
      return { form: 'unred', p, q: qq, k, v: q(p, qq) };
    }
  }
  function genFDMixed() {
    for (;;) {
      const qq = rnd(2, 5), p = rnd(qq + 1, 4 * qq); if (gcd(p, qq) !== 1) continue;
      const w = Math.floor(p * p / (qq * qq)), n = p * p - w * qq * qq, d = qq * qq;
      if (w < 1 || w > 16 || n <= 0) continue;
      return { form: 'mixed', p, q: qq, w, n, d, v: q(p, qq) };
    }
  }
  function genFDDec() {
    if (chance(.5)) { const k = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12]); const root = q(k, 100); return { form: 'dec', d: (k * k / 10000).toFixed(4), root, v: root }; }
    const base = pick([1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.5, 2.5, 3.5]);
    const root = q(Math.round(base * 10), 10); return { form: 'dec', d: String(Math.round(base * base * 100) / 100), root, v: root };
  }
  function genFDTimes() {
    if (chance(.5)) {
      for (;;) {
        const qq = rnd(2, 10), p = rnd(1, qq - 1); if (gcd(p, qq) !== 1) continue;
        const m = rnd(1, Math.floor(30 / qq)); if (m < 1) continue; const j = qq * m; if (j < 2 || j > 30) continue;
        return { form: 'times', kind: 'frac', j, p, q: qq, d: null, r: q(p, qq), v: q(j * p, qq) };
      }
    }
    const j = pick([10, 20, 30, 40, 50, 100]), t = rnd(1, 12), r = q(t, 10), d = t * t / 100;
    return { form: 'times', kind: 'dec', j, p: null, q: null, d, r, v: q(j * t, 10) };
  }
  function genFD3() { const f = pick(['unred', 'mixed', 'dec', 'times']); return f === 'unred' ? genFDUnred() : f === 'mixed' ? genFDMixed() : f === 'dec' ? genFDDec() : genFDTimes(); }
  function checkFD(it, r) {
    const g = r.v;
    if (eq(g, it.v)) return { ok: true };
    if (!it.form) {
      if (it.kind === 'frac') {
        if (eq(g, q(it.p, it.q * it.q))) return { code: 'top', cue: 'Root the bottom too' };
        if (eq(g, q(it.p * it.p, it.q))) return { code: 'bottom', cue: 'Root the top too' };
        return { code: 'other', cue: 'Root the top, root the bottom' };
      }
      if (eq(g, q(it.k, 100)) || eq(g, q(it.k, 1000))) return { code: 'place', cue: (it.k / 10) + ' · ' + (it.k / 10) + ' = ' + it.d };
      if (Math.abs(val(g) - it.d / 2) < 1e-9) return { code: 'half', cue: '√ is not half' };
      return { code: 'other', cue: 'Which decimal times itself?' };
    }
    if (it.form === 'unred') {
      const p2 = it.p * it.p, q2 = it.q * it.q;
      if (eq(g, q(p2, q2))) return { code: 'noroot', cue: 'Now take the square root' };
      if (eq(g, q(it.p, q2)) || eq(g, q(p2, it.q))) return { code: 'parts', cue: 'Root the top and the bottom' };
    } else if (it.form === 'mixed') {
      const sw = isSq(it.w), sn = isSq(it.n), sd = isSq(it.d);
      if ((sw && eq(g, Q.add(Q.q(Math.sqrt(it.w)), Q.q(it.n, it.d)))) ||
        (sn && sd && eq(g, Q.add(Q.q(it.w), Q.q(Math.sqrt(it.n), Math.sqrt(it.d))))) ||
        (sw && sn && sd && eq(g, Q.add(Q.q(Math.sqrt(it.w)), Q.q(Math.sqrt(it.n), Math.sqrt(it.d))))))
        return { code: 'improper', cue: 'Make it improper first' };
      if (eq(g, q(it.p * it.p, it.d))) return { code: 'noroot', cue: 'Now take the square root' };
      if (eq(g, q(it.p)) || eq(g, q(it.p, it.d))) return { code: 'parts', cue: 'Root the top and the bottom' };
    } else if (it.form === 'dec') {
      if (eq(g, Q.mul(it.v, 10)) || eq(g, Q.div(it.v, 10))) return { code: 'place', cue: 'Count the decimal places' };
      if (eq(g, Q.div(Q.of(parseFloat(it.d)), 2))) return { code: 'half', cue: '√ is not half' };
    } else {
      if (eq(g, it.r)) return { code: 'nomult', cue: 'Multiply by the ' + it.j + ' too' };
      if (it.kind === 'frac') { if (eq(g, Q.mul(it.j, q(it.p * it.p, it.q * it.q)))) return { code: 'noroot', cue: 'Take the square root first' }; }
      else if (eq(g, Q.mul(it.j, Q.of(it.d)))) return { code: 'noroot', cue: 'Take the square root first' };
      if (it.kind === 'dec' && (eq(g, Q.mul(it.v, 10)) || eq(g, Q.div(it.v, 10)))) return { code: 'place', cue: 'Count the decimal places' };
      if (it.kind === 'dec' && eq(g, Q.mul(it.j, Q.div(Q.of(it.d), 2)))) return { code: 'half', cue: '√ is not half' };
    }
    return { code: 'other', cue: 'Which number times itself?' };
  }

  return { isSq, genPerfect, checkPerfect, genBetween, checkBetween, genEst, checkEst, genRat, checkRat, genHyp, checkHyp, genLeg, checkLeg, genFD, checkFD };
})();
/* ===================== MODEL END ===================== */

