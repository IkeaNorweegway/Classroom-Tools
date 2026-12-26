// Valley Ranger · world tests (Node, no DOM): node scripts/ranger/test_world.cjs
// Checks the batch 2 rules: territory and peek, travel (the ≤ 10 s crossing check), the clock,
// the job board (never empty, spots in place), content tables, and the model stub's interface.
const load = require('./load.cjs');
const VR = load();
const { data: D, world: W, model: M, signs: SG, species: SP } = VR;
let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log('FAIL ' + msg); } };

function state(held, gear) {
  const s = { held, gear: gear || ['fieldKit', 'canoe'], found: {}, clock: W.newClock(), jobs: [], jobSeq: 0, lastReq: [], rares: {}, journal: {}, art: {}, flags: {} };
  return s;
}
const gearFor = n => ['fieldKit', 'canoe'].concat(D.GEAR.filter(g => g.region && g.region <= n).map(g => g.id));

// ── content tables ──
ok(D.REGIONS.length === 7, '7 regions');
D.REGIONS.forEach((r, i) => {
  ok(r.n === i + 1, 'region numbers in order: ' + r.id);
  ok(r.x1 > r.x0 && r.x1 <= D.STRIPS[r.strip].screens, 'region inside its strip: ' + r.id);
  r.problem.dials.forEach(d => ok(D.DIALS[d], 'problem dial exists: ' + d));
});
// Ghost Pine regions tile the strip with no gap; each new region borders one already held (design §3).
const ghost = D.REGIONS.filter(r => r.strip === 'ghost').sort((a, b) => a.x0 - b.x0);
for (let i = 1; i < ghost.length; i++) ok(ghost[i].x0 === ghost[i - 1].x1, 'no gap between ' + ghost[i - 1].id + ' and ' + ghost[i].id);
ok(ghost[0].x0 === 0 && ghost[ghost.length - 1].x1 === 20, 'Ghost Pine covers 0–20');
for (let n = 2; n <= 6; n++) {
  const r = W.region(n);
  const borders = D.REGIONS.slice(0, n - 1).some(q => q.strip === r.strip && (q.x1 === r.x0 || q.x0 === r.x1));
  ok(borders, 'R' + n + ' borders a region already held');
}
Object.keys(D.DIALS).forEach(id => { const d = D.DIALS[id]; ok(d.start >= d.min && d.start <= d.max && (d.max - d.min) % d.step === 0, 'dial range: ' + id); });
ok(D.RARES.length === 16, '16 rare finds');
D.RARES.forEach(r => ok(r.rumour && !r.rumour.toLowerCase().includes(r.name.toLowerCase().split(' ')[0].toLowerCase()) || r.id === 'cottonSeedlings', 'rumour does not give away the name: ' + r.id));
ok(D.GEAR.length === 14, '14 pieces of gear (design §16 Fully Kitted)');
ok(D.LANDMARKS.filter(l => l.kind === 'station' && l.strip === 'ghost').length === 1, 'one station in Ghost Pine');
ok(D.LANDMARKS.filter(l => l.kind === 'station' && l.strip === 'coulee').length === 1, 'one ranger office in Coulee Bend (batch 7)');
const station = D.LANDMARKS.find(l => l.kind === 'station' && l.strip === 'ghost');
ok(W.regionAt('ghost', station.x).n === 1, 'the station is inside R1, so a new ranger can reach it');
D.LANDMARKS.forEach(l => { ok(l.pop && l.pop.length < 120, 'landmark pop-up is short: ' + l.name); if (l.use === 'canoe') ok(W.waterAt(l.strip, l.x), 'dock on water: ' + l.name); });

// Requests: spots inside the region; canoe spots on water; land spots reachable on foot
D.REQUESTS.forEach(q => {
  const r = W.region(q.region);
  ok(q.count <= q.spots.length, 'request count ≤ spots: ' + q.id);
  q.spots.forEach(x => {
    ok(x >= r.x0 && x <= r.x1, 'spot inside its region: ' + q.id + ' @' + x);
    if (q.mode === 'canoe') ok(W.waterAt(r.strip, x), 'canoe spot on water: ' + q.id + ' @' + x);
  });
  ok(!q.phase || q.phase.every(p => p >= 0 && p < 4), 'request phases valid: ' + q.id);
});
ok(D.REQUESTS.filter(q => q.region === 1).length >= 8, 'R1 pool has 8–12 request types (design §9)');

