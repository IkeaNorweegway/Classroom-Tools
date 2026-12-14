// Say It, Trace It: model and word-data checks, no browser.   node scripts/say-trace/test_core.cjs
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', '..', 'public', 'materials');
const ctx = { console }; ctx.globalThis = ctx; ctx.window = undefined; vm.createContext(ctx);
const load = f => vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
['sci7-say-trace/hwcore.js', 'sci7-say-trace/glyphs.js', 'sci7-say-trace/saytrace-core.js', 'sci7-say-trace/words-interactions-ecosystems.js'].forEach(load);
// Valley Ranger's species list (its IIFE is called with `this`)
vm.runInContext(fs.readFileSync(path.join(dir, 'sci7-ranger/species.js'), 'utf8').replace(/\}\)\(this\);\s*$/, '})(globalThis);'), ctx);
vm.runInContext(fs.readFileSync(path.join(dir, 'sci7-ranger/art.js'), 'utf8').replace(/\}\)\(this\);\s*$/, '})(globalThis);'), ctx);
const M = ctx.ST.core, { WORDS, GROUPS } = ctx.ST.words, GLYPHS = ctx.HW.glyphs.GLYPHS, VR = ctx.VR;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const W = id => WORDS.find(w => w.id === id);
const nWords = s => s.split(/\s+/).filter(Boolean).length;

// ── word data ──
ok(WORDS.length >= 20, `at least 20 words (${WORDS.length})`);
ok(new Set(WORDS.map(w => w.id)).size === WORDS.length, 'word ids are unique');
const defs = new Set();
const artIds = new Set([].concat(Object.keys(VR.art.producers), Object.keys(VR.art.animals), Object.keys(VR.art.field), Object.keys(VR.art.people)));
WORDS.forEach(w => {
  ok(GROUPS.some(g => g.id === w.group), `${w.id}: group exists`);
  ok(/^7-1-0[1-5]$/.test(w.lo), `${w.id}: outcome code`);
  ok(w.word === w.word.toLowerCase(), `${w.id}: traced in lowercase`);
  ok(w.word.split('').every(ch => ch === ' ' || GLYPHS[ch]), `${w.id}: every letter has a glyph`);
  ok(nWords(w.def) >= 5 && nWords(w.def) <= 9, `${w.id}: definition is 5–9 words (${nWords(w.def)})`);
  // the description must not give the word away: no 4-letter piece of it (grass in grassland), no word starting
  // like one of its parts (wet in wetland, food in food web)
  { const t = M.squash(w.word), d = M.norm(w.def), dw = d.split(' '), give = [];
    for (let n = 4; n <= t.length; n++) for (let i = 0; i + n <= t.length; i++) if (d.replace(/ /g, '').includes(t.slice(i, i + n))) give.push(t.slice(i, i + n));
    M.norm(w.word).split(' ').forEach(p => { if (dw.some(x => x.startsWith(p.slice(0, 3)))) give.push(p.slice(0, 3) + '…'); });
    ok(!give.length, `${w.id}: definition does not give the word away (${give.join(', ')})`); }
  ok(!defs.has(w.def), `${w.id}: definition is not shared`); defs.add(w.def);
  ok(nWords(w.sentence) <= 9 && M.norm(w.sentence).replace(/ /g, '').includes(M.squash(w.word)), `${w.id}: sentence is short and uses the word`);
  ok(w.facts.length >= 4 && w.facts.length <= 6, `${w.id}: 4–6 facts (${w.facts.length})`);
  w.facts.forEach(f => ok(nWords(f) <= 12, `${w.id}: fact ≤ 12 words: "${f}"`));
  (w.pic.items || []).filter(it => it[0] === 'sp' || it[0] === 'person').forEach(it => ok(artIds.has(it[1]), `${w.id}: picture species "${it[1]}" exists in Valley Ranger art`));
  // the word itself and its listed alternatives are always heard as right
  ok(M.matchWord([w.word], w, WORDS).result === 'right', `${w.id}: saying the word counts`);
  (w.alts || []).forEach(a => ok(M.matchWord([a], w, WORDS).result === 'right', `${w.id}: alternative "${a}" counts`));
});
// every other word in the set, said exactly, is never right
WORDS.forEach(w => WORDS.forEach(o => { if (o.id !== w.id) { const r = M.matchWord([o.word], w, WORDS, { early: true }); ok(r.result !== 'right' || (w.early || []).map(M.squash).includes(M.squash(o.word)), `${o.word} is not accepted for ${w.word}`); } }));
// misconception facts come first
ok(/important members/.test(W('decomposer').facts[0]), 'decomposer: misconception fact first');
ok(/smaller/.test(W('energy').facts[0]), 'energy: "gets smaller" fact first');
ok(/part of/.test(W('ecosystem').facts[0]) && /part of nature/.test(W('care').facts[0]), 'humans part of ecosystems: first fact');
ok(/not always recover/.test(W('habitatloss').facts[0]), 'nature does not always recover: first fact');
ok(/from the food to the eater/.test(W('foodchain').facts[0]), 'arrow direction: first fact');

