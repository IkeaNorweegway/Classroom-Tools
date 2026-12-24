// Valley Ranger · batch 7a–7c page checks (7c: badges and the teacher report at the end): Coulee Bend in play. Promotion out of the Rockies to Coulee
// Bend (Sam's radio), the drive between the valleys (➜ Go and the truck panel), the ranger office and
// its three dials, the state art (cottonwoods, the riverside road, the culverts, the grass on the
// flats), the problem solved with the sweet-spot plan, the flood year's line, the cottonwood alert.
//   node scripts/ranger/test_b7_page.cjs [--shots]   (screenshots to scripts/ranger/shots/b7-*.png)
const path = require('path'), fs = require('fs');
const { open, sleep } = require('./cdp.cjs');
const ROOT = path.join(__dirname, '../..');
const PAGE = 'file://' + path.join(ROOT, 'public/materials/sci7-valley-ranger-game-v1.html');
const SHOTS = process.argv.includes('--shots');
const SDIR = path.join(__dirname, 'shots'); if (SHOTS) fs.mkdirSync(SDIR, { recursive: true });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const shot = async (p, n) => { if (!SHOTS) return; await p.eval('!RANGER.VR.ui.blocking() && RANGER.draw()'); await p.shot(path.join(SDIR, 'b7-' + n + '.png')); };

async function ready(url, o) {
  const p = await open(url, Object.assign({ w: 1366, h: 768, settle: 600 }, o || {}));
  for (let i = 0; i < 40; i++) { if (await p.eval('typeof RANGER === "object"')) break; await sleep(100); }
  await p.eval('document.querySelector("#vr-p-title .vr-btn.big")?.click(); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); const r=document.querySelector("#vr-radio button"); if(r) r.click(); const t=document.querySelector("#vr-tut .vr-btn.ghost"); if(t) t.click();');
  await sleep(100);
  return p;
}
const closeAll = 'while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); (()=>{const r=document.querySelector("#vr-radio:not([hidden]) button"); if(r) r.click();})()';
const artPop = (p, id) => p.eval('(()=>{const h=RANGER.G.hits.find(h=>h.kind==="art"&&h.ref&&h.ref.id===' + JSON.stringify(id) + ');return h?h.pop:null})()');
const fits = (p, id) => p.eval('(()=>{const e=document.getElementById(' + JSON.stringify(id) + ');if(!e)return "missing";const r=e.getBoundingClientRect();if(r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1)return "outside "+JSON.stringify([r.left,r.top,r.right,r.bottom]);return "ok"})()');
const SWEET = 'RANGER.dial("setback",120);RANGER.dial("sites",35);RANGER.dial("bait",0);RANGER.dial("perches",18);RANGER.dial("stocking",17);RANGER.dial("wire",44);RANGER.dial("lineRestore",10);RANGER.dial("setAside",70);RANGER.dial("leveller",40);' +
  'RANGER.dial("guard",60);RANGER.dial("wolfRemoval",0);RANGER.dial("burnShare",70);RANGER.dial("prescribed",15);RANGER.dial("boatWash",80);RANGER.dial("visitors",325);RANGER.dial("seedlings",900);';
const SWEET7 = 'RANGER.dial("flood",70);RANGER.dial("flatsGrazing",11);RANGER.dial("crossings",5);';

