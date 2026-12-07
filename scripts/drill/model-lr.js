/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { q, of, add, sub, mul, div, neg, eq, val, rnd, pick, nz, chance, shuffle } = Q;
  const SLOPES = [1, 2, 3, -1, -2, -3, q(1, 2), q(-1, 2), q(2, 3), q(-2, 3), q(3, 2), q(-3, 2), q(1, 3), q(-1, 3), q(3, 4), q(-3, 4)];
  const SL = [1, 2, 3, -1, -2, -3, q(1, 2), q(-1, 2), q(3, 2), q(-3, 2), q(2, 3), q(-2, 3), q(1, 3), q(-1, 3)];

  /* LR1 table -> rule. Five columns, x up by 1, sometimes starting past 0. */
  function genTable(n, lv = 2) {
    if (lv === 1) return genTable1();
    if (lv === 3) return genTable3();
    return genTable2();
  }
  function genTable2() {
    const m = nz(-4, 5), b = rnd(-6, 9), x0 = pick([0, 0, 1, 2]);
    const xs = [0, 1, 2, 3, 4].map(i => x0 + i);
    return { m, b, x0, xs, ys: xs.map(x => m * x + b) };
  }
  function genTable1() {
    const m = nz(-3, 5), b = rnd(0, 9), xs = [0, 1, 2, 3, 4];
    return { m, b, x0: 0, xs, ys: xs.map(x => m * x + b) };
  }
  const wholeYs = (M, b, xs) => xs.every(x => { const y = add(mul(M, x), b); return y.d === 1 && y.n >= -40 && y.n <= 60; });
  function genTable3() {
    const form = pick(['skip', 'gap', 'side', 'frac']);
    for (;;) {
      const b = nz(-6, 9);
      if (form === 'skip') {
        const s = pick([2, 3]), m = nz(-5, 5), x0 = rnd(1, 4);
        if (Math.abs(m) < 2) continue;
        const M = q(m), xs = [0, 1, 2, 3, 4].map(i => x0 + i * s);
        if (!wholeYs(M, b, xs)) continue;
        return { form, m: M, b, x0, xs, ys: xs.map(x => val(add(mul(M, x), b))), s };
      }
      if (form === 'gap') {
        const m = nz(-5, 5), x0 = rnd(1, 3);
        if (Math.abs(m) < 2) continue;
        let gs;
        do { gs = [rnd(2, 4), rnd(2, 4), rnd(2, 4)]; } while (gs[0] === gs[1] && gs[1] === gs[2]);
        const xs = [x0]; gs.forEach(g => xs.push(xs[xs.length - 1] + g));
        const M = q(m);
        if (!wholeYs(M, b, xs)) continue;
        return { form, m: M, b, x0, xs, ys: xs.map(x => val(add(mul(M, x), b))) };
      }
      if (form === 'side') {
        const m = nz(-5, 5);
        if (Math.abs(m) < 2) continue;
        const xs = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        let bad = false;
        for (let i = 0; i < 3; i++) if (Math.abs(xs[i + 1] - xs[i]) === 1) bad = true;
        if (xs[1] > xs[0] && xs[2] > xs[1] && xs[3] > xs[2]) bad = true;
        if (xs[1] < xs[0] && xs[2] < xs[1] && xs[3] < xs[2]) bad = true;
        if (bad) continue;
        const M = q(m), x0 = xs[0];
        if (!wholeYs(M, b, xs)) continue;
        return { form, m: M, b, x0, xs, ys: xs.map(x => val(add(mul(M, x), b))) };
      }
      const d = pick([2, 3, 4]), n2 = nz(-3, 3);
      if (Math.abs(n2) > 3 || Q.gcd(Math.abs(n2), d) !== 1) continue;
      const M = q(n2, d), xs = [d, 2 * d, 3 * d, 4 * d];
      if (!wholeYs(M, b, xs)) continue;
      return { form, m: M, b, x0: d, xs, ys: xs.map(x => val(add(mul(M, x), b))), s: d };
    }
  }
  // Shared by "Table -> rule" and "Graph -> equation". r = {m, b} as fractions.
  function checkRule(it, r) {
    const M = of(it.m), B = of(it.b), form = it.form;
    if (form === 'mpt') { if (eq(r.b, B)) return { ok: true }; }
    else if (eq(r.m, M) && eq(r.b, B)) return { ok: true };
    if (form) {
      if (form === 'skip' || form === 'frac') { const w = mul(M, it.s); if (!eq(w, M) && eq(r.m, w)) return { code: 'step', cue: 'Divide by the change in x' }; }
      if (form === 'gap' || form === 'side') { const w = sub(of(it.ys[1]), of(it.ys[0])); if (!eq(w, M) && eq(r.m, w)) return { code: 'step', cue: 'Divide by the change in x' }; }
      if (Array.isArray(it.ys) && eq(r.m, M) && eq(r.b, of(it.ys[0]))) return { code: 'yval', cue: 'b is y when x = 0' };
      if (form === 'scale') {
        const rise = sub(of(it.pts[1].y), of(it.pts[0].y)), run = sub(of(it.pts[1].x), of(it.pts[0].x));
        const w = div(div(rise, it.ys), div(run, it.xs));
        if (!eq(w, M) && eq(r.m, w)) return { code: 'scale', cue: 'Read the axis scales' };
        if (eq(r.m, M)) { const wb = div(B, it.ys); if (!eq(wb, B) && eq(r.b, wb)) return { code: 'scale', cue: 'Read the axis scales' }; }
      }
      if (form === 'win') {
        const at2 = add(mul(M, 2), B);
        if (eq(r.m, M) && !eq(at2, B) && eq(r.b, at2)) return { code: 'win', cue: 'The y-axis is not shown' };
      }
      if (form === 'two') {
        if (eq(r.m, M) && eq(r.b, of(it.pts[0].y))) return { code: 'yval', cue: 'b is y when x = 0' };
      }
      if (form === 'mpt') {
        const P = it.p, mx = mul(M, P.x), y = of(P.y);
        if (eq(r.b, y)) return { code: 'yval', cue: 'b is y when x = 0' };
        const w1 = add(y, mx); if (!eq(w1, B) && eq(r.b, w1)) return { code: 'nomul', cue: 'Subtract m · x' };
        if (!eq(mx, B) && eq(r.b, mx)) return { code: 'noadd', cue: 'Subtract it from y' };
        if (!eq(neg(B), B) && eq(r.b, neg(B))) return { code: 'bsign', cue: 'Check the sign of b' };
        return { code: 'other', cue: 'b = y − m · x' };
      }
    }
    if (eq(r.m, B) && eq(r.b, M)) return { code: 'swap', cue: 'm = change. b = start.' };
    if (eq(r.m, M)) {
      if (it.x0 > 0 && eq(r.b, it.ys[0])) return { code: 'yval', cue: 'b is y when x = 0' };
      if (it.xint != null && eq(r.b, it.xint)) return { code: 'xaxis', cue: 'b is on the y-axis' };
      if (!eq(B, 0) && eq(r.b, neg(B))) return { code: 'bsign', cue: 'Right m. Check the sign of b.' };
      return { code: 'b', cue: 'Right m. Check b.' };
    }
    if (eq(r.m, neg(M))) return { code: 'sign', cue: val(M) < 0 ? 'Going down: m is negative' : 'Going up: m is positive' };
    if (eq(r.m, div(1, M))) return { code: 'recip', cue: 'Rise over run, not run over rise' };
    if (eq(r.b, B)) return { code: 'm', cue: 'Right b. Check m.' };
    return { code: 'other', cue: 'Find the change, then the start' };
  }

  /* LR2 slope from two points. */
  function genSlope(n, lv = 2) {
    if (lv === 1) return genSlope1();
    if (lv === 3) return genSlope3();
    return genSlope2();
  }
  function genSlope2() {
    for (;;) {
      const ax = rnd(-6, 3), ay = rnd(-5, 5), run = rnd(1, 6), rise = chance(.08) ? 0 : nz(-8, 8);
      const bx = ax + run, by = ay + rise;
      if (bx > 6 || by < -5 || by > 5) continue;
      const L = { x: ax, y: ay }, R = { x: bx, y: by };
      return chance(.5) ? { P: L, Q: R, rise, run } : { P: R, Q: L, rise, run };
    }
  }
  function genSlope1() {
    for (;;) {
      const run = rnd(1, 3), k = nz(-3, 3), rise = run * k;
      const ax = rnd(-6, 6 - run), ay = rnd(-5, 5), bx = ax + run, by = ay + rise;
      if (by < -5 || by > 5) continue;
      const L = { x: ax, y: ay }, R = { x: bx, y: by };
      return chance(.5) ? { P: L, Q: R, rise, run } : { P: R, Q: L, rise, run };
    }
  }
  const MS = [-5, -4, -3, -2, 2, 3, 4, 5, q(1, 2), q(-1, 2), q(1, 3), q(-1, 3), q(2, 3), q(-2, 3), q(3, 2), q(-3, 2), q(4, 3), q(-4, 3), q(5, 2), q(-5, 2), q(5, 3), q(-5, 3)];
  function genSlope3() {
    const form = pick(['scale', 'coords', 'miss']);
    if (form === 'scale') {
      for (;;) {
        const xs = pick([1, 2, 5]), ys = pick([2, 5, 10]);
        if (xs === ys) continue;
        const iP = rnd(1, 7), jP = rnd(1, 7), iQ = rnd(1, 7), jQ = rnd(1, 7);
        if (Math.abs(iQ - iP) < 2 || jQ === jP) continue;
        const P = { x: iP * xs, y: jP * ys }, Q = { x: iQ * xs, y: jQ * ys };
        const run = Q.x - P.x, rise = Q.y - P.y, s = q(rise, run);
        if (Math.abs(s.n) > 10 || s.d > 5) continue;
        return { form, P, Q, rise, run, xs, ys };
      }
    }
    if (form === 'coords') {
      for (;;) {
        const m = pick(MS), mag = rnd(1, 12), r = mag * (m.d > 1 ? m.d : 1);
        if (r > 12) continue;
        const run = chance(.5) ? r : -r, rise = Q.val(Q.mul(m, run));
        const lo = Math.max(-9, -9 - run), hi = Math.min(9, 9 - run);
        const P = { x: rnd(lo, hi), y: rnd(-9, 9) };
        const Qp = { x: P.x + run, y: P.y + rise };
        if (Qp.x < -9 || Qp.x > 9 || Qp.y < -9 || Qp.y > 9) continue;
        const neg = [P.x, P.y, Qp.x, Qp.y].filter(v => v < 0).length;
        if (neg < 2) continue;
        return { form, P, Q: Qp, rise, run };
      }
    }
    const m = pick(SL.concat([q(4), q(-4)])), md = of(m).d;
    for (;;) {
      const run = rnd(2, 6);
      if (run % md !== 0) continue;
      const P = { x: rnd(1, 9), y: rnd(-5, 9) }, rise = Q.val(Q.mul(m, run)), Qp = { x: P.x + run, y: P.y + rise };
      if (Qp.y < -15 || Qp.y > 20) continue;
      return { form, m, P, Q: Qp, rise, run };
    }
  }
  function checkSlope(it, r) {
    if (it.form === 'miss') {
      const Y = q(it.Q.y), M = of(it.m), run = it.run;
      if (eq(r.y, Y)) return { ok: true };
      const w1 = add(it.P.y, M); if (!eq(w1, Y) && eq(r.y, w1)) return { code: 'nomul', cue: 'Multiply m by the change in x' };
      const w2 = sub(it.P.y, mul(M, run)); if (!eq(w2, Y) && eq(r.y, w2)) return { code: 'sign', cue: 'Check up or down' };
      const w3 = mul(M, run); if (!eq(w3, Y) && eq(r.y, w3)) return { code: 'noadd', cue: 'Add that to the first y' };
      const d = div(run, M); if (Q.of(d).d === 1 && !eq(add(it.P.y, d), Y) && eq(r.y, add(it.P.y, d))) return { code: 'divm', cue: 'Rise is m times the run' };
      return { code: 'other', cue: 'Rise = m · run' };
    }
    const S = q(it.rise, it.run);
    if (eq(r.m, S)) return { ok: true };
    if (it.form === 'scale') {
      const w = div(div(q(it.rise), it.ys), div(q(it.run), it.xs));
      if (!eq(w, S) && eq(r.m, w)) return { code: 'scale', cue: 'Read the axis scales' };
    }
    if (it.form === 'coords') {
      if (it.rise !== 0 && eq(r.m, neg(S))) return { code: 'order', cue: 'Same order top and bottom' };
      if (it.rise !== 0 && !eq(div(1, S), S) && eq(r.m, div(1, S))) return { code: 'top', cue: 'Change in y goes on top' };
      const den = it.P.x + it.Q.x;
      if (den !== 0) { const w = q(it.P.y + it.Q.y, den); if (!eq(w, S) && eq(r.m, w)) return { code: 'sub', cue: 'Subtract the coordinates' }; }
      if (it.run !== 1 && !eq(q(it.rise), S) && eq(r.m, q(it.rise))) return { code: 'div', cue: 'Divide the rise by the run' };
      return { code: 'other', cue: 'Change in y over change in x' };
    }
    if (it.rise !== 0 && eq(r.m, neg(S))) return { code: 'sign', cue: it.rise < 0 ? 'Down to the right: negative' : 'Up to the right: positive' };
    if (it.rise !== 0 && eq(r.m, q(it.run, it.rise))) return { code: 'recip', cue: 'Rise over run: up first' };
    if (it.rise !== 0 && it.run !== 1 && eq(r.m, q(it.rise))) return { code: 'rise', cue: 'Divide the rise by the run' };
    if (it.rise === 0) return { code: 'flat', cue: 'Flat line: rise is 0' };
    return { code: 'other', cue: 'Count the rise, then the run' };
  }

  /* LR3 equation -> graph. The student places two grid points. */
  function genGraph(n, lv = 2) {
    if (lv === 1) return genGraph1();
    if (lv === 3) return genGraph3();
    return genGraph2();
  }
  function genGraph2() {
    for (;;) {
      const m = pick(SLOPES), b = rnd(-4, 4), M = of(m);
      const p2 = { x: M.d, y: b + M.n };
      if (Math.abs(p2.y) > 6) continue;
      return { m: M, b };
    }
  }
  function genGraph1() {
    for (;;) {
      const m = pick([1, 2, 3, -1, -2]), b = rnd(-4, 4), M = of(m);
      const p2 = { x: M.d, y: b + M.n };
      if (Math.abs(p2.y) > 6) continue;
      return { m: M, b };
    }
  }
  function stepAt(M, b) {
    const d = of(M).d, n = of(M).n, a = { x: 0, y: b };
    for (const sgn of [1, -1]) { const p = { x: sgn * d, y: b + sgn * n }; if (Math.abs(p.x) <= 7 && Math.abs(p.y) <= 6) return [a, p]; }
    return null;
  }
  function genGraph3() {
    const form = pick(['rearr', 'std', 'first', 'pt']);
    if (form === 'rearr') {
      for (;;) {
        const m = pick(SL), M = of(m), k = rnd(2, 4), b = nz(-4, 4);
        if (k % M.d !== 0) continue;
        const at = stepAt(M, b);
        if (!at) continue;
        return { form, m: M, b, k, flip: chance(.5), at };
      }
    }
    if (form === 'std') {
      for (;;) {
        const p = nz(-6, 6), k = rnd(1, 3), b = nz(-4, 4);
        if (Q.gcd(Math.abs(p), k) !== 1) continue;
        const M = q(-p, k);
        if (!SL.some(v => eq(of(v), M))) continue;
        const a = { x: 0, y: b }, e1 = { x: k, y: b - p }, e2 = { x: -k, y: b + p };
        const at = Math.abs(e1.x) <= 7 && Math.abs(e1.y) <= 6 ? [a, e1] : Math.abs(e2.x) <= 7 && Math.abs(e2.y) <= 6 ? [a, e2] : null;
        if (!at) continue;
        return { form, m: M, b, p, k, c: k * b, at };
      }
    }
    if (form === 'first') {
      const whole = chance(.5);
      const m = pick(whole ? SL.filter(v => of(v).d === 1) : SL.filter(v => of(v).d > 1)), M = of(m);
      for (;;) {
        const b = nz(-4, 4);
        if (eq(of(b), M)) continue;
        const at = stepAt(M, b);
        if (!at) continue;
        return { form, m: M, b, at };
      }
    }
    for (;;) {
      const m = pick(SL), M = of(m), p = { x: nz(-5, 5), y: nz(-5, 5) };
      const b = sub(of(p.y), mul(M, p.x));
      if (b.d === 1 && Math.abs(b.n) <= 6) continue;
      const e1 = { x: p.x + M.d, y: p.y + M.n }, e2 = { x: p.x - M.d, y: p.y - M.n };
      const at = Math.abs(e1.x) <= 7 && Math.abs(e1.y) <= 6 ? [p, e1] : Math.abs(e2.x) <= 7 && Math.abs(e2.y) <= 6 ? [p, e2] : null;
      if (!at) continue;
      return { form, m: M, b, p, at };
    }
  }
  function onLine(it, p) { return eq(q(p.y), add(mul(it.m, p.x), it.b)); }
  function checkGraph(it, pts) {
    const [A, B] = pts;
    if (onLine(it, A) && onLine(it, B)) return { ok: true };
    const M = of(it.m);
    const lineOf = () => A.x === B.x ? null : { s: q(B.y - A.y, B.x - A.x), bb: sub(q(A.y), mul(q(B.y - A.y, B.x - A.x), A.x)) };
    if (it.form === 'pt') {
      if (!lineOf()) return { code: 'other', cue: 'Start at the point, then m' };
      const { s, bb } = lineOf(), through = onLine({ m: s, b: bb }, it.p);
      if (through && !eq(s, M) && eq(s, neg(M))) return { code: 'sign', cue: 'Right point. Up or down?' };
      if (through && !eq(s, M) && !eq(div(1, M), M) && eq(s, div(1, M))) return { code: 'recip', cue: 'Right point. Rise over run.' };
      if (through && !eq(s, M)) return { code: 'slope', cue: 'Right point. Check the slope.' };
      if (!through && eq(s, M)) return { code: 'b', cue: 'Right slope. Start at the point.' };
      return { code: 'other', cue: 'Start at the point, then m' };
    }
    if (it.form) {
      if (lineOf()) {
        const { s, bb } = lineOf();
        if (it.form === 'rearr') { if (eq(s, mul(M, it.k)) || eq(bb, mul(q(it.b), it.k))) return { code: 'divk', cue: 'Divide every term by ' + it.k }; }
        if (it.form === 'std') {
          if (eq(bb, q(it.b)) && eq(s, neg(M))) return { code: 'xsign', cue: 'Moving x changes its sign' };
          if (it.k !== 1 && eq(bb, q(it.c))) return { code: 'divk', cue: 'Divide every term by ' + it.k };
        }
        if (it.form === 'first' && M.d === 1 && eq(s, q(it.b)) && eq(bb, M)) return { code: 'swapped', cue: 'The x term gives the slope' };
      }
    }
    if (it.b !== 0 && pts.some(p => p.y === 0 && p.x === it.b) && !pts.some(p => p.x === 0 && p.y === it.b)) return { code: 'xaxis', cue: 'b goes on the y-axis' };
    if (A.x === B.x) return { code: 'vert', cue: 'Start at b, then rise and run' };
    const s = q(B.y - A.y, B.x - A.x), bb = sub(q(A.y), mul(s, A.x));
    const hasB = eq(bb, it.b), hasM = eq(s, it.m);
    if (hasM && it.b !== 0 && eq(bb, -it.b)) return { code: 'bsign', cue: 'Right slope. Check the sign of b.' };
    if (hasM) return { code: 'b', cue: 'Right slope. Start at b.' };
    if (hasB) {
      if (eq(s, neg(it.m))) return { code: 'sign', cue: 'Right start. Up or down?' };
      if (eq(s, div(1, it.m))) return { code: 'recip', cue: 'Right start. Rise over run.' };
      return { code: 'slope', cue: 'Right start. Check the slope.' };
    }
    return { code: 'other', cue: 'Start at b, then rise and run' };
  }

  /* LR3 graph -> equation. Two grid points on the line are marked. */
  function genRead(n, lv = 2) {
    if (lv === 1) return genRead1();
    if (lv === 3) return genRead3();
    return genRead2();
  }
  function readLat(M, b) {
    const lat = [];
    for (let x = -7; x <= 7; x++) { const y = add(mul(M, x), b); if (y.d === 1 && Math.abs(y.n) <= 6) lat.push({ x, y: y.n }); }
    return lat;
  }
  function genRead2() {
    for (;;) {
      const m = pick(SLOPES), M = of(m), b = rnd(-5, 5);
      if (Math.abs(M.n) > 3 || M.d > 3) continue;
      const lat = readLat(M, b);
      if (lat.length < 3) continue;
      let pts;
      if (chance(.5)) { const others = lat.filter(p => p.x !== 0); pts = [{ x: 0, y: b }, pick(others)]; }
      else { const others = lat.filter(p => p.x !== 0); if (others.length < 2) continue; const a = pick(others); const c = pick(others.filter(p => p.x !== a.x)); pts = [a, c]; }
      pts.sort((u, v) => u.x - v.x);
      const xi = div(-b, M);
      return { m: M, b, pts, xint: b !== 0 && xi.d === 1 && Math.abs(xi.n) <= 7 && xi.n !== b ? xi.n : null };
    }
  }
  function genRead1() {
    for (;;) {
      const M = of(pick([1, 2, 3, -1, -2, -3])), b = rnd(-5, 5), lat = readLat(M, b);
      const others = lat.filter(p => p.x !== 0);
      if (!others.length) continue;
      const pts = [{ x: 0, y: b }, pick(others)].sort((u, v) => u.x - v.x);
      const xi = div(-b, M);
      return { m: M, b, pts, xint: b !== 0 && xi.d === 1 && Math.abs(xi.n) <= 7 && xi.n !== b ? xi.n : null };
    }
  }
  function genRead3() {
    const form = pick(['scale', 'win', 'two', 'mpt']);
    if (form === 'scale') {
      for (;;) {
        const xs = pick([1, 2, 5]), ys = pick([2, 5, 10]);
        if (xs === ys) continue;
        const j = rnd(1, 8), b = j * ys;
        const m = chance(.5) ? q(nz(-10, 10)) : q(nz(-20, 20), 2);
        const pts = [];
        for (let i = 1; i <= 8; i++) { const x = i * xs, y = add(mul(m, x), b); if (y.d === 1 && y.n > 0 && y.n < 8 * ys && y.n % ys === 0) pts.push({ x, y: y.n }); }
        if (pts.length < 2) continue;
        const a = pick(pts), c = pick(pts.filter(p => p.x !== a.x));
        return { form, m, b, xs, ys, pts: [a, c].sort((u, v) => u.x - v.x) };
      }
    }
    if (form === 'win') {
      for (;;) {
        const ymin = rnd(-6, 6), ymax = ymin + 8, m = pick(SL), M = of(m), b = rnd(-6, 12);
        if (!(b < ymin || b > ymax)) continue;
        const pts = [];
        for (let x = 2; x <= 10; x++) { const y = add(mul(M, x), b); if (y.d === 1 && y.n >= ymin && y.n <= ymax) pts.push({ x, y: y.n }); }
        if (pts.length < 2) continue;
        const a = pick(pts), c = pick(pts.filter(p => p.x !== a.x));
        return { form, m: M, b, ymin, pts: [a, c].sort((u, v) => u.x - v.x) };
      }
    }
    if (form === 'two') {
      const MM = [-4, -3, -2, -1, 1, 2, 3, 4].concat(SL.filter(v => of(v).d === 2 || of(v).d === 3));
      for (;;) {
        const m = pick(MM), M = of(m), b = nz(-8, 9), pts = [];
        for (let x = 1; x <= 8; x++) { const y = add(mul(M, x), b); if (y.d === 1 && y.n >= -12 && y.n <= 20) pts.push({ x, y: y.n }); }
        if (pts.length < 2) continue;
        const a = pick(pts), c = pick(pts.filter(p => p.x !== a.x));
        return { form, m: M, b, pts: [a, c].sort((u, v) => u.x - v.x) };
      }
    }
    for (;;) {
      const m = pick(SL), M = of(m), b = nz(-9, 9), x = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].filter(v => v % M.d === 0));
      const y = add(mul(M, x), b);
      return { form, m: M, b, p: { x, y: y.n } };
    }
  }

  /* LR4 direct or partial, from a graph, a table or an equation. */
  function genVary(n, lv = 2) {
    if (lv === 1) return genVary1();
    if (lv === 3) return genVary3();
    return genVary2();
  }
  function genVary2() {
    const rep = pick(['graph', 'table', 'eq']), direct = chance(.5);
    const m = pick([1, 2, 3, 4, 5, 0.5, 1.5, 2.5, -2, -3]);
    const b = direct ? 0 : pick([2, 3, 4, 5, 6, 8, 10, -4]);
    const it = { rep, direct, m, b };
    if (rep === 'table') { it.xs = pick([[0, 1, 2, 3], [1, 2, 3, 4], [2, 4, 6, 8], [1, 3, 5, 7], [2, 3, 4, 5]]); it.ys = it.xs.map(x => Math.round((m * x + b) * 100) / 100); }
    if (rep === 'eq') it.form = b === 0 ? 'mx' : pick(['mxb', 'mxb', 'bmx']);
    return it;
  }
  function genVary1() {
    const rep = pick(['graph', 'table', 'eq']), direct = chance(.5);
    const m = pick([1, 2, 3, 4, 5]), b = direct ? 0 : pick([2, 3, 4, 5, 6, 8, 10]);
    const it = { rep, direct, m, b };
    if (rep === 'table') { it.xs = pick([[0, 1, 2, 3], [0, 2, 4, 6], [0, 1, 3, 5]]); it.ys = it.xs.map(x => m * x + b); }
    if (rep === 'eq') it.form = b === 0 ? 'mx' : pick(['mxb', 'mxb', 'bmx']);
    return it;
  }
  function genVary3() {
    const form = pick(['br', 'moved', 'std', 'gap', 'two']), direct = chance(.5);
    if (form === 'br') {
      const m = pick([-5, -4, -3, -2, 2, 3, 4, 5]), c = nz(-6, 6);
      for (;;) {
        const k = direct ? -m * c : chance(.5) ? m * c : (chance(.5) ? 1 : -1) * rnd(1, 4) - m * c;
        if (k === 0) continue;
        if (!direct && k === -m * c) continue;
        return { form, direct, m, b: m * c + k, c, k };
      }
    }
    if (form === 'moved') {
      const m = nz(-5, 5), c = nz(-9, 9);
      let d;
      if (direct) d = c;
      else d = chance(.5) ? -c : pick([-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== c));
      return { form, direct, m, b: d - c, c, d };
    }
    if (form === 'std') {
      let p, k;
      do { p = nz(-6, 6); k = nz(-6, 6); } while (p === k || Math.abs(p) === 1 || Math.abs(k) === 1);
      const c = direct ? 0 : nz(-6, 6);
      return { form, direct, m: q(-p, k), b: q(c, k), p, k, c };
    }
    if (form === 'gap') {
      const m = chance(.5) ? q(pick([2, 3, 4, 5])) : q(pick([1, 3, 5, 7, 9]), 2), b = direct ? 0 : pick([-4, -3, -2, 2, 3, 4]);
      for (;;) {
        const pool = m.d === 2 ? [2, 4, 6, 8, 10, 12] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const xs = shuffle(pool).slice(0, 4).sort((a, c) => a - c);
        if (xs[0] < 2) continue;
        const gs = [xs[1] - xs[0], xs[2] - xs[1], xs[3] - xs[2]];
        if (gs[0] === gs[1] && gs[1] === gs[2]) continue;
        const ys = xs.map(x => val(add(mul(m, x), b)));
        if (ys.some(y => !Number.isInteger(y))) continue;
        if (!direct && new Set(ys.map((y, i) => { const v = q(y, xs[i]); return v.n + '/' + v.d; })).size < 4) continue;
        return { form, direct, m, b, xs, ys };
      }
    }
    const m = rnd(2, 5), b = direct ? 0 : pick([-4, -3, -2, 2, 3, 4]);
    for (;;) {
      const xs = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
      const ys = xs.map(x => m * x + b);
      if (!direct && q(ys[0], xs[0]).n === q(ys[1], xs[1]).n && q(ys[0], xs[0]).d === q(ys[1], xs[1]).d) continue;
      return { form, direct, m, b, pts: [{ x: xs[0], y: ys[0] }, { x: xs[1], y: ys[1] }] };
    }
  }
  function checkVary(it, r) {
    if ((r.v === 'direct') === it.direct) return { ok: true };
    const wrong = it.direct ? 'saidpartial' : 'saiddirect';
    if (it.form === 'br' || it.form === 'moved') return { code: wrong, cue: it.direct ? 'Simplify: no number is left' : 'Simplify: a number is left' };
    if (it.form === 'std') return { code: wrong, cue: it.direct ? 'Put x = 0: y is 0' : 'Put x = 0: y is not 0' };
    if (it.form === 'gap' || it.form === 'two') return { code: wrong, cue: it.direct ? 'y ÷ x is the same: direct' : 'y ÷ x changes: partial' };
    return it.direct ? { code: 'saidpartial', cue: 'It starts at 0: direct' } : { code: 'saiddirect', cue: 'It starts at b, not 0: partial' };
  }

  return { SLOPES, genTable, checkRule, genSlope, checkSlope, genGraph, onLine, checkGraph, genRead, genVary, checkVary };
})();
/* ===================== MODEL END ===================== */

