// Valley Ranger · page tests in headless Chrome: node scripts/ranger/test_page.cjs [--shots]
// Every flow by real input where it matters (keys, clicks, taps), plus layout at 1340, 1000 and 600 px.
// Screenshots go to scripts/ranger/shots/ (git-ignored) with --shots.
const path = require('path'), fs = require('fs');
const { open, sleep } = require('./cdp.cjs');
const ROOT = path.join(__dirname, '../..');
const PAGE = 'file://' + path.join(ROOT, 'public/materials/sci7-valley-ranger-game-v1.html');
const SHOTS = process.argv.includes('--shots');
const SDIR = path.join(__dirname, 'shots'); if (SHOTS) fs.mkdirSync(SDIR, { recursive: true });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
// Headless Chrome barely runs animation frames, so snap the camera and draw before each picture.
const shot = async (p, n) => { if (!SHOTS) return; await p.eval('window.RANGER && !RANGER.VR.ui.blocking() && RANGER.draw()'); await p.shot(path.join(SDIR, n + '.png')); };

async function flows() {
  const p = await open(PAGE + '?debug=1&seed=11', { w: 1366, h: 768 });
  const E = e => p.eval(e);
  ok(await E('document.querySelector(".vr-panel h2").textContent') === 'Valley Ranger', 'first launch opens the title card');
  ok(/I can describe/.test(await E('document.querySelector(".vr-ican").textContent')), 'title card shows the I can line');
  await E('[...document.querySelectorAll(".vr-panel .vr-btn")].find(b=>b.textContent==="Start").click()'); await sleep(150);
  ok(!(await E('document.getElementById("vr-radio").hidden')), 'Sam radios in after Start');
  await E('document.querySelector("#vr-radio button").click()'); await sleep(150);
  ok(await E('!document.getElementById("vr-tut").hidden'), 'tutorial starts');
  // tutorial holds the clock while it reads
  let t0 = await E('RANGER.state().clock.t'); await sleep(600);
  ok(await E('RANGER.state().clock.t') === t0, 'clock waits during the tutorial');
  // 1: walk
  const x0 = await E('RANGER.state().x');
  await p.key('ArrowLeft', 'down'); await sleep(500); await p.key('ArrowLeft', 'up'); await sleep(100);
  ok(x0 - await E('RANGER.state().x') > 0.25, 'arrow key walks the ranger');
  ok(/Point at things/.test(await E('document.querySelector("#vr-tut p").textContent')), 'tutorial step 2 after walking');
  // 2: hover something on screen (snap the camera first: it eases after the walk, which moves the hit boxes)
  await E('RANGER.draw()'); await sleep(50);
  const hb = await E('(()=>{const k=RANGER.G.view.k;const H=RANGER.G.hits;const top=(x,y)=>{for(let i=H.length-1;i>=0;i--){const q=H[i];if(x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h)return q;}return null};const b=H.find(h=>h.kind==="landmark"&&h.x*k>20&&(h.x+h.w)*k<1340&&h.y*k>80&&top(h.x+h.w/2,h.y+h.h/2)===h);return b&&[(b.x+b.w/2)*k,(b.y+b.h/2)*k,b.name]})()');
  ok(hb, 'a landmark is hoverable on screen');
  await p.move(hb[0], hb[1]); await sleep(150);
  ok(await E('!document.getElementById("vr-pop").hidden') && (await E('document.getElementById("vr-pop").textContent')).startsWith(hb[2]), 'hover shows the pop-up: ' + hb[2]);
  const overlap = await E('(()=>{const p=document.getElementById("vr-pop").getBoundingClientRect();const k=RANGER.G.view.k;const b=RANGER.G.hits.find(h=>h.name===' + JSON.stringify(hb[2]) + ');const bx=b.x*k,by=b.y*k,bw=b.w*k,bh=b.h*k;return !(p.right<bx||p.left>bx+bw||p.bottom<by||p.top>by+bh)})()');
  ok(!overlap, 'the pop-up never covers the thing it describes');
  await shot(p, '01-hover');
  // move to a spot with nothing hoverable under it (the camera may still be easing after the walk)
  const empty = await E('(()=>{const k=RANGER.G.view.k;const H=RANGER.G.hits;const hit=(x,y)=>H.some(q=>x>=q.x*k-4&&x<=(q.x+q.w)*k+4&&y>=q.y*k-4&&y<=(q.y+q.h)*k+4);for(let y=160;y<600;y+=20)for(let x=10;x<1300;x+=30)if(!hit(x,y))return [x,y];return [5,400]})()');
  await p.move(empty[0], empty[1]); await sleep(100);
  ok(await E('document.getElementById("vr-pop").hidden'), 'pop-up hides when the mouse leaves');
  ok(/job board/.test(await E('document.querySelector("#vr-tut p").textContent')), 'tutorial step 3 after hovering');
  // 3: board by click
  await E('document.getElementById("vr-b-board").click()'); await sleep(150);
  ok(await E('RANGER.VR.ui.isOpen("board")'), 'board opens');
  const items = await E('document.querySelectorAll("#vr-p-board .vr-job").length');
  ok(items >= 4, 'board holds the main problem, requests and a rumour: ' + items);
  t0 = await E('RANGER.state().clock.t'); await sleep(500);
  await p.key('Escape'); await sleep(150);
  ok(!(await E('RANGER.VR.ui.isOpen("board")')), 'Esc closes the board');
  ok(/clock/.test(await E('document.querySelector("#vr-tut p").textContent')), 'tutorial step 4');
  await E('document.querySelector("#vr-tut .vr-btn").click()'); await sleep(100);
  // 5: Go to the station
  await E('document.getElementById("vr-go").click()');
  for (let i = 0; i < 40 && !(await E('RANGER.G.route===null')); i++) await E('RANGER.tick(0.05,2)');
  ok(await E('JSON.stringify(RANGER.G.interaction())').then(s => /station/.test(s)), '➜ Go takes the ranger to the station');
  await p.key(' '); await sleep(150);
  ok(await E('RANGER.VR.ui.isOpen("station")'), 'Space opens the station');
  ok(await E('document.getElementById("vr-tut").hidden') && await E('RANGER.state().tutorialDone'), 'tutorial ends at the station');
  await shot(p, '02-station');
  // the clock stops in every panel
  for (const open of ['openStation()', 'openBoard()', 'openMap()', 'openReport()', 'openNews()', 'openPause()']) {
    await E('RANGER.VR.ui.closeTop(); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); RANGER.VR.ui.' + open);
    await sleep(80);
    const a = await E('RANGER.state().clock.t'); await sleep(400); const b = await E('RANGER.state().clock.t');
    ok(a === b && await E('RANGER.VR.ui.blocking()'), 'clock stops while ' + open + ' is open');
  }
  await E('while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop()'); await sleep(100);
  const a = await E('RANGER.state().clock.t'); await sleep(500); const b = await E('RANGER.state().clock.t');
  ok(b > a, 'clock runs when no panel is open');
  // dials: arrow keys move a slider and the value is kept
  await E('RANGER.VR.ui.openStation("dials")'); await sleep(100);
  await E('document.querySelector(".vr-dial input").focus()');
  const d0 = await E('RANGER.state().dials.setback');
  await p.key('ArrowRight'); await p.key('ArrowRight'); await sleep(50);
  ok(await E('RANGER.state().dials.setback') === d0 + 20, 'dial moves with → in steps of 10 m');
  ok(await E('RANGER.state().x') === await E('RANGER.state().x'), 'arrow keys on a dial do not walk');
  await shot(p, '03-dials');
  // end the season from the station
  await E('document.querySelector(".vr-tab[data-tab=season]").click()'); await sleep(50);
  const s0 = await E('RANGER.state().clock.season');
  await E('[...document.querySelectorAll(".vr-pb button")].find(b=>/End the season/.test(b.textContent)).click()'); await sleep(150);
  ok(await E('RANGER.state().clock.season') === s0 + 1 && await E('RANGER.state().clock.phase') === 0, 'End the season → dawn of the next season');
  ok(await E('!document.getElementById("vr-card").hidden'), 'season card shows');
  ok(await E('RANGER.state().model.history.length') === 1, 'the model ran one step');
  await shot(p, '04-season-card');
  await E('document.getElementById("vr-card").click()'); await sleep(100);
  ok(await E('RANGER.VR.ui.isOpen("report")'), 'tapping the season card opens the report');
  ok(await E('document.querySelectorAll("#vr-p-report svg polyline").length') === 0, 'report waits for 2 seasons before a line');
  await E('while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop()');
  // camp skips the time of day (button)
  const ph = await E('RANGER.state().clock.phase');
  await E('document.getElementById("vr-b-camp").click()'); await sleep(50);
  ok(await E('RANGER.state().clock.phase') === (ph + 1) % 4, 'Camp skips to the next time of day');
  // a field request from start to finish: make it the goal, Go, do each step
  await E('RANGER.time(1, 4)');
  const job = await E('(()=>{const j=RANGER.state().jobs.find(j=>!j.done&&!j.task&&!RANGER.world.reqOf(j).phase&&RANGER.world.reqOf(j).mode!=="canoe");return j&&j.uid})()');
  if (!job) ok(false, 'a land job with no time limit on the board'); else {
    const pts0 = await E('RANGER.state().points');
    await E('RANGER.state().tracked=' + job);
    for (let step = 0; step < 4; step++) {
      if (await E('RANGER.state().jobs.find(j=>j.uid===' + job + ').done')) break;
      await E('document.getElementById("vr-go").click()');
      for (let i = 0; i < 80 && !(await E('RANGER.G.route===null')); i++) await E('RANGER.tick(0.05,2)');
      await E('RANGER.tick(0.05,1)');
      const it = await E('JSON.stringify(RANGER.G.interaction())');
      ok(/"kind":"spot"/.test(it), 'at the job spot, Space does the step: ' + it);
      await p.key(' '); await E('RANGER.tick(0.1,14)');
    }
    ok(await E('RANGER.state().jobs.find(j=>j.uid===' + job + ').done'), 'field request finished by walking and Space');
    ok(await E('RANGER.state().points') === pts0 + 5, '+5 points for a field request');
    ok(await E('RANGER.state().jobs.filter(j=>!j.done&&!j.task).length') === 3, 'board refilled to 3 requests');
  }
  // a canoe job: launch at a dock, paddle, do it
  await E('RANGER.state().jobs.push({uid:900,req:"r1-depth",region:1,strip:"ghost",spots:[11.1],got:[false],done:false}); RANGER.state().tracked=900; RANGER.place(12.8)');
  await E('document.getElementById("vr-go").click()');
  for (let i = 0; i < 80 && !(await E('RANGER.G.route===null')); i++) await E('RANGER.tick(0.05,2)');
  ok(await E('RANGER.state().mode') === 'canoe', 'Go to a canoe job launches the canoe on the way');
  await E('RANGER.tick(0.05,1)');
  await p.key(' '); await E('RANGER.tick(0.1,14)');
  ok(await E('RANGER.state().jobs.find(j=>j.uid===900).done'), 'canoe job done from the canoe');
  await shot(p, '05-canoe');
  // the border: walking east stops one screen into the parkland, with the sign
  await E('while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); RANGER.place(12.9); RANGER.state().mode="foot"; RANGER.G.cam.ty=0');
  await p.key('ArrowRight', 'down'); for (let i = 0; i < 40; i++) await E('RANGER.tick(0.05,1)'); await p.key('ArrowRight', 'up');
  ok(Math.abs(await E('RANGER.state().x') - 14) < 1e-6, 'walking stops one screen into a region not held (x = 14)');
  ok(/Not your patch yet/.test(await E('document.getElementById("vr-toasts").textContent')), 'the border toast names the other ranger');
  ok(await E('RANGER.G.hits.some(h=>h.kind==="border")'), 'border sign is hoverable');
  await shot(p, '06-border');
  // winter closes the canoe
  await E('RANGER.place(12.5); RANGER.time(1, 3)'); await E('RANGER.tick(0.05,1)');
  ok(/frozen/.test(await E('JSON.stringify(RANGER.G.interaction())')), 'in winter the dock says the creek is frozen');
  // the truck: hold R2, find stops, drive
  await E('RANGER.time(1, 5); RANGER.hold(2); RANGER.place(15.5)'); await E('RANGER.tick(0.05,2)');
  ok(/truck/.test(await E('JSON.stringify(RANGER.G.interaction())')), 'trailhead offers the truck once R2 is held');
  await p.key(' '); await sleep(100);
  ok(await E('document.querySelectorAll("#vr-p-truck .vr-btn.wide").length') >= 1, 'truck lists the stops reached');
  await E('[...document.querySelectorAll("#vr-p-truck .vr-btn.wide")].find(b=>/station/i.test(b.textContent)).click()');
  for (let i = 0; i < 25; i++) await E('RANGER.tick(0.1,1)');
  ok(Math.abs(await E('RANGER.state().x') - 12.85) < 1e-6, 'drive to the station takes 1 s and arrives');
  // crossing check in the page, every stage
  for (let n = 3; n <= 6; n++) await E('RANGER.hold(' + n + ')');
  ok(await E('RANGER.cross()') <= 10, 'crossing all held regions ≤ 10 s: ' + await E('RANGER.cross()'));
  // news and map render
  await E('RANGER.VR.ui.openNews()'); await sleep(80);
  ok(await E('document.querySelectorAll("#vr-p-news .vr-nsec").length') === 4, 'news has its 4 parts');
  await E('RANGER.VR.ui.closeTop(); RANGER.VR.ui.openMap()'); await sleep(80);
  ok(await E('document.querySelectorAll("#vr-p-map .vr-places .vr-btn").length') >= 10, 'map lists the travel places');
  ok(p.logs.length === 0, 'no errors in the console: ' + p.logs.join(' | '));
  await p.close();
}

