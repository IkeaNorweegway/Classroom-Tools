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
  stocking: [14, 20], wire: [40, 48], lineRestore: [8, 12], setAside: [60, 80], leveller: [30, 50],
  guard: [50, 70], wolfRemoval: [0, 10], burnShare: [60, 80], prescribed: [10, 20], boatWash: [70, 90],
  visitors: [250, 400], seedlings: [600, 1200], flood: [60, 85], flatsGrazing: [8, 14], crossings: [4, 6] };
const MID = {}; for (const k in SWEET) MID[k] = (SWEET[k][0] + SWEET[k][1]) / 2;
const REGION_DIALS = { 1: ['setback', 'sites'], 2: ['bait', 'perches'], 3: ['stocking', 'wire'], 4: ['lineRestore', 'setAside', 'leveller'],
  5: ['guard', 'wolfRemoval', 'burnShare', 'prescribed', 'boatWash'], 6: ['visitors', 'seedlings'], 7: ['flood', 'flatsGrazing', 'crossings'] };
// The region whose health a dial is judged by, and the regions held when it is tested. The pond
// leveller is a wetland dial (R1's health) that only matters once the boreal (R4) is held.
// Boat wash is the same: a wetland dial that matters once the foothills (R5) are held.
const JUDGE = id => id === 'leveller' || id === 'boatWash' ? 1 : D.DIALS[id].region;
const HELD_FOR_DIAL = id => id === 'leveller' ? [1, 2, 3, 4] : id === 'boatWash' ? [1, 2, 3, 4, 5] : heldFor(D.DIALS[id].region);
const startDials = () => { const d = {}; for (const id in D.DIALS) d[id] = D.DIALS[id].start; return d; };
const heldFor = n => [1, 2, 3, 4, 5, 6, 7].slice(0, n);

function runRH(n, dials, seasons, seed, held) {
  const m = M.newModel(seed);
  for (let i = 0; i < seasons; i++) M.stepSeason(m, dials, { held: held || heldFor(n), season: i % 4 });
  return m;
}

