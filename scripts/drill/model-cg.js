/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { val, rnd, pick, chance, shuffle } = Q;
  const near = (g, x, tol) => g != null && Math.abs(val(g) - x) <= (tol == null ? .05 : tol) + 1e-9;
  const ans1 = x => Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : (Math.round(x * 10) / 10).toFixed(1);
  const lv2 = lv => lv === 1 || lv === 3 ? lv : 2;

  /* CG1 name the part */
  const KINDS = ['radius', 'diameter', 'chord', 'tangent'];
  const CUE = { radius: 'Centre to the circle: radius', diameter: 'Through the centre: diameter', chord: 'Misses the centre: a chord', tangent: 'Touches at one point: tangent' };
  // L1 one part alone, never a near-diameter chord. L2 chords are sometimes nearly diameters (the trap); a faint second
  // part is sometimes drawn to ignore. L3 all four parts in one colour, named by letters; the chord nearly passes through O.
  function genName(n, lv) {
    lv = lv2(lv);
    const kind = pick(KINDS), a = rnd(0, 359);
    if (lv === 1) return { kind, a, span: rnd(60, 130), extra: null };
    if (lv === 3) {
      const L = shuffle('ABCDEFGHJKLMNQRS'.split('')), turn = chance(.5) ? 1 : -1, span = rnd(150, 168);
      // Points on the circle at least 30° apart: diameter 0 and 180, chord 60 and 60 + span, radius 120, tangent 290.
      const at = k => a + turn * k;
      const parts = {
        radius: { ends: ['O', L[0]], angs: [at(120)] },
        diameter: { ends: [L[1], L[2]], angs: [at(0), at(180)] },
        chord: { ends: [L[3], L[4]], angs: [at(60), at(60 + span)] },
        tangent: { ends: [L[5], L[6]], angs: [at(290)] }
      };
      const e = parts[kind].ends, lab = chance(.5) ? e[1] + e[0] : e[0] + e[1];
      return { form: 'lab', kind, a, turn, span, parts, lab };
    }
    const span = chance(.4) ? rnd(150, 170) : rnd(40, 140);
    return { kind, a, span, extra: chance(.5) ? pick(KINDS.filter(k => k !== kind)) : null, ea: a + rnd(70, 290), espan: rnd(60, 140) };
  }
  function checkName(it, r) {
    if (r.v === it.kind) return { ok: true };
    if (it.form === 'lab' && it.kind === 'chord' && r.v === 'diameter') return { code: 'is-chord', cue: 'Nearly, but it misses O: chord' };
    return { code: 'is-' + it.kind, cue: CUE[it.kind] };
  }

  /* CG2 chords: the perpendicular from the centre halves the chord. r² = d² + (c/2)². Whole numbers at every level. */
  const TRI = [[5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6], [13, 5, 12], [13, 12, 5], [17, 8, 15], [17, 15, 8], [15, 9, 12], [15, 12, 9],
    [25, 7, 24], [25, 24, 7], [25, 15, 20], [25, 20, 15], [20, 12, 16], [20, 16, 12], [26, 10, 24], [26, 24, 10]];
  const BY_R = {}; TRI.forEach(t => { (BY_R[t[0]] = BY_R[t[0]] || []).push(t); });
  // lab: what is written on the picture: 'v' its value, '?' the unknown; a part left out is not written
  // (the half chord shows as a hint after). Keys r, d, c (chord), h (half chord).
  function genChord(n, lv) {
    lv = lv2(lv);
    if (lv === 1) {
      const k = rnd(1, 3), [r, d, h] = pick([[5, 3, 4], [5, 4, 3]]).map(x => x * k);
      const form = pick(['full', 'half', 'legD', 'legH']);
      const lab = { full: { h: 'v', c: '?' }, half: { c: 'v', h: '?' }, legD: { r: 'v', h: 'v', d: '?' }, legH: { r: 'v', d: 'v', h: '?' } }[form];
      const v = { full: 2 * h, half: h, legD: d, legH: h }[form];
      return { r, d, h, form, v, lab };
    }
    if (lv === 3) {
      const form = pick(['same', 'opp', 'gap', 'diam']);
      if (form === 'same' || form === 'opp') {
        // two chords of one circle; on the same side they sit at least a quarter of r apart, so the picture can show the gap
        const pairs = []; Object.keys(BY_R).forEach(r => BY_R[r].forEach(a => BY_R[r].forEach(b => { if (a !== b && (form === 'opp' || Math.abs(a[1] - b[1]) >= a[0] / 4)) pairs.push([+r, a, b]); })));
        const [r, [, d1, h1], [, d2, h2]] = pick(pairs);
        return { form, r, d1, h1, d2, h2, v: form === 'same' ? Math.abs(d1 - d2) : d1 + d2 };
      }
      // the gap form keeps the chord at most 0.6 r from O, so the gap is big enough to see and label
      const [r, d, h] = pick(form === 'gap' ? TRI.filter(t => t[1] <= .6 * t[0]) : TRI);
      return { form, r, d, h, v: form === 'gap' ? r - d : 2 * r };
    }
    const [r, d, h] = pick(TRI), form = pick(['chord', 'chord', 'dist', 'radius']);
    const v = form === 'chord' ? 2 * h : form === 'dist' ? d : r;
    const lab = { chord: { r: 'v', d: 'v', c: '?' }, dist: { r: 'v', c: 'v', d: '?' }, radius: { d: 'v', c: 'v', r: '?' } }[form];
    return { r, d, h, form, v, lab };
  }
  function checkChord(it, r) {
    const g = r.v, f = it.form;
    if (near(g, it.v)) return { ok: true };
    if (f === 'full' && near(g, it.h)) return { code: 'half', cue: 'The chord is two halves: × 2' };
    if (f === 'half' && near(g, 2 * it.h)) return { code: 'full', cue: 'Half the chord: ÷ 2' };
    if (f === 'same' && near(g, it.d1 + it.d2)) return { code: 'side', cue: 'Same side of O: subtract' };
    if (f === 'opp' && near(g, Math.abs(it.d1 - it.d2))) return { code: 'side', cue: 'Opposite sides of O: add' };
    if ((f === 'same' || f === 'opp') && [it.h1, it.h2, it.d1, it.d2].some(x => near(g, x))) return { code: 'one', cue: 'Find both distances first' };
    if (f === 'gap' && near(g, it.d)) return { code: 'gap', cue: 'That’s d: the gap is r − d' };
    if (f === 'gap' && near(g, it.r + it.d)) return { code: 'far', cue: 'The near side: r − d' };
    if (f === 'diam' && near(g, it.r)) return { code: 'radius', cue: 'That’s r: the diameter is 2r' };
    if (f === 'chord' && near(g, it.h)) return { code: 'half', cue: 'That’s half the chord: × 2' };
    if (f === 'radius' && near(g, Math.sqrt(4 * it.h * it.h + it.d * it.d))) return { code: 'full', cue: 'Use half the chord' };
    if ((f === 'dist' || f === 'legD') && near(g, Math.sqrt(it.r * it.r + it.h * it.h))) return { code: 'add', cue: 'r is the hypotenuse: subtract' };
    if (f === 'legH' && near(g, Math.sqrt(it.r * it.r + it.d * it.d))) return { code: 'add', cue: 'r is the hypotenuse: subtract' };
    if (f === 'chord' && near(g, 2 * Math.sqrt(it.r * it.r + it.d * it.d))) return { code: 'add', cue: 'r is the hypotenuse: subtract' };
    const sides = { radius: it.d + it.h, legH: it.r - it.d, legD: it.r - it.h, dist: it.r - it.h }[f];
    if (sides != null && near(g, sides)) return { code: 'sides', cue: 'Use the squares, not the sides' };
    if (f === 'full' || f === 'half') return { code: 'other', cue: 'The perpendicular halves the chord' };
    return { code: 'other', cue: 'r² = d² + (half chord)²' };
  }

  /* CG3 inscribed and central angles */
  function genAngle(n, lv) {
    lv = lv2(lv);
    if (lv === 1) { const form = pick(['toIns', 'toIns', 'toCen', 'diam']), c = 20 * rnd(2, 8); return { form, c, v: form === 'toCen' ? c : form === 'diam' ? 90 : c / 2, start: rnd(200, 260) }; }
    if (lv === 3) {
      const form = pick(['iso', 'insBase', 'semi']);
      if (form === 'iso') { const c = 2 * rnd(20, 70); return { form, c, v: (180 - c) / 2, rot: rnd(-20, 20) }; }
      if (form === 'insBase') { const i = rnd(25, 65); return { form, i, c: 2 * i, v: 90 - i, rot: rnd(-20, 20) }; }
      const a = rnd(20, 70); return { form, a, v: 90 - a, flip: chance(.5) };
    }
    const form = pick(['toIns', 'toIns', 'toCen', 'diam', 'same']), c = 2 * rnd(20, 80);
    const v = form === 'toIns' ? c / 2 : form === 'toCen' ? c : form === 'diam' ? 90 : c / 2;
    return { form, c, v, start: rnd(200, 260) };
  }
  function checkAngle(it, r) {
    const g = val(r.v);
    if (g === it.v) return { ok: true };
    if (it.form === 'iso') {
      if (g === 180 - it.c) return { code: 'nohalf', cue: 'Two equal base angles: ÷ 2' };
      if (g === it.c / 2) return { code: 'ins', cue: 'Not inscribed: OA = OB, isosceles' };
      return { code: 'other', cue: '2x + ' + it.c + '° = 180°' };
    }
    if (it.form === 'insBase') {
      if (g === it.c) return { code: 'stop', cue: 'That’s ∠AOB: now the triangle' };
      if (g === (180 - it.i) / 2) return { code: 'nodouble', cue: 'Central = 2 × inscribed first' };
      if (g === 180 - it.c) return { code: 'nohalf', cue: 'Two equal base angles: ÷ 2' };
      return { code: 'other', cue: '∠AOB = 2 · ' + it.i + '°, then the triangle' };
    }
    if (it.form === 'semi') {
      if (g === 180 - it.a) return { code: 'no90', cue: 'Angle in a semicircle: 90°' };
      return { code: 'other', cue: '? + 90° + ' + it.a + '° = 180°' };
    }
    if (it.form === 'toIns' && g === it.c) return { code: 'equal', cue: 'Inscribed is half the central' };
    if (it.form === 'toIns' && g === it.c * 2) return { code: 'double', cue: 'Half, not double' };
    if (it.form === 'toCen' && (g === it.c / 2 || g === it.c / 4)) return { code: 'half', cue: 'Central is double the inscribed' };
    if (it.form === 'diam') return { code: 'diam', cue: 'Half of 180° on a diameter' };
    if (it.form === 'same' && (g === it.c || g === it.c / 4)) return { code: 'same', cue: 'Same arc: same angle' };
    if (g === 90) return { code: 'ninety', cue: '90° only on a diameter' };
    return { code: 'other', cue: 'Inscribed = half the central' };
  }

  /* CG4 tangent ⟂ radius. Whole numbers at every level. [r, PT, OP] */
  const PT = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [9, 12, 15], [12, 5, 13], [4, 3, 5], [15, 8, 17], [12, 9, 15], [10, 24, 26], [8, 6, 10]];
  function genTan(n, lv) {
    lv = lv2(lv);
    if (lv === 1) {
      const form = pick(['len', 'op', 'ang']);
      if (form === 'ang') { const x = 5 * rnd(6, 12); return { form, x, v: 90 - x, a: rnd(0, 359) }; }
      const k = rnd(1, 3), [r, t, o] = pick([[3, 4, 5], [4, 3, 5]]).map(x => x * k);
      return { form, r, t, o, v: form === 'len' ? t : o, a: rnd(0, 359) };
    }
    if (lv === 3) {
      const form = pick(['out', 'fromOut', 'diam', 'two']);
      if (form === 'two') { const c = 10 * rnd(7, 14); return { form, c, v: 180 - c, rot: rnd(-15, 15) }; }
      const [r, t, o] = pick(PT);
      return { form, r, t, o, k: o - r, v: form === 'out' ? o - r : form === 'fromOut' ? t : o, a: rnd(0, 359) };
    }
    const form = pick(['len', 'len', 'op', 'ang']);
    if (form === 'ang') { const x = rnd(25, 70); return { form, x, v: 90 - x, a: rnd(0, 359) }; }
    const [r, t, o] = pick(PT);
    return { form, r, t, o, v: form === 'len' ? t : o, a: rnd(0, 359) };
  }
  function checkTan(it, r) {
    const g = r.v, f = it.form;
    if (f === 'ang' || f === 'two') {
      if (val(g) === it.v) return { ok: true };
      if (f === 'two' && val(g) === it.c) return { code: 'same', cue: '360° − 90° − 90° − ' + it.c + '°' };
      if (f === 'two' && val(g) === 360 - it.c) return { code: 'no90', cue: 'Two right angles, at T and U' };
      if (f === 'two') return { code: 'other', cue: '360° − 90° − 90° − ' + it.c + '°' };
      if (val(g) === 180 - it.x) return { code: 'no90', cue: 'The tangent makes 90° at T' };
      return { code: 'other', cue: '90° + ' + it.x + '° + ? = 180°' };
    }
    if (near(g, it.v)) return { ok: true };
    if (f === 'out' && near(g, it.o)) return { code: 'stop', cue: 'That’s OP: now take away r' };
    if (f === 'out' && near(g, it.o + it.r)) return { code: 'far', cue: 'To the near side: OP − r' };
    if (f === 'out' && near(g, it.t)) return { code: 'pt', cue: 'Not PT: along OP to the circle' };
    if (f === 'fromOut' && near(g, it.o)) return { code: 'stop', cue: 'That’s OP: now Pythagoras' };
    if (f === 'fromOut' && near(g, Math.sqrt(Math.abs(it.k * it.k - it.r * it.r)))) return { code: 'gapop', cue: 'OP = r + the gap first' };
    if (f === 'diam' && near(g, Math.sqrt(4 * it.r * it.r + it.t * it.t))) return { code: 'diam', cue: 'Use the radius: half the diameter' };
    if (f === 'diam' && near(g, it.r)) return { code: 'radius', cue: 'That’s r: now Pythagoras' };
    if (f === 'len' && near(g, Math.sqrt(it.o * it.o + it.r * it.r))) return { code: 'hyp', cue: 'OP is the hypotenuse: subtract' };
    if (f === 'len' && near(g, it.o - it.r)) return { code: 'sides', cue: 'Use the squares, not the sides' };
    if (f === 'op' && near(g, it.r + it.t)) return { code: 'sides', cue: 'Use the squares, not the sides' };
    return { code: 'other', cue: 'Right angle at T: Pythagoras' };
  }

  return { near, ans1, KINDS, TRI, BY_R, PT, genName, checkName, genChord, checkChord, genAngle, checkAngle, genTan, checkTan };
})();
/* ===================== MODEL END ===================== */