// ── territory ──
let s = state([1]);
ok(JSON.stringify(W.heldSpan(s, 'ghost')) === '[10,13]', 'R1 span 10–13');
ok(JSON.stringify(W.walkRange(s, 'ghost')) === '[9,14]', 'peek one screen each side');
ok(W.isPeek(s, 'ghost', 9.5) && !W.isPeek(s, 'ghost', 11), 'peek detection');
ok(W.walkRange(s, 'coulee') === null, 'Coulee Bend closed until R7');

// ── travel (teacher request 2026-12-15): slow at the start, faster ways unlock with each region ──
// The ladder: walk < canoe < horse; truck < floatplane < helicopter. Crossing all held regions by the
// fastest mode (every stop found) stays ≤ 12 s, and the wetland (10–13) never gets slower as gear comes.
ok(D.MODES.foot.speed < D.MODES.canoe.speed && D.MODES.canoe.speed < D.MODES.horse.speed, 'walk < canoe < horse');
ok(D.MODES.truck.speed < D.MODES.floatplane.speed && D.MODES.floatplane.speed < D.MODES.helicopter.speed, 'truck < floatplane < helicopter');
ok(W.driveSec(2, 12, null) > W.driveSec(2, 12, 'plane') && W.driveSec(2, 12, 'plane') > W.driveSec(2, 12, 'heli'), 'a long trip: truck slower than plane slower than helicopter');
ok(W.driveSec(10, 11, null) === D.MODES.truck.min, 'a short drive takes the minimum');
{
  let last = Infinity;
  for (let n = 1; n <= 6; n++) {
    const held = []; for (let i = 1; i <= n; i++) held.push(i);
    const st = state(held, gearFor(n));
    [0, 1, 2, 3].forEach(season => {
      st.clock.season = season;
      const t = W.crossTime(st, 'ghost');
      ok(t <= 12, 'cross R1–R' + n + ' in ' + ['spring', 'summer', 'fall', 'winter'][season] + ': ' + t.toFixed(1) + ' s ≤ 12');
    });
    st.clock.season = 0;
    const w = W.travelPlan(st, 'ghost', 10, 13, { allStops: true }).seconds;
    ok(w <= last + 1e-9, 'the wetland crossing is no slower with R' + n + ' gear: ' + w.toFixed(1) + ' s');
    last = w;
  }
}
{ const st = state([7], gearFor(7)); st.held = [1, 2, 3, 4, 5, 6, 7]; ok(W.crossTime(st, 'coulee') <= 12, 'cross Coulee Bend ≤ 12 s: ' + W.crossTime(st, 'coulee').toFixed(1)); }

// Plans: legs join up, start at from, end at to; canoe legs stay on one stretch of water
function checkPlan(st, a, b, opts, label) {
  const p = W.travelPlan(st, 'ghost', a, b, opts);
  if (!p) { ok(!!(opts && opts.wantCanoe), 'a plan exists: ' + label); return; }
  ok(Math.abs(p.legs[0].from - a) < 1e-9 || p.legs[0].mode === 'truck', 'plan starts at from: ' + label);
  ok(Math.abs(p.legs[p.legs.length - 1].to - b) < 1e-9, 'plan ends at to: ' + label);
  for (let i = 1; i < p.legs.length; i++) ok(Math.abs(p.legs[i].from - p.legs[i - 1].to) < 1e-9, 'legs join: ' + label);
  p.legs.filter(l => l.mode === 'canoe').forEach(l => ok(W.waterAt('ghost', l.from) && W.waterAt('ghost', l.from) === W.waterAt('ghost', l.to), 'canoe leg on one stretch: ' + label));
  const foot = Math.abs(b - a);
  ok(p.seconds <= foot + 1e-9, 'fastest plan never slower than walking: ' + label);
}
const rnd = M.rng(42);
for (let i = 0; i < 400; i++) {
  const n = 1 + Math.floor(rnd() * 6); const held = []; for (let k = 1; k <= n; k++) held.push(k);
  const st = state(held, gearFor(n)); st.clock.season = Math.floor(rnd() * 4);
  D.LANDMARKS.forEach(l => { if (rnd() < 0.6) st.found[W.lmId(l)] = true; });
  const r = W.walkRange(st, 'ghost');
  const a = r[0] + rnd() * (r[1] - r[0]), b = r[0] + rnd() * (r[1] - r[0]);
  if (Math.abs(a - b) < 0.01) continue;        // already there: no legs to plan
  checkPlan(st, a, b, {}, 'random #' + i);
}
// winter: no canoe plans
{ const st = state([1]); st.clock.season = 3; const p = W.travelPlan(st, 'ghost', 12.8, 10.1, {}); ok(p.mode === 'foot', 'no canoe in winter'); }
// a canoe-only job can be planned in spring, not in winter
{ const st = state([1]); ok(W.travelPlan(st, 'ghost', 12.8, 11.1, { wantCanoe: true }).mode === 'canoe', 'canoe job reachable');
  st.clock.season = 3; ok(W.travelPlan(st, 'ghost', 12.8, 11.1, { wantCanoe: true }) === null, 'canoe job unreachable in winter'); }

