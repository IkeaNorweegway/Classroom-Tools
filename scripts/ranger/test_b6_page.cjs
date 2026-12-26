// Valley Ranger · batch 6a page checks: the foothills and Rockies models in play, their dials and
// meters, the lightning fire and succession on the burn, the wolf cascade in the foothills willow,
// loosestrife and the boat wash in the wetland (and the leaf-beetle job), the helicopter, promotion
// R5 → R6 with the fire question, the Rockies' visitors and whitebark pines, and the animals' habits.
//   node scripts/ranger/test_b6_page.cjs [--shots]   (screenshots to scripts/ranger/shots/b6-*.png)
const path = require('path'), fs = require('fs');
const { open, sleep } = require('./cdp.cjs');
const ROOT = path.join(__dirname, '../..');
const PAGE = 'file://' + path.join(ROOT, 'public/materials/sci7-valley-ranger-game-v1.html');
const SHOTS = process.argv.includes('--shots');
const SDIR = path.join(__dirname, 'shots'); if (SHOTS) fs.mkdirSync(SDIR, { recursive: true });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const shot = async (p, n) => { if (!SHOTS) return; await p.eval('!RANGER.VR.ui.blocking() && RANGER.draw()'); await p.shot(path.join(SDIR, 'b6-' + n + '.png')); };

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
async function untilHeld(p, n, max) {
  for (let i = 0; i < max; i++) {
    if (await p.eval('RANGER.state().held.indexOf(' + n + ') >= 0')) return i;
    await p.eval('RANGER.endSeason()'); await sleep(20);
    if (await p.eval('RANGER.state().held.indexOf(' + n + ') >= 0')) return i + 1;
    await p.eval(closeAll);
  }
  return -1;
}
const collect = (p, n) => p.eval('(()=>{const out=[];for(let i=0;i<' + n + ';i++){RANGER.endSeason();const e=RANGER.state().lastSeason.event;if(e)out.push(e);while(RANGER.VR.ui.blocking())RANGER.VR.ui.closeTop();}return out})()');
const SWEET5 = 'RANGER.dial("guard",60);RANGER.dial("wolfRemoval",0);RANGER.dial("burnShare",70);RANGER.dial("prescribed",15);RANGER.dial("boatWash",80);';
const SWEET14 = 'RANGER.dial("setback",120);RANGER.dial("sites",35);RANGER.dial("bait",0);RANGER.dial("perches",18);RANGER.dial("stocking",17);RANGER.dial("wire",44);RANGER.dial("lineRestore",10);RANGER.dial("setAside",70);RANGER.dial("leveller",40);';