// ── matcher, hand cases ──
const cases = [
  ['non living', 'living', 'wrong'], ['abiotic', 'biotic', 'wrong'], ['biotic', 'abiotic', 'wrong'], ['a biotic', 'abiotic', 'right'],
  ['pray', 'prey', 'right'], ['the composer', 'decomposer', 'right'], ['I think it is a producer', 'producer', 'right'],
  ['predator', 'producer', 'wrong'], ['food web', 'foodchain', 'wrong'], ['habitat loss', 'habitat', 'wrong'],
  ['spaces', 'species', 'right'], ['palooshun', 'pollution', 'right'], ['flower', 'plant', 'wrong'], ['dog', 'consumer', 'wrong'],
  ['plant', 'producer', 'wrong'], ['animal', 'consumer', 'wrong'], ['bio diverse city', 'biodiversity', 'right'], ['echo system', 'ecosystem', 'right']
];
cases.forEach(([h, id, want]) => ok(M.matchWord([h], W(id), WORDS).result === want, `"${h}" for ${id} → ${want}`));
ok(M.matchWord([], W('plant'), WORDS).result === 'unheard', 'nothing heard → unheard');
ok(M.matchWord(['chain'], W('foodchain'), WORDS, { early: true }).result === 'right', '"chain" counts for food chain on picture prompts');
ok(M.matchWord(['chain'], W('foodchain'), WORDS, { early: false }).result !== 'right', '"chain" alone does not count on definition prompts');
ok(M.matchWord(['blah', 'living things'], W('living'), WORDS).result === 'right', 'any of the recogniser\'s alternatives can be right');

// ── fading ──
ok([0, 1, 2].every(n => M.guideFor(n) === 2) && [3, 4, 5].every(n => M.guideFor(n) === 1) && [6, 7, 8].every(n => M.guideFor(n) === 0.5) && M.guideFor(9) === 0, 'fading: 3 full, 3 faint, 3 start dot, then memory');
ok(M.guideFor(20, 'dots') === 2 && M.guideFor(20, 'faint') === 1, 'teacher fading modes');

// ── stages and prompts ──
ok(M.promptKind(M.blank()) === 'meet', 'new word: meet');
ok(M.promptKind(Object.assign(M.blank(), { seen: 1, said: 1 })) === 'pic', 'one say: picture');
ok(M.promptKind(Object.assign(M.blank(), { seen: 1, said: 2 })) === 'def', 'two says: definition');

// ── rounds ──
const core = WORDS.filter(w => w.core);
let P = {};
let r = M.pickRound(core, P, 5, M.rng(1));
ok(r.length === 5 && new Set(r).size === 5, 'a round is 5 different words');
ok(r.filter(id => !(P[id] && P[id].seen)).length === 5 && r.slice(0, 3).join() === core.slice(0, 3).map(w => w.id).join(), 'first round: new words in teaching order');
// play many rounds: every core word gets met, and no round has more than 2 new words once 2 are known
let maxNew = 0;
for (let round = 1; round < 40; round++) {
  const ids = M.pickRound(core, P, 5, M.rng(round));
  const nNew = ids.filter(id => !(P[id] && P[id].seen)).length;
  if (round > 1) maxNew = Math.max(maxNew, nNew);
  ids.forEach(id => { P[id] = M.scoreCard(M.prog(P, id), M.promptKind(M.prog(P, id)), 'self', 'done', 2, '2026-12-13', round).p; });
}
ok(maxNew <= 2, `at most 2 new words per round after the first (${maxNew})`);
ok(core.every(w => P[w.id] && P[w.id].seen), 'every core word is met within 40 rounds');
const writes = core.map(w => P[w.id].writes);
ok(Math.max(...writes) - Math.min(...writes) <= 6, `practice spreads evenly (writes ${Math.min(...writes)}–${Math.max(...writes)})`);
// distractors
const d = M.distractors(W('foodchain'), WORDS, 2, M.rng(5));
ok(d.length === 2 && !d.includes('foodchain') && !d.includes('foodweb'), 'distractors never share the first word (food chain / food web)');