// ── clock ──
{ const c = W.newClock(); let seasons = 0, phases = 0;
  for (let i = 0; i < 3000; i++) { const e = W.advanceClock(c, 0.5); if (e.seasonEnded) seasons++; if (e.phaseEnded) phases++; }
  // 1500 s of play from day+8 s: one season = 300 s
  ok(seasons === 5 && c.season === 5, '1500 s ≈ 5 seasons (one season = 5 minutes): ' + seasons);
  ok(phases >= 19 && phases <= 21, '4 phases a season: ' + phases); }
{ const c = { season: 2, phase: 3, t: 10 }; const e = W.skipPhase(c); ok(e.seasonEnded && c.season === 3 && c.phase === 0, 'camp at night → dawn of next season'); }
{ const c = { season: 0, phase: 1, t: 40 }; const e = W.endSeason(c); ok(e.seasonEnded && c.season === 1 && c.phase === 0 && c.t === 0, 'end season → dawn of next season'); }
ok(W.clockLabel({ season: 5, phase: 2, t: 0 }).year === 2 && W.clockLabel({ season: 5, phase: 2, t: 0 }).season === 'Summer', 'clock label');

// ── job board: always at least 3 things (main problem + rumour + requests) ──
for (let seed = 1; seed <= 200; seed++) {
  const n = 1 + seed % 6; const held = []; for (let k = 1; k <= n; k++) held.push(k);
  const st = state(held, gearFor(n)); st.clock.season = seed % 4;
  const r = M.rng(seed);
  W.refillBoard(st, r);
  const open = st.jobs.filter(j => !j.done);
  ok(open.length >= 2, 'board has requests (seed ' + seed + ', R1–R' + n + '): ' + open.length);
  ok(open.length <= W.MAX_REQUESTS, 'at most 3 open');
  ok(new Set(open.map(j => j.req)).size === open.length, 'no duplicate requests');
  open.forEach(j => { const q = W.reqOf(j); ok(W.isHeld(st, q.region), 'request from a held region'); ok(!q.gear || st.gear.includes(q.gear), 'gear-gated request only with gear'); });
  // finish every job 10 times over: the board keeps refilling
  for (let k = 0; k < 10; k++) {
    st.jobs.filter(j => !j.done).forEach(j => j.spots.forEach((x, i) => W.completeSpot(j, i)));
    W.refillBoard(st, r);
    ok(st.jobs.filter(j => !j.done).length >= 2, 'board refills (seed ' + seed + ' round ' + k + ')');
  }
  ok(W.currentRumour(st) !== null, 'a rumour is always on the board');
}
{ const st = state([1]); st.clock = { season: 0, phase: 1, t: 0 };
  const job = { req: 'r1-frogs', spots: [12.1], got: [false] };
  ok(/dusk/.test(W.spotBlocked(job, st)), 'a dusk-only step says to come back at dusk');
  st.clock.phase = 2; ok(W.spotBlocked(job, st) === null, 'the dusk step works at dusk');
  const cj = { req: 'r1-depth', spots: [11.1], got: [false] };
  ok(/canoe/.test(W.spotBlocked(cj, st)), 'a canoe step needs the canoe');
  ok(W.spotBlocked(cj, st, { inCanoe: true }) === null, 'the canoe step works from the canoe'); }

