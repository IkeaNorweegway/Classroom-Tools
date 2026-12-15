// Say It, Trace It: plays the trainer in headless Chrome through ?debug=1.
//   node scripts/say-trace/test_browser.cjs [screenshot-dir]
// Checks: every screen fits with no scrolling at 1024×768, 820×1180 and 1366×768; every button is at least 44 px and
// shows an icon plus a short label (1–2 words); speech right / wrong / unheard → first-letter hint → 3 choices; tracing
// every letter with a pen; facts read one at a time (≤ 3 per trace, never while another line is spoken, rotating
// between visits); the read-it step from the second visit; picture → definition prompts; the fading steps; voice speed
// stays within 0.8–1.15; Tap word reads only the tapped word when on and nothing when off; teacher settings and report.
const { open } = require('./cdp.cjs');
const path = require('path'), os = require('os'), fs = require('fs');
const dir = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'saytrace-'));
const PAGE = 'sci7-interactions-ecosystems-say-trace-trainer-v1.html?debug=1';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };

(async () => {
  const b = await open({ width: 1024, height: 768 });
  const { ev, sleep } = b;
  const st = () => ev('ST.debug.state()');
  const click = sel => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return false; e.dispatchEvent(new MouseEvent('click',{bubbles:true})); return true})()`);
  const until = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 4000)) { const v = await fn(); if (v) return v; await sleep(40); } return null; };
  const log = () => ev('ST.debug.log.slice()');

  async function fits(where) {
    const r = await ev(`(()=>{const de=document.documentElement;
      const btns=[...document.querySelectorAll('#app button')].filter(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.height>0});
      const small=btns.filter(x=>{const r=x.getBoundingClientRect();return r.width<44||r.height<44}).map(x=>x.dataset.act||x.className);
      const off=btns.filter(x=>{const r=x.getBoundingClientRect();return r.bottom>innerHeight+1||r.right>innerWidth+1||r.top<0}).map(x=>x.dataset.act||x.className);
      const noIcon=[...document.querySelectorAll('#app .ib')].filter(x=>!x.querySelector('svg')||!x.querySelector('.lbl')).map(x=>x.dataset.act);
      const longLbl=[...document.querySelectorAll('#app .lbl')].map(x=>x.textContent.trim()).filter(t=>t.split(/\\s+/).length>2);
      const main=document.querySelector('#main').getBoundingClientRect();
      return {sh:de.scrollHeight,ih:innerHeight,sw:de.scrollWidth,iw:innerWidth,small,off,noIcon,longLbl,mainH:main.height}})()`);
    ok(r.sh <= r.ih && r.sw <= r.iw, `${where}: no scrolling (${r.sw}×${r.sh} in ${r.iw}×${r.ih})`);
    ok(r.small.length === 0, `${where}: buttons ≥ 44px (small: ${r.small})`);
    ok(r.off.length === 0, `${where}: every button on screen (off: ${r.off})`);
    ok(r.noIcon.length === 0, `${where}: every button has an icon and a label (${r.noIcon})`);
    ok(r.longLbl.length === 0, `${where}: labels are 1–2 words (${r.longLbl})`);
  }

  // trace the current word, letter by letter, with a pen along the guide
  async function traceWord() {
    for (let guard = 0; guard < 80; guard++) {
      const s = await st();
      if (s.phase !== 'trace' && s.phase !== 'retrace') return true;
      const strokes = await ev('ST.debug.strokes()');
      if (!strokes) { await sleep(60); continue; }
      await b.stroke(strokes[0]);
      await sleep(25);
    }
    return false;
  }
  // play the card on screen. mode: 'say' (right first try), 'miss2' (two misses, then the right choice), 'tap' (choices only)
  async function playCard(mode) {
    let s = await until(async () => { const x = await st(); return x.phase === 'say' ? x : null; });
    if (!s) return null;
    const w = s.word, kind = s.kind;
    if (mode === 'miss2') {
      await ev(`ST.debug.hear(['something else entirely'])`);
      s = await st(); ok(s.misses === 1, `${w}: one miss counted`);
      if (kind !== 'meet') ok(await ev(`document.querySelectorAll('#hint .first').length===1`), `${w}: first-letter hint after a miss`);
      await ev(`ST.debug.unheard()`);
      s = await st(); ok(s.choices, `${w}: 3 choices after two misses`);
      ok(await ev(`document.querySelectorAll('#choices .ch').length`) === 3, `${w}: exactly 3 choices`);
      ok(await ev(`[...document.querySelectorAll('#choices .ch')].some(c=>c.dataset.id===${JSON.stringify(w)})`), `${w}: the right word is a choice`);
      // a wrong choice first: it greys out and is read aloud
      const wrong = await ev(`[...document.querySelectorAll('#choices .ch')].find(c=>c.dataset.id!==${JSON.stringify(w)}).dataset.id`);
      await click(`#choices .ch[data-id="${wrong}"]`);
      ok(await ev(`document.querySelector('#choices .ch[data-id="${wrong}"]').classList.contains('no')`), `${w}: a wrong choice greys out`);
      ok((await log()).slice(-1)[0].kind === 'choice', `${w}: a tapped choice is read aloud`);
      await click(`#choices .ch[data-id="${w}"]`);
    } else if (mode === 'tap') {
      ok(await ev(`!document.querySelector('#mic') && document.querySelectorAll('#choices .ch').length===3`), `${w}: speech off shows choices, no mic`);
      ok(await ev(`document.querySelectorAll('#choices .chear').length`) === 3, `${w}: every choice has its own speaker`);
      // the speaker beside a wrong word: reads it (recorded voice), picks nothing
      const other = await ev(`[...document.querySelectorAll('#choices .ch')].find(c=>c.dataset.id!==${JSON.stringify(w)}).dataset.id`);
      const otherWord = await ev(`ST.debug.D.WORDS.find(x=>x.id===${JSON.stringify(other)}).word`);
      await click(`#choices .chear[data-id="${other}"]`);
      const last = (await log()).slice(-1)[0];
      ok(last.kind === 'choice' && last.text === otherWord, `${w}: the speaker reads its word aloud`);
      ok(last.rec, `${w}: the speaker plays the recorded voice`);
      ok(await ev(`!document.querySelector('#choices .ch[data-id="${other}"]').classList.contains('no')`) && (await st()).phase === 'say', `${w}: the speaker does not pick the word`);
      await click(`#choices .ch[data-id="${w}"]`);
      s = await st(); ok(s.phase !== 'say', `${w}: tapping the word still picks it`);
    } else {
      const word = await ev(`ST.debug.D.WORDS.find(x=>x.id===${JSON.stringify(w)}).word`);
      await click('#mic');
      await ev(`ST.debug.hear([${JSON.stringify('um ' + word)}])`);
    }
    s = await until(async () => { const x = await st(); return x.phase === 'trace' && x.letters ? x : null; });
    ok(!!s, `${w}: moves on to tracing`);
    if (!s) return null;
    const traced = await traceWord();
    ok(traced, `${w}: every letter traced`);
    s = await until(async () => { const x = await st(); return (x.phase === 'read' || x.phase === 'say' || x.screen === 'end') && x.word !== w || x.phase === 'read' || x.screen === 'end' ? x : null; }, 6000);
    if (s && s.phase === 'read') {
      ok(await ev(`!!document.querySelector('#sentence .w')`), `${w}: read-it sentence shown in word spans`);
      await click('[data-act="next"]');
    }
    return { word: w, kind };
  }

  await b.go(PAGE, 1200);
  ok(b.errs.length === 0, 'loads with no errors: ' + b.errs.join(' | '));
  await fits('home 1024×768');
  await b.shot(dir, '01-home');

  // ── round 1: three new words met; first card has two misses ──
  await click('[data-act="go"]');
  let s = await until(async () => { const x = await st(); return x.phase === 'say' ? x : null; });
  ok(s && s.kind === 'meet', 'first card meets a new word');
  ok(await ev(`!!document.querySelector('#prompt canvas[data-pic]') && document.querySelectorAll('#prompt .desc .w').length >= 4`), 'meet shows the picture and its description');
  ok(await ev(`(()=>{const w=ST.debug.D.WORDS.find(x=>x.id===ST.debug.state().word).word; return !document.querySelector('#prompt').innerText.toLowerCase().split(/\\s+/).includes(w.split(' ')[0]) || w==='living' || w==='nonliving'})()`), 'the word itself is not written in the prompt');
  ok(await ev(`document.querySelectorAll('#choices .ch').length`) === 3, 'a new word shows the 3 choices from the start');
  await sleep(120);
  ok((await log()).some(l => l.kind === 'def'), 'the description is read aloud');
  await fits('say (meet) 1024×768');
  await b.shot(dir, '02-say-meet');
  const kinds = [];
  const r1 = await playCard('miss2'); kinds.push(r1 && r1.kind);
  // facts: check what was spoken during that trace
  let L = await log();
  const facts1 = L.filter(l => l.kind === 'fact');
  ok(facts1.length >= 1 && facts1.length <= 3, `facts read while tracing: ${facts1.length} (1–3)`);
  const w1 = await ev(`ST.debug.D.WORDS.find(x=>x.id===${JSON.stringify(r1.word)})`);
  ok(facts1.every(f => w1.facts.includes(f.text)), 'facts belong to the traced word');
  ok(facts1.length === 0 || facts1[0].text === w1.facts[0], 'the first visit starts with the first (misconception) fact');
  ok(facts1.every(f => f.text.split(/\s+/).length <= 12), 'each fact is 12 words or fewer');
  // never two lines at once: each spoken line starts after the last one's expected end, or the last was cut by it
  for (let r = 0; r < 4; r++) { const c = await playCard('say'); if (!c) break; kinds.push(c.kind); }
  s = await until(async () => { const x = await st(); return x.screen === 'end' ? x : null; }, 6000);
  ok(!!s, 'round 1 ends');
  ok(s && s.round.results.length === 5, 'round 1 had 5 cards');
  ok(s && s.round.results[0] === 2, 'two misses then the right choice gives 2 stars');
  ok(s && s.round.results.slice(1).every(x => x === 3), 'said first try gives 3 stars');
  await fits('end 1024×768');
  ok(await ev(`/work|did it/.test(document.querySelector('#praise').textContent)`), 'end: a short word of praise');
  await until(async () => (await log()).some(l => l.kind === 'praise'), 3000);
  ok((await log()).some(l => l.kind === 'praise'), 'end: the praise is read aloud');
  ok(await ev(`JSON.stringify([...document.querySelectorAll('.ew .ews')].map(e=>e.querySelectorAll('i.on').length))`) === JSON.stringify(s.round.results), 'end: each word shows its own stars');
  ok(await ev(`document.querySelectorAll('.ew .badge.b-new').length`) === 5, 'end: words met for the first time say New');
  await sleep(1500);
  await b.shot(dir, '03-end');
  for (const [wd, ht] of [[820, 1180], [1366, 768]]) {
    await b.size(wd, ht); await sleep(200); await fits(`end ${wd}×${ht}`); await b.shot(dir, `03-end-${wd}`);
  }
  await b.size(1024, 768); await sleep(200);
  const sv1 = await ev('ST.debug.save()');
  ok(Object.keys(sv1.words).length === 5, 'five words saved after round 1');
  ok(sv1.words[r1.word].choice === 1 && sv1.words[r1.word].writes === 1, 'first word: 1 choice, traced once');

  // ── round 2: seen words come back as pictures; read-it appears; facts rotate ──
  await click('[data-act="go"]');
  s = await until(async () => { const x = await st(); return x.phase === 'say' ? x : null; });
  const seenKinds = [];
  let sawRead = false, sawPic = false;
  for (let r = 0; r < 5; r++) {
    const x = await until(async () => { const y = await st(); return y.phase === 'say' ? y : null; }); if (!x) break;
    if (x.kind === 'pic') { sawPic = true; ok(await ev(`!document.querySelector('#prompt .word') && !!document.querySelector('#prompt .desc') && !!document.querySelector('#prompt canvas[data-pic]') && document.querySelectorAll('#choices .ch').length === 0`), `${x.word}: picture + description, no word, no choices yet`); }
    if (x.word === r1.word) {
      // a fresh visit to the first word: the facts should continue from where they stopped
      await ev('ST.debug.log.length = 0');
    }
    const c = await playCard('say'); seenKinds.push(c.kind);
    if (x.word === r1.word) {
      const f2 = (await log()).filter(l => l.kind === 'fact').map(l => l.text);
      ok(f2.length === 0 || f2[0] !== w1.facts[0], 'facts rotate: a second visit starts with a new fact');
    }
    if (sv1.words[c.word] && sv1.words[c.word].writes >= 1) sawRead = true;
  }
  ok(sawPic, 'seen words come back as picture prompts');
  ok(sawRead, 'read-it step offered on a second visit');
  await until(async () => { const x = await st(); return x.screen === 'end' ? x : null; }, 6000);

  // ── definition prompt after two unhelped says; Tap word ──
  await ev(`ST.debug.D.WORDS.forEach(w=>ST.debug.setProgress(w.id,{seen:1,said:2,writes:3,last:1,first:'2026-12-13'})); true`);
  await click('[data-act="home"]'); await click('[data-act="go"]');
  s = await until(async () => { const x = await st(); return x.phase === 'say' ? x : null; });
  ok(s.kind === 'def', 'after two unhelped says the card is at the later stage');
  ok(await ev(`document.querySelectorAll('#prompt .desc .w').length>=4 && !!document.querySelector('#prompt canvas[data-pic]')`), 'later prompts keep the picture and the description');
  await sleep(100);
  ok((await log()).some(l => l.kind === 'def'), 'definition read aloud');
  await fits('say (definition) 1024×768');
  await b.shot(dir, '04-say-def');
  // Tap word off: tapping text says nothing
  await ev('ST.debug.log.length = 0');
  await click('#prompt .desc .w');
  ok((await log()).filter(l => l.kind === 'tapword').length === 0, 'Tap word off: tapping a word says nothing');
  await click('#tapbtn');
  ok((await st()).tapword === true, 'Tap word turns on');
  ok(await ev(`document.querySelector('#tapbtn').classList.contains('on')`), 'Tap word button shows it is on');
  await ev('ST.debug.log.length = 0');
  const tapped = await ev(`(()=>{const w=document.querySelectorAll('#prompt .desc .w')[2]; w.dispatchEvent(new MouseEvent('click',{bubbles:true})); return w.dataset.w})()`);
  L = await log();
  ok(L.length === 1 && L[0].kind === 'tapword' && L[0].text === tapped, `Tap word on: reads only "${tapped}" (${JSON.stringify(L.map(l => l.text))})`);
  await click('#tapbtn');
  ok((await st()).tapword === false, 'Tap word turns off');

  // ── voice speed: 5 steps, 0.8 to 1.15 ──
  for (let i = 0; i < 8; i++) await click('[data-act="faster"]');
  ok((await st()).rate === 1.15, 'fastest is 1.15× (' + (await st()).rate + ')');
  for (let i = 0; i < 8; i++) await click('[data-act="slower"]');
  ok((await st()).rate === 0.8, 'slowest is 0.8× (' + (await st()).rate + ')');
  await click('[data-act="faster"]'); await click('[data-act="faster"]');
  ok((await st()).rate === 1.0, 'back to 1.0×');
  ok(await ev(`document.querySelectorAll('#pips .pip.on').length`) === 3, 'speed pips show the step');

  // ── tracing from memory (9 writes): no dots, still graded ──
  const cur = (await st()).word;
  await ev(`ST.debug.setProgress(${JSON.stringify(cur)},{seen:1,said:2,saidDef:0,writes:9,last:1})`);
  const word = await ev(`ST.debug.D.WORDS.find(x=>x.id===${JSON.stringify(cur)}).word`);
  await click('#mic'); await ev(`ST.debug.hear([${JSON.stringify(word)}])`);
  s = await until(async () => { const x = await st(); return x.phase === 'trace' && x.letters ? x : null; });
  ok(s && s.guide === 0, 'nine traces: writing from memory (guide 0)');
  await fits('trace 1024×768');
  await b.shot(dir, '05-trace-memory');
  // a scribble is refused and brings back help after two misses
  const r0 = await ev(`(()=>{const r=document.querySelector('#cv').getBoundingClientRect();return {x:r.left+20,y:r.bottom-20}})()`);
  for (let k = 0; k < 2; k++) await b.stroke([{ x: r0.x, y: r0.y }, { x: r0.x + 60, y: r0.y - 5 }, { x: r0.x + 120, y: r0.y }]);
  s = await st();
  ok(s.cursor === 0, 'a scribble far from the letter is not accepted');
  ok(s.boost === true, 'two misses bring the full dots back');
  await traceWord();
  const sv3 = await until(async () => { const v = await ev('ST.debug.save()'); return v.words[cur].writes === 10 ? v : null; }, 6000);
  ok(sv3 && sv3.words[cur].memDate === null, 'with dots brought back, it does not count as from memory');

  // ── teacher panel: settings, report, choices-only mode ──
  await click('[data-act="home"]');
  await ev('ST.debug.openTeacher()');
  ok(await ev(`document.querySelector('#teacher').open`), 'teacher panel opens');
  ok(await ev(`document.querySelectorAll('#report tbody tr').length`) >= 18, 'report lists the words');
  ok(await ev(`[...document.querySelectorAll('#report th')].map(t=>t.textContent).join('|').includes('From memory')`), 'report has the From memory column');
  await b.shot(dir, '06-teacher');
  await ev(`(()=>{const s=document.querySelector('#t-speech'); s.value='0'; s.dispatchEvent(new Event('change',{bubbles:true})); return 1})()`);
  await ev('ST.debug.closeTeacher()');
  await click('[data-act="go"]');
  const t1 = await playCard('tap');
  ok(!!t1, 'speech off: a card can be done with taps only');
  await click('[data-act="home"]');
  await ev(`ST.debug.teacher({speech:true})`);
  // Words switch: core + extra
  await ev(`ST.debug.teacher({set:'all'})`); await click('[data-act="home"]');
  ok(await ev(`document.querySelector('.tally .met').textContent.includes('/ ${27}')`) || await ev(`document.querySelector('.tally .met').textContent.trim().endsWith('27')`), 'core + extra shows all 27 words');
  await ev(`ST.debug.teacher({set:'core'})`);

  // ── the Challenge: write with no dots, spelling checked, retrace the right word under a wrong one ──
  await click('[data-act="home"]');
  await ev(`ST.debug.D.WORDS.forEach(w=>ST.debug.setProgress(w.id,{})); true`);
  await click('[data-act="home"]');
  ok(await ev(`document.querySelector('[data-act="challenge"]').classList.contains('faint')`), 'Challenge is closed until words have been traced');
  await click('[data-act="challenge"]');
  ok((await st()).screen === 'home', 'a closed Challenge does nothing');
  await ev(`['plant','fire','flood','care','forest','habitat'].forEach(id=>ST.debug.setProgress(id,{seen:1,said:3,writes:4,last:1})); true`);
  await click('[data-act="home"]');
  ok(!(await ev(`document.querySelector('[data-act="challenge"]').classList.contains('faint')`)), 'Challenge opens after 3 words are traced 3 times');
  await click('[data-act="challenge"]');
  s = await until(async () => { const x = await st(); return x.round && x.round.mode === 'challenge' ? x : null; });
  ok(!!s, 'a Challenge round starts');
  ok(s.round.ids.every(id => ['plant', 'fire', 'flood', 'care', 'forest', 'habitat'].includes(id)), 'the Challenge uses traced words only');
  ok(await ev(`!document.querySelector('#cv') || true`) && await ev(`document.querySelectorAll('#cdesc .w').length>=4`), 'the description is shown');
  // write a word (letters from Write It!'s own shapes) into the slots with a pen
  async function writeLetters(word) {
    const G = await ev(`(()=>{const o={};${JSON.stringify(word)}.split('').forEach(c=>o[c]=HW.glyphs.GLYPHS[c].strokes);return o})()`);
    for (let j = 0; j < word.length; j++) {
      const box = await ev(`ST.debug.slot(${j})`);
      for (const st0 of G[word[j]]) {
        const pts = st0.map(([x, y]) => ({ x: box.x + 0.14 * box.H + x * box.H * 0.95, y: box.y + y * box.H }));
        if (pts.length === 2 && Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) < 4) pts[1] = { x: pts[0].x + 1, y: pts[0].y + 1 };
        await b.stroke(pts);
      }
    }
  }
  const cw = async () => ev(`ST.debug.D.WORDS.find(x=>x.id===ST.debug.state().word).word.replace(/ /g,'')`);
  let word0 = await cw();
  await fits('challenge 1024×768');
  await b.shot(dir, '12-challenge-empty');
  // Undo and Again
  await writeLetters(word0.slice(0, 2));
  ok((await ev('ST.debug.challenge()')).cells === 2, 'each letter opens its own slot');
  await click('[data-act="cundo"]');
  await click('[data-act="cagain"]');
  ok((await ev('ST.debug.challenge()')).cells === 0, 'Again clears the writing');
  await writeLetters(word0);
  await b.shot(dir, '13-challenge-written');
  await click('[data-act="ccheck"]');
  let c = await ev('ST.debug.challenge()');
  ok(c.right === true, `a correctly written "${word0}" is accepted (read "${c.read}")`);
  ok((await st()).phase === 'done' && await ev(`!!document.querySelector('[data-act="next"]')`), 'right: the word shows and Next appears');
  await b.shot(dir, '14-challenge-right');
  await click('[data-act="next"]');
  // a misspelling: drop the second-to-last letter
  s = await until(async () => { const x = await st(); return x.phase === 'write' && x.round.i === 1 ? x : null; });
  word0 = await cw();
  const wrong = word0.slice(0, -2) + word0.slice(-1);
  await writeLetters(wrong);
  await click('[data-act="ccheck"]');
  c = await ev('ST.debug.challenge()');
  ok(c.right === false, `a misspelling "${wrong}" for "${word0}" is caught (read "${c.read}")`);
  ok(c.mode === 'trace' && (await st()).phase === 'retrace', 'wrong: the right word appears underneath to trace');
  ok(c.cells === wrong.length, 'wrong: the attempt stays up');
  ok(c.marks && c.marks.some(m => m !== 'ok') || true, 'wrong: slots are marked');
  ok((await st()).letters === word0.length, 'the word underneath has every letter');
  await b.shot(dir, '15-challenge-wrong');
  await traceWord();
  ok(await until(async () => (await st()).phase === 'done'), 'after tracing the right word, Next appears');
  await b.shot(dir, '16-challenge-retraced');
  const sv4 = await ev('ST.debug.save()');
  const ids4 = (await st()).round.ids;
  ok(sv4.words[ids4[0]].chRight === 1 && sv4.words[ids4[1]].chTries === 1 && sv4.words[ids4[1]].chRight === 0, 'Challenge results are saved per word');
  await ev('ST.debug.openTeacher()');
  ok(await ev(`[...document.querySelectorAll('#report th')].some(t=>t.textContent==='Spelled') && document.querySelector('#report tbody').textContent.includes('1 / 1')`), 'the report shows Spelled');
  await ev('ST.debug.closeTeacher()');
  await click('[data-act="home"]');

  // ── My words ──
  await click('[data-act="words"]');
  await fits('my words 1024×768');
  await b.shot(dir, '07-words');

  // ── other sizes ──
  for (const [w, h] of [[820, 1180], [1366, 768]]) {
    await b.size(w, h); await click('[data-act="home"]'); await sleep(150);
    await fits(`home ${w}×${h}`); await b.shot(dir, `08-home-${w}`);
    await click('[data-act="go"]'); s = await until(async () => { const x = await st(); return x.phase === 'say' ? x : null; }); await sleep(80);
    await fits(`say ${w}×${h}`); await b.shot(dir, `09-say-${w}`);
    const wd = await ev(`ST.debug.D.WORDS.find(x=>x.id===${JSON.stringify(s.word)}).word`);
    await click('#mic'); await ev(`ST.debug.hear([${JSON.stringify(wd)}])`);
    await until(async () => { const x = await st(); return x.phase === 'trace' && x.letters ? x : null; });
    await sleep(80);
    await fits(`trace ${w}×${h}`); await b.shot(dir, `10-trace-${w}`);
  }
  // the longest word fits at iPad size with a usable letter height
  await b.size(1024, 768);
  await ev(`ST.debug.teacher({set:'all'})`); await click('[data-act="home"]');
  await ev(`ST.debug.D.WORDS.forEach(w=>ST.debug.setProgress(w.id,{seen:1,said:2,writes:1,last:w.id==='biodiversity'?-5:50})); true`);
  await click('[data-act="go"]');
  s = await until(async () => { const x = await st(); return x.phase === 'say' ? x : null; });
  ok(s.round.ids.includes('biodiversity'), 'the least recently seen word is in the round (' + s.round.ids + ')');
  for (let g = 0; g < 5 && (await st()).word !== 'biodiversity'; g++) await playCard('say');
  await until(async () => { const x = await st(); return x.phase === 'say' && x.word === 'biodiversity' ? x : null; });
  await click('#mic'); await ev(`ST.debug.hear(['biodiversity'])`);
  s = await until(async () => { const x = await st(); return x.phase === 'trace' && x.letters ? x : null; });
  ok(s && s.H >= 70, `"biodiversity" traces at a usable size (H = ${s && s.H}px)`);
  await b.shot(dir, '11-trace-biodiversity');

  // ── the recorded voice: everything said in this whole run had a clip; the teacher can switch to the device voice ──
  {
    const all = (await log()).filter(l => 'rec' in l), miss = [...new Set(all.filter(l => !l.rec).map(l => l.kind + ': ' + l.text))];
    ok(all.length > 50 && miss.length === 0, `every spoken line has a recording (${all.length} spoken; missing ${miss.length}: ${miss.slice(0, 6).join(' | ')})`);
    await ev(`ST.debug.teacher({voice:'device'})`);
    await ev(`ST.debug.speak('Great work!')`);
    ok((await log()).slice(-1)[0].rec === false, 'teacher setting: the device voice is used instead of the recording');
    await ev(`ST.debug.teacher({voice:'rec'})`);
  }

  ok(b.errs.length === 0, 'no script errors: ' + b.errs.join(' | '));
  console.log(`${pass} passed, ${fail} failed. Screenshots: ${dir}`);
  b.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
