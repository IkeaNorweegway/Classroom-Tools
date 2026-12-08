/* Valley Ranger · tasksui.js
   The panels for the R1–R2 regional tasks (rules in tasks.js): the survey tag card, the sort round,
   the camera clips and the food-web board, plus their part of the job board and the station.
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
    body.appendChild(h('p', { class: 'vr-meta', text: 'Tagged ' + st.tagged + ' of ' + st.of + '. A right tag on the first try: +1.' }));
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

  // ── the job board's "Regional tasks" items with no field spot (the sort round, the web board) ──
  function boardItems(onDone) {
    var s = game().state, out = [];
    var r1 = T.r1Status(s);
    if (r1.sortOpen) out.push(item('🗂️', 'Wetland survey: the sort round', 'Sam', 'Sort 20 things: biotic or abiotic. ' + T.SORT_PASS + ' right earns the water kit.' + (r1.best ? ' Best so far: ' + r1.best + '.' : ''),
      '▶ Start', function () { onDone(); openSort(); }));
    var w = T.webStatus(s);
    if (w.open && !w.finished) out.push(item('🕸️', 'Build the food web', 'Ranger Okafor', 'Draw the 8 camera links and 4 of your own: from the food to the eater. ' + (w.camDrawn + Math.min(w.extra, w.extraNeed)) + ' of 12 so far.',
      '▶ Open', function () { onDone(); openWeb(); }));
    return out;
  }
  function item(icon, title, who, text, label, fn) {
    return h('div', { class: 'vr-job main' }, [
      h('span', { class: 'vr-ji', 'aria-hidden': 'true', text: icon }),
      h('div', { class: 'vr-jt' }, [h('p', { class: 'vr-jtitle', text: title }), h('p', { text: text }), h('p', { class: 'vr-meta', text: who + ' · regional task' })]),
      h('div', { class: 'vr-jb' }, [h('button', { class: 'vr-btn', text: label, onclick: fn })])
    ]);
  }
  function count() {
    var s = game().state, r1 = T.r1Status(s), w = T.webStatus(s);
    return (r1.sortOpen ? 1 : 0) + (w.open && !w.finished ? 1 : 0);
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

  VR.tasksui = { openTag: openTag, openSort: openSort, afterStep: afterStep, openClips: openClips, openWeb: openWeb,
    boardItems: boardItems, count: count, webTab: webTab };
})(this);
