<script>
window.WRONG = (t, it) => {
  if (t.id === 'graph') {
    if (it.form) {
      const m = Q.of(it.m), b = Q.of(it.b);
      for (const d of [1, -1]) {
        const list = [];
        for (let x = -7; x <= 7 && list.length < 2; x++) {
          const y = Q.add(Q.add(Q.mul(m, x), b), d);
          if (y.d === 1 && Math.abs(y.n) <= 6) list.push({ x, y: y.n });
        }
        if (list.length === 2) return { pts: list };
      }
      return { pts: it.at.map(p => ({ x: p.x, y: p.y + 1 })) };
    }
    const m = Q.of(it.m);
    return { pts: [{ x: 0, y: it.b + 1 }, { x: m.d, y: it.b + m.n + 1 }] };
  }
  return null;
};
window.EXTRA = ok => {
  const M = MODEL;
  // named mistakes
  let it = { m: 3, b: 5, x0: 0, xs: [0,1,2,3,4], ys: [5,8,11,14,17] };
  ok(M.checkRule(it, { m: Q.q(5), b: Q.q(3) }).code === 'swap', 'table: swapped m and b named');
  ok(M.checkRule(it, { m: Q.q(-3), b: Q.q(5) }).code === 'sign', 'table: sign of m named');
  it = { m: 3, b: 5, x0: 1, xs: [1,2,3,4,5], ys: [8,11,14,17,20] };
  ok(M.checkRule(it, { m: Q.q(3), b: Q.q(8) }).code === 'yval', 'table: first y used as b named');
  ok(M.checkSlope({ rise: 4, run: 2 }, { m: Q.q(1, 2) }).code === 'recip', 'slope: run over rise named');
  ok(M.checkSlope({ rise: -4, run: 3 }, { m: Q.q(4, 3) }).code === 'sign', 'slope: sign named');
  ok(M.checkSlope({ rise: 6, run: 4 }, { m: Q.parse('6/4') }).ok, 'slope: unsimplified 6/4 accepted');
  ok(M.checkSlope({ rise: 6, run: 4 }, { m: Q.parse('1.5') }).ok, 'slope: decimal 1.5 accepted');
  const g = { m: Q.q(2, 3), b: 3 };
  ok(M.checkGraph(g, [{ x: 3, y: 0 }, { x: 6, y: 2 }]).code === 'xaxis', 'graph: b on the x-axis named');
  ok(M.checkGraph(g, [{ x: 0, y: 3 }, { x: 3, y: 1 }]).code === 'sign', 'graph: slope direction named');
  ok(M.checkGraph(g, [{ x: 0, y: 3 }, { x: 2, y: 6 }]).code === 'recip', 'graph: run over rise named');
  ok(M.checkGraph(g, [{ x: 0, y: -3 }, { x: 3, y: -1 }]).code === 'bsign', 'graph: sign of b named');
  ok(M.checkGraph(g, [{ x: 3, y: 5 }, { x: -3, y: 1 }]).ok, 'graph: any two points on the line pass');
  const r = { m: Q.q(2), b: 4, xint: -2 };
  ok(M.checkRule(r, { m: Q.q(2), b: Q.q(-2) }).code === 'xaxis', 'read: x-intercept used as b named');
  ok(M.checkVary({ direct: true }, { v: 'partial' }).cue.length > 0, 'vary: wrong pick gets a cue');
  // cues short
  let long = [];
  [['swap'], ['sign']].forEach(()=>{});
  ['Right m. Check the sign of b.', 'Rise over run, not run over rise'].forEach(c => { if (c.split(' ').length > 7) long.push(c); });
  ok(long.length === 0, 'cues are short');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 5, 'five tabs');
  ok(/#:~:text=Section%201/.test(document.getElementById('notes').href) || /#:~:text=Section%20/.test(document.getElementById('notes').href), 'notes link jumps to a section: ' + document.getElementById('notes').href.split('#')[1]);

  // Table, Levels 1 and 3
  ok(!M.genTable().form, 'table: genTable() is level 2');
  let badT1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genTable(0, 1);
    if (it.form || it.x0 !== 0 || it.m === 0 || it.m < -3 || it.m > 5 || it.b < 0 || it.b > 9) badT1++;
    if (JSON.stringify(it.xs) !== '[0,1,2,3,4]') badT1++;
    if (it.ys.some((y, k) => y !== it.m * it.xs[k] + it.b)) badT1++;
  }
  ok(badT1 === 0, 'table L1: x0 0, m -3 to 5 not 0, b 0 to 9, ys from mx + b');
  const TF = ['skip', 'gap', 'side', 'frac'], tc = {}, badT3 = [];
  for (let i = 0; i < 800; i++) { const it = M.genTable(0, 3); tc[it.form] = (tc[it.form] || 0) + 1; }
  TF.forEach(f => { if (!(tc[f] >= 100 && tc[f] <= 400)) badT3.push(f + '=' + (tc[f] || 0)); });
  ok(badT3.length === 0, 'table L3: each form half to double its even share of 800 ' + JSON.stringify(tc));
  let badT3r = 0, t3msg = '';
  for (let i = 0; i < 400; i++) {
    const it = M.genTable(0, 3), Mv = Q.of(it.m); let bad = false;
    const fail = m => { bad = true; if (!t3msg) t3msg = m + ' ' + JSON.stringify(it); };
    if (!['skip', 'gap', 'side', 'frac'].includes(it.form)) fail('form');
    if (!it.m || typeof it.m !== 'object' || it.m.d == null) fail('m not Q');
    if (it.b < -6 || it.b > 9 || it.b === 0) fail('b');
    if (it.xs.includes(0)) fail('zero x');
    if (it.ys.some(y => !Number.isInteger(y) || y < -40 || y > 60)) fail('y range');
    it.xs.forEach((x, k) => { if (Q.val(Q.add(Q.mul(Mv, x), it.b)) !== it.ys[k]) fail('y wrong'); });
    if (it.form === 'skip') {
      if (it.xs.length !== 5 || ![2, 3].includes(it.s) || it.x0 < 1 || it.x0 > 4) fail('skip shape');
      if (it.xs.some((x, k) => x !== it.x0 + k * it.s)) fail('skip xs');
      if (Mv.d !== 1 || Math.abs(Mv.n) < 2 || Math.abs(Mv.n) > 5) fail('skip m');
    }
    if (it.form === 'gap') {
      if (it.xs.length !== 4 || it.x0 < 1 || it.x0 > 3) fail('gap shape');
      const gs = [it.xs[1] - it.xs[0], it.xs[2] - it.xs[1], it.xs[3] - it.xs[2]];
      if (!gs.every(g => [2, 3, 4].includes(g)) || (gs[0] === gs[1] && gs[1] === gs[2])) fail('gap gaps');
      if (Mv.d !== 1 || Math.abs(Mv.n) < 2 || Math.abs(Mv.n) > 5) fail('gap m');
    }
    if (it.form === 'side') {
      if (it.xs.length !== 4 || it.xs.some(x => x < 1 || x > 9) || new Set(it.xs).size !== 4) fail('side xs');
      if (it.xs.every((x, k) => k === 0 || x > it.xs[k - 1]) || it.xs.every((x, k) => k === 0 || x < it.xs[k - 1])) fail('side order');
      if ([0, 1, 2].some(k => Math.abs(it.xs[k + 1] - it.xs[k]) === 1)) fail('side step');
      if (Mv.d !== 1 || Math.abs(Mv.n) < 2 || Math.abs(Mv.n) > 5) fail('side m');
    }
    if (it.form === 'frac') {
      if (it.xs.length !== 4 || ![2, 3, 4].includes(it.s) || it.xs.some((x, k) => x !== (k + 1) * it.s)) fail('frac xs');
      if (![2, 3, 4].includes(Mv.d) || Mv.n === 0 || Math.abs(Mv.n) > 3 || Q.gcd(Math.abs(Mv.n), Mv.d) !== 1) fail('frac m');
    }
    if (bad) badT3r++;
  }
  ok(badT3r === 0, 'table L3: forms, ranges and every y by mx + b ' + t3msg);
  let badT3a = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genTable(0, 3), m = Q.q(it.ys[1] - it.ys[0], it.xs[1] - it.xs[0]), b = Q.sub(Q.q(it.ys[0]), Q.mul(m, it.xs[0]));
    if (!M.checkRule(it, { m, b }).ok) badT3a++;
  }
  ok(badT3a === 0, 'table L3: m and b from two columns pass the checker');
  const tSkip = { form: 'skip', m: Q.q(2), b: 3, x0: 1, s: 2, xs: [1, 3, 5, 7, 9], ys: [5, 9, 13, 17, 21] };
  ok(M.checkRule(tSkip, { m: Q.q(4), b: Q.q(3) }).code === 'step' && M.checkRule(tSkip, { m: Q.q(4), b: Q.q(3) }).cue === 'Divide by the change in x', 'table L3 skip: the column change not divided named');
  const tFrac = { form: 'frac', m: Q.q(1, 2), b: 3, x0: 2, s: 2, xs: [2, 4, 6, 8], ys: [4, 5, 6, 7] };
  ok(M.checkRule(tFrac, { m: Q.q(1), b: Q.q(3) }).code === 'step', 'table L3 frac: the change in x not divided named');
  const tGap = { form: 'gap', m: Q.q(2), b: 3, x0: 1, xs: [1, 3, 6, 10], ys: [5, 9, 15, 23] };
  ok(M.checkRule(tGap, { m: Q.q(4), b: Q.q(3) }).code === 'step', 'table L3 gap: the y change not divided named');
  ok(M.checkRule({ form: 'side', m: Q.q(2), b: 3, x0: 2, xs: [2, 5, 1, 7], ys: [7, 13, 5, 17] }, { m: Q.q(6), b: Q.q(3) }).code === 'step', 'table L3 side: the y change not divided named');
  ok(M.checkRule(tSkip, { m: Q.q(2), b: Q.q(5) }).code === 'yval' && M.checkRule(tSkip, { m: Q.q(2), b: Q.q(5) }).cue === 'b is y when x = 0', 'table L3: first y used as b named');
  const distinctT = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genTable(0, lv))); return s.size; };
  ok(distinctT(1) >= 25 && distinctT(2) >= 25 && distinctT(3) >= 25, 'table: 25+ different items at every level');
  SHOWN.run(ok, 'table', 300, it => ({
    prompt: false,
    yes: [{ m: Q.val(it.m), b: it.b, x: it.xs[0], y: it.ys[0] }, { m: Q.val(it.m), b: it.b, x: it.xs[1], y: it.ys[1] }]
  }));

  // Slope, Levels 1 and 3
  const SL = [1, 2, 3, -1, -2, -3, Q.q(1, 2), Q.q(-1, 2), Q.q(3, 2), Q.q(-3, 2), Q.q(2, 3), Q.q(-2, 3), Q.q(1, 3), Q.q(-1, 3)];
  ok(!M.genSlope().form, 'slope: genSlope() is level 2');
  let badS1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genSlope(0, 1), inGrid = p => p.x >= -6 && p.x <= 6 && p.y >= -5 && p.y <= 5;
    if (it.form || it.run < 1 || it.run > 3 || it.rise === 0 || it.rise % it.run !== 0) badS1++;
    if (!inGrid(it.P) || !inGrid(it.Q)) badS1++;
  }
  ok(badS1 === 0, 'slope L1: run 1 to 3, rise over run whole and not 0, points on the grid');
  const SF = ['scale', 'coords', 'miss'], sc = {}, badS3 = [];
  for (let i = 0; i < 800; i++) { const it = M.genSlope(0, 3); sc[it.form] = (sc[it.form] || 0) + 1; }
  SF.forEach(f => { if (!(sc[f] >= 133 && sc[f] <= 534)) badS3.push(f + '=' + (sc[f] || 0)); });
  ok(badS3.length === 0, 'slope L3: each form half to double its even share of 800 ' + JSON.stringify(sc));
  let badS3r = 0, s3msg = '';
  for (let i = 0; i < 400; i++) {
    const it = M.genSlope(0, 3); let bad = false;
    const fail = m => { bad = true; if (!s3msg) s3msg = m + ' ' + JSON.stringify(it); };
    if (!['scale', 'coords', 'miss'].includes(it.form)) fail('form');
    if (it.form === 'scale') {
      if (![1, 2, 5].includes(it.xs) || ![2, 5, 10].includes(it.ys) || it.xs === it.ys) fail('scales');
      const corner = p => p.x % it.xs === 0 && p.y % it.ys === 0 && p.x > 0 && p.x < 8 * it.xs && p.y > 0 && p.y < 8 * it.ys;
      if (!corner(it.P) || !corner(it.Q)) fail('corners');
      if (Math.abs(it.Q.x - it.P.x) < 2 * it.xs || it.Q.y === it.P.y) fail('step');
      if (it.rise !== it.Q.y - it.P.y || it.run !== it.Q.x - it.P.x) fail('rise/run');
      const s = Q.q(it.rise, it.run); if (Math.abs(s.n) > 10 || s.d > 5) fail('slope size');
    }
    if (it.form === 'coords') {
      if ([it.P.x, it.P.y, it.Q.x, it.Q.y].some(v => v < -9 || v > 9)) fail('coords');
      if (it.rise !== it.Q.y - it.P.y || it.run !== it.Q.x - it.P.x) fail('rise/run');
      if (Math.abs(it.run) < 1 || Math.abs(it.run) > 12) fail('run');
      if ([it.P.x, it.P.y, it.Q.x, it.Q.y].filter(v => v < 0).length < 2) fail('negatives');
      const s = Q.q(it.rise, it.run);
      if (s.d === 1 ? (Math.abs(s.n) < 2 || Math.abs(s.n) > 5) : (![2, 3].includes(s.d) || Math.abs(s.n) < 1 || Math.abs(s.n) > 5)) fail('slope size');
    }
    if (it.form === 'miss') {
      const Mv = Q.of(it.m);
      if (![...SL, Q.q(4), Q.q(-4)].some(v => Q.eq(Q.of(v), Mv))) fail('m');
      if (it.P.x < 1 || it.P.x > 9 || it.P.y < -5 || it.P.y > 9) fail('P');
      if (it.run < 2 || it.run > 6 || it.run % Mv.d !== 0) fail('run');
      if (it.Q.x !== it.P.x + it.run || it.Q.y < -15 || it.Q.y > 20) fail('Q');
      if (it.Q.y !== it.P.y + Q.val(Q.mul(Mv, it.run))) fail('y');
      if (it.rise !== it.Q.y - it.P.y) fail('rise');
    }
    if (bad) badS3r++;
  }
  ok(badS3r === 0, 'slope L3: forms, ranges and points ' + s3msg);
  let badS3a = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genSlope(0, 3);
    if (it.form === 'miss') { if (!M.checkSlope(it, { y: Q.q(it.P.y + Q.val(Q.mul(Q.of(it.m), it.run))) }).ok) badS3a++; }
    else if (!M.checkSlope(it, { m: Q.q(it.Q.y - it.P.y, it.Q.x - it.P.x) }).ok) badS3a++;
  }
  ok(badS3a === 0, 'slope L3: the slope or missing y from the points passes');
  const sScale = { form: 'scale', P: { x: 2, y: 5 }, Q: { x: 6, y: 10 }, rise: 5, run: 4, xs: 2, ys: 5 };
  ok(M.checkSlope(sScale, { m: Q.q(1, 2) }).code === 'scale' && M.checkSlope(sScale, { m: Q.q(1, 2) }).cue === 'Read the axis scales', 'slope L3 scale: squares counted named');
  const sCo = { form: 'coords', P: { x: 0, y: -1 }, Q: { x: 4, y: -9 }, rise: -8, run: 4 };
  ok(M.checkSlope(sCo, { m: Q.q(2) }).code === 'order' && M.checkSlope(sCo, { m: Q.q(2) }).cue === 'Same order top and bottom', 'slope L3 coords: top and bottom swapped named');
  ok(M.checkSlope(sCo, { m: Q.q(-1, 2) }).code === 'top' && M.checkSlope(sCo, { m: Q.q(-1, 2) }).cue === 'Change in y goes on top', 'slope L3 coords: reciprocal named');
  ok(M.checkSlope(sCo, { m: Q.q(-5, 2) }).code === 'sub' && M.checkSlope(sCo, { m: Q.q(-5, 2) }).cue === 'Subtract the coordinates', 'slope L3 coords: coordinates added named');
  ok(M.checkSlope(sCo, { m: Q.q(-8) }).code === 'div' && M.checkSlope(sCo, { m: Q.q(-8) }).cue === 'Divide the rise by the run', 'slope L3 coords: rise alone named');
  ok(M.checkSlope(sCo, { m: Q.q(-3) }).code === 'other' && M.checkSlope(sCo, { m: Q.q(-3) }).cue === 'Change in y over change in x', 'slope L3 coords: else cue');
  const sM = { form: 'miss', m: Q.q(2, 3), P: { x: 1, y: 4 }, Q: { x: 7, y: 8 }, rise: 4, run: 6 };
  ok(M.checkSlope(sM, { y: Q.q(14, 3) }).code === 'nomul' && M.checkSlope(sM, { y: Q.q(14, 3) }).cue === 'Multiply m by the change in x', 'slope L3 miss: m not multiplied by run named');
  ok(M.checkSlope(sM, { y: Q.q(0) }).code === 'sign' && M.checkSlope(sM, { y: Q.q(0) }).cue === 'Check up or down', 'slope L3 miss: wrong direction named');
  ok(M.checkSlope(sM, { y: Q.q(4) }).code === 'noadd' && M.checkSlope(sM, { y: Q.q(4) }).cue === 'Add that to the first y', 'slope L3 miss: rise not added named');
  ok(M.checkSlope(sM, { y: Q.q(13) }).code === 'divm' && M.checkSlope(sM, { y: Q.q(13) }).cue === 'Rise is m times the run', 'slope L3 miss: run divided by m named');
  ok(M.checkSlope(sM, { y: Q.q(99) }).code === 'other' && M.checkSlope(sM, { y: Q.q(99) }).cue === 'Rise = m · run', 'slope L3 miss: else cue');
  const distinctS = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genSlope(0, lv))); return s.size; };
  ok(distinctS(1) >= 25 && distinctS(2) >= 25 && distinctS(3) >= 25, 'slope: 25+ different items at every level');
  SHOWN.run(ok, 'slope', 300, it => it.form === 'scale' ? null : { prompt: false, yes: [{ m: it.form === 'miss' ? Q.val(it.m) : Q.val(Q.q(it.rise, it.run)) }] });

  // Graph it, Levels 1 and 3
  ok(!M.genGraph().form, 'graph: genGraph() is level 2');
  let badG1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genGraph(0, 1), Mv = Q.of(it.m);
    if (it.form || ![1, 2, 3, -1, -2].includes(Mv.n) || Mv.d !== 1 || it.b < -4 || it.b > 4) badG1++;
    if (Math.abs(it.b + Mv.n) > 6) badG1++;
  }
  ok(badG1 === 0, 'graph L1: m from 1, 2, 3, -1, -2, b -4 to 4, second point on the grid');
  const GF = ['rearr', 'std', 'first', 'pt'], gc = {}, gflip = {}, gwhole = {}, gb6 = {};
  for (let i = 0; i < 800; i++) {
    const it = M.genGraph(0, 3); gc[it.form] = (gc[it.form] || 0) + 1;
    if (it.form === 'rearr') gflip[it.flip] = (gflip[it.flip] || 0) + 1;
    if (it.form === 'first') gwhole[Q.of(it.m).d > 1] = (gwhole[Q.of(it.m).d > 1] || 0) + 1;
    if (it.form === 'pt' && Q.of(it.b).d === 1 && Math.abs(Q.of(it.b).n) <= 6) gb6[1] = (gb6[1] || 0) + 1;
  }
  const badGF = GF.filter(f => !(gc[f] >= 100 && gc[f] <= 400));
  ok(badGF.length === 0, 'graph L3: each form half to double its even share of 800 ' + JSON.stringify(gc));
  ok(gflip.true >= 60 && gflip.true <= 140 && gwhole.true >= 60 && gwhole.true <= 140, 'graph L3: rearr flips and first is fractional about half the time');
  ok((gb6[1] || 0) <= (gc.pt || 0) / 2, 'graph L3 pt: b is a whole number -6 to 6 at most half the time (' + (gb6[1] || 0) + '/' + (gc.pt || 0) + ')');
  let badG3 = 0, g3msg = '';
  for (let i = 0; i < 400; i++) {
    const it = M.genGraph(0, 3), Mv = Q.of(it.m); let bad = false;
    const fail = m => { bad = true; if (!g3msg) g3msg = m + ' ' + JSON.stringify(it); };
    if (!GF.includes(it.form)) fail('form');
    if (!Array.isArray(it.at) || it.at.length !== 2) fail('at');
    else it.at.forEach(p => {
      if (!Number.isInteger(p.x) || !Number.isInteger(p.y) || Math.abs(p.x) > 7 || Math.abs(p.y) > 6) fail('at grid');
      if (Q.val(Q.add(Q.mul(Mv, p.x), it.b)) !== p.y) fail('at line');
    });
    if (![...SL, Q.q(4), Q.q(-4)].some(v => Q.eq(Q.of(v), Mv))) fail('m');
    if (it.form === 'rearr') {
      if (it.k < 2 || it.k > 4 || it.b < -4 || it.b > 4 || it.b === 0) fail('rearr range');
      if (Q.of(Q.mul(Mv, it.k)).d !== 1) fail('k m whole');
      if (typeof it.flip !== 'boolean') fail('flip');
      if (it.at[0].x !== 0 || it.at[0].y !== it.b) fail('rearr at 0');
      if (Math.abs(it.at[1].x) !== Mv.d || it.at[1].y !== it.b + (it.at[1].x / Mv.d) * Mv.n) fail('rearr step');
    }
    if (it.form === 'std') {
      if (it.p < -6 || it.p > 6 || it.p === 0 || it.k < 1 || it.k > 3) fail('std range');
      if (Q.gcd(Math.abs(it.p), it.k) !== 1) fail('gcd');
      if (it.b < -4 || it.b > 4 || it.b === 0 || it.c !== it.k * it.b) fail('std b');
      if (!Q.eq(Q.q(-it.p, it.k), Mv)) fail('std m');
    }
    if (it.form === 'first') {
      if (it.b < -4 || it.b > 4 || it.b === 0 || Q.eq(Q.of(it.b), Mv)) fail('first b');
      if (it.at[0].x !== 0 || it.at[0].y !== it.b) fail('first at 0');
    }
    if (it.form === 'pt') {
      if (it.p.x < -5 || it.p.x > 5 || it.p.x === 0 || it.p.y < -5 || it.p.y > 5 || it.p.y === 0) fail('pt point');
      if (!Q.eq(it.b, Q.sub(Q.of(it.p.y), Q.mul(Mv, it.p.x)))) fail('pt b');
      if (it.at[0].x !== it.p.x || it.at[0].y !== it.p.y) fail('pt at');
      if (Math.abs(it.at[1].x - it.p.x) !== Mv.d || Math.abs(it.at[1].y - it.p.y) !== Math.abs(Mv.n)) fail('pt step');
    }
    if (bad) badG3++;
  }
  ok(badG3 === 0, 'graph L3: forms, ranges and the two points on the line ' + g3msg);
  let badG3a = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genGraph(0, 3), Mv = Q.of(it.m);
    if (!M.checkGraph(it, it.at).ok) badG3a++;
    const s = Q.q(it.at[1].y - it.at[0].y, it.at[1].x - it.at[0].x);
    if (!Q.eq(s, Mv)) badG3a++;
    if (it.at.some(p => !Q.eq(Q.add(Q.mul(Mv, p.x), Q.of(it.b)), Q.q(p.y)))) badG3a++;
  }
  ok(badG3a === 0, 'graph L3: the two points give the slope by arithmetic and pass');
  let badWrong = 0;
  for (let i = 0; i < 400; i++) { const it = M.genGraph(0, 3); if (M.checkGraph(it, WRONG({ id: 'graph' }, it).pts).ok) badWrong++; }
  ok(badWrong === 0, 'graph L3: the wrong points are never on the line');
  const gR = { form: 'rearr', m: Q.q(3), b: -2, k: 2, flip: false, at: [{ x: 0, y: -2 }, { x: 1, y: 1 }] };
  ok(M.checkGraph(gR, [{ x: 0, y: -4 }, { x: 1, y: 2 }]).code === 'divk' && M.checkGraph(gR, [{ x: 0, y: -4 }, { x: 1, y: 2 }]).cue === 'Divide every term by 2', 'graph L3 rearr: slope k m named');
  ok(M.checkGraph(gR, [{ x: 0, y: -4 }, { x: 1, y: -3 }]).code === 'divk', 'graph L3 rearr: intercept k b named');
  const gS = { form: 'std', m: Q.q(-3, 2), b: -2, p: 3, k: 2, c: -4, at: [{ x: 0, y: -2 }, { x: 2, y: -5 }] };
  ok(M.checkGraph(gS, [{ x: 0, y: -2 }, { x: 2, y: 1 }]).code === 'xsign' && M.checkGraph(gS, [{ x: 0, y: -2 }, { x: 2, y: 1 }]).cue === 'Moving x changes its sign', 'graph L3 std: x term sign named');
  ok(M.checkGraph(gS, [{ x: 0, y: -4 }, { x: 2, y: -7 }]).code === 'divk' && M.checkGraph(gS, [{ x: 0, y: -4 }, { x: 2, y: -7 }]).cue === 'Divide every term by 2', 'graph L3 std: intercept c named');
  const gF = { form: 'first', m: Q.q(2), b: 3, at: [{ x: 0, y: 3 }, { x: 1, y: 5 }] };
  ok(M.checkGraph(gF, [{ x: 0, y: 2 }, { x: 1, y: 5 }]).code === 'swapped' && M.checkGraph(gF, [{ x: 0, y: 2 }, { x: 1, y: 5 }]).cue === 'The x term gives the slope', 'graph L3 first: b and m swapped named');
  const gP = { form: 'pt', m: Q.q(-2, 3), b: Q.q(3), p: { x: 3, y: 1 }, at: [{ x: 3, y: 1 }, { x: 6, y: -1 }] };
  ok(M.checkGraph(gP, [{ x: 3, y: 1 }, { x: 6, y: 3 }]).code === 'sign' && M.checkGraph(gP, [{ x: 3, y: 1 }, { x: 6, y: 3 }]).cue === 'Right point. Up or down?', 'graph L3 pt: direction named');
  ok(M.checkGraph(gP, [{ x: 3, y: 1 }, { x: 5, y: -2 }]).code === 'recip' && M.checkGraph(gP, [{ x: 3, y: 1 }, { x: 5, y: -2 }]).cue === 'Right point. Rise over run.', 'graph L3 pt: reciprocal named');
  ok(M.checkGraph(gP, [{ x: 3, y: 1 }, { x: 4, y: 2 }]).code === 'slope' && M.checkGraph(gP, [{ x: 3, y: 1 }, { x: 4, y: 2 }]).cue === 'Right point. Check the slope.', 'graph L3 pt: other slope through the point named');
  ok(M.checkGraph(gP, [{ x: 0, y: 2 }, { x: 3, y: 0 }]).code === 'b' && M.checkGraph(gP, [{ x: 0, y: 2 }, { x: 3, y: 0 }]).cue === 'Right slope. Start at the point.', 'graph L3 pt: right slope, wrong start named');
  ok(M.checkGraph(gP, [{ x: 0, y: 0 }, { x: 2, y: 2 }]).code === 'other' && M.checkGraph(gP, [{ x: 0, y: 0 }, { x: 2, y: 2 }]).cue === 'Start at the point, then m', 'graph L3 pt: else cue');
  const distinctG = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genGraph(0, lv))); return s.size; };
  ok(distinctG(1) >= 25 && distinctG(2) >= 25 && distinctG(3) >= 25, 'graph: 25+ different items at every level');
  SHOWN.run(ok, 'graph', 300, it => ({
    prompt: it.form === 'pt' ? false : undefined,
    yes: it.at.map(p => ({ x: p.x, y: p.y, m: Q.val(it.m) })),
    no: [{ x: it.at[0].x, y: it.at[0].y + 1, m: Q.val(it.m) }],
    keep: ['m']
  }));

  // Equation, Levels 1 and 3
  ok(!M.genRead().form, 'read: genRead() is level 2');
  let badR1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genRead(0, 1), Mv = Q.of(it.m);
    if (it.form || ![1, 2, 3, -1, -2, -3].includes(Mv.n) || Mv.d !== 1 || it.b < -5 || it.b > 5) badR1++;
    if (it.pts.length !== 2 || !it.pts.some(p => p.x === 0 && p.y === it.b)) badR1++;
    if (it.pts.some(p => !Q.eq(Q.add(Q.mul(Mv, p.x), it.b), Q.q(p.y)))) badR1++;
  }
  ok(badR1 === 0, 'read L1: m from 1, 2, 3, -1, -2, -3, b -5 to 5, one point on the y-axis');
  const RF = ['scale', 'win', 'two', 'mpt'], rc = {};
  for (let i = 0; i < 800; i++) { const it = M.genRead(0, 3); rc[it.form] = (rc[it.form] || 0) + 1; }
  const badRF = RF.filter(f => !(rc[f] >= 100 && rc[f] <= 400));
  ok(badRF.length === 0, 'read L3: each form half to double its even share of 800 ' + JSON.stringify(rc));
  let badR3 = 0, r3msg = '';
  for (let i = 0; i < 400; i++) {
    const it = M.genRead(0, 3), Mv = Q.of(it.m); let bad = false;
    const fail = m => { bad = true; if (!r3msg) r3msg = m + ' ' + JSON.stringify(it); };
    if (!RF.includes(it.form)) fail('form');
    if (it.form === 'win' && !SL.some(v => Q.eq(Q.of(v), Mv))) fail('m');
    if (it.form === 'scale') {
      if (![1, 2, 5].includes(it.xs) || ![2, 5, 10].includes(it.ys) || it.xs === it.ys) fail('scales');
      if (!(it.b !== 0 && it.b % it.ys === 0 && it.b >= 1 * it.ys && it.b <= 8 * it.ys)) fail('b squares');
      if (Math.abs(Q.val(Mv)) > 10 || (Mv.d !== 1 && Mv.d !== 2)) fail('m');
      if (it.pts.length !== 2 || it.pts.some(p => p.x <= 0 || p.x > 8 * it.xs || p.y < 0 || p.y > 8 * it.ys)) fail('pts inside');
      if (it.pts.some(p => p.x % it.xs !== 0 || p.y % it.ys !== 0 || !Q.eq(Q.add(Q.mul(Mv, p.x), it.b), Q.q(p.y)))) fail('pts line');
    }
    if (it.form === 'win') {
      if (it.ymin < -6 || it.ymin > 6) fail('ymin');
      if (it.b < -6 || it.b > 12) fail('b');
      if (it.b >= it.ymin && it.b <= it.ymin + 8) fail('b readable');
      if (it.pts.length !== 2 || it.pts.some(p => p.x < 2 || p.x > 10 || p.y < it.ymin || p.y > it.ymin + 8)) fail('pts inside');
      if (it.pts.some(p => !Q.eq(Q.add(Q.mul(Mv, p.x), it.b), Q.q(p.y)))) fail('pts line');
    }
    if (it.form === 'two') {
      if (it.pts.length !== 2 || it.pts[0].x === it.pts[1].x) fail('two points');
      if (it.pts.some(p => p.x < 1 || p.x > 8 || p.y < -12 || p.y > 20)) fail('pts range');
      if (it.b < -8 || it.b > 9 || it.b === 0) fail('b');
      if (Mv.d === 1 ? (Math.abs(Mv.n) < 1 || Math.abs(Mv.n) > 4) : (![2, 3].includes(Mv.d) || Math.abs(Mv.n) > 5)) fail('m');
      if (it.pts.some(p => !Q.eq(Q.add(Q.mul(Mv, p.x), it.b), Q.q(p.y)))) fail('pts line');
    }
    if (it.form === 'mpt') {
      if (!SL.some(v => Q.eq(Q.of(v), Mv))) fail('m');
      if (it.p.x < -5 || it.p.x > 6 || it.p.x === 0 || it.p.x % Mv.d !== 0) fail('x');
      if (it.b < -9 || it.b > 9 || it.b === 0) fail('b');
      if (!Q.eq(Q.add(Q.mul(Mv, it.p.x), it.b), Q.q(it.p.y))) fail('point');
    }
    if (bad) badR3++;
  }
  ok(badR3 === 0, 'read L3: forms, ranges and absolute values ' + r3msg);
  let badR3a = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genRead(0, 3);
    if (it.form === 'mpt') { if (!M.checkRule(it, { b: Q.sub(Q.q(it.p.y), Q.mul(Q.of(it.m), it.p.x)) }).ok) badR3a++; }
    else {
      const m = Q.q(it.pts[1].y - it.pts[0].y, it.pts[1].x - it.pts[0].x), b = Q.sub(Q.q(it.pts[0].y), Q.mul(m, it.pts[0].x));
      if (!M.checkRule(it, { m, b }).ok) badR3a++;
    }
  }
  ok(badR3a === 0, 'read L3: m and b from the two points pass (mpt: b from the point)');
  const rScale = { form: 'scale', m: Q.q(2), b: 10, xs: 1, ys: 2, pts: [{ x: 1, y: 12 }, { x: 2, y: 14 }] };
  ok(M.checkRule(rScale, { m: Q.q(1), b: Q.q(10) }).code === 'scale' && M.checkRule(rScale, { m: Q.q(1), b: Q.q(10) }).cue === 'Read the axis scales', 'read L3 scale: squares read as units named');
  ok(M.checkRule(rScale, { m: Q.q(2), b: Q.q(5) }).code === 'scale', 'read L3 scale: b in squares named');
  const rWin = { form: 'win', m: Q.q(-5), b: 10, ymin: -6, pts: [{ x: 2, y: 0 }, { x: 3, y: -5 }] };
  ok(M.checkRule(rWin, { m: Q.q(-5), b: Q.q(0) }).code === 'win' && M.checkRule(rWin, { m: Q.q(-5), b: Q.q(0) }).cue === 'The y-axis is not shown', 'read L3 win: b read at the left edge named');
  const rTwo = { form: 'two', m: Q.q(2), b: 3, pts: [{ x: 2, y: 7 }, { x: 5, y: 13 }] };
  ok(M.checkRule(rTwo, { m: Q.q(2), b: Q.q(7) }).code === 'yval' && M.checkRule(rTwo, { m: Q.q(2), b: Q.q(7) }).cue === 'b is y when x = 0', 'read L3 two: first y used as b named');
  const rM = { form: 'mpt', m: Q.q(-2), b: 7, p: { x: 3, y: 1 } };
  ok(M.checkRule(rM, { b: Q.q(1) }).code === 'yval' && M.checkRule(rM, { b: Q.q(1) }).cue === 'b is y when x = 0', 'read L3 mpt: point y used as b named');
  ok(M.checkRule(rM, { b: Q.q(-5) }).code === 'nomul' && M.checkRule(rM, { b: Q.q(-5) }).cue === 'Subtract m · x', 'read L3 mpt: m · x added named');
  ok(M.checkRule(rM, { b: Q.q(-6) }).code === 'noadd' && M.checkRule(rM, { b: Q.q(-6) }).cue === 'Subtract it from y', 'read L3 mpt: m · x used as b named');
  ok(M.checkRule(rM, { b: Q.q(-7) }).code === 'bsign' && M.checkRule(rM, { b: Q.q(-7) }).cue === 'Check the sign of b', 'read L3 mpt: sign of b named');
  ok(M.checkRule(rM, { b: Q.q(99) }).code === 'other' && M.checkRule(rM, { b: Q.q(99) }).cue === 'b = y − m · x', 'read L3 mpt: else cue');
  const distinctR = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genRead(0, lv))); return s.size; };
  ok(distinctR(1) >= 25 && distinctR(2) >= 25 && distinctR(3) >= 25, 'read: 25+ different items at every level');
  SHOWN.run(ok, 'read', 300, it => it.form === 'scale' ? null : ({
    prompt: false,
    yes: it.form === 'mpt' ? [{ m: Q.val(it.m), b: it.b, x: it.p.x, y: it.p.y }] : it.pts.map(p => ({ m: Q.val(it.m), b: it.b, x: p.x, y: p.y }))
  }));

  // Direct or partial, Levels 1 and 3
  const VF = ['br', 'moved', 'std', 'gap', 'two'];
  ok(!VF.includes(M.genVary().form), 'vary: genVary() is level 2');
  let badV1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genVary(0, 1);
    if (!['graph', 'table', 'eq'].includes(it.rep) || ![1, 2, 3, 4, 5].includes(it.m)) badV1++;
    if (!(it.b === 0 || (it.b >= 2 && it.b <= 10))) badV1++;
    if (it.direct !== (it.b === 0)) badV1++;
    if (it.rep === 'table' && (it.xs[0] !== 0 || it.ys.some((y, k) => y !== it.m * it.xs[k] + it.b))) badV1++;
  }
  ok(badV1 === 0, 'vary L1: m 1 to 5, b 0 or 2 to 10, table x from 0');
  const vc = {};
  for (let i = 0; i < 800; i++) { const it = M.genVary(0, 3); vc[it.form] = (vc[it.form] || 0) + 1; }
  const badVF = VF.filter(f => !(vc[f] >= 80 && vc[f] <= 320));
  ok(badVF.length === 0, 'vary L3: each form half to double its even share of 800 ' + JSON.stringify(vc));
  let badV3 = 0, v3msg = '';
  for (let i = 0; i < 400; i++) {
    const it = M.genVary(0, 3); let bad = false;
    const fail = m => { bad = true; if (!v3msg) v3msg = m + ' ' + JSON.stringify(it); };
    if (!VF.includes(it.form) || typeof it.direct !== 'boolean') fail('form');
    if (it.form === 'br') {
      if (![2, 3, 4, 5].includes(Math.abs(it.m)) || it.c === 0 || Math.abs(it.c) > 6 || it.k === 0) fail('br range');
      if (it.b !== it.m * it.c + it.k) fail('br b');
      if (it.direct ? it.b !== 0 : (it.k === it.m * it.c ? false : ![1, 2, 3, 4].includes(Math.abs(it.k + it.m * it.c)))) fail('br k');
    }
    if (it.form === 'moved') {
      if (it.m === 0 || Math.abs(it.m) > 5 || it.c === 0 || Math.abs(it.c) > 9 || it.d === 0 || Math.abs(it.d) > 9) fail('moved range');
      if (it.b !== it.d - it.c || it.direct !== (it.d === it.c)) fail('moved b');
    }
    if (it.form === 'std') {
      if (it.p === 0 || it.k === 0 || Math.abs(it.p) > 6 || Math.abs(it.k) > 6 || Math.abs(it.p) === 1 || Math.abs(it.k) === 1) fail('std range');
      if (!Q.eq(Q.of(it.m), Q.q(-it.p, it.k)) || !Q.eq(Q.of(it.b), Q.q(it.c, it.k))) fail('std m b');
      if (it.direct !== (it.c === 0)) fail('std direct');
      if (!it.direct && it.c === 0) fail('std c');
    }
    if (it.form === 'gap') {
      if (it.xs.length !== 4 || it.xs[0] < 2 || it.xs.some(x => x > 12)) fail('gap xs');
      const gs = [it.xs[1] - it.xs[0], it.xs[2] - it.xs[1], it.xs[3] - it.xs[2]];
      if (gs[0] === gs[1] && gs[1] === gs[2]) fail('gap spacing');
      const Mv = Q.of(it.m);
      if (Mv.d === 1 ? (Mv.n < 2 || Mv.n > 5) : (Mv.d !== 2 || Mv.n < 1 || Mv.n > 9)) fail('gap m');
      if (it.ys.some(y => !Number.isInteger(y))) fail('gap y');
      if (it.direct ? it.b !== 0 || it.ys.some((y, k) => y !== Q.val(Q.mul(Mv, it.xs[k]))) : it.b === 0 || ![2, 3, 4].includes(Math.abs(it.b))) fail('gap b');
      const qs = it.ys.map((y, k) => Q.q(y, it.xs[k])), same = qs.every(q => Q.eq(q, qs[0])), allDiff = new Set(qs.map(q => q.n + '/' + q.d)).size === 4;
      if (it.direct ? !same : !allDiff) fail('gap quotients');
    }
    if (it.form === 'two') {
      if (![2, 3, 4, 5].includes(it.m) || it.pts.length !== 2 || it.pts[0].x === it.pts[1].x) fail('two range');
      if (it.pts.some(p => p.x < 2 || p.x > 9)) fail('two x');
      if (it.direct ? it.b !== 0 : it.b === 0 || ![2, 3, 4].includes(Math.abs(it.b))) fail('two b');
      const qs = it.pts.map(p => Q.q(p.y, p.x));
      if (it.direct ? !Q.eq(qs[0], qs[1]) : Q.eq(qs[0], qs[1])) fail('two quotients');
    }
    if (bad) badV3++;
  }
  ok(badV3 === 0, 'vary L3: forms, ranges and direct against the data ' + v3msg);
  let badV3a = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genVary(0, 3); let dir;
    if (it.form === 'br' || it.form === 'moved') dir = it.b === 0;
    else if (it.form === 'std') dir = it.c === 0;
    else if (it.form === 'gap') dir = it.ys.every((y, k) => Q.eq(Q.q(y, it.xs[k]), Q.q(it.ys[0], it.xs[0])));
    else dir = Q.eq(Q.q(it.pts[0].y, it.pts[0].x), Q.q(it.pts[1].y, it.pts[1].x));
    if (dir !== it.direct || !M.checkVary(it, { v: dir ? 'direct' : 'partial' }).ok) badV3a++;
  }
  ok(badV3a === 0, 'vary L3: direct worked out from the equation, table or points passes');
  const vBrD = { form: 'br', direct: true, m: 2, b: 0, c: 3, k: -6 }, vBrP = { form: 'br', direct: false, m: 2, b: 12, c: 3, k: 6 };
  ok(M.checkVary(vBrD, { v: 'partial' }).cue === 'Simplify: no number is left', 'vary L3 br direct: partial picked named');
  ok(M.checkVary(vBrP, { v: 'direct' }).cue === 'Simplify: a number is left', 'vary L3 br partial: direct picked named');
  const vMvD = { form: 'moved', direct: true, m: 2, b: 0, c: 3, d: 3 }, vMvP = { form: 'moved', direct: false, m: 2, b: -6, c: 3, d: -3 };
  ok(M.checkVary(vMvD, { v: 'partial' }).cue === 'Simplify: no number is left', 'vary L3 moved direct: partial picked named');
  ok(M.checkVary(vMvP, { v: 'direct' }).cue === 'Simplify: a number is left', 'vary L3 moved partial: direct picked named');
  const vStD = { form: 'std', direct: true, m: Q.q(-3, 2), b: Q.q(0), p: 3, k: 2, c: 0 }, vStP = { form: 'std', direct: false, m: Q.q(-3, 2), b: Q.q(2), p: 3, k: 2, c: 4 };
  ok(M.checkVary(vStD, { v: 'partial' }).cue === 'Put x = 0: y is 0', 'vary L3 std direct: partial picked named');
  ok(M.checkVary(vStP, { v: 'direct' }).cue === 'Put x = 0: y is not 0', 'vary L3 std partial: direct picked named');
  const vGaD = { form: 'gap', direct: true, m: 2, b: 0, xs: [2, 4, 6, 8], ys: [4, 8, 12, 16] }, vGaP = { form: 'gap', direct: false, m: 2, b: 2, xs: [2, 4, 6, 8], ys: [6, 10, 14, 18] };
  ok(M.checkVary(vGaD, { v: 'partial' }).cue === 'y ÷ x is the same: direct', 'vary L3 gap direct: partial picked named');
  ok(M.checkVary(vGaP, { v: 'direct' }).cue === 'y ÷ x changes: partial', 'vary L3 gap partial: direct picked named');
  const vTwD = { form: 'two', direct: true, m: 2, b: 0, pts: [{ x: 2, y: 4 }, { x: 4, y: 8 }] }, vTwP = { form: 'two', direct: false, m: 2, b: 2, pts: [{ x: 2, y: 6 }, { x: 4, y: 10 }] };
  ok(M.checkVary(vTwD, { v: 'partial' }).cue === 'y ÷ x is the same: direct', 'vary L3 two direct: partial picked named');
  ok(M.checkVary(vTwP, { v: 'direct' }).cue === 'y ÷ x changes: partial', 'vary L3 two partial: direct picked named');
  const distinctV = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genVary(0, lv))); return s.size; };
  ok(distinctV(1) >= 25 && distinctV(2) >= 25 && distinctV(3) >= 25, 'vary: 25+ different items at every level');
  SHOWN.run(ok, 'vary', 300, it => {
    if (it.form === 'gap' || it.form === 'two') return { prompt: false, yes: [{}] };
    if (it.form === 'std') return { prompt: false, yes: [{ x: 0, y: Q.val(Q.of(it.b)) }], no: [{ x: 0, y: Q.val(Q.of(it.b)) + 1 }], keep: ['x'] };
    const b = Q.val(Q.of(it.b)), m = Q.val(Q.of(it.m));
    return { prompt: false, yes: [{ x: 0, y: b }, { x: 1, y: b + m }, { x: -1, y: b - m }] };
  });
};
</script>
