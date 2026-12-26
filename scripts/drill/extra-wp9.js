<script>
// Screenshots: #gen=<story type> forces one story type; a wrong try uses the item's first named mistake.
(() => {
  const g = new URLSearchParams(location.hash.slice(1)).get('gen');
  if (g) { const all = []; for (const t in MODEL.TOPICS) for (const l in MODEL.TOPICS[t]) all.push(...MODEL.TOPICS[t][l]); const f = all.find(x => x.name === g); if (f) MODEL.gen = () => f(); }
  // Part C: #gen=<scenario>&part=<n> (0 = a) forces one part of one scenario on its tab.
  const pn = +(new URLSearchParams(location.hash.slice(1)).get('part') || 0);
  for (const tp in WPC.SCEN) { const f = WPC.SCEN[tp].find(x => x.name === g); if (f) { const t = window.DRILL.PAGE.tabs.find(x => x.id === 'pc'); t.gen = () => WPC.build(tp, f)[pn]; } }
  window.WRONG = (t, it) => it.wrong ? it.wrong : it.opts ? null : !it.errs || !it.errs.length ? null : it.poly ? MODEL.resp(it, it.errs[0].v) : { v: String(Math.round(it.errs[0].v * 1e6) / 1e6) };
})();
</script>
<script>
// Word problems: every story type, 300 items each.
window.EXTRA = ok => {
  const M = MODEL, words = s => String(s).replace(/<[^>]*>/g, '').trim().split(/\s+/).length;
  const text = s => String(s).replace(/<[^>]*>/g, ''), R2 = x => Math.round(x * 100) / 100;
  for (const tp in M.TOPICS) for (const lv in M.TOPICS[tp]) M.TOPICS[tp][lv].forEach(g => {
    const bad = []; let it;
    for (let i = 0; i < 300 && bad.length < 3; i++) {
      try { it = g(); } catch (e) { bad.push('gen ' + e.message); continue; }
      const fail = m => bad.push(m + ' ' + JSON.stringify(it).slice(0, 160));
      if (it.poly ? ![0, 1, 2].every(e => isFinite(it.poly[e] || 0)) : !isFinite(it.v)) fail('answer not a number');
      if (it.lvl !== +lv) fail('level');
      if (!M.check(it, it.poly ? M.resp(it, it.poly) : { v: Q.parse(it.ans) }).ok) fail('Show me answer fails');
      if (it.poly && it.deg === 1 && it.poly[2]) fail('x² answer with no x² box');
      if (it.steps.length < +lv) fail('fewer steps than its level');
      if (text(it.story).length > 175) fail('story ' + text(it.story).length + ' chars');
      if (words(it.q) > 4) fail('label over 4 words');
      if (!/\?$/.test(it.ask || '')) fail('no written question');
      if (text(it.ask).length > 80) fail('question ' + text(it.ask).length + ' chars');
      if (words(it.cue) > 6) fail('cue over 6 words');
      it.steps.forEach(s => { if (s.l.length > 19) fail('step label long: ' + s.l); if (s.m.length > 50) fail('step working long: ' + s.m); });
      it.errs.forEach((e, k) => {
        if (words(e.cue) > 6) fail('mistake cue over 6 words: ' + e.cue);
        if (!(e.s >= 0 && e.s < it.steps.length)) fail('mistake step out of range');
        const r = M.check(it, it.poly ? M.resp(it, e.v) : { v: Q.parse(String(Math.round(e.v * 1e6) / 1e6)) });
        if (r.ok) fail('mistake accepted: ' + e.cue);
        else if (r.code !== 'e' + k && !it.errs.slice(0, k).some(p => it.poly ? M.sameP(p.v, e.v) : Math.abs(p.v - e.v) < .06)) fail('mistake not named: ' + e.cue + ' got ' + r.code);
      });
    }
    ok(bad.length === 0, tp + ' L' + lv + ' ' + g.name + ': answers, mistakes and lengths ' + bad.join(' | ').slice(0, 300));
  });
  // A round ramps: items 1–3 one step, 4–7 two steps, 8–10 three.
  const lv = [...Array(10)].map((_, n) => M.gen('rn', n).lvl).join('');
  ok(lv === '1112222333', 'round ramps 1-1-1-2-2-2-2-3-3-3: ' + lv);
  ok(M.check(M.gen('rn', 0), { v: null }).code === 'other', 'empty answer is not accepted');
  // Probabilities: a fraction, a 2-place decimal or a percent is right; a number over 1 gets its own cue.
  let pi; do pi = M.gen('pr', 0); while (!pi.prob);
  ok(M.check(pi, { v: R2(pi.v * 100) + '%' }).ok, 'probability as a percent: ' + R2(pi.v * 100) + '%');
  ok(M.check(pi, { v: String(Math.round(pi.v * 100) / 100) }).ok, 'probability to 2 decimal places');
  ok(M.check(pi, { v: String(R2(pi.v * 100)) }).code === 'over1', 'a percent without % is flagged');
  ok(!M.check(pi, { v: '1/' + (Math.round(1 / pi.v) + 3) }).ok, 'a wrong fraction is not accepted');
  // Part C: every scenario, 200 builds. Answers pass, named mistakes are caught and named, lengths fit, options differ.
  const W = WPC;
  for (const tp in W.SCEN) W.SCEN[tp].forEach(f => {
    const bad = [];
    for (let i = 0; i < 200 && bad.length < 3; i++) {
      let its; try { its = W.build(tp, f); } catch (e) { bad.push('build ' + e.message); continue; }
      const fail = m => bad.push(m + ' ' + JSON.stringify(its[0].stem).slice(0, 80));
      if (its.length < 3 || its.length > 4) fail('parts ' + its.length);
      if (text(its[0].stem).length > 200) fail('stem ' + text(its[0].stem).length + ' chars');
      its.forEach((it, j) => {
        const L = 'abcd'[j] + ': ';
        if (!/\?$/.test(text(it.ask)) && !/(^|[.?] )(Write|Evaluate) [^?]*\.$/.test(text(it.ask))) fail(L + 'ask ends with no question or task');
        if (text(it.ask).length > 130) fail(L + 'ask ' + text(it.ask).length + ' chars');
        if (!/^(PE|LR)\d$/.test(it.code)) fail(L + 'code ' + it.code);
        if (words(it.cue) > 6) fail(L + 'cue over 6 words: ' + it.cue);
        if (it.steps.length < 2) fail(L + 'fewer than 2 steps');
        it.steps.forEach(st => { if (st.l.length > 19) fail(L + 'step label long: ' + st.l); if (st.m.length > 50) fail(L + 'step working long: ' + st.m); });
        if (!W.check(it, it.opts ? { v: 'a' } : it.show).ok) fail(L + 'Show me answer fails');
        if (!it.errs.length) fail(L + 'no named mistake');
        it.errs.forEach((e, k) => {
          if (words(e.cue) > 6) fail(L + 'mistake cue over 6 words: ' + e.cue);
          if (!(e.s >= 0 && e.s < it.steps.length)) fail(L + 'mistake step out of range: ' + e.cue);
          if (it.opts) return;
          const r = {}; for (const kk in it.val) r[kk] = String(kk in e.f ? e.f[kk] : it.val[kk]);
          const c = W.check(it, r);
          if (c.ok) fail(L + 'mistake accepted: ' + e.cue); else if (c.code !== 'e' + k) fail(L + 'mistake not named: ' + e.cue + ' got ' + c.code);
        });
        if (it.opts) {
          const ts = it.opts.map(o => o.t);
          if (new Set(ts).size !== ts.length) fail(L + 'two options the same');
          if (ts.some(t => t.length > 100)) fail(L + 'option over 100 chars: ' + ts.find(t => t.length > 100));
          if (!ts.some(t => it.opts.find(o => o.v === 'a').t === t)) fail(L + 'no best answer');
        } else if (W.check(it, it.wrong).ok) fail(L + 'test wrong answer accepted');
      });
    }
    ok(bad.length === 0, 'Part C ' + tp + ' ' + f.name + ': answers, mistakes and lengths ' + bad.join(' | ').slice(0, 300));
  });
  // A Part C round is whole scenarios, in order, 10 parts in all.
  ['pe', 'lr'].forEach(tp => {
    let bad = '';
    for (let r = 0; r < 60 && !bad; r++) {
      const seq = []; let cur = null, next = 0;
      for (let n = 0; n < 10; n++) {
        const it = cur && next < cur.length ? cur[next] : W.start(tp, 10 - n)[0];
        if (it.part === 0) cur = it.all; next = it.part + 1; seq.push(it);
      }
      const runs = []; seq.forEach(it => { if (it.part === 0) runs.push({ of: it.all.length, p: [] }); runs[runs.length - 1].p.push(it.part); });
      if (seq[0].part !== 0 || runs.some(x => x.p.length !== x.of || x.of < 3 || x.p.some((y, i) => y !== i))) bad = JSON.stringify(runs);
    }
    ok(!bad, 'Part C ' + tp + ': a round is whole scenarios ' + bad);
  });
  // The Part C tab: only the picked units come up, and they take turns.
  const pc = window.DRILL.PAGE.tabs.find(x => x.id === 'pc'), was = pc.units.get();
  pc.units.set(['lr']); let onlyLr = true; for (let i = 0; i < 40; i++) if (pc.gen(0).topic !== 'lr') onlyLr = false;
  ok(onlyLr, 'Part C: one unit picked, only that unit comes up');
  pc.units.set(['pe', 'lr']); const seen = new Set(); for (let i = 0; i < 4; i++) seen.add(pc.gen(0).topic);
  ok(seen.size === 2, 'Part C: two units picked, both come up in turn');
  pc.units.set(was);
  ok(pc.units.list.map(u => u.id).join() === Object.keys(W.SCEN).join(), 'Part C: the picker lists every unit with scenarios');
  // Two-box answers: one box right gets its own cue; a fraction or a decimal both pass for a negative exponent.
  let pm; do pm = W.build('pe', W.SCEN.pe.find(f => f.name === 'peMap'))[0]; while (!pm);
  const c1 = W.check(pm, { e: String(pm.val.e), v: String(pm.val.v + 1) });
  ok(!c1.ok && c1.code === 'box', 'exponent right, value wrong: its own cue (' + c1.cue + ')');
  const pr = W.build('pe', W.SCEN.pe.find(f => f.name === 'peTracer'))[2];
  ok(W.check(pr, { v: pr.show.v }).ok && W.check(pr, { v: String(Math.round(pr.val.v * 1000) / 1000) }).ok, 'negative exponent: fraction and 3-place decimal pass (' + pr.show.v + ')');
  ok(W.check(pm, { e: '', v: '' }).code === 'other', 'empty boxes are not accepted');
  // Every story type has at least one named mistake.
  for (const tp in M.TOPICS) for (const l in M.TOPICS[tp]) M.TOPICS[tp][l].forEach(g => { let n = 0; for (let i = 0; i < 40; i++) n = Math.max(n, g().errs.length); ok(n > 0, g.name + ' has a named mistake'); });
};
</script>
