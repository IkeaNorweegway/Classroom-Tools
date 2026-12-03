<script>
window.EXTRA = ok => {
  const M = MODEL, q = Q.q, R = p => M.toResp(p);
  const rawP = ts => { const a = [0, 0, 0, 0]; ts.forEach(t => { a[t.e] += t.c; }); return a; };
  // PO1 parts
  let badP1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genParts(0, 1), ts = it.ts, top = Math.max(...ts.map(t => t.e));
    if (![1, 2].includes(top) || ![2, 3].includes(ts.length) || ts[0].e !== top) badP1++;
    if (new Set(ts.map(t => t.e)).size !== ts.length) badP1++;
    if (ts.some(t => !t.c || Math.abs(t.c) > 9)) badP1++;
    if (!['degree', 'terms', 'constant', 'lead', 'coef'].includes(it.kind)) badP1++;
    if (it.kind === 'constant' && !ts.some(t => t.e === 0)) badP1++;
    if (it.kind === 'coef' && !ts.some(t => t.e === it.k && t.e > 0)) badP1++;
  }
  ok(badP1 === 0, 'parts L1: degree 1–2, 2–3 terms, highest first, ranges');
  const PF = ['udegree', 'uterms', 'uconst', 'ulead'], pc = {}, pm = { udegree: 'degree', uterms: 'terms', uconst: 'constant', ulead: 'lead' };
  let badP3 = 0, cancelD = 0, cancelT = 0, cancelL = 0, nD = 0, nT = 0, nL = 0, msgP = '';
  for (let i = 0; i < 800; i++) {
    const it = M.genParts(0, 3), ts = it.ts, p = rawP(ts); pc[it.form] = (pc[it.form] || 0) + 1;
    const bad = w => { badP3++; if (!msgP) msgP = w + ' ' + JSON.stringify(it); };
    if (!PF.includes(it.form) || it.kind !== pm[it.form]) bad('form');
    if (ts.length < 4 || ts.length > 6 || ts.some(t => t.e < 0 || t.e > 2 || !t.c || Math.abs(t.c) > 9)) bad('terms');
    if (!p.some(v => v) || [0, 1, 2, 3].some(e => p[e] !== it.p[e])) bad('p');
    const ans = M.partsAnswer(it);
    const top = Math.max(...[0, 1, 2, 3].filter(e => p[e]));
    if (it.kind === 'degree' && ans !== top) bad('degree');
    if (it.kind === 'terms' && ans !== p.filter(v => v).length) bad('count');
    if (it.kind === 'constant' && ans !== p[0]) bad('constant');
    if (it.kind === 'lead' && ans !== p[top]) bad('lead');
    if (it.form === 'udegree') {
      nD++;
      if (p[2] === 0) { cancelD++; if (p[1] === 0) bad('udegree cancel'); }
    }
    if (it.form === 'uterms') { nT++; if (p[0] === 0 || p[1] === 0) cancelT++; const cnt = p.filter(v => v).length; if (cnt < 1 || cnt > 3) bad('uterms count'); }
    if (it.form === 'uconst') {
      const cs = ts.filter(t => t.e === 0);
      if (cs.length !== 2 || cs[0].c === cs[1].c || p[0] === 0) bad('uconst');
    }
    if (it.form === 'ulead') {
      nL++;
      if (p[2] === 0) { cancelL++; const xs = ts.filter(t => t.e === 1); if (p[1] === 0 || xs.length !== 2) bad('ulead cancel'); }
    }
  }
  ok(badP3 === 0, 'parts L3: 4–6 terms, exponents 0–2, coefficients −9–9, p simplifies by plain arithmetic ' + msgP.slice(0, 180));
  ok(PF.every(f => pc[f] >= 100 && pc[f] <= 400), 'parts L3: each form 100–400 of 800 ' + JSON.stringify(pc));
  ok(cancelD > nD * .35 && cancelD < nD * .65 && cancelT > nT * .35 && cancelT < nT * .65 && cancelL > nL * .35 && cancelL < nL * .65, 'parts L3: cancelling pair about half the time (' + [cancelD, nD, cancelT, nT, cancelL, nL].join('/') + ')');
  ok(!M.genParts().form, 'parts: genParts() is level 2');
  const distP = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genParts(0, lv))); return s.size; };
  ok(distP(1) >= 25 && distP(2) >= 25 && distP(3) >= 25, 'parts: 25+ different items at every level');
  const dg = (c2, c1, c0) => [{ c: c2, e: 2 }, { c: -c2, e: 2 }, { c: c1, e: 1 }, { c: c0, e: 0 }];
  let dIt = { form: 'udegree', kind: 'degree', ts: dg(3, 4, 2) }; dIt.p = rawP(dIt.ts);
  ok(M.checkParts(dIt, { n: q(2) }).code === 'cancel' && M.checkParts(dIt, { n: q(2) }).cue === 'Simplify first: x² cancels', 'parts L3 udegree: 2 for a cancelling x² named');
  let d2 = { form: 'udegree', kind: 'degree', ts: [{ c: 1, e: 2 }, { c: 2, e: 1 }, { c: 3, e: 0 }, { c: 1, e: 1 }] }; d2.p = rawP(d2.ts);
  ok(M.checkParts(d2, { n: q(3) }).code === 'count' && M.checkParts(d2, { n: q(3) }).cue === 'Degree is an exponent, not a count', 'parts L3 udegree: number of terms named');
  let tIt = { form: 'uterms', kind: 'terms', ts: [{ c: 3, e: 1 }, { c: -3, e: 1 }, { c: 2, e: 0 }, { c: 1, e: 0 }] }; tIt.p = rawP(tIt.ts);
  ok(M.checkParts(tIt, { n: q(4) }).code === 'written' && M.checkParts(tIt, { n: q(4) }).cue === 'Collect like terms first', 'parts L3 uterms: written count named');
  ok(M.checkParts(tIt, { n: q(2) }).code === 'pair' && M.checkParts(tIt, { n: q(2) }).cue === 'A pair that cancels is gone', 'parts L3 uterms: one too many named');
  let cIt = { form: 'uconst', kind: 'constant', ts: [{ c: 3, e: 0 }, { c: 2, e: 1 }, { c: -1, e: 2 }, { c: 4, e: 0 }] }; cIt.p = rawP(cIt.ts);
  ok(M.checkParts(cIt, { n: q(3) }).code === 'one' && M.checkParts(cIt, { n: q(3) }).cue === 'Add both constants', 'parts L3 uconst: one constant named');
  ok(M.checkParts(cIt, { n: q(-7) }).code === 'sign' && M.checkParts(cIt, { n: q(-7) }).cue === 'Keep its sign', 'parts L3 uconst: sign named');
  let lIt = { form: 'ulead', kind: 'lead', ts: [{ c: 1, e: 1 }, { c: 3, e: 2 }, { c: 2, e: 2 }, { c: 4, e: 0 }] }; lIt.p = rawP(lIt.ts);
  ok(M.checkParts(lIt, { n: q(3) }).code === 'onex' && M.checkParts(lIt, { n: q(3) }).cue === 'Collect the like terms first', 'parts L3 ulead: one x² coefficient named');
  ok(M.checkParts(lIt, { n: q(1) }).code === 'first' && M.checkParts(lIt, { n: q(1) }).cue === 'Leading = highest degree term', 'parts L3 ulead: first-written coefficient named');
  ok(M.checkParts(lIt, { n: q(-5) }).code === 'sign' && M.checkParts(lIt, { n: q(-5) }).cue === 'Keep its sign', 'parts L3 ulead: sign named');
  SHOWN.run(ok, 'parts', 300, it => ({ yes: [{ x: 2 }, { x: -3 }], want: v => { const p = it.p; return p[0] + p[1] * v.x + p[2] * v.x * v.x; }, prompt: false }));
  // PO2 like terms
  let badL1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genLike(0, 1), ts = it.groups[0], es = new Set(ts.map(t => t.e));
    if (ts.length < 3 || ts.length > 4 || ts.some(t => t.c < 1 || t.c > 5)) badL1++;
    if (es.size !== 2 || !([...es].every(e => [0, 1].includes(e)) || [...es].every(e => [1, 2].includes(e)))) badL1++;
    if (ts.reduce((s, t) => s + t.c, 0) > 18) badL1++;
  }
  ok(badL1 === 0, 'like L1: 3–4 positive terms, two neighbouring exponents, 18 tiles or fewer');
  const L2F = ['tiles', 'xy', 'miss'], lc = {};
  let badL3 = 0, msgL = '';
  for (let i = 0; i < 800; i++) {
    const it = M.genLike(0, 3); lc[it.form] = (lc[it.form] || 0) + 1;
    const bad = w => { badL3++; if (!msgL) msgL = w + ' ' + JSON.stringify(it); };
    if (!L2F.includes(it.form)) { bad('form'); continue; }
    if (it.form === 'tiles') {
      const ts = it.groups[0], tiles = ts.reduce((s, t) => s + Math.abs(t.c), 0);
      if (tiles < 8 || tiles > 18) bad('tiles count');
      if (![0, 1, 2].every(e => ts.some(t => t.e === e))) bad('shapes');
      if (![0, 1, 2].some(e => ts.some(t => t.e === e && t.c > 0) && ts.some(t => t.e === e && t.c < 0))) bad('pair');
      if ([0, 1, 2, 3].some(e => it.p[e] !== rawP(ts)[e])) bad('p');
    }
    if (it.form === 'xy') {
      const ts = it.ts, nx = ts.filter(t => t.v === 'x').length, ny = ts.filter(t => t.v === 'y').length;
      if (ts.length < 5 || ts.length > 6 || nx < 2 || ny < 2 || !ts.some(t => t.v === '')) bad('xy terms');
      if (ts.some(t => !t.c || Math.abs(t.c) > 9)) bad('xy range');
      const a = ts.filter(t => t.v === 'x').reduce((s, t) => s + t.c, 0), b = ts.filter(t => t.v === 'y').reduce((s, t) => s + t.c, 0), k = ts.filter(t => t.v === '').reduce((s, t) => s + t.c, 0);
      if (!a || !b || !k || it.a !== a || it.b !== b || it.k !== k || it.p[0] !== k || it.p[1] !== a || it.p[2] !== b) bad('xy answer');
    }
    if (it.form === 'miss') {
      const ts = it.ts, hs = ts.filter(t => t.e === it.hide);
      if (ts.length < 4 || ts.length > 5 || ![1, 2].includes(it.hide) || hs.length !== 2) bad('miss shape');
      if (!it.n || Math.abs(it.n) > 9) bad('miss n');
      const p = rawP(ts);
      if (!p.some(v => v) || !p[it.hide] || [0, 1, 2, 3].some(e => p[e] !== it.p[e])) bad('miss p');
      if (hidIdx({ ts, hide: it.hide }) < 1) bad('miss first');
    }
  }
  ok(badL3 === 0, 'like L3: tiles 8–18 with a zero pair, xy 5–6 terms, miss 4–5 terms and a hidden like term ' + msgL.slice(0, 180));
  ok(L2F.every(f => lc[f] >= 100 && lc[f] <= 400), 'like L3: each form 100–400 of 800 ' + JSON.stringify(lc));
  ok(!M.genLike().form, 'like: genLike() is level 2');
  const distL = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genLike(0, lv))); return s.size; };
  ok(distL(1) >= 25 && distL(2) >= 25 && distL(3) >= 25, 'like: 25+ different items at every level');
  const xyIt = { form: 'xy', ts: [{ c: 3, v: 'x' }, { c: 2, v: 'y' }, { c: -1, v: 'x' }, { c: 4, v: 'y' }, { c: 5, v: '' }], a: 2, b: 6, k: 5, p: [5, 2, 6, 0] };
  ok(M.checkCollect(xyIt, { a: q(8), b: q(0), k: q(5) }).code === 'together' && M.checkCollect(xyIt, { a: q(8), b: q(0), k: q(5) }).cue === 'x and y are not alike', 'like L3 xy: x and y added together named');
  ok(M.checkCollect(xyIt, { a: q(4), b: q(6), k: q(5) }).code === 'abs' && M.checkCollect(xyIt, { a: q(4), b: q(6), k: q(5) }).cue === 'Keep each sign', 'like L3 xy: sizes without signs named');
  ok(M.checkCollect(xyIt, { a: q(2), b: q(-6), k: q(5) }).code === 'sign' && M.checkCollect(xyIt, { a: q(2), b: q(-6), k: q(5) }).cue === 'Check each sign', 'like L3 xy: one sign turned named');
  const msIt = { form: 'miss', ts: [{ c: 3, e: 2 }, { c: 4, e: 1 }, { c: -2, e: 0 }, { c: 5, e: 1 }], hide: 1, n: 5, p: [-2, 9, 3, 0] };
  ok(M.checkCollect(msIt, { n: q(9) }).code === 'result' && M.checkCollect(msIt, { n: q(9) }).cue === 'Take away the terms you can see', 'like L3 miss: result coefficient named');
  ok(M.checkCollect(msIt, { n: q(13) }).code === 'addvis' && M.checkCollect(msIt, { n: q(13) }).cue === 'Take away the terms you can see', 'like L3 miss: result plus the visible term named');
  ok(M.checkCollect(msIt, { n: q(-5) }).code === 'sign' && M.checkCollect(msIt, { n: q(-5) }).cue === 'Check the sign', 'like L3 miss: sign named');
  ok(M.checkCollect(msIt, { n: q(-1) }).code === 'otherpow' && M.checkCollect(msIt, { n: q(-1) }).cue === 'Use the same power of x', 'like L3 miss: other power named');
  SHOWN.run(ok, 'like', 300, it => it.form === 'xy' ? ({ yes: [{ x: 2, y: 3 }, { x: -1, y: 4 }], want: v => it.a * v.x + it.b * v.y + it.k }) : it.form === 'miss' ? ({ yes: [{ x: 2 }, { x: -3 }], sub: [['?', '(' + it.n + ')']] }) : null);
  // PO3 add
  let badA1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genAdd(0, 1), A = it.groups[0], B = it.groups[1];
    const ea = A.map(t => t.e).sort().join(), eb = B.map(t => t.e).sort().join();
    if (A.length !== 2 || B.length !== 2 || ea !== eb) badA1++;
    if (A.concat(B).some(t => t.c < 1 || t.c > 4)) badA1++;
    if ([0, 1, 2, 3].some(e => it.p[e] !== rawP(A)[e] + rawP(B)[e])) badA1++;
  }
  ok(badA1 === 0, 'add L1: two terms in each bracket, the same two exponents, 1–4 positive');
  const A3F = ['mult', 'peri', 'miss'], ac = {};
  let badA3 = 0, msgA = '', x2n = 0, perin = 0;
  for (let i = 0; i < 800; i++) {
    const it = M.genAdd(0, 3); ac[it.form] = (ac[it.form] || 0) + 1;
    const bad = w => { badA3++; if (!msgA) msgA = w + ' ' + JSON.stringify(it); };
    if (!A3F.includes(it.form)) { bad('form'); continue; }
    if (it.form === 'mult') {
      if (it.k < 2 || it.k > 5 || it.m < 1 || it.m > 4 || it.k === it.m) bad('mult range');
      if (it.groups.some(g => g.length < 2 || g.length > 3 || g.some(t => !t.c || Math.abs(t.c) > 6))) bad('mult terms');
      const q = rawP(it.groups[0]).map(v => v * it.k).map((v, e) => v + rawP(it.groups[1])[e] * it.m);
      if ([0, 1, 2, 3].some(e => q[e] !== it.p[e])) bad('mult p');
    }
    if (it.form === 'peri') {
      perin++;
      const want = it.shape === 'rect' ? 2 : 3;
      if (!['rect', 'tri'].includes(it.shape) || it.groups.length !== want) bad('peri shape');
      if (it.groups.some(g => g.length !== 2 || ![1, 2].includes(g[0].e) || g[1].e !== 0 || g[1].c < -5 || g[1].c > 9 || !g[1].c || g[0].c < 1 || g[0].c > 6)) bad('peri side');
      if (it.groups.some(g => g[0].e === 2)) x2n++;
      let q = [0, 0, 0, 0];
      it.groups.forEach(g => { const f = it.shape === 'rect' ? 2 : 1; q = q.map((v, e) => v + rawP(g)[e] * f); });
      if ([0, 1, 2, 3].some(e => q[e] !== it.p[e])) bad('peri p');
    }
    if (it.form === 'miss') {
      if (it.A.length < 2 || it.A.length > 3 || it.A.some(t => !t.c || Math.abs(t.c) > 6)) bad('miss A');
      const cc = rawP(it.C);
      if ([0, 1, 2, 3].some(e => cc[e] !== rawP(it.A)[e] + it.p[e])) bad('miss C');
      if (!it.C.length || !cc.some(v => v) || typeof it.first !== 'boolean') bad('miss total');
    }
  }
  ok(badA3 === 0, 'add L3: mult, perimeters and missing polynomials with exact answers ' + msgA.slice(0, 180));
  ok(A3F.every(f => ac[f] >= 100 && ac[f] <= 400), 'add L3: each form 100–400 of 800 ' + JSON.stringify(ac));
  ok(x2n > perin * .15 && x2n < perin * .4, 'add L3 peri: an x² side about one item in four (' + x2n + '/' + perin + ')');
  ok(!M.genAdd().form, 'add: genAdd() is level 2');
  const distA = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genAdd(0, lv))); return s.size; };
  ok(distA(1) >= 25 && distA(2) >= 25 && distA(3) >= 25, 'add: 25+ different items at every level');
  const amIt = { form: 'mult', k: 3, m: 2, groups: [[{ c: 2, e: 2 }, { c: -1, e: 0 }], [{ c: 4, e: 1 }, { c: 3, e: 0 }]], p: [3, 8, 6, 0] };
  ok(M.checkCollect(amIt, R([2, 4, 2, 0])).code === 'add' && M.checkCollect(amIt, R([2, 4, 2, 0])).cue === 'Multiply each bracket first', 'add L3 mult: brackets added unscaled named');
  ok(M.checkCollect(amIt, R([2, 8, 6, 0])).code === 'firstonly' && M.checkCollect(amIt, R([2, 8, 6, 0])).cue === 'Multiply every term inside', 'add L3 mult: first term only named');
  ok(M.checkCollect(amIt, R([0, 4, 6, 0])).code === 'second' && M.checkCollect(amIt, R([0, 4, 6, 0])).cue === 'Multiply the second bracket too', 'add L3 mult: second bracket unscaled named');
  ok(M.checkCollect(amIt, R([3, -8, 6, 0])).code === 'sign' && M.checkCollect(amIt, R([3, -8, 6, 0])).cue === 'Check each sign', 'add L3 mult: sign named');
  const arIt = { form: 'peri', shape: 'rect', groups: [[{ c: 3, e: 1 }, { c: 2, e: 0 }], [{ c: 1, e: 1 }, { c: -1, e: 0 }]], p: [2, 8, 0, 0] };
  ok(M.checkCollect(arIt, R([1, 4, 0, 0])).code === 'sides' && M.checkCollect(arIt, R([1, 4, 0, 0])).cue === 'Four sides: two of each', 'add L3 rect: one of each side named');
  ok(M.checkCollect(arIt, R([3, 7, 0, 0])).code === 'sides' && M.checkCollect(arIt, R([3, 7, 0, 0])).cue === 'Four sides: two of each', 'add L3 rect: one side doubled named');
  const atIt = { form: 'peri', shape: 'tri', groups: [[{ c: 3, e: 1 }, { c: 2, e: 0 }], [{ c: 1, e: 1 }, { c: -1, e: 0 }], [{ c: 2, e: 1 }, { c: 3, e: 0 }]], p: [4, 6, 0, 0] };
  ok(M.checkCollect(atIt, R([1, 4, 0, 0])).code === 'sides' && M.checkCollect(atIt, R([1, 4, 0, 0])).cue === 'Add all three sides', 'add L3 tri: two sides only named');
  const amsIt = { form: 'miss', A: [{ c: 3, e: 2 }, { c: 2, e: 0 }], C: [{ c: 3, e: 2 }, { c: 1, e: 1 }, { c: -2, e: 0 }], first: false, p: [-4, 1, 0, 0] };
  ok(M.checkCollect(amsIt, R([0, 1, 6, 0])).code === 'add' && M.checkCollect(amsIt, R([0, 1, 6, 0])).cue === 'Subtract to find the missing one', 'add L3 miss: total plus the part named');
  ok(M.checkCollect(amsIt, R([4, -1, 0, 0])).code === 'reversed' && M.checkCollect(amsIt, R([4, -1, 0, 0])).cue === 'Start from the total', 'add L3 miss: part minus total named');
  ok(M.checkCollect(amsIt, R([0, 1, 0, 0])).code === 'firstonly' && M.checkCollect(amsIt, R([0, 1, 0, 0])).cue === 'Subtract every term', 'add L3 miss: first term only turned named');
  const pTxt = p => MODEL.pTerms(p).map((t, i) => { const a = Math.abs(t.c), body = (a === 1 && t.e > 0 ? '' : a) + (t.e ? 'x' + (t.e === 2 ? '²' : '') : ''); return (i === 0 ? (t.c < 0 ? '−' : '') : (t.c < 0 ? '− ' : '+ ')) + body; }).join(' ');
  SHOWN.run(ok, 'add', 300, it => ({ yes: [{ x: 2 }, { x: -3 }], want: v => { const p = it.p; return p[0] + p[1] * v.x + p[2] * v.x * v.x; }, sub: it.form === 'miss' ? [['?', '(' + pTxt(it.p) + ')']] : undefined, prompt: it.form === 'peri' ? false : undefined }));
  // PO4 subtract
  let badS1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genSub(0, 1), A = it.groups[0], B = it.groups[1];
    if (A.length !== 2 || B.length !== 2 || A.map(t => t.e).sort().join() !== B.map(t => t.e).sort().join()) badS1++;
    if (A.concat(B).some(t => t.c < 1 || t.c > 4)) badS1++;
    if ([0, 1, 2, 3].some(e => it.p[e] !== rawP(A)[e] - rawP(B)[e])) badS1++;
  }
  ok(badS1 === 0, 'sub L1: two terms in each bracket, the same two exponents, 1–4 positive');
  const S3F = ['mult', 'three', 'miss'], sc = {};
  let badS3 = 0, msgS = '';
  for (let i = 0; i < 800; i++) {
    const it = M.genSub(0, 3); sc[it.form] = (sc[it.form] || 0) + 1;
    const bad = w => { badS3++; if (!msgS) msgS = w + ' ' + JSON.stringify(it); };
    if (!S3F.includes(it.form)) { bad('form'); continue; }
    if (it.form === 'mult') {
      if (it.k < 1 || it.k > 4 || it.m < 2 || it.m > 5) bad('mult range');
      if (it.groups.some(g => g.length < 2 || g.length > 3 || g.some(t => !t.c || Math.abs(t.c) > 6)) || !it.groups[1].some(t => t.c < 0)) bad('mult terms');
      const q = rawP(it.groups[0]).map(v => v * it.k).map((v, e) => v - rawP(it.groups[1])[e] * it.m);
      if ([0, 1, 2, 3].some(e => q[e] !== it.p[e])) bad('mult p');
    }
    if (it.form === 'three') {
      if (it.groups.length !== 3 || it.groups.some(g => g.length !== 2 || g.some(t => !t.c || Math.abs(t.c) > 6))) bad('three terms');
      if (!(it.groups[1].some(t => t.c < 0) || it.groups[2].some(t => t.c < 0))) bad('three negative');
      const q = rawP(it.groups[0]).map((v, e) => v - rawP(it.groups[1])[e] - rawP(it.groups[2])[e]);
      if ([0, 1, 2, 3].some(e => q[e] !== it.p[e])) bad('three p');
    }
    if (it.form === 'miss') {
      if (it.A.length < 2 || it.A.length > 3 || it.A.some(t => !t.c || Math.abs(t.c) > 6)) bad('miss A');
      if (it.p.filter(v => v).length < 2 || it.p.filter(v => v).length > 3 || !it.p.some(v => v < 0)) bad('miss answer');
      const cc = rawP(it.C);
      if ([0, 1, 2, 3].some(e => cc[e] !== rawP(it.A)[e] - it.p[e])) bad('miss C');
      if (!it.C.length || !cc.some(v => v)) bad('miss total');
    }
  }
  ok(badS3 === 0, 'sub L3: mult, three brackets and missing polynomials with exact answers ' + msgS.slice(0, 180));
  ok(S3F.every(f => sc[f] >= 100 && sc[f] <= 400), 'sub L3: each form 100–400 of 800 ' + JSON.stringify(sc));
  ok(!M.genSub().form, 'sub: genSub() is level 2');
  const distS = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genSub(0, lv))); return s.size; };
  ok(distS(1) >= 25 && distS(2) >= 25 && distS(3) >= 25, 'sub: 25+ different items at every level');
  const smIt = { form: 'mult', k: 2, m: 3, groups: [[{ c: 3, e: 1 }, { c: -1, e: 0 }], [{ c: 1, e: 1 }, { c: -4, e: 0 }]], p: [10, 3, 0, 0] };
  ok(M.checkSub(smIt, R([-14, 9, 0, 0])).code === 'plus' && M.checkSub(smIt, R([-14, 9, 0, 0])).cue === 'The minus goes to every term', 'sub L3 mult: added instead of subtracted named');
  ok(M.checkSub(smIt, R([-14, 3, 0, 0])).code === 'firstonly' && M.checkSub(smIt, R([-14, 3, 0, 0])).cue === 'The minus goes to every term', 'sub L3 mult: first term only turned named');
  ok(M.checkSub(smIt, R([2, 5, 0, 0])).code === 'unscaled' && M.checkSub(smIt, R([2, 5, 0, 0])).cue === 'Multiply the second bracket too', 'sub L3 mult: second bracket unscaled named');
  ok(M.checkSub(smIt, R([3, 2, 0, 0])).code === 'raw' && M.checkSub(smIt, R([3, 2, 0, 0])).cue === 'Multiply each bracket first', 'sub L3 mult: neither bracket scaled named');
  const stIt = { form: 'three', groups: [[{ c: 3, e: 2 }, { c: 1, e: 0 }], [{ c: -2, e: 1 }, { c: 4, e: 0 }], [{ c: 5, e: 2 }, { c: -1, e: 0 }]], p: [-2, 2, -2, 0] };
  ok(M.checkSub(stIt, R([-4, 2, 8, 0])).code === 'both' && M.checkSub(stIt, R([-4, 2, 8, 0])).cue === 'Both brackets change sign', 'sub L3 three: second minus read as plus named');
  ok(M.checkSub(stIt, R([4, -2, 8, 0])).code === 'plus' && M.checkSub(stIt, R([4, -2, 8, 0])).cue === 'The minus goes to every term', 'sub L3 three: both brackets added named');
  ok(M.checkSub(stIt, R([4, 2, -2, 0])).code === 'firstonly' && M.checkSub(stIt, R([4, 2, -2, 0])).cue === 'The minus goes to every term', 'sub L3 three: first terms only turned named');
  const smsIt = { form: 'miss', A: [{ c: 3, e: 2 }, { c: 2, e: 0 }], C: [{ c: 3, e: 2 }, { c: -1, e: 1 }, { c: 6, e: 0 }], p: [-4, 1, 0, 0] };
  ok(M.checkSub(smsIt, R([4, -1, 0, 0])).code === 'reversed' && M.checkSub(smsIt, R([4, -1, 0, 0])).cue === 'First minus answer, not the reverse', 'sub L3 miss: result minus first named');
  ok(M.checkSub(smsIt, R([8, -1, 6, 0])).code === 'add' && M.checkSub(smsIt, R([8, -1, 6, 0])).cue === 'Subtract to find the missing one', 'sub L3 miss: first plus result named');
  SHOWN.run(ok, 'sub', 300, it => ({ yes: [{ x: 2 }, { x: -3 }], want: v => { const p = it.p; return p[0] + p[1] * v.x + p[2] * v.x * v.x; }, sub: it.form === 'miss' ? [['?', '(' + pTxt(it.p) + ')']] : undefined }));
  // PO5 monomial ·
  const mulT = (A, B) => { const o = [0, 0, 0, 0]; A.forEach(a => B.forEach(b => { o[a.e + b.e] += a.c * b.c; })); return o; };
  let badM1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genMono(0, 1), m = it.m, P = it.P;
    if (P.length !== 2 || P[0].e !== 1 || P[1].e !== 0) badM1++;
    if (m.e === 0) {
      if (m.c < 2 || m.c > 6 || P.some(t => t.c < 1 || t.c > 9)) badM1++;
    } else {
      if (![1, 2, 3].includes(m.c) || P[0].c < 1 || P[0].c > 5 || P[1].c < 1 || P[1].c > 9) badM1++;
    }
    if ([0, 1, 2, 3].some(e => it.p[e] !== mulT([m], P)[e])) badM1++;
  }
  ok(badM1 === 0, 'mono L1: a number or x–3x times a linear bracket, positive ranges');
  const M3F = ['tri', 'two', 'cut'], mc = {};
  let badM3 = 0, msgM = '';
  for (let i = 0; i < 800; i++) {
    const it = M.genMono(0, 3); mc[it.form] = (mc[it.form] || 0) + 1;
    const bad = w => { badM3++; if (!msgM) msgM = w + ' ' + JSON.stringify(it); };
    if (!M3F.includes(it.form)) { bad('form'); continue; }
    if (it.form === 'tri') {
      if (it.m.e !== 1 || Math.abs(it.m.c) < 2 || Math.abs(it.m.c) > 5) bad('tri m');
      if (it.P.length !== 3 || it.P.map(t => t.e).sort().join() !== '0,1,2' || it.P.some(t => !t.c || Math.abs(t.c) > 6)) bad('tri P');
      if (!it.P.some(t => t.c < 0) || [0, 1, 2, 3].some(e => it.p[e] !== mulT([it.m], it.P)[e])) bad('tri p');
    }
    if (it.form === 'two') {
      if (it.m[0].e !== 1 || it.m[0].c < 2 || it.m[0].c > 5) bad('two m1');
      const m2 = it.m[1];
      if (!((m2.e === 0 && Math.abs(m2.c) >= 2 && Math.abs(m2.c) <= 5) || (m2.e === 1 && m2.c >= 2 && m2.c <= 5))) bad('two m2');
      if (it.P.some(P => P.length !== 2 || P[0].e !== 1 || P[1].e !== 0 || P.some(t => !t.c || Math.abs(t.c) > 6))) bad('two P');
      if (!['+', '−'].includes(it.op)) bad('two op');
      const a = mulT([it.m[0]], it.P[0]), b = mulT([it.m[1]], it.P[1]);
      const q = it.op === '+' ? a.map((v, e) => v + b[e]) : a.map((v, e) => v - b[e]);
      if ([0, 1, 2, 3].some(e => q[e] !== it.p[e])) bad('two p');
    }
    if (it.form === 'cut') {
      if (it.W.length !== 2 || it.W[0].e !== 1 || it.W[1].e !== 0 || it.W[0].c < 2 || it.W[0].c > 5 || it.W[1].c < 2 || it.W[1].c > 9) bad('cut W');
      if (it.H.length !== 1 || it.H[0].e !== 1 || it.H[0].c < 2 || it.H[0].c > 5) bad('cut H');
      if (it.w.length !== 1 || it.w[0].e !== 1 || ![1, 2].includes(it.w[0].c)) bad('cut w');
      if (!(it.h.length === 1 && ((it.h[0].e === 0 && it.h[0].c >= 2 && it.h[0].c <= 5) || (it.h[0].e === 1 && it.h[0].c === 1)))) bad('cut h');
      const q = mulT(it.W, it.H).map((v, e) => v - mulT(it.w, it.h)[e]);
      if ([0, 1, 2, 3].some(e => q[e] !== it.p[e]) || !it.p.some(v => v)) bad('cut p');
      if (it.p[1] < 0 || it.p[2] < 0) bad('cut negative');
    }
  }
  ok(badM3 === 0, 'mono L3: tri, two brackets and the cut corner with exact answers ' + msgM.slice(0, 180));
  ok(M3F.every(f => mc[f] >= 100 && mc[f] <= 400), 'mono L3: each form 100–400 of 800 ' + JSON.stringify(mc));
  ok(!M.genMono().form, 'mono: genMono() is level 2');
  const distM = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genMono(0, lv))); return s.size; };
  ok(distM(1) >= 25 && distM(2) >= 25 && distM(3) >= 25, 'mono: 25+ different items at every level');
  const mtIt = { form: 'two', m: [{ c: 2, e: 1 }, { c: 3, e: 1 }], P: [[{ c: 3, e: 1 }, { c: 4, e: 0 }], [{ c: 1, e: 1 }, { c: 2, e: 0 }]], op: '−', p: [0, 2, 3, 0] };
  ok(M.checkMono(mtIt, R([2, 0, 3, 0])).code === 'firstonly' && M.checkMono(mtIt, R([2, 0, 3, 0])).cue === 'Multiply every term inside', 'mono L3 two: first term only named');
  ok(M.checkMono(mtIt, R([0, 14, 9, 0])).code === 'plus' && M.checkMono(mtIt, R([0, 14, 9, 0])).cue === 'The minus goes to every term', 'mono L3 two: second bracket not turned named');
  ok(M.checkMono(mtIt, R([0, 14, 3, 0])).code === 'firstturn' && M.checkMono(mtIt, R([0, 14, 3, 0])).cue === 'The minus goes to every term', 'mono L3 two: first term of second turned named');
  ok(M.checkMono(mtIt, R([0, 5, 0, 0])).code === 'xx' && M.checkMono(mtIt, R([0, 5, 0, 0])).cue === 'x · x = x², exponents add', 'mono L3 two: x times x left as x named');
  ok(M.checkMono(mtIt, R([0, -2, -3, 0])).code === 'sign' && M.checkMono(mtIt, R([0, -2, -3, 0])).cue === 'Check signs: − · − = +', 'mono L3 two: sign named');
  const mcIt = { form: 'cut', W: [{ c: 3, e: 1 }, { c: 2, e: 0 }], H: [{ c: 4, e: 1 }], w: [{ c: 1, e: 1 }], h: [{ c: 5, e: 0 }], p: [0, 3, 12, 0] };
  ok(M.checkMono(mcIt, R([0, 8, 12, 0])).code === 'whole' && M.checkMono(mcIt, R([0, 8, 12, 0])).cue === 'Take away the cut corner', 'mono L3 cut: whole rectangle named');
  ok(M.checkMono(mcIt, R([0, 13, 12, 0])).code === 'added' && M.checkMono(mcIt, R([0, 13, 12, 0])).cue === 'Cut out: subtract', 'mono L3 cut: corner added named');
  ok(M.checkMono(mcIt, R([2, -5, 12, 0])).code === 'firstonly' && M.checkMono(mcIt, R([2, -5, 12, 0])).cue === 'Multiply every term inside', 'mono L3 cut: constant not multiplied named');
  SHOWN.run(ok, 'mono', 300, it => ({ yes: [{ x: 2 }, { x: -3 }], want: v => { const p = it.p; return p[0] + p[1] * v.x + p[2] * v.x * v.x + p[3] * v.x * v.x * v.x; }, prompt: it.form === 'cut' ? false : undefined }));
  // PO6 binomial ·
  let badB1 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genBin(0, 1);
    if (it.p !== 1 || it.s !== 1 || it.a < 1 || it.a > 9 || it.b < 1 || it.b > 9) badB1++;
    if (it.r[0] !== it.a * it.b || it.r[1] !== it.a + it.b || it.r[2] !== 1 || it.r[3] !== 0) badB1++;
  }
  ok(badB1 === 0, 'binomial L1: (x + a)(x + b), 1–9 positive, exact answer');
  const B3F = ['sq', 'coef', 'mult', 'less'], bc = {};
  let sqOne = 0, sqN = 0;
  let badB3 = 0, msgB = '';
  for (let i = 0; i < 800; i++) {
    const it = M.genBin(0, 3); bc[it.form] = (bc[it.form] || 0) + 1;
    const bad = w => { badB3++; if (!msgB) msgB = w + ' ' + JSON.stringify(it); };
    if (!B3F.includes(it.form)) { bad('form'); continue; }
    if (it.form === 'sq') {
      sqN++; if (it.p === 1) sqOne++;
      if (it.p < 1 || it.p > 5 || !it.a || Math.abs(it.a) > 9) bad('sq range');
      if (it.r[0] !== it.a * it.a || it.r[1] !== 2 * it.p * it.a || it.r[2] !== it.p * it.p) bad('sq r');
    }
    if (it.form === 'coef') {
      if (it.p < 2 || it.p > 5 || it.s < 2 || it.s > 5 || !it.a || !it.b || Math.abs(it.a) > 6 || Math.abs(it.b) > 6 || (it.a > 0 && it.b > 0)) bad('coef range');
      if (it.r[0] !== it.a * it.b || it.r[1] !== it.p * it.b + it.a * it.s || it.r[2] !== it.p * it.s) bad('coef r');
    }
    if (it.form === 'mult') {
      if (![2, 3, -2, -3, -1].includes(it.k) || !it.a || !it.b || Math.abs(it.a) > 6 || Math.abs(it.b) > 6) bad('mult range');
      if (it.r[0] !== it.k * it.a * it.b || it.r[1] !== it.k * (it.a + it.b) || it.r[2] !== it.k) bad('mult r');
    }
    if (it.form === 'less') {
      if (!it.a || !it.b || Math.abs(it.a) > 6 || Math.abs(it.b) > 6 || it.c < 1 || it.c > 6 || !it.d || Math.abs(it.d) > 9) bad('less range');
      if (it.r[0] !== it.a * it.b - it.d || it.r[1] !== it.a + it.b - it.c || it.r[2] !== 1) bad('less r');
    }
  }
  ok(badB3 === 0, 'binomial L3: square, two coefficients, k outside and a subtracted bracket, exact answers ' + msgB.slice(0, 180));
  ok(B3F.every(f => bc[f] >= 100 && bc[f] <= 400), 'binomial L3: each form 100–400 of 800 ' + JSON.stringify(bc));
  ok(sqOne > sqN * .25 && sqOne < sqN * .42, 'binomial L3 sq: p = 1 about a third of the time (' + sqOne + '/' + sqN + ')');
  ok(!M.genBin().form, 'binomial: genBin() is level 2');
  const distB = lv => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(JSON.stringify(M.genBin(0, lv))); return s.size; };
  ok(distB(1) >= 25 && distB(2) >= 25 && distB(3) >= 25, 'binomial: 25+ different items at every level');
  const sqIt = { form: 'sq', p: 3, a: -2, r: [4, -12, 9, 0] };
  ok(M.checkBin(sqIt, R([4, 0, 9, 0])).code === 'dropped' && M.checkBin(sqIt, R([4, 0, 9, 0])).cue === 'Square means two brackets', 'binomial L3 sq: middle dropped named');
  ok(M.checkBin(sqIt, R([4, -6, 9, 0])).code === 'onemid' && M.checkBin(sqIt, R([4, -6, 9, 0])).cue === 'Add both x boxes', 'binomial L3 sq: one middle box named');
  ok(M.checkBin(sqIt, R([4, -12, 3, 0])).code === 'pnotsq' && M.checkBin(sqIt, R([4, -12, 3, 0])).cue === 'Square the 3 too', 'binomial L3 sq: x coefficient not squared named');
  ok(M.checkBin(sqIt, R([4, 12, 9, 0])).code === 'sign' && M.checkBin(sqIt, R([4, 12, 9, 0])).cue === 'Check signs: − · − = +', 'binomial L3 sq: sign named');
  const cbIt = { form: 'coef', p: 2, s: 3, a: 4, b: -1, r: [-4, 10, 6, 0] };
  ok(M.checkBin(cbIt, R([-4, 0, 6, 0])).code === 'middle', 'binomial L3 coef: middle dropped named');
  ok(M.checkBin(cbIt, R([-4, -2, 6, 0])).code === 'onemid', 'binomial L3 coef: one middle box named');
  ok(M.checkBin(cbIt, R([-4, -10, 6, 0])).code === 'sign', 'binomial L3 coef: sign named');
  const bmIt = { form: 'mult', k: -2, a: 3, b: 5, r: [-30, -16, -2, 0] };
  ok(M.checkBin(bmIt, R([15, 8, 1, 0])).code === 'noK' && M.checkBin(bmIt, R([15, 8, 1, 0])).cue === 'Multiply by −2 too', 'binomial L3 mult: outside factor left out named');
  ok(M.checkBin(bmIt, R([15, 8, -2, 0])).code === 'onlyx2' && M.checkBin(bmIt, R([15, 8, -2, 0])).cue === 'Every term · −2', 'binomial L3 mult: x² term only scaled named');
  ok(M.checkBin(bmIt, R([60, 32, 4, 0])).code === 'k2' && M.checkBin(bmIt, R([60, 32, 4, 0])).cue === 'Multiply only one bracket', 'binomial L3 mult: both brackets scaled named');
  ok(M.checkBin(bmIt, R([-30, 0, -2, 0])).code === 'dropped' && M.checkBin(bmIt, R([-30, 0, -2, 0])).cue === 'Four boxes: keep the middle', 'binomial L3 mult: middle dropped named');
  ok(M.checkBin(bmIt, R([30, 16, -2, 0])).code === 'sign' && M.checkBin(bmIt, R([30, 16, -2, 0])).cue === 'Check each sign', 'binomial L3 mult: sign named');
  const blIt = { form: 'less', a: 3, b: 5, c: 2, d: 4, r: [11, 6, 1, 0] };
  ok(M.checkBin(blIt, R([19, 10, 1, 0])).code === 'added' && M.checkBin(blIt, R([19, 10, 1, 0])).cue === 'The minus goes to every term', 'binomial L3 less: second bracket added named');
  ok(M.checkBin(blIt, R([19, 6, 1, 0])).code === 'dnot' && M.checkBin(blIt, R([19, 6, 1, 0])).cue === 'The minus goes to every term', 'binomial L3 less: constant not turned named');
  ok(M.checkBin(blIt, R([11, -2, 1, 0])).code === 'dropped' && M.checkBin(blIt, R([11, -2, 1, 0])).cue === 'Four boxes: keep the middle', 'binomial L3 less: middle dropped named');
  SHOWN.run(ok, 'bin', 300, it => ({ yes: [{ x: 2 }, { x: -3 }], want: v => { const p = it.r; return p[0] + p[1] * v.x + p[2] * v.x * v.x + p[3] * v.x * v.x * v.x; } }));
  let it = { ts: [{ c: 3, e: 1 }, { c: -5, e: 0 }, { c: 4, e: 2 }], kind: 'degree' };
  ok(M.checkParts(it, { n: q(1) }).code === 'first', 'parts: degree from the first term named');
  ok(M.checkParts(it, { n: q(4) }).code === 'coef', 'parts: coefficient given as degree named');
  it.kind = 'lead'; ok(M.checkParts(it, { n: q(3) }).code === 'first', 'parts: leading coefficient from first term named');
  it.kind = 'constant'; ok(M.checkParts(it, { n: q(5) }).code === 'sign', 'parts: constant sign named');
  it.kind = 'terms'; ok(M.checkParts(it, { n: q(3) }).ok, 'parts: 3 terms accepted');
  it = { groups: [[{ c: 3, e: 2 }, { c: 2, e: 1 }, { c: -1, e: 2 }, { c: 4, e: 0 }]], p: [4, 2, 2, 0] };
  ok(M.checkCollect(it, R([4, 0, 4, 0])).code === 'unlike', 'like terms: x² and x combined named');
  ok(M.checkCollect(it, R([4, 2, 4, 0])).code === 'sign', 'like terms: red tile counted positive named');
  it = { groups: [[{ c: 3, e: 2 }, { c: 2, e: 1 }], [{ c: 1, e: 2 }, { c: -4, e: 1 }, { c: 1, e: 0 }]], p: [-1, 6, 2, 0] };
  ok(M.checkSub(it, R([1, -2, 4, 0])).code === 'added', 'subtract: added instead named');
  ok(M.checkSub(it, R([1, -2, 2, 0])).code === 'firstneg', 'subtract: first term only flipped named');
  it = { m: { c: 2, e: 1 }, P: [{ c: 3, e: 1 }, { c: -4, e: 0 }], p: [0, -8, 6, 0] };
  ok(M.checkMono(it, R([-4, 0, 6, 0])).code === 'firstonly', 'mono: first term only named');
  ok(M.checkMono(it, R([0, -2, 0, 0])).code === 'xx', 'mono: x times x = x named');
  it = { p: 1, s: 1, a: 3, b: 2, r: [6, 5, 1, 0] };
  ok(M.checkBin(it, R([6, 0, 1, 0])).code === 'middle', 'binomial: middle term dropped named');
  ok(M.checkBin(it, R([6, 2, 1, 0])).code === 'onemid', 'binomial: one x box only named');
  ok(M.checkBin(it, R([-6, 5, 1, 0])).code === 'sign', 'binomial: sign named');
  // tile counts stay small enough to fit
  let maxT = 0; for (let i = 0; i < 300; i++) { [M.genLike(), M.genAdd(), M.genSub()].forEach(x => { maxT = Math.max(maxT, x.groups.flat().reduce((s, t) => s + Math.abs(t.c), 0)); }); }
  ok(maxT <= 24, 'tile scenes use at most 24 tiles (max ' + maxT + ')');
  ok(document.querySelectorAll('.tab:not(.mixtab)').length === 6, 'six tabs');
  ok(!M.checkBin({ form: 'mult', k: 2, a: 1, b: 3, r: [6, 8, 2, 0] }, {}).ok, 'bin L3 mult: blank boxes are wrong, no error');
  ok(ROWS.rowHTML([{ open: true }, ROWS.S('−'), ROWS.S('5x'), { close: true }]).replace(/<[^>]+>/g, '') === '(−5x)', 'rows: no gap after a minus that opens a bracket');
};
</script>
