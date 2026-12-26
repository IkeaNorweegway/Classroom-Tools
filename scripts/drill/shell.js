
/* ===== DRILL SHELL START (same in every narrow trainer: Math 9 and Science 7) =====
   A page gives PAGE = { key, course, title, notes, tabs: [TAB, …] } and calls DRILL.boot(PAGE).
   Optional: PAGE.sep (heading separator after "Section N", default —), PAGE.secText(tab) (the whole heading text
   for the 📖 link), PAGE.sans (prompts in the plain font, for science). TAB.cols (2 or 3) sets the choice grid.
   PAGE.levels (2 or 3) turns on levels: a level opens when the one before it is done, and a star is earned with 9 of
   10 first try. The first-try streak is kept per tab, counting only at the open level, so a lower level cannot break it.
   A TAB is one narrow skill:
     id, code (local outcome), name (1–2 words), sec (notes section number), q (short label above the prompt)
     gen(n, level)         -> a new item (from MODEL); n is its place in the round (0–9), level is 1–3 on a levelled page
     prompt(item)          -> HTML for the prompt (optional)
     kind: 'slots' | 'choice' | 'custom', or kind(item) -> one of those (a page that mixes typed and tap answers)
       slots(item)         -> ['y =', {k:'m', tint:'M'}, 'x +', {k:'b', tint:'B'}]   answer boxes inside the math
       choices(item)       -> [{v, label, math}]                                     tap to answer
       panel(box, item, A) -> builds controls; the stage can also set A.resp
     ready(resp, item)     -> a cue if the answer is not complete yet (optional)
     check(item, resp)     -> {ok, code, cue, partial}  cue is six words or fewer; partial: right but not clean (yellow dot)
     answer(item)          -> the right answer, as resp, for Show me
     draw(A, item, V)      -> draws the picture. V.phase: ask | wrong | right | show; V.res from check; V.anim on a new phase
     link(item)            -> {notes, sec, sep} for this item's 📖 link (optional; a tab whose items span topics)
     typeOf(item)          -> the question type, for weighting (optional; default: the item's form/kind/shape/... fields)
     units                 -> optional: a tab that draws from several units. { list: [{id, code, name}], get() -> ids,
                              set(ids), title, lines: [text] }. Clicking the tab opens a unit picker (like Mixed review)
                              before the round; the score screen offers Change units. setTab (tests, saved tab) skips it.
     pin                   -> optional: true puts the tab after the tab bar, beside Mix, so it never scrolls out of view.
   Rounds are 10 items. A dot is green (first try), yellow (second try) or red (shown).
   Stars: on a levelled page a round of 9 or 10 first try earns the level's star and opens the next level.
   Streak: first-try rights in a row, counted only at the open level (a lower level cannot break it); the best is kept.
   Weighting: each question type has a score, saved per tab. A first-try right answer lowers it (to half weight at
   most), a miss or Show me raises it (to about 2.5× at most). Each new item is picked from 8 generated candidates
   by weight, so missed types come back more often and types answered right still appear, less often.
   Mixed review: the "Mixed" button after the tabs opens a picker (two or more tabs, and a level on a levelled page;
   every level is open there). A round deals the picked tabs evenly in shuffled order, the question label starts with
   the tab's code and the 📖 link follows each item. Nothing is saved in mixed review: no stars, bests, streaks or
   weights (the saved weights are still read, so missed types come back more often). The score screen links the
   notes of up to three tabs that were missed. */