async function foothills() {
  const p = await ready(PAGE + '?debug=1&seed=12');
  const E = e => p.eval(e);
  const txt = () => E('(document.querySelector(".vr-panel:last-of-type")||document.body).textContent');
  await E('RANGER.hold(2); RANGER.hold(3); RANGER.hold(4); RANGER.hold(5); RANGER.findAll();' + SWEET14);
  ok(await E('RANGER.model.modelled(5) && RANGER.model.modelled(6) && RANGER.model.modelled(7)'), 'R5, R6 and Coulee Bend (batch 7) have models');
  // Dials: the foothills' four and the wetland's boat wash, with their meters. No Rockies dials yet.
  await E('RANGER.VR.ui.openStation("dials")'); await sleep(80);
  const names = await E('[...document.querySelectorAll("#vr-p-station label")].map(l=>l.textContent).join("|")');
  ok(/Guard dogs/.test(names) && /Wolf removal/.test(names) && /left to burn/.test(names) && /Prescribed burns/.test(names) && /Boat-wash coverage/.test(names), 'foothills dials and the boat wash are at the station');
  ok(!/Trail visitor limit/.test(names), 'no Rockies dials before the Rockies are held');
  const labels = await E('[...document.querySelectorAll("#vr-p-station .vr-sp1 small")].map(s=>s.textContent).join("|")');
  ok(/Calves lost/.test(labels) && /Wolves\|Creek willow/.test(labels) && /Fire fuel/.test(labels) && /Loosestrife\|Cattails/.test(labels), 'the dials show the meters they move: ' + labels.slice(0, 200));
  for (const [w, h] of [[1366, 768], [1000, 700], [600, 800]]) {
    await p.resize(w, h); await sleep(60);
    ok(await fits(p, 'vr-p-station') === 'ok', 'the dials panel fits at ' + w + ': ' + await fits(p, 'vr-p-station'));
  }
  await p.resize(1366, 768); await shot(p, 'dials');
  await E(closeAll);
  // The board: the foothills problem, its hints.
  await E('RANGER.VR.ui.openBoard()'); await sleep(60);
  ok(/Wolves at Box K/.test(await txt()), 'the board shows the foothills problem');
  await E('[...document.querySelectorAll(".vr-panel button")].find(b=>/Hint/.test(b.textContent)).click()'); await sleep(60);
  ok(/calves/.test(await txt()), 'the first hint names the meters');
  await E(closeAll);
  // The helicopter comes with the foothills: helipads join the travel stops.
  ok(await E('RANGER.state().gear.indexOf("helicopter") >= 0'), 'the helicopter comes with the foothills');
  await E('RANGER.place(12.8, "ghost"); RANGER.VR.ui.openTruck()'); await sleep(80);
  const tr = await E('document.getElementById("vr-p-truck").textContent');
  ok(/🚁 Fire base helipad/.test(tr), 'the travel panel lists the fire-base helipad with 🚁');
  await E('[...document.querySelectorAll("#vr-p-truck button")].find(b=>/Fire base helipad/.test(b.textContent)).click()'); await sleep(50);
  await E('RANGER.tick(0.05, 4)');
  ok(await E('!!(RANGER.G.drive && RANGER.G.drive.heli)'), 'the trip is flown by helicopter');
  await shot(p, 'helicopter');
  await E('RANGER.tick(0.1, 20)');
  ok(Math.abs(await E('RANGER.state().x') - 5.82) < 0.05, 'the helicopter lands at the fire base');
  await E('RANGER.place(5.82); RANGER.draw()');
  ok(await E('(RANGER.G.interaction()||{}).label') === 'Fly', 'Space at a helipad offers Fly');
  await E(closeAll);
  // The fire plan, then the lightning fire: forecast, then what the plan did.
  await E(SWEET5);
  const ev = await collect(p, 3);
  ok(ev.some(e => /Fire season coming/.test(e)), 'the fire season is forecast: ' + ev.join(' / '));
  ok(ev.some(e => /Lightning fire in the foothills\. It burned \d+% of the backcountry/.test(e)), 'the lightning fire burns the backcountry and stops at the fire guard');
  await E('RANGER.time(1, 1); RANGER.place(3.6); RANGER.draw()');
  ok(/Black trunks/.test(await artPop(p, 'burn') || ''), 'the fresh burn reads black: ' + await artPop(p, 'burn'));
  await shot(p, 'burn-fresh');
  await collect(p, 3);
  await E('RANGER.time(1, 1); RANGER.place(3.6); RANGER.draw()');
  ok(/fireweed/.test(await artPop(p, 'burn') || ''), 'then fireweed covers the burn: ' + await artPop(p, 'burn'));
  await shot(p, 'burn-fireweed');
  // The state art reads the region it stands in: the foothills willow is the foothills' own.
  await E('RANGER.state().model.reg[5].a.willow = 12; RANGER.time(1, 1); RANGER.place(4.6); RANGER.draw()');
  ok(/Bare willow/.test(await artPop(p, 'willow') || ''), 'the foothills willow reads the foothills model');
  await E('RANGER.place(10.3); RANGER.draw()');
  ok(/thick along the creek/.test(await artPop(p, 'willow') || ''), 'the wetland willow still reads the wetland');
  await E('RANGER.state().model.reg[5].a.willow = 60');
  // Loosestrife: with no boat wash it spreads; the beetle job opens.
  await E('RANGER.dial("boatWash", 0)'); await collect(p, 8);
  await E('RANGER.time(1, 1); RANGER.place(12.0); RANGER.draw()');
  ok(/Purple flowers/.test(await artPop(p, 'marsh') || ''), 'with no boat wash the marsh turns purple: ' + await artPop(p, 'marsh'));
  await shot(p, 'marsh-purple');
  const loose = await E('RANGER.state().model.reg[1].mt.loosestrife');
  ok(await E('RANGER.world.requestAvailable(RANGER.data.REQUESTS.find(q=>q.id==="r5-beetles"), RANGER.state())'), 'the leaf-beetle job can be drawn once loosestrife passes 10% (' + loose.toFixed(0) + '%)');
  await E('(()=>{const s=RANGER.state();s.jobs=s.jobs.filter(j=>j.task||j.restore);s.jobs.push({uid:++s.jobSeq,req:"r5-beetles",region:1,strip:"ghost",spots:[11.9,12.1],got:[false,false],done:false});RANGER.G.forceJob=s.jobSeq;})()');
  for (const x of [11.9, 12.1]) { await E('RANGER.place(' + x + '); RANGER.G.interact(); RANGER.tick(0.1, 20)'); await E(closeAll); }
  ok(await E('RANGER.state().model.reg[1].mt.beetles') === 100, 'releasing the beetles puts them in the model');
  ok(!(await E('RANGER.world.requestAvailable(RANGER.data.REQUESTS.find(q=>q.id==="r5-beetles"), RANGER.state())')), 'the beetle job is one-time');
  await E('RANGER.dial("boatWash", 80)'); await collect(p, 6);
  ok(await E('RANGER.state().model.reg[1].mt.loosestrife') < loose - 10, 'with beetles and the wash, the loosestrife falls');
  // Habits: grizzlies and pikas away in winter; the golden eagle by day.
  ok(await E('RANGER.world.speciesOut("grizzly",{season:3,phase:1,t:0})') !== null && await E('RANGER.world.speciesOut("grizzly",{season:1,phase:1,t:0})') === null, 'grizzlies are in their dens in winter');
  ok(await E('RANGER.world.speciesOut("pika",{season:3,phase:1,t:0})') !== null, 'pikas are under the snow in winter');
  // Promotion to the Rockies, with the fire question.
  await E(SWEET5 + 'RANGER.log(["willow","aspen","spruce","fireweed","elk","muleDeer"])');
  const took = await untilHeld(p, 6, 16);
  ok(took >= 0, 'with the plan and the survey, the Rockies are earned (' + took + ' seasons)');
  if (took >= 0) {
    await E('document.querySelector("#vr-radio button") && document.querySelector("#vr-radio button").click()'); await sleep(100);
    ok(await E('!!document.getElementById("vr-p-promo") && /fireweed and young aspen/.test(document.getElementById("vr-p-promo").textContent)'), 'the foothills question: why the burn filled with fireweed');
    await shot(p, 'promo');
  }
  await E(closeAll);
  ok(await E('RANGER.data.REQUESTS.filter(q=>q.region===5||q.opens===5).length') >= 8 && await E('RANGER.data.REQUESTS.filter(q=>q.region===6).length') >= 8, 'foothills and Rockies request pools hold 8 or more');
  ok(p.logs.length === 0, 'no console errors (foothills): ' + p.logs.join(' | '));
  await p.close();
}

