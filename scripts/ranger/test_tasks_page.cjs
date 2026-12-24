// Valley Ranger · R1–R2 regional tasks in the page: the survey flags and tag card, the sort round by keys,
// camera traps through a night, the clips, the food-web board by clicks and by drag, the gear they earn,
// and layout at 1366, 1000 and 600 px.
//   node scripts/ranger/test_tasks_page.cjs [--shots]   (screenshots to scripts/ranger/shots/tasks-*.png)
const path = require('path'), fs = require('fs');
const { open, sleep } = require('./cdp.cjs');
const ROOT = path.join(__dirname, '../..');
const PAGE = 'file://' + path.join(ROOT, 'public/materials/sci7-valley-ranger-game-v1.html');
const SHOTS = process.argv.includes('--shots');
const SDIR = path.join(__dirname, 'shots'); if (SHOTS) fs.mkdirSync(SDIR, { recursive: true });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const shot = async (p, n) => { if (!SHOTS) return; await p.eval('!RANGER.VR.ui.blocking() && RANGER.draw()'); await p.shot(path.join(SDIR, 'tasks-' + n + '.png')); };

async function ready(url, o) {
  const p = await open(url, Object.assign({ w: 1366, h: 768, settle: 600 }, o || {}));
  for (let i = 0; i < 40; i++) { if (await p.eval('typeof RANGER === "object"')) break; await sleep(100); }
  await p.eval('document.querySelector("#vr-p-title .vr-btn.big")?.click(); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); const r=document.querySelector("#vr-radio button"); if(r) r.click(); const t=document.querySelector("#vr-tut .vr-btn.ghost"); if(t) t.click();');
  await sleep(100);
  return p;
}
const closeRadio = '(()=>{const r=document.querySelector("#vr-radio:not([hidden]) button"); if(r) r.click();})()';
// Walk to x and press Space there.
async function walkTo(p, x) {
  await p.eval('RANGER.G.travel(' + x + ')');
  for (let i = 0; i < 200 && !(await p.eval('RANGER.G.route===null')); i++) await p.eval('RANGER.tick(0.05,2)');
  await p.eval('RANGER.tick(0.05,1)');
}
const fits = (sel, W, H) => '(()=>{const e=document.querySelector("' + sel + '");if(!e)return false;const r=e.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=' + W + '&&r.bottom<=' + H + '})()';

