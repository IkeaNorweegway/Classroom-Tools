
/* ===================== PAGE: pictures and tabs ===================== */
const { C, qHTML, fracHTML, mathHTML } = DRILL;
const SUP = s => '<sup>' + s + '</sup>';
const neg = n => (n < 0 ? '−' : '') + Math.abs(n);
const bH = b => b.letter ? '<i>' + b.s + '</i>' : b.s;
const pH = (b, e) => bH(b) + (e === 1 ? '' : SUP(neg(e)));
// A power drawn in SVG: base with a raised exponent.
function pw(A, p, x, y, base, exp, a) {
  a = Object.assign({ 'font-size': 40 }, a || {});
  const fs = +a['font-size'], t = A.el('text', Object.assign({ x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'm', fill: C.text }, a), p);
  const sp = (s, at) => { const e = A.el('tspan', at || {}, t); e.textContent = s; return e; };
  String(base).split(/([a-z])/).forEach(s => { if (s) sp(s, /^[a-z]$/.test(s) ? { 'font-style': 'italic' } : {}); });
  if (exp !== '' && exp != null) sp(String(exp), { dy: -fs * .42, 'font-size': fs * .62, fill: a.expFill || a.fill || C.text });
  return t;
}
// A row of factor chips centred on cx. Returns the chip centres.
function chipRow(A, p, cx, y, labels, o) {
  o = o || {}; const n = labels.length, gap = 6, maxW = o.maxW || 560;
  let w = Math.max(...labels.map(s => 18 + String(s).length * 14)); w = Math.min(w, (maxW - gap * (n - 1)) / n);
  const fs = Math.min(24, w * .55), total = n * w + gap * (n - 1), xs = [];
  labels.forEach((s, i) => {
    const x = cx - total / 2 + i * (w + gap) + w / 2, col = Array.isArray(o.col) ? o.col[i] : (o.col || C.blue);
    const g = A.el('g', { class: o.cls || null, style: o.cls ? 'animation-delay:' + (i * (o.step || 50)) + 'ms' : null }, p);
    A.el('rect', { x: x - w / 2, y: y - 22, width: w, height: 44, rx: 9, fill: col, 'fill-opacity': .16, stroke: col, 'stroke-width': 2 }, g);
    A.mtx(g, x, y + 1, s, { 'font-size': fs, fill: col });
    xs.push(x);
  });
  return { xs, w };
}
const strike = (A, x, y, w) => A.el('path', { d: 'M' + (x - w / 2 + 4) + ' ' + (y + 18) + 'L' + (x + w / 2 - 4) + ' ' + (y - 18), stroke: C.red, 'stroke-width': 3, class: 'fade' }, A.svg);
const done = V => V.phase === 'right' || V.phase === 'show';
const valSlot = () => ['=', { k: 'v', label: 'value', wide: true }];
const lawSlots = it => it.b.letter ? [{ h: '<i>' + it.b.s + '</i>' }, { k: 'e', sup: true, label: 'exponent' }] : [{ k: 'b', label: 'base' }, { k: 'e', sup: true, label: 'exponent' }];
const lawAns = it => it.b.letter ? { e: Q.q(it.e) } : { b: Q.q(it.b.v), e: Q.q(it.e) };
const TYPE_FIELDS = ['form', 'kind', 'shape', 'type', 'rep', 'ask', 'what', 'mode', 'rule', 'ans', 'useD', 'back', 'direct', 'flip', 'rat', 'idCol'];
const defKey = it => TYPE_FIELDS.filter(k => typeof it[k] === 'string' || typeof it[k] === 'boolean').map(k => k + ':' + it[k]).join('|');
const typeKey = (it, set, today) => set.has(it.form) ? it.form : today(it);
const S = (s, col) => ({ s, col });
const PW = (b, e, col, ecol) => ({ b: String(b), e: e === 1 || e == null ? null : (typeof e === 'number' ? neg(e) : e), col, ecol });
const FR = (n, d, negative, e, col) => ({ n, d, neg: !!negative, e: e === 1 || e == null ? null : e, col });
const NUM = (v, col) => ({ num: v, col });

