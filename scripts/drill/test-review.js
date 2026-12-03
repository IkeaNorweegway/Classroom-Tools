<pre id="results"></pre>
<script>
/* Unit review page tests (review-test.sh). #lay runs only the layout checks (at the window size). */
(function(){
  const out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m), D = window.DRILL, $ = id => document.getElementById(id);
  const P = D.PAGE, U = P.units, done = () => !$('done').hidden;
  const asQ = (t, it, a) => { const o = {}; for (const k in a) o[k] = typeof a[k] === 'string' && DRILL.kindOf(t, it) === 'slots' ? Q.parse(a[k]) : a[k]; return o; };
  const cur = () => { const s = D.state(); return { s, t: P.tabs.find(x => x.id === s.tab) }; };
  // Answer the item on screen: right (first try), or Show me.
  function answer(right) {
    const { s, t } = cur(), it = s.item, a = t.answer(it), k = DRILL.kindOf(t, it);
    if (!right) D.show();
    else if (k === 'choice') D.pickChoice(a.v);
    else if (k === 'slots') { const v = {}; for (const x in a) v[x] = typeof a[x] === 'string' ? a[x] : Q.str(a[x]).replace('−', '-'); D.fill(v); D.check(); }
    else { D.setResp(a); D.check(); }
    return D.state();
  }
  // Play a whole round; right(i) says which items to answer right. Returns the tabs and levels seen.
  function round(ids, lv, right) {
    D.mixStart(ids, lv); const seen = [], lvs = [], errs = [];
    for (let i = 0; i < 20; i++) {
      const { s, t } = cur(); seen.push(t.id); lvs.push(D.level());
      if (!$('q').textContent.startsWith(t.code)) errs.push('label ' + $('q').textContent);
      if (!$('notes').getAttribute('href').startsWith((t.link ? Object.assign({}, t, t.link(s.item)) : t).notes)) errs.push('notes ' + t.id);
      const r = answer(right(i));
      if (!r.resolved) errs.push(t.id + ' not resolved');
      if (right(i) && r.marks[r.marks.length - 1] !== 'g') errs.push(t.id + ' right answer marked ' + r.marks.slice(-1) + ' ' + JSON.stringify(s.item).slice(0, 120));
      D.check();
    }
    if (!done()) errs.push('no score screen');
    return { seen, lvs, errs };
  }
  try {
    ok(!!D, 'debug hook present');
    ok((window.__errs || []).length === 0, 'no load errors ' + (window.__errs || []).join(' | '));
    if (location.hash === '#lay') return layout();
    ok(P.tabs.length === U.reduce((a, u) => a + u.tabs.length, 0) && new Set(P.tabs.map(t => t.id)).size === P.tabs.length, U.length + ' units, ' + P.tabs.length + ' tabs, ids unique');
    ok(D.picking() && done() && document.querySelectorAll('.mixgrid button').length === U.length, 'opens on the unit picker');
    ok($('mixGo').disabled && document.querySelectorAll('.mixlv button').length === 4, 'nothing picked yet; levels 1, 2, 3, Mixed');
    // 1. Every tab: the right answer passes at every level (100 items), through the joined page
    P.tabs.forEach(t => { [1, 2, 3].forEach(lv => {
      let bad = 0, err = '';
      for (let i = 0; i < 100; i++) { try { const it = t.gen(0, lv); if (!t.check(it, asQ(t, it, t.answer(it))).ok) { bad++; err = JSON.stringify(it).slice(0, 150); } } catch (e) { bad++; err = e.message; } }
      if (bad) ok(false, t.id + ' L' + lv + ': right answer fails ' + bad + '/100 ' + err);
    }); });
    ok(true, 'right answers checked on every tab at every level');
    // 2. One unit at each level: every concept of the unit comes up, levels are right, a score screen follows
    U.forEach(u => [1, 2, 3, 4].forEach(lv => {
      let r; try { r = round([u.id], lv, i => i % 3 !== 2); } catch (e) { r = { seen: [], lvs: [], errs: [e.message + ' ' + (e.stack || '').split('\n')[1]] }; }
      const missing = u.tabs.filter(id => !r.seen.includes(id)), other = r.seen.filter(id => !u.tabs.includes(id));
      const lvOk = lv === 4 ? r.lvs.every(n => n >= 1 && n <= 3) : r.lvs.every(n => n === lv);
      ok(!r.errs.length && !missing.length && !other.length && lvOk, u.code + ' at ' + (lv === 4 ? 'Mixed' : 'L' + lv) + ': all ' + u.tabs.length + ' concepts, 20 items ' + [r.errs.slice(0, 2).join('; '), missing.length ? 'missing ' + missing : '', other.length ? 'other ' + other : '', lvOk ? '' : 'levels ' + r.lvs].join(' '));
    }));
    // 3. All units at Mixed: each unit once or twice in 20, levels vary, no repeats in a row
    const all = U.map(u => u.id); let mixedLv = new Set(), spread = '', rep = 0;
    for (let k = 0; k < 3; k++) {
      const r = round(all, 4, () => true);
      r.lvs.forEach(n => mixedLv.add(n));
      const per = all.map(id => r.seen.filter(t => t.startsWith(id + '.')).length);
      if (Math.max(...per) - Math.min(...per) > 1) spread = per.join(',');
      r.seen.forEach((t, i) => { if (i && t === r.seen[i - 1]) rep++; });
      if (r.errs.length) ok(false, 'all units round: ' + r.errs.slice(0, 2).join('; '));
    }
    ok(!spread, 'all units: the round is spread evenly over the units ' + spread);
    ok(mixedLv.size === 3, 'Mixed: questions come at all three levels');
    ok(rep === 0, 'no tab twice in a row');
    // 4. Stars and bests per set of units and level
    D.putSave({ v: 2 });
    const two = all.slice(0, 2), key = two.slice().sort().join('+');
    round(two, 1, () => true);
    let sv = D.getSave();
    ok(sv.rv[key] && sv.rv[key].s.includes(1) && sv.rv[key].b[1] === 20 && /★ Level 1/.test($('done').textContent), '20/20 at Level 1 earns the star for these units');
    ok(/Level 2/.test($('bAgain').textContent), 'the end button offers Level 2');
    $('bAgain').click();
    ok(D.mixState().lv === 2 && D.state().marks.length === 0, 'Level 2 starts an empty round');
    round(two, 2, i => i >= 3);
    sv = D.getSave();
    ok(!sv.rv[key].s.includes(2) && sv.rv[key].b[2] === 17, '17/20 earns no star, best 17');
    round(two, 4, i => i >= 2);
    ok(D.getSave().rv[key].s.includes(4) && /★ Mixed/.test($('done').textContent), '18/20 at Mixed earns the Mixed star');
    $('bMixPick').click();
    ok(D.picking() && /★/.test([...document.querySelectorAll('.mixlv button')].map(b => b.textContent).join(' ')), 'the picker shows the stars for the picked units');
    const one = [all[2]]; round(one, 1, () => true);
    ok(Object.keys(D.getSave().rv).length === 2 && !D.getSave().rv[key].s.includes(3), 'another set of units keeps its own stars');
    ok(JSON.stringify(D.getSave().pick.ids) === JSON.stringify(one), 'the last picks are kept');
    // 5. Cleaning a save
    let thrown = '';
    [null, [], 'x', { v: 2, rv: { 'zz+yy': { s: [1] }, [key]: { s: [9, 1, 'a', 1], b: { 1: 99, 7: 3 } } }, pick: { ids: ['nope', all[0]], lv: 12 } }].forEach((raw, i) => {
      try { const c = D.clean(raw); if (!c.rv || c.rv['zz+yy'] || (i === 3 && (JSON.stringify(c.rv[key].s) !== '[1]' || c.rv[key].b[1] !== 20 || c.rv[key].b[7] || c.pick.ids.length !== 1 || c.pick.lv !== 4))) thrown = 'bad ' + i + ' ' + JSON.stringify(c.rv) + JSON.stringify(c.pick); } catch (e) { thrown = 'threw ' + i + ' ' + e.message; }
    });
    ok(!thrown, 'clean: odd saves give a usable save ' + thrown);
    ok((window.__errs || []).length === 0, 'no runtime errors ' + (window.__errs || []).join(' | '));
  } catch (e) { ok(false, 'harness crashed: ' + e.message + ' ' + e.stack); }
  $('results').textContent = out.join('\n');

  // Layout: the picker with every unit picked, then every tab at each level, ask and after an answer, then the score.
  function layout() {
    const side = $('side'), size = innerWidth + 'x' + innerHeight;
    const chk = (when, probs) => {
      if (innerWidth > 760) {
        if (document.documentElement.scrollHeight > innerHeight + 1) probs.push(when + ' page scrolls');
        if (side.scrollHeight > side.clientHeight + 1) probs.push(when + ' side scrolls ' + side.scrollHeight + '/' + side.clientHeight);
      }
      if (document.documentElement.scrollWidth > innerWidth + 1) probs.push(when + ' sideways');
    };
    let probs = [];
    document.getElementById('mixAll').click(); chk('picker', probs);
    ok(!probs.length, size + ' picker with every unit ' + probs.join('; '));
    D.mixStart(U.map(u => u.id), 4); probs = [];
    for (let i = 0; i < 20; i++) { const id = D.state().tab; chk('ask ' + id, probs); answer(i % 2 === 0); chk('after ' + id, probs); D.check(); }
    chk('score', probs);
    ok(!probs.length, size + ' a Mixed round of every unit ' + probs.slice(0, 4).join('; '));
  }
})();
</script>
