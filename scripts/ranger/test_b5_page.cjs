// Valley Ranger · batch 5a page checks: the prairie and boreal models in play, their dials and
// meters, the state art that reads them, the wetland's beaver pond (road, leveller, drought),
// promotion R3 → R4 → R5 with the questions, and the animals' habits.
//   node scripts/ranger/test_b5_page.cjs [--shots]   (screenshots to scripts/ranger/shots/b5-*.png)
const path = require('path'), fs = require('fs');
const { open, sleep } = require('./cdp.cjs');
const ROOT = path.join(__dirname, '../..');
const PAGE = 'file://' + path.join(ROOT, 'public/materials/sci7-valley-ranger-game-v1.html');
const SHOTS = process.argv.includes('--shots');
const SDIR = path.join(__dirname, 'shots'); if (SHOTS) fs.mkdirSync(SDIR, { recursive: true });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const shot = async (p, n) => { if (!SHOTS) return; await p.eval('!RANGER.VR.ui.blocking() && RANGER.draw()'); await p.shot(path.join(SDIR, 'b5-' + n + '.png')); };

async function ready(url, o) {
  const p = await open(url, Object.assign({ w: 1366, h: 768, settle: 600 }, o || {}));
  for (let i = 0; i < 40; i++) { if (await p.eval('typeof RANGER === "object"')) break; await sleep(100); }
  await p.eval('document.querySelector("#vr-p-title .vr-btn.big")?.click(); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); const r=document.querySelector("#vr-radio button"); if(r) r.click(); const t=document.querySelector("#vr-tut .vr-btn.ghost"); if(t) t.click();');
  await sleep(100);
  return p;
}
const closeAll = 'while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); (()=>{const r=document.querySelector("#vr-radio:not([hidden]) button"); if(r) r.click();})()';
// The pop-up line of a state-art item drawn now (its hit box carries the pop).
const artPop = (p, id) => p.eval('(()=>{const h=RANGER.G.hits.find(h=>h.kind==="art"&&h.ref&&h.ref.id===' + JSON.stringify(id) + ');return h?h.pop:null})()');

// Run seasons until a region is held (or give up), closing cards and radio as they come.
async function untilHeld(p, n, max) {
  for (let i = 0; i < max; i++) {
    if (await p.eval('RANGER.state().held.indexOf(' + n + ') >= 0')) return i;
    await p.eval('RANGER.endSeason()'); await sleep(20);
    if (await p.eval('RANGER.state().held.indexOf(' + n + ') >= 0')) return i + 1;
    await p.eval(closeAll);
  }
  return -1;
}

