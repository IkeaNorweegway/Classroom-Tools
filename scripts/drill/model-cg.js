/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { val, rnd, pick, chance } = Q;
  const near = (g, x, tol) => g != null && Math.abs(val(g) - x) <= (tol == null ? .05 : tol) + 1e-9;
  const ans1 = x => String(Math.round(x));
  const isSq = n => n >= 0 && Number.isInteger(Math.sqrt(n));

  /* CG1 name the part */
  const KINDS = ['radius', 'diameter', 'chord', 'tangent'];
  // Chords are sometimes nearly diameters (the trap); a faint second part is sometimes drawn to ignore.
  function genName(n, lv = 2) {
    if (lv === 1) return genName1();
    if (lv === 3) return genName3();
    const kind = pick(KINDS), a = rnd(0, 359), span = chance(.4) ? rnd(150, 170) : rnd(40, 140);
    return { kind, a, span, extra: chance(.5) ? pick(KINDS.filter(k => k !== kind)) : null, ea: a + rnd(70, 290), espan: rnd(60, 140) };
  }
  function genName1() {
    const kind = pick(KINDS), a = rnd(0, 359), span = rnd(40, 110);
    return { kind, a, span, extra: null, ea: a + rnd(70, 290), espan: rnd(60, 140) };
  }
  function genName3() {
    const form = pick(['letters', 'num', 'arc', 'ang']);
    if (form === 'letters') return { form, part: pick(KINDS), a: rnd(0, 359), span: rnd(40, 140), ea: rnd(0, 359) };
    if (form === 'num') {
      const part = pick(['diameter', 'chord']), r = rnd(4, 12);
      const len = part === 'diameter' ? 2 * r : rnd(r + 1, 2 * r - 1);
      return { form, part, r, len };
    }
    if (form === 'arc') {
      const arc = pick(['minor', 'semi', 'major']), a = rnd(0, 359);
      const sweep = arc === 'minor' ? rnd(60, 150) : arc === 'semi' ? 180 : rnd(210, 300);
      return { form, arc, a, sweep };
    }
    const ang = pick(['central', 'ins', 'nei']), a = rnd(0, 359);
    return { form, ang, a, sweep: rnd(60, 160), at: rnd(0, 359) };
  }
  const NAME_CUE = { radius: 'Centre to the circle: radius', diameter: 'Through the centre: diameter', chord: 'Misses the centre: a chord', tangent: 'Touches at one point: tangent' };
  const NUM_CUE = { diameter: 'Twice the radius: diameter', chord: 'Shorter than 2r: a chord' };
  const ARC_CUE = { minor: 'Less than half: minor arc', semi: 'Exactly half: semicircle', major: 'More than half: major arc' };
  const ANG_CUE = { central: 'Vertex at O: central', ins: 'Vertex on the circle: inscribed', nei: 'Not at O, not on the circle' };
  function checkName(it, r) {
    if (it.form === 'arc') { if (r.v === it.arc) return { ok: true }; return { code: 'arc-' + it.arc, cue: ARC_CUE[it.arc] }; }
    if (it.form === 'ang') { if (r.v === it.ang) return { ok: true }; return { code: 'ang-' + it.ang, cue: ANG_CUE[it.ang] }; }
    const right = it.part || it.kind;
    if (r.v === right) return { ok: true };
    const cue = (it.form === 'num' && NUM_CUE[right]) || NAME_CUE[right];
    return { code: (it.form === 'num' ? 'num-' : 'is-') + right, cue };
  }

  /* CG2 chords: the perpendicular from the centre halves the chord. r² = d² + (c/2)² */
  const TRI = [[5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6], [13, 5, 12], [13, 12, 5], [17, 8, 15], [15, 9, 12], [15, 12, 9], [25, 7, 24], [25, 24, 7]];
  const TR = [[5, 3, 4], [10, 6, 8], [13, 5, 12], [15, 9, 12], [17, 8, 15], [20, 12, 16], [25, 7, 24], [25, 15, 20]];
  const L1T = [[5, 3, 4], [10, 6, 8], [13, 5, 12], [15, 9, 12], [20, 12, 16]];
  function genChord(n, lv = 2) {
    if (lv === 1) return genChord1();
    if (lv === 3) return genChord3();
    const [r, d, h] = pick(TRI);
    const form = pick(['chord', 'chord', 'dist', 'radius']);
    const v = form === 'chord' ? 2 * h : form === 'dist' ? d : r;
    return { r, d, h, form, v };
  }
  function genChord1() {
    let [r, d, h] = pick(L1T); if (chance(.5)) { const s = d; d = h; h = s; }
    const form = pick(['chord', 'chord', 'dist', 'radius']);
    const v = form === 'chord' ? 2 * h : form === 'dist' ? d : r;
    return { r, d, h, form, v };
  }
  function genChord3() {
    const form = pick(['diam', 'para', 'move', 'depth']);
    if (form === 'diam') {
      const [r, a, b] = pick(TR), sw = chance(.5), d = sw ? b : a, h = sw ? a : b, want = pick(['chord', 'dist']);
      return { form, want, r, d, h, v: want === 'chord' ? 2 * h : d };
    }
    if (form === 'para') {
      const [r, a, b] = pick(TR), side = pick(['opp', 'same']); let h1, d1, h2, d2;
      if (r === 25 && side === 'opp' && chance(.5)) {
        const ps = [[7, 24], [15, 20]], i = rnd(0, 1), j = 1 - i, s1 = chance(.5), s2 = chance(.5);
        h1 = s1 ? ps[i][0] : ps[i][1]; d1 = s1 ? ps[i][1] : ps[i][0];
        h2 = s2 ? ps[j][0] : ps[j][1]; d2 = s2 ? ps[j][1] : ps[j][0];
      } else { const sw = chance(.5); h1 = sw ? a : b; d1 = sw ? b : a; h2 = d1; d2 = h1; }
      return { form, side, r, d1, h1, d2, h2, v: side === 'opp' ? d1 + d2 : Math.abs(d1 - d2) };
    }
    if (form === 'move') {
      const [r, a, b] = pick(TR); let h1, d1, h2, d2;
      if (r === 25 && chance(.5)) {
        const ps = [[7, 24], [15, 20]], i = rnd(0, 1), j = 1 - i, s1 = chance(.5), s2 = chance(.5);
        h1 = s1 ? ps[i][0] : ps[i][1]; d1 = s1 ? ps[i][1] : ps[i][0];
        h2 = s2 ? ps[j][0] : ps[j][1]; d2 = s2 ? ps[j][1] : ps[j][0];
      } else { const sw = chance(.5); h1 = sw ? a : b; d1 = sw ? b : a; h2 = d1; d2 = h1; }
      return { form, r, d1, h1, d2, h2, v: 2 * h2 };
    }
    const [r, a, b] = pick(TR), sw = chance(.5), d = sw ? a : b, h = sw ? b : a;
    return { form, r, d, h, m: r - d, v: 2 * h };
  }
  function checkChord(it, r) {
    const g = r.v, F = it.form;
    if (Q.eq(g, it.v)) return { ok: true };
    if (F === 'diam') {
      let x = null;
      if (it.want === 'chord') { const s = 4 * it.r * it.r - it.d * it.d; if (isSq(s)) x = 2 * Math.sqrt(s); }
      else { const s = 4 * it.r * it.r - it.h * it.h; if (isSq(s)) x = Math.sqrt(s); }
      if (x != null && x !== it.v && near(g, x)) return { code: 'diam-halfdiam', cue: 'Halve the diameter first' };
      if (it.r !== it.v && near(g, it.r)) return { code: 'diam-gaveR', cue: 'Halve the diameter first' };
      if (it.want === 'chord' && it.h !== it.v && near(g, it.h)) return { code: 'diam-half', cue: 'That’s half the chord: × 2' };
      if (it.want === 'dist') {
        const s = it.r * it.r - 4 * it.h * it.h;
        if (isSq(s) && Math.sqrt(s) !== it.v && near(g, Math.sqrt(s))) return { code: 'diam-full', cue: 'r² = d² + (half chord)²' };
        if (near(g, Math.sqrt(it.r * it.r + it.h * it.h))) return { code: 'diam-add', cue: 'r² = d² + (half chord)²' };
      }
      return { code: 'diam-other', cue: 'Halve the diameter, then Pythagoras' };
    }
    if (F === 'para') {
      const other = it.side === 'opp' ? Math.abs(it.d1 - it.d2) : it.d1 + it.d2;
      if (other !== it.v && near(g, other)) return { code: 'para-addsub', cue: it.side === 'opp' ? 'O is between: add' : 'Same side of O: subtract' };
      if ((it.h1 + it.h2 !== it.v && near(g, it.h1 + it.h2)) || (Math.abs(it.h1 - it.h2) !== it.v && near(g, Math.abs(it.h1 - it.h2)))) return { code: 'para-h', cue: 'Use the distances from O' };
      return { code: 'para-other', cue: 'Find both distances from O' };
    }
    if (F === 'move') {
      if (it.h2 !== it.v && near(g, it.h2)) return { code: 'move-half', cue: 'That’s half the chord: × 2' };
      if (near(g, 2 * it.h1)) return { code: 'move-chord1', cue: 'Closer to O is longer' };
      if (near(g, it.r)) return { code: 'move-r', cue: 'That’s r. Now chord CD' };
      return { code: 'move-other', cue: 'Find r first, then CD' };
    }
    if (F === 'depth') {
      if (it.h !== it.v && near(g, it.h)) return { code: 'depth-half', cue: 'That’s half the chord: × 2' };
      const s = it.r * it.r - it.m * it.m;
      if (isSq(s) && 2 * Math.sqrt(s) !== it.v && near(g, 2 * Math.sqrt(s))) return { code: 'depth-m', cue: 'The depth is not the distance' };
      if (it.d !== it.v && near(g, it.d)) return { code: 'depth-d', cue: 'Now use Pythagoras' };
      return { code: 'depth-other', cue: 'Subtract the depth from r first' };
    }
    if (F === 'chord' && near(g, it.h)) return { code: 'half', cue: 'That’s half the chord: × 2' };
    if (F === 'radius' && near(g, Math.sqrt(4 * it.h * it.h + it.d * it.d))) return { code: 'full', cue: 'Use half the chord' };
    if (F === 'dist' && near(g, Math.sqrt(it.r * it.r + it.h * it.h))) return { code: 'add', cue: 'r is the hypotenuse: subtract' };
    if (F === 'chord' && near(g, 2 * Math.sqrt(it.r * it.r + it.d * it.d))) return { code: 'add', cue: 'r is the hypotenuse: subtract' };
    return { code: 'other', cue: 'r² = d² + (half chord)²' };
  }

  /* CG3 inscribed and central angles */
  function genAngle(n, lv = 2) {
    if (lv === 1) return genAngle1();
    if (lv === 3) return genAngle3();
    const form = pick(['toIns', 'toIns', 'toCen', 'diam', 'same']), c = 2 * rnd(20, 80);
    const v = form === 'toIns' ? c / 2 : form === 'toCen' ? c : form === 'diam' ? 90 : c / 2;
    return { form, c, v, start: rnd(200, 260) };
  }
  function genAngle1() {
    const form = pick(['toIns', 'toIns', 'toCen']), c = 10 * rnd(4, 16);
    return { form, c, v: form === 'toIns' ? c / 2 : c, start: rnd(200, 260) };
  }
  function genAngle3() {
    const form = pick(['semi', 'iso', 'major', 'sum']);
    if (form === 'semi') { let a; do { a = rnd(20, 70); } while (a === 45); return { form, a, v: 90 - a, start: rnd(0, 359) }; }
    if (form === 'iso') { let a; do { a = rnd(15, 65); } while (a === 30 || a === 45); return { form, a, v: 90 - a, start: rnd(0, 359) }; }
    if (form === 'major') { let c; do { c = 2 * rnd(35, 80); } while (c === 120); return { form, c, v: (360 - c) / 2, start: rnd(0, 359) }; }
    for (;;) {
      const c = 2 * rnd(30, 75), a = rnd(30, 100), v = 180 - c / 2 - a;
      if (v < 25 || v > 110 || v === a || v === c / 2) continue;
      return { form, c, a, v, start: rnd(0, 359) };
    }
  }
  function checkAngle(it, r) {
    const g = val(r.v);
    if (Q.eq(g, it.v)) return { ok: true };
    if (it.form === 'semi') {
      if (near(g, it.a)) return { code: 'semi-a', cue: 'The three angles add to 180°' };
      if (near(g, 180 - it.a)) return { code: 'semi-p', cue: 'P is 90° on a diameter' };
      if (near(g, 180 - 2 * it.a)) return { code: 'semi-2a', cue: 'P is 90° on a diameter' };
      return { code: 'semi-other', cue: '90° + ' + it.a + '° + ? = 180°' };
    }
    if (it.form === 'iso') {
      if (near(g, 180 - 2 * it.a)) return { code: 'iso-o', cue: 'That’s AOB: halve it' };
      if (near(g, it.a)) return { code: 'iso-a', cue: 'OA = OB: two equal angles' };
      if (near(g, 180 - it.a)) return { code: 'iso-b', cue: 'Two angles of ' + it.a + '°: subtract both' };
      return { code: 'iso-other', cue: 'Find angle AOB first' };
    }
    if (it.form === 'major') {
      if (near(g, it.c / 2)) return { code: 'major-half', cue: 'Q sees the other arc' };
      if (near(g, 360 - it.c)) return { code: 'major-360', cue: 'Halve it: inscribed' };
      if (near(g, 180 - it.c)) return { code: 'major-180', cue: 'Around O is 360°' };
      return { code: 'major-other', cue: '360° minus the angle, then half' };
    }
    if (it.form === 'sum') {
      if (near(g, 180 - it.c - it.a)) return { code: 'sum-ca', cue: 'Inscribed is half the central' };
      if (near(g, it.c / 2)) return { code: 'sum-p', cue: 'That’s at P. Now the sum' };
      if (near(g, 180 - it.c / 2)) return { code: 'sum-both', cue: 'Subtract both angles' };
      return { code: 'sum-other', cue: 'Find the angle at P first' };
    }
    if (it.form === 'toIns' && g === it.c) return { code: 'equal', cue: 'Inscribed is half the central' };
    if (it.form === 'toIns' && g === it.c * 2) return { code: 'double', cue: 'Half, not double' };
    if (it.form === 'toCen' && (g === it.c / 2 || g === it.c / 4)) return { code: 'half', cue: 'Central is double the inscribed' };
    if (it.form === 'diam') return { code: 'diam', cue: 'Half of 180° on a diameter' };
    if (it.form === 'same' && (g === it.c || g === it.c / 4)) return { code: 'same', cue: 'Same arc: same angle' };
    if (g === 90) return { code: 'ninety', cue: '90° only on a diameter' };
    return { code: 'other', cue: 'Inscribed = half the central' };
  }

  /* CG4 tangent ⟂ radius */
  const PT = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [9, 12, 15], [12, 5, 13]];
  const PT4 = PT.concat([[15, 20, 25], [20, 15, 25], [9, 40, 41]]);
  const L1PT = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]];
  function genTan(n, lv = 2) {
    if (lv === 1) return genTan1();
    if (lv === 3) return genTan3();
    const form = pick(['len', 'len', 'op', 'ang']);
    if (form === 'ang') { const x = rnd(25, 70); return { form, x, v: 90 - x, a: rnd(0, 359) }; }
    const [r, t, o] = pick(PT);
    return { form, r, t, o, v: form === 'len' ? t : o, a: rnd(0, 359) };
  }
  function genTan1() {
    const form = pick(['len', 'op', 'ang']);
    if (form === 'ang') { const x = 5 * rnd(5, 14); return { form, x, v: 90 - x, a: rnd(0, 359) }; }
    const [r, t, o] = pick(L1PT);
    return { form, r, t, o, v: form === 'len' ? t : o, a: rnd(0, 359) };
  }
  function genTan3() {
    const form = pick(['near', 'gap', 'pair', 'kite']);
    if (form === 'near') { const [r, t, o] = pick(PT4); return { form, r, t, o, v: o - r }; }
    if (form === 'gap') { const [r, t, o] = pick(PT); return { form, r, t, o, m: o - r, v: t }; }
    if (form === 'pair') { let c; do { c = rnd(50, 140); } while (c === 90); return { form, c, v: 180 - c, want: pick(['P', 'O']) }; }
    const [r, t, o] = pick(PT4);
    return { form, r, t, o, v: 2 * (r + t) };
  }
  function checkTan(it, r) {
    const g = r.v;
    if (Q.eq(g, it.v)) return { ok: true };
    if (it.form === 'near') {
      if (near(g, it.o)) return { code: 'near-o', cue: 'That’s OP: subtract r' };
      if (it.t - it.r > 0 && near(g, it.t - it.r)) return { code: 'near-tr', cue: 'OP first, by Pythagoras' };
      if (near(g, it.t)) return { code: 'near-t', cue: 'OP first, by Pythagoras' };
      return { code: 'near-other', cue: 'Find OP, then subtract r' };
    }
    if (it.form === 'gap') {
      if (near(g, it.o)) return { code: 'gap-o', cue: 'That’s OP. Now PT' };
      const x = it.m * it.m - it.r * it.r;
      if (isSq(x) && near(g, Math.sqrt(x))) return { code: 'gap-root', cue: 'OP is r + m' };
      if (near(g, it.m)) return { code: 'gap-m', cue: 'OP is r + m' };
      return { code: 'gap-other', cue: 'OP = r + PN, then Pythagoras' };
    }
    if (it.form === 'pair') {
      if (near(g, it.c)) return { code: 'pair-c', cue: 'They add to 180°' };
      if (near(g, it.c / 2)) return { code: 'pair-half', cue: 'They add to 180°' };
      if (it.c < 90 && near(g, 90 - it.c)) return { code: 'pair-90', cue: 'Two right angles: 360° − 180°' };
      if (near(g, 360 - it.c)) return { code: 'pair-360', cue: 'Two right angles: 360° − 180°' };
      return { code: 'pair-other', cue: 'Four angles add to 360°' };
    }
    if (it.form === 'kite') {
      if (near(g, it.t)) return { code: 'kite-t', cue: 'That’s one tangent' };
      if (near(g, it.r + it.t)) return { code: 'kite-rt', cue: 'Two radii and two tangents' };
      if (near(g, 2 * (it.r + it.o)) || near(g, it.r + it.t + it.o)) return { code: 'kite-po', cue: 'PO is not a side' };
      return { code: 'kite-other', cue: 'Find PA, then add four sides' };
    }
    if (it.form === 'ang') {
      if (val(g) === it.v) return { ok: true };
      if (val(g) === 180 - it.x) return { code: 'no90', cue: 'The tangent makes 90° at T' };
      return { code: 'other', cue: '90° + ' + it.x + '° + ? = 180°' };
    }
    if (it.form === 'len' && near(g, Math.sqrt(it.o * it.o + it.r * it.r))) return { code: 'hyp', cue: 'OP is the hypotenuse: subtract' };
    if (it.form === 'len' && near(g, it.o - it.r)) return { code: 'sides', cue: 'Use the squares, not the sides' };
    if (it.form === 'op' && near(g, it.r + it.t)) return { code: 'sides', cue: 'Use the squares, not the sides' };
    return { code: 'other', cue: 'Right angle at T: Pythagoras' };
  }

  return { near, ans1, KINDS, genName, checkName, genChord, checkChord, genAngle, checkAngle, genTan, checkTan };
})();
/* ===================== MODEL END ===================== */

