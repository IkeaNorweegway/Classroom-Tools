/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { q, eq, val, rnd, pick, nz, chance, shuffle } = Q;
  const pow = (a, n) => { let r = 1; for (let i = 0; i < Math.abs(n); i++) r *= a; return n < 0 ? q(1, r) : q(r); };   // exact a^n for integer a
  // A base for the law tabs: a small number, a negative in brackets, or a letter.
  function base() {
    const k = rnd(0, 9);
    if (k <= 5) { const v = rnd(2, 9); return { s: String(v), v }; }
    if (k <= 7) { const v = -rnd(2, 5); return { s: '(−' + (-v) + ')', v }; }
    return { s: pick(['x', 'a', 'm', 'y']), v: null, letter: true };
  }

  /* PE1 what a power means: (−a)^n, −a^n, a^n */
  function genBase(n, lv = 2) {
    if (lv === 1) return genBase1();
    if (lv === 3) return genBase3();
    return genBase2();
  }
  function genBase2() {
    for (;;) {
      const a = rnd(2, 5), n = rnd(2, 5), form = pick(['paren', 'paren', 'neg', 'pos']);
      if (Math.pow(a, n) > 256) continue;
      const v = form === 'paren' ? Math.pow(-a, n) : form === 'neg' ? -Math.pow(a, n) : Math.pow(a, n);
      return { a, n, form, v };
    }
  }
  function genBase1() {
    const form = chance(.25) ? 'paren' : 'pos';
    if (form === 'paren') {
      if (chance(.5)) { const a = rnd(2, 9); return { a, n: 2, form, v: Math.pow(-a, 2) }; }
      const a = rnd(2, 3); return { a, n: 3, form, v: Math.pow(-a, 3) };
    }
    const n = pick([2, 3, 4, 5]);
    const a = n === 2 ? rnd(2, 12) : n === 3 ? pick([2, 3, 4, 5, 10]) : n === 4 ? pick([2, 3]) : 2;
    return { a, n, form, v: Math.pow(a, n) };
  }
  function genBase3() {
    const form = pick(['minus', 'sum', 'coef', 'frac']);
    if (form === 'minus') return genBaseMinus();
    if (form === 'sum') return genBaseSum();
    if (form === 'coef') return genBaseCoef();
    return genBaseFrac();
  }
  function genBaseMinus() {
    for (;;) {
      const a = rnd(2, 5), n = rnd(2, 4), v = -Math.pow(-a, n);
      if (Math.abs(v) > 125) continue;
      return { form: 'minus', a, n, v };
    }
  }
  function basePow(a, n, f) { return { a, n, f, v: f === 'paren' ? Math.pow(-a, n) : f === 'neg' ? -Math.pow(a, n) : Math.pow(a, n) }; }
  function genBaseSum() {
    for (;;) {
      const P = basePow(rnd(2, 5), rnd(2, 4), pick(['paren', 'neg', 'pos']));
      const R = basePow(rnd(2, 5), rnd(2, 4), pick(['paren', 'pos']));
      if (Math.abs(P.v) > 64 || Math.abs(R.v) > 64) continue;
      if (P.a === R.a && P.n === R.n && P.f === R.f) continue;
      if (P.v === R.v) continue;
      if (P.f === 'pos' && R.f === 'pos') continue;
      const op = pick(['+', '−']), v = op === '+' ? P.v + R.v : P.v - R.v;
      if (!v) continue;
      return { form: 'sum', P, R, op, v };
    }
  }
  function genBaseCoef() {
    for (;;) {
      const k = nz(-5, 5); if (k === 1 || k === -1) continue;
      const a = rnd(2, 5), n = rnd(2, 3), f = pick(['paren', 'pos']);
      const v = k * (f === 'paren' ? Math.pow(-a, n) : Math.pow(a, n));
      if (Math.abs(v) > 100) continue;
      return { form: 'coef', k, a, n, f, v };
    }
  }
  function genBaseFrac() {
    for (;;) {
      const p = rnd(1, 4), d = rnd(p + 1, 6), n = pick([2, 3]), f = pick(['paren', 'neg', 'pos']);
      if (Q.gcd(p, d) !== 1 || Math.pow(d, n) > 125) continue;
      const s = f === 'paren' ? (n % 2 ? -1 : 1) : f === 'neg' ? -1 : 1;
      return { form: 'frac', p, q: d, n, f, v: q(s * Math.pow(p, n), Math.pow(d, n)) };
    }
  }
  function checkBase(it, r) {
    const g = r.v;
    if (eq(g, it.v)) return { ok: true };
    if (it.form === 'minus') {
      if (eq(g, -it.v)) return { code: 'outside', cue: 'Power first, then the outside minus' };
      if (eq(g, it.a * it.n) || eq(g, -it.a * it.n)) return { code: 'mult', cue: 'The exponent counts the factors' };
      return { code: 'other', cue: 'Write out the factors' };
    }
    if (it.form === 'sum') {
      const { P, R, op } = it;
      if (eq(g, op === '+' ? P.v - R.v : P.v + R.v)) return { code: 'between', cue: 'Check the sign between' };
      const flipP = op === '+' ? -P.v + R.v : -P.v - R.v, flipR = op === '+' ? P.v - R.v : P.v + R.v;
      if (eq(g, flipP) || eq(g, flipR)) return { code: 'psign', cue: 'Check the sign of each power' };
      const mis = (t, s) => eq(g, op === '+' ? s * t.a * t.n + R.v : s * t.a * t.n - R.v);
      const misR = (s) => eq(g, op === '+' ? P.v + s * R.a * R.n : P.v - s * R.a * R.n);
      const sP = P.v < 0 ? -1 : 1, sR = R.v < 0 ? -1 : 1;
      if (mis(P, sP) || misR(sR) || eq(g, sP * P.a * P.n + (op === '+' ? 1 : -1) * sR * R.a * R.n)) return { code: 'mult', cue: 'The exponent counts the factors' };
      return { code: 'other', cue: 'Write out the factors' };
    }
    if (it.form === 'coef') {
      const base = it.f === 'paren' ? -it.a : it.a;
      if (eq(g, pow(it.k * base, it.n))) return { code: 'bracket', cue: 'Only the base gets the power' };
      if (eq(g, -it.v)) return { code: 'sign', cue: 'Check the sign of the power' };
      if (eq(g, it.k * it.a * it.n) || eq(g, -it.k * it.a * it.n)) return { code: 'mult', cue: 'The exponent counts the factors' };
      return { code: 'other', cue: 'Write out the factors' };
    }
    if (it.form === 'frac') {
      const P = Math.pow(it.p, it.n), Dn = Math.pow(it.q, it.n);
      const cands = [q(P, it.q), q(it.p, Dn)];
      if (cands.some(x => eq(g, x) || eq(g, Q.neg(x)))) return { code: 'powers', cue: 'Power the top and the bottom' };
      if (eq(g, q(it.p, it.q)) || eq(g, q(-it.p, it.q))) return { code: 'mult', cue: 'The exponent counts the factors' };
      if (eq(g, Q.neg(it.v))) return { code: 'sign', cue: 'Check the sign' };
      return { code: 'other', cue: 'Write out the factors' };
    }
    if (eq(g, it.a * it.n) || eq(g, -it.a * it.n)) return { code: 'mult', cue: 'The exponent counts the factors' };
    if (eq(g, -it.v)) {
      if (it.form === 'neg') return { code: 'base', cue: 'No brackets: the base is ' + it.a };
      if (it.form === 'paren') return { code: 'pairs', cue: it.n % 2 ? 'Odd count: one negative left' : 'Even count: negatives pair up' };
    }
    return { code: 'other', cue: 'Write out the factors' };
  }

  /* PE2 zero exponent */
  function genZero(n, lv = 2) {
    if (lv === 1) return genZero1();
    if (lv === 3) return genZero3();
    return genZero2();
  }
  function genZero2() {
    const a = rnd(2, 60), form = pick(['plain', 'plain', 'paren', 'neg', 'times', 'sum', 'mono']);
    const it = { a, form };
    if (form === 'plain') it.v = 1;
    if (form === 'paren') it.v = 1;
    if (form === 'neg') it.v = -1;
    if (form === 'times') { it.k = rnd(2, 9); it.v = it.k; }
    if (form === 'sum') { it.b = rnd(2, 40); it.v = 2; }
    if (form === 'mono') { it.k = rnd(2, 9); it.e = rnd(2, 5); it.v = 1; }
    return it;
  }
  function genZero1() {
    const form = pick(['plain', 'plain', 'paren', 'one', 'one']);
    if (form === 'one') { const a = rnd(2, 12); return { a, form, v: a }; }
    return { a: rnd(2, 60), form, v: 1 };
  }
  function genZero3() {
    const form = pick(['kx', 'mix', 'quot', 'pow']);
    if (form === 'kx') {
      for (;;) {
        const s = pick([1, -1]), k = rnd(2, 9); let j; do { j = rnd(2, 9); } while (j === k);
        const L = pick(['x', 'a', 'm', 'y']), M = pick(['x', 'a', 'm', 'y'].filter(c => c !== L)), op = pick(['+', '−']);
        const v = s * k + (op === '+' ? 1 : -1);
        if (v) return { form, s, k, j, L, M, op, v };
      }
    }
    if (form === 'mix') {
      for (;;) {
        const a = rnd(2, 9); let b; do { b = rnd(2, 40); } while (b === a);
        const k = rnd(2, 9), op = pick(['+', '−']), v = a * a + (op === '+' ? k : -k);
        if (v) return { form, a, k, b, op, v };
      }
    }
    if (form === 'quot') { const k = rnd(3, 20), op = pick(['+', '−']); return { form, k, a: rnd(3, 9), m: rnd(5, 9), op, v: k + (op === '+' ? 1 : -1) }; }
    const k = rnd(2, 9), op = pick(['+', '−']);
    return { form, a: rnd(3, 9), m: rnd(5, 9), b: rnd(2, 40), k, op, v: 1 + (op === '+' ? k : -k) };
  }
  function checkZero(it, r) {
    const g = r.v;
    if (eq(g, it.v)) return { ok: true };
    if (it.form === 'one') return { code: g.d === 1 && g.n === 1 ? 'one1' : g.n === 0 ? 'one0' : 'one', cue: 'Exponent 1: one factor' };
    if (it.form === 'kx' || it.form === 'mix' || it.form === 'quot' || it.form === 'pow') {
      const other = it.op === '+' ? '−' : '+', sgn = it.op === '+' ? 1 : -1;
      if ((it.form === 'kx' || it.form === 'pow') && eq(g, 0)) return { code: 'zero', cue: 'Zero exponent gives 1, not 0' };
      if (it.form === 'mix' && eq(g, it.a * it.a)) return { code: 'zero', cue: 'Zero exponent gives 1, not 0' };
      if (it.form === 'quot' && eq(g, it.k)) return { code: 'zero', cue: 'Zero exponent gives 1, not 0' };
      if (it.form === 'kx') {
        if (eq(g, it.s + sgn)) return { code: 'letter', cue: 'Only the letter has the 0' };
        if (eq(g, it.s * it.k + sgn * it.j)) return { code: 'bracket', cue: 'The bracket is all to the 0' };
      }
      if (it.form === 'mix') {
        if (eq(g, it.a * it.a + sgn * it.k * it.b)) return { code: 'base', cue: 'Zero exponent gives 1' };
        if (eq(g, 2 * it.a + sgn * it.k)) return { code: 'mult', cue: 'The exponent counts the factors' };
      }
      if (it.form === 'quot' && eq(g, it.k + sgn * it.a)) return { code: 'base', cue: 'Zero exponent gives 1' };
      if (it.form === 'kx' && eq(g, it.s * it.k + (other === '+' ? 1 : -1))) return { code: 'between', cue: 'Check the sign between' };
      if (it.form === 'mix' && eq(g, it.a * it.a + (other === '+' ? it.k : -it.k))) return { code: 'between', cue: 'Check the sign between' };
      if (it.form === 'quot' && eq(g, it.k + (other === '+' ? 1 : -1))) return { code: 'between', cue: 'Check the sign between' };
      if (it.form === 'pow' && eq(g, 1 + (other === '+' ? it.k : -it.k))) return { code: 'between', cue: 'Check the sign between' };
      return { code: 'other', cue: 'Turn each zero power into 1' };
    }
    if (eq(g, 0)) return { code: 'zero', cue: 'Anything to the 0 is 1, not 0' };
    if (eq(g, it.a)) return { code: 'base', cue: 'The 0 power is 1, not the base' };
    if (it.form === 'neg' && eq(g, 1)) return { code: 'neg', cue: 'No brackets: −(1) = −1' };
    if (it.form === 'times') return { code: 'times', cue: it.k + ' × 1 = ' + it.k };
    if (it.form === 'sum') return { code: 'sum', cue: '1 + 1' };
    return { code: 'other', cue: 'Follow the pattern down to 1' };
  }

  /* PE3 product, PE4 quotient, PE5 power of a power. Answer: base and exponent. */
  function numBase() { const v = rnd(2, 9); return { s: String(v), v }; }
  function posBase() { return chance(.6) ? numBase() : { s: pick(['x', 'a', 'm', 'y']), v: null, letter: true }; }
  function genProd(n, lv = 2) {
    if (lv === 1) return genProd1();
    if (lv === 3) return genProd3();
    return genProd2();
  }
  function genProd2() { const b = base(), m = rnd(1, 6), n = rnd(1, 6); return { b, m, n, e: m + n }; }
  function genProd1() { const b = posBase(), m = rnd(2, 5), n = rnd(2, 5); return { b, m, n, e: m + n }; }
  function genProd3() {
    const form = pick(['three', 'miss', 'coef', 'rew']);
    if (form === 'three') {
      const b = base(), pos = pick([1, 2, 3]), e = [0, 0, 0];
      e[pos - 1] = 1; for (let i = 0; i < 3; i++) if (i !== pos - 1) e[i] = rnd(2, 6);
      return { form, b, m: e[0], n: e[1], p: e[2], e: e[0] + e[1] + e[2] };
    }
    if (form === 'miss') { const b = base(), n = rnd(2, 6), e = rnd(2, 8); return { form, b, n, t: n + e, first: chance(.5), e }; }
    if (form === 'coef') {
      const wantNeg = chance(.5);
      for (;;) {
        const k = nz(-6, 6), j = nz(-6, 6);
        if (k === 1 || k === -1 || j === 1 || j === -1) continue;
        if (wantNeg ? !(k < 0 || j < 0) : !(k > 0 && j > 0)) continue;
        const m = rnd(1, 6), nn = rnd(1, 6);
        if (m === 1 && nn === 1) continue;
        return { form, k, j, m, n: nn, L: pick(['x', 'a', 'y']), c: k * j, e: m + nn };
      }
    }
    const R = pick([[2, 4, 2], [2, 8, 3], [2, 16, 4], [3, 9, 2], [3, 27, 3], [5, 25, 2], [10, 100, 2], [10, 1000, 3]]);
    const n = rnd(2, 6);
    return { form, b: R[0], K: R[1], r: R[2], n, first: chance(.5), e: R[2] + n };
  }
  function checkProd(it, r) {
    if (!it.form || !['three', 'miss', 'coef', 'rew'].includes(it.form)) return lawCheck('prod')(it, r);
    if (it.form === 'three') {
      const baseOk = it.b.letter || eq(r.b, it.b.v);
      if (baseOk && eq(r.e, it.e)) return { ok: true };
      if (eq(r.e, it.m * it.n * it.p)) return { code: 'mulexp', cue: 'Count the factors: add' };
      if (eq(r.e, it.e - 1)) return { code: 'bare', cue: 'A bare base has exponent 1' };
      if (!it.b.letter && eq(r.b, pow(it.b.v, 3))) return { code: 'basemul', cue: 'Same base: it stays ' + it.b.s };
      return { code: 'other', cue: 'Add the exponents' };
    }
    if (it.form === 'miss') {
      if (eq(r.e, it.e)) return { ok: true };
      if (eq(r.e, it.t + it.n)) return { code: 'add', cue: 'Subtract to find the missing one' };
      if (it.t % it.n === 0 && eq(r.e, it.t / it.n)) return { code: 'div', cue: 'Multiplying adds exponents' };
      if (eq(r.e, it.t)) return { code: 'total', cue: 'That’s the total, not the missing' };
      return { code: 'other', cue: 'Add the exponents' };
    }
    if (it.form === 'coef') {
      const cOk = eq(r.c, it.c), eOk = eq(r.e, it.e);
      if (cOk && eOk) return { ok: true };
      if (eOk && eq(r.c, it.k + it.j)) return { code: 'numadd', cue: 'Multiply the numbers' };
      if (eOk && eq(r.c, -it.c)) return { code: 'sign', cue: 'Check the sign' };
      if (cOk && eq(r.e, it.m * it.n)) return { code: 'addexp', cue: 'Add the exponents' };
      return { code: 'other', cue: 'Add the exponents' };
    }
    if (eq(r.e, it.e)) return { ok: true };
    if (eq(r.e, it.n)) return { code: 'write', cue: 'Write ' + it.K + ' as a power too' };
    if (eq(r.e, it.n * it.r)) return { code: 'mul', cue: 'Add the exponents' };
    if (eq(r.e, it.n + 1)) return { code: 'write2', cue: 'Write ' + it.K + ' as a power too' };
    return { code: 'other', cue: 'Add the exponents' };
  }
  function checkQuot(it, r) {
    if (!it.form || !['two', 'stack', 'miss', 'coef'].includes(it.form)) return lawCheck('quot')(it, r);
    if (it.form === 'two') {
      const baseOk = it.b.letter || eq(r.b, it.b.v);
      if (baseOk && eq(r.e, it.e)) return { ok: true };
      if (eq(r.e, it.m + it.n)) return { code: 'last', cue: 'Divide by the last power too' };
      if (eq(r.e, it.m + it.n + it.p)) return { code: 'sumall', cue: 'Dividing: subtract the exponents' };
      if (eq(r.e, it.m * it.n - it.p)) return { code: 'mul', cue: 'Multiplying adds exponents' };
      if (eq(r.e, it.m - it.n - it.p) || eq(r.e, it.m - it.n + it.p)) return { code: 'mul2', cue: 'Multiplying adds exponents' };
      return { code: 'other', cue: 'Subtract the exponents' };
    }
    if (it.form === 'stack') {
      const baseOk = it.b.letter || eq(r.b, it.b.v);
      if (baseOk && eq(r.e, it.e)) return { ok: true };
      if (eq(r.e, it.m - it.n + it.p)) return { code: 'both', cue: 'Subtract both bottom exponents' };
      if (eq(r.e, it.m - it.n) || eq(r.e, it.m - it.p)) return { code: 'one', cue: 'Subtract both bottom exponents' };
      if (eq(r.e, it.m - it.n * it.p)) return { code: 'bfirst', cue: 'Bottom first: ' + it.n + ' + ' + it.p };
      return { code: 'other', cue: 'Subtract the exponents' };
    }
    if (it.form === 'miss') {
      if (eq(r.e, it.e)) return { ok: true };
      if (it.top && eq(r.e, Math.abs(it.t - it.n))) return { code: 'addback', cue: 'Dividing subtracts: add it back' };
      if (!it.top && eq(r.e, it.m + it.t)) return { code: 'sub', cue: 'Subtract to find the missing one' };
      if (eq(r.e, it.t)) return { code: 'result', cue: 'That’s the result, not the missing' };
      return { code: 'other', cue: 'Subtract the exponents' };
    }
    const cOk = eq(r.c, it.c), eOk = eq(r.e, it.e);
    if (cOk && eOk) return { ok: true };
    if (eOk && eq(r.c, it.k - it.j)) return { code: 'numdiv', cue: 'Divide the numbers' };
    if (eOk && eq(r.c, -it.c)) return { code: 'sign', cue: 'Check the sign' };
    if (cOk && ((it.m % it.n === 0 && eq(r.e, it.m / it.n)) || eq(r.e, it.m + it.n))) return { code: 'subexp', cue: 'Subtract the exponents' };
    return { code: 'other', cue: 'Subtract the exponents' };
  }
  function genQuot(n, lv = 2) { if (lv === 1) return genQuot1(); if (lv === 3) return genQuot3(); return genQuot2(); }
  function genQuot2() { const b = base(), n = rnd(1, 5), m = n + rnd(chance(.15) ? 0 : 1, 6); return { b, m, n, e: m - n }; }
  function genQuot1() { const b = posBase(), n = rnd(2, 4), m = n + rnd(1, 5); return { b, m, n, e: m - n }; }
  function genQuot3() {
    const form = pick(['two', 'stack', 'miss', 'coef']);
    if (form === 'two') {
      for (;;) {
        const b = base(), m = rnd(1, 7), nn = rnd(1, 7), p = rnd(2, 6), e = m + nn - p;
        if (!(m === 1 && nn === 1) && e >= 1 && e <= 9) return { form, b, m, n: nn, p, e };
      }
    }
    if (form === 'stack') {
      for (;;) {
        const b = base(), nn = rnd(1, 4), p = rnd(1, 4), m = rnd(2, 12), e = m - nn - p;
        if (!(nn === 1 && p === 1) && e >= 1 && e <= 6) return { form, b, m, n: nn, p, e };
      }
    }
    if (form === 'miss') {
      for (;;) {
        const b = base(), top = chance(.5);
        if (top) { const nn = rnd(2, 12), e = rnd(2, 12), t = e - nn; if (t >= 2 && t <= 8) return { form, b, m: e, n: nn, t, top, e }; }
        else { const m = rnd(2, 12), e = rnd(2, 12), t = m - e; if (t >= 2 && t <= 8) return { form, b, m, n: e, t, top, e }; }
      }
    }
    const j = pick([1, -1]) * rnd(2, 9), c = pick([1, -1]) * rnd(2, 9), k = c * j, nn = rnd(1, 5), e = rnd(1, 6);
    return { form, k, j, m: nn + e, n: nn, L: pick(['x', 'a', 'y']), c, e };
  }
  function checkPow(it, r) {
    if (!it.form || !['mul', 'div', 'miss', 'rew'].includes(it.form)) return lawCheck('pow')(it, r);
    if (it.form === 'mul' || it.form === 'div') {
      const baseOk = it.b.letter || eq(r.b, it.b.v);
      if (baseOk && eq(r.e, it.e)) return { ok: true };
      if (eq(r.e, it.m + it.n + it.p)) return { code: 'add', cue: 'Power of a power: multiply' };
      if (it.form === 'mul') {
        if (eq(r.e, it.m * it.n * it.p)) return { code: 'nop', cue: 'Then add the last exponent' };
        if (eq(r.e, it.m * it.n)) return { code: 'last', cue: 'One more power to go' };
      } else {
        if (eq(r.e, it.m * it.n)) return { code: 'last', cue: 'One more power to go' };
        if (eq(r.e, it.m * it.n + it.p)) return { code: 'plus', cue: 'Dividing: subtract the exponents' };
        if (it.p && (it.m * it.n) % it.p === 0 && eq(r.e, it.m * it.n / it.p)) return { code: 'divp', cue: 'Dividing: subtract the exponents' };
      }
      return { code: 'other', cue: 'Multiply the exponents' };
    }
    if (it.form === 'miss') {
      const known = it.inner ? it.n : it.m;
      if (eq(r.e, it.e)) return { ok: true };
      if (eq(r.e, it.t - known)) return { code: 'back', cue: 'Power of a power: divide back' };
      if (eq(r.e, it.t * known)) return { code: 'mulback', cue: 'Power of a power: divide back' };
      return { code: 'other', cue: 'Multiply the exponents' };
    }
    if (eq(r.e, it.e)) return { ok: true };
    if (eq(r.e, it.n)) return { code: 'write', cue: 'Write ' + it.K + ' as a power first' };
    if (eq(r.e, it.r + it.n)) return { code: 'add', cue: 'Power of a power: multiply' };
    return { code: 'other', cue: 'Multiply the exponents' };
  }
  function genPow(n, lv = 2) { if (lv === 1) return genPow1(); if (lv === 3) return genPow3(); return genPow2(); }
  function genPow2() { const b = base(), m = rnd(2, 5), n = rnd(2, 4); return { b, m, n, e: m * n }; }
  function genPow1() { const b = posBase(), m = rnd(2, 4), n = pick([2, 3]); return { b, m, n, e: m * n }; }
  function genPow3() {
    const form = pick(['mul', 'div', 'miss', 'rew']);
    if (form === 'mul') { const b = base(), m = rnd(2, 5), n = rnd(2, 4), p = rnd(1, 6); return { form, b, m, n, p, e: m * n + p }; }
    if (form === 'div') {
      for (;;) {
        const b = base(), m = rnd(2, 5), n = rnd(2, 4), p = rnd(2, 8), e = m * n - p;
        if (e >= 1 && e <= 9) return { form, b, m, n, p, e };
      }
    }
    if (form === 'miss') {
      const b = base(), inner = chance(.5);
      if (inner) { const nKnown = rnd(2, 5), e = rnd(2, 6); return { form, b, m: e, n: nKnown, t: e * nKnown, inner, e }; }
      const m = rnd(2, 5), e = rnd(2, 6); return { form, b, m, n: e, t: m * e, inner, e };
    }
    const R = pick([[2, 4, 2], [2, 8, 3], [2, 16, 4], [3, 9, 2], [3, 27, 3], [5, 25, 2], [10, 100, 2], [10, 1000, 3]]);
    const n = rnd(2, 5);
    return { form, b: R[0], K: R[1], r: R[2], n, e: R[2] * n };
  }
  function lawCheck(kind) {
    return (it, r) => {
      const baseOk = it.b.letter || eq(r.b, it.b.v), e = r.e;
      if (baseOk && eq(e, it.e)) return { ok: true };
      if (!baseOk) {
        if (!it.b.letter && (eq(r.b, it.b.v * it.b.v) || (kind === 'quot' && eq(r.b, 1)))) return { code: 'basemul', cue: 'Same base: it stays ' + it.b.s };
        return { code: 'base', cue: 'The base stays ' + it.b.s };
      }
      if (kind === 'prod' && eq(e, it.m * it.n)) return { code: 'mulexp', cue: 'Count the factors: add' };
      if (kind === 'quot' && it.n && eq(e, q(it.m, it.n))) return { code: 'divexp', cue: 'Cancel pairs: subtract' };
      if (kind === 'quot' && eq(e, it.m + it.n)) return { code: 'addexp', cue: 'Dividing: subtract the exponents' };
      if (kind === 'pow' && eq(e, it.m + it.n)) return { code: 'addexp', cue: it.n + ' copies of ' + it.m + ' factors: multiply' };
      if (kind === 'pow' && eq(e, Math.pow(it.m, it.n))) return { code: 'powexp', cue: 'Multiply the exponents' };
      return { code: 'other', cue: kind === 'prod' ? 'Add the exponents' : kind === 'quot' ? 'Subtract the exponents' : 'Multiply the exponents' };
    };
  }

  /* PE6 power of a product: (k·x^m)^n -> c·x^e */
  function genBr(n, lv = 2) {
    if (lv === 1) return genBr1();
    if (lv === 3) return genBr3();
    return genBr2();
  }
  function genBr2() {
    for (;;) {
      const k = pick([2, 3, 4, 5, -2, -3]), m = rnd(1, 4), n = rnd(2, 4), L = pick(['x', 'a', 'y']);
      if (Math.pow(Math.abs(k), n) > 625) continue;
      return { k, m, n, L, c: Math.pow(k, n), e: m * n };
    }
  }
  function genBr1() { const k = pick([2, 3, 4, 5, 10]), m = pick([1, 2]), n = pick([2, 3]), L = pick(['x', 'a', 'y']); return { k, m, n, L, c: Math.pow(k, n), e: m * n }; }
  function genBr3() {
    const form = pick(['coef', 'two', 'frac', 'div']);
    if (form === 'coef') {
      for (;;) {
        const j = nz(-5, 5); if ([1, -1].includes(j)) continue;
        const k = pick([2, 3, 4, 5, -2, -3]), m = rnd(1, 4), n = pick([2, 3]), c = j * Math.pow(k, n);
        if (Math.abs(c) > 200) continue;
        return { form, j, k, m, n, L: pick(['x', 'a', 'y']), c, e: m * n };
      }
    }
    if (form === 'two') {
      const k = pick([2, 3, 5, -2, -3]), n = pick([2, 3]); let m, p;
      do { m = rnd(1, 4); p = rnd(1, 4); } while (m === p);
      const pair = pick([['x', 'y'], ['a', 'b'], ['m', 'n']]);
      return { form, k, m, p, n, L: pair[0], M: pair[1], c: Math.pow(k, n), e: m * n, f: p * n };
    }
    if (form === 'frac') {
      for (;;) {
        const p = rnd(1, 5), d = rnd(2, 5);
        if (Q.gcd(p, d) !== 1) continue;
        const m = rnd(1, 4), n = pick([2, 3]), c = q(Math.pow(p, n), Math.pow(d, n));
        return { form, p, q: d, m, n, L: pick(['x', 'a', 'y']), c, e: m * n };
      }
    }
    for (;;) {
      const k = rnd(2, 5), n = pick([2, 3]), kn = Math.pow(k, n);
      const divs = []; for (let j = 2; j <= 12; j++) if (j !== kn && kn % j === 0) divs.push(j);
      if (!divs.length) continue;
      const j = pick(divs), m = rnd(1, 4), p = rnd(1, 6), e = m * n - p;
      if (e < 1 || e > 8) continue;
      return { form, k, m, n, j, p, L: pick(['x', 'a', 'y']), c: kn / j, e };
    }
  }
  function checkBr(it, r) {
    if (it.form) {
      const eOk = eq(r.e, it.e);
      if (it.form === 'coef') {
        const cOk = eq(r.c, it.c);
        if (cOk && eOk) return { ok: true };
        if (eOk && eq(r.c, pow(it.j * it.k, it.n))) return { code: 'bracket', cue: 'Only the bracket gets the power' };
        if (eOk && eq(r.c, it.j * it.k)) return { code: 'raise', cue: 'Raise the ' + Math.abs(it.k) + ' to the ' + it.n + ' too' };
        if (eOk && eq(r.c, it.j * it.k * it.n)) return { code: 'times', cue: 'A power, not times ' + it.n };
        if (eOk && eq(r.c, -it.c)) return { code: 'sign', cue: 'Check the sign' };
        if (cOk && eq(r.e, it.m + it.n)) return { code: 'powmul', cue: 'Power of a power: multiply' };
        return { code: 'other', cue: 'Every factor inside gets the power' };
      }
      if (it.form === 'two') {
        const cOk = eq(r.c, it.c), fOk = eq(r.f, it.f);
        if (cOk && eOk && fOk) return { ok: true };
        if (eq(r.c, it.k) && eOk && fOk) return { code: 'raise', cue: 'Raise the ' + Math.abs(it.k) + ' to the ' + it.n + ' too' };
        if (eq(r.c, -it.c) && eOk && fOk) return { code: 'sign', cue: 'Check the sign' };
        if (cOk && fOk && eq(r.e, it.m)) return { code: 'unchanged', cue: 'Every factor inside gets the power' };
        if (cOk && eOk && eq(r.f, it.p)) return { code: 'unchanged2', cue: 'Every factor inside gets the power' };
        if (cOk && (eq(r.e, it.m + it.n) || eq(r.f, it.p + it.n))) return { code: 'powmul', cue: 'Power of a power: multiply' };
        return { code: 'other', cue: 'Every factor inside gets the power' };
      }
      if (it.form === 'frac') {
        const cOk = eq(r.c, it.c);
        if (cOk && eOk) return { ok: true };
        if (eOk && (eq(r.c, q(Math.pow(it.p, it.n), it.q)) || eq(r.c, q(it.p, Math.pow(it.q, it.n))))) return { code: 'topbottom', cue: 'Power the top and the bottom' };
        if (eq(r.c, q(it.p, it.q))) return { code: 'topbottom2', cue: 'Power the top and the bottom' };
        if (cOk && eq(r.e, it.m + it.n)) return { code: 'powmul', cue: 'Power of a power: multiply' };
        return { code: 'other', cue: 'Every factor inside gets the power' };
      }
      const cOk = eq(r.c, it.c);
      if (cOk && eOk) return { ok: true };
      if (eOk && eq(r.c, q(it.k, it.j))) return { code: 'first', cue: 'Raise the ' + it.k + ' to the ' + it.n + ' first' };
      if (eOk && eq(r.c, q(it.k * it.n, it.j))) return { code: 'times', cue: 'A power, not times ' + it.n };
      if (cOk && eq(r.e, it.m * it.n)) return { code: 'bottom', cue: 'Subtract the bottom exponent' };
      if (cOk && eq(r.e, it.m * it.n + it.p)) return { code: 'bottom2', cue: 'Subtract the bottom exponent' };
      if (cOk && eq(r.e, it.m + it.n - it.p)) return { code: 'powmul', cue: 'Power of a power: multiply' };
      return { code: 'other', cue: 'Every factor inside gets the power' };
    }
    const cOk = eq(r.c, it.c), eOk = eq(r.e, it.e);
    if (cOk && eOk) return { ok: true };
    if (eOk && eq(r.c, it.k)) return { code: 'coef', cue: 'Raise the ' + Math.abs(it.k) + ' to the ' + it.n + ' too' };
    if (eOk && eq(r.c, it.k * it.n)) return { code: 'coefmul', cue: Math.abs(it.k) + '·' + Math.abs(it.k) + '·…, not ' + Math.abs(it.k) + ' × ' + it.n };
    if (eOk && eq(r.c, -it.c)) return { code: 'sign', cue: it.n % 2 ? 'Odd power of a negative: negative' : 'Even power: negatives pair up' };
    if (cOk && eq(r.e, it.m + it.n)) return { code: 'addexp', cue: 'Power of a power: multiply' };
    return { code: 'other', cue: 'Every factor inside gets the power' };
  }

  /* PE7 negative exponents */
  function genNeg(n, lv = 2) {
    if (lv === 1) return genNeg1();
    if (lv === 3) return genNeg3();
    return genNeg2();
  }
  function genNeg2() {
    const form = pick(['int', 'int', 'int', 'negbase', 'frac']);
    if (form === 'int') { for (;;) { const a = rnd(2, 10), n = rnd(1, 4); if (Math.pow(a, n) > 1000) continue; return { form, a, n, v: pow(a, -n) }; } }
    if (form === 'negbase') { const a = rnd(2, 4), n = pick([1, 2, 3]); return { form, a: -a, n, v: pow(-a, -n) }; }
    const p = rnd(1, 3), d = rnd(p + 1, 5), n = rnd(1, 3); if (Q.gcd(p, d) !== 1) return genNeg2();
    return { form, p, d, n, v: q(Math.pow(d, n), Math.pow(p, n)) };
  }
  function genNeg1() {
    const n = pick([1, 2, 3, 4]);
    const a = n === 1 || n === 2 ? rnd(2, 12) : n === 3 ? pick([2, 3, 4, 5, 10]) : 2;
    return { form: 'int', a, n, v: pow(a, -n) };
  }
  function genNeg3() {
    const form = pick(['negfrac', 'coef', 'prod', 'recip']);
    if (form === 'negfrac') {
      for (;;) {
        const p = rnd(1, 4), d = rnd(2, 5);
        if (Q.gcd(p, d) !== 1 || p === d) continue;
        const n = rnd(1, 3), s = n % 2 ? -1 : 1;
        return { form, p, q: d, n, v: q(s * Math.pow(d, n), Math.pow(p, n)) };
      }
    }
    if (form === 'coef') {
      for (;;) {
        const a = pick([2, 3, 4, 5, 10]), n = rnd(1, 3), an = Math.pow(a, n);
        if (a === 10 ? an > 100 : an > 125) continue;
        const k = rnd(2, 60);
        if (k === an || Q.gcd(k, an) < 2) continue;
        const v = q(k, an);
        if (Math.abs(v.n) > 25 || v.d > 25) continue;
        return { form, k, a, n, v };
      }
    }
    if (form === 'prod') {
      for (;;) {
        const a = rnd(2, 10), op = pick(['×', '÷']), big = chance(.5);
        if (big && Math.pow(a, 2) <= 100) continue;
        let m, n;
        if (op === '÷') { m = rnd(2, 7); n = m + rnd(1, 3); if (n > 9) continue; }
        else if (chance(.5)) { m = rnd(2, 7); n = m + rnd(1, 3); if (n > 9) continue; }
        else { if (a > 5) continue; m = rnd(3, 7); n = m - pick([1, 2]); if (n < 3) continue; }
        if (big && Math.pow(a, m) <= 100) continue;
        const v = pow(a, m - n);
        if (Math.abs(v.n) > 125 || v.d > 125) continue;
        return { form, a, m, n, op, v };
      }
    }
    for (;;) {
      const k = rnd(1, 5), a = pick([2, 3, 4, 5, 10]), n = rnd(1, 3), v = q(k * Math.pow(a, n));
      if (v.n > 250) continue;
      return { form, k, a, n, v };
    }
  }
  function checkNeg(it, r) {
    const g = r.v;
    if (eq(g, it.v)) return { ok: true };
    if (it.form === 'negfrac') {
      const s = it.n % 2 ? -1 : 1;
      if (eq(g, q(s * Math.pow(it.p, it.n), Math.pow(it.q, it.n)))) return { code: 'noflip', cue: 'Flip the fraction first' };
      if (eq(g, Q.neg(it.v))) return { code: 'sign', cue: 'Count the negatives' };
      return { code: 'other', cue: 'Reciprocal, then the positive power' };
    }
    if (it.form === 'coef') {
      const an = Math.pow(it.a, it.n), pos = q(it.k * an);
      if (eq(g, pos)) return { code: 'oneover', cue: 'Negative exponent: 1 over' };
      if (eq(g, q(1, it.k * an))) return { code: 'under', cue: 'Only the base goes under' };
      if (eq(g, Q.neg(pos))) return { code: 'flip', cue: 'Negative exponent: flip, not negative' };
      if (eq(g, q(1, an))) return { code: 'k', cue: 'Multiply by the ' + it.k + ' too' };
      return { code: 'other', cue: 'Reciprocal, then the positive power' };
    }
    if (it.form === 'prod') {
      if (eq(g, Q.div(1, it.v))) return { code: 'flip', cue: 'Check the sign of the exponent' };
      if (eq(g, pow(it.a, it.m + it.n))) return { code: 'add', cue: it.op === '×' ? 'Add ' + it.m + ' and −' + it.n : 'Subtract the exponents' };
      if (eq(g, Q.neg(it.v))) return { code: 'negans', cue: 'Negative exponent: flip, not negative' };
      return { code: 'other', cue: 'Reciprocal, then the positive power' };
    }
    if (it.form === 'recip') {
      const pos = q(it.k * Math.pow(it.a, it.n));
      if (eq(g, q(1, it.k * Math.pow(it.a, it.n))) || eq(g, q(it.k, Math.pow(it.a, it.n)))) return { code: 'flips', cue: '1 over a flip flips back' };
      if (eq(g, Q.neg(pos))) return { code: 'negans', cue: 'Negative exponent: flip, not negative' };
      if (it.k !== 1 && eq(g, pow(it.a, it.n))) return { code: 'k', cue: 'Multiply by the ' + it.k + ' too' };
      if (eq(g, it.k * it.a * it.n)) return { code: 'mult', cue: 'The exponent counts the factors' };
      return { code: 'other', cue: 'Reciprocal, then the positive power' };
    }
    const pos = pow(it.a, it.n);
    if (it.form !== 'frac') {
      if (eq(g, Q.neg(pos))) return { code: 'negans', cue: 'Negative exponent: flip, not negative' };
      if (eq(g, it.a * -it.n) || eq(g, q(1, it.a * it.n))) return { code: 'mult', cue: '1 over ' + it.a + ' to the ' + it.n };
      if (eq(g, pos)) return { code: 'noflip', cue: 'Take the reciprocal: 1 over it' };
      if (eq(g, Q.neg(it.v))) return { code: 'sign', cue: 'Odd power of a negative: negative' };
    } else {
      if (eq(g, Q.div(1, it.v))) return { code: 'noflip', cue: 'Flip the fraction first' };
    }
    return { code: 'other', cue: 'Reciprocal, then the positive power' };
  }

  /* PE3–PE5 which law? */
  const KINDS = ['add-sub', 'mul-add', 'mul-sub', 'add-mul', 'sub-mul', 'none'];
  const L3F = ['muldiv', 'powmul', 'powdiv', 'prodpow', 'quotpow', 'none'];
  const REVK = { 'add-mul': 'mul-add', 'mul-add': 'add-mul', 'mul-sub': 'sub-mul', 'sub-mul': 'mul-sub' };
  function whichOpts(kind) {
    if (kind === 'none') return shuffle(['none'].concat(shuffle(KINDS.filter(k => k !== 'none')).slice(0, 3)));
    const set = [kind, 'none']; if (REVK[kind]) set.push(REVK[kind]);
    for (const k of shuffle(KINDS.filter(k => !set.includes(k)))) { if (set.length >= 4) break; set.push(k); }
    return shuffle(set);
  }
  function genWhich(n, lv = 2) { if (lv === 1) return genWhich1(); if (lv === 3) return genWhich3(); return genWhich2(); }
  function genWhich2() {
    const kind = pick(['add', 'sub', 'mul', 'none']), L = pick(['x', 'a', 'm', 'y']), nn = rnd(2, kind === 'mul' ? 4 : 5), m = kind === 'sub' ? rnd(nn + 1, 7) : rnd(2, 6);
    const other = { x: 'y', a: 'b', m: 'n', y: 'x' }[L];
    return { kind, L, m, n: nn, other, form: kind === 'none' ? pick(['times', 'plus']) : null };
  }
  function genWhich1() {
    const kind = pick(['add', 'sub', 'mul']), L = pick(['x', 'a', 'm', 'y']), nn = rnd(2, kind === 'mul' ? 4 : 5), m = kind === 'sub' ? rnd(nn + 1, 7) : rnd(2, 6);
    const other = { x: 'y', a: 'b', m: 'n', y: 'x' }[L];
    return { kind, L, m, n: nn, other, form: null, three: true };
  }
  function genWhich3() {
    const L = pick(['x', 'a', 'm', 'y']), other = { x: 'y', a: 'b', m: 'n', y: 'x' }[L];
    const form = chance(1 / 6) ? 'none' : pick(['muldiv', 'powmul', 'powdiv', 'prodpow', 'quotpow']);
    if (form === 'none') {
      const sub = pick(['a', 'b']);
      for (;;) {
        const m = rnd(2, 6), nn = rnd(2, 6), p = sub === 'a' ? pick([2, 3]) : rnd(2, 6);
        if (m !== nn) return { form, kind: 'none', L, other, m, n: nn, p, sub, opts: whichOpts('none') };
      }
    }
    if (form === 'muldiv') {
      for (;;) {
        const m = rnd(3, 6), p = rnd(2, m - 1), nn = rnd(2, 6);
        if (nn !== m) return { form, kind: 'add-sub', L, other, m, n: nn, p, opts: whichOpts('add-sub') };
      }
    }
    if (form === 'quotpow') {
      for (;;) {
        const m = rnd(3, 6), nn = rnd(2, m - 1), p = pick([2, 3]);
        return { form, kind: 'sub-mul', L, other, m, n: nn, p, opts: whichOpts('sub-mul') };
      }
    }
    const kind = form === 'powmul' ? 'mul-add' : form === 'powdiv' ? 'mul-sub' : 'add-mul';
    for (;;) {
      const m = rnd(2, 6), nn = rnd(2, 6), p = form === 'prodpow' ? pick([2, 3]) : rnd(2, 6);
      if (m !== nn) return { form, kind, L, other, m, n: nn, p, opts: whichOpts(kind) };
    }
  }
  function checkWhich(it, r) {
    if (r.v === it.kind) return { ok: true };
    if (it.form && L3F.includes(it.form)) {
      const rev = REVK[it.kind];
      if (rev && r.v === rev) return { code: 'reverse', cue: it.form === 'prodpow' || it.form === 'quotpow' ? 'Inside the brackets first' : 'The power first' };
      if (it.kind !== 'none' && r.v === 'none') return { code: 'nolaw', cue: 'Same base: the laws work' };
      if (it.kind === 'none' && r.v !== 'none') return { code: 'law', cue: 'Plus or different bases: no law' };
      return { code: 'other', cue: 'Name each law, left to right' };
    }
    const cue = { add: 'Multiplying powers: add', sub: 'Dividing powers: subtract', mul: 'Power of a power: multiply', none: it.form === 'plus' ? 'Adding powers: no law' : 'Different bases: no law' }[it.kind];
    return { code: 'pick-' + r.v, cue };
  }

  return { pow, genBase, checkBase, genZero, checkZero, genProd, checkProd, genQuot, checkQuot, genPow, checkPow, genBr, checkBr, genNeg, checkNeg, genWhich, checkWhich };
})();
/* ===================== MODEL END ===================== */

