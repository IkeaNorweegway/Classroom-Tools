/* Say It, Trace It · the page. Needs, in order: sci7-ranger/species.js, sci7-ranger/art.js, hwcore.js, glyphs.js,
 * saytrace-core.js, scene.js, a words-*.js file. Reads the unit from window.ST.words.
 *
 * A round is 5 word cards. Each card:
 *   1. Say it   a picture (first time: the word too, read aloud; later: the definition, read with each word lit).
 *               The student taps 🎤 and says the word. Forgiving match (saytrace-core.js). A miss shows the first
 *               letter; two misses, or speech off, show 3 choices, each with a speaker beside it (hear it without picking it).
 *   2. Trace it the word in lowercase with Write It!'s fading dots, kept per word. Short facts are read aloud,
 *               one at a time, from the first stroke.
 *   3. Read it  from the second time a word comes up: one sentence, read with each word lit.
 * Students set the voice speed (5 steps, 0.8–1.15×) and can turn on Tap word (tap any written word to hear it).
 * The teacher panel (hold 🔒) holds the settings and the IPP progress report.
 * ?debug=1: no saving, fast timers, no real speech; window.ST.debug drives it (scripts/say-trace/test_browser.cjs). */
(function () {
  'use strict';
  const C = window.HW.core, GLYPHS = window.HW.glyphs.GLYPHS;
  const M = window.ST.core, D = window.ST.words, SC = window.ST.scene;
  const WORDS = D.WORDS, byId = id => WORDS.find(w => w.id === id);
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const DEBUG = /[?&]debug=1/.test(location.search);
  const KEY = 'sci7-say-trace-' + D.key + '-v1';
  const FAST = DEBUG ? 0.04 : 1;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms * FAST); timers.add(t); return t; };
  const clearLater = () => { timers.forEach(clearTimeout); timers.clear(); };
  const wait = ms => new Promise(r => later(r, ms));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  // ───────────── saved state (versioned key, shape checked, starts fresh if it does not fit) ─────────────
  const TEACHER_DEFAULTS = { voice: 'rec', set: 'core', speech: true, facts: true, palm: true, size: 'large', difficulty: 'easy', fading: 'auto' };
  function fresh() { return { v: 1, round: 0, stars: 0, words: {}, settings: { rate: M.DEFAULT_RATE, tapword: false }, teacher: Object.assign({}, TEACHER_DEFAULTS) }; }
  let save = fresh();
  if (!DEBUG) {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1 && typeof s.words === 'object' && s.settings && s.teacher) {
        save = Object.assign(fresh(), s, { settings: Object.assign(fresh().settings, s.settings), teacher: Object.assign({}, TEACHER_DEFAULTS, s.teacher) });
      }
    } catch (e) { /* start fresh */ }
  }
  const persist = () => { if (DEBUG) return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };
  const S = save.settings, T = save.teacher;
  const prog = id => M.prog(save.words, id);
  const active = () => WORDS.filter(w => T.set === 'all' || w.core);

  // ───────────── icons (a 24 × 24 line set) ─────────────
  const ICON = {
    play: '<path class="f" d="M8 5v14l11-7z"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    star: '<path class="f" d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4 6.1 20.7l1.3-6.6L2.5 9.5l6.6-.8z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/>',
    speaker: '<path class="f" d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.6 6.4a8 8 0 0 1 0 11.2"/>',
    show: '<path d="M4 20l1.2-5L16 4.2l3.8 3.8L9 18.8z"/><path d="M13.6 6.6l3.8 3.8"/><path d="M3 3.5l2 2M7 2.5v2.5M2.5 7H5" />',
    again: '<path d="M20 12a8 8 0 1 1-2.8-6.1"/><path d="M20 4v5h-5"/>',
    skip: '<path d="M6 6l6 6-6 6"/><path d="M13 6l6 6-6 6"/>',
    turtle: '<path d="M4 15c0-4 3.5-7 8-7s8 3 8 7z"/><path d="M20 13.5h1.8a1.6 1.6 0 0 0 0-3.2H19"/><path d="M7 15l-1 3M17 15l1 3"/><path d="M9 9.5l1.5 5.5M15 9.5l-1.5 5.5"/>',
    rabbit: '<path d="M9 13c-3 0-5 2-5 4.5S6 21 9 21h7c2 0 3.5-1.2 3.5-3s-1.5-3-3.5-3"/><path d="M15 15c1.8-1 2.2-3 1.6-4.8L15 4.5c-.4-1.2-2-1-2 .3l.4 6"/><path d="M13.4 10.8L11 5.8c-.5-1.1-2-.7-1.9.5l.9 6.6"/><circle class="f" cx="16" cy="13" r=".9"/>',
    tap: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M12 10.5a1.5 1.5 0 0 1 3 0V12a1.5 1.5 0 0 1 3 0v3.5a5.5 5.5 0 0 1-5.5 5.5h-.8a5.5 5.5 0 0 1-4.4-2.2L5 15.4a1.5 1.5 0 0 1 2.3-1.9L9 15"/><path d="M15.5 3.5a4 4 0 0 1 0 5M18 1.8a7 7 0 0 1 0 8.4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    words: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    next: '<path d="M5 12h13"/><path d="M13 6l6 6-6 6"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8.5 20h7M10 17h4v3h-4z"/>',
    undo: '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-1" transform="translate(0 -6)"/>',
    check: '<path d="M4.5 12.5l4.5 4.5 10.5-11"/>',
    sparkle: '<path class="f" d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path class="f" d="M18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>'
  };
  const icon = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
  // every button: a picture, then one or two short words
  const btn = (act, ic, label, cls, extra) => `<button class="ib ${cls || ''}" data-act="${act}" data-say="${esc(label)}" ${extra || ''}>${icon(ic)}<span class="lbl">${esc(label)}</span></button>`;
  // written text: one span per word, so it can be lit as it is read and tapped to hear
  const spans = text => String(text).split(/\s+/).filter(Boolean).map(w => `<span class="w" data-w="${esc(w.replace(/[^\w'’-]/g, ''))}">${esc(w)}</span>`).join(' ');

  // ───────────── sounds ─────────────
  let actx = null;
  function tone(freq, dur, when, vol) {
    if (DEBUG) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + (when || 0);
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { /* no audio */ }
  }
  const sfx = {
    tap: () => tone(700, 0.08, 0, 0.04),
    stroke: () => tone(660, 0.12, 0, 0.05),
    letter: () => [587, 784].forEach((f, i) => tone(f, 0.2, i * 0.08, 0.06)),
    right: () => [523, 659, 784].forEach((f, i) => tone(f, 0.3, i * 0.1, 0.07)),
    soft: () => { tone(440, 0.18, 0, 0.04); tone(392, 0.24, 0.1, 0.035); },
    done: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.36, i * 0.12, 0.07))
  };

  // ───────────── the voice: one line at a time, lighting each word as it is read ─────────────
  const V = { token: 0, busy: false, log: [], resolvers: [] };
  let voice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /en-CA/i.test(v.lang)) || vs.find(v => /en-US/i.test(v.lang) && /samantha|google|natural/i.test(v.name)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) { /* old Safari */ } }
  const rate = () => M.RATES[M.clampRate(S.rate)];
  function stopVoice() {
    V.token++; V.busy = false;
    stopPlayer();
    $$('.w.lit').forEach(e => e.classList.remove('lit'));
    try {
      if ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)) { speechSynthesis.cancel(); V.cancelAt = Date.now(); }
    } catch (e) { /* none */ }
    const rs = V.resolvers; V.resolvers = []; rs.forEach(r => r(false));
  }
  /* The recorded voice (2026-12-14, user request: "something more human"): every line and every single word of
   * the unit recorded once with ElevenLabs (scripts/say-trace/voice_eleven.py → voice-<unit>.js + voice/<name>/).
   * A line with a clip plays it, lighting each word at its recorded start; speed is playbackRate with the pitch
   * kept. Anything without a clip, or a clip that will not play, uses the device voice as before. The teacher
   * panel can switch to the device voice. One <audio> element, unlocked on the first touch (iPad needs that). */
  const VX = window.ST.voice || null;
  const VOICE_LINES = ['Great work!', 'Good work!', 'You did it!', 'Faster', 'Slower', 'Tap word on', 'Tap word off'];
  const vkey = t => String(t).replace(/\s+/g, ' ').trim();
  const wkey = t => String(t).toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9'-]/g, '');
  function recFor(line, kind) {
    if (!VX) return null;
    const k = vkey(line), one = !/\s/.test(k), w = one && VX.words[wkey(k)];
    const r = (kind === 'tapword' && w) ? null : VX.lines[k];
    if (r) return { src: VX.dir + r[0], ms: r[1], starts: r[2] || [0] };
    if (w) return { src: VX.dir + w[0], ms: w[1], starts: [0] };
    return null;
  }
  const useRec = () => !!VX && T.voice !== 'device';
  const REC_PACE = 0.88;   // the clips were recorded at ElevenLabs speed 0.8 (about 3 words a second); 0.88 matches the device voice's 2.6
  const player = typeof Audio !== 'undefined' ? new Audio() : null;
  if (player) {
    player.preload = 'auto';
    if ('preservesPitch' in player) player.preservesPitch = true; else player.webkitPreservesPitch = true;
    // iPad: an <audio> element may only play from code once it has played inside a touch
    const unlock = () => {
      document.removeEventListener('pointerdown', unlock, true);
      if (DEBUG || V.busy || !VX) return;
      try {
        player.muted = true; player.src = VX.dir + Object.values(VX.words)[0][0];
        const p = player.play();
        if (p) p.then(() => { if (player.muted) { player.pause(); player.muted = false; } }).catch(() => { player.muted = false; });
      } catch (e) { player.muted = false; }
    };
    document.addEventListener('pointerdown', unlock, true);
  }
  function stopPlayer() { if (!player) return; player.onended = player.onerror = null; try { player.pause(); } catch (e) { /* fine */ } }

  /* speak(text, {el, kind}) → Promise<true if it finished, false if something else cut in> */
  function speak(text, opts) {
    opts = opts || {};
    stopVoice();
    const my = V.token, line = String(text);
    const rec = useRec() ? recFor(line, opts.kind) : null;
    V.log.push({ kind: opts.kind || 'line', text: line, rate: rate(), rec: !!rec, t: Date.now() });
    const lights = opts.el ? Array.from(opts.el.querySelectorAll('.w')) : [];
    const light = i => { lights.forEach((e, j) => e.classList.toggle('lit', j === i)); };
    const times = M.wordTimes(line, rate());
    return new Promise(resolve => {
      V.busy = true;
      let done = false, sawBoundary = false;
      const finish = ok => { if (done) return; done = true; if (V.token === my) { V.busy = false; lights.forEach(e => e.classList.remove('lit')); } V.resolvers = V.resolvers.filter(r => r !== finish); resolve(ok); };
      V.resolvers.push(finish);
      const fallback = () => { if (sawBoundary || V.token !== my) return; times.starts.forEach((t, i) => later(() => { if (!sawBoundary && V.token === my && !done) light(i); }, t)); };
      if (rec && player && !DEBUG) {
        const synth = () => { if (V.token === my && !done) { stopPlayer(); deviceVoice(); } };
        try {
          if (!player.src.endsWith(rec.src)) player.src = rec.src;
          player.currentTime = 0; player.muted = false; player.playbackRate = rate() * REC_PACE;
          player.onended = () => { if (V.token === my) { stopPlayer(); finish(true); } };
          player.onerror = synth;
          const tick = () => {
            if (V.token !== my || done) return;
            const t = player.currentTime * 1000; let i = -1;
            while (i + 1 < rec.starts.length && rec.starts[i + 1] <= t) i++;
            if (i >= 0) light(i);
            requestAnimationFrame(tick);
          };
          const p = player.play();
          if (p && p.catch) p.catch(synth);
          requestAnimationFrame(tick);
          setTimeout(() => { if (V.token === my && !done) { stopPlayer(); finish(true); } }, rec.ms / (rate() * REC_PACE) + 3000);
        } catch (e) { synth(); }
        return;
      }
      deviceVoice();
      function deviceVoice() {
      if (DEBUG || !('speechSynthesis' in window)) {
        fallback();
        later(() => finish(V.token === my), times.total + 200);
        return;
      }
      try {
        const u = new SpeechSynthesisUtterance(line);
        u.lang = (voice && voice.lang) || 'en-CA'; if (voice) u.voice = voice;
        u.rate = rate(); u.pitch = 1;
        const starts = []; let acc = 0;
        line.split(/(\s+)/).forEach(p => { if (/\S/.test(p)) starts.push(acc); acc += p.length; });
        u.onboundary = e => { if (e.name && e.name !== 'word') return; sawBoundary = true; let i = 0; while (i + 1 < starts.length && starts[i + 1] <= e.charIndex) i++; if (V.token === my) light(i); };
        u.onstart = () => setTimeout(fallback, 350);
        u.onend = () => finish(V.token === my);
        u.onerror = () => finish(false);
        V.u = u;   // keep a reference: Chrome can drop an utterance that is garbage-collected before it ends
        // Chrome drops a line spoken straight after cancel(): leave a short gap after a cancel
        const gap = Math.max(0, 140 - (Date.now() - (V.cancelAt || 0)));
        const go = () => { if (V.token !== my) return finish(false); try { if (speechSynthesis.paused) speechSynthesis.resume(); } catch (e) { /* fine */ } speechSynthesis.speak(u); };
        if (gap > 0) setTimeout(go, gap); else go();
        // Safari sometimes never fires onend: give up after the expected time plus a margin
        setTimeout(() => finish(V.token === my), times.total * 1.6 + 2500);
      } catch (e) { finish(false); }
      }
    });
  }
  // wait until the voice is quiet (or until maxMs)
  async function quiet(maxMs) { const t0 = Date.now(); while (V.busy && Date.now() - t0 < maxMs * FAST) await new Promise(r => setTimeout(r, 60)); }

  // ───────────── speech recognition ─────────────
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const canListen = () => !!(T.speech && (SR || DEBUG));
  let rec = null;

  // ───────────── screens ─────────────
  const app = $('#app');
  app.innerHTML = `
    <header class="top">
      ${btn('home', 'home', 'Home', 'sm')}
      <div class="ttl"><b>Say It · Trace It</b><span>${esc(D.unit)}</span></div>
      <div class="rdots" id="rdots"></div>
      <div class="grow"></div>
      <div class="speed" role="group" aria-label="Voice speed">
        ${btn('slower', 'turtle', 'Slow', 'sm')}
        <div class="pips" id="pips"></div>
        ${btn('faster', 'rabbit', 'Fast', 'sm')}
      </div>
      ${btn('tapword', 'tap', 'Tap word', 'sm toggle', 'aria-pressed="false" id="tapbtn"')}
      <button class="ib sm gate" id="gate" data-say="Teacher" aria-label="Teacher: press and hold">${icon('lock')}<span class="lbl">Teacher</span><span class="hold"></span></button>
    </header>
    <main id="main"></main>
    <dialog id="teacher"></dialog>`;
  const main = $('#main');
  let screen = 'home';

  function renderTop() {
    $('#pips').innerHTML = M.RATES.map((r, i) => `<span class="pip ${i <= S.rate ? 'on' : ''}"></span>`).join('');
    $('#tapbtn').classList.toggle('on', !!S.tapword); $('#tapbtn').setAttribute('aria-pressed', S.tapword ? 'true' : 'false');
    document.body.classList.toggle('tapword', !!S.tapword);
    $('#rdots').innerHTML = R && screen !== 'home' && screen !== 'words' ? R.ids.map((id, i) => `<span class="rd ${i < R.results.length ? 's' + R.results[i] : i === R.i ? 'cur' : ''}"></span>`).join('') : '';
  }

  // pictures: any <canvas data-pic="wordId"> is painted to its size
  function paintPics() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    $$('canvas[data-pic]').forEach(cv => {
      const r = { width: cv.clientWidth, height: cv.clientHeight }; if (!r.width || !r.height) return;
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = byId(cv.dataset.pic); if (w) SC.draw(ctx, w.pic, 0, 0, r.width, r.height);
    });
  }

  function go(name) {
    stopListening(); stopVoice(); stopFacts(); stopWriting(); clearLater();
    const win = $('#win'); if (win) win.remove();
    screen = name;
    if (name === 'home') renderHome();
    else if (name === 'words') renderWords();
    renderTop();
  }

  function renderHome() {
    R = null; Q = null;
    const total = active().length, met = active().filter(w => prog(w.id).seen).length, memo = active().filter(w => M.stage(prog(w.id)) >= 4).length;
    main.innerHTML = `<section class="home">
      <canvas class="hero" data-pic="ecosystem"></canvas>
      <div class="homebtns">
        ${btn('go', 'play', 'Go', 'go huge')}
        ${btn('words', 'words', 'My words', 'mid')}
        ${btn('challenge', 'trophy', 'Challenge', 'mid' + (challengeReady() ? '' : ' faint'))}
      </div>
      <div class="tally" aria-label="Progress"><span title="Stars">${icon('star')} ${save.stars}</span><span class="met" title="Words met">${icon('words')} ${met} / ${total}</span><span class="memo" title="Written from memory">${icon('show')} ${memo}</span></div>
    </section>`;
    paintPics();
  }

  // the Challenge opens once 3 words have been traced 3 times each
  const challengeReady = () => active().filter(w => prog(w.id).writes >= 3).length >= 3;

  function renderWords() {
    main.innerHTML = `<section class="wordsgrid">${active().map(w => {
      const p = prog(w.id), st = M.stage(p);
      return `<button class="wt ${p.seen ? '' : 'unmet'}" data-act="hearword" data-id="${w.id}" aria-label="${esc(w.word)}">
        <canvas data-pic="${w.id}"></canvas>
        <span class="wtw">${p.seen ? esc(w.word) : '?'}</span>
        <span class="stg">${[1, 2, 3, 4].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</span></button>`;
    }).join('')}</section>`;
    paintPics();
  }

  // ───────────── a round ─────────────
  let R = null, Q = null;
  function startRound() {
    const ids = M.pickRound(active(), save.words, 5, DEBUG ? M.rng(save.round + 7) : Math.random);
    save.round++; persist();
    R = { ids, i: 0, results: [], info: [] };
    screen = 'card';
    startCard();
  }
  function startCard() {
    const w = byId(R.ids[R.i]), p = prog(w.id);
    const kind = M.promptKind(p);
    // a new word: the 3 choices show from the start, so the student can read and pick it
    Q = { w, kind, phase: 'say', misses: 0, how: null, choices: !canListen() || kind === 'meet', viaTap: false, before: p };
    renderSay(); renderTop();
    later(() => speak(w.def, { el: $('#prompt .desc'), kind: 'def' }), 350);
  }

  function renderSay() {
    const w = Q.w, k = Q.kind;
    // the picture and its description; the word itself only shows once the student has it
    const prompt = `<canvas class="pic" data-pic="${w.id}"></canvas><div class="desc">${spans(w.def)}</div>`;
    const mic = canListen() ? `<button class="mic" id="mic" data-act="listen" data-say="Say it" aria-label="Say it">${icon('mic')}<span class="lbl">Say it</span><span class="ring"></span></button>` : '';
    const hear = btn('hearprompt', 'speaker', 'Hear', 'mid');
    main.innerHTML = `<section class="say ${k}">
      <div class="prompt" id="prompt">${prompt}<div class="hint" id="hint"></div><div class="reveal" id="reveal"></div></div>
      <div class="side">${mic}<div class="sidebtns">${hear}</div><div class="choices" id="choices"></div></div>
    </section>`;
    paintPics();
    if (Q.choices) showChoices();
  }

  function showChoices() {
    Q.choices = true;
    const w = Q.w;
    if (!Q.opts) Q.opts = M.shuffle([w.id].concat(M.distractors(w, active().length >= 3 ? active() : WORDS, 2, Math.random)), DEBUG ? M.rng(3) : Math.random);
    const withPic = false;   // the prompt already shows the picture: choices are words to read
    $('#choices').innerHTML = Q.opts.map(id => {
      const o = byId(id);
      // the speaker beside each choice reads the word aloud without picking it; the word itself is the pick
      return `<div class="chrow"><button class="chear" data-act="hearchoice" data-id="${id}" aria-label="Hear ${esc(o.word)}">${icon('speaker')}</button><button class="ch ${withPic ? 'withpic' : ''}" data-act="choose" data-id="${id}" data-say="${esc(o.word)}">${withPic ? `<canvas data-pic="${id}"></canvas>` : ''}<span class="chw">${esc(o.word)}</span></button></div>`;
    }).join('');
    paintPics();
  }

  function stopListening() {
    if (rec) { try { rec.abort(); } catch (e) { /* stopped */ } rec = null; }
    const m = $('#mic'); if (m) m.classList.remove('live');
  }
  function listen() {
    if (!Q || Q.phase !== 'say' || !canListen()) return;
    const mic = $('#mic');
    if (rec || (mic && mic.classList.contains('live'))) { stopListening(); return; }
    stopVoice(); stopFacts();
    mic.classList.add('live');
    if (DEBUG || !SR) { rec = { abort() { } }; return; }   // the test hook answers through ST.debug.hear()
    rec = new SR();
    rec.lang = 'en-CA'; rec.interimResults = false; rec.continuous = false; rec.maxAlternatives = 5;
    let got = false;
    rec.onresult = ev => { got = true; heard(Array.from(ev.results[0]).map(r => r.transcript)); };
    rec.onerror = () => { };
    rec.onend = () => { rec = null; const m = $('#mic'); if (m) m.classList.remove('live'); if (!got && Q && Q.phase === 'say') answer({ result: 'unheard' }); };
    try { rec.start(); } catch (e) { rec = null; mic.classList.remove('live'); answer({ result: 'unheard' }); }
  }
  function heard(alts) {
    rec = null; const m = $('#mic'); if (m) m.classList.remove('live');
    answer(M.matchWord(alts, Q.w, WORDS, { early: Q.kind !== 'def' }));
  }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  function answer(r) {
    if (!Q || Q.phase !== 'say') return;
    if (r.result === 'right') { got(Q.choices && !canListen() ? 'self' : 'self', false); return; }
    Q.misses++;
    sfx.soft(); shake($('#mic'));
    if (Q.misses === 1) {
      const w = Q.w.word;
      $('#hint').innerHTML = `<span class="first">${esc(w[0])}</span>` + w.slice(1).split('').map(c => (c === ' ' ? '<span class="gap"></span>' : '<span class="blank"></span>')).join('');
    }
    if (Q.misses >= 2 && !Q.choices) showChoices();
  }
  function choose(id, el) {
    if (!Q || Q.phase !== 'say') return;
    const o = byId(id);
    if (id === Q.w.id) { got(canListen() ? 'choice' : 'self', !canListen()); return; }
    speak(o.word, { kind: 'choice' });
    sfx.soft(); el.classList.add('no'); el.disabled = true;
    Q.choiceMisses = (Q.choiceMisses || 0) + 1;
  }
  // the word is found: show it, say it, then trace it
  function got(how, viaTap) {
    // speech off: a first-try pick counts as knowing it; a pick after a wrong pick counts as help
    if (viaTap && Q.choiceMisses) how = 'choice';
    if (how === 'self' && Q.misses >= 2 && canListen()) how = 'choice';
    Q.how = how; Q.viaTap = viaTap; Q.phase = 'right';
    stopListening();
    $$('#choices .ch, #choices .chear').forEach(b => { b.disabled = true; if (b.classList.contains('ch') && b.dataset.id === Q.w.id) b.classList.add('yes'); });
    $('#hint').innerHTML = '';
    const rv = $('#reveal'); rv.innerHTML = spans(Q.w.word); rv.classList.add('on');
    sfx.right();
    speak(Q.w.word, { el: rv, kind: 'word' }).then(() => later(startTrace, 450));
  }

  // ───────────── tracing (Write It!'s engine and fading dots, kept per word) ─────────────
  let W = null, cv = null, ctx = null, dpr = 1, raf = 0;
  const ink = { pts: [], id: null, type: 'mouse', active: false };
  let penSeen = false, fadeInk = null, demo = null;
  const COL = { top: '#d7dfe0', mid: '#e3e9e8', base: '#9fb5b5', desc: '#eef1ee', guide: '#8fb3ad', guideSoft: 'rgba(143,179,173,0.42)', hi: 'rgba(242,209,120,0.20)', start: '#2e9c80', startFar: '#b6dccd', trail: '#2e9c80', ink: '#3b5a78', good: '#2e8c70', ok: '#5f9e6e', soft: '#c08b2c', oops: '#d99a8c', star: '#e0b23a' };

  function startTrace() {
    if (!Q) return;
    Q.phase = 'trace';
    const w = Q.w, p = prog(w.id);
    main.innerHTML = `<section class="trace">
      <div class="tstrip">
        <canvas class="thumb" data-pic="${w.id}"></canvas>
        <div class="fact on pre" id="fact">${spans(w.def)}</div>
        ${btn('hearfact', 'speaker', 'Hear', 'mid')}
      </div>
      <div id="stage"><canvas id="cv"></canvas></div>
      <div class="tools">${btn('show', 'show', 'Show me', 'mid')}${btn('again', 'again', 'Again', 'mid')}${btn('skip', 'skip', 'Skip', 'mid faint')}</div>
    </section>`;
    paintPics();
    cv = $('#cv'); ctx = cv.getContext('2d');
    const text = w.word;
    const t = C.textItems(text, GLYPHS, 2).items;
    W = { text, items: [], keys: t.map(x => x.key || null), guide: M.guideFor(p.writes, T.fading), boost: false, cursor: 0, strokeIdx: 0, inst: [], H: 0, done: false, lastFact: null, factIdx: p.factIdx };
    W.layoutItems = t;
    W.inst = t.filter(x => !x.space).map(() => ({ retries: 0, fails: 0, inks: [], done: false }));
    bindCanvas(); sizeWriting();
    window.addEventListener('resize', onResize);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    speak(w.word, { kind: 'word' }).then(() => { if (W && W.guide >= 2 && !W.started) startDemo(); });
    renderTop();
  }
  function stopWriting() { W = null; cancelAnimationFrame(raf); raf = 0; demo = null; ink.active = false; window.removeEventListener('resize', onResize); }
  function onResize() { if (W && !W.challenge) sizeWriting(); paintPics(); }
  const SIZE_CAP = { large: 190, medium: 140, small: 104 };
  function sizeWriting() {
    if (!W) return;
    const r = $('#stage').getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    W.w = Math.max(240, Math.floor(r.width)); W.h = Math.max(140, Math.floor(r.height));
    cv.width = W.w * dpr; cv.height = W.h * dpr; cv.style.width = W.w + 'px'; cv.style.height = W.h + 'px';
    const lay0 = C.layout(W.layoutItems, GLYPHS, 100, 1e6, 0);
    const its0 = lay0.lines[0].items, units = (its0[its0.length - 1].x + its0[its0.length - 1].w) / 100;
    // lowercase runs from the top line (0) to the descender line (1.5 H)
    const H = Math.floor(Math.min(SIZE_CAP[T.size] || 190, (W.h - 24) / 1.62, (W.w - 48) / units));
    W.H = H;
    const lay = C.layout(W.layoutItems, GLYPHS, H, 1e6, 0);
    const items = lay.lines[0].items, total = items[items.length - 1].x + items[items.length - 1].w;
    const ox = Math.round((W.w - total) / 2), oy = Math.round((W.h - 1.5 * H) / 2);
    W.y0 = oy;
    W.items = items.map(it => Object.assign(it, { x: it.x + ox, px: it.strokes.map(s => s.map(pt => ({ x: pt.x + ox, y: pt.y + oy }))) }));
  }
  function effLevel(i) {
    const s = W.inst[i];
    if (s.done) return -1;
    let g = W.guide;
    if (W.boost) g = 2;
    if (demo && demo.i === i) g = Math.max(g, 2);
    return g;
  }
  // demo: the current letter's strokes from k0 (default: all), drawn by a green pen
  function startDemo(k0) {
    const it = W && W.items[W.cursor]; if (!it) return;
    k0 = k0 || 0;
    let t = 0; const parts = [];
    for (let k = k0; k < it.px.length; k++) {
      const len = C.polyLen(it.px[k]), dur = Math.min(1600, Math.max(500, len / 0.26)) * FAST;
      parts.push({ k, t0: t, dur }); t += dur + 250 * FAST;
    }
    demo = { i: W.cursor, parts, start: performance.now(), total: t + 200 * FAST };
    V.log.push({ kind: 'demo', t: Date.now(), until: Date.now() + demo.total });
  }
  const demoOn = () => !!(demo && performance.now() - demo.start < demo.total);
  function dotted(poly, width, gap) {
    ctx.beginPath(); ctx.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
    ctx.lineWidth = width; ctx.setLineDash([0.01, gap]); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.setLineDash([]);
  }
  function badge(p, n, big, color, pulse) {
    let r = Math.max(big ? 11 : 8, W.H * (big ? 0.075 : 0.055));
    if (pulse) { const k = Math.sin(performance.now() / 280); ctx.beginPath(); ctx.arc(p.x, p.y, r * (1.55 + 0.25 * k), 0, 7); ctx.fillStyle = 'rgba(46,156,128,0.18)'; ctx.fill(); r *= 1 + 0.08 * k; }
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fillStyle = color; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(r * 1.1)}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(n), p.x, p.y + 1);
  }
  function arrowHead(q, a, color) {
    const L = Math.max(9, W.H * 0.08);
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(a); ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-L, -L * 0.6); ctx.lineTo(-L, L * 0.6); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function trail(poly, frac, width) {
    const L = C.polyLen(poly), n = Math.max(2, Math.round(L / 4)), pts = C.resample(poly, L / n);
    const upto = Math.max(1, Math.floor(pts.length * frac));
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i <= upto && i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.strokeStyle = COL.trail; ctx.globalAlpha = 0.8; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.globalAlpha = 1;
    return pts[Math.min(upto, pts.length - 1)];
  }
  let lastDraw = 0;
  function loop(ts) { if (!W) return; raf = requestAnimationFrame(loop); if (ts - lastDraw < 30) return; lastDraw = ts; draw(); }
  function draw() {
    if (!W || !ctx) return;
    const H = W.H, y0 = W.y0, now = performance.now();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W.w, W.h);
    if (W.extra) W.extra();
    if (W.mode === 'free' || W.mode === 'shown') { drawInkInProgress(); return; }
    const hl = (y, col, wd, dash) => { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(W.w - 10, y); ctx.stroke(); ctx.setLineDash([]); };
    hl(y0, COL.top, 2); hl(y0 + H / 2, COL.mid, 2, [10, 8]); hl(y0 + H, COL.base, 3); hl(y0 + 1.5 * H, COL.desc, 2);
    const width = Math.max(3, H * 0.034), gap = Math.max(8, H * 0.075), inkW = Math.max(3.5, H * 0.045);
    W.items.forEach((it, i) => {
      const s = W.inst[i], isCur = i === W.cursor && !W.done;
      if (isCur) { ctx.fillStyle = COL.hi; ctx.fillRect(it.x - 0.1 * H, y0 - 0.08 * H, it.w + 0.2 * H, H * 1.62); }
      const g = effLevel(i);
      if (g >= 1) { ctx.strokeStyle = g >= 2 ? COL.guide : COL.guideSoft; it.px.forEach((st, si) => { if (!(isCur && si < W.strokeIdx)) dotted(st, width, gap); }); }
      s.inks.forEach(k => { ctx.strokeStyle = k.color; ctx.lineWidth = inkW; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); k.pts.forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); });
      if (isCur && g >= 0.5) {
        it.px.forEach((st, si) => { if (si > W.strokeIdx && g >= 2) badge(st[0], si + 1, false, COL.startFar); });
        const cs = it.px[W.strokeIdx];
        if (cs) {
          const L = C.polyLen(cs);
          if (L > H * 0.12 && g >= 1) { const d = Math.min(L * 0.5, H * 0.2), a = C.pointAt(cs, d), b = C.pointAt(cs, d * 0.8); arrowHead(a, Math.atan2(a.y - b.y, a.x - b.x), 'rgba(46,156,128,0.9)'); }
          badge(cs[0], W.strokeIdx + 1, true, COL.start, true);
        }
      }
    });
    if (demo) {
      const t = now - demo.start;
      if (t > demo.total || demo.i !== W.cursor) demo = null;
      else {
        const it = W.items[demo.i];
        demo.parts.forEach(pt => {
          const st = it.px[pt.k]; if (!st) return;
          const f = Math.max(0, Math.min(1, (t - pt.t0) / pt.dur));
          if (f > 0) { const head = trail(st, f, inkW * 1.1); if (f < 1) { ctx.beginPath(); ctx.arc(head.x, head.y, Math.max(8, H * 0.06), 0, 7); ctx.fillStyle = '#2e9c80'; ctx.fill(); } }
        });
      }
    }
    const pts = ink.active ? ink.pts : (fadeInk ? fadeInk.pts : null);
    if (pts && pts.length > 1) {
      let a = 1, color = COL.ink;
      if (!ink.active && fadeInk) { a = Math.max(0, 1 - (now - fadeInk.t) / 800); color = COL.oops; if (a <= 0) fadeInk = null; }
      ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = inkW; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
  function bindCanvas() {
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', e => {
      if (!W || W.done) return;
      if (e.pointerType === 'pen') penSeen = true;
      if (T.palm && penSeen && e.pointerType !== 'pen') return;
      if (ink.active) return;
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
      ink.active = true; ink.id = e.pointerId; ink.type = e.pointerType; ink.pts = [pos(e)];
      fadeInk = null; demo = null;
      if (!W.started) { W.started = true; if (!W.challenge) startFacts(); }
    });
    cv.addEventListener('pointermove', e => {
      if (!ink.active || e.pointerId !== ink.id) return;
      e.preventDefault();
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      (evs.length ? evs : [e]).forEach(ev => ink.pts.push(pos(ev)));
    });
    const end = e => {
      if (!ink.active || e.pointerId !== ink.id) return;
      e.preventDefault();
      ink.pts.push(pos(e)); ink.active = false;
      finishStroke(e.type === 'pointercancel');
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('contextmenu', e => e.preventDefault());
  }
  function finishStroke(cancelled) {
    if (W && W.mode === 'free') { const pts = ink.pts.slice(); ink.pts = []; if (!cancelled && pts.length) freeStroke(pts); return; }
    const it = W && W.items[W.cursor]; if (!it) return;
    const s = W.inst[W.cursor], guide = it.px[W.strokeIdx];
    const tol = C.tolerance(W.H, T.difficulty, ink.type);
    const pts = ink.pts.filter((p, i, a) => i === 0 || C.dist(p, a[i - 1]) > 0.5);
    if (cancelled || pts.length < 2) { ink.pts = []; return; }
    const r = C.gradeStroke(pts, guide, tol);
    if (r.accepted) {
      s.inks.push({ pts, color: r.score >= 0.86 ? COL.good : r.score >= 0.72 ? COL.ok : COL.soft });
      ink.pts = []; sfx.stroke();
      W.strokeIdx++;
      if (W.strokeIdx >= it.px.length) finishLetter();
    } else {
      s.retries++; s.fails++;
      fadeInk = { pts, t: performance.now() }; ink.pts = [];
      if (r.reason !== 'tiny') {
        sfx.soft();
        if (s.fails >= 2) W.boost = true;          // two misses bring the full dots back for this word
        startDemo(W.strokeIdx);
      }
    }
  }
  function finishLetter() {
    W.inst[W.cursor].done = true;
    W.strokeIdx = 0; W.cursor++;
    sfx.letter();
    if (W.cursor >= W.items.length) { W.done = true; if (W.onDone) W.onDone(); else finishTrace('done'); }
    else if (W.guide >= 2 || W.boost) startDemo();
  }
  async function finishTrace(how) {
    if (!Q || Q.phase !== 'trace') return;
    Q.phase = 'traced';
    const w = Q.w, guideUsed = W ? (W.boost ? 2 : W.guide) : 2;
    if (how === 'done') { sfx.done(); const st = $('#stage'); if (st) st.classList.add('glow'); }
    // let the fact being read finish (but not the ones still waiting)
    F.stopAfterCurrent = true;
    await wait(700);
    await quiet(6000);
    if (!Q || Q.w !== w || Q.phase !== 'traced') return;   // left the card while waiting
    stopFacts();
    const p = prog(w.id);
    const r = M.scoreCard(p, Q.kind, Q.how, how, guideUsed, today(), save.round);
    if (Q.viaTap && Q.how === 'self') r.p.tapped = (r.p.tapped || 0) + 1;
    r.p.factIdx = W ? W.factIdx : p.factIdx;
    save.words[w.id] = r.p; save.stars += r.stars; persist();
    Q.stars = r.stars; Q.memNew = !p.memDate && !!r.p.memDate;
    const readIt = Q.before.writes >= 1;
    stopWriting();
    if (readIt) renderRead(); else nextCard();
  }

  // ───────────── the Challenge: write the word with no dots, then check the spelling ─────────────
  // One letter per slot on the usual top, middle, base and descender lines. Every slot is drawn from the start,
  // with vertical guidelines between them, so the student sees how many letters the word has (user request
  // 2026-12-14). If the spelling is wrong, the attempt stays up (wrong slots tinted) and the right word appears
  // underneath, letter under slot, to trace.
  let RECT = null;
  const recT = () => RECT || (RECT = window.ST.recognize.templates(GLYPHS));
  function startChallenge() {
    const ids = M.pickChallenge(active(), save.words, 5, DEBUG ? M.rng(save.round + 11) : Math.random);
    save.round++; persist();
    R = { ids, i: 0, results: [], info: [], mode: 'challenge' };
    screen = 'card';
    startChallengeCard();
  }
  function startChallengeCard() {
    const w = byId(R.ids[R.i]);
    Q = { w, kind: 'challenge', phase: 'write' };
    main.innerHTML = `<section class="trace challenge">
      <div class="tstrip">
        <canvas class="thumb" data-pic="${w.id}"></canvas>
        <div class="fact on" id="cdesc">${spans(w.def)}</div>
        ${btn('hearprompt', 'speaker', 'Hear', 'mid')}
      </div>
      <div id="stage"><canvas id="cv"></canvas></div>
      <div class="tools" id="ctools"></div>
    </section>`;
    paintPics(); renderTop();
    cv = $('#cv'); ctx = cv.getContext('2d');
    W = { challenge: true, mode: 'free', letters: w.word.replace(/\s+/g, '').split(''), cells: [], order: [], items: [], inst: [], cursor: 0, strokeIdx: 0, guide: 2, boost: false, done: false, result: null };
    W.extra = drawChallenge;
    renderChallengeTools();                                 // the buttons first, so the stage is measured at its real height
    bindCanvas(); sizeChallenge();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    later(() => speak(w.def, { el: $('#cdesc'), kind: 'def' }), 350);
  }
  function sizeChallenge() {
    const r = $('#stage').getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    W.w = Math.max(240, Math.floor(r.width)); W.h = Math.max(160, Math.floor(r.height));
    cv.width = W.w * dpr; cv.height = W.h * dpr; cv.style.width = W.w + 'px'; cv.style.height = W.h + 'px';
    W.slots = W.letters.length;                            // one slot per letter: the count is a hint
    const H = Math.floor(Math.min(SIZE_CAP[T.size] || 190, 130, (W.h - 24) / 3.2, (W.w - 40) / (W.slots * 0.95)));
    W.H = H; W.cellW = Math.round(H * 0.95);
    W.x0 = Math.round((W.w - W.slots * W.cellW) / 2);
    const gap = Math.round(0.2 * H);
    W.rowA = Math.round((W.h - (3 * H + gap)) / 2);
    W.y0 = W.rowA + Math.round(1.5 * H) + gap;            // the row under it, for tracing the right word
  }
  function renderChallengeTools() {
    const t = $('#ctools'); if (!t || !Q) return;
    const has = W && W.cells.some(c => c.length);
    if (Q.phase === 'write') t.innerHTML = btn('cundo', 'undo', 'Undo', 'mid' + (has ? '' : ' faint')) + btn('cagain', 'again', 'Again', 'mid' + (has ? '' : ' faint')) + btn('ccheck', 'check', 'Check', 'go mid' + (has ? '' : ' faint'));
    else if (Q.phase === 'retrace') t.innerHTML = btn('show', 'show', 'Show me', 'mid');
    else t.innerHTML = btn('hearword', 'speaker', 'Hear', 'mid', `data-id="${Q.w.id}"`) + btn('next', 'next', 'Next', 'go mid');
  }
  function freeStroke(pts) {
    const H = W.H, y = pts[0].y;
    if (y < W.rowA - 0.35 * H || y > W.rowA + 1.85 * H) return;      // not in the writing row
    let i = Math.floor((pts[0].x - W.x0) / W.cellW);
    // a stroke belongs to the slot it starts in (any slot; a slot left empty reads as a missing letter)
    i = Math.max(0, Math.min(i, W.slots - 1));
    while (W.cells.length <= i) W.cells.push([]);
    W.cells[i].push(pts); W.order.push(i);
    sfx.stroke(); renderChallengeTools();
  }
  function inkLine(pts, color, wd) {
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (pts.length < 3 && C.dist(pts[0], pts[pts.length - 1]) < 2) { ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, wd * 0.7, 0, 7); ctx.fill(); return; }
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
  }
  function drawInkInProgress() {
    if (ink.active && ink.pts.length) inkLine(ink.pts, COL.ink, Math.max(3.5, W.H * 0.045));
  }
  function drawChallenge() {
    const H = W.H, A = W.rowA, x0 = W.x0, cw = W.cellW, xe = x0 + W.slots * cw;
    const hl = (y, col, wd, dash) => { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(x0 - 12, y); ctx.lineTo(xe + 12, y); ctx.stroke(); ctx.setLineDash([]); };
    const lines = y => { hl(y, COL.top, 2); hl(y + H / 2, COL.mid, 2, [10, 8]); hl(y + H, COL.base, 3); hl(y + 1.5 * H, COL.desc, 2); };
    lines(A);
    if (W.mode === 'free') lines(W.y0);                      // the row under it waits, empty
    const open = W.slots;
    const next = W.mode === 'free' ? (i => (i < 0 ? W.cells.length : i))(W.cells.findIndex(c => !c.length)) : -1;
    const TINT = { ok: 'rgba(63,154,110,0.13)', wrong: 'rgba(217,97,76,0.16)', extra: 'rgba(217,97,76,0.16)' };
    for (let i = 0; i < open; i++) {
      const x = x0 + i * cw;
      const mark = W.marks && W.marks[i];
      if (mark) { ctx.fillStyle = TINT[mark]; ctx.fillRect(x + 2, A - 0.06 * H, cw - 4, 1.62 * H); }
      else if (i === next) { ctx.fillStyle = 'rgba(46,125,114,0.06)'; ctx.fillRect(x + 2, A - 0.06 * H, cw - 4, 1.62 * H); }
    }
    // the slots: vertical guidelines between letters, clear enough to count the letters by
    ctx.strokeStyle = 'rgba(110,145,145,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i <= open; i++) { const x = x0 + i * cw; ctx.beginPath(); ctx.moveTo(x, A - 0.06 * H); ctx.lineTo(x, A + 1.56 * H); ctx.stroke(); }
    if (W.mode !== 'free') for (let i = 0; i <= W.letters.length; i++) { const x = x0 + i * cw; ctx.beginPath(); ctx.moveTo(x, W.y0 - 0.06 * H); ctx.lineTo(x, W.y0 + 1.56 * H); ctx.stroke(); }
    const wd = Math.max(3.5, H * 0.045);
    W.cells.forEach((c, i) => c.forEach(st => inkLine(st, W.marks && W.marks[i] && W.marks[i] !== 'ok' ? '#b5523f' : COL.ink, wd)));
    // a missing letter: a small caret where it should go
    if (W.result && W.result.missing.length) {
      ctx.fillStyle = '#c4553f';
      W.missingAt.forEach(i => { const x = x0 + i * cw; ctx.beginPath(); ctx.moveTo(x, A + 1.6 * H); ctx.lineTo(x - 7, A + 1.6 * H + 12); ctx.lineTo(x + 7, A + 1.6 * H + 12); ctx.closePath(); ctx.fill(); });
    }
  }
  function checkChallenge() {
    const used = W.cells.map((c, i) => ({ c, i })).filter(x => x.c.length);
    if (!used.length) return;
    stopVoice();
    const H = W.H;
    const units = used.map(({ c, i }) => c.map(st => st.map(p => ({ x: (p.x - (W.x0 + i * W.cellW)) / H, y: (p.y - W.rowA) / H }))));
    const res = window.ST.recognize.word(units, Q.w.word, recT());
    W.result = res;
    W.marks = [];
    used.forEach(({ i }, k) => { W.marks[i] = res.marks[k]; });
    // where a missing letter goes: before the box that took the next target letter
    W.missingAt = res.missing.map(j => { const after = res.pairs.find(([, t]) => t > j); return after ? used[after[0]].i : (used.length ? used[used.length - 1].i + 1 : 0); });
    const p = prog(Q.w.id), r = M.scoreChallenge(p, res.right, today(), save.round);
    save.words[Q.w.id] = r.p; save.stars += r.stars; persist();
    Q.stars = r.stars; Q.right = res.right;
    V.log.push({ kind: 'check', text: res.read, right: res.right, t: Date.now() });
    if (res.right) {
      Q.phase = 'done'; W.mode = 'shown'; W.done = true;
      sfx.right();
      const st = $('#stage'); if (st) st.classList.add('glow');
      showWordInStrip();
      speak(Q.w.word, { el: $('#cdesc'), kind: 'word' });
      renderChallengeTools();
      return;
    }
    // not yet: keep the attempt up, put the right word underneath to trace
    sfx.soft();
    Q.phase = 'retrace'; W.mode = 'trace';
    W.items = W.letters.map((ch, j) => {
      const g = GLYPHS[ch], x = W.x0 + j * W.cellW + (W.cellW - g.w * H) / 2;
      return { key: ch, x, w: g.w * H, px: g.strokes.map(s => s.map(q => ({ x: x + q[0] * H, y: W.y0 + q[1] * H }))) };
    });
    W.inst = W.items.map(() => ({ retries: 0, fails: 0, inks: [], done: false }));
    W.cursor = 0; W.strokeIdx = 0; W.guide = 2; W.done = false;
    W.onDone = () => { Q.phase = 'done'; sfx.done(); showWordInStrip(); speak(Q.w.word, { el: $('#cdesc'), kind: 'word' }); renderChallengeTools(); };
    renderChallengeTools();
    speak(Q.w.word, { kind: 'word' }).then(() => { if (W && W.mode === 'trace' && !W.started2) startDemo(); });
  }
  function showWordInStrip() { const d = $('#cdesc'); if (d) { d.innerHTML = spans(Q.w.word); d.classList.add('bigword'); } }

  // ───────────── facts, read aloud while the student traces ─────────────
  const F = { run: 0, stopAfterCurrent: false };
  function stopFacts() { F.run++; F.stopAfterCurrent = false; }
  async function startFacts() {
    if (!T.facts || !W || !Q) return;
    const my = ++F.run; F.stopAfterCurrent = false;
    const pick = M.nextFacts(Q.w, W.factIdx, 3);
    W.factIdx = pick.factIdx;
    await quiet(4000);                               // never over the word's name
    for (let i = 0; i < pick.facts.length; i++) {
      if (F.run !== my || !W) return;
      while (demoOn() && F.run === my) await new Promise(r => setTimeout(r, 80)); // never over a demo
      if (F.run !== my || !W) return;
      const fact = pick.facts[i];
      W.lastFact = fact;
      const el = $('#fact'); if (!el) return;
      el.innerHTML = spans(fact); el.classList.add('on'); el.classList.remove('pre');
      const ok = await speak(fact, { el, kind: 'fact' });
      if (!ok || F.run !== my || F.stopAfterCurrent) return;
      await wait(1500);
    }
  }

  // ───────────── read it ─────────────
  function renderRead() {
    Q.phase = 'read';
    const w = Q.w;
    main.innerHTML = `<section class="read">
      <canvas class="thumb" data-pic="${w.id}"></canvas>
      <div class="sentence" id="sentence">${spans(w.sentence)}</div>
      <div class="tools">${btn('hearsentence', 'speaker', 'Hear', 'mid')}${btn('next', 'next', 'Next', 'go mid')}</div>
    </section>`;
    paintPics();
    later(() => speak(w.sentence, { el: $('#sentence'), kind: 'sentence' }), 300);
  }

  function nextCard() {
    if (!R) return;
    R.results.push(Q.stars || 1);
    // what to celebrate on the end screen, one badge per word at most
    R.info.push(Q.kind === 'challenge' ? (Q.right ? 'spelled' : null) : Q.memNew ? 'nodots' : Q.kind === 'meet' ? 'new' : null);
    R.i++;
    if (R.i >= R.ids.length) endRound(); else if (R.mode === 'challenge') startChallengeCard(); else startCard();
    renderTop();
  }
  // The end of a round: stars for the round, a short word of praise read aloud, then each word with its picture,
  // its own stars and at most one badge (New, No dots, Spelled). Tap a word to hear it. (Redesigned 2026-12-14:
  // the old screen was half empty and its coloured bars meant nothing to a student.)
  const BADGES = { new: ['sparkle', 'New'], nodots: ['show', 'No dots'], spelled: ['check', 'Spelled'] };
  const PRAISE = { 3: VOICE_LINES[0], 2: VOICE_LINES[1], 1: VOICE_LINES[2] };   // recorded: keep the lines in VOICE_LINES
  function endRound() {
    Q = null; screen = 'end';
    const mean = R.results.reduce((a, b) => a + b, 0) / R.results.length, stars = Math.max(1, Math.min(3, Math.round(mean)));
    const praise = PRAISE[stars];
    sfx.done();
    const mini = n => [1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">${icon('star')}</i>`).join('');
    main.innerHTML = `<section class="end">
      <div class="endtop">
        <div class="bigstars" aria-label="${stars} of 3 stars">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}" style="animation-delay:${(i - 1) * 0.18}s">${icon('star')}</span>`).join('')}</div>
        <div class="praise" id="praise">${spans(praise)}</div>
      </div>
      <div class="endwords">${R.ids.map((id, i) => {
        const b = BADGES[(R.info || [])[i]];
        return `<button class="ew" data-act="hearword" data-id="${id}" style="animation-delay:${0.45 + i * 0.09}s"><span class="eww">${spans(byId(id).word)}</span><canvas data-pic="${id}"></canvas><span class="ews" aria-label="${R.results[i]} of 3 stars">${mini(R.results[i])}</span>${b ? `<em class="badge b-${R.info[i]}">${icon(b[0])}${b[1]}</em>` : ''}</button>`;
      }).join('')}</div>
      <div class="homebtns">${btn('home', 'home', 'Home', 'mid')}${btn('go', 'play', 'Go', 'go mid')}</div>
    </section>`;
    paintPics();
    later(() => { if (screen === 'end') speak(praise, { el: $('#praise'), kind: 'praise' }); }, 500);
  }

  // ───────────── teacher panel and the IPP report ─────────────
  function reportRows() {
    return WORDS.map(w => {
      const p = prog(w.id);
      return { id: w.id, word: w.word, lo: w.lo, core: w.core, met: p.first || '', said: (p.said || 0) - (p.tapped || 0), tapped: p.tapped || 0, fromDef: p.saidDef || 0, choices: p.choice || 0, shown: p.shown || 0, traced: p.writes || 0, help: p.seen ? M.GUIDE_NAMES[M.guideFor(p.writes, T.fading)] : '', memory: p.memDate || '', skipped: p.skips || 0, chTries: p.chTries || 0, chRight: p.chRight || 0, chFirst: p.chFirst || '', stage: M.stage(p) };
    });
  }
  function openTeacher() {
    const d = $('#teacher');
    const sel = (id, val, opts) => `<select id="${id}">${opts.map(([v, l]) => `<option value="${v}" ${String(val) === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    const rows = reportRows();
    d.innerHTML = `<div class="tp">
      <div class="tphead"><h2>Teacher panel · ${esc(D.unit)}</h2>${btn('closeteacher', 'next', 'Close', 'sm')}</div>
      <div class="tpgrid">
        <label>Voice ${sel('t-voice', VX && T.voice !== 'device' ? 'rec' : 'device', VX ? [['rec', 'Recorded (' + esc(VX.name) + ')'], ['device', 'This device\'s voice']] : [['device', 'This device\'s voice']])}</label>
        <label>Words ${sel('t-set', T.set, [['core', 'Core words (' + WORDS.filter(w => w.core).length + ')'], ['all', 'Core + extra (' + WORDS.length + ')']])}</label>
        <label>Say it with the microphone ${sel('t-speech', T.speech ? '1' : '0', [['1', 'On (3 choices after 2 misses)'], ['0', 'Off (always 3 choices)']])}</label>
        <label>Facts while tracing ${sel('t-facts', T.facts ? '1' : '0', [['1', 'On'], ['0', 'Off']])}</label>
        <label>Writing help ${sel('t-fading', T.fading, [['auto', 'Fades with practice'], ['faint', 'Never below faint dots'], ['dots', 'Always full dots']])}</label>
        <label>Letter size ${sel('t-size', T.size, [['large', 'Large'], ['medium', 'Medium'], ['small', 'Small']])}</label>
        <label>Tracing ${sel('t-difficulty', T.difficulty, [['easy', 'Forgiving'], ['normal', 'Normal'], ['strict', 'Neat']])}</label>
        <label>Finger drawing ${sel('t-palm', T.palm ? '1' : '0', [['1', 'Ignore fingers once a stylus is used'], ['0', 'Allow fingers']])}</label>
      </div>
      <p class="tpnote">Speech recognition uses the device's own service (on iPad, Safari may send the audio to Apple to recognise it). This page stores nothing beyond this device and sends nothing. Turn the microphone off to use choices only.</p>
      <div id="report">
        <h3>IPP progress · Science 7 ${esc(D.unit)} (${esc(D.unitCode)}) · printed ${today()}</h3>
        <p class="rnote">Said = said the word aloud without help. Said later = said it without help once past the first two times (the picture and description stay; there is less help). Tapped = picked it first try with the microphone off. Choices = needed the 3 choices. Help now = the writing help next time (full dots → faint dots → start dot → from memory). From memory = first date it was traced with no dots. Spelled = Challenge: spelled right with no dots / tries.</p>
        <table><thead><tr><th>Word</th><th>LO</th><th>Met</th><th>Said</th><th>Said later</th><th>Tapped</th><th>Choices</th><th>Traced</th><th>Help now</th><th>From memory</th><th>Skipped</th><th>Spelled</th></tr></thead>
        <tbody>${rows.filter(r => T.set === 'all' || r.core || r.met).map(r => `<tr class="${r.met ? '' : 'unmet'}"><td>${esc(r.word)}${r.core ? '' : ' <small>(extra)</small>'}</td><td>${r.lo}</td><td>${r.met || '—'}</td><td>${r.said}</td><td>${r.fromDef}</td><td>${r.tapped}</td><td>${r.choices}</td><td>${r.traced}</td><td>${r.help || '—'}</td><td>${r.memory || '—'}</td><td>${r.skipped}</td><td>${r.chTries ? r.chRight + ' / ' + r.chTries : '—'}</td></tr>`).join('')}</tbody></table>
      </div>
      <div class="tpfoot"><button class="tbtn" data-act="print">Print the report</button><button class="tbtn danger" data-act="reset">Reset this device's progress</button></div>
    </div>`;
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
  }
  function closeTeacher() { const d = $('#teacher'); if (d.open && d.close) d.close(); else d.removeAttribute('open'); }
  $('#teacher').addEventListener('change', e => {
    const t = e.target, v = t.value;
    if (t.id === 't-voice') { T.voice = v; stopVoice(); }
    else if (t.id === 't-set') T.set = v;
    else if (t.id === 't-speech') T.speech = v === '1';
    else if (t.id === 't-facts') T.facts = v === '1';
    else if (t.id === 't-fading') T.fading = v;
    else if (t.id === 't-size') T.size = v;
    else if (t.id === 't-difficulty') T.difficulty = v;
    else if (t.id === 't-palm') T.palm = v === '1';
    persist();
    if (t.id === 't-set') openTeacher();
  });
  // hold the lock for 1.2 s to open
  (function bindGate() {
    const g = $('#gate'); let tm = null;
    const cancel = () => { clearTimeout(tm); tm = null; g.classList.remove('holding'); };
    g.addEventListener('pointerdown', e => { e.preventDefault(); g.classList.add('holding'); tm = setTimeout(() => { cancel(); stopVoice(); openTeacher(); }, 1200); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => g.addEventListener(n, cancel));
    g.addEventListener('contextmenu', e => e.preventDefault());
  })();

  // ───────────── taps ─────────────
  document.addEventListener('click', e => {
    // Tap word: any written word reads itself aloud
    const wd = e.target.closest('.w');
    if (wd && S.tapword && !e.target.closest('button')) { stopFacts(); speak(wd.dataset.w || wd.textContent, { el: null, kind: 'tapword' }).then(() => {}); $$('.w.lit').forEach(x => x.classList.remove('lit')); wd.classList.add('lit'); later(() => wd.classList.remove('lit'), 900); return; }
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const act = b.dataset.act;
    unlockAudio();
    // Tap word also reads a button's short label (not the microphone: it would hear itself)
    const sayLabel = () => { if (S.tapword && b.dataset.say && act !== 'listen' && act !== 'choose') speak(b.dataset.say, { kind: 'label' }); };
    if (act === 'go') { sfx.tap(); const again = screen === 'end' && R && R.mode === 'challenge'; go('card'); if (again) startChallenge(); else startRound(); renderTop(); }
    else if (act === 'home') { sayLabel(); go('home'); }
    else if (act === 'words') { sayLabel(); go('words'); }
    else if (act === 'challenge') {
      if (!challengeReady()) { sfx.soft(); shake(b); return; }
      sayLabel(); go('card'); startChallenge(); renderTop();
    }
    else if (act === 'cundo') { if (W && W.mode === 'free' && W.order.length) { const i = W.order.pop(); W.cells[i].pop(); while (W.cells.length && !W.cells[W.cells.length - 1].length) W.cells.pop(); renderChallengeTools(); } }
    else if (act === 'cagain') { if (W && W.mode === 'free') { W.cells = []; W.order = []; renderChallengeTools(); } }
    else if (act === 'ccheck') { sayLabel(); if (W && W.mode === 'free') checkChallenge(); }
    else if (act === 'hearword') { const w = byId(b.dataset.id); if (w && (prog(w.id).seen || screen === 'end' || screen === 'card')) speak(w.word, { el: b.querySelector('.wtw, span'), kind: 'word' }); }
    else if (act === 'slower' || act === 'faster') {
      S.rate = M.clampRate(S.rate + (act === 'faster' ? 1 : -1)); persist(); renderTop();
      speak(act === 'faster' ? 'Faster' : 'Slower', { kind: 'rate' });
    }
    else if (act === 'tapword') { S.tapword = !S.tapword; persist(); renderTop(); speak(S.tapword ? 'Tap word on' : 'Tap word off', { kind: 'label' }); }
    else if (act === 'listen') listen();
    else if (act === 'hearprompt') { sayLabel(); stopFacts(); if (Q && Q.kind === 'challenge') speak(Q.w.def, { el: $('#cdesc'), kind: 'def' }); else if (Q && Q.phase === 'say') speak(Q.w.def, { el: $('#prompt .desc'), kind: 'def' }); }
    else if (act === 'choose') choose(b.dataset.id, b);
    else if (act === 'hearchoice') {
      // hear a choice without picking it (the recorded voice when there is one)
      const o = byId(b.dataset.id);
      if (o && Q && Q.phase === 'say') { stopFacts(); b.classList.add('on'); speak(o.word, { kind: 'choice' }).then(() => b.classList.remove('on')); }
    }
    else if (act === 'hearfact') { stopFacts(); if (W) { if (W.lastFact) speak(W.lastFact, { el: $('#fact'), kind: 'fact-replay' }); else speak(W.text, { kind: 'word' }); } }
    else if (act === 'show') { sayLabel(); if (W && !W.done) startDemo(W.strokeIdx); }
    else if (act === 'again') {
      sayLabel();
      if (W && !W.done) { W.inst.forEach(s => { s.inks = []; s.done = false; }); W.cursor = 0; W.strokeIdx = 0; fadeInk = null; if (W.guide >= 2 || W.boost) startDemo(); }
    }
    else if (act === 'skip') { sayLabel(); if (W && !W.done) { W.done = true; finishTrace('skip'); } }
    else if (act === 'hearsentence') { if (Q) speak(Q.w.sentence, { el: $('#sentence'), kind: 'sentence' }); }
    else if (act === 'next') { sayLabel(); stopVoice(); nextCard(); }
    else if (act === 'closeteacher') closeTeacher();
    else if (act === 'print') { document.body.classList.add('printing'); window.print(); setTimeout(() => document.body.classList.remove('printing'), 500); }
    else if (act === 'reset') {
      if (DEBUG || window.confirm('Reset all progress for this unit on this device? This cannot be undone.')) {
        save.words = {}; save.stars = 0; save.round = 0; persist(); closeTeacher(); go('home');
      }
    }
  });
  let unlocked = false;
  function unlockAudio() {
    if (unlocked) return; unlocked = true;
    try { if ('speechSynthesis' in window && !DEBUG) speechSynthesis.getVoices(); } catch (e) { /* fine */ }
  }
  window.addEventListener('resize', () => { if (!W) paintPics(); });

  go('home');

  // ───────────── test hook ─────────────
  if (DEBUG) {
    window.ST.debug = {
      M, D, save: () => save, log: V.log,
      state: () => ({ screen, phase: Q && Q.phase, kind: Q && Q.kind, word: Q && Q.w.id, misses: Q && Q.misses, choices: !!(Q && Q.choices), cursor: W && W.cursor, letters: W && W.items.length, guide: W && W.guide, boost: W && W.boost, H: W && W.H, round: R && { ids: R.ids, i: R.i, results: R.results.slice(), mode: R.mode || 'say' }, rate: rate(), tapword: S.tapword, busy: V.busy, demo: demoOn() }),
      hear: alts => { if (Q && Q.phase === 'say') heard([].concat(alts)); },
      unheard: () => { stopListening(); answer({ result: 'unheard' }); },
      // the current letter's strokes in page pixels
      strokes: () => { if (!W || W.done) return null; const r = cv.getBoundingClientRect(), it = W.items[W.cursor]; return it.px.slice(W.strokeIdx).map(s => s.map(p => ({ x: p.x + r.left, y: p.y + r.top }))); },
      // the Challenge: a slot's box in page pixels (x = slot's left edge, y = top line, H = letter height)
      slot: i => { if (!W || !W.challenge) return null; const r = cv.getBoundingClientRect(); return { x: r.left + W.x0 + i * W.cellW, y: r.top + W.rowA, H: W.H, cellW: W.cellW }; },
      challenge: () => W && W.challenge ? { mode: W.mode, cells: W.cells.length, marks: W.marks || null, read: W.result && W.result.read, right: W.result && W.result.right, rowB: W.y0, rowA: W.rowA } : null,
      teacher: patch => { Object.assign(T, patch || {}); },
      speak: (text, kind) => speak(text, { kind: kind || 'line' }),
      openTeacher, closeTeacher, reportRows,
      setProgress: (id, p) => { save.words[id] = Object.assign(M.blank(), p); }
    };
  }
})();
