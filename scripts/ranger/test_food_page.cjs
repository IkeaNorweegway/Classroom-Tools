// Valley Ranger · food, energy and garden in headless Chrome: node scripts/ranger/test_food_page.cjs [--shots]
// Real keys and clicks for the flows; layout of the energy chip and the garden panel at 1366, 1000 and 600 px.
const path = require('path'), fs = require('fs');
const { open, sleep } = require('./cdp.cjs');
const ROOT = path.join(__dirname, '../..');
const PAGE = 'file://' + path.join(ROOT, 'public/materials/sci7-valley-ranger-game-v1.html');
const SHOTS = process.argv.includes('--shots');
const SDIR = path.join(__dirname, 'shots'); if (SHOTS) fs.mkdirSync(SDIR, { recursive: true });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const shot = async (p, n) => { if (!SHOTS) return; await p.eval('!RANGER.VR.ui.blocking() && RANGER.draw()'); await p.shot(path.join(SDIR, n + '.png')); };
const START = 'document.querySelector("#vr-p-title .vr-btn.big")?.click(); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); document.querySelector("#vr-radio button").click(); document.querySelector("#vr-tut .vr-btn.ghost").click()';
const btn = (sel, re) => `[...document.querySelectorAll(${JSON.stringify(sel)})].find(b=>${re}.test(b.textContent))`;

