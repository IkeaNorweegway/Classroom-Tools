/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { q, val, eq, rnd, pick, chance, shuffle, mul, div, add } = Q;
  const near = (g, x, t) => g != null && Math.abs(val(g) - x) <= (t == null ? .05 : t) + 1e-9;
  const ans1 = x => Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : (Math.round(x * 100) / 100).toString();

  /* SI1 solve a proportion */
  function genProp(n, lv = 2) {
    if (lv === 3) {
      const form = pick(['down', 'reduce', 'plus', 'coef']);
      for (;;) {
        if (form === 'down') {
          const m = rnd(2, 5), a = rnd(2, 9), v = rnd(2, 12);
          if (v === a || v % a === 0 || a % v === 0) continue;
          return { form, a, b: m * a, d: m * v, v };
        }
        if (form === 'reduce') {
          const [p, q] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 2], [4, 3], [5, 2], [5, 3]]);
          const g = rnd(2, 6), e = rnd(2, 9), a = p * g, b = q * g, d = q * e, v = p * e;
          if (e === g || b > 48 || d % b === 0 || v > 30) continue;
          return { form, a, b, p, q, e, d, v };
        }
        if (form === 'plus') {
          const d = rnd(2, 5), r = rnd(2, 5), b = r * d, a = rnd(2, 9), c = chance(.5) ? rnd(1, 9) : -rnd(1, 6), v = a * r - c;
          if (v < 1 || v > 20 || a % d === 0) continue;
          return { form, a, b, c, d, v };
        }
        const n2 = rnd(2, 5), d = rnd(2, 5), r = rnd(2, 5), b = r * d, a = rnd(2, 9), t = a * r;
        if (t % n2 || a % d === 0) continue;
        const v = t / n2;
        if (v < 1 || v > 12) continue;
        return { form, a, b, d, n: n2, v };
      }
    }
    if (lv === 1) {
      for (;;) {
        const a = rnd(2, 9), b = rnd(2, 9); if (a === b) continue;
        const k = rnd(2, 5), form = pick(['num', 'num', 'den']);
        if (form === 'num') return { form, a, b, d: b * k, v: a * k };
        return { form, a, b, c: a * k, v: b * k };
      }
    }
    for (;;) {
      const a = rnd(2, 12), b = rnd(2, 12); if (a === b) continue;
      const k = pick([2, 3, 4, 5, 1.5, 2.5]), form = pick(['num', 'num', 'den']), frac = !Number.isInteger(k);
      if (form === 'num') {
        const d = b * k; if (!Number.isInteger(d) || (frac && d % 2)) continue;
        const v = a * k; if (!Number.isInteger(v)) continue;
        return { form, a, b, d, v };
      }
      const c = a * k; if (!Number.isInteger(c) || (frac && c % 2)) continue;
      const v = b * k; if (!Number.isInteger(v)) continue;
      return { form, a, b, c, v };
    }
  }
  function checkProp(it, r) {
    const g = r.v; if (near(g, it.v)) return { ok: true };
    if (it.form === 'down') {
      const m = it.b / it.a;
      if (it.a + it.d - it.b > 0 && near(g, it.a + it.d - it.b)) return { code: 'add', cue: 'Multiply, don’t add' };
      if (near(g, it.d * m)) return { code: 'big', cue: 'The bottom is bigger: divide' };
      return { code: 'other', cue: 'Bottom is ' + m + ' times the top' };
    }
    if (it.form === 'reduce') {
      if (near(g, it.a + it.d - it.b)) return { code: 'add', cue: 'Multiply, don’t add' };
      const bd = it.b * it.d / it.a;
      if (Number.isInteger(bd) && near(g, bd)) return { code: 'flip', cue: 'Top to top, bottom to bottom' };
      if (near(g, it.e)) return { code: 'factor', cue: 'That’s the × factor' };
      return { code: 'other', cue: 'Reduce the first fraction' };
    }
    if (it.form === 'plus') {
      const top = it.v + it.c;
      if (near(g, top)) return { code: 'top', cue: 'That’s x ' + (it.c > 0 ? '+ ' + it.c : '− ' + (-it.c)) + ': undo it' };
      if (near(g, top + it.c)) return { code: 'undo', cue: it.c > 0 ? 'Undo + ' + it.c + ': subtract' : 'Undo − ' + (-it.c) + ': add' };
      return { code: 'other', cue: 'Find the whole top first' };
    }
    if (it.form === 'coef') {
      if (near(g, it.n * it.v) || near(g, it.n * it.n * it.v)) return { code: 'coef', cue: 'That’s ' + it.n + 'x: divide' };
      return { code: 'other', cue: 'Find the whole top first' };
    }
    if (it.form === 'num' && near(g, it.a + it.d - it.b)) return { code: 'add', cue: 'Multiply, don’t add' };
    if (it.form === 'num' && near(g, it.b * it.d / it.a)) return { code: 'flip', cue: 'Top to top, bottom to bottom' };
    if (it.form === 'den' && near(g, it.b + it.c - it.a)) return { code: 'add', cue: 'Multiply, don’t add' };
    if (it.form === 'den' && near(g, it.a * it.c / it.b)) return { code: 'flip', cue: 'Top to top, bottom to bottom' };
    return { code: 'other', cue: 'Find the × factor, use it again' };
  }

  /* SI1 scale factor k = image ÷ original */
  const K3 = [q(2, 3), q(4, 3), q(3, 5), q(5, 3), q(3, 4), q(5, 4), q(2, 5)];
  const CHAIN_K = [q(2), q(3), q(4), q(1, 2), q(3, 2), q(1, 3), q(2, 3), q(3, 4)];
  function genScale(n, lv = 2) {
    if (lv === 3) {
      const form = pick(['frac', 'unit', 'peri', 'chain']);
      for (;;) {
        if (form === 'frac') {
          const k = pick(K3), want = pick(['k', 'k', 'img', 'orig']), o = rnd(4, 40), i = mul(o, k);
          if (i.d !== 1 || i.n < 4 || i.n > 40) continue;
          return { form, want, o, k, i: i.n, v: want === 'k' ? k : q(want === 'img' ? i.n : o) };
        }
        if (form === 'unit') {
          const d = pick([4, 5, 10, 20, 25, 40, 50, 100]), R = q(rnd(2, 24), 2), M = q(100 * R.n, R.d * d);
          if (M.d !== 1 || M.n < 2 || M.n > 60 || (M.n > 12 && M.n % 5)) continue;
          return { form, R, M: M.n, k: q(1, d), v: q(1, d) };
        }
        if (form === 'peri') {
          const a = rnd(2, 9), b = rnd(2, 9), k = pick([q(2), q(3), q(4), q(1, 2), q(3, 2)]), P = mul(2 * (a + b), k), want = pick(['k', 'P']);
          if (P.d !== 1) continue;
          return { form, want, a, b, P: P.n, k, v: want === 'k' ? k : q(P.n) };
        }
        const k1 = pick(CHAIN_K), k2 = pick(CHAIN_K), o = rnd(4, 24);
        if (k1.d === 1 && k2.d === 1) continue;
        const prod = mul(k1, k2);
        if (prod.n === prod.d) continue;
        const mid = mul(o, k1);
        if (mid.d !== 1) continue;
        const fin = mul(mid.n, k2);
        if (fin.d !== 1) continue;
        const want = pick(['len', 'k']);
        return { form, want, o, k1, k2, v: want === 'k' ? prod : q(fin.n) };
      }
    }
    const kl = lv === 1 ? [2, 3, 4, 5] : [2, 3, 4, 0.5, 0.25, 1.5, 2.5, 0.75];
    for (;;) {
      const o = lv === 1 ? rnd(2, 12) : rnd(2, 16), kn = pick(kl), k = q(kn), i = o * kn, form = pick(['k', 'k', 'img', 'orig']);
      if (!Number.isInteger(i)) continue;
      return { o, k, i, form, v: form === 'k' ? k : q(form === 'img' ? i : o) };
    }
  }
  function checkScale(it, r) {
    const g = r.v; if (eq(g, it.v)) return { ok: true };
    const err = (x, code, cue) => !eq(x, it.v) && near(g, typeof x === 'number' ? x : val(x), .05) ? { code, cue } : null;
    if (it.form === 'k' || it.form === 'img' || it.form === 'orig') {
      if (it.form === 'k' && err(div(it.o, it.i), 'flip', 'k = image ÷ original')) return err(div(it.o, it.i), 'flip', 'k = image ÷ original');
      if (it.form === 'img' && err(div(it.o, it.k), 'div', 'Image = k × original')) return err(div(it.o, it.k), 'div', 'Image = k × original');
      if (it.form === 'orig' && err(mul(it.i, it.k), 'mul', 'Original = image ÷ k')) return err(mul(it.i, it.k), 'mul', 'Original = image ÷ k');
      return { code: 'other', cue: 'image = k × original' };
    }
    if (it.form === 'frac') {
      if (it.want === 'k') {
        if (err(div(1, it.k), 'flip', 'k = image ÷ original')) return err(div(1, it.k), 'flip', 'k = image ÷ original');
        if (err(it.i - it.o, 'sub', 'Divide, don’t subtract')) return err(it.i - it.o, 'sub', 'Divide, don’t subtract');
        if (err(it.o - it.i, 'sub', 'Divide, don’t subtract')) return err(it.o - it.i, 'sub', 'Divide, don’t subtract');
      }
      if (it.want === 'img' && err(div(it.o, it.k), 'div', 'Image = k × original')) return err(div(it.o, it.k), 'div', 'Image = k × original');
      if (it.want === 'orig' && err(mul(it.i, it.k), 'mul', 'Original = image ÷ k')) return err(mul(it.i, it.k), 'mul', 'Original = image ÷ k');
      return { code: 'other', cue: 'image = k × original' };
    }
    if (it.form === 'unit') {
      if (err(div(it.M, it.R), 'units', 'Same units first: cm')) return err(div(it.M, it.R), 'units', 'Same units first: cm');
      if (err(div(mul(100, it.R), it.M), 'flip', 'k = model ÷ real')) return err(div(mul(100, it.R), it.M), 'flip', 'k = model ÷ real');
      return { code: 'other', cue: 'Change m to cm first' };
    }
    if (it.form === 'peri') {
      const P0 = 2 * (it.a + it.b);
      if (it.want === 'k') {
        if (err(div(it.P, it.a + it.b), 'sides', 'Perimeter: all four sides')) return err(div(it.P, it.a + it.b), 'sides', 'Perimeter: all four sides');
        if (err(div(1, it.k), 'flip', 'k = image ÷ original')) return err(div(1, it.k), 'flip', 'k = image ÷ original');
        if (err(div(it.P, it.a * it.b), 'area', 'Perimeter, not area')) return err(div(it.P, it.a * it.b), 'area', 'Perimeter, not area');
        return { code: 'other', cue: 'Find the first perimeter' };
      }
      if (err(mul(mul(it.k, it.k), P0), 'sq', 'Perimeter × k, once')) return err(mul(mul(it.k, it.k), P0), 'sq', 'Perimeter × k, once');
      if (err(mul(it.k, it.a + it.b), 'sides', 'Perimeter: all four sides')) return err(mul(it.k, it.a + it.b), 'sides', 'Perimeter: all four sides');
      if (err(P0, 'now', 'Now × k')) return err(P0, 'now', 'Now × k');
      if (err(mul(it.a * it.b, it.k), 'area', 'Perimeter, not area')) return err(mul(it.a * it.b, it.k), 'area', 'Perimeter, not area');
      return { code: 'other', cue: 'Find the first perimeter' };
    }
    if (it.want === 'k') {
      if (err(add(it.k1, it.k2), 'add', 'One after the other: multiply')) return err(add(it.k1, it.k2), 'add', 'One after the other: multiply');
      return { code: 'other', cue: 'Multiply by one, then the other' };
    }
    if (err(mul(it.o, add(it.k1, it.k2)), 'add', 'One after the other: multiply')) return err(mul(it.o, add(it.k1, it.k2)), 'add', 'One after the other: multiply');
    if (err(mul(it.o, it.k1), 'first', 'Then the second one')) return err(mul(it.o, it.k1), 'first', 'Then the second one');
    if (err(mul(it.o, it.k2), 'second', 'Use both')) return err(mul(it.o, it.k2), 'second', 'Use both');
    return { code: 'other', cue: 'Multiply by one, then the other' };
  }

  /* SI2 missing side of similar triangles: △ABC ~ △DEF */
  const SIDES = [[3, 4, 5], [4, 6, 7], [5, 7, 8], [6, 8, 9], [4, 5, 6], [5, 6, 8], [7, 8, 10]];
  const SIDE_IDX = { DE: 0, EF: 1, FD: 2 };
  function sideIdx(name, second) {
    const a = second.indexOf(name[0]), b = second.indexOf(name[1]);
    const lo = Math.min(a, b), hi = Math.max(a, b);
    return lo === 0 && hi === 1 ? 0 : lo === 1 && hi === 2 ? 1 : 2;
  }
  function genSide(n, lv = 2) {
    if (lv === 3) {
      const form = pick(['nest', 'part', 'turn', 'order']);
      for (;;) {
        if (form === 'nest') {
          const AD = rnd(2, 9), DB = rnd(1, 12);
          if (DB === AD || AD / (AD + DB) < .3 || AD / (AD + DB) > .75) continue;
          const DE = rnd(2, 10), AB = AD + DB, v = DE * AB / AD;
          if (!Number.isInteger(v) || v < 4 || v > 30) continue;
          return { form, AD, DB, DE, k: div(AB, AD), v };
        }
        if (form === 'part') {
          const AD = rnd(2, 9), DE = rnd(2, 10), BC = rnd(2, 14);
          const v = AD * BC / DE - AD;
          if (!Number.isInteger(v) || v < 1 || v > 12 || v === AD || DE === AD || DE / BC < .3 || DE / BC > .75) continue;
          return { form, AD, DE, BC, k: div(BC, DE), v };
        }
        if (form === 'turn') {
          const s = pick(SIDES), k = pick([q(2), q(3), q(3, 2), q(5, 2), q(1, 2)]);
          const known = pick(['EF', 'FD']), want = pick(['DE', 'EF', 'FD'].filter(x => x !== known));
          const ki = SIDE_IDX[known], wi = SIDE_IDX[want];
          const shown = mul(s[ki], k), v = mul(s[wi], k);
          if (shown.d !== 1 || v.d !== 1) continue;
          return { form, s, k, rot: pick([60, 90, 120, 150, 180, 210, 240, 270, 300]), flip: chance(.5), known, want, v: v.n };
        }
        const s = pick(SIDES), k = pick([q(2), q(3), q(3, 2), q(5, 2), q(1, 2)]);
        const names = ['PQR', pick(['XZY', 'YXZ', 'YZX', 'ZXY', 'ZYX'])];
        const pairs = [[names[1][0], names[1][1]], [names[1][1], names[1][2]], [names[1][2], names[1][0]]];
        const ki = rnd(0, 2), wi = pick([0, 1, 2].filter(i => i !== ki));
        const shown = mul(s[ki], k), v = mul(s[wi], k);
        if (shown.d !== 1 || v.d !== 1) continue;
        const name = i => chance(.5) ? pairs[i].slice().sort().join('') : pairs[i].join('');
        return { form, names, s, k, known: name(ki), want: name(wi), v: v.n };
      }
    }
    const ks = lv === 1 ? [q(2), q(3), q(4)] : [q(2), q(3), q(3, 2), q(5, 2), q(1, 2)];
    for (;;) {
      const [p, qq, rr] = shuffle(pick(SIDES)), k = pick(ks), ask = pick(['EF', 'DF']);
      const DE = mul(p, k), v = mul(ask === 'EF' ? qq : rr, k);
      if (DE.d !== 1 || v.d !== 1) continue;
      return { AB: p, BC: qq, CA: rr, k, DE: DE.n, ask, v: v.n };
    }
  }
  function checkSide(it, r) {
    const g = r.v; if (near(g, it.v)) return { ok: true };
    if (it.form === 'nest') {
      const AB = it.AD + it.DB, whole = it.DE * it.DB / it.AD;
      if (Number.isInteger(whole) && whole !== it.v && near(g, whole)) return { code: 'whole', cue: 'BC matches the whole side AB' };
      if (near(g, it.DE + it.DB)) return { code: 'add', cue: 'Multiply by k, don’t add' };
      const inv = it.DE * it.AD / AB;
      if (Number.isInteger(inv) && inv !== it.v && near(g, inv)) return { code: 'short', cue: 'BC is longer than DE' };
      return { code: 'other', cue: 'k = AB ÷ AD' };
    }
    if (it.form === 'part') {
      const ab = it.AD * it.BC / it.DE, diff = it.BC - it.DE;
      if (ab !== it.v && near(g, ab)) return { code: 'ab', cue: 'That’s AB: subtract AD' };
      if (diff !== it.v && near(g, diff)) return { code: 'add', cue: 'Multiply by k, don’t add' };
      return { code: 'other', cue: 'Find AB first' };
    }
    if (it.form === 'turn' || it.form === 'order') {
      const second = it.form === 'turn' ? 'DEF' : it.names[1];
      const wi = sideIdx(it.want, second), ki = sideIdx(it.known, second), k = val(it.k);
      const S1 = it.s[wi], match = it.s[ki];
      const wrongs = [0, 1, 2].filter(i => i !== wi).map(i => it.s[i] * k);
      if (wrongs.some(x => x !== it.v && near(g, x))) return { code: 'match', cue: 'Match the letters in order' };
      if (Number.isInteger(S1 / k) && S1 / k !== it.v && near(g, S1 / k)) return { code: 'flip', cue: 'k = second ÷ first' };
      const addv = S1 + (match * k - match);
      if (addv !== it.v && near(g, addv)) return { code: 'add', cue: 'Multiply by k, don’t add' };
      return { code: 'other', cue: 'Match sides by their letters' };
    }
    const k = val(it.k);
    const base = it.ask === 'EF' ? it.BC : it.CA, other = it.ask === 'EF' ? it.CA : it.BC;
    if (near(g, base / k)) return { code: 'flip', cue: 'k = DEF side ÷ ABC side' };
    if (near(g, other * k)) return { code: 'match', cue: it.ask + ' matches ' + (it.ask === 'EF' ? 'BC' : 'CA') };
    if (near(g, base + (it.DE - it.AB))) return { code: 'add', cue: 'Multiply by k, don’t add' };
    return { code: 'other', cue: 'k = DE ÷ AB, then × k' };
  }

  /* SI2 congruent, similar or neither? */
  const simSort = x => x.slice().sort((p, r) => p - r);
  function simSame(x, y) {
    const A = simSort(x), B = simSort(y);
    return A.length === B.length && A.length > 0 && B.every((b, i) => Math.abs(b / A[i] - B[0] / A[0]) < 1e-9);
  }
  function simB(a, kind, k, deltas) {
    if (kind === 'cong') return a.slice();
    const base = a.map(x => x * k);
    if (kind === 'sim' || !base.every(Number.isInteger)) return base;
    for (let t = 0; t < 80; t++) {
      const c = base.slice(), i = rnd(0, base.length - 1);
      c[i] += pick(deltas);
      if (c[i] <= 0) continue;
      if (i > 0 && c[i] < c[i - 1]) continue;
      if (i < c.length - 1 && c[i] > c[i + 1]) continue;
      if (a.length === 3 && !(c[0] + c[1] > c[2] && c[0] + c[2] > c[1] && c[1] + c[2] > c[0])) continue;
      return c;
    }
    const c = base.slice();
    c[c.length - 1] += 1;
    return c;
  }
  const SIMK = [2, 3, 1.5, 0.5, 2.5], SIMKN = [1, 2, 3, 0.5, 1.5];
  const simMix = x => {
    let y = shuffle(x.slice());
    if (y.join() === simSort(x).join()) y = [y[1], y[2], y[0]];
    return y;
  };
  function genSim(n, lv = 2) {
    if (lv === 3) {
      const form = pick(['turn', 'list', 'ang', 'poly']);
      if (form === 'ang') {
        const kind = chance(.5) ? 'sim' : 'neither';
        for (;;) {
          const p = rnd(30, 100), q2 = rnd(30, 100), r = 180 - p - q2;
          if (p === q2 || p === r || q2 === r || r < 30 || r > 100) continue;
          const dd = kind === 'sim' ? 0 : pick([5, 10, 15]);
          const s = kind === 'sim' ? r : (chance(.5) ? r + dd : r - dd);
          if (s < 30 || s > 100 || s === p || s === q2) continue;
          const t = 180 - q2 - s;
          if (t < 30 || t > 100 || t === q2 || t === s) continue;
          return { form, kind, a: [p, q2], b: [q2, s] };
        }
      }
      if (form === 'poly') {
        const kind = pick(['cong', 'sim', 'sim', 'neither', 'neither']), ang1 = pick([50, 60, 70, 80, 90]);
        for (;;) {
          const a = simSort([rnd(2, 9), rnd(2, 9)]);
          if (a[0] === a[1]) continue;
          if (kind === 'cong') return { form, kind, a, b: a.slice(), ang1, ang2: ang1 };
          const k = pick(SIMK), b = a.map(x => x * k);
          if (!b.every(Number.isInteger)) continue;
          if (kind === 'sim') return { form, kind, a, b, ang1, ang2: chance(.5) ? ang1 : 180 - ang1 };
          if (chance(.5)) {
            const ang2 = pick([50, 60, 70, 80, 90].filter(x => x !== ang1 && Math.abs(x - ang1) >= 15 && x + ang1 !== 180));
            return { form, kind, a, b, ang1, ang2 };
          }
          const c = b.slice(), i = rnd(0, 1);
          c[i] += pick([1, 2, -1]);
          if (c[i] <= 0 || (i === 0 && c[0] > c[1]) || (i === 1 && c[1] < c[0])) continue;
          return { form, kind, a, b: c, ang1, ang2: ang1 };
        }
      }
      const kind = pick(['cong', 'sim', 'sim', 'neither', 'neither']);
      if (form === 'turn' && chance(.5)) {
        for (;;) {
          const a = simSort([rnd(2, 8), rnd(2, 8)]);
          if (a[0] === a[1]) continue;
          if (kind === 'cong') return { form, kind, shape: 'rect', a, b: a.slice() };
          const k = pick(SIMK), b = simB(a, kind, k, [1, 2, -1]);
          if (!b.every(Number.isInteger)) continue;
          return { form, kind, shape: 'rect', a, b };
        }
      }
      for (;;) {
        const a = pick(SIDES).slice();
        if (kind === 'cong') return form === 'list'
          ? { form, kind, a: simMix(a), b: simMix(a) }
          : { form, kind, shape: 'tri', a, b: a.slice(), rot: rnd(40, 320) };
        const k = pick(form === 'list' ? SIMKN : SIMK);
        if (form === 'list' && kind === 'sim' && k === 1) continue;
        const b = simB(a, kind, k, [1, 2, -1]);
        if (!b.every(Number.isInteger)) continue;
        return form === 'list'
          ? { form, kind, a: simMix(a), b: simMix(b) }
          : { form, kind, shape: 'tri', a, b, rot: rnd(40, 320) };
      }
    }
    const shape = pick(['rect', 'tri']), kind = pick(['cong', 'sim', 'sim', 'neither', 'neither']);
    const ks = lv === 1 ? [2, 3] : SIMK;
    for (;;) {
      const a = shape === 'rect' ? simSort([rnd(2, 8), rnd(2, 8)]) : pick(SIDES).slice();
      if (shape === 'rect' && a[0] === a[1]) continue;
      if (kind === 'cong') return { kind, shape, a, b: a.slice() };
      const k = pick(ks), b = simB(a, kind, k, lv === 1 ? [2, 3, -2, -3] : [1, 2, -1]);
      if (!b.every(Number.isInteger)) continue;
      return { kind, shape, a, b };
    }
  }
  function checkSim(it, r) {
    if (r.v === it.kind) return { ok: true };
    if (!it.form) return { code: 'pick', cue: { cong: 'Same size and shape: congruent', sim: 'Every ratio the same: similar', neither: 'Ratios differ: not similar' }[it.kind] };
    if (it.form === 'poly' && it.kind === 'neither')
      return simSame(it.a, it.b) ? { code: 'angle', cue: 'Angles differ: not similar' } : { code: 'ratio', cue: 'Ratios differ: not similar' };
    if (it.form === 'ang') return it.kind === 'sim' ? { code: 'sim', cue: 'Third angle matches: similar' } : { code: 'third', cue: 'Find the third angle' };
    if (it.form === 'poly') return it.kind === 'cong' ? { code: 'cong', cue: 'Same sides, same angles' } : { code: 'sim', cue: 'Same angles, same ratio' };
    const cues = {
      cong: it.shape === 'rect' ? 'Same two sides: congruent' : 'Same three sides: congruent',
      sim: 'Match short with short: same ratio',
      neither: 'Match short with short: ratios differ'
    };
    return { code: it.kind, cue: cues[it.kind] };
  }

  /* SI3 which test? AA, SSS, SAS or not enough (SSA) */
  // v: the vertex with the marked angle (SAS: between the two marked sides; none: next to them but not between).
  // The second triangle is turned (rot, degrees) and sometimes flipped, so position gives nothing away.
  function genRule(n, lv = 2) {
    if (lv === 3) {
      const form = pick(['third', 'ratio', 'between', 'nest']);
      const okTri = a => a[0] + a[1] > a[2] && a[0] + a[2] > a[1] && a[1] + a[2] > a[0];
      const kind = pick(['AA', 'SAS', 'none']), which = pick(['SAS', 'ratio', 'angle']), sss = chance(.5);
      for (;;) {
        if (form === 'third') {
          const p = rnd(30, 100), q = rnd(30, 100), t = 180 - p - q;
          if (p === q || t < 30 || t > 100 || t === p || t === q) continue;
          const good = chance(.5);
          let r = t;
          if (!good) {
            r += pick([5, 10, 15]) * (chance(.5) ? 1 : -1);
            if (r < 30 || r > 100 || r === p || r === q || Math.abs(r - t) < 5 || Math.abs(r - t) > 15) continue;
          }
          return { form, rule: good ? 'AA' : 'none', p, q, r };
        }
        if (form === 'ratio' || form === 'between') {
          const s = shuffle(pick(SIDES)), k = pick([2, 3, q(3, 2), q(1, 2)]), kv = Q.val(k);
          const b = s.map(x => x * kv);
          if (!b.every(Number.isInteger)) continue;
          let rule = 'SAS', why = null;
          if (form === 'ratio') {
            rule = sss ? 'SSS' : 'none';
            if (rule === 'none') { const i = rnd(0, 2); b[i] += pick([1, 2]) * (chance(.5) ? 1 : -1); if (b[i] <= 0) continue; const x = s.slice().sort((m, n) => m - n), y = b.slice().sort((m, n) => m - n); if (y[0] * x[1] === y[1] * x[0] && y[1] * x[2] === y[2] * x[1]) continue; }
          } else {
            rule = which === 'SAS' ? 'SAS' : 'none';
            if (which === 'ratio') {
              // one of the two sides that are shown is changed, and the ratios do not match crossed over either
              const v = rnd(0, 2), w = (v + 2) % 3, i = pick([v, w]); b[i] += pick([1, 2]) * (chance(.5) ? 1 : -1);
              if (b[i] <= 0 || b[v] * s[w] === b[w] * s[v] || b[v] * s[v] === b[w] * s[w]) continue;
              return { form, rule, why: 'ratio', s, b, k, v, v2: null, rot: pick([60, 90, 120, 150, 180, 210]), flip: chance(.5) };
            }
            if (which === 'angle') { if (!okTri(b)) continue; const v = rnd(0, 2); return { form, rule, why: 'angle', s, b, k, v, v2: (v + pick([1, 2])) % 3, rot: pick([60, 90, 120, 150, 180, 210]), flip: chance(.5) }; }
          }
          if (!okTri(b)) continue;
          return { form, rule, why, s, b, k, v: rnd(0, 2), v2: null, rot: pick([60, 90, 120, 150, 180, 210]), flip: chance(.5) };
        }
        const AD = rnd(2, 9), DB = rnd(2, 12), AE = rnd(2, 9);
        if (AD === DB || AD / (AD + DB) < .3 || AD / (AD + DB) > .75) continue;
        if (kind !== 'none') {
          const EC = AE * DB / AD;
          if (!Number.isInteger(EC) || EC < 1 || EC > 24) continue;
          return { form: 'nest', rule: kind, AD, DB, AE, EC };
        }
        const EC = rnd(1, 12);
        // neither the sides in order nor crossed over (A is shared either way)
        if (EC === AE * DB / AD || AD * (AD + DB) === AE * (AE + EC) || AE === EC) continue;
        return { form: 'nest', rule: 'none', AD, DB, AE, EC };
      }
    }
    if (lv === 1) {
      const rule = pick(['AA', 'SSS', 'SAS']), k = pick([2, 3]), A1 = rnd(35, 75), B1 = rnd(35, 70);
      const s = shuffle(pick(SIDES));
      return { rule, k, A1, B1, s, v: rnd(0, 2), rot: 0, flip: false };
    }
    const rule = pick(['AA', 'SSS', 'SAS', 'none']), k = q(pick([2, 1.5, 3, 0.5])), A1 = rnd(35, 75), B1 = rnd(35, 70);
    const s = shuffle(pick(SIDES));
    return { rule, k, A1, B1, s, v: rnd(0, 2), rot: pick([0, 0, 25, -25, 50, -50, 180]), flip: chance(.3) };
  }
  function checkRule(it, r) {
    if (r.v === it.rule) return { ok: true };
    if (it.form) {
      if (it.rule === 'AA') return { code: 'AA', cue: 'Two angles match: AA' };
      if (it.rule === 'SSS') return { code: 'SSS', cue: 'All three ratios the same: SSS' };
      if (it.rule === 'SAS') return { code: 'SAS', cue: 'Two ratios and the angle between' };
      if (it.form === 'third') return { code: 'third', cue: 'Third angle does not match' };
      if (it.form === 'ratio') return { code: 'ratio', cue: 'One ratio differs' };
      if (it.form === 'between') return it.why === 'angle' ? { code: 'angle', cue: 'Angle not between the sides' } : { code: 'ratio', cue: 'The two ratios differ' };
      return { code: 'ratio', cue: 'The two ratios differ' };
    }
    return { code: 'pick', cue: { AA: 'Two angles match: AA', SSS: 'All three sides in the same ratio: SSS', SAS: 'Angle between the two sides: SAS', none: 'Angle not between the sides: not enough' }[it.rule] };
  }

  /* SI4 shadows */
  function genShadow(n, lv = 2) {
    if (lv === 3) {
      const form = pick(['total', 'units', 'back', 'more']);
      for (;;) {
        if (form === 'total') {
          const h = pick([1, 2, q(3, 2)]), s = rnd(2, 5), m = rnd(2, 8);
          const v = mul(h, m);
          if (v.d !== 1 || v.n < 3 || v.n > 30) continue;
          return { form, h, s, gap: s * (m - 1), v: v.n };
        }
        if (form === 'units') {
          const hc = pick([50, 100, 150, 200]), sc = pick([40, 50, 60, 80, 100, 120, 200]), S = rnd(2, 24);
          const v = div(mul(hc, S), sc);
          if (v.d !== 1 || v.n < 2 || v.n > 30) continue;
          return { form, hc, sc, S, v: v.n };
        }
        if (form === 'back') {
          const h = pick([1, 2, q(3, 2)]), s = rnd(2, 5), m = rnd(2, 10), Ht = mul(h, m), H = Ht.n, v = q(s * m);
          if (Ht.d !== 1 || H < 4 || H > 24) continue;
          return { form, h, s, H, v: v.n };
        }
        const h = pick([1, 2, q(3, 2)]), s = rnd(1, 4), m = rnd(3, 8), S = s * m;
        return { form, h, s, S, v: mul(h, m - 1) };
      }
    }
    const hs = lv === 1 ? [1, 2, 3] : [1, 2, 3, q(3, 2)];
    const ss = lv === 1 ? [1, 2, 3, 4] : [1, 2, 3, 4, 5];
    for (;;) {
      const h = pick(hs), s = pick(ss), m = lv === 1 ? rnd(2, 8) : rnd(2, 10);
      if (val(h) === s) continue;
      const v = mul(h, m);
      if (v.d !== 1 || v.n < 3 || v.n > 30) continue;
      return { h, s, S: s * m, v: v.n };
    }
  }
  function checkShadow(it, r) {
    const g = r.v; if (eq(g, it.v)) return { ok: true };
    const hit = (x, code, cue) => { const qx = Q.of(x); return !eq(qx, it.v) && near(g, val(qx), .05) ? { code, cue } : null; };
    if (it.form === 'total') {
      let e = hit(div(mul(Q.of(it.h), it.gap), it.s), 'whole', 'The whole shadow: add both'); if (e) return e;
      e = hit(add(Q.of(it.h), it.gap), 'add', 'Multiply, don’t add'); if (e) return e;
      return { code: 'other', cue: 'Whole shadow = ' + it.gap + ' + ' + it.s };
    }
    if (it.form === 'units') {
      let e = hit(it.v * 100, 'cm', 'Answer in metres'); if (e) return e;
      const inv = div(mul(it.sc, it.S), it.hc);
      if (inv.d === 1) { e = hit(inv, 'flip', 'Height ÷ shadow for both'); if (e) return e; }
      return { code: 'other', cue: 'height ÷ shadow is the same' };
    }
    if (it.form === 'back') {
      const h = Q.of(it.h);
      let e = hit(div(mul(h, it.H), it.s), 'flip', 'Shadow ÷ height for both'); if (e) return e;
      e = hit(add(add(it.s, it.H), mul(h, -1)), 'add', 'Multiply, don’t add'); if (e) return e;
      return { code: 'other', cue: 'Tree is ' + it.H + ' ÷ ' + ans1(val(h)) + ' times as tall' };
    }
    if (it.form === 'more') {
      const h = Q.of(it.h), m = div(it.S, it.s);
      let e = hit(mul(h, m), 'tree', 'That’s the tree: subtract'); if (e) return e;
      e = hit(it.S - it.s, 'shadow', 'Heights, not shadows'); if (e) return e;
      return { code: 'other', cue: 'Find the tree’s height first' };
    }
    const h = Q.of(it.h);
    const f1 = div(mul(h, it.s), it.S), f2 = div(mul(it.s, it.S), h);
    const e = hit(f1, 'flip', 'Height ÷ shadow is the same for both') || hit(f2, 'flip', 'Height ÷ shadow is the same for both');
    if (e) return e;
    return { code: 'other', cue: 'h ÷ shadow = H ÷ Shadow' };
  }

  /* SI4 map scale 1 : n, map length in cm, real length in m */
  const MAP_N = [500, 1000, 2000, 2500, 5000, 10000, 25000, 50000];
  const MAP_KM = [20000, 25000, 50000, 100000, 200000, 250000, 500000];
  const MAP_FIND = [500, 1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000, 100000];
  const mapM = x => Q.val(Q.of(x));
  function genMap(n, lv = 2) {
    if (lv === 3) {
      const form = pick(['km', 'find', 'back', 'legs']);
      for (;;) {
        if (form === 'km') {
          const n2 = pick(MAP_KM), m = rnd(2, 12), v = q(m * n2, 100000);
          if (v.d > 2) continue;
          return { form, n: n2, m, v };
        }
        if (form === 'find' || form === 'back') {
          const n2 = pick(form === 'find' ? MAP_FIND : MAP_KM), m = rnd(2, 12), un = pick(['m', 'km']);
          const K = un === 'm' ? m * n2 / 100 : m * n2 / 100000;
          if (!Number.isInteger(K)) continue;
          return form === 'find' ? { form, n: n2, m, K, un, v: n2 } : { form, n: n2, m, K, un, v: m };
        }
        const n2 = pick(MAP_KM), a = rnd(2, 9), b = rnd(2, 9);
        if (a + b > 14) continue;
        const v = q((a + b) * n2, 100000);
        if (v.d > 2) continue;
        return { form, n: n2, a, b, v };
      }
    }
    const ns = lv === 1 ? [500, 1000, 2000, 5000, 10000] : MAP_N;
    for (;;) {
      const n2 = pick(ns);
      const half = lv === 2 && [1000, 2000, 5000, 10000, 50000].includes(n2);
      const m = lv === 1 ? rnd(2, 10) : half ? q(rnd(4, 24), 2) : rnd(2, 12);
      const v = mapM(m) * n2 / 100;
      if (!Number.isInteger(v)) continue;
      return { n: n2, m, v };
    }
  }
  function checkMap(it, r) {
    const g = r.v, m = it.m == null ? null : mapM(it.m), v = mapM(it.v);
    if (near(g, v, .005)) return { ok: true };
    if (!it.form) {
      if (near(g, m * it.n, .5)) return { code: 'cm', cue: 'That’s cm: ÷ 100 for metres' };
      if (near(g, m * it.n / 1000, .005) || near(g, m * it.n / 10, .05)) return { code: 'unit', cue: '100 cm in a metre' };
      if (near(g, m / it.n, .001)) return { code: 'div', cue: 'Real = map × ' + it.n };
      return { code: 'other', cue: 'map cm × ' + it.n + ', then ÷ 100' };
    }
    if (it.form === 'km') {
      if (near(g, m * it.n)) return { code: 'cm', cue: 'That’s cm: change to km' };
      if (near(g, m * it.n / 100)) return { code: 'm', cue: 'That’s metres: ÷ 1000' };
      if (near(g, m * it.n / 1000)) return { code: 'unit', cue: '100 cm in 1 m, 1000 m in 1 km' };
      return { code: 'other', cue: 'map cm × ' + it.n + ', then to km' };
    }
    if (it.form === 'find') {
      if (near(g, it.K / m)) return { code: 'units', cue: 'Same units: change to cm' };
      if (near(g, it.n / 10) || near(g, it.n * 10)) return { code: 'tens', cue: '1 m = 100 cm' };
      return { code: 'other', cue: 'Real cm ÷ map cm' };
    }
    if (it.form === 'back') {
      if (near(g, m * 100) || near(g, m / 10) || near(g, m * 10)) return { code: 'check', cue: 'Check cm, m and km' };
      return { code: 'other', cue: 'Real cm ÷ ' + it.n };
    }
    if (near(g, it.a * it.n / 100000) || near(g, it.b * it.n / 100000)) return { code: 'legs', cue: 'Add both legs' };
    if (near(g, (it.a + it.b) * it.n / 100)) return { code: 'm', cue: 'That’s metres: ÷ 1000' };
    return { code: 'other', cue: 'Add the legs, then × ' + it.n };
  }

  return { near, ans1, genProp, checkProp, genScale, checkScale, genSide, checkSide, genSim, checkSim, genRule, checkRule, genShadow, checkShadow, genMap, checkMap };
})();
/* ===================== MODEL END ===================== */

