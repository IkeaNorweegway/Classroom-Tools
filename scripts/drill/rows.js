/* ===== ROWS KIT START (shared by Powers, Equations, Polynomials, Linear Relations, Circle Geometry, Measurement, Similarity) =====
   Lines of working, drawn in the stage and written as prompt HTML from the same parts.
   A part: S('×') or S('3x²') text · PW(base, exp) a power · FR(n, d, negative) a stacked fraction · NUM(v) a number, in
   brackets when negative after an operation · { top: parts, bot: parts } a stacked fraction of two rows ·
   { open: true } … { close: true, e } brackets. Every + − × ÷ · = < > ≤ ≥ is its own part; a leading minus too.
   row(A, cx, y, parts, fs, cls, col) one line · drawRows(A, [{ p, col }], V) a centred set (ask 1 row, wrong 2, done all)
   · drawEq(A, [{ L, rel, R, op }], V, o) lines lined up on the relation sign · rowHTML(parts) the prompt.
   For tests: while ROWS.log is an array, every line drawn is pushed to it as HTML. */
const ROWS = (() => {
const { C, fracHTML, mathHTML } = DRILL;
const REL = ['=', '<', '>', '≤', '≥'];
const api = { log: null };
const SUP = s => '<sup>' + s + '</sup>';
const neg = n => (n < 0 ? '−' : '') + Math.abs(n);
const S = (s, col) => ({ s, col });
const PW = (b, e, col, ecol) => ({ b: String(b), e: e === 1 || e == null ? null : (typeof e === 'number' ? neg(e) : e), col, ecol });
const FR = (n, d, negative, e, col) => ({ n, d, neg: !!negative, e: e === 1 || e == null ? null : e, col });
const NUM = (v, col) => ({ num: v, col });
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
const OPS = ['+', '−', '×', '÷', '·', '=', '<', '>', '≤', '≥'];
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
    drawPart(A, gp, tok.part, fs, ps != null && isOp(ps) && REL.indexOf(ps) < 0, dc);
    return { gp, bb: bboxOf(gp, tok.part, fs) };
  });
  let x = 0;
  items.forEach((it, i) => { x += i ? gaps[i] : 0; it.gp.setAttribute('transform', 'translate(' + (x - it.bb.x) + ',0)'); x += it.bb.width; });
  return x;
}
function row(A, cx, y, parts, fs, cls, col) {
  fs = fs || 40; if (api.log) api.log.push(rowHTML(parts));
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
    if (i < show) api.row(A, 320, y, rows[i].p, fsOf(i), i ? (rows[i].cls || 'fade') : null, rows[i].col);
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
  if (p.s != null) return mathHTML(String(p.s).replace('<', '&lt;'));
  return '';
}
function rowHTML(parts) {
  const sym = p => p.s != null ? p.s : p.open ? '(' : p.close ? ')' : null;
  const isOp = v => v != null && OPS.indexOf(v) >= 0;
  const unary = i => {
    if (sym(parts[i]) !== '−') return false;
    if (i === 0) return true;
    const q = sym(parts[i - 1]);
    return q === '(' || q != null && OPS.indexOf(q) >= 0;
  };
  let out = '';
  parts.forEach((p, i) => {
    let s = htmlPart(p);
    const ps = i ? sym(parts[i - 1]) : null;
    if (p.num != null && p.num < 0 && ps && OPS.indexOf(ps) >= 0 && REL.indexOf(ps) < 0) s = '(' + s + ')';
    if (p.n != null && p.neg && p.e == null && ps && OPS.indexOf(ps) >= 0 && REL.indexOf(ps) < 0) s = '(' + s + ')';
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
// Lines of an equation or inequality, lined up on the relation sign, with what was done to both sides in a pill.
// rows: [{ L, rel, R, op, col }]; L and R are parts, op is text such as '−2x' (what turned the row before into this one).
// o: { y (first row), gap, fs, opx, left, right }. ask shows row 1, wrong rows 1 and 2, done every row.
function drawEq(A, rows, V, o) {
  o = Object.assign({ y: 70, gap: 72, fs: 36, left: 20, right: 520 }, o || {});
  const n = rows.length, show = o.show != null ? o.show : V.phase === 'ask' ? 1 : V.phase === 'wrong' ? Math.min(2, n) : n;
  const made = rows.map((r, i) => {
    const g = A.el('g', { class: i ? 'fade' : null }, A.svg), col = r.col || (i === n - 1 && i ? C.green : null);
    const gl = A.el('g', {}, g), gr = A.el('g', {}, g);
    const wl = drawParts(A, gl, r.L, o.fs, col), wr = drawParts(A, gr, r.R, o.fs, col);
    if (i < show && api.log) api.log.push(rowHTML(r.L.concat([S(r.rel || '=')], r.R)));
    return { g, gl, gr, wl, wr, col };
  });
  const pad = o.fs * .62, WL = Math.max(...made.map(m => m.wl)), WR = Math.max(...made.map(m => m.wr));
  const room = o.right - o.left, sc = Math.min(1, room / (WL + WR + 2 * pad)), x = (o.left + o.right) / 2 + (WL - WR) / 2 * sc;
  made.forEach((m, i) => {
    if (i >= show) { m.g.remove(); return; }
    m.gl.setAttribute('transform', 'translate(' + (-pad - m.wl) + ',0)'); m.gr.setAttribute('transform', 'translate(' + pad + ',0)');
    A.mtx(m.g, 0, 0, rows[i].rel || '=', { 'font-size': o.fs, fill: m.col || C.text });
    m.g.setAttribute('transform', 'translate(' + x + ',' + (o.y + i * o.gap) + ') scale(' + sc + ')');
    if (rows[i].op) {
      const s = String(rows[i].op), w = 18 + s.length * 11, ox = o.opx || 572, oy = o.y + (i - .5) * o.gap, pg = A.el('g', { class: 'fade' }, A.svg);
      A.el('rect', { x: ox - w / 2, y: oy - 16, width: w, height: 32, rx: 16, fill: '#2a2110', stroke: C.gold, 'stroke-width': 2 }, pg);
      A.mtx(pg, ox, oy + 1, s, { 'font-size': 20, fill: C.gold });
    }
  });
}
// A label that keeps clear of everything already drawn: free(A, x, y, text, attrs, { dir, r0, max, clear, fit, box, ink, cone }).
// It is put near (x, y), as close as it can be to the direction dir (radians, screen: down is +), at least clear px from
// every line, ring, path and text in the stage. fit: text whose width to leave room for; box: [x1, y1, x2, y2] to stay in;
// ink: inkOf(A) taken once for several labels; cone: no further from dir than this (an angle's number stays in the angle).
function inkOf(A) {
  const pts = [], boxes = [];
  const add = (x, y) => pts.push([x, y]);
  A.svg.querySelectorAll('line, path, circle, ellipse, polygon, rect, text').forEach(e => {
    if (e.closest('defs')) return;
    const t = e.tagName, n = k => +e.getAttribute(k) || 0;
    if (t === 'text') { if (n('x') < -999) return; let b; try { b = e.getBBox(); } catch (x) { return; } const m = e.getCTM && A.svg.getCTM ? A.svg.getCTM().inverse().multiply(e.getCTM()) : null; const P = (x, y) => m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [x, y]; const q = P(b.x, b.y), r = P(b.x + b.width, b.y + b.height); const h = r[1] - q[1]; boxes.push([q[0], q[1] + h * .16, r[0], r[1] - h * .16]); return; }
    if (e.getAttribute('stroke') === 'none' && t !== 'circle') return;
    if (t === 'circle' && n('r') <= 9) { boxes.push([n('cx') - n('r'), n('cy') - n('r'), n('cx') + n('r'), n('cy') + n('r')]); return; }
    if (t === 'line') { const m = A.svg.getCTM().inverse().multiply(e.getCTM()), P = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f], p = P(n('x1'), n('y1')), q = P(n('x2'), n('y2')), k = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5)); for (let i = 0; i <= k; i++) add(p[0] + (q[0] - p[0]) * i / k, p[1] + (q[1] - p[1]) * i / k); return; }
    if (t === 'circle') { const R = n('r'), k = Math.ceil(R * 6.3 / 5); for (let i = 0; i < k; i++) add(n('cx') + R * Math.cos(6.2832 * i / k), n('cy') + R * Math.sin(6.2832 * i / k)); return; }
    let len = 0; try { len = e.getTotalLength(); } catch (x) { return; }
    const m = A.svg.getCTM().inverse().multiply(e.getCTM()), k = Math.max(2, Math.ceil(len / 4));
    for (let i = 0; i <= k; i++) { const q = e.getPointAtLength(len * i / k); add(m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f); }
  });
  return { pts, boxes };
}
function free(A, x, y, s, a, o) {
  o = Object.assign({ r0: 14, max: 90, clear: 7, box: [14, 14, 626, 406] }, o || {}); a = Object.assign({ 'font-size': 20 }, a); const fs = +a['font-size'];
  const hw = Math.max(textW(A, s, fs), o.fit ? textW(A, o.fit, fs) : 0) / 2, hh = fs * .4, ink = o.ink || inkOf(A), far = o.max + hw * 2 + 20;
  const near = ink.pts.filter(q => Math.abs(q[0] - x) < far && Math.abs(q[1] - y) < far), lim = o.clear * o.clear;
  let best = null;
  for (let r = o.r0; r <= o.max; r += 4) for (let k = 0; k < 24; k++) {
    const th = o.cone != null ? o.dir + (k - 12) / 12 * o.cone : k * Math.PI / 12, dx = Math.cos(th), dy = Math.sin(th), sup = hw * Math.abs(dx) + hh * Math.abs(dy);
    const cx = x + dx * (r + sup * .8), cy = y + dy * (r + sup * .8), B = [cx - hw, cy - hh, cx + hw, cy + hh];
    if (B[0] < o.box[0] || B[1] < o.box[1] || B[2] > o.box[2] || B[3] > o.box[3]) continue;
    let turn = 0; if (o.dir != null) { turn = Math.abs(th - o.dir) % (2 * Math.PI); if (turn > Math.PI) turn = 2 * Math.PI - turn; }
    if (o.cone != null && turn > o.cone) continue;
    const base = r + turn * (o.turn || 14); if (best && base >= best.cost) continue;
    let g2 = lim;
    for (const q of near) { const ddx = Math.max(B[0] - q[0], 0, q[0] - B[2]), ddy = Math.max(B[1] - q[1], 0, q[1] - B[3]); g2 = Math.min(g2, ddx * ddx + ddy * ddy); if (!g2) break; }
    if (g2) for (const b of ink.boxes) { const ddx = Math.max(B[0] - b[2], 0, b[0] - B[2]), ddy = Math.max(B[1] - b[3], 0, b[1] - B[3]); g2 = Math.min(g2, ddx * ddx + ddy * ddy); }
    const gap = Math.sqrt(g2);
    const cost = base + (o.clear - gap) * 30;
    if (!best || cost < best.cost) best = { cost, cx, cy, B };
  }
  if (best) ink.boxes.push(best.B);
  return best ? A.mtx(A.svg, best.cx, best.cy, s, a) : A.mtx(A.svg, x, y, s, a);
}
Object.assign(api, { inkOf, free,  SUP, neg, S, PW, FR, NUM, textW, paren, drawParts, row, drawRows, drawEq, rowHTML, OPS, REL });
return api;
})();
/* ===== ROWS KIT END ===== */

