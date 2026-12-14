/* Say It, Trace It · recognize.js: reads a hand-written word, one letter per box, for the Challenge.
 * No DOM. Browser: window.ST.recognize.  Node: load into a context with HW.glyphs (tested in scripts/say-trace/test_core.cjs).
 *
 * Each box's strokes come in units of the letter height H, measured from the box's top line:
 * x from the box's left edge; y 0 = top line, 0.5 = middle line, 1 = baseline, 1.5 = descender line.
 * The letter is matched against Write It!'s own lowercase shapes (glyphs.js) with the $P point-cloud
 * recogniser (Vatavu, Anthony & Wobbrock 2012: stroke order and direction don't matter), plus a penalty when
 * the letter's reach above the middle line or below the baseline does not fit (so b/p, l/i, n/h, d/a differ).
 * The word check knows the word asked for: a messy but plausible letter counts, a different, missing or extra
 * letter does not. */
(function (root) {
  'use strict';
  const N = 32;
  const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const d2 = (a, b) => { const dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); };

  // spread N points along all the strokes by length; a dot still gets a point
  function cloud(strokes) {
    const ss = strokes.filter(s => s && s.length).map(s => s.map(p => (Array.isArray(p) ? { x: p[0], y: p[1] } : { x: p.x, y: p.y })));
    if (!ss.length) return null;
    const lens = ss.map(s => { let l = 0; for (let i = 1; i < s.length; i++) l += d2(s[i - 1], s[i]); return Math.max(l, 0.04); });
    const total = lens.reduce((a, b) => a + b, 0);
    const counts = lens.map(l => Math.max(1, Math.round(N * l / total)));
    let extra = counts.reduce((a, b) => a + b, 0) - N;
    while (extra > 0) { const i = counts.indexOf(Math.max(...counts)); counts[i]--; extra--; }
    while (extra < 0) { const i = counts.indexOf(Math.max(...counts)); counts[i]++; extra++; }
    const pts = [];
    ss.forEach((s, si) => {
      const k = counts[si];
      if (s.length === 1 || lens[si] <= 0.04) { for (let j = 0; j < k; j++) pts.push(s[0]); return; }
      for (let j = 0; j < k; j++) {
        const target = k === 1 ? lens[si] / 2 : lens[si] * j / (k - 1);
        let acc = 0, i = 1;
        while (i < s.length - 1 && acc + d2(s[i - 1], s[i]) < target) { acc += d2(s[i - 1], s[i]); i++; }
        const seg = d2(s[i - 1], s[i]) || 1, t = Math.max(0, Math.min(1, (target - acc) / seg));
        pts.push({ x: s[i - 1].x + (s[i].x - s[i - 1].x) * t, y: s[i - 1].y + (s[i].y - s[i - 1].y) * t });
      }
    });
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
    const sc = Math.max(x1 - x0, y1 - y0, 0.05);
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length, cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    return {
      pts: pts.map(p => ({ x: (p.x - cx) / sc, y: (p.y - cy) / sc })),
      top: y0, bottom: y1, w: x1 - x0, h: y1 - y0, strokes: ss.length,
      // a dot: a tiny stroke above the middle of the letter (i, j)
      dots: ss.filter((st, k) => lens[k] < 0.12 && st[0].y < (y0 + y1) / 2 && ss.length > 1).length > 0 ? 1 : 0
    };
  }
  // how far the letter reaches above the middle line, and below the baseline (0 to 1)
  const reachUp = c => Math.max(0, Math.min(1, (0.42 - c.top) / 0.3));
  const reachDown = c => Math.max(0, Math.min(1, (c.bottom - 1.08) / 0.27));

  function cloudDist(a, b, start) {
    const n = a.length, used = new Array(n).fill(false);
    let sum = 0, i = start, w = n;
    do {
      let best = Infinity, idx = -1;
      for (let j = 0; j < n; j++) if (!used[j]) { const d = d2(a[i], b[j]); if (d < best) { best = d; idx = j; } }
      used[idx] = true; sum += (w / n) * best; w--;
      i = (i + 1) % n;
    } while (i !== start);
    return sum;
  }
  function greedy(a, b) {
    const step = Math.floor(Math.pow(N, 0.5));
    let m = Infinity;
    for (let i = 0; i < N; i += step) m = Math.min(m, cloudDist(a, b, i), cloudDist(b, a, i));
    return m;
  }

  function templates(GLYPHS) {
    return LETTERS.filter(c => GLYPHS[c]).map(c => {
      const cl = cloud(GLYPHS[c].strokes);
      return { ch: c, cl, up: reachUp(cl), down: reachDown(cl), dots: cl.dots };
    });
  }

  /* strokes: one box's strokes (see the top). Returns [{ ch, d }] best first. */
  function letter(strokes, T) {
    const c = cloud(strokes);
    if (!c) return [];
    const up = reachUp(c), down = reachDown(c);
    // a very small mark (a stray tap) matches nothing well
    const tiny = c.w < 0.08 && c.h < 0.08;
    return T.map(t => ({ ch: t.ch, d: (tiny ? 3 : 0) + greedy(c.pts, t.cl.pts) + 1.6 * Math.abs(up - t.up) + 1.6 * Math.abs(down - t.down) + 1.2 * Math.abs(c.dots - t.dots) }))
      .sort((a, b) => a.d - b.d);
  }

  // a letter counts for the one asked for if it is nearly as good a match as the best one
  const TOL = { k: 1.12, c: 0.1 };
  const accepts = (ranked, ch) => {
    if (!ranked.length) return false;
    const mine = ranked.find(r => r.ch === ch);
    return !!mine && mine.d <= ranked[0].d * TOL.k + TOL.c;
  };

  /* cells: [[strokes of box 1], [strokes of box 2], …]; target: the word (spaces ignored).
   * Returns { right, read, marks: ['ok' | 'wrong' | 'extra' per box], missing: [target index, …], pairs: [[box, target index]] } */
  function word(cells, target, T) {
    const want = String(target).replace(/\s+/g, '').split('');
    const ranked = cells.map(s => letter(s, T));
    const read = ranked.map(r => (r[0] ? r[0].ch : '?')).join('');
    const n = ranked.length, m = want.length;
    // edit distance where a box "matches" a target letter if the recogniser accepts it
    const D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = 0; i <= n; i++) D[i][0] = i;
    for (let j = 0; j <= m; j++) D[0][j] = j;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const sub = accepts(ranked[i - 1], want[j - 1]) ? 0 : 1;
      D[i][j] = Math.min(D[i - 1][j - 1] + sub, D[i - 1][j] + 1, D[i][j - 1] + 1);
    }
    const marks = new Array(n).fill('ok'), missing = [], pairs = [];
    let i = n, j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (accepts(ranked[i - 1], want[j - 1]) ? 0 : 1)) {
        marks[i - 1] = accepts(ranked[i - 1], want[j - 1]) ? 'ok' : 'wrong'; pairs.unshift([i - 1, j - 1]); i--; j--;
      } else if (i > 0 && D[i][j] === D[i - 1][j] + 1) { marks[i - 1] = 'extra'; i--; }
      else { missing.unshift(j - 1); j--; }
    }
    return { right: D[n][m] === 0 && n === m, read, marks, missing, pairs, ranked };
  }

  const api = { templates, letter, word, accepts, cloud, LETTERS, TOL };
  root.ST = root.ST || {};
  root.ST.recognize = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