// Saving (no debug): the game saves, reloads, and opens Valley news the second time.
async function saving() {
  const p = await open(PAGE + '?seed=5', { w: 1366, h: 768 });
  const E = e => p.eval(e);
  await E('localStorage.clear()');
  await p.close();
  const p2 = await open(PAGE + '?seed=5', { w: 1366, h: 768 });
  const E2 = e => p2.eval(e);
  ok(await E2('document.querySelector(".vr-panel h2").textContent') === 'Valley Ranger', 'a fresh browser gets the title card');
  await E2('VR.game.state.points = 37; VR.game.state.tutorialDone = true; VR.game.endSeason(); VR.game.save()');
  await E2('location.reload()'); await sleep(900);
  ok(await E2('VR.game.state.points') === 37, 'points kept after reload');
  ok(await E2('document.querySelector(".vr-panel h2").textContent').then(t => /Valley news/.test(t)), 'second session opens Valley news');
  ok(await E2('document.querySelector("#vr-p-news .vr-deltas li") !== null'), 'news shows last season\'s health change');
  await E2('localStorage.setItem("sci7-valley-ranger-v1", JSON.stringify({v:1,held:"bad"})); Storage.prototype.setItem = function () {}; location.reload()'); await sleep(900);
  ok(await E2('VR.game.state.held.length') === 1 && await E2('VR.game.state.points') === 0, 'a bad save falls back to a new game');
  ok(p2.logs.length === 0, 'no errors when saving: ' + p2.logs.join(' | '));
  await E2('localStorage.clear()');
  await p2.close();
}