/* One row layout for every Level 3 picture. */
function textW(A, s, fs) {
  const e = A.mtx(A.svg, -9999, -9999, s, { 'font-size': fs }); let w = 0;
  try { w = e.getComputedTextLength ? e.getComputedTextLength() : 0; } catch (x) { /* not rendered */ }
  if (!w) w = String(s).length * fs * .55;
  if (e.parentNode) e.parentNode.removeChild(e); return w;
}
function paren(A, g, x, y, H, dir, col) {
  A.el('path', { d: 'M' + x + ' ' + (y - H / 2) + 'Q' + (x + dir * H * .34) + ' ' + y + ' ' + x + ' ' + (y + H / 2), stroke: col || C.text, 'stroke-width': 2.4, fill: 'none' }, g);
}
function drawSup(A, g, parts, fs, col, x, y) {
  const gg = A.el('g', {}, g), w = drawParts(A, gg, parts, fs, col);
  gg.setAttribute('transform', 'translate(' + x + ',' + y + ')');
  return w;
}
function drawPart(A, g, p, fs, afterOp, dc) {
  const col = p.col || dc || C.text;
  if (p.num != null) {
    const ns = neg(p.num), tw = textW(A, ns, fs);
    if (p.num < 0 && afterOp) { A.mtx(g, -tw / 2 - fs * .18, 0, '(', { 'font-size': fs, fill: col }); A.mtx(g, 0, 0, ns, { 'font-size': fs, fill: col }); A.mtx(g, tw / 2 + fs * .18, 0, ')', { 'font-size': fs, fill: col }); }
    else A.mtx(g, 0, 0, ns, { 'font-size': fs, fill: col });
    return;
  }
  if (p.b != null) {
    const bw = textW(A, p.b, fs);
    A.mtx(g, 0, 0, p.b, { 'font-size': fs, fill: col, 'text-anchor': 'start' });
    if (p.eparts) drawSup(A, g, p.eparts, fs * .62, p.ecol || col, bw + fs * .05, -fs * .42);
    else if (p.e != null) A.mtx(g, bw + fs * .06, -fs * .42, String(p.e), { 'font-size': fs * .62, fill: p.ecol || col, 'text-anchor': 'start' });
    return;
  }
  if (p.s != null) { A.mtx(g, 0, 0, p.s, { 'font-size': fs, fill: col }); return; }
  if (p.n != null) {
    const num = String(p.n), den = String(p.d), fw = Math.max(num.length, den.length) * fs * .55 + 8;
    let left = -fw / 2;
    if (p.neg) { A.mtx(g, left - fs * .5, 0, '−', { 'font-size': fs, fill: col }); left -= fs * .8; }
    A.frac(g, 0, 0, num, den, { 'font-size': fs, fill: col });
    const right = fw / 2;
    if (p.e != null || (p.neg && afterOp)) {
      paren(A, g, left - fs * .14, 0, fs * 2.45, -1, col); paren(A, g, right + fs * .14, 0, fs * 2.45, 1, col);
    }
    if (p.e != null) A.mtx(g, right + fs * .14 + fs * 2.45 * .17 + 4, -fs * .8, String(p.e), { 'font-size': fs * .62, fill: p.ecol || col, 'text-anchor': 'start' });
    return;
  }
  if (p.top != null) {
    const gt = A.el('g', {}, g), gb = A.el('g', {}, g);
    const wt = drawParts(A, gt, p.top, fs * .8, dc), wb = drawParts(A, gb, p.bot, fs * .8, dc), w = Math.max(wt, wb);
    gt.setAttribute('transform', 'translate(' + (-wt / 2) + ',' + (-fs * .72) + ')'); gb.setAttribute('transform', 'translate(' + (-wb / 2) + ',' + (fs * .72) + ')');
    A.el('line', { x1: -w / 2 - 4, x2: w / 2 + 4, y1: 0, y2: 0, stroke: col, 'stroke-width': 2 }, g);
    if (p.e != null) {
      paren(A, g, -w / 2 - fs * .14, 0, fs * 2.6, -1, col); paren(A, g, w / 2 + fs * .14, 0, fs * 2.6, 1, col);
      A.mtx(g, w / 2 + fs * .14 + fs * 2.6 * .17 + 4, -fs * .8, String(p.e), { 'font-size': fs * .62, fill: p.ecol || col, 'text-anchor': 'start' });
    }
  }
}
function bboxOf(gp, p, fs) {
  try { const b = gp.getBBox(); if (b && (b.width > 0 || b.height > 0)) return { x: b.x, y: b.y, width: b.width, height: b.height }; } catch (e) { /* fallback */ }
  return { x: -fs * .6, y: -fs * .6, width: fs * 1.2, height: fs * 1.2 };
}
const OPS = ['+', '−', '×', '÷', '·', '='];
function hasStack(parts) {
  let st = false;
  const scan = ps => ps.forEach(p => { if (p.n != null || p.top != null) st = true; if (p.top) { scan(p.top); scan(p.bot); } if (p.eparts) scan(p.eparts); });
  scan(parts); return st;
}
function drawParts(A, parent, parts, fs, dc) {
  const toks = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.open) {
      let depth = 1, j = i + 1;
      while (j < parts.length && depth) { if (parts[j].open) depth++; else if (parts[j].close) depth--; j++; }
      toks.push({ group: parts.slice(i + 1, j - 1), close: parts[j - 1] }); i = j - 1;
    } else if (!p.close) toks.push({ part: p });
  }
  const sym = t => t.part && t.part.s;
  const isOp = v => v != null && OPS.indexOf(v) >= 0;
  const unaryMinus = i => {
    if (sym(toks[i]) !== '−') return false;
    if (i === 0) return true;
    const q = sym(toks[i - 1]);
    return q != null && OPS.indexOf(q) >= 0;
  };
  const gapAt = i => {
    if (i === 0) return 0;
    if (unaryMinus(i - 1)) return 2;
    const a = sym(toks[i - 1]), b = sym(toks[i]);
    return !isOp(a) && !isOp(b) ? 2 : fs * .28;
  };
  const gaps = toks.map((t, i) => gapAt(i));
  const items = toks.map((tok, ti) => {
    const gp = A.el('g', {}, parent);
    if (tok.group) {
      const gi = A.el('g', {}, gp), w = drawParts(A, gi, tok.group, fs, dc);
      gi.setAttribute('transform', 'translate(' + (-w / 2) + ',0)');
      const stack = hasStack(tok.group), H = stack ? fs * 2.5 : fs * 1.5, col = (tok.close && tok.close.col) || dc || C.text;
      if (stack) { paren(A, gp, -w / 2 - fs * .14, 0, H, -1, col); paren(A, gp, w / 2 + fs * .14, 0, H, 1, col); }
      else { A.mtx(gp, -w / 2 - fs * .16, 0, '(', { 'font-size': fs, fill: col }); A.mtx(gp, w / 2 + fs * .16, 0, ')', { 'font-size': fs, fill: col }); }
      if (tok.close && tok.close.e != null) {
        const e = typeof tok.close.e === 'number' ? neg(tok.close.e) : String(tok.close.e);
        const x = stack ? w / 2 + fs * .14 + H * .17 + 4 : w / 2 + fs * .16 + textW(A, ')', fs) / 2 + 1;
        const y = stack ? -H / 4 - fs * .31 : -fs * .48;
        A.mtx(gp, x, y, e, { 'font-size': fs * .62, fill: tok.close.ecol || col, 'text-anchor': 'start' });
      }
      return { gp, bb: bboxOf(gp, { s: '(' }, fs) };
    }
    const ps = ti ? sym(toks[ti - 1]) : null;
    drawPart(A, gp, tok.part, fs, ps != null && ['+', '−', '×', '÷', '·'].indexOf(ps) >= 0, dc);
    return { gp, bb: bboxOf(gp, tok.part, fs) };
  });
  let x = 0;
  items.forEach((it, i) => { x += i ? gaps[i] : 0; it.gp.setAttribute('transform', 'translate(' + (x - it.bb.x) + ',0)'); x += it.bb.width; });
  return x;
}
function row(A, cx, y, parts, fs, cls, col) {
  fs = fs || 40;
  const g = A.el('g', { class: cls || null }, A.svg), w = drawParts(A, g, parts, fs, col);
  const sc = w > 600 ? 600 / w : 1, rw = w * sc;
  let left = cx - rw / 2; left = Math.min(626 - rw, Math.max(14, left));
  g.setAttribute('transform', 'translate(' + left + ',' + y + ') scale(' + sc + ')');
  return rw;
}
function rowHasStack(parts) { return hasStack(parts); }
function drawRows(A, rows, V) {
  const n = rows.length, show = V.phase === 'ask' ? 1 : V.phase === 'wrong' ? Math.min(2, n) : n;
  const fsOf = i => i === 0 ? 44 : i === 1 ? 34 : i === n - 1 ? 40 : 38;
  const stack = rows.map(r => rowHasStack(r.p));
  let gaps = []; for (let i = 1; i < n; i++) gaps.push(stack[i - 1] || stack[i] ? 112 : 88);
  let span = gaps.reduce((a, b) => a + b, 0), first = 210 - span / 2;
  if (n >= 4 && (first - 30 < 24 || 210 + span / 2 + 30 > 396)) { gaps = gaps.map(() => 80); span = 80 * (n - 1); first = 210 - span / 2; }
  if (first - 30 < 24) first = 54;
  if (first + span + 30 > 396) first = 366 - span;
  let y = first;
  for (let i = 0; i < n; i++) {
    if (i < show) row(A, 320, y, rows[i].p, fsOf(i), i ? (rows[i].cls || 'fade') : null, rows[i].col);
    y += i < n - 1 ? gaps[i] : 0;
  }
}
function powH(base, e) { return mathHTML(String(base)) + (e != null && e !== 1 ? SUP(e) : ''); }
function htmlPart(p) {
  if (p.open) return '(';
  if (p.close) return ')' + (p.eparts ? '<sup>' + rowHTML(p.eparts) + '</sup>' : p.e != null && p.e !== 1 ? SUP(p.e) : '');
  if (p.num != null) return neg(p.num);
  if (p.b != null) return powH(p.b, p.e) + (p.eparts ? '<sup>' + rowHTML(p.eparts) + '</sup>' : '');
  if (p.n != null) { const core = (p.neg ? '−' : '') + fracHTML(Math.abs(p.n), p.d); return p.e != null ? '(' + core + ')' + SUP(p.e) : core; }
  if (p.top != null) { const core = fracHTML(rowHTML(p.top), rowHTML(p.bot)); return p.e != null ? '(' + core + ')' + SUP(p.e) : core; }
  if (p.s != null) return p.s;
  return '';
}
function rowHTML(parts) {
  const sym = p => p.s != null ? p.s : p.open ? '(' : p.close ? ')' : null;
  const isOp = v => v != null && OPS.indexOf(v) >= 0;
  const unary = i => {
    if (sym(parts[i]) !== '−') return false;
    if (i === 0) return true;
    const q = sym(parts[i - 1]);
    return q != null && OPS.indexOf(q) >= 0;
  };
  let out = '';
  parts.forEach((p, i) => {
    let s = htmlPart(p);
    const ps = i ? sym(parts[i - 1]) : null;
    if (p.num != null && p.num < 0 && ps && OPS.indexOf(ps) >= 0 && ps !== '=') s = '(' + s + ')';
    if (p.n != null && p.neg && p.e == null && ps && OPS.indexOf(ps) >= 0 && ps !== '=') s = '(' + s + ')';
    if (i) {
      let sep = ' ';
      if (unary(i - 1)) sep = '';
      else if (parts[i - 1].open || p.close) sep = '';
      else if (!isOp(sym(parts[i - 1])) && !isOp(sym(p))) sep = '';
      out += sep;
    }
    out += s;
  });
  return out;
}
/* PE1 what a power means */
const LV3_BASE = new Set(['minus', 'sum', 'coef', 'frac']);
const baseTerm = t => t.f === 'neg' ? [S('−'), PW(t.a, t.n)] : [PW(t.f === 'paren' ? '(−' + t.a + ')' : t.a, t.n)];
function partsOfBase(it) {
  if (it.form === 'minus') return [S('−'), PW('(−' + it.a + ')', it.n)];
  if (it.form === 'sum') return baseTerm(it.P).concat([S(it.op)], baseTerm(it.R));
  if (it.form === 'coef') return it.f === 'paren' ? [S(neg(it.k)), PW('(−' + it.a + ')', it.n)] : [S(neg(it.k)), S('·'), PW(it.a, it.n)];
  if (it.form === 'frac') { const p = []; if (it.f === 'neg') p.push(S('−')); p.push(FR(it.p, it.q, it.f === 'paren', it.n)); return p; }
  return [];
}
function baseFactors(t) {
  const out = [], negSign = t.f === 'neg', base = t.f === 'paren' ? '(−' + t.a + ')' : String(t.a);
  if (negSign) out.push(S('−'));
  for (let i = 0; i < t.n; i++) { if (i) out.push(S('·')); out.push(S(base)); }
  return out;
}
function drawBase3(A, it, V) {
  const ex = partsOfBase(it), rows = [{ p: ex, fs: 40 }];
  if (it.form === 'minus') {
    const inner = Math.pow(-it.a, it.n), factors = [{ open: true }];
    for (let i = 0; i < it.n; i++) { if (i) factors.push(S('·')); factors.push(S('(−' + it.a + ')')); }
    factors.push({ close: true });
    rows.push({ p: [S('−')].concat(factors), fs: 32, col: C.gold });
    rows.push({ p: [S('='), S('−'), S('('), NUM(inner), S(')'), S('='), NUM(it.v)], fs: 32, col: C.green });
  } else if (it.form === 'sum') {
    rows.push({ p: baseFactors(it.P).concat([S(it.op)], baseFactors(it.R)), fs: 30, col: C.gold });
    const pv = v => [NUM(v)];
    rows.push({ p: pv(it.P.v).concat([S(it.op)], pv(it.R.v), [S('=')], pv(it.v)), fs: 32, col: C.green });
  } else if (it.form === 'coef') {
    const base = it.f === 'paren' ? '(−' + it.a + ')' : String(it.a), factors = [S(neg(it.k)), S('·')];
    for (let i = 0; i < it.n; i++) { if (i) factors.push(S('·')); factors.push(S(base)); }
    rows.push({ p: factors, fs: 30, col: C.gold });
    rows.push({ p: [S(neg(it.k)), S('·'), NUM(Math.pow(it.f === 'paren' ? -it.a : it.a, it.n)), S('='), S(neg(it.v))], fs: 32, col: C.green });
  } else {
    const factors = it.f === 'neg' ? [S('−')] : [];
    for (let i = 0; i < it.n; i++) { if (i) factors.push(S('·')); factors.push(FR(it.p, it.q, it.f === 'paren', null)); }
    rows.push({ p: factors, fs: 30, col: C.gold });
    rows.push({ p: [S('='), FR(Math.abs(it.v.n), it.v.d, it.v.n < 0)], fs: 34, col: C.green });
  }
  drawRows(A, rows, V);
}
const T_BASE = {
  id: 'base', code: 'PE1', name: 'Base', sec: 1, q: 'Evaluate', kind: 'slots',
  gen: MODEL.genBase, typeOf: it => typeKey(it, LV3_BASE, defKey),
  prompt: it => LV3_BASE.has(it.form) ? rowHTML(partsOfBase(it)) : (it.form === 'paren' ? '(−' + it.a + ')' : it.form === 'neg' ? '−' + it.a : it.a) + SUP(it.n),
  slots: valSlot, check: MODEL.checkBase, answer: it => ({ v: Q.of(it.v) }),
  draw(A, it, V) {
    if (LV3_BASE.has(it.form)) return drawBase3(A, it, V);
    pw(A, A.svg, 320, 80, it.form === 'paren' ? '(−' + it.a + ')' : it.form === 'neg' ? '−' + it.a : String(it.a), it.n, { 'font-size': 56, expFill: C.gold });
    if (V.phase === 'ask') return;
    const labs = Array(it.n).fill(it.form === 'paren' ? '(−' + it.a + ')' : String(it.a));
    const col = it.form === 'paren' ? C.red : C.blue;
    if (it.form === 'neg') {
      A.mtx(A.svg, 160, 210, '−', { 'font-size': 56, fill: C.red, class: 'fade' });
      A.el('rect', { x: 196, y: 172, width: 330, height: 76, rx: 16, fill: 'none', stroke: C.muted, 'stroke-dasharray': '6 5', 'stroke-width': 2, class: 'fade' }, A.svg);
    }
    const r = chipRow(A, A.svg, it.form === 'neg' ? 361 : 320, 210, labs, { col, cls: 'pop', maxW: it.form === 'neg' ? 300 : 520 });
    if (it.form === 'paren' && done(V)) {
      for (let i = 0; i + 1 < it.n; i += 2) {
        const x1 = r.xs[i], x2 = r.xs[i + 1];
        A.el('path', { d: 'M' + x1 + ' 238Q' + (x1 + x2) / 2 + ' 290 ' + x2 + ' 238', stroke: C.green, 'stroke-width': 2.5, fill: 'none', class: 'fade' }, A.svg);
        A.mtx(A.svg, (x1 + x2) / 2, 286, '+', { 'font-size': 26, fill: C.green, class: 'fade' });
      }
      if (it.n % 2) A.mtx(A.svg, r.xs[it.n - 1], 286, '−', { 'font-size': 30, fill: C.red, class: 'pop' });
    }
    if (done(V)) A.mtx(A.svg, 320, 352, '= ' + neg(it.v), { 'font-size': 44, fill: C.green, class: V.anim ? 'pop' : null, style: 'animation-delay:400ms' });
  }
};

