<script>
window.EXTRA = ok => {
  const M = MODEL;
  let bad = 0; for (let i = 0; i < 200; i++) { const it = M.genDir(), r = M.corr(it.pts).r; if ((it.ans === 'pos' && r <= .6) || (it.ans === 'neg' && r >= -.6) || (it.ans === 'none' && Math.abs(r) >= .2)) bad++; }
  ok(bad === 0, 'direction: every cloud has a clear r (200)');
  bad = 0; for (let i = 0; i < 200; i++) { const it = M.genStrength(), r = Math.abs(M.corr(it.pts).r); if ((it.ans === 'strong' && r <= .92) || (it.ans === 'weak' && (r < .3 || r > .62))) bad++; }
  ok(bad === 0, 'strength: strong above 0.92, weak between 0.3 and 0.62 (200)');
  bad = 0; for (let i = 0; i < 200; i++) { const it = M.genFit(), best = it.lines[+it.ans], e0 = M.sse(it.pts, best.m, best.b), ab = it.pts.filter(([x, y]) => y > best.m * x + best.b).length; if (best.kind !== 'best' || Math.abs(2 * ab - it.pts.length) > 2 || it.lines.some((L, j) => j !== +it.ans && M.sse(it.pts, L.m, L.b) < e0 * 1.6)) bad++; }
  ok(bad === 0, 'best fit: the right line is least squares and clearly better (200)');
  const f = M.genFit(); const wrong = String((+f.ans + 1) % 3);
  ok(M.checkFit(f, { v: wrong }).cue.length > 0, 'best fit: a wrong line gets a cue for its kind');
  bad = 0; for (let i = 0; i < 200; i++) { const it = M.genRange(); if ((it.x >= it.lo && it.x <= it.hi) !== (it.ans === 'inter')) bad++; }
  ok(bad === 0, 'inside or outside: every x classified right (200)');
  const v = M.genVars(); ok(M.checkVars(v, { v: v.ans === 'uni' ? 'bi' : 'uni' }).cue.length > 0, 'variables: wrong pick gets a cue');
  // Levels 1 and 3: independent checks of every new form (300 each)
  const N = 300, near = (a, b) => Math.abs(a - b) < 1e-9;
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genVars(0, 1); if (it.idCol || it.cols.length !== (it.ans === 'bi' ? 2 : 1)) bad++; }
  ok(bad === 0, 'L1 variables: plain tables, no label column');
  bad = 0; let forms = new Set(); for (let i = 0; i < N; i++) { const it = M.genVars(0, 3); forms.add(it.form); const meas = it.cols.length - 1; if (!it.idCol || (meas === 2) !== (it.ans === 'bi') || it.rows.some(r => r.length !== it.cols.length)) bad++; if (it.form[0] === 'j' && it.ans === 'uni' && !/Jersey/.test(M.checkVars(it, { v: 'bi' }).cue)) bad++; }
  ok(bad === 0 && forms.size === 4, 'L3 variables: a label column plus 1 or 2 measured, all four forms');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genDir(0, 1), r = M.corr(it.pts).r; if ((it.ans === 'pos' && r <= .85) || (it.ans === 'neg' && r >= -.85) || (it.ans === 'none' && Math.abs(r) >= .15)) bad++; }
  ok(bad === 0, 'L1 direction: strong trends or a clear cloud');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genDir(0, 3), r = M.corr(it.pts).r; if (it.ans === 'none') { if (Math.abs(r) >= .2) bad++; continue; }
    const o = it.pts[it.pts.length - 1], rest = M.corr(it.pts.slice(0, -1)), s = it.ans === 'pos' ? 1 : -1;
    if (s * r < .3 || s * r > .65 || o[1] - (rest.m * o[0] + rest.b) > 0 === (s > 0) || Math.abs(o[1] - (rest.m * o[0] + rest.b)) < 25) bad++; }
  ok(bad === 0, 'L3 direction: a weak trend, and the outlier sits far against it');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genStrength(0, 1), r = Math.abs(M.corr(it.pts).r); if ((it.ans === 'strong' && r <= .95) || (it.ans === 'weak' && (r <= .25 || r >= .5))) bad++; }
  ok(bad === 0, 'L1 strength: very strong or very weak');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genStrength(0, 3), r = M.corr(it.pts).r, [st, d] = it.ans.split('.'); if ((d === 'pos') !== (r > 0) || (st === 'strong' ? Math.abs(r) <= .9 : Math.abs(r) < .3 || Math.abs(r) > .62)) bad++;
    const wrongDir = st + '.' + (d === 'pos' ? 'neg' : 'pos'); if (!/Right strength/.test(M.checkStrength(it, { v: wrongDir }).cue)) bad++; }
  ok(bad === 0, 'L3 strength: strength and direction both match r; a direction slip gets its own cue');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genFit(0, 1), best = it.lines[+it.ans], e0 = M.sse(it.pts, best.m, best.b); if (it.lines.length !== 2 || best.kind !== 'best' || it.lines.some((L, j) => j !== +it.ans && M.sse(it.pts, L.m, L.b) < e0 * 3)) bad++; }
  ok(bad === 0, 'L1 best fit: two lines, the other is clearly worse');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genFit(0, 3), best = it.lines[+it.ans], e0 = M.sse(it.pts, best.m, best.b), sh = it.lines.find(L => L.kind === 'high' || L.kind === 'low');
    const ab = it.pts.filter(([x, y]) => y > best.m * x + best.b).length;
    const side = sh && it.pts.filter(([x, y]) => sh.kind === 'high' ? y < sh.m * x + sh.b : y > sh.m * x + sh.b).length;
    if (it.lines.length !== 3 || best.kind !== 'best' || !sh || !near(sh.m, best.m) || side < it.pts.length * .75 || Math.abs(2 * ab - it.pts.length) > 2 || it.lines.some((L, j) => j !== +it.ans && M.sse(it.pts, L.m, L.b) <= e0 * 1.3)) bad++;
    if (!/too (high|low)/.test(M.checkFit(it, { v: String(it.lines.indexOf(sh)) }).cue)) bad++; }
  ok(bad === 0, 'L3 best fit: a shifted line (right slope, 3/4 of points on one side) and one more, all worse');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genPredict(0, 1); if (Math.abs(it.v - Math.round(it.v / 10) * 10) > 1.5 || it.v < 5 || it.v > 95) bad++; }
  ok(bad === 0, 'L1 predict: the reading lands near a grid line');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genPredict(0, 3), v = it.m * it.x + it.b;
    if (!near(v, it.v) || Math.abs(v * 10 - Math.round(v * 10)) > 1e-6 || v < 5 || v > 95 || Math.abs(it.b) < 2 || [1, 10].some(x => it.m * x + it.b < 5 || it.m * x + it.b > 95)) bad++;
    const ans = Math.round(it.v * 10) / 10;
    if (!M.checkPredict(it, { v: Q.parse(String(ans)) }).ok || M.checkPredict(it, { v: Q.parse(String(it.m * it.x)) }).code !== 'noB' || M.checkPredict(it, { v: Q.parse(String(it.m * it.x - it.b)) }).code !== 'signB') bad++; }
  ok(bad === 0, 'L3 predict: exact y = mx + b by hand (one decimal at most), and the two named slips are caught');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genRange(0, 1), w = it.hi - it.lo; if ((it.x >= it.lo && it.x <= it.hi) !== (it.ans === 'inter') || (it.ans === 'inter' ? Math.min(it.x - it.lo, it.hi - it.x) < .25 * w : Math.min(Math.abs(it.x - it.lo), Math.abs(it.x - it.hi)) < 1.4)) bad++; }
  ok(bad === 0, 'L1 inside or outside: clearly inside, or 1.5 or more past an end');
  bad = 0; forms = new Set(); for (let i = 0; i < N; i++) { const it = M.genRange(0, 3); forms.add(it.form + it.ans); const d = Math.min(Math.abs(it.x - it.lo), Math.abs(it.x - it.hi));
    if ((it.x >= it.lo && it.x <= it.hi) !== (it.ans === 'inter') || d > .61 || (it.form === 'at' && d > 1e-9)) bad++; }
  ok(bad === 0 && forms.size === 3, 'L3 inside or outside: within 0.6 of an end, the end itself counts as inside');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 6, 'six tabs');
};
</script>
