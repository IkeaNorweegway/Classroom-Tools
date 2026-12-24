// Valley Ranger · batch 4 page checks: species in the world and the journal, the model's season,
// hints and the consultant, promotion (radio, question, field note), restoration, dial meters.
//   node scripts/ranger/test_b4_page.cjs [--shots]   (screenshots to scripts/ranger/shots/b4-*.png)
const path = require('path'), fs = require('fs');
const { open, sleep } = require('./cdp.cjs');
const ROOT = path.join(__dirname, '../..');
const PAGE = 'file://' + path.join(ROOT, 'public/materials/sci7-valley-ranger-game-v1.html');
const SHOTS = process.argv.includes('--shots');
const SDIR = path.join(__dirname, 'shots'); if (SHOTS) fs.mkdirSync(SDIR, { recursive: true });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const shot = async (p, n) => { if (!SHOTS) return; await p.eval('!RANGER.VR.ui.blocking() && RANGER.draw()'); await p.shot(path.join(SDIR, 'b4-' + n + '.png')); };

async function ready(url, o) {
  const p = await open(url, Object.assign({ w: 1366, h: 768, settle: 600 }, o || {}));
  for (let i = 0; i < 40; i++) { if (await p.eval('typeof RANGER === "object"')) break; await sleep(100); }
  await p.eval('document.querySelector("#vr-p-title .vr-btn.big")?.click(); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); const r=document.querySelector("#vr-radio button"); if(r) r.click(); const t=document.querySelector("#vr-tut .vr-btn.ghost"); if(t) t.click();');
  await sleep(100);
  return p;
}
const hitOf = (p, expr) => p.eval('(()=>{const k=RANGER.G.view.k;const H=RANGER.G.hits;const top=(x,y)=>{for(let i=H.length-1;i>=0;i--){const q=H[i];if(x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h)return q;}return null};' +
  'const h=H.find(h=>(' + expr + ')&&h.x*k>10&&(h.x+h.w)*k<1356&&top(h.x+h.w/2,h.y+h.h/2)===h);return h?[(h.x+h.w/2)*k,(h.y+h.h/2)*k,h.name,h.pop,h.ref.id]:null})()');