/* PE2 zero exponent: the pattern ladder */
const LV3_ZERO = new Set(['kx', 'mix', 'quot', 'pow']);
function partsOfZero(it) {
  const z = (base, col) => PW(base, 0, col);
  if (it.form === 'kx') {
    const p = [];
    if (it.s < 0) p.push(S('−'));
    p.push(S(it.k), z(it.L), S(it.op));
    p.push({ open: true }, S(it.j), PW(it.M), { close: true, e: 0 });
    return p;
  }
  if (it.form === 'mix') return [PW(it.a, 2), S(it.op), S(it.k), S('×'), z(it.b)];
  if (it.form === 'quot') return [S(it.k), S(it.op), PW(it.a, it.m), S('÷'), PW(it.a, it.m)];
  if (it.form === 'pow') return [{ open: true }, PW(it.a, it.m), { close: true, e: 0 }, S(it.op), z(it.b), S('×'), S(it.k)];
  return [];
}
function drawZero3(A, it, V) {
  const ex = partsOfZero(it), gold = C.gold, rows = [{ p: ex, fs: 40 }];
  let hi, done;
  if (it.form === 'kx') {
    const p = []; if (it.s < 0) p.push(S('−'));
    p.push(S(it.k), PW(it.L, 0, gold), S(it.op));
    p.push({ open: true, col: gold }, S(it.j, gold), PW(it.M, 1, gold), { close: true, e: 0, col: gold });
    hi = p; done = [S(neg(it.s * it.k)), S(it.op), S(1), S('='), S(neg(it.v))];
  } else if (it.form === 'mix') {
    hi = [PW(it.a, 2), S(it.op), S(it.k), S('×'), PW(it.b, 0, gold)];
    done = [S(it.a * it.a), S(it.op), S(it.k), S('×'), S(1), S('='), S(neg(it.v))];
  } else if (it.form === 'quot') {
    hi = [S(it.k), S(it.op), PW(it.a, 0, gold)];
    done = [S(it.k), S(it.op), S(1), S('='), S(neg(it.v))];
  } else {
    hi = [{ open: true, col: gold }, PW(it.a, it.m, gold), { close: true, e: 0, col: gold }, S(it.op), PW(it.b, 0, gold), S('×'), S(it.k)];
    done = [S(1), S(it.op), S(1), S('×'), S(it.k), S('='), S(neg(it.v))];
  }
  rows.push({ p: hi, fs: 32 }, { p: done, fs: 32, col: C.green });
  drawRows(A, rows, V);
}
function ladder(A, B, top, bottom, V, target) {
  const rows = [], h = Math.min(54, 330 / (top - bottom + 1)), y0 = 210 - (top - bottom) * h / 2;
  for (let e = top; e >= bottom; e--) rows.push(e);
  const bs = Q.of(B), bLab = bs.d === 1 ? (bs.n < 0 ? '(' + neg(bs.n) + ')' : String(bs.n)) : '(' + Q.str(bs) + ')';
  rows.forEach((e, i) => {
    const y = y0 + i * h, isT = e === target, v = MODEL.pow ? powQ(bs, e) : null;
    pw(A, A.svg, 220, y, bLab, neg(e), { 'font-size': 30, fill: isT ? C.yellow : C.text });
    A.mtx(A.svg, 300, y, '=', { 'font-size': 28, fill: C.muted });
    const showV = !isT || done(V);
    A.mtx(A.svg, 390, y, showV ? Q.str(v) : '?', { 'font-size': 30, fill: isT ? (showV ? C.green : C.yellow) : C.text, class: isT && done(V) ? 'pop' : null });
    if (i) { A.el('path', { d: 'M470 ' + (y - h + 8) + 'Q500 ' + (y - h / 2) + ' 470 ' + (y - 8), stroke: C.gold, 'stroke-width': 2, fill: 'none', 'marker-end': 'url(#aG)' }, A.svg); A.mtx(A.svg, 530, y - h / 2, '÷ ' + bLab, { 'font-size': 20, fill: C.gold }); }
  });
}
function powQ(b, e) { let r = Q.q(1); for (let i = 0; i < Math.abs(e); i++) r = Q.mul(r, b); return e < 0 ? Q.div(1, r) : r; }
const T_ZERO = {
  id: 'zero', code: 'PE2', name: 'Zero', sec: 2, q: 'Evaluate', kind: 'slots',
  gen: MODEL.genZero, typeOf: it => typeKey(it, LV3_ZERO, defKey),
  prompt: it => LV3_ZERO.has(it.form) ? rowHTML(partsOfZero(it)) : ({ plain: it.a + SUP(0), paren: '(−' + it.a + ')' + SUP(0), neg: '−' + it.a + SUP(0), times: it.k + ' × ' + it.a + SUP(0), sum: it.a + SUP(0) + ' + ' + it.b + SUP(0), mono: '(' + it.k + '<i>x</i>' + SUP(it.e) + ')' + SUP(0), one: it.a + SUP(1) })[it.form],
  slots: valSlot, check: MODEL.checkZero, answer: it => ({ v: Q.q(it.v) }),
  draw(A, it, V) {
    if (LV3_ZERO.has(it.form)) return drawZero3(A, it, V);
    const B = it.form === 'paren' ? -Math.min(it.a, 9) : Math.min(it.a, 12);
    ladder(A, B, 3, 0, V, it.form === 'one' ? 1 : 0);
    if (done(V) && it.form !== 'plain' && it.form !== 'paren') {
      const s = { neg: '−(1) = −1', times: it.k + ' × 1 = ' + it.k, sum: '1 + 1 = 2', mono: '(anything)⁰ = 1', one: it.a + '¹ = ' + it.a }[it.form];
      A.mtx(A.svg, 320, 392, s, { 'font-size': 30, fill: C.green, class: 'fade' });
    }
  }
};

