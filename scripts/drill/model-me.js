/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { val, rnd, pick, chance } = Q;
  const PI = Math.PI;
  /* No calculator: an answer is a + p·π (either part may be 0). π stays in the answer: the student types p in a box
     before a printed π. a and p are whole, or exact halves, thirds or quarters; a typed decimal within 0.05 passes. */
  const fmt = x => { for (const d of [1, 2, 3, 4, 6]) { const n = Math.round(x * d); if (Math.abs(n - x * d) < 1e-9) return d === 1 || d === 2 && n % 2 ? (d === 1 ? String(n) : String(n / 2)) : Q.str(Q.q(n, d)); } return String(Math.round(x * 100) / 100); };
  const ans1 = x => Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : (Math.round(x * 10) / 10).toFixed(1);
  const lv2 = lv => lv === 1 || lv === 3 ? lv : 2;
  const close = (g, x) => g != null && Math.abs(g - x) <= Math.max(.05, Math.abs(x) * .002) + 1e-9;
  // The boxes an item asks for: 'a' (a number), 'p' (a number before π), or both (a ± p·π; sg is the sign of the π part).
  const keys = it => it.p === 0 ? ['a'] : it.a === 0 ? ['p'] : ['a', 'p'];
  const total = it => it.a + (it.sg || 1) * it.p * PI;
  const got = (it, r) => ({ a: keys(it).indexOf('a') >= 0 && r.a != null && r.a !== '' ? val(r.a) : 0, p: keys(it).indexOf('p') >= 0 && r.p != null && r.p !== '' ? val(r.p) : 0 });
  const is = (it, r, a, p) => { const g = got(it, r); return close(g.a, a) && close(g.p, p); };
  // alts: [a, p, cue, code]; the right answer first, then named mistakes; then a decimal typed where π was wanted.
  function judge(it, r, alts, other) {
    if (is(it, r, it.a, it.p)) return { ok: true };
    for (const [a, p, cue, code] of alts) if (is(it, r, a, p) && !(close(a, it.a) && close(p, it.p))) return { code: code || 'named', cue };
    const g = got(it, r);
    if (it.p && keys(it).length === 1 && close(g.p, it.p * PI)) return { code: 'decimal', cue: 'Leave π in: the number before π' };
    if (it.p && keys(it).length === 2 && close(g.a + g.p, total(it))) return { code: 'decimal', cue: 'Keep π apart: a + ?π' };
    return { code: 'other', cue: other };
  }
  const mk = (o, a, p, sg) => Object.assign(o, { a, p, sg: sg || 1, v: a + (sg || 1) * p * PI });

  /* ME1 area */
  function genArea(n, lv) {
    lv = lv2(lv);
    if (lv === 1) {
      const shape = pick(['rect', 'tri', 'circle']);
      if (shape === 'rect') { const l = rnd(2, 10), w = rnd(2, 9); return mk({ shape, l, w }, l * w, 0); }
      if (shape === 'tri') { const b = 2 * rnd(2, 7), h = rnd(2, 10); return mk({ shape, b, h }, b * h / 2, 0); }
      const r = rnd(2, 9); return mk({ shape, r, useD: false }, 0, r * r);
    }
    if (lv === 3) {
      const shape = pick(['house', 'rectSemi', 'ring', 'cutQ']);
      if (shape === 'house') { const b = 2 * rnd(2, 6), h = rnd(3, 8), t = rnd(2, 6); return mk({ shape, b, h, t }, b * h + b * t / 2, 0); }
      if (shape === 'rectSemi') { const r = rnd(2, 6), l = rnd(r + 2, 14); return mk({ shape, r, l }, 2 * r * l, r * r / 2); }
      if (shape === 'ring') { const r = rnd(2, 6), R = r + rnd(2, 5); return mk({ shape, r, R }, 0, R * R - r * r); }
      const s = 2 * rnd(2, 6); return mk({ shape, s }, s * s, s * s / 4, -1);
    }
    const shape = pick(['rect', 'tri', 'tri', 'circle', 'circle', 'para']);
    if (shape === 'rect') { const l = rnd(3, 15), w = rnd(2, 12); return mk({ shape, l, w }, l * w, 0); }
    if (shape === 'tri') { const b = rnd(3, 16), h = rnd(2, 12); return mk({ shape, b, h }, b * h / 2, 0); }
    if (shape === 'para') { const b = rnd(4, 14), h = rnd(2, 10), s = h + rnd(1, 4); return mk({ shape, b, h, s }, b * h, 0); }
    const r = rnd(2, 12), useD = chance(.4); return mk({ shape, r, useD }, 0, r * r);
  }
  function checkArea(it, r) {
    const s = it.shape;
    const alts = s === 'tri' ? [[it.b * it.h, 0, 'Triangle: ½ · b · h']] :
      s === 'circle' ? [[0, 4 * it.r * it.r, 'Use the radius: half of d'], [0, 2 * it.r, 'That’s the circumference: πr²'], [0, it.r, 'Square the radius: πr²']] :
      s === 'para' ? [[it.b * it.s, 0, 'Use the height, not the slant side'], [it.b * it.h / 2, 0, 'Parallelogram: b · h, no ½']] :
      s === 'house' ? [[it.b * it.h + it.b * it.t, 0, 'The roof is a triangle: ½ · b · h'], [it.b * (it.h + it.t) / 2, 0, 'The wall is a rectangle: no ½']] :
      s === 'rectSemi' ? [[2 * it.r * it.l, it.r * it.r, 'Half a circle: ½πr²'], [2 * it.r * it.l, 2 * it.r * it.r, 'r is half the width'], [it.r * it.l, it.r * it.r / 2, 'The width is 2r']] :
      s === 'ring' ? [[0, (it.R - it.r) * (it.R - it.r), 'Square first, then subtract'], [0, it.R * it.R, 'Take away the hole: πr²'], [0, it.R * it.R + it.r * it.r, 'Take away the hole: subtract']] :
      s === 'cutQ' ? [[it.s * it.s, it.s * it.s, 'A quarter circle: ¼πr²'], [it.s * it.s, it.s * it.s / 2, 'A quarter, not a half']] : [];
    return judge(it, r, alts, { rect: 'l · w', tri: '½ · b · h', circle: 'π · r · r', para: 'base · height', house: 'rectangle + triangle', rectSemi: 'rectangle + ½πr²', ring: 'πR² − πr²', cutQ: 'square − ¼πr²' }[s]);
  }

  /* ME2 surface area, ME3 volume: right prisms and cylinders */
  const TRIS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]];
  function genSolid(lv) {
    if (lv === 1) { if (chance(.3)) { const e = rnd(2, 6); return { shape: 'box', l: e, w: e, h: e, cube: true }; } return { shape: 'box', l: rnd(2, 6), w: rnd(2, 5), h: rnd(2, 6) }; }
    const shape = pick(['box', 'box', 'cyl', 'cyl', 'tri']);
    if (shape === 'box') { const l = rnd(3, 12), w = rnd(2, 9), h = rnd(2, 10); return { shape, l, w, h }; }
    if (shape === 'cyl') { const r = rnd(2, 9), h = rnd(3, 15); return { shape, r, h, useD: chance(.35) }; }
    const [a, b, c] = pick(TRIS), L = rnd(4, 15); return { shape, ta: a, tb: b, c, L };
  }
  // [a, p] of the surface area and the volume
  const SAap = it => it.shape === 'box' ? [2 * (it.l * it.w + it.l * it.h + it.w * it.h), 0] : it.shape === 'cyl' ? [0, 2 * it.r * it.r + 2 * it.r * it.h] : [it.ta * it.tb + (it.ta + it.tb + it.c) * it.L, 0];
  const VOLap = it => it.shape === 'box' ? [it.l * it.w * it.h, 0] : it.shape === 'cyl' ? [0, it.r * it.r * it.h] : [it.ta * it.tb / 2 * it.L, 0];
  const SA = it => { const [a, p] = SAap(it); return a + p * PI; };
  const VOL = it => { const [a, p] = VOLap(it); return a + p * PI; };
  function genSA(n, lv) {
    lv = lv2(lv);
    if (lv === 3) {
      const form = pick(['openBox', 'openCyl', 'cubeV', 'triHyp']);
      if (form === 'openBox') { const l = rnd(3, 10), w = rnd(2, 8), h = rnd(2, 8); return mk({ form, shape: 'box', l, w, h }, l * w + 2 * l * h + 2 * w * h, 0); }
      if (form === 'openCyl') { const r = rnd(2, 8), h = rnd(3, 12); return mk({ form, shape: 'cyl', r, h }, 0, r * r + 2 * r * h); }
      if (form === 'cubeV') { const e = rnd(2, 10); return mk({ form, shape: 'box', l: e, w: e, h: e, V: e * e * e }, 6 * e * e, 0); }
      const [a, b, c] = pick(TRIS), L = rnd(4, 12); return mk({ form, shape: 'tri', ta: a, tb: b, c, L }, a * b + (a + b + c) * L, 0);
    }
    const it = genSolid(lv), [a, p] = SAap(it); return mk(it, a, p);
  }
  function genVol(n, lv) {
    lv = lv2(lv);
    if (lv === 3) {
      const form = pick(['hollow', 'hFromV', 'stack', 'cylH']);
      if (form === 'hollow') { const r = rnd(1, 3), l = 2 * r + rnd(3, 8), w = 2 * r + rnd(2, 6), h = rnd(3, 9); return mk({ form, shape: 'box', l, w, h, r }, l * w * h, r * r * h, -1); }
      if (form === 'hFromV') { const l = rnd(3, 10), w = rnd(2, 8), h = rnd(2, 12); return mk({ form, shape: 'box', l, w, h, V: l * w * h }, h, 0); }
      if (form === 'stack') { const r = rnd(1, 3), l = 2 * r + rnd(2, 6), w = 2 * r + rnd(1, 4), h = rnd(2, 6), ch = rnd(2, 8); return mk({ form, shape: 'box', l, w, h, r, ch }, l * w * h, r * r * ch); }
      const r = rnd(2, 6), h = rnd(2, 12); return mk({ form, shape: 'cyl', r, h, Vp: r * r * h }, h, 0);
    }
    const it = genSolid(lv), [a, p] = VOLap(it); return mk(it, a, p);
  }
  function checkSA(it, r) {
    const [va, vp] = VOLap(it), f = it.form;
    if (!f && !is(it, r, it.a, it.p) && is(it, r, va, vp)) return { code: 'vol', cue: 'That’s volume. Add the face areas' };
    const alts = f === 'openBox' ? [[2 * (it.l * it.w + it.l * it.h + it.w * it.h), 0, 'No lid: five faces'], [it.l * it.w + it.l * it.h + it.w * it.h, 0, 'Each side has a twin: × 2']] :
      f === 'openCyl' ? [[0, 2 * it.r * it.r + 2 * it.r * it.h, 'Open top: one circle'], [0, 2 * it.r * it.h, 'Add the bottom circle']] :
      f === 'cubeV' ? [[it.l, 0, 'That’s the edge: now 6 faces'], [it.l * it.l, 0, 'One face: there are 6'], [6 * it.V, 0, 'Find the edge first: ∛V'], [it.V, 0, 'That’s the volume']] :
      f === 'triHyp' ? [[it.ta * it.tb + (it.ta + it.tb) * it.L, 0, 'The slanted face counts too'], [it.ta * it.tb * 2 + (it.ta + it.tb + it.c) * it.L, 0, 'Triangle: ½ · a · b each']] :
      it.shape === 'box' ? [[it.a / 2, 0, 'Each face has a twin: × 2']] :
      it.shape === 'cyl' ? [[0, it.r * it.r + 2 * it.r * it.h, 'Two circles: top and bottom'], [0, 2 * it.r * it.h, 'Add the two circles'], [0, 8 * it.r * it.r + 4 * it.r * it.h, 'Use r, not d'], [0, 8 * it.r * it.r + 2 * it.r * it.h, 'Use r, not d']] :
      [[it.ta * it.tb * 2 + (it.ta + it.tb + it.c) * it.L, 0, 'Triangle: ½ · a · b each'], [it.ta * it.tb / 2 + (it.ta + it.tb + it.c) * it.L, 0, 'Two triangles: front and back']];
    return judge(it, r, alts, f === 'cubeV' ? 'Edge from the volume, then 6 faces' : 'Unfold it: add every face');
  }
  function checkVol(it, r) {
    const f = it.form;
    if (!f && !is(it, r, it.a, it.p)) { const [sa, sp] = SAap(it); if (is(it, r, sa, sp)) return { code: 'sa', cue: 'That’s surface area. V = B · h' }; }
    const alts = f === 'hollow' ? [[it.l * it.w * it.h, 0, 'Take away the hole'], [it.l * it.w * it.h, 4 * it.r * it.r * it.h, 'The hole’s radius is ' + it.r]] :
      f === 'hFromV' ? [[it.V - it.l * it.w, 0, 'Divide by the base area'], [it.V / it.l, 0, 'Divide by l · w']] :
      f === 'stack' ? [[it.l * it.w * it.h, 0, 'Add the cylinder too'], [it.l * it.w * it.h, 2 * it.r * it.ch, 'Cylinder base: πr²']] :
      f === 'cylH' ? [[it.Vp / it.r, 0, 'Divide by r², not r'], [it.Vp, 0, 'Divide by the base: r²']] :
      it.shape === 'cyl' ? [[0, 4 * it.r * it.r * it.h, 'Use r, not d'], [0, 2 * it.r * it.h, 'Base is a circle: πr²'], [0, it.r * it.h, 'Square the radius']] :
      it.shape === 'tri' ? [[it.ta * it.tb * it.L, 0, 'Triangle base: ½ · a · b']] :
      [[it.l + it.w + it.h, 0, 'Multiply, don’t add'], [it.l * it.w + it.h, 0, 'Base area · height']];
    return judge(it, r, alts, f === 'hFromV' || f === 'cylH' ? 'h = V ÷ base area' : f === 'hollow' ? 'box − cylinder' : f === 'stack' ? 'box + cylinder' : 'Base area · height');
  }

  /* ME4 cones and pyramids: one third of the prism or cylinder. SL: [a, h, l], a = radius or half the side. */
  const SL = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [4, 3, 5], [8, 6, 10], [12, 5, 13]];
  function genThird(n, lv) {
    lv = lv2(lv);
    if (lv === 1) { const shape = pick(['cone', 'pyr']), a = rnd(1, 5), h = 3 * rnd(1, 4); return shape === 'cone' ? mk({ shape, r: a, h, l: null }, 0, a * a * h / 3) : mk({ shape, s: 2 * a, h, l: null }, 4 * a * a * h / 3, 0); }
    if (lv === 3) {
      const form = pick(['coneSlant', 'pyrSlant', 'silo', 'coneH']);
      if (form === 'silo') { const r = rnd(2, 6), H = rnd(3, 10), h = 3 * rnd(1, 3); return mk({ form, shape: 'cone', r, H, h }, 0, r * r * H + r * r * h / 3); }
      if (form === 'coneH') { const r = rnd(2, 6), h = 3 * rnd(1, 4); return mk({ form, shape: 'cone', r, h, Vp: r * r * h / 3 }, h, 0); }
      // tall enough to draw clearly: h at least 0.7 of a (this leaves out 12-5-13 lying flat)
      const [a, h, l] = pick(SL.filter(t => t[1] >= .7 * t[0]));
      return form === 'coneSlant' ? mk({ form, shape: 'cone', r: a, h, l }, 0, a * a * h / 3) : mk({ form, shape: 'pyr', s: 2 * a, h, l }, 4 * a * a * h / 3, 0);
    }
    const shape = pick(['cone', 'pyr']), [a, h, l] = pick(SL.slice(0, 5));
    return shape === 'cone' ? mk({ shape, r: a, h, l }, 0, a * a * h / 3) : mk({ shape, s: 2 * a, h, l }, 4 * a * a * h / 3, 0);
  }
  function checkThird(it, r) {
    const f = it.form, cone = it.shape === 'cone', B = cone ? [0, it.r * it.r] : [it.s * it.s, 0];   // base area as [a, p]
    const by = k => [B[0] * k, B[1] * k];
    if (f === 'silo') return judge(it, r, [[0, it.r * it.r * (it.H + it.h), 'The cone is ⅓ of a cylinder'], [0, it.r * it.r * it.H, 'Add the cone on top'], [0, it.r * it.r * (it.H + it.h / 2), 'Cone: ⅓, not ½']], 'cylinder + ⅓ · cone’s cylinder');
    if (f === 'coneH') return judge(it, r, [[it.Vp / (it.r * it.r), 0, 'Undo the ⅓ too: × 3'], [3 * it.Vp / it.r, 0, 'Divide by r², not r']], 'h = 3V ÷ r²');
    const alts = [[...by(it.h), 'Cone or pyramid: ⅓ of the cylinder'], [...by(it.h / 2), '⅓, not ½']];
    if (it.l) alts.push([...by(it.l / 3), 'Volume uses h, not the slant'], [...by(it.l), 'Use h and ⅓']);
    if (f === 'pyrSlant') alts.push([it.s * it.s * Math.sqrt(it.l * it.l - it.s * it.s) / 3, 0, 'Half the side: a = s ÷ 2']);
    return judge(it, r, alts, f ? 'Find h first: Pythagoras' : '⅓ · base area · h');
  }

  /* ME4 spheres */
  function genSphere(n, lv) {
    lv = lv2(lv);
    if (lv === 1) { const what = pick(['V', 'SA']), r = what === 'V' ? 3 * rnd(1, 3) : rnd(1, 9); return mk({ what, r, useD: false }, 0, what === 'V' ? 4 * r * r * r / 3 : 4 * r * r); }
    if (lv === 3) {
      const form = pick(['hemiV', 'hemiSA', 'ballBox', 'fromSA']);
      if (form === 'hemiV') { const r = 3 * rnd(1, 3); return mk({ form, what: 'V', r }, 0, 2 * r * r * r / 3); }
      if (form === 'hemiSA') { const r = rnd(2, 9); return mk({ form, what: 'SA', r }, 0, 3 * r * r); }
      if (form === 'ballBox') { const r = 3 * rnd(1, 2), s = 2 * r; return mk({ form, what: 'V', r, s }, s * s * s, 4 * r * r * r / 3, -1); }
      const r = rnd(2, 10); return mk({ form, what: 'SA', r, SAp: 4 * r * r }, r, 0);
    }
    const what = pick(['V', 'SA']), r = rnd(2, 10), useD = chance(.4); return mk({ what, r, useD }, 0, what === 'V' ? 4 * r * r * r / 3 : 4 * r * r);
  }
  function checkSphere(it, r) {
    const R = it.r, d = 2 * R, f = it.form;
    const alts = f === 'hemiV' ? [[0, 4 * R * R * R / 3, 'Half a sphere: ½ · ⁴⁄₃πr³'], [0, 2 * R * R, 'That’s the curved surface']] :
      f === 'hemiSA' ? [[0, 2 * R * R, 'Add the flat circle: πr²'], [0, 4 * R * R, 'Half the sphere, plus the circle'], [0, 5 * R * R, 'Half the sphere: 2πr²']] :
      f === 'ballBox' ? [[0, 4 * R * R * R / 3, 'The space is the box minus the ball'], [it.s * it.s * it.s, 32 * R * R * R / 3, 'The ball’s radius is ' + R], [it.s * it.s * it.s, 0, 'Take away the ball']] :
      f === 'fromSA' ? [[it.SAp / 4, 0, 'That’s r²: take the root'], [Math.sqrt(it.SAp), 0, 'Divide by 4 first']] :
      it.what === 'V' ? [[0, 4 * d * d * d / 3, 'Use r, half of d'], [0, 4 * R * R, 'That’s surface area: ⁴⁄₃πr³'], [0, R * R * R, 'Don’t forget the ⁴⁄₃'], [0, 4 * R * R * R, '⁴⁄₃, not 4']] :
      [[0, 4 * d * d, 'Use r, half of d'], [0, 4 * R * R * R / 3, 'That’s volume: 4πr²'], [0, R * R, 'Four circles: 4πr²']];
    return judge(it, r, alts, f === 'fromSA' ? '4r² = ' + it.SAp + ': find r' : f === 'ballBox' ? 'cube − ⁴⁄₃πr³' : f === 'hemiSA' ? '2πr² + πr²' : it.what === 'V' ? '⁴⁄₃ · π · r³' : '4 · π · r²');
  }

  /* ME5 composite: boxes glued together; Level 3 adds a cylinder on a box, a box on the side, three boxes */
  const boxSA = (l, w, h) => 2 * (l * w + l * h + w * h);
  function genComp(n, lv) {
    lv = lv2(lv);
    if (lv === 3) {
      const form = pick(['cylOnBox', 'side', 'three']);
      if (form === 'cylOnBox') { const L = rnd(6, 10), W = rnd(5, 8), H = rnd(2, 5), r = rnd(1, 2), h = rnd(2, 6); return mk({ form, L, W, H, r, h, s1: boxSA(L, W, H) }, boxSA(L, W, H), 2 * r * h); }
      if (form === 'side') { const L = rnd(5, 9), W = rnd(4, 7), H = rnd(4, 7), l = rnd(2, 4), w = rnd(2, W - 1), h = rnd(2, H - 1); const s1 = boxSA(L, W, H), s2 = boxSA(l, w, h); return mk({ form, L, W, H, l, w, h, s1, s2, g: w * h }, s1 + s2 - 2 * w * h, 0); }
      const L = rnd(7, 10), W = rnd(6, 8), H = rnd(2, 3), l = rnd(4, L - 2), w = rnd(3, W - 2), h = rnd(2, 3), m = rnd(2, l - 1), k = rnd(2, w - 1), j = rnd(2, 3);
      const s1 = boxSA(L, W, H), s2 = boxSA(l, w, h), s3 = boxSA(m, k, j);
      return mk({ form, L, W, H, l, w, h, m, k, j, s1, s2, s3 }, s1 + s2 + s3 - 2 * l * w - 2 * m * k, 0);
    }
    const sm = lv === 1;
    const L = sm ? rnd(4, 6) : rnd(6, 12), W = sm ? rnd(3, 5) : rnd(5, 10), H = sm ? rnd(1, 3) : rnd(2, 6), l = rnd(2, L - 2), w = sm ? rnd(1, W - 2) : rnd(2, W - 2), h = sm ? rnd(1, 3) : rnd(2, 6);
    const s1 = boxSA(L, W, H), s2 = boxSA(l, w, h);
    return mk({ L, W, H, l, w, h, s1, s2 }, s1 + s2 - 2 * l * w, 0);
  }
  function checkComp(it, r) {
    const f = it.form;
    if (f === 'cylOnBox') return judge(it, r, [[it.s1, it.r * it.r + 2 * it.r * it.h, 'The cylinder’s top replaces the hidden circle'], [it.s1, 2 * it.r * it.r + 2 * it.r * it.h, 'Two circles are hidden: take them off'], [it.s1, 2 * it.r * it.h - it.r * it.r, 'The cylinder’s top still shows']], 'box + curved side 2πrh');
    if (f === 'three') return judge(it, r, [[it.s1 + it.s2 + it.s3, 0, 'Two glued joins are hidden'], [it.s1 + it.s2 + it.s3 - it.l * it.w - it.m * it.k, 0, 'Each join hides 2 faces'], [it.s1 + it.s2 + it.s3 - 2 * it.l * it.w, 0, 'Both joins hide faces']], 'all three − 2 · each join');
    const g = f === 'side' ? it.g : it.l * it.w;
    if (is(it, r, it.a, it.p)) return { ok: true };
    if (is(it, r, it.s1 + it.s2, 0)) return { code: 'nohide', cue: 'The glued faces are hidden' };
    if (is(it, r, it.s1 + it.s2 - g, 0)) return { code: 'once', cue: 'Hidden on both boxes: 2 ·' };
    if (!f && is(it, r, it.L * it.W * it.H + it.l * it.w * it.h, 0)) return { code: 'vol', cue: 'That’s volume. Add the faces' };
    if (f === 'side' && is(it, r, it.s1 + it.s2 - 2 * it.l * it.w, 0)) return { code: 'face', cue: 'The glued face is w · h' };
    return judge(it, r, [], 'Both surfaces, minus 2 · glued');
  }

  /* SA or V? Level 1 the job names it (paint, fill); Level 3 picks the unit: m (around), m² (cover), m³ (fill). */
  const JOBS = [
    ['🎨', 'Paint a water tank', 'sa'], ['💧', 'Water a tank holds', 'v'],
    ['🥫', 'Label around a can', 'sa'], ['🥣', 'Soup in a can', 'v'],
    ['🐠', 'Glass for a fish tank', 'sa'], ['🐠', 'Water in a fish tank', 'v'],
    ['📦', 'Cardboard for a box', 'sa'], ['📦', 'Packing peanuts to fill a box', 'v'],
    ['🎈', 'Rubber for a balloon', 'sa'], ['🎈', 'Air in a balloon', 'v'],
    ['⛺', 'Fabric for a tent', 'sa'], ['⛺', 'Air inside a tent', 'v'],
    ['🥛', 'Wax coating on a milk carton', 'sa'], ['🥛', 'Milk in a carton', 'v'],
    ['🏠', 'Shingles for a roof', 'sa'], ['🏠', 'Air to heat in a house', 'v'],
    ['🎁', 'Wrap a gift box', 'sa'], ['⛱', 'Sand for a sandbox', 'v'],
    ['🎂', 'Icing on a cake', 'sa'], ['🌾', 'Grain in an elevator', 'v'],
    ['⚽', 'Leather to cover a ball', 'sa'], ['🧊', 'Ice in a cube tray', 'v'],
    ['🍫', 'Chocolate coating on a bar', 'sa'], ['⛽', 'Gas in a tank', 'v'],
    ['🌯', 'Foil around a burrito', 'sa'], ['🧱', 'Concrete for a step', 'v'],
    ['🪵', 'Varnish on a wooden chest', 'sa'], ['🪴', 'Soil for a planter', 'v'],
    ['🖼', 'Wallpaper for a room', 'sa'], ['🍿', 'Popcorn in a bucket', 'v'],
    ['🎲', 'Stickers to cover a cube', 'sa'], ['☕', 'Coffee in a mug', 'v'],
    ['🛢', 'Rust paint on a barrel', 'sa'], ['🛢', 'Oil a barrel holds', 'v'],
    ['🏊', 'Tiles to line a pool', 'sa'], ['💧', 'Fill a pool', 'v']
  ];
  const EASY = ['Paint a water tank', 'Wrap a gift box', 'Fill a pool', 'Water a tank holds', 'Cardboard for a box', 'Sand for a sandbox', 'Stickers to cover a cube', 'Coffee in a mug', 'Soil for a planter', 'Fabric for a tent', 'Oil a barrel holds', 'Tiles to line a pool'];
  const UNITS = [
    ['🌱', 'Fence around a garden', 'm'], ['🏃', 'Trim around a window', 'm'], ['🎀', 'Ribbon around a box', 'm'], ['🏟', 'Lap around a track', 'm'], ['🖼', 'Frame around a painting', 'm'],
    ['🌱', 'Sod to cover a garden', 'm2'], ['🏠', 'Shingles for a roof', 'm2'], ['🎨', 'Paint for a wall', 'm2'], ['🏊', 'Tiles to line a pool', 'm2'], ['⛺', 'Fabric for a tent', 'm2'],
    ['💧', 'Water to fill a pool', 'm3'], ['🧱', 'Concrete for a step', 'm3'], ['🌾', 'Grain in a silo', 'm3'], ['🏠', 'Air to heat in a house', 'm3'], ['🪴', 'Soil for a planter', 'm3']
  ];
  function genJob(n, lv) {
    lv = lv2(lv);
    if (lv === 3) { const [icon, text, ans] = pick(UNITS); return { form: 'unit', icon, text, ans }; }
    const [icon, text, ans] = pick(lv === 1 ? JOBS.filter(j => EASY.indexOf(j[1]) >= 0) : JOBS); return { icon, text, ans };
  }
  function checkJob(it, r) {
    if (r.v === it.ans) return { ok: true };
    if (it.form === 'unit') return { code: 'is-' + it.ans, cue: { m: 'Around the edge: a length, m', m2: 'Covers a surface: m²', m3: 'Fills a space: m³' }[it.ans] };
    return it.ans === 'sa' ? { code: 'saidv', cue: 'Covers the outside: surface area' } : { code: 'saidsa', cue: 'Fills the inside: volume' };
  }

  return { JOBS, UNITS, PI, fmt, ans1, keys, total, close, genArea, checkArea, genSA, checkSA, genVol, checkVol, SA, VOL, SAap, VOLap, SL, TRIS, genThird, checkThird, genSphere, checkSphere, genComp, checkComp, genJob, checkJob };
})();
/* ===================== MODEL END ===================== */