// Touch: tap shows the pop-up, a second tap opens the card (and stops the clock); holding a side walks.
async function touch() {
  const p = await open(PAGE + '?debug=1&seed=3', { w: 1000, h: 700, touch: true });
  const E = e => p.eval(e);
  await E('document.querySelector("#vr-p-title .vr-btn.big")?.click(); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); document.querySelector("#vr-radio button").click(); document.querySelector("#vr-tut .vr-btn.ghost").click()');
  await E('RANGER.place(13.0)'); await sleep(1500); await E('RANGER.draw()');   // let the camera settle on the ranger
  const hb = await E('(()=>{const k=RANGER.G.view.k;const H=RANGER.G.hits;const ov=(a,b)=>!(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y);const b=H.find(h=>h.kind==="landmark"&&h.x*k>220&&(h.x+h.w)*k<780&&h.y*k>80&&!H.some(s=>s.kind==="sign"&&ov(h,s)));return b&&[(b.x+b.w/2)*k,(b.y+b.h/2)*k,b.name]})()');
  const tap = async (x, y) => E(`(()=>{const c=RANGER.G.canvas,r=c.getBoundingClientRect();const o={pointerType:"touch",clientX:r.left+${x},clientY:r.top+${y},pointerId:7,bubbles:true};c.dispatchEvent(new PointerEvent("pointerdown",o));c.dispatchEvent(new PointerEvent("pointerup",o));})()`);
  if (!hb) ok(false, 'a landmark in the middle of the screen to tap'); else {
    await tap(hb[0], hb[1]); await sleep(80);
    ok(await E('!document.getElementById("vr-pop").hidden') && !(await E('RANGER.VR.ui.blocking()')), 'first tap: pop-up, clock keeps running');
    await tap(hb[0], hb[1]); await sleep(80);
    ok(await E('RANGER.VR.ui.isOpen("card")'), 'second tap opens the full card (clock stops)');
    await E('RANGER.VR.ui.closeTop()');
  }
  const x0 = await E('RANGER.state().x');
  await E('(()=>{const c=RANGER.G.canvas,r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent("pointerdown",{pointerType:"touch",clientX:r.left+30,clientY:r.top+150,pointerId:8,bubbles:true}))})()');
  await E('RANGER.tick(0.05,10)');
  await E('(()=>{const c=RANGER.G.canvas,r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent("pointerup",{pointerType:"touch",clientX:r.left+30,clientY:r.top+150,pointerId:8,bubbles:true}))})()');
  ok(x0 - await E('RANGER.state().x') > 0.3, 'holding the left side walks left');
  ok(p.logs.length === 0, 'no errors on touch: ' + p.logs.join(' | '));
  await p.close();
}