async function survey() {
  const p = await ready(PAGE + '?debug=1&seed=31');
  const E = e => p.eval(e);
  // the board shows the survey under Regional tasks, and the field requests still number 3
  await E('RANGER.VR.ui.openBoard()'); await sleep(80);
  ok(await E('/Regional tasks/.test(document.querySelector("#vr-p-board").textContent) && /tag 18 things/.test(document.querySelector("#vr-p-board").textContent)'), 'the board lists the wetland survey as a regional task');
  ok(await E('/Field requests \\(3\\)/.test(document.querySelector("#vr-p-board").textContent)'), 'still 3 field requests beside it');
  ok(await E('document.getElementById("vr-board-n").textContent') === '5', 'the HUD badge counts the task too: 5');
  // Make goal, then Go: the ranger walks to the nearest flag
  await E('[...document.querySelectorAll("#vr-p-board .vr-job")].find(j=>/tag 18/.test(j.textContent)).querySelector(".vr-btn.ghost").click()'); await sleep(50);
  ok(await E('RANGER.state().jobs.find(j=>j.req==="task-tags").uid===RANGER.state().tracked'), 'Make goal tracks the survey');
  await E('document.querySelector("#vr-p-board .vr-job.tracked .vr-btn:not(.ghost)").click()'); await sleep(50);
  for (let i = 0; i < 200 && !(await E('RANGER.G.route===null')); i++) await E('RANGER.tick(0.05,2)');
  await E('RANGER.tick(0.05,1)');
  const it = await E('JSON.stringify(RANGER.G.interaction())');
  ok(/"kind":"spot"/.test(it) && /"label":"Tag"/.test(it), 'Go walks to a flag, where Space says Tag: ' + it.slice(0, 80));
  await E('RANGER.draw()');
  await shot(p, 'flags');
  // hover a flag
  const hb = await E('(()=>{const k=RANGER.G.view.k;const h=RANGER.G.hits.find(h=>h.kind==="spot"&&h.ref.req==="task-tags"&&h.x*k>20&&(h.x+h.w)*k<1340);return h?[(h.x+h.w/2)*k,(h.y+h.h/2)*k]:null})()');
  ok(hb, 'a survey flag is on screen and hoverable');
  if (hb) { await p.move(hb[0], hb[1]); await sleep(120); ok(/^Survey flag: .+Biotic or abiotic\?/.test(await E('document.getElementById("vr-pop").textContent.replace(/^.*?Survey/,"Survey")')), 'the flag pop-up names the thing and asks'); await p.move(5, 400); }
  // Space opens the tag card with the worked example; the clock stops
  const pts0 = await E('RANGER.state().points');
  await p.key(' '); await sleep(100);
  ok(await E('!!document.getElementById("vr-p-tag")'), 'Space at a flag opens the tag card');
  ok(await E('/Example/.test(document.querySelector("#vr-p-tag").textContent) && /aspen/i.test(document.querySelector("#vr-p-tag").textContent)'), 'the first card shows the worked example');
  ok(await E('RANGER.G.paused()'), 'the clock stops on the tag card');
  await shot(p, 'tag-card');
  ok(await E(fits('#vr-p-tag', 1366, 768)), 'the tag card fits at 1366');
  // wrong, then right: no first-try point
  const isBio = await E('(()=>{const j=RANGER.state().jobs.find(j=>j.req==="task-tags");const n=document.querySelector("#vr-p-tag h3").textContent;return RANGER.VR.tasks.TAGS.find(t=>t.name===n).b})()');
  await E('document.querySelector("#vr-p-tag ' + (isBio ? '.vr-abio' : '.vr-bio') + '").click()'); await sleep(50);
  ok(await E('/^Not quite\\./.test(document.querySelector("#vr-p-tag .vr-signwrong").textContent)'), 'a wrong tag gets one line of why');
  await E('document.querySelector("#vr-p-tag ' + (isBio ? '.vr-bio' : '.vr-abio') + '").click()'); await sleep(50);
  ok(await E('/^✓/.test(document.querySelector("#vr-p-tag .vr-whyok").textContent)'), 'then the right tag is confirmed with its why');
  ok(await E('RANGER.state().points') === pts0, 'no point for a second-try tag');
  ok(await E('RANGER.VR.tasks.r1Status(RANGER.state()).tagged') === 1, '1 of 18 tagged');
  // Next flag walks on, and the next card has no example
  await E('[...document.querySelectorAll("#vr-p-tag .vr-btn")].find(b=>/Next flag/.test(b.textContent)).click()'); await sleep(50);
  ok(await E('!RANGER.VR.ui.blocking() && RANGER.G.route!==null'), 'Next flag closes the card and walks to the next one');
  for (let i = 0; i < 200 && !(await E('RANGER.G.route===null')); i++) await E('RANGER.tick(0.05,2)');
  await E('RANGER.tick(0.05,1)');
  await p.key(' '); await sleep(80);
  ok(await E('!!document.getElementById("vr-p-tag") && !/Example/.test(document.querySelector("#vr-p-tag").textContent)'), 'the next card skips the example');
  const isBio2 = await E('RANGER.VR.tasks.TAGS.find(t=>t.name===document.querySelector("#vr-p-tag h3").textContent).b');
  await E('document.querySelector("#vr-p-tag ' + (isBio2 ? '.vr-bio' : '.vr-abio') + '").click()'); await sleep(50);
  ok(await E('RANGER.state().points') === pts0 + 1, 'a first-try tag is +1');
  await E('RANGER.VR.ui.closeTop()');
  // tag all but the last by the hook, then the last one by hand → the sort round
  const last = await E('(()=>{const T=RANGER.VR.tasks,s=RANGER.state(),j=s.jobs.find(j=>j.req==="task-tags");let li=-1;T.TAGS.forEach((g,i)=>{if(!s.tasks.tags[g.id]){li=i}});T.TAGS.forEach((g,i)=>{if(i!==li&&!s.tasks.tags[g.id]){T.tag(s,i,g.b);j.got[i]=true}});return li})()');
  await E('RANGER.place(RANGER.VR.tasks.TAGS[' + last + '].x)');
  await p.key(' '); await sleep(80);
  await E('document.querySelector("#vr-p-tag ' + (await E('RANGER.VR.tasks.TAGS[' + last + '].b') ? '.vr-bio' : '.vr-abio') + '").click()'); await sleep(50);
  ok(await E('RANGER.state().jobs.find(j=>j.req==="task-tags").done'), 'the 18th tag finishes the survey job');
  ok(await E('/sort round/i.test(document.querySelector("#vr-p-tag").textContent)'), 'the last card offers the sort round');
  await E('[...document.querySelectorAll("#vr-p-tag .vr-btn")].find(b=>/Later/.test(b.textContent)).click()'); await sleep(50);
  await E('RANGER.VR.ui.openBoard()'); await sleep(50);
  ok(await E('/the sort round/.test(document.querySelector("#vr-p-board").textContent)'), 'Later: the sort round waits on the board');
  ok(await E('document.getElementById("vr-board-n").textContent') === '5', 'the badge counts the sort round');
  await E('[...document.querySelectorAll("#vr-p-board .vr-btn")].find(b=>/Start/.test(b.textContent)).click()'); await sleep(80);
  ok(await E('!!document.getElementById("vr-p-sort")'), 'Start on the board opens the sort round');
  // a failing round: every card wrong, by keys
  await E('[...document.querySelectorAll("#vr-p-sort .vr-btn")].find(b=>/Start/.test(b.textContent)).click()'); await sleep(80);
  await shot(p, 'sort');
  ok(await E(fits('#vr-p-sort', 1366, 768)), 'the sort round fits at 1366');
  ok(await E('RANGER.G.paused()'), 'the clock stops in the sort round');
  const play = async (right) => {
    for (let n = 0; n < 20; n++) {
      for (let w = 0; w < 60 && await E('document.querySelector("#vr-p-sort .vr-bio") && document.querySelector("#vr-p-sort .vr-bio").disabled'); w++) await sleep(50);
      const b = await E('(()=>{const t=document.querySelector("#vr-p-sort .vr-sortcard");return t?RANGER.VR.tasks.SORT.find(c=>c.t===t.textContent).b:null})()');
      if (b === null) break;
      await p.key((b === right) ? 'ArrowLeft' : 'ArrowRight');
      await sleep(30);
    }
    for (let w = 0; w < 80 && !(await E('/of 20 right/.test(document.querySelector("#vr-p-sort").textContent)')); w++) await sleep(50);
  };
  await play(false);
  ok(await E('/0 of 20 right/.test(document.querySelector("#vr-p-sort").textContent)'), 'all wrong: 0 of 20');
  ok(await E('!RANGER.state().gear.includes("waterKit") && /Play again/.test(document.querySelector("#vr-p-sort").textContent)'), 'no water kit; Play again is offered');
  const pts1 = await E('RANGER.state().points');
  await E('[...document.querySelectorAll("#vr-p-sort .vr-btn")].find(b=>/Play again/.test(b.textContent)).click()'); await sleep(80);
  await play(true);
  ok(await E('/20 of 20 right/.test(document.querySelector("#vr-p-sort").textContent)'), 'all right by the arrow keys: 20 of 20');
  ok(await E('RANGER.state().gear.includes("waterKit")'), 'passing earns the water kit');
  ok(await E('RANGER.state().points') === pts1 + 10, 'passing is +10');
  ok(await E('RANGER.state().tasks.sort.runs.length') === 2, 'both rounds kept for the report');
  await E('RANGER.VR.ui.closeTop()'); await sleep(50);
  ok(await E('RANGER.state().clock.season===0 && RANGER.state().clock.phase===1'), 'the clock did not move during the survey panels');
  // a timed-out card counts as a miss and moves on
  await E('RANGER.VR.tasksui.openSort()'); await sleep(50);
  await E('[...document.querySelectorAll("#vr-p-sort .vr-btn")].find(b=>/Start/.test(b.textContent)).click()'); await sleep(50);
  const c0 = await E('document.querySelector("#vr-p-sort .vr-sortcard").textContent');
  await sleep(7000 + 2600);
  ok(await E('document.querySelector("#vr-p-sort .vr-sortcard").textContent') !== c0 && /Card 2 of 20/.test(await E('document.querySelector("#vr-p-sort").textContent')), 'a card left alone times out and the next one shows');
  await E('RANGER.VR.ui.closeTop()');
  ok(p.logs.length === 0, 'no console errors (survey): ' + p.logs.join(' | '));
  await p.close();
}

