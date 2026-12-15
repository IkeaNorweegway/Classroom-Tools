// Valley Ranger · batch 7c: badges and the teacher report (design v2 §16–17). Node, no packages.
//   node scripts/ranger/test_badges.cjs [--report]
// Every badge can be earned from the save alone (no badge needs speed); progress, diff and the
// running best through New Game+; the teacher report gathers each §17 item and escapes typed text.
const load = require('./load.cjs');
const VR = load(['regions.js', 'species.js', 'signs.js', 'stateart.js', 'model.js', 'world.js', 'tasks.js', 'collect.js', 'council.js', 'badges.js', 'report.js']);
const M = VR.model, W = VR.world, D = VR.data, B = VR.badges, K = VR.council, C = VR.collect, T = VR.tasks, R = VR.report;
const REPORT = process.argv.includes('--report');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };

const SWEET = { setback: 120, sites: 35, bait: 0, perches: 18, stocking: 17, wire: 44, lineRestore: 10, setAside: 70, leveller: 40,
  guard: 60, wolfRemoval: 0, burnShare: 70, prescribed: 15, boatWash: 80, visitors: 325, seedlings: 900, flood: 70, flatsGrazing: 11, crossings: 5 };
const startDials = () => { const d = {}; for (const id in D.DIALS) d[id] = D.DIALS[id].start; return d; };
const blank = () => ({ held: [1], model: M.newModel(5), dials: startDials(), journal: {}, album: {}, museum: {}, rares: {}, signs: {}, fieldNotes: {},
  gear: [], solved: {}, answers: [], promotions: [], flags: {}, clock: { season: 0 }, hints: {}, consult: {}, notes: {}, log: [], points: 0, settings: {} });
const byId = id => B.progress(blank()).find(p => p.id === id);
const prog = (s, id, rec) => B.progress(s, rec).find(p => p.id === id);

// ── content ──
ok(B.BADGES.length === 32, '32 badges (design §16)');
ok(B.BADGES.reduce((a, b) => a + B.tiersOf(b).length, 0) === 40, '40 counting each tier of the four I–III badges');
ok(new Set(B.BADGES.map(b => b.id)).size === 32, 'badge ids unique');
ok(B.BADGES.every(b => b.clue && b.reward && b.group), 'every badge has a clue, a reward and a group');
ok(B.BADGES.every(b => !/second|minute|fast|quick|timer|speed/i.test(b.clue)), 'no badge clue asks for speed (games rule: no maths under a timer)');
ok(B.progress(blank()).every(p => p.count === 0 && p.tier === 0), 'a new game has every badge at 0');
ok(B.tiersOf(B.BADGES.find(b => b.id === 'guide')).join() === '15,30,' + VR.species.SPECIES.length, 'Field Guide III = every species');
ok(B.tiersOf(B.BADGES.find(b => b.id === 'tracker')).join() === '10,25,' + VR.signs.SIGNS.length, 'Tracker III = every sign');

