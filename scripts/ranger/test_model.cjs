// Valley Ranger · model tests and bots (design §7, §22 "Bots must show"). Node, no packages.
//   node scripts/ranger/test_model.cjs          all checks
//   node scripts/ranger/test_model.cjs --report also prints the bot runs and dial curves
const load = require('./load.cjs');
const VR = load();
const M = VR.model, W = VR.world, D = VR.data;
const REPORT = process.argv.includes('--report');

let pass = 0, fail = 0;
function ok(c, msg) { if (c) pass++; else { fail++; console.log('FAIL', msg); } }

// The sweet spot of each batch 4 dial (design §7, as tuned), and the dials of each region.
const SWEET = { setback: [100, 140], sites: [30, 45], bait: [0, 15], perches: [12, 20],
  stocking: [14, 20], wire: [40, 48], lineRestore: [8, 12], setAside: [60, 80], leveller: [30, 50] };
const MID = {}; for (const k in SWEET) MID[k] = (SWEET[k][0] + SWEET[k][1]) / 2;
const REGION_DIALS = { 1: ['setback', 'sites'], 2: ['bait', 'perches'], 3: ['stocking', 'wire'], 4: ['lineRestore', 'setAside', 'leveller'] };
// The region whose health a dial is judged by, and the regions held when it is tested. The pond
// leveller is a wetland dial (R1's health) that only matters once the boreal (R4) is held.
const JUDGE = id => id === 'leveller' ? 1 : D.DIALS[id].region;
const HELD_FOR_DIAL = id => id === 'leveller' ? [1, 2, 3, 4] : heldFor(D.DIALS[id].region);
const startDials = () => { const d = {}; for (const id in D.DIALS) d[id] = D.DIALS[id].start; return d; };
const heldFor = n => [1, 2, 3, 4].slice(0, n);

function runRH(n, dials, seasons, seed, held) {
  const m = M.newModel(seed);
  for (let i = 0; i < seasons; i++) M.stepSeason(m, dials, { held: held || heldFor(n), season: i % 4 });
  return m;
}

// ── 1. Interface and shape ──
{
  const m = M.newModel(7);
  ok(!M.STUB, 'model is no longer the stub');
  ok(M.modelled(1) && M.modelled(2) && M.modelled(3) && M.modelled(4) && !M.modelled(5), 'R1–R4 modelled, R5 not yet');
  ok(m.rh[1] > 55 && m.rh[1] < 70, 'R1 starts below its target: ' + m.rh[1]);
  ok(m.rh[2] > 55 && m.rh[2] < 70, 'R2 starts below its target: ' + m.rh[2]);
  ok(m.rh[3] > 50 && m.rh[3] < 72, 'R3 starts below its target: ' + m.rh[3]);
  ok(m.rh[4] > 50 && m.rh[4] < 72, 'R4 starts below its target: ' + m.rh[4]);
  ok(m.reg[1].mt.roadFlood === 0, 'the road is dry before the boreal is held');
  const sum = M.stepSeason(m, startDials(), { held: [1], season: 0 });
  ok(sum.before[1] !== undefined && sum.after[1] !== undefined && sum.biggest, 'stepSeason summary');
  ok(typeof m.meters.waterQuality === 'number' && typeof m.meters.frogs === 'number', 'flat meters for the state art');
  ok(m.history.length === 1 && m.history[0].mt[1] && m.history[0].mt[1].leopardFrog !== undefined, 'history keeps meters');
  ok(M.series(m, 1, 'waterQuality', 4).length === 1, 'series');
  // Same seed, same run.
  const a = runRH(2, startDials(), 20, 11), b = runRH(2, startDials(), 20, 11);
  ok(JSON.stringify(a.rh) === JSON.stringify(b.rh), 'seeded: same seed gives the same run');
  // Unheld regions don't move.
  const c = M.newModel(3), r2 = c.rh[2], gs = c.reg[2].a.groundSquirrel;
  for (let i = 0; i < 8; i++) M.stepSeason(c, startDials(), { held: [1], season: i % 4 });
  ok(c.rh[2] === r2 && c.reg[2].a.groundSquirrel === gs, 'an unheld region stays steady');
  // Every value stays 0–100 under random dials.
  const rnd = M.rng(99);
  let inRange = true;
  for (let s = 0; s < 40; s++) {
    const mm = M.newModel(s);
    for (let i = 0; i < 24; i++) {
      const d = {};
      for (const id in D.DIALS) { const q = D.DIALS[id]; d[id] = q.min + Math.round(rnd() * (q.max - q.min) / q.step) * q.step; }
      M.stepSeason(mm, d, { held: [1, 2, 3, 4], season: i % 4 });
      for (const n of [1, 2, 3, 4]) {
        const rs = mm.reg[n];
        for (const k in rs.a) if (!(rs.a[k] >= 0 && rs.a[k] <= 100)) inRange = false;
        for (const k in rs.mt) if (!(rs.mt[k] >= 0 && rs.mt[k] <= 100)) inRange = false;
        if (!(mm.rh[n] >= 0 && mm.rh[n] <= 100)) inRange = false;
      }
    }
  }
  ok(inRange, 'every abundance, meter and RH stays 0–100 under random dials');
}

