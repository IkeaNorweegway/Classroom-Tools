// Valley Ranger · food, energy and garden rules (food.js), no DOM: node scripts/ranger/test_food.cjs
const load = require('./load.cjs');
const VR = load(['regions.js', 'model.js', 'world.js', 'food.js']);
const F = VR.food, M = VR.model;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const fresh = () => F.newFood();
const rng = s => M.rng(s);

// ── start, energy, eating, buying, pay ──
{ const f = fresh();
  ok(f.energy === 80 && f.money === 20 && f.pack.basket === 2 && f.seeds.strawSeed === 2 && f.seeds.runner === 1, 'start: 80 energy, $20, 2 baskets, 2 seeds and 1 runner plant');
  ok(f.garden.plots.length === 3 && f.garden.plots.every(p => !p.kind), 'one small bed: 3 empty spots');
  ok(Object.keys(F.ITEMS).every(id => /strawberr/i.test(F.ITEMS[id].name)), 'strawberries are the only food');
  const g = fresh(); g.energy = 100; for (let i = 0; i < 300; i++) F.drain(g, 'foot', 1);
  ok(g.energy > 20 && g.energy < 40, 'a whole season of walking uses about 70 energy: ' + g.energy.toFixed(1));
  const i2 = fresh(); i2.energy = 100; for (let i = 0; i < 300; i++) F.drain(i2, 'idle', 1);
  ok(i2.energy > 75, 'standing still a whole season uses little: ' + i2.energy.toFixed(1));
  const h = fresh(); h.energy = 26; let lines = [];
  for (let i = 0; i < 400; i++) { const c = F.drain(h, 'foot', 1); if (c) lines.push(c); }
  ok(lines.join() === 'hungry,empty', 'crossing lines report once each: ' + lines.join());
  ok(h.energy === 0, 'energy never goes below 0');
  ok(F.speedFactor({ energy: 80 }) === 1 && F.speedFactor({ energy: 10 }) < 1 && F.speedFactor({ energy: 0 }) >= 0.5, 'hungry is slower, empty is slowest, never stopped');
  ok(F.actFactor({ energy: 0 }) > 1 && F.actFactor({ energy: 50 }) === 1, 'field steps take longer only at 0');
  const e = fresh(); e.energy = 90; const r = F.eat(e, 'basket');
  ok(e.energy === 100 && r.gain === 10 && e.pack.basket === 1, 'eating caps at 100');
  ok(F.eat(e, 'basket').full && e.pack.basket === 1, 'a full ranger keeps the food');
  ok(F.eat(e, 'berries') === null, 'can\'t eat what you don\'t have');
  const b = fresh(); b.money = 7;
  ok(F.buy(b, 'basket').ok && b.money === 1 && b.pack.basket === 3, 'buying a basket puts it in the pack');
  ok(!F.buy(b, 'strawSeed').ok && b.money === 1, 'can\'t buy past your money');
  b.money = 7; ok(F.buy(b, 'runner').ok && F.buy(b, 'strawSeed').ok && b.money === 0 && b.seeds.runner === 2 && b.seeds.strawSeed === 3, 'seeds and runner plants go in the seed bag');
  ok(!F.buy(b, 'berries').ok, 'garden berries aren\'t for sale');
  ok(F.SEEDS.strawSeed.price < F.SEEDS.runner.price && F.SEEDS.runner.price < F.ITEMS.basket.price, 'seeds are cheapest, a runner plant more, a basket most');
  ok(F.payFor({ held: [1] }) === 20 && F.payFor({ held: [1, 2, 3] }) === 30 && F.payFor({ held: [1, 2, 3, 4, 5, 6, 7] }) === 45, 'pay: $20 plus $5 a region');
  ok(Math.floor(F.PAY.base / F.ITEMS.basket.price) * F.ITEMS.basket.energy >= 300 * F.DRAIN.foot, 'one season of pay buys enough baskets for a season of walking');
  const old = { held: [1] }; F.ensure(old); ok(old.food && old.food.energy === 80, 'an old save gets a pack and garden');
  const apple = { held: [1], food: { energy: 50, garden: { plots: [] } } }; F.ensure(apple);
  ok(apple.food.garden.plots.length === 3 && typeof apple.food.garden.minerals === 'number', 'a save from the apple-garden draft gets the new bed'); }

