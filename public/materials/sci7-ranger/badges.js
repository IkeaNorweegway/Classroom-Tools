/* Valley Ranger · badges.js  (batch 7c: badges and their progress; design v2 §16)
   No DOM: runs in Node. 32 badges, or 40 counting each tier of the four I–III badges. Each badge
   counts something already in the save (nothing new is earned here), so a badge can never need
   speed on a calculation. `progress(s)` gives every badge's count; `diff(s)` compares it with the
   counts saved last time and returns what moved, for the toasts ("…that's 2/5 for Prairie Ghosts").
   Rewards are the ranger look items of §16: they are listed in the badge case. */
(function (root) {
  'use strict';
  function VRd() { return root.VR; }
  function D() { return VRd().data; }
  function M() { return VRd().model; }
  function keys(o) { return o && typeof o === 'object' ? Object.keys(o) : []; }

  // promoted(s, n): region n was gained, i.e. the region before it earned its promotion
  function promoted(s, n) { return (s.promotions || []).some(function (p) { return p.region === n; }); }
  function rareIn(s, regions) {
    var C = VRd().collect; if (!C) return 0;
    return C.RARE_RULES.filter(function (r) { return regions.indexOf(r.region) >= 0 && s.rares && s.rares[r.id]; }).length;
  }
  function hist(s) { return (s.model && s.model.history) || []; }
  // the longest run of history records where test(record) holds
  function run(s, test) {
    var best = 0, cur = 0;
    hist(s).forEach(function (h) { if (test(h)) { cur++; if (cur > best) best = cur; } else cur = 0; });
    return best;
  }
  function meetings(s) { return (s.council && s.council.meetings) || []; }
  function endingsSeen(s, rec) {
    var e = {}; ((rec && rec.endings) || []).forEach(function (x) { e[x] = true; });
    meetings(s).forEach(function (m) { e[m.ending] = true; });
    return keys(e).length;
  }
  function speciesTotal() { var S = VRd().species; return S ? S.SPECIES.length : 44; }
  function signsAll() { var S = VRd().signs; return S ? S.SIGNS.length : 49; }

  // group, name, of: the count needed (tiers: one count per tier), count(s, rec), clue (shown with a "?"), reward(s)
  var BADGES = [
    { id: 'warden', group: 'Region', name: 'Wetland Warden', of: 1, count: function (s) { return promoted(s, 2) ? 1 : 0; }, clue: 'Earn the next region from the wetland.', reward: 'Canoe paint: teal' },
    { id: 'town', group: 'Region', name: 'Town Ranger', of: 1, count: function (s) { return promoted(s, 3) ? 1 : 0; }, clue: 'Earn the next region from the parkland.', reward: 'Station flag' },
    { id: 'grass', group: 'Region', name: 'Grass Keeper', of: 1, count: function (s) { return promoted(s, 4) ? 1 : 0; }, clue: 'Earn the next region from the prairie.', reward: 'Prairie hat' },
    { id: 'boreal', group: 'Region', name: 'Boreal Guardian', of: 1, count: function (s) { return promoted(s, 5) ? 1 : 0; }, clue: 'Earn the next region from the boreal forest.', reward: 'Spruce-green jacket' },
    { id: 'fire', group: 'Region', name: 'Fire Watch', of: 1, count: function (s) { return promoted(s, 6) ? 1 : 0; }, clue: 'Earn the next region from the foothills.', reward: 'Fire-line pin' },
    { id: 'peak', group: 'Region', name: 'Peak Steward', of: 1, count: function (s) { return promoted(s, 7) ? 1 : 0; }, clue: 'Earn the next region from the Rockies.', reward: 'Mountain hat' },
    { id: 'coulee', group: 'Region', name: 'Coulee Keeper', of: 1, count: function (s) { return meetings(s).some(function (m) { return m.ending === 'thriving' || m.ending === 'balance'; }) ? 1 : 0; }, clue: 'Get the Coulee Bend plan passed by the council.', reward: 'Coulee bolo tie' },
    { id: 'guide', group: 'Journal', name: 'Field Guide', tiers: [15, 30, 0], count: function (s) { return keys(s.journal).length; }, clue: 'Log species in your journal.', reward: ['Notebook cover: leaf', 'Notebook cover: track', 'Notebook cover: gold'] },
    { id: 'ghosts', group: 'Rare', name: 'Prairie Ghosts', of: 5, count: function (s) { return Math.min(5, rareIn(s, [3, 7]) + (s.journal && s.journal.hornedLizard ? 1 : 0)); }, clue: 'Rare finds on the prairie and in Coulee Bend. A short-horned lizard in your journal counts too.', reward: 'Fox pin' },
    { id: 'night', group: 'Rare', name: 'Night Shift', of: 4, count: function (s) {
      var C = VRd().collect; if (!C) return 0;
      return C.RARE_RULES.filter(function (r) { return r.phases && r.phases.every(function (p) { return p >= 2; }) && s.rares && s.rares[r.id]; }).length;
    }, clue: 'Rare finds after sundown: at dusk or at night.', reward: 'Headlamp' },
    { id: 'partners', group: 'Rare', name: 'Partners', of: 3, count: function (s) { return ['nutcracker', 'rootFungi', 'yuccaMoth'].filter(function (id) { return s.rares && s.rares[id]; }).length; }, clue: 'Find three living things that each need the other (mutualism).', reward: 'Pine-cone pin' },
    { id: 'everyRare', group: 'Rare', name: 'Every Rare', of: 16, count: function (s) { return keys(s.rares).length; }, clue: 'Find all 16 rare finds.', reward: 'Gold ranger badge' },
    { id: 'collector', group: 'Museum', name: 'Collector', tiers: [10, 20, 30], count: function (s) { return keys(s.museum).length; }, clue: 'Put specimens on the museum shelves.', reward: ['Museum shelves', 'Museum lamp', 'Display case'] },
    { id: 'shutter', group: 'Album', name: 'Shutterbug', tiers: [10, 25, 50], count: function (s) { return keys(s.album).filter(function (k) { return s.album[k].stars >= 3; }).length; }, clue: '3-star photos: the animal in frame, doing something, in its habitat.', reward: ['Camera strap', 'Long lens', 'Hat badge'] },
    { id: 'kitted', group: 'Gear', name: 'Fully Kitted', of: 14, count: function (s) { return (s.gear || []).length; }, clue: 'Earn every piece of gear.', reward: 'Gear vest' },
    { id: 'dialed', group: 'Skill', name: 'Dialed In', of: 1, show: 7, count: function (s) { return keys(s.solved).filter(function (n) { return s.solved[n].factor === 1; }).length; }, clue: 'Solve a main problem with no hints and no consultant.', reward: 'Brass dial pin' },
    { id: 'sweep', group: 'Skill', name: 'Clean Sweep', of: 7, count: function (s) { return keys(s.solved).filter(function (n) { return s.solved[n].factor === 1; }).length; }, clue: 'Solve every main problem with no hints and no consultant.', reward: 'Chief\'s hat' },
    { id: 'tracker', group: 'Signs', name: 'Tracker', tiers: [10, 25, 0], count: function (s) { return keys(s.signs).filter(function (k) { return s.signs[k].level >= 3; }).length; }, clue: 'Identify animal signs: tracks, scat, calls.', reward: ['Tracking stick', 'Boot print pin', 'Tracker\'s vest'] },
    { id: 'cold', group: 'Signs', name: 'Know It Cold', of: 10, count: function (s) { return keys(s.signs).filter(function (k) { return s.signs[k].firstLook; }).length; }, clue: 'Name a sign right on the first look.', reward: 'Field-guide pin' },
    { id: 'web', group: 'Skill', name: 'Web Master', of: 1, count: function (s) { var T = VRd().tasks; if (!T || !s.tasks) return 0; var w = T.webStatus(s); return w.camDrawn >= w.camNeed && w.extra >= 6 ? 1 : 0; }, clue: 'Draw every camera link and 6 more of your own on the food-web board.', reward: 'Web pin' },
    { id: 'pyramid', group: 'Skill', name: 'Perfect Pyramid', of: 1, count: function (s) { return s.tasks && s.tasks.pyr && s.tasks.pyr.perfect ? 1 : 0; }, clue: 'Get the prairie pyramid right on the first try.', reward: 'Pyramid pin' },
    { id: 'sharp', group: 'Skill', name: 'Sharp Eye', of: 10, count: function (s) { return (s.answers || []).filter(function (a) { return a.right && a.try === 1; }).length; }, clue: '"Why did this happen?" questions right on the first try.', reward: 'Spectacles' },
    { id: 'evidence', group: 'Skill', name: 'Evidence Expert', of: 1, count: function (s) { return meetings(s).some(function (m) { return m.evidence >= 4; }) ? 1 : 0; }, clue: 'Bring evidence strength 4 to the council.', reward: 'Briefcase' },
    { id: 'coexist', group: 'Niche', name: 'Coexistence', of: 1, count: function (s) { return run(s, function (h) { var r = h.mt && h.mt[5]; return r && r.wolf >= 40 && r.elk >= 40; }) >= 3 ? 1 : 0; }, clue: 'Wolves and elk both 40 or more in the foothills, three seasons running.', reward: 'Wolf-and-elk patch' },
    { id: 'beaver', group: 'Niche', name: 'Beaver Whisperer', of: 1, count: function (s) { var e = s.model && s.model.events; return e && e.droughtEndWater >= 50 ? 1 : 0; }, clue: 'Pond water 50 or more at the end of the drought.', reward: 'Beaver patch' },
    { id: 'firekeeper', group: 'Niche', name: 'Fire Keeper', of: 1, count: function (s) { return hist(s).some(function (h) { return h.mt && h.mt[5] && h.mt[5].burnStage >= 4; }) ? 1 : 0; }, clue: 'Let the foothills burn grow back all the way to a mosaic.', reward: 'Fireweed patch' },
    { id: 'comeback', group: 'Niche', name: 'Comeback Ranger', of: 3, count: function (s) { return s.restored || 0; }, clue: 'Bring back species that were gone.', reward: 'Sprout patch' },
    { id: 'decomp', group: 'Niche', name: 'Decomposer Day', of: 6, count: function (s) { return (s.journal && s.journal.fungi ? 1 : 0) + (s.journal && s.journal.bacteria ? 1 : 0) + Math.min(4, keys(s.fieldNotes).length); }, clue: 'Log the fungi, the bacteria and the 4 field notes.', reward: 'Mushroom patch' },
    { id: 'aboard', group: 'Niche', name: 'All Aboard', of: 5, count: function (s) { return s.aboardBest || 0; }, clue: 'Canoe, truck, horse, floatplane and helicopter, all in one season.', reward: 'Horse coat' },
    { id: 'untouch', group: 'Niche', name: 'Untouchable', of: 1, count: function (s) { return run(s, function (h) { var v = keys(h.rh); return v.length > 0 && v.every(function (n) { return h.rh[n] >= 70; }); }) >= 4 ? 1 : 0; }, clue: 'Every region you hold at 70 or more at every season tick for a full year.', reward: 'Silver star' },
    { id: 'endings', group: 'End', name: 'Every Ending', of: 5, count: function (s, rec) { return endingsSeen(s, rec); }, clue: 'See all 5 endings, across replays.', reward: 'Ending gallery at the station' },
    { id: 'prestige', group: 'End', name: 'Prestige', of: 1, count: function (s, rec) { return (rec && rec.finishedPlus) || (s.prestige && s.ending) ? 1 : 0; }, clue: 'Finish a New Game+ run.', reward: 'Prestige star' }
  ];

  function tiersOf(b) {
    if (!b.tiers) return [b.of];
    return b.tiers.map(function (t) { return t || (b.id === 'guide' ? speciesTotal() : signsAll()); });
  }
  // Every badge: { id, name, group, count, of (next tier's need, or the last), tier (tiers earned), tiers, done, reward(s) earned }.
  function progress(s, rec) {
    return BADGES.map(function (b) {
      var c = b.count(s, rec) || 0, ts = tiersOf(b);
      var tier = ts.filter(function (t) { return c >= t; }).length;
      var of = ts[Math.min(tier, ts.length - 1)];
      var rw = Array.isArray(b.reward) ? b.reward.slice(0, tier) : tier ? [b.reward] : [];
      return { id: b.id, name: b.name + (b.tiers ? ' ' + ['I', 'II', 'III'][Math.max(0, Math.min(tier, 3) - 1)] : ''), base: b.name, group: b.group, count: c, of: b.show || of, need: of,
        tier: tier, tiers: ts.length, done: tier >= ts.length, clue: b.clue, rewards: rw };
    });
  }
  function earnedCount(s, rec) { return progress(s, rec).reduce(function (a, p) { return a + best(s, p); }, 0); }
  // What moved since last time: { earned: [progress], closer: [progress] } (closer: count up, not yet done).
  // Saves the new counts on s.badges. The first call (no saved counts) records quietly. Earned tiers are
  // a running best in s.badges.earned, so a New Game+ (which starts the counts again) never loses one
  // and never toasts it twice.
  function diff(s, rec) {
    var now = progress(s, rec), out = { earned: [], closer: [] };
    if (!s.badges || typeof s.badges !== 'object') s.badges = {};
    var old = s.badges.counts, E = s.badges.earned || (s.badges.earned = {});
    now.forEach(function (p) {
      var was = E[p.id] || 0, o = (old && old[p.id]) || { c: 0, t: 0 };
      if (old && p.tier > was) out.earned.push(p);
      else if (old && p.count > o.c && !p.done && p.tier >= was) out.closer.push(p);
      if (p.tier > was) E[p.id] = p.tier;
    });
    s.badges.counts = {};
    now.forEach(function (p) { s.badges.counts[p.id] = { c: p.count, t: p.tier }; });
    out.closer.sort(function (a, b) { return (a.need - a.count) - (b.need - b.count); });
    return out;
  }
  // Tiers earned, best ever (this run's progress or the running best kept through New Game+).
  function best(s, p) { return Math.max(p.tier, (s.badges && s.badges.earned && s.badges.earned[p.id]) || 0); }
  // The badge closest to done (for "Nearly there" in the news).
  function nearest(s, rec) {
    var open = progress(s, rec).filter(function (p) { return !p.done && p.count > 0 && best(s, p) <= p.tier; });
    open.sort(function (a, b) { return (a.need - a.count) / a.need - (b.need - b.count) / b.need; });
    return open[0] || null;
  }

  var BADGES_API = { BADGES: BADGES, progress: progress, diff: diff, nearest: nearest, earnedCount: earnedCount, tiersOf: tiersOf, best: best };
  if (typeof module !== 'undefined' && module.exports) module.exports = BADGES_API;
  else (root.VR = root.VR || {}).badges = BADGES_API;
})(this);