// ── 1. Interface and shape ──
{
  const m = M.newModel(7);
  ok(!M.STUB, 'model is no longer the stub');
  ok([1, 2, 3, 4, 5, 6, 7].every(n => M.modelled(n)), 'R1–R7 modelled (Coulee Bend in batch 7)');
  ok(m.rh[1] > 55 && m.rh[1] < 70, 'R1 starts below its target: ' + m.rh[1]);
  ok(m.rh[2] > 55 && m.rh[2] < 70, 'R2 starts below its target: ' + m.rh[2]);
  ok(m.rh[3] > 50 && m.rh[3] < 72, 'R3 starts below its target: ' + m.rh[3]);
  ok(m.rh[4] > 50 && m.rh[4] < 72, 'R4 starts below its target: ' + m.rh[4]);
  ok(m.rh[5] > 50 && m.rh[5] < 74, 'R5 starts below its target: ' + m.rh[5]);
  ok(m.rh[6] > 45 && m.rh[6] < 75, 'R6 starts below its target: ' + m.rh[6]);
  ok(m.rh[7] > 45 && m.rh[7] < 75, 'R7 starts below its target: ' + m.rh[7]);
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
      M.stepSeason(mm, d, { held: [1, 2, 3, 4, 5, 6, 7], season: i % 4 });
      for (const n of [1, 2, 3, 4, 5, 6, 7]) {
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
  ['leveller', 100, 'Drain the pond: the beavers\' water isn\'t needed'],
  ['wolfRemoval', 100, 'Removing the predator helps the ecosystem'],
  ['burnShare', 0, 'Fire destroys an ecosystem: put every fire out'],
  ['prescribed', 0, 'Fire only destroys: never burn on purpose'],
  ['boatWash', 0, 'Nature always recovers: the invader will sort itself out'],
  ['visitors', 1000, 'People aren\'t part of the ecosystem: no limit on hikers'],
  ['seedlings', 0, 'Nature always recovers: the pines will come back on their own'],
  ['flood', 0, 'Floods only destroy: hold the whole flood back behind the dam'],
  ['flatsGrazing', 40, 'More grass eaten means more cattle fed (and nothing else changes)'],
  ['crossings', 0, 'A few snakes on the road don\'t matter to the ecosystem']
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

// ── 4b. R5–R6 and the loosestrife (batch 6) ──
{
  const base = Object.assign(startDials(), MID);
  const H5 = [1, 2, 3, 4, 5], H6 = [1, 2, 3, 4, 5, 6];
  // The cascade: removing the wolves takes the fear away; elk browse the creek willow, the creek warms, trout fall.
  const keep = runRH(5, base, 12, 1, H5), cull = runRH(5, Object.assign({}, base, { wolfRemoval: 100 }), 12, 1, H5);
  ok(cull.reg[5].a.wolf < keep.reg[5].a.wolf - 30, 'R5: wolf removal lowers the wolves: ' + cull.reg[5].a.wolf.toFixed(0) + ' vs ' + keep.reg[5].a.wolf.toFixed(0));
  ok(cull.reg[5].a.willow < keep.reg[5].a.willow - 10, 'R5: with no wolves to fear, elk browse the creek willow down: ' + cull.reg[5].a.willow.toFixed(0) + ' vs ' + keep.reg[5].a.willow.toFixed(0));
  ok(cull.reg[5].mt.creekTemp > keep.reg[5].mt.creekTemp + 5 && cull.reg[5].a.bullTrout < keep.reg[5].a.bullTrout - 20, 'R5: the creek warms and the bull trout fall');
  // Guard dogs keep the calves safe with the wolves still there.
  const noDogs = runRH(5, Object.assign({}, base, { guard: 0 }), 8, 1, H5);
  ok(noDogs.reg[5].mt.calves > 40 && keep.reg[5].mt.calves < 10 && keep.reg[5].a.wolf > 50, 'R5: guard dogs save the calves without removing the wolves: ' + noDogs.reg[5].mt.calves.toFixed(0) + ' vs ' + keep.reg[5].mt.calves.toFixed(0));
  ok(noDogs.reg[5].town < keep.reg[5].town - 15, 'R5: lost calves cost Dale\'s support');
  // The lightning fire: the first summer after the foothills are held.
  const fm = M.newModel(2); const fires = [];
  for (let i = 0; i < 8; i++) { const sm = M.stepSeason(fm, base, { held: i < 2 ? [1, 2, 3, 4] : H5, season: i % 4 }); if (sm.fire) fires.push(i + ':' + sm.fire); }
  ok(JSON.stringify(fires) === '["5:lightning"]', 'fire: the lightning fire comes the first summer after the foothills are held (from season 2): ' + JSON.stringify(fires));
  const fm2 = M.newModel(2); let fc = null;
  for (let i = 0; i < 2; i++) { const sm = M.stepSeason(fm2, base, { held: H5, season: i % 4 }); if (i === 0) fc = sm.fireNext; }
  ok(fc === 'lightning', 'fire: forecast the season before');
  // Succession on the burn: fresh, fireweed, young aspen, mosaic.
  const sm = M.newModel(3); const stages = [];
  for (let i = 0; i < 16; i++) { M.stepSeason(sm, base, { held: H5, season: i % 4 }); stages.push(sm.reg[5].mt.burnStage); }
  ok(stages[1] === 1 && stages.indexOf(2) > 1 && stages.indexOf(3) > stages.indexOf(2) && stages.indexOf(4) > stages.indexOf(3), 'fire: succession goes 1 → 2 → 3 → 4: ' + stages.join(''));
  const fw = sm.history.map(h => h.mt[5].fireweed);
  ok(Math.max(...fw.slice(2, 8)) > fw[0] + 20, 'fire: fireweed comes up on the burn');
  // Put every fire out: no fireweed, the fuel builds, and a big fire comes later and reaches town.
  const out = M.newModel(1); const outFires = [];
  for (let i = 0; i < 24; i++) { const r = M.stepSeason(out, Object.assign({}, base, { burnShare: 0, prescribed: 0 }), { held: H5, season: i % 4 }); if (r.fire) outFires.push(r.fire); }
  ok(outFires[0] === 'lightning' && outFires.indexOf('big') > 0, 'fire: putting every fire out (and no prescribed burns) builds fuel to a big fire: ' + outFires.join(','));
  const okFires = []; const kept = M.newModel(1);
  for (let i = 0; i < 24; i++) { const r = M.stepSeason(kept, base, { held: H5, season: i % 4 }); if (r.fire) okFires.push(r.fire); }
  ok(okFires.length === 1, 'fire: the sweet spot (burn left, prescribed burns) never builds to a big fire');
  const town100 = runRH(5, Object.assign({}, base, { burnShare: 100 }), 3, 1, H5), town70 = runRH(5, base, 3, 1, H5);
  ok(town100.reg[5].mt.townEdge > 40 && town70.reg[5].mt.townEdge === 0, 'fire: letting all of it burn reaches the town edge; 70% doesn\'t');
  ok(town100.reg[5].town < town70.reg[5].town - 20, 'fire: the town edge costs support hard');
  // Loosestrife: arrives with the foothills; the boat wash holds it, healthy cattails resist, beetles cut it back.
  const none = runRH(1, base, 12, 1, [1, 2, 3, 4]);
  ok(none.reg[1].mt.loosestrife === 0, 'loosestrife: none before the foothills are held');
  const noWash = runRH(1, Object.assign({}, base, { boatWash: 0 }), 12, 1, H5), wash = runRH(1, base, 12, 1, H5);
  ok(noWash.reg[1].mt.loosestrife > 50 && wash.reg[1].mt.loosestrife < 20, 'loosestrife: no wash spreads it past 50% in 3 years; 80% wash holds it under 20: ' + noWash.reg[1].mt.loosestrife.toFixed(0) + ' / ' + wash.reg[1].mt.loosestrife.toFixed(0));
  ok(noWash.reg[1].a.cattail < wash.reg[1].a.cattail - 20, 'loosestrife: it crowds out the cattails');
  const bm = runRH(1, Object.assign({}, base, { boatWash: 0 }), 8, 1, H5); const before = bm.reg[1].mt.loosestrife;
  const bm2 = runRH(1, Object.assign({}, base, { boatWash: 0 }), 8, 1, H5); M.releaseBeetles(bm2);
  for (let i = 8; i < 12; i++) { M.stepSeason(bm, base, { held: H5, season: i % 4 }); M.stepSeason(bm2, base, { held: H5, season: i % 4 }); }
  ok(bm2.reg[1].mt.loosestrife < bm.reg[1].mt.loosestrife - 10 && bm2.reg[1].mt.loosestrife < before, 'loosestrife: leaf beetles and the wash cut an established stand back: ' + bm2.reg[1].mt.loosestrife.toFixed(0) + ' vs ' + bm.reg[1].mt.loosestrife.toFixed(0));
  // R6: rust kills the pines unless resistant seedlings go in; the nutcrackers follow the pines (mutualism).
  const plant = runRH(6, base, 12, 1, H6), noPlant = runRH(6, Object.assign({}, base, { seedlings: 0 }), 12, 1, H6);
  ok(noPlant.reg[6].mt.rust > 60 && plant.reg[6].mt.rust < 40, 'R6: without resistant seedlings the rust stays; with them it falls: ' + noPlant.reg[6].mt.rust.toFixed(0) + ' / ' + plant.reg[6].mt.rust.toFixed(0));
  ok(noPlant.reg[6].a.whitebark < plant.reg[6].a.whitebark - 15 && noPlant.reg[6].a.nutcracker < plant.reg[6].a.nutcracker - 15, 'R6: fewer pines, fewer nutcrackers (mutualism)');
  const nm = runRH(6, base, 8, 1, H6); nm.reg[6].a.nutcracker = 2; nm.reg[6].gone.nutcracker = true;
  const wm = runRH(6, base, 8, 1, H6);
  for (let i = 8; i < 16; i++) { M.stepSeason(nm, base, { held: H6, season: i % 4 }); M.stepSeason(wm, base, { held: H6, season: i % 4 }); }
  ok(nm.reg[6].a.whitebark < wm.reg[6].a.whitebark - 10, 'R6: with the nutcrackers gone, fewer new pines (no one caches the seeds)');
  const crowd = runRH(6, Object.assign({}, base, { visitors: 1000 }), 8, 1, H6), none6 = runRH(6, Object.assign({}, base, { visitors: 0 }), 8, 1, H6);
  ok(crowd.reg[6].mt.trampled > 80 && crowd.reg[6].a.grizzly < plant.reg[6].a.grizzly - 20, 'R6: 1000 visitors a day trample the meadow and push the grizzlies off');
  ok(none6.reg[6].town < plant.reg[6].town - 20, 'R6: closing the trail costs the town its tourism');
  // Old saves: a model from before batch 6 gets the new meters and regions.
  const old = M.newModel(5); delete old.reg[5]; delete old.reg[6]; delete old.reg[1].mt.beetles; delete old.reg[1].mt.washLine;
  M.stepSeason(old, base, { held: H6, season: 0 });
  ok(old.reg[5] && old.reg[6] && old.reg[1].mt.beetles === 0 && !isNaN(old.rh[5]) && !isNaN(old.rh[1]), 'an older save gets the batch 6 regions and meters');
}

// ── 4c. R7 Coulee Bend (batch 7) ──
{
  const base = Object.assign(startDials(), MID);
  const H7 = [1, 2, 3, 4, 5, 6, 7];
  const flood = runRH(7, base, 12, 1, H7), dry = runRH(7, Object.assign({}, base, { flood: 0 }), 12, 1, H7);
  ok(flood.reg[7].mt.cottonYoung > 40 && dry.reg[7].mt.cottonYoung < 8, 'R7: a spring flood brings young cottonwoods; none without it: ' + flood.reg[7].mt.cottonYoung.toFixed(0) + ' / ' + dry.reg[7].mt.cottonYoung.toFixed(0));
  ok(dry.reg[7].mt.oldStand < flood.reg[7].mt.oldStand - 4, 'R7: with no young trees, the old stand thins');
  const huge = runRH(7, Object.assign({}, base, { flood: 100 }), 12, 1, H7);
  ok(huge.reg[7].town < flood.reg[7].town - 10, 'R7: a full flood floods the riverside road (town support): ' + huge.reg[7].town.toFixed(0) + ' vs ' + flood.reg[7].town.toFixed(0));
  ok(huge.reg[7].mt.cottonYoung < flood.reg[7].mt.cottonYoung, 'R7: a flood too big scours the seedlings away');
  const heavy = runRH(7, Object.assign({}, base, { flatsGrazing: 40 }), 12, 1, H7), none = runRH(7, Object.assign({}, base, { flatsGrazing: 0 }), 12, 1, H7);
  ok(heavy.reg[7].mt.cottonYoung < flood.reg[7].mt.cottonYoung - 20, 'R7: heavy grazing tramples the cottonwood seedlings: ' + heavy.reg[7].mt.cottonYoung.toFixed(0));
  ok(heavy.reg[7].a.hornedLizard < flood.reg[7].a.hornedLizard - 20 && none.reg[7].a.hornedLizard < flood.reg[7].a.hornedLizard - 20, 'R7: the lizard needs open ground, but not heavy trampling');
  ok(none.reg[7].town < flood.reg[7].town - 10, 'R7: no cattle costs the ranch');
  const noCulv = runRH(7, Object.assign({}, base, { crossings: 0 }), 12, 1, H7);
  ok(noCulv.reg[7].a.rattlesnake < flood.reg[7].a.rattlesnake - 20, 'R7: with no crossings, rattlesnakes die on the road: ' + noCulv.reg[7].a.rattlesnake.toFixed(0) + ' vs ' + flood.reg[7].a.rattlesnake.toFixed(0));
  // The flood year comes 1–2 years after Coulee Bend is held, then every third year.
  const wm = M.newModel(4); let wet = [];
  for (let i = 0; i < 28; i++) { const sm = M.stepSeason(wm, base, { held: H7, season: i % 4 }); if (sm.wetYear) wet.push(i); }
  ok(wet.length >= 2 && wet.every(i => i % 4 === 0) && wet[1] - wet[0] === 12 && wet[0] >= 4 && wet[0] <= 8, 'R7: flood years in spring, every third year: ' + wet.join(','));
}

// ── 5. Bots (design §22) ──
// A story state for the promotion rule; journal: the bot logs one species of its region a season.
function story(seed, bot) {
  const st = { held: [1], model: M.newModel(seed), journal: {}, dials: startDials() };
  const rand = M.rng(seed * 31 + 7);
  const out = { promoted: {}, seasons: 0 };
  const dir = {}, lastRH = {};
  let turn = 0;
  // The story is about 60 seasons (design §5). The random bot gets those 60; the others get 200 so
  // the R5–R6 times can be measured (the experimenter tries one of R5's five dials every 3 seasons).
  const cap = bot === 'random' ? 60 : 200;
  for (let season = 0; season < cap; season++) {
    const n = Math.max(...st.held);
    if (n >= 7 && M.problem(st.model, 7).solved) { out.promoted[7] = out.seasons; break; }   // the story ends when Coulee Bend's problem is solved (then the council)
    const ids = REGION_DIALS[n];
    if (bot === 'expert') ids.forEach(id => { st.dials[id] = MID[id]; });
    else if (bot === 'experimenter') {
      // Starts every dial in the middle. Then: change one dial a fifth of its range, wait a season
      // for the meters to answer, and judge by Region Health. Better: keep it and go on that way.
      // Worse: put it back, let that settle a season (batch 6: so the undo isn't credited to the next
      // try), and try the other way next time. Then the next dial.
      ids.forEach(id => { if (!(id in dir)) { const q = D.DIALS[id]; st.dials[id] = Math.round((q.min + q.max) / 2 / q.step) * q.step; dir[id] = 1; } });
      const ex = lastRH[n] || (lastRH[n] = { phase: 'change', i: 0 });
      const id = ids[ex.i % ids.length], q = D.DIALS[id];
      // each dial is judged by the health of the region it acts on (the wash and leveller: the wetland)
      if (ex.phase === 'change') {
        ex.before = st.model.rh[JUDGE(id)]; ex.old = st.dials[id];
        st.dials[id] = Math.max(q.min, Math.min(q.max, st.dials[id] + dir[id] * Math.round((q.max - q.min) / 5 / q.step) * q.step));
        ex.phase = 'wait';
      } else if (ex.phase === 'wait') ex.phase = 'judge';
      else if (ex.phase === 'settle') ex.phase = 'change';     // after putting a dial back, let it settle a season
      else {
        const back = st.model.rh[JUDGE(ids[ex.i % ids.length])] < ex.before;
        if (back) { st.dials[id] = ex.old; dir[id] = -dir[id]; }
        ex.i++; ex.phase = back ? 'settle' : 'change';
      }
    } else if (bot === 'random') {
      ids.forEach(id => { const q = D.DIALS[id]; st.dials[id] = q.min + Math.round(rand() * (q.max - q.min) / q.step) * q.step; });
    }
    // field jobs the board offers: the leaf-beetle release once loosestrife passes 30% (alert, batch 6)
    if (bot !== 'random' && st.held.indexOf(5) >= 0 && st.model.reg[1].mt.loosestrife > 30 && !st.model.reg[1].mt.beetles) M.releaseBeetles(st.model);
    const unlogged = M.regionSpecies(n).filter(id => !st.journal[id]);
    if (unlogged.length) st.journal[unlogged[0]] = true;
    M.stepSeason(st.model, st.dials, { held: st.held.slice(), season: season % 4 });
    if (process.env.TRACE && +process.env.TRACE === seed && bot === 'experimenter' && n === 5 && season % 4 === 3) {
      const r5 = st.model.reg[5];
      console.log(season, ids.map(i => i + '=' + st.dials[i]).join(' '), 'rh', st.model.rh[5], 'solvedRun', r5.solvedRun, 'streak', r5.streak,
        'calves', r5.mt.calves.toFixed(0), 'wolf', r5.a.wolf.toFixed(0), 'willow', r5.a.willow.toFixed(0), 'burn', r5.mt.burnArea.toFixed(0),
        'edge', r5.mt.townEdge.toFixed(0), 'fuel', r5.mt.fuel.toFixed(0), 'loose', st.model.reg[1].mt.loosestrife.toFixed(0), 'journal', JSON.stringify(W.journalCount(st, 5)));
    }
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
const r5e = avg(runs.expert, r => span(r, 5)), r6e = avg(runs.expert, r => span(r, 6));
const r5x = avg(runs.experimenter, r => span(r, 5)), r6x = avg(runs.experimenter, r => span(r, 6));
const r7e = avg(runs.expert, r => span(r, 7)), r7x = avg(runs.experimenter, r => span(r, 7));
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
ok(done(runs.expert, 7) === 200, 'expert bot finishes the story (R7 solved) in every seed');
ok(r5e >= 4 && r5e <= 10, 'expert: R5 in about 4–10 seasons (through the fire): ' + r5e.toFixed(1));
ok(r6e >= 4 && r6e <= 12, 'expert: R6 in about 4–12 seasons (the pines take time): ' + r6e.toFixed(1));
ok(r7e >= 5 && r7e <= 14, 'expert: Coulee Bend solved in about 5–14 seasons (the cottonwoods take time): ' + r7e.toFixed(1));
ok(done(runs.experimenter, 7) >= 150, 'experimenter bot solves Coulee Bend in most seeds: ' + done(runs.experimenter, 7));
const storyE = avg(runs.expert, r => r.promoted[7] || 200);
ok(storyE >= 30 && storyE <= 60, 'expert story in about 30–60 seasons (design: about 45): ' + storyE.toFixed(1));
ok(done(runs.experimenter, 6) >= 160, 'experimenter bot gets through R6 in most seeds: ' + done(runs.experimenter, 6));
ok(r5x + r6x > r5e + r6e + 2, 'experimenter is slower than expert on R5–R6: ' + (r5x + r6x).toFixed(1) + ' vs ' + (r5e + r6e).toFixed(1));
if (REPORT) {
  console.log('exp done R5', done(runs.experimenter, 5), 'R5 spans', runs.experimenter.filter(r => r.promoted[5]).map(r => span(r, 5)).slice(0, 30).join(','), '| done R6', done(runs.experimenter, 6));
  console.log('expert R1', r1e.toFixed(1), 'R2', r2e.toFixed(1), '| experimenter R1', r1x.toFixed(1), 'R2', r2x.toFixed(1),
    '| random R1 done', done(runs.random, 1), 'R2 done', done(runs.random, 2));
  console.log('expert R3', r3e.toFixed(1), 'R4', r4e.toFixed(1), '| experimenter R3', r3x.toFixed(1), 'R4', r4x.toFixed(1),
    '| experimenter R4 done', done(runs.experimenter, 4), '| expert R1–R4 ≈', ((r1e + r2e + r3e + r4e) * 5).toFixed(0), 'min');
  console.log('expert R5', r5e.toFixed(1), 'R6', r6e.toFixed(1), '| experimenter R5', r5x.toFixed(1), 'R6', r6x.toFixed(1),
    '| experimenter R6 done', done(runs.experimenter, 6), '| expert R1–R6 ≈', ((r1e + r2e + r3e + r4e + r5e + r6e) * 5).toFixed(0), 'min',
    '| expert R7', r7e.toFixed(1), 'experimenter R7', r7x.toFixed(1), 'done', done(runs.experimenter, 7), '| expert story seasons', storyE.toFixed(1),
    '| experimenter story', avg(runs.experimenter, r => r.promoted[7] || 200).toFixed(1));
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
