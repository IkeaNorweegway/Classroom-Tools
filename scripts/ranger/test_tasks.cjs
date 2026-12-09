// Valley Ranger · R1–R2 regional task rules (tasks.js), no DOM: node scripts/ranger/test_tasks.cjs
const load = require('./load.cjs');
const VR = load(['regions.js', 'species.js', 'signs.js', 'stateart.js', 'model.js', 'world.js', 'tasks.js']);
const T = VR.tasks, W = VR.world, D = VR.data, M = VR.model;
const SP = VR.species.SPECIES;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const state = (held) => ({ held: held || [1], jobs: [], jobSeq: 0, gear: ['fieldKit', 'canoe'], clock: W.newClock(), lastReq: [] });

// ── content: the 18 tags ──
{
  ok(T.TAGS.length === 18, '18 survey tags');
  ok(T.TAGS.filter(t => t.b).length === 9, '9 biotic and 9 abiotic');
  const r1 = W.region(1);
  ok(T.TAGS.every(t => t.x >= r1.x0 && t.x <= r1.x1), 'every tag is in the wetland');
  ok(T.TAGS.every((t, i) => i === 0 || t.x - T.TAGS[i - 1].x >= 0.109), 'tags run west to east, at least 0.11 screens apart');
  const uses = D.LANDMARKS.filter(l => l.strip === 'ghost' && l.use);
  const near = T.TAGS.filter(t => uses.some(l => Math.abs(l.x - t.x) < W.NEAR));
  ok(near.length === 0, 'no tag sits within reach of a dock, the garden, the station or a stop: ' + near.map(t => t.id));
  ok(T.TAGS.every(t => !t.sp || SP.some(s => s.id === t.sp)), 'every tag picture is a journal species');
  ok(T.TAGS.every(t => t.why && t.look && t.name), 'every tag has a look and a why');
  ok(T.TAGS.every(t => !/\b(dead|log\b|leaves)\b/i.test(t.name) || t.id === 'fungus'), 'no dead things to tag (the fungus is the living thing on the log)');
  ok(T.TAG_EXAMPLES.length === 2 && T.TAG_EXAMPLES.some(e => e.b) && T.TAG_EXAMPLES.some(e => !e.b), 'a worked example of each');
  ok(T.TAG_EXAMPLES.every(e => !T.TAGS.some(t => t.name.toLowerCase().includes(e.name.toLowerCase().replace(/^an? /, '')))), 'the examples are not among the 18');
}

// ── tagging ──
{
  const s = state();
  const add = T.sync(s);
  ok(add.length === 1 && s.jobs[0].req === 'task-tags' && s.jobs[0].spots.length === 18, 'R1 held: the survey goes on the board with 18 spots');
  ok(T.sync(s).length === 0, 'sync does not add it twice');
  ok(W.reqOf(s.jobs[0]).title.includes('18'), 'the world finds the task request');
  const sb = state(); sb.jobs = []; T.sync(sb); W.refillBoard(sb, M.rng(3));
  ok(sb.jobs.filter(j => !j.done && !j.task).length === W.MAX_REQUESTS, 'the survey does not take a field-request place');
  const r = T.tag(s, 0, false);
  ok(!r.ok && !s.tasks.tags.willow, 'a wrong tag does not count');
  const r2 = T.tag(s, 0, true);
  ok(r2.ok && !r2.first && s.tasks.tags.willow && s.tasks.tags.willow.ok === false, 'right on the second try counts, not as first try');
  const r3 = T.tag(s, 1, false);
  ok(r3.ok && r3.first, 'right on the first try');
  T.TAGS.forEach((t, i) => T.tag(s, i, t.b));
  ok(T.tagsDone(s) && T.r1Status(s).sortOpen, 'all 18 tagged: the sort round opens');
  const s2 = state(); s2.tasks = { tags: { willow: { ok: true } } };
  T.sync(s2);
  ok(s2.jobs[0].got[0] === true && s2.jobs[0].got.filter(Boolean).length === 1, 'an old save keeps its tags when the job is made again');
}