async function cameras() {
  const p = await ready(PAGE + '?debug=1&seed=32');
  const E = e => p.eval(e);
  await E('RANGER.hold(2); RANGER.time(1, 1)');
  ok(await E('!RANGER.state().jobs.some(j=>j.req==="task-camset")'), 'the hook alone does not add the cameras (they come with promotion or a load)');
  await E('RANGER.VR.tasks.sync(RANGER.state()); RANGER.VR.ui.refresh()');
  const set = await E('JSON.stringify(RANGER.state().jobs.find(j=>j.req==="task-camset").spots)');
  ok(JSON.parse(set).length === 4, 'set 4 cameras is on the board');
  // a field request at the same place as a flag: the tracked job wins Space
  await E('(()=>{const s=RANGER.state();const j={uid:777,req:"r1-ducks",region:1,strip:"ghost",spots:[10.95],got:[false],done:false};s.jobs.push(j);s.tracked=777;})()');
  await E('RANGER.place(10.95)');
  ok(await E('RANGER.G.interaction().job.uid') === 777, 'a tracked field request beats the survey flag at the same spot');
  await E('RANGER.state().tracked="main"');
  ok(await E('RANGER.G.interaction().job.req') === 'r1-ducks', 'untracked, the flag still gives way to the field request');
  await E('RANGER.state().jobs=RANGER.state().jobs.filter(j=>j.uid!==777)');
  // set each camera by walking and Space
  for (const x of JSON.parse(set)) {
    await walkTo(p, x);
    await p.key(' '); await E('RANGER.tick(0.1,14)');
    await E(closeRadio);
  }
  ok(await E('RANGER.VR.tasks.camsAllSet(RANGER.state())'), 'all 4 cameras set by walking and Space');
  ok(await E('RANGER.state().jobs.some(j=>j.req==="task-camcheck"&&!j.done)'), 'then: check the cameras');
  await E('RANGER.place(11.25); RANGER.draw()');
  await shot(p, 'camera-set');
  // too soon
  await walkTo(p, 11.15);
  ok(await E('RANGER.G.interaction().blocked') === await E('RANGER.VR.tasks.MSG.camWait'), 'checking before the night: told to camp until morning');
  // camp through the night
  for (let i = 0; i < 4 && await E('RANGER.G.interaction().blocked'); i++) { await E('document.getElementById("vr-b-camp").click()'); await sleep(30); await E(closeRadio); while (await E('RANGER.VR.ui.blocking()')) await E('RANGER.VR.ui.closeTop()'); }
  ok(await E('!RANGER.G.interaction().blocked'), 'after the night the clips are ready');
  const xs = await E('JSON.stringify(RANGER.state().jobs.find(j=>j.req==="task-camcheck"&&!j.done).spots)');
  let k = 0;
  for (const x of JSON.parse(xs)) {
    await walkTo(p, x);
    await p.key(' '); await E('RANGER.tick(0.1,14)'); await sleep(60);
    ok(await E('!!document.getElementById("vr-p-clips") && document.querySelectorAll("#vr-p-clips .vr-clip").length===2'), 'checking a camera shows its 2 clips (' + (++k) + ')');
    if (k === 1) { await shot(p, 'clips'); ok(await E(fits('#vr-p-clips', 1366, 768)), 'the clips panel fits at 1366'); }
    await E('[...document.querySelectorAll("#vr-p-clips .vr-btn")].find(b=>/Got it/.test(b.textContent)).click()'); await sleep(50);
  }
  ok(await E('RANGER.VR.tasks.webStatus(RANGER.state()).open'), 'all 4 checked: the food-web board is open');
  ok(await E('!document.getElementById("vr-radio").hidden && /food-web board/.test(document.getElementById("vr-radio").textContent)'), 'Ranger Okafor radios about the board');
  await E('document.querySelector("#vr-radio button").click()'); await sleep(120);
  ok(await E('!!document.getElementById("vr-p-web")'), 'Got it opens the food-web board');
  await web(p, 1366, 768, true);
  // the station gets a Food web tab
  await E('while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); RANGER.VR.ui.openStation("web")'); await sleep(80);
  ok(await E('!!document.querySelector(".vr-tab[data-tab=web]") && /Open the board/.test(document.querySelector("#vr-p-station").textContent)'), 'the station has a Food web tab');
  await E('RANGER.VR.ui.closeTop()');
  ok(p.logs.length === 0, 'no console errors (cameras): ' + p.logs.join(' | '));
  await p.close();
}