// ── every badge earnable from the save ──
function full() {
  const s = blank();
  s.held = [1, 2, 3, 4, 5, 6, 7];
  s.promotions = [1, 2, 3, 4, 5, 6].map((r, i) => ({ region: r + 1, season: 4 * (i + 1) }));
  for (let n = 1; n <= 7; n++) s.solved[n] = { season: 4 * n - 1, factor: 1 };
  VR.species.SPECIES.forEach(e => { s.journal[e.id] = { season: 1 }; });
  C.RARE_RULES.forEach(r => { s.rares[r.id] = { season: 2 }; });
  for (let i = 0; i < 30; i++) s.museum['m' + i] = { season: 1 };
  for (let i = 0; i < 50; i++) s.album['p' + i] = { stars: 3 };
  D.GEAR.forEach(g => s.gear.push(g.id));
  VR.signs.SIGNS.forEach(g => { s.signs[g.id] = { level: 3, firstLook: true }; });
  for (let i = 0; i < 10; i++) s.answers.push({ region: 1, q: 'q' + i, chose: 'a', right: true, try: 1 });
  for (let i = 0; i < 4; i++) s.fieldNotes['f' + i] = true;
  s.restored = 3; s.aboardBest = 5;
  T.ensure ? T.ensure(s) : null;
  s.tasks = s.tasks || {};
  s.tasks.pyr = { perfect: true, done: true, rows: {} };
  return s;
}
{
  const s = full();
  const rec = { endings: K.ENDINGS.map(e => e.id), finishedPlus: true };
  s.council = { meetings: [{ ending: 'thriving', evidence: 4, rows: [], season: 30, support: 70, vh: 80 }] };
  // the model badges: a long run at the sweet-spot dials
  const m = s.model;
  let fireStage = 0;
  for (let i = 0; i < 60; i++) {
    M.stepSeason(m, SWEET, { held: s.held, season: m.step % 4 });
    const h = m.history[m.history.length - 1];
    if (h.mt[5]) fireStage = Math.max(fireStage, h.mt[5].burnStage || 0);
  }
  const P = B.progress(s, rec);
  const open = P.filter(p => !p.done && p.id !== 'web');
  if (REPORT) console.log(P.map(p => p.id + ' ' + p.count + '/' + p.need + ' t' + p.tier).join('\n'));
  ok(prog(s, 'coexist', rec).done, 'Coexistence: wolves and elk ≥ 40 for 3 seasons at the sweet spot');
  ok(prog(s, 'beaver', rec).done, 'Beaver Whisperer: the pond holds 50 through the drought with the leveller set');
  ok(prog(s, 'firekeeper', rec).done || fireStage < 4, 'Fire Keeper follows the model\'s burn stage');
  ok(fireStage >= 4, 'the foothills burn grows back to a mosaic (stage 4) in 60 seasons: Fire Keeper is earnable');
  ok(prog(s, 'untouch', rec).done, 'Untouchable: every held region ≥ 70 for a full year at the sweet spot');
  ok(open.length === 0, 'every badge but Web Master done from the save: ' + open.map(p => p.id).join());
  ok(B.earnedCount(s, rec) >= 39, 'tiers earned: ' + B.earnedCount(s, rec));
}
{ // Web Master reads the food-web board
  const s = full();
  T.ensure(s);
  const st = T.webStatus(s);
  st.cam.forEach(k => { s.tasks.web.links[k] = { at: 1 }; });
  ['a>b', 'c>d', 'e>f', 'g>h', 'i>j', 'k>l'].forEach(k => { s.tasks.web.links[k] = { at: 1 }; });
  ok(prog(s, 'web').done, 'Web Master: every camera link and 6 more of your own');
}
{ // Night Shift counts finds at dusk or night only
  const night = C.RARE_RULES.filter(r => r.phases.every(p => p >= 2));
  ok(night.length >= 4, 'at least 4 rare finds only at dusk or night (' + night.length + '): Night Shift is earnable');
  const s = blank(); C.RARE_RULES.filter(r => r.phases.some(p => p < 2)).forEach(r => { s.rares[r.id] = {}; });
  ok(prog(s, 'night').count === 0, 'daytime rare finds don\'t count for Night Shift');
}
{ // Partners: the three mutualisms exist as rare finds
  ok(['nutcracker', 'rootFungi', 'yuccaMoth'].every(id => C.RARE_RULES.some(r => r.id === id)), 'Partners\' three finds are rare finds');
}
{ // Dialed In and Clean Sweep: a hint halves the factor, so it doesn't count
  const s = blank(); s.solved = { 1: { factor: 1 }, 2: { factor: 0.5 } };
  ok(prog(s, 'dialed').done && prog(s, 'sweep').count === 1, 'a solve with a hint doesn\'t count toward Clean Sweep');
}
{ // Coulee Keeper needs a passing ending
  const s = blank(); s.council = { meetings: [{ ending: 'fragile', evidence: 2 }] };
  ok(!prog(s, 'coulee').done && !prog(s, 'evidence').done, 'a Fragile Valley vote isn\'t Coulee Keeper or Evidence Expert');
  s.council.meetings.push({ ending: 'balance', evidence: 3 });
  ok(prog(s, 'coulee').done, 'Hard-won Balance earns Coulee Keeper');
}

// ── diff: quiet first look, a new tier once, the nearest badge ──
{
  const s = blank();
  let d = B.diff(s);
  ok(d.earned.length === 0 && d.closer.length === 0 && s.badges.counts, 'the first diff records quietly');
  s.journal.cattail = {};
  d = B.diff(s);
  ok(d.closer.some(p => p.id === 'guide' && p.count === 1), 'a journal entry moves Field Guide closer');
  for (let i = 0; i < 15; i++) s.journal['x' + i] = {};
  d = B.diff(s);
  ok(d.earned.some(p => p.id === 'guide' && p.name === 'Field Guide I'), 'the 15th entry earns Field Guide I');
  d = B.diff(s);
  ok(d.earned.length === 0, 'and only once');
  ok(s.badges.earned.guide === 1, 'kept as the running best');
  // New Game+ carries the badges but starts the counts again
  const keep = K.carry(s);
  const s2 = Object.assign(blank(), keep);
  d = B.diff(s2);
  ok(d.earned.length === 0 && s2.badges.earned.guide === 1, 'New Game+ keeps the tier and doesn\'t lose it when the count resets');
  ok(B.earnedCount(s2) >= 1, 'earnedCount uses the running best');
  ok(Object.keys(s2.journal).length === 16, 'the journal comes along to New Game+');
  // a badge whose count starts again: Wetland Warden (promotions are per run)
  s.promotions.push({ region: 2, season: 8 });
  d = B.diff(s);
  ok(d.earned.some(p => p.id === 'warden'), 'promotion to the parkland earns Wetland Warden');
  const s4 = Object.assign(blank(), K.carry(s));
  d = B.diff(s4);
  ok(prog(s4, 'warden').tier === 0 && B.best(s4, prog(s4, 'warden')) === 1, 'in New Game+ the count is 0 but the badge stays earned');
  s4.promotions.push({ region: 2, season: 8 });
  d = B.diff(s4);
  ok(!d.earned.some(p => p.id === 'warden'), 'earning Wetland Warden again in New Game+ doesn\'t toast it twice');
  const n = B.nearest(blank());
  ok(n === null, 'nothing is "nearly there" in a new game');
  const s3 = blank(); s3.restored = 2;
  ok(B.nearest(s3).id === 'comeback', 'nearest: Comeback Ranger at 2/3');
}