// ── 2. Every dial: the middle of the sweet spot beats both ends after 4 seasons (200 seeds) ──
for (const id in SWEET) {
  const q = D.DIALS[id], n = JUDGE(id), held = HELD_FOR_DIAL(id);
  let worse = 0, total = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const base = Object.assign(startDials(), MID);
    const mid = runRH(n, base, 4, seed, held).rh[n];
    for (const end of [q.min, q.max]) {
      if (end >= SWEET[id][0] && end <= SWEET[id][1]) continue;      // an end inside the band (bait 0)
      total++;
      if (runRH(n, Object.assign({}, base, { [id]: end }), 4, seed, held).rh[n] < mid) worse++;
    }
  }
  ok(worse === total, id + ': sweet spot beats both ends in ' + worse + '/' + total);
}

// ── 3. Misconception settings always lower RH (design §7 tests) ──
const MISCON = [
  ['setback', 0, 'People aren\'t part of the ecosystem: camp at the water'],
  ['sites', 80, 'More sites, no effect on the marsh'],
  ['bait', 100, 'Poison only affects the pest (food chains are linear)'],
  ['perches', 0, 'Predators don\'t control prey'],
  ['stocking', 40, 'More grass eaten means more cattle fed (energy isn\'t lost up the pyramid)'],
  ['wire', 0, 'Pronghorn jump fences like deer'],
  ['lineRestore', 0, 'Old cut lines don\'t matter once the trees are gone'],
  ['setAside', 0, 'Caribou can live anywhere there are trees'],
  ['leveller', 100, 'Drain the pond: the beavers\' water isn\'t needed']
];
for (const [id, v, why] of MISCON) {
  const n = JUDGE(id), held = HELD_FOR_DIAL(id);
  let lower = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const base = Object.assign(startDials(), MID);
    for (const s of [4, 8]) {
      if (runRH(n, Object.assign({}, base, { [id]: v }), s, seed, held).rh[n] < runRH(n, base, s, seed, held).rh[n]) lower++;
    }
  }
  ok(lower === 400, 'misconception "' + why + '" (' + id + ' ' + v + ') lowers RH: ' + lower + '/400');
}

