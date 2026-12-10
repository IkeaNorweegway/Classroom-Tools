// Valley Ranger · batch 7b: the council, the endings, after the story (design v2 §14–15). Node, no packages.
//   node scripts/ranger/test_council.cjs [--report]
const load = require('./load.cjs');
const VR = load(['regions.js', 'species.js', 'signs.js', 'stateart.js', 'model.js', 'world.js', 'council.js']);
const M = VR.model, W = VR.world, D = VR.data, C = VR.council;
const REPORT = process.argv.includes('--report');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };

const SWEET = { setback: 120, sites: 35, bait: 0, perches: 18, stocking: 17, wire: 44, lineRestore: 10, setAside: 70, leveller: 40,
  guard: 60, wolfRemoval: 0, burnShare: 70, prescribed: 15, boatWash: 80, visitors: 325, seedlings: 900, flood: 70, flatsGrazing: 11, crossings: 5 };
const startDials = () => { const d = {}; for (const id in D.DIALS) d[id] = D.DIALS[id].start; return d; };
function story(seed, dials) {
  const s = { held: [1, 2, 3, 4, 5, 6, 7], model: M.newModel(seed), dials: Object.assign(startDials(), dials || SWEET), journal: {}, album: {}, flags: {}, clock: { season: 0 } };
  M.REGIONS[7].species.forEach(id => { s.journal[id] = true; });
  return s;
}
function step(s, n) { for (let i = 0; i < n; i++) { M.stepSeason(s.model, s.dials, { held: s.held, season: s.model.step % 4 }); s.clock.season++; } }
function untilReady(s, max) { for (let i = 0; i < max; i++) { step(s, 1); if (C.check(s)) return i + 1; } return -1; }
const best = s => {
  const d = C.deck(s), pick = {};
  C.CLAIMS.forEach(cl => { const c = d.find(k => cl.fits(k) && !Object.values(pick).includes(k.id)); if (c) pick[cl.id] = c.id; });
  return pick;
};

// ── content ──
ok(C.CLAIMS.length === 3 && C.CLAIMS.map(c => c.id).join() === 'abiotic,biotic,trend', 'three claims: abiotic, biotic, trend (design §14)');
ok(C.ENDINGS.length === 5, 'five endings');
ok(C.MYTHS.length >= 3, 'misconception notes in the deck');

// ── the endings table (design §14) ──
ok(C.endingOf(80, 4).id === 'thriving' && C.endingOf(80, 3).id === 'balance' && C.endingOf(80, 0).id === 'balance', 'VH ≥ 75: 4 → Thriving, ≤ 3 → Hard-won Balance');
ok(C.endingOf(74, 4).id === 'second' && C.endingOf(30, 4).id === 'second', 'VH < 75 with 4 → Second Chance');
ok(C.endingOf(74, 3).id === 'fragile' && C.endingOf(C.LOST, 1).id === 'fragile', 'VH ' + C.LOST + '–74 with ≤ 3 → Fragile Valley (design: 40; fitted, see As built)');
ok(C.endingOf(C.LOST - 1, 3).id === 'lost' && C.endingOf(39, 3).id === 'lost', 'VH under ' + C.LOST + ' with ≤ 3 → Lost Valley');