async function rockies() {
  const p = await ready(PAGE + '?debug=1&seed=21');
  const E = e => p.eval(e);
  const txt = () => E('(document.querySelector(".vr-panel:last-of-type")||document.body).textContent');
  await E('[2,3,4,5,6].forEach(n=>RANGER.hold(n)); RANGER.findAll();' + SWEET14 + SWEET5);
  await E('RANGER.VR.ui.openStation("dials")'); await sleep(80);
  const labels = await E('[...document.querySelectorAll("#vr-p-station .vr-sp1 small")].map(s=>s.textContent).join("|")');
  ok(/Meadow trampled\|Grizzlies/.test(labels) && /Blister rust\|Whitebark pine/.test(labels), 'the Rockies dials show their meters');
  await E(closeAll);
  // The start plan (900 visitors a day, no seedlings): a crowded trail and rusty pines.
  await E('RANGER.seasons(2)'); await E(closeAll);
  await E('RANGER.time(1, 1); RANGER.place(2.2); RANGER.draw()');
  ok(/Hikers everywhere/.test(await artPop(p, 'trail') || ''), '900 a day: the trail reads crowded');
  await E('RANGER.place(1.5); RANGER.draw()');
  ok(/rusty orange/.test(await artPop(p, 'pines') || ''), 'the whitebark pines read rusty: ' + await artPop(p, 'pines'));
  await shot(p, 'rockies-start');
  await E('RANGER.VR.ui.openBoard()'); await sleep(60);
  ok(/Visitors and the whitebark pine/.test(await txt()), 'the board shows the Rockies problem');
  await E(closeAll);
  // The plan: about 325 a day and 900 seedlings a year. The trail quietens, the pines heal.
  await E('RANGER.dial("visitors", 325); RANGER.dial("seedlings", 900); RANGER.seasons(12)'); await E(closeAll);
  await E('RANGER.time(1, 1); RANGER.place(2.2); RANGER.draw()');
  ok(/A few hikers/.test(await artPop(p, 'trail') || ''), '325 a day: the trail reads quiet');
  await E('RANGER.place(1.5); RANGER.draw()');
  ok(/green crowns/.test(await artPop(p, 'pines') || ''), 'with resistant seedlings the pines read healthy: ' + await artPop(p, 'pines'));
  ok(await E('RANGER.model.problem(RANGER.state().model, 6).solved'), 'the Rockies problem is solved with the sweet-spot plan');
  ok(await E('(RANGER.promotion()||{}).next') === 7 || await E('RANGER.state().held.indexOf(7) >= 0'), 'the Rockies promote to Coulee Bend (batch 7)');
  await shot(p, 'rockies-healed');
  // The Rockies helipad is a stop now.
  await E('RANGER.place(12.8); RANGER.VR.ui.openTruck()'); await sleep(80);
  ok(/🚁 Rockies helipad/.test(await E('document.getElementById("vr-p-truck").textContent')), 'the Rockies helipad is a stop once the Rockies are held');
  await E(closeAll);
  ok(p.logs.length === 0, 'no console errors (Rockies): ' + p.logs.join(' | '));
  await p.close();
}

