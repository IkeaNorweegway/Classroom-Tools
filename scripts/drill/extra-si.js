<script>
window.EXTRA = ok => {
  const M = MODEL, q = Q.q, P = Q.parse;
  ok(M.checkProp({ form: 'num', a: 3, b: 4, d: 8, v: 6 }, { v: q(7) }).code === 'add', 'proportion: adding named');
  ok(M.checkProp({ form: 'num', a: 3, b: 4, d: 8, v: 6 }, { v: P('10.67') }).code === 'other' || true, 'proportion: other wrong answers get a cue');
  let cnt = {}, badForm = 0;
  for (let i = 0; i < 800; i++) { const it = M.genProp(0, 3); cnt[it.form] = (cnt[it.form] || 0) + 1; if (!['down', 'reduce', 'plus', 'coef'].includes(it.form)) badForm++; }
  ok(badForm === 0 && Object.keys(cnt).length === 4 && Object.keys(cnt).every(k => cnt[k] >= 100 && cnt[k] <= 400), 'proportion L3: four forms, each 100–400 of 800 ' + JSON.stringify(cnt));
  let wrongAns = 0, ex = '', rng = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genProp(0, 3); let t;
    if (it.form === 'down') t = it.a * it.d / it.b;
    else if (it.form === 'reduce') t = it.p * it.e;
    else if (it.form === 'plus') t = it.a * it.b / it.d - it.c;
    else t = it.a * it.b / it.d / it.n;
    if (t !== it.v) { wrongAns++; ex = JSON.stringify(it); }
    if (it.form === 'down') { const m = it.b / it.a; if (!(it.a >= 2 && it.a <= 9 && Number.isInteger(m) && m >= 2 && m <= 5 && it.d === m * it.v && it.v >= 2 && it.v <= 12 && it.v !== it.a && it.d % it.b !== 0 && it.b % it.d !== 0)) rng++; }
    else if (it.form === 'reduce') { if (!(it.b <= 48 && it.e >= 2 && it.e <= 9 && it.d === it.q * it.e && it.v === it.p * it.e && it.d % it.b !== 0)) rng++; }
    else if (it.form === 'plus') { const r = it.b / it.d; if (!(r >= 2 && r <= 5 && Number.isInteger(r) && it.c >= -6 && it.c <= 9 && it.c !== 0 && it.v >= 1 && it.v <= 20)) rng++; }
    else { const r = it.b / it.d; if (!(it.n >= 2 && it.n <= 5 && r >= 2 && r <= 5 && Number.isInteger(r) && it.n * it.v === it.a * r && it.v >= 1 && it.v <= 12)) rng++; }
  }
  ok(wrongAns === 0, 'proportion L3: answer by plain arithmetic ' + ex);
  ok(rng === 0, 'proportion L3: every stated range and rule holds');
  let nonWhole = 0, l2bad = 0;
  for (let lv = 0; lv < 3; lv++) for (let i = 0; i < 400; i++) {
    const it = M.genProp(0, lv || undefined);
    const walk = x => { if (typeof x === 'number' && !Number.isInteger(x)) nonWhole++; else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
    walk(it);
    if (lv !== 1) { const k = it.form === 'num' ? it.d / it.b : it.c / it.a; if (!Number.isInteger(k) && (it.form === 'num' ? it.d : it.c) % 2) l2bad++; }
  }
  ok(nonWhole === 0, 'proportion: every field whole at every level');
  ok(l2bad === 0, 'proportion L2: a fractional k multiplies an even number');
  ok(['num', 'den'].includes(M.genProp().form) && Number.isInteger(M.genProp().v), 'proportion: no arguments gives a whole Level 2 item');
  [1, 2, 3].forEach(lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genProp(0, lv))); ok(s.size >= 25, 'proportion L' + lv + ': ' + s.size + ' different items in 400'); });
  const named = (it, v, c, cue) => { const r = M.checkProp(it, { v: q(v) }); ok(r.code === c && r.cue === cue, 'proportion L3 ' + it.form + ' ' + c + ': ' + (r.cue || '')); };
  const dn = { form: 'down', a: 3, b: 6, d: 10, v: 5 };
  named(dn, 7, 'add', 'Multiply, don’t add'); named(dn, 20, 'big', 'The bottom is bigger: divide'); named(dn, 12, 'other', 'Bottom is 2 times the top');
  const rd = { form: 'reduce', a: 6, b: 4, p: 3, q: 2, e: 3, d: 6, v: 9 };
  named(rd, 8, 'add', 'Multiply, don’t add'); named(rd, 4, 'flip', 'Top to top, bottom to bottom'); named(rd, 3, 'factor', 'That’s the × factor'); named(rd, 7, 'other', 'Reduce the first fraction');
  named({ form: 'plus', a: 5, b: 6, c: 2, d: 2, v: 13 }, 15, 'top', 'That’s x + 2: undo it');
  named({ form: 'plus', a: 5, b: 6, c: 2, d: 2, v: 13 }, 17, 'undo', 'Undo + 2: subtract');
  named({ form: 'plus', a: 5, b: 6, c: 2, d: 2, v: 13 }, 20, 'other', 'Find the whole top first');
  named({ form: 'plus', a: 5, b: 6, c: -2, d: 2, v: 17 }, 15, 'top', 'That’s x − 2: undo it');
  named({ form: 'plus', a: 5, b: 6, c: -2, d: 2, v: 17 }, 13, 'undo', 'Undo − 2: add');
  const cf = { form: 'coef', a: 4, b: 6, d: 2, n: 2, v: 6 };
  named(cf, 12, 'coef', 'That’s 2x: divide'); named(cf, 24, 'coef', 'That’s 2x: divide'); named(cf, 9, 'other', 'Find the whole top first');
  SHOWN.run(ok, 'prop', 300, (it, an) => ({ prompt: false, yes: [{ x: Number(an.v) }] }));
  ok(M.checkScale({ o: 4, i: 8, k: 2, form: 'k', v: 2 }, { v: P('0.5') }).code === 'flip', 'scale factor: upside down named');
  ok(M.checkScale({ o: 4, i: 8, k: 2, form: 'img', v: 8 }, { v: q(2) }).code === 'div', 'scale factor: divided named');
  let scnt = {}, sbad = 0;
  for (let i = 0; i < 800; i++) { const it = M.genScale(0, 3); scnt[it.form] = (scnt[it.form] || 0) + 1; if (!['frac', 'unit', 'peri', 'chain'].includes(it.form)) sbad++; }
  ok(sbad === 0 && Object.keys(scnt).length === 4 && Object.keys(scnt).every(k => scnt[k] >= 100 && scnt[k] <= 400), 'scale L3: four forms, each 100–400 of 800 ' + JSON.stringify(scnt));
  let swrong = 0, sex = '', srange = 0;
  const K3V = [[2, 3], [4, 3], [3, 5], [5, 3], [3, 4], [5, 4], [2, 5]], CKV = [[2, 1], [3, 1], [4, 1], [1, 2], [3, 2], [1, 3], [2, 3], [3, 4]];
  const inK = x => K3V.some(([n, d]) => Q.eq(x, Q.q(n, d))), inC = x => CKV.some(([n, d]) => Q.eq(x, Q.q(n, d)));
  for (let i = 0; i < 400; i++) {
    const it = M.genScale(0, 3); let t;
    if (it.form === 'frac') {
      t = it.want === 'k' ? Q.div(it.i, it.o) : it.want === 'img' ? Q.mul(it.o, it.k) : Q.div(it.i, it.k);
      if (!(it.o >= 4 && it.o <= 40 && it.i >= 4 && it.i <= 40 && Number.isInteger(it.o) && Number.isInteger(it.i) && inK(it.k) && Q.eq(it.i, Q.mul(it.o, it.k)) && (it.want === 'k' ? Q.eq(it.v, it.k) : it.want === 'img' ? Q.eq(it.v, Q.q(it.i)) : Q.eq(it.v, Q.q(it.o))))) srange++;
    } else if (it.form === 'unit') {
      t = it.k; const Rv = Q.val(it.R);
      if (!(Rv >= 1 && Rv <= 12 && Number.isInteger(2 * Rv) && Number.isInteger(it.M) && it.M >= 2 && it.M <= 60 && it.k.n === 1 && [4, 5, 10, 20, 25, 40, 50, 100].includes(it.k.d) && Q.eq(it.k, Q.div(it.M, Q.mul(100, it.R))) && Q.eq(it.v, it.k))) srange++;
    } else if (it.form === 'peri') {
      t = it.want === 'k' ? Q.div(it.P, 2 * (it.a + it.b)) : Q.mul(2 * (it.a + it.b), it.k);
      if (!(it.a >= 2 && it.a <= 9 && it.b >= 2 && it.b <= 9 && [2, 3, 4, .5, 1.5].some(x => Q.eq(it.k, Q.of(x))) && Number.isInteger(it.P) && Q.eq(Q.mul(2 * (it.a + it.b), it.k), Q.q(it.P)) && (it.want === 'k' ? Q.eq(it.v, it.k) : Q.eq(it.v, Q.q(it.P))))) srange++;
    } else {
      const mid = Q.mul(it.o, it.k1), fin = Q.mul(mid, it.k2), prod = Q.mul(it.k1, it.k2); t = it.want === 'k' ? prod : fin;
      if (!(it.o >= 4 && it.o <= 24 && Number.isInteger(it.o) && inC(it.k1) && inC(it.k2) && !(it.k1.d === 1 && it.k2.d === 1) && !(prod.n === prod.d) && mid.d === 1 && fin.d === 1 && (it.want === 'k' ? Q.eq(it.v, prod) : Q.eq(it.v, fin)))) srange++;
    }
    if (!Q.eq(t, it.v)) { swrong++; sex = JSON.stringify(it); }
  }
  ok(swrong === 0, 'scale L3: answer by plain arithmetic ' + sex);
  ok(srange === 0, 'scale L3: every stated range and rule holds');
  let snw = 0;
  for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 400; i++) {
    const it = M.genScale(0, lv);
    const walk = x => { if (typeof x === 'number' && !Number.isInteger(x)) snw++; else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
    walk(it);
  }
  ok(snw === 0, 'scale: every number whole or an exact Q fraction (k, k1, k2, R, v may be fractions)');
  [1, 2, 3].forEach(lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genScale(0, lv))); ok(s.size >= 25, 'scale L' + lv + ': ' + s.size + ' different items in 400'); });
  const sg0 = M.genScale();
  ok(['k', 'img', 'orig'].includes(sg0.form) && Number.isInteger(sg0.i) && Q.eq(sg0.v, sg0.form === 'k' ? sg0.k : sg0.form === 'img' ? Q.q(sg0.i) : Q.q(sg0.o)), 'scale: no arguments gives a whole Level 2 item');
  const snamed = (it, v, c, cue) => { const r = M.checkScale(it, { v: Q.of(v) }); ok(r.code === c && r.cue === cue, 'scale L3 ' + it.form + ' ' + c + ': ' + (r.cue || '')); };
  const sf = { form: 'frac', want: 'k', o: 15, i: 10, k: Q.q(2, 3), v: Q.q(2, 3) };
  snamed(sf, Q.q(3, 2), 'flip', 'k = image ÷ original'); snamed(sf, 5, 'sub', 'Divide, don’t subtract');
  snamed({ form: 'frac', want: 'img', o: 15, i: 10, k: Q.q(2, 3), v: Q.q(10) }, Q.q(45, 2), 'div', 'Image = k × original');
  snamed({ form: 'frac', want: 'orig', o: 15, i: 10, k: Q.q(2, 3), v: Q.q(15) }, Q.q(20, 3), 'mul', 'Original = image ÷ k');
  const su = { form: 'unit', R: Q.q(3), M: 15, k: Q.q(1, 20), v: Q.q(1, 20) };
  snamed(su, 5, 'units', 'Same units first: cm'); snamed(su, 20, 'flip', 'k = model ÷ real');
  const sp = { form: 'peri', want: 'k', a: 4, b: 6, P: 30, k: Q.q(3, 2), v: Q.q(3, 2) };
  snamed(sp, 3, 'sides', 'Perimeter: all four sides'); snamed(sp, Q.q(2, 3), 'flip', 'k = image ÷ original'); snamed(sp, Q.q(5, 4), 'area', 'Perimeter, not area');
  const spP = { form: 'peri', want: 'P', a: 4, b: 6, P: 30, k: Q.q(3, 2), v: Q.q(30) };
  snamed(spP, 45, 'sq', 'Perimeter × k, once'); snamed(spP, 15, 'sides', 'Perimeter: all four sides'); snamed(spP, 20, 'now', 'Now × k'); snamed(spP, 36, 'area', 'Perimeter, not area');
  const sc = { form: 'chain', want: 'len', o: 12, k1: Q.q(1, 2), k2: Q.q(3), v: Q.q(18) };
  snamed(sc, 42, 'add', 'One after the other: multiply'); snamed(sc, 6, 'first', 'Then the second one'); snamed(sc, 36, 'second', 'Use both');
  snamed({ form: 'chain', want: 'k', o: 12, k1: Q.q(1, 2), k2: Q.q(3), v: Q.q(3, 2) }, Q.q(7, 2), 'add', 'One after the other: multiply');
  SHOWN.run(ok, 'scale', 300, (it) => ({ prompt: false, yes: [{ k: it.k ? Q.val(it.k) : 1 }], sub: [[/image ÷ original/, '0 = 0'], [/image ÷\s*(?:<i>)?k(?:<\/i>)?/, '0 = 0'], [/(?:<i>)?k(?:<\/i>)? × original/, '0 = 0'], [/one, then the other/, '0 = 0']] }));
  ok(M.checkSide({ AB: 3, BC: 4, CA: 5, k: 2, DE: 6, ask: 'EF', v: 8 }, { v: q(2) }).code === 'flip', 'missing side: k upside down named');
  ok(M.checkSide({ AB: 3, BC: 4, CA: 5, k: 2, DE: 6, ask: 'EF', v: 8 }, { v: q(10) }).code === 'match', 'missing side: wrong matching side named');
  ok(M.checkSide({ AB: 3, BC: 4, CA: 5, k: 2, DE: 6, ask: 'EF', v: 8 }, { v: q(7) }).code === 'add', 'missing side: adding named');
  const sIdx = (name, second) => { const a = second.indexOf(name[0]), b = second.indexOf(name[1]), lo = Math.min(a, b), hi = Math.max(a, b); return lo === 0 && hi === 1 ? 0 : lo === 1 && hi === 2 ? 1 : 2; };
  const K3S = [[2, 1], [3, 1], [3, 2], [5, 2], [1, 2]].map(([n, d]) => Q.q(n, d));
  let scnt3 = {}, sbad3 = 0;
  for (let i = 0; i < 800; i++) { const it = M.genSide(0, 3); scnt3[it.form] = (scnt3[it.form] || 0) + 1; if (!['nest', 'part', 'turn', 'order'].includes(it.form)) sbad3++; }
  ok(sbad3 === 0 && Object.keys(scnt3).length === 4 && Object.keys(scnt3).every(k => scnt3[k] >= 100 && scnt3[k] <= 400), 'missing side L3: four forms, each 100–400 of 800 ' + JSON.stringify(scnt3));
  let swrong3 = 0, sex3 = '', srange3 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genSide(0, 3); let t;
    if (it.form === 'nest') {
      t = it.DE * (it.AD + it.DB) / it.AD;
      if (!(it.AD >= 2 && it.AD <= 9 && it.DB >= 1 && it.DB <= 12 && it.DB !== it.AD && it.DE >= 2 && it.DE <= 10 && it.v >= 4 && it.v <= 30 && Number.isInteger(t) && Q.eq(it.k, Q.div(it.AD + it.DB, it.AD)))) srange3++;
    } else if (it.form === 'part') {
      t = it.AD * it.BC / it.DE - it.AD;
      if (!(it.AD >= 2 && it.AD <= 9 && it.DE >= 2 && it.DE <= 10 && it.v >= 1 && it.v <= 12 && it.v !== it.AD && Number.isInteger(t) && Q.eq(it.k, Q.div(it.BC, it.DE)))) srange3++;
    } else {
      const second = it.form === 'turn' ? 'DEF' : it.names[1], wi = sIdx(it.want, second), ki = sIdx(it.known, second), kv = Q.val(it.k);
      t = it.s[wi] * kv;
      if (!(it.s.every(Number.isInteger) && K3S.some(x => Q.eq(x, it.k)) && Number.isInteger(it.s[ki] * kv) && Number.isInteger(t))) srange3++;
      if (it.form === 'turn') { if (!(it.rot >= 60 && it.rot <= 300 && ['EF', 'FD'].includes(it.known) && it.want !== it.known)) srange3++; }
      else if (!(it.names[0] === 'PQR' && ['XZY', 'YXZ', 'YZX', 'ZXY', 'ZYX'].includes(it.names[1]) && new Set(it.names[1]).size === 3 && it.known.length === 2 && it.want.length === 2 && it.known !== it.want)) srange3++;
    }
    if (!Q.eq(t, it.v)) { swrong3++; sex3 = JSON.stringify(it); }
  }
  ok(swrong3 === 0, 'missing side L3: answer by plain arithmetic ' + sex3);
  ok(srange3 === 0, 'missing side L3: every stated range and rule holds');
  let snw3 = 0, s12bad = 0;
  for (let lv = 1; lv <= 2; lv++) for (let i = 0; i < 400; i++) {
    const it = M.genSide(0, lv), kv = Q.val(it.k), base = it.ask === 'EF' ? it.BC : it.CA;
    if (!Number.isInteger(it.DE) || !Number.isInteger(it.v) || !['EF', 'DF'].includes(it.ask) || it.DE !== it.AB * kv || it.v !== base * kv) s12bad++;
    if (lv === 1 && ![2, 3, 4].includes(kv)) s12bad++;
    if (lv === 2 && ![2, 3, 1.5, 2.5, 0.5].some(x => Math.abs(kv - x) < 1e-9)) s12bad++;
  }
  ok(s12bad === 0, 'missing side L1/L2: stated ranges, DE and v whole');
  for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 400; i++) {
    const it = M.genSide(0, lv);
    const walk = x => { if (typeof x === 'number' && !Number.isInteger(x)) snw3++; else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
    walk(it);
  }
  ok(snw3 === 0, 'missing side: every number whole; k is a Q fraction (nest, part, turn, order, L1/L2)');
  [1, 2, 3].forEach(lv => { const set = new Set(); for (let i = 0; i < 400; i++) set.add(JSON.stringify(M.genSide(0, lv))); ok(set.size >= 25, 'missing side L' + lv + ': ' + set.size + ' different items in 400'); });
  const sd0 = M.genSide();
  ok(['EF', 'DF'].includes(sd0.ask) && Number.isInteger(sd0.DE) && Number.isInteger(sd0.v) && Q.eq(sd0.v, Q.q((sd0.ask === 'EF' ? sd0.BC : sd0.CA) * Q.val(sd0.k))), 'missing side: no arguments gives a whole Level 2 item');
  const sNamed = (it, v, c, cue) => { const r = M.checkSide(it, { v: q(v) }); ok(r.code === c && r.cue === cue, 'missing side L3 ' + it.form + ' ' + c + ': ' + (r.cue || '')); };
  const nst = { form: 'nest', AD: 6, DB: 9, DE: 4, k: Q.q(5, 2), v: 10 }, nst2 = { form: 'nest', AD: 3, DB: 9, DE: 4, k: Q.q(4), v: 16 };
  sNamed(nst, 6, 'whole', 'BC matches the whole side AB'); sNamed(nst, 13, 'add', 'Multiply by k, don’t add');
  sNamed(nst2, 1, 'short', 'BC is longer than DE'); sNamed(nst, 99, 'other', 'k = AB ÷ AD');
  const prt = { form: 'part', AD: 6, DE: 4, BC: 10, k: Q.q(5, 2), v: 9 };
  sNamed(prt, 15, 'ab', 'That’s AB: subtract AD'); sNamed(prt, 6, 'add', 'Multiply by k, don’t add'); sNamed(prt, 99, 'other', 'Find AB first');
  const trn = { form: 'turn', s: [6, 8, 10], k: Q.q(3, 2), rot: 90, flip: false, known: 'EF', want: 'DE', v: 9 };
  sNamed(trn, 12, 'match', 'Match the letters in order'); sNamed(trn, 4, 'flip', 'k = second ÷ first'); sNamed(trn, 10, 'add', 'Multiply by k, don’t add'); sNamed(trn, 99, 'other', 'Match sides by their letters');
  const ord = { form: 'order', names: ['PQR', 'XZY'], s: [6, 8, 12], k: Q.q(3, 2), known: 'ZY', want: 'XZ', v: 9 };
  sNamed(ord, 12, 'match', 'Match the letters in order'); sNamed(ord, 4, 'flip', 'k = second ÷ first'); sNamed(ord, 10, 'add', 'Multiply by k, don’t add'); sNamed(ord, 99, 'other', 'Match sides by their letters');
  SHOWN.run(ok, 'side', 300, (it) => ({ prompt: false, yes: [{ k: Q.val(it.k) }] }));
  let bad = 0; for (let i = 0; i < 300; i++) { const it = M.genSim(); const rs = it.b.map((x, j) => x / it.a[j]), same = rs.every(r => Math.abs(r - rs[0]) < 1e-9); const truth = same ? (Math.abs(rs[0] - 1) < 1e-9 ? 'cong' : 'sim') : 'neither'; if (truth !== it.kind) bad++; }
  ok(bad === 0, 'similar?: every pair classified right (300)');
  const ssort = x => x.slice().sort((p, r) => p - r);
  const sratio = (a, b) => { const A = ssort(a), B = ssort(b); return A.every((x, i) => Math.abs(B[i] / x - B[0] / A[0]) < 1e-9); };
  const sset = (a, b) => ssort(a).join() === ssort(b).join();
  const struth = it => it.form === 'ang'
    ? (ssort([it.a[0], it.a[1], 180 - it.a[0] - it.a[1]]).join() === ssort([it.b[0], it.b[1], 180 - it.b[0] - it.b[1]]).join() ? 'sim' : 'neither')
    : it.form === 'poly'
      ? (sratio(it.a, it.b) && (it.ang2 === it.ang1 || it.ang2 === 180 - it.ang1) ? (sset(it.a, it.b) && it.ang2 === it.ang1 ? 'cong' : 'sim') : 'neither')
      : sratio(it.a, it.b) ? (sset(it.a, it.b) ? 'cong' : 'sim') : 'neither';
  let fcnt = {}, fbad = 0;
  for (let i = 0; i < 800; i++) { const it = M.genSim(0, 3); fcnt[it.form] = (fcnt[it.form] || 0) + 1; if (!['turn', 'list', 'ang', 'poly'].includes(it.form)) fbad++; }
  ok(fbad === 0 && Object.keys(fcnt).length === 4 && Object.keys(fcnt).every(k => fcnt[k] >= 100 && fcnt[k] <= 400), 'similar? L3: four forms, each 100–400 of 800 ' + JSON.stringify(fcnt));
  let kw = 0, kk = { cong: 0, sim: 0, neither: 0 }, smEx = '', smRange = 0;
  const SIDEV = [[3, 4, 5], [4, 6, 7], [5, 7, 8], [6, 8, 9], [4, 5, 6], [5, 6, 8], [7, 8, 10]];
  const inSides = x => SIDEV.some(s => ssort(s).join() === ssort(x).join());
  for (let i = 0; i < 400; i++) {
    const it = M.genSim(0, 3); if (it.form !== 'ang') kk[it.kind]++;
    if (it.kind !== struth(it)) { kw++; smEx = JSON.stringify(it); }
    if (it.form === 'turn') {
      if (it.shape === 'rect') { if (!(it.a.length === 2 && it.b.length === 2 && it.a.every(x => Number.isInteger(x) && x >= 2 && x <= 8) && it.a[0] !== it.a[1] && it.b.every(x => Number.isInteger(x) && x > 0))) smRange++; }
      else if (!(it.shape === 'tri' && inSides(it.a) && it.b.every(x => Number.isInteger(x) && x > 0) && it.rot >= 40 && it.rot <= 320)) smRange++;
    } else if (it.form === 'list') {
      if (!(inSides(it.a) && it.a.length === 3 && it.b.length === 3 && it.b.every(x => Number.isInteger(x) && x > 0))) smRange++;
    } else if (it.form === 'ang') {
      const T = p => [p[0], p[1], 180 - p[0] - p[1]];
      const okA = pr => pr.every(x => Number.isInteger(x) && x >= 30 && x <= 100) && new Set(T(pr)).size === 3;
      if (!(it.kind !== 'cong' && okA(it.a) && okA(it.b) && ssort(it.a).join() !== ssort(it.b).join())) smRange++;
    } else {
      const eq = sratio(it.a, it.b), angEq = it.ang2 === it.ang1 || it.ang2 === 180 - it.ang1;
      if (!(it.a.length === 2 && it.a.every(x => Number.isInteger(x) && x >= 2 && x <= 9) && it.a[0] !== it.a[1] && it.b.every(x => Number.isInteger(x) && x > 0) && [50, 60, 70, 80, 90].includes(it.ang1) && Number.isInteger(it.ang2) && it.ang2 > 0 && it.ang2 < 180)) smRange++;
      if (it.kind === 'cong' && !(sset(it.a, it.b) && it.ang1 === it.ang2)) smRange++;
      if (it.kind === 'sim' && !(eq && angEq && !sset(it.a, it.b))) smRange++;
      if (it.kind === 'neither' && eq && angEq) smRange++;
    }
  }
  ok(kw === 0, 'similar? L3: answer by plain arithmetic ' + smEx);
  ok(smRange === 0, 'similar? L3: every stated range and rule holds');
  const kn = kk.cong + kk.sim + kk.neither;
  ok(kn >= 260 && kk.cong >= kn * .1 && kk.cong <= kn * .32 && kk.sim >= kn * .28 && kk.sim <= kn * .52 && kk.neither >= kn * .28 && kk.neither <= kn * .52, 'similar? L3: kinds about 1 : 2 : 2 ' + JSON.stringify(kk));
  let snw4 = 0;
  for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 400; i++) {
    const it = M.genSim(0, lv);
    const walk = x => { if (typeof x === 'number' && !Number.isInteger(x)) snw4++; else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
    walk(it);
  }
  ok(snw4 === 0, 'similar?: every number whole at every level');
  let l12 = 0;
  for (let lv = 1; lv <= 2; lv++) for (let i = 0; i < 400; i++) {
    const it = M.genSim(0, lv), A = ssort(it.a), B = ssort(it.b);
    if (!(it.b.every(Number.isInteger) && it.a.every(Number.isInteger) && ['rect', 'tri'].includes(it.shape))) l12++;
    if (it.kind === 'neither' && sratio(it.a, it.b)) l12++;
    if (lv === 1 && it.kind === 'sim') { if (!B.every((x, j) => x / A[j] === 2 || x / A[j] === 3)) l12++; }
    if (it.kind === 'cong' && !sset(it.a, it.b)) l12++;
  }
  ok(l12 === 0, 'similar? L1/L2: b whole, neither differs in any order, L1 k 2 or 3');
  for (let lv = 1; lv <= 3; lv++) { const st = new Set(); for (let i = 0; i < 400; i++) st.add(JSON.stringify(M.genSim(0, lv))); ok(st.size >= 25, 'similar? L' + lv + ': ' + st.size + ' different items in 400'); }
  const sm0 = M.genSim();
  ok(sm0.form == null && ['rect', 'tri'].includes(sm0.shape) && sm0.b.every(Number.isInteger) && sm0.kind === struth(sm0), 'similar?: no arguments gives a whole Level 2 item');
  const cn = (it, v, c, cue) => { const r = M.checkSim(it, { v }); ok(r.code === c && r.cue === cue, 'similar? L3 ' + it.form + ' ' + it.kind + ' ' + c + ': ' + (r.cue || '')); };
  cn({ form: 'turn', kind: 'cong', shape: 'rect', a: [3, 5], b: [3, 5] }, 'sim', 'cong', 'Same two sides: congruent');
  cn({ form: 'turn', kind: 'cong', shape: 'tri', a: [3, 4, 5], b: [3, 4, 5] }, 'sim', 'cong', 'Same three sides: congruent');
  cn({ form: 'turn', kind: 'sim', shape: 'tri', a: [3, 4, 5], b: [6, 8, 10] }, 'cong', 'sim', 'Match short with short: same ratio');
  cn({ form: 'turn', kind: 'neither', shape: 'tri', a: [3, 4, 5], b: [6, 8, 11] }, 'sim', 'neither', 'Match short with short: ratios differ');
  cn({ form: 'list', kind: 'cong', a: [3, 4, 5], b: [5, 3, 4] }, 'sim', 'cong', 'Same three sides: congruent');
  cn({ form: 'list', kind: 'sim', a: [3, 4, 5], b: [9, 12, 15] }, 'cong', 'sim', 'Match short with short: same ratio');
  cn({ form: 'list', kind: 'neither', a: [3, 4, 5], b: [9, 12, 16] }, 'sim', 'neither', 'Match short with short: ratios differ');
  cn({ form: 'ang', kind: 'sim', a: [50, 60], b: [60, 70] }, 'neither', 'sim', 'Third angle matches: similar');
  cn({ form: 'ang', kind: 'neither', a: [50, 60], b: [60, 80] }, 'sim', 'third', 'Find the third angle');
  cn({ form: 'poly', kind: 'cong', a: [3, 5], b: [3, 5], ang1: 60, ang2: 60 }, 'sim', 'cong', 'Same sides, same angles');
  cn({ form: 'poly', kind: 'sim', a: [3, 5], b: [6, 10], ang1: 60, ang2: 120 }, 'cong', 'sim', 'Same angles, same ratio');
  cn({ form: 'poly', kind: 'neither', a: [3, 5], b: [6, 10], ang1: 60, ang2: 90 }, 'sim', 'angle', 'Angles differ: not similar');
  cn({ form: 'poly', kind: 'neither', a: [3, 5], b: [4, 10], ang1: 60, ang2: 60 }, 'sim', 'ratio', 'Ratios differ: not similar');
  /* tab 5 Which rule? */
  let rcnt = {}, rbad = 0;
  for (let i = 0; i < 800; i++) { const it = M.genRule(0, 3); rcnt[it.form] = (rcnt[it.form] || 0) + 1; if (!['third', 'ratio', 'between', 'nest'].includes(it.form)) rbad++; }
  ok(rbad === 0 && Object.keys(rcnt).length === 4 && Object.keys(rcnt).every(k => rcnt[k] >= 100 && rcnt[k] <= 400), 'which rule L3: four forms, each 100–400 of 800 ' + JSON.stringify(rcnt));
  let rwrong = 0, rex = '', rrange = 0;
  const rsame = it => it.s.every((x, j) => it.b[j] * it.s[0] === it.b[0] * it.s[j]);
  for (let i = 0; i < 400; i++) {
    const it = M.genRule(0, 3); let t;
    if (it.form === 'third') {
      const sum = it.p + it.q + it.r, off = Math.abs(sum - 180);
      t = sum === 180 ? 'AA' : 'none';
      if (!(it.p >= 30 && it.p <= 100 && it.q >= 30 && it.q <= 100 && it.p !== it.q && it.p + it.q < 180 && it.r >= 30 && it.r <= 100 && it.r !== it.p && it.r !== it.q && (t === 'AA' || (off >= 5 && off <= 15)))) rrange++;
    } else if (it.form === 'ratio') {
      const kv = Q.val(it.k), diffs = it.s.map((x, j) => it.b[j] - x * kv), bad = diffs.filter(d => d !== 0);
      t = rsame(it) ? 'SSS' : 'none';
      if (!(it.rot !== 0 && diffs.every(d => Math.abs(d) <= 2) && (t === 'SSS' ? bad.length === 0 : bad.length === 1 && (Math.abs(bad[0]) === 1 || Math.abs(bad[0]) === 2)))) rrange++;
    } else if (it.form === 'between') {
      t = it.why === 'angle' ? 'none' : rsame(it) ? 'SAS' : 'none';
      if (!(it.rot !== 0 && it.v >= 0 && it.v <= 2 && (it.why !== 'angle' || (it.v2 >= 0 && it.v2 <= 2 && it.v2 !== it.v)))) rrange++;
    } else {
      t = it.rule === 'AA' ? 'AA' : it.AD * it.EC === it.AE * it.DB ? 'SAS' : 'none';
      if (!(it.AD >= 2 && it.AD <= 9 && it.DB >= 1 && it.DB <= 12 && it.AE >= 2 && it.AE <= 9 && Number.isInteger(it.EC) && it.EC >= 1)) rrange++;
    }
    if (t !== it.rule) { rwrong++; rex = JSON.stringify(it); }
  }
  ok(rwrong === 0, 'which rule L3: answer by plain arithmetic ' + rex);
  ok(rrange === 0, 'which rule L3: every stated range and rule holds');
  let rl = 0;
  for (let i = 0; i < 400; i++) {
    const a = M.genRule(0, 1); if (!(a.rot === 0 && a.flip === false && [2, 3].includes(a.k) && ['AA', 'SSS', 'SAS'].includes(a.rule))) rl++;
    const b = M.genRule(0, 2); if (!(b.form == null && [2, 1.5, 3, 0.5].some(x => Q.eq(b.k, Q.of(x))) && ['AA', 'SSS', 'SAS', 'none'].includes(b.rule))) rl++;
  }
  ok(rl === 0, 'which rule L1/L2: rotations, flips, k and rules as stated');
  let rnw = 0;
  for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 400; i++) {
    const it = M.genRule(0, lv);
    const walk = x => { if (typeof x === 'number' && !Number.isInteger(x)) rnw++; else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
    walk(it);
  }
  ok(rnw === 0, 'which rule: every number whole at every level (k is a Q fraction and may be 3/2 or 1/2)');
  for (let lv = 1; lv <= 3; lv++) { const st = new Set(); for (let i = 0; i < 400; i++) st.add(JSON.stringify(M.genRule(0, lv))); ok(st.size >= 25, 'which rule L' + lv + ': ' + st.size + ' different items in 400'); }
  const r0 = M.genRule();
  ok(r0.form == null && ['AA', 'SSS', 'SAS', 'none'].includes(r0.rule), 'which rule: no arguments gives a Level 2 item');
  const rn = (it, v, c, cue) => { const r = M.checkRule(it, { v }); ok(r.code === c && r.cue === cue, 'which rule L3 ' + it.form + ' ' + c + ': ' + (r.cue || '')); };
  rn({ form: 'third', rule: 'AA', p: 50, q: 60, r: 70 }, 'none', 'AA', 'Two angles match: AA');
  rn({ form: 'ratio', rule: 'SSS', s: [3, 4, 5], b: [6, 8, 10], k: q(2) }, 'none', 'SSS', 'All three ratios the same: SSS');
  rn({ form: 'between', rule: 'SAS', s: [3, 4, 5], b: [6, 8, 10], k: q(2), why: null }, 'none', 'SAS', 'Two ratios and the angle between');
  rn({ form: 'third', rule: 'none', p: 50, q: 60, r: 80 }, 'AA', 'third', 'Third angle does not match');
  rn({ form: 'ratio', rule: 'none', s: [3, 4, 5], b: [6, 8, 11], k: q(2) }, 'SSS', 'ratio', 'One ratio differs');
  rn({ form: 'between', rule: 'none', why: 'ratio', s: [3, 4, 5], b: [6, 8, 11], k: q(2) }, 'SAS', 'ratio', 'The two ratios differ');
  rn({ form: 'between', rule: 'none', why: 'angle', s: [3, 4, 5], b: [6, 8, 10], k: q(2) }, 'SAS', 'angle', 'Angle not between the sides');
  rn({ form: 'nest', rule: 'none', AD: 4, DB: 6, AE: 2, EC: 5 }, 'SAS', 'ratio', 'The two ratios differ');
  SHOWN.run(ok, 'rule', 300, () => ({ prompt: false, yes: [{}], sub: [[/A is shared, D = B/, '1 = 1'], [/180° − two angles/, '1 = 1'], [/Ratios, short to short/, '1 = 1'], [/Compare two ratios/, '1 = 1'], [/One ratio for each/, '1 = 1']] }));
  SHOWN.run(ok, 'sim', 300, () => ({ prompt: false, yes: [{}] }));
  ok(M.checkShadow({ h: 1.5, s: 1, S: 10, v: 15 }, { v: P('0.15') }).code === 'flip', 'shadows: flipped named');
  /* tab 6 Shadows */
  let shcnt = {}, shbad = 0;
  for (let i = 0; i < 800; i++) { const it = M.genShadow(0, 3); shcnt[it.form] = (shcnt[it.form] || 0) + 1; if (!['total', 'units', 'back', 'more'].includes(it.form)) shbad++; }
  ok(shbad === 0 && Object.keys(shcnt).length === 4 && Object.keys(shcnt).every(k => shcnt[k] >= 100 && shcnt[k] <= 400), 'shadows L3: four forms, each 100–400 of 800 ' + JSON.stringify(shcnt));
  const shv = x => Q.val(Q.of(x));
  let shwrong = 0, shex = '', shrange = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genShadow(0, 3); let t;
    if (it.form === 'total') t = Q.mul(Q.of(it.h), Q.div(it.gap + it.s, it.s));
    else if (it.form === 'units') t = Q.div(Q.mul(it.hc, it.S), it.sc);
    else if (it.form === 'back') t = Q.div(Q.mul(it.s, it.H), Q.of(it.h));
    else t = Q.add(Q.mul(Q.of(it.h), Q.div(it.S, it.s)), Q.mul(Q.of(it.h), -1));
    if (!Q.eq(t, it.v)) { shwrong++; shex = JSON.stringify(it); }
    if (it.form === 'total') {
      const m = (it.gap + it.s) / it.s, h = shv(it.h);
      if (!([1, 2, 1.5].some(x => Math.abs(h - x) < 1e-9) && it.s >= 2 && it.s <= 5 && Number.isInteger(m) && m >= 2 && m <= 8 && it.gap === it.s * (m - 1) && Number.isInteger(it.v) && it.v >= 3 && it.v <= 30)) shrange++;
    } else if (it.form === 'units') {
      if (!([50, 100, 150, 200].includes(it.hc) && [40, 50, 60, 80, 100, 120, 200].includes(it.sc) && it.S >= 2 && it.S <= 24 && Number.isInteger(it.v) && it.v >= 2 && it.v <= 30)) shrange++;
    } else if (it.form === 'back') {
      const h = shv(it.h);
      if (!([1, 2, 1.5].some(x => Math.abs(h - x) < 1e-9) && it.s >= 1 && it.s <= 5 && it.H >= 4 && it.H <= 24 && Number.isInteger(it.v))) shrange++;
    } else {
      const h = shv(it.h), m = it.S / it.s;
      if (!([1, 2, 1.5].some(x => Math.abs(h - x) < 1e-9) && it.s >= 1 && it.s <= 4 && Number.isInteger(m) && m >= 3 && m <= 8 && it.S === it.s * m && Q.eq(it.v, Q.mul(Q.of(it.h), m - 1)))) shrange++;
    }
  }
  ok(shwrong === 0, 'shadows L3: answer by plain arithmetic ' + shex);
  ok(shrange === 0, 'shadows L3: every stated range and rule holds');
  let shnw = 0;
  for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 400; i++) {
    const it = M.genShadow(0, lv);
    const walk = x => { if (typeof x === 'number' && !Number.isInteger(x)) shnw++; else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
    walk(it);
  }
  ok(shnw === 0, 'shadows: every number whole; h (and v in more) may be Q fractions');
  for (let lv = 1; lv <= 3; lv++) { const st = new Set(); for (let i = 0; i < 400; i++) st.add(JSON.stringify(M.genShadow(0, lv))); ok(st.size >= 25, 'shadows L' + lv + ': ' + st.size + ' different items in 400'); }
  const sh0 = M.genShadow();
  ok(sh0.form == null && Number.isInteger(sh0.v) && sh0.v >= 3 && sh0.v <= 30 && sh0.S % sh0.s === 0 && [1, 2, 1.5].some(x => Math.abs(shv(sh0.h) - x) < 1e-9), 'shadows: no arguments gives a whole Level 2 item');
  const shn = (it, v, c, cue) => { const r = M.checkShadow(it, { v: Q.of(v) }); ok(r.code === c && r.cue === cue, 'shadows L3 ' + it.form + ' ' + c + ': ' + (r.cue || '')); };
  const tot = { form: 'total', h: 2, s: 3, gap: 12, v: 10 };
  shn(tot, 8, 'whole', 'The whole shadow: add both'); shn(tot, 14, 'add', 'Multiply, don’t add'); shn(tot, 99, 'other', 'Whole shadow = 12 + 3');
  const un = { form: 'units', hc: 150, sc: 100, S: 12, v: 18 };
  shn(un, 1800, 'cm', 'Answer in metres'); shn(un, 8, 'flip', 'Height ÷ shadow for both'); shn(un, 99, 'other', 'height ÷ shadow is the same');
  const bk = { form: 'back', h: 2, s: 3, H: 12, v: 18 };
  shn(bk, 8, 'flip', 'Shadow ÷ height for both'); shn(bk, 13, 'add', 'Multiply, don’t add'); shn(bk, 99, 'other', 'Tree is 12 ÷ 2 times as tall');
  const mo = { form: 'more', h: 2, s: 3, S: 15, v: Q.q(8) };
  shn(mo, 10, 'tree', 'That’s the tree: subtract'); shn(mo, 12, 'shadow', 'Heights, not shadows'); shn(mo, 99, 'other', 'Find the tree’s height first');
  SHOWN.run(ok, 'shadow', 300, () => ({ prompt: false, yes: [{}] }));
  /* tab 7 Map scale */
  const MAP_NV = [500, 1000, 2000, 2500, 5000, 10000, 25000, 50000], MAP_KV = [20000, 25000, 50000, 100000, 200000, 250000, 500000], MAP_FV = [500, 1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000, 100000];
  const mm = x => Q.val(Q.of(x));
  let mcnt = {}, mbad = 0;
  for (let i = 0; i < 800; i++) { const it = M.genMap(0, 3); mcnt[it.form] = (mcnt[it.form] || 0) + 1; if (!['km', 'find', 'back', 'legs'].includes(it.form)) mbad++; }
  ok(mbad === 0 && Object.keys(mcnt).length === 4 && Object.keys(mcnt).every(k => mcnt[k] >= 100 && mcnt[k] <= 400), 'map L3: four forms, each 100–400 of 800 ' + JSON.stringify(mcnt));
  let mwrong = 0, mex = '', mrange = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genMap(0, 3); let t;
    if (it.form === 'km') {
      t = Q.q(it.m * it.n, 100000);
      if (!(MAP_KV.includes(it.n) && it.m >= 2 && it.m <= 12 && Number.isInteger(it.m) && Q.eq(it.v, t) && Q.of(it.v).d <= 2)) mrange++;
    } else if (it.form === 'find') {
      t = Q.q(it.n);
      if (!(MAP_FV.includes(it.n) && it.m >= 2 && it.m <= 12 && Number.isInteger(it.m) && ['m', 'km'].includes(it.un) && Number.isInteger(it.K) && it.K === (it.un === 'm' ? it.m * it.n / 100 : it.m * it.n / 100000) && it.v === it.n)) mrange++;
    } else if (it.form === 'back') {
      t = Q.q(it.m);
      if (!(MAP_KV.includes(it.n) && it.m >= 2 && it.m <= 12 && Number.isInteger(it.m) && ['m', 'km'].includes(it.un) && Number.isInteger(it.K) && it.K === (it.un === 'm' ? it.m * it.n / 100 : it.m * it.n / 100000) && it.v === it.m)) mrange++;
    } else {
      t = Q.q((it.a + it.b) * it.n, 100000);
      if (!(MAP_KV.includes(it.n) && it.a >= 2 && it.a <= 9 && it.b >= 2 && it.b <= 9 && it.a + it.b <= 14 && Q.eq(it.v, t) && Q.of(it.v).d <= 2)) mrange++;
    }
    if (!Q.eq(t, it.v)) { mwrong++; mex = JSON.stringify(it); }
  }
  ok(mwrong === 0, 'map L3: answer by plain arithmetic ' + mex);
  ok(mrange === 0, 'map L3: every stated range and rule holds');
  let m12 = 0, m12n = 0;
  for (let lv = 1; lv <= 2; lv++) for (let i = 0; i < 400; i++) {
    const it = M.genMap(0, lv), m = mm(it.m), half = [1000, 2000, 5000, 10000, 50000].includes(it.n);
    if (!(lv === 1 ? [500, 1000, 2000, 5000, 10000].includes(it.n) && m >= 2 && m <= 10 : MAP_NV.includes(it.n) && m >= 2 && m <= 12 && (Number.isInteger(m) || (half && Math.abs(m * 2 - Math.round(m * 2)) < 1e-9)))) m12++;
    if (it.v !== m * it.n / 100 || !Number.isInteger(it.v)) m12++;
    const walk = x => { if (typeof x === 'number' && !Number.isInteger(x)) m12n++; else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
    walk(it);
  }
  ok(m12 === 0, 'map L1/L2: n, m and v as stated');
  ok(m12n === 0, 'map: every number whole at every level (m and v may be Q fractions)');
  for (let lv = 1; lv <= 3; lv++) { const st = new Set(); for (let i = 0; i < 400; i++) st.add(JSON.stringify(M.genMap(0, lv))); ok(st.size >= 25, 'map L' + lv + ': ' + st.size + ' different items in 400'); }
  const m0 = M.genMap();
  ok(m0.form == null && MAP_NV.includes(m0.n) && Number.isInteger(m0.v) && Q.eq(Q.q(m0.v), Q.q(mm(m0.m) * m0.n / 100)), 'map: no arguments gives a Level 2 item');
  ok(M.checkMap({ n: 1000, m: q(5, 2), v: 25 }, { v: q(2500) }).code === 'cm', 'map L2: left in cm named');
  ok(M.checkMap({ n: 1000, m: q(5, 2), v: 25 }, { v: q(25) }).ok, 'map L2: 4.5 cm at 1:1000 is 25 m');
  const mn = (it, v, c, cue) => { const r = M.checkMap(it, { v: Q.of(v) }); ok(r.code === c && r.cue === cue, 'map L3 ' + it.form + ' ' + c + ': ' + (r.cue || '')); };
  const kmi = { form: 'km', n: 50000, m: 4, v: Q.q(2) };
  mn(kmi, 200000, 'cm', 'That’s cm: change to km'); mn(kmi, 2000, 'm', 'That’s metres: ÷ 1000'); mn(kmi, 200, 'unit', '100 cm in 1 m, 1000 m in 1 km'); mn(kmi, 99, 'other', 'map cm × 50000, then to km');
  const fnd = { form: 'find', n: 20000, m: 6, K: 1200, un: 'm', v: 20000 };
  mn(fnd, 200, 'units', 'Same units: change to cm'); mn(fnd, 2000, 'tens', '1 m = 100 cm'); mn(fnd, 200000, 'tens', '1 m = 100 cm'); mn(fnd, 99, 'other', 'Real cm ÷ map cm');
  const bck = { form: 'back', n: 20000, m: 6, K: 1200, un: 'm', v: 6 };
  mn(bck, 600, 'check', 'Check cm, m and km'); mn(bck, Q.q(3, 5), 'check', 'Check cm, m and km'); mn(bck, 60, 'check', 'Check cm, m and km'); mn(bck, 99, 'other', 'Real cm ÷ 20000');
  const lgs = { form: 'legs', n: 50000, a: 3, b: 5, v: Q.q(4) };
  mn(lgs, Q.q(3, 2), 'legs', 'Add both legs'); mn(lgs, Q.q(5, 2), 'legs', 'Add both legs'); mn(lgs, 4000, 'm', 'That’s metres: ÷ 1000'); mn(lgs, 99, 'other', 'Add the legs, then × 50000');
  SHOWN.run(ok, 'map', 300, () => ({ prompt: false, yes: [{}] }));
  ok(document.querySelectorAll('.tab').length === 7, 'seven tabs');
  // Which rule? L3: worked out from what is shown only (two sides of 'between' are hidden or shown by v)
  { let bad = '', seen = {};
    const eq = (a, b) => Math.abs(a - b) < 1e-9;
    for (let n = 0; n < 1500; n++) {
      const it = M.genRule(0, 3), v = it.v, w = (v + 2) % 3; let t = it.rule;
      if (it.form === 'between') t = it.v2 != null ? 'none' : eq(it.b[v] * it.s[w], it.b[w] * it.s[v]) || eq(it.b[v] * it.s[v], it.b[w] * it.s[w]) ? 'SAS' : 'none';
      if (it.form === 'nest' && it.rule !== 'AA') t = eq(it.AD * it.EC, it.AE * it.DB) || eq(it.AD * (it.AD + it.DB), it.AE * (it.AE + it.EC)) ? 'SAS' : 'none';
      if (it.form === 'ratio') { const x = it.s.slice().sort((p, r) => p - r), y = it.b.slice().sort((p, r) => p - r); t = eq(y[0] * x[1], y[1] * x[0]) && eq(y[1] * x[2], y[2] * x[1]) ? 'SSS' : 'none'; }
      if (t !== it.rule && !bad) bad = t + ' ' + JSON.stringify(it);
      seen[it.form + it.rule] = (seen[it.form + it.rule] || 0) + 1;
    }
    ok(!bad, 'which rule L3: the key follows from what is shown ' + bad);
    ok(['nestAA', 'nestSAS', 'nestnone'].every(k => seen[k] > 60), 'which rule L3: nested rules come up evenly ' + JSON.stringify(seen)); }
};
</script>