async function coulee() {
  const p = await ready(PAGE + '?debug=1&seed=12');
  const E = e => p.eval(e);
  const panel = id => E('(document.getElementById("vr-p-' + id + '")||{}).textContent||""');
  await E('[2,3,4,5,6].forEach(n=>RANGER.hold(n)); RANGER.findAll();' + SWEET);
  await E('RANGER.log(RANGER.model.regionSpecies(6))');
  // Promotion out of the Rockies: Sam's radio names Coulee Bend.
  let radio = '', held = false;
  for (let i = 0; i < 24 && !held; i++) {
    await E('RANGER.endSeason()'); await sleep(10);
    held = await E('RANGER.state().held.indexOf(7) >= 0');
    if (held) radio = await E('(document.getElementById("vr-radio")||{}).textContent||""');
    await E(closeAll);
  }
  ok(held, 'the Rockies promote to Coulee Bend with the sweet-spot plan');
  ok(/Coulee Bend/.test(radio) && /next valley/.test(radio), 'Sam\'s radio sends you to Coulee Bend: ' + radio.slice(0, 160));
  // The goal points at the ranger office in the other valley; ➜ Go drives there.
  await E(closeAll); await E(closeAll);
  await E('RANGER.place(14.0, "ghost"); RANGER.VR.ui.refresh()');
  ok(await E('RANGER.G.goal().strip') === 'coulee' && /trouble/.test(await E('RANGER.G.goal().title')), 'the goal is Coulee Bend\'s problem, in Coulee Bend');
  ok(/in Coulee Bend, by truck/.test(await E('document.getElementById("vr-goal-s").textContent')), 'the goal strip says it is in Coulee Bend, by truck');
  await E('document.getElementById("vr-go").click()'); await sleep(40);
  const legs = await E('JSON.stringify(RANGER.G.route.legs.map(l=>[l.mode,l.valley||""]))');
  ok(/"truck","coulee"/.test(legs), 'Go plans the drive between the valleys: ' + legs);
  if (process.env.DBG) console.log(await E('JSON.stringify({b:RANGER.VR.ui.blocking(), r:!!RANGER.G.route, d:RANGER.G.drive, legs:RANGER.G.route&&RANGER.G.route.legs})'));
  await E('RANGER.tick(0.1, 80)');
  if (process.env.DBG) console.log(await E('JSON.stringify({b:RANGER.VR.ui.blocking(), r:RANGER.G.route, d:RANGER.G.drive, x:RANGER.state().x})'));
  ok(await E('RANGER.state().strip') === 'coulee' && Math.abs(await E('RANGER.state().x') - 12.35) < 0.1, 'Go arrives at the Coulee Bend ranger office: ' + await E('RANGER.state().strip + " " + RANGER.state().x'));
  await shot(p, 'arrive');
  ok(await E('(RANGER.G.interaction()||{}).label') === 'Go inside', 'Space at the office: Go inside');
  // The office: its own title, the three Coulee Bend dials with their meters.
  await E('RANGER.G.interact()'); await sleep(60);
  ok(/Coulee Bend ranger office/.test(await E('document.getElementById("vr-p-station").textContent')), 'the station panel is titled Coulee Bend ranger office');
  await E('RANGER.VR.ui.openStation("dials")'); await sleep(60);
  const names = await E('[...document.querySelectorAll("#vr-p-station label")].map(l=>l.textContent).join("|")');
  ok(/Spring flood release/.test(names) && /Grazing on the river flats/.test(names) && /Rattlesnake road crossings/.test(names), 'the Coulee Bend dials are at the office');
  const labels = await E('[...document.querySelectorAll("#vr-p-station .vr-sp1 small")].map(s=>s.textContent).join("|")');
  ok(/Young cottonwoods\|Road flooding/.test(labels) && /Short-horned lizards/.test(labels) && /Snakes killed on the road/.test(labels), 'the dials show the meters they move');
  for (const [w, h] of [[1366, 768], [1000, 700], [600, 800]]) {
    await p.resize(w, h); await sleep(60);
    ok(await fits(p, 'vr-p-station') === 'ok', 'the office panel fits at ' + w + ': ' + await fits(p, 'vr-p-station'));
  }
  await p.resize(1366, 768); await shot(p, 'dials');
  await E(closeAll);
  // The board: Coulee Bend's problem and a hint; Coulee Bend requests are drawn.
  await E('RANGER.VR.ui.openBoard()'); await sleep(60);
  let tx = await panel('board');
  ok(/A valley already in trouble/.test(tx), 'the board shows Coulee Bend\'s problem');
  await E('[...document.querySelectorAll(".vr-panel button")].find(b=>/Hint/.test(b.textContent)).click()'); await sleep(60);
  ok(/cottonwoods/.test(await panel('board')), 'the first hint names the meters');
  await E(closeAll);
  // State art at the start: only old cottonwoods, a flattened snake, the road dry.
  await E('RANGER.time(1, 1); RANGER.place(10.4, "coulee"); RANGER.draw()');
  ok(/Only old cottonwoods/.test(await artPop(p, 'cottonwoods') || ''), 'the cottonwoods read old at the start: ' + await artPop(p, 'cottonwoods'));
  await shot(p, 'cottonwoods-old');
  await E('RANGER.place(5.35, "coulee"); RANGER.draw()');
  ok(/flattened snake/.test(await artPop(p, 'culverts') || ''), 'no crossings: a flattened snake on the road');
  await shot(p, 'culvert-none');
  // A full release floods the riverside road in spring.
  await E('RANGER.dial("flood",100);RANGER.dial("flatsGrazing",11);RANGER.dial("crossings",5)');
  for (let i = 0; i < 4; i++) { await E('RANGER.endSeason()'); await E(closeAll); if (await E('RANGER.model.current(RANGER.state().model, 7, "riverRoad")') > 30) break; }
  await E('RANGER.time(1); RANGER.place(7.0, "coulee"); RANGER.draw()');
  ok(/closed/.test(await artPop(p, 'riverroad') || ''), 'a full flood release closes the riverside road: ' + await artPop(p, 'riverroad'));
  await shot(p, 'road-flooded');
  // The sweet-spot plan: crossings built, young cottonwoods, the problem solved. Collect the season lines.
  await E(SWEET7);
  const lines = await E('(()=>{const out=[];for(let i=0;i<16;i++){RANGER.endSeason();const e=RANGER.state().lastSeason.event;if(e)out.push(e);while(RANGER.VR.ui.blocking())RANGER.VR.ui.closeTop();const r=document.querySelector("#vr-radio:not([hidden]) button");if(r)r.click();}return out})()');
  ok(lines.some(l => /snowpack/.test(l)) && lines.some(l => /Flood year in Coulee Bend/.test(l)), 'the flood year is forecast and reported: ' + lines.filter(l => /snow|Flood/.test(l)).join(' / '));
  ok(await E('RANGER.model.problem(RANGER.state().model, 7).solved'), 'Coulee Bend\'s problem is solved with the sweet-spot plan');
  await E('RANGER.time(1, 1); RANGER.place(10.4, "coulee"); RANGER.draw()');
  ok(/young ones growing up/.test(await artPop(p, 'cottonwoods') || ''), 'the cottonwoods read young after the floods: ' + await artPop(p, 'cottonwoods'));
  await shot(p, 'cottonwoods-young');
  await E('RANGER.place(5.35, "coulee"); RANGER.draw()');
  ok(/guide the snakes/.test(await artPop(p, 'culverts') || ''), 'with crossings built, the culvert reads built');
  await E('RANGER.place(11.9, "coulee"); RANGER.draw()');
  ok(/knee high/.test(await artPop(p, 'grass') || ''), 'the flats\' grass reads knee high at 11 head: ' + await artPop(p, 'grass'));
  // Habits: rattlesnakes in their den in winter.
  ok(/den/.test(await E('RANGER.world.speciesOut("rattlesnake", {season:3, phase:1}) || ""')), 'rattlesnakes are in their den in winter');
  // The truck panel at the office drives home to Ghost Pine.
  await E('RANGER.place(12.35, "coulee"); RANGER.VR.ui.openTruck()'); await sleep(60);
  tx = await panel('truck');
  ok(/Ghost Pine Valley · Ranger station/.test(tx), 'the truck panel at the office lists the drive home: ' + tx.slice(0, 160));
  await E('document.querySelector("#vr-p-truck [data-valley=ghost]").click()'); await sleep(40);
  await E('RANGER.tick(0.1, 60)');
  ok(await E('RANGER.state().strip') === 'ghost' && Math.abs(await E('RANGER.state().x') - 12.85) < 0.1, 'the drive home arrives at the Ghost Pine station');
  // The cottonwood alert (design §10's Coulee Bend row), fitting at 1366 and 600.
  await E('RANGER.alert("cottonwood")'); await sleep(60);
  tx = await E('(document.querySelector(".vr-panel:last-of-type")||document.body).textContent');
  ok(/flood release/.test(tx) && /Water the trees/.test(tx), 'the cottonwood alert offers the flood release and "water the trees"');
  for (const [w, h] of [[1366, 768], [600, 800]]) { await p.resize(w, h); await sleep(50); ok(await fits(p, 'vr-p-alert') === 'ok', 'the alert fits at ' + w + ': ' + await fits(p, 'vr-p-alert')); }
  await p.resize(1366, 768);
  await E(closeAll);
  ok(p.logs.length === 0, 'no console errors (Coulee Bend): ' + p.logs.join(' | '));
  await p.close();
}