// ── the soil: sweet spots, and the look is a clue, never the answer ──
{ const g = fresh().garden;
  const at = (w, m, k) => { g.water = w; g.minerals = m; g.weeds = k || 0; return F.careFactor(g); };
  ok(at(5, 4) === 1, 'water and minerals in their bands, no weeds: full growth');
  ok(at(0, 4) < 1 && at(10, 4) < 1, 'too little and too much water both slow growth');
  ok(at(5, 0) < 1 && at(5, 10) < 1, 'too few and too many minerals both slow growth');
  ok(at(5, 4, 4) < at(5, 4, 1) && at(5, 4, 1) < 1, 'weeds slow growth, more weeds more');
  ok(at(0, 10, 4) > 0, 'even the worst care still grows a little');
  at(0, 4); ok(F.looks(g, 0).key === 'wilt', 'dry soil shows wilting');
  at(10, 4); ok(F.looks(g, 0).key === 'soggy', 'flooded soil shows yellow leaves and puddles');
  at(5, 0); ok(F.looks(g, 0).key === 'pale', 'few minerals shows pale leaves');
  at(5, 10); ok(F.looks(g, 0).key === 'burnt', 'too much compost shows burnt edges');
  at(5, 4, 3); ok(F.looks(g, 0).key === 'weedy', 'lots of weeds shows crowding');
  at(5, 4, 1); ok(F.looks(g, 0).key === 'weeds', 'a few weeds shows a few weeds');
  at(5, 4); ok(F.looks(g, 0).key === 'good', 'good care looks good');
  ok(F.looks(g, 3).key === 'dormant', 'winter: dormant');
  for (const w of [0, 5, 10]) for (const c of [0, 4, 10]) { at(w, c); ok(!/\btoo\b|\bbest\b|\blitres?\b|\bscoops?\b|\d/i.test(F.looks(g, 0).line), 'look line never names the answer: ' + w + '/' + c); } }

// ── keeping up: the soil drifts, the jobs fix it ──
{ const f = fresh(), g = f.garden; F.plant(f, 0, 'runner');
  const w0 = g.water, m0 = g.minerals;
  F.passTime(f, 0, 0, 1, 0, rng(4));
  ok(g.water < w0 - 2, 'a season dries the soil: ' + w0 + ' → ' + g.water.toFixed(1));
  ok(g.minerals < m0, 'growing plants use up minerals: ' + m0 + ' → ' + g.minerals.toFixed(1));
  const s = fresh(); F.plant(s, 0, 'runner'); F.passTime(s, 1, 0, 2, 0, rng(4));
  ok(s.garden.water < g.water, 'summer dries the soil faster than spring');
  const wd = fresh(); F.plant(wd, 0, 'runner'); F.passTime(wd, 0, 0, 2, 0, rng(4));
  ok(wd.garden.weeds > 0, 'weeds come up in spring and summer: ' + wd.garden.weeds);
  const w = fresh(); w.garden.weeds = 0; F.passTime(w, 3, 0, 4, 0, rng(4));
  ok(w.garden.weeds === 0 && w.garden.water === F.SOIL.water.start, 'winter: no weeds, the frozen soil holds its water');
  const j = fresh(); j.garden.water = 9; F.water(j); ok(j.garden.water === 10, 'water tops out at the max');
  j.garden.minerals = 1; F.compost(j); ok(j.garden.minerals === 3, 'a scoop of compost adds minerals');
  j.garden.weeds = 3; ok(F.weed(j) === 3 && j.garden.weeds === 0, 'pulling weeds clears them'); }

// ── growing: light, night, winter ──
const best = f => { f.garden.water = 5.5; f.garden.minerals = 4.5; f.garden.weeds = 0; return f; };
{ const f = best(fresh()); F.plant(f, 0, 'strawSeed');
  const r0 = () => 0.99;   // no weeds this time
  F.growPhase(f, 3, 0, r0); ok(f.garden.plots[0].g === 0, 'no growth at night (no light, no photosynthesis)');
  F.growPhase(f, 1, 3, r0); ok(f.garden.plots[0].g === 0, 'no growth in winter');
  best(f); F.growPhase(f, 1, 0, r0); ok(f.garden.plots[0].g === 2, 'a day at best care gives 2 points');
  ok(!F.plant(f, 0, 'strawSeed').ok, 'can\'t plant on a plant');
  const r = fresh(); F.plant(r, 1, 'runner');
  ok(r.garden.plots[1].g === F.STRAW.young && r.garden.plots[1].from === 'farm runner', 'a runner plant starts with leaves, as a clone'); }