// The board: nodes in the board and apart, a backwards arrow, a plant as eater, all links by clicks and one by drag.
async function web(p, Wd, Hh, full) {
  const E = e => p.eval(e);
  ok(await E(fits('#vr-p-web', Wd, Hh)), 'the food-web board fits at ' + Wd + '×' + Hh);
  const lay = await E('(()=>{const b=document.querySelector(".vr-web").getBoundingClientRect();const n=[...document.querySelectorAll(".vr-wnode")].map(e=>e.getBoundingClientRect());' +
    'const inside=n.every(r=>r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1);let over=0;n.forEach((a,i)=>n.slice(i+1).forEach(c=>{if(a.left<c.right-2&&c.left<a.right-2&&a.top<c.bottom-2&&c.top<a.bottom-2)over++}));' +
    'const small=n.filter(r=>r.height<44).length;return {inside,over,small,count:n.length}})()');
  ok(lay.count === 17 && lay.inside, '17 nodes, all inside the board at ' + Wd);
  ok(lay.over === 0, 'no nodes overlap at ' + Wd + ': ' + lay.over);
  ok(lay.small === 0, 'every node is at least 44 px tall at ' + Wd);
  ok(await E('document.querySelectorAll(".vr-websvg line").length') >= 1, 'the worked example arrow is drawn');
  if (!full) return;
  const click = id => E('document.querySelector(\'.vr-wnode[data-id="' + id + '"]\').click()');
  await click('beaver'); await click('willow'); await sleep(30);
  ok(await E('document.querySelector("#vr-p-web .vr-signwrong").textContent.includes(RANGER.VR.tasks.MSG.backwards)'), 'a backwards arrow gets: energy goes from the food to the eater');
  await click('heron'); await click('cattail'); await sleep(30);
  ok(await E('document.querySelector("#vr-p-web .vr-signwrong").textContent.includes("make their own food")'), 'a plant as the eater gets the plant line');
  // drag one camera link: willow → beaver
  const r = await E('(()=>{const a=document.querySelector(\'.vr-wnode[data-id="willow"]\').getBoundingClientRect(),b=document.querySelector(\'.vr-wnode[data-id="beaver"]\').getBoundingClientRect();return [a.left+a.width/2,a.top+a.height/2,b.left+b.width/2,b.top+b.height/2]})()');
  await p.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: r[0], y: r[1], button: 'left', clickCount: 1 });
  await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: (r[0] + r[2]) / 2, y: (r[1] + r[3]) / 2, button: 'left' });
  await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r[2], y: r[3], button: 'left' });
  await p.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r[2], y: r[3], button: 'left', clickCount: 1 });
  await sleep(60);
  ok(await E('!!RANGER.state().tasks.web.links["willow>beaver"]'), 'dragging from the food to the eater draws the arrow');
  ok(await E('!document.querySelector(".vr-wnode[aria-pressed=true]")'), 'nothing is left selected after a drag');
  const cam = await E('JSON.stringify(RANGER.VR.tasks.webStatus(RANGER.state()).cam)');
  for (const kk of JSON.parse(cam)) { const [a, b] = kk.split('>'); if (await E('!!RANGER.state().tasks.web.links["' + kk + '"]')) continue; await click(a); await click(b); }
  ok(await E('RANGER.VR.tasks.webStatus(RANGER.state()).camDrawn') === 8, 'all 8 camera links drawn by clicks');
  ok(!(await E('RANGER.state().gear.includes("trailCam")')), 'not done yet: 4 links of your own still to come');
  const pts = await E('RANGER.state().points');
  for (const kk of ['insects>warbler', 'aspen>beaver', 'groundSquirrel>coyote', 'heron>fungi']) { const [a, b] = kk.split('>'); await click(a); await click(b); }
  await sleep(50);
  ok(await E('RANGER.state().gear.includes("trailCam")'), 'the board done earns the trail camera');
  ok(await E('RANGER.state().points') === pts + 10, 'the board done is +10');
  ok(await E('document.querySelectorAll(".vr-websvg line.vr-wl").length') === 13, 'the example plus 12 arrows are drawn: ' + await E('document.querySelectorAll(".vr-websvg line.vr-wl").length'));
  ok(await E('RANGER.state().tasks.web.wrong.length') === 2, 'the 2 wrong arrows are kept for the report');
  await shot(p, 'web-done');
}

