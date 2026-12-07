<script>
window.EXTRA = ok => {
  const M = MODEL, P = Q.parse, q = Q.q, PI = Math.PI;
  const R = o => { const r = {}; for (const k in o) r[k] = typeof o[k] === 'string' ? P(o[k]) : q(o[k]); return r; };
  /* named mistakes (Level 2 items, answers now with π left in) */
  ok(M.checkArea({ shape: 'tri', b: 6, h: 4, a: 12, p: 0 }, R({ a: 24 })).cue.indexOf('½') >= 0, 'area: no ½ named');
  ok(M.checkArea({ shape: 'circle', r: 5, useD: true, a: 0, p: 25 }, R({ p: 100 })).cue.indexOf('radius') >= 0, 'area: d used for r named');
  ok(M.checkArea({ shape: 'circle', r: 5, a: 0, p: 25 }, R({ p: 10 })).cue.indexOf('circumference') >= 0, 'area: circumference named');
  ok(M.checkArea({ shape: 'circle', r: 5, a: 0, p: 25 }, R({ p: '78.5' })).code === 'decimal', 'area: 78.5 typed before π named (leave π in)');
  const cyl = { shape: 'cyl', r: 3, h: 10, a: 0, p: 78 };
  ok(M.checkSA(cyl, R({ p: 69 })).cue.indexOf('Two circles') >= 0, 'surface area: one circle named');
  ok(M.checkSA(cyl, R({ p: 90 })).code === 'vol', 'surface area: volume given named');
  ok(M.checkSA({ shape: 'box', l: 5, w: 3, h: 2, a: 62, p: 0 }, R({ a: 31 })).cue.indexOf('twin') >= 0, 'surface area: half the faces named');
  ok(M.checkVol({ shape: 'box', l: 5, w: 3, h: 2, a: 30, p: 0 }, R({ a: 62 })).code === 'sa', 'volume: surface area given named');
  ok(M.checkSA({ shape: 'box', l: 6, w: 6, h: 6, a: 216, p: 0 }, R({ a: 216 })).ok && M.checkVol({ shape: 'box', l: 6, w: 6, h: 6, a: 216, p: 0 }, R({ a: 216 })).ok, 'a 6 cm cube: SA and V are both 216, both accepted');
  ok(M.checkThird({ shape: 'cone', r: 3, h: 4, l: 5, a: 0, p: 12 }, R({ p: 36 })).cue.indexOf('⅓') >= 0, 'cone: no ⅓ named');
  ok(M.checkThird({ shape: 'cone', r: 3, h: 4, l: 5, a: 0, p: 12 }, R({ p: 15 })).cue.indexOf('slant') >= 0, 'cone: slant used named');
  ok(M.checkSphere({ what: 'V', r: 6, a: 0, p: 288 }, R({ p: 144 })).cue.indexOf('surface') >= 0, 'sphere: SA for V named');
  ok(M.checkSphere({ what: 'V', r: 2, a: 0, p: 32 / 3 }, R({ p: '32/3' })).ok && M.checkSphere({ what: 'V', r: 2, a: 0, p: 32 / 3 }, R({ p: '10.67' })).ok, 'sphere: (32/3)π accepted as 32/3 or 10.67');
  const c = M.genComp(0, 2);
  ok(M.checkComp(c, R({ a: c.s1 + c.s2 })).code === 'nohide', 'composite: glued faces counted named');
  ok(M.checkComp(c, R({ a: c.s1 + c.s2 - c.l * c.w })).code === 'once', 'composite: subtracted once named');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 7, 'seven tabs');

  /* levels: forms, no calculator (a and the π coefficient whole or simple fractions), worked out a second way */
  const N = 600, simple = x => [1, 2, 3, 4].some(d => Math.abs(x * d - Math.round(x * d)) < 1e-9) && x >= 0;
  const forms = (gen, lv) => { const f = {}; for (let i = 0; i < N; i++) { const g = gen(0, lv); f[g.form || g.shape || g.what || '-'] = 1; } return Object.keys(f).sort().join(','); };
  const want = {
    area: [M.genArea, ['circle,rect,tri', 'circle,para,rect,tri', 'cutQ,house,rectSemi,ring'], g => ({ rect: g.l * g.w, tri: g.b * g.h / 2, para: g.b * g.h, circle: PI * g.r * g.r, house: g.b * g.h + g.b * g.t / 2, rectSemi: 2 * g.r * g.l + PI * g.r * g.r / 2, ring: PI * (g.R * g.R - g.r * g.r), cutQ: g.s * g.s * (1 - PI / 4) })[g.shape]],
    sa: [M.genSA, ['box', 'box,cyl,tri', 'cubeV,openBox,openCyl,triHyp'], g => g.form === 'openBox' ? g.l * g.w + 2 * g.h * (g.l + g.w) : g.form === 'openCyl' ? PI * g.r * (g.r + 2 * g.h) : g.form === 'cubeV' ? 6 * Math.pow(g.V, 2 / 3) : g.shape === 'box' ? 2 * (g.l * g.w + g.h * (g.l + g.w)) : g.shape === 'cyl' ? 2 * PI * g.r * (g.r + g.h) : g.ta * g.tb + (g.ta + g.tb + Math.hypot(g.ta, g.tb)) * g.L],
    vol: [M.genVol, ['box', 'box,cyl,tri', 'cylH,hFromV,hollow,stack'], g => g.form === 'hollow' ? g.l * g.w * g.h - PI * g.r * g.r * g.h : g.form === 'hFromV' ? g.V / (g.l * g.w) : g.form === 'stack' ? g.l * g.w * g.h + PI * g.r * g.r * g.ch : g.form === 'cylH' ? g.Vp / (g.r * g.r) : g.shape === 'box' ? g.l * g.w * g.h : g.shape === 'cyl' ? PI * g.r * g.r * g.h : g.ta * g.tb * g.L / 2],
    third: [M.genThird, ['cone,pyr', 'cone,pyr', 'coneH,coneSlant,pyrSlant,silo'], g => g.form === 'silo' ? PI * g.r * g.r * (g.H + g.h / 3) : g.form === 'coneH' ? 3 * g.Vp / (g.r * g.r) : g.form === 'coneSlant' ? PI * g.r * g.r * Math.sqrt(g.l * g.l - g.r * g.r) / 3 : g.form === 'pyrSlant' ? g.s * g.s * Math.sqrt(g.l * g.l - g.s * g.s / 4) / 3 : g.shape === 'cone' ? PI * g.r * g.r * g.h / 3 : g.s * g.s * g.h / 3],
    sphere: [M.genSphere, ['SA,V', 'SA,V', 'ballBox,fromSA,hemiSA,hemiV'], g => g.form === 'hemiV' ? 2 / 3 * PI * Math.pow(g.r, 3) : g.form === 'hemiSA' ? 3 * PI * g.r * g.r : g.form === 'ballBox' ? Math.pow(g.s, 3) - 4 / 3 * PI * Math.pow(g.s / 2, 3) : g.form === 'fromSA' ? Math.sqrt(g.SAp / 4) : g.what === 'V' ? 4 / 3 * PI * Math.pow(g.r, 3) : 4 * PI * g.r * g.r],
    comp: [M.genComp, ['-', '-', 'cylOnBox,side,three'], g => null]
  };
  Object.keys(want).forEach(id => {
    const [gen, fs, val] = want[id], got = [1, 2, 3].map(lv => forms(gen, lv));
    ok(got.join(' | ') === fs.join(' | '), id + ': forms per level ' + got.join(' | '));
    let bad = 0, msg = '';
    for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < N; i++) {
      const g = gen(0, lv), v = val(g);
      if (!simple(g.a) || !simple(g.p) || !(g.a + g.p > 0) || (v != null && Math.abs(v - M.total(g)) > 1e-6 * Math.max(1, v)) || (lv === 1 && g.p && g.a)) { bad++; msg = JSON.stringify(g); }
    }
    ok(bad === 0, id + ': every level calculator-free (whole, halves, thirds, quarters) and worked out a second way ' + msg.slice(0, 200));
  });
  /* the composite worked out by counting faces on a grid of unit cubes would be slow; check the hidden faces instead */
  { let bad = 0; for (let i = 0; i < N; i++) { const g = M.genComp(0, 3); const w = g.form === 'cylOnBox' ? g.s1 + 2 * PI * g.r * g.h : g.form === 'side' ? g.s1 + g.s2 - 2 * g.w * g.h : g.s1 + g.s2 + g.s3 - 2 * g.l * g.w - 2 * g.m * g.k; if (Math.abs(w - M.total(g)) > 1e-6 || (g.form === 'side' && (g.w >= g.W || g.h >= g.H)) || (g.form === 'three' && (g.m >= g.l || g.k >= g.w))) bad++; } ok(bad === 0, 'composite L3: hidden faces taken off once per box, smaller box fits'); }
  /* Level 3 named mistakes */
  const it1 = M.genArea(0, 3); let it;
  it = { shape: 'rectSemi', r: 4, l: 10, a: 80, p: 8, sg: 1 };
  ok(M.checkArea(it, R({ a: 80, p: 16 })).cue.indexOf('Half') >= 0 && M.checkArea(it, R({ a: 80, p: 32 })).cue.indexOf('half the width') >= 0, 'area L3: full circle and d for r named');
  ok(M.checkArea({ shape: 'ring', r: 3, R: 7, a: 0, p: 40 }, R({ p: 16 })).cue.indexOf('Square first') >= 0, 'area L3: (R − r)² named');
  ok(M.checkArea({ shape: 'cutQ', s: 8, a: 64, p: 16, sg: -1 }, R({ a: 64, p: 64 })).cue.indexOf('quarter') >= 0, 'area L3: whole circle cut out named');
  ok(M.checkSA({ form: 'openBox', shape: 'box', l: 6, w: 4, h: 3, a: 84, p: 0 }, R({ a: 108 })).cue.indexOf('lid') >= 0, 'SA L3: lid counted named');
  ok(M.checkSA({ form: 'openCyl', shape: 'cyl', r: 3, h: 8, a: 0, p: 57 }, R({ p: 66 })).cue.indexOf('one circle') >= 0, 'SA L3: both circles on an open cylinder named');
  ok(M.checkSA({ form: 'cubeV', shape: 'box', l: 4, w: 4, h: 4, V: 64, a: 96, p: 0 }, R({ a: 384 })).cue.indexOf('edge') >= 0, 'SA L3: 6 · V named');
  ok(M.checkVol({ form: 'hollow', shape: 'box', l: 8, w: 6, h: 5, r: 2, a: 240, p: 20, sg: -1 }, R({ a: 240, p: 0 })).cue.indexOf('hole') >= 0, 'V L3: hole left in named');
  ok(M.checkVol({ form: 'cylH', shape: 'cyl', r: 3, h: 4, Vp: 36, a: 4, p: 0 }, R({ a: 12 })).cue.indexOf('r²') >= 0, 'V L3: divided by r named');
  ok(M.checkThird({ form: 'coneSlant', shape: 'cone', r: 3, h: 4, l: 5, a: 0, p: 12 }, R({ p: 15 })).cue.indexOf('slant') >= 0, '⅓ L3: slant for h named');
  ok(M.checkThird({ form: 'coneH', shape: 'cone', r: 3, h: 4, Vp: 12, a: 4, p: 0 }, R({ a: '4/3' })).cue.indexOf('× 3') >= 0, '⅓ L3: ⅓ not undone named');
  ok(M.checkSphere({ form: 'hemiSA', what: 'SA', r: 5, a: 0, p: 75 }, R({ p: 50 })).cue.indexOf('flat') >= 0, 'sphere L3: flat face left out named');
  ok(M.checkSphere({ form: 'fromSA', what: 'SA', r: 5, SAp: 100, a: 5, p: 0 }, R({ a: 25 })).cue.indexOf('root') >= 0, 'sphere L3: r² for r named');
  ok(M.checkComp({ form: 'cylOnBox', s1: 180, r: 2, h: 5, a: 180, p: 20 }, R({ a: 180, p: 24 })).code === 'named', 'composite L3: extra circle named');
  ok(M.checkJob({ form: 'unit', ans: 'm' }, { v: 'm2' }).cue.indexOf('length') >= 0, 'units L3: area unit for a fence named');
  /* what Show draws at Level 3 works out (SA, V, A stand for the answer) */
  ['area', 'sa', 'vol', 'third', 'sphere', 'comp'].forEach(id => SHOWN.run(ok, id, 200, g => ({ prompt: false, sub: [[/SA|V|A/g, 'x']], yes: [{ x: M.total(g), h: g.h, r: g.r, e: g.l, c: g.c }] })));
};
</script>