/* PE3 product, PE4 quotient, PE5 power of a power */
function prodPic(A, b, m, n, V, y) {
  y = y || 140; const w = 560 * m / (m + n);
  const r1 = chipRow(A, A.svg, 50 + w / 2 - 10, y, Array(m).fill(b.s), { col: C.blue, maxW: w - 30 });
  A.mtx(A.svg, 50 + w + 4, y, '×', { 'font-size': 30, fill: C.muted });
  const r2 = chipRow(A, A.svg, 50 + w + 30 + (560 - w) / 2 - 10, y, Array(n).fill(b.s), { col: C.gold, maxW: 560 - w - 40 });
  A.mtx(A.svg, (r1.xs[0] + r1.xs[m - 1]) / 2, y + 46, String(m), { 'font-size': 22, fill: C.blue });
  A.mtx(A.svg, (r2.xs[0] + r2.xs[n - 1]) / 2, y + 46, String(n), { 'font-size': 22, fill: C.gold });
  if (done(V)) {
    chipRow(A, A.svg, 320, y + 130, Array(m).fill(b.s).concat(Array(n).fill(b.s)), { col: Array(m).fill(C.blue).concat(Array(n).fill(C.gold)), cls: 'pop', step: 40 });
    A.mtx(A.svg, 320, y + 190, m + ' + ' + n + ' = ' + (m + n) + ' factors', { 'font-size': 24, fill: C.green, class: 'fade' });
  }
}
function quotPic(A, b, m, n, V) {
  const top = chipRow(A, A.svg, 320, 120, Array(m).fill(b.s), { col: C.blue }), bot = chipRow(A, A.svg, 320, 230, Array(n).fill(b.s), { col: C.gold, maxW: 560 * n / Math.max(m, 1) + 20 });
  A.el('line', { x1: 40, x2: 600, y1: 175, y2: 175, stroke: C.text, 'stroke-width': 3 }, A.svg);
  if (V.phase !== 'ask') {
    for (let i = 0; i < n; i++) { strike(A, top.xs[i], 120, top.w); strike(A, bot.xs[i], 230, bot.w); A.el('path', { d: 'M' + top.xs[i] + ' 144L' + bot.xs[i] + ' 206', stroke: C.red, 'stroke-width': 1.5, 'stroke-dasharray': '4 4', class: 'fade' }, A.svg); }
  }
  if (done(V)) A.mtx(A.svg, 320, 330, m + ' − ' + n + ' = ' + (m - n) + ' left', { 'font-size': 28, fill: C.green, class: 'fade' });
}
function powPic(A, b, m, n, V) {
  const h = Math.min(58, 250 / n);
  for (let row = 0; row < n; row++) {
    const y = 90 + row * h;
    const r = chipRow(A, A.svg, 320, y, Array(m).fill(b.s), { col: C.blue, maxW: 420 }), L = r.xs[0] - r.w / 2 - 12, R = r.xs[m - 1] + r.w / 2 + 12;
    A.el("path", { d: "M" + L + " " + (y - 22) + "q-12 22 0 44M" + R + " " + (y - 22) + "q12 22 0 44", stroke: C.muted, "stroke-width": 2, fill: "none" }, A.svg);
    A.mtx(A.svg, R + 22, y - 14, String(m), { "font-size": 18, fill: C.gold });
  }
  if (V.phase !== 'ask') {
    A.mtx(A.svg, 320, 90 + n * h + 6, n + " rows of " + m, { "font-size": 24, fill: C.gold, class: "fade" });
  }
  if (done(V)) A.mtx(A.svg, 320, 90 + n * h + 58, n + ' × ' + m + ' = ' + (n * m) + ' factors', { 'font-size': 28, fill: C.green, class: 'fade' });
}
const LV3_PROD = new Set(['three', 'miss', 'coef', 'rew']);
function partsOfProd(it) {
  if (it.form === 'coef') return [S(neg(it.k)), PW(it.L, it.m), S('×'), S(neg(it.j)), PW(it.L, it.n)];
  const bs = it.b.s;
  if (it.form === 'three') return [PW(bs, it.m), S('×'), PW(bs, it.n), S('×'), PW(bs, it.p)];
  if (it.form === 'miss') return it.first ? [{ b: bs, e: '?' }, S('×'), PW(bs, it.n), S('='), PW(bs, it.t)] : [PW(bs, it.n), S('×'), { b: bs, e: '?' }, S('='), PW(bs, it.t)];
  return it.first ? [S(it.K), S('×'), PW(it.b, it.n)] : [PW(it.b, it.n), S('×'), S(it.K)];
}
function drawProd3(A, it, V) {
  const ex = partsOfProd(it), rows = [{ p: ex, fs: 40 }];
  if (it.form === 'three') {
    const ex = []; [it.m, it.n, it.p].forEach((v, i) => { if (i) ex.push(S('+')); ex.push(NUM(v, v === 1 ? C.gold : null)); });
    rows.push({ p: [{ b: it.b.s, eparts: ex }], fs: 34, col: C.text });
    rows.push({ p: [PW(it.b.s, it.e)], fs: 34, col: C.green });
  } else if (it.form === 'miss') {
    rows.push({ p: [S('?'), S('+'), S(it.n), S('='), S(it.t)], fs: 34, col: C.gold });
    rows.push({ p: [S('?'), S('='), S(it.t), S('−'), S(it.n), S('='), S(it.e)], fs: 32, col: C.gold });
    rows.push({ p: it.first ? [PW(it.b.s, it.e, null, C.gold), S('×'), PW(it.b.s, it.n), S('='), PW(it.b.s, it.t)] : [PW(it.b.s, it.n), S('×'), PW(it.b.s, it.e, null, C.gold), S('='), PW(it.b.s, it.t)], fs: 34, col: C.green });
  } else if (it.form === 'coef') {
    rows.push({ p: [{ open: true }, NUM(it.k, C.gold), S('×'), NUM(it.j, C.gold), { close: true }, S('·'), { b: it.L, eparts: [NUM(it.m), S('+'), NUM(it.n)], col: C.teal }], fs: 32, col: C.text });
    rows.push({ p: [S(neg(it.c)), PW(it.L, it.e)], fs: 34, col: C.green });
  } else {
    rows.push({ p: [PW(it.b, it.r, C.gold), S('×'), PW(it.b, it.n)], fs: 32, col: C.gold });
    rows.push({ p: [PW(it.b, it.e)], fs: 34, col: C.green });
  }
  drawRows(A, rows, V);
}
function prodSlots(it) { return it.form === 'miss' ? ['? =', { k: 'e', label: 'missing exponent' }] : it.form === 'rew' ? [{ h: String(it.b) }, { k: 'e', sup: true }] : it.form === 'coef' ? [{ k: 'c', label: 'number' }, { h: '<i>' + it.L + '</i>' }, { k: 'e', sup: true, label: 'exponent' }] : lawSlots(it); }
const T_PROD = {
  id: 'prod', code: 'PE3', name: 'Multiply', sec: 3, q: it => it.form === 'miss' ? 'Missing exponent' : it.form === 'rew' ? 'One power of ' + it.b : it.form === 'coef' ? 'Simplify' : 'One power', kind: 'slots',
  gen: MODEL.genProd, typeOf: it => typeKey(it, LV3_PROD, t => t.b.letter ? 'letter' : t.b.v < 0 ? 'neg' : 'num'),
  prompt: it => LV3_PROD.has(it.form) ? rowHTML(partsOfProd(it)) : pH(it.b, it.m) + ' × ' + pH(it.b, it.n),
  slots: it => LV3_PROD.has(it.form) ? prodSlots(it) : lawSlots(it), check: MODEL.checkProd,
  answer: it => it.form === 'miss' || it.form === 'rew' ? { e: Q.q(it.e) } : it.form === 'coef' ? { c: Q.q(it.c), e: Q.q(it.e) } : lawAns(it),
  draw(A, it, V) { if (LV3_PROD.has(it.form)) return drawProd3(A, it, V); prodPic(A, it.b, it.m, it.n, V); }
};
const LV3_QUOT = new Set(['two', 'stack', 'miss', 'coef']);
function partsOfQuot(it) {
  if (it.form === 'coef') return [{ top: [S(neg(it.k)), PW(it.L, it.m)], bot: [S(neg(it.j)), PW(it.L, it.n)] }];
  const bs = it.b.s;
  if (it.form === 'two') return [PW(bs, it.m), S('×'), PW(bs, it.n), S('÷'), PW(bs, it.p)];
  if (it.form === 'stack') return [{ top: [PW(bs, it.m)], bot: [PW(bs, it.n), S('×'), PW(bs, it.p)] }];
  return it.top ? [{ b: bs, e: '?' }, S('÷'), PW(bs, it.n), S('='), PW(bs, it.t)] : [PW(bs, it.m), S('÷'), { b: bs, e: '?' }, S('='), PW(bs, it.t)];
}
function drawQuot3(A, it, V) {
  const ex = partsOfQuot(it), rows = [{ p: ex, fs: 40 }];
  if (it.form === 'two') {
    rows.push({ p: [PW(it.b.s, it.m + ' + ' + it.n + ' − ' + it.p)], fs: 32, col: C.gold });
    rows.push({ p: [PW(it.b.s, it.e)], fs: 34, col: C.green });
  } else if (it.form === 'stack') {
    rows.push({ p: [PW(it.b.s, it.m + ' − (' + it.n + ' + ' + it.p + ')')], fs: 30, col: C.gold });
    rows.push({ p: [PW(it.b.s, it.e)], fs: 34, col: C.green });
  } else if (it.form === 'miss') {
    rows.push({ p: it.top ? [S('?'), S('−'), S(it.n), S('='), S(it.t)] : [S(it.m), S('−'), S('?'), S('='), S(it.t)], fs: 34, col: C.gold });
    rows.push({ p: it.top ? [S('?'), S('='), S(it.t), S('+'), S(it.n), S('='), S(it.e)] : [S('?'), S('='), S(it.m), S('−'), S(it.t), S('='), S(it.e)], fs: 32, col: C.gold });
    rows.push({ p: it.top ? [PW(it.b.s, it.e, null, C.gold), S('÷'), PW(it.b.s, it.n), S('='), PW(it.b.s, it.t)] : [PW(it.b.s, it.m), S('÷'), PW(it.b.s, it.e, null, C.gold), S('='), PW(it.b.s, it.t)], fs: 34, col: C.green });
  } else {
    const negc = (it.k < 0) !== (it.j < 0);
    rows.push({ p: [FR(Math.abs(it.k), Math.abs(it.j), negc, null), S('·'), { b: it.L, eparts: [NUM(it.m), S('−'), NUM(it.n)], col: C.teal }], fs: 32, col: C.text });
    rows.push({ p: [S(neg(it.c)), PW(it.L, it.e)], fs: 34, col: C.green });
  }
  drawRows(A, rows, V);
}
const T_QUOT = {
  id: 'quot', code: 'PE4', name: 'Divide', sec: 4, q: it => it.form === 'miss' ? 'Missing exponent' : it.form === 'coef' ? 'Simplify' : 'One power', kind: 'slots',
  gen: MODEL.genQuot, typeOf: it => typeKey(it, LV3_QUOT, t => t.b.letter ? 'letter' : t.b.v < 0 ? 'neg' : 'num'),
  prompt: it => LV3_QUOT.has(it.form) ? rowHTML(partsOfQuot(it)) : pH(it.b, it.m) + ' ÷ ' + pH(it.b, it.n),
  slots: it => !LV3_QUOT.has(it.form) || it.form === 'two' || it.form === 'stack' ? lawSlots(it) : it.form === 'miss' ? ['? =', { k: 'e', label: 'missing exponent' }] : [{ k: 'c', label: 'number' }, { h: '<i>' + it.L + '</i>' }, { k: 'e', sup: true, label: 'exponent' }],
  check: MODEL.checkQuot,
  answer: it => it.form === 'miss' ? { e: Q.q(it.e) } : it.form === 'coef' ? { c: Q.q(it.c), e: Q.q(it.e) } : lawAns(it),
  draw(A, it, V) { if (LV3_QUOT.has(it.form)) return drawQuot3(A, it, V); quotPic(A, it.b, it.m, it.n, V); }
};
const LV3_POW = new Set(['mul', 'div', 'miss', 'rew']);
function partsOfPow(it) {
  const bs = it.b.s;
  if (it.form === 'mul') return [{ open: true }, PW(bs, it.m), { close: true, e: it.n }, S('×'), PW(bs, it.p)];
  if (it.form === 'div') return [{ open: true }, PW(bs, it.m), { close: true, e: it.n }, S('÷'), PW(bs, it.p)];
  if (it.form === 'miss') return it.inner ? [{ open: true }, { b: bs, e: '?' }, { close: true, e: it.n }, S('='), PW(bs, it.t)] : [{ open: true }, PW(bs, it.m), { close: true, e: '?' }, S('='), PW(bs, it.t)];
  return [PW(it.K, it.n)];
}
function drawPow3(A, it, V) {
  const ex = partsOfPow(it), rows = [{ p: ex, fs: 40 }];
  if (it.form === 'mul' || it.form === 'div') {
    rows.push({ p: [PW(it.b.s, it.m + ' × ' + it.n, C.gold), S(it.form === 'mul' ? '×' : '÷'), PW(it.b.s, it.p)], fs: 32, col: C.gold });
    rows.push({ p: [PW(it.b.s, it.e)], fs: 34, col: C.green });
  } else if (it.form === 'miss') {
    const known = it.inner ? it.n : it.m;
    rows.push({ p: it.inner ? [S('?'), S('×'), S(it.n), S('='), S(it.t)] : [S(it.m), S('×'), S('?'), S('='), S(it.t)], fs: 34, col: C.gold });
    rows.push({ p: [S('?'), S('='), S(it.t), S('÷'), S(known), S('='), S(it.e)], fs: 32, col: C.gold });
    rows.push({ p: it.inner ? [{ open: true }, PW(it.b.s, it.e, null, C.gold), { close: true, e: it.n }, S('='), PW(it.b.s, it.t)] : [{ open: true }, PW(it.b.s, it.m), { close: true, e: it.e, ecol: C.gold }, S('='), PW(it.b.s, it.t)], fs: 34, col: C.green });
  } else {
    rows.push({ p: [{ open: true }, PW(it.b, it.r, C.gold), { close: true, e: it.n }], fs: 32, col: C.gold });
    rows.push({ p: [PW(it.b, it.r + ' × ' + it.n)], fs: 32, col: C.gold });
    rows.push({ p: [PW(it.b, it.e)], fs: 34, col: C.green });
  }
  drawRows(A, rows, V);
}
const T_POW = {
  id: 'pow', code: 'PE5', name: 'Power of a power', sec: 5, q: it => it.form === 'miss' ? 'Missing exponent' : it.form === 'rew' ? 'One power of ' + it.b : 'One power', kind: 'slots',
  gen: MODEL.genPow, typeOf: it => typeKey(it, LV3_POW, t => t.b.letter ? 'letter' : t.b.v < 0 ? 'neg' : 'num'),
  prompt: it => LV3_POW.has(it.form) ? rowHTML(partsOfPow(it)) : '(' + pH(it.b, it.m) + ')' + SUP(it.n),
  slots: it => !LV3_POW.has(it.form) || it.form === 'mul' || it.form === 'div' ? lawSlots(it) : it.form === 'miss' ? ['? =', { k: 'e', label: 'missing exponent' }] : [{ h: String(it.b) }, { k: 'e', sup: true }],
  check: MODEL.checkPow,
  answer: it => it.form === 'miss' || it.form === 'rew' ? { e: Q.q(it.e) } : lawAns(it),
  draw(A, it, V) { if (LV3_POW.has(it.form)) return drawPow3(A, it, V); powPic(A, it.b, it.m, it.n, V); }
};

