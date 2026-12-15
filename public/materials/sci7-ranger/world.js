/* Valley Ranger · world.js
   The rules of the world, with no DOM, so Node tests and bots can run them:
   territory (held regions and the one-screen peek), terrain height, water, travel planning,
   the clock, the job board, rank, rumours and scenery placement. */
(function (root) {
  'use strict';
  var D = (typeof module !== 'undefined' && module.exports) ? require('./regions.js') : root.VR.data;
  var M = (typeof module !== 'undefined' && module.exports) ? require('./model.js') : root.VR.model;

  var PEEK = 1;          // screens you may walk into a region you don't hold (design §3)
  var NEAR = 0.09;       // screens: close enough to use a dock, stop or job spot

  function region(n) { return D.REGIONS[n - 1]; }

  function regionAt(strip, x) {
    var best = null;
    for (var i = 0; i < D.REGIONS.length; i++) {
      var r = D.REGIONS[i];
      if (r.strip !== strip) continue;
      if (x >= r.x0 && x < r.x1) return r;
      if (x >= r.x1 && r.x1 === D.STRIPS[strip].screens) best = r;
    }
    return best || (x < 0.5 ? firstOn(strip) : lastOn(strip));
  }
  function firstOn(strip) { return D.REGIONS.filter(function (r) { return r.strip === strip; }).sort(function (a, b) { return a.x0 - b.x0; })[0]; }
  function lastOn(strip) { return D.REGIONS.filter(function (r) { return r.strip === strip; }).sort(function (a, b) { return b.x1 - a.x1; })[0]; }

  function isHeld(state, n) { return state.held.indexOf(n) >= 0; }

  // The held span on a strip: [lo, hi], or null if nothing is held there.
  function heldSpan(state, strip) {
    var lo = Infinity, hi = -Infinity;
    state.held.forEach(function (n) {
      var r = region(n);
      if (r.strip !== strip) return;
      lo = Math.min(lo, r.x0); hi = Math.max(hi, r.x1);
    });
    return lo === Infinity ? null : [lo, hi];
  }

  // Where the ranger may walk: the held span plus one screen into each unheld neighbour.
  function walkRange(state, strip) {
    var s = heldSpan(state, strip);
    if (!s) return null;
    var w = D.STRIPS[strip].screens;
    return [Math.max(0, s[0] - PEEK), Math.min(w, s[1] + PEEK)];
  }

  function isPeek(state, strip, x) { return !isHeld(state, regionAt(strip, x).n); }

  // ── Terrain ───────────────────────────────────────────────
  function smooth(t) { return t * t * (3 - 2 * t); }

  function waterAt(strip, x) {
    var w = D.WATER[strip] || [];
    for (var i = 0; i < w.length; i++) if (x >= w[i].x0 && x <= w[i].x1) return w[i];
    return null;
  }

  // Path height in logical px (720-high view). Regions blend over 0.4 screen at their borders;
  // along water the path becomes a low bank or boardwalk just above the water.
  function groundY(strip, x) {
    var r = regionAt(strip, x);
    var y = r.ground;
    var regs = D.REGIONS.filter(function (q) { return q.strip === strip; });
    for (var i = 0; i < regs.length; i++) {
      var q = regs[i];
      if (q === r) continue;
      // Neighbour to the west / east: blend over 0.2 screen each side of the border.
      if (Math.abs(q.x1 - r.x0) < 1e-6 && x < r.x0 + 0.2) y = mix(q.ground, r.ground, smooth(clamp01((x - r.x0 + 0.2) / 0.4)));
      if (Math.abs(q.x0 - r.x1) < 1e-6 && x > r.x1 - 0.2) y = mix(r.ground, q.ground, smooth(clamp01((x - r.x1 + 0.2) / 0.4)));
    }
    y += Math.sin(x * 2.1) * 7 + Math.sin(x * 5.3 + 1.2) * 3;
    var bank = D.STRIPS[strip].waterY - 14;
    var w = D.WATER[strip] || [];
    for (var j = 0; j < w.length; j++) {
      var a = w[j].x0, b = w[j].x1;
      if (x > a - 0.25 && x < b + 0.25) {
        var t = x < a ? smooth(clamp01((x - (a - 0.25)) / 0.25)) : x > b ? smooth(clamp01(((b + 0.25) - x) / 0.25)) : 1;
        y = mix(y, bank, t);
      }
    }
    return y;
  }
  function mix(a, b, t) { return a + (b - a) * t; }
  function clamp01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }

  // ── Landmarks, stops, docks ───────────────────────────────
  function landmarks(strip) { return D.LANDMARKS.filter(function (l) { return l.strip === strip; }); }
  function lmId(l) { return l.strip + '@' + l.x; }

  // Truck stops: trailheads, plus the station and the boat launch. A stop is usable once
  // it has been reached on foot (state.found), and only inside the walk range.
  function truckStops(state, strip, all) {
    var range = walkRange(state, strip);
    return landmarks(strip).filter(function (l) {
      if (!(l.use === 'truck' || l.truck || (l.plane && hasGear(state, 'floatplane')) || (l.heli && hasGear(state, 'helicopter')))) return false;
      if (!range || l.x < range[0] || l.x > range[1]) return false;
      return all || l.kind === 'station' || !!state.found[lmId(l)];
    });
  }
  // A stop the truck can't reach is flown to: by helicopter (helipads, batch 6) or floatplane (lake docks).
  function airKind(state, l) {
    if (l.use === 'truck' || l.truck) return null;
    if (l.heli && hasGear(state, 'helicopter')) return 'heli';
    if (l.plane && hasGear(state, 'floatplane')) return 'plane';
    return null;
  }
  function docks(state, strip) {
    var range = walkRange(state, strip);
    return landmarks(strip).filter(function (l) {
      return l.use === 'canoe' && range && l.x >= range[0] && l.x <= range[1];
    });
  }

  function hasGear(state, id) { return state.gear.indexOf(id) >= 0; }
  // Seconds for a truck or air trip: longer the farther it goes (air is 'plane', 'heli' or null).
  function driveSec(from, to, air) {
    var m = air === 'heli' ? D.MODES.helicopter : air === 'plane' ? D.MODES.floatplane : D.MODES.truck;
    return Math.max(m.min, Math.abs(to - from) / m.speed);
  }
  function seasonOf(clock) { return clock.season % 4; }
  function canCanoe(state) { return hasGear(state, 'canoe') && seasonOf(state.clock) !== 3; }
  function canTruck(state) { return hasGear(state, 'truck'); }
  // On land the ranger rides once the horse is earned (design §13: fast land travel); H gets down.
  function riding(state) { return hasGear(state, 'horse') && state.riding !== false && state.mode !== 'canoe'; }
  function footSpeed(state) { return riding(state) ? D.MODES.horse.speed : D.MODES.foot.speed; }

  // ── Travel planning (design v1 §4, "Tap to travel") ───────
  // Returns the fastest plan: { mode, seconds, legs: [{ mode, from, to, sec, stop? }] }.
  // opts.inCanoe: the ranger is in the canoe now. opts.allStops: treat every stop as found (tests).
  function travelPlan(state, strip, from, to, opts) {
    opts = opts || {};
    var plans = [];
    var foot = footSpeed(state);
    if (!opts.inCanoe) plans.push({ mode: 'foot', legs: [{ mode: 'foot', from: from, to: to, sec: Math.abs(to - from) / foot }] });

    if (canTruck(state) && !opts.inCanoe) {
      var stops = truckStops(state, strip, opts.allStops);
      if (stops.length >= 2) {
        var a = nearestTo(stops, from), b = nearestTo(stops, to);
        if (a !== b) {
          plans.push({ mode: 'truck', legs: [
            { mode: 'foot', from: from, to: a.x, sec: Math.abs(a.x - from) / foot },
            { mode: 'truck', from: a.x, to: b.x, sec: driveSec(a.x, b.x, airKind(state, b)), stop: b.name, plane: airKind(state, b) === 'plane', heli: airKind(state, b) === 'heli' },
            { mode: 'foot', from: b.x, to: to, sec: Math.abs(to - b.x) / foot }] });
        }
      }
    }

    if (canCanoe(state)) {
      var cs = D.MODES.canoe.speed;
      var ds = docks(state, strip);
      var wTo = waterAt(strip, to);
      if (opts.inCanoe) {
        // Already afloat: paddle straight there if it's on this water, otherwise to the dock nearest the target.
        var wHere = waterAt(strip, from);
        var mine = ds.filter(function (l) { return wHere && l.x >= wHere.x0 && l.x <= wHere.x1; });
        if (wTo && wTo === wHere) plans.push({ mode: 'canoe', legs: [{ mode: 'canoe', from: from, to: to, sec: Math.abs(to - from) / cs }] });
        else if (mine.length) {
          var e = nearestTo(mine, to);
          plans.push({ mode: 'canoe', legs: [
            { mode: 'canoe', from: from, to: e.x, sec: Math.abs(e.x - from) / cs, dock: true },
            { mode: 'foot', from: e.x, to: to, sec: Math.abs(to - e.x) / foot }] });
        }
      } else {
        (D.WATER[strip] || []).forEach(function (seg) {
          var sd = ds.filter(function (l) { return l.x >= seg.x0 && l.x <= seg.x1; });
          if (!sd.length) return;
          var s0 = nearestTo(sd, from);
          var endOnWater = opts.wantCanoe && wTo === seg;
          if (opts.wantCanoe && !endOnWater) return;
          var s1 = endOnWater ? null : nearestTo(sd, to);
          if (!endOnWater && s1 === s0) return;
          var legs = [{ mode: 'foot', from: from, to: s0.x, sec: Math.abs(s0.x - from) / foot }];
          if (endOnWater) legs.push({ mode: 'canoe', from: s0.x, to: to, sec: Math.abs(to - s0.x) / cs });
          else {
            legs.push({ mode: 'canoe', from: s0.x, to: s1.x, sec: Math.abs(s1.x - s0.x) / cs, dock: true });
            legs.push({ mode: 'foot', from: s1.x, to: to, sec: Math.abs(to - s1.x) / foot });
          }
          plans.push({ mode: 'canoe', legs: legs });
        });
      }
    }

    // A job done from the canoe can only be reached by canoe.
    if (opts.wantCanoe) plans = plans.filter(function (p) { return p.mode === 'canoe'; });

    plans.forEach(function (p) {
      p.legs = p.legs.filter(function (l) { return l.sec > 1e-3 || l.mode === 'truck'; });
      p.seconds = p.legs.reduce(function (s, l) { return s + l.sec; }, 0);
    });
    if (riding(state)) plans.forEach(function (p) { p.riding = true; });
    plans.sort(function (a, b) { return a.seconds - b.seconds; });
    return plans[0] || null;
  }
  function nearestTo(list, x) {
    var best = null, bd = Infinity;
    list.forEach(function (l) { var d = Math.abs(l.x - x); if (d < bd) { bd = d; best = l; } });
    return best;
  }

  // Design §22 batch 2 check: crossing the held regions by the fastest mode takes 10 s or less.
  function crossTime(state, strip) {
    var s = heldSpan(state, strip);
    if (!s) return 0;
    var p = travelPlan(state, strip, s[0], s[1], { allStops: true });
    return p ? p.seconds : Infinity;
  }

  function describePlan(p) {
    if (!p) return '';
    var sec = Math.max(1, Math.round(p.seconds));
    var air = p.mode === 'truck' && (p.legs || []).filter(function (l) { return l.plane || l.heli; })[0];
    var name = air ? D.MODES[air.heli ? 'helicopter' : 'floatplane'].name : p.mode === 'foot' && p.riding ? D.MODES.horse.name : D.MODES[p.mode].name;
    return sec + ' s ' + name;
  }

  // ── Clock (design §5) ─────────────────────────────────────
  function newClock() { return { season: 0, phase: 1, t: 8 }; }   // spring, day, year 1 (past the dawn-to-day blend)

  // Advance by dt seconds of play. Returns { phaseEnded, seasonEnded }.
  // The caller never advances the clock while a panel is open.
  function advanceClock(clock, dt) {
    var ev = { phaseEnded: false, seasonEnded: false };
    clock.t += dt;
    while (clock.t >= D.PHASE_SECONDS) {
      clock.t -= D.PHASE_SECONDS;
      ev.phaseEnded = true;
      if (clock.phase === 3) { clock.phase = 0; clock.season++; ev.seasonEnded = true; clock.t = 0; break; }
      clock.phase++;
    }
    return ev;
  }
  // Camp: skip to the start of the next time of day.
  function skipPhase(clock) {
    clock.t = 0;
    if (clock.phase === 3) { clock.phase = 0; clock.season++; return { phaseEnded: true, seasonEnded: true }; }
    clock.phase++;
    return { phaseEnded: true, seasonEnded: false };
  }
  // End the season (at the station): straight to dawn of the next season.
  function endSeason(clock) { clock.t = 0; clock.phase = 0; clock.season++; return { phaseEnded: true, seasonEnded: true }; }

  function clockLabel(clock) {
    return { season: D.SEASONS[seasonOf(clock)], phase: D.PHASES[clock.phase], year: Math.floor(clock.season / 4) + 1,
      frac: clock.t / D.PHASE_SECONDS };
  }

  // ── Job board (design §4, §9) ─────────────────────────────
  // Requests open at once: up to 3. Main problem, rumour and alerts are added by the board view.
  var MAX_REQUESTS = 3;

  function requestAvailable(req, state) {
    if (!isHeld(state, req.region)) return false;
    if (req.gear && !hasGear(state, req.gear)) return false;
    if (req.opens && !isHeld(state, req.opens)) return false;
    if (req.noWinter && seasonOf(state.clock) === 3) return false;
    if (req.mode === 'canoe' && !hasGear(state, 'canoe')) return false;
    // batch 6: one-time jobs, and jobs that wait for a model meter (the beetle release: loosestrife ≥ 10%)
    if (req.once && state.reqOnce && state.reqOnce[req.id]) return false;
    if (req.needs) {
      var v = state.model ? M.current(state.model, req.needs.region, req.needs.key) : null;
      if (v === null || v === undefined || (req.needs.min !== undefined && v < req.needs.min)) return false;
    }
    return true;
  }

  function refillBoard(state, rand) {
    var added = [];
    var open = state.jobs.filter(function (j) { return !j.done && !j.restore && !j.task; });   // restoration jobs and regional tasks come on top
    var guard = 0;
    while (open.length < MAX_REQUESTS && guard++ < 50) {
      var pool = D.REQUESTS.filter(function (q) {
        if (!requestAvailable(q, state)) return false;
        if (open.some(function (j) { return j.req === q.id; })) return false;
        return state.lastReq.indexOf(q.id) < 0;          // no repeats of the last few
      });
      if (!pool.length) {
        if (state.lastReq.length) { state.lastReq = []; continue; }
        break;
      }
      // Favour the newest region a little so its board isn't swamped by old ones.
      var newest = Math.max.apply(null, state.held);
      var weighted = [];
      pool.forEach(function (q) { weighted.push(q); if (q.region === newest) weighted.push(q); });
      var q = weighted[Math.floor(rand() * weighted.length)];
      var spots = q.spots.slice();
      for (var i = spots.length - 1; i > 0; i--) { var k = Math.floor(rand() * (i + 1)); var tmp = spots[i]; spots[i] = spots[k]; spots[k] = tmp; }
      spots = spots.slice(0, q.count).sort(function (a, b) { return a - b; });
      var job = { uid: ++state.jobSeq, req: q.id, region: q.region, strip: region(q.region).strip,
        spots: spots, got: spots.map(function () { return false; }), done: false, isNew: true };
      state.jobs.push(job); open.push(job); added.push(job);
      state.lastReq.push(q.id);
      if (state.lastReq.length > 4) state.lastReq.shift();
    }
    return added;
  }

  function reqOf(job) {
    if (job.task) return root.VR && root.VR.tasks ? root.VR.tasks.reqOf(job) : null;
    if (job.restore) return restoreReq(job.restore.id, job.restore.n);
    for (var i = 0; i < D.REQUESTS.length; i++) if (D.REQUESTS[i].id === job.req) return D.REQUESTS[i];
    return null;
  }

  // ── Restoration jobs (design §9): when a species is gone from a region and its habitat is
  // healthy again, 3 field steps bring it back (survey the site, fix the habitat, release).
  function restoreReq(id, n) {
    var sp = (speciesData().SPECIES || []).filter(function (x) { return x.id === id; })[0];
    var name = sp ? sp.name : id;
    return { id: 'restore-' + id + '-' + n, region: n, who: 'Sam', title: 'Bring back the ' + name.toLowerCase(),
      verb: 'Restore', icon: '🌱', count: 3,
      done: 'The ' + name.toLowerCase() + ' are back in the ' + region(n).short.toLowerCase() + '. Watch their numbers over the next seasons.' };
  }
  function restoreJob(state, n, id) {
    var r = region(n);
    if (!r) return null;
    // the steps are where the species lives (its spots in the world), so each job has its own places
    var f = faunaSpots(r.strip).filter(function (q) { return q.id === id && q.region === n; })[0];
    var w = (r.x1 - r.x0);
    var spots = (f && f.xs.length === 3 ? f.xs : [r.x0 + w * 0.25, r.x0 + w * 0.5, r.x0 + w * 0.75])
      .map(function (x) { return Math.round(x * 100) / 100; }).sort(function (a, b) { return a - b; });
    return { uid: ++state.jobSeq, req: 'restore-' + id + '-' + n, region: n, strip: r.strip, restore: { id: id, n: n },
      spots: spots, got: [false, false, false], done: false, isNew: true };
  }

  // The next spot of a job to visit: the nearest one not yet done, from the ranger's x.
  function nextSpot(job, x) {
    var best = -1, bd = Infinity;
    job.spots.forEach(function (s, i) { if (!job.got[i]) { var d = Math.abs(s - x); if (d < bd) { bd = d; best = i; } } });
    return best;
  }

  // Can the step at spot i be done right now? Returns null if yes, or a one-line reason.
  function spotBlocked(job, state, opts) {
    if (job.task) return root.VR && root.VR.tasks ? root.VR.tasks.blocked(job, state) : null;
    var q = reqOf(job);
    if (q.phase && q.phase.indexOf(state.clock.phase) < 0)
      return 'Come back at ' + q.phase.map(function (p) { return D.PHASES[p].toLowerCase(); }).join(' or ') + '. Camp to skip ahead.';
    if (q.noWinter && seasonOf(state.clock) === 3) return D.LINES.frozen;
    if (q.mode === 'canoe' && !(opts && opts.inCanoe)) return 'This one is done from the canoe.';
    return null;
  }

  function completeSpot(job, i) {
    job.got[i] = true;
    if (job.got.every(Boolean)) { job.done = true; return true; }
    return false;
  }

  // ── Promotion (design §3) ─────────────────────────────────
  // The newest region is promoted when (1) its main problem is solved (the target
  // meters held 2 seasons), (2) its Region Health has been at or above target 3 seasons in a row
  // (4 while town support is under 40), and (3) half its journal species are logged.
  function journalCount(state, n) {
    var list = M.regionSpecies(n);
    var got = list.filter(function (id) { return state.journal && state.journal[id]; }).length;
    return { got: got, of: list.length, need: Math.ceil(list.length / 2) };
  }
  function promotion(state) {
    var n = Math.max.apply(null, state.held);
    var pr = M.problem(state.model, n);
    if (!pr || n >= 7) return null;              // Coulee Bend ends at the council, not a promotion
    var need = state.model.support < 40 ? 4 : 3;
    var j = journalCount(state, n);
    return { region: n, next: n + 1, solved: pr.solved, solvedRun: pr.solvedRun, streak: pr.streak, need: need,
      lowSupport: state.model.support < 40, journal: j, target: region(n).target,
      ready: pr.solved && pr.streak >= need && j.got >= j.need };
  }

  // ── Rank, rumours ─────────────────────────────────────────
  function rankOf(points) {
    var r = D.RANKS[0];
    D.RANKS.forEach(function (k) { if (points >= k.at) r = k; });
    var i = D.RANKS.indexOf(r);
    return { name: r.name, next: D.RANKS[i + 1] || null };
  }

  // One rumour towards a rare find not yet logged: held regions first, then the next region.
  function currentRumour(state) {
    var open = D.RARES.filter(function (r) { return !state.rares[r.id]; });
    var held = open.filter(function (r) { return isHeld(state, r.region); });
    var list = held.length ? held : open.filter(function (r) { return r.region === Math.max.apply(null, state.held) + 1; });
    if (!list.length) return null;
    return list[(state.clock.season + state.held.length) % list.length];
  }

  // ── Animal signs (design §8, batch 3a) ────────────────────
  // Pure rules; the content lives in signs.js and species.js (loaded before this file).
  var ROLE_ORDER = ['producer', 'primary', 'secondary', 'tertiary', 'omnivore', 'decomposer', 'other'];

  function signsData() { return (root.VR && root.VR.signs) || {}; }
  function speciesData() { return (root.VR && root.VR.species) || {}; }

  // Visible when the sign's region is on this strip, its season and phase fit, and the
  // region overlaps the walk range. Peek regions (one screen into an unheld neighbour) count.
  function signVisible(sign, state) {
    var r = region(sign.region);
    if (!r || r.strip !== state.strip) return false;
    var when = sign.when || {};
    if (when.season && when.season.indexOf(seasonOf(state.clock)) < 0) return false;
    if (when.phase && when.phase.indexOf(state.clock.phase) < 0) return false;
    var range = walkRange(state, state.strip);
    if (!range) return false;
    return r.x1 > range[0] && r.x0 < range[1];
  }

  // One sighting per time of day, in a region you hold. Returns the new level or null.
  function seeSign(state, sign) {
    if (!isHeld(state, sign.region)) return null;
    var now = state.clock.season * 4 + state.clock.phase;
    state.signs = state.signs || {};
    var e = state.signs[sign.id];
    if (e && e.last === now) return null;
    if (!e) e = state.signs[sign.id] = { level: 0, last: now, named: false, firstLook: false };
    e.level = Math.min(3, (e.level || 0) + 1);
    e.last = now;
    return e.level;
  }

  function signText(sign, level) {
    if (level === 1) return sign.l1;
    if (level === 2) return sign.l2;
    if (level === 3) return sign.l3;
    return '';
  }

  // The guess list: journal species with a held region, plus the rare-find extra names.
  function nameOptions(state) {
    var out = [];
    (speciesData().SPECIES || []).forEach(function (s) {
      if (s.regions && s.regions.some(function (n) { return isHeld(state, n); })) {
        out.push({ id: s.id, name: s.name, role: s.role });
      }
    });
    (signsData().EXTRA_NAMES || []).forEach(function (x) {
      if (isHeld(state, x.region)) out.push({ id: x.id, name: x.name, role: 'other' });
    });
    out.sort(function (a, b) { return ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role); });
    return out;
  }

  // Right: identify at once (level 3), and note a first-look identification.
  // Wrong: change nothing, and say the one feature that rules the guess out.
  function guessSign(state, sign, id) {
    var rightId = sign.species || sign.answer;
    if (id === rightId) {
      state.signs = state.signs || {};
      var e = state.signs[sign.id];
      if (!e) e = state.signs[sign.id] = { level: 0, last: -1, named: false, firstLook: false };
      if ((e.level || 0) <= 1) e.firstLook = true;
      e.level = 3;
      e.named = true;
      return { right: true, line: sign.l3 };
    }
    var S = signsData(), T = null;
    var first = (S.SIGNS || []).filter(function (sg) { return sg.species === id; })[0];
    if (first && first.tell) T = first.tell;
    if (!T) {
      var extra = (S.EXTRA_NAMES || []).filter(function (x) { return x.id === id; })[0];
      if (extra) T = extra.tell;
    }
    if (!T && S.TELLS) T = S.TELLS[id];
    if (!T) {
      var sp = (speciesData().SPECIES || []).filter(function (x) { return x.id === id; })[0];
      if (sp && sp.role === 'producer') T = sp.name + ' is a plant. It leaves no tracks or calls.';
    }
    return { right: false, line: "Doesn't fit. " + T };
  }

  // ── State art (design §8, batch 3c) ───────────────────────
  // The content lives in stateart.js (loaded before this file): each item draws in the
  // first state its meter fits, and the hover line is that state's exact sentence.
  function stateArtData() { return (root.VR && root.VR.stateArt) || {}; }

  // The meter a state reads: a test override (debug hook) first, then the model, then the
  // v1 starting value. campSetback reads the dial itself.
  // n: the region the item stands in. A held, modelled region reads its own value first, so the
  // foothills willow shows the foothills (batch 6), not the wetland's willow of the same name.
  function meter(state, key, n) {
    if (state.art && state.art[key] !== undefined) return state.art[key];
    if (key === 'campSetback' && state.dials) return state.dials.setback;
    if (key === 'wireHeight' && state.dials) return state.dials.wire;
    if (key === 'levellerDepth' && state.dials) return state.dials.leveller;
    if (key === 'visitors' && state.dials && state.dials.visitors !== undefined && isHeld(state, 6)) return state.dials.visitors;
    if (key === 'crossings' && state.dials && state.dials.crossings !== undefined && isHeld(state, 7)) return state.dials.crossings;
    if (n && n !== 1 && isHeld(state, n) && M.modelled(n) && state.model && state.model.reg && state.model.reg[n]) {
      var rs = state.model.reg[n];
      if (rs.a[key] !== undefined) return rs.a[key];
      if (rs.mt[key] !== undefined) return rs.mt[key];
    }
    if (key === 'roadFlood' && state.model && state.model.reg && state.model.reg[1]) return state.model.reg[1].mt.roadFlood || 0;
    if (state.model && state.model.meters && state.model.meters[key] !== undefined) return state.model.meters[key];
    var dflt = stateArtData().DEFAULTS || {};
    return dflt[key];
  }

  // The first state whose meter bounds fit, or null while a flag or phase hides the item.
  function artState(state, item, n) {
    if (item.needs && !(state.flags && state.flags[item.needs] === true)) return null;
    if (item.phase && (!state.clock || item.phase.indexOf(state.clock.phase) < 0)) return null;
    for (var i = 0; i < item.states.length; i++) {
      var st = item.states[i];
      var v = meter(state, st.meter || item.meter, n || item.region);
      if (st.min !== undefined && !(v >= st.min)) continue;
      if (st.max !== undefined && !(v <= st.max)) continue;
      return st;
    }
    return null;
  }

  // Every item (and every `also` entry) whose region is on this strip, one pair per position.
  function artItems(state, strip) {
    var out = [];
    function add(item, n, at) {
      var r = region(n);
      if (!r || r.strip !== strip) return;
      at.forEach(function (x) { out.push({ item: item, x: x, region: n }); });
    }
    (stateArtData().STATE_ART || []).forEach(function (item) {
      add(item, item.region, item.at);
      (item.also || []).forEach(function (a) { add(item, a.region, a.at); });
    });
    return out;
  }

  // ── Journal species in the world (batch 4) ────────────────
  // Each species of a region is drawn there, as 0–3 animals set by the model (held, modelled
  // regions) or 1–2 elsewhere ("another ranger" keeps it steady). Animals keep their real habits:
  // ph = times of day out (0 dawn, 1 day, 2 dusk, 3 night); away = seasons not seen (0 spring …
  // 3 winter) with the reason shown on the journal card. Knowing them makes finding them easier.
  var ACTIVE = {
    moose: { ph: [0, 2, 3] },
    beaver: { ph: [0, 2, 3], wet: true },
    mallard: { ph: [0, 1, 2], wet: true, away: [3], why: 'Mallards fly south once the pond freezes.' },
    mayfly: { wet: true, deep: true },
    bullTrout: { wet: true, deep: true },
    leopardFrog: { ph: [0, 1, 2], away: [3], why: 'Leopard frogs spend the winter on the bottom of the pond, under the ice.' },
    warbler: { ph: [0, 1], away: [2, 3], why: 'Yellow warblers fly south at the end of summer.' },
    heron: { ph: [0, 1, 2], wet: true, away: [3], why: 'Herons fly south when the water freezes. They can\'t fish through ice.' },
    groundSquirrel: { ph: [0, 1], away: [2, 3], why: 'Richardson\'s ground squirrels sleep underground from late summer until spring.' },
    grasshopper: { ph: [1], away: [3], why: 'Grasshoppers spend the winter as eggs in the soil.' },
    swainsons: { ph: [1, 2], away: [3], why: 'Swainson\'s hawks fly all the way to Argentina for the winter.' },
    badger: { ph: [2, 3] },
    coyote: { ph: [0, 2, 3] },
    magpie: { ph: [0, 1, 2] },
    elk: { ph: [0, 2] },
    muleDeer: { ph: [0, 2, 3] },
    // batch 5: prairie and boreal (teacher to confirm, with design §20)
    pronghorn: { ph: [0, 1, 2] },
    sharptail: { ph: [0, 1] },
    burrowingOwl: { ph: [2, 3], away: [2, 3], why: 'Burrowing owls fly south in the fall and come back to the burrows in spring.' },
    ferruginous: { ph: [1], away: [2, 3], why: 'Ferruginous hawks leave the prairie in the fall and winter in the southern United States.' },
    caribou: { ph: [0, 1, 2] },
    hare: { ph: [0, 2, 3] },
    lynx: { ph: [2, 3] },
    wolf: { ph: [0, 2, 3] },
    redSquirrel: { ph: [0, 1] },
    // batch 6: foothills and Rockies (teacher to confirm, with design §20)
    grizzly: { ph: [0, 1, 2], away: [3], why: 'Grizzlies sleep in a den dug into a slope from late fall to spring.' },
    bighorn: { ph: [0, 1, 2] },
    pika: { ph: [0, 1], away: [3], why: 'Pikas stay under the snow in the rock piles all winter, eating the hay they stored in summer.' },
    nutcracker: { ph: [0, 1] },
    goldenEagle: { ph: [1] },
    // batch 7: Coulee Bend (teacher to confirm, with design §20)
    rattlesnake: { ph: [1, 2], away: [3], why: 'Rattlesnakes spend the winter together in a den deep in the coulee slope, below the frost.' },
    hornedLizard: { ph: [1], away: [3], why: 'Short-horned lizards dig into the soil of the slope and sleep through the winter.' }
  };
  function activeOf(id) { return ACTIVE[id] || {}; }
  // Is this species out now? Returns null if yes, or the reason it isn't.
  function speciesOut(id, clock) {
    var a = activeOf(id), sn = seasonOf(clock);
    if (a.away && a.away.indexOf(sn) >= 0) return a.why;
    if (a.ph && a.ph.indexOf(clock.phase) < 0) return 'Out at ' + a.ph.map(function (p) { return D.PHASES[p].toLowerCase(); }).join(', ') + '.';
    return null;
  }
  function hashStr(t) { var x = 2166136261; for (var i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }

  var faunaCache = {};
  function faunaSpots(strip) {
    if (faunaCache[strip]) return faunaCache[strip];
    var out = [];
    var SP = speciesData().SPECIES || [];
    D.REGIONS.filter(function (q) { return q.strip === strip; }).forEach(function (q) {
      SP.filter(function (sp) { return sp.regions.indexOf(q.n) >= 0; }).forEach(function (sp) {
        var r = M.rng(hashStr(sp.id + ':' + q.n));
        var wet = !!activeOf(sp.id).wet;
        var xs = [];
        for (var k = 0; k < 3; k++) {
          // three slots across the region, so copies don't stack
          for (var tries = 0; tries < 24; tries++) {
            var x = q.x0 + 0.12 + ((k + r()) / 3) * (q.x1 - q.x0 - 0.24);
            if (wet && !waterAt(strip, x)) continue;      // land animals may stand on the bank over the creek
            if (!wet && tooCloseToLandmark(strip, x, 'spruce')) continue;
            if (xs.some(function (o) { return Math.abs(o - x) < 0.12; })) continue;
            xs.push(x); break;
          }
        }
        if (!xs.length && wet) return;              // no water in this region: skip the water species here
        out.push({ id: sp.id, region: q.n, xs: xs, wet: wet, deep: !!activeOf(sp.id).deep, producer: sp.role === 'producer' || sp.role === 'decomposer', size: sp.size });
      });
    });
    faunaCache[strip] = out;
    return out;
  }
  // How many to draw: from the model where the region is held and modelled.
  function faunaCount(state, f) {
    if (f.producer) return M.isGone(state.model, f.region, f.id) ? 0 : 1;
    if (isHeld(state, f.region) && M.modelled(f.region)) {
      var a = M.abundance(state.model, f.region, f.id);
      if (a === null) return 1;
      return a >= 60 ? 3 : a >= 30 ? 2 : a >= 8 ? 1 : 0;
    }
    return f.size > 90 ? 1 : 2;
  }
  // What to draw on this strip now: [{ id, region, x, wet, deep }].
  function fauna(state, strip) {
    var out = [];
    faunaSpots(strip).forEach(function (f) {
      if (speciesOut(f.id, state.clock)) return;
      var n = Math.min(f.xs.length, faunaCount(state, f));
      for (var i = 0; i < n; i++) out.push({ id: f.id, region: f.region, x: f.xs[i], wet: f.wet, deep: f.deep, size: f.size });
    });
    return out;
  }
  // Log a species in the journal (first time only). Returns true if it is new.
  function logSpecies(state, id, region) {
    state.journal = state.journal || {};
    if (state.journal[id]) return false;
    state.journal[id] = { region: region, season: state.clock.season, phase: state.clock.phase };
    return true;
  }

  // ── Scenery placement (seeded, fixed per strip) ───────────
  // Each item: { x (screens), kind, s (size 0.7–1.3), d (depth 0 back … 2 front), v (variant 0–1) }.
  var DECOR = {
    wetland:   [['willow', 9], ['aspen', 4], ['reeds', 10], ['spruce', 2]],
    parkland:  [['aspen', 14], ['grass', 12], ['fencepost', 10], ['bale', 4]],
    prairie:   [['grass', 26], ['sage', 10], ['fencepost', 14], ['rock', 3]],
    boreal:    [['spruce', 34], ['blackspruce', 12], ['aspen', 3], ['lichen', 10]],
    foothills: [['aspen', 12], ['spruce', 8], ['grass', 12], ['rock', 4]],
    rockies:   [['whitebark', 10], ['rock', 12], ['spruce', 4], ['grass', 4]],
    coulee:    [['cottonwood', 14], ['sage', 22], ['grass', 14], ['yucca', 10], ['rock', 8], ['hoodoo', 5]]
  };

  var decorCache = {};
  function decor(strip) {
    if (decorCache[strip]) return decorCache[strip];
    var r = M.rng(strip === 'ghost' ? 4211 : 977);
    var out = [];
    D.REGIONS.filter(function (q) { return q.strip === strip; }).forEach(function (q) {
      (DECOR[q.id] || []).forEach(function (pair) {
        var kind = pair[0], n = Math.round(pair[1] * (q.x1 - q.x0) / 3);
        for (var i = 0; i < n; i++) {
          var x = q.x0 + r() * (q.x1 - q.x0);
          var onWater = !!waterAt(strip, x);
          if (onWater && kind !== 'reeds' && kind !== 'willow') { x = q.x0 + r() * (q.x1 - q.x0); if (waterAt(strip, x)) continue; }
          if (tooCloseToLandmark(strip, x, kind)) continue;
          out.push({ x: x, kind: kind, s: 0.75 + r() * 0.5, d: Math.floor(r() * 3), v: r() });
        }
      });
    });
    out.sort(function (a, b) { return a.d - b.d || a.x - b.x; });
    decorCache[strip] = out;
    return out;
  }
  function tooCloseToLandmark(strip, x, kind) {
    if (kind === 'grass' || kind === 'reeds' || kind === 'lichen') return false;
    var lm = landmarks(strip);
    for (var i = 0; i < lm.length; i++) {
      var big = lm[i].kind === 'station' || lm[i].kind === 'town' || lm[i].kind === 'barn' || lm[i].kind === 'townhall';
      if (Math.abs(lm[i].x - x) < (big ? 0.2 : 0.07)) return true;
    }
    return false;
  }

  var WORLD = { PEEK: PEEK, NEAR: NEAR, region: region, regionAt: regionAt, isHeld: isHeld, heldSpan: heldSpan,
    walkRange: walkRange, isPeek: isPeek, groundY: groundY, waterAt: waterAt, landmarks: landmarks, lmId: lmId,
    truckStops: truckStops, airKind: airKind, driveSec: driveSec, docks: docks, hasGear: hasGear, seasonOf: seasonOf, canCanoe: canCanoe, canTruck: canTruck,
    riding: riding, footSpeed: footSpeed,
    travelPlan: travelPlan, crossTime: crossTime, describePlan: describePlan,
    newClock: newClock, advanceClock: advanceClock, skipPhase: skipPhase, endSeason: endSeason, clockLabel: clockLabel,
    MAX_REQUESTS: MAX_REQUESTS, requestAvailable: requestAvailable, refillBoard: refillBoard, reqOf: reqOf,
    nextSpot: nextSpot, spotBlocked: spotBlocked, completeSpot: completeSpot,
    rankOf: rankOf, currentRumour: currentRumour, decor: decor,
    signVisible: signVisible, seeSign: seeSign, signText: signText, nameOptions: nameOptions, guessSign: guessSign,
    meter: meter, artState: artState, artItems: artItems, journalCount: journalCount, promotion: promotion, restoreJob: restoreJob,
    ACTIVE: ACTIVE, speciesOut: speciesOut, fauna: fauna, faunaSpots: faunaSpots, logSpecies: logSpecies };

  if (typeof module !== 'undefined' && module.exports) module.exports = WORLD;
  else root.VR.world = WORLD;
})(this);