async function layouts() {
  for (const [w, h] of [[1000, 700], [600, 800]]) {
    const p = await ready(PAGE + '?debug=1&seed=33', { w, h });
    const E = e => p.eval(e);
    await E('RANGER.place(10.04)');
    await p.key(' '); await sleep(80);
    ok(await E(fits('#vr-p-tag', w, h)), 'the tag card fits at ' + w);
    await E('RANGER.VR.ui.closeTop(); RANGER.VR.tasksui.openSort()'); await sleep(50);
    await E('[...document.querySelectorAll("#vr-p-sort .vr-btn")].find(b=>/Start/.test(b.textContent)).click()'); await sleep(50);
    ok(await E(fits('#vr-p-sort', w, h)), 'the sort round fits at ' + w);
    ok(await E('[...document.querySelectorAll("#vr-p-sort .vr-sortbtns .vr-btn")].every(b=>b.getBoundingClientRect().height>=44)'), 'sort buttons are at least 44 px at ' + w);
    await E('RANGER.VR.ui.closeTop(); RANGER.hold(2); RANGER.VR.tasks.ensure(RANGER.state()).web.open=true; RANGER.VR.tasksui.openClips(RANGER.VR.tasks.CAMS[3])'); await sleep(50);
    ok(await E(fits('#vr-p-clips', w, h)), 'the clips panel fits at ' + w);
    await E('RANGER.VR.ui.closeTop(); RANGER.VR.tasksui.openWeb()'); await sleep(120);
    await web(p, w, h, false);
    if (w === 600) await shot(p, 'web-600');
    ok(p.logs.length === 0, 'no console errors at ' + w + ': ' + p.logs.join(' | '));
    await p.close();
  }
}

(async () => {
  await survey(); await cameras(); await layouts();
  console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