async function prairie() {
  const p = await ready(PAGE + '?debug=1&seed=8');
  const E = e => p.eval(e);
  const txt = () => E('(document.querySelector(".vr-panel:last-of-type")||document.body).textContent');
  await E('RANGER.hold(2); RANGER.hold(3); RANGER.findAll()');
  ok(await E('RANGER.model.modelled(3) && RANGER.model.modelled(4)'), 'R3 and R4 have models');
  // Dials: the prairie's two, with the meters they move.
  await E('RANGER.VR.ui.openStation("dials")'); await sleep(80);
  const labels = await E('[...document.querySelectorAll("#vr-p-station .vr-sp1 small")].map(s=>s.textContent).join("|")');
  ok(/Grass height\|Burrowing owls\|Pronghorn\|Town support/.test(labels), 'prairie dials show grass height, owls, pronghorn and town support: ' + labels);
  ok(await E('[...document.querySelectorAll("#vr-p-station h3")].some(h=>/^Prairie$/.test(h.textContent))'), 'a Prairie section in the dials');
  ok(!(await E('[...document.querySelectorAll("#vr-p-station label")].some(l=>/leveller/i.test(l.textContent))')), 'no pond leveller before the boreal');
  await E(closeAll);
  // The start plan (30 head, wire at 20 cm): short brown grass and a low wire.
  await E('RANGER.seasons(4)'); await E(closeAll);
  await E('RANGER.time(1, 1); RANGER.place(17.0); RANGER.draw()');
  ok(/Short brown grass/.test(await artPop(p, 'grass') || ''), 'overgrazed: the grass reads short and brown: ' + await artPop(p, 'grass'));
  ok(/close to the ground/.test(await artPop(p, 'fence') || ''), 'the low wire reads low');
  await shot(p, 'prairie-overgrazed');
  // Board: the grazing lease with its hints.
  await E('RANGER.VR.ui.openBoard()'); await sleep(60);
  ok(/The grazing lease/.test(await txt()), 'the board shows the grazing lease');
  await E('[...document.querySelectorAll(".vr-panel button")].find(b=>/Hint/.test(b.textContent)).click()'); await sleep(60);
  ok(/grass height/.test(await txt()), 'the first hint names the meters');
  await E(closeAll);
  // Take half, leave half, and raise the wire.
  await E('RANGER.dial("stocking", 17); RANGER.dial("wire", 44); RANGER.seasons(8)'); await E(closeAll);
  await E('RANGER.time(1, 1); RANGER.place(17.0); RANGER.draw()');
  ok(/knee high/.test(await artPop(p, 'grass') || ''), 'take half, leave half: the grass reads knee high: ' + await artPop(p, 'grass'));
  ok(/knee high off the ground/.test(await artPop(p, 'fence') || ''), 'the raised wire reads knee high');
  ok(await E('RANGER.model.problem(RANGER.state().model, 3).solved'), 'the prairie problem is solved with the sweet-spot plan');
  await shot(p, 'prairie-mixed');
  // Animal habits: burrowing owls at dusk in summer, gone in winter; pronghorn by day.
  await E('RANGER.time(2, 1); RANGER.place(18.0); RANGER.draw()');
  ok(await E('RANGER.G.hits.some(h=>h.kind==="species"&&h.ref.id==="burrowingOwl")'), 'burrowing owls show at the burrows at dusk in summer');
  await shot(p, 'prairie-dusk');
  ok(await E('RANGER.world.speciesOut("burrowingOwl",{season:3,phase:2,t:0})') !== null, 'burrowing owls are away in winter');
  ok(await E('[16.6,17.4,18.2,19.0,19.6].some(x=>{RANGER.time(1, 1); RANGER.place(x); RANGER.draw(); return RANGER.G.hits.some(h=>h.kind==="species"&&h.ref.id==="pronghorn")})'), 'pronghorn show on the prairie by day');
  // Promotion to the boreal: log the survey and keep the plan.
  await E('RANGER.log(["sage","pronghorn","sharptail","burrowingOwl","ferruginous","fescue"])');
  const took = await untilHeld(p, 4, 12);
  ok(took >= 0, 'with the plan and the survey, the boreal is earned (' + took + ' seasons)');
  ok(await E('RANGER.state().gear.indexOf("floatplane") >= 0'), 'the floatplane comes with the boreal');
  ok(await E('RANGER.state().flags.pondRises === true'), 'the beaver pond starts to rise once the boreal is held');
  ok(await E('!document.getElementById("vr-radio").hidden && /boreal is yours too/.test(document.getElementById("vr-radio").textContent)'), 'Sam radios the promotion');
  await E('document.querySelector("#vr-radio button").click()'); await sleep(100);
  ok(await E('!!document.getElementById("vr-p-promo") && /feed so few cattle/.test(document.getElementById("vr-p-promo").textContent)'), 'the prairie question: why so few cattle');
  const opts = await E('[...document.querySelectorAll("#vr-p-promo .vr-whyopt")].map(b=>b.textContent)');
  const pts = await E('RANGER.state().points');
  await E('document.querySelectorAll("#vr-p-promo .vr-whyopt")[' + opts.findIndex(t => /Only about 10%/.test(t)) + '].click()'); await sleep(50);
  ok(await E('RANGER.state().points') === pts + 10, 'right on the first try: +10');
  await E(closeAll);
  ok(p.logs.length === 0, 'no console errors (prairie): ' + p.logs.join(' | '));
  await p.close();
}