// ── the sort round: balanced, no repeats, random never passes much, careful always passes ──
{
  ok(T.SORT.filter(c => c.b).length >= 10 && T.SORT.filter(c => !c.b).length >= 10, 'at least 10 of each kind in the pool');
  ok(new Set(T.SORT.map(c => c.t)).size === T.SORT.length, 'no card twice in the pool');
  let randPass = 0, idlePass = 0, carefulPass = 0;
  const N = 2000;
  for (let i = 0; i < N; i++) {
    const rand = M.rng(1000 + i);
    const a = T.newSort(rand), b = T.newSort(rand), c = T.newSort(rand);
    if (i === 0) {
      ok(a.cards.length === 20 && a.cards.filter(x => x.b).length === 10, '20 cards, 10 of each');
      ok(new Set(a.cards.map(x => x.t)).size === 20, 'no card twice in a round');
    }
    while (!a.over) T.sortAnswer(a, rand() < 0.5);
    while (!b.over) T.sortAnswer(b, null);
    while (!c.over) T.sortAnswer(c, c.cards[c.i].b);
    if (a.right >= T.SORT_PASS) randPass++;
    if (b.right >= T.SORT_PASS) idlePass++;
    if (c.right >= T.SORT_PASS) carefulPass++;
  }
  ok(randPass / N < 0.03, 'random guessing passes under 3% of rounds: ' + (100 * randPass / N).toFixed(1) + '%');
  ok(idlePass === 0, 'doing nothing never passes');
  ok(carefulPass === N, 'a careful player always passes');
  const s = state(); const st = T.newSort(M.rng(5)); while (!st.over) T.sortAnswer(st, st.cards[st.i].b);
  const f = T.sortFinish(s, st);
  ok(f.passed && f.first && s.tasks.sort.passed, 'a pass is stored once');
  const st2 = T.newSort(M.rng(6)); while (!st2.over) T.sortAnswer(st2, st2.cards[st2.i].b);
  ok(!T.sortFinish(s, st2).first, 'a second pass is not a first');
  ok(s.tasks.sort.runs.length === 2, 'every round is kept for the report');
}

// ── cameras ──
{
  ok(T.CAMS.length === 4 && T.CAMS.filter(c => c.region === 1).length === 2 && T.CAMS.filter(c => c.region === 2).length === 2, '4 cameras: 2 in the wetland, 2 in the parkland');
  ok(T.CAMS.every(c => { const r = W.region(c.region); return c.x >= r.x0 && c.x <= r.x1; }), 'each camera is in its region');
  const uses = D.LANDMARKS.filter(l => l.strip === 'ghost' && l.use);
  ok(T.CAMS.every(c => !uses.some(l => Math.abs(l.x - c.x) < W.NEAR)), 'no camera within reach of a dock, stop or the station');
  const links = [].concat(...T.CAMS.map(c => c.clips.map(k => k.link)));
  ok(links.length === 8 && new Set(links).size === 8, '8 different camera links');
  ok(links.every(k => T.isRight(...k.split('>'))), 'every camera link is a right link on the board');
  const s = state([1]);
  T.sync(s);
  ok(!s.jobs.some(j => j.req === 'task-camset'), 'no cameras while only the wetland is held');
  s.held.push(2); T.sync(s);
  const set = s.jobs.find(j => j.req === 'task-camset');
  ok(set && set.spots.length === 4, 'R2 held: set 4 cameras goes on the board');
  s.clock = { season: 0, phase: 1, t: 0 };
  [0, 1, 2, 3].forEach(i => { T.setCam(s, i); W.completeSpot(set, i); });
  T.sync(s);
  const chk = s.jobs.find(j => j.req === 'task-camcheck');
  ok(chk && chk.spots.length === 4, 'all set: check the cameras goes on the board');
  ok(W.spotBlocked(chk, s, {}) === T.MSG.camWait, 'checking waits for the night');
  s.clock.phase = 3; ok(W.spotBlocked(chk, s, {}) !== null, 'still waiting during the night');
  s.clock = { season: 1, phase: 0, t: 0 }; ok(W.spotBlocked(chk, s, {}) === null, 'the next dawn: the clips are ready');
  const s2 = state([1, 2]); T.sync(s2); s2.clock = { season: 2, phase: 3, t: 0 };
  s2.jobs.filter(j => j.req === 'task-camset')[0].spots.forEach((x, i) => T.setCam(s2, i));
  s2.clock = { season: 3, phase: 0, t: 0 };
  ok(T.camsReady(s2), 'set at night: ready by dawn (the cameras filmed that night)');
  [0, 1, 2].forEach(i => T.checkCam(s, i));
  ok(!T.webStatus(s).open, 'the board waits for the last camera');
  T.checkCam(s, 3);
  ok(T.webStatus(s).open && T.seenLinks(s).length === 8, 'all checked: the food-web board opens with 8 links seen');
}

