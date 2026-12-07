<script>
window.EXTRA = ok => {
  const M = MODEL, q = Q.q;
  ok(M.checkK({ form: 'toK', c: 25, k: 298, v: 298 }, { v: q(-248) }).code === 'neg-k', 'kelvin: negative kelvin named');
  ok(M.checkK({ form: 'toK', c: 300, k: 573, v: 573 }, { v: q(27) }).code === 'sub', 'kelvin: subtracting 273 named');
  ok(M.checkK({ form: 'toK', c: 25, k: 298, v: 298 }, { v: q(25) }).code === 'same', 'kelvin: not converting named');
  ok(M.checkK({ form: 'toC', c: 37, k: 310, v: 37 }, { v: q(583) }).code === 'add', 'kelvin: adding for °C named');
  let more = true; for (let i = 0; i < 500; i++) { const it = M.genMore(), A = it.A, B = it.B;
    const thermal = (x, y) => (x.big && !y.big) || (x.big === y.big && x.t > y.t);
    const want = it.ask === 'temp' ? (A.t === B.t ? 'same' : A.t > B.t ? 'A' : 'B') : thermal(A, B) ? 'A' : thermal(B, A) ? 'B' : 'same';
    if (want !== it.a || want === 'same' && it.ask === 'thermal') more = false; }
  ok(more, 'heat or temp: 500 answers follow the rule (big beats small at any listed temperature)');
  ok(M.checkFlow({ a: 'none' }, { v: 'r' }).code === 'none' && M.checkFlow({ a: 'r' }, { v: 'l' }).code === 'cold-flows', 'heat flow: same-temperature and cold-flows cues');
  let flow = true; for (let i = 0; i < 300; i++) { const it = M.genFlow(); const hot = it.L[2] > it.R[2] ? 'r' : it.L[2] < it.R[2] ? 'l' : 'none'; if (hot !== it.a) flow = false; }
  ok(flow, 'heat flow: every answer points from the hotter thing');
  ok(M.checkPart({ form: 'why', hot: true, a: 'apart' }, { v: 'bigger' }).code === 'size', 'particles: particles get bigger named');
  ok(M.checkCond({ ask: 'colder', a: 'same' }, { v: 'A' }).code === 'metal-colder', 'conductors: metal colder named');
  let cond = true; for (let i = 0; i < 300; i++) { const it = M.genCond(); const metal = it.metalLeft ? 'A' : 'B', wood = it.metalLeft ? 'B' : 'A';
    const want = { conductor: metal, faster: metal, insulator: wood, colder: 'same' }[it.ask]; if (want !== it.a) cond = false; }
  ok(cond, 'conductors: every answer matches metal/wood');
  ok(M.checkIns({ form: 'rate', k: 0, a: 'slower' }, { v: 'faster' }).code === 'makes-heat', 'insulation: makes heat named');
  let pairs = 0; for (let i = 0; i < 300; i++) { const it = M.genIns(); if (it.form === 'rate' && it.a !== (M.INS[it.k].bare ? 'faster' : 'slower')) pairs = -999; if (it.a === 'faster') pairs++; }
  ok(pairs > 30, 'insulation: removed-insulation items answer faster (' + pairs + '/300)');
  let ins = true; for (let i = 0; i < 300; i++) { const it = M.genIns(); if (it.form === 'pick') { const x = M.INS[it.k], L = it.swap ? x.B : x.A; if ((L[2] === 1) !== (it.a === 'A')) ins = false; } }
  ok(ins, 'insulation: the more insulated choice is always the answer');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 8, 'eight tabs');
  /* levels */
  const N = 600, set = (gen, lv, f) => { const o = {}; for (let i = 0; i < N; i++) o[f(gen(0, lv))] = 1; return Object.keys(o); };
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genK(0, 1), c = M.genK(0, 3); if (a.form !== 'toK' || a.c < 0 || c.c >= 0 || c.v !== (c.form === 'toK' ? c.c + 273 : c.c)) bad++; }
    ok(bad === 0 && set(M.genK, 3, g => g.form).length === 2, 'kelvin: L1 to K from 0 °C up; L3 below 0 °C both ways'); }
  ok(M.checkK({ form: 'toC', c: -40, k: 233, v: -40 }, { v: q(40) }).code === 'sign' && M.checkK({ form: 'toK', c: -40, k: 233, v: 233 }, { v: q(313) }).code === 'sign', 'kelvin L3: sign slips named');
  { let bad = 0; for (const lv of [1, 2, 3]) for (let i = 0; i < N; i++) { const it = M.genMore(0, lv), A = it.A, B = it.B;
      const th = A.r !== B.r ? (A.r > B.r ? 'A' : 'B') : A.t !== B.t ? (A.t > B.t ? 'A' : 'B') : 'same', want = it.ask === 'temp' ? (A.t === B.t ? 'same' : A.t > B.t ? 'A' : 'B') : th;
      if (want !== it.a) bad++; if (lv === 1 && it.kase === 'hotSmall') bad++; if (lv === 3 && it.kase === 'hotSmall' && it.ask !== 'thermal') bad++; if (lv === 2 && it.ask === 'thermal' && it.a === 'same') bad++; }
    ok(bad === 0 && set(M.genMore, 3, g => g.kase).length === 3, 'heat or temp: every level follows amount-then-temperature; L3 adds pool vs lake and twins'); }
  ok(M.checkMore({ ask: 'thermal', kase: 'twin', a: 'same' }, { v: 'A' }).code === 'twin', 'heat or temp L3: twins named');
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genFlow(0, 1), c = M.genFlow(0, 3); if (a.a === 'none') bad++; const hot = c.L[2] > c.R[2] ? 'r' : c.L[2] < c.R[2] ? 'l' : 'none'; if (hot !== c.a) bad++; }
    ok(bad === 0 && set(M.genFlow, 3, g => g.a).length === 3, 'heat flow: L1 never no-flow; L3 hot to cold, some even'); }
  ok(M.checkFlow({ L: ['Snowbank', '', -5], R: ['Air', '', -30], a: 'r' }, { v: 'l' }).code === 'below-zero', 'heat flow L3: below-zero slip named');
  ok(set(M.genPart, 1, g => g.form).join() === 'scen' && M.SCEN3.length >= 8 && M.checkPart({ form: 'why', hot: true, a: 'apart', four: true }, { v: 'more' }).code === 'number', 'particles: L1 scenarios only; L3 more-particles slip named');
  ok(M.modeAt(1).length === 9 && M.modeAt(3).every(m => m.cue && m.a), 'transfer: L1 nine clear cases; L3 each with its cue');
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genCond(0, 1), c = M.genCond(0, 3), metal = c.metalLeft ? 'A' : 'B';
      if (!/conductor|insulator/.test(a.ask)) bad++; if (c.a !== { colder: 'same', feels: metal, burns: metal }[c.ask]) bad++; if (c.ask === 'burns' && c.T !== 50) bad++; }
    ok(bad === 0 && set(M.genCond, 3, g => g.T).length === 3, 'conductors: L1 conductor/insulator; L3 colder (same), feels and burns (metal), at three temperatures'); }
  { let bad = 0; for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) { const it = M.genSpec(0, lv), s = M.SPEC[it.s], loSide = it.loLeft ? 'A' : 'B'; if ((it.a === loSide) === !!s.hiAns) bad++; if (lv < 3 && s.hiAns) bad++; }
    ok(bad === 0 && M.SPEC_AT[3].some(k => M.SPEC[k].hiAns), 'heats faster: answer is the slow (water) side exactly when the question asks for it; L1–2 never'); }
  { let bad = 0; for (const lv of [1, 3]) for (let i = 0; i < 300; i++) { const it = M.genIns(0, lv), x = M.INS[it.k]; if (lv === 1 && (x.x3 || x.bare)) bad++; if (lv === 3 && !(x.x3 || x.bare || it.k === 0)) bad++;
      if (it.form === 'rate' && it.a !== (x.bare ? 'faster' : 'slower')) bad++; }
    ok(bad === 0, 'insulation: L1 no removed insulation; L3 new and removed items, answers follow the rule'); }
};
</script>