async function boreal() {
  const p = await ready(PAGE + '?debug=1&seed=12');
  const E = e => p.eval(e);
  await E('RANGER.hold(2); RANGER.hold(3); RANGER.hold(4); RANGER.findAll()');
  await E('RANGER.VR.ui.openStation("dials")'); await sleep(80);
  const names = await E('[...document.querySelectorAll("#vr-p-station label")].map(l=>l.textContent).join("|")');
  ok(/Pond leveller pipe depth/.test(names) && /Cut-line restoration/.test(names) && /Old-growth set-aside/.test(names), 'boreal dials and the wetland leveller are at the station');
  const labels = await E('[...document.querySelectorAll("#vr-p-station .vr-sp1 small")].map(s=>s.textContent).join("|")');
  ok(/Pond water\|Road flooding/.test(labels) && /Cut lines\|Caribou/.test(labels) && /Lichen\|Caribou/.test(labels), 'the leveller and boreal dials show their meters');
  await shot(p, 'dials');
  await E(closeAll);
  // The leveller at its start (pipe high): the pond backs up over the road, and support falls.
  const sup0 = await E('RANGER.state().model.reg[1].town');
  const collect = n => E('(()=>{const out=[];for(let i=0;i<' + n + ';i++){RANGER.endSeason();const e=RANGER.state().lastSeason.event;if(e)out.push(e);while(RANGER.VR.ui.blocking())RANGER.VR.ui.closeTop();}return out})()');
  const events = await collect(3);
  await E(closeAll);
  await E('RANGER.time(1, 1); RANGER.place(11.45); RANGER.draw()');
  const road = await artPop(p, 'pondroad');
  ok(/Road closed|close to spilling/.test(road || ''), 'with the pipe high the road floods: ' + road);
  ok(/high in the dam/.test(await artPop(p, 'leveller') || ''), 'the leveller reads high');
  ok(await E('RANGER.state().model.reg[1].town') < sup0, 'the flooded road costs town support');
  await shot(p, 'pond-flooded');
  // The drought: forecast, then a line each season, then its end.
  events.push(...await collect(5));
  ok(events.some(e => /Dry summer coming/.test(e)) && events.some(e => /^Drought:/.test(e)) && events.some(e => /drought is over/.test(e)), 'the drought is forecast, felt and ended: ' + events.join(' / '));
  ok(await E('RANGER.state().model.events.droughtEndWater') !== undefined, 'the water at the drought\'s end is kept (Beaver Whisperer)');
  // Set the plan: pipe at 40 cm, lines restored, old forest set aside. The road dries.
  await E('RANGER.dial("leveller", 40); RANGER.dial("lineRestore", 10); RANGER.dial("setAside", 70); RANGER.seasons(6)'); await E(closeAll);
  await E('RANGER.time(1, 1); RANGER.place(11.45); RANGER.draw()');
  ok(/dry/.test(await artPop(p, 'pondroad') || ''), 'with the pipe at 40 cm the road dries: ' + await artPop(p, 'pondroad'));
  ok(/partway down/.test(await artPop(p, 'leveller') || ''), 'the leveller reads partway down');
  await shot(p, 'pond-levelled');
  // Boreal: cut lines heal and the old forest stands; caribou show by day.
  await E('RANGER.seasons(4)'); await E(closeAll);
  await E('RANGER.time(1, 1); RANGER.place(8.45); RANGER.draw()');
  ok(/replanted/.test(await artPop(p, 'cutlines') || ''), 'restored cut lines read replanted: ' + await artPop(p, 'cutlines'));
  await E('RANGER.place(7.1); RANGER.draw()');
  ok(/lichen hanging/.test(await artPop(p, 'oldgrowth') || ''), 'the set-aside reads as old forest');
  await shot(p, 'boreal-day');
  ok(await E('RANGER.G.hits.some(h=>h.kind==="species"&&h.ref.region===4)'), 'boreal species are drawn by day');
  ok(await E('RANGER.world.speciesOut("lynx",{season:1,phase:1,t:0})') !== null && await E('RANGER.world.speciesOut("lynx",{season:1,phase:3,t:0})') === null, 'lynx are out at night, not by day');
  // Promotion to the foothills, with the drought question.
  await E('RANGER.log(["spruce","blackSpruce","lichen","caribou","hare","redSquirrel"])');
  const took = await untilHeld(p, 5, 14);
  ok(took >= 0, 'with the plan and the survey, the foothills are earned (' + took + ' seasons)');
  if (took >= 0) {
    await E('document.querySelector("#vr-radio button") && document.querySelector("#vr-radio button").click()'); await sleep(100);
    ok(await E('!!document.getElementById("vr-p-promo") && /through the drought/.test(document.getElementById("vr-p-promo").textContent)'), 'the boreal question: why the marsh got through the drought');
  }
  await E(closeAll);
  // The board's requests: the new prairie and boreal pools, and wetland jobs that wait for the boreal.
  ok(await E('RANGER.data.REQUESTS.filter(q=>q.region===3).length') >= 8 && await E('RANGER.data.REQUESTS.filter(q=>q.region===4||q.opens===4).length') >= 8, 'prairie and boreal request pools hold 8 or more');
  ok(p.logs.length === 0, 'no console errors (boreal): ' + p.logs.join(' | '));
  await p.close();
}

