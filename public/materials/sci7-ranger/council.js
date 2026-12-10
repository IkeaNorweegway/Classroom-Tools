/* Valley Ranger · council.js  (batch 7b: the council, the endings, after the story; design v2 §14–15)
   No DOM: runs in Node.
   The council meets once Coulee Bend's main problem is solved and its health has been at or above 75
   for 3 seasons. The student builds the case for the Coulee Bend plan: three claims, each backed by
   one card from a deck made of their own play (readings, journal counts, photos, trend graphs) with
   a few misconception notes mixed in, which never count. Evidence = the claims with a fitting card,
   + 1 if town support is 60 or more (0–4). The ending reads Valley Health (all held regions) and the
   evidence (§14's table). A weaker ending isn't final: the council can be called again 4 seasons later.
   After the story (§15): Keep playing (both valleys stay live, about one event a year) or New Game+
   (a degraded Ghost Pine; gear, journal, museum, album, signs, rare finds and badges kept). */
(function (root) {
  'use strict';
  function VRd() { return root.VR; }
  function D() { return VRd().data; }
  function M() { return VRd().model; }
  function r0(v) { return Math.round(v); }

  var RECALL = 4;                 // seasons before the council can be called again
  var TARGET = 75;                // Coulee Bend's health for the council (and Valley Health for the best endings)
  // Lost Valley: design §14 says Valley Health under 40, but with every dial at its worst end for 15 years
  // the model's Valley Health bottoms out near 45 (the town side keeps Services up). Fitted to the model,
  // as the alert thresholds were (As built 6c): under 50 is a valley wrecked for years.
  var LOST = 50;
  var POINTS = 5;                 // each claim with a fitting card (design §16)
  var PRESTIGE_KEY = 'sci7-valley-ranger-v1-prestige';

  // The three claims of the Coulee Bend plan (design §14). fits(card): the card backs this claim.
  var CLAIMS = [
    { id: 'abiotic', need: 'a non-living (abiotic) clue', t: 'A spring flood release brings back the cottonwoods.',
      fits: function (c) { return c.kind === 'reading' && ((c.key === 'floodPulse' && c.to >= 55) || (c.key === 'sand' && c.best >= 30)); },
      why: function (c) {
        if (c.kind === 'myth') return c.why;
        if (c.kind !== 'reading') return c.name + ' is a living thing (biotic) or a graph. This claim needs a non-living reading: water, sand, a flood.';
        return c.name + ' is non-living, but it isn\'t about the flood and the sand the cottonwood seeds need.';
      } },
    { id: 'biotic', need: 'a living (biotic) clue', t: 'The river flats are coming back to life: the reptiles and the young trees are doing well.',
      fits: function (c) { return (c.kind === 'count' && c.to >= 30 && ['rattlesnake', 'hornedLizard', 'cottonwood'].indexOf(c.key) >= 0) ||
        (c.kind === 'photo' && c.stars >= 2 && ['rattlesnake', 'hornedLizard', 'cottonwood', 'cottonSeedlings'].indexOf(c.key) >= 0); },
      why: function (c) {
        if (c.kind === 'myth') return c.why;
        if (c.kind === 'reading') return c.name + ' is non-living (abiotic). This claim needs a living thing: a count or a photo.';
        if (c.kind === 'trend') return 'A graph is the third claim\'s job. This one needs a count or a photo of a living thing.';
        if (c.kind === 'count' && c.to < 30) return 'Only ' + c.to + ' now. That doesn\'t show the flats coming back.';
        if (c.kind === 'photo' && c.stars < 2) return 'A 1-star photo doesn\'t show much. Find one with the animal doing something, or its habitat.';
        return c.name + ' isn\'t one of the flats\' reptiles or young trees.';
      } },
    { id: 'trend', need: 'a trend over the seasons', t: 'The plan is working: Coulee Bend has been getting better season by season.',
      fits: function (c) { return c.kind === 'trend' && c.better >= 5; },
      why: function (c) {
        if (c.kind === 'myth') return c.why;
        if (c.kind !== 'trend') return 'One reading or one count is a single moment. This claim needs a graph over the seasons.';
        return 'This graph doesn\'t show things getting better: ' + c.from + ' → ' + c.to + '.';
      } }
  ];

  // Misconception notes (design §14: "in the deck, and don't count"), from the unit's list.
  var MYTHS = [
    { id: 'm-recover', name: 'A council member\'s note', text: '"Nature always recovers. Leave the river alone and the trees will come back."', why: 'Not here: with the dam holding the flood back, no new cottonwoods had started in years. Nature needed the flood back.' },
    { id: 'm-flood', name: 'A letter to the paper', text: '"Floods only destroy. The dam should hold every flood back."', why: 'The spring flood is the disturbance that lays down the sand cottonwood seeds need.' },
    { id: 'm-water', name: 'A neighbour\'s note', text: '"Water is non-living, so the river can\'t affect the trees."', why: 'Biotic and abiotic depend on each other: the trees need the river\'s flood and sand.' },
    { id: 'm-cattle', name: 'A rancher\'s note', text: '"More cattle eat more grass, so more grass means more cattle and more of everything."', why: 'Only about 10% of the grass\'s energy becomes cattle, and too many hooves trample the seedlings and the lizards\' slopes.' }
  ];

  // Readings (abiotic), counts (biotic, from the journal), trend graphs: from the student's own seasons.
  var READINGS = [['floodPulse', 'Spring flood release', '%'], ['sand', 'Fresh sand bars', ''], ['grassHeight', 'Grass on the flats', ' cm'], ['riverRoad', 'Riverside road flooding', '']];
  var COUNTS = [['cottonwood', 'Plains cottonwoods'], ['rattlesnake', 'Prairie rattlesnakes'], ['hornedLizard', 'Short-horned lizards'], ['goldenEagle', 'Golden eagles'], ['sage', 'Prairie sage']];
  // trend keys: [key, name, +1 if up is better, −1 if down is better]
  var TRENDS = [['cottonYoung', 'Young cottonwoods', 1], ['rattlesnake', 'Rattlesnakes', 1], ['hornedLizard', 'Short-horned lizards', 1], ['roadKill', 'Snakes killed on the road', -1], ['oldStand', 'Old cottonwoods', 1]];

  function series(s, key) {
    return (s.model.history || []).filter(function (h) { return h.mt && h.mt[7] && h.mt[7][key] !== undefined; }).map(function (h) { return h.mt[7][key]; });
  }
  function nameOf(id) {
    var sp = VRd().species && VRd().species.SPECIES ? VRd().species.SPECIES.filter(function (x) { return x.id === id; })[0] : null;
    return sp ? sp.name : id;
  }

  // The deck, in a fixed shuffle for this council (seeded by the model step).
  function deck(s) {
    var out = [];
    READINGS.forEach(function (r) {
      var v = series(s, r[0]); if (!v.length) return;
      out.push({ id: 'read:' + r[0], kind: 'reading', key: r[0], icon: '📏', name: r[1], to: r0(v[v.length - 1]), best: r0(Math.max.apply(null, v)),
        text: r[1] + ': ' + r0(v[v.length - 1]) + r[2] + ' now (highest ' + r0(Math.max.apply(null, v)) + r[2] + ').' });
    });
    COUNTS.forEach(function (c) {
      if (!(s.journal && s.journal[c[0]])) return;                // only what you have logged
      var v = series(s, c[0]); if (!v.length) return;
      out.push({ id: 'count:' + c[0], kind: 'count', key: c[0], icon: '📓', name: c[1], to: r0(v[v.length - 1]), text: c[1] + ' in Coulee Bend: ' + r0(v[v.length - 1]) + ' now.' });
    });
    Object.keys(s.album || {}).forEach(function (k) {
      var p = s.album[k], id = k.indexOf('rare:') === 0 ? k.slice(5) : k;
      var inR7 = p.region === 7 || id === 'cottonSeedlings' || id === 'yuccaMoth' || (M().REGIONS[7] && M().REGIONS[7].species.indexOf(id) >= 0 && p.region === undefined);
      if (!inR7) return;
      var nm = id === 'cottonSeedlings' ? 'Cottonwood seedlings on new sand' : id === 'yuccaMoth' ? 'Yucca moth on soapweed' : nameOf(id);
      out.push({ id: 'photo:' + k, kind: 'photo', key: id, icon: '📷', name: 'Photo: ' + nm, stars: p.stars, text: 'Your photo of ' + nm.toLowerCase() + ' (' + '★'.repeat(p.stars) + ').' });
    });
    TRENDS.forEach(function (t) {
      var v = series(s, t[0]); if (v.length < 3) return;
      var a = r0(v[0]), b = r0(v[v.length - 1]);
      out.push({ id: 'trend:' + t[0], kind: 'trend', key: t[0], icon: '📈', name: 'Graph: ' + t[1], from: a, to: b, better: (b - a) * t[2], seasons: v.length, values: v.map(r0),
        text: t[1] + ' over ' + v.length + ' seasons: ' + a + ' → ' + b + '.' });
    });
    MYTHS.forEach(function (m) { out.push({ id: m.id, kind: 'myth', icon: '💬', name: m.name, text: m.text, why: m.why }); });
    // a fixed shuffle (by model step), so the order doesn't give the type away
    var rand = M().rng((s.model.seed || 1) + (s.model.step || 0) * 131);
    for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = out[i]; out[i] = out[j]; out[j] = t; }
    return out;
  }

  function ensure(s) {
    if (!s.council || typeof s.council !== 'object') s.council = { meetings: [], ready: false, lastStep: null };
    if (!Array.isArray(s.council.meetings)) s.council.meetings = [];
    return s.council;
  }
  function valleyHealth(s) { return M().valleyHealth(s.model, s.held); }

  // After a season tick: is the council ready to meet? Returns true the first season it becomes ready.
  function check(s) {
    var c = ensure(s);
    if (c.ready || s.held.indexOf(7) < 0) return false;
    if (c.lastStep === null) {                     // the first meeting: Coulee Bend solved and healthy
      var pr = M().problem(s.model, 7);
      if (!pr || !pr.solved || pr.streak < 3) return false;
    } else if (s.model.step - c.lastStep < RECALL) return false;   // after that, the student can call it every 4 seasons
    if (s.ending && s.ending.id === 'thriving') return false;      // nothing left to win; Keep playing
    c.ready = true;
    s.flags.councilReady = true;
    return true;
  }
  // Seasons until the council can be called again (0 = now), or null if it isn't waiting.
  function recallIn(s) {
    var c = ensure(s);
    if (c.lastStep === null || c.ready) return null;
    return Math.max(0, RECALL - (s.model.step - c.lastStep));
  }

  // Present: picks = { abiotic: cardId, biotic: cardId, trend: cardId }. Returns the meeting.
  function present(s, picks) {
    var c = ensure(s), cards = deck(s), byId = {};
    cards.forEach(function (k) { byId[k.id] = k; });
    var rows = CLAIMS.map(function (cl) {
      var card = byId[picks[cl.id]] || null;
      var fit = !!card && cl.fits(card);
      return { claim: cl.id, t: cl.t, card: card ? { id: card.id, name: card.name, text: card.text, kind: card.kind } : null, fits: fit, why: fit || !card ? null : cl.why(card) };
    });
    var fitting = rows.filter(function (r) { return r.fits; }).length;
    var support = s.model.support;
    var evidence = fitting + (support >= 60 ? 1 : 0);
    var vh = valleyHealth(s);
    var end = endingOf(vh, evidence);
    var meet = { step: s.model.step, season: s.clock ? s.clock.season : 0, rows: rows, fitting: fitting, support: Math.round(support), evidence: evidence, vh: vh, ending: end.id, points: fitting * POINTS };
    c.meetings.push(meet);
    c.ready = false; c.lastStep = s.model.step;
    s.flags.councilReady = false;
    s.ending = { id: end.id, step: s.model.step };
    s.flags.storyDone = true;
    return meet;
  }

  // Design §14's table.
  var ENDINGS = [
    { id: 'thriving', name: 'Thriving Valley', line: 'The council passes the Coulee Bend plan, and both valleys are thriving. Your evidence made the case.' },
    { id: 'balance', name: 'Hard-won Balance', line: 'The valleys are healthy, but the council wasn\'t fully convinced. The plan passes with changes.' },
    { id: 'second', name: 'Second Chance', line: 'Your case was strong, but the valleys still need work. The council gives the plan a second chance.' },
    { id: 'fragile', name: 'Fragile Valley', line: 'The valleys are hanging on, and the case wasn\'t strong enough. The council will meet again.' },
    { id: 'lost', name: 'Lost Valley', line: 'Too much has been lost, and the council isn\'t convinced. Keep working: species can come back.' }
  ];
  function endingOf(vh, evidence) {
    var id = vh >= TARGET ? (evidence >= 4 ? 'thriving' : 'balance') : evidence >= 4 ? 'second' : vh >= LOST ? 'fragile' : 'lost';
    return ENDINGS.filter(function (e) { return e.id === id; })[0];
  }
  function ending(id) { return ENDINGS.filter(function (e) { return e.id === id; })[0]; }

  // "10 years later" (design §14): one card per held region, read from its dials and meters.
  function epilogue(s) {
    var d = s.dials, m = s.model, out = [];
    function good(n) { return m.rh[n] >= ((D().REGIONS.filter(function (r) { return r.n === n; })[0] || {}).target || 70); }
    function a(n, k) { var rs = m.reg[n]; return rs ? (k in rs.a ? rs.a[k] : rs.mt[k]) : 0; }
    var L = {
      1: good(1) ? 'The campground sits ' + d.setback + ' m back from the water. Frogs still call at the marsh every spring evening.' : 'The marsh is quieter than it was. Fewer frogs call at dusk, and the creek runs muddy after rain.',
      2: good(2) ? 'Hawks sit on the perch poles over the hay fields, and the badgers dig where they like. The bait is ' + (d.bait <= 15 ? 'long gone' : 'still out on ' + d.bait + '% of the fields') + '.' : 'The hay fields still fight ground squirrels, and the hawks are scarce.',
      3: good(3) ? 'Cattle graze half and leave half. Pronghorn slip under the ' + d.wire + ' cm wire, and owls bob at the burrows.' : 'The lease grass is short and tired, and the pronghorn are fewer.',
      4: good(4) ? 'The old cut lines are green with young spruce. Caribou tracks cross the lichen in the old forest.' : 'Wolves still run the cut lines, and the caribou herd is small.',
      5: good(5) ? 'The burn is a patchwork of aspen and berries. Wolves keep the elk moving, and the creek willow shades the trout.' : 'The foothills creek is warm and the willow thin. Dale and the wolves still argue.',
      6: good(6) ? 'Young rust-resistant whitebarks dot the treeline, and the nutcrackers are caching seeds again.' : 'More whitebarks have died at the treeline, and the trail is worn wide.',
      7: good(7) ? 'Cottonwoods as tall as a house line the river, planted by the spring floods. Snakes cross under the road.' : 'The cottonwoods along the river are still mostly old. The plan needs another try.'
    };
    s.held.slice().sort(function (x, y) { return x - y; }).forEach(function (n) {
      var r = D().REGIONS.filter(function (q) { return q.n === n; })[0];
      out.push({ n: n, region: r.short, good: good(n), text: L[n], health: Math.round(m.rh[n]) });
    });
    void a;
    return out;
  }

  // ── After the story: live-valley events (design §15), about one a year ──
  var LIVE = [
    { id: 'grasshopper', n: 3, title: 'A grasshopper year on the prairie', apply: function (rs) { rs.a.grasshopper = Math.min(100, rs.a.grasshopper + 25); rs.a.fescue = Math.max(6, rs.a.fescue - 18); } },
    { id: 'invasive', n: 1, title: 'A new patch of loosestrife in the marsh, from a boat that skipped the wash', apply: function (rs) { rs.mt.loosestrife = Math.min(100, rs.mt.loosestrife + 15); } },
    { id: 'storm', n: 7, title: 'A big windstorm in Coulee Bend: old cottonwoods down along the river', apply: function (rs) { rs.mt.oldStand = Math.max(15, rs.mt.oldStand - 12); rs.a.cottonwood = Math.max(6, rs.a.cottonwood - 10); } },
    { id: 'outbreak', n: 6, title: 'A bark beetle outbreak in the Rockies pines', apply: function (rs) { rs.a.whitebark = Math.max(6, rs.a.whitebark - 10); } }
  ];
  // After a season tick, once the story is done: maybe one event (at most one a year, about one a year).
  function liveEvent(s, rand) {
    if (!s.flags || !s.flags.storyDone) return null;
    var c = ensure(s), step = s.model.step;
    if (c.lastLive !== undefined && step - c.lastLive < 3) return null;
    if (rand() > 0.3) return null;
    var list = LIVE.filter(function (e) { return s.held.indexOf(e.n) >= 0 && s.model.reg[e.n]; });
    if (!list.length) return null;
    var e = list[Math.floor(rand() * list.length)];
    e.apply(s.model.reg[e.n]);
    c.lastLive = step;
    c.live = (c.live || []).concat([{ id: e.id, step: step }]);
    return e;
  }

  // ── New Game+ (design §15) ──
  // The prestige record: kept across new games under its own save key.
  function prestigeFrom(s, old) {
    var p = old && typeof old === 'object' ? JSON.parse(JSON.stringify(old)) : { stars: 0, endings: [], runs: 0 };
    if (!Array.isArray(p.endings)) p.endings = [];
    if (s.ending && p.endings.indexOf(s.ending.id) < 0) p.endings.push(s.ending.id);
    if (s.prestige && s.ending) p.finishedPlus = true;        // finished a New Game+ run (Prestige badge)
    return p;
  }
  // What a New Game+ keeps (design §15): gear, the ranger look, museum, album, journal, signs, rare finds, badges.
  var KEEP = ['gear', 'journal', 'museum', 'album', 'signs', 'rares', 'fieldNotes', 'badges', 'look'];
  function carry(oldState) {
    var out = {};
    KEEP.forEach(function (k) { if (oldState[k] !== undefined) out[k] = JSON.parse(JSON.stringify(oldState[k])); });
    return out;
  }
  // A degraded Ghost Pine (design §15): lower starting values and some species already gone.
  var GONE = [[1, 'leopardFrog'], [3, 'burrowingOwl'], [4, 'caribou']];
  function degrade(m) {
    Object.keys(m.reg).forEach(function (n) {
      var rs = m.reg[n];
      Object.keys(rs.a).forEach(function (k) { rs.a[k] = Math.max(6, rs.a[k] * 0.82); });
      rs.mt.damage = Math.min(100, (rs.mt.damage || 0) + 12);
    });
    GONE.forEach(function (g) { var rs = m.reg[g[0]]; if (rs) { rs.gone[g[1]] = true; rs.a[g[1]] = 0; } });
    return m;
  }

  var COUNCIL = { CLAIMS: CLAIMS, MYTHS: MYTHS, ENDINGS: ENDINGS, LIVE: LIVE, KEEP: KEEP, GONE: GONE, RECALL: RECALL, TARGET: TARGET, POINTS: POINTS,
    PRESTIGE_KEY: PRESTIGE_KEY, LOST: LOST, ensure: ensure, check: check, recallIn: recallIn, deck: deck, present: present, endingOf: endingOf, ending: ending,
    epilogue: epilogue, liveEvent: liveEvent, prestigeFrom: prestigeFrom, carry: carry, degrade: degrade, valleyHealth: valleyHealth };
  if (typeof module !== 'undefined' && module.exports) module.exports = COUNCIL;
  else (root.VR = root.VR || {}).council = COUNCIL;
})(this);
