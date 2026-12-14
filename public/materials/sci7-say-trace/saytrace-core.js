/* Say It, Trace It · the model. No DOM. Browser: window.ST.core.  Node: require('./saytrace-core.js').
 * Tested in scripts/say-trace/test_core.cjs.
 *
 *   matchWord   forgiving spoken-word check (close spellings, sound-alikes, listed alternatives),
 *               which still refuses a different word from the set ("abiotic" is not "biotic").
 *   guideFor    the fading steps from Write It!: 3 traces with full dots, 3 faint, 3 start dot, then from memory.
 *   promptKind  meet (first time, word shown) → picture → definition (after 2 unhelped says).
 *   pickRound   5 words: at most 2 new, the rest the words least recently seen, unfinished words first.
 *   nextFacts   up to 3 facts per trace, rotating so a student hears new ones each visit.
 *   wordTimes   when each word of a spoken line starts, for read-along lighting when the voice gives no word events. */
(function (root) {
  'use strict';

  // ───────────── text ─────────────
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  const squash = s => norm(s).replace(/ /g, '');

  // a rough "how it sounds" key, so spelling-only differences match (ph/f, c/k/s, doubled letters, silent h)
  function soundKey(s) {
    let t = squash(s);
    t = t.replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/qu/g, 'kw')
      .replace(/x/g, 'ks').replace(/z/g, 's').replace(/wh/g, 'w').replace(/([^aeiou])h/g, '$1').replace(/y/g, 'i')
      .replace(/ee|ea|ie/g, 'i').replace(/oo|ou/g, 'u').replace(/tion|sion/g, 'shun');
    t = t.replace(/(.)\1+/g, '$1');
    // vowels other than the first letter blur together in fast speech
    return t.charAt(0) + t.slice(1).replace(/[aeiou]+/g, 'a');
  }

  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j), cur = new Array(n + 1);
    for (let i = 1; i <= m; i++) {
      cur[0] = i;
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      [prev, cur] = [cur, prev];
    }
    return prev[n];
  }
  // how many letters may differ for a target of this length
  const allowance = len => (len <= 3 ? 0 : len <= 5 ? 1 : len <= 8 ? 2 : 3);

  // every run of 1–4 neighbouring words in what was heard, squashed together ("food chain" → "foodchain")
  function spans(text) {
    const toks = norm(text).split(' ').filter(Boolean), out = [];
    for (let i = 0; i < toks.length; i++)
      for (let k = 1; k <= 4 && i + k <= toks.length; k++) out.push({ s: i, e: i + k, t: toks.slice(i, i + k).join('') });
    return out;
  }
  function targetsOf(w, early) {
    const list = [w.word].concat(w.alts || [], early ? (w.early || []) : []);
    return Array.from(new Set(list.map(squash).filter(Boolean)));
  }

  /* alternatives: what the recogniser heard, best first. w: the word asked for. all: every word in play.
   * opts.early: the word is still on picture prompts, so its `early` parts count too.
   * Returns { result: 'right' | 'wrong' | 'unheard', heard: word id or null, how: 'exact' | 'close' } */
  function matchWord(alternatives, w, all, opts) {
    opts = opts || {};
    const heard = (alternatives || []).map(norm).filter(Boolean);
    if (!heard.length) return { result: 'unheard', heard: null };
    const mine = targetsOf(w, opts.early);
    const others = (all || []).filter(o => o.id !== w.id).map(o => ({ id: o.id, ts: targetsOf(o, false) }));
    let close = null;
    for (const text of heard) {
      const sp = spans(text);
      // exact hits, with their place in the sentence
      const myHits = sp.filter(x => mine.includes(x.t));
      const otherHits = [];
      sp.forEach(x => others.forEach(o => { if (o.ts.includes(x.t)) otherHits.push(Object.assign({ id: o.id }, x)); }));
      // a longer different word wins over a shorter part of it: "non living" is not "living"
      const covered = h => otherHits.some(o => o.s <= h.s && o.e >= h.e && (o.e - o.s > h.e - h.s || o.t.length > h.t.length));
      const goodHits = myHits.filter(h => !covered(h));
      if (goodHits.length) return { result: 'right', heard: w.id, how: 'exact' };
      if (otherHits.length && !myHits.length) {
        // a different word from the set, said exactly. Still right if it is also very close to ours (a homophone).
        if (!close) close = { result: 'wrong', heard: otherHits[0].id };
        continue;
      }
      if (myHits.length) { if (!close) close = { result: 'wrong', heard: otherHits[0].id }; continue; }
      // close spellings and sound-alikes
      for (const x of sp) {
        for (const t of mine) {
          const allow = allowance(t.length);
          if (allow === 0) continue;
          if (Math.abs(x.t.length - t.length) > allow + 1) continue;
          const d = lev(x.t, t), dk = lev(soundKey(x.t), soundKey(t));
          if (d <= allow || dk <= Math.max(0, allow - 1)) {
            // refuse if the heard word is at least as close to another word in the set
            const rival = others.some(o => o.ts.some(ot => lev(x.t, ot) < d));
            if (!rival) return { result: 'right', heard: w.id, how: 'close' };
          }
        }
      }
    }
    return close || { result: 'wrong', heard: null };
  }

  // ───────────── fading and stages ─────────────
  function guideFor(count, mode) {
    if (mode === 'dots') return 2;
    if (mode === 'faint') return count < 3 ? 2 : 1;
    return count < 3 ? 2 : count < 6 ? 1 : count < 9 ? 0.5 : 0;
  }
  const GUIDE_NAMES = { 2: 'full dots', 1: 'faint dots', 0.5: 'start dot', 0: 'from memory' };

  const blank = () => ({ seen: 0, said: 0, saidDef: 0, choice: 0, shown: 0, writes: 0, skips: 0, last: -1, factIdx: 0, first: null, memDate: null, chTries: 0, chRight: 0, chFirst: null, chLast: -1 });
  const prog = (P, id) => Object.assign(blank(), P && P[id]);

  function promptKind(p) {
    if (!p.seen) return 'meet';
    return p.said >= 2 ? 'def' : 'pic';
  }
  const mastered = p => p.writes >= 10 && p.saidDef >= 1;
  // 0 to 4: met, saying it, saying it from the definition, writing from a start dot, writing from memory
  function stage(p) {
    if (!p.seen) return 0;
    if (p.writes >= 9 && p.saidDef >= 1) return 4;
    if (p.writes >= 6) return 3;
    if (p.said >= 2) return 2;
    return 1;
  }

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function shuffle(a, r) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* words: the words in play (in teaching order). P: saved progress. Returns an array of word ids. */
  function pickRound(words, P, n, random) {
    n = n || 5; random = random || Math.random;
    const fresh = words.filter(w => !prog(P, w.id).seen);
    const seen = words.filter(w => prog(P, w.id).seen);
    const due = seen.slice().sort((a, b) => {
      const pa = prog(P, a.id), pb = prog(P, b.id);
      const ma = mastered(pa) ? 1 : 0, mb = mastered(pb) ? 1 : 0;
      if (ma !== mb) return ma - mb;               // unfinished words first
      return pa.last - pb.last;                     // then the ones not seen for longest
    });
    const newCount = Math.min(fresh.length, seen.length < 2 ? 3 : 2, n);
    const pick = fresh.slice(0, newCount);
    for (const w of due) { if (pick.length >= n) break; pick.push(w); }
    for (const w of fresh.slice(newCount)) { if (pick.length >= n) break; pick.push(w); }
    // new words first (they are met with their name), the rest mixed
    const head = pick.filter(w => !prog(P, w.id).seen), tail = shuffle(pick.filter(w => prog(P, w.id).seen), random);
    return head.concat(tail).map(w => w.id);
  }

  // two wrong choices: same group first, never a word that shares the prompt's first word
  function distractors(w, words, k, random) {
    k = k || 2; random = random || Math.random;
    const first = s => s.split(' ')[0];
    const ok = words.filter(o => o.id !== w.id && first(o.word) !== first(w.word));
    const same = shuffle(ok.filter(o => o.group === w.group), random), rest = shuffle(ok.filter(o => o.group !== w.group), random);
    return same.concat(rest).slice(0, k).map(o => o.id);
  }

  function nextFacts(w, factIdx, n) {
    n = Math.min(n || 3, w.facts.length);
    const out = [];
    for (let i = 0; i < n; i++) out.push(w.facts[(factIdx + i) % w.facts.length]);
    return { facts: out, factIdx: (factIdx + n) % w.facts.length };
  }

  // ───────────── speech pacing ─────────────
  const RATES = [0.8, 0.9, 1.0, 1.08, 1.15];
  const DEFAULT_RATE = 2;
  const clampRate = i => Math.max(0, Math.min(RATES.length - 1, i | 0));
  // ms at which each word starts, and the total, at a given rate (about 2.6 words a second at rate 1)
  function wordTimes(text, rate) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const out = []; let t = 0;
    words.forEach(w => {
      const syl = Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, '').match(/[aeiouy]+/g) || []).length);
      out.push(t);
      t += (170 + 140 * syl + (/[.,!?]$/.test(w) ? 220 : 0)) / (rate || 1);
    });
    return { starts: out, total: t };
  }

  // ───────────── a finished card ─────────────
  /* how: 'self' (said it), 'choice' (picked from 3), 'shown'. kind: the prompt kind. traced: 'done' | 'skip'. */
  function scoreCard(p, kind, how, traced, guide, today, round) {
    const q = Object.assign(blank(), p);
    if (!q.seen) { q.seen = 1; q.first = today; }
    if (how === 'self') { q.said++; if (kind === 'def') q.saidDef++; }
    else if (how === 'choice') q.choice++;
    else q.shown++;
    if (traced === 'done') { q.writes++; if (guide === 0 && !q.memDate) q.memDate = today; }
    else q.skips++;
    q.last = round;
    const stars = traced !== 'done' ? 1 : how === 'self' ? 3 : how === 'choice' ? 2 : 1;
    return { p: q, stars };
  }

  // ───────────── the Challenge ─────────────
  // words traced at least 3 times; words not yet spelled right first, then the ones challenged longest ago
  function pickChallenge(words, P, n, random) {
    const ok = words.filter(w => prog(P, w.id).writes >= 3);
    const sorted = ok.slice().sort((a, b) => {
      const pa = prog(P, a.id), pb = prog(P, b.id), ra = pa.chRight > 0 ? 1 : 0, rb = pb.chRight > 0 ? 1 : 0;
      return ra !== rb ? ra - rb : pa.chLast - pb.chLast;
    });
    return shuffle(sorted.slice(0, n || 5), random || Math.random).map(w => w.id);
  }
  function scoreChallenge(p, right, today, round) {
    const q = Object.assign(blank(), p);
    q.chTries++; q.chLast = round;
    if (right) { q.chRight++; if (!q.chFirst) q.chFirst = today; }
    return { p: q, stars: right ? 3 : 1 };
  }

  const api = { pickChallenge, scoreChallenge, norm, squash, soundKey, lev, allowance, matchWord, guideFor, GUIDE_NAMES, blank, prog, promptKind, mastered, stage, rng, shuffle, pickRound, distractors, nextFacts, RATES, DEFAULT_RATE, clampRate, wordTimes, scoreCard };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.ST = root.ST || {}; root.ST.core = api; }
})(typeof window !== 'undefined' ? window : globalThis);