// A gardener who comes by once a time of day (or once a season) and does what the plants show.
function tend(f) {
  const g = f.garden;
  while (g.water < F.SOIL.water.band[0]) F.water(f);
  if (g.minerals < F.SOIL.minerals.band[0]) F.compost(f);
  if (g.weeds) F.weed(f);
}
function seasonsUntil(f, test, max, keeper) {
  const r = rng(7);
  for (let s = 0; s < max; s++) {
    for (let p = 0; p < 4; p++) { if (keeper === 'often') tend(f); F.passTime(f, s, p, p === 3 ? s + 1 : s, (p + 1) % 4, r); }
    if (keeper === 'season') tend(f);
    if (test(f)) return s + 1;
  }
  return Infinity;
}
{ const kept = fresh(); F.plant(kept, 0, 'runner');
  const k = seasonsUntil(kept, f => f.garden.plots[0].ripe > 0, 12, 'often');
  ok(k === 1, 'a runner plant, kept up, has ripe berries by the end of its first spring: ' + k);
  const seed = fresh(); F.plant(seed, 0, 'strawSeed');
  const sd = seasonsUntil(seed, f => f.garden.plots[0].ripe > 0, 12, 'often');
  ok(sd === 2, 'a seed plant, kept up, fruits by the end of summer: ' + sd);
  const once = fresh(); F.plant(once, 0, 'strawSeed');
  const o = seasonsUntil(once, f => f.garden.plots[0].ripe > 0, 20, 'season');
  ok(o >= sd && o <= sd + 2, 'tending once a season is a bit slower: ' + o);
  const left = fresh(); F.plant(left, 0, 'strawSeed');
  const n = seasonsUntil(left, f => f.garden.plots[0].ripe > 0, 40);
  ok(n > o && n < 40, 'a bed left alone is much slower, but still fruits (nothing dies): ' + n);
  const p = F.pick(kept, 0); ok(p && p.id === 'berries' && kept.pack.berries === p.n && kept.garden.plots[0].ripe === 0, 'picking puts berries in the pack');
  ok(F.pick(kept, 0) === null, 'nothing to pick right after picking');
  // a kept-up bed of three feeds the ranger for a season
  const bed = fresh(); bed.seeds.runner = 3; [0, 1, 2].forEach(i => F.plant(bed, i, 'runner'));
  const r = rng(11); let got = 0;
  for (let s = 0; s < 8; s++) for (let ph = 0; ph < 4; ph++) { tend(bed); F.passTime(bed, s, ph, ph === 3 ? s + 1 : s, (ph + 1) % 4, r); [0, 1, 2].forEach(i => { const q = F.pick(bed, i); if (q) got += q.n; }); }
  const perSeason = got * F.ITEMS.berries.energy / 6;   // 8 seasons, 2 of them winter
  ok(perSeason >= 60, 'three kept-up plants grow about a season of walking in berries: ' + perSeason.toFixed(0) + ' energy a growing season'); }
{ // runners: a grown strawberry fills empty spots with clones in summer only
  const f = best(fresh()); F.plant(f, 0, 'runner');
  F.passTime(f, 0, 0, 1, 0, rng(3));
  ok(f.garden.plots.filter(p => p.kind).length === 1, 'no runners in spring');
  best(f); let lines = [];
  for (let ph = 0; ph < 4; ph++) { tend(f); lines = lines.concat(F.passTime(f, 1, ph, ph === 3 ? 2 : 1, (ph + 1) % 4, rng(3 + ph))); }
  const clones = f.garden.plots.filter(p => p.from === 'runner');
  ok(clones.length >= 1, 'a summer of growth roots at least one runner: ' + clones.length);
  ok(clones.every(c => c.parent === f.garden.plots[0].uid), 'runner plants are clones of their parent');
  ok(lines.some(l => /clone/.test(l)), 'the runner toast says it is a clone');
  const full = best(fresh()); full.seeds.runner = 3; [0, 1, 2].forEach(i => F.plant(full, i, 'runner'));
  F.passTime(full, 0, 0, 8, 0, rng(5)); ok(F.planted(full.garden) === 3, 'no runners when the bed is full'); }

// ── passTime: skipped time still grows the garden ──
{ const a = best(fresh()), b = best(fresh()); F.plant(a, 0, 'strawSeed'); F.plant(b, 0, 'strawSeed');
  F.passTime(a, 0, 1, 1, 0, rng(1));                            // End the season from spring day
  const r = rng(1); F.growPhase(b, 1, 0, r); F.growPhase(b, 2, 0, r); F.growPhase(b, 3, 0, r);
  ok(a.garden.plots[0].g === b.garden.plots[0].g && a.garden.water === b.garden.water, 'End the season grows and dries the skipped day, dusk and night');
  const c = best(fresh()); F.plant(c, 0, 'strawSeed'); F.passTime(c, 5, 2, 5, 2, rng(1));
  ok(c.garden.plots[0].g === 0, 'no time passed, no growth');
  ok(F.dig(c, 0) && !c.garden.plots[0].kind && !F.dig(c, 0), 'digging up empties a spot'); }

console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