// ── the teacher report (design §17) ──
{
  const s = full();
  s.settings.name = 'Ranger <b>Test</b>';
  s.playMs = 95 * 60000;
  s.clock.season = 30; s.points = 420; s.hints[3] = 2; s.consult[4] = true;
  s.notes = { n1: { text: 'The frogs came back after the setback went up.', prompt: 'What changed?', season: 5 } };
  s.answers = [{ region: 1, q: 'Why did the frogs drop?', chose: 'Runoff', right: true, try: 1 }, { region: 2, q: 'Why?', chose: 'Mice', right: false, try: 2 }];
  T.ensure(s);
  s.tasks.web.links['grass>gopher'] = { at: 3 };
  s.tasks.web.wrong.push({ link: 'hawk>grass', why: 'Arrows point from the food to the eater.', season: 3 });
  s.tasks.pyr = { perfect: false, done: true, rows: { squirrel: { typed: ['100', '1000'], ok: false, done: true }, coyote: { typed: ['100'], ok: true, done: true } } };
  s.tasks.plan = { sentence: 'Keep the cattle off the flats in spring.', tries: [{}, {}], done: true };
  s.tasks.chg = { log: 'Fire: natural. Road: human-caused.', done: true };
  s.council = { meetings: [{ season: 29, evidence: 4, support: 66, vh: 81, ending: 'thriving', rows: [{ t: 'Abiotic', card: { name: 'Sand bars', text: 'up 30' }, fits: true, why: null }] }] };
  s.log = [{ season: 3, what: 'Main problem solved', pts: 30 }];
  for (let i = 0; i < 8; i++) M.stepSeason(s.model, Object.assign(startDials(), { setback: 40 + 10 * Math.floor(i / 4) }), { held: s.held, season: i % 4 });
  const rep = R.build(s, null);
  ok(rep.time === '1 h 35 min' && rep.points === 420 && rep.rank, 'name, time played, rank');
  ok(rep.regions.length === 7, 'every held region');
  const r1 = rep.regions[0], r3 = rep.regions[2], r4 = rep.regions[3];
  ok(r1.rh.length === 8 && r1.health !== null, 'Region Health over time');
  ok(r3.hints === 2 && r4.consultant, 'hints and the consultant');
  ok(r1.toSolve === 3 && rep.regions[1].toSolve === 3, 'seasons to solve (from the season the region was gained)');
  const sb = r1.dials.find(d => d.id === 'setback');
  ok(sb && R.dialRuns(sb) === '40 m (seasons 1–4) → 50 m (seasons 5–8)', 'dial history as runs: ' + (sb && R.dialRuns(sb)));
  ok(rep.answers.length === 2 && rep.answers[0].firstTry && !rep.answers[1].right, 'answers, first try or not');
  ok(rep.notes.length === 1 && /setback/.test(rep.notes[0].text), 'typed notes');
  ok(rep.web.right.length === 1 && rep.web.wrong.length === 1, 'food-web arrows, right and wrong');
  ok(rep.pyramid.rows[0].typed.join() === '100,1000' && rep.pyramid.rows[1].firstTry, 'pyramid answers as typed');
  ok(rep.plan.tries === 2 && /cattle/.test(rep.plan.sentence) && /natural/.test(rep.changeLog), 'plan and change log');
  ok(rep.council.length === 1 && rep.council[0].ending === 'Thriving Valley' && rep.council[0].rows[0].fits, 'council claims and evidence');
  ok(rep.counts.journal === VR.species.SPECIES.length && rep.counts.rares === 16, 'counts');
  ok(rep.badges.length >= 20, 'badges listed: ' + rep.badges.length);
  const html = R.html(rep);
  ok(html.indexOf('<b>Test</b>') < 0 && html.indexOf('&lt;b&gt;Test') >= 0, 'typed text is escaped');
  ok(['LO 7-1-01', 'LO 7-1-02', 'LO 7-1-04'].every(k => html.indexOf(k) >= 0), 'sections keyed to the outcomes');
  ok((html.match(/<svg/g) || []).length === 7, 'a Region Health line for each region');
  ok(/Council meeting 1/.test(html) && /Energy pyramid/.test(html) && /Ranger log/.test(html), 'every section present');
  const empty = R.html(R.build(blank(), null));
  ok(/____/.test(empty) && /Not reached yet/.test(empty), 'a new game\'s report has blanks, not errors');
  if (REPORT) require('fs').writeFileSync(require('path').join(require('os').tmpdir(), 'vr-report.html'), '<meta charset=utf-8>' + html);
}

console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