async function council() {
  const p = await ready(PAGE + '?debug=1&seed=21');
  const E = e => p.eval(e);
  const panel = id => E('(document.getElementById("vr-p-' + id + '")||{}).textContent||""');
  await E('[2,3,4,5,6,7].forEach(n=>RANGER.hold(n)); RANGER.findAll();' + SWEET + SWEET7);
  await E('RANGER.log(RANGER.model.regionSpecies(7))');
  // The council is called once Coulee Bend is solved and healthy: Delgado's radio.
  let radio = '', readyAt = -1;
  for (let i = 0; i < 30 && readyAt < 0; i++) {
    await E('RANGER.endSeason()'); await sleep(10);
    if (await E('!!(RANGER.state().council && RANGER.state().council.ready)')) { readyAt = i; radio = await E('(document.getElementById("vr-radio")||{}).textContent||""'); }
    await E(closeAll); await E(closeAll);
  }
  ok(readyAt >= 0, 'the council is called with the sweet-spot plan (season ' + readyAt + ')');
  ok(/county council/.test(radio) && /evidence/.test(radio), 'Delgado\'s radio calls the council: ' + radio.slice(0, 140));
  ok(await E('RANGER.G.goal().kind') === 'council' && /council meets/.test(await E('document.getElementById("vr-goal-t").textContent')), 'the goal strip points at the council');
  await E('RANGER.VR.ui.openBoard()'); await sleep(50);
  ok(/The county council meets/.test(await panel('board')), 'the board shows the council first');
  await E(closeAll);
  await E('RANGER.place(12.75, "coulee"); RANGER.draw()');
  ok(await E('(RANGER.G.interaction()||{}).label') === 'Meet the council', 'Space at the county hall: Meet the council');
  await E('RANGER.G.interact()'); await sleep(60);
  ok(await E('document.querySelectorAll("#vr-p-council .vr-claim").length') === 3, 'three claims');
  ok(await E('document.querySelectorAll("#vr-p-council .vr-ecard").length') >= 10, 'a deck of evidence cards: ' + await E('document.querySelectorAll("#vr-p-council .vr-ecard").length'));
  ok(await E('[...document.querySelectorAll("#vr-p-council button")].find(b=>/Present/.test(b.textContent)).disabled'), 'Present waits for three cards');
  for (const [w, h] of [[1366, 768], [1000, 700], [600, 800]]) { await p.resize(w, h); await sleep(60); ok(await fits(p, 'vr-p-council') === 'ok', 'the council fits at ' + w + ': ' + await fits(p, 'vr-p-council')); }
  await p.resize(1366, 768); await shot(p, 'council');
  // Pick by clicks: claim 1 the flood reading, claim 2 the rattlesnake count, claim 3 the young-cottonwood graph.
  const click = sel => E('document.querySelector(' + JSON.stringify(sel) + ').click()');
  await click('#vr-p-council [data-card="read:floodPulse"]'); await sleep(20);
  ok(await E('document.querySelector("#vr-p-council .vr-claim.on").dataset.claim') === 'biotic', 'after a pick the next claim is active');
  await click('#vr-p-council [data-card="count:rattlesnake"]'); await sleep(20);
  await click('#vr-p-council [data-card="trend:cottonYoung"]'); await sleep(20);
  ok(await E('document.querySelector("#vr-p-council [data-card=\\"read:floodPulse\\"]").disabled'), 'a card used for one claim can\'t be used for another');
  const pts = await E('RANGER.state().points');
  await E('[...document.querySelectorAll("#vr-p-council button")].find(b=>/Present/.test(b.textContent)).click()'); await sleep(80);
  const tx = await panel('ending');
  ok(/Thriving Valley|Hard-won Balance/.test(tx) && (tx.match(/✓/g) || []).length === 3, 'three claims backed: ' + tx.slice(0, 120));
  ok(/10 years later/.test(tx) && await E('document.querySelectorAll("#vr-p-ending .vr-epicard").length') === 7, '10 years later: 7 region cards');
  ok(await E('RANGER.state().points') - pts >= 15, 'each backed claim is +5');
  for (const [w, h] of [[1366, 768], [600, 800]]) { await p.resize(w, h); await sleep(60); ok(await fits(p, 'vr-p-ending') === 'ok', 'the ending fits at ' + w + ': ' + await fits(p, 'vr-p-ending')); }
  await p.resize(1366, 768); await shot(p, 'ending');
  ok((await E('JSON.stringify(RANGER.prestige())')).includes(await E('RANGER.state().ending.id')), 'the prestige record keeps the ending');
  // Keep playing, then New Game+ from the confirm panel.
  await E('[...document.querySelectorAll("#vr-p-ending button")].find(b=>/Keep playing/.test(b.textContent)).click()'); await sleep(40);
  ok(!await E('RANGER.VR.ui.blocking()'), 'Keep playing closes the ending');
  const gearBefore = await E('RANGER.state().gear.length'), journalBefore = await E('Object.keys(RANGER.state().journal).length');
  await E('RANGER.VR.councilui.confirmPlus()'); await sleep(40);
  ok(/prestige star \(★1\)/.test(await panel('plus')), 'New Game+ explains what is kept and the star');
  await E('[...document.querySelectorAll("#vr-p-plus button")].find(b=>/Start New Game\+/.test(b.textContent)).click()'); await sleep(60);
  await E(closeAll);
  const st = await E('JSON.stringify({held:RANGER.state().held, prestige:RANGER.state().prestige, gear:RANGER.state().gear.length, journal:Object.keys(RANGER.state().journal).length, frogsGone:RANGER.model.isGone(RANGER.state().model,1,"leopardFrog")})');
  const o = JSON.parse(st);
  ok(o.held.join() === '1' && o.prestige === 1 && o.gear === gearBefore && o.journal === journalBefore && o.frogsGone, 'New Game+: back to the wetland, ★1, gear and journal kept, frogs gone: ' + st);
  ok(/★1/.test(await E('document.getElementById("vr-rank").textContent')), 'the HUD shows the prestige star');
  ok(p.logs.length === 0, 'no console errors (council): ' + p.logs.join(' | '));
  await p.close();
}