/* PE6 power of a product */
const LV3_BR = new Set(['coef', 'two', 'frac', 'div']);
const brSlots = it => it.form === 'two' ? [{ k: 'c', label: 'number' }, { h: '<i>' + it.L + '</i>' }, { k: 'e', sup: true, label: 'exponent' }, { h: '<i>' + it.M + '</i>' }, { k: 'f', sup: true, label: 'exponent' }] : it.form === 'frac' ? [{ k: 'c', wide: true, label: 'number' }, { h: '<i>' + it.L + '</i>' }, { k: 'e', sup: true, label: 'exponent' }] : [{ k: 'c', label: 'number' }, { h: '<i>' + it.L + '</i>' }, { k: 'e', sup: true, label: 'exponent' }];
function partsOfBr(it) {
  const kS = neg(it.k);
  if (it.form === 'coef') return [S(neg(it.j)), { open: true }, S(kS), PW(it.L, it.m), { close: true, e: it.n }];
  if (it.form === 'two') return [{ open: true }, S(kS), PW(it.L, it.m), PW(it.M, it.p), { close: true, e: it.n }];
  if (it.form === 'frac') return [{ open: true }, { top: it.p === 1 ? [PW(it.L, it.m)] : [S(it.p), PW(it.L, it.m)], bot: [S(it.q)] }, { close: true, e: it.n }];
  return [{ top: [{ open: true }, S(it.k), PW(it.L, it.m), { close: true, e: it.n }], bot: [S(it.j), PW(it.L, it.p)] }];
}
function drawBr3(A, it, V) {
  const ex = partsOfBr(it), rows = [{ p: ex, fs: 40 }];
  if (it.form === 'coef') {
    const kb = it.k < 0 ? '(−' + Math.abs(it.k) + ')' : String(it.k);
    rows.push({ p: [S(neg(it.j)), S('·'), PW(kb, it.n, C.gold), S('·'), PW(it.L, it.m * it.n, C.teal)], fs: 30, col: C.text });
    rows.push({ p: [S(neg(it.j)), S('·'), NUM(Math.pow(it.k, it.n), C.gold), S('·'), PW(it.L, it.m * it.n, C.teal)], fs: 30, col: C.text });
    rows.push({ p: [S(neg(it.c)), PW(it.L, it.e)], fs: 34, col: C.green });
  } else if (it.form === 'two') {
    const kb2 = it.k < 0 ? '(−' + Math.abs(it.k) + ')' : String(it.k);
    rows.push({ p: [PW(kb2, it.n, C.gold), S('·'), { open: true }, PW(it.L, it.m, C.teal), { close: true, e: it.n }, S('·'), PW(it.M, it.p * it.n, C.teal)], fs: 30, col: C.text });
    rows.push({ p: [S(neg(it.c)), PW(it.L, it.e), PW(it.M, it.f)], fs: 34, col: C.green });
  } else if (it.form === 'frac') {
    let top;
    if (it.p === 1 && it.m === 1) top = [PW(it.L, it.n, C.teal)];
    else { const inner = it.p === 1 ? [PW(it.L, it.m, C.teal)] : [S(it.p), PW(it.L, it.m, C.teal)]; top = [{ open: true }].concat(inner, [{ close: true, e: it.n }]); }
    rows.push({ p: [{ top: top, bot: [S(Math.pow(it.q, it.n), C.gold)] }], fs: 32, col: C.gold });
    rows.push({ p: [it.c.d === 1 ? S(neg(it.c.n)) : FR(Math.abs(it.c.n), it.c.d, it.c.n < 0, null), PW(it.L, it.e)], fs: 34, col: C.green });
  } else {
    rows.push({ p: [{ top: [NUM(Math.pow(it.k, it.n), C.gold), PW(it.L, it.m * it.n, C.teal)], bot: [S(it.j), PW(it.L, it.p, C.teal)] }], fs: 32, col: C.gold });
    rows.push({ p: [S(neg(it.c)), PW(it.L, it.e)], fs: 34, col: C.green });
  }
  drawRows(A, rows, V);
}
const T_BR = {
  id: 'br', code: 'PE6', name: 'Brackets', sec: 6, q: 'Simplify', kind: 'slots',
  gen: MODEL.genBr, typeOf: it => typeKey(it, LV3_BR, t => t.k < 0 ? 'neg' : 'pos'),
  prompt: it => LV3_BR.has(it.form) ? rowHTML(partsOfBr(it)) : '(' + neg(it.k) + '<i>' + it.L + '</i>' + (it.m > 1 ? SUP(it.m) : '') + ')' + SUP(it.n),
  slots: it => LV3_BR.has(it.form) ? brSlots(it) : [{ k: 'c', label: 'number' }, { h: '<i>' + it.L + '</i>' }, { k: 'e', sup: true, label: 'exponent' }],
  check: MODEL.checkBr, answer: it => it.form === 'two' ? { c: Q.of(it.c), e: Q.of(it.e), f: Q.of(it.f) } : { c: Q.of(it.c), e: Q.of(it.e) },
  draw(A, it, V) { if (LV3_BR.has(it.form)) return drawBr3(A, it, V); drawBr2(A, it, V); }
};
function drawBr2(A, it, V) {
    const h = Math.min(56, 230 / it.n), kS = it.k < 0 ? '(' + neg(it.k) + ')' : String(it.k), xS = it.L + (it.m > 1 ? ['', '', '²', '³', '⁴'][it.m] : '');
    for (let r = 0; r < it.n; r++) {
      const y = 70 + r * h;
      chipRow(A, A.svg, 190, y, [kS], { col: C.gold, maxW: 90 });
      chipRow(A, A.svg, 330, y, [xS], { col: C.teal, maxW: 90 });
      A.el('path', { d: 'M126 ' + (y - 22) + 'q-12 22 0 44M394 ' + (y - 22) + 'q12 22 0 44', stroke: C.muted, 'stroke-width': 2, fill: 'none' }, A.svg);
    }
    const yb = 70 + it.n * h + 20;
    if (V.phase !== 'ask') {
      [190, 330].forEach(x => A.el('path', { d: 'M' + x + ' ' + (yb - 14) + 'v26', stroke: C.muted, 'stroke-width': 2, 'marker-end': 'url(#aM)', class: 'fade' }, A.svg));
      A.mtx(A.svg, 190, yb + 44, done(V) ? neg(it.c) : '?', { 'font-size': 32, fill: done(V) ? C.gold : C.muted, class: 'fade' });
      pw(A, A.svg, 330, yb + 44, it.L, done(V) ? it.e : '?', { 'font-size': 32, fill: done(V) ? C.teal : C.muted, class: 'm fade' });
      A.mtx(A.svg, 520, 70 + (it.n - 1) * h / 2, it.n + ' copies', { 'font-size': 22, fill: C.muted, class: 'fade' });
    }
    if (done(V)) {
      A.mtx(A.svg, 190, yb + 92, Array(it.n).fill(kS).join('·'), { 'font-size': 18, fill: C.gold, class: 'fade' });
      A.mtx(A.svg, 330, yb + 92, it.m + ' × ' + it.n, { 'font-size': 18, fill: C.teal, class: 'fade' });
    }
}