// ── the food-web board ──
{
  const ids = T.NODES.map(n => n.id);
  ok(ids.every(id => id === 'insects' || SP.some(s => s.id === id)), 'every board node is a journal species (or the insects group)');
  ok(T.NODES.every(n => n.x >= 5 && n.x <= 95 && n.y >= 5 && n.y <= 95), 'every node is inside the board');
  let close = [];
  T.NODES.forEach((a, i) => T.NODES.slice(i + 1).forEach(b => { if (Math.abs(a.x - b.x) < 13 && Math.abs(a.y - b.y) < 18) close.push(a.id + '/' + b.id); }));
  ok(close.length === 0, 'no two nodes overlap: ' + close);
  // no camera link, the example or a common link runs behind a third node (box ±6 % × ±8 % of the board)
  const P = {}; T.NODES.forEach(n => { P[n.id] = n; });
  const through = k => { const [a, b] = k.split('>'); const A = P[a], B = P[b]; const out = [];
    T.NODES.forEach(c => { if (c.id === a || c.id === b) return;
      for (let t = 0.02; t <= 0.98; t += 0.01) { const x = A.x + (B.x - A.x) * t, y = A.y + (B.y - A.y) * t; if (Math.abs(x - c.x) < 5.5 && Math.abs(y - c.y) < 7.5) { out.push(c.id); break; } } });
    return out; };
  const camL = [].concat(...T.CAMS.map(c => c.clips.map(k => k.link)));
  const common = ['insects>warbler', 'insects>mallard', 'cattail>insects', 'willow>insects', 'aspen>beaver', 'groundSquirrel>coyote', 'groundSquirrel>magpie', 'insects>magpie', 'grasshopper>coyote', 'beaver>coyote', 'warbler>magpie'];
  const hid = camL.concat([T.EXAMPLE_LINK], common).filter(k => through(k).length);
  ok(hid.length === 0, 'camera links, the example and common links are clear of other nodes: ' + hid.map(k => k + ' behind ' + through(k)));
  ok(T.RIGHT.every(k => { const [a, b] = k.split('>'); return ids.includes(a) && ids.includes(b); }), 'every right link joins two nodes');
  ok(T.RIGHT.every(k => !T.RIGHT.includes(k.split('>').reverse().join('>'))), 'no link is right both ways');
  const prod = ['cattail', 'willow', 'aspen', 'fescue'];
  ok(T.RIGHT.every(k => !prod.includes(k.split('>')[1])), 'no producer eats anything');
  ok(ids.filter(id => id !== 'fungi' && !prod.includes(id)).every(id => T.RIGHT.some(k => k.endsWith('>' + id))), 'every consumer has at least one food');
  ok(T.checkLink('willow', 'beaver').ok, 'willow → beaver is right');
  ok(T.checkLink('beaver', 'willow').why === T.MSG.backwards, 'a backwards arrow gets the energy line');
  ok(T.checkLink('beaver', 'cattail').why === T.MSG.plant, 'a plant as the eater gets the plant line');
  ok(/heron eats: fish, frogs/.test(T.checkLink('cattail', 'heron').why), 'a wrong eater gets its diet');
  ok(T.checkLink('heron', 'fungi').ok && T.checkLink('cattail', 'fungi').ok, 'anything dead feeds the fungi');
  ok(T.checkLink('fungi', 'heron').why === T.MSG.backwards, 'arrows go into the decomposer, not out');
  ok(T.checkLink('heron', 'heron').why === T.MSG.same, 'the same node twice');
  // finishing: 8 camera links + 4 of your own; the example does not count
  const s = state([1, 2]); T.ensure(s); s.tasks.web.open = true;
  const cam = T.webStatus(s).cam;
  cam.forEach(k => T.addLink(s, ...k.split('>')));
  let w = T.webStatus(s);
  ok(w.camDrawn === 8 && !w.done, '8 camera links alone are not enough');
  T.addLink(s, 'fescue', 'grasshopper');
  ok(T.webStatus(s).extra === 0, 'the worked example does not count as your own');
  const wrong = T.addLink(s, 'heron', 'leopardFrog');
  ok(!wrong.ok && s.tasks.web.wrong.length === 1, 'wrong arrows are kept for the report');
  ok(T.addLink(s, 'willow', 'beaver').have, 'an arrow already drawn is not added twice');
  let done = null;
  ['insects>warbler', 'aspen>beaver', 'groundSquirrel>coyote', 'heron>fungi'].forEach(k => { const r = T.addLink(s, ...k.split('>')); if (r.done) done = k; });
  ok(done === 'heron>fungi' && T.webStatus(s).finished, 'the 4th own link finishes the board, once');
  ok(!T.addLink(s, 'mallard', 'coyote').done, 'more links after that do not finish it again');
  // random clicking: a right link is the exception, so the board needs knowledge
  let right = 0, tries = 0; const r = M.rng(9);
  for (let i = 0; i < 5000; i++) { const a = ids[Math.floor(r() * ids.length)], b = ids[Math.floor(r() * ids.length)]; if (a === b) continue; tries++; if (T.isRight(a, b)) right++; }
  ok(right / tries < 0.25, 'a random arrow is right under a quarter of the time: ' + (100 * right / tries).toFixed(1) + '%');
}

