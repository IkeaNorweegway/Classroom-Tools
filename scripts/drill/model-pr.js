/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { q, eq, val, add, sub, mul, div, rnd, pick, chance } = Q;
  const COLS = ['red', 'blue', 'green'];
  // Levels: 1 warm-up, 2 the original items (also what gen(n) with no level gives), 3 harder forms from the notes.
  const lv2 = lv => lv === 1 || lv === 3 ? lv : 2;

  /* PR1 probability of one event */
  const DIE = { even: [2, 4, 6], 'greater than 4': [5, 6], 'a 6': [6], 'less than 3': [1, 2], odd: [1, 3, 5], 'a multiple of 3': [3, 6] };
  const RUNS = [{ exp: 'coin', ev: 'heads', p: [1, 2] }, { exp: 'die', ev: 'a 6', p: [1, 6] }, { exp: 'spin4', ev: 'red', p: [1, 4] }];
  function genProb(_n, lv) {
    lv = lv2(lv);
    if (lv === 1) {
      if (chance(.6)) { const counts = { red: rnd(1, 5), blue: rnd(1, 5), green: 0 }, ask = pick(['red', 'blue']), n = counts.red + counts.blue; return { type: 'bag', counts, ask, n, v: q(counts[ask], n) }; }
      const ev = pick(['a 6', 'even', 'odd']); return { type: 'die', ev, fav: DIE[ev], n: 6, v: q(DIE[ev].length, 6) };
    }
    if (lv === 3) {
      if (chance(.5)) {   // or: two colours of three count together
        const counts = { red: rnd(1, 5), blue: rnd(1, 5), green: rnd(1, 5) }, pair = pick([['red', 'blue'], ['red', 'green'], ['blue', 'green']]);
        const n = counts.red + counts.blue + counts.green, f = counts[pair[0]] + counts[pair[1]];
        return { type: 'or', counts, pair, n, f, v: q(f, n) };
      }
      // experimental: the results of a run, not the theoretical chance
      const R = pick(RUNS), trials = pick([20, 25, 40, 50, 60, 80, 100]), th = R.p[0] / R.p[1];
      let hits; do { hits = Math.round(trials * th + rnd(-6, 6)); } while (hits <= 0 || hits >= trials || hits === Math.round(trials * th) || hits * R.p[1] === trials * R.p[0]);
      return { type: 'run', exp: R.exp, ev: R.ev, trials, hits, th: q(R.p[0], R.p[1]), n: trials, v: q(hits, trials) };
    }
    if (chance(.6)) {
      const counts = { red: rnd(1, 6), blue: rnd(1, 6), green: chance(.5) ? rnd(1, 5) : 0 }, ask = pick(COLS.filter(c => counts[c] > 0));
      const n = counts.red + counts.blue + counts.green; return { type: 'bag', counts, ask, n, v: q(counts[ask], n) };
    }
    const ev = pick(Object.keys(DIE)); return { type: 'die', ev, fav: DIE[ev], n: 6, v: q(DIE[ev].length, 6) };
  }
  function checkProb(it, r) {
    const g = r.v; if (eq(g, it.v)) return { ok: true };
    if (it.type === 'run') {
      if (eq(g, it.th)) return { code: 'theory', cue: 'Use the results, not ' + Q.str(it.th) };
      if (eq(g, q(it.trials - it.hits, it.trials))) return { code: 'not', cue: 'Count the ' + it.ev + ', not the rest' };
      return { code: 'other', cue: 'Times it happened ÷ trials' };
    }
    if (it.type === 'or') {
      if (it.pair.some(c => eq(g, q(it.counts[c], it.n)))) return { code: 'one', cue: 'Count both colours' };
      if (eq(g, q(it.n - it.f, it.n))) return { code: 'not', cue: 'That’s the chance it doesn’t happen' };
      if (it.f < it.n && eq(g, q(it.f, it.n - it.f))) return { code: 'part', cue: 'Out of all of them, not the rest' };
      return { code: 'other', cue: 'Both colours ÷ total' };
    }
    const f = it.type === 'bag' ? it.counts[it.ask] : it.fav.length;
    if (f < it.n && eq(g, q(f, it.n - f))) return { code: 'part', cue: 'Out of all of them, not the rest' };
    if (eq(g, q(it.n - f, it.n))) return { code: 'not', cue: 'That’s the chance it doesn’t happen' };
    return { code: 'other', cue: 'Favourable ÷ total' };
  }

  /* PR1 complement */
  function genNot(_n, lv) {
    lv = lv2(lv);
    if (lv === 1) {
      if (chance(.5)) { const t = rnd(1, 9); return { form: 'dec', p: q(t, 10), v: q(10 - t, 10) }; }
      const d = pick([2, 3, 4, 5, 6]), k = rnd(1, d - 1); return { form: 'frac', p: q(k, d), v: q(d - k, d) };
    }
    if (lv === 3) {   // three outcomes: the third is 1 minus the other two
      if (chance(.5)) { const a = rnd(1, 6) * 5, b = rnd(1, 7) * 5; if (a + b >= 95) return genNot(_n, 3); return { form: 'three', dec: true, p: q(a, 100), p2: q(b, 100), v: q(100 - a - b, 100) }; }
      const [d1, d2] = pick([[4, 3], [2, 3], [5, 2], [4, 6], [3, 6], [8, 4], [5, 10], [2, 6]]), a = q(rnd(1, d1 - 1), d1), b = q(rnd(1, d2 - 1), d2), v = sub(1, add(a, b));
      if (val(v) <= 0) return genNot(_n, 3);
      return { form: 'three', dec: false, p: a, p2: b, v };
    }
    if (chance(.5)) { const p = rnd(5, 95) / 100; return { form: 'dec', p: q(Math.round(p * 100), 100), v: q(100 - Math.round(p * 100), 100) }; }
    const d = pick([3, 4, 5, 6, 8, 10, 12]), n = rnd(1, d - 1); return { form: 'frac', p: q(n, d), v: q(d - n, d) };
  }
  function checkNot(it, r) {
    const g = r.v; if (eq(g, it.v)) return { ok: true };
    if (it.form === 'three') {
      if (eq(g, sub(1, it.p)) || eq(g, sub(1, it.p2))) return { code: 'one', cue: 'Take both others off 1' };
      if (eq(g, add(it.p, it.p2))) return { code: 'sum', cue: 'All three add to 1: subtract' };
      return { code: 'other', cue: '1 − (first + second)' };
    }
    if (eq(g, it.p)) return { code: 'same', cue: 'Not A: 1 − P(A)' };
    if (val(it.p) !== 0 && eq(g, div(1, it.p))) return { code: 'recip', cue: 'They add to 1: subtract' };
    return { code: 'other', cue: 'P(A) + P(not A) = 1' };
  }

  /* PR1 expected count in the long run */
  function genExp(_n, lv) {
    lv = lv2(lv);
    const run = (p, n) => { let hits = 0; for (let i = 0; i < n; i++) if (rnd(0, p.d - 1) < p.n) hits++; return hits; };
    if (lv === 1) { const p = pick([q(1, 2), q(1, 4), q(1, 5), q(1, 10)]), n = pick([20, 40, 100]); return { p, n, v: n * val(p), hits: run(p, n) }; }
    if (lv === 3) {
      if (chance(.5)) {   // how many trials? expected ÷ P
        const p = pick([q(1, 2), q(1, 3), q(1, 4), q(1, 5), q(1, 6), q(2, 5), q(3, 4), q(1, 8)]), k = p.n * rnd(2, 12), n = k * p.d / p.n;
        return { form: 'trials', p, k, n, v: n, hits: run(p, n) };
      }
      const p = pick([q(3, 10), q(15, 100), q(45, 100), q(7, 10), q(35, 100), q(6, 100)]), n = pick([200, 300, 400, 500, 600, 1000]);
      return { form: 'dec', p, n, v: n * val(p), hits: run(p, n) };
    }
    const p = pick([q(1, 2), q(1, 3), q(1, 4), q(1, 5), q(1, 6), q(2, 5), q(3, 8), q(3, 4)]), n = pick([20, 30, 40, 60, 80, 100, 120, 200]);
    // one simulated run, seeded by the kit's random, to set against the expectation
    let hits = 0; for (let i = 0; i < n; i++) if (rnd(0, p.d - 1) < p.n) hits++;
    return { p, n, v: n * val(p), hits };
  }
  function checkExp(it, r) {
    const g = val(r.v);
    if (it.form === 'trials') {
      if (Math.abs(g - it.v) < 1e-9) return { ok: true };
      if (Math.abs(g - it.k * val(it.p)) < 1e-9) return { code: 'mul', cue: 'Trials = expected ÷ P' };
      return { code: 'other', cue: 'Trials · P = expected' };
    }
    if (Math.abs(g - it.v) <= .5) return { ok: true };
    if (Math.abs(g - it.n * (1 - val(it.p))) <= .5) return { code: 'rest', cue: 'Count the event, not the rest' };
    if (Math.abs(g - it.n / val(it.p)) <= .5) return { code: 'div', cue: 'Expected = trials · P' };
    if (g === it.hits) return { code: 'run', cue: 'One run wobbles: use n · P' };
    return { code: 'other', cue: 'Expected = trials · P' };
  }

  /* PR2 count the outcomes of two experiments */
  const EXPS = [{ id: 'coin', n: 2, labs: ['H', 'T'] }, { id: 'die', n: 6, labs: ['1', '2', '3', '4', '5', '6'] }, { id: 'spin3', n: 3, labs: ['R', 'G', 'B'] }, { id: 'spin4', n: 4, labs: ['1', '2', '3', '4'] }, { id: 'spin5', n: 5, labs: ['A', 'B', 'C', 'D', 'E'] }];
  function genOut(_n, lv) {
    lv = lv2(lv);
    if (lv === 1) { const small = EXPS.filter(e => e.n <= 4), a = pick(small), b = pick(small); return { a, b, v: a.n * b.n }; }
    if (lv === 3) { const a = pick(EXPS), b = pick(EXPS), c = pick(EXPS); return { a, b, c, v: a.n * b.n * c.n, form: 'three' }; }
    const a = pick(EXPS), b = pick(EXPS); return { a, b, v: a.n * b.n };
  }
  function checkOut(it, r) {
    const g = val(r.v); if (g === it.v) return { ok: true };
    if (it.c) {
      if (g === it.a.n + it.b.n + it.c.n) return { code: 'add', cue: 'Every combination: multiply' };
      if ([it.a.n * it.b.n, it.a.n * it.c.n, it.b.n * it.c.n].includes(g)) return { code: 'two', cue: 'Multiply all three' };
      return { code: 'other', cue: it.a.n + ' · ' + it.b.n + ' · ' + it.c.n };
    }
    if (g === it.a.n + it.b.n) return { code: 'add', cue: 'Every pair counts: multiply' };
    return { code: 'other', cue: it.a.n + ' rows · ' + it.b.n + ' columns' };
  }

  /* PR3 independent: P(A and B) = P(A) · P(B) */
  const EVENTS = [{ exp: 'coin', name: 'H', fav: ['H'] }, { exp: 'die', name: 'even', fav: ['2', '4', '6'] }, { exp: 'die', name: '6', fav: ['6'] }, { exp: 'die', name: 'more than 4', fav: ['5', '6'] }, { exp: 'spin4', name: '1', fav: ['1'] }, { exp: 'spin3', name: 'B', fav: ['B'] }, { exp: 'spin5', name: 'a vowel', fav: ['A', 'E'] }];
  function genAnd(_n, lv) {
    lv = lv2(lv);
    if (lv === 3) {
      if (chance(.5)) { const a = rnd(1, 9), b = rnd(1, 9); return { form: 'dec', p1: q(a, 10), p2: q(b, 10), v: q(a * b, 100) }; }
      const red = rnd(2, 6), blue = rnd(2, 6), n = red + blue, ask = pick(['RR', 'BB', 'RB']), f1 = ask[0] === 'R' ? red : blue, f2 = ask[1] === 'R' ? red : blue;
      return { form: 'bagrep', red, blue, n, ask, f1, f2, p1: q(f1, n), p2: q(f2, n), v: q(f1 * f2, n * n) };
    }
    const pool = lv === 1 ? EVENTS.filter(e => e.fav.length === 1) : EVENTS;
    const e1 = pick(pool); let e2; do { e2 = pick(pool); } while (e2.exp === e1.exp && e2.name === e1.name);
    const A1 = EXPS.find(x => x.id === e1.exp), B1 = EXPS.find(x => x.id === e2.exp);
    const p1 = q(e1.fav.length, A1.n), p2 = q(e2.fav.length, B1.n);
    return { e1, e2, a: A1, b: B1, p1, p2, v: mul(p1, p2) };
  }
  function checkAnd(it, r) {
    const g = r.v; if (eq(g, it.v)) return { ok: true };
    if (eq(g, add(it.p1, it.p2))) return { code: 'add', cue: 'And: multiply' };
    if (it.form === 'bagrep') {
      const f2s = it.ask[0] === it.ask[1] ? it.f2 - 1 : it.f2;
      if (eq(g, q(it.f1 * f2s, it.n * (it.n - 1)))) return { code: 'shrink', cue: 'Put back: the bag is the same' };
      return { code: 'other', cue: 'First draw · second draw' };
    }
    if (it.form === 'dec') return { code: 'other', cue: 'P(A) · P(B)' };
    if (eq(g, q(it.e1.fav.length * it.e2.fav.length, it.a.n + it.b.n))) return { code: 'addtot', cue: 'Total outcomes: ' + it.a.n + ' · ' + it.b.n };
    return { code: 'other', cue: 'P(A) · P(B)' };
  }

  /* PR4 two draws without replacement */
  function genNoRep(n0, lv) {
    lv = lv2(lv);
    if (lv === 3) {   // three draws, none put back
      const three = chance(.5), counts = { R: rnd(3, 5), B: rnd(3, 5), G: three ? rnd(2, 4) : 0 };
      const ask = three ? Q.shuffle(['R', 'B', 'G']).join('') : pick(['RRB', 'RBB', 'BRR', 'RRR', 'BBR']);
      const left = Object.assign({}, counts), fs = [], n = counts.R + counts.B + counts.G;
      for (const c of ask) { fs.push(left[c]); left[c]--; }
      return { form: 'three', counts, ask, n, fs, red: counts.R, blue: counts.B, v: q(fs[0] * fs[1] * fs[2], n * (n - 1) * (n - 2)) };
    }
    const red = lv === 1 ? rnd(2, 4) : rnd(2, 6), blue = lv === 1 ? rnd(2, 4) : rnd(2, 6), n = red + blue, ask = lv === 1 ? pick(['RR', 'BB']) : pick(['RR', 'RR', 'BB', 'RB']);
    const f1 = ask[0] === 'R' ? red : blue, f2 = ask === 'RR' ? red - 1 : ask === 'BB' ? blue - 1 : blue;
    return { red, blue, n, ask, f1, f2, v: q(f1 * f2, n * (n - 1)) };
  }
  function checkNoRep(it, r) {
    const g = r.v; if (eq(g, it.v)) return { ok: true };
    if (it.form === 'three') {
      const n = it.n, put = [...it.ask].reduce((a, c) => a * it.counts[c], 1);
      if (eq(g, q(put, n * n * n))) return { code: 'rep', cue: 'Each one gone: the bag shrinks' };
      if (eq(g, q(it.fs[0] * it.fs[1] * it.fs[2], n * n * n))) return { code: 'total', cue: 'One fewer in total each time' };
      return { code: 'other', cue: 'First · second · third draw' };
    }
    const f2w = it.ask === 'RB' ? it.f2 : it.f2 + 1;
    if (eq(g, q(it.f1 * f2w, it.n * it.n))) return { code: 'rep', cue: 'One is gone: the bag shrinks' };
    if (eq(g, q(it.f1 * it.f2, it.n * it.n))) return { code: 'total', cue: 'One fewer in total too' };
    if (eq(g, add(q(it.f1, it.n), q(it.f2, it.n - 1)))) return { code: 'add', cue: 'First and second: multiply' };
    return { code: 'other', cue: 'First draw · second draw' };
  }

  /* PR3/PR4 does the chance change? */
  // No memory (coin, die, spinner, anything put back) vs a changed bag or deck (kept out).
  const SUITS = [['♥', 'hearts'], ['♠', 'spades'], ['♦', 'diamonds'], ['♣', 'clubs']];
  function genNext(_n, lv) {
    lv = lv2(lv);
    if (lv === 3) {   // type the chance for the next one
      const it = genNext(_n, 2), [, p1] = nextOdds(it);
      if (it.kind.startsWith('card')) return genNext(_n, 3);   // a deck of 52 makes the fraction work too long by hand
      return Object.assign(it, { form: 'val', v: p1 });
    }
    const kind = lv === 1 ? pick(['coin', 'die', 'bagout', 'bagback']) : pick(['coin', 'die', 'spin', 'bagout', 'bagback', 'bagother', 'cardout', 'cardback', 'cardother']);
    if (kind === 'coin') { const face = pick(['H', 'T']); return { kind, face, k: rnd(4, 7), ans: 'same' }; }
    if (kind === 'die') { const face = rnd(1, 6); return { kind, face, k: rnd(6, 12), ans: 'same', miss: chance(.5) }; }
    if (kind === 'spin') { const sec = pick([3, 4, 5]), col = pick(['red', 'blue', 'green']); return { kind, sec, col, k: rnd(3, 6), ans: 'same' }; }
    if (kind.startsWith('card')) {
      const [s1, s2] = Q.shuffle(SUITS), k = rnd(2, 4);
      return { kind, drawn: s1, ask: kind === 'cardother' ? s2 : s1, k, ans: kind === 'cardout' ? 'lower' : kind === 'cardother' ? 'higher' : 'same' };
    }
    const red = rnd(4, 7), blue = rnd(3, 6), k = rnd(2, 3);
    if (kind === 'bagback') return { kind, red, blue, k, ans: 'same' };
    if (kind === 'bagout') return { kind, red, blue, k, ans: 'lower' };
    return { kind, red, blue, k, ans: 'higher' };   // blues drawn and kept out: red goes up
  }
  function checkNext(it, r) {
    if (it.form === 'val') {
      if (eq(r.v, it.v)) return { ok: true };
      const [p0] = nextOdds(it);
      if (it.kind.startsWith('bag') && it.kind !== 'bagback') {
        if (it.kind === 'bagout' && eq(r.v, q(it.red, it.red + it.blue - it.k))) return { code: 'keepred', cue: 'The reds drawn are gone too' };
        if (eq(r.v, q(it.kind === 'bagout' ? it.red - it.k : it.red, it.red + it.blue))) return { code: 'keeptot', cue: 'Fewer marbles in the bag now' };
        if (eq(r.v, p0)) return { code: 'same', cue: 'Kept out: the bag changed' };
        return { code: 'other', cue: 'Reds left ÷ marbles left' };
      }
      if (!eq(r.v, p0)) return { code: 'memory', cue: it.kind === 'bagback' ? 'Put back: the bag is the same' : 'No memory: same as always' };
      return { code: 'other', cue: 'No memory: same as always' };
    }
    if (r.v === it.ans) return { ok: true };
    const cue = { coin: 'The coin has no memory', die: 'The die has no memory', spin: 'The spinner has no memory', bagback: 'Put back: the bag is the same', bagout: 'Fewer reds left: lower', bagother: 'Fewer blues, same reds: higher', cardback: 'Put back: the deck is the same', cardout: 'Fewer of that suit left: lower', cardother: 'Same suit count, smaller deck: higher' }[it.kind];
    return { code: 'pick', cue };
  }
  // P(the asked thing) before and after, for the picture.
  function nextOdds(it) {
    if (it.kind.startsWith('card')) { const out = it.kind !== 'cardback', same = it.ask === it.drawn; return [Q.q(13, 52), Q.q(13 - (out && same ? it.k : 0), 52 - (out ? it.k : 0))]; }
    if (it.kind.startsWith('bag')) { const n = it.red + it.blue, out = it.kind !== 'bagback'; return [Q.q(it.red, n), Q.q(it.red - (it.kind === 'bagout' ? it.k : 0), n - (out ? it.k : 0))]; }
    const p = it.kind === 'coin' ? Q.q(1, 2) : it.kind === 'die' ? Q.q(1, 6) : Q.q(1, it.sec); return [p, p];
  }

  return { COLS, DIE, EXPS, genProb, checkProb, genNot, checkNot, genExp, checkExp, genOut, checkOut, genAnd, checkAnd, genNoRep, checkNoRep, genNext, checkNext, nextOdds };
})();
/* ===================== MODEL END ===================== */

