<script>
window.EXTRA = ok => {
  const M = MODEL, q = Q.q;
  ok(M.LOAD.every(l => !/snow/i.test(l.t)), 'load: no snow items');
  ok(M.checkBeam({ form: 'squeezed', a: 'top' }, { v: 'bottom' }).code === 'top' && M.checkBeam({ form: 'rebar', a: 'bottom' }, { v: 'top' }).code === 'rebar', 'beam: top/rebar cues');
  let st = true; for (let i = 0; i < 500; i++) { const it = M.genStable(); const s = x => Math.atan2(x.b / 2, x.hc);
    if ((s(it.A) > s(it.B)) !== (it.a === 'A') || Math.abs(it.A.ang - it.B.ang) < 12 || it.A.H > 250 || it.B.b > 190) st = false; }
  ok(st, 'stable: 500 pairs, answer has the larger tipping angle, gap of 12°+');
  const r = M.shape(); ok(r.hc > 0 && r.hc < r.H, 'stable: CoG inside the block');
  ok(M.checkMA({ L: 200, E: 50, v: q(4) }, { v: q(1, 4) }).code === 'flip', 'MA: upside down named');
  ok(M.checkMA({ L: 200, E: 50, v: q(4) }, { v: q(150) }).code === 'sub', 'MA: subtracting named');
  ok(M.checkMA({ L: 20, E: 40, v: q(1, 2) }, { v: Q.parse('0.5') }).ok, 'MA: 0.5 accepted for 1/2');
  let lv = true; for (let i = 0; i < 300; i++) { const it = M.genLever(); if (String(it.cls) !== it.a) lv = false; } ok(lv, 'lever: answer is the class');
  let mc = true; for (let i = 0; i < 300; i++) { const it = M.genMach(); if (it.opts.length !== 4 || !it.opts.includes(it.a)) mc = false; } ok(mc, 'machines: 4 choices with the answer');
  ok(M.MACH_EX.wheel.some(e => e[0] === 'Screwdriver'), 'machines: screwdriver is a wheel and axle, as in the notes');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 8, 'eight tabs');
  /* levels */
  const N = 600, set = (gen, lv, f) => { const o = {}; for (let i = 0; i < N; i++) o[f(gen(0, lv))] = 1; return Object.keys(o); };
  ok(M.typeAt(1).length === 9 && M.typeAt(3).every(x => x.cue) && M.TYPE3.some(x => x.t === 'An igloo' && x.a === 'shell'), 'type: L1 nine clear; L3 each with a cue; igloo a shell as in the notes');
  ok(M.loadAt(1).length === 9 && M.LOAD3.every(x => x.cue && !/snow/i.test(x.t)), 'load: L1 nine clear; L3 each with a cue, still no snow');
  ok(set(M.genForce, 1, g => g.form).join() === 'example' && set(M.genForce, 3, g => g.form).length === 2 && M.checkForce({ a: 'tens', cue: 'X' }, { v: 'comp' }).cue === 'X', 'forces: L1 examples only; L3 examples and arrows, own cues');
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genBeam(0, 1), c = M.genBeam(0, 3); if (Math.abs(a.off) > 15 || !/squeezed|stretched/.test(a.form)) bad++; if (c.a !== ({ comp: 'top', shorter: 'top' }[c.form] || 'bottom')) bad++; }
    ok(bad === 0 && set(M.genBeam, 3, g => g.form).length === 6, 'beam: L1 near the middle; L3 six forms, top for compression and shorter'); }
  { let bad = 0, n1 = 0; const s = x => Math.atan2(x.b / 2, x.hc); for (let i = 0; i < 400; i++) { const a = M.genStable(0, 1), c = M.genStable(0, 3), w = c.a === 'A' ? c.A : c.B, l = c.a === 'A' ? c.B : c.A;
      if (a.A.kind !== 'rect' || a.B.kind !== 'rect' || Math.abs(a.A.ang - a.B.ang) < 20) n1++; if ((s(c.A) > s(c.B)) !== (c.a === 'A') || Math.abs(c.A.ang - c.B.ang) < 8 || !(w.H > l.H + 20 || w.b < l.b - 15)) bad++; }
    ok(n1 === 0 && bad === 0, 'stable: L1 plain blocks 20°+ apart; L3 the stable one is taller or narrower-based, 8°+ apart'); }
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genLever(0, 1); if (a.form !== 'diagram' || a.flip || a.d !== 1) bad++; const c = M.genLever(0, 3); if (String(c.cls) !== c.a) bad++; }
    ok(bad === 0 && M.LEVER_EX3.some(e => e[0] === 'Wheelbarrow' && e[2] === 2), 'lever: L1 plain diagrams; L3 answer is the class; wheelbarrow 2nd'); }
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genMA(0, 1), c = M.genMA(0, 3); if (!Number.isInteger(a.L / a.E) || a.L / a.E > 5 || a.L / a.E < 2) bad++; if (!Q.eq(c.v, q(c.L, c.E))) bad++; }
    ok(bad === 0 && set(M.genMA, 3, g => Number.isInteger(g.L / g.E) ? 'w' : g.L < g.E ? 's' : 'h').length === 3, 'MA: L1 whole 2–5; L3 v = load ÷ effort, with below-1 and halves'); }
  ok(M.checkMA({ L: 250, E: 100, v: q(5, 2) }, { v: Q.parse('2.5') }).ok && M.checkMA({ L: 20, E: 100, v: q(1, 5) }, { v: q(5) }).code === 'flip', 'MA L3: 2.5 accepted; upside down named');
  { let bad = 0; for (let i = 0; i < N; i++) { const c = M.genMach(0, 3); if (c.opts.length !== 4 || !c.opts.includes(c.a) || !c.opts.includes(c.near) || c.a === c.near) bad++; const a = M.genMach(0, 1); if (!M.MACH1[a.a].includes(a.t)) bad++; }
    ok(bad === 0, 'machines: L1 plain examples; L3 four choices with the answer and its lookalike'); }
};
</script>