// ── batch 5: R3 grass plots and the prairie pyramid ──
{
  const r3 = W.region(3), r4 = W.region(4), r1 = W.region(1);
  ok(T.PLOTS.length === 3 && T.PLOTS.every(p => p.x >= r3.x0 && p.x <= r3.x1), '3 grass plots, all on the prairie');
  ok(T.BIO_PLOTS[0].x >= r1.x0 && T.BIO_PLOTS[0].x <= r1.x1 && T.BIO_PLOTS[1].x >= r4.x0 && T.BIO_PLOTS[1].x <= r4.x1, 'the pond plot is in the wetland, the ditch in the boreal');
  const uses = D.LANDMARKS.filter(l => l.strip === 'ghost' && l.use);
  ok([...T.PLOTS, ...T.BIO_PLOTS].every(p => !uses.some(l => Math.abs(l.x - p.x) < W.NEAR)), 'no plot sits within reach of a dock, stop or the station');
  const s = state([1, 2]);
  T.sync(s);
  ok(!s.jobs.some(j => j.req === 'task-plots' || j.req === 'task-bio'), 'no prairie or boreal tasks before those regions are held');
  s.held = [1, 2, 3]; T.sync(s);
  const pj = s.jobs.find(j => j.req === 'task-plots');
  ok(pj && pj.spots.length === 3 && pj.region === 3, 'the prairie holds a 3-plot job');
  ok(!T.pyrStatus(s).open, 'the pyramid waits for the plots');
  T.clipPlot(s, 0); T.clipPlot(s, 1);
  ok(!T.pyrStatus(s).open, 'two plots are not enough');
  ok(T.clipPlot(s, 2).all && T.pyrStatus(s).open, 'the third plot opens the pyramid');
  ok(T.parseNum('1 000') === 1000 && T.parseNum('1,000') === 1000 && isNaN(T.parseNum('a thousand')), 'typed numbers: spaces and commas are fine');
  ok(T.pyrAnswer(s, 'cattle', 'lots').bad && !T.ensure(s).pyr.rows.cattle.tries, 'a non-number costs no try');
  let r = T.pyrAnswer(s, 'cattle', '1000');
  ok(r.ok && r.firstTry, 'cattle: 1 000 right first try');
  r = T.pyrAnswer(s, 'coyote', '1000');
  ok(!r.ok && !r.closed && /10% of that/.test(r.hint), 'coyote: 1 000 is wrong, with a hint about the extra step');
  r = T.pyrAnswer(s, 'coyote', '100');
  ok(r.ok && !r.firstTry, 'coyote: 100 right on the second try');
  ok(T.pyrStatus(s).rowsDone && !T.pyrStatus(s).perfect, 'rows done, not a perfect pyramid');
  ok(!T.pyrFinish(s), 'can\'t pin it up before the follow-up question');
  const w = T.pyrFollow(s, T.PYR.follow.wrong[1][0]);
  ok(!w.ok && /matter/.test(w.why), 'the "decomposers recycle energy" pick gets the matter-not-energy line');
  ok(T.pyrFollow(s, T.PYR.follow.right).ok, 'used for living and lost as heat is right');
  ok(T.pyrFinish(s) && !T.pyrFinish(s), 'the pyramid finishes once');
  // two wrong answers close the box and show the answer
  const s2 = state([1, 2, 3]); T.sync(s2); [0, 1, 2].forEach(i => T.clipPlot(s2, i));
  T.pyrAnswer(s2, 'cattle', '9000'); r = T.pyrAnswer(s2, 'cattle', '100');
  ok(!r.ok && r.closed && /1,000|1 000/.test(r.why), 'two wrong tries show the answer: ' + r.why);
  ok(T.pyrAnswer(s2, 'cattle', '1000').already, 'and the box is closed after that');
  // a perfect run
  const s3 = state([1, 2, 3]); [0, 1, 2].forEach(i => T.clipPlot(s3, i));
  T.pyrAnswer(s3, 'cattle', '1,000'); T.pyrAnswer(s3, 'coyote', '100');
  ok(T.pyrStatus(s3).perfect, 'both right first try is a perfect pyramid (badge)');
}