async function journal() {
  const p = await ready(PAGE + '?debug=1&seed=21');
  const E = e => p.eval(e);
  await E('RANGER.time(1, 0); RANGER.place(10.6); RANGER.draw()');
  const n = await E('RANGER.G.hits.filter(h=>h.kind==="species").length');
  ok(n >= 4, 'species are drawn in the wetland by day: ' + n);
  await shot(p, 'wetland-day');
  const hb = await hitOf(p, 'h.kind==="species"&&h.ref.region===1');
  ok(hb, 'a wetland species is hoverable');
  if (hb) {
    await p.move(hb[0], hb[1]); await sleep(120);
    const pop = await E('document.getElementById("vr-pop").textContent');
    ok(/^Unknown/.test(pop) && /Click to look closer/.test(pop), 'unlogged species pop-up gives its look, not its name: ' + pop.slice(0, 80));
    await p.click(hb[0], hb[1]); await sleep(120);
    ok(await E('!!document.getElementById("vr-p-species")'), 'clicking a species opens its card');
    ok(await E('RANGER.G.paused()'), 'the clock stops while the card is open');
    const pts0 = await E('RANGER.state().points');
    await E('document.querySelector("#vr-p-species .vr-btn.big").click()'); await sleep(80);
    ok(await E('!!RANGER.state().journal[' + JSON.stringify(hb[4]) + ']'), 'Log it puts it in the journal');
    ok(await E('RANGER.state().points') === pts0 + 5, 'logging a new species is +5');
    ok(await E('/Eats:/.test(document.querySelector("#vr-p-species").textContent)'), 'the card then shows its facts');
    await E('RANGER.VR.ui.closeTop()'); await E('RANGER.draw()');
    const again = await hitOf(p, 'h.kind==="species"&&h.ref.id===' + JSON.stringify(hb[4]));
    if (again) { await p.move(again[0], again[1]); await sleep(120); ok(!/^Unknown/.test(await E('document.getElementById("vr-pop").textContent')), 'once logged, its pop-up names it'); }
  }
  // Seasons and times of day: frogs not out at night in winter; badgers only dusk/night.
  ok(await E('RANGER.world.speciesOut("groundSquirrel",{season:3,phase:1,t:0})') !== null, 'ground squirrels are away in winter');
  ok(await E('RANGER.world.speciesOut("badger",{season:1,phase:1,t:0})') !== null && await E('RANGER.world.speciesOut("badger",{season:1,phase:2,t:0})') === null, 'badgers are out at dusk, not by day');
  // Peek: a parkland species can't be logged before the parkland is held.
  await E('RANGER.time(0, 0); RANGER.place(12.9); RANGER.draw()');
  const pk = await hitOf(p, 'h.kind==="species"&&h.ref.region===2');
  if (pk) {
    await p.click(pk[0], pk[1]); await sleep(100);
    ok(await E('!!document.getElementById("vr-p-species") && !document.querySelector("#vr-p-species .vr-btn.big")'), 'a species beyond the border has no Log button');
    await E('RANGER.VR.ui.closeTop()');
  } else ok(false, 'a parkland species is visible from the peek');
  // Journal: HUD button and the N key.
  await p.key('n'); await sleep(100);
  ok(await E('!!document.getElementById("vr-p-journal")'), 'N opens the journal');
  ok(await E('/Wetland and creek · 1 of 12 \\(survey: 6\\)/.test(document.querySelector("#vr-p-journal").textContent)'), 'the journal shows the wetland survey count');
  ok(await E('document.querySelectorAll("#vr-p-journal .vr-jcell").length') === 12, 'twelve wetland species in the journal');
  await shot(p, 'journal');
  await E('RANGER.VR.ui.closeTop()');
  await E('document.getElementById("vr-b-journal").click()'); await sleep(80);
  ok(await E('!!document.getElementById("vr-p-journal")'), 'the HUD button opens the journal');
  await E('RANGER.VR.ui.closeTop()');
  ok(p.logs.length === 0, 'no console errors (journal): ' + p.logs.join(' | '));
  await p.close();
}