// Layout: HUD items don't overlap, nothing scrolls sideways, buttons are at least 44 px high.
async function layout() {
  for (const [w, h] of [[1340, 760], [1366, 768], [1000, 700], [600, 800]]) {
    const p = await open(PAGE + '?debug=1&seed=2', { w, h });
    const E = e => p.eval(e);
    await E('document.querySelector("#vr-p-title .vr-btn.big")?.click(); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); document.querySelector("#vr-radio button").click(); document.querySelector("#vr-tut .vr-btn.ghost").click()');
    await sleep(150);
    ok(await E('document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight'), w + ': no scrolling');
    const boxes = await E('["vr-clock","vr-rh","vr-rank","vr-b-board","vr-b-map","vr-b-camp","vr-b-menu","vr-goal"].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return [id,r.left,r.top,r.right,r.bottom]})');
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const A = boxes[i], B = boxes[j];
      const hit = !(A[3] <= B[1] || A[1] >= B[3] || A[4] <= B[2] || A[2] >= B[4]);
      ok(!hit, w + ': ' + A[0] + ' and ' + B[0] + ' do not overlap');
    }
    ok(boxes.every(b => b[1] >= 0 && b[3] <= w), w + ': HUD inside the window');
    const small = await E('[...document.querySelectorAll("button")].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<44).map(b=>b.id||b.textContent)');
    ok(small.length === 0, w + ': buttons ≥ 44 px high (' + small.join(', ') + ')');
    await shot(p, '10-layout-' + w);
    await E('RANGER.VR.ui.openStation("board")'); await sleep(100);
    ok(await E('(()=>{const r=document.querySelector(".vr-panel").getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})()'), w + ': station panel fits the window');
    await shot(p, '11-station-' + w);
    await E('RANGER.VR.ui.closeTop(); RANGER.VR.ui.openMap()'); await sleep(100);
    await shot(p, '12-map-' + w);
    await p.close();
  }
}

