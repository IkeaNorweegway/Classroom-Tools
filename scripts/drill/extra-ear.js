<script>
window.EXTRA = ok => {
  const M = MODEL;
  let old = true; for (let i = 0; i < 400; i++) { const it = M.genOld();
    const want = it.form === 'oldest' ? it.letters[it.n - 1] : it.form === 'youngest' ? it.letters[0] : (it.spots[0] > it.spots[1] ? it.fos[0][0] : it.fos[1][0]);
    if (want !== it.a || it.spots[0] === it.spots[1] || new Set(it.letters).size !== it.n) old = false; }
  ok(old, 'oldest: 400 items follow superposition (bottom = oldest), fossils in different layers');
  ok(M.checkOld({ form: 'oldest', a: 'C' }, { v: 'A' }).cue === 'Lower layers are older', 'oldest: top-is-oldest cue');
  ok(S.sortCheck({ a: 'ign', t: 'Rock melts, then cools' }, { v: 'met' }, M.ROCK_CUE).cue.indexOf('igneous') >= 0, 'rock: melting called metamorphic gets the igneous cue');
  ok(M.checkCrys({ slow: true, a: 'slow' }, { v: 'fast' }).code === 'slow', 'crystals: backwards named');
  ok(M.checkQuake({ a: 'epi' }, { v: 'focus' }).cue.indexOf('Surface') >= 0, 'earthquake: epicenter cue');
  let fact = true; M.BOUND.forEach(b => M.BOUND_FACT[b].forEach(f => M.BOUND.forEach(o => { if (o !== b && M.BOUND_FACT[o].includes(f)) fact = false; })));
  ok(fact, 'boundaries: no fact listed under two types');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 8, 'eight tabs');
  /* levels */
  const N = 600, set = (gen, lv, f) => { const o = {}; for (let i = 0; i < N; i++) o[f(gen(0, lv))] = 1; return Object.keys(o); };
  const uniq = F => { const all = []; Object.keys(F).forEach(k => F[k].forEach(f => all.push(f))); return new Set(all).size === all.length; };
  ok(set(M.genLayer, 1, g => g.form).join() === 'pic' && set(M.genLayer, 3, g => g.form).join() === 'fact' && uniq(M.LAYER_FACT3), 'layers: L1 picture; L3 new facts, none under two layers');
  ok(M.rockAt(1).length === 6 && M.ROCK3.every(x => x.cue) && M.ROCK3.some(x => /^Marble melts/.test(x.t) && x.a === 'ign'), 'rock: L1 six plain; L3 cued, melted marble is igneous');
  ok(set(M.genCrys, 1, g => g.form).join() === 'pic' && set(M.genCrys, 3, g => g.form).length === 2 && M.checkCrys({ form: 'term', slow: true, a: 'slow' }, { v: 'fast' }).code === 'term', 'crystals: L1 picture; L3 terms and settings, slip named');
  { const all = b => M.BOUND_FACT[b].concat(M.BOUND_FACT3[b]); let ok3 = true; M.BOUND.forEach(b => all(b).forEach(f => M.BOUND.forEach(o => { if (o !== b && all(o).includes(f)) ok3 = false; })));
    ok(ok3 && set(M.genBound, 1, g => g.form).join() === 'arrows' && set(M.genBound, 3, g => g.form).join() === 'fact', 'boundaries: L1 arrows; L3 facts, none under two types across levels'); }
  ok(set(M.genQuake, 1, g => g.a).sort().join() === 'epi,focus' && set(M.genQuake, 3, g => g.form).join() === 'desc' && uniq(M.QUAKE_DESC), 'earthquake: L1 focus or epicenter; L3 descriptions, none shared');
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genVolc(0, 1); if (a.form !== 'shape' || (a.a === 'shield' ? a.w < 6 || a.h > 3 : a.w > 3 || a.h < 6)) bad++; const c = M.genVolc(0, 3); if (!M.VOLC_FACT3[c.a].includes(c.t)) bad++; }
    ok(bad === 0 && uniq(M.VOLC_FACT3), 'volcano: L1 typical shapes; L3 facts from its own list'); }
  ok(M.surfAt(1).length === 6 && M.SURF3.every(x => x.cue) && M.SURF3.filter(x => /glacier|ice sheet/i.test(x.t)).length >= 2, 'surface: L1 six plain; L3 cued, the glacier in two roles');
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genOld(0, 1); if (a.n > 4 || !/oldest|youngest/.test(a.form)) bad++;
      const c = M.genOld(0, 3), k = c.letters.indexOf(c.ref), ak = c.letters.indexOf(c.a);
      if (c.form === 'after' && ak !== k - 1) bad++; if (c.form === 'before' && ak !== k + 1) bad++;
      if (c.form === 'last') { const hi = c.spots.indexOf(Math.min(...c.spots)); if (c.fos[hi][0] !== c.a || new Set(c.spots).size !== 3) bad++; } }
    ok(bad === 0 && set(M.genOld, 3, g => g.form).length === 3, 'oldest: L1 3–4 layers; L3 after = the layer above, before = below, last = the highest fossil'); }
};
</script>
