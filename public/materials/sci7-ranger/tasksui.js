/* Valley Ranger · tasksui.js
   The panels for the regional tasks (rules in tasks.js): R1 the survey tag card and the sort round,
   R2 the camera clips and the food-web board, R3 the grass plots and the prairie pyramid (batch 5),
   R4 the biodiversity survey plots (batch 5), R5 the Elder and the natural-or-human-caused board, R6 the
   ecosystem services match and the stewardship plan (batch 6), plus their part of the job board and the station.
   Every panel stops the clock (ui.js openPanel). */
(function (root) {
  'use strict';
  var VR = root.VR, D = VR.data, W = VR.world, T = VR.tasks;
  var G = null;
  function U() { return VR.ui; }
  function h(a, b, c) { return U().h(a, b, c); }
  function game() { return G || (G = VR.game); }

  // ── a picture for a species id, or a big emoji ──
  function pic(id, icon, w, hh) {
    if (id) return U().speciesPic(id, w, hh);
    return h('span', { class: 'vr-tpic', 'aria-hidden': 'true', text: icon || '❔', style: 'width:' + w + 'px;height:' + hh + 'px' });
  }
  function nodePic(id, w, hh) {
    var n = T.nodeOf(id);
    return n && n.icon ? pic(null, n.icon, w, hh) : pic(id, null, w, hh);
  }

  // ── R1: one survey tag ──
  function openTag(job, i) {
    var s = game().state, g = T.TAGS[i];
    if (!g) return;
    var st = T.r1Status(s);
    var body = h('div', { class: 'vr-tag' });
    if (st.tagged === 0) {
      var ex = h('div', { class: 'vr-example' }, [h('b', { text: 'Example' })]);
      T.TAG_EXAMPLES.forEach(function (e) {
        ex.appendChild(h('p', {}, [h('b', { text: e.name + ': ' + (e.b ? 'biotic' : 'abiotic') + '.' }), ' ' + e.why]));
      });
      ex.appendChild(h('p', { class: 'vr-meta', text: 'Biotic = living. Abiotic = non-living.' }));
      body.appendChild(ex);
    }
    body.appendChild(h('div', { class: 'vr-tagthing' }, [pic(g.sp, g.icon, 120, 96),
      h('div', {}, [h('h3', { text: g.name }), h('p', { text: g.look }), h('p', { class: 'vr-lead', text: 'Is it biotic or abiotic?' })])]));
    var live = h('p', { class: 'vr-signwrong', 'aria-live': 'polite' });
    var meta = h('p', { class: 'vr-meta', text: 'Tagged ' + st.tagged + ' of ' + st.of + '. A right tag on the first try: +1.' });
    var row = h('div', { class: 'vr-row' });
    var done = false;
    function answer(bio, btn) {
      if (done) return;
      var r = T.tag(s, i, bio);
      if (r.ok) {
        done = true;
        btn.classList.add('right');
        live.className = 'vr-whyok';
        live.textContent = '✓ ' + (g.b ? 'Biotic. ' : 'Abiotic. ') + r.why + (r.first ? ' +1' : '');
        if (r.first) game().addPoints(1, 'Survey tag');
        W.completeSpot(job, i);
        meta.textContent = 'Tagged ' + T.r1Status(s).tagged + ' of ' + st.of + '. A right tag on the first try: +1.';
        row.innerHTML = '';
        if (r.all) {
          job.done = true;
          if (s.tracked === job.uid) s.tracked = 'main';
          row.appendChild(h('button', { class: 'vr-btn big', text: '▶ On to the sort round', onclick: function () { U().closeById('tag'); openSort(); } }));
          row.appendChild(h('button', { class: 'vr-btn ghost', text: 'Later (it\'s on the board)', onclick: function () { U().closeById('tag'); } }));
        } else {
          var left = T.TAGS.length - T.r1Status(s).tagged;
          row.appendChild(h('button', { class: 'vr-btn big', text: 'Next flag (' + left + ' left)', onclick: function () {
            s.tracked = job.uid; U().closeById('tag'); U().go(); } }));
          row.appendChild(h('button', { class: 'vr-btn ghost', text: 'Close', onclick: function () { U().closeById('tag'); } }));
        }
        row.querySelector('button').focus();
        game().save();
      } else {
        btn.classList.add('wrong'); btn.disabled = true;
        live.className = 'vr-signwrong';
        live.textContent = 'Not quite. ' + r.why;
      }
    }
    var bBio = h('button', { class: 'vr-btn big vr-bio', text: '🌱 Biotic', onclick: function () { answer(true, bBio); } });
    var bAbio = h('button', { class: 'vr-btn big vr-abio', text: '🪨 Abiotic', onclick: function () { answer(false, bAbio); } });
    row.appendChild(bBio); row.appendChild(bAbio);
    body.appendChild(row); body.appendChild(live);
    body.appendChild(meta);
    U().openPanel('tag', 'Wetland survey', body, { icon: '🏷️', cls: 'small' });
  }

  // ── R1: the sort round (timed per card: sorting, never a calculation) ──
  var sortKeys = null;
  function openSort() {
    var s = game().state;
    var body = h('div', { class: 'vr-sort' });
    body.appendChild(h('p', { class: 'vr-lead', text: 'Sort ' + T.SORT_CARDS + ' things from the valley. Each card has ' + T.SORT_SECONDS + ' seconds.' }));
    body.appendChild(h('p', {}, [h('kbd', { text: '←' }), ' or the button: ', h('b', { text: 'Biotic' }), ' (living).  ', h('kbd', { text: '→' }), ' or the button: ', h('b', { text: 'Abiotic' }), ' (non-living).']));
    body.appendChild(h('p', { class: 'vr-meta', text: T.SORT_PASS + ' right earns the water kit. You can play again as often as you like.' }));
    body.appendChild(h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn big', text: '▶ Start', onclick: function () { play(body); } })]));
    U().openPanel('sort', 'Sort round: biotic or abiotic?', body, { icon: '🗂️', onClose: stopKeys });
    void s;
  }
  function stopKeys() { if (sortKeys) { root.removeEventListener('keydown', sortKeys, true); sortKeys = null; } }
  function play(body) {
    var s = game().state;
    var st = T.newSort(game().rand);
    var reduced = game().reduced;
    body.innerHTML = '';
    var count = h('p', { class: 'vr-meta', 'aria-live': 'off' });
    var card = h('div', { class: 'vr-sortcard', 'aria-live': 'polite' });
    var track = h('div', { class: 'vr-sorttrack', 'aria-hidden': 'true' }, [h('span', { class: 'vr-sortbar' })]);
    var bar = track.firstChild;
    var live = h('p', { class: 'vr-whyok', 'aria-live': 'polite' });
    var bBio = h('button', { class: 'vr-btn big vr-bio', text: '← 🌱 Biotic', onclick: function () { say(true); } });
    var bAbio = h('button', { class: 'vr-btn big vr-abio', text: 'Abiotic 🪨 →', onclick: function () { say(false); } });
    body.appendChild(count); body.appendChild(card); body.appendChild(track);
    body.appendChild(h('div', { class: 'vr-row vr-sortbtns' }, [bBio, bAbio]));
    body.appendChild(live);
    var t0 = 0, waiting = 0, raf = 0, lastW = -1;
    function show() {
      var c = st.cards[st.i];
      count.textContent = 'Card ' + (st.i + 1) + ' of ' + st.cards.length + ' · right so far: ' + st.right;
      card.textContent = c.t;
      t0 = performance.now(); waiting = 0;
      bBio.disabled = bAbio.disabled = false;
    }
    function say(ans) {
      if (waiting || st.over) return;
      var r = T.sortAnswer(st, ans);
      if (!r) return;
      bBio.disabled = bAbio.disabled = true;
      live.className = r.ok ? 'vr-whyok' : 'vr-signwrong';
      live.textContent = r.ok ? '✓ ' + (r.card.b ? 'Biotic.' : 'Abiotic.') : (r.timeout ? 'Time. ' : 'Not quite. ') + r.why;
      waiting = performance.now() + (r.ok ? 500 : 2200);
    }
    function loop(now) {
      if (!U().isOpen('sort')) { stopKeys(); return; }
      if (waiting) {
        if (now >= waiting) { if (st.over) { finish(); return; } show(); }
      } else {
        var f = Math.max(0, 1 - (now - t0) / (T.SORT_SECONDS * 1000));
        var w = Math.round(f * 200) / 200;
        if (w !== lastW) { bar.style.transform = 'scaleX(' + w + ')'; lastW = w; }
        if (f <= 0) say(null);
      }
      raf = root.requestAnimationFrame(loop);
    }
    function finish() {
      stopKeys();
      var r = T.sortFinish(s, st);
      body.innerHTML = '';
      body.appendChild(h('h3', { text: st.right + ' of ' + st.cards.length + ' right' }));
      var misses = st.log.filter(function (x) { return !x.ok; });
      if (misses.length) {
        body.appendChild(h('p', { class: 'vr-meta', text: 'To look at again:' }));
        var ul = h('ul', { class: 'vr-sortmiss' });
        misses.slice(0, 6).forEach(function (x) { ul.appendChild(h('li', { text: x.t + ': ' + (x.b ? 'biotic' : 'abiotic') })); });
        body.appendChild(ul);
      }
      var row = h('div', { class: 'vr-row end' });
      if (r.first) {
        if (s.gear.indexOf('waterKit') < 0) s.gear.push('waterKit');
        game().addPoints(10, 'Wetland survey');
        body.appendChild(h('p', { class: 'vr-whyok', text: 'Survey done. Sam has left you the water kit (🧪): thermometer and clarity tube. +10' }));
        row.appendChild(h('button', { class: 'vr-btn big', text: 'Done', onclick: function () { U().closeById('sort'); } }));
      } else if (r.passed) {
        body.appendChild(h('p', { class: 'vr-whyok', text: 'Passed again.' }));
        row.appendChild(h('button', { class: 'vr-btn big', text: 'Done', onclick: function () { U().closeById('sort'); } }));
      } else {
        body.appendChild(h('p', { text: T.SORT_PASS + ' right passes. Play again: the cards change each round.' }));
        row.appendChild(h('button', { class: 'vr-btn ghost', text: 'Later', onclick: function () { U().closeById('sort'); } }));
        row.appendChild(h('button', { class: 'vr-btn big', text: '↻ Play again', onclick: function () { play(body); } }));
      }
      body.appendChild(row);
      row.querySelector('button').focus();
      game().save();
      if (r.first) U().toast('🧪 Water kit: you can take creek temperature and water-quality readings now.', 'big');
    }
    stopKeys();
    sortKeys = function (e) {
      if (!U().isOpen('sort')) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); e.stopPropagation(); say(true); }
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); e.stopPropagation(); say(false); }
    };
    root.addEventListener('keydown', sortKeys, true);
    show();
    bBio.focus();
    void reduced;
    raf = root.requestAnimationFrame(loop);
    void raf;
  }

  // ── R2: after a camera step (set or check) ──
  function afterStep(job, i) {
    var s = game().state, q = T.reqOf(job);
    var finished = W.completeSpot(job, i);
    if (job.req === 'task-camset') {
      var r = T.setCam(s, i);
      U().toast('📷 ' + r.cam.name + ' set.' + (finished ? '' : ' ' + job.got.filter(Boolean).length + ' of 4.'));
      if (finished) {
        U().toast(q.done, 'big');
        var add = T.sync(s);
        if (add.length) s.tracked = add[0].uid;
        U().radio('Ranger Okafor', 'Four cameras out. They film whatever comes by, day and night. Camp through the night, then check each one for who ate what.');
      }
    } else if (job.req === 'task-plots') {
      var pr = T.clipPlot(s, i);
      U().toast('✂️ ' + pr.plot.name + ': ' + pr.plot.grams + '.' + (finished ? '' : ' ' + job.got.filter(Boolean).length + ' of 3.'));
      if (finished) {
        if (s.tracked === job.uid) s.tracked = 'main';
        U().radio('Ranger Tamsin', 'Scaled up, the lease grows about 10 000 units of energy in grass a year. Let\'s see how much of it reaches the ground squirrels and the coyotes. The pyramid board is on the job board.',
          function () { openPyramid(); });
      }
    } else if (job.req === 'task-change') {
      var ph = T.photoSite(s, i);
      if (ph) U().toast('📸 ' + ph.site.photo + (finished ? '' : ' ' + T.changeStatus(s).sites + ' of ' + T.CHANGE_SITES.length + '.'));
      if (finished) afterChangeSites(job);
    } else if (job.req === 'task-camcheck') {
      var c = T.checkCam(s, i);
      openClips(c.cam, function () {
        if (finished) {
          if (s.tracked === job.uid) s.tracked = 'main';
          U().radio('Ranger Okafor', 'Eight feeding links on film. Pin them up on the food-web board at the station, then add what else you know.',
            function () { openWeb(); });
        }
      });
    }
    game().save();
    U().refresh();
  }

  function openClips(cam, then) {
    var body = h('div', { class: 'vr-clips' });
    cam.clips.forEach(function (k, n) {
      var ab = k.link.split('>');
      body.appendChild(h('div', { class: 'vr-clip' }, [
        h('div', { class: 'vr-clippics' }, [nodePic(ab[1], 96, 76), nodePic(ab[0], 96, 76)]),
        h('div', {}, [h('p', { class: 'vr-meta', text: 'Clip ' + (n + 1) + ' · ' + D.PHASES[k.phase].toLowerCase() }), h('p', { text: k.text }),
          h('p', { class: 'vr-clipnote', text: 'Note: the ' + T.lc(T.nameOf(ab[1])) + ' eats the ' + T.lc(T.nameOf(ab[0])) + '.' })])
      ]));
    });
    body.appendChild(h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn big', text: 'Got it', onclick: function () { U().closeById('clips'); } })]));
    U().openPanel('clips', cam.name, body, { icon: '📼', onClose: then });
  }

  // ── R2: the food-web board ──
  function openWeb() {
    var s = game().state;
    T.ensure(s);
    var body = h('div', { class: 'vr-webwrap' });
    var board = h('div', { class: 'vr-web', role: 'group', 'aria-label': 'Food-web board. Pick the food, then the eater.' });
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'vr-websvg'); svg.setAttribute('aria-hidden', 'true');
    board.appendChild(svg);
    var side = h('div', { class: 'vr-webside' });
    var live = h('p', { class: 'vr-whyok', 'aria-live': 'polite' });
    var sel = null, dragFrom = null, skipClick = false;
    var btns = {};
    T.NODES.forEach(function (n) {
      var b = h('button', { class: 'vr-wnode', 'data-id': n.id, 'aria-pressed': 'false', style: 'left:' + n.x + '%;top:' + n.y + '%' },
        [nodePic(n.id, 52, 38), h('span', { text: n.name })]);
      b.addEventListener('click', function () { if (skipClick) { skipClick = false; return; } pick(n.id); });
      b.addEventListener('pointerdown', function (e) { if (e.button === 0) dragFrom = n.id; });
      btns[n.id] = b;
      board.appendChild(b);
    });
    board.addEventListener('pointerup', function (e) {
      if (!dragFrom) return;
      var el = document.elementFromPoint(e.clientX, e.clientY), t = el && el.closest ? el.closest('.vr-wnode') : null;
      var to = t && t.getAttribute('data-id');
      if (to && to !== dragFrom) { skipClick = true; select(null); link(dragFrom, to); setTimeout(function () { skipClick = false; }, 0); }
      dragFrom = null;
    });
    root.addEventListener('pointerup', function () { dragFrom = null; }, { once: true });
    function select(id) {
      if (sel && btns[sel]) btns[sel].setAttribute('aria-pressed', 'false');
      sel = id;
      if (id) btns[id].setAttribute('aria-pressed', 'true');
    }
    function pick(id) {
      if (!sel) { select(id); live.className = 'vr-meta'; live.textContent = 'Food: the ' + T.lc(T.nameOf(id)) + '. Now pick what eats it.'; return; }
      if (sel === id) { select(null); live.textContent = ''; return; }
      var a = sel; select(null); link(a, id);
    }
    function link(a, b) {
      var r = T.addLink(s, a, b);
      live.className = r.ok ? 'vr-whyok' : 'vr-signwrong';
      live.textContent = (r.ok ? '✓ ' : r.have ? '' : 'Not quite. ') + r.why;
      draw(); status();
      if (r.done) {
        if (s.gear.indexOf('trailCam') < 0) s.gear.push('trailCam');
        game().addPoints(10, 'Food-web board');
        U().toast('📷 The trail camera is yours: shy animals by day, and links for the board.', 'big');
        live.className = 'vr-whyok';
        live.textContent = 'Board done. Ranger Okafor gives you a trail camera to keep. +10';
      }
      game().save();
    }
    // Each node sits at its % place, kept inside the board (small screens).
    var at = {};
    function place() {
      var bw = board.clientWidth, bh = board.clientHeight;
      T.NODES.forEach(function (n) {
        var b = btns[n.id], hw = b.offsetWidth / 2 + 3, hh = b.offsetHeight / 2 + 3;
        var x = Math.max(hw, Math.min(bw - hw, n.x / 100 * bw)), y = Math.max(hh, Math.min(bh - hh, n.y / 100 * bh));
        at[n.id] = { x: x, y: y };
        b.style.left = Math.round(x) + 'px'; b.style.top = Math.round(y) + 'px';
      });
    }
    function center(id) {
      var b = btns[id];
      return { x: at[id].x, y: at[id].y, rx: b.offsetWidth / 2 + 4, ry: b.offsetHeight / 2 + 4 };
    }
    function draw() {
      var bw = board.clientWidth, bh = board.clientHeight;
      place();
      svg.setAttribute('viewBox', '0 0 ' + bw + ' ' + bh);
      svg.setAttribute('width', bw); svg.setAttribute('height', bh);
      var out = '<defs><marker id="vr-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1f2a24"/></marker>' +
        '<marker id="vr-ahx" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#047857"/></marker>' +
        '<marker id="vr-ahd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#8a5a2b"/></marker></defs>';
      var links = Object.keys(s.tasks.web.links), under = '';
      if (links.indexOf(T.EXAMPLE_LINK) < 0) links.unshift(T.EXAMPLE_LINK);
      links.forEach(function (k) {
        var ab = k.split('>'), A = center(ab[0]), B = center(ab[1]);
        var dx = B.x - A.x, dy = B.y - A.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
        function cut(P) { var tx = Math.abs(dx / L) > 1e-6 ? P.rx / Math.abs(dx / L) : 1e9, ty = Math.abs(dy / L) > 1e-6 ? P.ry / Math.abs(dy / L) : 1e9; return Math.min(tx, ty); }
        var a0 = cut(A), b0 = cut(B);
        if (a0 + b0 >= L) return;
        var x1 = A.x + dx / L * a0, y1 = A.y + dy / L * a0, x2 = B.x - dx / L * b0, y2 = B.y - dy / L * b0;
        var ex = k === T.EXAMPLE_LINK && !s.tasks.web.links[k], dec = ab[1] === T.DECOMPOSER;
        var xy = 'x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"';
        under += '<line ' + xy + ' stroke="#fbfaf5" stroke-width="7" stroke-linecap="round"/>';
        out += '<line class="vr-wl' + (dec ? ' dec' : '') + '" ' + xy + ' stroke="' + (ex ? '#047857' : dec ? '#8a5a2b' : '#1f2a24') +
          '" stroke-width="2.5"' + (ex || dec ? ' stroke-dasharray="6 4"' : '') + ' marker-end="url(#' + (ex ? 'vr-ahx' : dec ? 'vr-ahd' : 'vr-ah') + ')"/>';
      });
      var cut0 = out.indexOf('</defs>') + 7;
      svg.innerHTML = out.slice(0, cut0) + under + out.slice(cut0);
    }
    function status() {
      var st = T.webStatus(s), seen = T.seenLinks(s);
      side.innerHTML = '';
      side.appendChild(h('p', { class: 'vr-example' }, [h('b', { text: 'Example: ' }), 'Fescue → Grasshopper (green, dashed). The arrow goes from the food to the eater: energy flows into the eater. Arrows into the fungi are brown: dead things feed the decomposers.']));
      side.appendChild(h('h3', { text: 'From your cameras (' + st.camDrawn + ' of ' + st.camNeed + ')' }));
      var ul = h('ul', { class: 'vr-weblist' });
      var unseen = 0;
      st.cam.forEach(function (k) {
        var ab = k.split('>'), on = !!s.tasks.web.links[k], known = seen.indexOf(k) >= 0;
        if (!known && !on) { unseen++; return; }
        ul.appendChild(h('li', { class: on ? 'on' : '' }, [h('span', { 'aria-hidden': 'true', text: on ? '✅ ' : '○ ' }),
          T.nameOf(ab[0]) + ' → ' + T.nameOf(ab[1])]));
      });
      if (unseen) ul.appendChild(h('li', { text: '○ ' + unseen + ' clip' + (unseen > 1 ? 's' : '') + ' not checked yet' }));
      side.appendChild(ul);
      side.appendChild(h('p', {}, [h('b', { text: 'Your own links: ' + Math.min(st.extra, st.extraNeed) + ' of ' + st.extraNeed }), st.extra > st.extraNeed ? ' (+' + (st.extra - st.extraNeed) + ' more)' : '']));
      if (st.finished) side.appendChild(h('p', { class: 'vr-whyok', text: '✓ Board done. Keep adding links if you like.' }));
    }
    body.appendChild(board);
    body.appendChild(h('div', { class: 'vr-webfoot' }, [live, side]));
    U().openPanel('web', 'Food-web board', body, { icon: '🕸️', cls: 'wide vr-webpanel', focus: '.vr-wnode' });
    live.className = 'vr-meta';
    live.textContent = 'Pick the food, then the eater (or drag from the food to the eater).';
    draw(); status();
    root.requestAnimationFrame(draw);
  }

  // ── a typed-number row with a Check button and a line for the reply (pyramid and survey) ──
  function numRow(label, picEl, done, check) {
    var inp = h('input', { type: 'text', inputmode: 'numeric', class: 'vr-num', 'aria-label': label, autocomplete: 'off' });
    var say = h('p', { class: 'vr-numsay', 'aria-live': 'polite' });
    var btn = h('button', { class: 'vr-btn', text: 'Check', onclick: function () { go(); } });
    function go() {
      var r = check(inp.value);
      if (!r) return;
      if (r.bad) { say.className = 'vr-numsay vr-signwrong'; say.textContent = r.hint; return; }
      if (r.ok) { say.className = 'vr-numsay vr-whyok'; say.textContent = 'Right.' + (r.firstTry ? ' First try.' : '') + (r.why ? ' ' + r.why : ''); }
      else if (r.closed) { say.className = 'vr-numsay vr-signwrong'; say.textContent = 'Not quite. ' + (r.why || ''); }
      else { say.className = 'vr-numsay vr-signwrong'; say.textContent = 'Not quite. ' + r.hint + ' One more try.'; }
      if (r.closed) { inp.disabled = true; btn.disabled = true; }
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); go(); } });
    if (done) { inp.value = done.value; inp.disabled = true; btn.disabled = true; say.className = 'vr-numsay ' + (done.right ? 'vr-whyok' : 'vr-signwrong'); say.textContent = done.right ? 'Right.' : 'Answer: ' + done.value + '.'; }
    return h('div', { class: 'vr-numrow' }, [picEl || '', h('label', { text: label }), h('div', { class: 'vr-numin' }, [inp, btn]), say]);
  }

  // ── R3: the prairie pyramid ──
  function openPyramid() {
    var s = game().state, body = h('div', { class: 'vr-pyr' });
    function render() {
      body.innerHTML = '';
      var st = T.pyrStatus(s), t = T.ensure(s);
      body.appendChild(h('p', { class: 'vr-lead', text: 'Energy pyramid for the grazing lease. Type how much energy reaches each level. No timer; two tries a box.' }));
      var ex = h('div', { class: 'vr-example' }, [h('b', { text: 'Example' })]);
      T.PYR_EXAMPLE.rows.slice().reverse().forEach(function (r) { ex.appendChild(h('p', { text: r[0] + ': ' + r[1] + ' units' })); });
      ex.appendChild(h('p', { class: 'vr-meta', text: T.PYR_EXAMPLE.note }));
      body.appendChild(ex);
      var pyr = h('div', { class: 'vr-pyrstack', role: 'group', 'aria-label': 'Energy pyramid, top level first' });
      T.PYR.rows.slice().reverse().forEach(function (r, k) {
        var e = t.pyr.rows[r.id];
        var done = e && e.done ? { value: r.answer.toLocaleString('en-CA').replace(/,/g, '\u00a0'), right: e.right } : null;
        var row = numRow(r.name + ': energy units', pic(r.sp || null, r.icon, 52, 44), done, function (v) {
          var res = T.pyrAnswer(s, r.id, v);
          if (res && res.ok && res.firstTry && !res.already) game().addPoints(5, 'Pyramid: ' + r.id);
          if (res && res.closed) setTimeout(render, 900);
          return res;
        });
        row.classList.add('lvl' + (T.PYR.rows.length - k));
        pyr.appendChild(row);
      });
      pyr.appendChild(h('div', { class: 'vr-numrow lvl0' }, [pic(T.PYR.base.sp, null, 52, 44), h('label', { text: T.PYR.base.name }), h('b', { class: 'vr-pyrbase', text: T.PYR.base.value.toLocaleString('en-CA').replace(/,/g, '\u00a0') + ' units' })]));
      body.appendChild(pyr);
      body.appendChild(h('p', { class: 'vr-meta', text: 'The bars are not to scale: drawn to scale, the top bar would be a hundredth of the bottom one.' }));
      if (st.rowsDone) {
        var f = T.PYR.follow, live = h('p', { class: 'vr-signwrong', 'aria-live': 'polite' });
        body.appendChild(h('h3', { text: f.q }));
        var opts = [{ t: f.right, ok: true }].concat(f.wrong.map(function (w) { return { t: w[0] }; }));
        var r0 = VR.model.rng(s.seed + 303);
        for (var i = opts.length - 1; i > 0; i--) { var k = Math.floor(r0() * (i + 1)); var tmp = opts[i]; opts[i] = opts[k]; opts[k] = tmp; }
        var list = h('div', { class: 'vr-why' });
        opts.forEach(function (o) {
          var done = t.pyr.follow && t.pyr.follow.done;
          list.appendChild(h('button', { class: 'vr-btn ghost vr-whyopt' + (done && o.ok ? ' right' : ''), text: o.t, disabled: done && !o.ok ? true : null, onclick: function (ev) {
            if (t.pyr.follow && t.pyr.follow.done) return;
            var r = T.pyrFollow(s, o.t);
            if (r.ok) { ev.currentTarget.classList.add('right'); live.className = 'vr-whyok'; live.textContent = 'Right.' + (r.firstTry ? ' +5 for the first try.' : ''); if (r.firstTry) game().addPoints(5, 'Pyramid: where the energy went'); setTimeout(render, 900); }
            else { ev.currentTarget.classList.add('wrong'); ev.currentTarget.disabled = true; live.textContent = 'Not quite. ' + r.why; }
          } }));
        });
        body.appendChild(list); body.appendChild(live);
      }
      var row2 = h('div', { class: 'vr-row end' });
      if (st.ready && !st.finished) row2.appendChild(h('button', { class: 'vr-btn big', text: '✓ Pin it up', onclick: function () {
        if (T.pyrFinish(s)) {
          game().addPoints(10, 'Prairie pyramid');
          U().toast(T.ensure(s).pyr.perfect ? 'Prairie pyramid done, every value right first try.' : 'Prairie pyramid done.', 'big');
          game().save();
        }
        U().closeById('pyramid'); U().refresh();
      } }));
      else row2.appendChild(h('button', { class: 'vr-btn ghost', text: st.finished ? 'Close' : 'Later (it\'s on the board)', onclick: function () { U().closeById('pyramid'); } }));
      body.appendChild(row2);
    }
    render();
    U().openPanel('pyramid', 'Prairie pyramid', body, { icon: '🔺', cls: 'wide' });
  }

  // ── R4: one biodiversity survey plot ──
  function openPlot(job, i) {
    var s = game().state, p = T.BIO_PLOTS[i];
    if (!p) return;
    var body = h('div', { class: 'vr-bioplot' });
    function render() {
      body.innerHTML = '';
      var t = T.ensure(s), e = t.bio.plots[p.id] || {};
      body.appendChild(h('p', { class: 'vr-lead', text: p.look }));
      if (!Object.keys(t.bio.plots).length) {
        var ex = h('div', { class: 'vr-example' }, [h('b', { text: 'Example' })]);
        var exg = h('div', { class: 'vr-biogrid small' });
        T.BIO_EXAMPLE.items.forEach(function (it) { for (var n = 0; n < it.n; n++) exg.appendChild(pic(it.sp || null, it.icon, 46, 40)); });
        ex.appendChild(exg); ex.appendChild(h('p', { class: 'vr-meta', text: T.BIO_EXAMPLE.note }));
        body.appendChild(ex);
      }
      // the plot: every living thing, in a seeded jumble
      var tiles = [];
      p.items.forEach(function (it) { for (var n = 0; n < it.n; n++) tiles.push(it); });
      var r = VR.model.rng(s.seed + i * 977);
      for (var k = tiles.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)); var tmp = tiles[k]; tiles[k] = tiles[j]; tiles[j] = tmp; }
      var grid = h('div', { class: 'vr-biogrid', role: 'img', 'aria-label': p.name + ': ' + p.items.map(function (it) { return it.n + ' ' + it.name; }).join(', ') });
      tiles.forEach(function (it) { var c = pic(it.sp || null, it.icon, 64, 54); c.setAttribute('title', it.name); grid.appendChild(c); });
      body.appendChild(grid);
      ['kinds', 'total'].forEach(function (which) {
        var f = e[which];
        var ans = which === 'kinds' ? T.plotKinds(p) : T.plotTotal(p);
        var done = f && f.done ? { value: String(ans), right: f.right } : null;
        body.appendChild(numRow(which === 'kinds' ? 'How many kinds of living things?' : 'How many living things in all?', null, done, function (v) {
          var res = T.bioAnswer(s, p.id, which, v);
          if (res && res.ok && res.firstTry && !res.already) game().addPoints(2, 'Survey count');
          if (res && res.closed) setTimeout(after, 900);
          return res;
        }));
      });
      function after() {
        var t2 = T.ensure(s), e2 = t2.bio.plots[p.id] || {};
        if (e2.kinds && e2.kinds.done && e2.total && e2.total.done && !job.got[i]) {
          W.completeSpot(job, i);
          if (job.done && s.tracked === job.uid) s.tracked = 'main';
          U().toast(T.bioPlotsDone(s) ? 'Both plots counted.' : p.name + ' counted. One plot to go.');
          game().save();
        }
        render();
      }
      if (T.bioPlotsDone(s)) compare(body);
      var row = h('div', { class: 'vr-row end' });
      var st = T.bioStatus(s);
      if (st.plotsDone && st.compare && !st.finished) row.appendChild(h('button', { class: 'vr-btn big', text: '✓ Send in the survey', onclick: function () {
        if (T.bioFinish(s)) { game().addPoints(10, 'Biodiversity survey'); U().toast('Biodiversity survey sent to Ranger Lindqvist.', 'big'); game().save(); }
        U().closeById('bioplot'); U().refresh();
      } }));
      else row.appendChild(h('button', { class: 'vr-btn ghost', text: 'Close', onclick: function () { U().closeById('bioplot'); } }));
      body.appendChild(row);
    }
    function compare(into) {
      var t = T.ensure(s), c = T.BIO_COMPARE, live = h('p', { class: 'vr-signwrong', 'aria-live': 'polite' });
      var counts = T.BIO_PLOTS.map(function (q) { return q.name + ': ' + T.plotKinds(q) + ' kinds, ' + T.plotTotal(q) + ' living things'; }).join(' · ');
      into.appendChild(h('h3', { text: c.q }));
      into.appendChild(h('p', { class: 'vr-meta', text: counts }));
      var list = h('div', { class: 'vr-why' });
      c.opts.forEach(function (o) {
        var done = t.bio.compare && t.bio.compare.done;
        list.appendChild(h('button', { class: 'vr-btn ghost vr-whyopt' + (done && o.ok ? ' right' : ''), text: o.t, disabled: done && !o.ok ? true : null, onclick: function (ev) {
          if (t.bio.compare && t.bio.compare.done) return;
          var r = T.bioCompare(s, o.id);
          if (r.ok) { ev.currentTarget.classList.add('right'); live.className = 'vr-whyok'; live.textContent = 'Right.' + (r.firstTry ? ' +5 for the first try.' : ''); if (r.firstTry) game().addPoints(5, 'Biodiversity: kinds, not numbers'); setTimeout(render, 900); }
          else { ev.currentTarget.classList.add('wrong'); ev.currentTarget.disabled = true; live.textContent = 'Not quite. ' + r.why; }
        } }));
      });
      into.appendChild(list); into.appendChild(live);
    }
    render();
    U().openPanel('bioplot', p.name, body, { icon: '🔢', cls: 'wide' });
  }

  // ── R5: the Elder at the edge of the burn (design §19) ──
  function personPic(id, w, hh) {
    var c = h('canvas', { class: 'vr-sppic', width: w * 2, height: hh * 2, 'aria-hidden': 'true' });
    c.style.width = w + 'px'; c.style.height = hh + 'px';
    var ctx = c.getContext('2d'); ctx.scale(2, 2);
    if (VR.art) VR.art.person(ctx, id, w / 2, hh - 6, Math.min(1.2, (hh - 12) / 110));
    return c;
  }
  // The burn plots, from the model: fuel and fireweed before the fire and now.
  function burnData(s) {
    var m = s.model, f = m.events && m.events.fires && m.events.fires[0];
    if (!f || !m.reg[5]) return null;
    var before = m.history.filter(function (x) { return x.step === f.step - 1 && x.mt && x.mt[5]; })[0];
    var b = before ? before.mt[5] : { fuel: 72, fireweed: 16 };
    var now = m.reg[5];
    return { fuel: [Math.round(b.fuel), Math.round(now.mt.fuel)], fireweed: [Math.round(b.fireweed || 0), Math.round(now.a.fireweed !== undefined ? now.a.fireweed : now.mt.fireweed || 0)], area: Math.round(now.mt.burnArea) };
  }
  function openElder(job, i) {
    var s = game().state, body = h('div', { class: 'vr-elder' });
    body.appendChild(h('div', { class: 'vr-tagthing' }, [personPic('elder', 110, 130), h('div', {},
      [h('p', { class: 'vr-lead', text: 'The Elder is sitting on a log at the edge of the burn, watching it.' })].concat(
        T.ELDER.lines.map(function (l) { return h('p', { class: 'vr-say', text: '“' + l + '”' }); })))]));
    var d = burnData(s);
    if (d) {
      var box = h('div', { class: 'vr-example' }, [h('b', { text: 'Ranger Haldane\'s burn plots' })]);
      box.appendChild(h('p', { text: 'Fuel on the forest floor: ' + d.fuel[0] + ' before the fire → ' + d.fuel[1] + ' now.' }));
      box.appendChild(h('p', { text: 'Fireweed: ' + d.fireweed[0] + ' before → ' + d.fireweed[1] + ' now, on ' + d.area + '% of the backcountry that burned.' }));
      box.appendChild(h('p', { class: 'vr-meta', text: 'Ranger Haldane: ' + T.ELDER.haldane }));
      body.appendChild(box);
    }
    body.appendChild(h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn big', text: 'Thank the Elder', onclick: function () {
      U().closeById('elder');
      var first = !T.ensure(s).chg.elder;
      var all = T.elderHeard(s);
      if (job && !job.got[i]) { W.completeSpot(job, i); if (first) U().toast('💬 You talked with the Elder.' + (all ? '' : ' ' + T.changeStatus(s).sites + ' of ' + T.CHANGE_SITES.length + '.')); }
      if (all && job && job.done) afterChangeSites(job);
      game().save(); U().refresh();
    } })]));
    U().openPanel('elder', 'The Elder', body, { icon: '🔥', cls: 'wide' });
  }
  function afterChangeSites(job) {
    var s = game().state;
    if (s.tracked === job.uid) s.tracked = 'main';
    U().radio('Ranger Haldane', 'Good photos. Some of these changes came with the weather and the animals, and some came with us. Let\'s sort them out. The board is on the job board.',
      function () { openChange(); });
  }

  // ── R5: natural or human-caused? ──
  function openChange() {
    var s = game().state, body = h('div', { class: 'vr-change' });
    function render() {
      body.innerHTML = '';
      var t = T.ensure(s), st = T.changeStatus(s);
      body.appendChild(h('p', { class: 'vr-lead', text: 'Did nature or people cause each change in Ghost Pine? Sort all ten. No timer.' }));
      var ex = h('div', { class: 'vr-example' }, [h('b', { text: 'Example' })]);
      T.CHANGE_EXAMPLES.forEach(function (e) { ex.appendChild(h('p', {}, [h('b', { text: e.t + ': ' + (e.nat ? 'natural' : 'human-caused') + '.' }), ' ' + e.why])); });
      body.appendChild(ex);
      var list = h('div', { class: 'vr-chglist' });
      T.CHANGES.forEach(function (c) {
        var e = t.chg.picks[c.id], say = h('p', { class: 'vr-meta', 'aria-live': 'polite' });
        if (e && e.done) { say.className = e.ok ? 'vr-whyok' : 'vr-signwrong'; say.textContent = (e.ok ? 'Right. ' : 'It\'s ' + (c.nat ? 'natural' : 'human-caused') + '. ') + c.why; }
        function btn(nat, label) {
          var picked = e && e.done && c.nat === nat;
          return h('button', { class: 'vr-btn ghost' + (picked ? ' right' : ''), text: label, disabled: e && e.done ? true : null, onclick: function () {
            var r = T.changePick(s, c.id, nat);
            if (r.ok && r.firstTry) game().addPoints(1, 'Natural or human-caused');
            game().save(); render();
          } });
        }
        list.appendChild(h('div', { class: 'vr-chgrow' }, [h('span', { class: 'vr-ji', 'aria-hidden': 'true', text: c.icon }),
          h('div', { class: 'vr-jt' }, [h('p', { class: 'vr-jtitle', text: c.t }), say]),
          h('div', { class: 'vr-chgbtns' }, [btn(true, '🌩️ Natural'), btn(false, '🧍 Human-caused')])]));
      });
      body.appendChild(list);
      if (st.allSorted && !st.finished) {
        body.appendChild(h('h3', { text: 'Ranger log' }));
        var ta = h('textarea', { class: 'vr-note', rows: 3, 'aria-label': T.CHANGE_LOG, placeholder: T.CHANGE_LOG });
        var warn = h('p', { class: 'vr-meta', 'aria-live': 'polite' });
        body.appendChild(h('p', { text: T.CHANGE_LOG })); body.appendChild(ta); body.appendChild(warn);
        body.appendChild(h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn big', text: '✓ File it', onclick: function () {
          if (!T.changeFinish(s, ta.value)) { warn.textContent = 'Write a sentence or two: one natural change, one human-caused, and which was harder to recover from.'; return; }
          game().addPoints(10, 'Changes in the valley');
          U().toast('Ranger log filed: ' + st.firstTry + ' of ' + st.total + ' sorted right first try.', 'big');
          game().save(); U().closeById('change'); U().refresh();
        } })]));
      } else body.appendChild(h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn ghost', text: st.finished ? 'Close' : 'Later (it\'s on the board)', onclick: function () { U().closeById('change'); } })]));
    }
    render();
    U().openPanel('change', 'Natural or human-caused?', body, { icon: '🔀', cls: 'wide' });
  }

  // ── R6: the ecosystem services match ──
  function openServices() {
    var s = game().state, body = h('div', { class: 'vr-change' });
    function render() {
      body.innerHTML = '';
      var t = T.ensure(s), st = T.serviceStatus(s);
      body.appendChild(h('p', { class: 'vr-lead', text: 'Ecosystem services: what the valley gives people for free. Match each one to its type. Two tries each.' }));
      var ex = h('div', { class: 'vr-example' }, [h('b', { text: 'Example' }), h('p', {}, [h('b', { text: T.SERVICE_EXAMPLE.t + ': provisioning.' }), ' ' + T.SERVICE_EXAMPLE.why])]);
      ex.appendChild(h('p', { class: 'vr-meta', text: T.SERVICE_TYPES.map(function (y) { return y.name + ' = ' + y.note; }).join(' · ') }));
      body.appendChild(ex);
      var list = h('div', { class: 'vr-chglist' });
      T.SERVICES.forEach(function (v) {
        var e = t.svc.picks[v.id], closed = e && (e.done || e.tries >= 2);
        var say = h('p', { class: 'vr-meta', 'aria-live': 'polite' });
        if (e && e.done) { say.className = 'vr-whyok'; say.textContent = (e.ok ? 'Right. ' : 'Right on the second try. ') + v.why; }
        else if (closed) { say.className = 'vr-signwrong'; say.textContent = 'It\'s ' + v.type + '. ' + v.why; }
        else if (e && e.tries) { say.className = 'vr-signwrong'; say.textContent = 'Not ' + e.typesTried[e.typesTried.length - 1] + '. One more try.'; }
        var btns = h('div', { class: 'vr-chgbtns four' });
        T.SERVICE_TYPES.forEach(function (y) {
          var tried = e && e.typesTried.indexOf(y.id) >= 0;
          btns.appendChild(h('button', { class: 'vr-btn ghost' + (closed && v.type === y.id ? ' right' : tried && v.type !== y.id ? ' wrong' : ''), text: y.name,
            disabled: closed || tried ? true : null, onclick: function () {
              var r = T.servicePick(s, v.id, y.id);
              if (r && r.ok && r.firstTry) game().addPoints(1, 'Ecosystem services');
              game().save(); render();
            } }));
        });
        list.appendChild(h('div', { class: 'vr-chgrow' }, [h('span', { class: 'vr-ji', 'aria-hidden': 'true', text: v.icon }),
          h('div', { class: 'vr-jt' }, [h('p', { class: 'vr-jtitle', text: v.t }), say]), btns]));
      });
      body.appendChild(list);
      var row = h('div', { class: 'vr-row end' });
      if (st.allClosed && !st.finished) row.appendChild(h('button', { class: 'vr-btn big', text: '✓ Done', onclick: function () {
        if (T.serviceFinish(s)) { game().addPoints(5, 'Ecosystem services match'); U().toast('Services matched: ' + st.firstTry + ' of ' + st.total + ' first try. The stewardship plan opens after ' + T.PLAN_SEASONS + ' seasons of Rockies evidence.', 'big'); game().save(); }
        U().closeById('services'); U().refresh();
      } }));
      else row.appendChild(h('button', { class: 'vr-btn ghost', text: st.finished ? 'Close' : 'Later (it\'s on the board)', onclick: function () { U().closeById('services'); } }));
      body.appendChild(row);
    }
    render();
    U().openPanel('services', 'Ecosystem services', body, { icon: '🎁', cls: 'wide' });
  }

  // ── R6: the Ghost Pine Stewardship Plan ──
  function openPlan() {
    var s = game().state, body = h('div', { class: 'vr-change' }), pickSvc = null;
    function render() {
      body.innerHTML = '';
      var t = T.ensure(s), st = T.planStatus(s), p = t.plan;
      body.appendChild(h('p', { class: 'vr-lead', text: 'The Ghost Pine Stewardship Plan: what we protect, and the evidence from your own seasons.' }));
      // 1. a service, backed by a trend card
      body.appendChild(h('h3', { text: '1. A service we protect, with your evidence' }));
      if (p.evidence) {
        var sv = T.SERVICES.filter(function (x) { return x.id === p.service; })[0];
        body.appendChild(h('p', { class: 'vr-whyok', text: sv.t + '. Evidence: ' + p.evidence.name + ' (' + p.evidence.region + ') ' + p.evidence.from + ' → ' + p.evidence.to + ' over ' + p.evidence.seasons + ' seasons.' }));
      } else {
        var svcRow = h('div', { class: 'vr-chgbtns wrap' });
        T.planServices(s).forEach(function (v) {
          svcRow.appendChild(h('button', { class: 'vr-btn ghost' + (pickSvc === v.id ? ' right' : ''), text: v.icon + ' ' + v.t, onclick: function () { pickSvc = v.id; render(); } }));
        });
        body.appendChild(svcRow);
        if (pickSvc) {
          var live = h('p', { class: 'vr-signwrong', 'aria-live': 'polite' });
          body.appendChild(h('p', { class: 'vr-meta', text: 'Pick the trend card that shows it. Your cards: first season held → now.' }));
          var cards = h('div', { class: 'vr-chgbtns wrap' });
          T.evidenceCards(s).forEach(function (c) {
            cards.appendChild(h('button', { class: 'vr-btn ghost vr-evcard', text: c.name + ' · ' + c.region + ' · ' + c.from + ' → ' + c.to, onclick: function (ev) {
              var r = T.planEvidence(s, pickSvc, c.id);
              if (r && r.ok) { game().save(); render(); } else if (r) { ev.currentTarget.classList.add('wrong'); live.textContent = r.why; }
            } }));
          });
          body.appendChild(cards); body.appendChild(live);
        }
      }
      // 2–3. a principle and fire
      ['principle', 'fire'].forEach(function (part, k) {
        var P = T.PLAN[part], e = p[part];
        body.appendChild(h('h3', { text: (k + 2) + '. ' + P.q }));
        var live2 = h('p', { class: 'vr-signwrong', 'aria-live': 'polite' });
        var list = h('div', { class: 'vr-why' });
        P.opts.forEach(function (o) {
          var done = e && e.done;
          list.appendChild(h('button', { class: 'vr-btn ghost vr-whyopt' + (done && o.ok ? ' right' : ''), text: o.t, disabled: done && !o.ok ? true : null, onclick: function (ev) {
            if (p[part] && p[part].done) return;
            var r = T.planChoice(s, part, o.id);
            if (r.ok) { game().save(); render(); } else { ev.currentTarget.classList.add('wrong'); ev.currentTarget.disabled = true; live2.textContent = 'Not for this plan. ' + r.why; }
          } }));
        });
        body.appendChild(list); body.appendChild(live2);
      });
      // 4. one sentence
      body.appendChild(h('h3', { text: '4. ' + T.PLAN.sentence }));
      var ta = h('textarea', { class: 'vr-note', rows: 2, 'aria-label': T.PLAN.sentence, placeholder: 'For example: keep the campground back from the water, because…' });
      if (st.finished) { ta.value = p.sentence; ta.disabled = true; }
      var warn = h('p', { class: 'vr-meta', 'aria-live': 'polite' });
      body.appendChild(ta); body.appendChild(warn);
      var row = h('div', { class: 'vr-row end' });
      if (!st.finished) row.appendChild(h('button', { class: 'vr-btn big', text: '✓ Send the plan to council', onclick: function () {
        var st2 = T.planStatus(s);
        if (!st2.service || !st2.principle || !st2.fire) { warn.textContent = 'Finish parts 1 to 3 first.'; return; }
        if (!T.planFinish(s, ta.value)) { warn.textContent = 'Write one full sentence for the council.'; return; }
        game().addPoints(10, 'Stewardship plan');
        U().toast('The Ghost Pine Stewardship Plan is with the Pine Bend council.', 'big');
        game().save(); U().closeById('plan'); U().refresh();
      } }));
      row.appendChild(h('button', { class: 'vr-btn ghost', text: st.finished ? 'Close' : 'Later', onclick: function () { U().closeById('plan'); } }));
      body.appendChild(row);
    }
    render();
    U().openPanel('plan', 'Ghost Pine Stewardship Plan', body, { icon: '📜', cls: 'wide' });
  }

  // ── the job board's "Regional tasks" items with no field spot (the sort round, the web board) ──
  // The board-launched regional tasks as plain specs: [icon, title, who, text, label, fn].
  function specs(onDone) {
    var s = game().state, out = [];
    var r1 = T.r1Status(s);
    if (r1.sortOpen) out.push(spec('🗂️', 'Wetland survey: the sort round', 'Sam', 'Sort 20 things: biotic or abiotic. ' + T.SORT_PASS + ' right earns the water kit.' + (r1.best ? ' Best so far: ' + r1.best + '.' : ''),
      '▶ Start', function () { onDone(); openSort(); }));
    var w = T.webStatus(s);
    if (w.open && !w.finished) out.push(spec('🕸️', 'Build the food web', 'Ranger Okafor', 'Draw the 8 camera links and 4 of your own: from the food to the eater. ' + (w.camDrawn + Math.min(w.extra, w.extraNeed)) + ' of 12 so far.',
      '▶ Open', function () { onDone(); openWeb(); }));
    var py = T.pyrStatus(s);
    if (py.open && !py.finished) out.push(spec('🔺', 'Prairie pyramid', 'Ranger Tamsin', 'How much of the grass\'s 10 000 units of energy reaches the ground squirrels and the coyotes? No timer.',
      '▶ Open', function () { onDone(); openPyramid(); }));
    var bs = T.bioStatus(s);
    if (bs.plotsDone && !bs.finished) out.push(spec('🔢', 'Biodiversity survey: compare the plots', 'Ranger Lindqvist', 'Both plots are counted. Which has more biodiversity?',
      '▶ Open', function () { onDone(); var j = s.jobs.filter(function (q) { return q.req === 'task-bio'; }).pop(); openPlot(j || { got: [true, true], spots: [], done: true }, 1); }));
    var cs = T.changeStatus(s);
    if (cs.open && !cs.finished) out.push(spec('🔀', 'Natural or human-caused?', 'Ranger Haldane', 'Sort ten changes in Ghost Pine, then write the ranger log. ' + cs.sorted + ' of ' + cs.total + ' sorted.',
      '▶ Open', function () { onDone(); openChange(); }));
    var sv = T.serviceStatus(s);
    if (s.held.indexOf(6) >= 0 && !sv.finished) out.push(spec('🎁', 'Ecosystem services', 'Ranger Moreau', 'What does the valley give people for free? Match ' + sv.total + ' services to their type. ' + sv.closed + ' of ' + sv.total + ' done.',
      '▶ Open', function () { onDone(); openServices(); }));
    var pl = T.planStatus(s);
    if (sv.finished && !pl.finished) out.push(spec('📜', 'Ghost Pine Stewardship Plan', 'Ranger Moreau', pl.ready ? 'Draft the plan from your own evidence, for the Pine Bend council.' : 'Opens after ' + pl.need + ' seasons of Rockies evidence: ' + Math.min(pl.since, pl.need) + ' of ' + pl.need + '.',
      pl.ready ? '▶ Open' : 'Waiting', pl.ready ? function () { onDone(); openPlan(); } : null));
    return out;
  }
  function spec(icon, title, who, text, label, fn) { return { icon: icon, title: title, who: who, text: text, label: label, fn: fn }; }
  function boardItems(onDone) {
    var out = specs(onDone).map(function (p) { return item(p.icon, p.title, p.who, p.text, p.label, p.fn); });
    if (VR.councilui) out = VR.councilui.boardItems(item, onDone).concat(out);   // batch 7b: the council comes first
    if (VR.alertsui) out = out.concat(VR.alertsui.boardItems(item));     // batch 6c: alerts still past their line
    return out;
  }
  // The one board task to do now (the job board shows one thing at a time): the first that can be opened.
  function nextTask(onDone) { return specs(onDone || function () {}).filter(function (p) { return !!p.fn; })[0] || null; }
  function item(icon, title, who, text, label, fn) {
    return h('div', { class: 'vr-job main' }, [
      h('span', { class: 'vr-ji', 'aria-hidden': 'true', text: icon }),
      h('div', { class: 'vr-jt' }, [h('p', { class: 'vr-jtitle', text: title }), h('p', { text: text }), h('p', { class: 'vr-meta', text: who + ' · regional task' })]),
      h('div', { class: 'vr-jb' }, [h('button', { class: 'vr-btn', text: label, onclick: fn, disabled: fn ? null : true })])
    ]);
  }
  function count() {
    var s = game().state, r1 = T.r1Status(s), w = T.webStatus(s);
    var py = T.pyrStatus(s), bs = T.bioStatus(s);
    var cs = T.changeStatus(s), sv = T.serviceStatus(s), pl = T.planStatus(s);
    return (r1.sortOpen ? 1 : 0) + (w.open && !w.finished ? 1 : 0) + (py.open && !py.finished ? 1 : 0) + (bs.plotsDone && !bs.finished ? 1 : 0) +
      (cs.open && !cs.finished ? 1 : 0) + (s.held.indexOf(6) >= 0 && !sv.finished ? 1 : 0) + (pl.ready && !pl.finished ? 1 : 0);
  }

  // The station's food-web tab: once the cameras are checked.
  function webTab() {
    var s = game().state, w = T.webStatus(s);
    var box = h('div', {});
    box.appendChild(h('p', { class: 'vr-lead', text: 'The food-web board: arrows from the food to the eater.' }));
    box.appendChild(h('p', { text: 'Camera links ' + w.camDrawn + ' of ' + w.camNeed + ' · your own ' + w.extra + (w.finished ? ' · done ✓' : ' of ' + w.extraNeed) }));
    box.appendChild(h('div', { class: 'vr-row' }, [h('button', { class: 'vr-btn big', text: '🕸️ Open the board', onclick: function () { openWeb(); } })]));
    return box;
  }

  VR.tasksui = { openTag: openTag, openSort: openSort, afterStep: afterStep, openClips: openClips, openWeb: openWeb, openPyramid: openPyramid, openPlot: openPlot,
    openElder: openElder, openChange: openChange, openServices: openServices, openPlan: openPlan,
    boardItems: boardItems, nextTask: nextTask, item: item, count: count, webTab: webTab };
})(this);