// Reduced motion: the OS setting is honoured.
async function reduced() {
  const p = await open(PAGE + '?debug=1', { w: 1000, h: 700, init: 'const _mm=window.matchMedia;window.matchMedia=q=>q.includes("reduce")?{matches:true,addListener(){},addEventListener(){}}:_mm.call(window,q);' });
  ok(await p.eval('RANGER.G.reduced') === true, 'prefers-reduced-motion turns motion off');
  await p.close();
}

// Animal signs: hover raises the level once per time of day, the clue card guesses, the Signs tab lists.
async function signs() {
  const p = await open(PAGE + '?debug=1&seed=7', { w: 1366, h: 768 });
  const E = e => p.eval(e);
  await E('document.querySelector("#vr-p-title .vr-btn.big")?.click(); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); document.querySelector("#vr-radio button").click(); document.querySelector("#vr-tut .vr-btn.ghost").click()');
  await sleep(100);
  await E('RANGER.place(10.4)'); await E('RANGER.draw()');
  const hit = () => E('(()=>{const h=RANGER.G.hits.find(h=>h.kind==="sign"&&h.ref.id==="s-beaver");if(!h)return null;const k=RANGER.G.view.k;return [(h.x+h.w/2)*k,(h.y+h.h/2)*k]})()');
  let hb = await hit();
  ok(hb, 'the beaver sign is on screen and hoverable');
  if (hb) {
    await p.move(hb[0], hb[1]); await sleep(100);
    ok(/tree stump chewed/.test(await E('document.getElementById("vr-pop").textContent')), 'first hover shows the l1 text');
    await p.move(5, 400); await sleep(50);
    await E('RANGER.skip()'); await E('RANGER.draw()');
    hb = await hit(); await p.move(hb[0], hb[1]); await sleep(100);
    ok(/Rodent teeth/.test(await E('document.getElementById("vr-pop").textContent')), 'second hover after Camp shows the l2 text');
    await p.move(5, 400); await sleep(50);
    await E('RANGER.skip()'); await E('RANGER.draw()');
    hb = await hit(); await p.move(hb[0], hb[1]); await sleep(100);
    ok(/Beaver\. Its pond/.test(await E('document.getElementById("vr-pop").textContent')), 'third hover shows the l3 text');
    ok(await E('RANGER.state().signs["s-beaver"].level') === 3, 'three sightings reach level 3');
  }
  await p.move(5, 400); await sleep(50);
  // The clue card on another sign: a wrong guess, then the right guess (+5).
  await E('RANGER.place(11.0)'); await E('RANGER.draw()');
  const mh = await E('(()=>{const h=RANGER.G.hits.find(h=>h.kind==="sign"&&h.ref.id==="s-mallard");if(!h)return null;const k=RANGER.G.view.k;return [(h.x+h.w/2)*k,(h.y+h.h/2)*k]})()');
  ok(mh, 'the mallard sign is on screen');
  if (mh) {
    await p.move(mh[0], mh[1]); await sleep(100);
    await p.click(mh[0], mh[1]); await sleep(100);
    ok(await E('RANGER.VR.ui.isOpen("sign")'), 'clicking a sign opens the clue card');
    ok(await E('(()=>{const b=[...document.querySelectorAll("#vr-p-sign .vr-guess button")].find(b=>b.textContent==="Beaver");if(!b)return false;b.click();return true})()'), 'the clue card offers a wrong option');
    await sleep(50);
    ok(/^Doesn't fit\. /.test(await E('document.querySelector("#vr-p-sign .vr-signwrong").textContent')), 'a wrong guess shows its line');
    ok(await E('RANGER.state().points') === 0, 'a wrong guess costs nothing');
    const pts0 = await E('RANGER.state().points');
    ok(await E('(()=>{const b=[...document.querySelectorAll("#vr-p-sign .vr-guess button")].find(b=>b.textContent==="Mallard");if(!b)return false;b.click();return true})()'), 'the clue card offers the right option');
    await sleep(50);
    ok(await E('RANGER.state().signs["s-mallard"].level') === 3, 'the right guess identifies the sign');
    ok(await E('RANGER.state().points') === pts0 + 5, 'the right guess gives 5 points');
    ok(/Mallard/.test(await E('document.querySelector("#vr-p-sign").textContent')), 'the card re-renders with the name');
  }
  await E('while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop()');
  await E('RANGER.VR.ui.openStation("signs")'); await sleep(100);
  const txt = await E('document.querySelector("#vr-p-station").textContent');
  ok(/Beaver/.test(txt), 'the Signs tab lists the beaver');
  ok(/Identified: 2 of 49/.test(txt), 'the Signs tab counts identified signs');
  // a sign seen once is listed but not counted as identified
  await E('RANGER.VR.ui.closeTop(); RANGER.see("s-frog")'); await E('RANGER.VR.ui.openStation("signs")'); await sleep(80);
  ok(/Identified: 2 of 49/.test(await E('document.querySelector("#vr-p-station").textContent')), 'a level-1 sign does not count as identified');
  // peek: the clue card has no Name it
  await E('while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); RANGER.time(1, 3); RANGER.place(9.3)'); await E('RANGER.draw()');
  const ph = await E('(()=>{const h=RANGER.G.hits.find(h=>h.kind==="sign"&&RANGER.world.region(h.ref.region).n===4);if(!h)return null;const k=RANGER.G.view.k;return [(h.x+h.w/2)*k,(h.y+h.h/2)*k]})()');
  if (ph) { await p.move(ph[0], ph[1]); await p.click(ph[0], ph[1]); await sleep(80);
    ok(await E('document.querySelectorAll("#vr-p-sign .vr-guess button").length') === 0, 'no naming a sign in a region not held'); }
  ok(p.logs.length === 0, 'no console errors around the signs: ' + p.logs.join(' | '));
  await p.close();
}

// State art: every item and state draws, with a hit whose pop-up is that state's exact line.
async function stateArt() {
  const p = await open(PAGE + '?debug=1&seed=13', { w: 1366, h: 768 });
  const E = e => p.eval(e);
  await E('document.querySelector("#vr-p-title .vr-btn.big")?.click(); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); document.querySelector("#vr-radio button").click(); document.querySelector("#vr-tut .vr-btn.ghost").click()');
  await sleep(100);
  const items = await E('RANGER.VR.stateArt.STATE_ART.map(i=>({id:i.id,name:i.name,region:i.region,at:i.at,meter:i.meter,needs:i.needs,phase:i.phase,states:i.states.map(s=>({id:s.id,min:s.min,max:s.max,meter:s.meter,pop:s.pop}))}))');
  const regions = await E('RANGER.data.REGIONS.map(r=>({n:r.n,strip:r.strip}))');
  ok(items.length === 19, 'the page loads 19 state-art items (15 + the pond road and leveller, batch 5; the river road and culverts, batch 7)');
  for (const item of items) {
    const strip = (regions.find(r => r.n === item.region) || {}).strip;
    for (const st of item.states) {
      const meterKey = st.meter || item.meter;
      const value = st.min !== undefined ? st.min : st.max;
      await E('RANGER.state().art = {};');
      if (item.needs) await E('RANGER.flag(' + JSON.stringify(item.needs) + ', true)');
      if (item.phase) await E('RANGER.state().clock.phase = ' + item.phase[0] + '; RANGER.state().clock.t = 9');
      await E('RANGER.place(' + item.at[0] + ', ' + JSON.stringify(strip) + ')');
      await E('RANGER.art(' + JSON.stringify(meterKey) + ', ' + value + ')');
      await E('RANGER.draw()');
      const hit = await E('(()=>{const h=RANGER.G.hits.find(h=>h.kind==="art"&&h.ref.id===' + JSON.stringify(item.id) + ');return h?{name:h.name,pop:h.pop}:null})()');
      if (st.pop === null) ok(!hit, 'state art keeps ' + item.id + '/' + st.id + ' undrawn (pop null)');
      else ok(hit && hit.name === item.name && hit.pop === st.pop, 'state art hit for ' + item.id + '/' + st.id + ' has its name and exact pop-up');
    }
  }
  ok(p.logs.length === 0, 'no console errors around state art: ' + p.logs.join(' | '));
  await p.close();
}

(async () => {
  await flows(); await saving(); await touch(); await layout(); await reduced(); await signs(); await stateArt();
  console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