// Batch 7c: badges (toasts, the badge case, "Nearly there") and the teacher report.
async function badges() {
  const p = await ready(PAGE + '?debug=1&seed=33');
  const E = e => p.eval(e);
  const panel = id => E('(document.getElementById("vr-p-' + id + '")||{}).textContent||""');
  const toasts = () => E('document.getElementById("vr-toasts").textContent');
  ok(await E('!!(RANGER.state().badges && RANGER.state().badges.counts)') && !/Badge/.test(await toasts()), 'the first look at the badges records quietly');
  await E('RANGER.state().restored = 2; RANGER.G.addPoints(5, "Restoration")'); await sleep(30);
  ok(/\+5 · Restoration — that's 2\/3 for Comeback Ranger/.test(await toasts()), 'a points toast names the badge it moved: ' + await toasts());
  await E('RANGER.state().restored = 3; RANGER.G.addPoints(5, "Restoration")'); await sleep(30);
  ok(/🏅 Badge: Comeback Ranger! Reward: Sprout patch/.test(await toasts()), 'a new badge gets a big toast with its reward');
  ok(await E('document.querySelectorAll("#vr-toasts .vr-toast.big").length') >= 1, 'as a big toast');
  await E('RANGER.G.addPoints(5, "Field request")'); await sleep(30);
  ok((await toasts()).match(/Badge: Comeback/g).length === 1, 'and only once');
  // All Aboard: the ways of travel in one season
  await E('RANGER.G.ride("truck"); RANGER.G.ride("canoe"); RANGER.G.ride("truck")');
  ok(await E('RANGER.state().aboardBest') === 2, 'All Aboard counts each way of travel once a season');
  await E('RANGER.endSeason()'); await sleep(20); await E(closeAll); await E(closeAll);
  await E('RANGER.G.ride("horse")');
  ok(await E('RANGER.state().aboardBest') === 2 && await E('Object.keys(RANGER.state().aboard.modes).join()') === 'horse', 'a new season starts the count again');
  // The badge case at the station
  await E('RANGER.VR.ui.openStation("badges")'); await sleep(50);
  ok(await E('document.querySelectorAll("#vr-p-station .vr-badge").length') === 32, 'the badge case shows all 32');
  ok(await E('document.querySelectorAll("#vr-p-station .vr-badge.got").length') === 1, 'one earned');
  const unearned = await E('document.querySelector("#vr-p-station .vr-badge:not(.got)").textContent');
  ok(/^\?/.test(unearned) && /reward:/.test(unearned), 'an unearned badge shows "?", its clue and its reward: ' + unearned.slice(0, 90));
  ok(/Comeback Ranger/.test(await E('document.querySelector("#vr-p-station .vr-badge.got").textContent')), 'Comeback Ranger shows as earned');
  for (const [w, h] of [[1366, 768], [600, 800]]) { await p.resize(w, h); await sleep(60); ok(await fits(p, 'vr-p-station') === 'ok', 'the badge case fits at ' + w + ': ' + await fits(p, 'vr-p-station')); }
  await p.resize(1366, 768); await shot(p, 'badges');
  await E(closeAll);
  // "Nearly there" in the news names the nearest badge or rank
  await E('RANGER.state().journal = Object.assign({}, RANGER.state().journal); for (let i=0;i<13;i++) RANGER.state().journal["zz"+i]={}; RANGER.VR.ui.openNews()'); await sleep(40);
  ok(/Field Guide I: 1\d\/15|Ranger Rank/.test(await panel('news')), 'Nearly there names the closest badge or rank');
  await E(closeAll);
  // The teacher report from the menu
  await E('RANGER.VR.ui.openPause()'); await sleep(40);
  await E('document.querySelector("#vr-p-pause [data-act=report]").click()'); await sleep(60);
  let tx = await panel('treport');
  ok(/teacher report/.test(tx) && /Time played/.test(tx) && /Wetland and creek/.test(tx), 'the report opens from the menu');
  ok(/LO 7-1-02/.test(tx) && /Collections and badges/.test(tx) && /Comeback Ranger/.test(tx), 'keyed to the outcomes, with the badges');
  await E('const i=document.getElementById("vr-rname"); i.value="Sam <i>T</i>"; i.dispatchEvent(new Event("input"))'); await sleep(30);
  ok(await E('RANGER.state().settings.name') === 'Sam <i>T</i>' && /Sam <i>T<\/i>/.test(await panel('treport')) && !await E('!!document.querySelector("#vr-p-treport .rp i")'), 'the name goes in the report as text');
  for (const [w, h] of [[1366, 768], [600, 800]]) { await p.resize(w, h); await sleep(60); ok(await fits(p, 'vr-p-treport') === 'ok', 'the report fits at ' + w + ': ' + await fits(p, 'vr-p-treport')); }
  await p.resize(1366, 768); await shot(p, 'report');
  await E('document.querySelector("#vr-p-treport [data-act=print]").click()'); await sleep(30);
  ok(await E('!!document.querySelector("#vr-print .rp") && !document.body.classList.contains("vr-printing")'), 'Print puts the report in its own box (print skipped in debug)');
  const css = fs.readFileSync(path.join(ROOT, 'public/materials/sci7-ranger/ranger.css'), 'utf8');
  ok(/@media print \{[^]*body\.vr-printing > \*:not\(#vr-print\) \{ display: none/.test(css), 'print CSS hides everything but the report');
  ok(p.logs.length === 0, 'no console errors (badges): ' + p.logs.join(' | '));
  await p.close();
}

(async () => {
  await coulee(); await council(); await badges();
  console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
