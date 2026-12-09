/* Valley Ranger · model.js  (batch 4: R1 and R2; batch 5: R3, R4 and the wetland's beaver pond; R5–R7 hold a steady stub)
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
    burrowingOwl: 2, ferruginous: 2, wolf: 2, lynx: 2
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
    meters: { water: 70, creekTemp: 40, waterQuality: 66, nutrients: 66, edge: 60, damage: 25, loosestrife: 0, roadFlood: 0 },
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
    town: function (mt, a, d) {
      return 92 - 0.9 * Math.max(0, d.setback - 140) - 1.6 * Math.max(0, 30 - d.sites) - 0.6 * mt.roadFlood;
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
    leveller: [['water', 'Pond water'], ['roadFlood', 'Road flooding']]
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
    for (var n in R) if (!m.reg[n]) m.reg[n] = regionState(+n);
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
    for (var i = 0; i < held.length; i++) {
      var n = held[i];
      before[n] = m.rh[n];
      if (R[n]) {
        var rs = m.reg[n];
        prevA[n] = snapshot(rs);
        stepRegion(R[n], rs, d, winter, n === 1 ? ev : null);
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
    var rec = { step: m.step, season: season, rh: after, support: m.support, mt: {} };
    held.forEach(function (n) { if (R[n]) rec.mt[n] = snapshot(m.reg[n]); });
    m.history.push(rec);
    if (m.history.length > 400) m.history.shift();
    if (ev.droughtEnd) m.events.droughtEndWater = r1(m.reg[1].mt.water);
    return { before: before, after: after, biggest: biggestChange(m, before, after, prevA, held), winter: winter,
      drought: ev.drought, droughtNext: droughtNext(m, held, season), droughtEnd: ev.droughtEnd };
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
    // 1. abiotic first
    var tg = c.target(mt, a, d, ev);
    for (k in tg) mt[k] = clamp(mt[k] + 0.5 * (clamp(tg[k], 0, 100) - mt[k]), 0, 100);
    // eaten this season (computed from last season's numbers, so the order of species doesn't matter)
    var loss = {};
    for (var eater in c.consumers) {
      if (rs.gone[eater]) continue;
      var e = c.consumers[eater], boost = c.boost ? c.boost(mt, eater) : 1;
      for (var p in e.eats) {
        if (!(p in a) || rs.gone[p]) continue;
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
    moose: ['More moose browsing the young forest.', 'Fewer moose in the young forest.']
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
    if (best && Math.abs(bd) >= 3) return { region: best.region, key: best.key, delta: r1(bd), text: WORDS[best.key][bd > 0 ? 0 : 1] };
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

  var MODEL = { rng: rng, newModel: newModel, upgrade: upgrade, stepSeason: stepSeason, regionHealth: regionHealth,
    valleyHealth: valleyHealth, modelled: modelled, abundance: abundance, isGone: isGone, regionSpecies: regionSpecies,
    problem: problem, restorable: restorable, restore: restore, series: series, current: current, parts: parts,
    DIAL_METERS: DIAL_METERS, REGIONS: R, FLOOR: FLOOR, STUB: false };

  if (typeof module !== 'undefined' && module.exports) module.exports = MODEL;
  else (root.VR = root.VR || {}).model = MODEL;
})(this);
