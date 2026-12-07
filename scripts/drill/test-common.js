<pre id="results"></pre>
<script>
(function(){
  const out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const D = window.DRILL;
  const LV = D && D.PAGE.levels ? [1, 2, 3] : [0];
  const nm = (t, lv) => t.id + (lv ? ' L' + lv : '');
  try {
    ok(!!D, 'debug hook present');
    ok((window.__errs||[]).length === 0, 'no load errors ' + (window.__errs||[]).join(' | '));
    // 1. Model: the right answer passes for 400 items in every tab, at every level
    D.PAGE.tabs.forEach(t => {
      LV.forEach(lv => {
        let bad = 0, n = 0, err = '';
        const asQ = (a, it) => { const o = {}; for (const k in a) o[k] = typeof a[k] === 'string' && DRILL.kindOf(t, it) === 'slots' ? Q.parse(a[k]) : a[k]; return o; };
        for (let i = 0; i < 400; i++) { const it = t.gen(0, lv || undefined); n++; try { const r = t.check(it, asQ(t.answer(it), it)); if (!r.ok) { bad++; err = JSON.stringify(it); } } catch (e) { bad++; err = e.message; } }
        ok(bad === 0, nm(t, lv) + ': right answer passes ' + n + ' items ' + err.slice(0, 200));
      });
    });
    // 2. UI flow per tab and level: right first try, wrong then right, wrong twice, Show; draw every phase
    D.PAGE.tabs.forEach(t => {
      LV.forEach(lv => {
        D.setTab(t.id); D.setLevel(lv);
        let errs = 0, msg = '';
        for (let i = 0; i < 10; i++) {
          try {
            const st = D.state(), it = st.item, ans = t.answer(it), path = i % 4;
            const give = right => {
              if (DRILL.kindOf(t, it) === 'slots') { const v = {}; for (const k in ans) { const a = ans[k], s = typeof a === 'string' ? a : Q.str(a).replace('−', '-'); v[k] = right ? s : ((window.WRONG && WRONG(t, it)) || {})[k] ?? String(Q.val(Q.parse(s)) * 1.5 + 7.3); } D.fill(v); D.check(); }
              else if (DRILL.kindOf(t, it) === 'choice') { const ch = t.choices(it); const w = ch.find(c => c.v !== ans.v); D.pickChoice(right ? ans.v : w.v); }
              else { D.setResp(right ? ans : WRONG(t, it)); D.check(); }
            };
            if (path === 0) give(true);
            else if (path === 1) { give(false); if (!D.state().resolved) give(true); }
            else if (path === 2) { give(false); if (!D.state().resolved) give(false); }
            else D.show();
            const s2 = D.state();
            if (!s2.resolved) { errs++; msg = 'not resolved path ' + path + ' ' + JSON.stringify(it); }
            const want = path === 0 ? 'g' : path === 1 ? (DRILL.kindOf(t, it) === 'choice' ? 'r' : 'y') : 'r';
            if (s2.marks[s2.marks.length - 1] !== want) { errs++; msg = 'mark ' + s2.marks.join('') + ' want ' + want + ' path ' + path + ' fb ' + s2.fb + ' ' + JSON.stringify(it); }
            D.check(); // next
          } catch (e) { errs++; msg = e.message + ' ' + (e.stack||'').split('\n')[1]; }
        }
        ok(errs === 0, nm(t, lv) + ': 10 items through the UI ' + msg.slice(0, 300));
        ok(!document.getElementById('done').hidden, nm(t, lv) + ': round ends after 10 with a score');
      });
    });
    ok((window.__errs||[]).length === 0, 'no runtime errors ' + (window.__errs||[]).join(' | '));
    // 3. Weighting: a missed question type comes back more often; a type answered right still comes, less often
    if (D.keyOf) {
      const t = D.PAGE.tabs.find(t => { const ks = new Set(); for (let i = 0; i < 60; i++) ks.add(D.keyOf(t.gen(0), t)); return ks.size >= 2; });
      if (!t) ok(true, 'weighting: no tab has more than one question type');
      else {
        D.setTab(t.id); if (D.PAGE.levels) D.setLevel(2);   // counts below come from gen(0), which is Level 2
        const share = k => { let n = 0; for (let i = 0; i < 600; i++) { D.newItem(); if (D.keyOf(D.state().item) === k) n++; } return n / 600; };
        D.resetWeights(); const counts = {}; for (let i = 0; i < 200; i++) { const k = D.keyOf(t.gen(0)); counts[k] = (counts[k] || 0) + 1; }
        const k = Object.keys(counts).sort((a, b) => Math.abs(counts[a] / 200 - .3) - Math.abs(counts[b] / 200 - .3))[0];
        const base = share(k); D.setScore(k, 1.3); const missed = share(k); D.setScore(k, -1); const right = share(k); D.resetWeights();
        ok(missed > base * 1.4 && right < base && right > 0, 'weighting on ' + t.id + ' (' + k + '): base ' + base.toFixed(2) + ', missed ' + missed.toFixed(2) + ', right ' + right.toFixed(2));
      }
    }
    // 4. Levels: stars, unlocks, bests, streak, and cleaning a save
    if (D.PAGE.levels) {
      const t = D.PAGE.tabs.find(x => { const k = DRILL.kindOf(x, x.gen(0, 1)); return k === 'choice' || k === 'slots'; });
      const id = t.id, kind = DRILL.kindOf(t, t.gen(0, 1));
      const S = () => D.getSave(), stars = () => (S().stars[id] || 0), lvl = () => D.level();
      const again = () => document.getElementById('bAgain');
      const reset = () => { D.putSave({ v: 2 }); D.setTab(id); };
      const play = n => {
        D.setTab(id);
        for (let i = 0; i < 10; i++) {
          if (i < 10 - n) D.show();
          else {
            const it = D.state().item, ans = t.answer(it);
            if (kind === 'choice') D.pickChoice(ans.v);
            else { const v = {}; for (const k in ans) { const a = ans[k]; v[k] = typeof a === 'string' ? a : Q.str(a).replace('−', '-'); } D.fill(v); D.check(); }
          }
          D.check();
        }
      };
      reset(); play(8);
      ok(stars() === 0 && lvl() === 1 && (S().bests[id][1] || 0) === 8 && /Again/.test(again().textContent), 'levels: 8/10 earns no star, level 1, best 8');
      reset(); play(9);
      ok(stars() === 1 && lvl() === 2 && S().bests[id][1] === 9 && !(S().bests[id][2]), 'levels: 9/10 earns a star, opens level 2, best 9 at level 1');
      ok(/Level 2/.test(again().textContent), 'levels: the end button offers level 2');
      again().click();
      ok(lvl() === 2 && D.state().marks.length === 0, 'levels: the level 2 button starts an empty round');
      D.setLevel(2); D.show(); D.check(); D.setLevel(2);
      ok(D.state().marks.length === 1, 'levels: tapping the current level keeps the round');
      reset(); play(9); D.check(); D.check();
      ok(stars() === 1, 'levels: a finished round cannot earn a second star');
      reset(); play(9); play(9); play(9);
      ok(stars() === 3 && lvl() === 3, 'levels: 9/10 at each level earns 3 stars and stays at 3');
      play(10);
      ok(stars() === 3, 'levels: a fourth 10/10 keeps 3 stars');
      reset(); play(9);
      const before = S().streak[id];
      D.setLevel(1); play(10);
      ok(stars() === 1 && lvl() === 1, 'levels: a lower level earns no second star');
      ok(S().streak[id].c === before.c && S().streak[id].b === before.b, 'levels: a lower level does not count the streak');
      play(0);
      ok(S().streak[id].c === before.c && S().streak[id].b === before.b, 'levels: a lower-level miss does not break the streak');
      reset(); play(10); play(9);
      ok(S().streak[id].c === 9 && S().streak[id].b === 10, 'levels: streak is 9 with a best of 10');
      const c9 = D.clean({ best: { [id]: 9 } }), c8 = D.clean({ best: { [id]: 8 } });
      ok(c9.stars[id] === 1 && c9.lv[id] === 2, 'clean: an old best of 9 earns the first star and opens level 2');
      ok(c8.stars[id] === 0 && c8.lv[id] === 1, 'clean: an old best of 8 earns no star');
      const messy = D.clean({ v: 2, stars: { [id]: 99 }, lv: { [id]: -4 }, streak: 5, bests: 'x', w: { a: null } });
      ok(messy.stars[id] <= D.PAGE.levels && messy.lv[id] >= 1 && messy.lv[id] <= D.PAGE.levels, 'clean: wild numbers are clamped');
      let thrown = '';
      [null, [], 'x', { v: 2, stars: { [id]: 99 }, lv: { [id]: -4 }, streak: 5, bests: 'x', w: { a: null } }].forEach((raw, i) => {
        try { D.putSave(raw); const s = S(); if (!s || !s.stars || s.stars[id] > D.PAGE.levels || s.lv[id] < 1 || s.lv[id] > D.PAGE.levels) thrown = 'bad save ' + i; }
        catch (e) { thrown = 'threw ' + i + ': ' + e.message; }
      });
      ok(!thrown, 'clean: null, a list, a string and a messy save all give a usable save ' + thrown);
      reset();
      const btns = [...document.querySelectorAll('#rank .lvb')];
      ok(btns.length === D.PAGE.levels && btns[1].disabled && btns[2].disabled, 'levels: locked star buttons are disabled');
    }
    // 5. Mixed review: every picked tab comes up, at every level, and nothing is saved
    if (D.PAGE.tabs.length > 1) {
      D.putSave({ v: 2 }); D.setTab(D.PAGE.tabs[0].id);
      const snap = JSON.stringify(D.getSave()), ids = D.PAGE.tabs.map(t => t.id);
      D.mixPicker();
      ok(D.picking() && !document.getElementById('done').hidden && document.querySelectorAll('.mixgrid button').length === ids.length, 'mix: the picker lists every tab');
      document.querySelectorAll('.mixgrid button').forEach((b, i) => { if (i > 0) b.click(); });
      ok(document.getElementById('mixGo').disabled, 'mix: one topic cannot start');
      document.getElementById('mixAll').click();
      ok(!document.getElementById('mixGo').disabled, 'mix: All picks every topic');
      let errs = 0, msg = '';
      LV.forEach(lv => {
        D.mixStart(ids, lv || null);
        const seen = new Set();
        for (let i = 0; i < 10; i++) {
          try {
            const st = D.state(), t = D.PAGE.tabs.find(x => x.id === st.tab), it = st.item;
            seen.add(t.id);
            if (lv && D.level() !== lv) { errs++; msg = 'level ' + D.level() + ' want ' + lv; }
            if (!document.getElementById('q').textContent.startsWith(t.code)) { errs++; msg = 'label has no code'; }
            const r = t.check(it, (() => { const a = t.answer(it), o = {}; for (const k in a) o[k] = typeof a[k] === 'string' && DRILL.kindOf(t, it) === 'slots' ? Q.parse(a[k]) : a[k]; return o; })());
            if (!r.ok) { errs++; msg = t.id + ' answer fails ' + JSON.stringify(it); }
            if (i % 3 === 0) D.show(); else if (DRILL.kindOf(t, it) === 'choice') D.pickChoice(t.answer(it).v); else { D.setResp(t.answer(it)); if (DRILL.kindOf(t, it) === 'slots') { const v = {}, a = t.answer(it); for (const k in a) v[k] = typeof a[k] === 'string' ? a[k] : Q.str(a[k]).replace('−', '-'); D.fill(v); } D.check(); }
            if (!D.state().resolved) { errs++; msg = t.id + ' not resolved'; }
            D.check();
          } catch (e) { errs++; msg = e.message + ' ' + (e.stack || '').split('\n')[1]; }
        }
        if (seen.size < Math.min(ids.length, 10)) { errs++; msg = 'only ' + seen.size + ' tabs in a round'; }
        if (document.getElementById('done').hidden || !document.getElementById('bMixPick')) { errs++; msg = 'no mixed score screen'; }
        if (!Object.keys(D.mixState().miss).length || !document.querySelector('#done a.notes')) { errs++; msg = 'missed tabs not linked'; }
      });
      ok(errs === 0, 'mix: a round at each level deals every tab and ends with a score ' + msg.slice(0, 300));
      ok(JSON.stringify(D.getSave()) === snap, 'mix: nothing is saved (stars, bests, streaks, weights)');
      document.getElementById('bMixPick').click();
      ok(D.picking(), 'mix: Change topics opens the picker');
      D.setTab(ids[0]);
      ok(!D.picking() && !D.mixState() && D.state().tab === ids[0], 'mix: a skill tab leaves mixed review');
    }
    ok((window.__errs||[]).length === 0, 'no runtime errors after mix ' + (window.__errs||[]).join(' | '));
    if (window.EXTRA) EXTRA(ok);
  } catch (e) { ok(false, 'harness crashed: ' + e.message + ' ' + e.stack); }
  document.getElementById('results').textContent = out.join('\n');
})();
</script>