// ── the council meets once Coulee Bend is solved and healthy 3 seasons ──
{
  const s = story(3);
  ok(!C.check(s), 'no council at the start');
  const n = untilReady(s, 30);
  ok(n > 0, 'the council is ready with the sweet-spot plan after ' + n + ' seasons');
  const pr = M.problem(s.model, 7);
  ok(pr.solved && pr.streak >= 3 && s.model.rh[7] >= 75, 'ready means solved and 75+ for 3 seasons');
  ok(s.flags.councilReady && !C.check(s), 'ready once (the radio comes once)');
  // the deck: readings, journal counts, trend graphs, and the myths; only what was logged
  const d = C.deck(s);
  ok(['reading', 'count', 'trend', 'myth'].every(k => d.some(c => c.kind === k)), 'the deck has readings, counts, graphs and notes');
  ok(d.filter(c => c.kind === 'myth').length === C.MYTHS.length, 'every misconception note is in the deck');
  const s2 = story(3); step(s2, n); const d2 = C.deck(Object.assign({}, s2, { journal: {} }));
  ok(!d2.some(c => c.kind === 'count'), 'no counts for species not logged in the journal');
  ok(d.map(c => c.kind).join() !== d.slice().sort((a, b) => a.kind < b.kind ? -1 : 1).map(c => c.kind).join(), 'the deck is shuffled, so the order doesn\'t give the type away');
  // a photo with behaviour counts as biotic evidence; a 1-star photo doesn't
  const s3 = JSON.parse(JSON.stringify(s)); s3.album = { rattlesnake: { stars: 3, region: 7 }, hornedLizard: { stars: 1, region: 7 } };
  const d3 = C.deck(s3);
  ok(C.CLAIMS[1].fits(d3.find(c => c.id === 'photo:rattlesnake')) && !C.CLAIMS[1].fits(d3.find(c => c.id === 'photo:hornedLizard')), 'a 3-star snake photo backs the biotic claim; a 1-star photo doesn\'t');
  // wrong cards get one line of why
  const myth = d.find(c => c.id === 'm-flood'), count = d.find(c => c.kind === 'count'), reading = d.find(c => c.kind === 'reading'), trend = d.find(c => c.kind === 'trend');
  ok(!C.CLAIMS[0].fits(myth) && /disturbance/.test(C.CLAIMS[0].why(myth)), 'a myth never counts, with its why');
  ok(!C.CLAIMS[0].fits(count) && /living thing \(biotic\)/.test(C.CLAIMS[0].why(count)), 'a count for the abiotic claim: why');
  ok(!C.CLAIMS[1].fits(reading) && /non-living \(abiotic\)/.test(C.CLAIMS[1].why(reading)), 'a reading for the biotic claim: why');
  ok(!C.CLAIMS[2].fits(reading) && /single moment/.test(C.CLAIMS[2].why(reading)), 'a reading for the trend claim: why');
  ok(C.CLAIMS[2].fits(d.find(c => c.id === 'trend:cottonYoung')), 'the rising young-cottonwood graph backs the trend claim');
  // present the best case
  const meet = C.present(s, best(s));
  ok(meet.fitting === 3 && meet.points === 15, 'three fitting cards: 3 claims backed, +15');
  ok(meet.evidence === 3 + (s.model.support >= 60 ? 1 : 0), 'evidence = claims backed + 1 for support ≥ 60: ' + meet.evidence + ' (support ' + meet.support + ')');
  ok(meet.ending === C.endingOf(meet.vh, meet.evidence).id && s.ending.id === meet.ending, 'the ending follows the table: ' + meet.ending + ' at Valley Health ' + meet.vh);
  ok(!s.council.ready && s.flags.storyDone, 'after the vote: the story is done and the council closed');
  if (REPORT) console.log('best case', JSON.stringify({ vh: meet.vh, support: meet.support, evidence: meet.evidence, ending: meet.ending }));
  // the epilogue: one card per held region
  const ep = C.epilogue(s);
  ok(ep.length === 7 && ep.every(c => c.text && c.region), '10 years later: a card for each of the 7 regions');
  ok(ep.filter(c => c.good).length >= 6, 'the sweet-spot plan reads good in nearly every region');
}

// ── a weaker case, then the council again 4 seasons later ──
{
  const s = story(5);
  untilReady(s, 30);
  const d = C.deck(s);
  const meet = C.present(s, { abiotic: 'm-recover', biotic: d.find(c => c.kind === 'reading').id, trend: d.find(c => c.kind === 'count').id });
  ok(meet.fitting === 0 && meet.ending !== 'thriving', 'myths and wrong-type cards back nothing: ' + meet.ending);
  ok(C.recallIn(s) === C.RECALL, 'the council can meet again in 4 seasons');
  step(s, 2); ok(!C.check(s) && C.recallIn(s) === 2, 'not before 4 seasons');
  step(s, 2); ok(C.check(s), 'the council can be called again after 4 seasons');
  const again = C.present(s, best(s));
  ok(again.fitting === 3 && s.council.meetings.length === 2, 'the second meeting is kept beside the first');
}