/* PE7 negative exponents: the ladder keeps going */
const LV3_NEG = new Set(['negfrac', 'coef', 'prod', 'recip']);
const qP = (v, col) => v.d === 1 ? S(neg(v.n), col) : FR(Math.abs(v.n), v.d, v.n < 0, null, col);
function partsOfNeg(it) {
  if (it.form === 'negfrac') return [{ open: true }, FR(it.p, it.q, true, null), { close: true, e: '−' + it.n }];
  if (it.form === 'coef') return [S(it.k), S('·'), PW(it.a, '−' + it.n)];
  if (it.form === 'prod') return it.op === '×' ? [PW(it.a, it.m), S('×'), PW(it.a, '−' + it.n)] : [PW(it.a, it.m), S('÷'), PW(it.a, it.n)];
  return [{ top: [S(it.k)], bot: [PW(it.a, '−' + it.n)] }];
}
function drawNeg3(A, it, V) {
  const ex = partsOfNeg(it), rows = [{ p: ex, fs: 40 }];
  if (it.form === 'negfrac') {
    rows.push({ p: [{ open: true }, it.p === 1 ? NUM(-it.q) : FR(it.q, it.p, true, null), { close: true, e: it.n }], fs: 32, col: C.gold });
    rows.push({ p: [qP(it.v)], fs: 34, col: C.green });
  } else if (it.form === 'coef') {
    rows.push({ p: [S(it.k), S('×'), { top: [S(1)], bot: [S(Math.pow(it.a, it.n), C.gold)] }], fs: 30, col: C.gold });
    rows.push({ p: [{ top: [S(it.k)], bot: [S(Math.pow(it.a, it.n))] }, S('='), qP(it.v)], fs: 30, col: C.green });
  } else if (it.form === 'prod') {
    const eTxt = it.op === '×' ? it.m + ' + (−' + it.n + ')' : it.m + ' − ' + it.n;
    rows.push({ p: [PW(it.a, eTxt)], fs: 32, col: C.gold });
    rows.push({ p: [PW(it.a, it.m - it.n), S('='), qP(it.v)], fs: 32, col: C.green });
  } else {
    rows.push({ p: it.k === 1 ? [PW(it.a, it.n)] : [S(it.k), S('×'), PW(it.a, it.n)], fs: 32, col: C.gold });
    rows.push({ p: [qP(it.v)], fs: 34, col: C.green });
  }
  drawRows(A, rows, V);
}
const T_NEG = {
  id: 'neg', code: 'PE7', name: 'Negative', sec: 7, q: 'Evaluate', kind: 'slots',
  gen: MODEL.genNeg, typeOf: it => typeKey(it, LV3_NEG, defKey),
  prompt: it => LV3_NEG.has(it.form) ? rowHTML(partsOfNeg(it)) : (it.form === 'frac' ? '(' + fracHTML(it.p, it.d) + ')' : it.form === 'negbase' ? '(' + neg(it.a) + ')' : it.a) + SUP('−' + it.n),
  slots: valSlot, check: MODEL.checkNeg, answer: it => ({ v: it.v }),
  draw(A, it, V) { if (LV3_NEG.has(it.form)) return drawNeg3(A, it, V); const B = it.form === 'frac' ? Q.q(it.p, it.d) : Q.q(it.a); ladder(A, B, Math.min(2, 4 - it.n), -it.n, V, -it.n); }
};

