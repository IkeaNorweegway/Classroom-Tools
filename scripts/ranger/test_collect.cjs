// Valley Ranger · batch 5 collecting rules (collect.js), no DOM: node scripts/ranger/test_collect.cjs
const load = require('./load.cjs');
const VR = load(['regions.js', 'species.js', 'signs.js', 'stateart.js', 'model.js', 'world.js', 'tasks.js', 'collect.js']);
const C = VR.collect, W = VR.world, D = VR.data, M = VR.model, T = VR.tasks;
const SP = VR.species.SPECIES;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const state = (held, gear) => {
  const s = { held: held || [1], jobs: [], jobSeq: 0, gear: gear || ['fieldKit', 'canoe'], clock: W.newClock(), lastReq: [], dials: {} };
  s.model = M.newModel ? M.newModel() : null;
  return C.ensure(s);
};
const seeded = (seed) => { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; };

// ── content ──
{
  ok(C.SPECIMENS.length === 30, '30 museum specimens');
  ok(C.RARE_RULES.length === 16, '16 rare finds');
  ok(C.RARE_RULES.every(r => D.RARES.some(x => x.id === r.id)), 'every rare rule has a rumour in regions.js');
  ok(D.RARES.every(x => C.RARE_RULES.some(r => r.id === x.id)), 'every rumour has a rare rule');
  ok(C.FIELD_NOTE_SPOTS.every(f => VR.species.FIELD_NOTES.some(e => e.id === f.id)), 'every field-note spot is a journal field note');
  const all = C.SPECIMENS.map(s => ({ id: s.id, region: s.region, x: s.x }))
    .concat(C.FIELD_NOTE_SPOTS.map(s => ({ id: s.id, region: s.region, x: s.x })))
    .concat(C.RARE_RULES.map(s => ({ id: s.id, region: s.region, x: s.x })));
  const outside = all.filter(f => { const r = W.region(f.region); return f.x <= r.x0 || f.x >= r.x1; });
  ok(outside.length === 0, 'every find lies inside its region: ' + outside.map(f => f.id));
  const uses = D.LANDMARKS.filter(l => l.use);
  const onUse = all.filter(f => uses.some(l => l.strip === W.region(f.region).strip && Math.abs(l.x - f.x) < W.NEAR));
  ok(onUse.length === 0, 'no find sits within reach of a dock, stop or station: ' + onUse.map(f => f.id));
  const close = [];
  all.forEach((a, i) => all.slice(i + 1).forEach(b => { if (W.region(a.region).strip === W.region(b.region).strip && Math.abs(a.x - b.x) < 0.095) close.push(a.id + '/' + b.id); }));
  ok(close.length === 0, 'finds are at least 0.1 screens apart: ' + close);
  const ids = new Set(); all.forEach(f => ids.add(f.id));
  ok(ids.size === all.length, 'every find id is different');
  const atRisk = SP.filter(s => s.atRisk);
  const fromRisk = C.SPECIMENS.filter(s => atRisk.some(a => s.name.toLowerCase().includes(a.name.toLowerCase())));
  ok(fromRisk.length === 0, 'no specimen comes from a species at risk: ' + fromRisk.map(s => s.id));
  ok(C.SPECIMENS.every(s => s.look && s.text && s.icon && s.name), 'every specimen has a look, a text, an icon and a name');
  ok(Object.keys(C.BEHAVIOUR).every(id => SP.some(s => s.id === id)), 'every photo behaviour is a journal species');
  ok(C.RARE_RULES.every(r => r.where && r.when), 'every rare find has a where and a when for its card');
  ok(C.RARE_RULES.every(r => !r.gear || D.GEAR.some(g => g.id === r.gear)), 'every rare find gear exists');
}

// ── specimens and field notes in the world ──
{
  const s = state([1]);
  s.clock.season = 2;                                   // fall
  const f = C.finds(s, 'ghost');
  ok(f.some(x => x.ref.id === 'cattailHead'), 'the cattail head shows in the fall');
  s.clock.season = 0;
  ok(!C.finds(s, 'ghost').some(x => x.ref.id === 'cattailHead'), 'and not in spring');
  ok(C.collectSpecimen(s, 'beaverStick') && !C.collectSpecimen(s, 'beaverStick'), 'a specimen is collected once');
  ok(!C.finds(s, 'ghost').some(x => x.ref.id === 'beaverStick'), 'a collected specimen leaves the ground');
  ok(C.counts(s).museum === 1, 'the museum counts it');
  ok(C.logFieldNote(s, 'millipede') && !C.logFieldNote(s, 'millipede'), 'a field note is logged once');
}