// ── batch 5: R4 biodiversity survey ──
{
  ok(T.plotKinds(T.BIO_PLOTS[0]) === 9 && T.plotTotal(T.BIO_PLOTS[0]) === 16, 'the pond plot: 9 kinds, 16 living things');
  ok(T.plotKinds(T.BIO_PLOTS[1]) === 3 && T.plotTotal(T.BIO_PLOTS[1]) === 21, 'the ditch plot: 3 kinds, 21 living things');
  ok(T.plotTotal(T.BIO_PLOTS[1]) > T.plotTotal(T.BIO_PLOTS[0]) && T.plotKinds(T.BIO_PLOTS[1]) < T.plotKinds(T.BIO_PLOTS[0]), 'the ditch has more living things but fewer kinds (the misconception test)');
  ok(T.BIO_PLOTS.every(p => p.items.every(it => !it.sp || SP.some(x => x.id === it.sp))), 'every plot picture is a journal species or an icon');
  ok(T.BIO_EXAMPLE.kinds === T.BIO_EXAMPLE.items.length && T.BIO_EXAMPLE.total === T.BIO_EXAMPLE.items.reduce((t, x) => t + x.n, 0), 'the worked example adds up');
  const s = state([1, 2, 3, 4]); T.sync(s);
  const bj = s.jobs.find(j => j.req === 'task-bio');
  ok(bj && bj.spots.length === 2, 'the boreal holds a 2-plot survey job');
  let r = T.bioAnswer(s, 'pond', 'kinds', '16');
  ok(!r.ok && /each different kind once/.test(r.hint), 'counting every animal as a kind gets the hint');
  ok(T.bioAnswer(s, 'pond', 'kinds', '9').ok, 'pond kinds: 9');
  ok(T.bioAnswer(s, 'pond', 'total', '16').firstTry, 'pond total: 16, first try');
  ok(!T.bioPlotsDone(s), 'one plot is not the survey');
  T.bioAnswer(s, 'ditch', 'kinds', '3'); T.bioAnswer(s, 'ditch', 'total', '20'); r = T.bioAnswer(s, 'ditch', 'total', '19');
  ok(r.closed && /21/.test(r.why), 'two wrong totals close the box with the answer');
  ok(T.bioPlotsDone(s), 'both plots counted');
  ok(!T.bioFinish(s), 'can\'t send it in before the comparison');
  r = T.bioCompare(s, 'ditch');
  ok(!r.ok && /kinds of living things, not how many/.test(r.why), 'picking the ditch (more individuals) gets the kinds-not-numbers line');
  ok(T.bioCompare(s, 'pond').ok && T.bioFinish(s) && !T.bioFinish(s), 'the pond is right; the survey finishes once');
  // saves from batch 4 get the new task state
  const old = { tasks: { tags: {}, sort: { runs: [], passed: false } } };
  T.ensure(old);
  ok(old.tasks.pyr && old.tasks.bio && old.tasks.cams && old.tasks.web, 'older saves get the pyramid and survey state');
}

console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