async function problem() {
  const p = await ready(PAGE + '?debug=1&seed=5');
  const E = e => p.eval(e);
  // Start dials: the campground at the water. Three seasons: health falls, frogs fall.
  const rh0 = await E('RANGER.state().model.rh[1]');
  await E('RANGER.seasons(3); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop();');
  ok(await E('RANGER.state().model.rh[1]') < rh0, 'with the campground at the water, wetland health falls');
  ok(await E('RANGER.state().flags.campPlanned === true'), 'the campground is built at the first season tick');
  const card = await E('RANGER.state().lastSeason.biggest.text');
  ok(typeof card === 'string' && card.length > 5, 'the season card names what changed most: ' + card);
  // The board: progress, a hint, the consultant (after 3 seasons).
  await E('RANGER.VR.ui.openBoard()'); await sleep(80);
  const txt = () => E('document.querySelector("#vr-p-board").textContent');
  ok(/Health at 70 or more: 0 of 3/.test(await txt()), 'the board shows the health streak');
  ok(/Survey: 0 of 6/.test(await txt()), 'the board shows the survey');
  ok(/worth 30 points/.test(await txt()), 'solving is worth 30 with no hints');
  await E('[...document.querySelectorAll("#vr-p-board .vr-prob button")].find(b=>/Hint/.test(b.textContent)).click()'); await sleep(60);
  ok(/Hint 1:/.test(await txt()) && /worth 15 points/.test(await txt()), 'a hint shows and halves the points');
  ok(await E('[...document.querySelectorAll("#vr-p-board .vr-prob button")].some(b=>/consultant/.test(b.textContent))'), 'the consultant is offered after 3 seasons');
  await E('[...document.querySelectorAll("#vr-p-board .vr-prob button")].find(b=>/consultant/.test(b.textContent)).click()'); await sleep(60);
  ok(/report comes at the end of this season/.test(await txt()), 'the report is promised for next season');
  await shot(p, 'board-hint');
  await E('RANGER.VR.ui.closeTop(); RANGER.seasons(1); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); RANGER.VR.ui.openBoard()'); await sleep(80);
  ok(/Bradley & Moss Ecological · report/.test(await txt()) && /100–140 m/.test(await txt()), 'the consultant\'s report arrives with a dial range');
  ok(/worth 8 points/.test(await txt()), 'hint + consultant: a quarter of the points');
  await E('RANGER.VR.ui.closeTop()');
  // Dials: meter sparklines with names.
  await E('RANGER.VR.ui.openStation("dials")'); await sleep(80);
  ok(await E('[...document.querySelectorAll("#vr-p-station .vr-sp1 small")].map(s=>s.textContent).join("|")') === 'Water quality|Leopard frogs|Water quality|Town support', 'each dial shows the meters it moves');
  ok(await E('document.querySelector("#vr-p-station .vr-sp1 svg polyline") !== null'), 'with a trend line');
  await shot(p, 'dials');
  // Fix the plan, log the survey, and run seasons until promoted.
  await E('RANGER.dial("setback", 120); RANGER.dial("sites", 40); RANGER.VR.ui.closeTop()');
  await E('RANGER.log(["willow","cattail","moose","beaver","mallard","fungi"])');
  let promoted = false;
  for (let i = 0; i < 12 && !promoted; i++) {
    await E('RANGER.endSeason()'); await sleep(30);
    promoted = await E('RANGER.state().held.indexOf(2) >= 0');
  }
  ok(promoted, 'with a good plan and the survey done, the parkland is earned');
  ok(await E('RANGER.state().solved[1] && RANGER.state().solved[1].factor') === 0.25, 'the solved problem records the hint factor');
  ok(await E('RANGER.state().gear.indexOf("truck") >= 0'), 'the truck comes with the parkland');
  ok(await E('!document.getElementById("vr-radio").hidden && /parkland is yours too/.test(document.getElementById("vr-radio").textContent)'), 'Sam radios the promotion');
  while (await E('!!document.getElementById("vr-card") && !document.getElementById("vr-card").hidden && RANGER.VR.ui.blocking() && !document.getElementById("vr-p-promo")')) { await E('RANGER.VR.ui.closeTop()'); await sleep(30); }
  await E('document.querySelector("#vr-radio button").click()'); await sleep(100);
  ok(await E('!!document.getElementById("vr-p-promo")'), 'the promotion card opens after the radio');
  const opts = await E('[...document.querySelectorAll("#vr-p-promo .vr-whyopt")].map(b=>b.textContent)');
  ok(opts.length === 3, 'three full explanations to choose from');
  const wrongI = opts.findIndex(t => /aren't part|abiotic/.test(t));
  await E('document.querySelectorAll("#vr-p-promo .vr-whyopt")[' + wrongI + '].click()'); await sleep(50);
  ok(/Not quite\./.test(await E('document.querySelector("#vr-p-promo .vr-signwrong").textContent')), 'a wrong pick gets one line of why');
  const pts = await E('RANGER.state().points');
  const rightI = opts.findIndex(t => /marsh edge and clean water/.test(t));
  await E('document.querySelectorAll("#vr-p-promo .vr-whyopt")[' + rightI + '].click()'); await sleep(50);
  ok(await E('RANGER.state().points') === pts + 5, 'right on the second try: +5');
  await shot(p, 'promotion');
  await E('document.getElementById("vr-note").value = "I moved the campsites back 120 m and the frogs came back to 60."');
  await E('[...document.querySelectorAll("#vr-p-promo button")].find(b=>/Save the note/.test(b.textContent)).click()'); await sleep(50);
  ok(await E('/frogs came back/.test(RANGER.state().notes[1].text)'), 'the field note is saved for the report');
  ok(await E('RANGER.state().answers.length') === 2, 'both tries are kept for the report');
  // The board now shows the parkland's problem.
  await E('RANGER.VR.ui.openBoard()'); await sleep(60);
  ok(/Ground squirrels in the hay fields/.test(await txt()), 'the board moves on to the parkland problem');
  await E('RANGER.VR.ui.closeTop()');
  ok(p.logs.length === 0, 'no console errors (problem and promotion): ' + p.logs.join(' | '));
  await p.close();
}

async function restoration() {
  const p = await ready(PAGE + '?debug=1&seed=9');
  const E = e => p.eval(e);
  // Four years at the water's edge loses the frogs; then a good plan opens a restoration job.
  await E('RANGER.dial("setback", 0); RANGER.dial("sites", 80); RANGER.seasons(16); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop();');
  ok(await E('RANGER.model.isGone(RANGER.state().model, 1, "leopardFrog")'), 'the frogs are gone from the wetland');
  ok(await E('!RANGER.state().jobs.some(j=>j.restore&&!j.done)'), 'no restoration job while the habitat is still bad');
  await E('RANGER.dial("setback", 120); RANGER.dial("sites", 40); RANGER.seasons(6); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop();');
  const job = await E('(()=>{const j=RANGER.state().jobs.find(j=>j.restore&&!j.done&&j.restore.id==="leopardFrog");return j?{uid:j.uid,spots:j.spots,id:j.restore.id}:null})()');
  ok(job && job.id === 'leopardFrog', 'a restoration job for the frogs opens once the habitat is healthy');
  if (job) {
    await E('RANGER.VR.ui.openBoard()'); await sleep(60);
    ok(/Bring back the northern leopard frog/.test(await E('document.querySelector("#vr-p-board").textContent')), 'it is on the board');
    await E('RANGER.VR.ui.closeTop()');
    for (const x of job.spots) {
      await E('RANGER.time(1); RANGER.place(' + x + '); RANGER.G.interact(); RANGER.tick(0.2, 8)');
    }
    ok(await E('!RANGER.model.isGone(RANGER.state().model, 1, "leopardFrog") && RANGER.state().model.reg[1].a.leopardFrog === 8'), 'finishing the job brings 8 frogs back');
  }
  ok(p.logs.length === 0, 'no console errors (restoration): ' + p.logs.join(' | '));
  await p.close();
}

async function parkland() {
  const p = await ready(PAGE + '?debug=1&seed=3');
  const E = e => p.eval(e);
  await E('RANGER.hold(2); RANGER.time(1, 1); RANGER.place(14.2); RANGER.draw()');
  await shot(p, 'parkland-day');
  await E('RANGER.time(2, 1); RANGER.place(14.9); RANGER.draw()');
  await shot(p, 'parkland-dusk');
  ok(await E('RANGER.G.hits.some(h=>h.kind==="species"&&h.ref.id==="badger")'), 'badgers show at dusk in the parkland');
  await E('RANGER.time(1, 3); RANGER.place(11.2); RANGER.draw()');
  await shot(p, 'wetland-winter');
  ok(!(await E('RANGER.G.hits.some(h=>h.kind==="species"&&["mallard","leopardFrog","heron"].includes(h.ref.id))')), 'no ducks, frogs or heron in winter');
  // At 600 px wide the HUD still fits with the journal button.
  await p.resize(600, 800); await E('RANGER.G.redraw()'); await sleep(100);
  ok(await E('(()=>{const r=document.getElementById("vr-b-journal").getBoundingClientRect();return r.right<=600&&r.width>=44&&r.height>=44})()'), 'the journal button fits at 600 px');
  ok(p.logs.length === 0, 'no console errors (parkland): ' + p.logs.join(' | '));
  await p.close();
}

(async () => {
  await journal(); await problem(); await restoration(); await parkland();
  console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
