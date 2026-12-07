<script>
window.EXTRA = ok => {
  const M = MODEL;
  let clash = true, four = true;
  for (let i = 0; i < 400; i++) { const it = M.genFlower(); if (it.opts.length !== 4 || !it.opts.includes(it.a)) four = false; (M.CLASH[it.a] || []).forEach(c => { if (it.opts.includes(c)) clash = false; }); }
  ok(four && clash, 'flower: 4 choices with the answer, never a part with its whole');
  let ph = true, soil = 0; for (let i = 0; i < 400; i++) { const it = M.genPhoto(); if (it.opts.length !== 4 || !it.opts.includes(it.a)) ph = false; if (it.opts.includes('soil')) soil++; }
  ok(ph && soil > 150, 'photosynthesis: 4 choices with the answer; soil offered often (' + soil + '/400)');
  ok(M.checkPhoto({ a: 'water' }, { v: 'soil' }).code === 'soil', 'photosynthesis: soil named');
  ok(M.checkTube({ form: 'tube', tube: 'phloem', a: 'sugar' }, { v: 'soil' }).code === 'soil-food', 'tubes: food from the soil named');
  ok(M.checkTube({ form: 'cargo', a: 'xylem' }, { v: 'phloem' }).code === 'xylem', 'tubes: xylem cue');
  ok(M.checkJob({ t: "Makes the plant's food", a: 'leaf' }, { v: 'root' }).code === 'root-food', 'jobs: roots taking in food named');
  ok(M.checkKind({ a: 'plant', onion: true }, { v: 'animal' }).cue.indexOf('still plant') >= 0, 'plant/animal: onion cell cue');
  let cells = true; for (let i = 0; i < 200; i++) { const it = M.genCell(); if (it.opts.length !== 4 || !it.opts.includes(it.a)) cells = false; }
  ok(cells, 'cell parts: 4 choices with the answer');
  /* levels */
  const N = 500, set = (gen, lv, f) => { const o = {}; for (let i = 0; i < N; i++) o[f(gen(0, lv))] = 1; return Object.keys(o).sort(); };
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genCell(0, 1), c = M.genCell(0, 3); if (a.opts.length !== 3 || !a.opts.includes(a.a) || c.opts.length !== 5 || !c.job) bad++; } ok(bad === 0, 'cell parts: L1 three choices; L3 the job given and all five offered'); }
  ok(set(M.genKind, 1, g => g.a + (g.onion ? '-onion' : '')).join() === 'animal,plant' && set(M.genKind, 3, g => g.a + (g.onion ? '-onion' : '')).join() === 'animal,plant-onion', 'plant/animal: L1 plant cells show chloroplasts, L3 they never do');
  ok(M.JOBS3.find(j => j.t.indexOf('Potato') === 0).a === 'stem' && M.JOBS3.find(j => j.t.indexOf('Broccoli') === 0).a === 'flower' && M.JOBS3.every(j => j.cue), 'jobs L3: potato is a stem (as the notes say), broccoli is flower buds, every card has a cue');
  ok(set(M.genJob, 1, g => g.t).length === 4, 'jobs L1: four clear jobs');
  ok(set(M.genTube, 1, g => g.form).join() === 'tube' && set(M.genTube, 3, g => g.form).join() === 'cargo' && M.CARGO3.every(c => c.cue && !/maple/i.test(c.t)) && M.genTube(0, 3).bare, 'xylem/phloem: L1 tube to cargo; L3 harder cargo with cues');
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genPhoto(0, 1), c = M.genPhoto(0, 3); if (a.opts.includes('soil') || !a.opts.includes(a.a) || !c.clue || !c.opts.includes(c.a) || c.opts.length !== 4 || (['light', 'water', 'co2'].includes(c.a) && !c.opts.includes('soil'))) bad++; if (M.CLUES[c.a].indexOf(c.clue) < 0) bad++; } ok(bad === 0, 'photosynthesis: L1 no soil offered; L3 a clue, four choices, soil offered on the input side'); }
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genFlower(0, 1), c = M.genFlower(0, 3); if (['anther', 'stigma', 'ovary'].includes(a.a) || a.opts.length !== 4 || !c.job || (M.CLASH[c.a] || []).some(x => c.opts.includes(x))) bad++; } ok(bad === 0, 'flower: L1 the four big parts; L3 by its job, a part and its whole never both offered'); }
  ok(M.reproAt(3).find(r => /seed potato/.test(r.t)).a === 'asex' && M.reproAt(3).every(r => r.cue) && !M.reproAt(3).some(r => /dandelion|self/i.test(r.t)), 'sexual? L3: a seed potato is asexual; no dandelions or self-pollination (the notes define sexual as two parents)');
  ok(M.biotechAt(3).filter(b => /Scientists|lab/i.test(b.t) && b.a === 'breed').length >= 2 && M.biotechAt(3).every(b => b.cue), 'biotech L3: scientists and labs that only breed; every card has a cue');
  ok(M.checkJob({ t: 'Potato: the part we eat', a: 'stem', cue: 'A potato is a stem tuber, not a root' }, { v: 'root' }).cue.indexOf('stem tuber') >= 0, 'jobs L3: potato as a root named');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 8, 'eight tabs');
};
</script>