// 6b: the change photos and the Elder (R5), the natural-or-human board, the services match and the plan (R6).
async function changes() {
  const p = await ready(PAGE + '?debug=1&seed=21');
  const E = e => p.eval(e);
  const panel = id => E('(document.getElementById("vr-p-' + id + '")||{}).textContent||""');
  await E('RANGER.hold(2); RANGER.hold(3); RANGER.hold(4); RANGER.hold(5);' + SWEET14 + SWEET5); await E(closeAll);
  ok(!await E('RANGER.state().jobs.some(j=>j.req==="task-change")'), 'no change job before the fire');
  for (let i = 0; i < 30 && !await E('!!RANGER.state().model.events.lightningDone'); i++) { await E('RANGER.endSeason()'); await E(closeAll); }
  ok(await E('!!RANGER.state().model.events.lightningDone'), 'the lightning fire has come');
  ok(await E('RANGER.state().jobs.some(j=>j.req==="task-change"&&!j.done)'), 'the season tick puts the change job on the board');
  // The Elder, on a log at the burn
  await E('RANGER.place(3.3, "ghost"); RANGER.draw()');
  ok(await E('RANGER.G.hits.some(h=>h.kind==="person"&&h.ref==="elder")'), 'the Elder is drawn at the burn');
  const it = await E('(()=>{const i=RANGER.G.interaction();return i&&i.label})()');
  ok(it === 'Talk', 'Space at the Elder says Talk: ' + it);
  await shot(p, 'elder-world');
  await E('RANGER.G.interact()'); await sleep(80);
  let tx = await panel('elder');
  ok(/Fire has always been part of this country/.test(tx) && /Watch what grows back/.test(tx), 'the Elder\'s lines');
  ok(/Fuel on the forest floor: \d+ before the fire → \d+ now/.test(tx) && /Fireweed: \d+ before → \d+ now/.test(tx), 'Haldane\'s burn plots, from the model: ' + tx.slice(tx.indexOf('Fuel'), tx.indexOf('Fuel') + 80));
  for (const [w, h] of [[1366, 768], [600, 800]]) { await p.resize(w, h); await sleep(60); ok(await fits(p, 'vr-p-elder') === 'ok', 'the Elder panel fits at ' + w + ': ' + await fits(p, 'vr-p-elder')); }
  await p.resize(1366, 768); await shot(p, 'elder-talk');
  await E('[...document.querySelectorAll("#vr-p-elder button")].find(b=>/Thank the Elder/.test(b.textContent)).click()'); await sleep(50);
  ok(await E('RANGER.state().tasks.chg.elder === true'), 'talking with the Elder counts');
  // The four photos
  for (const x of [3.6, 4.15, 8.3, 11.8]) {
    await E(closeAll); await E('RANGER.place(' + x + ', "ghost")');
    const lab = await E('(()=>{const i=RANGER.G.interaction();return i&&i.label})()');
    ok(lab === 'Photograph', 'Photograph at ' + x + ': ' + lab);
    await E('RANGER.G.interact(); RANGER.tick(0.1, 30)');
  }
  await sleep(60);
  ok(await E('RANGER.state().tasks.chg.open === true'), 'all four photos and the Elder open the board');
  await E('(()=>{const r=document.querySelector("#vr-radio:not([hidden]) button"); if(r) r.click();})()'); await sleep(80);
  tx = await panel('change');
  ok(/Natural or human-caused/.test(tx) && /Example/.test(tx), 'Haldane\'s radio opens the sort board, with a worked example');
  ok(await fits(p, 'vr-p-change') === 'ok', 'the sort board fits: ' + await fits(p, 'vr-p-change'));
  await shot(p, 'change-board');
  const nat = await E('JSON.stringify(RANGER.VR.tasks.CHANGES.map(c=>c.nat))');
  const pts0 = await E('RANGER.state().points');
  for (const [i, n] of JSON.parse(nat).entries()) {
    await E('document.querySelectorAll("#vr-p-change .vr-chgrow")[' + i + '].querySelectorAll("button")[' + (n ? 0 : 1) + '].click()');
  }
  ok(await E('RANGER.state().points') - pts0 === 10, '+1 for each first-try sort');
  ok(/Ranger log/.test(await panel('change')), 'the ranger log appears once all ten are sorted');
  await E('document.querySelector("#vr-p-change textarea").value="The lightning fire was natural; the cut lines were people and took longer to heal."; [...document.querySelectorAll("#vr-p-change button")].find(b=>/File it/.test(b.textContent)).click()'); await sleep(50);
  ok(await E('RANGER.state().tasks.chg.done === true && !document.getElementById("vr-p-change")'), 'the log files and the board closes');
  // R6: services match on the board, then the plan
  await E(closeAll); await E('RANGER.hold(6)'); await E(closeAll);
  await E('RANGER.VR.ui.openBoard()'); await sleep(60);
  ok(/Ecosystem services/.test(await E('document.body.textContent')), 'the services match is on the board');
  await E(closeAll); await E('RANGER.VR.tasksui.openServices()'); await sleep(60);
  ok(await fits(p, 'vr-p-services') === 'ok', 'the services panel fits: ' + await fits(p, 'vr-p-services'));
  await shot(p, 'services');
  const types = JSON.parse(await E('JSON.stringify(RANGER.VR.tasks.SERVICES.map(v=>["provisioning","regulating","cultural","supporting"].indexOf(v.type)))'));
  // one wrong first, on the first row: then the right one
  await E('document.querySelectorAll("#vr-p-services .vr-chgrow")[0].querySelectorAll("button")[' + ((types[0] + 1) % 4) + '].click()');
  ok(/One more try/.test(await panel('services')), 'a wrong type gives a second try');
  for (const [i, k] of types.entries()) await E('(()=>{const b=document.querySelectorAll("#vr-p-services .vr-chgrow")[' + i + '].querySelectorAll("button")[' + k + ']; if(!b.disabled) b.click();})()');
  await E('[...document.querySelectorAll("#vr-p-services button")].find(b=>/Done/.test(b.textContent)).click()'); await sleep(50);
  ok(await E('RANGER.state().tasks.svc.done === true'), 'the services match is done');
  await E('RANGER.VR.ui.openBoard()'); await sleep(60);
  ok(/Opens after 4 seasons of Rockies evidence/.test(await E('document.body.textContent')), 'the plan waits on the board');
  await E(closeAll); await E('RANGER.seasons(4)'); await E(closeAll);
  await E('RANGER.VR.tasksui.openPlan()'); await sleep(60);
  ok(await fits(p, 'vr-p-plan') === 'ok', 'the plan panel fits: ' + await fits(p, 'vr-p-plan'));
  await E('[...document.querySelectorAll("#vr-p-plan button")].find(b=>/Whitebark pines shade/.test(b.textContent)).click()'); await sleep(30);
  await E('[...document.querySelectorAll("#vr-p-plan button")].find(b=>/Rough fescue/.test(b.textContent)).click()'); await sleep(30);
  ok(/Doesn't fit/.test(await panel('plan')), 'the wrong trend card says why');
  await E('[...document.querySelectorAll("#vr-p-plan button")].find(b=>/^Whitebark pine ·/.test(b.textContent)).click()'); await sleep(30);
  ok(/Evidence: Whitebark pine/.test(await panel('plan')), 'the whitebark card backs the snowmelt service');
  await E('[...document.querySelectorAll("#vr-p-plan button")].find(b=>/^Keep many kinds/.test(b.textContent)).click()'); await sleep(30);
  await E('[...document.querySelectorAll("#vr-p-plan button")].find(b=>/^Let backcountry fires burn/.test(b.textContent)).click()'); await sleep(30);
  await shot(p, 'plan');
  await E('document.querySelector("#vr-p-plan textarea").value="Keep the whitebark pines healthy so the snow melts slowly into the creek."; [...document.querySelectorAll("#vr-p-plan button")].find(b=>/Send the plan/.test(b.textContent)).click()'); await sleep(50);
  ok(await E('RANGER.state().tasks.plan.done === true'), 'the plan goes to council');
  ok(p.logs.length === 0, 'no console errors (changes): ' + p.logs.join(' | '));
  await p.close();
}

// 6c: the "What would help?" alert by the season tick, the drone and the sound recorder.
async function alerts() {
  const p = await ready(PAGE + '?debug=1&seed=33');
  const E = e => p.eval(e);
  const panel = id => E('(document.getElementById("vr-p-' + id + '")||{}).textContent||""');
  await E('RANGER.hold(2); RANGER.dial("bait", 100); RANGER.dial("setback", 120); RANGER.dial("sites", 35);'); await E(closeAll);
  let got = null;
  for (let i = 0; i < 24 && !got; i++) {
    await E('RANGER.endSeason()');
    got = await E('(()=>{const a=RANGER.alerts().open;return document.getElementById("vr-p-alert")&&a?a.id:null})()');
    if (!got) await E(closeAll);
  }
  ok(got === 'hawks', 'with the bait at 100, the season tick brings the hawks alert: ' + got);
  let tx = await panel('alert');
  ok(/Hawks and badgers falling/.test(tx) && /What would help most/.test(tx), 'the alert names the problem and asks');
  for (const [w, h] of [[1366, 768], [600, 800]]) { await p.resize(w, h); await sleep(60); ok(await fits(p, 'vr-p-alert') === 'ok', 'the alert fits at ' + w + ': ' + await fits(p, 'vr-p-alert')); }
  await p.resize(1366, 768); await shot(p, 'alert');
  await E('[...document.querySelectorAll("#vr-p-alert button")].find(b=>/perch poles/.test(b.textContent)).click()'); await sleep(30);
  ok(/poisoned, not short of perches/.test(await panel('alert')), 'a wrong choice gets its one line');
  const pts0 = await E('RANGER.state().points');
  await E('[...document.querySelectorAll("#vr-p-alert button")].find(b=>/Lower the poison bait/.test(b.textContent)).click()'); await sleep(30);
  tx = await panel('alert');
  ok(/lower "Poison bait for ground squirrels" to about 10 \(it's 100 now\)/.test(tx), 'the right answer points at the dial: ' + tx.slice(-160));
  ok(await E('RANGER.state().points') === pts0, 'no points on a second try');
  ok(await E('RANGER.state().dials.bait') === 100, 'the alert never moves the dial');
  await E('[...document.querySelectorAll("#vr-p-alert button")].find(b=>/Got it/.test(b.textContent)).click()'); await sleep(30);
  ok(!await E('!!document.getElementById("vr-p-alert")'), 'Got it closes the alert');
  await E(closeAll); await E('RANGER.endSeason()');
  ok(!await E('!!document.getElementById("vr-p-alert")'), 'no alert the very next season');
  await E(closeAll);
  await E('RANGER.VR.ui.openBoard()'); await sleep(60);
  ok(/Alert: Hawks and badgers falling/.test(await E('document.body.textContent')), 'the board keeps an Alerts line while it is past its line');
  await E(closeAll);
  // a first-try answer earns points (the debug hook opens one)
  const pts1 = await E('RANGER.state().points');
  await E('RANGER.alert("hawks")'); await sleep(30);
  await E('[...document.querySelectorAll("#vr-p-alert button")].find(b=>/Lower the poison bait/.test(b.textContent)).click()'); await sleep(30);
  ok(await E('RANGER.state().points') - pts1 === 5, 'a first-try answer: +5');
  await E(closeAll);
  // Not now
  await E('RANGER.alert("hawks")'); await sleep(30);
  await E('[...document.querySelectorAll("#vr-p-alert button")].find(b=>/Not now/.test(b.textContent)).click()'); await sleep(30);
  ok(await E('RANGER.alerts().open === null && !document.getElementById("vr-p-alert")'), 'Not now closes it');
  // The drone over the prairie, by C
  await E('RANGER.hold(3); RANGER.give("drone"); RANGER.findAll()'); await E(closeAll);
  await E('RANGER.place(17.4, "ghost"); RANGER.time(1)');
  await E('dispatchEvent(new KeyboardEvent("keydown",{key:"c"}))'); await sleep(60);
  tx = await panel('drone');
  ok(/Pronghorn: \d+/.test(tx), 'C flies the drone: a pronghorn count: ' + tx.slice(0, 160));
  await shot(p, 'drone');
  await E(closeAll);
  await E('RANGER.time(3); dispatchEvent(new KeyboardEvent("keydown",{key:"c"}))'); await sleep(40);
  ok(!await E('!!document.getElementById("vr-p-drone")'), 'no drone flights at night');
  // The sound recorder in the wetland on a spring dawn, by R
  await E('RANGER.give("hydrophone"); RANGER.place(11.5, "ghost"); RANGER.time(0, 4)');
  await E('dispatchEvent(new KeyboardEvent("keydown",{key:"r"}))'); await sleep(60);
  tx = await panel('calls');
  ok(/Northern leopard frog|Leopard frog/i.test(tx) && /snore/.test(tx), 'R records the calls: leopard frogs on a spring dawn: ' + tx.slice(0, 200));
  await shot(p, 'calls');
  await E(closeAll);
  // from the gear tab too
  await E('RANGER.place(12.85, "ghost"); RANGER.VR.ui.openStation("gear")'); await sleep(60);
  ok(/Fly it \(C\)/.test(await panel('station')) && /Record \(R\)/.test(await panel('station')), 'the gear tab has Fly it and Record');
  await E(closeAll);
  ok(p.logs.length === 0, 'no console errors (alerts): ' + p.logs.join(' | '));
  await p.close();
}

(async () => {
  await foothills(); await rockies(); await changes(); await alerts();
  console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
