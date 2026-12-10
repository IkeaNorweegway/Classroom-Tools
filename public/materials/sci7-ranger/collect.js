/* Valley Ranger · collect.js  (batch 5: gear, rare finds, the museum and the album; design §12–13)
   Content and rules only, no DOM. Content is the main session's (do not change the wording in a build).

   Finds in the world:
   - SPECIMENS (30) for the station museum: each lies at a place in a season, picked up with Collect.
     Never from a living animal or a species at risk (shed antlers, moulted feathers, pellets, seeds).
   - FIELD_NOTE_SPOTS: where the 4 field notes (decomposers) can be found. 3 of them earn the soil probe.
   - RARE_RULES (16): the right place, season, time of day and often a piece of gear (design §12).
     Each new visit (once per time of day, within RARE_NEAR) rolls 40% / 60% / 100% (v1's chance rule).
     A rare find can't appear while the model says its species is gone; its "?" card says why.
   The album: any journal species can be photographed. A photo scores 1–3 stars: in frame (always),
   behaviour shown (BEHAVIOUR: what it does, and when), and habitat shown (the model's habitat for it
   is good where it was taken). The album keeps the best photo of each species and each rare find.
   Gear earned here (design §13): dip net (3 wetland field requests), soil probe (3 field notes),
   night camera (5 rare finds); the drone, scope and sound recorder come with promotions (engine.js). */
