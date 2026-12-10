/* Valley Ranger · model.js  (batch 4: R1 and R2; batch 5: R3, R4 and the wetland's beaver pond;
   batch 6: R5, R6 and the wetland's loosestrife; R7 holds a steady stub until batch 7)
   No DOM; runs in Node. Every random draw uses the seeded generator below.

   One season, for each held region that has a model (design §6.2):
     1. Abiotic meters move halfway to a target set by the dials, the living things and events.
     2. Producers grow towards a carrying capacity K set by the meters, minus what eats them.
     3. The 10% rule: a consumer's K = 100 × habitat × min(1, food energy ÷ need), where the
        food energy of each prey = its abundance × 0.10 × 10^(levels between them), capped at 2.
        So a grazer gets its prey's energy one for one, and a top predator needs far more prey.
     4. Predation, with a handling term (prey ÷ (prey + 15)) so no predator wipes out its prey.
     5. Poison moves along food-web arrows (R2): predators that eat poisoned squirrels die too.
     6. Floor: below 5 a species is gone from that region until a restoration job brings it back.
   Region Health = 50 × Biodiversity + 30 × Services + 20 × Integrity (design §6.3).
     Biodiversity: each journal species counts min(1, a ÷ 35); species at risk count twice.
     Services: the region's services (clean water, flood storage, pest control…) and the town's
       side (people are part of the ecosystem, so a dial that ignores the town costs health too).
     Integrity: 1 − damage (lagged), × the share of species still present.
   Unheld regions do not step ("another ranger" keeps them steady). Regions without a model yet
   (R5–R7 until batches 6–7) keep the batch 2 stub: a fixed start with a seeded drift of ±2.
   Batch 5: R3 prairie (cattle stocking, fence wire), R4 boreal (cut lines, old-growth set-aside),
   and once the boreal is held, the wetland's beaver pond floods the road (pond leveller) and a
   drought hits the first summer after (design §6.5): the pond's stored water carries the marsh through.
   Batch 6: R5 foothills (guard dogs, wolf removal, the lightning fire, prescribed burns), R6 Rockies
   (visitor limit, rust-resistant whitebark seedlings), and once the foothills are held, purple
   loosestrife reaches the wetland on boats (boat wash; leaf beetles from a field job).

   Limits (design §18): scores 0–100, not counts; 10% is a fixed share; a lost species returns
   only by restoration; events are scheduled; sweet spots are simplified; costs show as support. */
