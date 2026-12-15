/* Valley Ranger · engine.js
   The game object G: state, save and load, the frame loop, input, movement and travel,
   interactions (station, docks, truck stops, job spots), the season tick, and the test hook.
   Loaded last; boots the game. */
(function (root) {
  'use strict';
  var VR = root.VR, D = VR.data, W = VR.world, M = VR.model, F = VR.food, T = VR.tasks, C = VR.collect, K = VR.council;
  var SAVE_KEY = 'sci7-valley-ranger-v1';
  var SAVE_VERSION = 1;

  var params = new URLSearchParams(root.location ? root.location.search : '');
  var DEBUG = params.get('debug') === '1';
  var FAST = Math.max(1, +params.get('fast') || 1);           // ?fast=N runs the clock N× (testing)

  var G = {
    state: null, cam: { x: 12.5, y: 0, ty: 0 }, drawX: 12.5,
    keys: {}, hold: 0, moving: false, walkT: 0, route: null, drive: null, act: null,
    hits: [], view: null, animating: true, reduced: false, debug: DEBUG, session: { news: null },
    canvas: null, ctx: null, dpr: 1, last: 0, borderToastAt: -99
  };

  // ── state ──
  function newState(seed) {
    var s = {
      v: SAVE_VERSION, seed: seed >>> 0, created: Date.now(),
      held: [1], gear: D.GEAR.filter(function (g) { return g.start; }).map(function (g) { return g.id; }),
      found: {}, clock: W.newClock(), model: M.newModel(seed),
      dials: {}, jobs: [], jobSeq: 0, lastReq: [], rares: {}, journal: {}, points: 0, log: [],
      signs: {}, art: {}, flags: {}, food: F.newFood(),
      hints: {}, consult: {}, solved: {}, notes: {}, answers: [], promotions: [],
      strip: 'ghost', x: 12.62, facing: -1, mode: 'foot', tracked: 'main',
      tutorialDone: false, sessions: 0, lastSeason: null, boardSeen: 0,
      settings: { reduced: null }
    };
    for (var id in D.DIALS) s.dials[id] = D.DIALS[id].start;
    var r = M.rng(seed ^ 0x5bd1e995);
    T.sync(s);                       // the wetland survey (regional task) goes on the board first
    W.refillBoard(s, r);
    C.ensure(s);
    return s;
  }

  // Saves from before batch 4: the model's region state and the new fields.
  function ensureB4(s) {
    M.upgrade(s.model);
    ['hints', 'consult', 'solved', 'notes', 'journal', 'flags'].forEach(function (k) { if (!s[k] || typeof s[k] !== 'object') s[k] = {}; });
    ['answers', 'promotions'].forEach(function (k) { if (!Array.isArray(s[k])) s[k] = []; });
    return s;
  }

  // Points for the main problem: halved per hint or consultant, never below a quarter (design §16).
  G.problemFactor = function (n) {
    var s = G.state, k = (s.hints[n] || 0) + (s.consult[n] ? 1 : 0);
    return Math.max(0.25, Math.pow(0.5, k));
  };

  // After each season's model step (design §3, §9): the main problem solved, restoration jobs,
  // and promotion to the next region.
  function afterModel() {
    var s = G.state, then = [];
    s.held.forEach(function (n) {
      var pr = M.problem(s.model, n);
      if (!pr) return;
      if (pr.solved && !s.solved[n]) {
        s.solved[n] = { season: s.clock.season, factor: G.problemFactor(n) };
        var reg = W.region(n);
        then.push(function () { VR.ui.toast(D.LINES.solved.replace('{title}', reg.problem.title), 'big'); G.addPoints(Math.round(30 * s.solved[n].factor), 'Main problem solved'); });
      }
      M.restorable(s.model, n).forEach(function (id) {
        if (s.jobs.some(function (j) { return !j.done && j.restore && j.restore.id === id && j.restore.n === n; })) return;
        var job = W.restoreJob(s, n, id);
        if (job) { s.jobs.push(job); s.newOnBoard = (s.newOnBoard || []).concat([job.uid]); }
      });
    });
    var p = W.promotion(s);
    if (p && p.ready) {
      var from = W.region(p.region), to = W.region(p.next);
      s.held.push(p.next);
      D.GEAR.forEach(function (g) { if (g.region === p.next && s.gear.indexOf(g.id) < 0) s.gear.push(g.id); });
      var pg = C.PROMO_GEAR[p.region];      // batch 5: the drone (out of R3), the scope (R4), the sound recorder (R5)
      if (pg && s.gear.indexOf(pg) < 0) { s.gear.push(pg); then.push(function () { G.gearToast(pg); }); }
      if (p.next === 2) then.push(function () { G.gearToast('truck'); });
      if (p.next === 3) then.push(function () { G.gearToast('horse'); });
      if (p.next === 4) then.push(function () { G.gearToast('floatplane'); });
      s.promotions.push({ region: p.region, season: s.clock.season, step: s.model.step });
      s.tracked = 'main';
      if (p.next === 4) { s.flags.pondRises = true; then.push(function () { VR.ui.toast('Sam: "The beavers have raised the dam. The pond is creeping toward the road. The leveller is on the wetland dials now."', 'big'); }); }
      if (p.next === 5) then.push(function () {   // batch 6: loosestrife reaches the wetland with the foothills
        VR.ui.toast('Kai at the boat launch: "There\'s a purple plant stuck to a trailer that came in from the city. Never seen it here." The boat wash is on the wetland dials now.', 'big');
        G.gearToast('helicopter');
      });
      T.sync(s);                     // the new region's regional task (R2: camera traps)
      W.refillBoard(s, G.rand);
      then.push(function () {
        G.addPoints(20, 'Promotion');
        var line = p.next === 7 ? D.LINES.toCoulee : D.LINES.promote.replace('{from}', from.short.toLowerCase()).replace('{to}', to.short.toLowerCase());
        VR.ui.radio('Sam', line, function () { VR.ui.openPromotion(p.region); });
      });
    }
    return then;
  }

  function validShape(s) {
    return s && s.v === SAVE_VERSION && Array.isArray(s.held) && s.held.length && Array.isArray(s.gear) &&
      s.clock && typeof s.clock.season === 'number' && typeof s.clock.phase === 'number' &&
      s.model && s.model.rh && Array.isArray(s.jobs) && typeof s.x === 'number' && D.STRIPS[s.strip] &&
      typeof s.points === 'number' && s.dials && typeof s.found === 'object';
  }

  function load() {
    if (DEBUG) return null;
    try {
      var raw = root.localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!validShape(s)) return null;
      if (!s.signs) s.signs = {};
      ensureB4(s);
      F.ensure(s);                 // saves from before the garden get a fresh pack and garden
      T.sync(s);                   // saves from before the regional tasks get their jobs
      C.ensure(s);                 // batch 5: museum, album, rare finds, field notes
      return s;
    } catch (e) { return null; }
  }
  function save() {
    if (G.state && G.state.badges && G.state.badges.counts) G.checkBadges();
    if (DEBUG || !G.state) return;
    try { root.localStorage.setItem(SAVE_KEY, JSON.stringify(G.state)); } catch (e) { /* storage full or blocked */ }
  }
  G.save = save;

  G.newGame = function () {
    var seed = +params.get('seed') || ((Date.now() ^ (Math.random() * 1e9)) >>> 0);
    G.state = newState(seed);
    G.drawX = G.cam.x = G.state.x;
    save();
  };

  // ── the prestige record (design §15): endings seen and prestige stars, kept across new games ──
  G.prestigeRec = null;
  function loadPrestige() {
    if (DEBUG) return G.prestigeRec;
    try { var p = JSON.parse(root.localStorage.getItem(K.PRESTIGE_KEY) || 'null'); return p && typeof p === 'object' ? p : null; } catch (e) { return null; }
  }
  G.savePrestige = function () {
    G.prestigeRec = K.prestigeFrom(G.state, G.prestigeRec || loadPrestige());
    if (G.state.prestige) G.prestigeRec.stars = Math.max(G.prestigeRec.stars || 0, G.state.prestige);
    if (!DEBUG) { try { root.localStorage.setItem(K.PRESTIGE_KEY, JSON.stringify(G.prestigeRec)); } catch (e) { /* blocked */ } }
    return G.prestigeRec;
  };
  // New Game+ (design §15): a degraded Ghost Pine, with gear, journal, museum, album, signs, rare finds
  // and badges kept, every truck stop open, and a prestige star.
  G.newGamePlus = function () {
    var old = G.state, rec = G.savePrestige();
    var keep = K.carry(old), stars = (old.prestige || 0) + 1;
    var seed = ((old.seed * 2654435761) ^ (stars * 7919)) >>> 0;
    var s = newState(seed);
    for (var k in keep) s[k] = keep[k];
    s.prestige = stars;
    s.tutorialDone = true;
    s.sessions = old.sessions;
    K.degrade(s.model);
    s.model.rh = s.model.rh || {};
    D.LANDMARKS.forEach(function (l) { s.found[W.lmId(l)] = true; });
    C.ensure(s);
    G.state = s;
    G.drawX = G.cam.x = s.x;
    rec.runs = (rec.runs || 0) + 1;
    save();
    VR.ui.refresh();
    VR.ui.radio('Sam', 'Sam here. Welcome back to Ghost Pine, ranger ★' + stars + '. It\'s had a hard few years: the frogs are gone from the marsh. Start with the wetland again.', function () {});
  };

  // ── helpers used by the UI ──
  G.rand = function () {
    var s = G.state;
    s.rngN = (s.rngN || 0) + 1;
    return M.rng(s.seed + s.rngN * 2654435761)();
  };
  G.region = function () { return W.regionAt(G.state.strip, G.state.x); };
  G.inPeek = function () { return W.isPeek(G.state, G.state.strip, G.state.x); };
  G.addPoints = function (n, why) {
    var before = W.rankOf(G.state.points).name;
    G.state.points += n;
    G.state.log.push({ season: G.state.clock.season, what: why, pts: n });
    if (G.state.log.length > 200) G.state.log.shift();
    var bd = G.checkBadges(true), line = '+' + n + ' · ' + why;
    if (bd && bd.closer.length) {
      var c = bd.closer[0];
      line += ' — that\'s ' + c.count + '/' + c.of + ' for ' + c.base + (bd.closer.length > 1 ? ' (+' + (bd.closer.length - 1) + ' more)' : '');
    }
    VR.ui.toast(line);
    var after = W.rankOf(G.state.points).name;
    if (after !== before) VR.ui.toast('New rank: ' + after + '!', 'big');
    badgeToasts(bd);
  };
  // Batch 7c: badges (design §16). checkBadges compares the counts with last time; a new tier gets a big
  // toast with its reward. `held` returns the diff for addPoints to put the nearest badge in its toast.
  G.checkBadges = function (held) {
    if (!VR.badges || !G.state) return null;
    var d = VR.badges.diff(G.state, G.prestigeRec);
    if (!held) badgeToasts(d);
    return d;
  };
  function badgeToasts(d) {
    if (!d) return;
    d.earned.forEach(function (p) {
      var rw = p.rewards[p.rewards.length - 1];
      VR.ui.toast('🏅 Badge: ' + p.name + '!' + (rw ? ' Reward: ' + rw + '.' : ''), 'big');
    });
  }
  // All Aboard: the ways of travel used this season.
  G.ride = function (mode) {
    var s = G.state, n = s.clock.season;
    if (!s.aboard || s.aboard.season !== n) s.aboard = { season: n, modes: {} };
    if (s.aboard.modes[mode]) return;
    s.aboard.modes[mode] = true;
    s.aboardBest = Math.max(s.aboardBest || 0, Object.keys(s.aboard.modes).length);
  };
  G.paused = function () { return VR.ui.blocking() || (root.document && root.document.hidden); };

  // The one thing to do now (the job board shows only this, so students always know what's next).
  // Order: the council → a regional task out in the valley → a regional task opened from the board →
  // this season's plan for the main problem (once a season, until it's solved) → one field request
  // (it stays until it's done) → back to the main problem.
  G.currentJob = function () {
    var s = G.state;
    if (G.forceJob) {                                   // tests only (?debug=1): pin one job
      var fj = s.jobs.filter(function (j) { return j.uid === G.forceJob && !j.done; })[0];
      if (fj) return { kind: 'job', job: fj };
    }
    if (s.council && s.council.ready) return { kind: 'main' };
    var tasks = s.jobs.filter(function (j) { return !j.done && j.task; });
    var tj = tasks.filter(function (j) { return !W.spotBlocked(j, s, { inCanoe: true }); })[0];   // one that has to wait steps aside
    if (tj) return { kind: 'job', job: tj };
    var bt = VR.tasksui && VR.tasksui.nextTask ? VR.tasksui.nextTask() : null;
    if (bt) return { kind: 'board', task: bt };
    var newest = Math.max.apply(null, s.held);
    if (!s.ending && !s.solved[newest] && s.planStep !== s.model.step) return { kind: 'main', plan: true };
    var open = s.jobs.filter(function (j) { return !j.done && !j.task; });
    var cur = open.filter(function (j) { return j.uid === s.curReq; })[0];
    var frozen = function (j) { return W.spotBlocked(j, s, { inCanoe: true }) === D.LINES.frozen; };
    if (!cur || frozen(cur)) {
      var free = open.filter(function (j) { return !frozen(j); });
      cur = free.filter(function (j) { return j.restore; })[0] || free.filter(function (j) { return !W.spotBlocked(j, s, { inCanoe: true }); })[0] || free[0] || null;
      s.curReq = cur ? cur.uid : null;
    }
    if (cur) return { kind: 'job', job: cur };
    return { kind: 'main', waiting: true };
  };
  // The goal the strip points at: the current job's next spot, or the main problem (the station).
  G.goal = function () {
    var s = G.state, cj = G.currentJob();
    s.tracked = cj.kind === 'job' ? cj.job.uid : 'main';
    if (cj.kind === 'job') {
      var j = cj.job, i = W.nextSpot(j, s.x), q = W.reqOf(j);
      return { kind: 'job', job: j, i: i, x: j.spots[i], strip: j.strip, title: q.title, icon: q.icon,
        step: j.got.filter(Boolean).length + 1, of: j.spots.length, canoe: q.mode === 'canoe' };
    }
    if (cj.kind === 'board')
      return { kind: 'board', x: s.x, strip: s.strip, title: cj.task.title, icon: cj.task.icon, sub: 'Open the job board (J) to start' };
    var newest = Math.max.apply(null, s.held);
    var reg = W.region(newest);
    var st = G.stationOn(reg.strip);
    if (s.council && s.council.ready) {             // batch 7b: the council is called
      var hall = W.landmarks('coulee').filter(function (l) { return l.use === 'council'; })[0];
      return { kind: 'council', x: hall.x, strip: 'coulee', title: 'The county council meets', icon: '🏛️', region: reg, sub: 'Present your evidence at the county hall' };
    }
    if (s.ending && s.solved[newest]) {             // after the council: free play, or wait for the next meeting
      var K = VR.council, wait = K ? K.recallIn(s) : null, home = G.stationOn(s.strip);
      return { kind: 'free', x: home.x, strip: s.strip, icon: '🧭', region: reg,
        title: wait !== null && s.ending.id !== 'thriving' ? 'Make your valleys stronger' : 'Both valleys are yours',
        sub: wait !== null && s.ending.id !== 'thriving' ? 'The council can meet again in ' + wait + ' season' + (wait === 1 ? '' : 's') : 'Field requests, rare finds and badges are on the board' };
    }
    var where = reg.strip === 'coulee' ? 'the ranger office' : 'the station';
    return { kind: 'main', x: st.x, strip: reg.strip, title: reg.problem.title, icon: '📻', region: reg,
      sub: cj.waiting && !s.solved[newest] ? 'Plan set. End the season at ' + where + ' to see what happens' : 'Set the plan (the dials) at ' + where };
  };
  // The station (Ghost Pine) or the ranger office (Coulee Bend) on a strip.
  G.stationOn = function (strip) { return W.landmarks(strip).filter(function (l) { return l.kind === 'station'; })[0]; };

  // ── between the valleys (batch 7): the truck from one station to the other, about 3 s ──
  G.VALLEY_DRIVE = 3;
  // Legs from here to this strip's station, then the drive to the other valley's station. thenX: walk on.
  G.valleyLegs = function (toStrip) {
    var s = G.state, here = G.stationOn(s.strip), there = G.stationOn(toStrip);
    var legs = [];
    if (Math.abs(here.x - s.x) > W.NEAR) { var p = G.planTo(here.x); if (p) legs = p.legs.slice(); }
    var edge = s.strip === 'ghost' ? D.STRIPS.ghost.screens - 0.2 : 0.2;   // Ghost Pine's prairie end meets Coulee Bend's dam end
    legs.push({ mode: 'truck', from: here.x, to: edge, sec: G.VALLEY_DRIVE, stop: D.STRIPS[toStrip].name, valley: toStrip, toX: there.x });
    return legs;
  };
  G.valleyTrip = function (toStrip, thenX) {
    if (G.state.held.indexOf(7) < 0) { VR.ui.toast('Coulee Bend isn\'t yours yet.'); return null; }
    var legs = G.valleyLegs(toStrip);
    var secs = legs.reduce(function (a, l) { return a + l.sec; }, 0);
    G.route = { legs: legs, i: 0, plan: { mode: 'truck', seconds: secs, legs: legs }, thenX: thenX };
    G.act = null;
    return G.route.plan;
  };

  G.planTo = function (x, opts) {
    var s = G.state;
    return W.travelPlan(s, s.strip, s.x, x, { inCanoe: s.mode === 'canoe', wantCanoe: opts && opts.canoe });
  };

  // Start a route (from ➜ Go, the map, or a tap far ahead).
  G.travel = function (x, opts) {
    var p = G.planTo(x, opts);
    if (!p) { VR.ui.toast(opts && opts.canoe ? (W.canCanoe(G.state) ? 'No dock in reach.' : D.LINES.frozen) : 'Can\'t get there yet.'); return null; }
    G.route = { legs: p.legs.slice(), i: 0, plan: p };
    G.act = null;
    return p;
  };
  G.cancelRoute = function () { G.route = null; };

  // ── movement ──
  function clampX(x) {
    var s = G.state, r = W.walkRange(s, s.strip);
    if (!r) return x;
    var lo = r[0], hi = r[1];
    if (s.mode === 'canoe') {
      var w = W.waterAt(s.strip, s.x) || (D.WATER[s.strip] || [])[0];
      if (w) { lo = Math.max(lo, w.x0 + 0.05); hi = Math.min(hi, w.x1 - 0.05); }
    }
    if (x <= lo || x >= hi) {
      var now = performance.now() / 1000;
      if (now - G.borderToastAt > 6 && s.mode !== 'canoe') {
        G.borderToastAt = now;
        var other = W.regionAt(s.strip, x <= lo ? lo - 0.05 : hi + 0.05);
        if (!W.isHeld(s, other.n)) VR.ui.toast(D.LINES.border.replace('{ranger}', other.ranger).replace('{region}', other.short.toLowerCase()));
      }
    }
    return Math.max(lo, Math.min(hi, x));
  }

  // Hungry rangers walk and paddle slower (food.js); nothing else is lost.
  function speed() { return (G.state.mode === 'canoe' ? D.MODES.canoe.speed : W.footSpeed(G.state)) * F.speedFactor(F.ensure(G.state)); }

  function step(dt) {
    var s = G.state;
    G.moving = false;

    // Driving: the truck leg plays for its full time, then the ranger steps out.
    if (G.drive) {
      var dv = G.drive;
      dv.t += dt;
      var f = Math.min(1, dv.t / dv.dur);
      var e = G.reduced ? (f < 1 ? 0 : 1) : f * f * (3 - 2 * f);
      G.drawX = dv.from + (dv.to - dv.from) * e;
      s.x = G.drawX;
      if (f >= 1) {
        G.drive = null; s.x = G.drawX = dv.to;
        if (dv.valley) {                    // arrive in the other valley, at its station
          s.strip = dv.valley; s.x = G.drawX = G.cam.x = dv.toX; s.facing = 1;
          VR.ui.toast('Welcome to ' + D.STRIPS[dv.valley].name + '.');
          var thenX = G.route && G.route.thenX;
          markFound(); nextLeg();
          if (thenX !== undefined && thenX !== null && Math.abs(thenX - s.x) > W.NEAR) G.travel(thenX);
          return;
        }
        markFound(); nextLeg();
      }
      return;
    }

    var dir = 0;
    if (G.keys.left) dir -= 1;
    if (G.keys.right) dir += 1;
    if (G.hold) dir = G.hold;
    if (dir !== 0) { G.route = null; G.act = null; }

    if (G.route) {
      var leg = G.route.legs[G.route.i];
      if (!leg) { G.route = null; }
      else if (leg.mode === 'truck') {
        G.drive = { from: s.x, to: leg.to, t: 0, dur: leg.valley ? G.VALLEY_DRIVE : (leg.sec || W.driveSec(s.x, leg.to, leg.heli ? 'heli' : leg.plane ? 'plane' : null)), dir: leg.to > s.x ? 1 : -1, name: leg.stop, plane: !!leg.plane, heli: !!leg.heli,
          valley: leg.valley, toX: leg.toX };
        if (leg.valley) { if (s.mode === 'canoe') land(true); }
        if (leg.heli) { s.used = s.used || {}; s.used.helicopter = true; }
        G.ride(leg.heli ? 'heli' : leg.plane ? 'plane' : 'truck');
        VR.ui.toast((leg.plane || leg.heli ? 'Flying to ' : 'Driving to ') + leg.stop + '…');
        return;
      } else {
        if (leg.mode === 'canoe' && s.mode !== 'canoe') { if (!launch(true)) { G.route = null; return; } }
        if (leg.mode === 'foot' && s.mode === 'canoe') land(true);
        var d = leg.to - s.x;
        var v = (leg.mode === 'canoe' ? D.MODES.canoe.speed : W.footSpeed(s)) * F.speedFactor(F.ensure(s)) * dt;
        if (Math.abs(d) <= v) { s.x = leg.to; nextLeg(); }
        else { s.x += Math.sign(d) * v; s.facing = Math.sign(d); G.moving = true; }
      }
    } else if (dir !== 0) {
      s.facing = dir;
      var nx = clampX(s.x + dir * speed() * dt);
      if (Math.abs(nx - s.x) > 1e-6) G.moving = true;
      s.x = nx;
    }
    if (G.moving) G.walkT += dt;
    if (G.moving && (s.mode === 'canoe' || W.riding(s))) G.ride(s.mode === 'canoe' ? 'canoe' : 'horse');
    G.drawX = s.x;
    markFound();
    burn(dt);
    rareVisit();
  }

  // Rare finds (batch 5): near a rare find's place at the right time, each time of day rolls its chance.
  function rareVisit() {
    var s = G.state;
    if (G.inPeek()) return;
    var rr = C.visit(s, s.x, s.strip, G.rand);
    if (rr) { VR.ui.toast('Something unusual near ' + rr.where + '. Take a look.', 'big'); G.redraw(); }
  }
  // One toast for a piece of gear just earned, with what it opens (design §13).
  G.gearToast = function (id) {
    var g = D.GEAR.filter(function (x) { return x.id === id; })[0];
    if (!g) return;
    var opens = { dipNet: 'Dip-net the creek for mayfly larvae.', soilProbe: 'Probe the soil under the old spruce.', nightCam: 'Night finds now show on your camera.',
      drone: 'Count the herds from above: press C (or use it from the gear tab).', scope: 'Far, shy animals: a grouse dance, a wolverine.', hydrophone: 'Record calls: pikas, frogs, owls at night. Press R (or use it from the gear tab).',
      truck: 'Drive between the trailheads you have walked to. Much faster than walking.',
      horse: 'Fast land travel, about twice your walking speed. H to get on or off.', floatplane: 'Fly between the lake docks: faster than the truck.',
      helicopter: 'The fastest way around: fly between the helipads at the station, the fire base and the Rockies.' }[id] || '';
    VR.ui.toast('New gear: ' + g.icon + ' ' + g.name + '. ' + opens, 'big');
  };
  G.checkGear = function () { C.earnGear(G.state).forEach(function (id) { G.gearToast(id); }); };

  // Energy use for this slice of play (food.js). Driving burns only the idle amount.
  function burn(dt) {
    var s = G.state;
    var what = G.act ? 'act' : G.moving && !G.drive ? (s.mode === 'canoe' ? 'canoe' : 'foot') : 'idle';
    var crossed = F.drain(F.ensure(s), what, dt);
    if (crossed) VR.foodui.hungerLine(crossed);
  }

  function nextLeg() {
    if (!G.route) return;
    var leg = G.route.legs[G.route.i];
    if (leg && leg.mode === 'canoe' && leg.dock) land(true);
    G.route.i++;
    if (G.route.i >= G.route.legs.length) {
      G.route = null;
      VR.ui.arrived();
    }
  }

  // Unlock stops and docks when reached on foot (or by canoe for docks).
  function markFound() {
    var s = G.state;
    W.landmarks(s.strip).forEach(function (l) {
      if (Math.abs(l.x - s.x) < W.NEAR) {
        var id = W.lmId(l);
        if (!s.found[id]) {
          s.found[id] = true;
          if ((l.use === 'truck' || l.truck) && W.canTruck(s)) VR.ui.toast('Truck stop found: ' + l.name);
        }
      }
    });
  }

  // ── canoe ──
  function nearDock() {
    var s = G.state;
    return W.docks(s, s.strip).filter(function (l) { return Math.abs(l.x - s.x) < W.NEAR * 1.4; })[0] || null;
  }
  function launch(quiet) {
    var s = G.state;
    if (!W.hasGear(s, 'canoe')) return false;
    if (!W.canCanoe(s)) { VR.ui.toast(D.LINES.frozen); return false; }
    s.mode = 'canoe'; G.cam.ty = 110;
    if (!quiet) VR.ui.toast('In the canoe. Paddle with ← →. Get out at any dock.');
    return true;
  }
  function land(quiet) {
    var s = G.state;
    s.mode = 'foot'; G.cam.ty = 0;
    if (!quiet) VR.ui.toast('Back on the bank.');
  }

  // ── what Space / the action button does here ──
  G.interaction = function () {
    var s = G.state;
    if (G.drive || G.act) return null;
    // a job spot within reach: the tracked job first, and survey flags give way to other jobs' spots
    var best = null, bd = Infinity;
    G.goal();                                   // sets s.tracked to the one current job
    s.jobs.forEach(function (j) {
      if (j.done || j.strip !== s.strip || j.uid !== s.tracked) return;
      j.spots.forEach(function (x, i) {
        if (j.got[i]) return;
        var d = Math.abs(x - s.x);
        if (d >= W.NEAR) return;
        var score = d + (j.req === 'task-tags' ? 0.1 : 0) - (j.uid === s.tracked ? 0.2 : 0);
        if (score < bd) { bd = score; best = { job: j, i: i }; }
      });
    });
    if (best) {
      var q = W.reqOf(best.job);
      var why = W.spotBlocked(best.job, s, { inCanoe: s.mode === 'canoe' });
      return { kind: 'spot', label: q.verbAt ? q.verbAt(best.i) : q.verb, icon: q.iconAt ? q.iconAt(best.i) : q.icon, title: q.title, blocked: why, job: best.job, i: best.i };
    }
    if (s.mode === 'canoe') {
      var dk = nearDock();
      return dk ? { kind: 'land', label: 'Get out', icon: '🛶', title: dk.name } : null;
    }
    if (s.strip === 'ghost' && T.elderHere(s) && Math.abs(T.CHANGE_SITES[0].x - s.x) < W.NEAR)
      return { kind: 'elder', label: 'Talk', icon: '💬', title: 'The Elder' };
    var lm = W.landmarks(s.strip).filter(function (l) { return Math.abs(l.x - s.x) < W.NEAR * 1.4; });
    for (var i = 0; i < lm.length; i++) {
      var l = lm[i];
      if (l.use === 'station') return { kind: 'station', label: 'Go inside', icon: '🏠', title: l.name };
      if (l.use === 'council' && K.ensure(s).ready) return { kind: 'council', label: 'Meet the council', icon: '🏛️', title: l.name };
    }
    // the garden only answers close up, so the dock and nearby job spots keep their Space
    for (var gi = 0; gi < lm.length; gi++) if (lm[gi].use === 'garden' && Math.abs(lm[gi].x - s.x) < W.NEAR * 0.6) return { kind: 'garden', label: 'Tend', icon: '🌱', title: lm[gi].name };
    for (var k = 0; k < lm.length; k++) {
      var m = lm[k];
      if (m.use === 'canoe' && W.hasGear(s, 'canoe') && W.docks(s, s.strip).indexOf(m) >= 0)
        return { kind: 'launch', label: 'Canoe', icon: '🛶', title: m.name, blocked: W.canCanoe(s) ? null : D.LINES.frozen };
    }
    for (var n = 0; n < lm.length; n++) {
      var t = lm[n];
      if ((t.use === 'truck' || t.truck) && W.canTruck(s)) return { kind: 'truck', label: 'Drive', icon: '🛻', title: t.name };
      if (t.heli && W.hasGear(s, 'helicopter')) return { kind: 'truck', label: 'Fly', icon: '🚁', title: t.name };
    }
    return null;
  };

  G.interact = function () {
    var it = G.interaction();
    if (!it) return;
    if (it.blocked) { VR.ui.toast(it.blocked); return; }
    if (it.kind === 'station') { G.route = null; VR.ui.openStation(); }
    else if (it.kind === 'launch') launch(false);
    else if (it.kind === 'land') land(false);
    else if (it.kind === 'truck') VR.ui.openTruck();
    else if (it.kind === 'garden') { G.route = null; VR.foodui.openGarden(); }
    else if (it.kind === 'elder') { G.route = null; VR.tasksui.openElder(null, 0); }
    else if (it.kind === 'council') { G.route = null; VR.councilui.openCouncil(); }
    else if (it.kind === 'spot') {
      if (G.inPeek()) { VR.ui.toast('Not your patch yet. Nothing here can be logged.'); return; }
      if (it.job.req === 'task-tags') { G.route = null; VR.tasksui.openTag(it.job, it.i); return; }
      if (it.job.req === 'task-bio') { G.route = null; VR.tasksui.openPlot(it.job, it.i); return; }
      if (it.job.req === 'task-change' && T.CHANGE_SITES[it.i].talk) { G.route = null; VR.tasksui.openElder(it.job, it.i); return; }
      G.act = { job: it.job, i: it.i, t: 0, dur: 1.2 * F.actFactor(F.ensure(G.state)), label: it.label };
    }
  };

  // Field action in progress: a short hold, then the step counts.
  function stepAct(dt) {
    var a = G.act;
    if (!a) return;
    a.t += dt;
    if (a.t >= a.dur) {
      G.act = null;
      if (a.job.task) { VR.tasksui.afterStep(a.job, a.i); return; }
      var j = a.job, q = W.reqOf(j);
      var finished = W.completeSpot(j, a.i);
      if (finished && j.restore) {
        M.restore(G.state.model, j.restore.n, j.restore.id);
        G.state.restored = (G.state.restored || 0) + 1;      // batch 7c: Comeback Ranger
        VR.ui.toast(q.done);
        G.addPoints(5, 'Restoration');
        if (G.state.tracked === j.uid) G.state.tracked = 'main';
        save();
      } else if (finished) {
        VR.ui.toast(q.done);
        if (q.once) { G.state.reqOnce = G.state.reqOnce || {}; G.state.reqOnce[q.id] = true; }
        if (q.effect === 'beetles') M.releaseBeetles(G.state.model);      // batch 6: the leaf-beetle release
        G.addPoints(5, 'Field request');
        C.ensure(G.state).reqDone[j.region] = (G.state.reqDone[j.region] || 0) + 1;
        G.checkGear();
        if (G.state.tracked === j.uid) G.state.tracked = 'main';
        G.state.jobs = G.state.jobs.filter(function (x) { return !x.done || x.uid > G.state.jobSeq - 12; });
        var added = W.refillBoard(G.state, G.rand);
        if (added.length) VR.ui.toast('New on the board: ' + W.reqOf(added[0]).title);
        save();
      } else {
        VR.ui.toast(q.verb + ': ' + j.got.filter(Boolean).length + ' of ' + j.spots.length + ' done.');
      }
      VR.ui.refresh();
    }
  }

  // ── time ──
  function tickClock(dt) {
    var b = mark();
    var ev = W.advanceClock(G.state.clock, dt * FAST);
    afterClock(ev, b);
  }
  function mark() { return { season: G.state.clock.season, phase: G.state.clock.phase }; }
  // The garden grows for every time of day that ended, including ones skipped by Camp or End the season.
  function gardenTime(b) {
    var c = G.state.clock;
    if (!b || (b.season === c.season && b.phase === c.phase)) return;
    var lines = F.passTime(F.ensure(G.state), b.season, b.phase, c.season, c.phase, G.rand);
    lines.slice(0, 2).forEach(function (l) { VR.ui.toast(l); });
  }
  function afterClock(ev, b) {
    gardenTime(b);
    if (ev.seasonEnded) seasonTick();
    if (ev.phaseEnded) { VR.ui.refresh(); save(); }
  }
  G.camp = function () {
    if (VR.ui.blocking() || G.drive) return;
    G.route = null; G.act = null;
    var b = mark();
    var ev = W.skipPhase(G.state.clock);
    VR.ui.toast('Camped. It\'s ' + D.PHASES[G.state.clock.phase].toLowerCase() + ' now.');
    afterClock(ev, b);
  };
  G.endSeason = function () {
    var b = mark();
    var ev = W.endSeason(G.state.clock);
    afterClock(ev, b);
  };

  // The season tick (design §5): the model runs one step, a season card shows.
  function seasonTick() {
    var s = G.state;
    var prevSeason = (s.clock.season - 1) % 4;
    s.flags.campPlanned = true;            // the campground is built with whatever plan is set at the first tick
    s.flags.pondRises = s.held.indexOf(4) >= 0;   // batch 5: the beavers raise the dam once the boreal is held
    var sum = M.stepSeason(s.model, s.dials, { held: s.held.slice(), season: prevSeason });
    s.lastSeason = { season: s.clock.season - 1, before: sum.before, after: sum.after, biggest: sum.biggest,
      at: Date.now(), event: eventLine(sum) };
    if (s.lastSeason.event) VR.ui.toast(s.lastSeason.event, 'big');
    if (sum.fire) s.flags.fireSeen = true;
    // A frozen creek closes canoe jobs' steps until spring (they stay on the board).
    if (s.mode === 'canoe' && W.seasonOf(s.clock) === 3) {
      var seg = W.waterAt(s.strip, s.x);
      var dk = W.docks(s, s.strip).filter(function (l) { return !seg || (l.x >= seg.x0 && l.x <= seg.x1); }).sort(function (a, b) { return Math.abs(a.x - s.x) - Math.abs(b.x - s.x); })[0];
      land(true); if (dk) s.x = dk.x;
      VR.ui.toast('Ice is forming. You pulled the canoe out at ' + (dk ? dk.name : 'the bank') + '.');
    }
    var pay = F.payday(s);
    VR.ui.toast('💵 Payday: +$' + pay + ' for the season.');
    var added = W.refillBoard(s, G.rand);
    added = added.concat(T.sync(s));       // batch 6: the change photos go on the board after the lightning fire
    s.newOnBoard = (s.newOnBoard || []).concat(added.map(function (j) { return j.uid; })).slice(-6);
    var promos = s.promotions.length;
    var then = afterModel();
    // batch 7b: the council meets once Coulee Bend is solved and healthy; after the story, live events
    if (K.check(s)) then.push(function () {
      VR.ui.radio('Ranger Delgado', 'Delgado here. The county council will vote on the Coulee Bend plan. They\'ll meet at the county hall when you\'re ready. Bring your evidence: what you measured, counted and photographed.', function () {});
    });
    var live = K.liveEvent(s, G.rand);
    if (live) { s.lastSeason.event = (s.lastSeason.event ? s.lastSeason.event + ' ' : '') + live.title + '.'; VR.ui.toast(live.title + '.', 'big'); }
    // batch 6c: a "What would help?" alert (never on a promotion's tick, which has its own radio)
    var al = s.promotions.length === promos ? VR.alerts.check(s, sum) : null;
    VR.ui.seasonCard(s.lastSeason);
    then.forEach(function (f) { f(); });
    if (al && al.note) VR.ui.toast('⚠️ ' + al.line);
    else if (al) VR.alertsui.openAlert();
    save();
  }

  // The season's event in one line (design §6.5): the drought's forecast, the drought, its end.
  function eventLine(sum) {
    var out = [droughtLine(sum), fireLine(sum), floodLine(sum)].filter(Boolean);
    return out.length ? out.join(' ') : null;
  }
  function droughtLine(sum) {
    if (sum.droughtEnd) return G.state.model.reg[1].mt.water >= 50 ? 'The drought is over, and the marsh kept its water.' : 'The drought is over. The marsh dried out badly.';
    if (sum.drought) return 'Drought: no rain for weeks, and the creek is dropping. The beaver pond is the marsh\'s water store.';
    if (sum.droughtNext) return 'Dry summer coming: no rain in the long-range forecast. Check the beaver pond before it starts.';
    return null;
  }
  // Batch 7: Coulee Bend's flood year (a big snowpack), and what the spring release did.
  function floodLine(sum) {
    var r7 = G.state.model.reg[7] && G.state.model.reg[7].mt;
    if (sum.wetYear && r7) return r7.riverRoad > 30 ? 'Flood year in Coulee Bend: a big snowpack, and the release flooded the riverside road.' :
      r7.sand > 40 ? 'Flood year in Coulee Bend: the spring release laid down fresh sand bars along the river.' : 'Flood year in Coulee Bend, but the dam held most of the water back. Little new sand.';
    if (sum.wetNext) return 'Big snowpack in the mountains this year. Coulee Bend\'s spring flood could be a big one. Check the release.';
    return null;
  }
  // Batch 6: the lightning fire (design §6.5), what the fire plan did, and the big fire that years of
  // putting every fire out build up to.
  function fireLine(sum) {
    var r5 = G.state.model.reg[5] && G.state.model.reg[5].mt;
    if (sum.fire === 'big') return 'A big fire in the foothills: years of dead fuel went up at once, and it reached the town edge.';
    if (sum.fire === 'lightning') {
      var share = G.state.dials.burnShare || 0;
      if (r5 && r5.townEdge > 10) return 'Lightning fire in the foothills. It was left to burn, and it reached the town edge.';
      if (share < 20) return 'Lightning fire in the foothills. Crews put it out fast, and the dead fuel is still on the ground.';
      return 'Lightning fire in the foothills. It burned ' + Math.round(r5 ? r5.burnArea : share) + '% of the backcountry and stopped at the fire guard.';
    }
    if (sum.fireNext === 'lightning') return 'Fire season coming: dry lightning in the forecast for the foothills. Set the fire plan before summer.';
    if (sum.fireNext === 'big') return 'Dead fuel is piled high in the foothills. The next fire will be a big one.';
    return null;
  }

  // ── input ──
  function onKey(e, down) {
    var k = e.key;
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      if (down && k === 'Escape' && VR.ui.blocking()) VR.ui.closeTop();   // Esc still closes a panel from a slider
      return;
    }
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { G.keys.left = down; if (!VR.ui.blocking()) e.preventDefault(); }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { G.keys.right = down; if (!VR.ui.blocking()) e.preventDefault(); }
    if (!down) return;
    if (VR.ui.blocking()) { if (k === 'Escape') VR.ui.closeTop(); return; }
    if (k === ' ' || k === 'Enter' || k === 'e' || k === 'E') {
      if (tag === 'BUTTON' && k !== 'e' && k !== 'E') return;   // let focused buttons work
      e.preventDefault(); G.interact();
    }
    else if (k === 'm' || k === 'M') VR.ui.openMap();
    else if (k === 'j' || k === 'J') VR.ui.openBoard();
    else if (k === 'n' || k === 'N') VR.ui.openJournal();
    else if (k === 'f' || k === 'F') VR.foodui.openPack();
    else if (k === 't' || k === 'T') G.camp();
    else if ((k === 'h' || k === 'H') && W.hasGear(G.state, 'horse')) {
      if (G.state.mode === 'canoe') VR.ui.toast('The horse waits on the bank.');
      else { G.state.riding = G.state.riding === false; VR.ui.toast(G.state.riding ? '🐎 Back in the saddle.' : 'On foot. H to ride again.'); G.redraw(); }
    }
    else if (k === 'g' || k === 'G') VR.ui.go();
    else if ((k === 'c' || k === 'C') && W.hasGear(G.state, 'drone')) VR.alertsui.openDrone();
    else if ((k === 'r' || k === 'R') && W.hasGear(G.state, 'hydrophone')) VR.alertsui.openRecorder();
    else if (k === 'Escape') VR.ui.openPause();
  }

  // ── frame loop ──
  function frame(now) {
    var dt = Math.min(0.1, (now - (G.last || now)) / 1000);
    G.last = now;
    var stopped = G.paused();
    G.animating = !stopped;
    if (!stopped && G.state) {
      G.state.playMs = (G.state.playMs || 0) + dt * 1000;    // batch 7c: time played, for the teacher report
      step(dt);
      stepAct(dt);
      if (!VR.ui.tutorialHoldsClock()) tickClock(dt);
    }
    var target = camTarget();
    G.cam.x += (target - G.cam.x) * (G.reduced || G.drive ? 1 : Math.min(1, dt * 6));
    G.cam.y += (G.cam.ty - G.cam.y) * (G.reduced ? 1 : Math.min(1, dt * 5));
    if (!stopped || G.needDraw) {
      VR.draw.render(G, G.ctx, G.cssW, G.cssH, G.dpr, now);
      G.needDraw = false;
      VR.ui.frame();
    }
    root.requestAnimationFrame(frame);
  }

  // The camera follows the ranger, leading a little in the facing direction, and stops at the strip's ends.
  function camTarget() {
    var target = G.drawX + G.state.facing * 0.12;
    var vis = G.view ? G.view.LW / VR.draw.SW : 1;
    var strip = D.STRIPS[G.state.strip];
    target = Math.max(vis / 2, Math.min(strip.screens - vis / 2, target));
    if (vis >= strip.screens) target = strip.screens / 2;
    return target;
  }

  function resize() {
    var c = G.canvas, box = c.parentNode.getBoundingClientRect();
    G.dpr = Math.min(2, root.devicePixelRatio || 1);
    G.cssW = Math.max(300, box.width); G.cssH = Math.max(300, box.height);
    c.width = Math.round(G.cssW * G.dpr); c.height = Math.round(G.cssH * G.dpr);
    c.style.width = G.cssW + 'px'; c.style.height = G.cssH + 'px';
    G.needDraw = true;
  }
  G.redraw = function () { G.needDraw = true; };

  function boot() {
    G.canvas = document.getElementById('vr-canvas');
    G.ctx = G.canvas.getContext('2d');
    var mq = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var saved = load();
    G.prestigeRec = loadPrestige();
    var first = !saved;
    if (saved) G.state = saved; else G.newGame();
    G.checkBadges(true);                   // batch 7c: the first look at the badges records quietly
    var pref = G.state.settings && G.state.settings.reduced;
    G.reduced = pref === null || pref === undefined ? !!(mq && mq.matches) : !!pref;
    G.drawX = G.cam.x = G.state.x;
    G.cam.y = G.cam.ty = G.state.mode === 'canoe' ? 110 : 0;
    G.state.sessions++;
    resize();
    root.addEventListener('resize', resize);
    root.addEventListener('keydown', function (e) { onKey(e, true); });
    root.addEventListener('keyup', function (e) { onKey(e, false); });
    root.addEventListener('blur', function () { G.keys = {}; G.hold = 0; });
    document.addEventListener('visibilitychange', function () { if (document.hidden) save(); G.last = 0; });
    root.addEventListener('beforeunload', save);
    VR.foodui.init(G);
    VR.ui.init(G, { first: first || !G.state.tutorialDone });
    if (DEBUG) exposeDebug();
    root.requestAnimationFrame(frame);
  }

  // ── test hook (?debug=1): the model and world on window.RANGER; saving off ──
  function exposeDebug() {
    root.RANGER = {
      G: G, VR: VR, data: D, world: W, model: M,
      state: function () { return G.state; },
      hold: function (n) { if (G.state.held.indexOf(n) < 0) G.state.held.push(n); if (n === 4) G.state.flags.pondRises = true; D.GEAR.forEach(function (g) { if (g.region && g.region <= Math.max.apply(null, G.state.held) && G.state.gear.indexOf(g.id) < 0) G.state.gear.push(g.id); }); W.refillBoard(G.state, G.rand); VR.ui.refresh(); },
      give: function (id) { if (G.state.gear.indexOf(id) < 0) G.state.gear.push(id); VR.ui.refresh(); },
      findAll: function () { D.LANDMARKS.forEach(function (l) { G.state.found[W.lmId(l)] = true; }); },
      place: function (x, strip) { if (strip) G.state.strip = strip; G.state.x = G.drawX = G.cam.x = x; G.redraw(); },
      time: function (phase, season) { if (season !== undefined) G.state.clock.season = season; G.state.clock.phase = phase; G.state.clock.t = 9; VR.ui.refresh(); G.redraw(); },
      sign: function (id) { var sg = ((VR.signs && VR.signs.SIGNS) || []).filter(function (x) { return x.id === id; })[0]; return { sign: sg, entry: sg ? G.state.signs[sg.id] : null }; },
      see: function (id) { var sg = ((VR.signs && VR.signs.SIGNS) || []).filter(function (x) { return x.id === id; })[0]; return sg ? W.seeSign(G.state, sg) : null; },
      art: function (key, value) { G.state.art[key] = value; G.redraw(); return value; },
      flag: function (name, bool) { G.state.flags[name] = !!bool; G.redraw(); return !!bool; },
      food: function () { return F.ensure(G.state); },
      // batch 4: log species, set dials, run seasons, promote
      log: function (ids) { (ids || []).forEach(function (id) { W.logSpecies(G.state, id, 1); }); VR.ui.refresh(); },
      dial: function (id, v) { G.state.dials[id] = v; return v; },
      promotion: function () { return W.promotion(G.state); },
      tasks: function () { return T.ensure(G.state); },
      // batch 7b: the council (ready it now, as if Coulee Bend were solved and healthy), and New Game+
      councilNow: function () { var c = K.ensure(G.state); c.ready = true; G.state.flags.councilReady = true; VR.ui.refresh(); return c; },
      prestige: function () { return G.prestigeRec; },
      alerts: function () { return VR.alerts.ensure(G.state); },
      // Open an alert of this kind now (page tests): its value as the model has it.
      alert: function (id) { var a = VR.alerts.ensure(G.state), k = VR.alerts.kind(id); a.open = { id: id, step: G.state.model.step, value: Math.round(VR.alerts.valueOf(G.state.model, k)), tries: 0, done: false };
        a.kinds[id] = a.kinds[id] || { shown: 0, firstTry: 0 }; a.kinds[id].shown++; VR.alertsui.openAlert(); },
      tagAll: function (wrongFirst) { var j = G.state.jobs.filter(function (q) { return q.req === 'task-tags' && !q.done; })[0]; if (!j) return 0;
        T.TAGS.forEach(function (g, i) { if (wrongFirst) T.tag(G.state, i, !g.b); T.tag(G.state, i, g.b); j.got[i] = true; }); j.done = true; VR.ui.refresh(); return T.r1Status(G.state); },
      energy: function (v) { F.ensure(G.state).energy = v; VR.ui.refresh(); return v; },
      skip: function () { G.camp(); }, endSeason: function () { G.endSeason(); },
      // Run the model and world for n seasons with no page timing (headless tests).
      seasons: function (n) { for (var i = 0; i < n; i++) G.endSeason(); },
      // Step the frame logic by dt seconds, n times (headless: requestAnimationFrame barely runs).
      tick: function (dt, n) { for (var i = 0; i < (n || 1); i++) { if (!G.paused()) { step(dt); stepAct(dt); tickClock(dt); } } G.redraw(); },
      plan: function (a, b) { return W.travelPlan(G.state, G.state.strip, a, b, {}); },
      cross: function () { return W.crossTime(G.state, G.state.strip); },
      draw: function () { G.cam.x = camTarget(); G.cam.y = G.cam.ty; VR.draw.render(G, G.ctx, G.cssW, G.cssH, G.dpr, performance.now()); VR.ui.frame(); }
    };
  }

  VR.game = G;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(this);
