// Valley Ranger · "What would help?" alerts (alerts.js), no DOM: node scripts/ranger/test_alerts.cjs [--report]
// Design v2 §10: from many random states, the right choice beats every wrong one over the next 2 seasons.
// Wrong choices change nothing, so "beats" = the dial the right answer names, set as it says, leaves the
// region healthier after 2 seasons than leaving everything as it is (and the watched value no worse).
const load = require('./load.cjs');
const VR = load(['regions.js', 'species.js', 'signs.js', 'stateart.js', 'model.js', 'world.js', 'tasks.js', 'alerts.js']);
const A = VR.alerts, M = VR.model, D = VR.data, W = VR.world;
const REPORT = process.argv.includes('--report');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const clone = o => JSON.parse(JSON.stringify(o));
const startDials = () => { const d = {}; for (const id in D.DIALS) d[id] = D.DIALS[id].start; return d; };

// ── content ──
{
  ok(A.KINDS.length >= 12, 'at least the 9 table rows and the 3 new ones: ' + A.KINDS.length);
  ok(A.KINDS.every(k => k.right && k.why && k.wrong.length === 2 && k.wrong.every(w => w[0] && w[1])), 'every alert has a right answer with why and two wrong ones with one line each');
  ok(A.KINDS.every(k => D.DIALS[k.dial[0]] && D.DIALS[k.dial[0]].region === k.n || k.dial[0] === 'leveller' || k.dial[0] === 'boatWash'), 'every right answer names a dial of its region (the wetland\'s leveller and boat wash)');
  ok(A.KINDS.every(k => { const d = D.DIALS[k.dial[0]]; return k.dial[1] >= d.min && k.dial[1] <= d.max; }), 'every target is on its dial');
  const m = M.newModel(1);
  ok(A.KINDS.every(k => A.valueOf(m, k) !== null && A.valueOf(m, k) !== undefined), 'every watched value is in the model');
  ok(A.KINDS.filter(k => k.risk).every(k => M.REGIONS[k.n].risk[k.key]) && A.KINDS.filter(k => k.risk && k.n !== 6).every(k => k.below === 20), 'risk alerts watch the region\'s species at risk, under 20 (the Rockies\' fit the model)');
}

// Push a kind past its line: its dial at the wrong end, the rest random; step until the alert fires.
function findState(k, seed) {
  const rnd = M.rng(seed * 7919 + k.id.length);
  const held = [1, 2, 3, 4, 5, 6, 7];
  const dials = startDials();
  for (const id in D.DIALS) { const d = D.DIALS[id]; dials[id] = Math.round(d.min + rnd() * (d.max - d.min)); }
  const dd = D.DIALS[k.dial[0]];
  dials[k.dial[0]] = k.dial[2] === 'up' ? Math.round(dd.min + rnd() * (k.dial[1] - dd.min) * 0.5) : Math.round(dd.max - rnd() * (dd.max - k.dial[1]) * 0.5);
  const s = { held, dials, model: M.newModel(seed), clock: { season: 0 } };
  for (let i = 0; i < 40; i++) {
    const sum = M.stepSeason(s.model, dials, { held, season: i % 4 });
    const a = A.check(s, sum, k.id);
    if (a && !a.note && a.id === k.id) return { s, season: i % 4 };
    if (REPORT) lows[k.id] = Math.min(lows[k.id] === undefined ? Infinity : lows[k.id], k.below !== undefined ? A.valueOf(s.model, k) : -A.valueOf(s.model, k));
    A.close(s);
  }
  return null;
}
function rhAfter(model, dials, held, season, n, k) {
  const m = clone(model);
  for (let i = 1; i <= 2; i++) M.stepSeason(m, dials, { held, season: (season + i) % 4 });
  return { rh: m.rh[n], v: A.valueOf(m, k) };
}

