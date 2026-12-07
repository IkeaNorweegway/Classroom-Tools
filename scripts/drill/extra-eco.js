<script>
window.EXTRA = ok => {
  const M = MODEL, q = Q.q;
  ok(S.sortCheck({ a: 'abio' }, { v: 'bio' }, M.BIOTIC_CUES).cue === M.BIOTIC_CUES.abio, 'biotic: abiotic item gets the abiotic cue');
  ok(M.BIOTIC.find(b => b.t === 'Soil').a === 'abio', 'biotic: soil is abiotic, as in the notes');
  ok(M.checkLevel({ c: 0, k: 2, a: 'sec' }, { v: 'ter' }).code === 'counted-producer', 'level: producer counted as a consumer named');
  ok(M.checkLevel({ c: 0, k: 0, a: 'prod' }, { v: 'pri' }).code === 'prod', 'level: producer called a consumer named');
  ok(M.checkArrow({ a: 'r' }, { v: 'l' }).cue === 'Arrow points to the eater', 'arrow: wrong way named');
  ok(M.checkWeb({ a: 'down' }, { v: 'up' }).code === 'lost-food' && M.checkWeb({ a: 'up' }, { v: 'down' }).code === 'lost-predator', 'web: food and predator cues');
  let webOK = true; for (let i = 0; i < 300; i++) { const it = M.genWeb(0, 2); const e = M.WEB.edges.some(([f, x]) => it.a === 'down' ? f === it.gone && x === it.who : x === it.gone && f === it.who); if (!e) webOK = false; }
  ok(webOK, 'web: every question is a direct link with the right direction');
  ok(M.checkEnergy({ g: 0, a: 1, given: 10000, v: 1000 }, { v: q(100000) }).code === 'up-times', 'energy: ×10 going up named');
  ok(M.checkEnergy({ g: 1, a: 0, given: 1000, v: 10000 }, { v: q(100) }).code === 'down-div', 'energy: ÷10 going down named');
  ok(M.checkEnergy({ g: 0, a: 1, given: 10000, v: 1000 }, { v: q(9000) }).code === 'ninety', 'energy: 90% passed on named');
  ok(M.checkEnergy({ g: 0, a: 2, given: 10000, v: 100 }, { v: q(1000) }).code === 'one-step', 'energy: one ÷10 for two levels named');
  ok(Q.eq(Q.parse('10,000'), q(10000)), 'energy: 10,000 with a comma is read as a number');
  let bioOK = true; for (let i = 0; i < 400; i++) { const it = M.genBio(0, 2); const nA = new Set(it.A).size, nB = new Set(it.B).size, rich = it.a === 'A' ? it.A : it.B, poor = it.a === 'A' ? it.B : it.A; if (nA !== it.nA || nB !== it.nB || (it.a === 'A') !== (nA > nB) || Math.abs(nA - nB) < 2 || poor.length <= rich.length || poor.length > 16 || rich.length > 16) bioOK = false; }
  ok(bioOK, 'biodiversity: richer plot has fewer living things, kinds differ by 2+, at most 16 icons');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 8, 'eight tabs');
  /* levels */
  const N = 600, set = (gen, lv, f) => { const o = {}; for (let i = 0; i < N; i++) o[f(gen(0, lv))] = 1; return Object.keys(o); };
  ok(M.bioticAt(1).length === 10 && M.bioticAt(3).every(b => b.cue && M.BIOTIC.every(x => x.t !== b.t || x.a === b.a)), 'biotic: L1 ten clear cards; L3 lookalikes each with a cue, none contradicting Level 2');
  ok(M.roleAt(3).filter(b => b.a === 'prod').some(b => b.t === 'Sundew') && M.roleAt(3).every(b => b.cue), 'role L3: sundew is a producer, every card has its cue');
  ok(M.changeAt(3).every(b => b.cue && b.why) && M.changeAt(1).length === 6, 'change: L1 six clear cases, L3 each with a cause and a cue');
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genLevel(0, 1), c = M.genLevel(0, 3); if (M.CHAINS[a.c].length !== 3 || a.rev || M.CHAINS[c.c].length !== 4) bad++; } ok(bad === 0 && set(M.genLevel, 3, g => g.rev).length === 2, 'level: L1 3-link chains, L3 4-link chains, some drawn right to left'); }
  { let bad = 0; for (let i = 0; i < N; i++) { const g = M.genArrow(0, 3); if (g.k === 0 && g.verb === 'hunts') bad++; if (M.genArrow(0, 1).verb !== 'eats' || !M.genArrow(0, 1).tags) bad++; } ok(bad === 0 && set(M.genArrow, 3, g => g.verb).length === 4, 'arrow: L1 "eats" with tags; L3 four other ways to say it, "hunts" only for animal food'); }
  ok(M.checkArrow({ a: 'r', eaterFirst: false }, { v: 'l' }).code === 'passive', 'arrow L3: "is eaten by" read backwards named');
  { let bad = 0; for (let i = 0; i < N; i++) { const g = M.genWeb(0, 3); if (g.form !== 'two') continue; const E = M.WEB.edges, has = (a, b) => E.some(([f, e]) => (f === a && e === b) || (f === b && e === a)); if (!has(g.gone, g.mid) || !has(g.mid, g.who) || has(g.gone, g.who) || g.a !== 'down') bad++; } ok(bad === 0 && set(M.genWeb, 3, g => g.form || 'one').length === 2 && M.genWeb(0, 1).lit, 'web: L1 the link is lit; L3 two-link chains, never also a direct link, always down'); }
  { let bad = 0; for (let i = 0; i < N; i++) { const a = M.genEnergy(0, 1), c = M.genEnergy(0, 3); if (a.a - a.g !== 1 || a.g !== 0 || Math.abs(c.a - c.g) < 2 || !Number.isInteger(c.v) || c.v < 1) bad++; } ok(bad === 0, 'energy: L1 one step up; L3 two or three steps, whole numbers'); }
  ok(M.checkEnergy({ g: 0, a: 3, given: 100000, v: 100 }, { v: q(1000) }).code === 'one-step', 'energy L3: two ÷ 10 for three levels named');
  { let bad = 0; for (const lv of [1, 3]) for (let i = 0; i < 400; i++) { const it = M.genBio(0, lv), nA = new Set(it.A).size, nB = new Set(it.B).size, rich = it.a === 'A' ? it.A : it.B, poor = it.a === 'A' ? it.B : it.A; if (nA !== it.nA || nB !== it.nB || (it.a === 'A') !== (nA > nB) || rich.length > 16 || poor.length > 16) bad++; if (lv === 1 && poor.length > rich.length) bad++; if (lv === 3 && (Math.abs(nA - nB) !== 1 || poor.length <= rich.length)) bad++; } ok(bad === 0, 'biodiversity: L1 no trap; L3 kinds differ by 1 and the poorer plot has more living things'); }

};
</script>
