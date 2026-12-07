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
  ok(f.energy === 80 && f.money === 20 && f.pack.sandwich === 2 && f.seeds.strawSeed === 2, 'start: 80 energy, $20, 2 sandwiches, 2 strawberry seed packets');
  ok(f.garden.plots.length === 6 && f.garden.plots.filter(p => p.spot === 'bed').length === 4, '4 beds and 2 tree spots');
  // a season (300 s) of nonstop walking uses most of a full bar, but not more than 100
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
  const e = fresh(); e.energy = 90; const r = F.eat(e, 'sandwich');
  ok(e.energy === 100 && r.gain === 10 && e.pack.sandwich === 1, 'eating caps at 100');
  ok(F.eat(e, 'sandwich').full && e.pack.sandwich === 1, 'a full ranger keeps the food');
  ok(F.eat(e, 'stew') === null, 'can\'t eat what you don\'t have');
  const b = fresh(); b.money = 5;
  ok(!F.buy(b, 'sandwich').ok && b.money === 5, 'can\'t buy past your money');
  ok(F.buy(b, 'trailMix').ok && b.money === 1 && b.pack.trailMix === 1, 'buying food puts it in the pack');
  ok(F.buy(b, 'appleSeed').ok && b.money === 0 && b.seeds.appleSeed === 1, 'buying seeds puts them in the seed bag');
  ok(!F.buy(b, 'berries').ok, 'garden food isn\'t for sale');
  ok(F.payFor({ held: [1] }) === 20 && F.payFor({ held: [1, 2, 3] }) === 30 && F.payFor({ held: [1, 2, 3, 4, 5, 6, 7] }) === 45, 'pay: $20 plus $5 a region');
  // the store's energy per dollar: meat costs more per unit of energy than plant food (energy pyramid)
  const per = id => F.ITEMS[id].energy / F.ITEMS[id].price;
  ok(per('trailMix') > per('sandwich') && per('sandwich') > per('stew'), 'energy per dollar falls with each step from the sun: plants, then cheese, then beef');
  // a season's pay buys more than a season of walking uses, so nobody gets stuck
  ok(F.PAY.base / F.ITEMS.trailMix.price * F.ITEMS.trailMix.energy >= 300 * F.DRAIN.foot, 'one season of pay covers a season of walking');
  const old = { held: [1] }; F.ensure(old); ok(old.food && old.food.energy === 80, 'an old save gets a pack and garden'); }

// ── care dials: the sweet spot beats both ends ──
for (const season of [0, 1, 2]) {
  const g = fresh().garden;
  const wf = w => { g.water = w; g.compost = 3; return F.careFactor(g, season); };
  const band = F.waterBand(season), mid = Math.round((band[0] + band[1]) / 2);
  ok(wf(mid) === 1, 'water in the band gives full growth (season ' + season + ')');
  ok(wf(0) < wf(mid) && wf(10) < wf(mid), 'too little and too much water both slow growth (season ' + season + ')');
  g.water = mid;
  const cf = c => { g.compost = c; return F.careFactor(g, season); };
  ok(cf(3) === 1 && cf(0) < 1 && cf(8) < 1, 'compost: sweet spot beats none and a pile (season ' + season + ')');
  ok(cf(8) > 0 && (g.water = 0, g.compost = 8, F.careFactor(g, season)) > 0, 'even the worst care still grows a little');
}
{ const g = fresh().garden;
  ok(F.waterBand(1)[0] > F.waterBand(0)[0], 'summer needs more water than spring');
  g.water = 0; g.compost = 3; ok(F.looks(g, 0).key === 'wilt', 'dry soil shows wilting');
  g.water = 10; ok(F.looks(g, 0).key === 'soggy', 'flooded soil shows yellow leaves and puddles');
  g.water = 4; g.compost = 0; ok(F.looks(g, 0).key === 'pale', 'no compost shows pale leaves');
  g.compost = 8; ok(F.looks(g, 0).key === 'burnt', 'too much compost shows burnt edges');
  g.compost = 3; ok(F.looks(g, 0).key === 'good', 'good care looks good');
  ok(F.looks(g, 3).key === 'dormant', 'winter: dormant');
  for (const w of [0, 4, 10]) for (const c of [0, 3, 8]) { g.water = w; g.compost = c; ok(!/\btoo\b|\bbest\b|\blitres?\b|\bscoops?\b/i.test(F.looks(g, 0).line), 'look line never names the answer: ' + w + '/' + c); } }

// ── growing: light, night, winter ──
const best = f => { f.garden.water = 4; f.garden.compost = 3; return f; };
{ const f = best(fresh()); F.plant(f, 0, 'strawSeed');
  F.growPhase(f, 3, 0, rng(1)); ok(f.garden.plots[0].g === 0, 'no growth at night (no light, no photosynthesis)');
  F.growPhase(f, 1, 3, rng(1)); ok(f.garden.plots[0].g === 0, 'no growth in winter');
  F.growPhase(f, 1, 0, rng(1)); ok(f.garden.plots[0].g === 2, 'a day phase at best care gives 2 points');
  ok(!F.plant(f, 0, 'strawSeed').ok, 'can\'t plant on a plant');
  ok(!F.plant(f, 4, 'strawSeed').ok, 'strawberries go in beds, not tree spots');
  f.seeds.haralson = 1; ok(!F.plant(f, 1, 'haralson').ok, 'apple trees go in tree spots'); }

