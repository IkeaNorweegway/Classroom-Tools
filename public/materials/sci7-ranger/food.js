/* Valley Ranger · food.js
   Food and energy: the ranger's energy, seasonal pay, the station supply shelf, and the station garden
   (strawberries and apples). Rules only, no DOM, so Node tests can run them.
   Science (Plants for Food and Fibre, 7-2-02 to 7-2-05, used in play, never quizzed):
   - plants grow only with light (photosynthesis), so no growth at night or in winter;
   - roots take up water and minerals, not food: too little or too much of either slows growth;
   - strawberry runners root into empty beds as clones (asexual reproduction);
   - an apple seed is a new mix of two parents (sexual), so its apples are a surprise and it fruits late;
     a grafted sapling is a copy of its parent and fruits sooner;
   - apple blossoms need pollen from a different variety, so one tree (or two clones) sets a light crop.
   Relaxed on purpose: nothing dies, nothing spoils, and low energy only slows the ranger down. */
(function (root) {
  'use strict';

  // ── Tables ────────────────────────────────────────────────
  var START = { energy: 80, money: 20, pack: { sandwich: 2 }, seeds: { strawSeed: 2 } };
  var PAY = { base: 20, perRegion: 5 };                  // dollars at the end of every season
  var DRAIN = { idle: 0.06, foot: 0.24, canoe: 0.3, act: 0.3 };   // energy per second of play (clock running)
  var HUNGRY = 25;                                       // below this the ranger walks slower
  var MAX = 100;

  // Food. `from` is the pop-up: where the food's energy came from (energy flow, 7-1-02 and 7-2-03).
  var ITEMS = {
    trailMix: { name: 'Trail mix', icon: '🥜', price: 4, energy: 20,
      from: 'Oats, raisins and peanuts. Every bit of its energy was sunlight caught by plant leaves.' },
    sandwich: { name: 'Cheese sandwich', icon: '🥪', price: 8, energy: 35,
      from: 'Bread from Alberta wheat, and cheese from a cow that ate grass. The cheese is one step further from the sun.' },
    stew: { name: 'Beef stew', icon: '🍲', price: 14, energy: 60,
      from: 'Beef and potato stew. Beef costs the most: only about 10% of the grass a cow eats becomes beef.' },
    berries: { name: 'Strawberries', icon: '🍓', energy: 15, grown: true,
      from: 'A handful from your garden. The plant made their sugar in its leaves from light, water and carbon dioxide.' },
    apple: { name: 'Apple', icon: '🍎', energy: 15, grown: true,
      from: 'An apple from your tree. The sugar was made in the leaves and carried to the fruit.' }
  };

  var SEEDS = {
    strawSeed: { name: 'Strawberry seeds', icon: '🌱', price: 2, plant: 'straw', spot: 'bed',
      pop: 'Tiny strawberry seeds. A seed plant grows up in about a season and a half, then fruits again and again.' },
    appleSeed: { name: 'Apple seeds', icon: '🫘', price: 1, plant: 'apple', spot: 'tree',
      pop: 'Seeds from a store apple. Each seed is a new mix of two parents, so its apples will be a surprise. A seedling tree takes years to fruit.' },
    haralson: { name: 'Grafted sapling: Haralson', icon: '🌳', price: 12, plant: 'apple', spot: 'tree', variety: 'Haralson',
      pop: 'A Haralson branch joined onto hardy roots. It is a copy of its parent, so you know its apples, and it fruits sooner.' },
    norland: { name: 'Grafted sapling: Norland', icon: '🌳', price: 12, plant: 'apple', spot: 'tree', variety: 'Norland',
      pop: 'A Norland branch joined onto hardy roots. An early red apple that grows well on the prairies.' }
  };

  // Growth points needed (one point = one daylight unit at full care; a full season gives 4).
  var STRAW = { sprout: 1, young: 3, grown: 5, cycle: 2, maxRipe: 3 };
  var APPLE = { sprout: 2, sapling: 8, matureSeed: 40, matureGraft: 16, cropAlone: 2, cropCross: 6 };
  var PHASE_LIGHT = [1, 2, 1, 0];                        // dawn, day, dusk, night
  var GARDEN = { beds: 4, trees: 2 };

  // Care dials: litres of water per plant per day, and scoops of compost per bed per season.
  var DIALS = {
    water: { name: 'Water', unit: 'L a day', min: 0, max: 10, step: 1, start: 2 },
    compost: { name: 'Compost', unit: 'scoops', min: 0, max: 8, step: 1, start: 0 }
  };
  function waterBand(season) { return season === 1 ? [5, 7] : [3, 5]; }    // summer is hot and dry
  var COMPOST_BAND = [2, 4];

  var SEEDLING_NAMES = ['Ghost Pine Sweet', 'Creekside Tart', 'Beaver Red', 'Marsh Gold', 'Station Crisp', 'Heron Russet'];

  // ── State ─────────────────────────────────────────────────
  function newFood() {
    var g = { water: DIALS.water.start, compost: DIALS.compost.start, plots: [], seq: 0, seedlings: 0 };
    for (var i = 0; i < GARDEN.beds + GARDEN.trees; i++) g.plots.push(emptyPlot(i));
    var lk = looks(g, 0); g.lookKey = lk.key; g.lookLine = lk.line;
    return { energy: START.energy, money: START.money, pack: copy(START.pack), seeds: copy(START.seeds),
      garden: g, hungerSaid: 0, eaten: 0, picked: 0 };
  }
  function emptyPlot(i) { return { i: i, spot: i < GARDEN.beds ? 'bed' : 'tree', kind: null }; }
  function copy(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }

  // Fill in what an older save is missing (saves from before the garden keep working).
  function ensure(state) {
    if (!state.food || typeof state.food.energy !== 'number' || !state.food.garden || !Array.isArray(state.food.garden.plots))
      state.food = newFood();
    return state.food;
  }

  // ── Energy ────────────────────────────────────────────────
  // what: 'idle' | 'foot' | 'canoe' | 'act'. Returns 'hungry' or 'empty' when a line is crossed.
  function drain(food, what, dt) {
    var before = food.energy;
    food.energy = Math.max(0, food.energy - (DRAIN[what] || DRAIN.idle) * dt);
    if (before >= HUNGRY && food.energy < HUNGRY) return 'hungry';
    if (before > 0 && food.energy === 0) return 'empty';
    return null;
  }
  function speedFactor(food) { return food.energy <= 0 ? 0.55 : food.energy < HUNGRY ? 0.8 : 1; }
  function actFactor(food) { return food.energy <= 0 ? 1.5 : 1; }
  function mood(food) { return food.energy <= 0 ? 'empty' : food.energy < HUNGRY ? 'hungry' : food.energy >= 70 ? 'full' : 'ok'; }

  function eat(food, id) {
    var it = ITEMS[id];
    if (!it || !(food.pack[id] > 0)) return null;
    if (food.energy >= MAX) return { full: true };
    food.pack[id]--;
    if (!food.pack[id]) delete food.pack[id];
    var gain = Math.min(it.energy, MAX - food.energy);
    food.energy += gain;
    food.eaten++;
    return { gain: gain, item: it };
  }

  function buy(food, id) {
    var it = ITEMS[id] || SEEDS[id];
    if (!it || !it.price) return { ok: false, why: 'Not for sale.' };
    if (food.money < it.price) return { ok: false, why: 'Not enough money. Pay comes at the end of each season.' };
    food.money -= it.price;
    var bag = ITEMS[id] ? food.pack : food.seeds;
    bag[id] = (bag[id] || 0) + 1;
    return { ok: true, item: it };
  }

  function payFor(state) { return PAY.base + PAY.perRegion * Math.max(0, state.held.filter(function (n) { return n < 7; }).length - 1); }
  function payday(state) { var f = ensure(state), p = payFor(state); f.money += p; return p; }

  // ── Garden care ───────────────────────────────────────────
  function band(v, b) { return v < b[0] ? v - b[0] : v > b[1] ? v - b[1] : 0; }   // <0 too little, >0 too much
  function waterOff(g, season) { return band(g.water, waterBand(season)); }
  function compostOff(g) { return band(g.compost, COMPOST_BAND); }
  function waterFactor(g, season) { var d = waterOff(g, season); return Math.max(0.3, 1 - 0.15 * Math.abs(d)); }
  function compostFactor(g) {
    var d = compostOff(g);
    return d < 0 ? Math.max(0.5, 1 + 0.2 * d) : Math.max(0.4, 1 - 0.15 * d);
  }
  function careFactor(g, season) { return waterFactor(g, season) * compostFactor(g); }

  // What the plants look like (the clue; never the answer). Used for the art and the pop-ups.
  function looks(g, season) {
    if (season === 3) return { key: 'dormant', line: 'Resting for winter under straw and snow. No growing until spring.' };
    var w = waterOff(g, season), c = compostOff(g);
    if (w <= -2) return { key: 'wilt', line: 'The leaves droop by afternoon and the soil is dry and cracked.' };
    if (w >= 2) return { key: 'soggy', line: 'The soil is soggy, water sits in puddles, and the lower leaves are turning yellow.' };
    if (c >= 2) return { key: 'burnt', line: 'The leaf edges look brown and crisp, as if they were burnt.' };
    if (c <= -2) return { key: 'pale', line: 'The leaves are pale green and the plants are small.' };
    if (w < 0) return { key: 'dryish', line: 'The top of the soil dries out fast. A few leaves sag at midday.' };
    if (w > 0) return { key: 'wettish', line: 'The soil stays damp all day. One or two lower leaves are yellow.' };
    if (c < 0) return { key: 'palish', line: 'The leaves are a slightly pale green.' };
    if (c > 0) return { key: 'edgy', line: 'A few leaf tips are brown.' };
    return { key: 'good', line: 'Firm, dark green leaves. The plants look strong.' };
  }

  // ── Plants ────────────────────────────────────────────────
  function plant(food, i, seedId) {
    var g = food.garden, p = g.plots[i], sd = SEEDS[seedId];
    if (!p || p.kind) return { ok: false, why: 'Something is already growing there.' };
    if (!sd || !(food.seeds[seedId] > 0)) return { ok: false, why: 'You have none of those.' };
    if (sd.spot !== p.spot) return { ok: false, why: sd.spot === 'tree' ? 'Apple trees need a tree spot.' : 'Strawberries go in a bed.' };
    food.seeds[seedId]--;
    if (!food.seeds[seedId]) delete food.seeds[seedId];
    var np = { i: i, spot: p.spot, kind: sd.plant, g: 0, uid: ++g.seq };
    if (sd.plant === 'straw') { np.fruit = 0; np.ripe = 0; np.from = 'seed'; }
    else {
      np.ripe = 0; np.set = 0;
      if (sd.variety) { np.variety = sd.variety; np.grafted = true; np.g = APPLE.sapling; }
      else { np.variety = SEEDLING_NAMES[g.seedlings % SEEDLING_NAMES.length] + (g.seedlings >= SEEDLING_NAMES.length ? ' ' + (Math.floor(g.seedlings / SEEDLING_NAMES.length) + 1) : ''); g.seedlings++; np.grafted = false; }
    }
    g.plots[i] = np;
    return { ok: true, plot: np };
  }
  function dig(food, i) { var p = food.garden.plots[i]; if (!p || !p.kind) return false; food.garden.plots[i] = emptyPlot(i); return true; }

  function stage(p) {
    if (!p.kind) return { key: 'empty', name: p.spot === 'tree' ? 'Empty tree spot' : 'Empty bed', frac: 0 };
    if (p.kind === 'straw') {
      if (p.g < STRAW.sprout) return { key: 'seed', name: 'Seed', frac: p.g / STRAW.grown };
      if (p.g < STRAW.young) return { key: 'sprout', name: 'Sprout', frac: p.g / STRAW.grown };
      if (p.g < STRAW.grown) return { key: 'young', name: 'Young plant', frac: p.g / STRAW.grown };
      return { key: 'grown', name: p.ripe ? 'Ripe berries' : p.fruit < STRAW.cycle / 2 ? 'In flower' : 'Green berries', frac: 1, cycle: p.fruit / STRAW.cycle };
    }
    var mat = p.grafted ? APPLE.matureGraft : APPLE.matureSeed;
    if (p.g < APPLE.sprout) return { key: 'seed', name: 'Seed', frac: p.g / mat };
    if (p.g < APPLE.sapling) return { key: 'sprout', name: 'Seedling', frac: p.g / mat };
    if (p.g < mat) return { key: 'young', name: 'Young tree', frac: p.g / mat };
    return { key: 'grown', name: p.ripe ? 'Ripe apples' : p.set ? 'Apples growing' : 'Grown tree', frac: 1 };
  }
  function isGrownApple(p) { return p.kind === 'apple' && p.g >= (p.grafted ? APPLE.matureGraft : APPLE.matureSeed); }

  // Another grown apple tree of a different variety (so its pollen can set fruit).
  function hasPollenPartner(g, p) {
    return g.plots.some(function (q) { return q !== p && isGrownApple(q) && q.variety !== p.variety; });
  }

  // Time passes over the garden: one daylight phase ended (phase 0–3, season 0–3).
  // Returns a list of event lines for toasts.
  function growPhase(food, phase, season, rand) {
    var g = food.garden, out = [];
    var lk = looks(g, season); g.lookKey = lk.key; g.lookLine = lk.line;   // what the plants show now (changes after time passes)
    if (season === 3) return out;                      // winter: dormant
    var light = PHASE_LIGHT[phase];
    if (!light) return out;                            // night: no light, no photosynthesis
    var rate = light * careFactor(g, season);          // a full season at best care = 4 points
    g.plots.forEach(function (p) {
      if (!p.kind) return;
      p.g += rate;
      if (p.kind === 'straw' && p.g >= STRAW.grown) {
        var before = p.ripe;
        if (p.ripe < STRAW.maxRipe) { p.fruit += rate; if (p.fruit >= STRAW.cycle) { p.fruit -= STRAW.cycle; p.ripe++; } }
        if (!before && p.ripe) out.push('🍓 Ripe strawberries in the garden.');
      }
    });
    // Runners: a grown strawberry in summer may root a clone in an empty bed.
    if (season === 1) {
      g.plots.filter(function (p) { return p.kind === 'straw' && p.g >= STRAW.grown; }).forEach(function (p) {
        var empty = g.plots.filter(function (q) { return q.spot === 'bed' && !q.kind; });
        if (!empty.length || rand() > 0.3 * rate) return;
        var q = empty[0];
        g.plots[q.i] = { i: q.i, spot: 'bed', kind: 'straw', g: STRAW.young, fruit: 0, ripe: 0, from: 'runner', parent: p.uid, uid: ++g.seq };
        out.push('🌱 A strawberry runner rooted in bed ' + (q.i + 1) + '. The new plant is a clone of its parent.');
      });
    }
    return out;
  }

  // A season ended (from = the season that ended, 0–3). Apples: blossom in spring, fruit set over summer,
  // ripe in fall; apples left on the tree by spring become windfalls for the deer.
  function seasonTurn(food, from) {
    var g = food.garden, out = [];
    g.plots.forEach(function (p) {
      if (p.kind !== 'apple') return;
      if (from === 0 && isGrownApple(p)) {
        var cross = hasPollenPartner(g, p);
        p.set = cross ? APPLE.cropCross : APPLE.cropAlone;
        p.crossed = cross;
        out.push(cross ? '🌸 The ' + p.variety + ' tree blossomed and the bees carried pollen from your other variety. A full crop is setting.'
          : '🌸 The ' + p.variety + ' tree blossomed, but only a few apples set. Apple blossoms need pollen from a different variety.');
      }
      if (from === 1 && p.set) { p.ripe = p.set; p.set = 0; out.push('🍎 Ripe apples on the ' + p.variety + ' tree.'); }
      if (from === 3 && p.ripe) { p.ripe = 0; out.push('🦌 Deer and grouse ate the windfall apples you left on the tree.'); }
    });
    return out;
  }

  // Time passed on the clock, from (season, phase) to (season, phase), seasons counted from the start.
  // Every phase that ended grows the garden; every season that ended turns the apples.
  function passTime(food, s0, p0, s1, p1, rand) {
    var out = [], s = s0, p = p0, guard = 0;
    while ((s < s1 || (s === s1 && p < p1)) && guard++ < 400) {
      out = out.concat(growPhase(food, p, s % 4, rand));
      if (p === 3) { out = out.concat(seasonTurn(food, s % 4)); s++; p = 0; } else p++;
    }
    return out;
  }

  function pick(food, i) {
    var p = food.garden.plots[i];
    if (!p || !p.kind || !p.ripe) return null;
    var id = p.kind === 'straw' ? 'berries' : 'apple', n = p.ripe;
    food.pack[id] = (food.pack[id] || 0) + n;
    p.ripe = 0;
    food.picked += n;
    return { id: id, n: n };
  }

  var FOOD = { START: START, PAY: PAY, DRAIN: DRAIN, HUNGRY: HUNGRY, MAX: MAX, ITEMS: ITEMS, SEEDS: SEEDS,
    STRAW: STRAW, APPLE: APPLE, PHASE_LIGHT: PHASE_LIGHT, GARDEN: GARDEN, DIALS: DIALS, COMPOST_BAND: COMPOST_BAND,
    waterBand: waterBand, newFood: newFood, ensure: ensure, drain: drain, speedFactor: speedFactor, actFactor: actFactor,
    mood: mood, eat: eat, buy: buy, payFor: payFor, payday: payday, waterFactor: waterFactor, compostFactor: compostFactor,
    careFactor: careFactor, looks: looks, plant: plant, dig: dig, stage: stage, isGrownApple: isGrownApple,
    hasPollenPartner: hasPollenPartner, growPhase: growPhase, seasonTurn: seasonTurn, passTime: passTime, pick: pick };

  if (typeof module !== 'undefined' && module.exports) module.exports = FOOD;
  else { root.VR = root.VR || {}; root.VR.food = FOOD; }
})(this);