/* Which law? */
const LV3_W = new Set(['muldiv', 'powmul', 'powdiv', 'prodpow', 'quotpow', 'none']);
const WLAB = { 'add-sub': 'Add, then subtract', 'mul-add': 'Multiply, then add', 'mul-sub': 'Multiply, then subtract', 'add-mul': 'Add, then multiply', 'sub-mul': 'Subtract, then multiply', none: 'No law' };
const wX = it => it.L;
function partsOfWhich(it) {
  const x = wX(it), y = it.other;
  if (it.form === 'muldiv') return [{ open: true }, PW(x, it.m), S('×'), PW(x, it.n), { close: true }, S('÷'), PW(x, it.p)];
  if (it.form === 'powmul') return [{ open: true }, PW(x, it.m), { close: true, e: it.n }, S('×'), PW(x, it.p)];
  if (it.form === 'powdiv') return [{ open: true }, PW(x, it.m), { close: true, e: it.n }, S('÷'), PW(x, it.p)];
  if (it.form === 'prodpow') return [{ open: true }, PW(x, it.m), S('×'), PW(x, it.n), { close: true, e: it.p }];
  if (it.form === 'quotpow') return [{ open: true }, PW(x, it.m), S('÷'), PW(x, it.n), { close: true, e: it.p }];
  if (it.sub === 'a') return [{ open: true }, PW(x, it.m), S('+'), PW(y, it.n), { close: true, e: it.p }];
  return [PW(x, it.m), S('×'), PW(y, it.n), S('+'), PW(y, it.p)];
}
function drawWhich3(A, it, V) {
  const rows = [{ p: partsOfWhich(it), fs: 40 }];
  const x = wX(it);
  if (it.form === 'muldiv') { const e = it.m + it.n - it.p; rows.push({ p: [PW(x, it.m + ' + ' + it.n), S('÷'), PW(x, it.p)], fs: 32, col: C.gold }, { p: [PW(x, e)], fs: 34, col: C.green }); }
  else if (it.form === 'powmul') { const e = it.m * it.n + it.p; rows.push({ p: [PW(x, it.m + ' × ' + it.n), S('×'), PW(x, it.p)], fs: 32, col: C.gold }, { p: [PW(x, e)], fs: 34, col: C.green }); }
  else if (it.form === 'powdiv') { const e = it.m * it.n - it.p; rows.push({ p: [PW(x, it.m + ' × ' + it.n), S('÷'), PW(x, it.p)], fs: 32, col: C.gold }, { p: [PW(x, e)], fs: 34, col: C.green }); }
  else if (it.form === 'prodpow') { rows.push({ p: [{ open: true }, PW(x, it.m + ' + ' + it.n), { close: true, e: it.p }], fs: 32, col: C.gold }, { p: [PW(x, (it.m + it.n) * it.p)], fs: 34, col: C.green }); }
  else if (it.form === 'quotpow') { rows.push({ p: [{ open: true }, PW(x, it.m + ' − ' + it.n), { close: true, e: it.p }], fs: 32, col: C.gold }, { p: [PW(x, (it.m - it.n) * it.p)], fs: 34, col: C.green }); }
  else rows.push({ p: [S(it.sub === 'a' ? 'plus: no law' : 'different bases: no law')], fs: 30, col: C.gold });
  drawRows(A, rows, V);
}
const T_WHICH = {
  id: 'which', code: 'PE3–5', name: 'Which law?', sec: 3, q: it => LV3_W.has(it.form) ? 'Which laws, in order?' : 'The exponents…', kind: 'choice', cols: 2,
  gen: MODEL.genWhich, typeOf: it => typeKey(it, LV3_W, defKey),
  prompt: it => {
    if (LV3_W.has(it.form)) return rowHTML(partsOfWhich(it));
    const x = '<i>' + it.L + '</i>';
    return it.kind === 'add' ? x + SUP(it.m) + ' × ' + x + SUP(it.n) : it.kind === 'sub' ? x + SUP(it.m) + ' ÷ ' + x + SUP(it.n) : it.kind === 'mul' ? '(' + x + SUP(it.m) + ')' + SUP(it.n) : it.form === 'plus' ? x + SUP(it.m) + ' + ' + x + SUP(it.n) : x + SUP(it.m) + ' × <i>' + it.other + '</i>' + SUP(it.n);
  },
  choices: it => {
    if (LV3_W.has(it.form)) {
      const o = it.opts.filter(v => v !== 'none').concat(it.opts.includes('none') ? ['none'] : []);
      return o.map(v => ({ v, label: WLAB[v], aria: WLAB[v] }));
    }
    if (it.three) return [{ v: 'add', label: 'Add' }, { v: 'sub', label: 'Subtract' }, { v: 'mul', label: 'Multiply' }];
    return [{ v: 'add', label: 'Add' }, { v: 'sub', label: 'Subtract' }, { v: 'mul', label: 'Multiply' }, { v: 'none', label: 'No law' }];
  },
  check: MODEL.checkWhich, answer: it => ({ v: it.kind }),
  draw(A, it, V) {
    if (LV3_W.has(it.form)) return drawWhich3(A, it, V);
    const b = { s: it.L, letter: true }, m = it.m, n = it.n;
    if (V.phase === 'ask') { A.mtx(A.svg, 320, 210, '?', { 'font-size': 90, fill: C.edge }); return; }
    const V2 = { phase: 'show', anim: V.anim };
    if (it.kind === 'add') prodPic(A, b, m, n, V2, 120);
    else if (it.kind === 'sub') quotPic(A, b, m, n, V2);
    else if (it.kind === 'mul') powPic(A, b, m, n, V2);
    else {
      chipRow(A, A.svg, 180, 180, Array(Math.min(m, 4)).fill(it.L), { col: C.blue, maxW: 220 });
      A.mtx(A.svg, 320, 180, it.form === 'plus' ? '+' : '×', { 'font-size': 36, fill: C.muted });
      chipRow(A, A.svg, 460, 180, Array(Math.min(n, 4)).fill(it.form === 'plus' ? it.L : it.other), { col: it.form === 'plus' ? C.blue : C.pink, maxW: 220 });
      A.mtx(A.svg, 320, 290, it.form === 'plus' ? 'adding powers: no exponent law' : 'different bases: no exponent law', { 'font-size': 24, fill: C.gold, class: 'fade' });
    }
  }
};

const PAGE = {
  key: 'math9-powers-exponents-trainer-v1', course: 'Math 9 · Number', title: 'Powers & Exponents', sep: '·',
  levels: 3,
  notes: '../notes/powers-exponents/math9-powers-notes-v1.html',
  tabs: [T_BASE, T_ZERO, T_PROD, T_QUOT, T_POW, T_BR, T_NEG, T_WHICH]
};
DRILL.boot(PAGE);
