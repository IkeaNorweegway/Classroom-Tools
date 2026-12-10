/* Valley Ranger · "What would help?" alerts (design v2 §10, the v1 §11 table). No DOM: runs in Node.
   After a season tick, an alert can fire when something in a held region crosses its line: a species at
   risk under 20, or another value past its line that got worse this season or came with a Region Health
   drop of 10 or more. Three choices: the right one names the dial that fixes the biggest loss; the wrong
   ones change nothing and get one line of why. Limits (games rules 8–9): at most one alert a tick, never
   two seasons in a row, and a kind retires to a one-line note after 2 first-try answers or 4 showings.
   Thresholds fit the model's ranges (willow 40, grizzlies 30, whitebark 38; see As built 6c).
   The alert never moves a dial: the student does that at the station (test: scripts/ranger/test_alerts.cjs). */
(function (root) {
  'use strict';

  // val(m): the value the alert watches. bad(v): past its line. dial: [id, the setting the right answer
  // points to, 'up' or 'down']. fixed(d): the dial is already there, so the alert would point nowhere.
  var KINDS = [
    { id: 'caribou', n: 4, risk: true, title: 'Caribou below 20 in the boreal', key: 'caribou', below: 20, dial: ['lineRestore', 10, 'up'],
      right: 'Restore old cut lines: plant spruce on them so the wolves can\'t travel them.',
      why: 'The cut lines are highways for wolves into the caribou\'s old forest.',
      wrong: [['Feed the caribou hay.', 'Food isn\'t their problem: wolves travelling the cut lines are.'],
              ['Move the caribou to the prairie.', 'No lichen there. It\'s the wrong habitat.']] },
    { id: 'willow', n: 5, title: 'Creek willow below 40 in the foothills', key: 'willow', below: 40, dial: ['wolfRemoval', 0, 'down'],
      right: 'Stop removing wolves (use guard dogs at Box K).',
      why: 'With the wolves around, the elk stop lingering on the creek, and the willow grows back.',
      wrong: [['Plant grass for the elk.', 'The elk still eat the willow first.'],
              ['Spray the willow with fertilizer.', 'The willow isn\'t short of food. It\'s being eaten.']] },
    { id: 'trout5', n: 5, risk: true, title: 'Bull trout below 20 in the foothills creek', key: 'bullTrout', below: 20, dial: ['wolfRemoval', 0, 'down'],
      right: 'Stop removing wolves, so the willow comes back and shades the creek.',
      why: 'Bull trout need cold water. Willow shade keeps the creek cold, and the wolves keep the elk off the willow.',
      wrong: [['Stock more trout.', 'They die in the warm water too.'],
              ['Add rocks to the creek.', 'The water temperature is the limit, not the rocks.']] },
    { id: 'trout1', n: 1, risk: true, title: 'Bull trout below 20 in the wetland creek', key: 'bullTrout', below: 20, dial: ['setback', 120, 'up'],
      right: 'Move the campground back from the water.',
      why: 'Campsites at the edge wash soil into the creek. Muddy water smothers the trout\'s food and eggs.',
      wrong: [['Stock more trout.', 'New trout meet the same muddy water.'],
              ['Feed the trout.', 'Food isn\'t the limit. The muddy water is.']] },
    { id: 'frogs', n: 1, risk: true, title: 'Leopard frogs below 20 in the wetland', key: 'leopardFrog', below: 20, dial: ['setback', 120, 'up'],
      right: 'Move the campground back from the water.',
      why: 'Frogs breathe through their skin and lay eggs in the shallows, where the campground\'s runoff goes.',
      wrong: [['Catch frogs from another marsh and bring them here.', 'They\'d meet the same dirty water.'],
              ['Drain the marsh to stop the mosquitoes.', 'No marsh, no frogs.']] },
    { id: 'water', n: 1, title: 'Beaver pond water below 30', key: 'water', label: 'Pond water', below: 30, dial: ['leveller', 20, 'down'], meter: true,
      right: 'Raise the pond leveller pipe (a shallower pipe drains less).',
      why: 'The beaver pond is the marsh\'s water store. The leveller pipe drains it.',
      wrong: [['Pump water in from town.', 'The next dry spell takes it again.'],
              ['Plant more cattails.', 'No water, no cattails.']] },
    { id: 'loose', n: 1, title: 'Loosestrife above 30 in the marsh', key: 'loosestrife', label: 'Loosestrife', above: 30, dial: ['boatWash', 80, 'up'], meter: true,
      right: 'Wash more boats (and release leaf beetles: a field job).',
      why: 'Loosestrife rides in on boats. The wash stops new plants arriving; the beetles eat the ones already there.',
      wrong: [['Mow it.', 'It grows back from the roots.'],
              ['Wait for winter.', 'It comes back every spring.']] },
    { id: 'oldforest', n: 4, title: 'Old forest cover below 40 in the boreal', key: 'cover', label: 'Old forest cover', below: 40, dial: ['setAside', 70, 'up'], meter: true,
      right: 'Set aside more old growth from logging.',
      why: 'Caribou lichen and the fungi in the fallen logs need forest that is a century old. It can\'t be replanted in a few years.',
      wrong: [['Plant young pine on the clearcuts.', 'Young trees aren\'t old forest. Tree lichen takes about 80 years to come back.'],
              ['Spray the forest for insects.', 'Insects aren\'t taking the old forest. Logging is.']] },
    { id: 'hawks', n: 2, title: 'Hawks and badgers falling in the parkland', key: 'swainsons', below: 20, dial: ['bait', 10, 'down'],
      right: 'Lower the poison bait.',
      why: 'The hawks and badgers eat poisoned ground squirrels. The poison moves up the food web.',
      wrong: [['Put up more perch poles.', 'The hawks are being poisoned, not short of perches.'],
              ['Feed the hawks.', 'They\'re eating poisoned squirrels.']] },
    { id: 'pronghorn', n: 3, title: 'Pronghorn falling on the prairie', key: 'pronghorn', below: 20, dial: ['wire', 44, 'up'],
      right: 'Raise the fence\'s bottom wire.',
      why: 'Pronghorn crawl under fences. They don\'t jump. A low wire cuts them off from the grass.',
      wrong: [['Plant more grass.', 'The herd can\'t reach it.'],
              ['Bring in more pronghorn.', 'They\'ll be stuck too.']] },
    { id: 'grizzly6', n: 6, risk: true, title: 'Grizzlies below 30 in the Rockies', key: 'grizzly', below: 30, dial: ['visitors', 325, 'down'],
      right: 'Lower the trail visitor limit.',
      why: 'Grizzlies leave meadows that are busy with hikers.',
      wrong: [['Put out food for the bears.', 'Fed bears get into trouble with people.'],
              ['Move the bears to the foothills.', 'They\'d come back to their own range, and it\'s still busy.']] },
    { id: 'whitebark', n: 6, risk: true, title: 'Whitebark pine below 38 in the Rockies', key: 'whitebark', below: 38, dial: ['seedlings', 900, 'up'],
      right: 'Plant more rust-resistant seedlings.',
      why: 'Blister rust kills the old pines. Resistant seedlings are the new stand.',
      wrong: [['Cut down the sick trees.', 'The rust is in the air. The next trees get it too.'],
              ['Wait for the pines to come back.', 'Without resistant trees, the rust keeps winning.']] }
  ];

  // batch 7: the design's Coulee Bend row
  KINDS.push({ id: 'cottonwood', n: 7, title: 'Cottonwoods not replacing themselves in Coulee Bend', key: 'cottonYoung', label: 'Young cottonwoods', below: 12, dial: ['flood', 70, 'up'], meter: true,
    // the release only acts in spring, so this alert comes after the fall or winter tick, before the flood
    after: [2, 3],
    // with cattle crowding the flats, trampling is the bigger loss: the flats alert points there instead
    skip: function (d) { return d.flatsGrazing > 24; },
    right: 'Raise the spring flood release from the dam.',
    why: 'Cottonwood seeds only grow on fresh, wet sand that a spring flood lays down along the river.',
    wrong: [['Water the trees.', 'Seedlings need fresh flood-laid sand, not a hose.'],
            ['Plant spruce along the river.', 'Wrong tree for a dry river valley.']] });
  KINDS.push({ id: 'flats', n: 7, risk: true, title: 'Short-horned lizards below 20 on the river flats', key: 'hornedLizard', below: 20, dial: ['flatsGrazing', 12, 'down'],
    right: 'Lower the grazing on the river flats.',
    why: 'Too many cattle trample the warm slopes where the lizards live and lay their young, and the cottonwood seedlings with them.',
    wrong: [['Bring in lizards from Saskatchewan.', 'They\'d meet the same trampled slopes.'],
            ['Let the grass grow as tall as it can.', 'The lizards need some open ground. The problem is too many hooves, not too little grass.']] });

  var MAX_SHOWN = 4, RETIRE_FIRST = 2, POINTS = 5;

  function kind(id) { return KINDS.filter(function (k) { return k.id === id; })[0]; }
  function valueOf(m, k) {
    var rs = m.reg && m.reg[k.n]; if (!rs) return null;
    return k.key in rs.a ? rs.a[k.key] : rs.mt[k.key];
  }
  function isBad(k, v) { return v !== null && v !== undefined && (k.below !== undefined ? v < k.below : v > k.above); }
  function isFixed(k, dials) {
    var v = dials[k.dial[0]]; if (v === undefined) return false;
    return k.dial[2] === 'up' ? v >= k.dial[1] : v <= k.dial[1];
  }
  // How far past the line, as a share of the line (to pick the worst when several are bad).
  function severity(k, v) { return k.below !== undefined ? (k.below - v) / k.below : (v - k.above) / k.above; }

  function ensure(s) {
    if (!s.alerts) s.alerts = { kinds: {}, lastStep: -9, open: null, log: [] };
    return s.alerts;
  }
  function kindState(s, id) { var a = ensure(s); return a.kinds[id] || (a.kinds[id] = { shown: 0, firstTry: 0 }); }
  function retired(s, id) { var e = kindState(s, id); return e.firstTry >= RETIRE_FIRST || e.shown >= MAX_SHOWN; }

  // The value a season ago, from the model's history (the record before the last).
  function previous(m, k) {
    var h = m.history; if (!h || h.length < 2) return null;
    var r = h[h.length - 2].mt && h[h.length - 2].mt[k.n];
    return r && r[k.key] !== undefined ? r[k.key] : null;
  }

  // After a season tick: the alert to show (or a note for a retired kind), or null.
  // sum: stepSeason's summary (before/after Region Health by region).
  function check(s, sum, only) {             // only: a kind id (tests)
    var a = ensure(s), m = s.model;
    if (!m || m.step - a.lastStep < 2) return null;          // never two seasons in a row
    var cands = [];
    KINDS.forEach(function (k) {
      if (s.held.indexOf(k.n) < 0 || !(k.dial[0] in s.dials) || (only && k.id !== only)) return;
      var last = m.history && m.history[m.history.length - 1];
      if (k.after && !(last && k.after.indexOf(last.season) >= 0)) return;
      if (k.skip && k.skip(s.dials)) return;
      var v = valueOf(m, k);
      if (!isBad(k, v) || isFixed(k, s.dials)) return;
      var prev = previous(m, k);
      var drop = sum && sum.before && sum.after && sum.before[k.n] !== undefined ? sum.before[k.n] - sum.after[k.n] : 0;
      var worse = prev !== null && (k.below !== undefined ? v < prev : v > prev);
      if (!(k.risk || drop >= 10 || worse)) return;
      cands.push({ k: k, v: v, sev: severity(k, v) });
    });
    if (!cands.length) return null;
    cands.sort(function (x, y) { return y.sev - x.sev; });
    var c = cands[0];
    a.lastStep = m.step;
    if (retired(s, c.k.id)) return { note: true, id: c.k.id, line: c.k.title + '. ' + c.k.right };
    kindState(s, c.k.id).shown++;
    a.open = { id: c.k.id, step: m.step, value: Math.round(c.v), tries: 0, done: false };
    return { note: false, id: c.k.id, alert: a.open };
  }

  // The three choices in a fixed shuffle for this showing (by step), each { i, t }; i 0 is right.
  function choices(s, id) {
    var k = kind(id), a = ensure(s), seed = (a.open && a.open.step) || 0;
    var out = [{ i: 0, t: k.right }, { i: 1, t: k.wrong[0][0] }, { i: 2, t: k.wrong[1][0] }];
    var r = seed % 3;
    return out.slice(r).concat(out.slice(0, r));
  }
  // An answer: { ok, firstTry, why, dial: [name, value] for the right one }.
  function answer(s, i) {
    var a = ensure(s), o = a.open; if (!o || o.done) return null;
    var k = kind(o.id);
    o.tries++;
    if (i === 0) {
      o.done = true;
      var first = o.tries === 1;
      if (first) kindState(s, k.id).firstTry++;
      a.log.push({ id: k.id, step: o.step, firstTry: first });
      return { ok: true, firstTry: first, why: k.why, dial: k.dial, points: first ? POINTS : 0 };
    }
    return { ok: false, why: k.wrong[i - 1][1] };
  }
  // Not now: the alert closes with nothing changed (it still counts as shown).
  function dismiss(s) { var a = ensure(s); if (a.open) { a.log.push({ id: a.open.id, step: a.open.step, skipped: true }); a.open = null; } }
  function close(s) { var a = ensure(s); a.open = null; }

  // The board's Alerts line: what is still past its line, with the dial it points to.
  function boardLine(s) {
    var a = ensure(s), m = s.model, out = [];
    a.log.slice(-6).forEach(function (e) {
      var k = kind(e.id); if (!k || e.skipped) return;
      var v = valueOf(m, k);
      if (isBad(k, v) && out.indexOf(k) < 0) out.push(k);
    });
    return out.map(function (k) { return { id: k.id, title: k.title, right: k.right, fixed: isFixed(k, s.dials) }; });
  }

  // ── The drone (herd counts) and the sound recorder (calls), design §13 ──
  // Herd sizes from the model: abundance × animals per point (a region's whole herd).
  var HERDS = { elk: 3, muleDeer: 2, pronghorn: 2, caribou: 0.6, bighorn: 1.2, moose: 0.5, wolf: 0.15 };
  // Who calls, and what it sounds like. Heard when it is out now (its habits) and the model has more than 8.
  var CALLERS = {
    leopardFrog: { call: 'a long rattling snore from the shallows', seasons: [0, 1] },
    mallard: { call: 'quacking on the open water' },
    warbler: { call: 'sweet-sweet-I\'m-so-sweet from the willows', seasons: [0, 1] },
    heron: { call: 'a deep croak as it lifts off' },
    swainsons: { call: 'a high, thin scream overhead' },
    coyote: { call: 'yips and a wavering howl' },
    sharptail: { call: 'cooing and cackling on the dancing ground', seasons: [0] },
    burrowingOwl: { call: 'a soft coo-cooo from the burrows' },
    wolf: { call: 'a long howl, then the pack joining in' },
    redSquirrel: { call: 'an angry chatter from a spruce' },
    elk: { call: 'a bull elk bugling', seasons: [2] },
    pika: { call: 'a sharp eeep from the rock pile' },
    nutcracker: { call: 'a harsh kraaa from the pines' },
    bighorn: { call: 'the crack of two rams clashing', seasons: [2] },
    rattlesnake: { call: 'a dry buzzing rattle from the rocks' },
    goldenEagle: { call: 'a thin, high yelp over the cliffs' }
  };
  function regionHas(m, n, id) { var rs = m.reg && m.reg[n]; return !!(rs && id in rs.a); }
  // Herd counts for a held region: [{ id, now, last }] (last is a season ago, or null).
  function droneCount(m, n) {
    var out = [];
    Object.keys(HERDS).forEach(function (id) {
      if (!regionHas(m, n, id)) return;
      var h = m.history || [], k = HERDS[id];
      var prev = h.length >= 2 && h[h.length - 2].mt && h[h.length - 2].mt[n] ? h[h.length - 2].mt[n][id] : null;
      out.push({ id: id, now: Math.round(m.reg[n].a[id] * k), last: prev === null || prev === undefined ? null : Math.round(prev * k) });
    });
    return out;
  }
  // Calls heard in a held region now. out(id) is world.speciesOut (null when the species is out now).
  function recordCalls(m, n, season, out) {
    var heard = [], quiet = [];
    Object.keys(CALLERS).forEach(function (id) {
      if (!regionHas(m, n, id)) return;
      var c = CALLERS[id];
      if (c.seasons && c.seasons.indexOf(season) < 0) return;
      if (out(id)) return;
      var v = m.reg[n].a[id];
      if (v > 8) heard.push({ id: id, call: c.call, many: v >= 60 ? 'many' : v >= 30 ? 'several' : 'a few' });
      else quiet.push({ id: id });
    });
    return { heard: heard, quiet: quiet };
  }

  var ALERTS = { KINDS: KINDS, POINTS: POINTS, MAX_SHOWN: MAX_SHOWN, RETIRE_FIRST: RETIRE_FIRST,
    kind: kind, valueOf: valueOf, isBad: isBad, isFixed: isFixed, ensure: ensure, retired: retired,
    check: check, choices: choices, answer: answer, dismiss: dismiss, close: close, boardLine: boardLine,
    HERDS: HERDS, CALLERS: CALLERS, droneCount: droneCount, recordCalls: recordCalls };
  if (typeof module !== 'undefined' && module.exports) module.exports = ALERTS;
  else (root.VR = root.VR || {}).alerts = ALERTS;
})(this);