// ── rare finds: place, time, gear, model, chance ──
{
  const s = state([1, 2, 3], ['fieldKit', 'canoe']);
  const owl = C.RARE_RULES.find(r => r.id === 'owlBurrow');
  s.clock.season = 0; s.clock.phase = 2;
  ok(C.rareBlocked(s, owl) === 'Wrong time.', 'the burrowing owl is a summer find');
  s.clock.season = 1; s.clock.phase = 2; s.model.reg[3].a.burrowingOwl = 40;
  ok(C.rareBlocked(s, owl) === null, 'a summer dusk is right');
  const lek = C.RARE_RULES.find(r => r.id === 'lek');
  s.clock.season = 0; s.clock.phase = 0;
  ok(/gear/i.test(C.rareBlocked(s, lek)), 'the lek needs the spotting scope');
  s.gear.push('scope');
  ok(C.rareBlocked(s, lek) === null, 'with the scope it can show');
  const fence = C.RARE_RULES.find(r => r.id === 'pronghornFence');
  s.clock.season = 2; s.clock.phase = 1; s.gear.push('trailCam');
  s.dials.wire = 25;
  ok(/wire/.test(C.rareBlocked(s, fence)), 'the pronghorn fence crawl needs a high bottom wire');
  s.dials.wire = 45;
  ok(C.rareBlocked(s, fence) === null, 'and shows when the wire is raised');
  const far = state([1]);
  ok(C.rareBlocked(far, owl) === 'Not your patch yet.', 'not before the region is held');

  // the chance rule: 40%, 60%, then certain, once per time of day
  const t = state([1, 2, 3]); t.clock.season = 1; t.clock.phase = 2; t.model.reg[3].a.burrowingOwl = 40;
  const always = () => 0.99;
  ok(C.visit(t, owl.x, 'ghost', always) === null, 'the first visit can miss');
  ok(C.visit(t, owl.x, 'ghost', always) === null && t.rareVisits.owlBurrow.n === 1, 'a second try in the same time of day does not roll again');
  t.clock.season += 4;                                  // the next summer dusk
  ok(C.visit(t, owl.x, 'ghost', always) === null && t.rareVisits.owlBurrow.n === 2, 'the second visit can miss');
  t.clock.season += 4;
  const got = C.visit(t, owl.x, 'ghost', always);
  ok(got && got.id === 'owlBurrow', 'the third visit always finds it');
  ok(C.finds(t, 'ghost').some(x => x.kind === 'rare' && x.ref.id === 'owlBurrow'), 'a rare find that appeared is in the world');
  ok(C.visit(t, owl.x + 1, 'ghost', always) === null, 'too far away is no visit');
  ok(C.logRare(t, 'owlBurrow') && !C.logRare(t, 'owlBurrow'), 'a rare find is logged once');
  ok(t.album['rare:owlBurrow'].stars === 3, 'a rare find goes in the album at three stars');
  ok(!C.finds(t, 'ghost').some(x => x.ref.id === 'owlBurrow'), 'and leaves the world');
  // over many seeds the first visit finds it about 40% of the time
  let hits = 0;
  for (let i = 1; i <= 2000; i++) { const u = state([1, 2, 3]); u.clock.season = 1; u.clock.phase = 2; u.model.reg[3].a.burrowingOwl = 40; if (C.visit(u, owl.x, 'ghost', seeded(i * 7919))) hits++; }
  ok(hits > 700 && hits < 900, 'the first visit finds it about 40% of the time: ' + hits + ' of 2000');
}

// ── photos ──
{
  const s = state([1]);
  s.clock.season = 1; s.clock.phase = 0;              // a summer dawn: mallards tip up
  const r = C.photo(s, 'mallard', 1);
  ok(r.stars >= 2 && r.behaviour === 'tipping up to feed', 'a mallard at a summer dawn shows behaviour');
  ok(r.gain === r.stars && s.album.mallard.stars === r.stars, 'the first photo goes in the album');
  const again = C.photo(s, 'mallard', 1);
  ok(again.gain === 0 && again.prev === r.stars, 'the same photo again earns nothing');
  s.clock.phase = 3;
  const night = C.photo(s, 'mallard', 1);
  ok(night.behaviour === null && night.stars <= r.stars && s.album.mallard.stars === r.stars, 'a worse photo does not replace the best');
  ok(C.photo(s, 'heron', 1).stars >= 1, 'every photo earns at least one star');
  // habitat: a poor model habitat loses the third star
  if (s.model) {
    const h = C.habitat(s, 1, 'beaver');
    ok(h === null || (h >= 0 && h <= 1), 'the habitat reading is between 0 and 1');
  }
}

// ── gear earned by counts ──
{
  const s = state([1, 2, 3, 4]);
  ok(C.earnGear(s).length === 0, 'no gear for nothing');
  s.reqDone[1] = 3;
  ok(C.earnGear(s).includes('dipNet'), '3 wetland requests earn the dip net');
  ok(!C.earnGear(s).includes('dipNet'), 'and only once');
  ['millipede', 'carrionBeetle', 'springtail'].forEach(id => C.logFieldNote(s, id));
  ok(C.earnGear(s).includes('soilProbe'), '3 field notes earn the soil probe');
  ['a', 'b', 'c', 'd', 'e'].forEach(id => { s.rares[id] = {}; });
  ok(C.earnGear(s).includes('nightCam'), '5 rare finds earn the night camera');
  ok(C.PROMO_GEAR[3] === 'drone' && C.PROMO_GEAR[4] === 'scope', 'promotion out of R3 gives the drone, out of R4 the scope');
  ['dipNet', 'soilProbe', 'nightCam', 'drone', 'scope', 'hydrophone'].forEach(g => ok(D.GEAR.some(x => x.id === g), 'gear ' + g + ' is in the gear list'));
}

// ── old saves ──
{
  const s = { held: [1], gear: [], clock: W.newClock() };
  C.ensure(s);
  ok(s.museum && s.album && s.rares && s.rareVisits && s.rareShow && s.reqDone && s.fieldNotes, 'ensure fills in an old save');
}

console.log(pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