// ── every ending reachable in play ──
{
  const seen = {};
  // thriving / balance: the best case, with support high or with one claim wrong
  for (let seed = 1; seed <= 6; seed++) {
    const s = story(seed); untilReady(s, 30);
    const pick = best(s); if (seed % 2) pick.trend = 'm-cattle';
    seen[C.present(s, pick).ending] = true;
  }
  // after Coulee Bend is solved, let Ghost Pine slide (the worst end of each dial) and the council meets with less behind it
  const SLIDE = { setback: 0, sites: 80, bait: 100, perches: 0, stocking: 40, wire: 0, lineRestore: 0, setAside: 0, leveller: 100,
    guard: 0, wolfRemoval: 100, burnShare: 0, prescribed: 0, boatWash: 0, visitors: 1000, seedlings: 0 };
  let lowVH = 100;
  for (let seed = 1; seed <= 6; seed++) {
    const s = story(seed);
    Object.assign(s.dials, SLIDE);
    if (untilReady(s, 40) < 0) continue;
    lowVH = Math.min(lowVH, C.valleyHealth(s));
    seen[C.present(s, seed % 2 ? best(s) : { abiotic: 'm-water' }).ending] = true;
  }
  ok(seen.thriving && seen.balance, 'Thriving Valley and Hard-won Balance are reached in play');
  ok(seen.second && seen.fragile, 'Second Chance and Fragile Valley are reached in play (Ghost Pine let slide): ' + Object.keys(seen).join(', '));
  // Lost Valley: a first council, then every dial at its worst end for years, and the council called again
  const WORST = Object.assign({}, SLIDE, { flood: 0, flatsGrazing: 40, crossings: 0, burnShare: 100, prescribed: 30 });
  const sl = story(2); untilReady(sl, 30); C.present(sl, { abiotic: 'm-flood' });     // a weak first case (after Thriving there is no recall)
  Object.assign(sl.dials, WORST); step(sl, 40);
  ok(C.check(sl), 'the council can be called again with the valleys run down');
  const lost = C.present(sl, { abiotic: 'm-water' });
  ok(lost.ending === 'lost', 'Lost Valley is reached in play after 10 years at the worst settings: Valley Health ' + lost.vh);
  seen.lost = lost.ending === 'lost';
  ok(Object.keys(seen).length === 5, 'every ending is reachable in play (design §22)');
  if (REPORT) console.log('endings seen', Object.keys(seen).join(', '), '| lowest VH at a first council', lowVH, '| run down', lost.vh);
}

// ── after the story: about one live event a year, never two within 3 seasons ──
{
  const s = story(7); untilReady(s, 30); C.present(s, best(s));
  const rand = M.rng(99); const at = [];
  for (let i = 0; i < 80; i++) { step(s, 1); const e = C.liveEvent(s, rand); if (e) at.push(s.model.step); }
  ok(at.length >= 10 && at.length <= 30, 'about one live event a year over 20 years: ' + at.length);
  ok(at.every((x, i) => i === 0 || x - at[i - 1] >= 3), 'never two within 3 seasons');
  const ids = s.council.live.map(e => e.id);
  ok(['grasshopper', 'invasive', 'storm', 'outbreak'].every(id => ids.includes(id)), 'all four kinds of event happen: ' + [...new Set(ids)].join(', '));
  const s0 = story(7); ok(C.liveEvent(s0, M.rng(1)) === null, 'no live events before the story is done');
}

// ── New Game+ ──
{
  const old = story(9); old.gear = ['fieldKit', 'canoe', 'truck', 'drone']; old.museum = { feather: { season: 2 } }; old.album = { heron: { stars: 3 } };
  old.signs = { 's-lynx': { level: 3 } }; old.rares = { swiftFox: { season: 4 } }; old.ending = { id: 'balance', step: 40 };
  const keep = C.carry(old);
  ok(['gear', 'journal', 'museum', 'album', 'signs', 'rares'].every(k => JSON.stringify(keep[k]) === JSON.stringify(old[k])), 'New Game+ keeps gear, journal, museum, album, signs and rare finds');
  ok(!('model' in keep) && !('dials' in keep) && !('held' in keep), 'and starts the valley, the dials and the regions fresh');
  const fresh = M.newModel(11), m = C.degrade(M.newModel(11));
  ok(C.GONE.every(g => m.reg[g[0]].gone[g[1]]), 'the degraded valley starts with the frogs, burrowing owls and caribou gone');
  ok(m.reg[2].a.swainsons < fresh.reg[2].a.swainsons, 'and lower numbers');
  M.stepSeason(m, Object.assign(startDials(), SWEET), { held: [1], season: 0 });
  M.stepSeason(fresh, Object.assign(startDials(), SWEET), { held: [1], season: 0 });
  ok(m.rh[1] < fresh.rh[1] - 5, 'the wetland starts less healthy: ' + m.rh[1] + ' vs ' + fresh.rh[1]);
  // the frogs can come back by a restoration job once the marsh is healthy
  for (let i = 0; i < 8; i++) M.stepSeason(m, Object.assign(startDials(), SWEET), { held: [1], season: i % 4 });
  ok(M.restorable(m, 1).includes('leopardFrog'), 'the leopard frog restoration job opens once the marsh is healthy (restoration comes early)');
  const rec = C.prestigeFrom(old, { stars: 1, endings: ['thriving'] });
  ok(rec.endings.join() === 'thriving,balance' && rec.stars === 1, 'the prestige record keeps the endings seen across runs');
  ok(C.prestigeFrom(Object.assign({}, old, { prestige: 1 }), rec).finishedPlus, 'finishing a run with a prestige star marks New Game+ finished');
}

console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