const DRILL = (() => {
  const $ = id => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const RM = DEBUG || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const COARSE = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  let ROUND = 10, MASTER = 9;   // a page may set PAGE.round (a review page: 20); a star needs 90 % first try
  const C = { stage: '#0b0f17', grid: '#18212f', grid2: '#222d3e', axis: '#c9d3e1', tick: '#8d9bb0', text: '#f5f7fb', muted: '#a7b4c8',
    blue: '#58c4dd', yellow: '#f7d96f', teal: '#5cd0b3', gold: '#f0ac5f', green: '#83c167', red: '#fc6255', pink: '#ef7fc6', edge: '#263246', panel: '#151d2b' };
  let mix = null, picking = false, mixSel = null, mixLv = 2;   // mixed review: the round, the picker, the picks
  let PAGE, tab, item, resp = {}, att = 0, resolved = false, marks = [], phase = 'ask', lastRes = null, gen = 0, timers = [], lastKey = '';
  const blank = () => ({ v: 2, tab: null, best: {}, w: {}, lv: {}, stars: {}, bests: {}, streak: {}, rv: {}, pick: null });
  let save = blank();
  // Saved data -> a save that is safe to use. Old saves (no v) of a levelled page: a best of 9 or 10 earns the first star.
  function clean(raw, P) {
    const s = blank(), obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
    const num = (x, lo, hi) => Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.floor(x))) : lo;
    const r = obj(raw); s.tab = typeof r.tab === 'string' ? r.tab : null;
    Object.keys(obj(r.w)).forEach(k => { const o = {}; Object.entries(obj(r.w[k])).forEach(([t, x]) => { if (Number.isFinite(x)) o[t] = Math.max(-1, Math.min(1.3, x)); }); s.w[k] = o; });
    P.tabs.forEach(({ id }) => {
      const b = num(obj(r.best)[id], 0, ROUND); if (b) s.best[id] = b;
      const st = obj(obj(r.streak)[id]), c = num(st.c, 0, 1e6); s.streak[id] = { c, b: Math.max(c, num(st.b, 0, 1e6)) };
      if (!P.levels) return;
      s.stars[id] = r.v === 2 ? num(obj(r.stars)[id], 0, P.levels) : b >= MASTER ? 1 : 0;
      const open = Math.min(P.levels, s.stars[id] + 1);
      s.lv[id] = r.v === 2 ? num(obj(r.lv)[id], 1, open) : open;
      s.bests[id] = {}; for (let n = 1; n <= P.levels; n++) { const x = num(obj(obj(r.bests)[id])[n], 0, ROUND); if (x) s.bests[id][n] = x; }
    });
    // A review page: stars s (levels 1–4, 4 = Mixed) and bests b per set of units, and the last picks.
    if (P.units) {
      const ids = P.units.map(u => u.id), okIds = k => k.split('+').every(x => ids.includes(x));
      Object.entries(obj(r.rv)).forEach(([k, v]) => {
        if (!okIds(k)) return; v = obj(v);
        const st = Array.isArray(v.s) ? [...new Set(v.s.filter(n => Number.isInteger(n) && n >= 1 && n <= 4))].sort() : [];
        const b = {}; Object.entries(obj(v.b)).forEach(([n, x]) => { if (+n >= 1 && +n <= 4) { const y = num(x, 0, ROUND); if (y) b[n] = y; } });
        s.rv[k] = { s: st, b };
      });
      const pk = obj(r.pick);
      if (Array.isArray(pk.ids)) s.pick = { ids: pk.ids.filter(x => ids.includes(x)), lv: num(pk.lv, 1, 4) };
    }
    return s;
  }
  function load() { if (DEBUG) { save = clean(null, PAGE); return; } try { save = clean(JSON.parse(localStorage.getItem(PAGE.key) || 'null'), PAGE); } catch (e) { save = clean(null, PAGE); } }
  function store() { if (DEBUG) return; try { localStorage.setItem(PAGE.key, JSON.stringify(save)); } catch (e) { /* storage blocked */ } }

  /* ---------- SVG drawing kit ---------- */
  function el(tag, a, p) { const e = document.createElementNS(NS, tag); for (const k in a || {}) if (a[k] != null) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function tx(p, x, y, s, a) { const e = el('text', Object.assign({ x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: C.text }, a), p); e.textContent = s; return e; }
  // Math text: single letters in italics.
  function mtx(p, x, y, s, a) {
    const e = el('text', Object.assign({ x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: C.text, 'font-size': 26 }, a, { class: 'm' + (a && a.class ? ' ' + a.class : '') }), p);
    let prevItalic = false;
    String(s).split(/(\b[a-z]\b|(?<=\d)[a-z])/).forEach(part => {
      if (!part) return; const it = /^[a-z]$/.test(part);
      // an italic letter leans into a following ² or ³: nudge it right
      const t = el('tspan', it ? { 'font-style': 'italic' } : prevItalic && /^[²³]/.test(part) ? { dx: '0.12em' } : {}, e); t.textContent = part; prevItalic = it;
    });
    return e;
  }
  // A stacked fraction centred at (x, y).
  function frac(p, x, y, n, d, a) {
    a = Object.assign({ 'font-size': 24 }, a); const fs = +a['font-size'], g = el('g', {}, p);
    mtx(g, x, y - fs * .55, n, a); mtx(g, x, y + fs * .6, d, a);
    const w = Math.max(String(n).length, String(d).length) * fs * .55 + 8;
    el('line', { x1: x - w / 2, x2: x + w / 2, y1: y, y2: y, stroke: a.fill || C.text, 'stroke-width': 2 }, g);
    return g;
  }
  function later(ms, f) { const g0 = gen; if (RM) { f(); return; } timers.push(setTimeout(() => { if (g0 === gen) f(); }, ms)); }
  function tween(ms, f, done) {
    const g0 = gen; if (RM) { f(1); if (done) done(); return; }
    const t0 = performance.now();
    const step = now => { if (g0 !== gen) return; const t = Math.min(1, (now - t0) / ms); f(1 - Math.pow(1 - t, 3)); if (t < 1) requestAnimationFrame(step); else if (done) done(); };
    requestAnimationFrame(step);
  }
  // A coordinate grid. o: {x0, y0, w, h, xmin, xmax, ymin, ymax, lab (label every n), grid}
  function plane(p, o) {
    o = Object.assign({ lab: 2 }, o);
    const sx = o.w / (o.xmax - o.xmin), sy = o.h / (o.ymax - o.ymin);
    const X = x => o.x0 + (x - o.xmin) * sx, Y = y => o.y0 + (o.ymax - y) * sy;
    const g = el('g', {}, p), gs = o.ystep || 1, xs = o.xstep || 1;
    for (let x = Math.ceil(o.xmin / xs) * xs; x <= o.xmax + 1e-9; x += xs) el('line', { x1: X(x), x2: X(x), y1: Y(o.ymin), y2: Y(o.ymax), stroke: x === 0 ? C.axis : C.grid2, 'stroke-width': x === 0 ? 2 : 1 }, g);
    for (let y = Math.ceil(o.ymin / gs) * gs; y <= o.ymax + 1e-9; y += gs) el('line', { x1: X(o.xmin), x2: X(o.xmax), y1: Y(y), y2: Y(y), stroke: y === 0 ? C.axis : C.grid2, 'stroke-width': y === 0 ? 2 : 1 }, g);
    const lx = o.labx || o.lab * xs, ly = o.laby || o.lab * gs;
    const y0 = Math.min(Math.max(0, o.ymin), o.ymax), x0 = Math.min(Math.max(0, o.xmin), o.xmax);
    for (let x = Math.ceil(o.xmin / lx) * lx; x <= o.xmax + 1e-9; x += lx) if (x !== 0 && x !== o.xmin) tx(g, X(x), Y(y0) + 14, fmt(x), { 'font-size': 13, fill: C.tick });
    for (let y = Math.ceil(o.ymin / ly) * ly; y <= o.ymax + 1e-9; y += ly) if (y !== 0 && y !== o.ymin) tx(g, X(x0) - 8, Y(y), fmt(y), { 'font-size': 13, fill: C.tick, 'text-anchor': 'end' });
    if (o.xmin < 0 && o.ymin < 0) tx(g, X(0) - 8, Y(0) + 13, '0', { 'font-size': 13, fill: C.tick, 'text-anchor': 'end' });
    mtx(g, X(o.xmax) - 4, Y(y0) - 14, 'x', { 'font-size': 20, fill: C.muted });
    mtx(g, X(x0) + 14, Y(o.ymax) + 10, 'y', { 'font-size': 20, fill: C.muted });
    return { X, Y, sx, sy, o, g, inv: (px, py) => ({ x: o.xmin + (px - o.x0) / sx, y: o.ymax - (py - o.y0) / sy }) };
  }
  // A number line. o: {x0, x1, y, min, max}
  function numLine(p, o) {
    const s = (o.x1 - o.x0) / (o.max - o.min), X = v => o.x0 + (v - o.min) * s, g = el('g', {}, p);
    el('line', { x1: o.x0 - 18, x2: o.x1 + 18, y1: o.y, y2: o.y, stroke: C.axis, 'stroke-width': 2.5, 'marker-end': 'url(#aA)', 'marker-start': 'url(#aAs)' }, g);
    for (let v = o.min; v <= o.max; v++) {
      el('line', { x1: X(v), x2: X(v), y1: o.y - (v % 5 === 0 ? 10 : 6), y2: o.y + (v % 5 === 0 ? 10 : 6), stroke: C.axis, 'stroke-width': v === 0 ? 2.5 : 1.5 }, g);
      if (o.every === 1 || v % (o.every || 2) === 0) tx(g, X(v), o.y + 26, fmt(v), { 'font-size': 15, fill: v === 0 ? C.text : C.tick });
    }
    return { X, s, g, o };
  }
  const fmt = n => (n < 0 ? '−' : '') + Math.abs(Math.round(n * 1000) / 1000);
  function defs(svg) {
    const d = el('defs', {}, svg);
    const cols = { A: C.axis, W: C.text, G: C.gold, B: C.teal, Y: C.yellow, R: C.red, L: C.blue, N: C.green, M: C.muted };
    for (const k in cols) {
      const m = el('marker', { id: 'a' + k, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 15, markerHeight: 15, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, d);
      el('path', { d: 'M0 0L10 5L0 10z', fill: cols[k] }, m);
    }
    const ms = el('marker', { id: 'aAs', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 15, markerHeight: 15, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, d);
    el('path', { d: 'M0 0L10 5L0 10z', fill: C.axis }, ms);
    const f = el('filter', { id: 'glow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, d);
    el('feGaussianBlur', { stdDeviation: 4, result: 'b' }, f);
    const mg = el('feMerge', {}, f); el('feMergeNode', { in: 'b' }, mg); el('feMergeNode', { in: 'SourceGraphic' }, mg);
  }
  function pt(evt) {
    const svg = $('svg'), p = svg.createSVGPoint(); p.x = evt.clientX; p.y = evt.clientY;
    const m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }
  const mathHTML = s => String(s).replace(/(^|[^a-z&;])([a-z])(?![a-z])/g, '$1<i>$2</i>');
  const fracHTML = (n, d) => '<span class="fr"><span>' + n + '</span><span>' + d + '</span></span>';
  // A fraction as HTML: whole numbers plain, others stacked.
  const qHTML = (v, opt) => { v = Q.of(v); const s = v.n < 0 ? '−' : ''; if (v.d === 1) return s + Math.abs(v.n); return s + fracHTML(Math.abs(v.n), v.d); };

  /* ---------- drawing the stage ---------- */
  const A = { el, tx, mtx, frac, plane, numLine, later, tween, C, fmt, pt, mathHTML, fracHTML, qHTML, get resp() { return resp; }, redraw: () => draw(phase, lastRes, false), set: (k, v) => { resp[k] = v; const back = phase === 'wrong'; if (back) setFb('', ''); draw(back ? 'ask' : phase, back ? null : lastRes, false); }, get locked() { return resolved; } };
  function draw(ph, res, anim) {
    gen++; timers.forEach(clearTimeout); timers = [];
    phase = ph; lastRes = res || null;
    const svg = $('svg'); svg.innerHTML = ''; defs(svg);
    A.svg = el('g', {}, svg);
    const V = { phase: ph, res: lastRes, resp, anim: anim !== false };
    // A tab with manip(A, item, V) builds the worked answer out of manipulatives once the item is resolved.
    if (tab.manip && (ph === 'right' || ph === 'show')) tab.manip(A, item, V); else tab.draw(A, item, V);
  }

  const kindOf = (t, it) => typeof t.kind === 'function' ? t.kind(it) : t.kind;
  const K = () => kindOf(tab, item);

  /* ---------- the answer area ---------- */
  function buildAnswer() {
    const box = $('ans'); box.innerHTML = ''; lastSlot = null;
    if (K() === 'slots') {
      const row = document.createElement('div'); row.className = 'slots';
      tab.slots(item).forEach(p => {
        if (typeof p === 'string') { const s = document.createElement('span'); s.innerHTML = mathHTML(p); row.appendChild(s); return; }
        if (p.h != null) { const s = document.createElement('span'); s.innerHTML = p.h; row.appendChild(s); return; }
        const inp = document.createElement('input');
        inp.className = 'slot' + (p.tint ? ' t' + p.tint : '') + (p.wide ? ' wide' : '') + (p.narrow ? ' n' : '') + (p.sup ? ' sup' : ''); inp.dataset.k = p.k;
        inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('aria-label', p.label || p.k);
        if (COARSE) inp.inputMode = 'none';
        inp.addEventListener('input', () => { inp.classList.remove('bad', 'ok'); });
        inp.addEventListener('focus', () => { lastSlot = inp; });
        row.appendChild(inp);
      });
      box.appendChild(row);
      if (COARSE) box.appendChild(keypad());
    } else if (K() === 'choice') {
      const row = document.createElement('div'); const chs = tab.choices(item), long = chs.some(c => String(c.aria || c.label).replace(/<[^>]*>/g, '').length > 8);
      row.className = 'choices' + (tab.cols === 2 ? ' two' : tab.cols === 3 ? ' three' : long ? ' one' : chs.length === 4 ? ' two' : chs.length === 3 ? ' three' : '');
      chs.forEach(c => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'choice' + (c.math ? ' math' : ''); b.dataset.v = c.v;
        b.innerHTML = c.label; b.setAttribute('aria-label', c.aria || c.v);
        b.addEventListener('click', () => { if (resolved) return; resp.v = c.v; check(); });
        row.appendChild(b);
      });
      box.appendChild(row);
    } else if (tab.panel) tab.panel(box, item, A);
    $('bCheck').hidden = K() === 'choice';
  }
  let lastSlot = null;
  function keypad() {
    const k = document.createElement('div'); k.className = 'keypad';
    ['7', '8', '9', '−', '⌫', '4', '5', '6', '/', '.', '1', '2', '3', '0', '±'].forEach(c => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = c;
      b.addEventListener('click', () => {
        const inp = lastSlot || $('ans').querySelector('.slot'); if (!inp || resolved) return;
        if (c === '⌫') inp.value = inp.value.slice(0, -1);
        else if (c === '±') inp.value = /^[−-]/.test(inp.value) ? inp.value.slice(1) : '−' + inp.value;
        else inp.value += c;
        inp.classList.remove('bad', 'ok'); inp.focus();
      });
      k.appendChild(b);
    });
    return k;
  }
  function readSlots() {
    const out = {}; let bad = false, any = false;
    $('ans').querySelectorAll('.slot').forEach(inp => {
      const v = Q.parse(inp.value);
      if (v === null) { bad = true; inp.classList.add('bad'); }
      else if (v !== '') any = true;
      out[inp.dataset.k] = v === '' ? null : v;
    });
    // A blank box counts as 0 once something is filled in.
    if (!bad && any) for (const k in out) if (out[k] === null) out[k] = Q.q(0);
    return bad ? 'bad' : any ? out : null;
  }
  function fillSlots(ans, cls) {
    $('ans').querySelectorAll('.slot').forEach(inp => { const v = ans[inp.dataset.k]; if (v != null) inp.value = typeof v === 'string' ? v : Q.str(v); inp.classList.remove('bad', 'ok'); inp.classList.add(cls); inp.readOnly = true; });
  }

  /* ---------- worked answer ---------- */
  // A tab with worked(item) returns lines of HTML, shown once the item is resolved (right or shown).
  function setWork(on) {
    const stage = $('stageWrap');
    let w = $('work');
    if (!w) { w = document.createElement('div'); w.id = 'work'; w.className = 'work'; w.setAttribute('aria-live', 'polite'); stage.appendChild(w); }
    const lines = on && tab.worked ? tab.worked(item) : null;
    w.hidden = !lines; stage.classList.toggle('worked', !!lines);
    w.innerHTML = lines ? '<div class="wh">Worked answer</div>' + lines.map((l, i) => '<div class="wl fade" style="animation-delay:' + (i * .5) + 's">' + l + '</div>').join('') : '';
    const k = $('ans').querySelector('.keypad'); if (k && lines) k.style.display = 'none';
    // On a phone the picture is above the answer panel: bring the worked answer into view.
    if (lines && window.innerWidth <= 760) stage.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' });
  }

  /* ---------- one item ---------- */
  const level = () => mix ? mix.cur : PAGE.levels ? save.lv[tab.id] : 0;
  const openLevel = () => Math.min(PAGE.levels, save.stars[tab.id] + 1);   // the highest level unlocked on this tab
  const bestNow = () => PAGE.levels ? (save.bests[tab.id][level()] || 0) : (save.best[tab.id] || 0);
  /* ---------- weighting: missed question types come back more often ---------- */
  const TYPE_FIELDS = ['form', 'kind', 'shape', 'type', 'rep', 'ask', 'what', 'mode', 'rule', 'ans', 'useD', 'back', 'direct', 'flip', 'rat', 'idCol'];
  function keyOf(it) {
    if (tab.typeOf) return String(tab.typeOf(it));
    return TYPE_FIELDS.filter(k => typeof it[k] === 'string' || typeof it[k] === 'boolean').map(k => k + ':' + it[k]).join('|');
  }
  const wKey = () => !PAGE.levels || level() === 2 ? tab.id : tab.id + '@' + level();
  const scores = () => (save.w[wKey()] = save.w[wKey()] || {});
  const weightOf = k => Math.pow(2, (save.w[wKey()] || {})[k] || 0);   // reading adds nothing to the save
  function record(right) {
    if (mix) {   // mixed review saves nothing; it notes which tabs were missed, for the score screen
      if (!right) { const m = mix.miss[tab.id] = mix.miss[tab.id] || { n: 0, link: linkOf() }; m.n++; }
      if (!REV()) return;
      // a review page keeps its own weights (no streaks)
      const s = scores(), k = item.__key;
      if (k != null) s[k] = right ? Math.max(-1, (s[k] || 0) - .5) : Math.min(1.3, (s[k] || 0) + 1);
      store(); return;
    }
    if (!PAGE.levels || level() === openLevel()) {
      const st = save.streak[tab.id] = save.streak[tab.id] || { c: 0, b: 0 };
      if (right) { st.c += 1; st.b = Math.max(st.b, st.c); } else st.c = 0;
    }
    const s = scores(), k = item.__key;
    if (k != null) s[k] = right ? Math.max(-1, (s[k] || 0) - .5) : Math.min(1.3, (s[k] || 0) + 1);
    store(); rankLine();
  }
  function newItem(given) {
    let it = given, key = '';
    if (mix && !it) tab = mixDeal();
    if (!it) {
      const cands = [];
      for (let i = 0; i < 40 && cands.length < 8; i++) { const c = tab.gen(marks.length, level() || undefined), k = JSON.stringify(c); if (k !== lastKey) cands.push(c); }
      if (!cands.length) cands.push(tab.gen(marks.length, level() || undefined));
      const ws = cands.map(c => weightOf(keyOf(c))), total = ws.reduce((a, b) => a + b, 0);
      let r = Q.rnd(0, 999999) / 1e6 * total, i = 0; while (i < cands.length - 1 && r >= ws[i]) { r -= ws[i]; i++; }
      it = cands[i]; key = JSON.stringify(it);
    }
    lastKey = key || JSON.stringify(it);
    Object.defineProperty(it, '__key', { value: keyOf(it), enumerable: false, configurable: true, writable: true });
    item = it; resp = {}; att = 0; resolved = false;
    if (tab.link || mix) setNotes(linkOf());
    $('askBox').hidden = false; $('ans').hidden = false; $('acts').hidden = false; $('fb').hidden = false; $('done').hidden = true;
    $('q').textContent = (mix ? tab.code + ' ' + tab.name + ' · ' : '') + (typeof tab.q === 'function' ? tab.q(item) : tab.q);
    const pr = $('prompt'); pr.innerHTML = tab.prompt ? tab.prompt(item) : '';
    const plen = pr.textContent.length; pr.style.fontSize = plen > 24 ? '23px' : plen > 17 ? '27px' : '';
    buildAnswer(); setFb('', ''); setWork(false);
    const bc = $('bCheck'); bc.textContent = 'Check'; bc.classList.remove('go'); $('bShow').disabled = false;
    dots(); rankLine(); draw('ask', null, true);
    const first = $('ans').querySelector('.slot');
    if (first) first.focus();   // touch too: inputMode none keeps the device keyboard down
  }
  function setFb(kind, cue) {
    const f = $('fb'); f.className = 'fb' + (kind ? ' ' + kind : '');
    f.innerHTML = kind ? '<span class="mark">' + (kind === 'ok' ? '✓' : kind === 'bad' ? '✗' : '👁') + '</span><span>' + (cue || '') + '</span>' : '';
  }
  function check() {
    if (resolved) return nextOrFinish();
    let r = resp;
    if (K() === 'choice' && resp.v == null) return;
    if (K() === 'slots') {
      const s = readSlots();
      if (s === 'bad') return setFb('info', 'Numbers only: 3, −2, 3/4, 0.5');
      if (!s) return setFb('info', 'Type your answer');
      r = resp = s;
    }
    const need = tab.ready ? tab.ready(resp, item) : '';
    if (need) return setFb('info', need);
    const res = tab.check(item, r); att++;
    const tries = tab.tries || (K() === 'choice' ? 1 : 2);
    if (res.ok) {
      const clean = att === 1 && !res.partial;   // partial: right, but an earlier step of the item was missed (yellow)
      resolved = true; marks.push(clean ? 'g' : 'y'); record(clean);
      setFb('ok', res.cue || pick(['Yes', 'Right', 'Correct', 'Nice']));
      markAnswer(true); draw('right', res, true); afterResolve();
    } else if (att >= tries) {
      resolved = true; marks.push('r'); record(false);
      setFb('bad', res.cue);
      markAnswer(false); reveal(); draw('show', res, true); afterResolve();
    } else {
      setFb('bad', res.cue);
      markAnswer(false); draw('wrong', res, true);
      const bad = $('ans').querySelector('.slot.bad') || $('ans').querySelector('.slot');
      if (bad) { bad.focus(); if (!COARSE) bad.select(); }
    }
    return res;
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function markAnswer(ok) {
    if (K() === 'slots') {
      const ans = tab.answer(item);
      $('ans').querySelectorAll('.slot').forEach(inp => { const v = resp[inp.dataset.k]; inp.classList.remove('ok', 'bad'); const a = ans[inp.dataset.k]; inp.classList.add(ok || Q.eq(v, typeof a === 'string' ? Q.parse(a) : a) ? 'ok' : 'bad'); });
    } else if (K() === 'choice') {
      $('ans').querySelectorAll('.choice').forEach(b => { if (b.dataset.v === String(resp.v)) b.classList.add(ok ? 'ok' : 'bad'); });
    }
  }
  function reveal() {
    const ans = tab.answer(item);
    if (K() === 'slots') fillSlots(ans, 'shown');
    else if (K() === 'choice') $('ans').querySelectorAll('.choice').forEach(b => { if (b.dataset.v === String(ans.v)) b.classList.add('ok'); });
    else resp.shown = ans;
  }
  function afterResolve() {
    setWork(true);
    $('ans').querySelectorAll('button, input').forEach(b => { if (b.classList.contains('slot')) b.readOnly = true; else b.disabled = true; });
    const bc = $('bCheck'); bc.hidden = false; bc.textContent = marks.length >= ROUND ? 'Finish' : 'Next →'; bc.classList.add('go'); $('bShow').disabled = true;
    dots(); if (!COARSE) bc.focus();
  }
  function show() {
    if (resolved) return;
    resolved = true; marks.push('r'); record(false); reveal();
    setFb('info', 'Watch');
    draw('show', { ok: false, code: 'shown' }, true); afterResolve();
  }
  function nextOrFinish() { if (!$('done').hidden) return; if (marks.length >= ROUND) finish(); else newItem(); }
  function dots() {
    const d = $('dots'); d.innerHTML = ''; d.hidden = picking;   // no round yet while the picker is open
    for (let i = 0; i < ROUND; i++) { const s = document.createElement('span'); if (marks[i]) s.className = marks[i]; else if (i === marks.length) s.className = 'now'; d.appendChild(s); }
    d.classList.toggle('many', ROUND > 10);
    d.setAttribute('aria-label', 'This round: ' + marks.filter(m => m === 'g').length + ' first try out of ' + marks.length);
  }
  function finish() {
    if (mix) return mixFinish();
    const score = marks.filter(m => m === 'g').length, played = level();
    let earned = false, newBest = false;
    if (!PAGE.levels) {
      const old = save.best[tab.id] || 0;
      save.best[tab.id] = Math.max(old, score);
      newBest = score > old && old > 0;
    } else {
      const bests = save.bests[tab.id], old = bests[played] || 0;
      if (score > old) bests[played] = score;
      newBest = score > old && old > 0;
      if (score >= MASTER && played === openLevel() && save.stars[tab.id] < played) {
        save.stars[tab.id] = played; earned = true;
        if (played < PAGE.levels) save.lv[tab.id] = played + 1;
      }
    }
    store(); tabsBar(); rankLine();
    $('askBox').hidden = true; $('ans').hidden = true; $('acts').hidden = true; $('fb').hidden = true;
    const i = PAGE.tabs.indexOf(tab), nx = PAGE.tabs[i + 1];
    setWork(false);
    const d = $('done'); d.hidden = false;
    const won = earned ? '★ Level ' + played + ' done' : newBest ? 'New best!' : '';
    d.innerHTML = '<div class="score">' + score + '<small>/' + ROUND + '</small></div>' +
      (won ? '<div class="won">' + won + '</div>' : '') +
      '<button type="button" class="btn primary" id="bAgain">' + (earned && played < PAGE.levels ? 'Level ' + (played + 1) + ' →' : '↻ Again') + '</button>' +
      (tab.units ? '<button type="button" class="btn" id="bUnits">Change units</button>' : nx ? '<button type="button" class="btn" id="bNextTab">' + nx.name + ' →</button>' : '') +
      (score < 7 ? '<a class="notes" style="justify-content:center" href="' + notesHref(linkOf()) + '" target="_blank" rel="noopener">📖 Jump back to the notes <small>§' + linkOf().sec + '</small></a>' : '');
    $('bAgain').onclick = () => setTab(tab.id);
    if (tab.units) $('bUnits').onclick = () => unitPicker(tab);
    else if (nx) $('bNextTab').onclick = () => setTab(nx.id);
    $('svg').innerHTML = ''; defs($('svg'));
    roundMarks(el('g', {}, $('svg')));
    if (!COARSE) $('bAgain').focus();
  }
  const notesHref = t => (t.notes || PAGE.notes) + '#:~:text=' + encodeURIComponent(PAGE.secText ? PAGE.secText(t) : 'Section ' + t.sec + ' ' + (t.sep || PAGE.sep || '—'));

  /* ---------- tabs ---------- */
  function rankLine() {
    const r = $('rank'); if (!r) return;
    r.innerHTML = '';
    if (mix || picking) {
      const t = document.createElement('span'); t.className = 'rtxt';
      if (REV()) {
        const b = mix ? revRec(mix.ids).b[mix.lv] || 0 : 0;
        t.textContent = mix ? (mix.lv === MIXED ? 'Mixed · this one Level ' + mix.cur : lvName(mix.lv)) + ' · Best ' + b + '/' + ROUND : '';
      } else t.textContent = mix ? 'Mixed review' + (mix.lv ? ' · Level ' + mix.lv : '') + ' · not saved' : 'Mixed review · not saved';
      r.appendChild(t); return;
    }
    if (PAGE.levels) {
      const stars = save.stars[tab.id] || 0, open = openLevel(), cur = level();
      for (let n = 1; n <= PAGE.levels; n++) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'lvb';
        b.textContent = n <= stars ? '★' : '☆';
        b.disabled = n > open;
        b.setAttribute('aria-pressed', n === cur ? 'true' : 'false');
        b.setAttribute('aria-label', 'Level ' + n + (n > open ? ', locked' : n <= stars ? ', done' : ''));
        b.onclick = () => setLevel(n);
        r.appendChild(b);
      }
    }
    const txt = document.createElement('span'); txt.className = 'rtxt';
    const st = save.streak[tab.id] || { c: 0, b: 0 };
    txt.textContent = 'Best ' + bestNow() + '/' + ROUND + ' · Streak ' + st.c + (st.b > st.c ? ' (best ' + st.b + ')' : '');
    r.appendChild(txt);
  }
  function setLevel(n) {
    if (PAGE.levels) {
      if (n === level() && $('done').hidden) return;   // tapping the level you are on does not restart the round
      const hi = DEBUG ? PAGE.levels : openLevel();
      if (n >= 1 && n <= hi) { save.lv[tab.id] = n; store(); }
    }
    setTab(tab.id);
  }
  function tabsBar() {
    const bar = $('tabs'); bar.innerHTML = '';
    if (REV()) {   // a review page: one pill per picked unit; any of them, or Units, opens the picker
      const on = mix ? mix.ids : mixSel || [];
      PAGE.units.filter(u => on.includes(u.id)).forEach(u => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false');
        b.innerHTML = '<small>' + esc(u.code) + '</small>' + esc(u.short || u.name); b.title = u.name;
        b.addEventListener('click', () => mixPicker()); bar.appendChild(b);
      });
      let m = $('mixBtn');
      if (!m) {
        m = document.createElement('button'); m.type = 'button'; m.className = 'tab mixtab'; m.id = 'mixBtn';
        m.innerHTML = '<small>PICK</small>Units'; m.setAttribute('aria-label', 'Pick units');
        m.addEventListener('click', () => mixPicker()); bar.after(m);
      }
      m.setAttribute('aria-pressed', picking ? 'true' : 'false');
      const tot = $('total'); if (tot) tot.textContent = Object.values(save.rv).reduce((a, v) => a + v.s.length, 0) + ' ★';
      return;
    }
    PAGE.tabs.forEach(t => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', t === tab && !mix && !picking ? 'true' : 'false');
      const stars = PAGE.levels ? (save.stars[t.id] || 0) : 0;
      b.innerHTML = '<small>' + t.code + (stars ? ' <span class="tstars" aria-label="' + stars + (stars === 1 ? ' star' : ' stars') + '">' + '★'.repeat(stars) + '</span>' : '') + '</small>' + t.name +
        (!PAGE.levels && (save.best[t.id] || 0) >= 8 ? '<span class="star" aria-label="8 or more"></span>' : '');
      b.addEventListener('click', () => t.units ? unitPicker(t) : setTab(t.id));
      // TAB.pin: the tab sits after the bar (beside Mix), outside the scrolling, so it is always in view
      if (t.pin) { b.classList.add('pintab'); b.id = 'pin_' + t.id; const old = $(b.id); if (old) old.replaceWith(b); else bar.after(b); }
      else bar.appendChild(b);
    });
    // The mixed review button sits after the tabs, outside the scrolling bar, so it is always in view.
    let m = $('mixBtn');
    if (!m && PAGE.tabs.length > 1) {
      m = document.createElement('button'); m.type = 'button'; m.className = 'tab mixtab'; m.id = 'mixBtn';
      m.innerHTML = '<small>REVIEW</small>Mix'; m.title = 'Mixed review: questions from several topics'; m.setAttribute('aria-label', 'Mixed review');
      m.addEventListener('click', () => mixPicker());
      bar.after(m);
    }
    if (m) m.setAttribute('aria-pressed', mix || picking ? 'true' : 'false');
    // A trainer whose course has a unit review page links to it, beside Mix (build.sh sets REVIEW_LINK).
    if (typeof REVIEW_LINK === 'string' && !$('revBtn')) {
      const a = document.createElement('a'); a.className = 'tab mixtab'; a.id = 'revBtn'; a.href = REVIEW_LINK;
      a.innerHTML = '<small>UNITS</small>Review'; a.title = 'Unit review: every concept from the units you have learned'; a.setAttribute('aria-label', 'Unit review');
      (m || bar).after(a);
    }
    const tot = $('total');
    if (tot) tot.textContent = PAGE.levels
      ? PAGE.tabs.reduce((a, t) => a + (save.stars[t.id] || 0), 0) + '/' + (PAGE.tabs.length * PAGE.levels) + ' ★'
      : PAGE.tabs.reduce((a, t) => a + (save.best[t.id] || 0), 0) + '/' + (PAGE.tabs.length * ROUND);
  }
  function setNotes(t) {
    const n = $('notes'); n.href = notesHref(t); $('notesSec').textContent = '§' + t.sec;
    n.title = 'Notes, Section ' + t.sec; n.setAttribute('aria-label', 'Jump back to the notes, Section ' + t.sec);
  }
  // A tab with link(item) points the 📖 button at the current item's own notes.
  const linkOf = () => tab.link ? Object.assign({}, tab, tab.link(item)) : tab;
  function setTab(id) {
    tab = PAGE.tabs.find(t => t.id === id) || PAGE.tabs[0];
    mix = null; picking = false;
    save.tab = tab.id; store(); marks = []; lastKey = '';
    tabsBar();
    setNotes(tab);
    newItem();
  }
  /* ---------- mixed review (any trainer) and unit review (a review page: PAGE.units) ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // A tab that draws from several units (TAB.units): pick one or more, then start the round on that tab.
  function unitPicker(t) {
    const U = t.units, L = U.list;
    let sel = (U.get() || []).filter(id => L.some(u => u.id === id)); if (!sel.length) sel = L.map(u => u.id);
    tab = t; mix = null; picking = false; marks = []; lastKey = ''; gen++; timers.forEach(clearTimeout); timers = [];
    save.tab = t.id; store();
    if (typeof setWork === 'function') setWork(false);
    tabsBar(); rankLine(); dots(); hideAsk(); setNotes(t);
    const d = $('done'); d.hidden = false;
    d.innerHTML = '<div class="q">' + esc(U.title || t.name) + '</div>' +
      '<div class="mixh">Units <button type="button" class="mixall" id="mixAll"></button></div>' +
      '<div class="mixgrid" role="group" aria-label="Units">' + L.map(u => '<button type="button" data-id="' + esc(u.id) + '"><small>' + esc(u.code) + '</small>' + esc(u.name) + '</button>').join('') + '</div>' +
      '<button type="button" class="btn primary" id="mixGo"></button>';
    const sync = () => {
      d.querySelectorAll('.mixgrid button').forEach(b => b.setAttribute('aria-pressed', sel.includes(b.dataset.id)));
      $('mixAll').textContent = sel.length === L.length ? 'Clear' : 'All';
      const go = $('mixGo'); go.disabled = !sel.length;
      go.textContent = sel.length ? 'Start: ' + sel.length + (sel.length === 1 ? ' unit' : ' units') + ' →' : 'Pick one or more units';
    };
    d.querySelectorAll('.mixgrid button').forEach(b => b.onclick = () => {
      const id = b.dataset.id; sel = sel.includes(id) ? sel.filter(x => x !== id) : L.map(u => u.id).filter(x => x === id || sel.includes(x)); sync();
    });
    $('mixAll').onclick = () => { sel = sel.length === L.length ? [] : L.map(u => u.id); sync(); };
    $('mixGo').onclick = () => { U.set(sel.slice()); setTab(t.id); };
    sync();
    const svg = $('svg'); svg.innerHTML = ''; defs(svg); const g = el('g', {}, svg);
    tx(g, 320, 150, U.title || t.name, { 'font-size': 40, 'font-weight': 700 });
    (U.lines || []).forEach((s2, i) => tx(g, 320, 205 + i * 30, s2, { 'font-size': 19, fill: C.muted }));
    if (!COARSE) $('mixGo').focus();
  }
  function hideAsk() { $('askBox').hidden = true; $('ans').hidden = true; $('acts').hidden = true; $('fb').hidden = true; }
  const REV = () => !!PAGE.units, MIXED = 4;   // level 4 on a review page is Mixed: a random level for each question
  // What the picker offers: units on a review page, single tabs on a trainer.
  const groups = () => REV() ? PAGE.units : PAGE.tabs.map(t => ({ id: t.id, code: t.code, name: t.name, tabs: [t.id] }));
  const minPick = () => REV() ? 1 : 2;
  const lvName = n => n === MIXED ? 'Mixed' : 'Level ' + n;
  const revKey = ids => ids.slice().sort().join('+');
  const revRec = ids => save.rv[revKey(ids)] || { s: [], b: {} };
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // The next tab: the picked groups in shuffled order, reshuffled each pass; inside a unit its tabs take turns the same
  // way. The same tab never comes twice in a row when there is a choice.
  function mixDeal() {
    const G = groups().filter(g => mix.ids.includes(g.id));
    if (!mix.deck.length) {
      mix.deck = shuffle(G.map(g => g.id));
      if (mix.deck.length > 1 && mix.deck[0] === mix.lastG) [mix.deck[0], mix.deck[1]] = [mix.deck[1], mix.deck[0]];
    }
    const gid = mix.lastG = mix.deck.shift(), g = G.find(x => x.id === gid);
    let sub = mix.sub[gid];
    if (!sub || !sub.length) {
      sub = mix.sub[gid] = shuffle(g.tabs.slice());
      if (sub.length > 1 && sub[0] === mix.last) [sub[0], sub[1]] = [sub[1], sub[0]];
    }
    mix.last = sub.shift();
    mix.cur = mix.lv === MIXED ? 1 + Math.floor(Math.random() * PAGE.levels) : mix.lv;
    return PAGE.tabs.find(t => t.id === mix.last);
  }
  function mixStart(ids, lv) {
    const G = groups();
    ids = (ids || mixSel).filter(id => G.some(g => g.id === id));
    if (ids.length < minPick()) return;
    mixSel = ids.slice(); if (lv != null) mixLv = lv;
    const top = PAGE.levels ? (REV() ? MIXED : PAGE.levels) : 0;
    const lvl = top ? Math.min(top, Math.max(1, mixLv)) : 0;
    if (REV()) { save.pick = { ids: mixSel.slice(), lv: lvl }; store(); }
    mix = { ids, lv: lvl, cur: lvl, deck: [], sub: {}, last: null, lastG: null, miss: {} };
    picking = false; marks = []; lastKey = '';
    tabsBar(); newItem();
  }
  function mixPicker() {
    const G = groups(), rev = REV(), top = PAGE.levels ? (rev ? MIXED : PAGE.levels) : 0;
    if (!mixSel) mixSel = rev ? [] : G.map(g => g.id);
    if (top) mixLv = Math.min(top, Math.max(1, mixLv));
    mix = null; picking = true; marks = []; gen++; timers.forEach(clearTimeout); timers = [];
    if (typeof setWork === 'function') setWork(false);
    tabsBar(); rankLine(); dots(); hideAsk(); setNotes(tab);
    const d = $('done'); d.hidden = false;
    const lvRow = top ? '<div class="mixh">Level</div><div class="mixlv" role="group" aria-label="Level">' +
      Array.from({ length: top }, (_, k) => '<button type="button" data-lv="' + (k + 1) + '"></button>').join('') + '</div>' : '';
    d.innerHTML = '<div class="q">' + (rev ? 'Unit review' : 'Mixed review') + '</div>' +
      '<div class="mixh">' + (rev ? 'Units you have learned' : 'Topics') + ' <button type="button" class="mixall" id="mixAll"></button></div>' +
      '<div class="mixgrid' + (rev ? ' units' : '') + '" role="group" aria-label="' + (rev ? 'Units' : 'Topics') + '">' + G.map(g => '<button type="button" data-id="' + esc(g.id) + '"><small>' + esc(g.code) + '</small>' + esc(g.name) + '</button>').join('') + '</div>' +
      lvRow +
      '<button type="button" class="btn primary" id="mixGo"></button>';
    const sync = () => {
      d.querySelectorAll('.mixgrid button').forEach(b => b.setAttribute('aria-pressed', mixSel.includes(b.dataset.id)));
      const rec = rev && mixSel.length ? revRec(mixSel) : null;
      d.querySelectorAll('.mixlv button').forEach(b => {
        const n = +b.dataset.lv, star = rec && rec.s.includes(n);
        b.setAttribute('aria-pressed', n === mixLv);
        b.textContent = (n === MIXED ? 'Mixed' : n) + (star ? ' ★' : '');
        b.setAttribute('aria-label', lvName(n) + (star ? ', star earned' : ''));
      });
      $('mixAll').textContent = mixSel.length === G.length ? 'Clear' : 'All';
      const go = $('mixGo'), n = mixSel.length, unit = rev ? (n === 1 ? 'unit' : 'units') : 'topics';
      go.disabled = n < minPick();
      go.textContent = n < minPick() ? (rev ? 'Pick the units you have learned' : 'Pick two or more topics') : 'Start: ' + n + ' ' + unit + ' →';
      const r = $('rank');
      if (rev && r) r.querySelector('.rtxt').textContent = rec && rec.b[mixLv] ? 'Best ' + rec.b[mixLv] + '/' + ROUND + ' at ' + lvName(mixLv) + ' for these units' : 'Unit review · ' + ROUND + ' questions';
    };
    d.querySelectorAll('.mixgrid button').forEach(b => b.onclick = () => {
      const id = b.dataset.id; mixSel = mixSel.includes(id) ? mixSel.filter(x => x !== id) : G.map(g => g.id).filter(x => x === id || mixSel.includes(x)); sync();
    });
    d.querySelectorAll('.mixlv button').forEach(b => b.onclick = () => { mixLv = +b.dataset.lv; sync(); });
    $('mixAll').onclick = () => { mixSel = mixSel.length === G.length ? [] : G.map(g => g.id); sync(); };
    $('mixGo').onclick = () => mixStart();
    sync();
    // The picture: what this review is.
    const svg = $('svg'); svg.innerHTML = ''; defs(svg); const g = el('g', {}, svg);
    if (rev) {
      tx(g, 320, 130, 'Unit review', { 'font-size': 40, 'font-weight': 700 });
      tx(g, 320, 185, 'Pick the units you have learned.', { 'font-size': 19, fill: C.muted });
      tx(g, 320, 215, 'Questions come from every idea in them, shuffled together.', { 'font-size': 19, fill: C.muted });
      tx(g, 320, 245, 'Mixed gives each question a random level.', { 'font-size': 19, fill: C.muted });
      tx(g, 320, 295, MASTER + ' of ' + ROUND + ' right on the first try earns that level\u2019s star.', { 'font-size': 17, fill: C.gold });
    } else {
      tx(g, 320, 150, 'Mixed review', { 'font-size': 40, 'font-weight': 700 });
      tx(g, 320, 205, 'Questions from the topics you pick, shuffled together.', { 'font-size': 19, fill: C.muted });
      tx(g, 320, 235, 'You decide which idea each one needs.', { 'font-size': 19, fill: C.muted });
      tx(g, 320, 285, 'Practice only: no stars or points are saved.', { 'font-size': 17, fill: C.gold });
    }
    if (!COARSE) $('mixGo').focus();
  }
  function mixFinish() {
    const score = marks.filter(m => m === 'g').length, rev = REV();
    let won = '', next = null;
    if (rev) {   // a review page saves a best and a star per set of units and level
      const k = revKey(mix.ids), rec = save.rv[k] = save.rv[k] || { s: [], b: {} }, old = rec.b[mix.lv] || 0;
      if (score > old) rec.b[mix.lv] = score;
      if (score >= MASTER && !rec.s.includes(mix.lv)) { rec.s.push(mix.lv); rec.s.sort(); won = '★ ' + lvName(mix.lv) + ' done'; }
      else if (score > old && old > 0) won = 'New best!';
      if (score >= MASTER && mix.lv && mix.lv < MIXED) next = mix.lv + 1;
      store();
    }
    rankLine(); hideAsk(); tabsBar();
    if (typeof setWork === 'function') setWork(false);
    const miss = Object.entries(mix.miss).sort((a, b) => b[1].n - a[1].n || PAGE.tabs.findIndex(t => t.id === a[0]) - PAGE.tabs.findIndex(t => t.id === b[0])).slice(0, 3);
    const d = $('done'); d.hidden = false;
    d.innerHTML = '<div class="score">' + score + '<small>/' + ROUND + '</small></div>' +
      '<div class="won">' + (won || (rev ? 'Unit review' : 'Mixed review') + (mix.lv ? ' · ' + lvName(mix.lv) : '')) + '</div>' +
      (miss.length ? '<div class="mixh">Look back at</div>' + miss.map(([id, m]) => { const t = PAGE.tabs.find(x => x.id === id);
        return '<a class="notes" style="justify-content:center" href="' + notesHref(m.link) + '" target="_blank" rel="noopener">📖 ' + esc(t.code + ' ' + t.name) + ' <small>§' + m.link.sec + '</small></a>'; }).join('') : '') +
      '<button type="button" class="btn primary" id="bAgain">' + (next ? lvName(next) + ' →' : '↻ Again') + '</button>' +
      '<button type="button" class="btn" id="bMixPick">' + (rev ? 'Change units' : 'Change topics') + '</button>';
    $('bAgain').onclick = () => mixStart(mix.ids, next || mix.lv || null);
    $('bMixPick').onclick = () => mixPicker();
    $('svg').innerHTML = ''; defs($('svg'));
    roundMarks(el('g', {}, $('svg')));
    if (!COARSE) $('bAgain').focus();
  }
  // The round's marks on the score screen, in rows of 10.
  function roundMarks(g) {
    const rows = Math.ceil(marks.length / 10);
    marks.forEach((m, k) => el('circle', { cx: 320 + (k % 10 - 4.5) * 46, cy: 210 + (Math.floor(k / 10) - (rows - 1) / 2) * 56, r: 16, fill: m === 'g' ? C.green : m === 'y' ? C.yellow : C.red, class: 'pop', style: 'animation-delay:' + k * 60 + 'ms' }, g));
  }
  function boot(P) {
    PAGE = P; ROUND = P.round || 10; MASTER = Math.ceil(ROUND * .9); load();
    if (RM) document.body.classList.add('nomo');
    if (P.sans) document.body.classList.add('sans');
    // Course colour for the top bar (the site's editorial canvas); the picture stays dark.
    document.body.dataset.course = /^Science/.test(P.course) ? 'science7' : /^Social/.test(P.course) ? 'social9' : 'math9';
    $('course').textContent = P.course; $('title').textContent = P.title;
    $('bCheck').addEventListener('click', check);
    $('bShow').addEventListener('click', show);
    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || !$('done').hidden) return;
      e.preventDefault(); check();
    });
    if (P.units) {   // a review page opens on the unit picker, with the last picks
      tab = P.tabs[0];
      if (save.pick) { mixSel = save.pick.ids; mixLv = save.pick.lv; }
      mixPicker();
    } else setTab(save.tab);
    if (DEBUG) window.DRILL = { PAGE, MODEL: typeof MODEL !== 'undefined' ? MODEL : null, setTab, unitPicker, setLevel, level, newItem, check, show,
      mixStart, mixPicker, mixState: () => mix && { ids: mix.ids.slice(), lv: mix.lv, cur: mix.cur, miss: JSON.parse(JSON.stringify(mix.miss)) }, picking: () => picking,
      clean: raw => clean(raw, PAGE), getSave: () => JSON.parse(JSON.stringify(save)), putSave: raw => { save = clean(raw, PAGE); if (PAGE.units) { mixSel = save.pick ? save.pick.ids : null; if (save.pick) mixLv = save.pick.lv; mixPicker(); } else setTab(save.tab); },
      fill: vals => { $('ans').querySelectorAll('.slot').forEach(inp => { inp.value = vals[inp.dataset.k] != null ? vals[inp.dataset.k] : ''; }); },
      pickChoice: v => { const b = [...$('ans').querySelectorAll('.choice')].find(x => x.dataset.v === String(v)); if (b) b.click(); },
      setResp: o => { Object.assign(resp, o); draw(phase, lastRes, false); },
      state: () => ({ tab: tab.id, item, att, resolved, marks: marks.slice(), phase, fb: $('fb').textContent, resp }),
      keyOf: (it, t) => { const cur = tab; if (t) tab = t; try { return keyOf(it); } finally { tab = cur; } }, weights: () => Object.assign({}, scores()), resetWeights: () => { save.w[wKey()] = {}; }, setScore: (k, s) => { scores()[k] = s; } };
  }
  // A page that rewrites the question label (step labels) calls this, so mixed review keeps the tab's code in front.
  const label = s => { $('q').textContent = (mix ? tab.code + ' ' + tab.name + ' · ' : '') + s; };
  return { boot, kindOf, C, el, tx, mtx, frac, mathHTML, fracHTML, qHTML, label };
})();
/* ===== DRILL SHELL END ===== */