// ── rank ──
ok(W.rankOf(0).name === 'Trainee' && W.rankOf(150).name === 'Ranger I' && W.rankOf(1400).name === 'Chief Ranger', 'ranks');

// ── animal signs (batch 3a) ──
ok(SG && SG.SIGNS.length === 49, '49 animal signs (33 common + 16 rare)');
ok(SP && SP.SPECIES.length >= 40, 'species content loaded for the sign guess list');
SG.SIGNS.forEach(sg => {
  const r = W.region(sg.region);
  sg.at.forEach(x => ok(x >= r.x0 && x <= r.x1, 'sign at inside its region: ' + sg.id + ' @' + x));
  if (sg.rare) ok(/nothing I/.test(sg.l1), 'rare sign l1 says nothing I: ' + sg.id);
});

// Three sightings in three phases reach level 3; a repeat in one phase counts once.
{
  const st = state([1]); st.clock = { season: 0, phase: 0, t: 0 };
  const sg = SG.SIGNS.find(x => x.id === 's-beaver');
  ok(W.seeSign(st, sg) === 1, 'first sighting gives level 1');
  st.clock.phase = 1; ok(W.seeSign(st, sg) === 2, 'second sighting in a new phase gives level 2');
  st.clock.phase = 2; ok(W.seeSign(st, sg) === 3, 'third sighting in a new phase gives level 3');
}
{
  const st = state([1]); st.clock = { season: 0, phase: 0, t: 0 };
  const sg = SG.SIGNS.find(x => x.id === 's-beaver');
  ok(W.seeSign(st, sg) === 1, 'same-phase first sighting gives level 1');
  ok(W.seeSign(st, sg) === null, 'a second sighting in the same phase does nothing');
  ok(st.signs[sg.id].level === 1, 'two sightings in one phase stay at level 1');
}

// A peek region (R1 held, R2 sign in the one-screen peek) cannot be read.
{
  const st = state([1]); st.clock = { season: 0, phase: 1, t: 0 };
  const sg = SG.SIGNS.find(x => x.id === 's-squirrel');
  ok(W.seeSign(st, sg) === null, 'a peek sighting does nothing');
  ok(!st.signs || !st.signs[sg.id], 'a peek sighting leaves no state entry');
}

// Every wrong guess has a real line, never "Doesn't fit. undefined".
{
  const st = state([1, 2, 3, 4, 5, 6, 7], gearFor(7));
  const opts = W.nameOptions(st);
  SG.SIGNS.forEach(sg => {
    const right = sg.species || sg.answer;
    opts.forEach(o => {
      if (o.id === right) return;
      const res = W.guessSign(st, sg, o.id);
      ok(res.right === false && /^Doesn't fit\. /.test(res.line) && res.line !== "Doesn't fit. undefined",
        'wrong guess line for ' + sg.id + ' as ' + o.id + ': ' + res.line);
    });
  });
}

// A right guess identifies at once (level 3), and nameOptions follows held regions.
{
  const st = state([1]); const sg = SG.SIGNS.find(x => x.id === 's-beaver');
  st.clock = { season: 0, phase: 1, t: 0 };
  W.seeSign(st, sg);
  const res = W.guessSign(st, sg, 'beaver');
  ok(res.right && res.line === sg.l3, 'the right guess returns the l3 line');
  ok(st.signs[sg.id].level === 3 && st.signs[sg.id].named === true, 'the right guess gives level 3 and named');
}
{
  const st = state([1]); const opts = W.nameOptions(st);
  ok(opts.some(o => o.id === 'beaver'), 'nameOptions with R1 held holds beaver');
  ok(!opts.some(o => o.id === 'pika'), 'nameOptions with R1 held does not hold pika');
}

// ── model stub interface (batch 4 replaces the inside) ──
{ const m = M.newModel(9); const a = M.stepSeason(m, {}, { held: [1, 2], season: 0 });
  ok(a.after[1] !== undefined && a.after[2] !== undefined && a.after[3] === undefined, 'model steps held regions only');
  const m2 = M.newModel(9); M.stepSeason(m2, {}, { held: [1, 2], season: 0 });
  ok(JSON.stringify(m.rh) === JSON.stringify(m2.rh), 'model is seeded (same seed, same result)');
  ok(m.history.length === 1, 'model keeps history'); }