(function (root) {
  'use strict';

  var ANY = null;
  // ── museum specimens (30) · seasons: 0 spring, 1 summer, 2 fall, 3 winter (ANY = all year) ──
  var SPECIMENS = [
    // R1 Wetland and creek
    { id: 'beaverStick', region: 1, x: 10.62, seasons: [0, 1, 2], icon: '🪵', name: 'Beaver-chewed stick', look: 'A pale stick on the bank, peeled clean.', text: 'Tooth marks at both ends. Beavers eat the bark, then use the bare stick in the dam.' },
    { id: 'cattailHead', region: 1, x: 12.1, seasons: [2], icon: '🌾', name: 'Cattail seed head', look: 'A brown cattail head bursting into fluff.', text: 'One head holds thousands of fluffy seeds, carried off by the wind.' },
    { id: 'mallardFeather', region: 1, x: 11.27, seasons: [1], icon: '🪶', name: 'Mallard wing feather', look: 'A feather with a shiny blue patch, floating by the reeds.', text: 'Ducks moult all their flight feathers at once in late summer, so they can\'t fly for a few weeks.' },
    { id: 'shelfFungus', region: 1, x: 10.88, seasons: [2], icon: '🍄', name: 'Old shelf fungus', look: 'A dry, hard shelf fungus that has fallen off a log.', text: 'A decomposer. It grew by breaking down the dead wood of the log.' },
    { id: 'snailShell', region: 1, x: 12.0, seasons: [1, 2], icon: '🐚', name: 'Empty pond snail shell', look: 'A small spiral shell in the mud at the water\'s edge.', text: 'Pond snails graze algae. The shell is made from minerals in the water.' },
    { id: 'heronFeather', region: 1, x: 10.35, seasons: [0, 1], icon: '🪶', name: 'Great blue heron feather', look: 'A long grey feather caught in the willow.', text: 'Herons drop a few feathers at a time all summer.' },
    // R2 Parkland and Pine Bend
    { id: 'aspenLeaf', region: 2, x: 14.82, seasons: [2], icon: '🍂', name: 'Pressed aspen leaf', look: 'A round golden leaf on the path.', text: 'Aspen leaves turn gold when the tree stops making chlorophyll in the fall.' },
    { id: 'owlPellet', region: 2, x: 15.32, seasons: ANY, icon: '🪨', name: 'Owl pellet', look: 'A grey furry lump under a big aspen.', text: 'Fur and tiny bones the owl couldn\'t digest. The bones show what it ate: mostly mice and voles.' },
    { id: 'magpieFeather', region: 2, x: 13.62, seasons: ANY, icon: '🪶', name: 'Magpie tail feather', look: 'A long black feather with a green shine.', text: 'Magpies eat almost anything: insects, seeds, eggs and scraps from town.' },
    { id: 'elkAntler', region: 2, x: 15.92, seasons: [0], icon: '🦌', name: 'Shed elk antler', look: 'A big branched antler lying in the grass.', text: 'Bull elk drop their antlers in late winter and grow a new set every year.' },
    { id: 'hopperMoult', region: 2, x: 15.08, seasons: [1], icon: '🦗', name: 'Grasshopper moult', look: 'An empty, see-through grasshopper on a grass stem.', text: 'A grasshopper sheds its skin five or six times as it grows.' },
    // R3 Prairie
    { id: 'fescuePressed', region: 3, x: 17.05, seasons: [1], icon: '🌾', name: 'Pressed rough fescue', look: 'A tuft of fine grass, pulled loose by the wind.', text: 'Native rough fescue. Its roots reach a metre down, so it survives drought and grazing.' },
    { id: 'sageSprig', region: 3, x: 18.62, seasons: [1, 2], icon: '🌿', name: 'Prairie sage sprig', look: 'A silver sprig that smells sharp when you brush it.', text: 'Pronghorn browse sage in winter, when the grass is under snow.' },
    { id: 'pronghornHair', region: 3, x: 16.84, seasons: [2], icon: '🧶', name: 'Pronghorn hair from a fence', look: 'Tan-and-white hair snagged on the bottom wire.', text: 'Pronghorn crawl under fences. Hair on the bottom wire shows where they cross.' },
    { id: 'grouseFeather', region: 3, x: 17.52, seasons: [0], icon: '🪶', name: 'Sharp-tailed grouse feather', look: 'A speckled brown feather on a flattened patch of grass.', text: 'Dropped on the dancing ground, where the males stamp and display each spring.' },
    { id: 'crocusHead', region: 3, x: 19.32, seasons: [0], icon: '🌸', name: 'Prairie crocus seed head', look: 'A fuzzy silver seed head on a short stem.', text: 'The prairie crocus is the first flower of spring. Its hairs keep it warm on cold mornings.' },
    { id: 'coyoteCast', region: 3, x: 18.22, seasons: [0, 1, 2], icon: '🐾', name: 'Coyote track cast', look: 'A clear dog-like track in dried mud. You could pour a plaster cast.', text: 'Four toes with claw marks, longer than it is wide: dog family.' },
    // R4 Boreal forest
    { id: 'spruceCone', region: 4, x: 7.62, seasons: [2], icon: '🌲', name: 'White spruce cone', look: 'A slim cone on the moss under the spruce.', text: 'Each scale holds two seeds. Red squirrels cut thousands of cones every fall.' },
    { id: 'middenScales', region: 4, x: 6.72, seasons: ANY, icon: '🌰', name: 'Cone scales from a midden', look: 'A heap of cone scales as big as a car tire.', text: 'A red squirrel\'s midden: years of cones stripped on the same stump.' },
    { id: 'mooseAntler', region: 4, x: 8.92, seasons: [3], icon: '🦌', name: 'Shed moose antler', look: 'A wide, flat antler half buried in the snow.', text: 'Bull moose drop their antlers in early winter. Mice and porcupines gnaw them for the minerals.' },
    { id: 'lichenPiece', region: 4, x: 7.02, seasons: ANY, icon: '🌿', name: 'Reindeer lichen (a loose piece)', look: 'A pale, spongy tangle of lichen, already loose.', text: 'An alga and a fungus living together. It grows only a few millimetres a year: caribou food.' },
    { id: 'beetleBark', region: 4, x: 9.02, seasons: [1], icon: '🪵', name: 'Bark with beetle tunnels', look: 'A slab of bark on the ground with patterns on the back.', text: 'Bark beetle tunnels. Woodpeckers follow the beetles; fungi follow the tunnels.' },
    { id: 'hareFur', region: 4, x: 6.42, seasons: [3], icon: '🤍', name: 'Tuft of white hare fur', look: 'A tuft of white fur on a willow twig.', text: 'Snowshoe hares turn white in winter and brown in summer.' },
    // R5 Foothills
    { id: 'fireweedPressed', region: 5, x: 3.62, seasons: [1], icon: '🌸', name: 'Pressed fireweed', look: 'A pink flower spike growing out of the black ground.', text: 'Fireweed is one of the first plants back after a fire.' },
    { id: 'charcoal', region: 5, x: 3.42, seasons: ANY, icon: '⚫', name: 'Charcoal from the burn', look: 'A lump of charcoal from an old burned log.', text: 'Fire leaves charcoal that can last in the soil for thousands of years.' },
    { id: 'deerAntler', region: 5, x: 4.32, seasons: [0], icon: '🦌', name: 'Shed mule deer antler', look: 'A forked antler by the trail.', text: 'Mule deer antlers fork in twos, unlike a white-tail\'s.' },
    // R6 Rockies
    { id: 'pikaHaySpec', region: 6, x: 1.12, seasons: [2], icon: '🌾', name: 'Pika\'s hay (a few stems)', look: 'A few dry flower stems dropped by a rock pile.', text: 'Pikas stack hay under the rocks all summer to eat through the winter.' },
    { id: 'polishedStone', region: 6, x: 0.62, seasons: [1, 2], icon: '🪨', name: 'Glacier-polished pebble', look: 'A smooth pebble with fine scratches.', text: 'Scratched and polished as a glacier dragged it along.' },
    // R7 Coulee Bend
    { id: 'cottonFluff', region: 7, x: 10.4, seasons: [0], icon: '☁️', name: 'Cottonwood seed fluff', look: 'White fluff drifting across the river flats.', text: 'Each tiny seed has to land on wet, bare sand within days to grow.' },
    { id: 'fossilShell', region: 7, x: 6.2, seasons: ANY, icon: '🐚', name: 'Fossil shell', look: 'A coiled shell in the sandstone below the hoodoos.', text: 'Coulee Bend was a warm inland sea 75 million years ago.' }
  ];

  // ── field notes: where each can be found (decomposers; journal "Field notes") ──
  var FIELD_NOTE_SPOTS = [
    { id: 'millipede', region: 4, x: 7.32, seasons: [0, 1, 2], look: 'Something curled up in the leaf litter.' },
    { id: 'carrionBeetle', region: 3, x: 18.92, seasons: [1], look: 'A black-and-orange beetle at an old bone.' },
    { id: 'springtail', region: 4, x: 6.62, seasons: [3], look: 'Tiny grey specks hopping on the snow.' },
    { id: 'slimeMould', region: 4, x: 8.04, seasons: [1], look: 'A yellow blob on a rotting log.' }
  ];

  // ── rare finds (16): where, when, gear, and what the model must allow ──
  // phases: 0 dawn, 1 day, 2 dusk, 3 night. gear: one id. need(meters, abundance, state) → null or why not.
  function abund(st, n, id) { var M = root.VR && root.VR.model; var a = M && st.model ? M.abundance(st.model, n, id) : null; return a === null ? 50 : a; }
  function goneIn(st, n, id) { var M = root.VR && root.VR.model; return !!(M && st.model && M.isGone(st.model, n, id)); }
  var RARE_RULES = [
    { id: 'frogEggs', region: 1, x: 11.88, seasons: [0], phases: [0, 1], species: 'leopardFrog', where: 'the marsh', when: 'spring, at dawn or by day' },
    { id: 'badger', region: 2, x: 15.62, seasons: [1], phases: [2], species: 'badger', gear: 'fieldKit', where: 'the hay fields', when: 'a summer dusk' },
    { id: 'swiftFox', region: 3, x: 19.02, seasons: [0, 1, 2], phases: [2], gear: 'trailCam', where: 'the low mound', when: 'dusk, with a trail camera' },
    { id: 'owlBurrow', region: 3, x: 18.02, seasons: [1], phases: [2], species: 'burrowingOwl', where: 'the old burrows', when: 'a summer dusk',
      need: function (st) { return abund(st, 3, 'burrowingOwl') >= 25 ? null : 'Too few burrowing owls on the prairie right now.'; } },
    { id: 'lek', region: 3, x: 17.62, seasons: [0], phases: [0], species: 'sharptail', gear: 'scope', where: 'the open prairie', when: 'a spring dawn, with a spotting scope' },
    { id: 'pronghornFence', region: 3, x: 16.74, seasons: [2], phases: [0, 1, 2], species: 'pronghorn', gear: 'trailCam', where: 'the lease fence', when: 'the fall, with a trail camera',
      need: function (st) { return st.dials && st.dials.wire >= 40 ? null : 'The bottom wire is too low for a pronghorn to crawl under.'; } },
    { id: 'flyingSquirrel', region: 4, x: 7.42, seasons: [0, 1, 2, 3], phases: [3], gear: 'nightCam', where: 'the old spruce', when: 'night, with a night camera' },
    { id: 'rootFungi', region: 4, x: 6.92, seasons: [1, 2], phases: [0, 1, 2], gear: 'soilProbe', where: 'the old spruce', when: 'summer or fall, with a soil probe' },
    { id: 'lynxKits', region: 4, x: 7.82, seasons: [1], phases: [3], species: 'lynx', gear: 'nightCam', where: 'the spruce edge', when: 'a summer night, with a night camera',
      need: function (st) { return abund(st, 4, 'hare') >= 50 ? null : 'Not enough hares this year for a mother lynx to raise kittens.'; } },
    { id: 'redd', region: 5, x: 5.12, seasons: [2], phases: [0], species: 'bullTrout', where: 'the headwaters', when: 'a fall dawn' },
    { id: 'fireweedBees', region: 5, x: 3.52, seasons: [1], phases: [1], where: 'the burn', when: 'a summer day, once fireweed covers the burn',
      need: function (st) { var W = root.VR && root.VR.world; var b = W ? W.meter(st, 'burnStage') : 0; return b === 2 ? null : 'No fireweed on the burn right now.'; } },
    { id: 'wolverine', region: 6, x: 0.52, seasons: [3], phases: [1], gear: 'scope', where: 'the snowfield', when: 'a winter day, with a spotting scope' },
    { id: 'nutcracker', region: 6, x: 1.52, seasons: [2], phases: [1], gear: 'fieldKit', where: 'the treeline', when: 'a fall day' },
    { id: 'pikaHay', region: 6, x: 1.02, seasons: [1], phases: [1], species: 'pika', gear: 'hydrophone', where: 'the rock piles', when: 'a late summer day, with a sound recorder' },
    { id: 'yuccaMoth', region: 7, x: 10.6, seasons: [1], phases: [3], gear: 'nightCam', where: 'the soapweed', when: 'a summer night, with a night camera' },
    { id: 'cottonSeedlings', region: 7, x: 10.0, seasons: [1], phases: [0, 1, 2], species: 'cottonwood', where: 'the river flats', when: 'the summer after a big spring flood',
      need: function (st) { return st.dials && st.dials.flood >= 60 ? null : 'No fresh sand: the spring flood was too small.'; } }
  ];
  var RARE_NEAR = 0.3;            // screens: close enough for a visit
  var CHANCE = [0.4, 0.6, 1];     // visits 1, 2, 3+

  // ── photo behaviours: what each journal species does, and when (phases, seasons) ──
  var BEHAVIOUR = {
    willow: { b: 'in catkin', s: [0] }, cattail: { b: 'seed heads bursting', s: [2] }, fescue: { b: 'in seed', s: [1] },
    aspen: { b: 'leaves turned gold', s: [2] }, spruce: { b: 'heavy with cones', s: [2] }, lichen: { b: 'soft after rain', s: [0, 1] },
    elk: { b: 'bugling', ph: [0, 2], s: [2] }, moose: { b: 'feeding in the water', ph: [0, 2], s: [1] },
    hare: { b: 'nibbling twigs', ph: [2, 3], s: [3] }, beaver: { b: 'chewing a branch', ph: [2, 3], s: [0, 1, 2] },
    caribou: { b: 'digging for lichen', ph: [1], s: [3] }, pronghorn: { b: 'racing across the flats', ph: [1], s: [0, 1] },
    mallard: { b: 'tipping up to feed', ph: [0, 1], s: [0, 1] }, mayfly: { b: 'hatching at the surface', ph: [2], s: [1] },
    wolf: { b: 'howling', ph: [3] }, lynx: { b: 'stalking a hare', ph: [3], s: [3] },
    burrowingOwl: { b: 'bobbing at its burrow', ph: [2], s: [1] }, bullTrout: { b: 'chasing small fish', ph: [0] },
    leopardFrog: { b: 'calling', ph: [2], s: [0] }, warbler: { b: 'singing', ph: [0], s: [0, 1] },
    heron: { b: 'spearing a fish', ph: [0, 1], s: [1] }, grizzly: { b: 'digging for roots', ph: [1], s: [0] },
    fungi: { b: 'mushrooms up', s: [2] }, bacteria: { b: 'breaking down fallen leaves', s: [2] },
    badger: { b: 'digging', ph: [2, 3], s: [1] }, coyote: { b: 'pouncing on a mouse', ph: [0], s: [3] },
    magpie: { b: 'building a nest', ph: [1], s: [0] }, groundSquirrel: { b: 'standing guard', ph: [1], s: [0] },
    swainsons: { b: 'hunting over the field', ph: [1], s: [1] }, grasshopper: { b: 'singing', ph: [1], s: [1] },
    sharptail: { b: 'dancing', ph: [0], s: [0] }, ferruginous: { b: 'hunting from a perch', ph: [1], s: [1] },
    sage: { b: 'in flower', s: [1] }, blackSpruce: { b: 'cones open', s: [1] }, redSquirrel: { b: 'cutting cones', ph: [0, 1], s: [2] },
    fireweed: { b: 'in flower', s: [1] }, muleDeer: { b: 'bounding away', ph: [2] },
    whitebark: { b: 'heavy with cones', s: [2] }, bighorn: { b: 'butting heads', ph: [1], s: [2] },
    pika: { b: 'calling from a rock', ph: [1], s: [1] }, nutcracker: { b: 'prying open a cone', ph: [1], s: [1] },
    cottonwood: { b: 'seed fluff flying', s: [0] }, rattlesnake: { b: 'basking', ph: [1], s: [0] },
    hornedLizard: { b: 'basking', ph: [1], s: [1] }, goldenEagle: { b: 'soaring', ph: [1] }
  };

  // ── helpers ──
  function W() { return root.VR && root.VR.world; }
  function M() { return root.VR && root.VR.model; }
  function D() { return root.VR && root.VR.data; }
  function seasonOf(st) { return st.clock.season % 4; }
  function absPhase(st) { return st.clock.season * 4 + st.clock.phase; }
  function fits(list, v) { return !list || list.indexOf(v) >= 0; }
  function ensure(st) {
    if (!st.museum || typeof st.museum !== 'object') st.museum = {};      // id → { season }
    if (!st.fieldNotes || typeof st.fieldNotes !== 'object') st.fieldNotes = {};
    if (!st.album || typeof st.album !== 'object') st.album = {};        // id → { stars, b, h, season, phase }
    if (!st.rares || typeof st.rares !== 'object') st.rares = {};        // id → { season, phase }
    if (!st.rareVisits || typeof st.rareVisits !== 'object') st.rareVisits = {};   // id → { n, last }
    if (!st.rareShow || typeof st.rareShow !== 'object') st.rareShow = {};         // id → abs phase it shows until
    if (!st.reqDone || typeof st.reqDone !== 'object') st.reqDone = {};            // region → field requests done
    return st;
  }
  function held(st, n) { return st.held.indexOf(n) >= 0; }

  // Specimens and field notes lying in the world now, on this strip (in held regions or the peek).
  function finds(st, strip) {
    ensure(st);
    var w = W(), out = [], sn = seasonOf(st);
    SPECIMENS.forEach(function (sp) {
      if (st.museum[sp.id] || !fits(sp.seasons, sn)) return;
      var r = w.region(sp.region); if (!r || r.strip !== strip) return;
      out.push({ kind: 'specimen', ref: sp, x: sp.x, region: sp.region });
    });
    FIELD_NOTE_SPOTS.forEach(function (f) {
      if (st.fieldNotes[f.id] || !fits(f.seasons, sn)) return;
      var r = w.region(f.region); if (!r || r.strip !== strip) return;
      out.push({ kind: 'fieldNote', ref: f, x: f.x, region: f.region });
    });
    RARE_RULES.forEach(function (rr) {
      if (st.rares[rr.id]) return;
      var r = w.region(rr.region); if (!r || r.strip !== strip) return;
      if ((st.rareShow[rr.id] || -1) >= absPhase(st)) out.push({ kind: 'rare', ref: rr, x: rr.x, region: rr.region });
    });
    return out;
  }

  // Why a rare find can't show now (null if it can): the region, the time, the gear, the model.
  function rareBlocked(st, rr) {
    if (!held(st, rr.region)) return 'Not your patch yet.';
    if (rr.species && goneIn(st, rr.region, rr.species)) return 'The model says this species is gone from here. Bring it back first.';
    if (!fits(rr.seasons, seasonOf(st)) || !fits(rr.phases, st.clock.phase)) return 'Wrong time.';
    if (rr.gear && st.gear.indexOf(rr.gear) < 0) return 'Needs gear.';
    if (rr.need) { var why = rr.need(st); if (why) return why; }
    return null;
  }
  // A visit: the ranger is near a rare find's place. Once per time of day it rolls the chance.
  // Returns the rare rule if it just appeared, else null. rand: a seeded () → [0, 1).
  function visit(st, x, strip, rand) {
    ensure(st);
    var w = W(), now = absPhase(st), out = null;
    RARE_RULES.forEach(function (rr) {
      if (out || st.rares[rr.id]) return;
      var r = w.region(rr.region); if (!r || r.strip !== strip || Math.abs(rr.x - x) > RARE_NEAR) return;
      if ((st.rareShow[rr.id] || -1) >= now) return;
      if (rareBlocked(st, rr)) return;
      var v = st.rareVisits[rr.id] || (st.rareVisits[rr.id] = { n: 0, last: -1 });
      if (v.last === now) return;
      v.last = now; v.n++;
      if (rand() < CHANCE[Math.min(CHANCE.length, v.n) - 1]) { st.rareShow[rr.id] = now; out = rr; }
    });
    return out;
  }
  function logRare(st, id) {
    ensure(st);
    if (st.rares[id]) return false;
    st.rares[id] = { season: st.clock.season, phase: st.clock.phase };
    delete st.rareShow[id];
    st.album['rare:' + id] = { stars: 3, season: st.clock.season };
    return true;
  }
  function collectSpecimen(st, id) { ensure(st); if (st.museum[id]) return false; st.museum[id] = { season: st.clock.season }; return true; }
  function logFieldNote(st, id) { ensure(st); if (st.fieldNotes[id]) return false; st.fieldNotes[id] = { season: st.clock.season }; return true; }

  // The model's habitat for a species where it was photographed (0–1), or null where there's no model.
  function habitat(st, n, id) {
    var m = M(); if (!m || !st.model || !m.modelled(n) || !held(st, n)) return null;
    var c = m.REGIONS[n]; if (!c) return null;
    var rs = st.model.reg[n]; if (!rs || !(id in rs.a)) return null;
    if (c.consumers[id]) {
      var d = {}, DD = D().DIALS; for (var k in DD) d[k] = DD[k].start; for (var q in st.dials) d[q] = st.dials[q];
      return Math.max(0, Math.min(1, c.consumers[id].hab(rs.mt, rs.a, d)));
    }
    return Math.max(0, Math.min(1, rs.a[id] / 80));     // plants and decomposers: how much of it there is
  }
  // Take a photo of a journal species in region n now. Returns the stars and the reason for each.
  function photo(st, id, n) {
    ensure(st);
    var be = BEHAVIOUR[id] || {}, sn = seasonOf(st);
    var doing = !!be.b && fits(be.s, sn) && fits(be.ph, st.clock.phase);
    var hab = habitat(st, n, id);
    var home = hab === null ? true : hab >= 0.6;
    var stars = 1 + (doing ? 1 : 0) + (home ? 1 : 0);
    var prev = st.album[id] ? st.album[id].stars : 0;
    var gain = Math.max(0, stars - prev);
    if (stars > prev) st.album[id] = { stars: stars, b: doing, h: home, season: st.clock.season, phase: st.clock.phase, region: n };
    return { stars: stars, behaviour: doing ? be.b : null, habitat: home, hab: hab, best: Math.max(prev, stars), gain: gain, prev: prev };
  }

  // Gear earned by counts (design §13). Returns the ids just given.
  function earnGear(st) {
    ensure(st);
    var out = [];
    function give(id, ok) { if (ok && st.gear.indexOf(id) < 0) { st.gear.push(id); out.push(id); } }
    give('dipNet', (st.reqDone[1] || 0) >= 3);
    give('soilProbe', Object.keys(st.fieldNotes).length >= 3);
    give('nightCam', Object.keys(st.rares).length >= 5);
    return out;
  }
  // Gear that comes with a promotion out of a region (design §13: R3 drone, R4 scope, R5 sound recorder).
  var PROMO_GEAR = { 3: 'drone', 4: 'scope', 5: 'hydrophone' };

  function counts(st) {
    ensure(st);
    var threeStar = Object.keys(st.album).filter(function (k) { return st.album[k].stars >= 3; }).length;
    return { museum: Object.keys(st.museum).length, museumOf: SPECIMENS.length, fieldNotes: Object.keys(st.fieldNotes).length,
      rares: Object.keys(st.rares).length, raresOf: RARE_RULES.length, album: Object.keys(st.album).length, threeStar: threeStar };
  }

  var OUT = { SPECIMENS: SPECIMENS, FIELD_NOTE_SPOTS: FIELD_NOTE_SPOTS, RARE_RULES: RARE_RULES, RARE_NEAR: RARE_NEAR, CHANCE: CHANCE,
    BEHAVIOUR: BEHAVIOUR, PROMO_GEAR: PROMO_GEAR,
    ensure: ensure, finds: finds, rareBlocked: rareBlocked, visit: visit, logRare: logRare, collectSpecimen: collectSpecimen,
    logFieldNote: logFieldNote, habitat: habitat, photo: photo, earnGear: earnGear, counts: counts };
  if (typeof module !== 'undefined' && module.exports) module.exports = OUT;
  else (root.VR = root.VR || {}).collect = OUT;
})(this);
