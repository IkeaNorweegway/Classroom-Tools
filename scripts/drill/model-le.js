/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { q, of, add, sub, mul, div, neg, eq, val, isInt, rnd, pick, nz, chance, lcm, gcd } = Q;
  const sg = n => (n < 0 ? '−' : '+') + Math.abs(n);
  const SYM = { '<': '<', '>': '>', '<=': '≤', '>=': '≥' }, FLIP = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };

  // Balance steps for a·x + c = b·x + d: take away the smaller x term, then the number, then divide.
  function steps(a, c, b, d) {
    const out = [{ L: { x: a, k: c }, R: { x: b, k: d } }];
    let L = { x: a, k: c }, R = { x: b, k: d };
    if (b !== 0) {
      const take = b > a && a > 0 ? a : b;   // take away the smaller x term
      L = { x: L.x - take, k: L.k }; R = { x: R.x - take, k: R.k };
      out.push({ op: (take > 0 ? '−' : '+') + (Math.abs(take) === 1 ? '' : Math.abs(take)) + 'x', L, R });
    }
    const xLeft = L.x !== 0, kOff = xLeft ? L.k : R.k;
    if (kOff !== 0) {
      L = { x: L.x, k: L.k - kOff }; R = { x: R.x, k: R.k - kOff };
      out.push({ op: kOff > 0 ? '−' + kOff : '+' + (-kOff), L, R });
    }
    const coef = xLeft ? L.x : R.x;
    if (coef !== 1) {
      const v = div(xLeft ? R.k : L.k, coef);
      L = xLeft ? { x: 1, k: 0 } : { x: 0, k: v }; R = xLeft ? { x: 0, k: v } : { x: 1, k: 0 };
      out.push({ op: '÷' + (coef < 0 ? '(' + sg(coef) + ')' : coef), L, R });
    }
    return out;
  }

  /* LE1 two-step: a·x + c = d */
  function genTwo(n, lv = 2) { if (lv === 1) return genTwo1(); if (lv === 3) return genTwo3(); return genTwo2(); }
  function genTwo2() { const a = chance(.25) ? -rnd(2, 6) : rnd(2, 6), x = nz(-9, 9), c = nz(-12, 12); return { a, c, d: a * x + c, x }; }
  function genTwo1() {
    const t = rnd(0, 3);
    for (;;) {
      if (t === 0) { const a = rnd(2, 9), x = rnd(1, 12); if (a * x > 60) continue; return { a, c: 0, d: a * x, x }; }
      if (t === 1) { const c = nz(-12, 12), x = rnd(1, 12), d = x + c; if (Math.abs(d) > 60) continue; return { a: 1, c, d, x }; }
      const a = rnd(2, 6), c = rnd(1, 12), x = rnd(1, 12), d = a * x + c; if (d > 60) continue; return { a, c, d, x };
    }
  }
  function genTwo3() {
    const form = pick(['like', 'brack', 'over', 'part', 'rev']);
    if (form === 'like') {
      for (;;) {
        const a = chance(.5) ? -rnd(1, 6) : rnd(1, 8);
        const b = chance(.5) ? (a > 0 ? -rnd(1, 6) : rnd(1, 8)) : (a > 0 ? rnd(1, 8) : -rnd(1, 6));
        const s = a + b; if (!s || s === 1 || s === -1) continue;
        const c = nz(-12, 12), x = nz(-9, 9), d = s * x + c;
        if (Math.abs(d) > 60) continue;
        return { form, a, b, c, d, x };
      }
    }
    if (form === 'brack') {
      for (;;) { const a = (chance(.5) ? 1 : -1) * rnd(2, 6), c = nz(-9, 9), x = nz(-9, 9), d = a * (x + c); if (Math.abs(d) > 60) continue; return { form, a, c, d, x }; }
    }
    if (form === 'over') {
      for (;;) { const a = rnd(2, 6), c = nz(-12, 12), d = nz(-6, 6), x = a * d - c; if (!x || Math.abs(x) > 30) continue; return { form, a, c, d, x }; }
    }
    if (form === 'part') {
      for (;;) {
        const p = rnd(2, 5), k = rnd(2, 6); if (gcd(p, k) !== 1) continue;
        const m = nz(-Math.floor(24 / k), Math.floor(24 / k)), x = k * m, c = nz(-9, 9), d = p * m + c;
        if (Math.abs(p * x) > 60 || Math.abs(d) > 60) continue;
        return { form, p, k, c, d, x };
      }
    }
    for (;;) { const a = rnd(2, 6), c = nz(-12, 12), x = nz(-9, 9), d = c - a * x; if (Math.abs(d) > 60 || Math.abs(x) > 9) continue; return { form, a, c, d, x }; }
  }
  function checkTwo(it, r) {
    const X = r.x;
    if (eq(X, it.x)) return { ok: true };
    if (it.form) return checkTwo3(it, X);
    if (it.c === 0) { if (eq(X, -it.x)) return { code: 'sign', cue: 'Check the sign' }; return { code: 'other', cue: 'Divide by ' + it.a }; }
    if (it.a === 1) {
      if (eq(X, it.d + it.c)) return { code: 'inverse', cue: 'Undo ' + sg(it.c) + ' with ' + sg(-it.c) };
      if (eq(X, -it.x)) return { code: 'sign', cue: 'Check the sign' };
      return { code: 'other', cue: 'Undo ' + sg(it.c) + ' with ' + sg(-it.c) };
    }
    if (eq(X, div(it.d + it.c, it.a))) return { code: 'inverse', cue: 'Undo ' + sg(it.c) + ' with ' + sg(-it.c) };
    if (eq(X, sub(div(it.d, it.a), it.c))) return { code: 'divone', cue: 'Undo ' + sg(it.c) + ' first' };
    if (eq(X, it.d - it.c)) return { code: 'nodiv', cue: 'Then divide by ' + (it.a < 0 ? '(' + sg(it.a) + ')' : it.a) };
    if (eq(X, -it.x)) return { code: 'sign', cue: 'Check the sign' };
    return { code: 'other', cue: 'Undo ' + sg(it.c) + ', then ÷ ' + (it.a < 0 ? '(' + sg(it.a) + ')' : it.a) };
  }
  function checkTwo3(it, X) {
    const { form, a, c, d, x } = it;
    const m = v => eq(X, v);
    if (form === 'like') {
      const s = a + it.b;
      if (m(div(d - c, a))) return { code: 'add', cue: 'Add both x terms' };
      if (a - it.b !== 0 && m(div(d - c, a - it.b))) return { code: 'between', cue: 'Check the sign between' };
      if (m(div(d + c, s))) return { code: 'undo', cue: 'Undo ' + sg(c) + ' with ' + sg(-c) };
    } else if (form === 'brack') {
      if (m(div(d - c, a))) return { code: 'inside', cue: 'Multiply every term inside' };
      if (m(add(div(d, a), c))) return { code: 'undo', cue: 'Undo ' + sg(c) + ' with ' + sg(-c) };
      if (m(div(d, a))) return { code: 'undotoo', cue: 'Undo ' + sg(c) + ' too' };
    } else if (form === 'over') {
      if (m(a * d + c)) return { code: 'undo', cue: 'Undo ' + sg(c) + ' with ' + sg(-c) };
      if (m(a * (d - c))) return { code: 'first', cue: 'Multiply by ' + a + ' first' };
      if (m(sub(div(d, a), c))) return { code: 'divmult', cue: '÷ ' + a + ' is undone by × ' + a };
    } else if (form === 'part') {
      if (m((d - c) * it.k)) return { code: 'divtoo', cue: 'Divide by ' + it.p + ' too' };
      if (m(div(d - c, it.p))) return { code: 'multtoo', cue: 'Multiply by ' + it.k + ' too' };
      if (m(div((d - c) * it.p, it.k))) return { code: 'order', cue: 'Multiply by ' + it.k + ', divide by ' + it.p };
      if (m(div((d + c) * it.k, it.p))) return { code: 'undo', cue: 'Undo ' + sg(c) + ' with ' + sg(-c) };
    } else {
      if (m(-x)) return { code: 'negx', cue: 'The x term is negative' };
      if (m(div(c + d, a)) || m(div(c + d, -a))) return { code: 'undo', cue: 'Undo ' + sg(c) + ' with ' + sg(-c) };
    }
    if (m(-x)) return { code: 'sign', cue: 'Check the sign' };
    return { code: 'other', cue: 'Undo one step at a time' };
  }

  /* LE2 expand a(p·x + c) */
  function genBr(n, lv = 2) { if (lv === 1) return genBr1(); if (lv === 3) return genBr3(); return genBr2(); }
  function genBr2() { return { a: pick([2, 3, 4, 5, 6, -2, -3, -4, -5, -1]), p: pick([1, 1, 1, 2, 3]), c: nz(-9, 9) }; }
  function genBr1() { return { a: rnd(2, 6), p: 1, c: nz(-9, 9) }; }
  function genBr3() {
    const form = pick(['two', 'minus', 'frac']);
    if (form === 'two') {
      for (;;) {
        const a = rnd(2, 5), b = rnd(2, 5), p = rnd(1, 3), s = rnd(1, 3), c = nz(-6, 6), d = nz(-6, 6), op = pick(['+', '−']);
        const K = a * p + (op === '+' ? b * s : -b * s), C0 = a * c + (op === '+' ? b * d : -b * d);
        if (!K || !C0 || Math.abs(K) > 60 || Math.abs(C0) > 60) continue;
        return { form, a, p, c, op, b, s, d };
      }
    }
    if (form === 'minus') {
      for (;;) {
        const n = rnd(2, 9), m = nz(-9, 9), a = rnd(1, 5), p = rnd(1, 3), c = (chance(.5) ? -1 : 1) * rnd(1, 6);
        if (n - a * p === 0 || m - a * c === 0) continue;
        return { form, n, m, a, p, c };
      }
    }
    for (;;) {
      const u = rnd(1, 3), w = rnd(2, 5); if (gcd(u, w) !== 1) continue;
      const lim = Math.floor(24 / w), m1 = nz(-lim, lim), m2 = nz(-lim, lim), s = chance(1 / 3) ? -1 : 1;
      const p = w * m1, c = w * m2;
      if (!p || !c || s * u * m1 === 0 || s * u * m2 === 0 || Math.abs(s * u * m1) > 60 || Math.abs(s * u * m2) > 60) continue;
      return { form, u, w, s, p, c };
    }
  }
  function brKey(it) {
    if (it.form === 'two') { const t = it.op === '+' ? 1 : -1; return { k: it.a * it.p + t * it.b * it.s, c0: it.a * it.c + t * it.b * it.d }; }
    if (it.form === 'minus') return { k: it.n - it.a * it.p, c0: it.m - it.a * it.c };
    return { k: it.s * it.u * it.p / it.w, c0: it.s * it.u * it.c / it.w };
  }
  function checkBr(it, r) {
    if (it.form) return checkBr3(it, r);
    const K = it.a * it.p, C0 = it.a * it.c;
    if (eq(r.k, K) && eq(r.c0, C0)) return { ok: true };
    if (eq(r.k, K) && eq(r.c0, it.c)) return { code: 'first', cue: 'Multiply every term inside' };
    if ((eq(r.k, K) && eq(r.c0, -C0)) || (eq(r.k, -K) && eq(r.c0, C0)) || (eq(r.k, -K) && eq(r.c0, -C0))) return { code: 'sign', cue: it.a < 0 ? 'Negative · negative = positive' : 'Check the signs' };
    if (eq(r.c0, C0) && eq(r.k, it.p)) return { code: 'xterm', cue: 'Multiply the x term too' };
    return { code: 'other', cue: (it.a < 0 ? '(' + sg(it.a) + ')' : it.a) + ' · each term inside' };
  }
  function checkBr3(it, r) {
    const { k: K, c0: C0 } = brKey(it), cm = (k, c) => eq(r.k, k) && eq(r.c0, c);
    if (cm(K, C0)) return { ok: true };
    if (it.form === 'two') {
      const t = it.op === '+' ? 1 : -1;
      if (cm(K, it.a * it.c + t * it.d)) return { code: 'second', cue: 'Multiply every term inside' };
      if (cm(K, it.c + t * it.b * it.d)) return { code: 'firstnum', cue: 'Multiply every term inside' };
      if (it.op === '−' && cm(K, it.a * it.c + it.b * it.d)) return { code: 'minusone', cue: 'The minus goes to both terms' };
      if (it.op === '−' && cm(it.a * it.p + it.b * it.s, it.a * it.c + it.b * it.d)) return { code: 'asplus', cue: 'The minus goes to both terms' };
    } else if (it.form === 'minus') {
      if (cm(K, it.m + it.a * it.c)) return { code: 'minusnum', cue: 'The minus goes to both terms' };
      if (cm(it.n + it.a * it.p, it.m + it.a * it.c)) return { code: 'noplus', cue: 'The minus goes to both terms' };
      if (it.a !== 1 && cm(K, it.m - it.c)) return { code: 'inside', cue: 'Multiply every term inside' };
      if (cm((it.n - it.a) * it.p, (it.n - it.a) * it.c + it.m)) return { code: 'before', cue: 'Multiply before you subtract' };
    } else {
      if (cm(K, it.c)) return { code: 'inside', cue: 'Multiply every term inside' };
      if (cm(it.p * it.w / it.u, it.c * it.w / it.u)) return { code: 'byfrac', cue: 'Multiply by the fraction' };
      if (cm(-K, -C0)) return { code: 'signs', cue: 'Check the signs' };
      if (cm(it.s * it.p * it.u, it.s * it.c * it.u)) return { code: 'dividew', cue: 'Divide by ' + it.w + ' too' };
    }
    if (cm(-K, -C0)) return { code: 'signs', cue: 'Check the signs' };
    return { code: 'other', cue: 'Expand, then collect' };
  }

  /* LE2 x on both sides: a·x + c = b·x + d */
  function genBoth(n, lv = 2) { if (lv === 1) return genBoth1(); if (lv === 3) return genBoth3(); return genBoth2(); }
  function genBoth2() {
    for (;;) {
      const a = rnd(2, 9), b = rnd(1, 8); if (a === b) continue;
      const x = nz(-8, 8), c = nz(-10, 10), d = a * x + c - b * x;
      if (Math.abs(d) > 40 || d === 0) continue;
      return { a, b, c, d, x };
    }
  }
  function genBoth1() {
    for (;;) {
      const a = rnd(2, 9), b = rnd(1, 8); if (a <= b) continue;
      const x = rnd(1, 9), c = chance(.5) ? 0 : rnd(1, 10), d = a * x + c - b * x;
      if (!d || Math.abs(d) > 60) continue;
      return { a, b, c, d, x };
    }
  }
  function genBoth3() {
    const form = pick(['br2', 'br1', 'like', 'neg']);
    if (form === 'br2') {
      for (;;) {
        const a = (chance(.5) ? 1 : -1) * rnd(2, 6), b = (chance(.5) ? 1 : -1) * rnd(2, 6); if (a === b) continue;
        const c = nz(-9, 9), x = nz(-9, 9), d = ((a - b) * x + a * c) / b;
        if (!Number.isInteger(d) || !d || Math.abs(d) > 9) continue;
        return { form, a, c, b, d, x };
      }
    }
    if (form === 'br1') {
      for (;;) {
        const a = pick([2, 3, 4, 5, -2, -3]), p = pick([1, 2]), c = nz(-6, 6), k = nz(-9, 9), b = nz(-8, 8);
        if (b === a * p || a * c + k === 0) continue;
        const x = nz(-9, 9), d = a * p * x + a * c + k - b * x;
        if (Math.abs(d) > 60) continue;
        return { form, a, p, c, k, b, d, x };
      }
    }
    if (form === 'like') {
      for (;;) {
        const a = chance(.5) ? -rnd(1, 6) : rnd(1, 8), e = chance(.5) ? -rnd(1, 6) : rnd(1, 8);
        const s = a + e, b = rnd(2, 9);
        if (!s || s === 1 || s === -1 || s === b) continue;
        const c = nz(-12, 12), x = nz(-9, 9), d = (s - b) * x + c;
        if (!d || Math.abs(d) > 60) continue;
        return { form, a, e, c, b, d, x };
      }
    }
    for (;;) {
      const a = rnd(1, 7), b = rnd(1, 7), x = nz(-9, 9), d = nz(-15, 15), c = (a + b) * x + d;
      if (!c || Math.abs(c) > 15) continue;
      return { form, a, b, c, d, x };
    }
  }
  function checkBoth(it, r) {
    if (it.form) return checkBoth3(it, r.x);
    const X = r.x;
    if (eq(X, it.x)) return { ok: true };
    const small = Math.min(it.a, it.b);
    if (eq(X, div(it.d - it.c, it.a + it.b))) return { code: 'addx', cue: 'Subtract ' + (small === 1 ? '' : small) + 'x from both sides' };
    if (eq(X, -it.x)) return { code: 'sign', cue: 'Check the sign' };
    if (eq(X, div(it.d + it.c, it.a - it.b))) return { code: 'inverse', cue: 'Undo ' + sg(it.c) + ' with ' + sg(-it.c) };
    return { code: 'other', cue: 'x terms to one side first' };
  }
  function checkBoth3(it, X) {
    if (eq(X, it.x)) return { ok: true };
    const m = v => eq(X, v), { form } = it;
    if (form === 'br2') {
      const A = it.a, B = it.b;
      if (m(div(it.d - it.c, A - B))) return { code: 'inside', cue: 'Multiply every term inside' };
      if (A + B !== 0 && m(div(B * it.d - A * it.c, A + B))) return { code: 'addx', cue: 'x to one side: subtract it' };
    } else if (form === 'br1') {
      const ap = it.a * it.p;
      if (m(div(it.d - it.k - it.c, ap - it.b))) return { code: 'inside', cue: 'Multiply every term inside' };
      if (m(div(it.d + it.k - it.a * it.c, ap - it.b))) return { code: 'undo', cue: 'Undo ' + sg(it.k) + ' with ' + sg(-it.k) };
      if (ap + it.b !== 0 && m(div(it.d - it.k - it.a * it.c, ap + it.b))) return { code: 'addx', cue: 'x to one side: subtract it' };
    } else if (form === 'like') {
      const s = it.a + it.e;
      if (it.a - it.b !== 0 && m(div(it.d - it.c, it.a - it.b))) return { code: 'collect', cue: 'Add both x terms first' };
      if (s + it.b !== 0 && m(div(it.d - it.c, s + it.b))) return { code: 'addx', cue: 'x to one side: subtract it' };
    } else {
      if (it.a !== it.b && m(div(it.c - it.d, it.b - it.a))) return { code: 'addax', cue: 'Add ' + (it.a === 1 ? 'x' : it.a + 'x') + ' to both sides' };
      if (m(div(it.c + it.d, it.a + it.b))) return { code: 'undo', cue: 'Undo the number with its opposite' };
    }
    if (m(-it.x)) return { code: 'sign', cue: 'Check the sign' };
    return { code: 'other', cue: 'Expand, collect, then solve' };
  }

  /* LE3 clear fractions: A·x + K = R, at least one a fraction. Answer: the whole-number equation. */
  function genFrac(n, lv = 2) { if (lv === 1) return genFrac1(); if (lv === 3) return genFrac3(); return genFrac2(); }
  function genFrac2() {
    for (;;) {
      const p = pick([2, 3, 4, 5, 6]), qq = pick([2, 3, 4, 6, 8]), a = pick([1, 1, 2, 3, 5]);
      if (gcd(a, p) !== 1) continue;
      const mode = pick(['kfrac', 'kfrac', 'rfrac']);
      let K, R;
      if (mode === 'kfrac') { const c = nz(-7, 7); if (gcd(c, qq) !== 1) continue; K = q(c, qq); R = q(nz(-6, 6)); }
      else { const c = nz(-7, 7); if (gcd(c, qq) !== 1) continue; K = q(nz(-6, 6)); R = q(c, qq); }
      const A = q(a, p), L = [A, K, R].reduce((m, f) => lcm(m, f.d), 1);
      if (L > 24 || L === p && chance(.5)) continue;
      return { A, K, R, L, mode };
    }
  }
  function genFrac1() { const p = rnd(2, 6); return { A: q(1, p), K: q(nz(-6, 6)), R: q(nz(-6, 6)), L: p, mode: 'kfrac' }; }
  function genFrac3() {
    const form = pick(['both', 'xx', 'top']);
    if (form === 'both') {
      for (;;) {
        const p = pick([2, 3, 4, 5, 6]), w = pick([2, 3, 4, 5, 6]); if (p === w) continue;
        const L = lcm(p, w); if (L > 24) continue;
        const a = rnd(1, p - 1), b = rnd(1, w - 1); if (gcd(a, p) !== 1 || gcd(b, w) !== 1) continue;
        const A = q(a, p), B = q(b, w); if (eq(A, B)) continue;
        const K = q(nz(-6, 6)), R = q(nz(-6, 6)), x = div(sub(R, K), sub(A, B));
        if (!isInt(x) || !val(x) || Math.abs(val(x)) > 9) continue;
        if (Math.abs(val(mul(K, L))) > 60 || Math.abs(val(mul(R, L))) > 60) continue;
        return { form, A, K, B, R, L };
      }
    }
    if (form === 'xx') {
      for (;;) {
        const p = pick([2, 3, 4, 5, 6]), w = pick([2, 3, 4, 5, 6]); if (p === w) continue;
        const a = rnd(1, p - 1), b = rnd(1, w - 1); if (gcd(a, p) !== 1 || gcd(b, w) !== 1) continue;
        const A = q(a, p), B = q((chance(.5) ? 1 : -1) * b, w); if (eq(add(A, B), 0)) continue;
        const R = chance(.5) ? q(nz(-6, 6)) : q(nz(-6, 6), pick([p, w]));
        if (!val(R)) continue;
        const L = [p, w, R.d].reduce((m, d) => lcm(m, d), 1); if (L > 24) continue;
        const x = div(R, add(A, B));
        if (!isInt(x) || !val(x) || Math.abs(val(x)) > 9) continue;
        if (Math.abs(val(mul(add(A, B), L))) > 60 || Math.abs(val(mul(R, L))) > 60) continue;
        return { form, A, B, R, L };
      }
    }
    for (;;) {
      const p = pick([2, 3, 4, 5, 6]), w = pick([2, 3, 4, 5, 6]); if (p === w) continue;
      const L = lcm(p, w); if (L > 24 || L === p) continue;   // L/p at least 2, so the whole top is multiplied
      const k = nz(-(w - 1), w - 1); if (gcd(Math.abs(k), w) !== 1) continue;
      const K = q(k, w), c = nz(-6, 6), R = q(nz(-6, 6));
      const Ka = add(div(mul(L, c), p), mul(K, L)), Ra = mul(R, L);
      if (!val(Ka) || Math.abs(val(Ka)) > 60 || Math.abs(val(Ra)) > 60) continue;
      return { form, p, c, K, R, L };
    }
  }
  function fracAns(it) {
    if (it.form === 'both') return { A: mul(it.A, it.L), K: mul(it.K, it.L), B: mul(it.B, it.L), R: mul(it.R, it.L) };
    if (it.form === 'xx') return { A: mul(add(it.A, it.B), it.L), R: mul(it.R, it.L) };
    if (it.form === 'top') return { A: q(it.L, it.p), K: add(div(mul(it.L, it.c), it.p), mul(it.K, it.L)), R: mul(it.R, it.L) };
    return { A: mul(it.A, it.L), K: mul(it.K, it.L), R: mul(it.R, it.L) };
  }
  function fracX(it) {
    if (it.form === 'both') return div(sub(it.R, it.K), sub(it.A, it.B));
    if (it.form === 'xx') return div(it.R, add(it.A, it.B));
    if (it.form === 'top') return sub(mul(it.p, sub(it.R, it.K)), it.c);
    return null;
  }
  function checkFrac(it, r) {
    if (it.form) return checkFrac3(it, r);
    const got = [r.A, r.K, r.R], orig = [it.A, it.K, it.R];
    const k = div(got[0], orig[0]);
    const same = got.every((g, i) => eq(g, mul(orig[i], k)));
    if (same && got.every(isInt) && val(k) !== 0) return { ok: true, cue: eq(k, it.L) ? null : 'Works. Smallest is × ' + it.L };
    for (let i = 0; i < 3; i++) {
      const [j, m] = [0, 1, 2].filter(n => n !== i), kj = div(got[j], orig[j]);
      if (eq(got[i], orig[i]) && eq(got[m], mul(orig[m], kj)) && !eq(kj, 1)) return { code: 'lcd', miss: i, cue: 'Every term · ' + it.L };
    }
    if (same) return { code: 'notint', cue: 'Use · ' + it.L + ' to clear them' };
    return { code: 'other', cue: 'Multiply every term by ' + it.L };
  }
  function checkFrac3(it, r) {
    const { form, L } = it;
    if (form === 'both') {
      const orig = [it.A, it.K, it.B, it.R], got = [r.A, r.K, r.B, r.R], k = div(got[0], orig[0]);
      const same = got.every((g, i) => eq(g, mul(orig[i], k)));
      if (same && got.every(isInt) && val(k) !== 0) return { ok: true, cue: eq(k, L) ? null : 'Works. Smallest is × ' + L };
      for (let i = 0; i < 4; i++) {
        const others = [0, 1, 2, 3].filter(n => n !== i), j = others[0], kj = div(got[j], orig[j]);
        if (eq(got[i], orig[i]) && others.every(m => eq(got[m], mul(orig[m], kj))) && !eq(kj, 1)) return { code: 'lcd', miss: i, cue: 'Every term · ' + L };
      }
      if (same) return { code: 'notint', cue: 'Use · ' + L + ' to clear them' };
      return { code: 'other', cue: 'Multiply every term by ' + L };
    }
    if (form === 'xx') {
      const base = add(it.A, it.B), k = div(r.A, base);
      const same = isInt(k) && val(k) !== 0 && isInt(r.A) && isInt(r.R) && eq(r.R, mul(it.R, k));
      if (same) return { ok: true, cue: eq(k, L) ? null : 'Works. Smallest is × ' + L };
      const Aa = mul(base, L), Rr = mul(it.R, L);
      if (eq(r.A, Aa) && !eq(r.R, Rr)) return { code: 'rmul', cue: 'Every term · ' + L };
      if (eq(r.A, mul(it.A, L)) && eq(r.R, Rr)) return { code: 'collect', cue: 'Collect both x terms' };
      if (eq(r.A, add(it.A.n, it.B.n))) return { code: 'tops', cue: 'Multiply by ' + L + ' before adding' };
      return { code: 'other', cue: 'Multiply every term by ' + L };
    }
    const Lp = q(L, it.p), Kb = add(div(mul(L, it.c), it.p), mul(it.K, L)), Rb = mul(it.R, L);
    const kk = mul(r.A, it.p);
    const sameT = isInt(r.A) && isInt(r.K) && isInt(r.R) && isInt(kk) && val(kk) !== 0 && eq(r.K, add(div(mul(kk, it.c), it.p), mul(kk, it.K))) && eq(r.R, mul(it.R, kk));
    if (sameT) return { ok: true, cue: eq(kk, L) ? null : 'Works. Smallest is × ' + L };
    if (!eq(Lp, 1) && eq(r.A, Lp) && eq(r.K, add(it.c, mul(it.K, L))) && eq(r.R, Rb)) return { code: 'topmul', cue: 'Multiply the whole top' };
    if (eq(r.A, Lp) && eq(r.K, add(div(mul(L, it.c), it.p), it.K)) && eq(r.R, Rb)) return { code: 'klost', cue: 'Every term · ' + L };
    if (eq(r.A, Lp) && eq(r.K, Kb) && eq(r.R, it.R)) return { code: 'rmul', cue: 'Every term · ' + L };
    if (eq(r.A, Lp) && eq(r.K, div(mul(L, it.c), it.p)) && eq(r.R, Rb)) return { code: 'collect', cue: 'Collect the numbers' };
    return { code: 'other', cue: 'Multiply every term by ' + L };
  }

  /* LE4 does the sign flip? One step, pick < or >. */
  function genFlip(n, lv = 2) { if (lv === 1) return genFlip1(); if (lv === 3) return genFlip3(); return genFlip2(); }
  function flipBuild(kind, rel) {
    let start, op, v, flip;
    if (kind === 'divneg') { const a = -rnd(2, 6); v = nz(-6, 6); start = { lhs: sg(a).replace('+', '') + 'x', rhs: a * v }; op = '÷ (' + sg(a) + ')'; flip = true; }
    else if (kind === 'mulneg') { const a = rnd(2, 5), w = nz(-5, 5); start = { lhs: '−x/' + a, rhs: w }; op = '· (−' + a + ')'; v = -a * w; flip = true; }
    else if (kind === 'negone') { const w = nz(-9, 9); start = { lhs: '−x', rhs: w }; op = pick(['· (−1)', '÷ (−1)']); v = -w; flip = true; }
    else if (kind === 'divpos') { const a = rnd(2, 6); v = -rnd(1, 6) * (chance(.8) ? 1 : -1); start = { lhs: a + 'x', rhs: a * v }; op = '÷ ' + a; flip = false; }
    else { const n = nz(-9, 9), k = nz(-9, 9); start = { lhs: 'x ' + (n < 0 ? '− ' : '+ ') + Math.abs(n), rhs: k }; op = n < 0 ? '+ ' + (-n) : '− ' + n; v = k - n; flip = false; }
    const ans = flip ? FLIP[rel] : rel;
    const dir = ans[0] === '>' ? 1 : -1, t = v + dir * rnd(1, 3);
    return { kind, rel, start, op, v, flip, ans, t };
  }
  function genFlip2() { return flipBuild(pick(['divneg', 'divneg', 'mulneg', 'negone', 'divpos', 'add', 'sub']), pick(['<', '>', '<=', '>='])); }
  function genFlip1() { return flipBuild(pick(['divneg', 'divpos', 'add', 'sub']), pick(['<', '>'])); }
  function flipAnsInline(it, v) {
    const up = holds(it.rel, it.d, it.a * (v + 1) + it.c);
    return up ? (it.rel.length === 2 ? '>=' : '>') : (it.rel.length === 2 ? '<=' : '<');
  }
  function genFlip3() {
    const form = pick(['two', 'both', 'over', 'right']);
    const rel = pick(['<', '>', '<=', '>=']);
    if (form === 'two') {
      for (;;) {
        const a = (chance(.5) ? -1 : 1) * rnd(2, 6), c = nz(-9, 9), v = nz(-9, 9), d = a * v + c;
        if (Math.abs(d) > 60) continue;
        const flip = a < 0, ans = flip ? FLIP[rel] : rel, dir = ans[0] === '>' ? 1 : -1;
        return { form, kind: 'two-step', rel, a, c, b: 0, d, v, flip, ans, t: v + dir * rnd(1, 3) };
      }
    }
    if (form === 'both') {
      for (;;) {
        const qq = (chance(.5) ? -1 : 1) * rnd(2, 6), b = (chance(.5) ? -1 : 1) * rnd(1, 6), a = b + qq;
        if (!a || Math.abs(a) > 6) continue;
        const c = nz(-9, 9), v = nz(-9, 9), d = qq * v + c;
        if (!d || Math.abs(d) > 60) continue;
        const flip = qq < 0, ans = flip ? FLIP[rel] : rel, dir = ans[0] === '>' ? 1 : -1;
        return { form, kind: 'two-step', rel, a, c, b, d, v, flip, ans, t: v + dir * rnd(1, 3) };
      }
    }
    if (form === 'over') {
      for (;;) {
        const w = rnd(2, 5), s = chance(.5) ? -1 : 1, c = nz(-9, 9), m = nz(-Math.floor(9 / w), Math.floor(9 / w));
        const v = w * m, d = s * m + c;
        if (Math.abs(d) > 60) continue;
        const flip = s < 0, ans = flip ? FLIP[rel] : rel, dir = ans[0] === '>' ? 1 : -1;
        return { form, kind: 'two-step', rel, a: q(s, w), w, s, c, b: 0, d, v, flip, ans, t: v + dir * rnd(1, 3) };
      }
    }
    for (;;) {
      const a = (chance(.5) ? -1 : 1) * rnd(2, 6), c = nz(-9, 9), v = nz(-9, 9), d = a * v + c;
      if (Math.abs(d) > 60) continue;
      const ans = flipAnsInline({ rel, a, c, d }, v), flip = ans !== rel, dir = ans[0] === '>' ? 1 : -1;
      return { form, kind: 'two-step', rel, a, c, b: 0, d, v, flip, ans, t: v + dir * rnd(1, 3) };
    }
  }
  function checkFlip(it, r) {
    if (it.form) return checkFlip3(it, r);
    if (r.v === it.ans) return { ok: true };
    if (it.flip) return { code: 'noflip', cue: (it.kind === 'mulneg' || /×/.test(it.op) ? '· by a negative: flip it' : '÷ by a negative: flip it') };
    return { code: 'flipped', cue: it.kind === 'divpos' ? '÷ by a positive: no flip' : 'Adding or subtracting never flips' };
  }
  function checkFlip3(it, r) {
    if (r.v === it.ans) return { ok: true };
    if (it.form === 'right') return { code: 'read', cue: it.a < 0 ? 'Flip it, then read from x' : 'Read it from x' };
    let neg = false;
    if (it.form === 'both') neg = it.a - it.b < 0; else if (it.form === 'over') neg = val(it.a) < 0; else neg = it.a < 0;
    return neg ? { code: 'noflip', cue: (it.form === 'over' ? '· by a negative: flip it' : '÷ by a negative: flip it') } : { code: 'flipped', cue: (it.form === 'over' ? '· by a positive: no flip' : '÷ by a positive: no flip') };
  }
  // Values of both sides of a Level 3 start line at x = t.
  function startSides(it, t) {
    const { form } = it, a = it.a, c = it.c;
    if (form === 'right') return { l: q(it.d), r: add(mul(a, t), c) };
    if (form === 'both') return { l: add(mul(a, t), c), r: add(mul(it.b, t), it.d) };
    return { l: add(mul(a, t), c), r: q(it.d) };
  }
  // The value of the left side of the start line at x = t (for the test-point picture).
  function startAt(it, t) {
    const s = it.start.lhs;
    if (it.kind === 'divneg' || it.kind === 'divpos') return q(parseInt(s.replace('−', '-'), 10) * t);
    if (it.kind === 'mulneg') return q(-t, parseInt(s.split('/')[1], 10));
    if (it.kind === 'negone') return q(-t);
    const n = parseInt(s.slice(2).replace('− ', '-').replace('+ ', ''), 10); return q(t + n);
  }
  const holds = (rel, l, r) => ({ '<': l < r, '>': l > r, '<=': l <= r, '>=': l >= r }[rel]);

  /* LE4 graph an inequality: boundary, open or closed, which side. */
  function genIneq(n, lv = 2) { if (lv === 1) return genIneq1(); if (lv === 3) return genIneq3(); return genIneq2(); }
  function genIneq2() { const b = rnd(-6, 6), rel = pick(['<', '>', '<=', '>=']), back = chance(.35); return { b, rel, back }; }
  function genIneq1() { const b = rnd(-6, 6), rel = pick(['<', '>', '<=', '>=']); return { b, rel, back: false }; }
  function genIneq3() {
    const form = pick(['two', 'right', 'both', 'brack']), srel = pick(['<', '>', '<=', '>=']);
    if (form === 'two') {
      for (;;) {
        const a = (chance(.5) ? 1 : -1) * rnd(2, 5), c = nz(-9, 9), b = nz(-6, 6), d = a * b + c;
        if (Math.abs(d) > 60) continue;
        const flip = a < 0, rel = flip ? FLIP[srel] : srel;
        return { form, a, c, d, b, rel, srel, flip, back: false };
      }
    }
    if (form === 'right') {
      for (;;) {
        const a = (chance(.5) ? 1 : -1) * rnd(2, 5), c = nz(-9, 9), b = nz(-6, 6), d = a * b + c;
        if (Math.abs(d) > 60) continue;
        const flip = a > 0, rel = flip ? FLIP[srel] : srel;
        return { form, a, c, d, b, rel, srel, flip, back: false };
      }
    }
    if (form === 'both') {
      for (;;) {
        const qq = (chance(.5) ? 1 : -1) * rnd(2, 6), e = (chance(.5) ? -1 : 1) * rnd(1, 6), a = e + qq;
        if (!a || Math.abs(a) > 6) continue;
        const b = nz(-6, 6), c = nz(-9, 9), d = qq * b + c;
        if (!d || Math.abs(d) > 60) continue;
        const flip = qq < 0, rel = flip ? FLIP[srel] : srel;
        return { form, a, c, e, d, b, rel, srel, flip, back: false };
      }
    }
    for (;;) {
      const a = (chance(.5) ? 1 : -1) * rnd(2, 5), c = nz(-6, 6), b = nz(-6, 6), d = a * (b + c);
      if (Math.abs(d) > 60) continue;
      const flip = a < 0, rel = flip ? FLIP[srel] : srel;
      return { form, a, c, d, b, rel, srel, flip, back: false };
    }
  }
  function ineqAnswer(it) { return { at: it.b, closed: it.rel.length === 2, dir: it.rel[0] === '>' ? 'R' : 'L' }; }
  function checkIneq(it, r) {
    if (it.form) return checkIneq3(it, r);
    const A = ineqAnswer(it), atOk = r.at === A.at, dotOk = r.closed === A.closed, dirOk = r.dir === A.dir;
    if (atOk && dotOk && dirOk) return { ok: true };
    if (!atOk) return { code: 'bnd', cue: 'The dot goes on ' + (it.b < 0 ? '−' + (-it.b) : it.b) };
    if (!dirOk && dotOk) return it.back ? { code: 'readback', cue: 'Read it from x: x ' + SYM[it.rel] + ' ' + (it.b < 0 ? '−' + (-it.b) : it.b) } : { code: 'dir', cue: 'Test a point: which side works?' };
    if (!dotOk && dirOk) return { code: 'dot', cue: A.closed ? '≤ or ≥: closed dot ●' : '< or >: open dot ○' };
    return { code: 'both', cue: 'Check the dot and the side' };
  }
  function checkIneq3(it, r) {
    const A = ineqAnswer(it), atOk = r.at === A.at, dotOk = r.closed === A.closed, dirOk = r.dir === A.dir;
    if (atOk && dotOk && dirOk) return { ok: true };
    if (atOk && dotOk && !dirOk) {
      if (it.form === 'right') return { code: 'read', cue: it.a < 0 ? 'Flip it, then read from x' : 'Read it from x' };
      if (it.flip) return { code: 'flip', cue: '÷ by a negative: flip it' };
      return { code: 'dir', cue: 'Test a point: which side works?' };
    }
    if (r.at === -it.b) return { code: 'bndsign', cue: 'Check the sign of the boundary' };
    if (!atOk) return { code: 'solve', cue: 'Solve it: boundary first' };
    if (!dotOk && dirOk) return { code: 'dot', cue: A.closed ? '≤ or ≥: closed dot ●' : '< or >: open dot ○' };
    return { code: 'both', cue: 'Check the dot and the side' };
  }

  return { SYM, FLIP, sg, steps, genTwo, checkTwo, genBr, brKey, checkBr, genBoth, checkBoth, genFrac, fracAns, fracX, checkFrac, genFlip, checkFlip, startAt, startSides, holds, genIneq, ineqAnswer, checkIneq };
})();
/* ===================== MODEL END ===================== */

