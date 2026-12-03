/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { val, rnd, pick, chance } = Q;
  // Seeded normal-ish noise from the kit's random (sum of three uniforms).
  const noise = () => (rnd(0, 1000) + rnd(0, 1000) + rnd(0, 1000)) / 1500 - 1;
  function corr(pts) {
    const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
    let sxy = 0, sxx = 0, syy = 0; pts.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; });
    return { r: sxy / Math.sqrt(sxx * syy), m: sxy / sxx, b: my - sxy / sxx * mx, mx, my };
  }
  // n points with x in [1, 10] and y in roughly [0, 100]
  function cloud(slope, spread, n) {
    const pts = [];
    for (let i = 0; i < (n || 14); i++) { const x = Math.round((1 + 9 * rnd(0, 1000) / 1000) * 10) / 10; const y = slope === 0 ? 20 + 60 * rnd(0, 1000) / 1000 : 50 + slope * (x - 5.5) * 8 + spread * noise() * 25; pts.push([x, Math.max(2, Math.min(98, Math.round(y)))]); }
    return pts;
  }
  const sse = (pts, m, b) => pts.reduce((s, [x, y]) => s + (y - (m * x + b)) ** 2, 0);
  // Levels: 1 warm-up, 2 the original items (also what gen(n) with no level gives), 3 harder forms within the notes.
  const lv2 = lv => lv === 1 || lv === 3 ? lv : 2;

  /* ST1 one variable or two? */
  const BI = [['Height (cm)', 'Arm span (cm)', [150, 185], [148, 190]], ['Hours studied', 'Test score', [0, 6], [40, 98]], ['Temperature (°C)', 'Visitors', [12, 34], [40, 360]], ['Age (years)', 'Reaction time (ms)', [12, 70], [180, 320]]];
  const UNI = [['Height (cm)', null, [140, 190]], ['Test score', null, [40, 100]], ['Student', 'Shoe size', [5, 12]], ['Player', 'Goals', [0, 30]], ['Pumpkin mass (kg)', null, [3, 40]]];
  const NAMES = ['Ana', 'Ben', 'Cy', 'Dev', 'Eli'];
  function biRows(ra, rb) { const rows = []; for (let i = 0; i < 5; i++) { const t = rnd(0, 100) / 100; rows.push([Math.round(ra[0] + t * (ra[1] - ra[0])), Math.round(rb[0] + (t * .7 + .3 * rnd(0, 100) / 100) * (rb[1] - rb[0]))]); } return rows; }
  function genVars(n, lv) {
    lv = lv2(lv);
    if (lv === 1) {   // plain tables: one measured column or two, no label column
      if (chance(.5)) { const [a, b, ra, rb] = pick(BI); return { ans: 'bi', cols: [a, b], rows: biRows(ra, rb), form: 'plain' }; }
      const [a, , rg] = pick(UNI.filter(u => !u[1])), rows = []; for (let i = 0; i < 5; i++) rows.push([rnd(rg[0], rg[1])]);
      return { ans: 'uni', cols: [a], rows, form: 'plain' };
    }
    if (lv === 3) {   // a label column (names or jersey numbers) beside one or two measured columns
      const form = pick(['name2', 'jersey2', 'name1', 'jersey1']), jersey = form[0] === 'j';
      const ids = jersey ? Q.shuffle([4, 7, 11, 18, 23, 31, 44, 52, 66, 88, 91, 10, 15, 27]).slice(0, 5) : NAMES.slice();
      const idName = jersey ? 'Jersey #' : 'Player';
      if (form.endsWith('2')) { const [a, b, ra, rb] = pick(BI); return { ans: 'bi', form, cols: [idName, a, b], rows: biRows(ra, rb).map((r, i) => [ids[i], ...r]), idCol: true }; }
      const [a, , rg] = pick(UNI.filter(u => !u[1]).concat([['Goals', null, [0, 30]]])), rows = [];
      for (let i = 0; i < 5; i++) rows.push([ids[i], rnd(rg[0], rg[1])]);
      return { ans: 'uni', form, cols: [idName, a], rows, idCol: true };
    }
    if (chance(.5)) { const [a, b, ra, rb] = pick(BI); const rows = []; for (let i = 0; i < 5; i++) { const t = rnd(0, 100) / 100; rows.push([Math.round(ra[0] + t * (ra[1] - ra[0])), Math.round(rb[0] + (t * .7 + .3 * rnd(0, 100) / 100) * (rb[1] - rb[0]))]); } return { ans: 'bi', cols: [a, b], rows }; }
    const [a, b, rg] = pick(UNI), rows = [];
    for (let i = 0; i < 5; i++) { const v = rnd(rg[0], rg[1]); rows.push(b ? [a === 'Student' ? 'ABCDE'[i] : NAMES[i], v] : [v]); }
    return { ans: 'uni', cols: b ? [a, b] : [a], rows, idCol: !!b };
  }
  function checkVars(it, r) {
    if (r.v === it.ans) return { ok: true };
    const jersey = it.form && it.form[0] === 'j';
    if (it.ans === 'bi') return { code: 'saiduni', cue: it.idCol ? 'Labels aside, two measured: bivariate' : 'Two things measured on each: bivariate' };
    return { code: it.idCol ? 'label' : 'saidbi', cue: jersey ? 'Jersey numbers are labels: univariate' : it.idCol ? 'Names aren’t measured: one variable' : 'One thing measured: univariate' };
  }

  /* ST2 direction and strength */
  function genDir(n, lv) {
    lv = lv2(lv);
    if (lv === 1) for (;;) {   // strong trends, or a clear cloud
      const ans = pick(['pos', 'neg', 'none']), pts = cloud(ans === 'pos' ? 1 : ans === 'neg' ? -1 : 0, .45), { r } = corr(pts);
      if (ans === 'none' ? Math.abs(r) < .15 : (ans === 'pos' ? r > .85 : r < -.85)) return { ans, pts };
    }
    if (lv === 3) for (;;) {   // a weak trend with one outlier against it, or no trend
      const ans = pick(['pos', 'neg', 'none']), sgn = ans === 'pos' ? 1 : ans === 'neg' ? -1 : 0, pts = cloud(sgn, 1.6, 13);
      if (ans !== 'none') pts.push(sgn > 0 ? [rnd(85, 100) / 10, rnd(4, 14)] : [rnd(85, 100) / 10, rnd(86, 96)]);
      const { r } = corr(pts);
      if (ans === 'none' ? Math.abs(r) < .2 : (ans === 'pos' ? r > .3 && r < .65 : r < -.3 && r > -.65)) return { ans, pts, form: ans === 'none' ? 'cloud' : 'outlier' };
    }
    for (;;) {
      const ans = pick(['pos', 'neg', 'none']), pts = cloud(ans === 'pos' ? 1 : ans === 'neg' ? -1 : 0, chance(.5) ? .5 : 1);
      const { r } = corr(pts);
      if (ans === 'none' ? Math.abs(r) < .2 : (ans === 'pos' ? r > .6 : r < -.6)) return { ans, pts };
    }
  }
  function checkDir(it, r) {
    if (r.v === it.ans) return { ok: true };
    if (it.form === 'outlier' && r.v === 'none') return { code: 'outlier', cue: 'One outlier; the rest still trend' };
    return { code: 'pick', cue: { pos: 'Up to the right: positive', neg: 'Down to the right: negative', none: 'No up or down trend: none' }[it.ans] };
  }
  function genStrength(n, lv) {
    lv = lv2(lv);
    if (lv === 1) for (;;) {   // very strong or very weak
      const ans = pick(['strong', 'weak']), pts = cloud(pick([1, -1]), ans === 'strong' ? .2 : 2.2), a = Math.abs(corr(pts).r);
      if (ans === 'strong' ? a > .95 : a > .25 && a < .5) return { ans, pts };
    }
    if (lv === 3) for (;;) {   // strength and direction together
      const st = pick(['strong', 'weak']), sign = pick([1, -1]), pts = cloud(sign, st === 'strong' ? .25 : 1.6), { r } = corr(pts), a = Math.abs(r);
      if (st === 'strong' ? a > .9 : a > .3 && a < .62) return { ans: st + '.' + (sign > 0 ? 'pos' : 'neg'), pts, form: 'both' };
    }
    for (;;) {
      const ans = pick(['strong', 'weak']), sign = pick([1, -1]), pts = cloud(sign, ans === 'strong' ? .25 : 1.6);
      const { r } = corr(pts), a = Math.abs(r);
      if (ans === 'strong' ? a > .92 : a > .3 && a < .62) return { ans, pts };
    }
  }
  function checkStrength(it, r) {
    if (r.v === it.ans) return { ok: true };
    if (it.form === 'both') {
      const [s1, d1] = it.ans.split('.'), [s2] = String(r.v).split('.');
      if (s1 === s2) return { code: 'dir', cue: d1 === 'pos' ? 'Right strength; it goes up: positive' : 'Right strength; it goes down: negative' };
      return { code: 'strength', cue: s1 === 'strong' ? 'Points hug a line: strong' : 'Points spread wide: weak' };
    }
    return { code: 'pick', cue: it.ans === 'strong' ? 'Points hug a line: strong' : 'Points spread wide: weak' };
  }

  /* ST3 which line fits best? */
  function genFit(n, lv) {
    lv = lv2(lv);
    for (;;) {
      const sign = pick([1, -1]), pts = cloud(sign, lv === 1 ? .4 : .55), { r, m, b, mx, my } = corr(pts);
      if (Math.abs(r) < .8) continue;
      const above = pts.filter(([x, y]) => y > m * x + b).length;
      if (Math.abs(2 * above - pts.length) > 2) continue;   // the best line also balances points above and below
      const xs = pts.map(p => p[0]), lo = pts[xs.indexOf(Math.min(...xs))], hi = pts[xs.indexOf(Math.max(...xs))];
      const fl = { m: (hi[1] - lo[1]) / (hi[0] - lo[0]), kind: 'firstlast' }; fl.b = lo[1] - fl.m * lo[0];
      const k = pts.reduce((s, [x, y]) => s + x * y, 0) / pts.reduce((s, [x]) => s + x * x, 0), org = { m: k, b: 0, kind: 'origin' };
      const st = { m: m * 1.8, kind: 'steep' }; st.b = my - st.m * mx;
      const best = { m, b, kind: 'best' }, e0 = sse(pts, m, b);
      if (lv === 1) {   // the best line and one clearly worse one
        const pool = [fl, org, st].filter(L => sse(pts, L.m, L.b) > e0 * 3);
        if (!pool.length) continue;
        const lines = Q.shuffle([best, pick(pool)]);
        return { pts, lines, ans: String(lines.indexOf(best)), form: 'two' };
      }
      if (lv === 3) {   // closer lines, and one with the right slope that sits too high or too low
        const sd = Math.sqrt(e0 / pts.length), up = chance(.5), sh = { m, b: b + (up ? 1 : -1) * sd * 1.4, kind: up ? 'high' : 'low' };
        const side = pts.filter(([x, y]) => up ? y < sh.m * x + sh.b : y > sh.m * x + sh.b).length;
        if (side < pts.length * .75) continue;
        const pool = [fl, org, st].filter(L => sse(pts, L.m, L.b) > e0 * 1.3);
        if (!pool.length) continue;
        const lines = Q.shuffle([best, sh, pick(pool)]);
        return { pts, lines, ans: String(lines.indexOf(best)), form: 'close' };
      }
      const pool = [fl, org, st].filter(L => sse(pts, L.m, L.b) > e0 * 1.6);
      if (pool.length < 2) continue;
      const lines = Q.shuffle([best, ...Q.shuffle(pool).slice(0, 2)]);
      return { pts, lines, ans: String(lines.indexOf(best)) };
    }
  }
  function checkFit(it, r) {
    if (r.v === it.ans) return { ok: true };
    const L = it.lines[+r.v];
    return { code: L.kind, cue: { firstlast: 'First to last ignores the middle', origin: 'It doesn’t have to pass 0', steep: 'Balance points above and below', high: 'Most points below it: too high', low: 'Most points above it: too low' }[L.kind] };
  }

  /* ST4 read a prediction from the line; interpolation or extrapolation */
  function genPredict(n, lv) {
    lv = lv2(lv);
    if (lv === 3) for (;;) {   // the equation of the line is given: work out y exactly
      const m = pick([1, -1]) * pick([2, 3, 4, 5, 6, 7, 8, 2.5, 3.5]), b = rnd(-10, 100);
      if (Math.min(m + b, 10 * m + b) < 5 || Math.max(m + b, 10 * m + b) > 95) continue;
      const x = rnd(2, 9) + pick([0, 0, .5]), v = m * x + b;
      if (v * 10 % 1 || Math.abs(b) < 2) continue;
      const pts = []; for (let i = 0; i < 14; i++) { const px = Math.round((1 + 9 * rnd(0, 1000) / 1000) * 10) / 10; pts.push([px, Math.max(2, Math.min(98, Math.round(m * px + b + noise() * 10)))]); }
      return { pts, m, b, x, v, form: 'eq' };
    }
    for (;;) {
      const sign = pick([1, -1]), pts = cloud(sign, .6), { r, m, b } = corr(pts);
      if (Math.abs(r) < .75) continue;
      const x = rnd(2, 9), y = m * x + b;
      if (y < 5 || y > 95) continue;
      if (lv === 1 && Math.abs(y - Math.round(y / 10) * 10) > 1.5) continue;   // the reading lands near a grid line
      return { pts, m, b, x, v: y };
    }
  }
  function checkPredict(it, r) {
    const g = val(r.v);
    if (it.form === 'eq') {
      if (Math.abs(g - it.v) < .01) return { ok: true };
      if (Math.abs(g - it.m * it.x) < .01) return { code: 'noB', cue: 'Multiply, then add b too' };
      if (Math.abs(g - (it.m * it.x - it.b)) < .01) return { code: 'signB', cue: 'Watch the sign of b' };
      if (Math.abs(g - it.v) <= 4) return { code: 'read', cue: 'Use the equation: exact answer' };
      return { code: 'other', cue: 'y = m times x, plus b' };
    }
    if (Math.abs(g - it.v) <= 4) return { ok: true };
    if (it.pts.some(p => Math.abs(p[0] - it.x) < .3 && Math.abs(p[1] - g) <= 2)) return { code: 'point', cue: 'Read the line, not a point' };
    return { code: 'other', cue: 'Up from x to the line, then across' };
  }
  function genRange(n, lv) {
    lv = lv2(lv);
    const pts = cloud(pick([1, -1]), .6), xs = pts.map(p => p[0]), lo = Math.min(...xs), hi = Math.max(...xs), inside = chance(.5);
    const r1 = k => Math.round(k * 10) / 10;
    if (lv === 1) {   // clearly in the middle, or well past an end
      const x = inside ? r1(lo + (hi - lo) * (.3 + .4 * rnd(0, 100) / 100)) : (lo < 2.2 || chance(.5) ? r1(hi + 1.5 + rnd(0, 10) / 10) : r1(lo - 1.5 - rnd(0, 5) / 10));
      const { m, b } = corr(pts);
      return { pts, lo, hi, x, m, b, ans: x >= lo && x <= hi ? 'inter' : 'extra' };
    }
    if (lv === 3) {   // close to an end: just inside, at the end itself, or just past it; the data range is given
      const end = pick(['lo', 'hi']), e = end === 'lo' ? lo : hi, dir = end === 'lo' ? -1 : 1, how = pick(['in', 'at', 'out', 'out']);
      const x = how === 'at' ? e : how === 'in' ? r1(e - dir * rnd(1, 4) / 10) : r1(e + dir * rnd(2, 6) / 10);
      if (x < 0 || x > 12) return genRange(n, 3);
      const { m, b } = corr(pts);
      return { pts, lo, hi, x, m, b, ans: x >= lo && x <= hi ? 'inter' : 'extra', form: how === 'at' ? 'at' : 'edge' };
    }
    const x = inside ? Math.round((lo + (hi - lo) * (.15 + .7 * rnd(0, 100) / 100)) * 10) / 10 : (chance(.5) ? Math.round((hi + 1 + rnd(0, 20) / 10) * 10) / 10 : Math.max(0, Math.round((lo - 0.6 - rnd(0, 6) / 10) * 10) / 10));
    const { m, b } = corr(pts);
    return { pts, lo, hi, x, m, b, ans: x >= lo && x <= hi ? 'inter' : 'extra' };
  }
  function checkRange(it, r) {
    if (r.v === it.ans) return { ok: true };
    if (it.form === 'at') return { code: 'end', cue: 'The end is inside: interpolation' };
    return it.ans === 'inter' ? { code: 'pick', cue: 'Inside the data: interpolation' } : { code: 'pick', cue: 'Outside the data: extrapolation' };
  }

  return { corr, sse, genVars, checkVars, genDir, checkDir, genStrength, checkStrength, genFit, checkFit, genPredict, checkPredict, genRange, checkRange };
})();
/* ===================== MODEL END ===================== */

