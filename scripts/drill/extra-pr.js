<script>
window.EXTRA = ok => {
  const M = MODEL, q = Q.q;
  const b = { type: 'bag', counts: { red: 3, blue: 5, green: 0 }, ask: 'red', n: 8, v: q(3, 8) };
  ok(M.checkProb(b, { v: q(3, 5) }).code === 'part', 'probability: part to part named');
  ok(M.checkProb(b, { v: q(5, 8) }).code === 'not', 'probability: the complement named');
  ok(M.checkNot({ form: 'dec', p: q(35, 100), v: q(65, 100) }, { v: Q.parse('0.35') }).code === 'same', 'not: same as P(A) named');
  ok(M.checkNot({ form: 'dec', p: q(35, 100), v: q(65, 100) }, { v: Q.parse('0.65') }).ok, 'not: 0.65 accepted');
  ok(M.checkExp({ p: q(1, 4), n: 80, v: 20, hits: 23 }, { v: q(60) }).code === 'rest', 'expected: counted the rest named');
  ok(M.checkExp({ p: q(1, 3), n: 40, v: 40 / 3, hits: 15 }, { v: q(13) }).ok, 'expected: 13 accepted for 13.3');
  ok(M.checkOut({ a: { n: 2 }, b: { n: 6 }, v: 12 }, { v: q(8) }).code === 'add', 'outcomes: added named');
  ok(M.checkAnd({ e1: { fav: ['H'] }, e2: { fav: ['6'] }, a: { n: 2 }, b: { n: 6 }, p1: q(1, 2), p2: q(1, 6), v: q(1, 12) }, { v: q(2, 3) }).code === 'add', 'and: added named');
  const nr = { red: 3, blue: 4, n: 7, ask: 'RR', f1: 3, f2: 2, v: q(6, 42) };
  ok(M.checkNoRep(nr, { v: q(9, 49) }).code === 'rep', 'no replacement: put back named');
  ok(M.checkNoRep(nr, { v: q(6, 49) }).code === 'total', 'no replacement: total not reduced named');
  ok(M.checkNext({ kind: 'coin', k: 5, ans: 'same' }, { v: 'lower' }).cue.indexOf('memory') >= 0, 'next one: gambler’s fallacy named');
  ok(M.checkNext({ kind: 'bagout', red: 5, blue: 4, k: 2, ans: 'lower' }, { v: 'same' }).code === 'pick', 'next one: kept out changes the bag');
  // Levels 1 and 3: independent checks of every new form (300 each), worked from the item's own numbers
  const N = 300, E = (a, b) => Math.abs(Q.val(a) - b) < 1e-9; let bad = 0, forms;
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genProb(0, 1); if (it.type === 'bag' ? it.counts.green || !E(it.v, it.counts[it.ask] / it.n) : !E(it.v, it.fav.length / 6) || !['a 6', 'even', 'odd'].includes(it.ev)) bad++; }
  ok(bad === 0, 'L1 probability: two colours or a plain die event');
  bad = 0; forms = new Set(); for (let i = 0; i < N; i++) { const it = M.genProb(0, 3); forms.add(it.type);
    if (it.type === 'or') { const f = it.counts[it.pair[0]] + it.counts[it.pair[1]], n = it.counts.red + it.counts.blue + it.counts.green; if (!E(it.v, f / n) || M.checkProb(it, { v: q(it.counts[it.pair[0]], n) }).code !== 'one') bad++; }
    else { if (!E(it.v, it.hits / it.trials) || Q.eq(it.v, it.th) || M.checkProb(it, { v: it.th }).code !== 'theory') bad++; } }
  ok(bad === 0 && forms.size === 2, 'L3 probability: or-events and experimental results (never equal to the theory); slips named');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genNot(0, 1); if (!E(Q.add(it.p, it.v), 1) || (it.form === 'dec' ? it.p.d > 10 : it.p.d > 6)) bad++; }
  ok(bad === 0, 'L1 not: tenths or small denominators');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genNot(0, 3); if (!E(Q.add(Q.add(it.p, it.p2), it.v), 1) || Q.val(it.v) <= 0 || M.checkNot(it, { v: Q.sub(1, it.p) }).code !== 'one') bad++; }
  ok(bad === 0, 'L3 not: the three add to 1, the third is positive; one-off-1 slip named');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genExp(0, 1); if (!Number.isInteger(it.v) || !E(q(it.v), it.n * Q.val(it.p))) bad++; }
  ok(bad === 0, 'L1 expected: whole answers');
  bad = 0; forms = new Set(); for (let i = 0; i < N; i++) { const it = M.genExp(0, 3); forms.add(it.form);
    if (it.form === 'trials') { if (!Number.isInteger(it.n) || Math.abs(it.n * Q.val(it.p) - it.k) > 1e-9 || !M.checkExp(it, { v: q(it.n) }).ok || M.checkExp(it, { v: Q.parse(String(it.k * Q.val(it.p))) || q(0) }).code !== 'mul') bad++; }
    else if (Math.abs(it.v - Math.round(it.v)) > 1e-6 || !M.checkExp(it, { v: q(Math.round(it.v)) }).ok) bad++; }
  ok(bad === 0 && forms.size === 2, 'L3 expected: trials = expected ÷ P is whole; decimal P gives a whole count');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genOut(0, 1); if (it.a.n > 4 || it.b.n > 4 || it.v !== it.a.n * it.b.n) bad++; }
  ok(bad === 0, 'L1 outcomes: small experiments');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genOut(0, 3); if (!it.c || it.v !== it.a.n * it.b.n * it.c.n || M.checkOut(it, { v: q(it.a.n * it.b.n) }).code !== 'two' && it.a.n * it.b.n !== it.a.n + it.b.n + it.c.n) bad++; }
  ok(bad === 0, 'L3 outcomes: three experiments multiplied; two of three named');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genAnd(0, 1); if (it.e1.fav.length !== 1 || it.e2.fav.length !== 1 || !Q.eq(it.v, Q.mul(it.p1, it.p2))) bad++; }
  ok(bad === 0, 'L1 and: one favourable outcome each');
  bad = 0; forms = new Set(); for (let i = 0; i < N; i++) { const it = M.genAnd(0, 3); forms.add(it.form);
    if (!Q.eq(it.v, Q.mul(it.p1, it.p2))) bad++;
    if (it.form === 'bagrep') { const n = it.red + it.blue, f2s = it.ask[0] === it.ask[1] ? it.f2 - 1 : it.f2; if (!E(it.p1, it.f1 / n) || !E(it.p2, it.f2 / n)) bad++; if (it.ask[0] === it.ask[1] && M.checkAnd(it, { v: q(it.f1 * f2s, n * (n - 1)) }).code !== 'shrink') bad++; }
    else if (!M.checkAnd(it, { v: Q.parse(String(Math.round(Q.val(it.v) * 100) / 100)) }).ok) bad++; }
  ok(bad === 0 && forms.size === 2, 'L3 and: decimals (typed as a decimal) and put-back draws; shrinking named');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genNoRep(0, 1); if (it.red > 4 || it.blue > 4 || it.ask[0] !== it.ask[1]) bad++; }
  ok(bad === 0, 'L1 no replacement: small bags, two of one colour');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genNoRep(0, 3), c = Object.assign({}, it.counts); let num = 1, den = 1, n = it.n;
    for (const k of it.ask) { num *= c[k]; den *= n; c[k]--; n--; }
    if (it.ask.length !== 3 || !Q.eq(it.v, q(num, den)) || num === 0 || M.checkNoRep(it, { v: q([...it.ask].reduce((a, k) => a * it.counts[k], 1), it.n ** 3) }).code !== 'rep') bad++; }
  ok(bad === 0, 'L3 no replacement: three draws worked out independently; put back named');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genNext(0, 1); if (!['coin', 'die', 'bagout', 'bagback'].includes(it.kind)) bad++; }
  ok(bad === 0, 'L1 next one: no memory or a plain bag');
  bad = 0; for (let i = 0; i < N; i++) { const it = M.genNext(0, 3); let want;
    if (it.kind === 'coin') want = 1 / 2; else if (it.kind === 'die') want = 1 / 6; else if (it.kind === 'spin') want = 1 / it.sec;
    else { const n0 = it.red + it.blue; want = it.kind === 'bagback' ? it.red / n0 : it.kind === 'bagout' ? (it.red - it.k) / (n0 - it.k) : it.red / (n0 - it.k); }
    if (it.form !== 'val' || it.kind.startsWith('card') || !E(it.v, want) || !M.checkNext(it, { v: it.v }).ok) bad++;
    if (it.kind === 'bagout' && M.checkNext(it, { v: q(it.red, it.red + it.blue - it.k) }).code !== 'keepred') bad++; }
  ok(bad === 0, 'L3 next one: the typed chance matches a fresh count; reds kept in named');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 7, 'seven tabs');
};
</script>