// ── the right choice beats every wrong one over 2 seasons (design §10 test) ──
const rows = [], lows = {};
for (const k of A.KINDS) {
  let found = 0, beat = 0, valueOk = 0, worst = Infinity, gains = [];
  for (let seed = 1; seed <= 60; seed++) {
    const f = findState(k, seed); if (!f) continue;
    found++;
    const { s, season } = f;
    const base = rhAfter(s.model, s.dials, s.held, season, k.n, k);
    const d2 = Object.assign({}, s.dials); d2[k.dial[0]] = k.dial[1];
    const right = rhAfter(s.model, d2, s.held, season, k.n, k);
    const g = right.rh - base.rh; gains.push(g); worst = Math.min(worst, g);
    if (g > 0) beat++;
    if (k.below !== undefined ? right.v >= base.v - 0.01 : right.v <= base.v + 0.01) valueOk++;
  }
  rows.push([k.id, found, beat, valueOk, worst.toFixed(2), (gains.reduce((a, b) => a + b, 0) / Math.max(1, gains.length)).toFixed(2)]);
  ok(found >= 3, k.id + ': the alert fires in at least 3 of 60 random states (' + found + ')');
  ok(beat === found, k.id + ': the right choice beats doing nothing over 2 seasons in every state (' + beat + ' of ' + found + ', worst ' + worst.toFixed(2) + ')');
  ok(valueOk === found, k.id + ': the watched value is no worse with the right choice (' + valueOk + ' of ' + found + ')');
}
if (REPORT) { console.log('kind found beat valueOk worstGain meanGain'); rows.forEach(r => console.log(r.join(' '))); console.log('lowest reached', JSON.stringify(lows)); }

// ── limits ──
{
  const k = A.kind('hawks');
  let f = null; for (let sd = 1; sd < 60 && !f; sd++) f = findState(k, sd);
  ok(!!f, 'a hawks state to test the limits on');
  if (f) {
    const s = f.s;
    ok(s.alerts.open && s.alerts.open.id === 'hawks', 'the alert is open');
    const ch = A.choices(s, 'hawks');
    ok(ch.length === 3 && ch.some(c => c.i === 0), 'three choices, one right');
    let r = A.answer(s, 1);
    ok(!r.ok && /poisoned, not short of perches/.test(r.why), 'a wrong choice gets its one line');
    r = A.answer(s, 0);
    ok(r.ok && !r.firstTry && r.points === 0 && r.dial[0] === 'bait', 'right on the second try: no points, names the bait dial');
    ok(A.answer(s, 0) === null, 'an answered alert takes no more answers');
    // never two seasons in a row
    const sum = M.stepSeason(s.model, s.dials, { held: s.held, season: (f.season + 1) % 4 });
    ok(A.check(s, sum) === null, 'no alert the very next season');
    // retire after 2 first-try answers
    const s2 = { held: s.held, dials: s.dials, model: clone(s.model), alerts: { kinds: { hawks: { shown: 1, firstTry: 2 } }, lastStep: -9, open: null, log: [] } };
    let got = null;
    for (let i = 0; i < 12 && !got; i++) { const su = M.stepSeason(s2.model, s2.dials, { held: s2.held, season: i % 4 }); got = A.check(s2, su); }
    ok(got && got.note && /Lower the poison bait/.test(got.line), 'after two first-try answers the kind is a one-line note: ' + (got && got.line));
    const s3 = { held: s.held, dials: s.dials, model: clone(s.model), alerts: { kinds: { hawks: { shown: 4, firstTry: 0 } }, lastStep: -9, open: null, log: [] } };
    got = null;
    for (let i = 0; i < 12 && !got; i++) { const su = M.stepSeason(s3.model, s3.dials, { held: s3.held, season: i % 4 }); got = A.check(s3, su); }
    ok(got && got.note, 'after four showings the kind is a note');
    // a dial already at the fix: no alert points there
    const s4 = { held: s.held, dials: Object.assign({}, s.dials, { bait: 0 }), model: clone(s.model) };
    let any = null;
    for (let i = 0; i < 4; i++) { const su = M.stepSeason(s4.model, s4.dials, { held: s4.held, season: i % 4 }); const a = A.check(s4, su); if (a && a.id === 'hawks') any = a; A.close(s4); }
    ok(!any, 'no hawks alert once the bait is already down');
    // board line
    const bl = A.boardLine(s);
    ok(Array.isArray(bl), 'the board line is a list');
    // not now
    const s5 = { held: s.held, dials: s.dials, model: clone(s.model), alerts: { kinds: {}, lastStep: -9, open: { id: 'hawks', step: 1, tries: 0 }, log: [] } };
    A.dismiss(s5);
    ok(s5.alerts.open === null && s5.alerts.log[0].skipped, 'Not now closes it with nothing changed');
  }
}
// only held regions, only one at a time
{
  const s = { held: [1], dials: startDials(), model: M.newModel(5) };
  s.dials.bait = 100; s.dials.lineRestore = 0;
  let ids = new Set();
  for (let i = 0; i < 20; i++) { const su = M.stepSeason(s.model, s.dials, { held: s.held, season: i % 4 }); const a = A.check(s, su); if (a) ids.add(a.id); A.close(s); }
  ok(![...ids].some(id => A.kind(id).n !== 1), 'only the held regions\' alerts: ' + [...ids]);
}

console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
