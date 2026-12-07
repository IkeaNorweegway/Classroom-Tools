/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { q, val, eq, rnd, pick, chance, shuffle } = Q;
  const near = (g, x, t) => g != null && Math.abs(val(g) - x) <= (t == null ? .05 : t) + 1e-9;
  const ans1 = x => Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : (Math.round(x * 100) / 100).toString();
  const lv2 = lv => lv === 1 || lv === 3 ? lv : 2;
  const isW = x => Math.abs(x - Math.round(x)) < 1e-9;
  // no calculator: every answer is whole or ends in .5 or .25 (or 0.75), and every step can be done by hand
  const easy = x => isW(x * 4) && x > 0;

  /* SI1 solve a proportion */
  function genProp(n, lv) {
    lv = lv2(lv);
    if (lv === 1) { const a = rnd(2, 9), b = rnd(2, 9), k = rnd(2, 5); return a === b ? genProp(n, 1) : { form: 'num', a, b, d: b * k, v: a * k }; }
    if (lv === 3) {
      const form = pick(['cross', 'crossDen', 'shift']);
      for (;;) {
        if (form === 'shift') { const b = rnd(2, 9), d = rnd(2, 9), a = rnd(2, 12), c = rnd(1, 9); if (a * b % d || a * b / d - c <= 0 || b === d) continue; return { form, a, b, c, d, v: a * b / d - c }; }
        // the factor between the bottoms (or tops) is not whole: cross-multiply
        const a = rnd(2, 12), b = rnd(2, 12), m = rnd(2, 16); if (a === b || m % (form === 'cross' ? b : a) === 0) continue;
        if (form === 'cross') { if (a * m % b) continue; return { form, a, b, d: m, v: a * m / b }; }
        if (b * m % a) continue; return { form, a, b, c: m, v: b * m / a };
      }
    }
    for (;;) {
      const a = rnd(2, 12), b = rnd(2, 12); if (a === b) continue;
      const k = pick([2, 3, 4, 5, 1.5, 2.5]), form = pick(['num', 'num', 'den']);
      if (form === 'num') { const d = b * k; if (!Number.isInteger(d)) continue; return { form, a, b, d, v: a * d / b }; }
      const c = a * k; if (!Number.isInteger(c)) continue; return { form, a, b, c, v: b * c / a };
    }
  }
  function checkProp(it, r) {
    const g = r.v; if (near(g, it.v)) return { ok: true };
    if (it.form === 'shift' && near(g, it.a * it.b / it.d)) return { code: 'shift', cue: 'That’s x + ' + it.c + ': now − ' + it.c };
    if (it.form === 'shift' && near(g, it.a * it.d / it.b - it.c)) return { code: 'flip', cue: 'Cross-multiply: ' + it.d + '(x + ' + it.c + ') = ' + it.a + ' · ' + it.b };
    if (it.form === 'cross' && near(g, it.b * it.d / it.a)) return { code: 'flip', cue: 'Cross-multiply: ' + it.b + 'x = ' + it.a + ' · ' + it.d };
    if (it.form === 'crossDen' && near(g, it.a * it.c / it.b)) return { code: 'flip', cue: 'Cross-multiply: ' + it.a + 'x = ' + it.b + ' · ' + it.c };
    if ((it.form === 'num' || it.form === 'cross') && near(g, it.a + it.d - it.b)) return { code: 'add', cue: 'Multiply, don’t add' };
    if (it.form === 'num' && near(g, it.b * it.d / it.a)) return { code: 'flip', cue: 'Top to top, bottom to bottom' };
    if ((it.form === 'den' || it.form === 'crossDen') && near(g, it.b + it.c - it.a)) return { code: 'add', cue: 'Multiply, don’t add' };
    if (it.form === 'den' && near(g, it.a * it.c / it.b)) return { code: 'flip', cue: 'Top to top, bottom to bottom' };
    return { code: 'other', cue: 'Find the × factor, use it again' };
  }

  /* SI1 scale factor k = image ÷ original */
  function genScale(n, lv) {
    lv = lv2(lv);
    if (lv === 1) { const o = rnd(2, 12), k = pick([2, 3, 4]), form = pick(['k', 'img']); return { o, k, i: o * k, form, v: form === 'k' ? k : o * k }; }
    if (lv === 3) {
      const form = pick(['areaImg', 'kArea', 'chain']);
      if (form === 'areaImg') { const k = pick([2, 3, 4, 0.5, 1.5]), A = pick([4, 6, 8, 10, 12, 16, 20, 24]); return { form, k, A, v: k * k * A }; }
      if (form === 'kArea') { const k = pick([2, 3, 4, 5]), A = pick([3, 4, 5, 6, 8, 10]); return { form, k, A, B: k * k * A, v: k }; }
      const k1 = pick([2, 3, 0.5, 1.5]), k2 = pick([2, 4, 0.5, 3]), o = pick([4, 6, 8, 10, 12]); return k1 * k2 === 1 ? genScale(n, 3) : { form, k1, k2, o, v: k1 * k2 * o };
    }
    for (;;) {
      const o = rnd(2, 16), k = pick([2, 3, 4, 0.5, 0.25, 1.5, 2.5, 0.75]), i = o * k, form = pick(['k', 'k', 'img', 'orig']);
      if (!Number.isInteger(i * 4)) continue;
      return { o, k, i, form, v: form === 'k' ? k : form === 'img' ? i : o };
    }
  }
  function checkScale(it, r) {
    const g = r.v; if (near(g, it.v, .005)) return { ok: true };
    if (it.form === 'areaImg' && near(g, it.k * it.A)) return { code: 'area', cue: 'Areas scale by k²' };
    if (it.form === 'kArea' && near(g, it.k * it.k)) return { code: 'area', cue: 'That’s k²: take the root' };
    if (it.form === 'kArea' && near(g, 1 / it.k, .005)) return { code: 'flip', cue: 'k = image ÷ original' };
    if (it.form === 'chain' && near(g, (it.k1 + it.k2) * it.o)) return { code: 'add', cue: 'Multiply the factors' };
    if (it.form === 'chain' && (near(g, it.k1 * it.o) || near(g, it.k2 * it.o))) return { code: 'one', cue: 'Both enlargements: k₁ · k₂' };
    if (it.form === 'k' && near(g, it.o / it.i, .005)) return { code: 'flip', cue: 'k = image ÷ original' };
    if (it.form === 'img' && near(g, it.o / it.k)) return { code: 'div', cue: 'Image = k · original' };
    if (it.form === 'orig' && near(g, it.i * it.k)) return { code: 'mul', cue: 'Original = image ÷ k' };
    return { code: 'other', cue: it.form === 'areaImg' || it.form === 'kArea' ? 'area: image = k² · original' : 'image = k · original' };
  }

  /* SI2 missing side of similar triangles: △ABC ~ △DEF */
  const SIDES = [[3, 4, 5], [4, 6, 7], [5, 7, 8], [6, 8, 9], [4, 5, 6], [5, 6, 8], [7, 8, 10]];
  function genSide(n, lv) {
    lv = lv2(lv);
    if (lv === 3) {
      const form = pick(['reverse', 'nested', 'otherPair']), [p, qq, rr] = shuffle(pick(SIDES));
      if (form === 'nested') { const AD = rnd(2, 6), k = pick([2, 3, 1.5, 2.5]), DE = rnd(2, 8); if (!isW(AD * k) || !easy(DE * k)) return genSide(n, 3); return { form, AD, DB: AD * (k - 1), k, DE, v: DE * k }; }
      const k = pick([2, 3, 1.5, 2.5, 0.5]);
      // reverse: a DEF side is given, find the matching ABC side (÷ k). otherPair: k comes from BC and EF, find DE.
      if (form === 'reverse') { const ask = pick(['BC', 'CA']); return { form, AB: p, BC: qq, CA: rr, k, DE: p * k, ask, v: ask === 'BC' ? qq : rr }; }
      return { form, AB: p, BC: qq, CA: rr, k, EF: qq * k, ask: 'DE', v: p * k };
    }
    const [p, qq, rr] = shuffle(pick(SIDES)), k = lv === 1 ? pick([2, 3]) : pick([2, 3, 1.5, 2.5, 0.5]), ask = pick(['EF', 'DF']);
    return { AB: p, BC: qq, CA: rr, k, DE: p * k, ask, v: (ask === 'EF' ? qq : rr) * k };
  }
  function checkSide(it, r) {
    const g = r.v; if (near(g, it.v)) return { ok: true };
    if (it.form === 'nested') {
      if (near(g, it.DE * it.DB / it.AD)) return { code: 'part', cue: 'Use the whole side: AB = AD + DB' };
      if (near(g, it.DE + it.DB)) return { code: 'add', cue: 'Multiply by k, don’t add' };
      if (near(g, it.DE / it.k)) return { code: 'flip', cue: 'BC is the bigger one: × k' };
      return { code: 'other', cue: 'k = AB ÷ AD, then BC = k · DE' };
    }
    if (it.form === 'reverse') {
      if (near(g, it.v * it.k * it.k)) return { code: 'flip', cue: 'Back to ABC: ÷ k' };
      if (near(g, (it.ask === 'BC' ? it.CA : it.BC))) return { code: 'match', cue: it.ask + ' matches ' + (it.ask === 'BC' ? 'EF' : 'FD') };
      return { code: 'other', cue: 'ABC side = DEF side ÷ k' };
    }
    if (it.form === 'otherPair') {
      if (near(g, it.AB / it.k)) return { code: 'flip', cue: 'k = EF ÷ BC' };
      if (near(g, it.AB + it.EF - it.BC)) return { code: 'add', cue: 'Multiply by k, don’t add' };
      return { code: 'other', cue: 'k = EF ÷ BC, then DE = k · AB' };
    }
    const base = it.ask === 'EF' ? it.BC : it.CA, other = it.ask === 'EF' ? it.CA : it.BC;
    if (near(g, base / it.k)) return { code: 'flip', cue: 'k = DEF side ÷ ABC side' };
    if (near(g, other * it.k)) return { code: 'match', cue: it.ask + ' matches ' + (it.ask === 'EF' ? 'BC' : 'CA') };
    if (near(g, base + (it.DE - it.AB))) return { code: 'add', cue: 'Multiply by k, don’t add' };
    return { code: 'other', cue: 'k = DE ÷ AB, then × k' };
  }

  /* SI2 congruent, similar or neither? */
  function genSim(n, lv) {
    lv = lv2(lv);
    if (lv === 1) { const kind = pick(['cong', 'sim', 'neither']), a = [rnd(2, 6), rnd(2, 6)]; if (a[0] === a[1]) a[1] += 1; const k = pick([2, 3]); const b = kind === 'cong' ? a.slice() : a.map(x => x * k); if (kind === 'neither') b[rnd(0, 1)] += 1; return { kind, shape: 'rect', a, b }; }
    if (lv === 3) {
      // triangles, the second listed in a different order: sort both before comparing; 'neither' has two ratios that match
      const kind = pick(['cong', 'sim', 'sim', 'neither', 'neither']), a = pick(SIDES).slice(), k = pick([2, 3, 1.5, 0.5, 2.5]);
      let b = kind === 'cong' ? a.slice() : a.map(x => x * k);
      if (kind === 'neither') { b[2] += pick([1, 2, -1]); if (b[2] >= b[0] + b[1] || b[2] <= b[1] - b[0]) b[2] = b[1] + .5 * (b[0] > 1 ? 1 : 0) + 1; }
      return { kind, shape: 'tri', form: 'order', a, b, perm: shuffle([0, 1, 2]) };
    }
    const kind = pick(['cong', 'sim', 'sim', 'neither', 'neither']), shape = pick(['rect', 'tri']);
    const a = shape === 'rect' ? [rnd(2, 8), rnd(2, 8)] : pick(SIDES).slice();
    if (shape === 'rect' && a[0] === a[1]) a[1] += 1;
    let b;
    if (kind === 'cong') b = a.slice();
    else { const k = pick([2, 3, 1.5, 0.5, 2.5]); b = a.map(x => x * k); if (kind === 'neither') { const i = rnd(0, b.length - 1); b[i] += pick([1, 2, -1]); if (b[i] <= 0) b[i] += 3; } }
    return { kind, shape, a, b };
  }
  function checkSim(it, r) {
    if (r.v === it.kind) return { ok: true };
    if (it.form === 'order' && it.kind === 'neither' && r.v === 'sim') return { code: 'two', cue: 'Two ratios match, the third does not' };
    if (it.form === 'order' && it.kind !== 'neither' && r.v === 'neither') return { code: 'order', cue: 'Match smallest to smallest first' };
    return { code: 'pick', cue: { cong: 'Same size and shape: congruent', sim: 'Every ratio the same: similar', neither: 'Ratios differ: not similar' }[it.kind] };
  }

  /* SI3 which test? AA, SSS, SAS or not enough (SSA) */
  // v: the vertex with the marked angle (SAS: between the two marked sides; none: next to them but not between).
  // The second triangle is turned (rot, degrees) and sometimes flipped, so position gives nothing away.
  function genRule(n, lv) {
    lv = lv2(lv);
    const rule = lv === 1 ? pick(['AA', 'SSS']) : pick(['AA', 'SSS', 'SAS', 'none']), k = lv === 1 ? pick([2, 3]) : pick([2, 1.5, 3, 0.5]), A1 = rnd(35, 75), B1 = rnd(35, 70);
    const s = shuffle(pick(SIDES));
    // Level 3: the copy is always turned (and often flipped); an AA pair shows different angles, so the third is worked out
    const third = lv === 3 && rule === 'AA';
    return { rule, k, A1, B1, s, v: rnd(0, 2), rot: lv === 1 ? 0 : lv === 3 ? pick([35, -35, 60, -60, 120, 180, -120]) : pick([0, 0, 25, -25, 50, -50, 180]), flip: lv === 3 ? chance(.5) : lv === 1 ? false : chance(.3), form: third ? 'third' : undefined };
  }
  function checkRule(it, r) {
    if (r.v === it.rule) return { ok: true };
    if (it.form === 'third' && r.v === 'none') return { code: 'third', cue: 'Find the third angle: 180° − the two' };
    return { code: 'pick', cue: { AA: 'Two angles match: AA', SSS: 'All three sides in the same ratio: SSS', SAS: 'Angle between the two sides: SAS', none: 'Angle not between the sides: not enough' }[it.rule] };
  }

  /* SI4 shadows */
  // Every level: the stick's height and shadow give a friendly factor, so H works out by hand (whole or .5).
  function genShadow(n, lv) {
    lv = lv2(lv);
    for (;;) {
      if (lv === 3 && chance(.5)) {
        if (chance(.5)) { const h = pick([1.5, 1.6, 1.8, 2]), d1 = pick([1, 1.5, 2, 2.5, 3]), d2 = rnd(4, 30), v = h * d2 / d1; if (v >= 4 && v <= 30 && easy(v)) return { form: 'mirror', h, d1, d2, v }; continue; }
        const h = pick([1.5, 2]), s = pick([1, 1.5, 2.5, 3, 4]), H = rnd(4, 24), v = s * H / h; if (v >= 3 && v <= 40 && easy(v) && h !== s) return { form: 'findS', h, s, H, v }; continue;
      }
      const h = lv === 1 ? pick([1, 2]) : pick([1, 1.2, 1.5, 1.6, 1.8, 2]), s = lv === 1 ? pick([1, 2, 4]) : pick([1.2, 1.5, 2, 2.4, 3]), S = lv === 1 ? 2 * rnd(2, 12) : rnd(4, 30), v = h * S / s;
      if (v >= 3 && v <= 30 && (lv === 1 ? isW(v) : easy(v)) && h !== s) return { h, s, S, v };
    }
  }
  function checkShadow(it, r) {
    const g = r.v; if (near(g, it.v, Math.max(.05, it.v * .01))) return { ok: true };
    if (it.form === 'mirror') { if (near(g, it.h * it.d1 / it.d2, .05) || near(g, it.d1 * it.d2 / it.h, .05)) return { code: 'flip', cue: 'Height ÷ distance is the same on both sides' }; return { code: 'other', cue: 'h ÷ ' + it.d1 + ' = H ÷ ' + it.d2 }; }
    if (it.form === 'findS') { if (near(g, it.h * it.H / it.s, .05) || near(g, it.H * it.h * it.s, .05)) return { code: 'flip', cue: 'Shadow ÷ height is the same for both' }; return { code: 'other', cue: 'S ÷ ' + it.H + ' = ' + it.s + ' ÷ ' + it.h }; }
    if (near(g, it.h * it.s / it.S, .05) || near(g, it.s * it.S / it.h, Math.max(.05, it.s * it.S / it.h * .01))) return { code: 'flip', cue: 'Height ÷ shadow is the same for both' };
    return { code: 'other', cue: 'h ÷ shadow = H ÷ Shadow' };
  }

  /* SI4 map scale 1 : n, map length in cm, real length in m */
  function genMap(n, lv) {
    lv = lv2(lv);
    if (lv === 1) { const N = pick([100, 1000]), m = rnd(2, 12); return { n: N, m, v: m * N / 100 }; }
    if (lv === 3) {
      const form = pick(['toMap', 'findN', 'km']), N = pick([1000, 2000, 2500, 5000, 10000, 25000, 50000]), m = rnd(2, 16) / 2;
      if (form === 'toMap') return { form, n: N, m, real: m * N / 100, v: m };
      if (form === 'findN') return { form, n: N, m, real: m * N / 100, v: N };
      const N2 = pick([50000, 100000, 200000, 250000]); return { form, n: N2, m, v: m * N2 / 100000 };
    }
    const N = pick([500, 1000, 2000, 2500, 5000, 10000, 25000, 50000]), m = rnd(3, 24) / 2; return { n: N, m, v: m * N / 100 };
  }
  function checkMap(it, r) {
    const g = r.v; if (near(g, it.v, .005)) return { ok: true };
    if (it.form === 'toMap') { if (near(g, it.real / it.n, .0005) || near(g, it.real * it.n / 100, .5)) return { code: 'div', cue: 'Metres to cm (× 100), then ÷ ' + it.n }; if (near(g, it.real * 100, .5)) return { code: 'scale', cue: 'Now ÷ ' + it.n + ' for the map' }; return { code: 'other', cue: 'real cm ÷ ' + it.n }; }
    if (it.form === 'findN') { if (near(g, it.real / it.m, .5)) return { code: 'cm', cue: 'Same units first: metres → cm' }; if (near(g, it.m / (it.real * 100), .0005)) return { code: 'flip', cue: 'n = real cm ÷ map cm' }; return { code: 'other', cue: 'n = real cm ÷ map cm' }; }
    if (it.form === 'km') { if (near(g, it.m * it.n / 100, .5)) return { code: 'unit', cue: 'That’s metres: ÷ 1000 for km' }; if (near(g, it.m * it.n, .5)) return { code: 'cm', cue: 'That’s cm: ÷ 100 000 for km' }; return { code: 'other', cue: 'map cm · ' + it.n + ' ÷ 100 000' }; }
    if (near(g, it.m * it.n, .5)) return { code: 'cm', cue: 'That’s cm: ÷ 100 for metres' };
    if (near(g, it.m * it.n / 1000, .005) || near(g, it.m * it.n / 10, .05)) return { code: 'unit', cue: '100 cm in a metre' };
    if (near(g, it.m / it.n, .001)) return { code: 'div', cue: 'Real = map · ' + it.n };
    return { code: 'other', cue: 'map cm · ' + it.n + ', then ÷ 100' };
  }

  return { near, ans1, genProp, checkProp, genScale, checkScale, genSide, checkSide, genSim, checkSim, genRule, checkRule, genShadow, checkShadow, genMap, checkMap };
})();
/* ===================== MODEL END ===================== */

