/* Valley Ranger · food.js
   Food and energy: the ranger's energy, seasonal pay, the station supply shelf, and a small strawberry
   bed by the station. Strawberries are the only food, like the wild strawberry in Seed to Seed.
   Rules only, no DOM, so Node tests can run them.
   Science (Plants for Food and Fibre, 7-2-02 to 7-2-05, used in play, never quizzed):
   - plants grow only with light (photosynthesis), so no growth at night or in winter;
   - roots take up water and minerals, not food: too little or too much of either slows growth;
   - the plants use up soil water and minerals, and weeds compete for them, so the bed needs keeping up;
   - a runner roots a clone (asexual reproduction); a seed is a new mix of two parents and grows up slower.
   Relaxed on purpose: nothing dies, nothing spoils, and low energy only slows the ranger down. */
(function (root) {
  'use strict';

  // ── Tables ────────────────────────────────────────────────
  var START = { energy: 80, money: 20, pack: { basket: 2 }, seeds: { strawSeed: 2, runner: 1 } };
  var PAY = { base: 20, perRegion: 5 };                  // dollars at the end of every season
  var DRAIN = { idle: 0.06, foot: 0.24, canoe: 0.3, act: 0.3 };   // energy per second of play (clock running)
  var HUNGRY = 25;                                       // below this the ranger walks slower
  var MAX = 100;

  // Food: strawberries only. `from` is the pop-up: where the food's energy came from (7-1-02, 7-2-03).
  var ITEMS = {
    berries: { name: 'Strawberries from your bed', icon: '🍓', energy: 15, grown: true,
      from: 'A handful from your garden. The plant made their sugar in its leaves from light, water and carbon dioxide.' },
    basket: { name: 'Basket of strawberries', icon: '🧺', price: 6, energy: 30,
      from: 'From a farm near Pine Bend. A farmer kept the plants watered and weeded so you don\'t have to.' }
  };

  var SEEDS = {
    strawSeed: { name: 'Strawberry seeds', icon: '🫘', price: 2, start: 0, from: 'seed',
      pop: 'Tiny seeds. Each one is a new mix of two parents. A seed plant takes over a season to grow up before it fruits.' },
    runner: { name: 'Strawberry runner plant', icon: '🌿', price: 5, start: 3, from: 'farm runner',
      pop: 'A runner rooted at a farm and cut free. It is a clone of the farm plant, already has leaves, and fruits sooner.' }
  };

  // Growth points needed (one point = one daylight unit at full care; a full season gives 4).
  var STRAW = { sprout: 1, young: 3, grown: 5, cycle: 2, maxRipe: 3 };
  var PHASE_LIGHT = [1, 2, 1, 0];                        // dawn, day, dusk, night
  var SPOTS = 3;                                         // one small bed, three plants

  // The soil: water and minerals 0–10, weeds 0–4. The plants do best inside the bands.
  var SOIL = {
    water: { start: 5, band: [4, 7], add: 2, max: 10 },
    minerals: { start: 4, band: [3, 6], add: 2, max: 10 },
    weeds: { start: 0, max: 4 }
  };
  var DRY = [0.6, 1.0, 0.6, 0.2];        // soil water lost as each time of day ends (summer × 1.6)
  var USE = 0.2;                         // minerals each plant takes up in each lit time of day
  var WEED_CHANCE = 0.35;                // a weed comes up in a lit time of day, spring and summer

  // ── State ─────────────────────────────────────────────────
  function newFood() {
    var g = { water: SOIL.water.start, minerals: SOIL.minerals.start, weeds: SOIL.weeds.start, plots: [], seq: 0 };
    for (var i = 0; i < SPOTS; i++) g.plots.push(emptyPlot(i));
    var lk = looks(g, 0); g.lookKey = lk.key; g.lookLine = lk.line;
    return { energy: START.energy, money: START.money, pack: copy(START.pack), seeds: copy(START.seeds),
      garden: g, eaten: 0, picked: 0 };
  }
  function emptyPlot(i) { return { i: i, kind: null }; }
  function copy(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }

  // Fill in what an older save is missing (saves from before the garden keep working).
  function ensure(state) {
    var f = state.food;
    if (!f || typeof f.energy !== 'number' || !f.garden || !Array.isArray(f.garden.plots) || typeof f.garden.minerals !== 'number')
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

  // ── Keeping up the bed ────────────────────────────────────
  function water(food) { var g = food.garden; g.water = Math.min(SOIL.water.max, g.water + SOIL.water.add); return g.water; }
  function compost(food) { var g = food.garden; g.minerals = Math.min(SOIL.minerals.max, g.minerals + SOIL.minerals.add); return g.minerals; }
  function weed(food) { var g = food.garden, n = g.weeds; g.weeds = 0; return n; }

  function band(v, b) { return v < b[0] ? v - b[0] : v > b[1] ? v - b[1] : 0; }   // <0 too little, >0 too much
  function waterOff(g) { return band(g.water, SOIL.water.band); }
  function mineralOff(g) { return band(g.minerals, SOIL.minerals.band); }
  function waterFactor(g) { return Math.max(0.2, 1 - 0.18 * Math.abs(waterOff(g))); }
  function mineralFactor(g) {
    var d = mineralOff(g);
    return d < 0 ? Math.max(0.4, 1 + 0.2 * d) : Math.max(0.4, 1 - 0.15 * d);
  }
  function weedFactor(g) { return 1 - 0.12 * g.weeds; }
  function careFactor(g) { return waterFactor(g) * mineralFactor(g) * weedFactor(g); }

  // What the plants look like (the clue; never the answer). Used for the art and the pop-ups.
  function looks(g, season) {
    if (season === 3) return { key: 'dormant', line: 'Resting for winter under straw and snow. No growing until spring.' };
    var w = waterOff(g), c = mineralOff(g);
    if (w <= -2) return { key: 'wilt', line: 'The leaves droop and the soil is dry and cracked.' };
    if (w >= 2) return { key: 'soggy', line: 'The soil is soggy, water sits in puddles, and the lower leaves are turning yellow.' };
    if (c >= 2) return { key: 'burnt', line: 'The leaf edges look brown and crisp, as if they were burnt.' };
    if (c <= -2) return { key: 'pale', line: 'The leaves are pale green and the plants are small.' };
    if (g.weeds >= 3) return { key: 'weedy', line: 'Weeds are crowding the strawberries and shading their leaves.' };
    if (w < 0) return { key: 'dryish', line: 'The top of the soil dries out fast. A few leaves sag at midday.' };
    if (w > 0) return { key: 'wettish', line: 'The soil stays damp all day. One or two lower leaves are yellow.' };
    if (c < 0) return { key: 'palish', line: 'The leaves are a slightly pale green.' };
    if (c > 0) return { key: 'edgy', line: 'A few leaf tips are brown.' };
    if (g.weeds) return { key: 'weeds', line: 'Healthy leaves, but a few weeds are coming up between the plants.' };
    return { key: 'good', line: 'Firm, dark green leaves. The plants look strong.' };
  }

  // ── Plants ────────────────────────────────────────────────
  function plant(food, i, seedId) {
    var g = food.garden, p = g.plots[i], sd = SEEDS[seedId];
    if (!p || p.kind) return { ok: false, why: 'Something is already growing there.' };
    if (!sd || !(food.seeds[seedId] > 0)) return { ok: false, why: 'You have none of those.' };
    food.seeds[seedId]--;
    if (!food.seeds[seedId]) delete food.seeds[seedId];
    var np = { i: i, kind: 'straw', g: sd.start, fruit: 0, ripe: 0, from: sd.from, uid: ++g.seq };
    g.plots[i] = np;
    return { ok: true, plot: np };
  }
  function dig(food, i) { var p = food.garden.plots[i]; if (!p || !p.kind) return false; food.garden.plots[i] = emptyPlot(i); return true; }
  function planted(g) { return g.plots.filter(function (p) { return p.kind; }).length; }

  function stage(p) {
    if (!p.kind) return { key: 'empty', name: 'Empty spot', frac: 0 };
    if (p.g < STRAW.sprout) return { key: 'seed', name: 'Seed', frac: p.g / STRAW.grown };
    if (p.g < STRAW.young) return { key: 'sprout', name: 'Sprout', frac: p.g / STRAW.grown };
    if (p.g < STRAW.grown) return { key: 'young', name: 'Young plant', frac: p.g / STRAW.grown };
    return { key: 'grown', name: p.ripe ? 'Ripe berries' : p.fruit < STRAW.cycle / 2 ? 'In flower' : 'Green berries', frac: 1, cycle: p.fruit / STRAW.cycle };
  }

  // Time passes over the garden: one time of day ended (phase 0–3, season 0–3).
  // Returns a list of event lines for toasts.
  function growPhase(food, phase, season, rand) {
    var g = food.garden, out = [];
    var lk = looks(g, season); g.lookKey = lk.key; g.lookLine = lk.line;   // what the plants show now (changes after time passes)
    if (season === 3) return out;                      // winter: frozen, dormant
    var n = planted(g);
    // the soil dries (faster in summer, a little more with plants and weeds drinking from it)
    g.water = Math.max(0, g.water - DRY[phase] * (season === 1 ? 1.6 : 1) * (n ? 1 : 0.6) - 0.05 * g.weeds);
    var light = PHASE_LIGHT[phase];
    if (!light) return out;                            // night: no light, no photosynthesis
    if (season <= 1 && g.weeds < SOIL.weeds.max && rand() < WEED_CHANCE) g.weeds++;
    var rate = light * careFactor(g);                  // a full season at best care = 4 points
    g.plots.forEach(function (p) {
      if (!p.kind) return;
      p.g += rate;
      if (p.g >= STRAW.grown) {
        var before = p.ripe;
        if (p.ripe < STRAW.maxRipe) { p.fruit += rate; if (p.fruit >= STRAW.cycle) { p.fruit -= STRAW.cycle; p.ripe++; } }
        if (!before && p.ripe) out.push('🍓 Ripe strawberries in the garden.');
      }
    });
    g.minerals = Math.max(0, g.minerals - USE * n * (light > 1 ? 1.5 : 1));   // the plants take up minerals as they grow
    // Runners: a grown plant in summer may root a clone in an empty spot.
    if (season === 1) {
      g.plots.filter(function (p) { return p.kind && p.g >= STRAW.grown; }).forEach(function (p) {
        var empty = g.plots.filter(function (q) { return !q.kind; });
        if (!empty.length || rand() > 0.3 * rate) return;
        var q = empty[0];
        g.plots[q.i] = { i: q.i, kind: 'straw', g: STRAW.young, fruit: 0, ripe: 0, from: 'runner', parent: p.uid, uid: ++g.seq };
        out.push('🌱 A strawberry runner rooted in spot ' + (q.i + 1) + '. The new plant is a clone of its parent.');
      });
    }
    return out;
  }

  // Time passed on the clock, from (season, phase) to (season, phase), seasons counted from the start.
  function passTime(food, s0, p0, s1, p1, rand) {
    var out = [], s = s0, p = p0, guard = 0;
    while ((s < s1 || (s === s1 && p < p1)) && guard++ < 400) {
      out = out.concat(growPhase(food, p, s % 4, rand));
      if (p === 3) { s++; p = 0; } else p++;
    }
    return out;
  }

  function pick(food, i) {
    var p = food.garden.plots[i];
    if (!p || !p.kind || !p.ripe) return null;
    var n = p.ripe;
    food.pack.berries = (food.pack.berries || 0) + n;
    p.ripe = 0;
    food.picked += n;
    return { id: 'berries', n: n };
  }

  var FOOD = { START: START, PAY: PAY, DRAIN: DRAIN, HUNGRY: HUNGRY, MAX: MAX, ITEMS: ITEMS, SEEDS: SEEDS,
    STRAW: STRAW, PHASE_LIGHT: PHASE_LIGHT, SPOTS: SPOTS, SOIL: SOIL, DRY: DRY, USE: USE, WEED_CHANCE: WEED_CHANCE,
    newFood: newFood, ensure: ensure, drain: drain, speedFactor: speedFactor, actFactor: actFactor,
    mood: mood, eat: eat, buy: buy, payFor: payFor, payday: payday, water: water, compost: compost, weed: weed,
    waterFactor: waterFactor, mineralFactor: mineralFactor, weedFactor: weedFactor, careFactor: careFactor,
    looks: looks, plant: plant, dig: dig, planted: planted, stage: stage, growPhase: growPhase, passTime: passTime, pick: pick };

  if (typeof module !== 'undefined' && module.exports) module.exports = FOOD;
  else { root.VR = root.VR || {}; root.VR.food = FOOD; }
})(this);