// Seasons until something happens, from spring dawn, by passTime one season at a time.
function seasonsUntil(f, test, max) {
  const r = rng(7);
  for (let s = 0; s < max; s++) { F.passTime(f, s, 0, s + 1, 0, r); if (test(f)) return s + 1; }
  return Infinity;
}
{ const f = best(fresh()); F.plant(f, 0, 'strawSeed');
  const n = seasonsUntil(f, f => f.garden.plots[0].ripe > 0, 12);
  ok(n === 2, 'a strawberry from seed, planted in spring, has ripe berries by the end of summer: ' + n);
  const poor = fresh(); poor.garden.water = 0; poor.garden.compost = 8; F.plant(poor, 0, 'strawSeed');
  const m = seasonsUntil(poor, f => f.garden.plots[0].ripe > 0, 40);
  ok(m > n && m < 40, 'poor care is slower but still fruits: ' + m);
  const p = F.pick(f, 0); ok(p && p.id === 'berries' && f.pack.berries === p.n && f.garden.plots[0].ripe === 0, 'picking puts berries in the pack');
  ok(F.pick(f, 0) === null, 'nothing to pick right after picking'); }
{ // runners: a grown strawberry fills empty beds with clones in summer only
  const f = best(fresh()); F.plant(f, 0, 'strawSeed');
  F.passTime(f, 0, 0, 1, 0, rng(3));       // spring: grows, no runners
  ok(f.garden.plots.filter(p => p.kind).length === 1, 'no runners in spring');
  let lines = F.passTime(f, 1, 0, 2, 0, rng(3));   // summer
  const clones = f.garden.plots.filter(p => p.from === 'runner');
  ok(clones.length >= 1, 'a summer of growth roots at least one runner: ' + clones.length);
  ok(clones.every(c => c.parent === f.garden.plots[0].uid && c.spot === 'bed'), 'runner plants are clones of their parent, in beds');
  ok(lines.some(l => /clone/.test(l)), 'the runner toast says it is a clone');
  ok(f.garden.plots.filter(p => p.spot === 'tree').every(p => !p.kind), 'runners never fill tree spots');
  const full = best(fresh()); full.seeds.strawSeed = 4; [0, 1, 2, 3].forEach(i => F.plant(full, i, 'strawSeed'));
  F.passTime(full, 0, 0, 8, 0, rng(5)); ok(full.garden.plots.filter(p => p.kind).length === 4, 'no runners when the beds are full'); }

// ── apples: graft vs seed, cross-pollination, fall harvest, windfalls ──
function orchard(a, b) {
  const f = best(fresh()); f.seeds = {}; f.seeds[a] = (f.seeds[a] || 0) + 1; if (b) f.seeds[b] = (f.seeds[b] || 0) + 1;
  F.plant(f, 4, a); if (b) F.plant(f, 5, b); return f;
}
function firstCrop(f, max) {
  const r = rng(9);
  for (let s = 0; s < max; s++) { F.passTime(f, s, 0, s + 1, 0, r); const t = f.garden.plots[4]; if (t.ripe) return { season: s + 1, n: t.ripe }; }
  return null;
}
{ const alone = firstCrop(orchard('haralson'), 40);
  ok(alone && alone.n === F.APPLE.cropAlone, 'one grafted tree alone sets only a few apples: ' + (alone && alone.n));
  ok(alone && alone.season % 4 === 2, 'apples ripen in fall (ready at the start of fall): season ' + (alone && alone.season));
  ok(alone && alone.season <= 8, 'a grafted sapling fruits by its second fall: season ' + (alone && alone.season));
  const clones = firstCrop(orchard('haralson', 'haralson'), 40);
  ok(clones && clones.n === F.APPLE.cropAlone, 'two trees of the same variety (clones) still set only a few');
  const cross = firstCrop(orchard('haralson', 'norland'), 40);
  ok(cross && cross.n === F.APPLE.cropCross, 'two different varieties cross-pollinate: a full crop');
  const seed = firstCrop(orchard('appleSeed'), 80);
  ok(seed && seed.season > alone.season + 4, 'a tree from seed takes years longer than a graft: season ' + (seed && seed.season));
  const f2 = best(fresh()); f2.seeds = { appleSeed: 2 }; F.plant(f2, 4, 'appleSeed'); F.plant(f2, 5, 'appleSeed');
  ok(f2.garden.plots[4].variety !== f2.garden.plots[5].variety, 'every seedling is its own new variety');
  const ripe = orchard('haralson', 'norland'); firstCrop(ripe, 40);
  const n = ripe.garden.plots[4].ripe; const r = rng(2);
  let s0 = 0; while (s0 % 4 !== 2) s0++;   // find our place: run to the next spring and check windfall
  const t = ripe.garden.plots[4];
  const lines = F.seasonTurn(ripe, 3);
  ok(n > 0 && t.ripe === 0 && lines.some(l => /windfall/.test(l)), 'apples left on the tree by spring become windfalls for the deer'); void r; }

// ── passTime: skipped time still grows the garden ──
{ const a = best(fresh()), b = best(fresh()); F.plant(a, 0, 'strawSeed'); F.plant(b, 0, 'strawSeed');
  F.passTime(a, 0, 1, 1, 0, rng(1));                            // End the season from spring day
  const r = rng(1); F.growPhase(b, 1, 0, r); F.growPhase(b, 2, 0, r); F.growPhase(b, 3, 0, r); F.seasonTurn(b, 0);
  ok(a.garden.plots[0].g === b.garden.plots[0].g, 'End the season grows the skipped day and dusk');
  const c = best(fresh()); F.plant(c, 0, 'strawSeed'); F.passTime(c, 5, 2, 5, 2, rng(1));
  ok(c.garden.plots[0].g === 0, 'no time passed, no growth');
  ok(F.dig(c, 0) && !c.garden.plots[0].kind && !F.dig(c, 0), 'digging up empties a plot'); }

console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
