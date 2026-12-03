<script>
window.EXTRA = ok => {
  const M = MODEL, q = Q.q, P = Q.parse;
  ok(M.checkName({ kind: 'chord' }, { v: 'diameter' }).cue.indexOf('chord') >= 0, 'name: chord called a diameter gets a chord cue');
  ok(M.checkChord({ r: 5, d: 3, h: 4, form: 'chord', v: 8 }, { v: q(4) }).code === 'half', 'chords: half the chord named');
  ok(M.checkChord({ r: 5, d: 3, h: 4, form: 'radius', v: 5 }, { v: P('8.5') }).code === 'full', 'chords: full chord in Pythagoras named');
  ok(M.checkChord({ r: 5, d: 3, h: 4, form: 'dist', v: 3 }, { v: P('6.4') }).code === 'add', 'chords: r as a leg named');
  ok(M.checkAngle({ form: 'toIns', c: 100, v: 50 }, { v: q(100) }).code === 'equal', 'angles: inscribed equal to central named');
  ok(M.checkAngle({ form: 'toCen', c: 100, v: 100 }, { v: q(50) }).code === 'half', 'angles: central halved named');
  ok(M.checkAngle({ form: 'toIns', c: 120, v: 60 }, { v: q(90) }).code === 'ninety', 'angles: 90° off a diameter named');
  ok(M.checkTan({ form: 'len', r: 5, t: 12, o: 13, v: 12 }, { v: P('13.9') }).code === 'hyp', 'tangent: OP used as a leg named');
  ok(M.checkTan({ form: 'ang', x: 40, v: 50 }, { v: q(140) }).code === 'no90', 'tangent: 90° at T missed named');
  ok(M.checkTan({ form: 'len', r: 3, t: 4, o: 5, v: 4 }, { v: P('4.0') }).ok, 'tangent: 4.0 accepted for 4');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 4, 'four tabs');

  /* ---- levels: forms, ranges, whole numbers (no calculator), every triangle a real right triangle ---- */
  const N = 600, whole = x => Number.isInteger(x) && x > 0;
  const forms = (gen, lv) => { const f = {}; for (let i = 0; i < N; i++) { const g = gen(0, lv); f[g.form || g.kind] = 1; } return Object.keys(f).sort().join(','); };
  {
    let bad = 0, near = 0;
    for (let i = 0; i < N; i++) {
      const a = M.genName(0, 1); if (a.extra || a.span < 60 || a.span > 130) bad++;
      const c = M.genName(0, 3), pts = Object.values(c.parts), letters = [].concat(...pts.map(p => p.ends)).filter(x => x !== 'O');
      if (new Set(letters).size !== 7 || c.lab.length !== 2 || !c.parts[c.kind].ends.every(e => c.lab.indexOf(e) >= 0)) bad++;
      const angs = [].concat(...pts.map(p => p.angs)).map(x => ((x % 360) + 360) % 360).sort((x, y) => x - y);
      for (let k = 0; k < angs.length; k++) { const d = (k + 1 < angs.length ? angs[k + 1] : angs[0] + 360) - angs[k]; if (d < 30) bad++; }
      if (c.span >= 150) near++;
    }
    ok(bad === 0 && near === N, 'name: L1 one clear part; L3 seven different letters, points 30° apart, chord always nearly a diameter');
    ok(M.checkName({ form: 'lab', kind: 'chord' }, { v: 'diameter' }).code === 'is-chord', 'name L3: near-diameter chord called a diameter named');
  }
  {
    const fs = [1, 2, 3].map(lv => forms(M.genChord, lv));
    ok(fs[0] === 'full,half,legD,legH' && fs[1] === 'chord,dist,radius' && fs[2] === 'diam,gap,opp,same', 'chords: forms per level ' + fs.join(' | '));
    let bad = 0, msg = '';
    for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < N; i++) {
      const g = M.genChord(0, lv), tri = (r, d, h) => r * r === d * d + h * h && whole(d) && whole(h);
      const okTri = g.d1 != null ? tri(g.r, g.d1, g.h1) && tri(g.r, g.d2, g.h2) && g.d1 !== g.d2 : tri(g.r, g.d, g.h);
      const want = { full: 2 * g.h, half: g.h, legD: g.d, legH: g.h, chord: 2 * g.h, dist: g.d, radius: g.r, same: Math.abs(g.d1 - g.d2), opp: g.d1 + g.d2, gap: g.r - g.d, diam: 2 * g.r }[g.form];
      if (!okTri || !whole(g.v) || g.v !== want || (lv === 1 && g.r % 5)) { bad++; msg = JSON.stringify(g); }
    }
    ok(bad === 0, 'chords: every level whole numbers from real right triangles (independent check) ' + msg);
    const it = { form: 'same', r: 13, d1: 5, h1: 12, d2: 12, h2: 5, v: 7 };
    ok(M.checkChord(it, { v: q(17) }).code === 'side', 'chords L3: added on the same side named');
    ok(M.checkChord({ form: 'opp', r: 13, d1: 5, h1: 12, d2: 12, h2: 5, v: 17 }, { v: q(7) }).code === 'side', 'chords L3: subtracted on opposite sides named');
    ok(M.checkChord(it, { v: q(5) }).code === 'one', 'chords L3: one distance only named');
    ok(M.checkChord({ form: 'gap', r: 13, d: 5, h: 12, v: 8 }, { v: q(5) }).code === 'gap', 'chords L3: d for the gap named');
    ok(M.checkChord({ form: 'diam', r: 13, d: 5, h: 12, v: 26 }, { v: q(13) }).code === 'radius', 'chords L3: radius for the diameter named');
    ok(M.checkChord({ form: 'full', r: 5, d: 3, h: 4, v: 8 }, { v: q(4) }).code === 'half' && M.checkChord({ form: 'half', r: 5, d: 3, h: 4, v: 4 }, { v: q(8) }).code === 'full', 'chords L1: halving and doubling named');
  }
  {
    const fs = [1, 2, 3].map(lv => forms(M.genAngle, lv));
    ok(fs[0] === 'diam,toCen,toIns' && fs[1] === 'diam,same,toCen,toIns' && fs[2] === 'insBase,iso,semi', 'angles: forms per level ' + fs.join(' | '));
    let bad = 0, msg = '';
    for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < N; i++) {
      const g = M.genAngle(0, lv);
      const want = { toIns: g.c / 2, toCen: g.c, diam: 90, same: g.c / 2, iso: (180 - g.c) / 2, insBase: (180 - 2 * g.i) / 2, semi: 90 - g.a }[g.form];
      if (!whole(g.v) || g.v !== want || g.v >= 90 && g.form !== 'toCen' && g.form !== 'diam' || (lv === 1 && g.c % 20)) { bad++; msg = JSON.stringify(g); }
    }
    ok(bad === 0, 'angles: whole degrees, worked out a second way, L1 central angles in 20s ' + msg);
    ok(M.checkAngle({ form: 'iso', c: 100, v: 40 }, { v: q(80) }).code === 'nohalf', 'angles L3: base angles not halved named');
    ok(M.checkAngle({ form: 'iso', c: 100, v: 40 }, { v: q(50) }).code === 'ins', 'angles L3: half the central for a base angle named');
    ok(M.checkAngle({ form: 'insBase', i: 35, c: 70, v: 55 }, { v: q(70) }).code === 'stop', 'angles L3: stopped at the central angle named');
    ok(M.checkAngle({ form: 'insBase', i: 34, c: 68, v: 56 }, { v: q(73) }).code === 'nodouble', 'angles L3: inscribed used as central named');
    ok(M.checkAngle({ form: 'semi', a: 30, v: 60 }, { v: q(150) }).code === 'no90', 'angles L3: no 90° in the semicircle named');
  }
  {
    const fs = [1, 2, 3].map(lv => forms(M.genTan, lv));
    ok(fs[0] === 'ang,len,op' && fs[1] === 'ang,len,op' && fs[2] === 'diam,fromOut,out,two', 'tangent: forms per level ' + fs.join(' | '));
    let bad = 0, msg = '';
    for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < N; i++) {
      const g = M.genTan(0, lv);
      if (g.form === 'ang' || g.form === 'two') { if (!whole(g.v) || g.v !== (g.form === 'ang' ? 90 - g.x : 180 - g.c) || (lv === 1 && g.x % 5)) { bad++; msg = JSON.stringify(g); } continue; }
      const want = { len: g.t, op: g.o, out: g.o - g.r, fromOut: g.t, diam: g.o }[g.form];
      if (g.r * g.r + g.t * g.t !== g.o * g.o || !whole(g.v) || g.v !== want || (g.k != null && g.k !== g.o - g.r)) { bad++; msg = JSON.stringify(g); }
    }
    ok(bad === 0, 'tangent: whole numbers from real right triangles at every level (independent check) ' + msg);
    const it = { form: 'out', r: 5, t: 12, o: 13, k: 8, v: 8 };
    ok(M.checkTan(it, { v: q(13) }).code === 'stop' && M.checkTan(it, { v: q(18) }).code === 'far' && M.checkTan(it, { v: q(12) }).code === 'pt', 'tangent L3: OP, far side and PT for the gap named');
    ok(M.checkTan({ form: 'fromOut', r: 5, t: 12, o: 13, k: 8, v: 12 }, { v: q(13) }).code === 'stop', 'tangent L3: stopped at OP named');
    ok(M.checkTan({ form: 'diam', r: 5, t: 12, o: 13, v: 13 }, { v: P('15.6') }).code === 'diam', 'tangent L3: diameter used as the radius named');
    ok(M.checkTan({ form: 'two', c: 120, v: 60 }, { v: q(120) }).code === 'same' && M.checkTan({ form: 'two', c: 120, v: 60 }, { v: q(240) }).code === 'no90', 'tangent L3: angle at O copied and right angles left out named');
  }

  /* ---- what Show draws at Level 3 works out ---- */
  SHOWN.run(ok, 'chord', 300, it => ({ prompt: false, yes: [it.d1 != null ? { a: it.d1, b: it.d2, x: it.v } : it.form === 'gap' ? { d: it.d, x: it.v } : { r: it.r, x: it.v }] }));
  SHOWN.run(ok, 'angle', 300, it => ({ prompt: false, yes: [{ x: it.v, c: it.c || 0 }], no: [{ x: it.v + 10 }] }));
  SHOWN.run(ok, 'tan', 300, it => ({ prompt: false, sub: [[/OP/g, 'o'], [/PT/g, 't']], yes: [{ o: it.o, t: it.t, r: it.r, x: it.v }] }));
};
</script>
