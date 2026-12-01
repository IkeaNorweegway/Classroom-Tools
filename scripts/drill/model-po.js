/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { q, eq, rnd, pick, nz, chance, shuffle } = Q;
  // A polynomial is an array of coefficients [c0, c1, c2, c3]. A written expression is a list of terms {c, e}.
  const Z = () => [0, 0, 0, 0];
  const fromTerms = ts => ts.reduce((p, t) => { p[t.e] += t.c; return p; }, Z());
  const addP = (a, b) => a.map((v, i) => v + b[i]);
  const subP = (a, b) => a.map((v, i) => v - b[i]);
  const mulP = (a, b) => { const o = Z(); for (let i = 0; i < 4; i++) for (let j = 0; i + j < 4; j++) o[i + j] += a[i] * b[j]; return o; };
  const sameP = (a, r) => [0, 1, 2, 3].every(i => eq(r['c' + i] || q(0), a[i]));
  const toResp = p => ({ c0: q(p[0]), c1: q(p[1]), c2: q(p[2]), c3: q(p[3]) });
  const degree = ts => Math.max(...ts.map(t => t.e));
  // n distinct exponents from 0..maxE, coefficients nz in [-k, k]
  function terms(n, maxE, k, mustTop) {
    const es = shuffle([0, 1, 2, 3].slice(0, maxE + 1)).slice(0, n);
    if (mustTop && !es.includes(maxE)) es[0] = maxE;
    return es.sort((a, b) => b - a).map(e => ({ c: nz(-k, k), e }));
  }
  const absSum = ts => ts.reduce((p, t) => { p[t.e] += Math.abs(t.c); return p; }, Z());
  const pTerms = p => [3, 2, 1, 0].filter(e => p[e]).map(e => ({ c: p[e], e }));
  const nstr = n => (n < 0 ? '−' : '') + Math.abs(n);

  /* PO1 parts: degree, number of terms, constant, leading coefficient, a coefficient */
  function genParts(n, lv = 2) {
    if (lv === 1) return genParts1();
    if (lv === 3) return genParts3();
    const D = rnd(1, 3), cnt = rnd(Math.min(2, D + 1), Math.min(4, D + 1));
    let ts = terms(cnt, D, 9, true);
    const kind = pick(['degree', 'degree', 'terms', 'constant', 'lead', 'lead', 'coef']);
    if (kind === 'constant' && !ts.some(t => t.e === 0)) ts[ts.length - 1] = { c: nz(-9, 9), e: 0 };
    if (chance(.4) && ts.length > 1) { const s = ts.slice(1).concat(ts[0]); ts = s; }   // highest term not written first
    const it = { ts, kind };
    if (kind === 'coef') { const withX = ts.filter(t => t.e > 0); it.k = pick(withX).e; }
    return it;
  }
  function genParts1() {
    const D = rnd(1, 2), n = rnd(2, Math.min(3, D + 1));
    const ts = terms(n, D, 9, true);
    const kind = pick(['degree', 'degree', 'terms', 'constant', 'lead', 'lead', 'coef']);
    if (kind === 'constant' && !ts.some(t => t.e === 0)) ts[ts.length - 1] = { c: nz(-9, 9), e: 0 };
    const it = { ts, kind };
    if (kind === 'coef') { const withX = ts.filter(t => t.e > 0); it.k = pick(withX).e; }
    return it;
  }
  const kindOfForm = { udegree: 'degree', uterms: 'terms', uconst: 'constant', ulead: 'lead' };
  function genParts3() {
    const form = pick(['udegree', 'uterms', 'uconst', 'ulead']), kind = kindOfForm[form], cancel = chance(.5);
    for (;;) {
      const n = rnd(4, 6);
      let ts;
      if (form === 'udegree') {
        if (cancel) {
          const c = nz(-9, 9);
          ts = [{ c, e: 2 }, { c: -c, e: 2 }];
          for (let i = 2; i < n; i++) ts.push({ c: nz(-9, 9), e: rnd(0, 1) });
        } else {
          const c1 = nz(-9, 9); let c2; do { c2 = nz(-9, 9); } while (c2 === -c1);
          ts = [{ c: c1, e: 2 }, { c: c2, e: 2 }];
          for (let i = 2; i < n; i++) ts.push({ c: nz(-9, 9), e: rnd(0, 1) });
        }
        ts = shuffle(ts);
        const p = fromTerms(ts);
        if (!p.some(v => v)) continue;
        if (cancel ? p[2] !== 0 || p[1] === 0 : p[2] === 0) continue;
        return { ts, kind, form, p };
      }
      if (form === 'uterms') {
        let ce = null;
        if (cancel) {
          ce = pick([0, 1]);
          const c = nz(-9, 9);
          ts = [{ c, e: ce }, { c: -c, e: ce }];
          for (let i = 2; i < n; i++) ts.push({ c: nz(-9, 9), e: ce === 1 ? pick([0, 2]) : pick([1, 2]) });
        } else {
          ts = [];
          for (let i = 0; i < n; i++) ts.push({ c: nz(-9, 9), e: rnd(0, 2) });
        }
        ts = shuffle(ts);
        const p = fromTerms(ts), cnt = p.filter(v => v).length;
        if (cnt < 1 || cnt > 3 || !p.some(v => v)) continue;
        if (cancel ? p[ce] !== 0 : p[0] === 0 || p[1] === 0) continue;
        return { ts, kind, form, p };
      }
      if (form === 'uconst') {
        const c1 = nz(-9, 9); let c2; do { c2 = nz(-9, 9); } while (c2 === c1 || c1 + c2 === 0);
        ts = [{ c: c1, e: 0 }, { c: c2, e: 0 }];
        for (let i = 2; i < n; i++) ts.push({ c: nz(-9, 9), e: pick([1, 2]) });
        ts = shuffle(ts);
        const p = fromTerms(ts);
        if (p[0] === 0 || !p.some(v => v)) continue;
        return { ts, kind, form, p };
      }
      if (cancel) {
        const c = nz(-9, 9);
        ts = [{ c, e: 2 }, { c: -c, e: 2 }];
        const d1 = nz(-9, 9); let d2; do { d2 = nz(-9, 9); } while (d1 + d2 === 0);
        ts.push({ c: d1, e: 1 }, { c: d2, e: 1 });
        for (let i = 4; i < n; i++) ts.push({ c: nz(-9, 9), e: 0 });
      } else {
        const c1 = nz(-9, 9); let c2; do { c2 = nz(-9, 9); } while (c2 === -c1);
        ts = [{ c: c1, e: 2 }, { c: c2, e: 2 }];
        for (let i = 2; i < n; i++) ts.push({ c: nz(-9, 9), e: rnd(0, 1) });
      }
      ts = shuffle(ts);
      const p = fromTerms(ts);
      if (!p.some(v => v)) continue;
      if (cancel ? p[2] !== 0 || p[1] === 0 : p[2] === 0) continue;
      return { ts, kind, form, p };
    }
  }
  function partsAnswer(it) {
    const ts = it.p ? pTerms(it.p) : it.ts, top = ts.reduce((a, t) => t.e > a.e ? t : a);
    return { degree: top.e, terms: ts.length, constant: (ts.find(t => t.e === 0) || { c: 0 }).c, lead: top.c, coef: it.k ? ts.find(t => t.e === it.k).c : null }[it.kind];
  }
  function checkParts3(it, r) {
    const want = partsAnswer(it), v = r.n, p = it.p;
    if (eq(v, want)) return { ok: true };
    if (it.form === 'udegree') {
      if (p[2] === 0 && eq(v, 2)) return { code: 'cancel', cue: 'Simplify first: x² cancels' };
      if (eq(v, p.filter(x => x).length)) return { code: 'count', cue: 'Degree is an exponent, not a count' };
      return { code: 'other', cue: 'Simplify, then the highest exponent' };
    }
    if (it.form === 'uterms') {
      if (eq(v, it.ts.length)) return { code: 'written', cue: 'Collect like terms first' };
      if ((p[0] === 0 || p[1] === 0) && eq(v, want + 1)) return { code: 'pair', cue: 'A pair that cancels is gone' };
      return { code: 'other', cue: 'Simplify, then count' };
    }
    if (it.form === 'uconst') {
      const cs = it.ts.filter(t => t.e === 0);
      if (eq(v, cs[0].c) || eq(v, cs[1].c)) return { code: 'one', cue: 'Add both constants' };
      if (eq(v, -want)) return { code: 'sign', cue: 'Keep its sign' };
      return { code: 'other', cue: 'Collect the numbers' };
    }
    const xs = it.ts.filter(t => t.e === 2);
    if (xs.length > 1 && eq(v, xs[0].c)) return { code: 'onex', cue: 'Collect the like terms first' };
    if (eq(v, it.ts[0].c)) return { code: 'first', cue: 'Leading = highest degree term' };
    if (eq(v, -want)) return { code: 'sign', cue: 'Keep its sign' };
    return { code: 'other', cue: 'Simplify, then the highest degree' };
  }
  function checkParts(it, r) {
    if (it.form) return checkParts3(it, r);
    const want = partsAnswer(it), v = r.n, ts = it.ts, top = ts.reduce((a, t) => t.e > a.e ? t : a);
    if (eq(v, want)) return { ok: true };
    if (it.kind === 'degree') {
      if (ts[0].e !== top.e && eq(v, ts[0].e)) return { code: 'first', cue: 'Highest exponent, not the first' };
      if (eq(v, top.c)) return { code: 'coef', cue: 'Degree is the exponent' };
      if (eq(v, ts.length)) return { code: 'count', cue: 'Degree is an exponent, not a count' };
      return { code: 'other', cue: 'Find the highest exponent' };
    }
    if (it.kind === 'terms') {
      if (eq(v, top.e)) return { code: 'degree', cue: 'Count terms, not the exponent' };
      return { code: 'other', cue: 'Count the pieces between + and −' };
    }
    if (it.kind === 'constant') {
      if (eq(v, -want)) return { code: 'sign', cue: 'Keep its sign' };
      return { code: 'other', cue: 'The term with no x' };
    }
    if (it.kind === 'lead') {
      if (ts[0].e !== top.e && eq(v, ts[0].c)) return { code: 'first', cue: 'Leading = highest degree term' };
      if (eq(v, -want)) return { code: 'sign', cue: 'Keep its sign' };
      if (eq(v, top.e)) return { code: 'degree', cue: 'That is the degree. Coefficient?' };
      return { code: 'other', cue: 'Number on the highest degree term' };
    }
    if (eq(v, -want)) return { code: 'sign', cue: 'Keep its sign' };
    if (eq(v, it.k)) return { code: 'exp', cue: 'The number in front, not the exponent' };
    return { code: 'other', cue: 'The number in front of that x' };
  }

  /* PO2 like terms (one expression) and PO3 add (two brackets). Degree 2 at most; small numbers for tiles. */
  function genLike(n, lv = 2) {
    if (lv === 1) return genLike1();
    if (lv === 3) return genLike3();
    for (;;) {
      const n = rnd(4, 6), ts = [];
      for (let i = 0; i < n; i++) ts.push({ c: nz(-4, 4), e: pick([0, 1, 2]) });
      const es = new Set(ts.map(t => t.e)); if (es.size < 2) continue;
      if (![0, 1, 2].some(e => ts.filter(t => t.e === e).length > 1)) continue;   // needs at least one pair to collect
      const p = fromTerms(ts); if (p.every(v => v === 0)) continue;
      return { groups: [ts], p };
    }
  }
  function genLike1() {
    for (;;) {
      const pair = pick([[0, 1], [1, 2]]), n = rnd(3, 4), ts = [];
      for (let i = 0; i < n; i++) ts.push({ c: rnd(1, 5), e: pick(pair) });
      if (new Set(ts.map(t => t.e)).size !== 2) continue;
      if (ts.reduce((s, t) => s + t.c, 0) > 18) continue;
      return { groups: [ts], p: fromTerms(ts) };
    }
  }
  function genLike3() {
    const form = pick(['tiles', 'xy', 'miss']);
    if (form === 'tiles') {
      for (;;) {
        const n = rnd(4, 6), ts = [];
        [2, 1, 0].forEach(e => ts.push({ c: nz(-4, 4), e }));
        for (let i = 3; i < n; i++) ts.push({ c: nz(-4, 4), e: pick([0, 1, 2]) });
        if (![0, 1, 2].every(e => ts.some(t => t.e === e))) continue;
        if (![0, 1, 2].some(e => ts.some(t => t.e === e && t.c > 0) && ts.some(t => t.e === e && t.c < 0))) continue;
        const tiles = ts.reduce((s, t) => s + Math.abs(t.c), 0);
        if (tiles < 8 || tiles > 18) continue;
        const p = fromTerms(ts); if (!p.some(v => v)) continue;
        return { form, groups: [ts], p };
      }
    }
    if (form === 'xy') {
      for (;;) {
        const n = rnd(5, 6), vs = shuffle(['x', 'x', 'y', 'y'].concat(n === 6 ? ['', ''] : ['']));
        const ts = vs.map(v => ({ c: nz(-9, 9), v }));
        const sum = v => ts.filter(t => t.v === v).reduce((s, t) => s + t.c, 0);
        const a = sum('x'), b = sum('y'), k = sum('');
        if (!a || !b || !k) continue;
        return { form, ts, a, b, k, p: [k, a, b] };
      }
    }
    for (;;) {
      const hide = pick([1, 2]), c1 = nz(-9, 9), c2 = nz(-9, 9), others = rnd(2, 3);
      const ts = [{ c: c1, e: hide }, { c: c2, e: hide }];
      for (let i = 0; i < others; i++) ts.push({ c: nz(-9, 9), e: hide === 1 ? pick([0, 2]) : pick([0, 1]) });
      const sh = shuffle(ts), p = fromTerms(sh);
      if (!p.some(v => v) || !p[hide]) continue;
      const n = sh.filter(t => t.e === hide)[1].c;
      return { form, ts: sh, hide, n, p };
    }
  }
  function genAdd(n, lv = 2) {
    if (lv === 1) return genAdd1();
    if (lv === 3) return genAdd3();
    for (;;) {
      const a = terms(rnd(2, 3), 2, 4), b = terms(rnd(2, 3), 2, 4);
      const p = addP(fromTerms(a), fromTerms(b)); if (p.every(v => v === 0)) continue;
      return { groups: [a, b], p };
    }
  }
  function genAdd1() {
    const pair = shuffle([0, 1, 2]).slice(0, 2);
    const a = pair.map(e => ({ c: rnd(1, 4), e })), b = pair.map(e => ({ c: rnd(1, 4), e }));
    return { groups: [a, b], p: addP(fromTerms(a), fromTerms(b)) };
  }
  function genAdd3() {
    const form = pick(['mult', 'peri', 'miss']);
    if (form === 'mult') {
      for (;;) {
        const k = rnd(2, 5), m = rnd(1, 4);
        if (k === m) continue;
        const a = terms(rnd(2, 3), 2, 6), b = terms(rnd(2, 3), 2, 6);
        const p = addP(fromTerms(a).map(v => v * k), fromTerms(b).map(v => v * m));
        if (!p.some(v => v)) continue;
        return { form, k, m, groups: [a, b], p };
      }
    }
    if (form === 'peri') {
      for (;;) {
        const shape = pick(['rect', 'tri']), sides = shape === 'rect' ? 2 : 3, x2 = chance(.25), groups = [];
        for (let i = 0; i < sides; i++) groups.push([{ c: rnd(1, 6), e: x2 && i === 0 ? 2 : 1 }, { c: nz(-5, 9), e: 0 }]);
        let p = Z();
        groups.forEach(g => { const f = shape === 'rect' ? 2 : 1; p = addP(p, fromTerms(g).map(v => v * f)); });
        if (!p.some(v => v)) continue;
        return { form, shape, groups, p };
      }
    }
    for (;;) {
      const A = terms(rnd(2, 3), 2, 6), P = terms(rnd(2, 3), 2, 6);
      const C = addP(fromTerms(A), fromTerms(P));
      if (!C.some(v => v)) continue;
      return { form, A, C: pTerms(C), first: chance(.5), p: fromTerms(P) };
    }
  }
  function checkXY(it, r) {
    const a = Q.val(r.a || q(0)), b = Q.val(r.b || q(0)), k = Q.val(r.k || q(0));
    if (a === it.a && b === it.b && k === it.k) return { ok: true };
    if ((a === it.a + it.b && b === 0 && k === it.k) || (a === 0 && b === it.a + it.b && k === it.k)) return { code: 'together', cue: 'x and y are not alike' };
    const sum = v => it.ts.filter(t => t.v === v).reduce((s, t) => s + Math.abs(t.c), 0);
    if (a === sum('x') && b === sum('y') && k === sum('')) return { code: 'abs', cue: 'Keep each sign' };
    if ((a === it.a && b === -it.b && k === it.k) || (a === -it.a && b === it.b && k === it.k)) return { code: 'sign', cue: 'Check each sign' };
    return { code: 'other', cue: 'Same letter, then add' };
  }
  function checkMiss(it, r) {
    const v = Q.val(r.n || q(0));
    if (v === it.n) return { ok: true };
    const vis = it.ts.filter(t => t.e === it.hide)[0].c, res = it.p[it.hide];
    if (v === res) return { code: 'result', cue: 'Take away the terms you can see' };
    if (v === res + vis) return { code: 'addvis', cue: 'Take away the terms you can see' };
    if (v === -it.n) return { code: 'sign', cue: 'Check the sign' };
    const o = it.hide === 1 ? 2 : 1;
    if (v === it.p[o] - vis) return { code: 'otherpow', cue: 'Use the same power of x' };
    return { code: 'other', cue: 'Match the same power on both sides' };
  }
  function checkAdd3(it, r) {
    if (sameP(it.p, r)) return { ok: true };
    const g = [0, 1, 2, 3].map(i => Q.val(r['c' + i] || q(0)));
    const arrs = it.groups.map(fromTerms);
    if (it.form === 'mult') {
      if (sameP(addP(arrs[0], arrs[1]), r)) return { code: 'add', cue: 'Multiply each bracket first' };
      const fo = Z();
      it.groups.forEach((ts, gi) => ts.forEach((t, i) => { fo[t.e] += i === 0 ? t.c * (gi ? it.m : it.k) : t.c; }));
      if (sameP(fo, r)) return { code: 'firstonly', cue: 'Multiply every term inside' };
      if (sameP(addP(arrs[0].map(v => v * it.k), arrs[1]), r)) return { code: 'second', cue: 'Multiply the second bracket too' };
      if ([0, 1, 2, 3].every(i => Math.abs(g[i]) === Math.abs(it.p[i]))) return { code: 'sign', cue: 'Check each sign' };
      return { code: 'other', cue: 'Multiply, then collect' };
    }
    const two = shape => {
      if (shape === 'rect') {
        const a = arrs[0], b = arrs[1];
        if (sameP(addP(a, b), r)) return 'Four sides: two of each';
        if (sameP(addP(a.map(v => v * 2), b), r) || sameP(addP(a, b.map(v => v * 2)), r)) return 'Four sides: two of each';
      } else {
        const pairs = [[0, 1], [0, 2], [1, 2]];
        if (pairs.some(([i, j]) => sameP(addP(arrs[i], arrs[j]), r))) return 'Add all three sides';
      }
      return null;
    };
    const cue = two(it.shape);
    if (cue) return { code: 'sides', cue };
    return { code: 'other', cue: 'Add every side' };
  }
  function checkAddMiss(it, r) {
    if (sameP(it.p, r)) return { ok: true };
    const a = fromTerms(it.A), c = fromTerms(it.C);
    if (sameP(addP(c, a), r)) return { code: 'add', cue: 'Subtract to find the missing one' };
    if (sameP(subP(a, c), r)) return { code: 'reversed', cue: 'Start from the total' };
    const fo = c.slice(); it.A.forEach((t, i) => { fo[t.e] += i === 0 ? -t.c : t.c; });
    if (sameP(fo, r)) return { code: 'firstonly', cue: 'Subtract every term' };
    return { code: 'other', cue: 'Total minus the part you know' };
  }
  function checkCollect(it, r) {
    if (it.form === 'xy') return checkXY(it, r);
    if (it.form === 'miss' && it.ts) return checkMiss(it, r);
    if (it.form === 'mult' || it.form === 'peri') return checkAdd3(it, r);
    if (it.form === 'miss') return checkAddMiss(it, r);
    if (sameP(it.p, r)) return { ok: true };
    const g = [0, 1, 2].map(i => Q.val(r['c' + i] || q(0))), p = it.p;
    const ab = absSum(it.groups.flat());
    if ([0, 1, 2].every(i => g[i] === p[i] || g[i] === ab[i])) return { code: 'sign', cue: 'Red tiles are negative' };
    if ((p[1] !== 0 && g[2] === p[2] + p[1]) || (p[0] !== 0 && g[1] === p[1] + p[0]) || (p[1] + p[0] !== 0 && g[2] === p[2] + p[1] + p[0])) return { code: 'unlike', cue: 'Only the same shape combines' };
    if ([0, 1, 2].every(i => Math.abs(g[i]) === Math.abs(p[i]))) return { code: 'sign', cue: 'Check each sign' };
    return { code: 'other', cue: 'Group same shapes, cancel pairs' };
  }

  /* PO4 subtract: (A) − (B) */
  function genSub(n, lv = 2) {
    if (lv === 1) return genSub1();
    if (lv === 3) return genSub3();
    for (;;) {
      const a = terms(rnd(2, 3), 2, 4), b = terms(rnd(2, 3), 2, 4);
      if (b.length < 2) continue;
      const p = subP(fromTerms(a), fromTerms(b)); if (p.every(v => v === 0)) continue;
      return { groups: [a, b], p, sub: true };
    }
  }
  function genSub1() {
    for (;;) {
      const pair = shuffle([0, 1, 2]).slice(0, 2);
      const a = pair.map(e => ({ c: rnd(1, 4), e })), b = pair.map(e => ({ c: rnd(1, 4), e }));
      const p = subP(fromTerms(a), fromTerms(b));
      if (!p.some(v => v)) continue;
      return { groups: [a, b], p, sub: true };
    }
  }
  function genSub3() {
    const form = pick(['mult', 'three', 'miss']);
    if (form === 'mult') {
      for (;;) {
        const k = rnd(1, 4), m = rnd(2, 5);
        const A = terms(rnd(2, 3), 2, 6), B = terms(rnd(2, 3), 2, 6);
        if (!B.some(t => t.c < 0)) continue;
        const p = subP(fromTerms(A).map(v => v * k), fromTerms(B).map(v => v * m));
        if (!p.some(v => v)) continue;
        return { form, k, m, groups: [A, B], p };
      }
    }
    if (form === 'three') {
      for (;;) {
        const A = terms(2, 2, 6), B = terms(2, 2, 6), C = terms(2, 2, 6);
        if (!(B.some(t => t.c < 0) || C.some(t => t.c < 0))) continue;
        const p = subP(subP(fromTerms(A), fromTerms(B)), fromTerms(C));
        if (!p.some(v => v)) continue;
        return { form, groups: [A, B, C], p };
      }
    }
    for (;;) {
      const A = terms(rnd(2, 3), 2, 6), P = terms(rnd(2, 3), 2, 6);
      if (!P.some(t => t.c < 0)) continue;
      const C = subP(fromTerms(A), fromTerms(P));
      if (!C.some(v => v)) continue;
      return { form, A, C: pTerms(C), p: fromTerms(P) };
    }
  }
  function checkSub3(it, r) {
    if (sameP(it.p, r)) return { ok: true };
    const arrs = it.groups.map(fromTerms);
    if (it.form === 'mult') {
      const A = arrs[0].map(v => v * it.k), B = arrs[1].map(v => v * it.m);
      if (sameP(addP(A, B), r)) return { code: 'plus', cue: 'The minus goes to every term' };
      const fo = A.slice();
      it.groups[1].forEach((t, i) => { fo[t.e] += (i === 0 ? -1 : 1) * it.m * t.c; });
      if (sameP(fo, r)) return { code: 'firstonly', cue: 'The minus goes to every term' };
      if (sameP(subP(A, arrs[1]), r)) return { code: 'unscaled', cue: 'Multiply the second bracket too' };
      if (sameP(subP(arrs[0], arrs[1]), r)) return { code: 'raw', cue: 'Multiply each bracket first' };
      return { code: 'other', cue: 'Flip the signs, then collect' };
    }
    const A = arrs[0], B = arrs[1], C = arrs[2];
    if (sameP(addP(subP(A, B), C), r)) return { code: 'both', cue: 'Both brackets change sign' };
    if (sameP(addP(addP(A, B), C), r)) return { code: 'plus', cue: 'The minus goes to every term' };
    const fo = A.slice();
    [[B, 1], [C, 2]].forEach(([arr, gi]) => it.groups[gi].forEach((t, i) => { fo[t.e] += (i === 0 ? -1 : 1) * t.c; }));
    if (sameP(fo, r)) return { code: 'firstonly', cue: 'The minus goes to every term' };
    return { code: 'other', cue: 'Flip the signs, then collect' };
  }
  function checkSubMiss(it, r) {
    if (sameP(it.p, r)) return { ok: true };
    const a = fromTerms(it.A), c = fromTerms(it.C);
    if (sameP(subP(c, a), r)) return { code: 'reversed', cue: 'First minus answer, not the reverse' };
    if (sameP(addP(a, c), r)) return { code: 'add', cue: 'Subtract to find the missing one' };
    return { code: 'other', cue: 'Take the result from the first' };
  }
  function checkSub(it, r) {
    if (it.form === 'mult' || it.form === 'three') return checkSub3(it, r);
    if (it.form === 'miss') return checkSubMiss(it, r);
    if (sameP(it.p, r)) return { ok: true };
    const A = fromTerms(it.groups[0]), B = it.groups[1];
    if (sameP(addP(A, fromTerms(B)), r)) return { code: 'added', cue: 'The minus flips every term' };
    const firstOnly = addP(A, fromTerms([{ c: -B[0].c, e: B[0].e }].concat(B.slice(1))));
    if (sameP(firstOnly, r)) return { code: 'firstneg', cue: 'Flip every term, not just the first' };
    return { code: 'other', cue: 'Flip the second, then collect' };
  }

  /* PO5 monomial · polynomial */
  function genMono(n, lv = 2) {
    if (lv === 1) return genMono1();
    if (lv === 3) return genMono3();
    for (;;) {
      const m = { c: nz(-5, 5), e: pick([0, 1, 1]) };
      if (m.e === 0 && Math.abs(m.c) === 1) continue;
      const P = terms(rnd(2, 3), pick([1, 2, 2]), 6, true);
      const p = Z(); P.forEach(t => { p[t.e + m.e] += m.c * t.c; });
      return { m, P, p };
    }
  }
  function genMono1() {
    if (chance(.5)) {
      const m = { c: rnd(2, 6), e: 0 }, P = [{ c: rnd(1, 9), e: 1 }, { c: rnd(1, 9), e: 0 }];
      return { m, P, p: mulP(fromTerms([m]), fromTerms(P)) };
    }
    const m = { c: pick([1, 2, 3]), e: 1 }, P = [{ c: rnd(1, 5), e: 1 }, { c: rnd(1, 9), e: 0 }];
    return { m, P, p: mulP(fromTerms([m]), fromTerms(P)) };
  }
  function genMono3() {
    const form = pick(['tri', 'two', 'cut']);
    if (form === 'tri') {
      for (;;) {
        let mc; do { mc = nz(-5, 5); } while (mc === 1 || mc === -1);
        const m = { c: mc, e: 1 }, P = terms(3, 2, 6, true);
        if (!P.some(t => t.c < 0)) continue;
        const p = mulP(fromTerms([m]), fromTerms(P));
        if (!p.some(v => v)) continue;
        return { form, m, P, p };
      }
    }
    if (form === 'two') {
      for (;;) {
        const m1 = { c: rnd(2, 5), e: 1 };
        const m2 = chance(.5) ? { c: pick([-5, -4, -3, -2, 2, 3, 4, 5]), e: 0 } : { c: rnd(2, 5), e: 1 };
        const P1 = [{ c: nz(-6, 6), e: 1 }, { c: nz(-6, 6), e: 0 }], P2 = [{ c: nz(-6, 6), e: 1 }, { c: nz(-6, 6), e: 0 }];
        const a = mulP(fromTerms([m1]), fromTerms(P1)), b = mulP(fromTerms([m2]), fromTerms(P2));
        const op = pick(['+', '−']), p = op === '+' ? addP(a, b) : subP(a, b);
        if (!p.some(v => v)) continue;
        return { form, m: [m1, m2], P: [P1, P2], op, p };
      }
    }
    for (;;) {
      const W = [{ c: rnd(2, 5), e: 1 }, { c: rnd(2, 9), e: 0 }], H = [{ c: rnd(2, 5), e: 1 }];
      const w = [{ c: pick([1, 2]), e: 1 }], h = chance(.5) ? [{ c: rnd(2, 5), e: 0 }] : [{ c: 1, e: 1 }];
      const p = subP(mulP(fromTerms(W), fromTerms(H)), mulP(fromTerms(w), fromTerms(h)));
      if (h[0].e === 1 && W[0].c * H[0].c - w[0].c * h[0].c <= 0) continue;
      if (h[0].e === 0 && W[1].c * H[0].c - w[0].c * h[0].c <= 0) continue;
      if (!p.some(v => v)) continue;
      return { form, W, H, w, h, p };
    }
  }
  function checkMonoTwo(it, r) {
    if (sameP(it.p, r)) return { ok: true };
    const m1 = it.m[0], m2 = it.m[1], P1 = it.P[0], P2 = it.P[1];
    const a = mulP(fromTerms([m1]), fromTerms(P1)), b = mulP(fromTerms([m2]), fromTerms(P2));
    const f1 = Z(), f2 = Z();
    P1.forEach((t, i) => { f1[i === 0 ? t.e + m1.e : t.e] += i === 0 ? m1.c * t.c : t.c; });
    P2.forEach((t, i) => { f2[i === 0 ? t.e + m2.e : t.e] += i === 0 ? m2.c * t.c : t.c; });
    if (sameP(it.op === '+' ? addP(f1, f2) : subP(f1, f2), r)) return { code: 'firstonly', cue: 'Multiply every term inside' };
    if (it.op === '−' && sameP(addP(a, b), r)) return { code: 'plus', cue: 'The minus goes to every term' };
    if (it.op === '−') {
      const bf = Z(); P2.forEach((t, i) => { bf[t.e + m2.e] += (i === 0 ? -1 : 1) * m2.c * t.c; });
      if (sameP(addP(a, bf), r)) return { code: 'firstturn', cue: 'The minus goes to every term' };
    }
    const slow = Z();
    [[m1, P1, 1], [m2, P2, it.op === '+' ? 1 : -1]].forEach(([m, P, s]) => { const tmp = Z(); P.forEach(t => { tmp[Math.max(t.e, m.e)] += m.c * t.c; }); for (let e = 0; e < 4; e++) slow[e] += s * tmp[e]; });
    if (sameP(slow, r)) return { code: 'xx', cue: 'x · x = x², exponents add' };
    const g = [0, 1, 2, 3].map(i => Q.val(r['c' + i] || q(0)));
    if ([0, 1, 2, 3].every(i => Math.abs(g[i]) === Math.abs(it.p[i]))) return { code: 'sign', cue: 'Check signs: − · − = +' };
    return { code: 'other', cue: 'Multiply, then collect' };
  }
  function checkMonoCut(it, r) {
    if (sameP(it.p, r)) return { ok: true };
    const W = fromTerms(it.W), H = fromTerms(it.H), w = fromTerms(it.w), h = fromTerms(it.h);
    const WH = mulP(W, H), wh = mulP(w, h);
    if (sameP(WH, r)) return { code: 'whole', cue: 'Take away the cut corner' };
    if (sameP(addP(WH, wh), r)) return { code: 'added', cue: 'Cut out: subtract' };
    const fo = Z(); fo[0] = W[0]; fo[2] = W[1] * H[1];
    if (sameP(subP(fo, wh), r)) return { code: 'firstonly', cue: 'Multiply every term inside' };
    return { code: 'other', cue: 'Whole area minus the cut' };
  }
  function checkMono(it, r) {
    if (it.form === 'two') return checkMonoTwo(it, r);
    if (it.form === 'cut') return checkMonoCut(it, r);
    if (sameP(it.p, r)) return { ok: true };
    const m = it.m, P = it.P;
    if (m.e > 0) { const noAdd = Z(); P.forEach(t => { noAdd[Math.max(t.e, m.e)] += m.c * t.c; }); if (sameP(noAdd, r)) return { code: 'xx', cue: 'x · x = x², exponents add' }; }
    const first = Z(); first[P[0].e + m.e] += m.c * P[0].c; P.slice(1).forEach(t => { first[t.e] += t.c; });
    if (sameP(first, r)) return { code: 'firstonly', cue: 'Multiply every term inside' };
    if ([0, 1, 2, 3].every(i => Math.abs(Q.val(r['c' + i] || q(0))) === Math.abs(it.p[i]))) return { code: 'sign', cue: 'Check signs: − · − = +' };
    return { code: 'other', cue: 'Each box: side · side' };
  }

  /* PO6 binomial · binomial: (p·x + a)(s·x + b) */
  function genBin(n, lv = 2) {
    if (lv === 1) { const a = rnd(1, 9), b = rnd(1, 9); return { p: 1, s: 1, a, b, r: [a * b, a + b, 1, 0] }; }
    if (lv === 3) return genBin3();
    const p = pick([1, 1, 1, 2, 3]), s = pick([1, 1, 2]), a = nz(-6, 6), b = nz(-6, 6); return { p, s, a, b, r: [a * b, p * b + a * s, p * s, 0] };
  }
  function genBin3() {
    const form = pick(['sq', 'coef', 'mult', 'less']);
    if (form === 'sq') {
      const p = chance(1 / 3) ? 1 : rnd(2, 5), a = nz(-9, 9);
      return { form, p, a, r: [a * a, 2 * p * a, p * p, 0] };
    }
    if (form === 'coef') {
      for (;;) {
        const p = rnd(2, 5), s = rnd(2, 5), a = nz(-6, 6), b = nz(-6, 6);
        if (a > 0 && b > 0) continue;
        return { form, p, s, a, b, r: [a * b, p * b + a * s, p * s, 0] };
      }
    }
    if (form === 'mult') {
      const k = pick([2, 3, -2, -3, -1]), a = nz(-6, 6), b = nz(-6, 6);
      return { form, k, a, b, r: [k * a * b, k * (a + b), k, 0] };
    }
    const a = nz(-6, 6), b = nz(-6, 6), c = rnd(1, 6), d = nz(-9, 9);
    return { form, a, b, c, d, r: [a * b - d, a + b - c, 1, 0] };
  }
  function checkBinSq(it, r) {
    const R = it.r;
    if (sameP(R, r)) return { ok: true };
    const g = [0, 1, 2].map(i => Q.val(r['c' + i] || q(0)));
    if (g[2] === R[2] && g[0] === R[0] && g[1] === 0) return { code: 'dropped', cue: 'Square means two brackets' };
    if (g[2] === R[2] && g[0] === R[0] && (g[1] === it.p * it.a || g[1] === -it.p * it.a)) return { code: 'onemid', cue: 'Add both x boxes' };
    if (g[0] === R[0] && g[1] === R[1] && g[2] === it.p) return { code: 'pnotsq', cue: 'Square the ' + it.p + ' too' };
    if ([0, 1, 2].every(i => Math.abs(g[i]) === Math.abs(R[i]))) return { code: 'sign', cue: 'Check signs: − · − = +' };
    return { code: 'other', cue: 'Fill all four boxes, then add' };
  }
  function checkBinMult(it, r) {
    const R = it.r;
    if (sameP(R, r)) return { ok: true };
    const g = [0, 1, 2].map(i => Q.val(r['c' + i] || q(0))), one = [it.a * it.b, it.a + it.b, 1, 0];
    if (sameP(one, r)) return { code: 'noK', cue: 'Multiply by ' + nstr(it.k) + ' too' };
    if (sameP([one[0], one[1], it.k, 0], r)) return { code: 'onlyx2', cue: 'Every term · ' + nstr(it.k) };
    if (sameP(one.map(v => v * it.k * it.k), r)) return { code: 'k2', cue: 'Multiply only one bracket' };
    if (g[2] === R[2] && g[0] === R[0] && g[1] === 0) return { code: 'dropped', cue: 'Four boxes: keep the middle' };
    if ([0, 1, 2].every(i => Math.abs(g[i]) === Math.abs(R[i]))) return { code: 'sign', cue: 'Check each sign' };
    return { code: 'other', cue: 'Fill all four boxes, then add' };
  }
  function checkBinLess(it, r) {
    const R = it.r;
    if (sameP(R, r)) return { ok: true };
    const base = [it.a * it.b, it.a + it.b, 1, 0];
    if (sameP([base[0] + it.d, base[1] + it.c, 1, 0], r)) return { code: 'added', cue: 'The minus goes to every term' };
    if (sameP([base[0] + it.d, base[1] - it.c, 1, 0], r)) return { code: 'dnot', cue: 'The minus goes to every term' };
    if (sameP([base[0] - it.d, -it.c, 1, 0], r)) return { code: 'dropped', cue: 'Four boxes: keep the middle' };
    return { code: 'other', cue: 'Fill all four boxes, then add' };
  }
  function checkBin(it, r) {
    if (it.form === 'sq') return checkBinSq(it, r);
    if (it.form === 'mult') return checkBinMult(it, r);
    if (it.form === 'less') return checkBinLess(it, r);
    if (sameP(it.r, r)) return { ok: true };
    const g = [0, 1, 2].map(i => Q.val(r['c' + i] || q(0))), R = it.r;
    if (g[2] === R[2] && g[0] === R[0] && g[1] === 0) return { code: 'middle', cue: 'Four boxes: keep the middle' };
    if (g[2] === R[2] && g[0] === R[0] && (g[1] === it.p * it.b || g[1] === it.a * it.s)) return { code: 'onemid', cue: 'Add both x boxes' };
    if ([0, 1, 2].every(i => Math.abs(g[i]) === Math.abs(R[i]))) return { code: 'sign', cue: 'Check signs: − · − = +' };
    return { code: 'other', cue: 'Fill all four boxes, then add' };
  }

  return { fromTerms, addP, subP, sameP, toResp, degree, pTerms, genParts, partsAnswer, checkParts, genLike, genAdd, checkCollect, genSub, checkSub, genMono, checkMono, genBin, checkBin };
})();
/* ===================== MODEL END ===================== */