// Type into a focused input by setting its value (the game's Enter handler is tested once by key).
const typeIn = (p, sel, v) => p.eval('(()=>{const i=document.querySelectorAll(' + JSON.stringify(sel) + ');const el=[...i].find(x=>!x.disabled);if(!el)return false;el.value=' + JSON.stringify(v) + ';el.focus();return true})()');
const checkBtn = p => p.eval('(()=>{const b=[...document.querySelectorAll(".vr-numrow button")].find(x=>!x.disabled&&x.textContent==="Check");if(!b)return false;b.click();return true})()');
const fits = (p, id) => p.eval('(()=>{const e=document.getElementById(' + JSON.stringify(id) + ');if(!e)return "missing";const r=e.getBoundingClientRect();if(r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1)return "outside "+JSON.stringify([r.left,r.top,r.right,r.bottom]);const bad=[...e.querySelectorAll("button,input")].filter(b=>b.offsetParent&&(b.getBoundingClientRect().height<44));return bad.length?"small: "+bad.map(b=>b.textContent||b.className).join(","):"ok"})()');

async function tasks() {
  const p = await ready(PAGE + '?debug=1&seed=33');
  const E = e => p.eval(e);
  const txt = () => E('(document.querySelector(".vr-panel:last-of-type")||document.body).textContent');
  await E('RANGER.hold(2); RANGER.hold(3); RANGER.findAll(); RANGER.VR.tasks.sync(RANGER.state()); RANGER.VR.ui.refresh()');
  const job = await E('(()=>{const j=RANGER.state().jobs.find(j=>j.req==="task-plots");return j&&{uid:j.uid,spots:j.spots}})()');
  ok(job && job.spots.length === 3, 'the prairie has the grass-plot job');
  await E('RANGER.VR.ui.openBoard()'); await sleep(60);
  ok(/Clip and weigh 3 grass plots/.test(await txt()), 'the board lists the grass plots');
  await E(closeAll);
  // Clip each plot: Space at the spot, a short hold, then the step counts.
  for (let i = 0; i < 3; i++) {
    await E('RANGER.place(' + job.spots[i] + '); RANGER.state().tracked=' + job.uid + '; RANGER.draw()');
    const it = await E('JSON.stringify(RANGER.G.interaction())');
    ok(/"label":"Clip"/.test(it), 'Space at plot ' + (i + 1) + ' says Clip');
    await p.key(' '); await sleep(30); await E('RANGER.tick(0.1, 14)');
  }
  ok(await E('RANGER.VR.tasks.pyrStatus(RANGER.state()).open'), 'three plots open the pyramid');
  ok(await E('!document.getElementById("vr-radio").hidden && /10 000 units/.test(document.getElementById("vr-radio").textContent)'), 'Ranger Tamsin radios the 10 000 units');
  await E('document.querySelector("#vr-radio button").click()'); await sleep(120);
  ok(await E('!!document.getElementById("vr-p-pyramid")'), 'the pyramid board opens after the radio');
  ok(await E('RANGER.G.paused()'), 'the clock stops on the pyramid board');
  ok(/Creek willow: 2 000/.test(await txt()) && /2 000 × 0.1 = 200/.test(await txt()), 'the worked example comes first, on a different chain');
  await shot(p, 'pyramid');
  ok(await fits(p, 'vr-p-pyramid') === 'ok', 'the pyramid fits at 1366 with 44 px controls: ' + await fits(p, 'vr-p-pyramid'));
  // The top box is the coyotes, the next the cattle (top level first). Answer cattle by the Enter key.
  const pts0 = await E('RANGER.state().points');
  await typeIn(p, '#vr-p-pyramid .lvl1 input', '1 000'); await p.key('Enter'); await sleep(60);
  ok(/Right\. First try/.test(await E('document.querySelector("#vr-p-pyramid .lvl1 .vr-numsay").textContent')), 'ground squirrels 1 000 by Enter: right first try');
  ok(await E('RANGER.state().points') === pts0 + 5, '+5 for a first-try value');
  await typeIn(p, '#vr-p-pyramid .lvl2 input', '1000'); await checkBtn(p); await sleep(60);
  ok(/One more try/.test(await E('document.querySelector("#vr-p-pyramid .lvl2 .vr-numsay").textContent')), 'coyotes 1000: not quite, one more try');
  await typeIn(p, '#vr-p-pyramid .lvl2 input', '100'); await checkBtn(p); await sleep(1100);
  ok(await E('document.querySelectorAll("#vr-p-pyramid .vr-whyopt").length') === 3, 'the follow-up question shows once both rows are done');
  await E('[...document.querySelectorAll("#vr-p-pyramid .vr-whyopt")].find(b=>/recycle/.test(b.textContent)).click()'); await sleep(50);
  ok(/matter/.test(await txt()), 'the recycle pick gets the matter-not-energy line');
  await E('[...document.querySelectorAll("#vr-p-pyramid .vr-whyopt")].find(b=>/lost as heat/.test(b.textContent)).click()'); await sleep(1100);
  const pts1 = await E('RANGER.state().points');
  await E('[...document.querySelectorAll("#vr-p-pyramid button")].find(b=>/Pin it up/.test(b.textContent)).click()'); await sleep(60);
  ok(await E('RANGER.state().points') === pts1 + 10 && await E('RANGER.VR.tasks.pyrStatus(RANGER.state()).finished'), 'Pin it up: +10, the pyramid is done');
  ok(!(await E('RANGER.VR.tasks.pyrStatus(RANGER.state()).perfect')), 'one second try: not a perfect pyramid');
  // R4: the survey plots
  await E(closeAll);
  await E('RANGER.hold(4); RANGER.VR.tasks.sync(RANGER.state()); RANGER.VR.ui.refresh()');
  const bj = await E('(()=>{const j=RANGER.state().jobs.find(j=>j.req==="task-bio");return j&&{uid:j.uid,spots:j.spots}})()');
  ok(bj && bj.spots.length === 2, 'the boreal has the 2-plot survey');
  await E('RANGER.time(1, 1); RANGER.place(' + bj.spots[0] + '); RANGER.state().tracked=' + bj.uid + '; RANGER.draw()');
  ok(/"label":"Survey"/.test(await E('JSON.stringify(RANGER.G.interaction())')), 'Space at the pond plot says Survey');
  await p.key(' '); await sleep(120);
  ok(await E('!!document.getElementById("vr-p-bioplot")'), 'Space opens the plot');
  ok(/2 kinds, 3 living things/.test(await txt()), 'the worked example comes first');
  ok(await E('document.querySelectorAll("#vr-p-bioplot .vr-biogrid:not(.small) > *").length') === 16, 'the pond plot shows 16 living things');
  await shot(p, 'bioplot-pond');
  ok(await fits(p, 'vr-p-bioplot') === 'ok', 'the plot fits at 1366: ' + await fits(p, 'vr-p-bioplot'));
  await typeIn(p, '#vr-p-bioplot .vr-numrow input', '16'); await checkBtn(p); await sleep(60);
  ok(/each different kind once/.test(await txt()), 'kinds 16 (every animal a kind) gets the hint');
  await typeIn(p, '#vr-p-bioplot .vr-numrow input', '9'); await checkBtn(p); await sleep(1000);
  await typeIn(p, '#vr-p-bioplot .vr-numrow input', '16'); await checkBtn(p); await sleep(1100);
  ok(await E('RANGER.state().jobs.find(j=>j.req==="task-bio").got[0]'), 'both counts done: the pond plot is ticked off');
  await E(closeAll);
  await E('RANGER.place(' + bj.spots[1] + '); RANGER.draw()'); await p.key(' '); await sleep(120);
  ok(await E('!/2 kinds, 3 living things/.test(document.getElementById("vr-p-bioplot").textContent)'), 'the example shows only before the first plot');
  ok(await E('document.querySelectorAll("#vr-p-bioplot .vr-biogrid > *").length') === 21, 'the ditch plot shows 21 living things');
  await typeIn(p, '#vr-p-bioplot .vr-numrow input', '3'); await checkBtn(p); await sleep(1000);
  await typeIn(p, '#vr-p-bioplot .vr-numrow input', '21'); await checkBtn(p); await sleep(1100);
  ok(await E('document.querySelectorAll("#vr-p-bioplot .vr-whyopt").length') === 3, 'with both plots counted, the comparison shows');
  await E('[...document.querySelectorAll("#vr-p-bioplot .vr-whyopt")].find(b=>/more living things in all/.test(b.textContent)).click()'); await sleep(50);
  ok(/not how many of each/.test(await txt()), 'picking the ditch gets the kinds-not-numbers line');
  await E('[...document.querySelectorAll("#vr-p-bioplot .vr-whyopt")].find(b=>/more kinds/.test(b.textContent)).click()'); await sleep(1100);
  await shot(p, 'bioplot-compare');
  const pts2 = await E('RANGER.state().points');
  await E('[...document.querySelectorAll("#vr-p-bioplot button")].find(b=>/Send in the survey/.test(b.textContent)).click()'); await sleep(60);
  ok(await E('RANGER.state().points') === pts2 + 10 && await E('RANGER.VR.tasks.bioStatus(RANGER.state()).finished'), 'Send in the survey: +10, done');
  // small screens: both panels fit, with 44 px controls
  for (const [w, hgt] of [[1000, 700], [600, 800]]) {
    await p.resize(w, hgt); await E(closeAll);
    await E('RANGER.VR.tasksui.openPyramid()'); await sleep(80);
    ok(await fits(p, 'vr-p-pyramid') === 'ok', 'the pyramid fits at ' + w + ': ' + await fits(p, 'vr-p-pyramid'));
    await E(closeAll);
    await E('RANGER.VR.tasksui.openPlot(RANGER.state().jobs.find(j=>j.req==="task-bio")||{got:[true,true],spots:[]}, 0)'); await sleep(80);
    ok(await fits(p, 'vr-p-bioplot') === 'ok', 'the plot fits at ' + w + ': ' + await fits(p, 'vr-p-bioplot'));
    if (w === 600) await shot(p, 'bioplot-600');
    await E(closeAll);
  }
  ok(p.logs.length === 0, 'no console errors (tasks): ' + p.logs.join(' | '));
  await p.close();
}