// ── 4. The science links show in the numbers ──
{
  const base = Object.assign(startDials(), MID);
  const near = runRH(1, Object.assign({}, base, { setback: 0 }), 8, 1), far = runRH(1, base, 8, 1);
  ok(near.reg[1].mt.waterQuality < far.reg[1].mt.waterQuality - 15, 'R1: campsites at the water lower water quality');
  ok(near.reg[1].a.leopardFrog < far.reg[1].a.leopardFrog - 25, 'R1: and the frogs fall');
  const pois = runRH(2, Object.assign({}, base, { bait: 100 }), 8, 1), clean = runRH(2, base, 8, 1);
  ok(pois.reg[2].a.swainsons < clean.reg[2].a.swainsons - 25, 'R2: poison bait lowers the hawks (secondary poisoning)');
  ok(pois.reg[2].a.badger < clean.reg[2].a.badger - 25, 'R2: and the badgers');
  const noPoles = runRH(2, Object.assign({}, base, { perches: 0 }), 8, 1);
  ok(noPoles.reg[2].a.groundSquirrel > clean.reg[2].a.groundSquirrel + 5, 'R2: no perch poles, more ground squirrels');
  // After the poison stops, squirrels bounce back faster than the predators.
  const m = runRH(2, Object.assign({}, base, { bait: 100 }), 8, 1);
  const gs0 = m.reg[2].a.groundSquirrel, hk0 = m.reg[2].a.swainsons;
  for (let i = 0; i < 2; i++) M.stepSeason(m, base, { held: [1, 2], season: i % 4 });
  ok(m.reg[2].a.groundSquirrel - gs0 > m.reg[2].a.swainsons - hk0, 'R2: after the bait stops, squirrels recover faster than the hawks');
  // Energy pyramid: top consumers sit lower than what they eat at the sweet spot.
  ok(far.reg[1].a.heron <= far.reg[1].a.smallFish + 5, 'R1: the heron is not more plentiful than the fish');
  // Floor: a species below 5 is gone and needs restoring.
  const g = runRH(1, Object.assign({}, base, { setback: 0, sites: 80 }), 16, 1);
  ok(g.reg[1].gone.leopardFrog === true, 'R1: frogs are gone after 4 years at the water\'s edge');
  ok(M.restorable(g, 1).indexOf('leopardFrog') < 0, 'R1: no restoring the frogs while the habitat is still bad');
  for (let i = 0; i < 6; i++) M.stepSeason(g, base, { held: [1], season: i % 4 });
  ok(M.restorable(g, 1).indexOf('leopardFrog') >= 0, 'R1: the restoration job opens once the habitat is healthy');
  ok(M.restore(g, 1, 'leopardFrog') && g.reg[1].a.leopardFrog === 8, 'restore brings 8 back');
  for (let i = 0; i < 8; i++) M.stepSeason(g, base, { held: [1], season: i % 4 });
  ok(g.reg[1].a.leopardFrog > 30 && !g.reg[1].gone.leopardFrog, 'R1: restored frogs grow back: ' + g.reg[1].a.leopardFrog.toFixed(0));

  // R3: the energy pyramid. Overgrazed grass feeds fewer of everything above it.
  const over = runRH(3, Object.assign({}, base, { stocking: 40 }), 8, 1), half = runRH(3, base, 8, 1), none = runRH(3, Object.assign({}, base, { stocking: 0 }), 8, 1);
  ok(over.reg[3].mt.grassHeight < 15 && half.reg[3].mt.grassHeight >= 15 && half.reg[3].mt.grassHeight <= 45, 'R3: 40 head grazes the grass short; take half, leave half keeps it knee high: ' + over.reg[3].mt.grassHeight.toFixed(0) + ' / ' + half.reg[3].mt.grassHeight.toFixed(0) + ' cm');
  ok(over.reg[3].a.pronghorn < half.reg[3].a.pronghorn - 20 && over.reg[3].a.sharptail < half.reg[3].a.sharptail - 15, 'R3: overgrazing drops the pronghorn and grouse');
  ok(none.reg[3].mt.grassHeight > 45 && none.reg[3].a.burrowingOwl < half.reg[3].a.burrowingOwl - 10, 'R3: no cattle at all: tall grass, fewer burrowing owls');
  ok(none.reg[3].town < half.reg[3].town - 10, 'R3: no cattle costs the ranch (town support)');
  const lowWire = runRH(3, Object.assign({}, base, { wire: 0 }), 8, 1), highWire = runRH(3, Object.assign({}, base, { wire: 60 }), 8, 1);
  ok(lowWire.reg[3].a.pronghorn < half.reg[3].a.pronghorn - 20, 'R3: a low bottom wire cuts the pronghorn off from winter range');
  ok(highWire.reg[3].town < half.reg[3].town - 20, 'R3: a wire above 50 cm lets calves through (town support)');
  ok(half.reg[3].a.ferruginous < half.reg[3].a.groundSquirrel + 30 && half.reg[3].a.fescue > 0, 'R3: the hawks are no more plentiful than the pyramid allows');
  // R4: cut lines let wolves into the caribou range; old forest holds the lichen.
  const open = runRH(4, Object.assign({}, base, { lineRestore: 0 }), 8, 1), heal = runRH(4, base, 8, 1), cut = runRH(4, Object.assign({}, base, { setAside: 0 }), 8, 1);
  ok(open.reg[4].a.caribou < heal.reg[4].a.caribou - 10, 'R4: open cut lines lower the caribou: ' + open.reg[4].a.caribou.toFixed(0) + ' vs ' + heal.reg[4].a.caribou.toFixed(0));
  ok(open.reg[4].a.moose > heal.reg[4].a.moose && open.reg[4].a.wolf >= heal.reg[4].a.wolf - 2, 'R4: open lines and young forest feed more moose, and the wolves with them');
  ok(cut.reg[4].a.lichen < heal.reg[4].a.lichen - 25 && cut.reg[4].a.caribou < heal.reg[4].a.caribou - 15, 'R4: no set-aside: the lichen and the caribou fall');
  // The beaver pond: a high pipe floods the road (and the county traps the beavers); a deep pipe
  // drains the pond so the drought dries the marsh; the sweet spot carries the marsh through.
  const H4 = [1, 2, 3, 4];
  const high = runRH(1, Object.assign({}, base, { leveller: 0 }), 8, 1, H4), mid4 = runRH(1, base, 8, 1, H4), deep = runRH(1, Object.assign({}, base, { leveller: 100 }), 8, 1, H4);
  ok(high.reg[1].mt.roadFlood > 30 && mid4.reg[1].mt.roadFlood <= 15, 'pond: a high pipe floods the road, the sweet spot doesn\'t: ' + high.reg[1].mt.roadFlood.toFixed(0) + ' / ' + mid4.reg[1].mt.roadFlood.toFixed(0));
  ok(high.reg[1].a.beaver < mid4.reg[1].a.beaver - 10, 'pond: a flooded road gets the beavers trapped');
  ok(high.reg[1].town < mid4.reg[1].town - 15, 'pond: a flooded road costs town support');
  ok(deep.events.droughtEndWater < 40 && mid4.events.droughtEndWater >= 50, 'pond: through the drought the deep pipe dries the marsh, the sweet spot keeps it (Beaver Whisperer ≥ 50): ' + deep.events.droughtEndWater + ' / ' + mid4.events.droughtEndWater);
  // The drought comes the first summer at least one season after the boreal is held, for two seasons.
  const dm = M.newModel(4); const seen = [];
  for (let i = 0; i < 12; i++) { const sm = M.stepSeason(dm, base, { held: i < 2 ? [1, 2, 3] : H4, season: i % 4 }); if (sm.drought) seen.push(i); }
  ok(JSON.stringify(seen) === '[5,6]', 'drought: summer and fall of the first summer after the boreal (held from season 2): ' + JSON.stringify(seen));
  const dm2 = M.newModel(4); let fc = -1;
  for (let i = 0; i < 8; i++) { const sm = M.stepSeason(dm2, base, { held: H4, season: i % 4 }); if (sm.droughtNext && fc < 0) fc = i; }
  ok(fc === 0 || fc === 4, 'drought: forecast the season before it starts');
}

