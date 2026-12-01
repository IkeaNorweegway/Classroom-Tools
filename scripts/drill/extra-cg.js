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
  const fb = [
    [M.checkChord({ form: 'diam', want: 'chord', r: 13, d: 5, h: 12, v: 24 }, { v: q(10) }), 'diam-other', 'Halve the diameter, then Pythagoras'],
    [M.checkChord({ form: 'para', side: 'opp', r: 13, d1: 5, h1: 12, d2: 12, h2: 5, v: 17 }, { v: q(30) }), 'para-other', 'Find both distances from O'],
    [M.checkChord({ form: 'move', r: 5, d1: 3, h1: 4, d2: 4, h2: 3, v: 6 }, { v: q(10) }), 'move-other', 'Find r first, then CD'],
    [M.checkChord({ form: 'depth', r: 13, d: 5, h: 12, m: 8, v: 24 }, { v: q(10) }), 'depth-other', 'Subtract the depth from r first'],
    [M.checkAngle({ form: 'semi', a: 35, v: 55 }, { v: q(80) }), 'semi-other', '90° + 35° + ? = 180°'],
    [M.checkAngle({ form: 'iso', a: 35, v: 55 }, { v: q(100) }), 'iso-other', 'Find angle AOB first'],
    [M.checkAngle({ form: 'major', c: 100, v: 130 }, { v: q(100) }), 'major-other', '360° minus the angle, then half'],
    [M.checkAngle({ form: 'sum', c: 100, a: 60, v: 70 }, { v: q(90) }), 'sum-other', 'Find the angle at P first'],
    [M.checkTan({ form: 'near', r: 5, t: 12, o: 13, v: 8 }, { v: q(10) }), 'near-other', 'Find OP, then subtract r'],
    [M.checkTan({ form: 'gap', r: 5, t: 12, o: 13, m: 8, v: 12 }, { v: q(10) }), 'gap-other', 'OP = r + PN, then Pythagoras'],
    [M.checkTan({ form: 'pair', c: 110, v: 70, want: 'O' }, { v: q(100) }), 'pair-other', 'Four angles add to 360°'],
    [M.checkTan({ form: 'kite', r: 5, t: 12, o: 13, v: 34 }, { v: q(20) }), 'kite-other', 'Find PA, then add four sides']
  ];
  ok(fb.every(x => x[0].code === x[1] && x[0].cue === x[2]), 'every Level 3 fallback cue is exact');
  ok(document.querySelectorAll('.tab').length === 4, 'four tabs');
  // Tab 1 levels
  const wholeOf = o => { let bad = ''; const w = v => { if (typeof v === 'number') { if (!Number.isInteger(v)) bad = bad || String(v); } else if (Array.isArray(v)) v.forEach(w); else if (v && typeof v === 'object') Object.keys(v).forEach(k => w(v[k])); }; w(o); return bad; };
  const nameTab = window.DRILL.PAGE.tabs.find(t => t.id === 'name');
  let badN1 = 0; const n1 = new Set();
  for (let i = 0; i < 400; i++) { const it = M.genName(0, 1); n1.add(JSON.stringify(it)); if (it.extra !== null || it.span < 40 || it.span > 110 || !M.KINDS.includes(it.kind) || it.a < 0 || it.a > 359) badN1++; }
  ok(badN1 === 0 && n1.size >= 25, 'name L1: no extra, span 40..110, kind, 25+ items (' + n1.size + ')');
  ok(!M.genName().form && !!M.genName().kind, 'name: genName() is level 2');
  let badN3 = 0, badW = ''; const fN = {}, dN = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genName(0, 3); fN[it.form] = (fN[it.form] || 0) + 1; dN.add(JSON.stringify(it)); badW = badW || wholeOf(it);
    if (!M.checkName(it, nameTab.answer(it)).ok) badN3++;
    if (it.form === 'letters') { if (!M.KINDS.includes(it.part) || it.a < 0 || it.a > 359) badN3++; }
    else if (it.form === 'num') { const r = it.r, len = it.len; if (r < 4 || r > 12 || !['diameter', 'chord'].includes(it.part)) badN3++; if (it.part === 'diameter' ? len !== 2 * r : !(len > r && len < 2 * r)) badN3++; }
    else if (it.form === 'arc') { const sw = it.sweep; if (!['minor', 'semi', 'major'].includes(it.arc)) badN3++; else if (it.arc === 'minor' && (sw < 60 || sw > 150)) badN3++; else if (it.arc === 'semi' && sw !== 180) badN3++; else if (it.arc === 'major' && (sw < 210 || sw > 300)) badN3++; }
    else if (!['central', 'ins', 'nei'].includes(it.ang) || it.sweep < 60 || it.sweep > 160) badN3++;
  }
  ok(badN3 === 0 && !badW && dN.size >= 25 && ['letters', 'num', 'arc', 'ang'].every(f => fN[f] >= 50 && fN[f] <= 200), 'name L3: letters, num, arc, ang forms, ranges, 25+ items, whole numbers (' + JSON.stringify(fN) + ' ' + dN.size + ' ' + badW + ')');
  const nc = [
    M.checkName({ form: 'num', part: 'diameter' }, { v: 'chord' }), M.checkName({ form: 'num', part: 'chord' }, { v: 'diameter' }),
    M.checkName({ form: 'arc', arc: 'minor' }, { v: 'semi' }), M.checkName({ form: 'arc', arc: 'semi' }, { v: 'major' }), M.checkName({ form: 'arc', arc: 'major' }, { v: 'minor' }),
    M.checkName({ form: 'ang', ang: 'central' }, { v: 'ins' }), M.checkName({ form: 'ang', ang: 'ins' }, { v: 'nei' }), M.checkName({ form: 'ang', ang: 'nei' }, { v: 'central' })
  ];
  ok(nc[0].cue === 'Twice the radius: diameter' && nc[1].cue === 'Shorter than 2r: a chord' && nc[2].cue === 'Less than half: minor arc' && nc[3].cue === 'Exactly half: semicircle' && nc[4].cue === 'More than half: major arc' && nc[5].cue === 'Vertex at O: central' && nc[6].cue === 'Vertex on the circle: inscribed' && nc[7].cue === 'Not at O, not on the circle', 'name L3: every new cue is exact');
  ok(new Set(nc.map(x => x.code)).size === nc.length, 'name L3: each new error has its own code');
  SHOWN.run(ok, 'name', 300, it => it.form === 'num' ? { prompt: false, yes: [{}] } : null, 60);
  // Tab 2 levels
  const chordTab = window.DRILL.PAGE.tabs.find(t => t.id === 'chord');
  ok(['diam', 'para', 'move', 'depth'].indexOf(M.genChord().form) < 0, 'chords: genChord() is level 2');
  let badC1 = 0; const c1 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genChord(0, 1); c1.add(JSON.stringify(it));
    if (![[5, 3, 4], [10, 6, 8], [13, 5, 12], [15, 9, 12], [20, 12, 16]].some(t => t[0] === it.r && ((t[1] === it.d && t[2] === it.h) || (t[1] === it.h && t[2] === it.d)))) badC1++;
    if (['chord', 'dist', 'radius'].indexOf(it.form) < 0 || !Number.isInteger(it.h) || !M.checkChord(it, { v: Q.q(it.v) }).ok) badC1++;
  }
  ok(badC1 === 0 && c1.size >= 25, 'chords L1: the five triples, legs swapped, 25+ items (' + c1.size + ')');
  let badC2 = 0; const c2 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genChord(); c2.add(JSON.stringify(it));
    if (![[5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6], [13, 5, 12], [13, 12, 5], [17, 8, 15], [15, 9, 12], [15, 12, 9], [25, 7, 24], [25, 24, 7]].some(t => t[0] === it.r && t[1] === it.d && t[2] === it.h)) badC2++;
    if (!Number.isInteger(it.h) || !M.checkChord(it, { v: Q.q(it.v) }).ok) badC2++;
  }
  ok(badC2 === 0 && c2.size >= 25, 'chords L2: today’s triples only, 25+ items (' + c2.size + ')');
  let badC3 = 0, badCW = ''; const fC = {}, dC = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genChord(0, 3); fC[it.form] = (fC[it.form] || 0) + 1; dC.add(JSON.stringify(it)); badCW = badCW || wholeOf(it);
    let exp = null;
    if (it.form === 'diam') { if (it.r < 5 || it.r > 25 || it.d * it.d + it.h * it.h !== it.r * it.r || ['chord', 'dist'].indexOf(it.want) < 0) badC3++; exp = it.want === 'chord' ? 2 * it.h : it.d; }
    else if (it.form === 'para') { if (it.d1 * it.d1 + it.h1 * it.h1 !== it.r * it.r || it.d2 * it.d2 + it.h2 * it.h2 !== it.r * it.r || it.h1 === it.h2 || ['opp', 'same'].indexOf(it.side) < 0) badC3++; exp = it.side === 'opp' ? it.d1 + it.d2 : Math.abs(it.d1 - it.d2); }
    else if (it.form === 'move') { if (it.d1 * it.d1 + it.h1 * it.h1 !== it.r * it.r || it.d2 * it.d2 + it.h2 * it.h2 !== it.r * it.r || it.h1 === it.h2) badC3++; exp = 2 * it.h2; }
    else if (it.form === 'depth') { if (it.d * it.d + it.h * it.h !== it.r * it.r || it.m !== it.r - it.d || it.m < 1) badC3++; exp = 2 * it.h; }
    if (exp !== it.v) badC3++;
    if (!M.checkChord(it, chordTab.answer(it)).ok) badC3++;
  }
  ok(badC3 === 0 && !badCW && dC.size >= 25 && ['diam', 'para', 'move', 'depth'].every(f => fC[f] >= 50 && fC[f] <= 200), 'chords L3: diam, para, move, depth, ranges, v by hand, 25+ items (' + JSON.stringify(fC) + ' ' + dC.size + ' ' + badCW + ')');
  const cc = [
    M.checkChord({ form: 'diam', want: 'chord', r: 5, d: 4, h: 3, v: 6 }, { v: q(5) }),
    M.checkChord({ form: 'diam', want: 'chord', r: 5, d: 4, h: 3, v: 6 }, { v: q(3) }),
    M.checkChord({ form: 'diam', want: 'dist', r: 13, d: 5, h: 12, v: 5 }, { v: P('17.69') }),
    M.checkChord({ form: 'diam', want: 'dist', r: 13, d: 5, h: 12, v: 5 }, { v: q(7) }),
    M.checkChord({ form: 'para', side: 'opp', r: 13, d1: 5, h1: 12, d2: 12, h2: 5, v: 17 }, { v: q(7) }),
    M.checkChord({ form: 'para', side: 'same', r: 13, d1: 5, h1: 12, d2: 12, h2: 5, v: 7 }, { v: q(17) }),
    M.checkChord({ form: 'para', side: 'opp', r: 25, d1: 24, h1: 7, d2: 20, h2: 15, v: 44 }, { v: q(22) }),
    M.checkChord({ form: 'move', r: 5, d1: 3, h1: 4, d2: 4, h2: 3, v: 6 }, { v: q(3) }),
    M.checkChord({ form: 'move', r: 5, d1: 3, h1: 4, d2: 4, h2: 3, v: 6 }, { v: q(8) }),
    M.checkChord({ form: 'move', r: 5, d1: 3, h1: 4, d2: 4, h2: 3, v: 6 }, { v: q(5) }),
    M.checkChord({ form: 'move', r: 5, d1: 3, h1: 4, d2: 4, h2: 3, v: 6 }, { v: q(7) }),
    M.checkChord({ form: 'depth', r: 13, d: 5, h: 12, m: 8, v: 24 }, { v: q(12) }),
    M.checkChord({ form: 'depth', r: 13, d: 5, h: 12, m: 8, v: 24 }, { v: q(5) }),
    M.checkChord({ form: 'depth', r: 13, d: 5, h: 12, m: 8, v: 24 }, { v: q(7) })
  ];
  ok(cc[0].code === 'diam-gaveR' && cc[0].cue === 'Halve the diameter first' && cc[1].cue === 'That’s half the chord: × 2' && cc[2].cue === 'r² = d² + (half chord)²' && cc[3].cue === 'Halve the diameter, then Pythagoras' && cc[4].cue === 'O is between: add' && cc[5].cue === 'Same side of O: subtract' && cc[6].cue === 'Use the distances from O' && cc[7].cue === 'That’s half the chord: × 2' && cc[8].cue === 'Closer to O is longer' && cc[9].cue === 'That’s r. Now chord CD' && cc[10].cue === 'Find r first, then CD' && cc[11].cue === 'That’s half the chord: × 2' && cc[12].cue === 'Now use Pythagoras' && cc[13].cue === 'Subtract the depth from r first', 'chords L3: every new cue is exact');
  ok(cc.every(x => !!x.code) && new Set(cc.map(x => x.code)).size >= 12, 'chords L3: each error has its own code');
  SHOWN.run(ok, 'chord', 300, it => it.form === 'diam' ? { prompt: false, yes: [{ r: it.r, d: it.d }] } : it.form === 'move' ? { prompt: false, yes: [{ r: it.r }] } : it.form === 'depth' ? { prompt: false, yes: [{ d: it.d }] } : { prompt: false, yes: [{}] });
  // Tab 3 levels
  const angleTab = window.DRILL.PAGE.tabs.find(t => t.id === 'angle');
  ok(['semi', 'iso', 'major', 'sum'].indexOf(M.genAngle().form) < 0, 'angles: genAngle() is level 2');
  let badA1 = 0; const a1 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genAngle(0, 1); a1.add(JSON.stringify(it));
    if (['toIns', 'toCen'].indexOf(it.form) < 0 || it.c < 40 || it.c > 160 || it.c % 10 !== 0) badA1++;
    if (it.v !== (it.form === 'toIns' ? it.c / 2 : it.c) || !M.checkAngle(it, { v: Q.q(it.v) }).ok) badA1++;
  }
  ok(badA1 === 0 && a1.size >= 25, 'angles L1: toIns, toCen, c a multiple of 10 in 40..160, 25+ items (' + a1.size + ')');
  let badA2 = 0; const a2 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genAngle(); a2.add(JSON.stringify(it));
    if (['toIns', 'toCen', 'diam', 'same'].indexOf(it.form) < 0 || it.c < 40 || it.c > 160 || it.c % 2 !== 0) badA2++;
    if (!M.checkAngle(it, { v: Q.q(it.v) }).ok) badA2++;
  }
  ok(badA2 === 0 && a2.size >= 25, 'angles L2: today’s forms, 25+ items (' + a2.size + ')');
  let badA3 = 0, badAW = ''; const fA = {}, dA = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genAngle(0, 3); fA[it.form] = (fA[it.form] || 0) + 1; dA.add(JSON.stringify(it)); badAW = badAW || wholeOf(it);
    let exp = null;
    if (it.form === 'semi') { if (it.a < 20 || it.a > 70 || it.a === 45) badA3++; exp = 90 - it.a; }
    else if (it.form === 'iso') { if (it.a < 15 || it.a > 65 || it.a === 30 || it.a === 45) badA3++; exp = 90 - it.a; }
    else if (it.form === 'major') { if (it.c < 70 || it.c > 160 || it.c % 2 !== 0 || it.c === 120) badA3++; exp = (360 - it.c) / 2; }
    else { if (it.c < 60 || it.c > 150 || it.c % 2 !== 0 || it.a < 30 || it.a > 100) badA3++; exp = 180 - it.c / 2 - it.a; if (it.v < 25 || it.v > 110 || it.v === it.a || it.v === it.c / 2) badA3++; }
    if (exp !== it.v) badA3++;
    if (!M.checkAngle(it, angleTab.answer(it)).ok) badA3++;
  }
  ok(badA3 === 0 && !badAW && dA.size >= 25 && ['semi', 'iso', 'major', 'sum'].every(f => fA[f] >= 50 && fA[f] <= 200), 'angles L3: semi, iso, major, sum, ranges, v by hand, 25+ items (' + JSON.stringify(fA) + ' ' + dA.size + ' ' + badAW + ')');
  const ac = [
    M.checkAngle({ form: 'semi', a: 35, v: 55 }, { v: q(35) }), M.checkAngle({ form: 'semi', a: 35, v: 55 }, { v: q(145) }), M.checkAngle({ form: 'semi', a: 35, v: 55 }, { v: q(110) }),
    M.checkAngle({ form: 'iso', a: 35, v: 55 }, { v: q(110) }), M.checkAngle({ form: 'iso', a: 35, v: 55 }, { v: q(35) }), M.checkAngle({ form: 'iso', a: 35, v: 55 }, { v: q(145) }),
    M.checkAngle({ form: 'major', c: 100, v: 130 }, { v: q(50) }), M.checkAngle({ form: 'major', c: 100, v: 130 }, { v: q(260) }), M.checkAngle({ form: 'major', c: 100, v: 130 }, { v: q(80) }),
    M.checkAngle({ form: 'sum', c: 100, a: 60, v: 70 }, { v: q(20) }), M.checkAngle({ form: 'sum', c: 100, a: 60, v: 70 }, { v: q(50) }), M.checkAngle({ form: 'sum', c: 100, a: 60, v: 70 }, { v: q(130) })
  ];
  ok(ac[0].cue === 'The three angles add to 180°' && ac[1].cue === 'P is 90° on a diameter' && ac[2].cue === 'P is 90° on a diameter' && ac[3].cue === 'That’s AOB: halve it' && ac[4].cue === 'OA = OB: two equal angles' && ac[5].cue === 'Two angles of 35°: subtract both' && ac[6].cue === 'Q sees the other arc' && ac[7].cue === 'Halve it: inscribed' && ac[8].cue === 'Around O is 360°' && ac[9].cue === 'Inscribed is half the central' && ac[10].cue === 'That’s at P. Now the sum' && ac[11].cue === 'Subtract both angles', 'angles L3: every new cue is exact');
  ok(ac.every(x => !!x.code) && new Set(ac.map(x => x.code)).size >= 12, 'angles L3: each error has its own code');
  SHOWN.run(ok, 'angle', 300, it => ({ prompt: false, yes: [{}] }));
  // Tab 4 levels
  const tanTab = window.DRILL.PAGE.tabs.find(t => t.id === 'tan');
  ok(['near', 'gap', 'pair', 'kite'].indexOf(M.genTan().form) < 0, 'tangent: genTan() is level 2');
  let badT1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genTan(0, 1);
    if (['len', 'op', 'ang'].indexOf(it.form) < 0) badT1++;
    if (it.form === 'ang') { if (it.x < 25 || it.x > 70 || it.x % 5 !== 0 || it.v !== 90 - it.x) badT1++; }
    else if (![[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]].some(t => t[0] === it.r && t[1] === it.t && t[2] === it.o) || it.v !== (it.form === 'len' ? it.t : it.o)) badT1++;
    if (!M.checkTan(it, { v: Q.q(it.v) }).ok) badT1++;
  }
  ok(badT1 === 0, 'tangent L1: len, op, ang, the six triples, x a multiple of 5 in 25..70');
  let badT2 = 0; const t2 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genTan(); t2.add(JSON.stringify(it));
    if (['len', 'op', 'ang'].indexOf(it.form) < 0) badT2++;
    if (it.form !== 'ang' && ![[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [9, 12, 15], [12, 5, 13]].some(t => t[0] === it.r && t[1] === it.t && t[2] === it.o)) badT2++;
    if (!M.checkTan(it, { v: Q.q(it.v) }).ok) badT2++;
  }
  ok(badT2 === 0 && t2.size >= 25, 'tangent L2: today’s triples only, 25+ items (' + t2.size + ')');
  let badT3 = 0, badTW = ''; const fT = {}, dT = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genTan(0, 3); fT[it.form] = (fT[it.form] || 0) + 1; dT.add(JSON.stringify(it)); badTW = badTW || wholeOf(it);
    let exp = null;
    if (it.form === 'near') { if (it.r < 3 || it.r > 24 || it.o * it.o !== it.r * it.r + it.t * it.t || it.v !== it.o - it.r) badT3++; exp = it.o - it.r; }
    else if (it.form === 'gap') { if (it.o !== it.r + it.m || it.o * it.o !== it.r * it.r + it.t * it.t || it.v !== it.t) badT3++; exp = it.t; }
    else if (it.form === 'pair') { if (it.c < 50 || it.c > 140 || it.c === 90 || ['P', 'O'].indexOf(it.want) < 0) badT3++; exp = 180 - it.c; }
    else if (it.form === 'kite') { if (it.o * it.o !== it.r * it.r + it.t * it.t || it.v !== 2 * (it.r + it.t)) badT3++; exp = 2 * (it.r + it.t); }
    if (exp !== it.v) badT3++;
    if (!M.checkTan(it, tanTab.answer(it)).ok) badT3++;
  }
  ok(badT3 === 0 && !badTW && dT.size >= 25 && ['near', 'gap', 'pair', 'kite'].every(f => fT[f] >= 50 && fT[f] <= 200), 'tangent L3: near, gap, pair, kite, ranges, v by hand, 25+ items (' + JSON.stringify(fT) + ' ' + dT.size + ' ' + badTW + ')');
  const tc = [
    M.checkTan({ form: 'near', r: 5, t: 12, o: 13, v: 8 }, { v: q(13) }), M.checkTan({ form: 'near', r: 5, t: 12, o: 13, v: 8 }, { v: q(7) }), M.checkTan({ form: 'near', r: 5, t: 12, o: 13, v: 8 }, { v: q(12) }),
    M.checkTan({ form: 'gap', r: 5, t: 12, o: 13, m: 8, v: 12 }, { v: q(13) }), M.checkTan({ form: 'gap', r: 5, t: 12, o: 13, m: 8, v: 12 }, { v: q(8) }),
    M.checkTan({ form: 'pair', c: 110, v: 70, want: 'O' }, { v: q(110) }), M.checkTan({ form: 'pair', c: 110, v: 70, want: 'O' }, { v: q(55) }), M.checkTan({ form: 'pair', c: 110, v: 70, want: 'O' }, { v: q(250) }), M.checkTan({ form: 'pair', c: 70, v: 110, want: 'P' }, { v: q(20) }),
    M.checkTan({ form: 'kite', r: 5, t: 12, o: 13, v: 34 }, { v: q(12) }), M.checkTan({ form: 'kite', r: 5, t: 12, o: 13, v: 34 }, { v: q(17) }), M.checkTan({ form: 'kite', r: 5, t: 12, o: 13, v: 34 }, { v: q(36) })
  ];
  ok(tc[0].cue === 'That’s OP: subtract r' && tc[1].cue === 'OP first, by Pythagoras' && tc[2].cue === 'OP first, by Pythagoras' && tc[3].cue === 'That’s OP. Now PT' && tc[4].cue === 'OP is r + m' && tc[5].cue === 'They add to 180°' && tc[6].cue === 'They add to 180°' && tc[7].cue === 'Two right angles: 360° − 180°' && tc[8].cue === 'Two right angles: 360° − 180°' && tc[9].cue === 'That’s one tangent' && tc[10].cue === 'Two radii and two tangents' && tc[11].cue === 'PO is not a side', 'tangent L3: every new cue is exact');
  ok(tc.every(x => !!x.code) && new Set(tc.map(x => x.code)).size >= 11, 'tangent L3: each error has its own code');
  SHOWN.run(ok, 'tan', 300, it => ({ prompt: false, yes: [{}] }));
};
</script>