const hitOf = (p, expr) => p.eval('(()=>{const k=RANGER.G.view.k;const H=RANGER.G.hits;const top=(x,y)=>{for(let i=H.length-1;i>=0;i--){const q=H[i];if(x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h)return q;}return null};' +
  'const h=H.find(h=>(' + expr + ')&&h.x*k>10&&(h.x+h.w)*k<1356&&top(h.x+h.w/2,h.y+h.h/2)===h);return h?[(h.x+h.w/2)*k,(h.y+h.h/2)*k,h.name,h.pop,h.ref.ref?h.ref.ref.id:h.ref.id]:null})()');

// batch 5c: finds in the world (specimens, field notes, rare finds), photos, the museum and album, horse and floatplane
async function collect() {
  const p = await ready(PAGE + '?debug=1&seed=41');
  const E = e => p.eval(e);
  await E('RANGER.hold(2); RANGER.hold(3); RANGER.hold(4); RANGER.findAll(); RANGER.VR.ui.refresh()');
  // a specimen on the ground: the cattail head in the fall
  await E('RANGER.time(1, 2); RANGER.place(12.1, "ghost"); RANGER.draw()'); await sleep(80);
  let hb = await hitOf(p, 'h.kind==="find"&&h.ref.ref.id==="cattailHead"');
  ok(hb, 'the cattail head lies on the ground in the fall');
  await shot(p, 'find-specimen');
  if (hb) {
    await p.move(hb[0], hb[1]); await sleep(120);
    ok(await E('document.getElementById("vr-pop").textContent.length') > 5, 'a find has a hover pop-up');
    await p.click(hb[0], hb[1]); await sleep(120);
    ok(await E('!!document.getElementById("vr-p-find")'), 'clicking a find opens its card');
    ok(await E('RANGER.G.paused()'), 'the clock stops while the card is open');
    const pts = await E('RANGER.state().points');
    await E('document.querySelector("#vr-p-find .vr-btn.big").click()'); await sleep(80);
    ok(await E('!!RANGER.state().museum.cattailHead') && await E('RANGER.state().points') === pts + 5, 'Collect puts it in the museum, +5');
    await E('RANGER.draw()');
    ok(await E('!RANGER.G.hits.some(h=>h.kind==="find"&&h.ref.ref.id==="cattailHead")'), 'and it leaves the ground');
  }
  await E(closeAll);
  // field notes: 3 earn the soil probe
  await E('RANGER.time(1, 1); RANGER.place(8.04, "ghost"); RANGER.draw()'); await sleep(60);
  ok(await E('RANGER.G.hits.some(h=>h.kind==="find"&&h.ref.kind==="fieldNote")'), 'the slime mould shows on its log in summer');
  await E('["millipede","carrionBeetle"].forEach(id=>RANGER.VR.collect.logFieldNote(RANGER.state(), id))');
  await E('RANGER.VR.collectui.openFind(RANGER.VR.collect.finds(RANGER.state(),"ghost").find(f=>f.ref.id==="slimeMould"))'); await sleep(60);
  await shot(p, 'find-fieldnote');
  await E('document.querySelector("#vr-p-find .vr-btn.big").click()'); await sleep(80);
  ok(await E('RANGER.state().gear.includes("soilProbe")'), 'the third field note earns the soil probe');
  ok(await E('[...document.querySelectorAll(".vr-toast")].some(t=>/soil probe/i.test(t.textContent))'), 'with a toast');
  await E(closeAll);
  // a rare find: the lynx kits need the night camera and enough hares; force the visit with a sure roll
  await E('RANGER.give("nightCam"); RANGER.state().model.reg[4].a.hare = 70; RANGER.time(3, 1); RANGER.place(7.82, "ghost")');
  await E('RANGER.state().rareVisits = {}; RANGER.VR.collect.visit(RANGER.state(), 7.82, "ghost", ()=>0); RANGER.draw()'); await sleep(60);
  hb = await hitOf(p, 'h.kind==="find"&&h.ref.kind==="rare"');
  ok(hb, 'a rare find that appeared is drawn and clickable');
  await shot(p, 'find-rare');
  if (hb) {
    await p.click(hb[0], hb[1]); await sleep(120);
    ok(await E('/Something unusual/.test(document.getElementById("vr-p-find").textContent)'), 'the rare card opens');
    await shot(p, 'rare-card');
    const pts = await E('RANGER.state().points');
    await E('document.querySelector("#vr-p-find .vr-btn.big").click()'); await sleep(80);
    ok(await E('!!RANGER.state().rares.lynxKits') && await E('RANGER.state().points') === pts + 10, 'Photograph logs the rare find, +10');
  }
  await E(closeAll);
  // a photo from a species card
  await E('RANGER.log(["caribou"]); RANGER.time(1, 3); RANGER.VR.ui.openSpeciesCard({id:"caribou",region:4})'); await sleep(80);
  ok(await E('!!document.querySelector("#vr-p-species .vr-photo button")'), 'a logged species card has a photo button');
  const p0 = await E('RANGER.state().points');
  await E('document.querySelector("#vr-p-species .vr-photo button").click()'); await sleep(60);
  const st = await E('RANGER.state().album.caribou && RANGER.state().album.caribou.stars');
  ok(st >= 2 && /digging for lichen/.test(await E('document.querySelector("#vr-p-species .vr-photosay").textContent')), 'a winter-day caribou photo shows behaviour: ' + st + ' stars');
  ok(await E('RANGER.state().points') === p0 + st, 'the first photo earns a point a star');
  await shot(p, 'photo');
  await E(closeAll);
  // station tabs
  await E('RANGER.VR.ui.openStation("museum")'); await sleep(80);
  const mus = await E('document.getElementById("vr-p-station").textContent');
  ok(/1 of 30 specimens/.test(mus) && /Cattail seed head/.test(mus), 'the museum shelf shows the cattail head, 1 of 30');
  await E('document.querySelector("#vr-p-station .vr-shelf .vr-jcell:not(.got)").click()'); await sleep(40);
  ok(/Not found yet\. Somewhere in the/.test(await E('document.querySelector("#vr-p-station .vr-jdet").textContent')), 'an empty shelf gives a clue');
  await shot(p, 'museum');
  await E(closeAll);
  await E('RANGER.VR.ui.openStation("album")'); await sleep(80);
  const alb = await E('document.getElementById("vr-p-station").textContent');
  ok(/Rare finds · 1 of 16/.test(alb) && /1 three-star photo so far/.test(alb) && /Woodland caribou/.test(alb), 'the album lists the caribou photo and 1 rare find');
  await shot(p, 'album');
  await E(closeAll);
  await E('RANGER.VR.ui.openJournal()'); await sleep(60);
  ok(/Field notes · 3 of 4/.test(await E('document.getElementById("vr-p-journal").textContent')), 'the journal shows 3 of 4 field notes');
  await E(closeAll);
  // the horse: faster on land, H gets off and on
  ok(await E('RANGER.state().gear.includes("horse")'), 'the horse comes with the prairie');
  await E('RANGER.time(1, 1); RANGER.place(17.2, "ghost")');
  const ride = await E('RANGER.world.footSpeed(RANGER.state())');
  await p.key('h', 'down'); await p.key('h', 'up'); await sleep(40);
  const walk = await E('RANGER.world.footSpeed(RANGER.state())');
  ok(ride > walk && await E('RANGER.state().riding === false'), 'H gets off the horse: ' + ride + ' → ' + walk);
  await p.key('h', 'down'); await p.key('h', 'up'); await sleep(40);
  ok(await E('RANGER.world.footSpeed(RANGER.state())') === ride, 'H again gets back on');
  await E('RANGER.draw()'); await shot(p, 'horse');
  // the floatplane: the lake docks become truck stops
  await E('RANGER.place(12.8, "ghost"); RANGER.VR.ui.openTruck()'); await sleep(80);
  const tr = await E('document.getElementById("vr-p-truck") ? document.getElementById("vr-p-truck").textContent : ""');
  ok(/Long Lake dock/.test(tr) && !/Headwaters dock/.test(tr) && /✈️/.test(tr), 'the truck panel lists the held plane dock, not the foothills one');
  await E(closeAll);
  // layouts
  for (const [w, hgt] of [[1366, 768], [1000, 700], [600, 800]]) {
    await p.resize(w, hgt); await E(closeAll);
    for (const tab of ['museum', 'album']) {
      await E('RANGER.VR.ui.openStation("' + tab + '")'); await sleep(80);
      ok(/^(ok|small)/.test(await fits(p, 'vr-p-station')) && !/^outside/.test(await fits(p, 'vr-p-station')), tab + ' fits at ' + w + ': ' + await fits(p, 'vr-p-station'));
      if (w === 600) await shot(p, tab + '-600');
      await E(closeAll);
    }
    await E('RANGER.VR.collectui.openFind(RANGER.VR.collect.finds(RANGER.state(),"ghost")[0])'); await sleep(60);
    ok(await fits(p, 'vr-p-find') === 'ok', 'the find card fits at ' + w + ': ' + await fits(p, 'vr-p-find'));
    await E(closeAll);
  }
  ok(p.logs.length === 0, 'no console errors (collect): ' + p.logs.join(' | '));
  await p.close();
}

(async () => {
  const only = process.argv.includes('--collect');
  if (!only) { await prairie(); await boreal(); await tasks(); }
  await collect();
  console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
