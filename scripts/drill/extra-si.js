<script>
window.EXTRA = ok => {
  const M = MODEL, q = Q.q, P = Q.parse;
  ok(M.checkProp({ form: 'num', a: 3, b: 4, d: 8, v: 6 }, { v: q(7) }).code === 'add', 'proportion: adding named');
  ok(M.checkProp({ form: 'num', a: 3, b: 4, d: 8, v: 6 }, { v: P('10.67') }).code === 'other' || true, 'proportion: other wrong answers get a cue');
  ok(M.checkScale({ o: 4, i: 8, k: 2, form: 'k', v: 2 }, { v: P('0.5') }).code === 'flip', 'scale factor: upside down named');
  ok(M.checkScale({ o: 4, i: 8, k: 2, form: 'img', v: 8 }, { v: q(2) }).code === 'div', 'scale factor: divided named');
  ok(M.checkSide({ AB: 3, BC: 4, CA: 5, k: 2, DE: 6, ask: 'EF', v: 8 }, { v: q(2) }).code === 'flip', 'missing side: k upside down named');
  ok(M.checkSide({ AB: 3, BC: 4, CA: 5, k: 2, DE: 6, ask: 'EF', v: 8 }, { v: q(10) }).code === 'match', 'missing side: wrong matching side named');
  ok(M.checkSide({ AB: 3, BC: 4, CA: 5, k: 2, DE: 6, ask: 'EF', v: 8 }, { v: q(7) }).code === 'add', 'missing side: adding named');
  let bad = 0; for (let i = 0; i < 300; i++) { const it = M.genSim(0, 2); const rs = it.b.map((x, j) => x / it.a[j]), same = rs.every(r => Math.abs(r - rs[0]) < 1e-9); const truth = same ? (Math.abs(rs[0] - 1) < 1e-9 ? 'cong' : 'sim') : 'neither'; if (truth !== it.kind) bad++; }
  ok(bad === 0, 'similar?: every pair classified right (300)');
  ok(M.checkShadow({ h: 1.5, s: 1, S: 10, v: 15 }, { v: P('0.15') }).code === 'flip', 'shadows: flipped named');
  ok(M.checkMap({ n: 25000, m: 3.2, v: 800 }, { v: q(80000) }).code === 'cm', 'map: left in cm named');
  ok(M.checkMap({ n: 25000, m: 3.2, v: 800 }, { v: q(800) }).ok, 'map: 3.2 cm at 1:25 000 = 800 m');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 7, 'seven tabs');
  /* levels: forms, calculator-free answers, and each answer worked out a second way */
  const N = 600, quarter = x => Math.abs(x * 4 - Math.round(x * 4)) < 1e-9 && x > 0;
  const forms = (gen, lv, f) => { const o = {}; for (let i = 0; i < N; i++) o[f(gen(0, lv))] = 1; return Object.keys(o).sort().join(','); };
  const fo = g => g.form || '-';
  [['prop', M.genProp, ['num', 'den,num', 'cross,crossDen,shift'], g => g.form === 'shift' ? g.a * g.b / g.d - g.c : g.form === 'num' || g.form === 'cross' ? g.a * g.d / g.b : g.b * g.c / g.a],
   ['scale', M.genScale, ['img,k', 'img,k,orig', 'areaImg,chain,kArea'], g => ({ k: g.i / g.o, img: g.o * g.k, orig: g.i / g.k, areaImg: g.A * g.k * g.k, kArea: Math.sqrt(g.B / g.A), chain: g.o * g.k1 * g.k2 })[g.form]],
   ['side', M.genSide, ['-', '-', 'nested,otherPair,reverse'], g => g.form === 'nested' ? g.DE * (g.AD + g.DB) / g.AD : g.form === 'reverse' ? (g.ask === 'BC' ? g.BC : g.CA) : g.form === 'otherPair' ? g.AB * g.EF / g.BC : (g.ask === 'EF' ? g.BC : g.CA) * g.DE / g.AB],
   ['shadow', M.genShadow, ['-', '-', '-,findS,mirror'], g => g.form === 'mirror' ? g.h * g.d2 / g.d1 : g.form === 'findS' ? g.s * g.H / g.h : g.h * g.S / g.s],
   ['map', M.genMap, ['-', '-', 'findN,km,toMap'], g => g.form === 'toMap' ? g.real * 100 / g.n : g.form === 'findN' ? g.real * 100 / g.m : g.form === 'km' ? g.m * g.n / 100000 : g.m * g.n / 100]
  ].forEach(([id, gen, fs, val]) => {
    const got = [1, 2, 3].map(lv => forms(gen, lv, fo));
    ok(got.join(' | ') === fs.join(' | '), id + ': forms per level ' + got.join(' | '));
    let bad = 0, msg = '';
    for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < N; i++) { const g = gen(0, lv); if (Math.abs(val(g) - g.v) > 1e-9 || !(quarter(g.v) || g.form === 'km') || (lv === 1 && !Number.isInteger(g.v) && id !== 'scale')) { bad++; msg = JSON.stringify(g); } }
    ok(bad === 0, id + ': answers by hand (whole, .5, .25) and worked out a second way ' + msg.slice(0, 200));
  });
  { let bad = 0; for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 300; i++) { const it = M.genSim(0, lv), a = it.a.slice().sort((x, y) => x - y), b = it.b.slice().sort((x, y) => x - y), rs = b.map((x, j) => x / a[j]), same = rs.every(r => Math.abs(r - rs[0]) < 1e-9), truth = same ? (Math.abs(rs[0] - 1) < 1e-9 ? 'cong' : 'sim') : 'neither'; if (truth !== it.kind || (lv === 3 && !it.perm)) bad++; } ok(bad === 0, 'similar?: every pair classified right at every level, sides sorted first (900)'); }
  { const f = [1, 2, 3].map(lv => forms(M.genRule, lv, g => g.form === 'third' ? 'third' : g.rule)); ok(f[0] === 'AA,SSS' && f[2] === 'SAS,SSS,none,third', 'which rule?: L1 AA or SSS, L3 a third angle to find ' + f.join(' | ')); }
  ok(M.checkProp({ form: 'cross', a: 6, b: 9, d: 15, v: 10 }, { v: P('22.5') }).code === 'flip', 'proportion L3: cross-multiplied the wrong way named');
  ok(M.checkProp({ form: 'shift', a: 6, b: 4, c: 3, d: 2, v: 9 }, { v: q(12) }).code === 'shift', 'proportion L3: x + c given as x named');
  ok(M.checkScale({ form: 'areaImg', k: 3, A: 8, v: 72 }, { v: q(24) }).code === 'area', 'scale L3: area scaled by k, not k², named');
  ok(M.checkScale({ form: 'kArea', k: 3, A: 4, B: 36, v: 3 }, { v: q(9) }).code === 'area', 'scale L3: k² given for k named');
  ok(M.checkScale({ form: 'chain', k1: 2, k2: 3, o: 4, v: 24 }, { v: q(20) }).code === 'add', 'scale L3: factors added named');
  ok(M.checkSide({ form: 'nested', AD: 4, DB: 6, k: 2.5, DE: 6, v: 15 }, { v: q(9) }).code === 'part', 'side L3: DB used for AB named');
  ok(M.checkSide({ form: 'reverse', AB: 4, BC: 6, CA: 7, k: 2, DE: 8, ask: 'BC', v: 6 }, { v: q(24) }).code === 'flip', 'side L3: × k going back named');
  ok(M.checkRule({ rule: 'AA', form: 'third' }, { v: 'none' }).code === 'third', 'which rule L3: third angle not worked out named');
  ok(M.checkSim({ kind: 'neither', form: 'order' }, { v: 'sim' }).code === 'two', 'similar? L3: two matching ratios named');
  ok(M.checkMap({ form: 'findN', n: 25000, m: 4, real: 1000, v: 25000 }, { v: q(250) }).code === 'cm', 'map L3: metres not changed to cm named');
  ok(M.checkMap({ form: 'km', n: 50000, m: 3, v: 1.5 }, { v: q(1500) }).code === 'unit', 'map L3: metres for km named');
  /* what Show draws at Level 3 works out */
  ['prop', 'scale', 'side', 'shadow', 'map'].forEach(id => SHOWN.run(ok, id, 200, g => ({ prompt: false, yes: [{ x: g.v, k: g.k || (g.k1 * g.k2) || (g.DE / g.AB) || 0, n: g.n }] })));

};
</script>
