/* Valley Ranger · model.js
   No DOM; runs in Node. Every random draw uses the seeded generator below.

   BATCH 2 STUB. This file only holds the interface the rest of the game uses:
     newModel(seed)            → model state
     stepSeason(m, dials, ctx) → runs one season, returns a summary
     regionHealth(m, n)        → 0–100
   Region Health here is a fixed starting value with a small seeded drift, so the clock,
   season card, news and trend graphs have something to show. Batch 4 replaces the inside
   with the energy-flow model in design §6 (habitat × 10% food energy × predation, abiotic
   meters, dials). Nothing in this stub reads the dials. */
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

  var START_RH = { 1: 62, 2: 64, 3: 66, 4: 63, 5: 65, 6: 66, 7: 52 };

  function newModel(seed) {
    var rh = {};
    for (var k in START_RH) rh[k] = START_RH[k];
    return { seed: seed >>> 0, step: 0, rh: rh, support: 60, history: [] };
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ctx: { held: [region numbers], season: 0–3 }
  function stepSeason(m, dials, ctx) {
    var r = rng(m.seed + m.step * 7919);
    var before = {}, after = {};
    var held = (ctx && ctx.held) || [1];
    for (var i = 0; i < held.length; i++) {
      var n = held[i];
      before[n] = m.rh[n];
      m.rh[n] = clamp(Math.round((m.rh[n] + (r() * 4 - 2)) * 10) / 10, 0, 100);
      after[n] = m.rh[n];
    }
    m.step++;
    var rec = { step: m.step, season: ctx ? ctx.season : 0, rh: after, support: m.support };
    m.history.push(rec);
    if (m.history.length > 400) m.history.shift();
    return { before: before, after: after, biggest: biggestChange(before, after) };
  }

  // Plain words for the one biggest change (design §4 "Last season").
  // The stub can only talk about Region Health; batch 4 names species and meters.
  function biggestChange(before, after) {
    var best = null, bd = 0;
    for (var n in after) {
      var d = after[n] - before[n];
      if (Math.abs(d) > Math.abs(bd)) { bd = d; best = n; }
    }
    if (best === null || Math.abs(bd) < 0.5) return { region: best, text: 'A quiet season. Nothing changed much.' };
    return { region: +best, delta: bd, text: null };
  }

  function regionHealth(m, n) { return m.rh[n]; }

  function valleyHealth(m, held) {
    if (!held.length) return 0;
    var s = 0;
    for (var i = 0; i < held.length; i++) s += m.rh[held[i]];
    return Math.round(s / held.length);
  }

  var MODEL = { rng: rng, newModel: newModel, stepSeason: stepSeason, regionHealth: regionHealth,
    valleyHealth: valleyHealth, STUB: true };

  if (typeof module !== 'undefined' && module.exports) module.exports = MODEL;
  else (root.VR = root.VR || {}).model = MODEL;
})(this);