async function flows() {
  const p = await open(PAGE + '?debug=1&seed=5', { w: 1366, h: 768 });
  const E = e => p.eval(e);
  await E(START); await sleep(100);
  ok(await E('document.getElementById("vr-e-val").textContent') === '80', 'HUD shows energy 80');
  ok(await E('document.getElementById("vr-money").textContent') === '$20', 'HUD shows $20');
  // the garden is on the bank above the marsh, and Space opens it
  await E('RANGER.place(12.2)'); await E('RANGER.draw()');
  ok(await E('RANGER.G.interaction().kind') === 'garden', 'standing at the garden offers Tend');
  ok(await E('RANGER.place(12.5), RANGER.G.interaction() && RANGER.G.interaction().kind') !== 'garden', 'at the dock, Space is not the garden');
  await E('RANGER.place(12.2)');
  await p.key(' '); await sleep(120);
  ok(await E('RANGER.VR.ui.isOpen("garden")'), 'Space opens the garden');
  ok(await E('document.querySelectorAll("#vr-p-garden .vr-plot").length') === 3, 'a small bed: 3 spots');
  const t0 = await E('RANGER.state().clock.t'); await sleep(400);
  ok(await E('RANGER.state().clock.t') === t0, 'the clock stops in the garden');
  await E(btn('#vr-p-garden .vr-btn', '/Plant/') + '.click()'); await sleep(80);
  ok(await E('RANGER.food().garden.plots[0].kind') === 'straw' && await E('RANGER.food().seeds.strawSeed') === 1, 'Plant puts a strawberry seed in spot 1');
  await E(btn('#vr-p-garden .vr-btn', '/Plant a runner/') + '.click()'); await sleep(80);
  ok(await E('RANGER.food().garden.plots[1].from') === 'farm runner', 'a runner plant goes in spot 2');
  // the three jobs; the button keeps focus after the panel redraws, so it can be pressed again
  await E('RANGER.food().garden.water = 3; RANGER.food().garden.weeds = 2; RANGER.VR.ui.closeTop(); RANGER.VR.foodui.openGarden()'); await sleep(60);
  await E('document.querySelector("#vr-p-garden [data-job=water]").click()'); await sleep(60);
  await E('document.querySelector("#vr-p-garden [data-job=water]").click()'); await sleep(60);
  ok(await E('RANGER.food().garden.water') === 7, 'Water twice: 3 → 7');
  ok(await E('document.activeElement.dataset.job') === 'water', 'focus stays on Water after the panel redraws');
  await E(btn('#vr-p-garden .vr-btn', '/Add compost/') + '.click()'); await sleep(60);
  ok(await E('RANGER.food().garden.minerals') === 6, 'Add compost: minerals 4 → 6');
  await E(btn('#vr-p-garden .vr-btn', '/Pull weeds/') + '.click()'); await sleep(60);
  ok(await E('RANGER.food().garden.weeds') === 0, 'Pull weeds clears them');
  await E(btn('#vr-p-garden .vr-btn', '/compost bag/') + '.click()');
  ok(/isn't food for a plant/.test(await E('[...document.querySelectorAll("#vr-p-garden p")].filter(p=>!p.hidden).map(p=>p.textContent).join(" ")')), 'the compost bag note explains minerals vs food');
  await shot(p, 'f1-garden');
  await p.key('Escape'); await sleep(80);
  ok(!(await E('RANGER.VR.ui.isOpen("garden")')), 'Esc closes the garden');
  // two seasons pass: pay twice, berries ripen
  const keep = 'RANGER.VR.food.water(RANGER.food()); RANGER.VR.food.compost(RANGER.food()); RANGER.VR.food.weed(RANGER.food())';
  await E('RANGER.seasons(1); ' + keep + '; RANGER.seasons(1)'); await sleep(80);
  ok(await E('RANGER.food().money') === 60, 'two paydays: $20 → $60 (less nothing spent)');
  ok(await E('RANGER.food().garden.plots.some(p=>p.ripe>0)'), 'berries ripe by the end of summer');
  ok(await E('RANGER.food().garden.plots.some(p=>p.from==="runner")'), 'a runner rooted a clone in summer');
  await E('RANGER.place(12.2)'); await E('RANGER.draw()');
  const ph = await E('(()=>{const k=RANGER.G.view.k;const h=RANGER.G.hits.find(h=>h.kind==="plot"&&h.ref.i===0);return h&&[(h.x+h.w/2)*k,(h.y+h.h/2)*k,h.name]})()');
  ok(ph, 'spot 1 has a hover target');
  if (ph) { await p.move(ph[0], ph[1]); await sleep(100); ok(/Spot 1/.test(await E('document.getElementById("vr-pop").textContent')), 'hover on spot 1 shows its pop-up'); }
  await shot(p, 'f2-garden-summer');
  await p.move(5, 400);
  await p.key(' '); await sleep(100);
  await E(btn('#vr-p-garden .vr-btn', '/Pick/') + '.click()'); await sleep(80);
  ok(await E('RANGER.food().pack.berries') > 0, 'Pick puts strawberries in the pack');
  ok(await E('Object.keys(RANGER.food().pack).every(k=>k==="berries"||k==="basket")'), 'the pack holds only strawberries');
  await p.key('Escape'); await sleep(60);
  // eat with F
  await E('RANGER.energy(40)');
  await p.key('f'); await sleep(100);
  ok(await E('RANGER.VR.ui.isOpen("pack")'), 'F opens the pack');
  await E(btn('#vr-p-pack .vr-btn', '/^Eat$/') + '.click()'); await sleep(80);
  ok(await E('RANGER.food().energy') > 40, 'Eat raises energy');
  await shot(p, 'f3-pack');
  await p.key('Escape'); await sleep(60);
  // supplies at the station
  await E('RANGER.VR.ui.openStation("supplies")'); await sleep(80);
  const m0 = await E('RANGER.food().money'), b0 = await E('RANGER.food().pack.basket||0');
  await E(btn('#vr-p-station .vr-btn', '/Buy \\$6/') + '.click()'); await sleep(60);
  ok(await E('RANGER.food().money') === m0 - 6 && await E('RANGER.food().pack.basket') === b0 + 1, 'Supplies: a basket of strawberries costs $6');
  await shot(p, 'f4-supplies');
  await E('RANGER.food().money = 0; RANGER.VR.ui.closeTop(); RANGER.VR.ui.openStation("supplies")'); await sleep(60);
  ok(await E('[...document.querySelectorAll("#vr-p-station .vr-shop .vr-btn")].every(b=>b.disabled)'), 'Buy buttons are off with no money');
  await E('RANGER.VR.ui.closeTop()'); await sleep(60);
  // hunger: slower walking, one toast, chip changes; never stopped
  await E('RANGER.energy(100); RANGER.place(11.0)');
  await E('RANGER.G.keys.right=true; RANGER.tick(0.05,10); RANGER.G.keys.right=false');
  const full = await E('RANGER.state().x') - 11.0;
  await E('RANGER.energy(24.99); RANGER.place(11.0)');
  await E('RANGER.G.keys.right=true; RANGER.tick(0.05,10); RANGER.G.keys.right=false');
  const hungry = await E('RANGER.state().x') - 11.0;
  ok(hungry < full && hungry > 0.5 * full, 'hungry walks slower, but walks: ' + hungry.toFixed(3) + ' vs ' + full.toFixed(3));
  await E('RANGER.energy(25.01); RANGER.G.keys.right=true; RANGER.tick(0.05,10); RANGER.G.keys.right=false'); await sleep(60);
  ok(/hungry/.test(await E('document.getElementById("vr-toasts").textContent')), 'crossing into hungry shows a toast');
  ok(/hungry/.test(await E('document.getElementById("vr-b-energy").className')), 'the chip turns hungry');
  await E('RANGER.energy(0); RANGER.place(11.0); RANGER.G.keys.right=true; RANGER.tick(0.05,10); RANGER.G.keys.right=false');
  ok(await E('RANGER.state().x') > 11.0, 'with no energy the ranger still walks');
  // the HUD chip opens the pack by click
  await E('document.getElementById("vr-b-energy").click()'); await sleep(60);
  ok(await E('RANGER.VR.ui.isOpen("pack")'), 'clicking the energy chip opens the pack');
  ok(p.logs.length === 0, 'no console errors: ' + p.logs.join(' | '));
  await p.close();
}

// Saves from before the garden still load and get a pack.
async function oldSave() {
  const p = await open(PAGE + '?seed=3', { w: 1366, h: 768 });
  // Write a save with no food, marked with 123 points. The game saves itself as the page unloads, which would
  // put the food back, so writing is switched off until the reload.
  ok(await p.eval('(()=>{const k="sci7-valley-ranger-v1",s=JSON.parse(JSON.stringify(VR.game.state));delete s.food;s.points=123;localStorage.setItem(k,JSON.stringify(s));Storage.prototype.setItem=()=>{};return !("food" in JSON.parse(localStorage.getItem(k)))})()'), 'the old save has no food');
  await p.eval('window.BEFORE = 1; location.reload()');
  for (let i = 0; i < 100; i++) { await sleep(100); if (await p.eval('!window.BEFORE && document.readyState === "complete" && !!(window.VR && VR.game && VR.game.state)').catch(() => false)) break; }
  await sleep(200);
  ok(await p.eval('VR.game.state.points') === 123, 'the game loaded the old save, not a new game');
  // energy already ticks down once the game runs, so allow a little under 80
  ok(await p.eval('(()=>{const f=VR.game.state.food;return !!f && f.energy > 79 && f.energy <= 80 && f.money === 20 && f.seeds.strawSeed === 2})()'), 'an old save without food loads with a fresh pack');
  ok(await p.eval('document.getElementById("vr-e-val").textContent') === '80', 'and the HUD shows it');
  await p.eval('localStorage.clear()');
  await p.close();
}

async function layout() {
  for (const [w, h] of [[1366, 768], [1000, 700], [600, 800]]) {
    const p = await open(PAGE + '?debug=1&seed=2', { w, h });
    const E = e => p.eval(e);
    await E(START); await sleep(120);
    const boxes = await E('["vr-clock","vr-rh","vr-b-energy","vr-rank","vr-b-board","vr-b-map","vr-b-camp","vr-b-menu","vr-goal"].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return [id,r.left,r.top,r.right,r.bottom]})');
    const e = boxes.find(b => b[0] === 'vr-b-energy');
    boxes.filter(b => b !== e).forEach(B => ok(e[3] <= B[1] || e[1] >= B[3] || e[4] <= B[2] || e[2] >= B[4], w + ': energy chip clear of ' + B[0]));
    ok(e[1] >= 0 && e[3] <= w && e[4] - e[2] >= 44, w + ': energy chip inside the window, ≥ 44 px');
    await shot(p, 'f5-hud-' + w);
    await E('RANGER.place(12.2); RANGER.food().seeds={strawSeed:2,runner:1}; RANGER.VR.foodui.openGarden()'); await sleep(100);
    ok(await E('(()=>{const r=document.querySelector("#vr-p-garden").getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})()'), w + ': garden panel fits the window');
    ok(await E('document.documentElement.scrollHeight <= innerHeight'), w + ': no page scrolling with the garden open');
    const small = await E('[...document.querySelectorAll("#vr-p-garden button")].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<44).map(b=>b.textContent)');
    ok(small.length === 0, w + ': garden buttons ≥ 44 px (' + small.join(', ') + ')');
    await shot(p, 'f6-garden-' + w);
    await E('RANGER.VR.ui.closeTop(); RANGER.VR.ui.openStation("supplies")'); await sleep(80);
    ok(await E('(()=>{const r=document.querySelector("#vr-p-station").getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})()'), w + ': station with Supplies fits');
    ok(await E('(()=>{const t=document.querySelector(".vr-tabs");return t.scrollWidth<=t.clientWidth+1})()') || w <= 600, w + ': station tabs fit on one row');
    await shot(p, 'f7-supplies-' + w);
    await p.close();
  }
}

(async () => {
  await flows(); await oldSave(); await layout();
  console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
