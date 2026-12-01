/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { q, of, add, sub, mul, div, neg, eq, val, gcd, lcm, rnd, pick, nz, chance, shuffle } = Q;
  const terminates = d => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };
  const decStr = v => { const s = (Math.round(val(v) * 1000) / 1000).toString(); return s.replace('-', '−'); };
  const absQ = v => q(Math.abs(v.n), v.d);
  // Parts of a mixed number: value |v| = w + p/d.
  function mixedParts(v) { v = of(v); const ab = Math.abs(v.n), w = Math.floor(ab / v.d); return { neg: v.n < 0, w, p: ab % v.d, d: v.d }; }
  // A term list with its operations, worked left to right.
  const calcTerms = (terms, ops) => terms.reduce((acc, t, i) => i === 0 ? t : (ops[i - 1] === '+' ? add(acc, t) : sub(acc, t)));

  /* RN1 compare two rational numbers written in different forms */
  function rat() { const d = pick([2, 3, 4, 5, 6, 8, 10]); return q(nz(-3 * d + 1, 3 * d - 1), d); }
  function form(v, avoid) {
    const opts = ['frac'];
    if (v.d > 1 && terminates(v.d)) opts.push('dec', 'dec');
    if (v.n < 0 && v.d > 1) opts.push('negden', 'negnum');
    let f; do { f = pick(opts); } while (f === avoid && opts.length > 1);
    return f;
  }
  function genCmp(n, lv = 2) {
    if (lv === 1) return genCmp1();
    if (lv === 3) return genCmp3();
    return genCmp2();
  }
  function genCmp2() {
    const a = rat(); let b;
    if (chance(.22)) b = a;
    else { let k = 0; do { b = rat(); k++; } while ((eq(a, b) || (chance(.6) && val(a) * val(b) <= 0)) && k < 40); }
    const fa = form(a), fb = form(b, eq(a, b) ? fa : null);
    const ans = val(a) < val(b) ? '<' : val(a) > val(b) ? '>' : '=';
    return { a, b, fa, fb, ans };
  }
  function cmpFrac(d, s, forbid) {
    for (;;) {
      const n = s * rnd(1, 3 * d - 1);
      if (gcd(Math.abs(n), d) !== 1) continue;
      const v = q(n, d);
      if (Math.abs(val(v)) >= 3) continue;
      if (forbid && eq(v, forbid)) continue;
      return v;
    }
  }
  function genCmp1() {
    const eqCase = chance(1 / 6), useDec = !eqCase && chance(.5);
    const groups = useDec ? [[2, 4, 8], [5, 10]] : [[2, 4, 8], [3, 6], [5, 10]];
    for (;;) {
      const grp = pick(groups); let d1, d2;
      if (eqCase) {
        const pairs = []; grp.forEach(a => grp.forEach(b => { if (a !== b && b % a === 0) pairs.push([a, b]); }));
        if (!pairs.length) continue;
        const pr = pick(pairs); d1 = pr[0]; d2 = pr[1];
      } else {
        d1 = pick(grp); d2 = pick(grp);
        if (!(d1 === d2 || d1 % d2 === 0 || d2 % d1 === 0)) continue;
      }
      const bothNeg = chance(.5);
      let s1 = bothNeg ? -1 : 1, s2 = s1;
      if (!eqCase && !bothNeg) { const c = pick([[1, 1], [-1, 1], [1, -1]]); s1 = c[0]; s2 = c[1]; }
      const a = cmpFrac(d1, s1, null);
      if (eqCase) { const bd = d2, bn = Math.round(val(a) * d2); return { a, b: a, fa: 'frac', fb: 'frac', ans: '=', bn, bd }; }
      const b = cmpFrac(d2, s2, a);
      const ans = val(a) < val(b) ? '<' : val(a) > val(b) ? '>' : '=';
      if (ans === '=') continue;
      return { a, b, fa: useDec ? 'dec' : 'frac', fb: useDec ? 'dec' : 'frac', ans };
    }
  }
  const DECV = [q(1, 2), q(1, 4), q(3, 4), q(1, 5), q(2, 5), q(3, 5), q(4, 5)];
  const ALEFT = [2, 4, 5, 8, 10];
  function genCmp3() {
    const wantEq = chance(1 / 6);
    for (;;) {
      const op = pick(['+', '−', '×']), fracHalf = op === '×' && chance(.5);
      let fd, fn;
      if (fracHalf) { fd = 2; fn = chance(.5) ? 1 : -1; }
      else { fd = pick([2, 4, 5, 10]); fn = nz(-(fd - 1), fd - 1); if (gcd(Math.abs(fn), fd) !== 1) continue; }
      const fv = q(fn, fd);
      let dv = pick(DECV); if (chance(.5)) dv = neg(dv);
      if (op === '×' && !fracHalf) dv = chance(.5) ? q(1, 2) : q(-1, 2);
      const swap = chance(.5), x = swap ? dv : fv, y = swap ? fv : dv;
      const fx = swap ? 'dec' : 'frac', fy = swap ? 'frac' : 'dec';
      const b = op === '+' ? add(x, y) : op === '−' ? sub(x, y) : mul(x, y);
      if (Math.abs(val(b)) > 3) continue;
      let a = null;
      if (wantEq) {
        if (b.d === 1 || !ALEFT.some(d => d % b.d === 0)) continue;
        const d = ALEFT.find(dd => dd % b.d === 0);
        a = q(Math.round(val(b) * d), d);
      } else {
        let tries = 0;
        while (!a && tries++ < 80) {
          const d = pick(ALEFT), lo = Math.ceil((val(b) - 1) * d), hi = Math.floor((val(b) + 1) * d);
          if (hi < lo) continue;
          const nn = rnd(lo, hi); if (nn % d === 0) continue;
          const cand = q(nn, d); if (eq(cand, b) || Math.abs(val(cand)) > 3) continue;
          a = cand;
        }
        if (!a) continue;
      }
      const ans = val(a) < val(b) ? '<' : val(a) > val(b) ? '>' : '=';
      return { a, b, fa: 'frac', fb: 'expr', ans, form: 'expr', ex: { x, op, y, fx, fy } };
    }
  }
  function checkCmp(it, r) {
    if (r.v === it.ans) return { ok: true };
    if (it.ans === '=') return { code: 'same', cue: 'Same number, written two ways' };
    const absAns = val(absQ(it.a)) < val(absQ(it.b)) ? '<' : val(absQ(it.a)) > val(absQ(it.b)) ? '>' : '=';
    if (r.v === absAns && val(it.a) < 0) return { code: 'abs', cue: 'Negatives: farther left is smaller' };
    return { code: 'other', cue: it.ex ? 'Work out the right side first' : 'Picture both on the number line' };
  }

  /* RN2 add or subtract fractions (common denominator) */
  function genAddF(n, lv = 2) {
    if (lv === 1) return genAddF1();
    if (lv === 3) return genAddF3();
    return genAddF2();
  }
  function genAddF2() {
    for (;;) {
      const b = pick([2, 3, 4, 5, 6, 8, 10, 12]), d = pick([2, 3, 4, 5, 6, 8]); if (b === d) continue;
      const L = lcm(b, d); if (L > 24) continue;
      const a = nz(-2 * b + 1, 2 * b - 1), c = nz(-d + 1, 2 * d - 1); if (gcd(a, b) !== 1 || gcd(c, d) !== 1) continue;
      const op = pick(['+', '−']), x = q(a, b), y = q(c, d), v = op === '+' ? add(x, y) : sub(x, y);
      if (Math.abs(val(v)) > 3) continue;
      return { a, b, c, d, op, L, v };
    }
  }
  function genAddF1() {
    for (;;) {
      const b = pick([2, 3, 4, 5, 6, 8, 10, 12]), d = pick([2, 3, 4, 5, 6, 8, 10, 12]);
      if (b === d || !(b % d === 0 || d % b === 0)) continue;
      const L = lcm(b, d); if (L > 12) continue;
      const a = rnd(1, b - 1), c = rnd(1, d - 1);
      if (gcd(a, b) !== 1 || gcd(c, d) !== 1) continue;
      const op = pick(['+', '−']), x = q(a, b), y = q(c, d), v = op === '+' ? add(x, y) : sub(x, y);
      if (val(v) < 0) continue;
      return { a, b, c, d, op, L, v };
    }
  }
  function genAddF3() { return chance(.5) ? genAddFThree() : genAddFMixed(); }
  const ADD_G = [[2, 3, 4, 6, 12], [2, 4, 8], [2, 3, 6], [2, 5, 10]];
  function genAddFThree() {
    for (;;) {
      const ds = shuffle(pick(ADD_G)).slice(0, 3); if (ds.length < 3) continue;
      const L = lcm(lcm(ds[0], ds[1]), ds[2]); if (L > 24) continue;
      const terms = []; let ok = true;
      for (const d of ds) { const n = rnd(1, d - 1); if (gcd(n, d) !== 1) { ok = false; break; } terms.push(q(chance(.5) ? -n : n, d)); }
      if (!ok) continue;
      const ops = [pick(['+', '−']), pick(['+', '−'])];
      if (!(terms.some(t => t.n < 0) || ops.includes('−'))) continue;
      const v = calcTerms(terms, ops);
      if (Math.abs(val(v)) > 3 || Math.abs(v.n) > 16 || v.d > 16) continue;
      return { form: 'three', terms, ops, L, v };
    }
  }
  function genAddFMixed() {
    for (;;) {
      const d1 = pick([2, 3, 4, 6]), d2 = pick([2, 3, 4, 6]); if (d1 === d2) continue;
      const L = lcm(d1, d2); if (L > 12) continue;
      const make = d => { const p = rnd(1, d - 1); if (gcd(p, d) !== 1) return null; return q((chance(.5) ? -1 : 1) * (rnd(1, 3) * d + p), d); };
      const a = make(d1), b = make(d2); if (!a || !b) continue;
      const terms = [a, b], negs = terms.filter(t => t.n < 0).length;
      const op = pick(['+', '−']);
      if (negs > 1 || (negs === 0 && op !== '−')) continue;
      const v = calcTerms(terms, [op]);
      if (Math.abs(val(v)) > 3 || Math.abs(v.n) > 16 || v.d > 16) continue;
      return { form: 'mixed', terms, ops: [op], L, v };
    }
  }
  function mixedMisread(it) {
    const alt = it.terms.map(t => {
      const ab = Math.abs(t.n); if (t.n >= 0 || ab % t.d === 0) return null;
      return q(-Math.floor(ab / t.d) * t.d + (ab % t.d), t.d);
    });
    return alt.map((x, i) => x == null ? null : (it.ops[0] === '+' ? add(x, it.terms[1 - i]) : (i === 0 ? sub(x, it.terms[1]) : sub(it.terms[0], x))));
  }
  function checkAddF(it, r) {
    const g = r.v;
    if (eq(g, it.v)) return { ok: true };
    if (it.form === 'three' || it.form === 'mixed') {
      if (it.form === 'three') {
        const f2 = it.ops[0] === '+' ? add(it.terms[0], it.terms[1]) : sub(it.terms[0], it.terms[1]);
        if (eq(g, f2)) return { code: 'stop', cue: 'One more term to go' };
      }
      const plus = it.terms.reduce((a, t, i) => i ? add(a, t) : t);
      if (it.ops.includes('−') && eq(g, plus)) return { code: 'signs', cue: 'Check the signs' };
      if (it.form === 'mixed') {
        const bad = mixedMisread(it);
        if ((bad[0] != null && eq(g, bad[0])) || (bad[1] != null && eq(g, bad[1]))) return { code: 'mixedneg', cue: 'The minus covers the whole number' };
      }
      if (it.form === 'three') {
        const top = it.terms.reduce((s, t) => s + t.n, 0), bot = it.terms.reduce((s, t) => s + t.d, 0);
        if (eq(g, q(top, bot))) return { code: 'adddenoms', cue: 'Common denominator first' };
      }
      if (eq(g, neg(it.v))) return { code: 'sign', cue: 'Check the signs' };
      return { code: 'other', cue: 'Rename all over ' + it.L };
    }
    const s = it.op === '+' ? 1 : -1;
    if (eq(g, q(it.a + s * it.c, it.b + it.d))) return { code: 'adddenoms', cue: 'Common denominator first' };
    if (eq(g, q(it.a + s * it.c, it.L))) return { code: 'rename', cue: 'Rename the tops too' };
    if (eq(g, neg(it.v)) || eq(g, it.op === '+' ? sub(q(it.a, it.b), q(it.c, it.d)) : add(q(it.a, it.b), q(it.c, it.d)))) return { code: 'sign', cue: 'Check the signs' };
    return { code: 'other', cue: 'Rename both over ' + it.L };
  }

  /* RN2 signs: decimals and integers with negatives */
  function genSigns(n, lv = 2) {
    if (lv === 1) return genSigns1();
    if (lv === 3) return genSigns3();
    return genSigns2();
  }
  function genSigns2() {
    const a = q(nz(-95, 95), 10), b = q(nz(-95, 95), 10), op = pick(['+', '−', '−']);
    return { a, b, op, v: op === '+' ? add(a, b) : sub(a, b) };
  }
  function genSigns1() {
    const a = q(nz(-12, 12)), b = q(nz(-12, 12)), op = pick(['+', '−', '−']);
    return { a, b, op, v: op === '+' ? add(a, b) : sub(a, b) };
  }
  function genSigns3() { return chance(.5) ? genSignsThree() : genSignsMix(); }
  function genSignsThree() {
    for (;;) {
      const terms = [];
      for (let i = 0; i < 3; i++) { let k; do { k = rnd(-19, 19); } while (k === 0); terms.push(q(k, 2)); }
      if (terms.filter(t => t.d !== 1).length < 2) continue;
      const ops = [pick(['+', '−']), pick(['+', '−'])];
      if (!ops.some((o, i) => o === '−' && terms[i + 1].n < 0)) continue;
      const v = calcTerms(terms, ops);
      if (Math.abs(val(v)) > 20 || v.n === 0) continue;
      return { form: 'three', terms, ops, forms: ['dec', 'dec', 'dec'], v };
    }
  }
  function genSignsMix() {
    for (;;) {
      const fd = pick([2, 4, 5]); let fn = rnd(1, fd - 1);
      if (gcd(fn, fd) !== 1) continue;
      let f = q(chance(.5) ? -fn : fn, fd);
      let dn; do { dn = rnd(-38, 38); } while (dn === 0 || dn % 4 === 0);
      let dv = q(dn, 4);
      if (!(val(f) < 0 || val(dv) < 0)) { if (chance(.5)) f = neg(f); else dv = neg(dv); }
      const op = pick(['+', '−']);
      const forms = chance(.5) ? ['frac', 'dec'] : ['dec', 'frac'];
      const terms = forms[0] === 'frac' ? [f, dv] : [dv, f];
      const v = calcTerms(terms, [op]);
      if (100 % v.d !== 0 || v.d > 16) continue;
      if (Math.abs(val(v)) > 20) continue;
      return { form: 'mix', terms, ops: [op], forms, v };
    }
  }
  function checkSigns(it, r) {
    const g = r.v;
    if (eq(g, it.v)) return { ok: true };
    if (it.form === 'three' || it.form === 'mix') {
      for (let i = 1; i < it.terms.length; i++) {
        if (it.ops[i - 1] === '−' && it.terms[i].n < 0) {
          const alt = it.terms.slice(); alt[i] = absQ(alt[i]);
          if (eq(g, calcTerms(alt, it.ops))) return { code: 'minusneg', cue: 'Minus a negative: add' };
        }
      }
      if (it.form === 'three') {
        const v2 = it.ops[0] === '+' ? add(it.terms[0], it.terms[1]) : sub(it.terms[0], it.terms[1]);
        if (eq(g, v2)) return { code: 'stop', cue: 'One more number to go' };
      }
      if (eq(g, neg(it.v))) return { code: 'sign', cue: 'Right size, wrong sign' };
      return { code: 'other', cue: 'Left to right, one move each' };
    }
    if (it.op === '−' && val(it.b) < 0 && eq(g, sub(it.a, absQ(it.b)))) return { code: 'minusneg', cue: 'Minus a negative: add' };
    if (eq(g, neg(it.v))) return { code: 'sign', cue: 'Right size, wrong sign' };
    if (eq(g, add(absQ(it.a), absQ(it.b))) || eq(g, neg(add(absQ(it.a), absQ(it.b))))) return { code: 'abs', cue: 'Opposite directions: they cancel' };
    return { code: 'other', cue: 'Start at the first, then move' };
  }

  /* RN3 multiply, RN4 divide (proper fractions with signs) */
  function signedFrac(maxD) { for (;;) { const d = rnd(2, maxD), n = rnd(1, d - 1); if (gcd(n, d) === 1) return q(chance(.5) ? -n : n, d); } }
  function genMul(n, lv = 2) {
    if (lv === 1) return genMul1();
    if (lv === 3) return genMul3();
    return genMul2();
  }
  function genMul2() { const x = signedFrac(9), y = signedFrac(9); return { x, y, v: mul(x, y) }; }
  function genMul1() { for (;;) { const x = signedFrac(5), y = signedFrac(5); if (x.n < 0 && y.n < 0) continue; return { x, y, v: mul(x, y) }; } }
  function genMul3() { const k = rnd(0, 2); return k === 0 ? genMulCancel() : k === 1 ? genMulThree() : genMulMixed(); }
  function genMulCancel() {
    for (;;) {
      const g1 = pick([2, 3, 5, 7]), g2 = pick([2, 3, 5, 7]); if (g1 === g2) continue;
      const n1 = rnd(1, 4), d1 = rnd(1, 4), n2 = rnd(1, 4), d2 = rnd(1, 4);
      if (gcd(n1 * g1, d1 * g2) !== 1 || gcd(n2 * g2, d2 * g1) !== 1) continue;
      if (Math.max(n1 * g1, d1 * g2) < 10 || Math.max(n2 * g2, d2 * g1) < 10) continue;
      if (gcd(n1 * n2, d1 * d2) !== 1 || n1 * n2 === d1 * d2) continue;
      const x = q((chance(.5) ? -1 : 1) * n1 * g1, d1 * g2), y = q((chance(.5) ? -1 : 1) * n2 * g2, d2 * g1);
      if (x.d === 1 || y.d === 1) continue;
      const v = mul(x, y); if (Math.abs(v.n) > 16 || v.d > 16) continue;
      return { form: 'cancel', x, y, v, fx: [[n1, g1], [d1, g2]], fy: [[n2, g2], [d2, g1]] };
    }
  }
  function genMulThree() {
    for (;;) {
      const terms = []; let ok = true;
      for (let i = 0; i < 3; i++) { const d = rnd(2, 6), nn = nz(-(d - 1), d - 1); if (gcd(Math.abs(nn), d) !== 1) { ok = false; break; } terms.push(q(nn, d)); }
      if (!ok || !terms.some(t => t.n < 0)) continue;
      const rawN = terms.reduce((a, t) => a * t.n, 1), rawD = terms.reduce((a, t) => a * t.d, 1);
      if (gcd(Math.abs(rawN), rawD) < 4) continue;
      const v = terms.reduce((a, t) => mul(a, t));
      if (Math.abs(v.n) > 16 || v.d > 16) continue;
      return { form: 'three', x: terms[0], y: terms[1], z: terms[2], v };
    }
  }
  function genMulMixed() {
    for (;;) {
      const dx = pick([2, 3, 4, 5]), px = rnd(1, dx - 1); if (gcd(px, dx) !== 1) continue;
      const x = q((chance(.5) ? -1 : 1) * (rnd(1, 3) * dx + px), dx);
      let y;
      if (chance(.5)) { const dy = pick([2, 3, 4, 5]), py = rnd(1, dy - 1); if (gcd(py, dy) !== 1) continue; y = q((chance(.5) ? -1 : 1) * py, dy); }
      else { const dy = pick([2, 3, 4, 5]), py = rnd(1, dy - 1); if (gcd(py, dy) !== 1) continue; y = q((chance(.5) ? -1 : 1) * (rnd(1, 3) * dy + py), dy); }
      if (gcd(Math.abs(x.n * y.n), x.d * y.d) < 2) continue;
      const v = mul(x, y); if (Math.abs(v.n) > 16 || v.d > 16) continue;
      return { form: 'mixed', x, y, v };
    }
  }
  function mixedMulErr(it) {
    const part = t => { const ab = Math.abs(t.n); return { w: Math.floor(ab / t.d), f: q(ab % t.d, t.d), s: t.n < 0 ? -1 : 1 }; };
    const a = part(it.x), b = part(it.y);
    let e = add(q(a.w * b.w), mul(a.f, b.f));
    if (a.s * b.s < 0) e = neg(e);
    return e;
  }
  function checkMul(it, r) {
    const g = r.v;
    if (eq(g, it.v)) return { ok: true };
    if (it.form) {
      if (it.form === 'mixed') { const e = mixedMulErr(it); if (e != null && eq(g, e)) return { code: 'improper', cue: 'Make them improper first' }; }
      if (it.form === 'three') {
        const pairs = [mul(it.x, it.y), mul(it.x, it.z), mul(it.y, it.z)];
        if (pairs.some(p => eq(g, p))) return { code: 'twoterms', cue: 'Three factors, not two' };
      }
      if (eq(g, neg(it.v))) return { code: 'sign', cue: 'Count the negatives' };
      const sum = it.form === 'three' ? add(add(it.x, it.y), it.z) : add(it.x, it.y);
      if (eq(g, sum)) return { code: 'added', cue: 'Multiply, don’t add' };
      return { code: 'other', cue: 'Cancel first, then multiply' };
    }
    const { x, y } = it;
    if (eq(g, neg(it.v))) return { code: 'sign', cue: val(it.v) > 0 ? 'Same signs: positive' : 'Different signs: negative' };
    if (eq(g, q(x.n * y.d, x.d * y.n)) || eq(g, neg(q(x.n * y.d, x.d * y.n)))) return { code: 'cross', cue: 'Top × top, bottom × bottom' };
    if (eq(g, add(x, y)) || eq(g, q(x.n + y.n, x.d + y.d))) return { code: 'added', cue: 'Multiply, don’t add' };
    return { code: 'other', cue: 'Multiply across, then the sign' };
  }
  function genDiv(n, lv = 2) {
    if (lv === 1) return genDiv1();
    if (lv === 3) return genDiv3();
    return genDiv2();
  }
  function genDiv2() {
    for (;;) {
      const x = signedFrac(9), y = signedFrac(8), v = div(x, y);
      if (Math.abs(val(v)) > 6) continue;
      return { x, y, v };
    }
  }
  function genDiv1() {
    for (;;) {
      const x = signedFrac(5), y = signedFrac(5), v = div(x, y);
      if (x.n < 0 && y.n < 0) continue;
      if (Math.abs(val(v)) > 6) continue;
      return { x, y, v };
    }
  }
  function genDiv3() { const k = rnd(0, 2); return k === 0 ? genDivCancel() : k === 1 ? genDivMixed() : genDivTwo(); }
  function genDivCancel() {
    for (;;) {
      const g1 = pick([2, 3, 5, 7]), g2 = pick([2, 3, 5, 7]); if (g1 === g2) continue;
      const n1 = rnd(1, 4), d1 = rnd(1, 4), n2 = rnd(1, 4), d2 = rnd(1, 4);
      if (gcd(n1 * g1, d1 * g2) !== 1 || gcd(n2 * g1, d2 * g2) !== 1) continue;
      if (Math.max(n1 * g1, d1 * g2) < 10 || Math.max(n2 * g1, d2 * g2) < 10) continue;
      if (gcd(n1 * d2, d1 * n2) !== 1 || n1 * d2 === d1 * n2) continue;
      const x = q((chance(.5) ? -1 : 1) * n1 * g1, d1 * g2), y = q((chance(.5) ? -1 : 1) * n2 * g1, d2 * g2);
      if (x.d === 1 || y.d === 1) continue;
      const v = div(x, y); if (Math.abs(v.n) > 16 || v.d > 16) continue;
      return { form: 'cancel', x, y, v, fx: [[n1, g1], [d1, g2]], fy: [[n2, g1], [d2, g2]] };
    }
  }
  function genDivMixed() {
    for (;;) {
      const mk = mixed => { const d = pick([2, 3, 4, 5]), p = rnd(1, d - 1); if (gcd(p, d) !== 1) return null; const s = chance(.5) ? -1 : 1; return mixed ? q(s * (rnd(1, 3) * d + p), d) : q(s * p, d); };
      const mixedFirst = chance(.5);
      const m = mk(true), f = mk(false); if (!m || !f) continue;
      const x = mixedFirst ? m : f, y = mixedFirst ? f : m;
      if (gcd(Math.abs(x.n * y.d), Math.abs(x.d * y.n)) < 2) continue;
      const v = div(x, y); if (Math.abs(v.n) > 16 || v.d > 16 || Math.abs(val(v)) === 1) continue;
      return { form: 'mixed', x, y, v };
    }
  }
  function genDivTwo() {
    for (;;) {
      const terms = []; let ok = true;
      for (let i = 0; i < 3; i++) { const d = rnd(2, 6), nn = nz(-(d - 1), d - 1); if (gcd(Math.abs(nn), d) !== 1) { ok = false; break; } terms.push(q(nn, d)); }
      if (!ok) continue;
      const v = mul(div(terms[0], terms[1]), terms[2]);
      if (Math.abs(val(v)) > 6 || Math.abs(v.n) > 16 || v.d > 16) continue;
      return { form: 'two', x: terms[0], y: terms[1], z: terms[2], v };
    }
  }
  function mixedDivErr(it) {
    const ab = Math.abs(it.y.n), w = Math.floor(ab / it.y.d), p = ab % it.y.d;
    if (p === 0) return null;
    return mul(it.x, q((it.y.n < 0 ? -1 : 1) * (w * p + it.y.d), p));
  }
  function checkDiv(it, r) {
    const g = r.v;
    if (eq(g, it.v)) return { ok: true };
    if (it.form) {
      if (it.form === 'two' && eq(g, div(it.x, mul(it.y, it.z)))) return { code: 'ltr', cue: 'Left to right' };
      const noflip = it.form === 'two' ? mul(mul(it.x, it.y), it.z) : mul(it.x, it.y);
      if (eq(g, noflip) || eq(g, neg(noflip))) return { code: 'noflip', cue: 'Flip the second, then multiply' };
      const flipfirst = it.form === 'two' ? mul(mul(div(1, it.x), it.y), it.z) : mul(div(1, it.x), it.y);
      if (eq(g, flipfirst) || eq(g, neg(flipfirst))) return { code: 'flipfirst', cue: 'Flip the second one, not the first' };
      if (it.form === 'mixed' && Math.abs(it.y.n) > it.y.d) { const e = mixedDivErr(it); if (e != null && eq(g, e)) return { code: 'partflip', cue: 'Make it improper, then flip' }; }
      if (eq(g, neg(it.v))) return { code: 'sign', cue: 'Count the negatives' };
      return { code: 'other', cue: 'Multiply by the reciprocal' };
    }
    const { x, y } = it;
    if (eq(g, neg(it.v))) return { code: 'sign', cue: val(it.v) > 0 ? 'Same signs: positive' : 'Different signs: negative' };
    if (eq(g, mul(x, y)) || eq(g, neg(mul(x, y)))) return { code: 'noflip', cue: 'Flip the second, then multiply' };
    if (eq(g, mul(div(1, x), y)) || eq(g, neg(mul(div(1, x), y)))) return { code: 'flipfirst', cue: 'Flip the second one, not the first' };
    return { code: 'other', cue: 'Multiply by the reciprocal' };
  }

  /* RN4 bigger or smaller? n ÷ f or n × f */
  function genBig(n, lv = 2) {
    if (lv === 1) return genBig1();
    if (lv === 3) return genBig3();
    return genBig2();
  }
  function genBig2() {
    for (;;) {
      const n = rnd(2, 12), op = pick(['÷', '÷', '×']), small = chance(.65);
      const d = rnd(2, 6), p = small ? rnd(1, d - 1) : rnd(d + 1, 2 * d); if (gcd(p, d) !== 1) continue;
      const f = q(p, d), v = op === '÷' ? div(n, f) : mul(n, f);
      return { n, op, f, v, ans: val(v) > n ? 'bigger' : 'smaller' };
    }
  }
  function genBig1() {
    const n = rnd(2, 12), op = chance(.5) ? '÷' : '×';
    const f = chance(.5) ? q(1, rnd(2, 6)) : q(rnd(2, 5));
    const v = op === '÷' ? div(n, f) : mul(n, f);
    return { n, op, f, v, ans: val(v) > n ? 'bigger' : 'smaller' };
  }
  const BIGSET = [q(1, 2), q(1, 3), q(2, 3), q(1, 4), q(3, 4), q(3, 2), q(4, 3), q(5, 4)];
  function genBig3() {
    for (;;) {
      const n = pick([12, 24, 36]);
      const f = pick(BIGSET); let g = pick(BIGSET); if (eq(f, g)) continue;
      const op1 = pick(['÷', '×']), op2 = pick(['÷', '×']);
      const v1 = op1 === '÷' ? div(n, f) : mul(n, f);
      const v = op2 === '÷' ? div(v1, g) : mul(v1, g);
      if (v.d !== 1) continue;
      const vv = val(v);
      if (vv === n || vv > 100 || vv <= 0) continue;
      return { n, op: op1, f, v, ans: vv > n ? 'bigger' : 'smaller', form: 'two', op2, g };
    }
  }
  function checkBig(it, r) {
    if (r.v === it.ans) return { ok: true };
    if (it.form) return { code: 'other', cue: 'Work left to right, then compare' };
    const lt1 = val(it.f) < 1;
    return { code: 'pick', cue: it.op === '÷' ? (lt1 ? '÷ by less than 1: more fit' : '÷ by more than 1: fewer fit') : (lt1 ? '× by less than 1: a part' : '× by more than 1: more') };
  }

  /* RN5 order of operations: pick the first step */
  // Tokens: {t:'n', v}, {t:'op', o}, {t:'('}, {t:')'}, {t:'^'} (squared).
  const N = v => ({ t: 'n', v: of(v) }), O = o => ({ t: 'op', o }), LP = { t: '(' }, RP = { t: ')' }, SQ = { t: '^' };
  function operand() { return chance(.75) ? q(nz(-9, 9)) : pick([q(1, 2), q(-1, 2), q(3, 2), q(1, 4), q(-3, 4)]); }
  const TEMPL = [
    () => [N(operand()), O('+'), N(operand()), O('×'), N(operand())],
    () => [LP, N(operand()), O('+'), N(operand()), RP, O('×'), N(operand())],
    () => [N(operand()), O('−'), N(operand()), O('÷'), N(q(pick([2, -2, 4])))],
    () => [N(operand()), O('÷'), N(q(pick([2, -2, 3]))), O('×'), N(operand())],
    () => [N(operand()), O('−'), N(operand()), O('+'), N(operand())],
    () => [N(operand()), O('×'), LP, N(operand()), O('−'), N(operand()), RP],
    () => [N(operand()), O('+'), N(q(nz(-5, 5))), SQ],
    () => [N(operand()), O('×'), N(q(nz(-4, 4))), SQ, O('−'), N(operand())],
    () => [N(operand()), O('+'), N(operand()), O('×'), N(operand()), O('−'), N(operand())],
    () => [N(operand()), O('×'), N(operand()), O('−'), N(operand()), O('÷'), N(q(pick([2, -2])))]
  ];
  const RANK = { '^': 3, '×': 2, '÷': 2, '+': 1, '−': 1 };
  function firstOp(ts) {
    let s = 0, e = ts.length - 1;
    for (let i = 0; i < ts.length; i++) if (ts[i].t === '(') { let j = i + 1; while (ts[j].t !== ')' && ts[j].t !== '(') j++; if (ts[j].t === ')') { s = i + 1; e = j - 1; break; } }
    let best = -1, br = 0;
    for (let i = s; i <= e; i++) { const t = ts[i]; const r = t.t === '^' ? 3 : t.t === 'op' ? RANK[t.o] : 0; if (r > br) { br = r; best = i; } }
    return best;
  }
  function apply(ts, i) {
    const t = ts[i]; let out;
    if (t.t === '^') { const v = ts[i - 1].v; out = ts.slice(0, i - 1).concat([N(mul(v, v))], ts.slice(i + 1)); }
    else {
      const a = ts[i - 1].v, b = ts[i + 1].v, v = t.o === '+' ? add(a, b) : t.o === '−' ? sub(a, b) : t.o === '×' ? mul(a, b) : div(a, b);
      out = ts.slice(0, i - 1).concat([N(v)], ts.slice(i + 2));
    }
    // drop brackets around a single number
    for (let k = 0; k + 2 < out.length; k++) if (out[k].t === '(' && out[k + 1].t === 'n' && out[k + 2].t === ')') { out.splice(k, 3, out[k + 1]); }
    return out;
  }
  const W = () => q(nz(-9, 9));
  const TEMPL1 = [
    () => [N(W()), O('+'), N(W()), O('×'), N(W())],
    () => { for (;;) { const a = W(), b = W(), c = W(); if (c.n !== 0 && b.n % c.n === 0) return [N(a), O('−'), N(b), O('÷'), N(c)]; } },
    () => [LP, N(W()), O('+'), N(W()), RP, O('×'), N(W())],
    () => [N(W()), O('−'), N(W()), O('+'), N(W())],
    () => { for (;;) { const a = W(), b = W(), c = W(); if (b.n !== 0 && a.n % b.n === 0) return [N(a), O('÷'), N(b), O('×'), N(c)]; } }
  ];
  function sim(ts, maxAbs) {
    const steps = [ts]; let cur = ts;
    while (cur.length > 1) {
      const k = firstOp(cur); if (k < 0) return null;
      const tok = cur[k], nx = apply(cur, k);
      if (tok.t === 'op' && tok.o === '÷' && nx[k - 1].v.d !== 1) return null;
      for (const t of nx) if (t.t === 'n' && (!isFinite(val(t.v)) || Math.abs(val(t.v)) > maxAbs)) return null;
      steps.push(nx); cur = nx;
    }
    return { steps, v: cur[0].v };
  }
  const optsOf = ts => { const a = []; ts.forEach((t, i) => { if (t.t === 'op' || t.t === '^') a.push(i); }); return a; };
  function genOrder1() {
    for (;;) {
      const ts = pick(TEMPL1)(), opts = optsOf(ts);
      if (opts.length < 2) continue;
      const r = sim(ts, 50); if (!r || r.v.d !== 1) continue;
      return { ts, opts, ans: String(firstOp(ts)), steps: r.steps, v: r.v };
    }
  }
  function longOps() {
    const arr = [];
    for (let i = 0; i < 4; i++) arr.push(q(nz(-6, 6)));
    return arr;
  }
  const LONG = [
    () => { const [a, b, c, d] = longOps(); return [N(a), O('−'), LP, N(b), O('+'), N(c), RP, SQ, O('÷'), N(d)]; },
    () => { const [a, b, c, d] = longOps(); return [N(a), O('×'), LP, N(b), O('−'), N(c), RP, O('+'), N(d), SQ]; },
    () => { const [a, b, c, d] = longOps(); return [N(a), O('+'), N(b), SQ, O('×'), LP, N(c), O('−'), N(d), RP]; },
    () => { const [a, b, c, d] = longOps(); return [LP, N(a), O('−'), N(b), RP, O('÷'), N(c), O('+'), N(d), SQ]; },
    () => { const [a, b, c, d] = longOps(); return [N(a), O('−'), N(b), O('×'), LP, N(c), O('+'), N(d), RP, SQ]; },
    () => { const [a, b, c, d] = longOps(); return [N(a), O('÷'), LP, N(b), O('−'), N(c), RP, O('×'), N(d), SQ]; }
  ];
  function bracketsOk(ts) {
    for (let i = 0; i < ts.length; i++) if (ts[i].t === '(') {
      let j = i + 1; while (ts[j].t !== ')') j++;
      let v = ts[i + 1].v;
      for (let k = i + 2; k < j; k += 2) v = ts[k].o === '+' ? add(v, ts[k + 1].v) : ts[k].o === '−' ? sub(v, ts[k + 1].v) : ts[k].o === '×' ? mul(v, ts[k + 1].v) : div(v, ts[k + 1].v);
      if (val(v) === 0) return false;
    }
    return true;
  }
  function genOrder3() {
    for (;;) {
      const ts = pick(LONG)(); if (!bracketsOk(ts)) continue;
      const opts = []; ts.forEach((t, i) => { if (t.t === 'op' || t.t === '^') opts.push(i); });
      const r = sim(ts, 144); if (!r) continue;
      if (r.steps.some(st => st.some(t => t.t === 'n' && t.v.d !== 1))) continue;
      return { form: 'long', ts, opts, ans: String(firstOp(ts)), steps: r.steps, v: r.v };
    }
  }
  function genOrder(n, lv = 2) {
    if (lv === 1) return genOrder1();
    if (lv === 3) return genOrder3();
    return genOrder2();
  }
  function genOrder2() {
    for (;;) {
      const ts = pick(TEMPL)();
      if (ts.some((t, i) => t.t === 'op' && t.o === '÷' && val(ts[i + 1].v) === 0)) continue;
      const opts = [];
      ts.forEach((t, i) => { if (t.t === 'op' || t.t === '^') opts.push(i); });
      if (opts.length < 2) continue;
      const steps = [ts]; let cur = ts, ok = true;
      while (cur.length > 1) { const k = firstOp(cur); if (k < 0) { ok = false; break; } const nx = apply(cur, k); if (nx.some(t => t.t === 'n' && !isFinite(val(t.v)))) { ok = false; break; } steps.push(nx); cur = nx; }
      if (!ok || Math.abs(val(cur[0].v)) > 200 || cur[0].v.d > 16) continue;
      return { ts, opts, ans: String(firstOp(ts)), steps, v: cur[0].v };
    }
  }
  function checkOrder(it, r) {
    if (r.v === it.ans) return { ok: true };
    const right = it.ts[+it.ans], picked = it.ts[+r.v];
    const inBr = it.ts.slice(0, +it.ans).filter(t => t.t === '(').length > it.ts.slice(0, +it.ans).filter(t => t.t === ')').length;
    if (inBr) return { code: 'brackets', cue: 'Brackets first' };
    if (right.t === '^') return { code: 'exp', cue: 'Exponent before × ÷ + −' };
    const rr = RANK[right.o], rp = picked.t === '^' ? 3 : RANK[picked.o];
    if (rr > rp) return { code: 'rank', cue: '× and ÷ before + and −' };
    return { code: 'ltr', cue: 'Same level: left to right' };
  }

  return { terminates, decStr, mixedParts, calcTerms, genCmp, checkCmp, genAddF, checkAddF, genSigns, checkSigns, genMul, checkMul, genDiv, checkDiv, genBig, checkBig, genOrder, checkOrder, firstOp, apply };
})();
/* ===================== MODEL END ===================== */

