/* Valley Ranger · tasks.js
   The regional tasks with fixed content (design §9), for R1 and R2. Rules and content only, no DOM.
   R1 (§1, 7-1-01): the wetland survey: tag 18 things biotic or abiotic (a worked example first, a wrong
     tag gets one line of why), then a sort round of 20 cards (timed per card: sorting, no calculation).
     Passing it (15 of 20) earns the water kit.
   R2 (§2, 7-1-02): 4 camera traps (2 in the wetland, 2 in the parkland). They record through one night;
     each camera's clips show 2 feeding links. Then the food-web board: draw arrows from the food to the
     eater. All 8 camera links plus 4 of your own earns the trail camera.
   R3 (§3, 7-1-02, batch 5): clip 3 grass plots on the lease, then the prairie pyramid: type the energy
     that reaches the cattle and the coyotes from 10 000 units of grass (no timer; 2 tries a box; a worked
     example first, on the creek willow), then say where the rest of the energy went.
   R4 (§4, 7-1-03, batch 5): the biodiversity survey: count the kinds and the living things in a plot at
     the beaver pond and in a drained roadside ditch (2 tries each; a worked example first), then say which
     has more biodiversity. The ditch has more living things but fewer kinds (misconception: more
     individuals = more biodiversity).
   Content is the main session's (do not change the wording in a build). Biotic = living, abiotic =
   non-living, as in the notes. Dead things (a fallen log, dead leaves) are left out of the tags on
   purpose: the notes don't say how to class them (teacher to decide; see _status.md). */