(function (root) {
  'use strict';

  function rng(seed) {                       // mulberry32
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  // 1 inside [b, c], falling to 0 at a and at d (a habitat that needs "not too much, not too little")
  function band(v, a, b, c, d) { return v < a || v > d ? 0 : v < b ? (v - a) / (b - a) : v > c ? (d - v) / (d - c) : 1; }
  function r1(v) { return Math.round(v * 10) / 10; }

  var START_RH = { 1: 62, 2: 64, 3: 66, 4: 63, 5: 65, 6: 66, 7: 52 };
  var FLOOR = 5;
  var BIO_FULL = 80;          // a species counts fully towards Biodiversity at 80 or more

  // Trophic level of each thing that is eaten or eats (omnivores sit between).
  var LEVEL = {
    willow: 0, cattail: 0, fescue: 0, aspen: 0, algae: 0,
    insects: 1, grasshopper: 1, mayfly: 1, moose: 1, beaver: 1, mallard: 1, elk: 1, muleDeer: 1,
    groundSquirrel: 1, smallMammals: 1,
    smallFish: 2, leopardFrog: 2, warbler: 2, bullTrout: 2, swainsons: 2, badger: 2, coyote: 2, magpie: 1.5,
    heron: 3,
    sage: 0, lichen: 0, spruce: 0, blackSpruce: 0,
    pronghorn: 1, sharptail: 1, caribou: 1, hare: 1, redSquirrel: 1,
    burrowingOwl: 2, ferruginous: 2, wolf: 2, lynx: 2,
    fireweed: 0, berries: 0, whitebark: 0, meadow: 0,
    bighorn: 1, pika: 1, nutcracker: 1, grizzly: 1.8, goldenEagle: 2,
    cottonwood: 0, grass: 0, rattlesnake: 2, hornedLizard: 2
  };

  // ── Region models ─────────────────────────────────────────
  // species: journal species (Biodiversity counts these; risk: at risk, counts twice).
  // groups: hidden food groups (not in the journal).
  // eats: diet weights. hab(mt, a, d): habitat 0–1. need: food energy for a full K.
  // target(mt, a, d, ev): where each meter is heading this season. town(...): the people side.
  var R = {};

  // R1 Wetland and creek · the campground (setback, sites)
  R[1] = {
    species: ['willow', 'cattail', 'moose', 'beaver', 'mallard', 'mayfly', 'bullTrout', 'leopardFrog', 'warbler', 'heron', 'fungi', 'bacteria'],
    risk: { bullTrout: 1, leopardFrog: 1 },
    groups: ['algae', 'insects', 'smallFish'],
    start: { willow: 62, cattail: 58, moose: 50, beaver: 55, mallard: 55, mayfly: 60, bullTrout: 40, leopardFrog: 35,
      warbler: 58, heron: 45, fungi: 65, bacteria: 65, algae: 60, insects: 68, smallFish: 55 },
    meters: { water: 70, creekTemp: 40, waterQuality: 66, nutrients: 66, edge: 60, damage: 25, loosestrife: 0, roadFlood: 0, beetles: 0, washLine: 0 },
    producers: {
      willow:  function (mt) { return 92 * Math.sqrt(mt.water / 100) * (1 - 0.35 * mt.damage / 100); },
      cattail: function (mt) { return 92 * mt.water / 100 * (1 - mt.loosestrife / 100) * (0.55 + 0.45 * mt.edge / 100) * (0.6 + 0.4 * mt.waterQuality / 100); },
      algae:   function (mt) { return 30 + 0.5 * mt.nutrients; }
    },
    consumers: {
      insects:     { eats: { cattail: 0.5, willow: 0.2, algae: 0.3 }, hab: function () { return 0.9; }, need: 50 },
      mayfly:      { eats: { algae: 1 }, hab: function (mt) { return mt.waterQuality / 100 * clamp((75 - mt.creekTemp) / 30, 0, 1); }, need: 45 },
      moose:       { eats: { willow: 1 }, hab: function () { return 0.6; }, need: 55 },
      beaver:      { eats: { willow: 1 }, hab: function (mt) { return clamp(mt.water / 60, 0, 1) * 0.85; }, need: 55 },
      mallard:     { eats: { cattail: 0.6, insects: 0.4 }, hab: function (mt) { return (0.35 + 0.65 * mt.edge / 100) * mt.water / 100 * 1.2; }, need: 50 },
      smallFish:   { eats: { mayfly: 0.5, insects: 0.5 }, hab: function (mt) { return mt.waterQuality / 100; }, need: 50 },
      leopardFrog: { eats: { insects: 1 }, hab: function (mt) { return Math.pow(mt.edge / 100, 1.2) * Math.pow(mt.waterQuality / 100, 1.5) * 0.85; }, need: 50 },
      warbler:     { eats: { insects: 1 }, hab: function (mt, a) { return 0.2 + 0.7 * a.willow / 100; }, need: 50 },
      bullTrout:   { eats: { mayfly: 0.4, smallFish: 0.6 }, hab: function (mt) { return clamp((62 - mt.creekTemp) / 22, 0, 1) * mt.waterQuality / 100; }, need: 50 },
      heron:       { eats: { smallFish: 0.6, leopardFrog: 0.4 }, hab: function (mt) { return 0.7 * mt.water / 100 + 0.1; }, need: 50 }
    },
    // who is eaten, and how hard (per unit of eater): the predation rate
    rate: { willow: 0.10, cattail: 0.05, algae: 0.05, insects: 0.08, mayfly: 0.10, smallFish: 0.10, leopardFrog: 0.06 },
    decomposers: ['fungi', 'bacteria'],
    target: function (mt, a, d, ev) {
      var runoff = clamp(1 - d.setback / 100, 0, 1);                       // sites near the water wash soil and litter in
      var trample = clamp((d.sites - 40) / 40, 0, 1) * (0.6 + 0.4 * runoff); // too many sites trample the banks
      var p = pond(a, d, ev);
      return {
        edge: 100 * clamp(d.setback / 110, 0, 1),
        damage: 100 * (0.5 * runoff + 0.5 * trample),
        waterQuality: 88 - 32 * runoff - 30 * trample + 10 * (a.willow / 100 - 0.75),
        creekTemp: 22 + 32 * (1 - a.willow / 100) + 16 * (1 - mt.water / 100),
        water: p.water,
        roadFlood: p.flood,
        nutrients: 40 + 0.4 * (a.fungi + a.bacteria) / 2
      };
    },
    // a flooded road: the county traps beavers to stop it (removing the keystone species)
    direct: function (mt, a, d) { return { beaver: 0.3 * mt.roadFlood / 100 }; },
    // Purple loosestrife (batch 6, design §7 R5 wetland dial). Once the foothills are held, seeds
    // arrive on boats at the launch: the boat wash stops most of them (8 points a season with no wash).
    // It spreads by 20% a season in open marsh; thick cattails hold it back (a healthy marsh resists
    // an invader), and released leaf beetles eat it down. Past 90% coverage the launch lines are long.
    events: function (mt, a, d, ev) {
      if (!ev || !ev.loose) { mt.washLine = 0; return; }
      var L = mt.loosestrife, w = clamp((d.boatWash || 0) / 100, 0, 1);
      var grow = 0.22 * (1 - 0.7 * w) * (1 - L / 100) - 0.2 * a.cattail / 100 - 0.16 * mt.beetles / 100;
      mt.loosestrife = clamp(L + 8 * Math.pow(1 - w, 1.5) + grow * L, 0, 100);
      mt.washLine = clamp((w * 100 - 90) * 10, 0, 100);
    },
    town: function (mt, a, d) {
      return 92 - 0.9 * Math.max(0, d.setback - 140) - 1.6 * Math.max(0, 30 - d.sites) - 0.6 * mt.roadFlood - 0.25 * mt.washLine;
    },
    services: function (mt, a, town) {
      var clean = (mt.waterQuality + a.willow + (100 - mt.creekTemp)) / 300;
      return 0.5 * clean + 0.5 * town / 100;
    },
    solved: function (mt, a) { return mt.waterQuality >= 70 && a.leopardFrog >= 30; },
    solvedText: 'Water quality 70 or more and leopard frogs 30 or more'
  };

  // The beaver pond (design §7 R4 wetland dial, §6.5 drought). Before the boreal is held the dam
  // holds the pond at 38 + 0.6 × beavers. Once it is held the beavers raise the dam (38 + 0.5 × beavers
  // + 28) and the pond backs up over the road (above 90), unless the leveller pipe drains it (0.5 per
  // cm of depth). In a drought the
  // pond loses 30, but a full pond (its stored water) cuts that to 10.
  function pond(a, d, ev) {
    var level = 38 + 0.6 * a.beaver;
    if (!ev || !ev.pond) return { water: level, flood: 0 };
    level = 38 + 0.5 * a.beaver + 28 - 0.5 * (d.leveller || 0);
    var flood = clamp((level - 90) * 6, 0, 100);
    var water = Math.min(level, 90);
    if (ev.drought) water -= 30 - 20 * clamp((level - 50) / 24, 0, 1);
    return { water: water, flood: flood };
  }

  // R2 Parkland and Pine Bend · ground squirrels (bait, perches)
  R[2] = {
    species: ['fescue', 'aspen', 'elk', 'groundSquirrel', 'grasshopper', 'muleDeer', 'swainsons', 'badger', 'coyote', 'magpie', 'bacteria'],
    risk: {},
    groups: ['smallMammals'],
    start: { fescue: 60, aspen: 62, elk: 52, groundSquirrel: 68, grasshopper: 65, muleDeer: 52, swainsons: 38, badger: 38,
      coyote: 55, magpie: 62, bacteria: 65, smallMammals: 70 },
    meters: { nutrients: 66, poison: 40, damage: 40, hunt: 12, pests: 35 },
    producers: {
      fescue: function (mt) { return 90 * mt.nutrients / 100 + 10; },
      aspen:  function (mt) { return 85 * mt.nutrients / 100 + 10; }
    },
    consumers: {
      grasshopper:    { eats: { fescue: 1 }, hab: function () { return 0.75; }, need: 50 },
      groundSquirrel: { eats: { fescue: 1 }, hab: function () { return 0.85; }, need: 45, fast: 0.7 },
      smallMammals:   { eats: { fescue: 1 }, hab: function () { return 0.8; }, need: 50 },
      elk:            { eats: { fescue: 0.6, aspen: 0.4 }, hab: function () { return 0.6; }, need: 55 },
      muleDeer:       { eats: { fescue: 0.4, aspen: 0.6 }, hab: function () { return 0.6; }, need: 55 },
      swainsons:      { eats: { groundSquirrel: 0.7, grasshopper: 0.3 }, hab: function (mt) { return 0.45 + 0.5 * mt.hunt / 100; }, need: 45, poison: 0.7, fast: 0.25 },
      badger:         { eats: { groundSquirrel: 0.9, smallMammals: 0.1 }, hab: function () { return 0.8; }, need: 45, poison: 0.9, fast: 0.25 },
      coyote:         { eats: { groundSquirrel: 0.4, smallMammals: 0.6 }, hab: function () { return 0.8; }, need: 45, poison: 0.4, fast: 0.3 },
      magpie:         { eats: { grasshopper: 0.4, fescue: 0.4, groundSquirrel: 0.2 }, hab: function () { return 0.8; }, need: 50, poison: 0.2 }
    },
    rate: { fescue: 0.06, aspen: 0.06, grasshopper: 0.08, groundSquirrel: 0.34, smallMammals: 0.1 },
    // perch poles give hawks a lookout over the open fields: they catch more squirrels
    boost: function (mt, eater) { return eater === 'swainsons' ? 0.4 + 1.2 * mt.hunt / 100 : 1; },
    decomposers: ['bacteria'],
    target: function (mt, a, d) {
      return {
        poison: d.bait,
        hunt: 100 * clamp(d.perches / 16, 0, 1),
        damage: d.bait,
        pests: clamp((a.groundSquirrel - 45) * 2.5, 0, 100),
        nutrients: 45 + 0.35 * a.bacteria
      };
    },
    // bait kills squirrels outright (and costs nothing up front); the town counts crop damage
    direct: function (mt, a, d) { return { groundSquirrel: 0.45 * d.bait / 100 }; },
    town: function (mt, a, d) {
      return 92 - 0.9 * mt.pests - 2.5 * Math.max(0, d.perches - 20);
    },
    services: function (mt, a, town) {
      var pest = 1 - mt.pests / 100;
      var food = (a.fescue + a.aspen + mt.nutrients) / 300;
      return 0.25 * pest + 0.25 * food + 0.5 * town / 100;
    },
    solved: function (mt, a) { return mt.poison <= 20 && a.swainsons >= 50 && a.badger >= 35 && a.groundSquirrel <= 60; },
    solvedText: 'Poison out of the food web (20 or less), Swainson\'s hawks 50 or more, badgers 35 or more, ground squirrels 60 or less'
  };

  // R3 Prairie · the grazing lease (cattle stocking, fence bottom wire)
  // grassHeight is in cm (the state art: tall ≥ 46, mixed 15–45, short < 15). Cattle graze a share
  // of the fescue each season (1.1% per head per section), so the grass sets how many it can feed.
  // Burrowing owls and pronghorn need some short grass; sharp-tailed grouse need some cover.
  // Pronghorn crawl under fences (they don't jump): the bottom wire sets their access to winter range.
  R[3] = {
    species: ['fescue', 'sage', 'grasshopper', 'groundSquirrel', 'pronghorn', 'sharptail', 'burrowingOwl', 'ferruginous', 'badger', 'coyote', 'bacteria'],
    risk: { burrowingOwl: 1, ferruginous: 1 },
    groups: ['smallMammals'],
    start: { fescue: 30, sage: 62, grasshopper: 70, groundSquirrel: 62, pronghorn: 38, sharptail: 40, burrowingOwl: 24, ferruginous: 34,
      badger: 42, coyote: 52, bacteria: 58, smallMammals: 50 },
    meters: { grassHeight: 10, nutrients: 55, access: 30, damage: 50 },
    producers: {
      fescue: function (mt) { return 30 + 70 * mt.nutrients / 100; },
      sage:   function (mt, a, d) { return 40 + 0.8 * d.stocking; }        // cattle leave the sage: it spreads where grass is grazed down
    },
    consumers: {
      grasshopper:    { eats: { fescue: 1 }, hab: function (mt) { return 0.5 + 0.4 * (1 - Math.min(1, mt.grassHeight / 60)); }, need: 45 },
      groundSquirrel: { eats: { fescue: 1 }, hab: function (mt) { return 0.45 + 0.45 * (1 - Math.min(1, mt.grassHeight / 70)); }, need: 40, fast: 0.7 },
      smallMammals:   { eats: { fescue: 1 }, hab: function (mt) { return 0.3 + 0.6 * Math.min(1, mt.grassHeight / 40); }, need: 45 },
      pronghorn:      { eats: { fescue: 0.6, sage: 0.4 }, hab: function (mt) { return (0.15 + 0.85 * mt.access / 100) * (0.35 + 0.65 * band(mt.grassHeight, 4, 16, 45, 80)); }, need: 45 },
      sharptail:      { eats: { fescue: 0.5, sage: 0.3, grasshopper: 0.2 }, hab: function (mt) { return 0.25 + 0.65 * band(mt.grassHeight, 6, 25, 60, 95); }, need: 45 },
      burrowingOwl:   { eats: { grasshopper: 0.6, smallMammals: 0.4 }, hab: function (mt, a) { return (0.3 + 0.7 * Math.min(1, a.groundSquirrel / 45)) * (0.2 + 0.8 * band(mt.grassHeight, 2, 10, 35, 60)); }, need: 40, fast: 0.3 },
      ferruginous:    { eats: { groundSquirrel: 0.85, smallMammals: 0.15 }, hab: function () { return 0.75; }, need: 40, fast: 0.25 },
      badger:         { eats: { groundSquirrel: 0.9, smallMammals: 0.1 }, hab: function () { return 0.8; }, need: 45, fast: 0.25 },
      coyote:         { eats: { groundSquirrel: 0.3, smallMammals: 0.5, pronghorn: 0.2 }, hab: function () { return 0.8; }, need: 45, fast: 0.3 }
    },
    rate: { fescue: 0.05, sage: 0.04, grasshopper: 0.08, groundSquirrel: 0.25, smallMammals: 0.1, pronghorn: 0.03 },
    decomposers: ['bacteria'],
    direct: function (mt, a, d) { return { fescue: 0.011 * d.stocking }; },
    target: function (mt, a, d) {
      return {
        grassHeight: 0.8 * a.fescue - 0.7 * d.stocking + 8,
        access: 100 * clamp((d.wire - 8) / 36, 0, 1),
        damage: clamp((d.stocking - 18) * 4.5, 0, 100) + 0.3 * clamp(20 - d.wire, 0, 20),
        nutrients: 38 + 0.35 * a.bacteria - 0.15 * mt.damage
      };
    },
    // ranch income falls with few cattle; calves slip under a high wire; thin cattle on bare ground cost the ranch too
    town: function (mt, a, d) {
      return 92 - 3 * Math.max(0, 15 - d.stocking) - 3 * Math.max(0, d.wire - 48) - 0.6 * Math.max(0, 15 - mt.grassHeight);
    },
    services: function (mt, a, town) {
      var forage = Math.min(1, mt.grassHeight / 35), soil = mt.nutrients / 100;
      return 0.25 * forage + 0.25 * soil + 0.5 * town / 100;
    },
    solved: function (mt, a) { return mt.grassHeight >= 15 && mt.grassHeight <= 50 && a.pronghorn >= 45 && a.burrowingOwl >= 30; },
    solvedText: 'Grass 15–50 cm (take half, leave half), pronghorn 45 or more, burrowing owls 30 or more'
  };

  // R4 Boreal forest · caribou and the cut lines (line restoration, old-growth set-aside), and back
  // in the wetland the beaver pond (pond leveller). New lines are cut each year for wells and roads,
  // so the restoration rate sets where the lines settle. Wolves travel the open lines into the
  // caribou range: their hunting there × (1 + 2 × lines/100) (design §6.2). Moose like the young
  // forest on cutblocks and lines, so more moose feed more wolves.
  R[4] = {
    species: ['spruce', 'blackSpruce', 'aspen', 'lichen', 'moose', 'hare', 'caribou', 'redSquirrel', 'wolf', 'lynx', 'fungi', 'bacteria'],
    risk: { caribou: 1 },
    groups: [],
    start: { spruce: 58, blackSpruce: 60, aspen: 66, lichen: 42, moose: 58, hare: 62, caribou: 30, redSquirrel: 58, wolf: 52, lynx: 44,
      fungi: 60, bacteria: 60 },
    meters: { cover: 46, lines: 70, nutrients: 60, damage: 60 },
    producers: {
      spruce:      function (mt) { return 30 + 0.65 * mt.cover; },
      blackSpruce: function (mt) { return 35 + 0.6 * mt.cover; },
      aspen:       function (mt) { return 40 + 0.4 * (100 - mt.cover) + 0.2 * mt.lines; },
      lichen:      function (mt) { return 12 + 0.85 * mt.cover; }
    },
    consumers: {
      hare:        { eats: { aspen: 1 }, hab: function () { return 0.85; }, need: 50, fast: 0.6 },
      moose:       { eats: { aspen: 1 }, hab: function (mt) { return 0.45 + 0.35 * (1 - mt.cover / 100) + 0.15 * mt.lines / 100; }, need: 55 },
      caribou:     { eats: { lichen: 1 }, hab: function (mt) { return 0.25 + 0.75 * mt.cover / 100; }, need: 50, fast: 0.25 },
      redSquirrel: { eats: { spruce: 0.7, blackSpruce: 0.3 }, hab: function () { return 0.85; }, need: 50 },
      wolf:        { eats: { moose: 0.55, caribou: 0.15, hare: 0.3 }, hab: function () { return 0.8; }, need: 45, fast: 0.3 },
      lynx:        { eats: { hare: 1 }, hab: function (mt) { return 0.45 + 0.4 * mt.cover / 100; }, need: 45, fast: 0.3 }
    },
    rate: { aspen: 0.06, spruce: 0.03, blackSpruce: 0.03, lichen: 0.06, hare: 0.12, moose: 0.08, caribou: 0.08, redSquirrel: 0.05 },
    decomposers: ['fungi', 'bacteria'],
    // wolves hunting along the lines: the extra caribou they take each season
    direct: function (mt, a) { return { caribou: 0.06 * (a.wolf / 50) * (1 + 2 * mt.lines / 100) }; },
    target: function (mt, a, d) {
      return {
        lines: 88 * (1 - 0.88 * clamp(d.lineRestore / 12, 0, 1)),
        cover: 28 + 64 * clamp(d.setAside / 80, 0, 1),
        damage: 0.5 * mt.lines + 0.5 * (100 - mt.cover),
        nutrients: 40 + 0.4 * (a.fungi + a.bacteria) / 2
      };
    },
    // forestry and oil field jobs: restoring past ~12 km or setting aside past ~80% costs support
    town: function (mt, a, d) {
      return 92 - 2.8 * Math.max(0, d.lineRestore - 12) - 1.5 * Math.max(0, d.setAside - 80);
    },
    services: function (mt, a, town) {
      var forest = (mt.cover + (100 - mt.lines)) / 200;
      return 0.5 * forest + 0.5 * town / 100;
    },
    // the wetland is part of this problem: the road dry and the pond holding water
    solved: function (mt, a, m) {
      var w = m && m.reg && m.reg[1] ? m.reg[1].mt : { roadFlood: 0, water: 60 };
      return a.caribou >= 40 && mt.lines <= 35 && w.roadFlood <= 15 && w.water >= 45;
    },
    solvedText: 'Caribou 40 or more, cut lines 35 or less, and in the wetland the road dry (flooding 15 or less) and the pond 45 or more'
  };

  // R5 Foothills · Box K's wolves (human change) and the lightning fire (natural change).
  // Wolves: guard dogs and fencing keep calves safe; wolf removal saves a few calves but takes the
  // fear away, so elk crowd the creek, trample its banks and browse the willow down (elk browsing on
  // willow × (1 − 0.68 × fear), design §6.2), the creek warms and muddies, and the bull trout and
  // mayflies fall (the cascade).
  // Fire (events): the lightning fire comes the first summer after the foothills are held. The share
  // left to burn sets the burn area and how much of the fuel it clears; past 80% it reaches the town
  // edge. Fuel builds 2.5 a season; prescribed burns each spring take 1.8 per ha (up to 16 ha), and
  // past about 20 ha the deer lose their cover for a season. Fully put out, the fuel builds until a
  // big fire. Succession on the burn: fresh (1), fireweed (2), young aspen (3), mosaic (4).
  R[5] = {
    species: ['willow', 'aspen', 'spruce', 'fireweed', 'elk', 'muleDeer', 'mayfly', 'bullTrout', 'wolf', 'grizzly', 'bacteria'],
    risk: { bullTrout: 1, grizzly: 1 },
    groups: ['algae', 'berries'],
    start: { willow: 56, aspen: 55, spruce: 72, fireweed: 16, elk: 58, muleDeer: 50, mayfly: 55, bullTrout: 36, wolf: 46, grizzly: 30,
      bacteria: 60, algae: 55, berries: 32 },
    meters: { creekTemp: 46, waterQuality: 70, nutrients: 60, fuel: 72, burnArea: 0, burnStage: 0, burnAge: 0, townEdge: 0,
      calves: 45, fear: 100, coverLoss: 0, damage: 45 },
    producers: {
      willow:   function () { return 92; },
      aspen:    function (mt) { return 46 + 40 * mt.burnArea / 100 * [0, 0.2, 0.5, 1, 0.8][mt.burnStage]; },
      spruce:   function (mt) { return 86 - 0.25 * mt.burnArea - 0.9 * Math.max(0, mt.burnArea - 75); },
      fireweed: function (mt) { return 12 + 82 * mt.burnArea / 100 * [0, 0.55, 1, 0.65, 0.45][mt.burnStage]; },
      berries:  function (mt) { return 24 + 60 * mt.burnArea / 100 * [0, 0.2, 0.7, 1, 1][mt.burnStage]; },
      algae:    function (mt) { return 30 + 0.5 * mt.nutrients; }
    },
    consumers: {
      mayfly:    { eats: { algae: 1 }, hab: function (mt) { return mt.waterQuality / 100 * clamp((75 - mt.creekTemp) / 30, 0, 1); }, need: 45 },
      elk:       { eats: { willow: 0.45, aspen: 0.2, fireweed: 0.35 }, hab: function () { return 0.78; }, need: 55 },
      muleDeer:  { eats: { willow: 0.2, aspen: 0.4, fireweed: 0.4 }, hab: function (mt) { return 0.7 * (1 - 0.6 * mt.coverLoss / 100); }, need: 55 },
      bullTrout: { eats: { mayfly: 1 }, hab: function (mt) { return clamp((62 - mt.creekTemp) / 22, 0, 1) * mt.waterQuality / 100; }, need: 45 },
      wolf:      { eats: { elk: 0.7, muleDeer: 0.3 }, hab: function () { return 0.85; }, need: 45, fast: 0.3 },
      grizzly:   { eats: { berries: 0.5, fireweed: 0.15, elk: 0.35 }, hab: function () { return 0.75; }, need: 45, fast: 0.2 }
    },
    rate: { willow: 1.5, aspen: 0.12, fireweed: 0.1, berries: 0.06, algae: 0.05, mayfly: 0.08, elk: 0.1, muleDeer: 0.08 },
    // elk browse the creek willow freely when there are no wolves to fear (design §6.2 step 5)
    boost: function (mt, eater, prey) { return eater === 'elk' && prey === 'willow' ? 1 - 0.68 * mt.fear / 100 : 1; },
    decomposers: ['bacteria'],
    events: function (mt, a, d, ev) {
      var spring = ev && ev.season === 0;
      mt.fear = 100 * clamp((a.wolf - 10) / 35, 0, 1);      // elk change where they feed as soon as the wolves change
      mt.fuel = clamp(mt.fuel + 2.5, 0, 100);
      mt.townEdge *= 0.85;
      mt.coverLoss *= 0.5;
      if (spring) {
        var p = d.prescribed || 0;
        mt.fuel = clamp(mt.fuel - 1.8 * Math.min(p, 16), 0, 100);
        mt.coverLoss = Math.max(mt.coverLoss, clamp((p - 19) * 9, 0, 100));
      }
      if (ev && ev.fire) {
        var big = ev.fire === 'big', share = big ? 100 : clamp(d.burnShare || 0, 0, 100);
        var area = big ? 100 : 5 + 0.95 * share;
        mt.fuel = clamp(mt.fuel * (1 - 0.92 * area / 100), 0, 100);
        mt.burnArea = Math.max(area, mt.burnArea * 0.5);
        mt.burnAge = 0;
        mt.townEdge = big ? 100 : Math.max(mt.townEdge, clamp((share - 80) * 5, 0, 100));
      } else if (mt.burnArea > 0) mt.burnAge = Math.min(40, mt.burnAge + 1);
      mt.burnStage = mt.burnArea < 3 ? 0 : mt.burnAge < 2 ? 1 : mt.burnAge < 6 ? 2 : mt.burnAge < 12 ? 3 : 4;
    },
    direct: function (mt, a, d) { return { wolf: 0.9 * (d.wolfRemoval || 0) / 100 }; },
    target: function (mt, a, d) {
      var browse = clamp((60 - a.willow) * 2.2, 0, 100);
      var risk = clamp((mt.fuel - 35) / 50, 0, 1) * 100;
      var crowd = (1 - mt.fear / 100) * clamp(a.elk / 50, 0, 1) * 100;     // elk crowd the creek banks with no wolves about
      return {
        calves: 85 * clamp(a.wolf / 50, 0, 1) * (1 - 0.95 * clamp((d.guard || 0) / 55, 0, 1)),
        creekTemp: 18 + 48 * (1 - a.willow / 100) + 0.15 * mt.townEdge,
        waterQuality: 86 - 0.3 * browse - 0.3 * crowd - 0.4 * Math.max(0, mt.burnArea - 85) - 0.2 * mt.townEdge,
        damage: 0.45 * risk + 0.25 * mt.townEdge + 0.3 * browse + 0.25 * crowd + 0.2 * mt.coverLoss,
        nutrients: 40 + 0.35 * a.bacteria + 0.1 * mt.burnArea * (mt.burnStage >= 1 && mt.burnStage <= 2 ? 1 : 0)
      };
    },
    // Dale counts his calves; guard dogs past ~70 cost more than they save; a fire at the town edge
    town: function (mt, a, d) {
      return 92 - 0.55 * mt.calves - 1.4 * Math.max(0, (d.guard || 0) - 70) - 0.55 * mt.townEdge;
    },
    services: function (mt, a, town) {
      var clean = (mt.waterQuality + (100 - mt.creekTemp) + a.willow) / 300;
      var safe = 1 - clamp((mt.fuel - 35) / 50, 0, 1);
      return 0.25 * clean + 0.25 * safe + 0.5 * town / 100;
    },
    // the wetland's loosestrife is part of this problem (it arrived with the foothills)
    solved: function (mt, a, m) {
      var w = m && m.reg && m.reg[1] ? m.reg[1].mt : { loosestrife: 0 };
      return mt.calves <= 15 && a.wolf >= 30 && a.willow >= 48 && mt.burnArea >= 40 && mt.townEdge <= 10 && mt.fuel <= 55 && w.loosestrife <= 20;
    },
    solvedText: 'Calves lost 15 or less with the wolves still there (30 or more), creek willow 48 or more, the fire left to burn 40% or more of the backcountry without reaching town, fuel 55 or less, and in the wetland loosestrife 20% or less'
  };

  // R6 Rockies · visitors and the whitebark pine. Blister rust spreads through the old pines; rust-
  // resistant seedlings build a resistant stand (full rate from 800 a year; past ~1200 there aren't
  // enough good sites, so the extra only costs). Clark's nutcrackers eat the seeds and cache them,
  // which plants the next pines: each needs the other (mutualism). Visitors trample the alpine meadow,
  // and grizzlies and bighorns keep away from busy trails; a low limit costs the town its tourism.
  R[6] = {
    species: ['whitebark', 'bighorn', 'pika', 'nutcracker', 'grizzly', 'goldenEagle', 'bacteria'],
    risk: { whitebark: 1, grizzly: 1 },
    groups: ['meadow', 'smallMammals'],
    start: { whitebark: 46, bighorn: 50, pika: 48, nutcracker: 34, grizzly: 30, goldenEagle: 38, bacteria: 55, meadow: 48, smallMammals: 55 },
    meters: { rust: 56, resist: 0, trampled: 70, disturb: 80, nutrients: 55, damage: 60 },
    producers: {
      whitebark: function (mt, a) { return (22 + 72 * (1 - mt.rust / 100)) * (0.5 + 0.5 * clamp(a.nutcracker / 50, 0, 1)); },
      meadow:    function (mt) { return 92 - 0.65 * mt.trampled; }
    },
    consumers: {
      nutcracker:   { eats: { whitebark: 1 }, hab: function (mt) { return 0.25 + 0.7 * (1 - mt.rust / 100); }, need: 45 },
      pika:         { eats: { meadow: 1 }, hab: function (mt) { return 0.88 - 0.35 * mt.trampled / 100; }, need: 45 },
      bighorn:      { eats: { meadow: 1 }, hab: function (mt) { return 0.82 - 0.3 * mt.disturb / 100; }, need: 50 },
      smallMammals: { eats: { meadow: 0.7, whitebark: 0.3 }, hab: function () { return 0.8; }, need: 45 },
      grizzly:      { eats: { whitebark: 0.4, meadow: 0.3, smallMammals: 0.3 }, hab: function (mt) { return 0.25 + 0.65 * (1 - mt.disturb / 100); }, need: 45, fast: 0.2 },
      goldenEagle:  { eats: { smallMammals: 0.6, pika: 0.2, bighorn: 0.2 }, hab: function () { return 0.8; }, need: 45, fast: 0.25 }
    },
    rate: { whitebark: 0.04, meadow: 0.06, smallMammals: 0.1, pika: 0.06, bighorn: 0.03 },
    decomposers: ['bacteria'],
    events: function (mt, a, d) {
      mt.resist = clamp(mt.resist + 9 * clamp((d.seedlings || 0) / 800, 0, 1), 0, 100);
    },
    target: function (mt, a, d) {
      var v = d.visitors === undefined ? 900 : d.visitors;
      return {
        rust: 72 * (1 - 0.72 * mt.resist / 100),
        trampled: clamp((v - 300) / 6.5, 0, 100),
        disturb: clamp((v - 260) / 6, 0, 100),
        damage: 0.5 * mt.trampled + 0.5 * mt.rust,
        nutrients: 40 + 0.35 * a.bacteria
      };
    },
    town: function (mt, a, d) {
      var v = d.visitors === undefined ? 900 : d.visitors;
      return 92 - 0.12 * Math.max(0, 275 - v) - 0.012 * Math.max(0, (d.seedlings || 0) - 1200);
    },
    services: function (mt, a, town) {
      return 0.5 * (a.whitebark + a.meadow) / 200 + 0.5 * town / 100;
    },
    solved: function (mt, a) { return mt.rust <= 50 && a.nutcracker >= 35 && mt.trampled <= 25 && a.grizzly >= 30; },
    solvedText: 'Blister rust 50% or less and falling, nutcrackers 35 or more, the alpine meadow trampled 25% or less, grizzlies 30 or more'
  };

  // R7 Coulee Bend · a badlands river valley already in trouble (batch 7). The dam upstream holds back
  // the spring flood. Plains cottonwoods only start on fresh, wet sand that a spring flood lays down,
  // so with no flood the old trees die with no young ones to replace them (disturbance renews habitat).
  //   Spring: the release (% of a natural flood) lays down fresh sand bars: (release − 30) × 1.4, more in
  //   a seeded flood year (a big snowpack). Above 90% the riverside road floods (85% in a flood year).
  //   Seedlings take on the fresh sand in spring and summer; cattle on the flats trample them (past
  //   about 12 head per section), and 12% of the seedlings a season grow into young trees.
  //   The old stand loses about 1 a season (old age) and is only renewed by young trees.
  // Grazing on the flats: few cattle leave the grass tall and thick (the lizard needs open ground; the
  // ranch loses income); many cattle graze it short, trample seedlings and spread sage (as R3).
  // Road crossings (culverts with guide fences) cut the rattlesnakes killed on the road; past 6 they
  // only cost the county.
  R[7] = {
    species: ['cottonwood', 'sage', 'rattlesnake', 'hornedLizard', 'goldenEagle', 'bacteria'],
    // the lizard is at risk; the cottonwood also counts twice, because the riverside forest is the problem
    risk: { hornedLizard: 1, cottonwood: 1 },
    groups: ['grass', 'insects', 'smallMammals'],
    start: { cottonwood: 52, sage: 60, rattlesnake: 34, hornedLizard: 26, goldenEagle: 40, bacteria: 55, grass: 40, insects: 60, smallMammals: 58 },
    meters: { floodPulse: 10, sand: 4, seedlings: 2, cottonYoung: 6, oldStand: 66, grassHeight: 14, roadKill: 70, riverRoad: 0,
      nutrients: 55, damage: 55, wetYear: 0 },
    producers: {
      cottonwood: function (mt) { return 18 + 0.5 * mt.oldStand + 0.6 * mt.cottonYoung; },
      sage:       function (mt, a, d) { return 40 + 0.8 * (d.flatsGrazing === undefined ? 28 : d.flatsGrazing); },
      grass:      function (mt) { return 30 + 70 * mt.nutrients / 100; }
    },
    consumers: {
      insects:      { eats: { grass: 0.7, sage: 0.3 }, hab: function () { return 0.85; }, need: 45 },
      smallMammals: { eats: { grass: 0.8, sage: 0.2 }, hab: function (mt) { return 0.4 + 0.5 * Math.min(1, mt.grassHeight / 30); }, need: 45 },
      rattlesnake:  { eats: { smallMammals: 1 }, hab: function (mt) { return 0.9 * (1 - 0.75 * mt.roadKill / 100); }, need: 40, fast: 0.3 },
      // open ground between the grass tufts, but not cattle trampling the slopes and their eggs
      hornedLizard: { eats: { insects: 1 }, hab: function (mt, a, d) { var g = d.flatsGrazing === undefined ? 28 : d.flatsGrazing;
        return (0.15 + 0.75 * band(mt.grassHeight, 4, 14, 40, 70)) * (1 - 0.8 * clamp((g - 14) / 16, 0, 1)); }, need: 40, fast: 0.3 },
      goldenEagle:  { eats: { smallMammals: 0.85, rattlesnake: 0.15 }, hab: function () { return 0.8; }, need: 45, fast: 0.25 }
    },
    rate: { grass: 0.06, sage: 0.04, insects: 0.08, smallMammals: 0.1, rattlesnake: 0.03 },
    decomposers: ['bacteria'],
    events: function (mt, a, d, ev) {
      var f = clamp(d.flood === undefined ? 10 : d.flood, 0, 100), g = d.flatsGrazing === undefined ? 28 : d.flatsGrazing;
      var spring = ev && ev.season === 0, wet = !!(ev && ev.wetYear);
      var trample = clamp((g - 12) / 20, 0, 1);
      mt.wetYear = spring && wet ? 100 : 0;
      if (spring) {
        mt.floodPulse = f;
        mt.sand = clamp(Math.max(mt.sand * 0.5, Math.min(70, (f - 30) * 1.4) * (wet ? 1.25 : 1)), 0, 100);
        mt.riverRoad = clamp((f - (wet ? 85 : 90)) * 9, 0, 100);
        // a flood far bigger than the valley floor can hold scours away the young seedlings on the bars
        mt.seedlings *= 1 - clamp((f - 86) / 20, 0, 0.7);
      } else {
        mt.sand *= 0.6;                       // the bars dry out and grass over
        mt.riverRoad *= 0.55;                 // the washed-out road takes the summer to repair
      }
      if (ev && (ev.season === 0 || ev.season === 1)) mt.seedlings = clamp(mt.seedlings + 0.4 * mt.sand * (1 - 0.8 * trample), 0, 100);
      var grow = 0.12 * mt.seedlings;
      mt.seedlings = clamp(mt.seedlings * (1 - 0.1 - 0.35 * trample) - grow, 0, 100);
      mt.cottonYoung = clamp(mt.cottonYoung * (0.985 - 0.04 * trample) + grow, 0, 100);
      mt.oldStand = clamp(mt.oldStand - 1 + 0.02 * mt.cottonYoung, 15, 100);
    },
    direct: function (mt, a, d) { return { grass: 0.011 * (d.flatsGrazing === undefined ? 28 : d.flatsGrazing) }; },
    target: function (mt, a, d) {
      var g = d.flatsGrazing === undefined ? 28 : d.flatsGrazing, c = d.crossings === undefined ? 0 : d.crossings;
      return {
        grassHeight: 0.85 * a.grass - 0.9 * g + 2,            // badlands grass is thinner than the fescue prairie
        roadKill: 80 * (1 - clamp(c / 5, 0, 1)) + 6,
        damage: 0.4 * (100 - mt.cottonYoung) * (mt.oldStand < 50 ? 1 : 0.6) + clamp((g - 14) * 3, 0, 60) + 0.15 * mt.roadKill + 0.3 * mt.riverRoad,
        nutrients: 38 + 0.35 * a.bacteria + 0.12 * mt.sand
      };
    },
    // ranch income falls with few cattle; a flooded riverside road; culverts past 6 cost the county
    town: function (mt, a, d) {
      var g = d.flatsGrazing === undefined ? 28 : d.flatsGrazing, c = d.crossings === undefined ? 0 : d.crossings;
      return 92 - 3 * Math.max(0, 8 - g) - 0.9 * mt.riverRoad - 3 * Math.max(0, c - 6);
    },
    // shade and bank-holding roots by the river, forage on the flats, a road that stays open
    services: function (mt, a, town) {
      var river = (a.cottonwood + (100 - mt.riverRoad)) / 200, forage = Math.min(1, mt.grassHeight / 25);
      return 0.35 * river + 0.15 * forage + 0.5 * town / 100;
    },
    solved: function (mt, a) { return mt.cottonYoung >= 30 && a.rattlesnake >= 40 && a.hornedLizard >= 30 && mt.riverRoad <= 10; },
    solvedText: 'Young cottonwoods 30 or more, rattlesnakes 40 or more, short-horned lizards 30 or more, and the riverside road open (flooding 10 or less)'
  };

  // Which meters each dial moves (the station shows their last 4 seasons). Abundances or meters.
  var DIAL_METERS = {
    setback: [['waterQuality', 'Water quality'], ['leopardFrog', 'Leopard frogs']],
    sites: [['waterQuality', 'Water quality'], ['town', 'Town support']],
    bait: [['swainsons', 'Swainson\'s hawks'], ['groundSquirrel', 'Ground squirrels']],
    perches: [['swainsons', 'Swainson\'s hawks'], ['groundSquirrel', 'Ground squirrels']],
    stocking: [['grassHeight', 'Grass height'], ['burrowingOwl', 'Burrowing owls']],
    wire: [['pronghorn', 'Pronghorn'], ['town', 'Town support']],
    lineRestore: [['lines', 'Cut lines'], ['caribou', 'Caribou']],
    setAside: [['lichen', 'Lichen'], ['caribou', 'Caribou']],
    leveller: [['water', 'Pond water'], ['roadFlood', 'Road flooding']],
    guard: [['calves', 'Calves lost'], ['town', 'Town support']],
    wolfRemoval: [['wolf', 'Wolves'], ['willow', 'Creek willow']],
    burnShare: [['fuel', 'Fire fuel'], ['fireweed', 'Fireweed']],
    prescribed: [['fuel', 'Fire fuel'], ['muleDeer', 'Mule deer']],
    boatWash: [['loosestrife', 'Loosestrife'], ['cattail', 'Cattails']],
    visitors: [['trampled', 'Meadow trampled'], ['grizzly', 'Grizzlies']],
    seedlings: [['rust', 'Blister rust'], ['whitebark', 'Whitebark pine']],
    flood: [['cottonYoung', 'Young cottonwoods'], ['riverRoad', 'Road flooding']],
    flatsGrazing: [['grassHeight', 'Grass height'], ['hornedLizard', 'Short-horned lizards']],
    crossings: [['roadKill', 'Snakes killed on the road'], ['rattlesnake', 'Rattlesnakes']]
  };

  // ── State ─────────────────────────────────────────────────
  function regionState(n) {
    var c = R[n], a = {}, mt = {};
    for (var k in c.start) a[k] = c.start[k];
    for (var q in c.meters) mt[q] = c.meters[q];
    return { a: a, mt: mt, town: 80, streak: 0, solvedRun: 0, since: 0, gone: {}, back: {} };
  }

  function newModel(seed) {
    var rh = {}, reg = {};
    for (var k in START_RH) rh[k] = START_RH[k];
    var m = { seed: seed >>> 0, step: 0, rh: rh, support: 60, history: [], reg: reg, meters: {}, events: {} };
    for (var n in R) { reg[n] = regionState(+n); rh[n] = r1(health(m, +n, reg[n].town)); }
    flatMeters(m, [1]);
    return m;
  }

  // Older saves (batch 2 stub) have no region state: add it.
  function upgrade(m) {
    if (!m.reg) m.reg = {};
    if (!m.events) m.events = {};
    if (!m.meters) m.meters = {};
    for (var n in R) {
      if (!m.reg[n]) { m.reg[n] = regionState(+n); continue; }
      var rs = m.reg[n], c = R[n];
      for (var q in c.meters) if (rs.mt[q] === undefined) rs.mt[q] = c.meters[q];      // meters added in later batches
      for (var k in c.start) if (rs.a[k] === undefined) rs.a[k] = c.start[k];
    }
    return m;
  }

  function dialsFor(dials) {
    var d = {};
    var D = (root.VR && root.VR.data && root.VR.data.DIALS) || {};
    for (var id in D) d[id] = D[id].start;
    for (var k in dials) d[k] = dials[k];
    return d;
  }

  // ── One season ────────────────────────────────────────────
  // ctx: { held: [region numbers], season: 0–3 (the season that just ended) }
  function stepSeason(m, dials, ctx) {
    upgrade(m);
    var rand = rng(m.seed + m.step * 7919);
    var held = (ctx && ctx.held) || [1];
    var season = ctx && ctx.season !== undefined ? ctx.season : m.step % 4;
    var d = dialsFor(dials || {});
    var before = {}, after = {}, prevA = {};
    var winter = hardWinter(m, held, season);
    var ev = pondEvents(m, held, season);
    var fe = fireEvents(m, held, season);
    ev.season = season;
    ev.loose = held.indexOf(5) >= 0;          // loosestrife reaches the wetland with the foothills
    ev.fire = fe.fire;
    ev.wetYear = wetYear(m, held, season);    // Coulee Bend's flood year (design §6.5)
    for (var i = 0; i < held.length; i++) {
      var n = held[i];
      before[n] = m.rh[n];
      if (R[n]) {
        var rs = m.reg[n];
        prevA[n] = snapshot(rs);
        stepRegion(R[n], rs, d, winter, ev);
        rs.since++;
        m.rh[n] = r1(health(m, n, rs.town));
      } else {
        m.rh[n] = r1(clamp(m.rh[n] + (rand() * 4 - 2), 0, 100));
      }
    }
    // solved after every region has stepped (R4's problem reads the wetland)
    for (var j = 0; j < held.length; j++) {
      var nn = held[j];
      if (R[nn]) {
        var rj = m.reg[nn];
        rj.solvedRun = R[nn].solved(rj.mt, rj.a, m) ? rj.solvedRun + 1 : 0;
      }
    }
    for (i = 0; i < held.length; i++) {
      n = held[i];
      var tgt = targetOf(n);
      var rsx = m.reg[n];
      if (rsx) rsx.streak = m.rh[n] >= tgt ? rsx.streak + 1 : 0;
      after[n] = m.rh[n];
    }
    m.support = r1(supportOf(m, held));
    m.step++;
    flatMeters(m, held);
    var rec = { step: m.step, season: season, rh: after, support: m.support, mt: {}, dials: {} };
    for (var dk in (dials || {})) if (typeof dials[dk] === 'number') rec.dials[dk] = dials[dk];   // batch 7c: the teacher report's dial history
    held.forEach(function (n) { if (R[n]) rec.mt[n] = snapshot(m.reg[n]); });
    m.history.push(rec);
    if (m.history.length > 400) m.history.shift();
    if (ev.droughtEnd) m.events.droughtEndWater = r1(m.reg[1].mt.water);
    if (fe.fire) { m.events.fires = (m.events.fires || []).concat([{ step: m.step, kind: fe.fire, share: fe.fire === 'big' ? 100 : d.burnShare }]); }
    return { before: before, after: after, biggest: biggestChange(m, before, after, prevA, held), winter: winter,
      drought: ev.drought, droughtNext: droughtNext(m, held, season), droughtEnd: ev.droughtEnd,
      fire: fe.fire, fireNext: fireNext(m, held, season), loosestrifeFirst: fe.looseFirst,
      wetYear: ev.wetYear, wetNext: wetNext(m, held, season) };
  }

  // The lightning fire (design §6.5: "R5, always"): the first summer at least one season after the
  // foothills are held. After it, a summer with the fuel at 85 or more brings a big fire (what years
  // of putting every fire out leads to). Seasons: 0 spring, 1 summer, 2 fall, 3 winter.
  function fireEvents(m, held, season) {
    var e = m.events;
    if (held.indexOf(5) < 0) return { fire: null };
    var first = false;
    if (e.r5At === undefined) { e.r5At = m.step; first = true; }
    var fire = null;
    if (!e.lightningDone && season === 1 && m.step >= e.r5At + 1) { e.lightningDone = true; fire = 'lightning'; }
    else if (e.lightningDone && season === 1 && m.reg[5] && m.reg[5].mt.fuel >= 85) fire = 'big';
    return { fire: fire, looseFirst: first };
  }
  // Next season's fire forecast: 'lightning' (fire season coming), 'big' (fuel built up), or null.
  function fireNext(m, held, season) {
    var e = m.events;
    if (held.indexOf(5) < 0 || (season + 1) % 4 !== 1) return null;
    if (!e.lightningDone) return m.step >= (e.r5At === undefined ? m.step : e.r5At) + 1 ? 'lightning' : null;
    return m.reg[5] && m.reg[5].mt.fuel >= 80 ? 'big' : null;
  }

  // Coulee Bend's flood year (design §6.5, seeded): a big snowpack spring, the first one or two years
  // after Coulee Bend is held, then every third year. A flood year lays down more sand, and the
  // riverside road floods at a lower release (85% instead of 90%).
  function wetYear(m, held, season) {
    var e = m.events;
    if (held.indexOf(7) < 0) return false;
    if (e.r7At === undefined) { e.r7At = m.step; e.wetFirst = Math.floor(m.step / 4) + 1 + Math.floor(rng(m.seed ^ 0x7C0B)() * 2); }
    if (season !== 0) return false;
    var year = Math.floor(m.step / 4);
    var hit = year >= e.wetFirst && (year - e.wetFirst) % 3 === 0;
    if (hit) e.lastWet = m.step;
    return hit;
  }
  function wetNext(m, held, season) {
    var e = m.events;
    if (held.indexOf(7) < 0 || e.wetFirst === undefined || (season + 1) % 4 !== 0) return false;
    var year = Math.floor((m.step + 1) / 4);
    return year >= e.wetFirst && (year - e.wetFirst) % 3 === 0;
  }

  // The beaver pond and the drought (design §6.5: "1 summer in R4, always"). The pond backs up once
  // the boreal is held. The drought is the first summer at least one season later, and lasts the
  // summer and the fall. Seasons: 0 spring, 1 summer, 2 fall, 3 winter (the season being stepped).
  function pondEvents(m, held, season) {
    var e = m.events;
    if (held.indexOf(4) < 0) return { pond: false, drought: false };
    if (e.r4At === undefined) e.r4At = m.step;
    if (!e.droughtDone && season === 1 && m.step >= e.r4At + 1) { e.droughtDone = true; e.droughtLeft = 2; e.droughtAt = m.step; }
    var dr = e.droughtLeft > 0;
    if (dr) e.droughtLeft--;
    return { pond: true, drought: dr, droughtEnd: dr && e.droughtLeft === 0 };
  }
  // Will next season be the drought's first? (the forecast on the season card and the news)
  function droughtNext(m, held, season) {
    var e = m.events;
    return held.indexOf(4) >= 0 && !e.droughtDone && (season + 1) % 4 === 1 && m.step >= (e.r4At === undefined ? m.step : e.r4At) + 1;
  }

  function snapshot(rs) {
    var o = { town: r1(rs.town) };
    for (var k in rs.a) o[k] = r1(rs.a[k]);
    for (var q in rs.mt) o[q] = r1(rs.mt[q]);
    return o;
  }

  function stepRegion(c, rs, d, winter, ev) {
    var a = rs.a, mt = rs.mt, k;
    // 0. events that set meters outright (fire, loosestrife arriving, seedlings planted)
    if (c.events) c.events(mt, a, d, ev);
    // 1. abiotic first
    var tg = c.target(mt, a, d, ev);
    for (k in tg) mt[k] = clamp(mt[k] + 0.5 * (clamp(tg[k], 0, 100) - mt[k]), 0, 100);
    // eaten this season (computed from last season's numbers, so the order of species doesn't matter)
    var loss = {};
    for (var eater in c.consumers) {
      if (rs.gone[eater]) continue;
      var e = c.consumers[eater];
      for (var p in e.eats) {
        if (!(p in a) || rs.gone[p]) continue;
        var boost = c.boost ? c.boost(mt, eater, p) : 1;
        var rate = (c.rate[p] || 0.06) * e.eats[p] * boost;
        loss[p] = (loss[p] || 0) + rate * (a[eater] / 100) * a[p] * (a[p] / (a[p] + 15));
      }
    }
    var next = {};
    var direct = c.direct ? c.direct(mt, a, d) : {};
    // 2. producers: logistic growth towards K from the meters (cattle grazing comes off directly)
    for (var pr in c.producers) {
      var K = clamp(c.producers[pr](mt, a, d), 0, 100);
      next[pr] = a[pr] + 0.6 * a[pr] * (1 - a[pr] / Math.max(1, K)) - (loss[pr] || 0) - (direct[pr] || 0) * a[pr];
    }
    // 3–5. consumers: K from habitat × food energy (10% rule), predation, poison
    for (var cn in c.consumers) {
      var co = c.consumers[cn];
      var food = 0;
      for (var f in co.eats) {
        if (!(f in a) || rs.gone[f]) continue;
        var gap = (LEVEL[cn] || 1) - (LEVEL[f] || 0);
        food += co.eats[f] * a[f] * Math.min(2, 0.10 * Math.pow(10, gap));
      }
      var Kc = 100 * clamp(co.hab(mt, a, d), 0, 1) * Math.min(1, food / co.need);
      var speed = co.fast || 0.4;
      var v = a[cn] + speed * (Kc - a[cn]) - (loss[cn] || 0);
      if (direct[cn]) v -= direct[cn] * a[cn];
      if (co.poison && mt.poison) v -= co.poison * 1.4 * mt.poison / 100 * a[cn];
      next[cn] = v;
    }
    // decomposers follow the dead matter from the producers
    (c.decomposers || []).forEach(function (dc) {
      var pm = 0, np = 0;
      for (var q in c.producers) { pm += a[q]; np++; }
      var Kd = 20 + 0.75 * pm / np;
      next[dc] = a[dc] + 0.4 * (Kd - a[dc]);
    });
    // hard winter (design §6.5): elk and deer drop; a diverse region drops less
    if (winter) {
      var soft = biodiversity(c, rs) > 0.7 ? 0.5 : 1;
      if ('elk' in next) next.elk -= 10 * soft;
      if ('muleDeer' in next) next.muleDeer -= 8 * soft;
      if ('hare' in next) next.hare -= 15 * soft;
    }
    // 6. floor: gone below 5; a restored species comes back at 8 and is protected for 2 seasons
    for (k in next) {
      var val = clamp(next[k], 0, 100);
      if (rs.gone[k]) { a[k] = 0; continue; }
      if (rs.back[k]) { rs.back[k]--; val = Math.max(val, 8 + 4 * (2 - rs.back[k])); if (!rs.back[k]) delete rs.back[k]; }
      if (val < FLOOR && c.species.indexOf(k) >= 0) { rs.gone[k] = true; val = 0; }
      a[k] = val;
    }
    rs.town = clamp(c.town(mt, a, d), 0, 100);
  }

  // A seeded hard winter from R2 on: the first in year 2 or 3, then about every 3rd year.
  function hardWinter(m, held, season) {
    if (season !== 3 || held.indexOf(2) < 0) return false;
    var ev = m.events;
    var year = Math.floor(m.step / 4);
    if (ev.firstWinter === undefined) ev.firstWinter = year + 1 + Math.floor(rng(m.seed ^ 0x51ED)() * 2);
    var hit = year >= ev.firstWinter && (year - ev.firstWinter) % 3 === 0;
    if (hit) ev.lastWinter = year;
    return hit;
  }

  // ── Region Health ─────────────────────────────────────────
  function biodiversity(c, rs) {
    var s = 0, w = 0;
    c.species.forEach(function (id) {
      var wt = c.risk[id] ? 2 : 1;
      w += wt;
      if (!rs.gone[id]) s += wt * Math.min(1, rs.a[id] / BIO_FULL);
    });
    return s / w;
  }
  function presentFrac(c, rs) {
    var n = 0;
    c.species.forEach(function (id) { if (!rs.gone[id]) n++; });
    return n / c.species.length;
  }
  function parts(m, n) {
    var c = R[n], rs = m.reg[n];
    var bio = biodiversity(c, rs);
    var serv = clamp(c.services(rs.mt, rs.a, rs.town), 0, 1);
    var integ = clamp((1 - rs.mt.damage / 100) * presentFrac(c, rs), 0, 1);
    return { bio: bio, services: serv, integrity: integ };
  }
  function health(m, n) {
    var p = parts(m, n);
    return clamp(50 * p.bio + 30 * p.services + 20 * p.integrity, 0, 100);
  }

  function targetOf(n) {
    var D = root.VR && root.VR.data;
    var r = D && D.REGIONS.filter(function (q) { return q.n === n; })[0];
    return r && r.target ? r.target : 70;
  }

  function supportOf(m, held) {
    var s = 0, k = 0;
    held.forEach(function (n) { if (m.reg[n] && R[n]) { s += m.reg[n].town; k++; } });
    return k ? s / k : 60;
  }

  // Flat view for the state art: the meters and abundances of held regions (newer regions last,
  // so a shared key such as willow reads the wetland unless only the foothills hold it).
  function flatMeters(m, held) {
    var out = {};
    held.slice().sort(function (x, y) { return y - x; }).forEach(function (n) {
      var rs = m.reg[n]; if (!rs || !R[n]) return;
      for (var k in rs.mt) out[k] = r1(rs.mt[k]);
      for (var q in rs.a) out[q] = r1(rs.a[q]);
    });
    if (m.reg[1]) {
      out.frogs = r1(m.reg[1].a.leopardFrog);
      out.creekTemp = r1(m.reg[1].mt.creekTemp);
      out.water = r1(m.reg[1].mt.water);
      out.waterQuality = r1(m.reg[1].mt.waterQuality);
      out.willow = r1(m.reg[1].a.willow);
    }
    if (m.reg[2]) out.hawksOnPoles = m.reg[2].mt.hunt > 20 && m.reg[2].a.swainsons > 25 ? Math.round(m.reg[2].a.swainsons / 20) : 0;
    m.meters = out;
  }

  // ── Plain words for the one biggest change (design §4 "Last season") ──
  var WORDS = {
    leopardFrog: ['More frogs calling at the marsh.', 'Fewer frogs calling at the marsh.'],
    mallard: ['More mallards on the pond.', 'Fewer mallards on the pond.'],
    bullTrout: ['More bull trout in the creek.', 'Fewer bull trout in the creek.'],
    heron: ['The heron is fishing the marsh more often.', 'The heron is seen less at the marsh.'],
    warbler: ['More warblers singing in the willows.', 'Fewer warblers singing in the willows.'],
    willow: ['The creek willow is growing back.', 'The creek willow is thinning.'],
    cattail: ['The cattails are spreading.', 'The cattails are thinning.'],
    beaver: ['More beaver sign along the creek.', 'Less beaver sign along the creek.'],
    mayfly: ['More mayfly larvae under the creek stones.', 'Fewer mayfly larvae under the creek stones.'],
    groundSquirrel: ['More ground squirrels in the hay fields.', 'Fewer ground squirrels in the hay fields.'],
    swainsons: ['More hawks hunting over the fields.', 'Fewer hawks hunting over the fields.'],
    badger: ['More badger diggings in the fields.', 'Fewer badger diggings in the fields.'],
    coyote: ['More coyotes heard at night.', 'Fewer coyotes heard at night.'],
    magpie: ['More magpies around town.', 'Fewer magpies around town.'],
    elk: ['More elk at the field edges.', 'Fewer elk at the field edges.'],
    waterQuality: ['The creek water is cleaner.', 'The creek water is muddier.'],
    water: ['The pond is fuller.', 'The pond is lower.'],
    roadFlood: ['The beaver pond is creeping over the road.', 'The road by the beaver pond is drying out.'],
    grassHeight: ['The prairie grass is growing taller.', 'The prairie grass is grazed shorter.'],
    pronghorn: ['More pronghorn on the flats.', 'Fewer pronghorn on the flats.'],
    burrowingOwl: ['More burrowing owls at the old burrows.', 'Fewer burrowing owls at the old burrows.'],
    sharptail: ['More sharp-tailed grouse on the prairie.', 'Fewer sharp-tailed grouse on the prairie.'],
    ferruginous: ['More ferruginous hawks over the prairie.', 'Fewer ferruginous hawks over the prairie.'],
    caribou: ['More caribou in the old spruce.', 'Fewer caribou in the old spruce.'],
    lichen: ['The lichen is thickening under the old spruce.', 'The lichen is thinning under the spruce.'],
    lines: ['More cut lines are open through the forest.', 'More of the old cut lines are growing back in.'],
    hare: ['More snowshoe hares in the forest.', 'Fewer snowshoe hares in the forest.'],
    wolf: ['More wolf tracks along the cut lines.', 'Fewer wolf tracks along the cut lines.'],
    moose: ['More moose browsing the young forest.', 'Fewer moose in the young forest.'],
    loosestrife: ['More purple loosestrife in the marsh.', 'Less purple loosestrife in the marsh.'],
    calves: ['Dale is losing more calves to wolves.', 'Dale is losing fewer calves.'],
    fireweed: ['Fireweed is spreading over the burn.', 'Less fireweed on the burn.'],
    fuel: ['Dead wood and dry brush are building up in the foothills.', 'Less dead fuel on the forest floor.'],
    bighorn: ['More bighorn sheep on the slopes.', 'Fewer bighorn sheep on the slopes.'],
    pika: ['More pikas calling from the rock piles.', 'Fewer pikas calling from the rock piles.'],
    nutcracker: ['More nutcrackers at the treeline.', 'Fewer nutcrackers at the treeline.'],
    whitebark: ['More young whitebark pines at the treeline.', 'Fewer whitebark pines at the treeline.'],
    rust: ['More rust on the whitebark pines.', 'Less rust on the whitebark pines.'],
    trampled: ['The alpine meadow by the trail is more trampled.', 'The alpine meadow by the trail is growing back.'],
    grizzly: ['More grizzly sign in the high country.', 'Less grizzly sign in the high country.']
  };
  // Region-specific wording where a species lives in more than one region.
  var WORDS_IN = {
    5: { elk: ['More elk along the creek in the foothills.', 'Fewer elk along the foothills creek.'],
      willow: ['The foothills creek willow is growing back.', 'The foothills creek willow is browsed down.'],
      wolf: ['More wolf tracks in the foothills.', 'Fewer wolf tracks in the foothills.'],
      bullTrout: ['More bull trout in the headwaters.', 'Fewer bull trout in the headwaters.'],
      grizzly: ['More grizzly sign in the foothills.', 'Less grizzly sign in the foothills.'] }
  };
  function biggestChange(m, before, after, prevA, held) {
    var best = null, bd = 0;
    held.forEach(function (n) {
      var rs = m.reg[n], pa = prevA[n];
      if (!rs || !pa || !R[n]) return;
      for (var k in WORDS) {
        var now = k in rs.a ? rs.a[k] : rs.mt[k];
        if (now === undefined || pa[k] === undefined) continue;
        var dd = now - pa[k];
        if (Math.abs(dd) > Math.abs(bd)) { bd = dd; best = { region: n, key: k }; }
      }
    });
    if (best && Math.abs(bd) >= 3) {
      var wd = (WORDS_IN[best.region] && WORDS_IN[best.region][best.key]) || WORDS[best.key];
      return { region: best.region, key: best.key, delta: r1(bd), text: wd[bd > 0 ? 0 : 1] };
    }
    var rb = null, rd = 0;
    for (var n in after) { var x = after[n] - before[n]; if (Math.abs(x) > Math.abs(rd)) { rd = x; rb = n; } }
    if (rb === null || Math.abs(rd) < 0.5) return { region: rb === null ? null : +rb, text: 'A quiet season. Nothing changed much.' };
    return { region: +rb, delta: rd, text: null };
  }

  // ── Queries ───────────────────────────────────────────────
  function regionHealth(m, n) { return m.rh[n]; }
  function valleyHealth(m, held) {
    if (!held.length) return 0;
    var s = 0;
    for (var i = 0; i < held.length; i++) s += m.rh[held[i]];
    return Math.round(s / held.length);
  }
  function modelled(n) { return !!R[n]; }
  function abundance(m, n, id) { var rs = m.reg && m.reg[n]; return rs && id in rs.a ? rs.a[id] : null; }
  function isGone(m, n, id) { var rs = m.reg && m.reg[n]; return !!(rs && rs.gone[id]); }
  function regionSpecies(n) { return R[n] ? R[n].species.slice() : []; }
  // Problem progress: solvedRun (seasons in a row the target meters held), streak (RH ≥ target).
  function problem(m, n) {
    var rs = m.reg && m.reg[n];
    if (!rs || !R[n]) return null;
    return { solved: rs.solvedRun >= 2, solvedRun: rs.solvedRun, streak: rs.streak, since: rs.since, text: R[n].solvedText,
      parts: parts(m, n) };
  }
  // A gone species whose habitat is healthy again can be restored (design §9).
  function restorable(m, n) {
    var rs = m.reg && m.reg[n], c = R[n];
    if (!rs || !c) return [];
    var d = dialsFor({});
    return Object.keys(rs.gone).filter(function (id) {
      var co = c.consumers[id];
      if (!co) return true;
      return co.hab(rs.mt, rs.a, d) >= 0.45;
    });
  }
  function restore(m, n, id) {
    var rs = m.reg[n];
    if (!rs || !rs.gone[id]) return false;
    delete rs.gone[id];
    rs.a[id] = 8; rs.back[id] = 2;
    return true;
  }
  // The last k values of a meter, abundance or the town side, for a region (dial sparklines).
  function series(m, n, key, k) {
    return m.history.filter(function (h) { return h.mt && h.mt[n] && h.mt[n][key] !== undefined; })
      .slice(-(k || 4)).map(function (h) { return h.mt[n][key]; });
  }
  function current(m, n, key) {
    var rs = m.reg && m.reg[n]; if (!rs) return null;
    if (key === 'town') return rs.town;
    return key in rs.a ? rs.a[key] : rs.mt[key];
  }

  // The leaf-beetle release (a field job, design §7 R5 wetland dial): beetles stay and eat loosestrife.
  function releaseBeetles(m) { upgrade(m); m.reg[1].mt.beetles = 100; return true; }

  var MODEL = { releaseBeetles: releaseBeetles, rng: rng, newModel: newModel, upgrade: upgrade, stepSeason: stepSeason, regionHealth: regionHealth,
    valleyHealth: valleyHealth, modelled: modelled, abundance: abundance, isGone: isGone, regionSpecies: regionSpecies,
    problem: problem, restorable: restorable, restore: restore, series: series, current: current, parts: parts,
    DIAL_METERS: DIAL_METERS, REGIONS: R, FLOOR: FLOOR, STUB: false };

  if (typeof module !== 'undefined' && module.exports) module.exports = MODEL;
  else (root.VR = root.VR || {}).model = MODEL;
})(this);