// ── facts rotate ──
const f1 = M.nextFacts(W('decomposer'), 0, 3), f2 = M.nextFacts(W('decomposer'), f1.factIdx, 3);
ok(f1.facts.length === 3 && f2.facts[0] !== f1.facts[0] && f2.facts[0] === W('decomposer').facts[3], 'facts rotate between visits');

// ── scoring ──
const s1 = M.scoreCard(M.blank(), 'meet', 'self', 'done', 2, '2026-12-13', 1);
ok(s1.stars === 3 && s1.p.seen === 1 && s1.p.said === 1 && s1.p.writes === 1 && s1.p.first === '2026-12-13', 'scoring: said first try and traced');
ok(M.scoreCard(M.blank(), 'pic', 'choice', 'done', 2, 'x', 1).stars === 2, 'scoring: choices give 2 stars');
ok(M.scoreCard(M.blank(), 'pic', 'self', 'skip', 2, 'x', 1).stars === 1, 'scoring: a skipped trace gives 1 star');
const mem = M.scoreCard(Object.assign(M.blank(), { seen: 1, writes: 9 }), 'def', 'self', 'done', 0, '2026-12-20', 9).p;
ok(mem.memDate === '2026-12-20' && mem.saidDef === 1, 'scoring: first trace from memory dated');

// ── voice speed ──
ok(M.RATES.length === 5 && Math.min(...M.RATES) === 0.8 && Math.max(...M.RATES) === 1.15 && M.RATES[M.DEFAULT_RATE] === 1, 'voice speed: 5 steps, 0.8–1.15, default 1.0');
ok(M.clampRate(-3) === 0 && M.clampRate(9) === 4, 'voice speed clamps');
const t1 = M.wordTimes('Mushrooms and bacteria are decomposers.', 1), t2 = M.wordTimes('Mushrooms and bacteria are decomposers.', 0.8);
ok(t1.starts.length === 5 && t2.total > t1.total, 'read-along timing slows with the voice');

// ── challenge: handwriting recogniser and scoring (machine-messy letters from synth.cjs) ──
load('sci7-say-trace/recognize.js');
{
  const R = ctx.ST.recognize, T = R.templates(GLYPHS), S = require('./synth.cjs'), r = S.rng(7);
  let lok = 0, ln = 0;
  for (let k = 0; k < 2; k++) for (const c of R.LETTERS) { ln++; if (R.letter(S.messy(GLYPHS[c].strokes, r, 1), T)[0].ch === c) lok++; }
  ok(lok / ln >= 0.95, `recogniser: letters read right ≥ 95% (${(lok / ln * 100).toFixed(1)}%)`);
  WORDS.forEach(w => ok(R.word(S.writeWord(w.word, GLYPHS, r, 1), w.word, T).right, `recogniser: neat "${w.word}" is accepted`));
  [['habitat', 'habetat'], ['species', 'specis'], ['pollution', 'polution'], ['producer', 'prodoser'], ['grassland', 'grasland'], ['prey', 'pray'], ['animal', 'animul'], ['predator', 'predater'], ['forest', 'foret'], ['fire', 'fier']]
    .forEach(([t, wrong]) => ok(!R.word(S.writeWord(wrong, GLYPHS, r, 1), t, T).right, `recogniser: "${wrong}" is caught for ${t}`));
  const res = R.word(S.writeWord('foret', GLYPHS, r, 1), 'forest', T);
  ok(res.missing && res.missing.length === 1, 'recogniser: a dropped letter is marked missing');
  ok(!R.word([], 'fire', T).right, 'recogniser: a blank page is not right');
}
const ch1 = M.scoreChallenge(M.blank(), true, '2026-12-13', 1), ch2 = M.scoreChallenge(M.blank(), false, '2026-12-13', 1);
ok(ch1.stars === 3 && ch1.p.chRight === 1 && ch1.p.chTries === 1 && ch1.p.chFirst === '2026-12-13', 'challenge: spelled right gives 3 stars and a date');
ok(ch2.stars === 1 && ch2.p.chRight === 0 && ch2.p.chTries === 1, 'challenge: wrong still gives 1 star for the retrace');
const PP = {}; WORDS.forEach((w, i) => PP[w.id] = Object.assign(M.blank(), { writes: i < 4 ? 3 : 1 }));
const pc = M.pickChallenge(WORDS, PP, 5, M.rng(3));
ok(pc.length === 4 && pc.every(id => PP[id].writes >= 3), 'challenge: only words traced 3+ times');