(function (root) {
  'use strict';

  // ── R1: the 18 survey tags, west to east across the wetland (10–13) ──
  // b: biotic. sp: a journal species to draw on the card; icon otherwise. why: shown after the tag,
  // right or wrong. Spots keep at least 0.12 screens apart and clear of the docks, garden and station.
  var TAGS = [
    { id: 'willow', x: 10.04, b: true, sp: 'willow', name: 'Willow on the bank', look: 'Thin stems fanning up from one base.',
      why: 'Willow is alive: it grows, makes its own food from sunlight, and feeds beavers and moose.' },
    { id: 'boulder', x: 10.17, b: false, icon: '🪨', name: 'A boulder by the creek', look: 'A big grey rock, half in the water.',
      why: 'A rock was never alive, so it is abiotic. Mayfly larvae cling under rocks like this one.' },
    { id: 'mayfly', x: 10.30, b: true, sp: 'mayfly', name: 'Mayfly larvae under a stone', look: 'Tiny bugs with three tail threads, holding on under a stone.',
      why: 'Mayfly larvae are alive: they eat algae and grow into adult mayflies.' },
    { id: 'water', x: 10.43, b: false, icon: '💧', name: 'Creek water', look: 'Clear, cold water running over the stones.',
      why: 'Water is not alive, so it is abiotic. Every living thing here depends on it.' },
    { id: 'fungus', x: 10.56, b: true, sp: 'fungi', name: 'Shelf fungus on an old log', look: 'Half-round shelves growing out of an old log.',
      why: 'Fungi are alive. They break down dead wood and return nutrients to the soil (decomposers).' },
    { id: 'gravel', x: 10.69, b: false, icon: '🪨', name: 'Gravel on the creek bed', look: 'Small rounded stones under the water.',
      why: 'Gravel is non-living, so it is abiotic. Trout lay their eggs in clean gravel.' },
    { id: 'wind', x: 10.82, b: false, icon: '🌬️', name: 'The wind', look: 'A breeze ripples the water and bends the reeds.',
      why: 'Wind is moving air: non-living, so abiotic. It dries the soil and carries seeds.' },
    { id: 'mallard', x: 10.95, b: true, sp: 'mallard', name: 'A mallard', look: 'A duck dabbling at the edge of the pond.',
      why: 'A mallard is alive: it eats water plants and insects, and nests at the marsh edge.' },
    { id: 'oxygen', x: 11.06, b: false, icon: '🫧', name: 'Oxygen in the water', look: 'Tiny bubbles where the creek tumbles into the pond.',
      why: 'Oxygen is a gas, not alive, so it is abiotic. Fish and mayfly larvae breathe the oxygen in the water.' },
    { id: 'beaver', x: 11.18, b: true, sp: 'beaver', name: 'A beaver', look: 'A round brown animal with a flat tail, swimming to its lodge.',
      why: 'A beaver is alive. It eats willow bark, and its dam makes the pond.' },
    { id: 'sunlight', x: 11.29, b: false, icon: '☀️', name: 'Sunlight', look: 'Light on the open water of the pond.',
      why: 'Sunlight is energy, not a living thing, so it is abiotic. Plants and algae use it to make food.' },
    { id: 'soil', x: 11.47, b: false, icon: '🟫', name: 'Soil on the bank', look: 'Dark, damp soil between the roots.',
      why: 'Soil is abiotic: bits of rock, water and air. The roots and bacteria living in it are biotic.' },
    { id: 'algae', x: 11.76, b: true, icon: '🟢', name: 'Algae in the shallows', look: 'Green slime on the stones where the water is shallow and warm.',
      why: 'Algae are alive: tiny producers that make their own food from sunlight.' },
    { id: 'frog', x: 11.90, b: true, sp: 'leopardFrog', name: 'A leopard frog', look: 'A spotted green frog in the reeds.',
      why: 'A frog is alive. It eats insects, and herons eat it.' },
    { id: 'cattail', x: 12.04, b: true, sp: 'cattail', name: 'Cattails', look: 'Tall blades with brown "hot dog" heads.',
      why: 'Cattails are alive: they grow from roots in the mud and make food from sunlight.' },
    { id: 'bacteria', x: 12.36, b: true, sp: 'bacteria', name: 'Bacteria in the marsh mud', look: 'Too small to see, but the mud smells of rotting leaves.',
      why: 'Bacteria are alive, even though they are too small to see. They break down dead leaves (decomposers).' },
    { id: 'temp', x: 12.67, b: false, icon: '🌡️', name: 'Air temperature', look: 'The thermometer on the post by the campground site.',
      why: 'Temperature is not alive, so it is abiotic. It decides when the frogs wake up and when the pond freezes.' },
    { id: 'rain', x: 12.98, b: false, icon: '🌧️', name: 'Rain', look: 'The rain gauge by the station. Last night\'s rain is in it.',
      why: 'Rain is water falling from the clouds: non-living, so abiotic. It fills the marsh and the creek.' }
  ];

  // Worked example, shown on the first tag card (design §9: a worked example before practice).
  var TAG_EXAMPLES = [
    { name: 'An aspen tree', b: true, why: 'It is alive: it grows and makes its own food from sunlight.' },
    { name: 'Snow', b: false, why: 'It was never alive. It still shapes what can live here.' }
  ];

  // ── R1: the sort round. 20 cards a round, 10 of each, from this pool. ──
  var SORT = TAGS.map(function (t) { return { t: t.name, b: t.b, why: t.why }; }).concat([
    { t: 'A white spruce', b: true, why: 'A tree is alive: it grows and makes its own food.' },
    { t: 'Snow', b: false, why: 'Snow is frozen water: non-living, so abiotic.' },
    { t: 'Ice on the pond', b: false, why: 'Ice is frozen water: non-living, so abiotic.' },
    { t: 'A moose', b: true, why: 'A moose is alive: it eats willow and water plants.' },
    { t: 'Reindeer lichen', b: true, why: 'Lichen is alive: an alga and a fungus living together.' },
    { t: 'A gray wolf', b: true, why: 'A wolf is alive: a consumer that eats elk and moose.' },
    { t: 'Clouds', b: false, why: 'Clouds are water droplets in the air: non-living, so abiotic.' },
    { t: 'Sand', b: false, why: 'Sand is tiny bits of rock: non-living, so abiotic.' },
    { t: 'A mushroom', b: true, why: 'A mushroom is part of a fungus, which is alive.' },
    { t: 'A Swainson\'s hawk', b: true, why: 'A hawk is alive: it hunts ground squirrels.' },
    { t: 'Minerals in the soil', b: false, why: 'Minerals are non-living, so abiotic. Roots take them up with water.' },
    { t: 'Rough fescue grass', b: true, why: 'Grass is alive: a producer that makes food from sunlight.' },
    { t: 'A grasshopper', b: true, why: 'A grasshopper is alive: an insect that eats grass.' },
    { t: 'Air', b: false, why: 'Air is a mix of gases: non-living, so abiotic.' },
    { t: 'A ground squirrel', b: true, why: 'A ground squirrel is alive: it eats grass and seeds.' },
    { t: 'The length of the day', b: false, why: 'Day length is not a living thing, so it is abiotic. It tells birds when to migrate.' }
  ]);
  var SORT_CARDS = 20, SORT_PASS = 15, SORT_SECONDS = 7;

  // ── R2: camera traps and their clips (design §9; v1 ch. 2 step 2, moved to the wetland and parkland) ──
  // A link is 'food>eater'.
  var CAMS = [
    { id: 'pond', x: 11.15, region: 1, name: 'Beaver pond camera', clips: [
      { link: 'willow>beaver', phase: 0, text: 'A beaver chews the bark off a willow stem and drags it into the water.' },
      { link: 'cattail>mallard', phase: 1, text: 'A mallard dabbles among the cattails, eating the seeds and shoots.' }] },
    { id: 'marsh', x: 11.95, region: 1, name: 'Marsh camera', clips: [
      { link: 'leopardFrog>heron', phase: 2, text: 'A heron stands still for a long time, then spears a leopard frog.' },
      { link: 'insects>leopardFrog', phase: 2, text: 'A leopard frog snaps up a mosquito in the reeds.' }] },
    { id: 'edge', x: 13.45, region: 2, name: 'Field edge camera', clips: [
      { link: 'fescue>groundSquirrel', phase: 1, text: 'A ground squirrel sits up and stuffs its cheeks with grass.' },
      { link: 'grasshopper>magpie', phase: 1, text: 'A magpie hops through the grass, catching grasshoppers.' }] },
    { id: 'field', x: 15.65, region: 2, name: 'Hay field camera', clips: [
      { link: 'groundSquirrel>badger', phase: 3, text: 'A badger digs into a burrow and pulls out a ground squirrel.' },
      { link: 'groundSquirrel>swainsons', phase: 1, text: 'A Swainson\'s hawk drops from a pole onto a ground squirrel.' }] }
  ];

  // ── R2: the food-web board. Rows: producers at the bottom (as in the notes), the decomposer at the side.
  // x, y in % of the board. name: short label. eats: the line for "doesn't fit".
  var NODES = [
    // wetland on the left, parkland on the right. Placed by hand so no camera link, the example, or a
    // common link passes behind a third node (checked in test_tasks.cjs); a few rare extra links still do.
    { id: 'heron', name: 'Heron', x: 20, y: 8 }, { id: 'swainsons', name: 'Swainson\'s hawk', x: 72, y: 10 },
    { id: 'leopardFrog', name: 'Leopard frog', x: 22, y: 33 }, { id: 'warbler', name: 'Warbler', x: 6, y: 45 },
    { id: 'magpie', name: 'Magpie', x: 42, y: 38 }, { id: 'coyote', name: 'Coyote', x: 57, y: 36 }, { id: 'badger', name: 'Badger', x: 86, y: 36 },
    { id: 'mallard', name: 'Mallard', x: 8, y: 66 }, { id: 'insects', name: 'Insects', icon: '🦟', x: 24, y: 63, eats: 'Leaves, grass, algae' },
    { id: 'beaver', name: 'Beaver', x: 40, y: 63 }, { id: 'grasshopper', name: 'Grasshopper', x: 56, y: 66 },
    { id: 'groundSquirrel', name: 'Ground squirrel', x: 73, y: 66 },
    { id: 'cattail', name: 'Cattail', x: 8, y: 90 }, { id: 'willow', name: 'Willow', x: 26, y: 90 },
    { id: 'aspen', name: 'Aspen', x: 44, y: 90 }, { id: 'fescue', name: 'Fescue', x: 64, y: 90 },
    { id: 'fungi', name: 'Fungi', x: 92, y: 63 }
  ];
  var DECOMPOSER = 'fungi';

  // Every right link (food>eater), besides "anything dead > fungi". Taken from the species' diets
  // (species.js) and the model's food web (model.js), generous where a diet line allows it
  // (games design rule 5: never mark a useful choice wrong).
  var RIGHT = [
    'cattail>insects', 'willow>insects', 'aspen>insects', 'fescue>insects',
    'cattail>mallard', 'insects>mallard', 'fescue>mallard',
    'willow>beaver', 'aspen>beaver',
    'insects>leopardFrog', 'grasshopper>leopardFrog',
    'insects>warbler', 'grasshopper>warbler',
    'leopardFrog>heron',
    'fescue>grasshopper', 'willow>grasshopper', 'aspen>grasshopper', 'cattail>grasshopper',
    'fescue>groundSquirrel',
    'groundSquirrel>swainsons', 'grasshopper>swainsons', 'insects>swainsons',
    'groundSquirrel>badger',
    'groundSquirrel>coyote', 'mallard>coyote', 'grasshopper>coyote', 'beaver>coyote',
    'grasshopper>magpie', 'insects>magpie', 'fescue>magpie', 'groundSquirrel>magpie', 'mallard>magpie', 'warbler>magpie'
  ];
  var EXAMPLE_LINK = 'fescue>grasshopper';
  var WEB_EXTRA = 4;                              // links of your own beyond the camera links

  var MSG = {
    backwards: 'Arrows show where the energy goes: from the food to the eater.',
    plant: 'Plants don\'t eat other living things. They make their own food from sunlight.',
    same: 'Pick two different things: the food first, then the eater.',
    have: 'That arrow is already on the board.',
    camWait: 'The cameras record through the night. Camp until morning, then check them.',
    camsFirst: 'Set all 4 cameras first.'
  };

  var PRODUCERS = { cattail: 1, willow: 1, aspen: 1, fescue: 1 };

  // ── R3: the grass plots and the prairie pyramid (batch 5) ──
  var PLOTS = [
    { id: 'p1', x: 16.62, name: 'Plot by the north fence', grams: 'about 180 grams of grass' },
    { id: 'p2', x: 17.78, name: 'Plot on the flats', grams: 'about 210 grams of grass' },
    { id: 'p3', x: 19.12, name: 'Plot by the coulee rim', grams: 'about 150 grams of grass' }
  ];
  // the worked example uses a different food chain and a different number, so it shows the method only
  var PYR_EXAMPLE = { rows: [['Creek willow', '2 000'], ['Beavers', '200']], note: 'Only about 10% of the energy passes up each step: 2 000 × 0.1 = 200.' };
  var PYR = {
    base: { name: 'Rough fescue (the lease\'s grass)', value: 10000, sp: 'fescue' },
    rows: [
      { id: 'cattle', name: 'Cattle (eat the grass)', answer: 1000, icon: '🐄',
        hint: 'About 10% of the grass\'s energy reaches what eats it: 10 000 × 0.1.',
        why: 'The cattle get about 10% of 10 000 = 1 000 units.' },
      { id: 'coyote', name: 'Coyotes (eat ground squirrels, which eat the grass)', answer: 100, sp: 'coyote',
        hint: 'Ground squirrels get about 1 000 units, like the cattle. Then 10% of that reaches the coyotes.',
        why: 'Ground squirrels get about 1 000; the coyotes get about 10% of that = 100 units.' }
    ],
    follow: { q: 'The grass had 10 000 units. Where did most of it go before it reached the cattle?',
      right: 'The grass and the cattle used it for living (growing, moving, keeping warm), and most of it was lost as heat.',
      wrong: [['It is stored in the cattle and passed on later.', 'Only about a tenth is stored in the cattle\'s bodies. The rest is used up for living and lost as heat.'],
        ['Decomposers recycle it back to the grass.', 'Decomposers recycle matter (nutrients), not energy. Energy comes into the prairie only as sunlight.']] }
  };
  // Parse a typed number: "1000", "1 000" and "1,000" all count.
  function parseNum(t) { var v = String(t || '').replace(/[\s,]/g, ''); return /^\d+(\.\d+)?$/.test(v) ? +v : NaN; }

  // ── R4: the biodiversity survey (batch 5) ──
  // Each plot lists its living things: sp draws the journal picture; icon otherwise. n is how many.
  var BIO_EXAMPLE = { items: [{ name: 'Trembling aspen', sp: 'aspen', n: 2 }, { name: 'Moose', sp: 'moose', n: 1 }], kinds: 2, total: 3,
    note: '2 aspens and 1 moose: 2 kinds, 3 living things. Each different kind is counted once, however many there are.' };
  var BIO_PLOTS = [
    { id: 'pond', x: 11.12, name: 'Beaver pond plot', look: 'A square of pond edge: water, cattails and the willow on the bank.',
      items: [{ name: 'Cattail', sp: 'cattail', n: 4 }, { name: 'Willow', sp: 'willow', n: 2 }, { name: 'Mallard', sp: 'mallard', n: 2 },
        { name: 'Northern leopard frog', sp: 'leopardFrog', n: 1 }, { name: 'Beaver', sp: 'beaver', n: 1 }, { name: 'Mayfly larva', sp: 'mayfly', n: 3 },
        { name: 'Yellow warbler', sp: 'warbler', n: 1 }, { name: 'Great blue heron', sp: 'heron', n: 1 }, { name: 'Shelf fungus', sp: 'fungi', n: 1 }] },
    { id: 'ditch', x: 8.62, name: 'Drained ditch plot', look: 'A roadside ditch, drained and seeded with hay grass when the cut-line road was built.',
      items: [{ name: 'Smooth brome (a planted hay grass)', icon: '🌾', n: 10 }, { name: 'Canada thistle', icon: '🌿', n: 5 }, { name: 'Grasshopper', sp: 'grasshopper', n: 6 }] }
  ];
  function plotKinds(p) { return p.items.length; }
  function plotTotal(p) { return p.items.reduce(function (t, x) { return t + x.n; }, 0); }
  var BIO_COMPARE = { q: 'Which plot has more biodiversity?',
    opts: [{ id: 'pond', t: 'The beaver pond plot: it has more kinds of living things.', ok: true },
      { id: 'ditch', t: 'The ditch plot: it has more living things in all.', why: 'Biodiversity counts the kinds of living things, not how many of each. The ditch has more living things, but only 3 kinds.' },
      { id: 'same', t: 'They\'re the same: both are full of life.', why: 'Count the kinds: 9 at the pond, 3 in the ditch.' }] };

  function nodeOf(id) { for (var i = 0; i < NODES.length; i++) if (NODES[i].id === id) return NODES[i]; return null; }
  function spOf(id) {
    var S = (root.VR && root.VR.species && root.VR.species.SPECIES) || [];
    for (var i = 0; i < S.length; i++) if (S[i].id === id) return S[i];
    return null;
  }
  // The board's short name; lc() keeps a capital for a person's name ("Swainson's hawk").
  function nameOf(id) { var n = nodeOf(id), sp = spOf(id); return n ? n.name : sp ? sp.name : id; }
  function lc(t) { return /^[A-Z][a-z]+'s /.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function eatsOf(id) { var n = nodeOf(id), sp = spOf(id); return (n && n.eats) || (sp && sp.eats) || ''; }
  function isRight(a, b) { return a !== b && (b === DECOMPOSER ? a !== DECOMPOSER : RIGHT.indexOf(a + '>' + b) >= 0); }

  // Check one arrow, food a → eater b. Returns { ok, why }.
  function checkLink(a, b) {
    if (a === b) return { ok: false, why: MSG.same };
    if (isRight(a, b)) return { ok: true, why: nameOf(a) + ' → ' + nameOf(b) + ': energy passes from the ' + lc(nameOf(a)) + ' to the ' + lc(nameOf(b)) + '.' };
    if (isRight(b, a)) return { ok: false, why: MSG.backwards };
    if (PRODUCERS[b]) return { ok: false, why: MSG.plant };
    return { ok: false, why: 'Doesn\'t fit. The ' + lc(nameOf(b)) + ' eats: ' + eatsOf(b).toLowerCase() + '.' };
  }

  // ── state ──
  function ensure(s) {
    if (!s.tasks || typeof s.tasks !== 'object') s.tasks = {};
    var t = s.tasks;
    if (!t.tags) t.tags = {};                       // id → { ok: first try right, tries }
    if (!t.sort) t.sort = { runs: [], passed: false };
    if (!t.cams) t.cams = { set: {}, setAt: null, checked: {} };
    if (!t.web) t.web = { links: {}, wrong: [], done: false, open: false };
    if (!t.pyr) t.pyr = { plots: {}, open: false, rows: {}, follow: null, done: false };   // rows: id → { tries, ok (first try), typed: [] }
    if (!t.bio) t.bio = { plots: {}, compare: null, done: false };                      // plots: id → { kinds: {tries, ok}, total: {tries, ok} }
    return t;
  }
  function pyrPlotsDone(s) { var t = ensure(s); return PLOTS.every(function (p) { return !!t.pyr.plots[p.id]; }); }
  function bioPlotsDone(s) { var t = ensure(s); return BIO_PLOTS.every(function (p) { var e = t.bio.plots[p.id]; return e && e.kinds && e.kinds.done && e.total && e.total.done; }); }
  function tagsDone(s) { var t = ensure(s); return TAGS.every(function (g) { return !!t.tags[g.id]; }); }
  function camsAllSet(s) { var t = ensure(s); return CAMS.every(function (c) { return !!t.cams.set[c.id]; }); }
  function camsAllChecked(s) { var t = ensure(s); return CAMS.every(function (c) { return !!t.cams.checked[c.id]; }); }
  function seenLinks(s) {
    var t = ensure(s), out = [];
    CAMS.forEach(function (c) { if (t.cams.checked[c.id]) c.clips.forEach(function (k) { out.push(k.link); }); });
    return out;
  }

  // ── the jobs on the board that have field spots ──
  var REQ = {
    'task-tags': { id: 'task-tags', region: 1, who: 'Sam', title: 'Wetland survey: tag 18 things', verb: 'Tag', icon: '🏷️', flag: true,
      done: 'All 18 tagged. Now the sort round at the board.', task: true,
      spotPop: function (i) { var g = TAGS[i]; return g ? 'Survey flag: ' + g.name.charAt(0).toLowerCase() + g.name.slice(1) + '. Biotic or abiotic?' : 'Survey flag'; } },
    'task-camset': { id: 'task-camset', region: 2, who: 'Ranger Okafor', title: 'Set 4 camera traps', verb: 'Set camera', icon: '📷',
      done: 'All 4 cameras set. They record through the night.', task: true,
      spotPop: function (i) { return CAMS[i] ? CAMS[i].name + ': set a camera here' : 'Camera spot'; } },
    'task-camcheck': { id: 'task-camcheck', region: 2, who: 'Ranger Okafor', title: 'Check the camera traps', verb: 'Check', icon: '📼',
      done: 'All 4 cameras checked. The food-web board is ready at the station.', task: true,
      spotPop: function (i) { return CAMS[i] ? CAMS[i].name + ': check the clips' : 'Camera'; } },
    'task-plots': { id: 'task-plots', region: 3, who: 'Ranger Tamsin', title: 'Clip and weigh 3 grass plots', verb: 'Clip', icon: '✂️',
      done: 'All 3 plots clipped and weighed. The pyramid board is ready.', task: true,
      spotPop: function (i) { return PLOTS[i] ? PLOTS[i].name + ': clip and weigh the grass' : 'Grass plot'; } },
    'task-bio': { id: 'task-bio', region: 4, who: 'Ranger Lindqvist', title: 'Biodiversity survey: 2 plots', verb: 'Survey', icon: '🔢',
      done: 'Both plots counted.', task: true,
      spotPop: function (i) { return BIO_PLOTS[i] ? BIO_PLOTS[i].name + ': count the kinds and the living things' : 'Survey plot'; } }
  };
  function reqOf(job) { return REQ[job.req] || null; }

  function hasJob(s, req) { return s.jobs.some(function (j) { return j.req === req && !j.done; }); }
  function makeJob(s, req, n, spots, got) {
    var job = { uid: ++s.jobSeq, req: req, task: true, region: n, strip: 'ghost', spots: spots, got: got, done: false, isNew: true };
    s.jobs.push(job);
    return job;
  }
  // Put each task's job on the board when its region is held. Returns the jobs added.
  function sync(s) {
    var t = ensure(s), added = [];
    if (s.held.indexOf(1) >= 0 && !tagsDone(s) && !hasJob(s, 'task-tags'))
      added.push(makeJob(s, 'task-tags', 1, TAGS.map(function (g) { return g.x; }), TAGS.map(function (g) { return !!t.tags[g.id]; })));
    if (s.held.indexOf(2) >= 0) {
      if (!camsAllSet(s) && !hasJob(s, 'task-camset'))
        added.push(makeJob(s, 'task-camset', 2, CAMS.map(function (c) { return c.x; }), CAMS.map(function (c) { return !!t.cams.set[c.id]; })));
      if (camsAllSet(s) && !camsAllChecked(s) && !hasJob(s, 'task-camcheck'))
        added.push(makeJob(s, 'task-camcheck', 2, CAMS.map(function (c) { return c.x; }), CAMS.map(function (c) { return !!t.cams.checked[c.id]; })));
    }
    if (s.held.indexOf(3) >= 0 && !pyrPlotsDone(s) && !hasJob(s, 'task-plots'))
      added.push(makeJob(s, 'task-plots', 3, PLOTS.map(function (p) { return p.x; }), PLOTS.map(function (p) { return !!t.pyr.plots[p.id]; })));
    if (s.held.indexOf(4) >= 0 && !bioPlotsDone(s) && !hasJob(s, 'task-bio'))
      added.push(makeJob(s, 'task-bio', 4, BIO_PLOTS.map(function (p) { return p.x; }), BIO_PLOTS.map(function (p) { var e = t.bio.plots[p.id]; return !!(e && e.kinds && e.kinds.done && e.total && e.total.done); })));
    return added;
  }

  // Absolute time-of-day count, for "a night has passed".
  function absPhase(clock) { return clock.season * 4 + clock.phase; }
  function camsReady(s) {
    var t = ensure(s);
    if (!camsAllSet(s) || !t.cams.setAt) return false;
    var at = t.cams.setAt, night = at.phase === 3 ? at.abs : at.abs - at.phase + 3;
    return absPhase(s.clock) > night;
  }
  // Can this task spot be used now? null, or one line of why.
  function blocked(job, s) {
    if (job.req === 'task-camcheck' && !camsReady(s)) return MSG.camWait;
    return null;
  }

  // ── R1 tags ──
  // Tag the thing at job spot i (biotic: true/false). Returns { ok, first, why, item, all }.
  function tag(s, i, biotic) {
    var t = ensure(s), g = TAGS[i];
    if (!g) return null;
    var prev = t.tagTries && t.tagTries[g.id] || 0;
    t.tagTries = t.tagTries || {};
    t.tagTries[g.id] = prev + 1;
    var ok = !!biotic === g.b;
    if (ok && !t.tags[g.id]) t.tags[g.id] = { ok: prev === 0, tries: prev + 1 };
    return { ok: ok, first: ok && prev === 0, why: g.why, item: g, all: tagsDone(s) };
  }

  // ── R1 sort round ──
  function newSort(rand) {
    var bio = SORT.filter(function (c) { return c.b; }), abio = SORT.filter(function (c) { return !c.b; });
    function pick(list, n) {
      var a = list.slice();
      for (var i = a.length - 1; i > 0; i--) { var k = Math.floor(rand() * (i + 1)); var tmp = a[i]; a[i] = a[k]; a[k] = tmp; }
      return a.slice(0, n);
    }
    var cards = pick(bio, SORT_CARDS / 2).concat(pick(abio, SORT_CARDS / 2));
    cards = pick(cards, cards.length);
    return { cards: cards, i: 0, right: 0, log: [], over: false };
  }
  // answer: true (biotic), false (abiotic) or null (time ran out). Returns { ok, why, card }.
  function sortAnswer(st, answer) {
    var c = st.cards[st.i];
    if (!c || st.over) return null;
    var ok = answer !== null && !!answer === c.b;
    if (ok) st.right++;
    st.log.push({ t: c.t, b: c.b, said: answer, ok: ok });
    st.i++;
    if (st.i >= st.cards.length) st.over = true;
    return { ok: ok, why: c.why, card: c, timeout: answer === null };
  }
  // Store a finished round. Returns { passed, first: first time passed, right }.
  function sortFinish(s, st) {
    var t = ensure(s), was = t.sort.passed;
    t.sort.runs.push({ right: st.right, of: st.cards.length, season: s.clock.season });
    if (st.right >= SORT_PASS) t.sort.passed = true;
    return { passed: st.right >= SORT_PASS, first: !was && t.sort.passed, right: st.right };
  }
  function r1Status(s) {
    var t = ensure(s);
    var n = TAGS.filter(function (g) { return t.tags[g.id]; }).length;
    return { tagged: n, of: TAGS.length, sortOpen: n === TAGS.length && !t.sort.passed, passed: t.sort.passed,
      best: t.sort.runs.reduce(function (m, r) { return Math.max(m, r.right); }, 0) };
  }

  // ── R2 cameras ──
  function setCam(s, i) {
    var t = ensure(s), c = CAMS[i];
    if (!c) return null;
    t.cams.set[c.id] = true;
    if (camsAllSet(s)) t.cams.setAt = { abs: absPhase(s.clock), phase: s.clock.phase };
    return { cam: c, all: camsAllSet(s) };
  }
  function checkCam(s, i) {
    var t = ensure(s), c = CAMS[i];
    if (!c) return null;
    t.cams.checked[c.id] = true;
    if (camsAllChecked(s)) t.web.open = true;
    return { cam: c, all: camsAllChecked(s) };
  }

  // ── R2 food-web board ──
  // Draw an arrow from food a to eater b. Returns { ok, why, done: the board just finished }.
  function addLink(s, a, b) {
    var t = ensure(s), key = a + '>' + b;
    if (t.web.links[key]) return { ok: false, why: MSG.have, have: true };
    var r = checkLink(a, b);
    if (r.ok) t.web.links[key] = { at: s.clock.season };
    else if (a !== b) t.web.wrong.push({ link: key, why: r.why, season: s.clock.season });
    var st = webStatus(s), justDone = r.ok && st.done && !t.web.done;
    if (justDone) t.web.done = true;
    return { ok: r.ok, why: r.why, done: justDone };
  }
  function webStatus(s) {
    var t = ensure(s), cam = [];
    CAMS.forEach(function (c) { c.clips.forEach(function (k) { cam.push(k.link); }); });
    var drawn = Object.keys(t.web.links);
    var camDrawn = cam.filter(function (k) { return t.web.links[k]; }).length;
    var extra = drawn.filter(function (k) { return cam.indexOf(k) < 0 && k !== EXAMPLE_LINK; }).length;
    return { camDrawn: camDrawn, camNeed: cam.length, extra: extra, extraNeed: WEB_EXTRA, cam: cam,
      done: camDrawn >= cam.length && extra >= WEB_EXTRA, open: !!t.web.open, finished: !!t.web.done, wrong: t.web.wrong.length };
  }

  // ── R3: plots and the pyramid ──
  function clipPlot(s, i) {
    var t = ensure(s), p = PLOTS[i];
    t.pyr.plots[p.id] = { season: s.clock.season };
    if (pyrPlotsDone(s)) t.pyr.open = true;
    return { plot: p, all: pyrPlotsDone(s) };
  }
  // One typed answer for a pyramid row. Two tries; the second wrong shows the answer and its why.
  // Returns { ok, firstTry, hint (after a first wrong), why (after the second), closed (no more tries) }.
  function pyrAnswer(s, rowId, typed) {
    var t = ensure(s), row = PYR.rows.filter(function (r) { return r.id === rowId; })[0];
    if (!row) return null;
    var e = t.pyr.rows[rowId] || (t.pyr.rows[rowId] = { tries: 0, ok: false, done: false, typed: [] });
    if (e.done) return { ok: e.right, closed: true, already: true };
    var v = parseNum(typed);
    if (isNaN(v)) return { ok: false, bad: true, hint: 'Type a number, like 500.' };
    e.tries++; e.typed.push(typed);
    if (Math.abs(v - row.answer) < 1e-6) { e.done = true; e.right = true; e.ok = e.tries === 1; return { ok: true, firstTry: e.ok, why: row.why, closed: true }; }
    if (e.tries >= 2) { e.done = true; e.right = false; return { ok: false, why: 'The answer is ' + row.answer.toLocaleString('en-CA').replace(/,/g, '\u00a0') + '. ' + row.why, closed: true }; }
    return { ok: false, hint: row.hint };
  }
  function pyrFollow(s, pick) {
    var t = ensure(s);
    if (t.pyr.follow && t.pyr.follow.done) return { already: true };
    var f = t.pyr.follow || (t.pyr.follow = { tries: 0, picks: [], done: false });
    f.tries++; f.picks.push(pick);
    var ok = pick === PYR.follow.right;
    if (ok) { f.done = true; f.ok = f.tries === 1; }
    var w = PYR.follow.wrong.filter(function (x) { return x[0] === pick; })[0];
    return { ok: ok, firstTry: ok && f.tries === 1, why: w ? w[1] : null };
  }
  function pyrStatus(s) {
    var t = ensure(s);
    var rowsDone = PYR.rows.every(function (r) { return t.pyr.rows[r.id] && t.pyr.rows[r.id].done; });
    var perfect = PYR.rows.every(function (r) { return t.pyr.rows[r.id] && t.pyr.rows[r.id].ok; });
    var fol = !!(t.pyr.follow && t.pyr.follow.done);
    return { plots: PLOTS.filter(function (p) { return t.pyr.plots[p.id]; }).length, open: !!t.pyr.open, rowsDone: rowsDone,
      follow: fol, ready: rowsDone && fol, finished: !!t.pyr.done, perfect: rowsDone && perfect };
  }
  function pyrFinish(s) { var t = ensure(s), st = pyrStatus(s); if (!st.ready || t.pyr.done) return false; t.pyr.done = true; t.pyr.perfect = st.perfect; return true; }

  // ── R4: the biodiversity survey ──
  // One typed count for a plot: which = 'kinds' or 'total'. Two tries, as the pyramid.
  function bioAnswer(s, plotId, which, typed) {
    var t = ensure(s), p = BIO_PLOTS.filter(function (q) { return q.id === plotId; })[0];
    if (!p) return null;
    var e = t.bio.plots[plotId] || (t.bio.plots[plotId] = {});
    var f = e[which] || (e[which] = { tries: 0, ok: false, done: false, typed: [] });
    if (f.done) return { ok: f.right, closed: true, already: true };
    var v = parseNum(typed);
    if (isNaN(v)) return { ok: false, bad: true, hint: 'Type a number, like 4.' };
    var answer = which === 'kinds' ? plotKinds(p) : plotTotal(p);
    f.tries++; f.typed.push(typed);
    var hint = which === 'kinds' ? 'Count each different kind once, however many of it there are.' : 'Count every living thing, including each one of the same kind.';
    if (v === answer) { f.done = true; f.right = true; f.ok = f.tries === 1; return { ok: true, firstTry: f.ok, closed: true }; }
    if (f.tries >= 2) { f.done = true; f.right = false; return { ok: false, closed: true, why: 'There ' + (answer === 1 ? 'is ' : 'are ') + answer + (which === 'kinds' ? ' kinds here.' : ' living things here.') }; }
    return { ok: false, hint: hint };
  }
  function bioCompare(s, id) {
    var t = ensure(s);
    var c = t.bio.compare || (t.bio.compare = { tries: 0, picks: [], done: false });
    if (c.done) return { already: true };
    var o = BIO_COMPARE.opts.filter(function (x) { return x.id === id; })[0];
    c.tries++; c.picks.push(id);
    if (o && o.ok) { c.done = true; c.ok = c.tries === 1; }
    return { ok: !!(o && o.ok), firstTry: !!(o && o.ok) && c.tries === 1, why: o && o.why };
  }
  function bioStatus(s) {
    var t = ensure(s);
    return { plots: BIO_PLOTS.filter(function (p) { var e = t.bio.plots[p.id]; return e && e.kinds && e.kinds.done && e.total && e.total.done; }).length,
      plotsDone: bioPlotsDone(s), compare: !!(t.bio.compare && t.bio.compare.done), finished: !!t.bio.done };
  }
  function bioFinish(s) { var t = ensure(s), st = bioStatus(s); if (!st.plotsDone || !st.compare || t.bio.done) return false; t.bio.done = true; return true; }

  var TASKS = { TAGS: TAGS, TAG_EXAMPLES: TAG_EXAMPLES, SORT: SORT, SORT_CARDS: SORT_CARDS, SORT_PASS: SORT_PASS, SORT_SECONDS: SORT_SECONDS,
    CAMS: CAMS, NODES: NODES, RIGHT: RIGHT, DECOMPOSER: DECOMPOSER, EXAMPLE_LINK: EXAMPLE_LINK, WEB_EXTRA: WEB_EXTRA, MSG: MSG, REQ: REQ,
    ensure: ensure, sync: sync, reqOf: reqOf, blocked: blocked, tag: tag, tagsDone: tagsDone, r1Status: r1Status,
    newSort: newSort, sortAnswer: sortAnswer, sortFinish: sortFinish,
    setCam: setCam, checkCam: checkCam, camsAllSet: camsAllSet, camsAllChecked: camsAllChecked, camsReady: camsReady, seenLinks: seenLinks,
    isRight: isRight, checkLink: checkLink, addLink: addLink, webStatus: webStatus, nameOf: nameOf, lc: lc, nodeOf: nodeOf,
    PLOTS: PLOTS, PYR: PYR, PYR_EXAMPLE: PYR_EXAMPLE, parseNum: parseNum, clipPlot: clipPlot, pyrAnswer: pyrAnswer, pyrFollow: pyrFollow,
    pyrStatus: pyrStatus, pyrFinish: pyrFinish, pyrPlotsDone: pyrPlotsDone,
    BIO_PLOTS: BIO_PLOTS, BIO_EXAMPLE: BIO_EXAMPLE, BIO_COMPARE: BIO_COMPARE, plotKinds: plotKinds, plotTotal: plotTotal,
    bioAnswer: bioAnswer, bioCompare: bioCompare, bioStatus: bioStatus, bioFinish: bioFinish, bioPlotsDone: bioPlotsDone };

  if (typeof module !== 'undefined' && module.exports) module.exports = TASKS;
  else { root.VR = root.VR || {}; root.VR.tasks = TASKS; }
})(this);
