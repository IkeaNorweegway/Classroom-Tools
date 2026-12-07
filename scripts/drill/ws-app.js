/* ===================== WORKSHEET CREATOR: settings, questions, layout, key ===================== */
const WS = (() => {
  const $ = id => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const { C, qHTML, mathHTML } = DRILL;
  const TEACHER = /[?&]teacher=1/.test(location.search);

  // Learning sequence order (Math 9 course context): each topic's review comes from the one before it.
  const TOPICS = [
    { id: 'rn', name: 'Rational numbers', strand: 'Number', notes: '../notes/rational-numbers/math9-rational-numbers-notes-answers-v1.html' },
    { id: 'pe', name: 'Powers and exponents', strand: 'Number', notes: '../notes/powers-exponents/math9-powers-notes-answers-v1.html' },
    { id: 'sr', name: 'Square roots', strand: 'Number', notes: '../notes/square-roots/math9-square-roots-notes-answers-v1.html' },
    { id: 'lr', name: 'Linear relations', strand: 'Algebra', notes: '../notes/linear-relations/math9-linear-relations-notes-answers-v1.html' },
    { id: 'le', name: 'Linear equations and inequalities', strand: 'Algebra', notes: '../notes/linear-equations/math9-linear-equations-notes-answers-v1.html' },
    { id: 'po', name: 'Polynomials', strand: 'Algebra', notes: '../notes/polynomials/math9-polynomials-notes-answers-v1.html' },
    { id: 'cg', name: 'Circle geometry', strand: 'Shape and Space', notes: '../notes/circle-geometry/math9-circle-geometry-notes-answers-v1.html' },
    { id: 'me', name: 'Surface area and volume', strand: 'Shape and Space', notes: '../notes/measurement/math9-measurement-notes-answers-v1.html' },
    { id: 'si', name: 'Similarity and scale', strand: 'Shape and Space', notes: '../notes/similarity/math9-similarity-notes-answers-v1.html' },
    { id: 'st', name: 'Scatter plots', strand: 'Statistics and Probability', notes: '../notes/statistics/math9-statistics-notes-answers-v1.html' },
    { id: 'pr', name: 'Probability', strand: 'Statistics and Probability', notes: '../notes/probability/math9-probability-notes-answers-v1.html' }
  ];
  const TOPIC = {}; TOPICS.forEach((t, i) => { t.i = i; TOPIC[t.id] = t; });

  // "I can" targets, one per trainer tab (topic.tab).
  const TARGET = {
    'rn.cmp': 'compare rational numbers written as fractions, decimals and negatives', 'rn.addf': 'add and subtract fractions, including negatives and mixed numbers',
    'rn.signs': 'add and subtract positive and negative numbers', 'rn.mul': 'multiply rational numbers and get the sign right',
    'rn.div': 'divide rational numbers by multiplying by the reciprocal', 'rn.big': 'predict whether multiplying or dividing by a fraction makes a number bigger or smaller',
    'rn.order': 'use the order of operations with rational numbers',
    'pe.base': 'evaluate powers and tell when the negative sign is part of the base', 'pe.zero': 'evaluate powers with an exponent of zero',
    'pe.prod': 'multiply powers with the same base', 'pe.quot': 'divide powers with the same base', 'pe.pow': 'simplify a power of a power',
    'pe.br': 'apply an exponent to every factor in brackets', 'pe.neg': 'evaluate powers with negative exponents', 'pe.which': 'choose the exponent law that fits',
    'sr.perf': 'find the square roots of perfect squares', 'sr.between': 'name the two whole numbers a square root lies between',
    'sr.est': 'estimate the square root of a number that is not a perfect square', 'sr.rat': 'tell whether a square root is rational or irrational',
    'sr.hyp': 'use the Pythagorean theorem to find a hypotenuse', 'sr.leg': 'use the Pythagorean theorem to find a leg', 'sr.fd': 'find the square roots of fractions and decimals',
    'lr.table': 'write y = mx + b from a table of values', 'lr.slope': 'find the slope of a line from two points', 'lr.graph': 'graph a line from its equation',
    'lr.read': 'write the equation of a line from its graph', 'lr.vary': 'tell direct variation from partial variation',
    'le.two': 'solve two-step equations', 'le.br': 'solve equations with brackets', 'le.both': 'solve equations with x on both sides',
    'le.frac': 'solve equations with fractions', 'le.flip': 'know when to flip the inequality sign', 'le.ineq': 'solve an inequality and graph it on a number line',
    'po.parts': 'name the degree, terms and coefficients of a polynomial', 'po.like': 'combine like terms', 'po.add': 'add polynomials',
    'po.sub': 'subtract polynomials', 'po.mono': 'multiply a polynomial by a monomial', 'po.bin': 'multiply two binomials',
    'cg.name': 'name radii, diameters, chords and tangents', 'cg.chord': 'use the line from the centre to a chord to find a length',
    'cg.angle': 'use inscribed and central angles to find an angle', 'cg.tan': 'use the tangent–radius property to find a length or an angle',
    'me.area': 'find the areas of the faces that make up a solid', 'me.sa': 'find the surface area of prisms and cylinders',
    'me.vol': 'find the volume of prisms and cylinders', 'me.third': 'find the volume of pyramids and cones', 'me.sphere': 'find the surface area and volume of a sphere',
    'me.comp': 'find the surface area or volume of a composite object', 'me.job': 'decide whether a job needs surface area or volume',
    'si.prop': 'solve a proportion', 'si.scale': 'find and use a scale factor', 'si.side': 'find a missing side in similar triangles',
    'si.sim': 'tell whether triangles are similar, congruent or neither', 'si.rule': 'choose AA, SSS or SAS to show triangles are similar',
    'si.shadow': 'use similar triangles and shadows to find a height', 'si.map': 'use a map scale to find a real distance',
    'st.vars': 'tell one-variable data from two-variable data', 'st.dir': 'describe the direction of a correlation', 'st.str': 'describe the strength of a correlation',
    'st.fit': 'choose a good line of best fit', 'st.pred': 'use a line of best fit to make a prediction', 'st.range': 'tell interpolation from extrapolation',
    'pr.prob': 'find the probability of an event', 'pr.not': 'find the probability that an event does not happen', 'pr.exp': 'find the expected number of results',
    'pr.out': 'count the outcomes of two events', 'pr.and': 'find the probability of two independent events', 'pr.norep': 'find probabilities when items are not put back',
    'pr.next': 'decide whether one result changes the chances of the next'
  };
  const TYPES = [
    { id: 'S', name: 'Skill practice' }, { id: 'W', name: 'Word problems' },
    { id: 'M', name: 'Multiple choice' }, { id: 'E', name: 'Find the error' }
  ];
  const LEVELS = [{ id: '1', name: 'Level 1 · warm-up' }, { id: '2', name: 'Level 2 · core' }, { id: '3', name: 'Level 3 · challenge' }, { id: 'R', name: 'Ramp 1 → 3' }];
  const NAMES = ['Ava', 'Liam', 'Noah', 'Maya', 'Ethan', 'Zoe', 'Owen', 'Priya', 'Jayden', 'Hana', 'Lucas', 'Amara', 'Kai', 'Sofia', 'Mateo', 'Leah'];
  const LETTERS = 'ABCDE';
  const { MODEL: WM, WP } = WPX;

  /* ---------- trainer tabs ---------- */
  const tabsOf = t => (DRILL.reg[t] && DRILL.reg[t].tabs) || [];
  const tabOf = (t, id) => tabsOf(t).find(x => x.id === id);
  const levelled = t => !!(DRILL.reg[t] && DRILL.reg[t].levels);
  const kindOf = (tab, it) => typeof tab.kind === 'function' ? tab.kind(it) : tab.kind;
  const qOf = (tab, it) => { const q = (it && it.form === 'lab' ? null : PAPER_Q[tab.id]) ||   // a lettered Circle Geometry part has no highlight to point at
    (typeof tab.q === 'function' ? tab.q(it) : tab.q); return q || INS[tab.id] || 'Find the missing value'; };
  // Trainer instructions that only make sense on screen or in colour, reworded for paper (a copier may print in grey).
  // Topics whose prompt is a short icon label that leans on the picture: print the picture too.
  const PIC_TOO = new Set(['pr']);
  const PAPER_Q = { graph: 'Graph the line: plot two points, then join them', name: 'The thick highlighted part is a…' };
  const INS = { hyp: 'Find the hypotenuse', leg: 'Find the missing leg', graph: 'Graph the line', ineq: 'Solve, then graph the solution' };
  // A tab's code range: 'PE3–5' -> PE 3..5.
  function codeRange(code) { const m = /^([A-Z]+)(\d+)(?:[–-](\d+))?/.exec(code || ''); return m ? { p: m[1], a: +m[2], b: +(m[3] || m[2]) } : null; }
  function codeIn(code, tab) { const r = codeRange(tab.code), c = codeRange(code); return !!(r && c && r.p === c.p && c.a >= r.a && c.a <= r.b); }

  /* ---------- state ---------- */
  // S.t holds one topic id ('rn') or several run together in learning-sequence order ('rnpesr') for a blended review.
  const S = { t: 'rn', c: 'all', ty: 'SW', l: '2', n: 8, ex: true, rev: true, seed: 0, km: 'after' };
  const tl = s => s.t.match(/../g) || [];
  const blended = s => tl(s).length > 1;
  // The review topic: the one before the earliest topic on the sheet.
  const prevOf = s => TOPICS[Math.min(...tl(s).map(t => TOPIC[t].i)) - 1];
  const listText = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const codeOf = s => [s.t, s.c, s.ty, s.l, s.n, (s.ex ? 'E' : '') + (s.rev ? 'R' : '') || 'X', s.seed].join('-');
  function parseCode(str) {
    const p = String(str || '').trim().replace(/^#/, '').split('-');
    const ts = /^([a-z]{2})+$/.test(p[0]) ? p[0].match(/../g) : [];
    if (p.length !== 7 || !ts.length || !ts.every(t => TOPIC[t])) return null;
    p[0] = TOPICS.map(t => t.id).filter(id => ts.includes(id)).join('');
    const ty = p[2].split('').filter(c => TYPES.some(t => t.id === c)).join('');
    if (!ty || !/^[123R]$/.test(p[3]) || !/^\d+$/.test(p[6])) return null;
    const c = p[0].length === 2 && tabOf(p[0], p[1]) ? p[1] : 'all';
    return { t: p[0], c, ty, l: p[3], n: Math.min(12, Math.max(4, +p[4] || 8)), ex: p[5].includes('E'), rev: p[5].includes('R'), seed: +p[6] };
  }
  const newSeed = () => 10000 + Math.floor(Math.random() * 89999);

  /* ---------- formatting ---------- */
  const minus = s => String(s).replace(/(^|[^\w])-(?=[\d.(a-z])/g, '$1−');
  function valHTML(v) {
    if (v == null) return '';
    if (typeof v === 'object' && 'n' in v && 'd' in v) return qHTML(v);
    if (typeof v === 'number') return minus(DRILL.fmt(v));
    return mathHTML(minus(v));
  }
  // A decimal near a fraction with a small bottom -> that fraction (for probability options).
  function asFrac(x) { for (let d = 1; d <= 64; d++) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-9) { const g = Q.gcd(n, d); return (n / g) + (d / g === 1 ? '' : '/' + (d / g)); } } return null; }
  // A word problem's answer (or a named mistake's value) as text, in the item's own style.
  function wpVal(it, v) {
    if (it.poly) return WM.ps(v);
    let s;
    if (it.prob && /\//.test(it.ans)) s = asFrac(v) || WM.F(v, 3);
    else { const k = Math.pow(10, it.dp); s = Math.abs(v * k - Math.round(v * k)) < 1e-6 ? WM.F(v, it.dp) : WM.F(v, Math.max(it.dp, 2)); if (!it.dp) s = s.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); }
    return s;
  }
  const withUnit = (it, s) => (it.pre || '') + s + (it.unit ? (it.unit === '°' ? '' : ' ') + it.unit : '');
  const fracText = s => String(s).replace(/(−?\d+)\/(\d+)/g, (m, n, d) => (n[0] === '−' ? '−' : '') + DRILL.fracHTML(n.replace('−', ''), d));
  const wpAns = (it, v) => fracText(mathHTML(withUnit(it, v == null ? it.ans : wpVal(it, v))));

  /* ---------- pictures ---------- */
  // Draw a trainer picture into target, then crop it to what was drawn.
  function picture(target, draw, maxW) {
    const wrap = document.createElement('div'); wrap.className = 'pic'; target.appendChild(wrap);
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 640 420'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Picture for this question');
    svg.style.width = '640px'; wrap.appendChild(svg);
    DRILL.defs(svg);
    const g = DRILL.el('g', {}, svg);
    const A = { el: DRILL.el, tx: DRILL.tx, mtx: DRILL.mtx, frac: DRILL.frac, plane: DRILL.plane, numLine: DRILL.numLine, later: DRILL.later, tween: DRILL.tween,
      C, fmt: DRILL.fmt, pt: DRILL.pt, mathHTML: DRILL.mathHTML, fracHTML: DRILL.fracHTML, qHTML, svg: g, resp: {}, locked: true, set() {}, redraw() {} };
    try { draw(A); } catch (e) { console.error(e); wrap.remove(); return null; }
    let b; try { b = g.getBBox(); } catch (e) { b = null; }
    if (!b || b.width < 4 || b.height < 4) { wrap.remove(); return null; }
    const pad = 6;
    svg.setAttribute('viewBox', [b.x - pad, b.y - pad, b.width + 2 * pad, b.height + 2 * pad].map(v => Math.round(v)).join(' '));
    svg.style.width = Math.round(Math.min(b.width + 2 * pad, 640) * (maxW || .58)) + 'px';
    return wrap;
  }
  const V = ph => ({ phase: ph, res: null, resp: {}, anim: false });
  function tabPic(target, it, ph, maxW) { return picture(target, A => it.tab.draw(A, it.it, V(ph)), maxW); }
  function wpPic(target, it, ph, maxW) {
    const w = it.it, n = w.steps.length, rh = n > 3 ? 28 : 32, top = 420 - n * rh - 8;
    return picture(target, A => { WP.setItem(w); WP.PIC[w.pic.k](A, w.pic, V(ph), top - 12); }, maxW);
  }

  /* ---------- making items ---------- */
  const usable = (t, tab) => !!tab;
  let USED = new Set();             // story types already on this sheet
  function pickTab(t, concept, want) {
    if (concept !== 'all') return tabOf(t, concept);
    let tabs = tabsOf(t).filter(x => usable(t, x));
    if (want === 'choice') { const ch = tabs.filter(x => x.kind === 'choice'); if (ch.length) tabs = ch; }
    return Q.pick(tabs);
  }
  function skillItem(t, tab, lv) {
    if (!tab) return null;
    const it = tab.gen(5, levelled(t) ? lv : undefined);
    return { type: 'S', topic: t, tab, it, lv: levelled(t) ? lv : 0, kind: kindOf(tab, it) };
  }
  // A word problem at level lv, inside the concept when the bank has one there.
  function wordItem(t, concept, lv, test) {
    const tab = concept === 'all' ? null : tabOf(t, concept), nAt = [0, 0, 4, 8][lv];
    // Passes, in order: a story type not yet on this sheet, in the concept, at this level; then at any level;
    // then a repeated story type at this level; then the whole topic (a new type first).
    const PASSES = [{ lv: true, fresh: true, inC: true }, { lv: false, fresh: true, inC: true }, { lv: true, fresh: false, inC: true },
      { lv: true, fresh: true, inC: false }, { lv: false, fresh: false, inC: false }];
    for (const P of PASSES) {
      for (let k = 0; k < 60; k++) {
        const w = WM.gen(t, P.lv ? nAt : Q.rnd(0, 9));
        if (P.inC && tab && !codeIn(w.code, tab)) continue;
        if (P.fresh && USED.has(w.t)) continue;
        if (test && !test(w)) continue;
        USED.add(w.t);
        return { type: 'W', topic: t, it: w, lv: w.lvl, off: !P.inC && !!tab, lvOff: !P.lv && w.lvl !== lv };
      }
    }
    return null;
  }
  // Multiple choice: a tab that already taps a choice, else a word problem with its named mistakes as options.
  function mcItem(t, concept, lv) {
    const tab = concept === 'all' ? (Q.chance(.4) ? pickTab(t, 'all', 'choice') : null) : tabOf(t, concept);
    if (tab && tab.kind === 'choice') { const s = skillItem(t, tab, lv); s.type = 'M'; return s; }
    const w = wordItem(t, concept, lv, x => x.errs.length >= 2) || wordItem(t, concept, lv, x => x.errs.length >= 1);
    if (!w) return null;
    const it = w.it, right = wpAns(it), seen = new Set([right]), opts = [{ h: right, ok: true }];
    it.errs.forEach(e => { if (opts.length >= 4) return; const h = wpAns(it, e.v); if (!seen.has(h)) { seen.add(h); opts.push({ h, cue: e.cue }); } });
    if (opts.length < 3 && !it.poly && it.v !== 0 && !it.prob) { const h = wpAns(it, -it.v); if (!seen.has(h)) { seen.add(h); opts.push({ h, cue: 'Check the sign' }); } }
    w.type = 'M'; w.opts = Q.shuffle(opts);
    return w;
  }
  // Find the error: someone's working with one named mistake.
  function errItem(t, concept, lv) {
    const ok = x => x.errs.some(e => e.s >= 0 && e.s < x.steps.length);
    const w = wordItem(t, concept, Math.max(lv, 2), ok) || wordItem(t, concept, lv, ok);
    if (!w) return null;
    const errs = w.it.errs.filter(e => e.s >= 0 && e.s < w.it.steps.length);
    w.type = 'E'; w.err = Q.pick(errs); w.who = Q.pick(NAMES);
    return w;
  }
  function makeItem(type, t, concept, lv) {
    if (type === 'S') return skillItem(t, pickTab(t, concept), lv);
    if (type === 'W') return wordItem(t, concept, lv);
    if (type === 'M') return mcItem(t, concept, lv);
    return errItem(t, concept, lv);
  }
  const keyOfItem = x => x && (x.type + ':' + JSON.stringify(x.it));

  function build(s) {
    Q.seed(s.seed); USED = new Set();
    const types = s.ty.split(''), n = s.n, out = { items: [], seen: new Set() };
    // One topic: s.t throughout (so old sheet codes give the same sheet). Blended: the topics take turns, in a shuffled order.
    const ts = tl(s), multi = ts.length > 1, order = multi ? Q.shuffle(ts) : ts;
    const tAt = i => order[i % order.length], tAny = () => multi ? Q.pick(ts) : s.t;
    const lvAt = i => s.l === 'R' ? (i < Math.ceil(n / 3) ? 1 : i < Math.ceil(2 * n / 3) ? 2 : 3) : +s.l;
    const add = (list, fn) => { for (let k = 0; k < 25; k++) { const x = fn(); if (!x) return null; const key = keyOfItem(x); if (!out.seen.has(key)) { out.seen.add(key); list.push(x); return x; } } return null; };
    // Worked example: a skill item or a word problem, one level below the sheet (Level 1 stays 1).
    if (s.ex) {
      const exLv = Math.max(1, (s.l === 'R' ? 1 : +s.l));
      const exType = types.includes('S') ? 'S' : 'W';
      const et = tAny(), tmp = []; add(tmp, () => exType === 'S' ? skillItem(et, pickTab(et, s.c), exLv) : wordItem(et, s.c, exLv));
      out.example = tmp[0] || null;
    }
    // Practice: the chosen types in turn, grouped so a type's items sit together.
    const per = types.map((ty, i) => Math.floor(n / types.length) + (i < n % types.length ? 1 : 0));
    let i = 0;
    types.forEach((ty, j) => { for (let k = 0; k < per[j]; k++, i++) { const lv = lvAt(i), t = tAt(i); add(out.items, () => makeItem(ty, t, s.c, lv)) || add(out.items, () => makeItem(ty, t, 'all', lv)) || add(out.items, () => makeItem('W', t, 'all', lv)); } });
    // Stretch: a word problem one level up (Level 3 stays 3), with a reason to write.
    const sl = Math.min(3, (s.l === 'R' ? 3 : +s.l) + 1), st = [];
    const stt = tAny(); add(st, () => wordItem(stt, s.c, sl)) || add(st, () => wordItem(stt, 'all', sl));
    out.stretch = st[0] || null;
    // Review: two items from the topic before this one in the learning sequence.
    out.review = [];
    const prev = prevOf(s);
    if (s.rev && prev) { add(out.review, () => skillItem(prev.id, pickTab(prev.id, 'all'), 1)); add(out.review, () => wordItem(prev.id, 'all', Q.pick([1, 2]))); }
    out.prev = prev;
    return out;
  }

  /* ---------- rendering ---------- */
  const h = (tag, cls, html, p) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; };
  // Answer boxes laid out like the trainer's slots; filled = the key.
  function slotsHTML(it, fill) {
    const ans = fill ? it.tab.answer(it.it) : null;
    const html = it.tab.slots(it.it).map(p => {
      if (typeof p === 'string') return '<span>' + mathHTML(p) + '</span>';
      if (p.h != null) return '<span>' + p.h + '</span>';
      if (fill) return '<span class="a">' + valHTML(ans[p.k]) + '</span>';
      return '<span class="bx' + (p.wide ? ' w' : '') + '"></span>';
    }).join(' ');
    // A filled key reads like algebra: "x + −1" -> "x − 1", and a trailing "+ 0" is dropped.
    return !fill ? html : html.replace(/\+<\/span> <span class="a">−/g, '−</span> <span class="a">')
      .replace(/ \+<\/span> <span class="a">0<\/span>$/, '</span>');
  }
  function choiceLabel(it, v) { const c = it.tab.choices(it.it).find(c => String(c.v) === String(v)); return c ? c.label : valHTML(v); }
  let BLEND = false;                // a blended sheet names each question's topic
  const tag = x => (BLEND ? TOPIC[x.topic].name + ' · ' : '') + tagOf(x);
  const tagOf = x => x.type === 'S' ? (x.tab.code + ' · ' + x.tab.name) : x.type === 'W' ? 'Word problem · ' + x.it.code : x.type === 'M' ? 'Multiple choice' : 'Find the error · ' + x.it.code;
  const storyHTML = w => '<div class="story">' + w.story + (w.ask ? ' <span class="ask">' + w.ask + '</span>' : '') + '</div>';

  function itemEl(x, num, parent, wideAll) {
    const wide = wideAll || x.type !== 'S' || (x.kind !== 'slots' && x.kind !== 'choice') || !x.tab.prompt;
    const e = h('div', 'item' + (wide ? ' wide' : ''), null, parent);
    h('div', 'n', num + '.', e);
    h('div', 'tag', tag(x) + (x.lv ? ' · L' + x.lv : ''), e);
    if (x.type === 'S' || (x.type === 'M' && x.tab)) {
      const tab = x.tab, it = x.it;
      h('div', 'ins', qOf(tab, it), e);
      const pr = tab.prompt ? tab.prompt(it) : '';
      if (pr) h('div', 'pr', pr, e);
      if (!pr || x.kind === 'custom' || PIC_TOO.has(x.topic)) tabPic(e, x, 'ask', x.kind === 'custom' ? .62 : PIC_TOO.has(x.topic) ? .5 : .58);
      if (x.kind === 'choice') {
        const ch = tab.choices(it), long = ch.some(c => String(c.aria || c.label).replace(/<[^>]*>/g, '').length > 14);
        h('div', 'opts' + (long ? ' col' : '') + (ch.some(c => c.math) ? ' math' : ''), ch.map((c, i) => '<span><b>' + LETTERS[i] + '</b>' + c.label + '</span>').join(''), e);
        if (x.type === 'S') h('div', 'q3', '<div>How do you know?</div><span class="line"></span>', e);
      } else if (x.kind === 'slots') { h('div', 'ans', slotsHTML(x, false), e); h('div', 'work', '', e); }
      else h('div', 'work', '', e);
      return e;
    }
    const w = x.it;
    if (x.type === 'W') {
      e.classList.add('wp');
      wpPic(e, x, 'ask', .6);
      e.insertAdjacentHTML('beforeend', storyHTML(w));
      h('div', 'ans', '<span style="font-family:system-ui,sans-serif;font-size:14px;font-weight:650">Answer:</span> ' + (w.pre ? '<span>' + w.pre + '</span>' : '') + '<span class="bx w"></span>' + (w.unit ? '<span>' + w.unit + '</span>' : ''), e);
      h('div', 'work m', '', e);
    } else if (x.type === 'M') {
      e.insertAdjacentHTML('beforeend', storyHTML(w));
      h('div', 'opts', x.opts.map((o, i) => '<span><b>' + LETTERS[i] + '</b>' + o.h + '</span>').join(''), e);
      h('div', 'work', '', e);
    } else {
      e.insertAdjacentHTML('beforeend', storyHTML(w));
      const s = x.err.s;
      const rows = w.steps.map((st, i) => '<li><span class="k">' + (i + 1) + '.</span>' + st.l + (i < s ? ': <span class="w">' + fracText(minus(st.m)) + '</span>' : ' <span class="gap">…</span>') + '</li>').join('');
      h('div', '', '<div style="font-size:14px;margin-top:4px"><b>' + x.who + '</b> planned these steps and got <b class="math">' + wpAns(w, x.err.v) + '</b>. That answer is wrong.</div><ol class="plan">' + rows + '</ol>', e);
      h('div', 'q3', '<div>(a) Which step did ' + x.who + ' get wrong? Step ____</div><div>(b) What mistake did ' + x.who + ' make? Explain.</div><span class="line"></span><div>(c) Work out the correct answer.</div>', e);
      h('div', 'work m', '', e);
    }
    return e;
  }

  // The worked example: the question, the finished picture or steps, and a self-explanation prompt.
  function exampleEl(x, parent) {
    const box = h('div', 'ex', null, parent);
    if (x.type === 'S') {
      h('div', 'ins', qOf(x.tab, x.it), box);
      const pr = x.tab.prompt ? x.tab.prompt(x.it) : '';
      if (pr) h('div', 'pr', pr, box);
      tabPic(box, x, 'show', .5);
      h('div', 'ans', x.kind === 'slots' ? slotsHTML(x, true) : x.kind === 'choice' ? '<span style="font-family:system-ui;font-size:14px">Answer:</span> <span class="a">' + choiceLabel(x, x.tab.answer(x.it).v) + '</span>' : '', box);
      h('div', 'why', '<b>Explain:</b> how does the picture show that the answer is right? Write it in your own words.<span class="line"></span>', box);
    } else {
      const w = x.it;
      box.insertAdjacentHTML('beforeend', storyHTML(w));
      wpPic(box, x, 'show', .62);
      h('ol', 'plan', w.steps.map((st, i) => '<li><span class="k">' + (i + 1) + '.</span>' + st.l + ': <span class="w">' + fracText(minus(st.m)) + '</span></li>').join(''), box);
      const k = w.errs.length ? Math.min(w.steps.length, w.errs[0].s + 1) : w.steps.length;
      h('div', 'why', '<b>Explain:</b> what happened in Step ' + Math.max(1, k) + ', and why was that step needed?<span class="line"></span>', box);
    }
  }

  function keyEntry(x, num, ol) {
    const li = h('li', '', '<b>' + num + '.</b>', ol);
    if (x.type === 'S' || (x.type === 'M' && x.tab)) {
      const a = x.tab.answer(x.it);
      if (x.kind === 'slots') h('div', 'a', slotsHTML(x, true), li);
      else if (x.kind === 'choice') { const ch = x.tab.choices(x.it), i = ch.findIndex(c => String(c.v) === String(a.v)); h('div', 'a', (i >= 0 ? LETTERS[i] + '  ' : '') + choiceLabel(x, a.v), li); }
      else { h('div', 'why2', 'See the finished picture:', li); tabPic(li, x, 'show', .42); }
      return;
    }
    const w = x.it;
    const steps = '<div class="st">' + w.steps.map((s, i) => (i + 1) + '. ' + s.l + ': <span class="w">' + fracText(minus(s.m)) + '</span>').join('<br>') + '</div>';
    if (x.type === 'W') { h('div', 'a', wpAns(w), li); li.insertAdjacentHTML('beforeend', steps); }
    else if (x.type === 'M') {
      const r = x.opts.findIndex(o => o.ok);
      h('div', 'a', LETTERS[r] + '  ' + x.opts[r].h, li);
      const wr = x.opts.map((o, i) => o.ok ? '' : LETTERS[i] + ': ' + o.cue).filter(Boolean).join(' · ');
      if (wr) h('div', 'why2', '<i>Wrong options show:</i> ' + wr, li);
      li.insertAdjacentHTML('beforeend', steps);
    } else {
      h('div', 'a', 'Step ' + (x.err.s + 1) + ' · ' + wpAns(w), li);
      h('div', 'why2', '<i>The mistake:</i> ' + x.err.cue + '.', li);
      li.insertAdjacentHTML('beforeend', steps);
    }
  }

  function headEl(paper, s, sub) {
    const ts = tl(s).map(id => TOPIC[id]), tab = s.c === 'all' || ts.length > 1 ? null : tabOf(s.t, s.c);
    const title = ts.length === 1 ? ts[0].name + (tab ? ': ' + tab.name : '') : 'Blended review' + (ts.length <= 3 ? ': ' + ts.map(t => t.name).join(' + ') : ' · ' + ts.length + ' topics');
    const strands = [...new Set(ts.map(t => t.strand))].join(', ');
    h('div', 'head', '<div><div class="t">' + title + '</div><div class="s">Math 9 · ' + strands + ' · ' + (ts.length > 1 ? 'Blended review' : 'Extra practice') + (sub ? ' · ' + sub : '') + '</div></div>'
      + '<div class="who">Name <span class="line"></span><br>Date <span class="line" style="width:1.2in"></span></div>', paper);
  }
  const targetText = s => blended(s) ? 'work through mixed questions from ' + tl(s).length + ' topics: ' + tl(s).map(t => TOPIC[t].name).join(', ')
    : s.c === 'all' ? 'work through mixed questions on ' + TOPIC[s.t].name.toLowerCase() : TARGET[s.t + '.' + s.c] || 'practise ' + tabOf(s.t, s.c).name.toLowerCase();
  const levelText = s => s.l === 'R' ? 'Ramp: Level 1 → 3' : 'Level ' + s.l + (s.l === '1' ? ' (warm-up)' : s.l === '2' ? ' (core)' : ' (challenge)');

  function render() {
    const s = S, out = $('out'); out.innerHTML = '';
    BLEND = blended(s);
    const b = build(s), code = codeOf(s), numbers = new Map();
    let num = 0;
    const showSheet = !(TEACHER && s.km === 'only'), showKey = TEACHER && s.km !== 'none';
    // Number every question the same way on the sheet and in the key.
    b.items.forEach(x => numbers.set(x, ++num)); if (b.stretch) numbers.set(b.stretch, ++num); b.review.forEach(x => numbers.set(x, ++num));
    if (showSheet) {
      const p = h('section', 'paper', null, out);
      headEl(p, s);
      h('div', 'target', '<b>I can</b> ' + mathHTML(targetText(s)) + '.', p);
      h('div', 'meta', '<span>' + levelText(s) + ' · ' + s.ty.split('').map(c => TYPES.find(t => t.id === c).name).join(', ') + '</span><span>Sheet code: <b>' + code + '</b></span>', p);
      if (b.example) { h('h2', '', 'Worked example<span>Read it, then answer the Explain question.</span>', p); exampleEl(b.example, p); }
      h('h2', '', 'Practice<span>Show your work.</span>', p);
      const grid = h('div', 'items', null, p);
      b.items.forEach(x => itemEl(x, numbers.get(x), grid));
      if (b.stretch) {
        h('h2', '', 'Stretch<span>Optional. Explain your reasoning in a sentence.</span>', p);
        const st = h('div', 'stretch', null, p); itemEl(b.stretch, numbers.get(b.stretch), st, true);
        h('div', 'q3', '<div>Explain your reasoning:</div><span class="line"></span>', st);
      }
      if (b.review.length) {
        h('h2', '', 'Review<span>From ' + b.prev.name.toLowerCase() + '. Try it without your notes.</span>', p);
        const rg = h('div', 'items', null, p); b.review.forEach(x => itemEl(x, numbers.get(x), rg, true));
      }
      h('div', 'self', '<b>Check yourself.</b> I can ' + mathHTML(targetText(s)) + ' without looking at my notes:<span class="box"></span>yes<span class="box"></span>not yet'
        + '<div style="margin-top:6px">One thing I’m still unsure about:</div><span class="line"></span>', p);
      const sec = s.c !== 'all' && !BLEND ? (codeRange(tabOf(s.t, s.c).code) || {}).a : null;
      h('div', 'stuck', BLEND ? 'Stuck? The label above each question names its topic: use that topic’s notes and trainer.'
        : 'Stuck? Your ' + TOPIC[s.t].name.toLowerCase() + ' notes' + (sec ? ', Section ' + sec : '') + ', and the ' + TOPIC[s.t].name.toLowerCase() + ' trainer.', p);
    }
    if (showKey) {
      const k = h('section', 'paper key', null, out);
      headEl(k, s, 'Sheet code ' + code);
      h('div', 'meta', '<span>' + levelText(s) + '</span><span>Answers in red. Steps under each word problem.</span>', k);
      const ol = h('ol', '', null, k);
      [...b.items, ...(b.stretch ? [b.stretch] : []), ...b.review].forEach(x => keyEntry(x, numbers.get(x), ol));
    }
    // Tell the user when the concept had no word problem of its own.
    const off = [...b.items, b.stretch].filter(x => x && x.off).length;
    const notes = [];
    const lvOff = [...b.items].filter(x => x && x.lvOff).length;
    if (lvOff) notes.push(lvOff + (lvOff > 1 ? ' stories come' : ' story comes') + ' from another level, so the stories don’t repeat.');
    if (off && !BLEND) notes.push(off + (off > 1 ? ' story questions use' : ' story question uses') + ' a story from across ' + TOPIC[s.t].name.toLowerCase() + ': the story bank has none for this concept.');
    const flat = tl(s).filter(t => !levelled(t));
    if (flat.length && s.ty.includes('S')) notes.push(BLEND ? 'Skill questions on ' + listText(flat.map(t => TOPIC[t].name.toLowerCase())) + ' have one level for now (the trainer has no levels yet).'
      : 'Skill questions on this topic have one level for now (the trainer has no levels yet). Difficulty still applies to the other types.');
    if (tl(s).length > s.n) notes.push('You picked more topics than questions, so some topics are not on this sheet. Press New questions for a different mix.');
    if (tl(s).includes('pr')) notes.push('Print probability sheets in colour: the counters are told apart by colour.');
    $('note').textContent = notes.join(' ');
    history.replaceState(null, '', location.pathname + location.search + '#' + code);
  }

  /* ---------- the builder: five steps of pills, each shown once the one before it has a pick ----------
     A step is open (all its pills) or closed (only the pick, under the heading, with a Change button).
     Picking in a one-choice step closes it: the other pills fade away and the pick glides up to its new place.
     Question types take several picks, so that step closes with its Done button. */
  const P = { t: false, c: false, ty: false, l: false, n: false };   // which steps have a pick
  const OPEN = { t: true, c: true, ty: true, l: true, n: true };     // which steps show all their pills
  const ORDER = ['t', 'c', 'ty', 'l', 'n'];
  const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const OUT_MS = RM ? 0 : 210;
  const COUNTS = [6, 8, 10, 12];
  const STRANDS = ['Number', 'Algebra', 'Shape and Space', 'Statistics and Probability'];
  const STEP = {
    t: { q: 'Pick a topic', dir: 'One topic, or several for a blended review. Then press Done.' },
    c: { q: 'Pick a concept', dir: 'One skill to focus on, or a mix of the whole topic.' },
    ty: { q: 'What kinds of questions?', dir: 'Pick one or more, then press Done. Tap a pick again to take it off.' },
    l: { q: 'How hard?', dir: 'Start at Level 1 if this is new. A ramp starts easy and finishes at Level 3.' },
    n: { q: 'How long?', dir: 'Turn the pink extras on or off first, then pick how many questions.' }
  };
  const LV_SHORT = { '1': ['Level 1', 'warm-up'], '2': ['Level 2', 'core'], '3': ['Level 3', 'challenge'], R: ['Ramp', '1 → 3'] };
  const TY_HINT = { S: 'like the trainers', W: 'short stories', M: 'A, B, C or D', E: 'spot the mistake' };
  let TYSEL = [];                                                    // question types picked while the step is open
  let TSEL = [];                                                     // topics picked while the step is open
  const secOf = k => $('step-' + k);

  function pill(label, pressed, on, o) {
    o = o || {};
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pill' + (o.cls ? ' ' + o.cls : '');
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); b.style.setProperty('--i', o.i || 0);
    if (o.v != null) b.dataset.v = o.v;
    if (o.title) b.title = o.title;
    b.innerHTML = label + (o.sub ? '<small>' + o.sub + '</small>' : '');
    // After the step redraws, keep keyboard focus on the same pill.
    b.addEventListener('click', () => {
      const box = b.closest('.step, .teach'), idx = [...box.querySelectorAll('.pill')].indexOf(b);
      on();
      const nb = box.querySelectorAll('.pill')[idx]; if (nb && document.activeElement !== nb && document.body.contains(nb)) nb.focus({ preventScroll: true });
    });
    return b;
  }
  function stepBox(k, n) {
    const sec = h('section', 'step', null, $('steps')); sec.id = 'step-' + k; sec.hidden = true;
    h('span', 'num', String(n), sec).setAttribute('aria-hidden', 'true');
    h('h2', '', STEP[k].q, sec); h('p', 'dir', STEP[k].dir, sec);
    const body = h('div', 'body', null, sec); body.setAttribute('role', 'group'); body.setAttribute('aria-label', STEP[k].q);
  }
  // The pills a step offers: [{ v, label, sub, on, cls, group, disabled, title }].
  function options(k) {
    if (k === 't') return TOPICS.map(t => ({ v: t.id, label: t.name, on: TSEL.includes(t.id), cls: 'multi', group: t.strand }));
    if (k === 'c' && blended(S)) return [{ v: 'all', label: 'Mix of everything', sub: 'across your ' + tl(S).length + ' topics', on: P.c }];
    if (k === 'c') return [{ v: 'all', label: 'Mix of everything', sub: 'the whole topic', on: P.c && S.c === 'all' }]
      .concat(tabsOf(S.t).map(tab => ({ v: tab.id, label: tab.name, sub: tab.code, on: P.c && S.c === tab.id })));
    if (k === 'ty') return TYPES.map(t => ({ v: t.id, label: t.name, sub: TY_HINT[t.id], on: TYSEL.includes(t.id), cls: 'multi' }));
    if (k === 'l') return LEVELS.map(l => ({ v: l.id, label: LV_SHORT[l.id][0], sub: LV_SHORT[l.id][1], on: P.l && S.l === l.id }));
    const prev = prevOf(S), first = !prev;
    return [{ v: 'ex', label: 'Worked example', on: S.ex, cls: 'tog', group: 'Also on the sheet', extra: true },
      { v: 'rev', label: 'Review', sub: first ? 'none before ' + (blended(S) ? 'these topics' : 'this topic') : 'from ' + prev.name.toLowerCase(), on: S.rev && !first, cls: 'tog', group: 'Also on the sheet', disabled: first, extra: true }]
      .concat(COUNTS.map(c => ({ v: String(c), label: String(c), sub: 'questions', on: P.n && S.n === c, group: 'Questions' })));
  }
  // Draw a step: open (every pill, in groups) or closed (the pick or picks, then Change).
  function fill(k, how) {
    const sec = secOf(k), body = sec.querySelector('.body'); body.innerHTML = '';
    sec.classList.remove('enter', 'opening', 'leaving');
    const opts = options(k);
    sec.classList.toggle('closed', !OPEN[k] && P[k]);
    if (!OPEN[k] && P[k]) {
      const row = h('div', 'summary', null, body);
      opts.filter(o => o.on).forEach((o, i) => row.appendChild(pill(k === 'n' && !o.extra ? o.label + ' questions' : o.label, true, () => reopen(k),
        { v: o.v, cls: o.cls, i, sub: k === 'n' ? '' : o.sub, title: 'Change this' })));
      const ch = h('button', 'change' + (how === 'flip' && !RM ? ' in' : ''), '← Change', row); ch.type = 'button';
      ch.setAttribute('aria-label', 'Change: ' + STEP[k].q); ch.addEventListener('click', () => reopen(k));
      return;
    }
    let i = 0; const groups = [];
    opts.forEach(o => { let g = groups.find(x => x.name === (o.group || '')); if (!g) groups.push(g = { name: o.group || '', list: [] }); g.list.push(o); });
    groups.forEach(g => {
      const box = h('div', 'grp', null, body); if (g.name && groups.length > 1) h('span', 'gl', g.name, box);
      const row = h('div', 'pills', null, box);
      g.list.forEach(o => { const b = pill(o.label, o.on, () => pick(k, o.v), { v: o.v, cls: o.cls, sub: o.sub, i: i++ }); b.disabled = !!o.disabled; row.appendChild(b); });
    });
    if (k === 'ty') {
      const d = h('button', 'donebtn', 'Done →', body); d.type = 'button'; d.disabled = !TYSEL.length;
      d.addEventListener('click', () => { if (!TYSEL.length) return; P.ty = true; close('ty'); });
    }
    if (k === 't') {
      const d = h('button', 'donebtn', TSEL.length > 1 ? 'Done: blend ' + TSEL.length + ' topics →' : 'Done →', body); d.type = 'button'; d.disabled = !TSEL.length;
      d.addEventListener('click', () => { if (TSEL.length) setTopics(); });
    }
    if (how === 'opening' && !RM) { void sec.offsetWidth; sec.classList.add('opening'); }
  }
  const complete = () => ORDER.every(k => P[k]);
  // Show each step whose earlier steps all have a pick; a step that just appeared rises in.
  function showSteps(animate) {
    let reveal = null;
    ORDER.forEach((k, i) => {
      const sec = secOf(k), open = ORDER.slice(0, i).every(j => P[j]);
      if (open && sec.hidden) { sec.hidden = false; if (animate && !RM) { sec.classList.remove('enter'); void sec.offsetWidth; sec.classList.add('enter'); } if (!reveal) reveal = sec; }
      if (!open) { sec.hidden = true; sec.classList.remove('enter'); }
      sec.classList.toggle('done', P[k]);
    });
    const go = $('go'), was = go.hidden; go.hidden = !complete();
    if (!go.hidden && was && animate && !RM) { go.classList.remove('enter'); void go.offsetWidth; go.classList.add('enter'); reveal = reveal || go; }
    $('wait').hidden = complete();
    if (reveal && animate) setTimeout(() => reveal.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' }), 60);
  }
  // Close a step: fade the other pills, then redraw it closed and glide each pick from where it was.
  function close(k, after) {
    const sec = secOf(k), wasDone = complete();
    const keep = new Set(options(k).filter(o => o.on).map(o => String(o.v)));
    const from = {};
    sec.querySelectorAll('.pill').forEach(b => { if (keep.has(b.dataset.v)) { b.setAttribute('aria-pressed', 'true'); from[b.dataset.v] = b.getBoundingClientRect(); } else b.classList.add('leaving'); });
    sec.querySelectorAll('.grp').forEach(g => { if (![...g.querySelectorAll('.pill')].some(b => keep.has(b.dataset.v))) g.classList.add('leaving'); });
    const d = sec.querySelector('.donebtn'); if (d) d.classList.add('pill', 'leaving');
    sec.classList.add('leaving');
    setTimeout(() => {
      OPEN[k] = false; fill(k, 'flip');
      if (!RM) sec.querySelectorAll('.summary .pill').forEach(b => {
        const r0 = from[b.dataset.v]; if (!r0) return; const r1 = b.getBoundingClientRect();
        b.classList.add('flip'); b.style.transition = 'none'; b.style.transform = 'translate(' + (r0.left - r1.left) + 'px,' + (r0.top - r1.top) + 'px)';
        void b.offsetWidth; b.style.transition = ''; b.style.transform = '';
        setTimeout(() => b.classList.remove('flip'), 500);
      });
      if (after) after();
      showSteps(true);
      S.seed = newSeed();
      update(!wasDone);
    }, OUT_MS);
  }
  // Open a closed step again to change the pick; the steps after it stay as they are.
  function reopen(k) {
    OPEN[k] = true; if (k === 'ty') TYSEL = S.ty.split(''); if (k === 't') TSEL = tl(S);
    fill(k, 'opening');
    const sec = secOf(k), on = sec.querySelector('.pill[aria-pressed="true"]') || sec.querySelector('.pill');
    if (on) on.focus({ preventScroll: true });
    setTimeout(() => sec.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' }), 40);
  }
  function pick(k, v) {
    if (k === 't') {
      TSEL = TSEL.includes(v) ? TSEL.filter(x => x !== v) : [...TSEL, v];
      TSEL = TOPICS.map(t => t.id).filter(id => TSEL.includes(id));
      // Taking every topic off hides the steps after it until one is picked again.
      if (!TSEL.length) P.t = false;
      fill('t'); showSteps(true); if (!P.t) update(false);
    } else if (k === 'c') { S.c = v; P.c = true; close('c'); }
    else if (k === 'ty') {
      TYSEL = TYSEL.includes(v) ? TYSEL.filter(x => x !== v) : [...TYSEL, v];
      TYSEL = TYPES.map(t => t.id).filter(id => TYSEL.includes(id));
      if (TYSEL.length) S.ty = TYSEL.join('');
      // Taking every type off hides the steps after it; while changing an earlier pick the sheet follows along.
      if (!TYSEL.length) P.ty = false;
      fill('ty'); showSteps(true);
      if (P.ty) { S.seed = newSeed(); update(false); } else update(false);
    }
    else if (k === 'l') { S.l = v; P.l = true; close('l'); }
    else if (v === 'ex' || v === 'rev') {
      if (v === 'ex') S.ex = !S.ex; else S.rev = !S.rev;
      fill('n'); if (complete()) { S.seed = newSeed(); update(false); }
    }
    else { S.n = +v; P.n = true; close('n'); }
  }
  // Done on the topic step. A blended review mixes every concept, so its concept step is filled in for you.
  function setTopics() {
    const nt = TSEL.join(''), changed = S.t !== nt || !P.t;
    if (changed) { S.t = nt; S.c = 'all'; const multi = TSEL.length > 1; P.c = multi; OPEN.c = !multi; }
    P.t = true;
    close('t', () => { fill('c', changed && OPEN.c && !secOf('c').hidden ? 'opening' : ''); fill('n'); });
  }
  // Draw the sheet once all five steps have a pick; it rises in the first time.
  function update(first) {
    const out = $('out');
    if (!complete()) { out.innerHTML = ''; $('note').textContent = ''; history.replaceState(null, '', location.pathname + location.search); return; }
    render();
    if (first && !RM) { out.classList.remove('enter'); void out.offsetWidth; out.classList.add('enter'); }
  }
  function startOver() {
    ORDER.forEach(k => { P[k] = false; OPEN[k] = true; });
    Object.assign(S, { t: 'rn', c: 'all', ty: 'S', l: '2', n: 8, ex: true, rev: true, seed: newSeed() }); TYSEL = []; TSEL = [];
    ORDER.forEach(k => fill(k)); showSteps(false); update(false);
    $('bar').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    const f = secOf('t').querySelector('.pill'); if (f) f.focus({ preventScroll: true });
  }
  function fillKey() {
    const box = $('keyMode'); box.innerHTML = '';
    [['none', 'No key'], ['after', 'Sheet + key'], ['only', 'Key only']].forEach(([v, l], i) =>
      box.appendChild(pill(l, S.km === v, () => { S.km = v; fillKey(); if (complete()) render(); }, { i })));
  }
  function boot() {
    ORDER.forEach((k, i) => stepBox(k, i + 1));
    const fromHash = parseCode(location.hash);
    const all = () => { ORDER.forEach(k => { P[k] = true; OPEN[k] = false; }); TYSEL = S.ty.split(''); TSEL = tl(S); };
    // ?topic=<site slug> (the notes folder name, e.g. rational-numbers) or a topic id picks the topic for you.
    const q = new URLSearchParams(location.search).get('topic') || '';
    const fromTopic = TOPIC[q] || TOPICS.find(t => t.notes.split('/')[2] === q);
    if (fromHash) { Object.assign(S, fromHash); all(); }
    else { S.seed = newSeed(); if (fromTopic) { S.t = fromTopic.id; TSEL = [S.t]; P.t = true; OPEN.t = false; } }
    ORDER.forEach(k => fill(k));
    $('teach').hidden = !TEACHER; if (TEACHER) fillKey();
    showSteps(false);
    $('bNew').addEventListener('click', () => { S.seed = newSeed(); update(true); });
    $('bPrint').addEventListener('click', () => window.print());
    $('bOver').addEventListener('click', startOver);
    $('bSee').addEventListener('click', () => { const p = document.querySelector('#out .paper'); if (p) p.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); });
    const open = () => {
      const c = parseCode($('code').value);
      if (!c) { $('note').textContent = 'That sheet code was not recognised. It looks like rn-addf-SW-2-8-ER-12345.'; return; }
      Object.assign(S, c); all(); ORDER.forEach(k => fill(k)); showSteps(false); update(true);
    };
    $('bCode').addEventListener('click', open);
    $('code').addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
    update(false);
  }
  return { boot, build, render, S, parseCode, codeOf, TOPICS };
})();
WS.boot();