// ── letter spacing in a traced word (2026-12-14: gaps after i and l were 70% wider than the rest) ──
{
  const C = ctx.HW.core;
  ['i', 'l'].forEach(k => { const xs = GLYPHS[k].strokes.flat().map(p => p[0]); ok(Math.abs(Math.min(...xs) + Math.max(...xs) - GLYPHS[k].w) < 1e-9, `${k} sits in the middle of its box`); });
  WORDS.forEach(w => {
    const L = C.layout(C.textItems(w.word, GLYPHS, 2).items, GLYPHS, 100, 1e6, 0).lines[0].items;
    const ext = L.map(it => { const xs = it.strokes.flat().map(p => p.x); return [Math.min(...xs), Math.max(...xs)]; });
    const text = w.word.replace(/ /g, '');
    const gaps = ext.slice(1).map((e, i) => ({ pair: text[i] + text[i + 1], g: e[0] - ext[i][1], space: e[0] - ext[i][1] > 60 }));
    const inWord = gaps.filter(x => !x.space).map(x => x.g);
    ok(inWord.every(g => g >= 10 && g <= 36), `${w.id}: letter gaps 0.10–0.36 H (${gaps.map(x => x.pair + ':' + Math.round(x.g)).join(' ')})`);
    ok(Math.max(...inWord) / Math.min(...inWord) <= 2.6, `${w.id}: widest gap no more than 2.6× the narrowest`);
  });
}

// ── the recorded voice (voice_eleven.py): a clip for every line and Tap word word, one word start per word ──
{
  const want = require('./voice_lines.cjs').collect('words-interactions-ecosystems.js');
  const vf = path.join(dir, 'sci7-say-trace/voice-interactions-ecosystems.js');
  ok(fs.existsSync(vf), 'the recorded voice manifest exists (run scripts/say-trace/voice_eleven.py)');
  if (fs.existsSync(vf)) {
    vm.runInContext(fs.readFileSync(vf, 'utf8'), ctx);
    const VX = ctx.ST.voice, clip = f => fs.existsSync(path.join(dir, VX.dir, f));
    const noLine = want.lines.filter(t => !VX.lines[t]), noWord = want.words.filter(t => !VX.words[t]);
    ok(noLine.length === 0, `every line is recorded (missing ${noLine.length}: ${noLine.slice(0, 4).join(' | ')})`);
    ok(noWord.length === 0, `every Tap word word is recorded (missing ${noWord.length}: ${noWord.slice(0, 8).join(' ')})`);
    const bad = Object.entries(VX.lines).filter(([t, v]) => !clip(v[0]) || v[1] < 200 || v[2].length !== t.split(/\s+/).length);
    ok(bad.length === 0, `each line's clip exists, has length and one start per word (${bad.slice(0, 4).map(b => b[0]).join(' | ')})`);
    ok(Object.values(VX.words).every(v => clip(v[0]) && v[1] >= 150), "each word's clip exists and has length");
    // pace: the recordings are not much faster than the device voice (2.6 words a second at normal speed)
    const wps = Object.entries(VX.lines).filter(([t]) => t.split(/\s+/).length >= 6).map(([t, v]) => t.split(/\s+/).length / (v[1] / 1000 / 0.88));
    const mean = wps.reduce((a, b) => a + b, 0) / Math.max(1, wps.length);
    ok(!wps.length || mean <= 3.0, `recorded pace at normal speed ${mean.toFixed(2)} words a second (≤ 3.0)`);
  }
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