// ── scenery ──
['ghost', 'coulee'].forEach(st => { const d = W.decor(st); ok(d.length > 50, 'scenery placed on ' + st + ': ' + d.length);
  ok(d.every(x => x.kind === 'reeds' || x.kind === 'willow' || !W.waterAt(st, x.x)), 'no trees standing in the water on ' + st); });

// Signs never sit on a travel point (dock, truck stop, station, helipad): the sign's hit would hide it.
VR.signs.SIGNS.forEach(sg => sg.at.forEach(x => D.LANDMARKS.filter(l => l.use && l.strip === (sg.region === 7 ? 'coulee' : 'ghost')).forEach(l =>
  ok(Math.abs(l.x - x) >= 0.07, 'sign ' + sg.id + ' @' + x + ' clear of ' + l.name))));

// ── state art (batch 3c) ──
const SA = VR.stateArt;
ok(SA && SA.STATE_ART.length === 19, '19 state-art items (batch 5 adds the pond road and the leveller; batch 7 the river road and the culverts)');
SA.STATE_ART.forEach(item => {
  const r = W.region(item.region);
  item.at.forEach(x => ok(x >= r.x0 && x <= r.x1, 'art at inside its region: ' + item.id + ' @' + x));
  (item.also || []).forEach(a => {
    const ar = W.region(a.region);
    a.at.forEach(x => ok(x >= ar.x0 && x <= ar.x1, 'art also at inside its region: ' + item.id + ' @' + x));
  });
});

// Every state is selected by its own bound on its meter.
SA.STATE_ART.forEach(item => {
  item.states.forEach(st => {
    const s2 = state([1]);
    if (item.needs) s2.flags[item.needs] = true;
    if (item.phase) s2.clock.phase = item.phase[0];
    const value = st.min !== undefined ? st.min : st.max;
    s2.art[st.meter || item.meter] = value;
    ok(W.artState(s2, item) === st, 'state art picks ' + item.id + '/' + st.id + ' at ' + value);
  });
});

// Meter precedence: model, then test override, then the v1 default.
{
  const s2 = state([1]);
  ok(W.meter(s2, 'willow') === SA.DEFAULTS.willow, 'meter falls back to DEFAULTS');
  s2.art.willow = 30;
  ok(W.meter(s2, 'willow') === 30, 'meter reads the test override');
  s2.model = { meters: { willow: 10 } };
  ok(W.meter(s2, 'willow') === 30, 'a test override wins over the model (debug hook)');
  delete s2.art.willow;
  ok(W.meter(s2, 'willow') === 10, 'without an override, meter reads the model');
}

// A needed flag and a time-of-day phase both hide an item.
{
  const s2 = state([1]);
  const camp = SA.STATE_ART.find(i => i.id === 'campground');
  s2.art.campSetback = 40;
  ok(W.artState(s2, camp) === null, 'campground hidden until campPlanned');
  s2.flags.campPlanned = true;
  ok(W.artState(s2, camp) && W.artState(s2, camp).id === 'edge', 'campground appears once planned');
  const frogs = SA.STATE_ART.find(i => i.id === 'frogs');
  s2.clock.phase = 1; s2.art.frogs = 40;
  ok(W.artState(s2, frogs) === null, 'frogs hidden by day');
  s2.clock.phase = 2;
  ok(W.artState(s2, frogs) && W.artState(s2, frogs).id === 'loud', 'frogs visible at dusk');
}

// artItems lists every position on a strip, including the also entries.
{
  const ghostPairs = W.artItems(state([1]), 'ghost');
  ok(ghostPairs.filter(p => p.item.id === 'willow').length === 5, 'willow has 5 positions on the home strip (3 + 2 also)');
  ok(ghostPairs.every(p => W.region(p.item.region).strip === 'ghost' || (p.item.also || []).some(a => W.region(a.region).strip === 'ghost')), 'artItems only returns regions on its strip');
  const couleePairs = W.artItems(state([1]), 'coulee');
  ok(couleePairs.length > 0 && couleePairs.every(p => ['cottonwoods', 'riverroad', 'culverts', 'grass'].indexOf(p.item.id) >= 0), 'the coulee strip holds its own items (cottonwoods, river road, culverts, grass on the flats)');
}

console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
