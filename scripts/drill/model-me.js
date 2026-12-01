/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { q, eq, val, rnd, pick, chance } = Q;
  const hit = (g, list) => list.find(e => eq(g, e[0]));
  // A typed decimal for a π answer: leave π in. Not the right number, not a named error, and within 0.3 % of v × π.
  const leavePi = (it, g, errs) => {
    if (!it.pi || g == null) return false;
    if (eq(g, it.v) || errs(it).some(e => eq(g, e[0]))) return false;
    const t = it.v * Math.PI;
    return Math.abs(val(g) - t) <= Math.abs(t) * .003 + 1e-9;
  };

  /* ME1 area of a 2D shape */
  function genArea(n, lv = 2) {
    if (lv === 1) return genArea1();
    if (lv === 3) return genArea3();
    return genArea2();
  }
  function genArea1() {
    const shape = pick(['rect', 'tri', 'circle']);
    if (shape === 'rect') { const l = rnd(3, 10), w = rnd(2, 9); return { shape, l, w, v: l * w }; }
    if (shape === 'tri') { const b = 2 * rnd(1, 5), h = rnd(2, 9); return { shape, b, h, v: b * h / 2 }; }
    const r = rnd(2, 10); return { shape, r, useD: false, pi: 1, v: r * r };
  }
  function genArea2() {
    const shape = pick(['rect', 'tri', 'tri', 'circle', 'circle', 'para']);
    if (shape === 'rect') { const l = rnd(3, 12), w = rnd(2, 12); return { shape, l, w, v: l * w }; }
    if (shape === 'tri') { let b, h; do { b = rnd(3, 12); h = rnd(2, 12); } while ((b * h) % 2); return { shape, b, h, v: b * h / 2 }; }
    if (shape === 'para') { const b = rnd(4, 12), h = rnd(2, 10), s = h + rnd(1, 4); return { shape, b, h, s, v: b * h }; }
    const r = rnd(2, 12), useD = chance(.4); return { shape, r, useD, pi: 1, v: r * r };
  }
  function genArea3() {
    const form = pick(['semi', 'ring', 'turn', 'ell']);
    if (form === 'semi') {
      const r = pick([2, 4, 6, 8, 10]); let l; do { l = rnd(3, 10); } while (l === 2 * r);
      return { form, l, r, n: 2 * r * l, p: r * r / 2 };
    }
    if (form === 'ring') { const R = rnd(3, 10), r = rnd(1, R - 1); return { form, R, r, pi: 1, v: R * R - r * r }; }
    if (form === 'ell') {
      const a = rnd(6, 12), b = rnd(6, 12), c = rnd(2, a - 2), e = rnd(2, b - 2);
      return { form, a, b, c, e, v: a * b - c * e };
    }
    const sh = pick(['c', 't', 'p']);
    if (sh === 'c') { const k = rnd(2, 12); return { form, sh, A: k * k, v: 2 * k }; }
    if (sh === 't') { for (;;) { const g = rnd(3, 12), v = rnd(2, 12); if ((v * g) % 2) continue; return { form, sh, A: v * g / 2, g, v }; } }
    const g = rnd(3, 12), v = rnd(Math.max(4, Math.ceil(g * .6)), 12), s = g + rnd(1, 4);
    return { form, sh, A: v * g, g, s, v };
  }
  function errsArea(it) {
    if (it.form) {
      if (it.form === 'ring') { const R = it.R, r = it.r; return [[4 * R * R - 4 * r * r, 'Use radii: halve both', 'd'], [(R - r) * (R - r), 'Square each radius first', 'sqfirst'], [R * R + r * r, 'Take away the hole', 'plus'], [R * R, 'Take away the hole', 'big']]; }
      if (it.form === 'turn') {
        const A = it.A, g = it.g;
        if (it.sh === 'c') { const k = Math.round(Math.sqrt(A)); return [[k, 'That’s r. d = 2 × r', 'r'], [q(A, 2), 'r × r = ' + A, 'half'], [A, 'r × r = ' + A, 'A']]; }
        if (it.sh === 't') return [[q(A, g), 'Triangle: undo the ½ first', 'half']];
        const out = []; if (A % it.s === 0) out.push([A / it.s, 'Use the height, not the slant', 'slant']);
        out.push([2 * A / g, 'Parallelogram: no ½', 'half']); return out;
      }
      if (it.form === 'ell') { const { a, b, c, e } = it; return [[a * b - (a - c) * (b - e), 'Find the missing sides first', 'miss'], [a * b, 'Take away the corner', 'nocut'], [a * b + c * e, 'Take away the corner', 'add']]; }
      return [];
    }
    if (it.shape === 'tri') return [[it.b * it.h, 'Triangle: ½ × b × h', 'half']];
    if (it.shape === 'circle') { const r = it.r; return [[4 * r * r, 'Use the radius: half of d', 'd'], [2 * r, 'That’s the circumference: πr²', 'circ'], [r, 'Square the radius: πr²', 'sq']]; }
    if (it.shape === 'para') return [[it.b * it.s, 'Use the height, not the slant side', 'slant'], [it.b * it.h / 2, 'Parallelogram: b × h, no ½', 'half']];
    return [];
  }
  const otherArea = it => it.form === 'semi' ? 'Rectangle + half circle' : it.form === 'ring' ? 'Big circle − small circle' : it.form === 'ell' ? 'Big rectangle − corner' :
    it.form === 'turn' ? (it.sh === 'c' ? 'r × r = ' + it.A : it.sh === 't' ? '½ × b × h = ' + it.A : 'b × ' + it.g + ' = ' + it.A) :
    { rect: 'l × w', tri: '½ × b × h', circle: 'π × r × r', para: 'base × height' }[it.shape];
  function checkArea(it, r) {
    if (it.form === 'semi') {
      if (eq(r.n, it.n) && eq(r.p, it.p)) return { ok: true };
      if (eq(r.n, it.n)) {
        if (eq(r.p, it.r * it.r)) return { code: 'half', cue: 'Half a circle: half of π r²' };
        if (eq(r.p, 2 * it.r * it.r)) return { code: 'short', cue: 'Use r, half the short side' };
        return { code: 'part', cue: 'Half of π × r × r' };
      }
      if (eq(r.p, it.p)) return { code: 'rect', cue: 'Rectangle: l × w' };
      return { code: 'other', cue: 'Rectangle + half circle' };
    }
    const g = r.v; if (eq(g, it.v)) return { ok: true };
    const w = hit(g, errsArea(it));
    if (w) return { code: w[2], cue: w[1] };
    return { code: 'other', cue: otherArea(it) };
  }

  /* ME2 surface area, ME3 volume: right prisms and cylinders */
  const TRIS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]];
  const VOL2 = it => it.shape === 'box' ? it.l * it.w * it.h : it.shape === 'cyl' ? it.r * it.r * it.h : it.a * it.b / 2 * it.L;
  const SA2 = it => it.shape === 'box' ? 2 * (it.l * it.w + it.l * it.h + it.w * it.h) : it.shape === 'cyl' ? 2 * it.r * it.r + 2 * it.r * it.h : it.a * it.b + (it.a + it.b + it.c) * it.L;
  function genVol(n, lv = 2) { if (lv === 1) return genVol1(); if (lv === 3) return genVol3(); return genVol2(); }
  function genVol1() {
    if (chance(.5)) { const l = rnd(2, 6), w = rnd(2, 6), h = rnd(2, 6); return { shape: 'box', l, w, h, v: l * w * h }; }
    const r = pick([2, 3, 4, 5, 10]), h = rnd(2, 6); return { shape: 'cyl', r, h, useD: false, pi: 1, v: r * r * h };
  }
  function genVol2() {
    const shape = pick(['box', 'box', 'cyl', 'cyl', 'tri']);
    if (shape === 'box') { const l = rnd(2, 10), w = rnd(2, 6), h = rnd(2, 6); return { shape, l, w, h, v: l * w * h }; }
    if (shape === 'cyl') { const r = pick([2, 3, 4, 5, 6, 10]), h = rnd(2, 10); return { shape, r, h, useD: chance(.35), pi: 1, v: r * r * h }; }
    const t = pick(TRIS_SA), [a, b, c] = t, L = a === 3 && b === 4 ? rnd(2, 10) : pick([2, 3, 4, 5, 10]);
    return { shape, a, b, c, L, v: a * b / 2 * L };
  }
  function genVol3() {
    const form = pick(['find', 'pipe', 'leg', 'part']);
    if (form === 'find') {
      const sd = pick(['cylh', 'cylr', 'box']);
      if (sd === 'cylh') { const r = pick([2, 3, 4, 5, 6, 10]), h = rnd(2, 10); return { form, sd, r, h, S: r * r * h, v: h }; }
      if (sd === 'cylr') { const r = rnd(2, 10), h = rnd(2, 6); return { form, sd, r, h, S: r * r * h, v: r }; }
      const l = rnd(2, 10), w = rnd(2, 6), h = rnd(2, 10); return { form, sd: 'box', l, w, h, S: l * w * h, v: h };
    }
    if (form === 'pipe') { const R = rnd(2, 6), r = rnd(1, R - 1), h = rnd(2, 10); return { form, R, r, h, pi: 1, v: (R * R - r * r) * h }; }
    if (form === 'leg') {
      const t = pick(TRIS), L = t[0] === 3 && t[1] === 4 ? rnd(2, 10) : pick([2, 3, 5, 10]);
      let [a, b, c] = t; if (chance(.5)) { const s = a; a = b; b = s; }
      return { form, a, b, c, L, v: a * b * L / 2 };
    }
    const sd = pick(['box', 'cyl']), [t, b] = pick([[1, 2], [1, 4], [3, 4], [1, 3], [2, 3], [2, 5], [3, 5]]), H = b * rnd(Math.ceil(4 / b), Math.floor(12 / b));
    if (sd === 'box') { const l = rnd(2, 6), w = rnd(2, 6); return { form, sd, t, b, l, w, H, v: t * l * w * H / b }; }
    const r = rnd(2, 5); return { form, sd: 'cyl', t, b, r, H, pi: 1, v: t * r * r * H / b };
  }
  const TRIS_SA = [[3, 4, 5], [6, 8, 10], [5, 12, 13]];
  function genSA(n, lv = 2) { if (lv === 1) return genSA1(); if (lv === 3) return genSA3(); return genSA2(); }
  function genSA1() {
    if (chance(.5)) { const l = rnd(2, 5), w = rnd(2, 5), h = rnd(2, 5); return { shape: 'box', l, w, h, v: 2 * (l * w + l * h + w * h) }; }
    const r = rnd(2, 5), h = rnd(2, 6); return { shape: 'cyl', r, h, useD: false, pi: 1, v: 2 * r * r + 2 * r * h };
  }
  function genSA2() {
    const shape = pick(['box', 'box', 'cyl', 'cyl', 'tri']);
    if (shape === 'box') { const l = rnd(3, 10), w = rnd(2, 6), h = rnd(2, 6); return { shape, l, w, h, v: 2 * (l * w + l * h + w * h) }; }
    if (shape === 'cyl') { const r = pick([2, 3, 4, 5, 6, 10]), h = rnd(2, 10); return { shape, r, h, useD: chance(.35), pi: 1, v: 2 * r * r + 2 * r * h }; }
    const t = pick(TRIS_SA), [a, b, c] = t, L = a === 3 && b === 4 ? rnd(2, 10) : pick([2, 3, 4, 5, 10]);
    return { shape, a, b, c, L, v: a * b + (a + b + c) * L };
  }
  function genSA3() {
    const form = pick(['open', 'find', 'leg', 'net']);
    if (form === 'open') {
      const sd = pick(['cyl', 'box']);
      if (sd === 'cyl') { const r = pick([2, 3, 4, 5, 6, 10]), h = rnd(2, 10); return { form, sd, r, h, pi: 1, v: r * r + 2 * r * h }; }
      const l = rnd(3, 8), w = rnd(2, 6), h = rnd(2, 6); return { form, sd, l, w, h, v: l * w + 2 * l * h + 2 * w * h };
    }
    if (form === 'find') {
      const sd = pick(['cyl', 'box']);
      if (sd === 'cyl') { const r = pick([2, 3, 4, 5, 6, 10]), h = rnd(2, 10); return { form, sd, r, h, S: 2 * r * r + 2 * r * h, v: h }; }
      const l = rnd(2, 8), w = rnd(2, 6), h = rnd(2, 8); return { form, sd, l, w, h, S: 2 * (l * w + l * h + w * h), v: h };
    }
    if (form === 'leg') {
      const t = pick(TRIS), L = t[0] === 3 && t[1] === 4 ? rnd(2, 10) : pick([2, 3, 5, 10]);
      let [a, b, c] = t; if (chance(.5)) { const s = a; a = b; b = s; }
      return { form, a, b, c, L, v: a * b + (a + b + c) * L };
    }
    const r = pick([2, 3, 4, 5, 6, 10]), h = rnd(2, 10);
    return { form, C: 2 * r, r, h, pi: 1, v: 2 * r * r + 2 * r * h };
  }
  function errsSA(it) {
    if (it.form) {
      if (it.form === 'open') {
        if (it.sd === 'cyl') { const r = it.r, h = it.h; return [[2 * r * r + 2 * r * h, 'No lid: one circle', 'both'], [2 * r * h, 'Add the bottom circle', 'curved'], [4 * r * r + 4 * r * h, 'Use r, not d', 'd1'], [4 * r * r + 2 * r * h, 'Use r, not d', 'd2'], [r * r * h, 'That’s volume. Add the faces', 'vol']]; }
        const { l, w, h } = it; return [[2 * (l * w + l * h + w * h), 'No lid: one l × w face', 'six'], [2 * (l * h + w * h), 'Add the bottom', 'curved'], [l * w * h, 'That’s volume. Add the faces', 'vol']];
      }
      if (it.form === 'find') {
        if (it.sd === 'cyl') { const r = it.r, S = it.S, out = []; if (S % (2 * r) === 0) out.push([S / (2 * r), 'Take away both circles first', 'circles']); if ((S - r * r) % (2 * r) === 0) out.push([(S - r * r) / (2 * r), 'Two circles: top and bottom', 'onecircle']); if (S % (r * r) === 0) out.push([S / (r * r), 'That’s for volume', 'vol']); return out; }
        const { l, w, S } = it, out = []; if (S % (l * w) === 0) out.push([S / (l * w), 'That’s for volume', 'vol']); if ((S - l * w) % (2 * (l + w)) === 0) out.push([(S - l * w) / (2 * (l + w)), 'Top and bottom: take both', 'oneface']); return out;
      }
      if (it.form === 'leg') { const { a, b, c, L } = it; return [[a * c + (a + c + c) * L, 'c is not a leg: find b', 'c1'], [a * c + (a + b + c) * L, 'c is not a leg: find b', 'c2'], [a * b / 2 + (a + b + c) * L, 'Two triangles: front and back', 'one'], [2 * a * b + (a + b + c) * L, 'Triangle: ½ × a × b each', 'double'], [a * b + (a + c) * L, 'Three rectangles', 'three'], [a * b / 2 * L, 'That’s volume. Add the faces', 'vol']]; }
      const { C, r, h } = it; return [[C * h, 'Add the two circles', 'rect'], [C * h + r * r, 'Two circles: top and bottom', 'onecircle'], [2 * C * C + C * h, 'C is the way around: halve it', 'dblC']];
    }
    if (it.shape === 'box') return [[it.v / 2, 'Each face has a twin: × 2', 'twin']];
    if (it.shape === 'cyl') { const r = it.r, h = it.h; return [[r * r + 2 * r * h, 'Two circles: top and bottom', 'onecircle'], [2 * r * h, 'Add the two circles', 'curved'], [8 * r * r + 4 * r * h, 'Use r, not d', 'd1'], [8 * r * r + 2 * r * h, 'Use r, not d', 'd2']]; }
    const { a, b, c, L } = it; return [[2 * a * b + (a + b + c) * L, 'Triangle: ½ × a × b each', 'double'], [a * b / 2 + (a + b + c) * L, 'Two triangles: front and back', 'one']];
  }
  const otherSA = it => it.form === 'open' ? (it.sd === 'cyl' ? 'One circle + curved side' : 'Five faces: no top') : it.form === 'find' ? (it.sd === 'cyl' ? 'Circles first, then the side' : 'Take away top and bottom') : it.form === 'leg' ? 'Find the leg, then five faces' : it.form === 'net' ? 'C = 2 × π × r: find r' : 'Unfold it: add every face';
  function checkSA(it, r) {
    const g = r.v; if (eq(g, it.v)) return { ok: true };
    if (!it.form && eq(g, VOL2(it))) return { code: 'vol', cue: 'That’s volume. Add the face areas' };
    const w = hit(g, errsSA(it));
    if (w) return { code: w[2], cue: w[1] };
    return { code: 'other', cue: otherSA(it) };
  }
  function errsVol(it) {
    if (it.form) {
      if (it.form === 'find') {
        const S = it.S, out = [];
        if (it.sd === 'cylh') { const r = it.r; if (S % (4 * r * r) === 0) out.push([S / (4 * r * r), 'Use r, not d', 'd']); if (S % (2 * r) === 0) out.push([S / (2 * r), 'Base is r × r', 'base']); }
        else if (it.sd === 'cylr') { const h = it.h; if (S % h === 0) out.push([S / h, 'That’s r × r', 'sq']); if ((S / h) % 2 === 0) out.push([S / h / 2, 'Square root, not half', 'half']); }
        else { const { l, w } = it; if (S % (l + w) === 0) out.push([S / (l + w), 'Base is l × w', 'sum']); out.push([S - l * w, 'Divide by the base', 'sub']); }
        return out;
      }
      if (it.form === 'pipe') { const { R, r, h } = it; return [[(4 * R * R - 4 * r * r) * h, 'Use radii: halve both', 'd'], [(R - r) * (R - r) * h, 'Square each radius first', 'sqfirst'], [R * R * h, 'Take away the hole', 'big'], [(R * R + r * r) * h, 'Take away the hole', 'plus']]; }
      if (it.form === 'leg') { const { a, b, c, L } = it; return [[a * c * L / 2, 'c is not a leg: find b', 'c'], [a * b * L, 'Triangle base: ½ × a × b', 'half']]; }
      const full = it.sd === 'box' ? it.l * it.w * it.H : it.r * it.r * it.H, out = [[full, 'It is only ' + it.t + '/' + it.b + ' full', 'full']];
      if (it.t > 1) out.push([full / it.b, 'Times ' + it.t + ' as well', 'divb']);
      const empty = full * (it.b - it.t) / it.b; if (empty !== it.v) out.push([empty, 'That’s the empty part', 'empty']);
      return out;
    }
    if (it.shape === 'cyl') { const r = it.r, h = it.h; return [[4 * r * r * h, 'Use r, not d', 'd'], [2 * r * h, 'Base is a circle: πr²', 'base'], [r * h, 'Square the radius', 'sq']]; }
    if (it.shape === 'tri') { const { a, b, L } = it; return [[a * b * L, 'Triangle base: ½ × a × b', 'half']]; }
    return [[it.l + it.w + it.h, 'Multiply, don’t add', 'add'], [it.l * it.w + it.h, 'Base area × height', 'base']];
  }
  const otherVol = it => it.form === 'find' ? (it.sd === 'cylr' ? 'r × r = V ÷ h' : 'V ÷ base area') : it.form === 'pipe' ? 'Big cylinder − hole' : it.form === 'leg' ? 'Find the leg first' : it.form === 'part' ? 'Volume, then the fraction' : 'Base area × height';
  function checkVol(it, r) {
    const g = r.v; if (eq(g, it.v)) return { ok: true };
    if (!it.form && eq(g, SA2(it))) return { code: 'sa', cue: 'That’s surface area. V = B × h' };
    const w = hit(g, errsVol(it));
    if (w) return { code: w[2], cue: w[1] };
    return { code: 'other', cue: otherVol(it) };
  }

  /* ME4 cones and pyramids: one third of the prism or cylinder */
  const SL = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17]];
  function genThird(n, lv = 2) { if (lv === 1) return genThird1(); if (lv === 3) return genThird3(); return genThird2(); }
  function genThird2() {
    const shape = pick(['cone', 'pyr']), [a, h, l] = pick(SL);   // a = radius (cone) or half the side (pyramid)
    return shape === 'cone' ? { shape, r: a, h, l, pi: 1, v: a * a * h / 3 } : { shape, s: 2 * a, h, l, v: 4 * a * a * h / 3 };
  }
  function genThird1() {
    if (chance(.5)) { const r = rnd(2, 6), h = pick([3, 6, 9, 12]); return { shape: 'cone', r, h, pi: 1, v: r * r * h / 3 }; }
    const s = rnd(2, 10), h = pick([3, 6, 9, 12]); return { shape: 'pyr', s, h, v: s * s * h / 3 };
  }
  function genThird3() {
    const form = pick(['slant', 'find', 'silo', 'share']);
    if (form === 'slant') {
      const sd = pick(['cone', 'pyr']), [a, h, l] = pick(SL);
      return sd === 'cone' ? { form, sd, a, h, l, pi: 1, v: a * a * h / 3 } : { form, sd, a, h, l, v: 4 * a * a * h / 3 };
    }
    if (form === 'find') {
      const sd = pick(['cone', 'pyr']);
      if (sd === 'cone') { const r = rnd(2, 6), h = pick([3, 6, 9, 12]); return { form, sd, r, h, S: r * r * h / 3, v: h }; }
      const s = rnd(2, 10), h = pick([3, 6, 9, 12]); return { form, sd, s, h, S: s * s * h / 3, v: h };
    }
    if (form === 'silo') {
      const sd = pick(['cyl', 'box']), k = pick([3, 6, 9]);
      if (sd === 'cyl') { const r = pick([2, 3, 4, 5, 6, 10]), H = rnd(2, 10); return { form, sd, r, H, k, pi: 1, v: r * r * H + r * r * k / 3 }; }
      const s = pick([2, 3, 4, 5, 6, 10]), H = rnd(2, 10); return { form, sd, s, H, k, v: s * s * H + s * s * k / 3 };
    }
    const sd = pick(['cone', 'cyl', 'rest']);
    if (sd === 'cyl') { const S0 = rnd(2, 40); return { form, sd, S: S0, pi: 1, v: 3 * S0 }; }
    const S0 = 3 * rnd(2, 40);
    return { form, sd, S: S0, pi: 1, v: sd === 'cone' ? S0 / 3 : 2 * S0 / 3 };
  }
  function errsThird(it) {
    if (it.form) {
      if (it.form === 'slant') {
        const cone = it.sd === 'cone', a = it.a, h = it.h, l = it.l, B = cone ? a * a : 4 * a * a, out = [];
        if ((B * l) % 3 === 0) out.push([B * l / 3, 'Volume uses h, not the slant', 'slant']);
        out.push([B * h, cone ? '⅓ of the cylinder' : '⅓ of the box', 'third']);
        if (cone) out.push([4 * a * a * h / 3, 'Use r, not d', 'd']);
        return out;
      }
      if (it.form === 'find') { const B = it.sd === 'cone' ? it.r * it.r : it.s * it.s, out = []; if (it.S % B === 0) out.push([it.S / B, 'Undo the ⅓: × 3 first', 'third']); if (it.S % (3 * B) === 0) out.push([it.S / (3 * B), 'Undo the ⅓: × 3 first', 'third9']); return out; }
      if (it.form === 'silo') { const B = it.sd === 'cyl' ? it.r * it.r : it.s * it.s; return [[B * it.H + B * it.k, 'The top is ⅓', 'top'], [B * (it.H + it.k) / 3, 'Only the top is ⅓', 'allthird'], [B * it.H, 'Add the top', 'bottom'], [B * it.k / 3, 'Add the bottom', 'toponly']]; }
      const S0 = it.S;
      if (it.sd === 'cone') return [[3 * S0, 'The cone is smaller', 'three'], [S0 / 2, '⅓, not ½', 'half'], [2 * S0 / 3, 'That’s what is left', 'rest']];
      if (it.sd === 'cyl') { const out = []; if (S0 % 3 === 0) out.push([S0 / 3, 'The cylinder is bigger', 'third']); out.push([2 * S0, '3 times, not 2', 'two']); return out; }
      return [[S0 / 3, 'That’s the cone', 'cone'], [S0 / 2, '⅓, not ½', 'half']];
    }
    const B = it.shape === 'cone' ? it.r * it.r : it.s * it.s, out = [[B * it.h, 'Cone or pyramid: ⅓ of the cylinder', 'third']];
    if (it.l != null) out.push([B * it.l / 3, 'Volume uses h, not the slant', 'slant'], [B * it.h / 2, '⅓, not ½', 'half'], [B * it.l, 'Use h and ⅓', 'lh']);
    else out.push([B * it.h / 2, '⅓, not ½', 'half']);
    return out;
  }
  const otherThird = it => it.form === 'slant' ? 'Find h first, then ⅓' : it.form === 'find' ? '⅓ × base × h = V' : it.form === 'silo' ? 'Add the two volumes' : it.form === 'share' ? (it.sd === 'rest' ? 'Cylinder − ⅓ of it' : 'Cone = ⅓ of the cylinder') : '⅓ × base area × h';
  function checkThird(it, r) {
    const g = r.v; if (eq(g, it.v)) return { ok: true };
    const w = hit(g, errsThird(it));
    if (w) return { code: w[2], cue: w[1] };
    return { code: 'other', cue: otherThird(it) };
  }

  /* ME4 spheres */
  function genSphere(n, lv = 2) { if (lv === 1) return genSphere1(); if (lv === 3) return genSphere3(); return genSphere2(); }
  function genSphere2() {
    const what = pick(['V', 'SA']);
    if (what === 'V') { const r = pick([3, 6, 9, 12]); return { what, r, useD: chance(.4), pi: 1, v: 4 * r * r * r / 3 }; }
    const r = rnd(2, 10); return { what, r, useD: chance(.4), pi: 1, v: 4 * r * r };
  }
  function genSphere1() {
    const what = pick(['V', 'SA']);
    if (what === 'V') { const r = pick([3, 6, 9]); return { what, r, useD: false, pi: 1, v: 4 * r * r * r / 3 }; }
    const r = rnd(2, 10); return { what, r, useD: false, pi: 1, v: 4 * r * r };
  }
  function genSphere3() {
    const form = pick(['find', 'hemi', 'both', 'caps']);
    if (form === 'find') {
      const sd = pick(['sa', 'v']);
      if (sd === 'sa') { const r = rnd(2, 10); return { form, sd, r, S: 4 * r * r, v: 2 * r }; }
      const r = pick([3, 6, 9]); return { form, sd, r, S: 4 * r * r * r / 3, v: r };
    }
    if (form === 'hemi') {
      const sd = pick(['v', 'sa']);
      if (sd === 'v') { const r = pick([3, 6, 9, 12]); return { form, sd, r, pi: 1, v: 2 * r * r * r / 3 }; }
      const r = rnd(2, 10); return { form, sd, r, pi: 1, v: 3 * r * r };
    }
    if (form === 'both') {
      const r = pick([6, 9, 12]), sd = pick(['sa', 'v']);
      return sd === 'sa' ? { form, sd, r, S: 4 * r * r, pi: 1, v: 4 * r * r * r / 3 } : { form, sd, r, S: 4 * r * r * r / 3, pi: 1, v: 4 * r * r };
    }
    const r = pick([3, 6]), h = rnd(2, 10);
    return { form, r, h, showD: chance(.5), pi: 1, v: r * r * h + 4 * r * r * r / 3 };
  }
  function errsSphere(it) {
    if (it.form) {
      if (it.form === 'find') {
        if (it.sd === 'sa') { const r = it.r, S = it.S; return [[r, 'That’s r. d = 2 × r', 'r'], [S / 4, 'That’s r × r', 'sq'], [S / 2, 'Divide by 4, then √', 'half']]; }
        const r = it.r, S = it.S; return [[S / 4, 'Undo ⁴⁄₃: × 3, ÷ 4', 'undo'], [2 * r, 'That’s d, not r', 'd']];
      }
      if (it.form === 'hemi') {
        if (it.sd === 'v') { const r = it.r; return [[4 * r * r * r / 3, 'Half a sphere: ÷ 2', 'full'], [16 * r * r * r / 3, 'Use r, half of d', 'd'], [3 * r * r, 'That’s surface area', 'sa']]; }
        const r = it.r; return [[2 * r * r, 'Add the flat circle', 'flat'], [4 * r * r, 'Half the sphere + a circle', 'full'], [12 * r * r, 'Use r, half of d', 'd'], [5 * r * r, 'Half the sphere + a circle', 'five']];
      }
      if (it.form === 'both') {
        if (it.sd === 'sa') { const r = it.r; return [[it.S, 'That’s SA. Find r first', 'sa'], [r, 'That’s r. Now the volume', 'r'], [r * r * r, 'Don’t forget the ⁴⁄₃', 'cube']]; }
        const r = it.r; return [[it.S, 'That’s V. Find r first', 'v'], [r, 'That’s r. Now 4r²', 'r'], [r * r, 'Four circles: 4r²', 'sq']];
      }
      const { r, h, showD } = it, out = [[r * r * h + 2 * r * r * r / 3, 'Two half spheres make one', 'half'], [r * r * h, 'Add the ends', 'cyl'], [4 * r * r * r / 3, 'Add the cylinder', 'sphere'], [r * r * h + 8 * r * r * r / 3, 'Two half spheres make one', 'four']];
      if (showD) out.push([4 * r * r * h + 32 * r * r * r / 3, 'Use r, not d', 'd']);
      return out;
    }
    const r = it.r;
    if (it.what === 'V') return [[32 * r * r * r / 3, 'Use r, half of d', 'd'], [4 * r * r, 'That’s surface area: ⁴⁄₃πr³', 'sa'], [r * r * r, 'Don’t forget the ⁴⁄₃', 'cube'], [4 * r * r * r, '⁴⁄₃, not 4', 'four']];
    return [[16 * r * r, 'Use r, half of d', 'd'], [4 * r * r * r / 3, 'That’s volume: 4πr²', 'v'], [r * r, 'Four circles: 4πr²', 'sq']];
  }
  const otherSphere = it => it.form === 'find' ? (it.sd === 'sa' ? '4 × r × r = ' + it.S : '⁴⁄₃ × r³ = ' + it.S) : it.form === 'hemi' ? (it.sd === 'v' ? 'Half of ⁴⁄₃ r³' : '2r² + r²') : it.form === 'both' ? 'Find r first' : it.form === 'caps' ? 'Cylinder + one sphere' : it.what === 'V' ? '⁴⁄₃ × π × r³' : '4 × π × r²';
  function checkSphere(it, r) {
    const g = r.v; if (eq(g, it.v)) return { ok: true };
    const w = hit(g, errsSphere(it));
    if (w) return { code: w[2], cue: w[1] };
    return { code: 'other', cue: otherSphere(it) };
  }

  /* ME5 composite */
  const CUBES = [
    { n: 3, cells: [[0, 0], [1, 0], [2, 0]], joins: 2 },
    { n: 3, cells: [[0, 0], [1, 0], [0, 1]], joins: 2 },
    { n: 4, cells: [[0, 0], [1, 0], [2, 0], [3, 0]], joins: 3 },
    { n: 4, cells: [[0, 0], [1, 0], [2, 0], [0, 1]], joins: 3 },
    { n: 4, cells: [[0, 0], [1, 0], [2, 0], [1, 1]], joins: 3 },
    { n: 4, cells: [[0, 0], [1, 0], [1, 1], [2, 1]], joins: 3 },
    { n: 4, cells: [[0, 0], [1, 0], [0, 1], [1, 1]], joins: 4 }
  ];
  function genComp(n, lv = 2) { if (lv === 1) return genComp1(); if (lv === 3) return genComp3(); return genComp2(); }
  function genComp2() {
    const L = rnd(5, 10), W = rnd(4, 6), H = rnd(2, 5), l = rnd(2, Math.min(5, L - 2)), w = rnd(2, Math.min(4, W - 2)), h = rnd(2, 5);
    const s1 = 2 * (L * W + L * H + W * H), s2 = 2 * (l * w + l * h + w * h);
    return { L, W, H, l, w, h, s1, s2, v: s1 + s2 - 2 * l * w };
  }
  function genComp1() {
    const L = rnd(4, 10), l = rnd(1, L - 2), s1 = 6 * L * L, s2 = 6 * l * l;
    return { L, W: L, H: L, l, w: l, h: l, s1, s2, v: s1 + s2 - 2 * l * l };
  }
  function genComp3() {
    const form = pick(['three', 'cubes', 'hole', 'cyl']);
    if (form === 'three') {
      const l1 = rnd(6, 10), w1 = rnd(5, 6), h1 = rnd(2, 4);
      const l2 = rnd(4, l1 - 2), w2 = rnd(3, w1 - 1), h2 = rnd(2, 4);
      const l3 = rnd(2, l2 - 2), w3 = rnd(2, w2 - 1), h3 = rnd(2, 4);
      const b = [[l1, w1, h1], [l2, w2, h2], [l3, w3, h3]];
      return { form, b, v: 2 * (l1 * w1 + l1 * h1 + w1 * h1) + 2 * h2 * (l2 + w2) + 2 * h3 * (l3 + w3) };
    }
    if (form === 'cubes') { const sh = pick(CUBES), a = rnd(2, 10); return { form, a, cells: sh.cells, joins: sh.joins, v: (6 * sh.n - 2 * sh.joins) * a * a }; }
    if (form === 'hole') {
      const L = rnd(5, 10), W = rnd(4, 6), H = rnd(2, 5), s = rnd(1, W - 2);
      return { form, L, W, H, s, v: 2 * (L * W + L * H + W * H) - 2 * s * s + 4 * s * H };
    }
    const r = rnd(2, 5), L = rnd(Math.max(5, 2 * r + 1), 12), W = rnd(Math.max(5, 2 * r + 1), 12), H = rnd(2, 5), h = rnd(2, 6);
    return { form, L, W, H, r, h, n: 2 * (L * W + L * H + W * H), p: 2 * r * h };
  }
  function errsComp(it) {
    if (it.form === 'three') {
      const [b1, b2, b3] = it.b, [l1, w1, h1] = b1, [l2, w2, h2] = b2, [l3, w3, h3] = b3;
      const s1 = 2 * (l1 * w1 + l1 * h1 + w1 * h1), s2 = 2 * (l2 * w2 + l2 * h2 + w2 * h2), s3 = 2 * (l3 * w3 + l3 * h3 + w3 * h3);
      return [[s1 + s2 + s3, 'The glued faces are hidden', 'all'], [s1 + s2 + s3 - l2 * w2 - l3 * w3, 'Hidden on both boxes: 2 ×', 'once'], [l1 * w1 * h1 + l2 * w2 * h2 + l3 * w3 * h3, 'That’s volume. Add the faces', 'vol']];
    }
    if (it.form === 'cubes') {
      const n = it.cells.length, a = it.a, j = it.joins, out = [[6 * n * a * a, 'The glued faces are hidden', 'all'], [(6 * n - j) * a * a, 'Each join hides two faces', 'once'], [n * a * a * a, 'That’s volume. Add the faces', 'vol']];
      if (a !== 1) out.push([6 * n - 2 * j, 'Times the area of a face', 'faces']);
      return out;
    }
    if (it.form === 'hole') {
      const { L, W, H, s } = it, S = 2 * (L * W + L * H + W * H);
      return [[S, 'The hole has walls too', 'nowalls'], [S - 2 * s * s, 'Add the hole’s four walls', 'walls'], [S + 4 * s * H, 'Two openings are missing', 'openings'], [S - 2 * s * s - 4 * s * H, 'Walls inside are added', 'inside'], [L * W * H - s * s * H, 'That’s volume. Add the faces', 'vol']];
    }
    const { s1, s2, l, w } = it;
    return [[s1 + s2, 'The glued faces are hidden', 'nohide'], [s1 + s2 - l * w, 'Hidden on both boxes: 2 ×', 'once'], [it.L * it.W * it.H + it.l * it.w * it.h, 'That’s volume. Add the faces', 'vol']];
  }
  const otherComp = it => it.form === 'three' ? 'Bottom box + sides of the others' : it.form === 'cubes' ? 'Count the faces you can touch' : it.form === 'hole' ? 'Outside − 2 openings + 4 walls' : it.form === 'cyl' ? 'Box + curved side' : 'Both surfaces, minus 2 × glued';
  function checkComp(it, r) {
    if (it.form === 'cyl') {
      if (eq(r.n, it.n) && eq(r.p, it.p)) return { ok: true };
      if (eq(r.n, it.n)) {
        if (eq(r.p, 2 * it.r * it.r + 2 * it.r * it.h)) return { code: 'full', cue: 'The bottom circle is hidden' };
        if (eq(r.p, it.r * it.r + 2 * it.r * it.h)) return { code: 'one', cue: 'Its top fills the covered circle' };
        if (eq(r.p, it.r * it.h)) return { code: 'half', cue: 'Curved side: 2 × π × r × h' };
        return { code: 'curved', cue: 'Curved side: 2 × π × r × h' };
      }
      if (eq(r.p, it.p)) return { code: 'box', cue: 'Box: six faces' };
      return { code: 'other', cue: 'Box + curved side' };
    }
    const g = r.v; if (eq(g, it.v)) return { ok: true };
    const w = hit(g, errsComp(it));
    if (w) return { code: w[2], cue: w[1] };
    return { code: 'other', cue: otherComp(it) };
  }

  /* SA or V? */
  // Many jobs come in pairs on the same object (the can's label vs the soup inside), so the object never gives the answer.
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
  // an object with sizes that make sense for it: [name, [area unit, lo, hi] …, [volume unit, lo, hi] …]
  const OBJECTS = [['Water tank', ['m²', 12, 60], ['L', 800, 9000], ['m³', 2, 40]], ['Cereal box', ['cm²', 900, 3000], ['cm³', 1200, 4800]], ['Soccer ball', ['cm²', 1300, 1600], ['cm³', 4800, 5800]], ['Paper cone', ['cm²', 60, 300], ['mL', 90, 500]], ['Soup can', ['cm²', 220, 400], ['mL', 280, 540]], ['Shipping crate', ['m²', 6, 24], ['m³', 1, 8]], ['Swimming pool', ['m²', 80, 600], ['m³', 60, 900]], ['Tent', ['m²', 9, 40], ['m³', 2, 20]], ['Oil drum', ['m²', 2, 3], ['L', 180, 220]], ['Vase', ['cm²', 400, 1500], ['mL', 500, 3000]], ['Marble', ['mm²', 500, 1200], ['mm³', 1100, 3600]], ['Planter', ['cm²', 2000, 8000], ['L', 10, 80]], ['Fridge', ['m²', 4, 8], ['L', 300, 700]], ['Juice box', ['cm²', 180, 260], ['mL', 150, 250]]];
  function unitText(w) { const o = pick(OBJECTS), u = pick(o.slice(1).filter(x => (x[0].indexOf('²') > 0) === (w === 'sa'))), k = u[2] - u[1] > 2000 ? 100 : u[2] - u[1] > 200 ? 10 : 1; return o[0] + ': ' + Math.round(rnd(u[1], u[2]) / k) * k + ' ' + u[0]; }
  // worked expressions with the numbers of a real solid
  function exprText(w) {
    const kind = pick(['box', 'cyl', 'ball', 'cone', 'pyr', 'tri']), x = rnd(3, 9), y = rnd(2, 8), z = rnd(3, 9), r = rnd(2, 9), [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]]);
    const ex = { box: ['2 × ' + x + ' × ' + y + ' + 2 × ' + x + ' × ' + z + ' + 2 × ' + y + ' × ' + z, x + ' × ' + y + ' × ' + z],
      cyl: ['2 × π × ' + r + ' × ' + r + ' + 2 × π × ' + r + ' × ' + z, 'π × ' + r + ' × ' + r + ' × ' + z],
      ball: ['4 × π × ' + r + ' × ' + r, '⁴⁄₃ × π × ' + r + ' × ' + r + ' × ' + r],
      cone: ['π × ' + a + ' × ' + a + ' + π × ' + a + ' × ' + c, '⅓ × π × ' + a + ' × ' + a + ' × ' + b],
      pyr: [2 * a + ' × ' + 2 * a + ' + 4 × ½ × ' + 2 * a + ' × ' + c, '⅓ × ' + 2 * a + ' × ' + 2 * a + ' × ' + b],
      tri: [a + ' × ' + b + ' + ' + (a + b + c) + ' × ' + z, '½ × ' + a + ' × ' + b + ' × ' + z] }[kind];
    return ex[w === 'sa' ? 0 : 1];
  }
  const RATE = {
    sa: ['One can of paint covers 10 m²', 'Fabric costs $8 for 1 m²', '1 L of sealer does 6 m²', 'Foil: 1 roll is 5 m²', 'Tiles come in boxes of 2 m²', '1 kg of icing covers 900 cm²', 'Gold leaf: 80 cm² a sheet', 'Shrink wrap: $2 for 1 m²'],
    v: ['Concrete costs $200 for 1 m³', 'The hose gives 20 L a minute', '1 m³ of grain is 770 kg', '1 m³ is 1000 L', 'A scoop holds 60 cm³', '1 bag of soil fills 28 L', 'A truck carries 12 m³', 'Helium costs $9 for 1 m³']
  };
  function genJob(n, lv = 2) {
    if (lv === 1) { const [icon, text, ans] = pick(JOBS.slice(0, 18)); return { icon, text, ans }; }
    if (lv === 3) return genJob3();
    const [icon, text, ans] = pick(JOBS); return { icon, text, ans };
  }
  function genJob3() {
    const form = pick(['unit', 'expr', 'rate']);
    const w = chance(.5) ? 'sa' : 'v';
    return { form, text: form === 'unit' ? unitText(w) : form === 'expr' ? exprText(w) : pick(RATE[w]), w };
  }
  function checkJob(it, r) {
    const w = it.w || it.ans;
    if (r.v === w) return { ok: true };
    if (it.form === 'unit') return { code: 'unit', cue: w === 'sa' ? 'Square units: surface area' : 'Cubic units or litres: volume' };
    if (it.form === 'expr') return { code: 'expr', cue: w === 'sa' ? 'Areas added: surface area' : 'Three lengths multiplied: volume' };
    if (it.form === 'rate') return { code: 'rate', cue: w === 'sa' ? 'It covers area: surface area' : 'It fills space: volume' };
    return w === 'sa' ? { code: 'saidv', cue: 'Covers the outside: surface area' } : { code: 'saidsa', cue: 'Fills the inside: volume' };
  }

  return { JOBS, leavePi, errsArea, errsSA, errsVol, errsThird, errsSphere, errsComp, genArea, checkArea, genSA, checkSA, genVol, checkVol, VOL2, SA2, genThird, checkThird, genSphere, checkSphere, genComp, checkComp, genJob, checkJob };
})();
/* ===================== MODEL END ===================== */

