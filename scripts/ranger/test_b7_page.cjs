// Valley Ranger · batch 7a page checks: Coulee Bend in play. Promotion out of the Rockies to Coulee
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
  await p.eval('while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); const r=document.querySelector("#vr-radio button"); if(r) r.click(); const t=document.querySelector("#vr-tut .vr-btn.ghost"); if(t) t.click();');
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

(async () => {
  await coulee();
  console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