// ── 5. Bots (design §22) ──
// A story state for the promotion rule; journal: the bot logs one species of its region a season.
function story(seed, bot) {
  const st = { held: [1], model: M.newModel(seed), journal: {}, dials: startDials() };
  const rand = M.rng(seed * 31 + 7);
  const out = { promoted: {}, seasons: 0 };
  const dir = {}, lastRH = {};
  let turn = 0;
  for (let season = 0; season < 60; season++) {        // the story is about 60 seasons (design §5)
    const n = Math.max(...st.held);
    if (n >= 5) break;
    const ids = REGION_DIALS[n];
    if (bot === 'expert') ids.forEach(id => { st.dials[id] = MID[id]; });
    else if (bot === 'experimenter') {
      // Starts every dial in the middle. Then: change one dial a fifth of its range, wait a season
      // for the meters to answer, and judge by Region Health. Better: keep it and go on that way.
      // Worse: put it back and try the other way next time. Then the next dial.
      ids.forEach(id => { if (!(id in dir)) { const q = D.DIALS[id]; st.dials[id] = Math.round((q.min + q.max) / 2 / q.step) * q.step; dir[id] = 1; } });
      const ex = lastRH[n] || (lastRH[n] = { phase: 'change', i: 0 });
      const id = ids[ex.i % ids.length], q = D.DIALS[id];
      if (ex.phase === 'change') {
        ex.before = st.model.rh[n]; ex.old = st.dials[id];
        st.dials[id] = Math.max(q.min, Math.min(q.max, st.dials[id] + dir[id] * Math.round((q.max - q.min) / 5 / q.step) * q.step));
        ex.phase = 'wait';
      } else if (ex.phase === 'wait') ex.phase = 'judge';
      else {
        if (st.model.rh[n] < ex.before) { st.dials[id] = ex.old; dir[id] = -dir[id]; }
        ex.i++; ex.phase = 'change';
      }
    } else if (bot === 'random') {
      ids.forEach(id => { const q = D.DIALS[id]; st.dials[id] = q.min + Math.round(rand() * (q.max - q.min) / q.step) * q.step; });
    }
    const unlogged = M.regionSpecies(n).filter(id => !st.journal[id]);
    if (unlogged.length) st.journal[unlogged[0]] = true;
    M.stepSeason(st.model, st.dials, { held: st.held.slice(), season: season % 4 });
    const p = W.promotion(st);
    if (p && p.ready) { st.held.push(p.next); out.promoted[n] = season + 1; }
    out.seasons = season + 1;
  }
  return out;
}
const runs = { expert: [], experimenter: [], random: [] };
for (let seed = 1; seed <= 200; seed++) for (const b in runs) runs[b].push(story(seed, b));
const avg = (arr, f) => arr.reduce((s, x) => s + f(x), 0) / arr.length;
const done = (arr, n) => arr.filter(r => r.promoted[n]).length;
const r1e = avg(runs.expert, r => r.promoted[1] || 99), r2e = avg(runs.expert, r => (r.promoted[2] || 99) - (r.promoted[1] || 0));
const r1x = avg(runs.experimenter, r => r.promoted[1] || 99), r2x = avg(runs.experimenter, r => (r.promoted[2] || 99) - (r.promoted[1] || 0));
const span = (r, n) => (r.promoted[n] || 99) - (r.promoted[n - 1] || 0);
const r3e = avg(runs.expert, r => span(r, 3)), r4e = avg(runs.expert, r => span(r, 4));
const r3x = avg(runs.experimenter, r => span(r, 3)), r4x = avg(runs.experimenter, r => span(r, 4));
ok(done(runs.expert, 2) === 200, 'expert bot finishes R1 and R2 in every seed');
ok(r1e >= 4 && r1e <= 8, 'expert: R1 in about 4–8 seasons (journal half takes 6): ' + r1e.toFixed(1));
ok(r2e >= 4 && r2e <= 9, 'expert: R2 in about 4–9 seasons: ' + r2e.toFixed(1));
ok(done(runs.experimenter, 2) >= 190, 'experimenter bot finishes R2 in nearly every seed: ' + done(runs.experimenter, 2));
ok(r1x + r2x > r1e + r2e + 2, 'experimenter is slower than expert: ' + (r1x + r2x).toFixed(1) + ' vs ' + (r1e + r2e).toFixed(1));
// The design says "never". A random run that happens to draw low bait 4+ seasons running has, in
// effect, done the right thing, so up to 1% of seeds may finish within the 60-season story.
ok(done(runs.random, 2) <= 2, 'random bot almost never finishes R2 (≤ 1%): ' + done(runs.random, 2) + '/200');
ok(done(runs.expert, 4) === 200, 'expert bot finishes R3 and R4 in every seed');
ok(r3e >= 4 && r3e <= 9, 'expert: R3 in about 4–9 seasons: ' + r3e.toFixed(1));
ok(r4e >= 4 && r4e <= 10, 'expert: R4 in about 4–10 seasons (through the drought): ' + r4e.toFixed(1));
ok(done(runs.experimenter, 4) >= 180, 'experimenter bot finishes R4 in most seeds: ' + done(runs.experimenter, 4));
ok(r3x + r4x > r3e + r4e + 2, 'experimenter is slower than expert on R3–R4: ' + (r3x + r4x).toFixed(1) + ' vs ' + (r3e + r4e).toFixed(1));
ok(done(runs.random, 3) <= 2, 'random bot almost never finishes R3 (≤ 1%): ' + done(runs.random, 3));
if (REPORT) {
  console.log('expert R1', r1e.toFixed(1), 'R2', r2e.toFixed(1), '| experimenter R1', r1x.toFixed(1), 'R2', r2x.toFixed(1),
    '| random R1 done', done(runs.random, 1), 'R2 done', done(runs.random, 2));
  console.log('expert R3', r3e.toFixed(1), 'R4', r4e.toFixed(1), '| experimenter R3', r3x.toFixed(1), 'R4', r4x.toFixed(1),
    '| experimenter R4 done', done(runs.experimenter, 4), '| expert R1–R4 ≈', ((r1e + r2e + r3e + r4e) * 5).toFixed(0), 'min');
  // Real-clock estimate (design §22): seasons × 5 min.
  console.log('expert R1+R2 at the real clock ≈', ((r1e + r2e) * 5).toFixed(0), 'min');
}

// ── 6. Promotion rule details ──
{
  const st = { held: [1], model: M.newModel(5), journal: {}, dials: Object.assign(startDials(), MID) };
  for (let i = 0; i < 8; i++) M.stepSeason(st.model, st.dials, { held: [1], season: i % 4 });
  let p = W.promotion(st);
  ok(p.solved && p.streak >= 3 && !p.ready, 'no promotion without the journal survey');
  M.regionSpecies(1).slice(0, 6).forEach(id => { st.journal[id] = true; });
  p = W.promotion(st);
  ok(p.ready && p.next === 2, 'promotion once half the species are logged');
  st.model.support = 35;
  st.model.reg[1].streak = 3;
  p = W.promotion(st);
  ok(p.need === 4 && !p.ready, 'low support needs a 4-season streak');
}

console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
