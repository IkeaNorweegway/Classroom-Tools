/* Valley Ranger · ui.js
   Everything on top of the canvas: the HUD (clock, Region Health, rank, board, map, camp),
   the goal strip with ➜ Go, the action button, hover pop-ups, toasts, the season card,
   and the panels (station, board, dials, map, truck, news, report, pause). Any open panel
   stops the clock (design §5). Icons before text; one short sentence where words are needed. */
(function (root) {
  'use strict';
  var VR = root.VR, D = VR.data, W = VR.world, M = VR.model;
  var G, $ = function (id) { return document.getElementById(id); };
  var stack = [];              // open panels, top last
  var cache = {};              // last written HUD values (write only on change: games build rule 9)
  var popHit = null, tapHit = null, mouse = null;
  var tut = null;              // tutorial state
  var ICAN = 'I can describe how living and non-living things in Alberta ecosystems depend on each other, follow energy through a food web, and use evidence to choose how people should care for an ecosystem.';

  // ── tiny DOM helper ──
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function set(el, key, val) { var id = el.id + ':' + key; if (cache[id] === val) return; cache[id] = val; if (key === 'text') el.textContent = val; else if (key === 'hidden') el.hidden = val; else if (key === 'transform') el.style.transform = val; else el.setAttribute(key, val); }

  // ── toasts (aria-live) ──
  function toast(msg, kind) {
    var box = $('vr-toasts');
    var t = h('div', { class: 'vr-toast' + (kind ? ' ' + kind : ''), text: msg });
    box.appendChild(t);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 400); }, kind === 'big' ? 4200 : 3000);
  }

  // ── panels ──
  function blocking() { return stack.length > 0; }
  function openPanel(id, title, body, opts) {
    opts = opts || {};
    closeById(id);
    var layer = $('vr-panels');
    var closeBtn = opts.noClose ? null : h('button', { class: 'vr-x', 'aria-label': 'Close', onclick: function () { closeById(id); } }, ['✕']);
    var p = h('section', { class: 'vr-panel ' + (opts.cls || ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title, id: 'vr-p-' + id }, [
      h('header', { class: 'vr-ph' }, [opts.icon ? h('span', { class: 'vr-pi', 'aria-hidden': 'true', text: opts.icon }) : null, h('h2', { text: title }), closeBtn]),
      h('div', { class: 'vr-pb' }, [body])
    ]);
    layer.appendChild(p);
    layer.hidden = false;
    stack.push({ id: id, el: p, onClose: opts.onClose, back: document.activeElement });
    G.keys = {}; G.hold = 0;
    var f = p.querySelector(opts.focus || '.vr-pb button, .vr-pb input, .vr-x');
    if (f) f.focus();
    hidePop();
    G.redraw();
    return p;
  }
  function closeById(id) {
    for (var i = stack.length - 1; i >= 0; i--) {
      if (stack[i].id !== id) continue;
      var e = stack[i];
      stack.splice(i, 1);
      if (e.el.parentNode) e.el.parentNode.removeChild(e.el);
      if (!stack.length) { $('vr-panels').hidden = true; G.save(); (e.back && e.back.focus ? e.back : $('vr-stage')).focus(); }
      if (e.onClose) e.onClose();   // after the focus goes back, so a radio or panel it opens keeps focus
      refresh();
      return true;
    }
    return false;
  }
  function closeTop() { if (stack.length) { var top = stack[stack.length - 1]; if (!top.el.classList.contains('noesc')) closeById(top.id); } }
  function isOpen(id) { return stack.some(function (e) { return e.id === id; }); }

  // ── HUD ──
  function buildHud() {
    $('vr-b-board').addEventListener('click', openBoard);
    $('vr-b-map').addEventListener('click', openMap);
    $('vr-b-journal').addEventListener('click', function () { openJournal(); });
    $('vr-b-camp').addEventListener('click', function () { G.camp(); });
    $('vr-b-menu').addEventListener('click', openPause);
    $('vr-go').addEventListener('click', go);
    $('vr-act').addEventListener('click', function () { G.interact(); });
    $('vr-card').addEventListener('click', function () { $('vr-card').hidden = true; openReport(); });
    // A mouse click doesn't move focus onto a HUD button, so Space and Enter keep acting in the world
    // (a Tab-focused button still works from the keyboard).
    ['vr-b-board', 'vr-b-map', 'vr-b-journal', 'vr-b-camp', 'vr-b-menu', 'vr-go', 'vr-act', 'vr-card'].forEach(function (id) {
      $(id).addEventListener('mousedown', function (e) { e.preventDefault(); });
    });
  }

  function frame() {
    var s = G.state, cl = W.clockLabel(s.clock);
    // clock
    set($('vr-season'), 'text', cl.season + ' · ' + cl.phase);
    set($('vr-year'), 'text', 'Year ' + cl.year);
    set($('vr-clock-ico'), 'text', ['🌱', '☀️', '🍂', '❄️'][W.seasonOf(s.clock)]);
    var ring = $('vr-ring');
    var dash = (113.1 * (1 - (s.clock.phase + cl.frac) / 4)).toFixed(1);
    set(ring, 'stroke-dashoffset', dash);
    set($('vr-clock'), 'title', 'Season clock: 4 times of day, 75 s each. It stops while a panel is open.');
    // region health (the region you're in)
    var r = G.region();
    var peek = !W.isHeld(s, r.n);
    set($('vr-rh-name'), 'text', peek ? r.short + ' · ' + r.ranger : r.short + ' health');
    var v = peek ? null : Math.round(M.regionHealth(s.model, r.n));
    set($('vr-rh-val'), 'text', peek ? 'not yours' : String(v));
    set($('vr-rh-fill'), 'transform', 'scaleX(' + (peek ? 0 : v / 100).toFixed(3) + ')');
    set($('vr-rh-target'), 'style', 'left:' + r.target + '%');
    set($('vr-rh'), 'class', 'vr-chip vr-rh' + (peek ? ' peek' : v >= r.target ? ' ok' : ''));
    set($('vr-rh'), 'aria-label', peek ? r.name + ': not your region yet' : r.name + ' health ' + v + ' of 100, target ' + r.target);
    // rank and board
    var rk = W.rankOf(s.points);
    set($('vr-rank'), 'text', (s.prestige ? '★' + s.prestige + ' ' : '') + rk.name + ' · ' + s.points);
    var open = s.jobs.filter(function (j) { return !j.done; }).length + 1 + (VR.tasksui ? VR.tasksui.count() : 0);
    set($('vr-board-n'), 'text', String(open));
    // goal strip
    var g = G.goal();
    set($('vr-goal-ico'), 'text', g.icon);
    set($('vr-goal-t'), 'text', g.title);
    var sub;
    var here = g.strip === s.strip && Math.abs(g.x - s.x) < W.NEAR;
    if (G.drive) sub = (G.drive.plane || G.drive.heli ? 'Flying to ' : 'Driving to ') + G.drive.name + '…';
    else if (G.route) sub = 'On the way · ' + W.describePlan(G.route.plan);
    else if (here) sub = g.kind === 'main' ? 'You\'re here. Go inside.' : g.kind === 'free' ? g.sub : 'You\'re here.';
    else {
      var p = g.strip === s.strip ? G.planTo(g.x, { canoe: g.canoe }) : null;
      sub = (g.kind === 'job' && g.of > 1 ? 'Step ' + g.step + ' of ' + g.of + ' · ' : g.sub ? g.sub + ' · ' : '') + (p ? W.describePlan(p) : g.strip !== s.strip ? 'in ' + D.STRIPS[g.strip].name + ', by truck' : g.canoe ? (W.canCanoe(s) ? 'by canoe' : 'canoe: wait for open water') : '');
    }
    set($('vr-goal-s'), 'text', sub);
    set($('vr-go'), 'hidden', !!(here || G.route || G.drive));
    // edge arrow to an off-screen goal
    var vw = G.view;
    var edge = $('vr-edge');
    if (vw && g.strip === s.strip && !here) {
      var gx = (g.x * VR.draw.SW - vw.left) * vw.k;
      var off = gx < 0 ? 'left' : gx > G.cssW ? 'right' : '';
      set(edge, 'hidden', !off);
      if (off) {
        set(edge, 'class', 'vr-edge ' + off);
        var pl = G.planTo(g.x, { canoe: g.canoe });
        set($('vr-edge-t'), 'text', (off === 'left' ? '◀ ' : '') + W.regionAt(s.strip, g.x).short + (pl ? ' · ' + W.describePlan(pl) : '') + (off === 'right' ? ' ▶' : ''));
      }
    } else set(edge, 'hidden', true);
    // action button above the ranger
    var it = G.interaction();
    var act = $('vr-act');
    if ((it || G.act) && vw && !blocking()) {
      var ax = (G.drawX * VR.draw.SW - vw.left) * vw.k;
      var ay = ((s.mode === 'canoe' ? D.STRIPS[s.strip].waterY - 76 : W.groundY(s.strip, G.drawX) - 106 - (W.riding(s) ? 46 : 0)) - vw.top) * vw.k - 48;
      set(act, 'hidden', false);
      set(act, 'transform', 'translate(' + Math.round(ax) + 'px,' + Math.round(ay) + 'px)');
      if (G.act) {
        set($('vr-act-t'), 'text', G.act.label + '…');
        set($('vr-act-k'), 'hidden', true);
        $('vr-act-bar').style.transform = 'scaleX(' + Math.min(1, G.act.t / G.act.dur).toFixed(2) + ')';
      } else {
        set($('vr-act-t'), 'text', it.icon + ' ' + it.label);
        set($('vr-act-k'), 'hidden', false);
        $('vr-act-bar').style.transform = 'scaleX(0)';
        set(act, 'class', 'vr-act' + (it.blocked ? ' blocked' : ''));
        set(act, 'aria-label', it.label + ': ' + it.title + (it.blocked ? '. ' + it.blocked : ''));
      }
    } else set(act, 'hidden', true);
    // camp needs to be outside and not on the move
    $('vr-b-camp').disabled = !!G.drive;
    if (VR.foodui) VR.foodui.frame();
    if (tut) tutTick();
    // The world moves under a still mouse: check what is under it now.
    if (popHit) {
      var now = mouse ? hitAt(mouse[0], mouse[1]) : G.hits.filter(function (x) { return x.name === popHit.name; })[0];
      if (!now || now.name !== popHit.name) hidePop(); else { popHit = now; placePop(now); }
    }
  }
  function refresh() { cache = {}; if (VR.foodui) VR.foodui.refresh(); if (G && G.state) { G.redraw(); } }

  // ── hover pop-ups (design §8). Mouse: hover. Touch: tap shows it, a second tap opens the card. ──
  function hitAt(cx, cy) {
    var vw = G.view; if (!vw) return null;
    var lx = cx / vw.k, ly = cy / vw.k;
    for (var i = G.hits.length - 1; i >= 0; i--) {
      var b = G.hits[i];
      if (lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h) return b;
    }
    return null;
  }
  function showPop(b) {
    if (b.kind === 'sign') {
      var before = G.state.signs && G.state.signs[b.ref.id] ? G.state.signs[b.ref.id].level : 0;
      var lvl = W.seeSign(G.state, b.ref);
      if (lvl) {
        b.pop = W.signText(b.ref, lvl);
        if (lvl >= 3) {
          b.name = signName(b.ref);
          if (before < 3) toast('Identified: ' + b.name);
        }
        G.redraw();
      }
    }
    var p = $('vr-pop');
    p.innerHTML = '';
    p.appendChild(h('b', { text: b.name }));
    p.appendChild(h('span', { text: b.pop }));
    p.hidden = false;
    popHit = b;
    placePop(b);
    if (tut && tut.wantHover) tut.hovered = true;
  }
  function placePop(b) {
    var p = $('vr-pop'), vw = G.view, k = vw.k;
    var bx = b.x * k, by = b.y * k, bw = b.w * k;
    var pw = p.offsetWidth, ph = p.offsetHeight;
    var x = bx + bw / 2 - pw / 2, y = by - ph - 10;           // above the thing, never over it
    if (y < 64) { y = by + b.h * k + 10; }                     // or below
    if (y + ph > G.cssH - 70) { y = Math.max(64, by); x = bx + bw + 10; if (x + pw > G.cssW) x = bx - pw - 10; }   // or beside
    x = Math.max(6, Math.min(G.cssW - pw - 6, x));
    p.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
  }
  function hidePop() { $('vr-pop').hidden = true; popHit = null; }

  function bindPointer() {
    var c = G.canvas;
    c.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || blocking()) return;
      var r = c.getBoundingClientRect();
      mouse = [e.clientX - r.left, e.clientY - r.top];
      var b = hitAt(mouse[0], mouse[1]);
      if (b) { if (!popHit || popHit.name !== b.name || popHit.x !== b.x) showPop(b); c.style.cursor = 'help'; }
      else { if (popHit) hidePop(); c.style.cursor = 'pointer'; }
    });
    c.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { mouse = null; hidePop(); } });
    // Clicking the Elder opens the talk (as the job's step while the change-photos job is open).
    function openElderHit() {
      var st = G.state, j = st.jobs.filter(function (x) { return x.req === 'task-change' && !x.done; })[0];
      VR.tasksui.openElder(j && !j.got[0] ? j : null, 0);
    }
    c.addEventListener('pointerdown', function (e) {
      if (blocking()) return;
      var r = c.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      var b = hitAt(x, y);
      if (b) {
        if (e.pointerType === 'mouse') {
          if (b.kind === 'sign') { openSignCard(b.ref); return; }
          if (b.kind === 'species') { openSpeciesCard(b.ref); return; }
          if (b.kind === 'find' && VR.collectui) { VR.collectui.openFind(b.ref); return; }
          if (b.kind === 'person' && b.ref === 'elder' && VR.tasksui) { openElderHit(); return; }
          showPop(b); return;
        }
        if (tapHit && (tapHit.kind === 'sign' ? tapHit.ref === b.ref && tapHit.x === b.x : tapHit.name === b.name)) {
          tapHit = null;
          if (b.kind === 'sign') openSignCard(b.ref); else if (b.kind === 'species') openSpeciesCard(b.ref);
          else if (b.kind === 'find' && VR.collectui) VR.collectui.openFind(b.ref);
          else if (b.kind === 'person' && b.ref === 'elder' && VR.tasksui) openElderHit(); else openCard(b);
          return;
        }
        tapHit = b; showPop(b); return;
      }
      tapHit = null; hidePop();
      if (e.pointerType !== 'mouse' && (x < G.cssW * 0.22 || x > G.cssW * 0.78)) {
        G.hold = x < G.cssW / 2 ? -1 : 1;
        try { c.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
        return;
      }
      // tap or click on the ground: travel there (fastest mode)
      var wx = (x / G.view.k + G.view.left) / VR.draw.SW;
      var range = W.walkRange(G.state, G.state.strip);
      wx = Math.max(range[0], Math.min(range[1], wx));
      if (Math.abs(wx - G.state.x) > 0.03) G.travel(wx);
    });
    function up() { G.hold = 0; }
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  }
  function openCard(b) {
    openPanel('card', b.name, h('p', { class: 'vr-lead', text: b.pop }), { icon: '🔎', cls: 'small' });
  }

  // ── journal species: the card and the journal (batch 4) ──
  function spById(id) { return ((VR.species && VR.species.SPECIES) || []).filter(function (x) { return x.id === id; })[0]; }
  function speciesPic(id, w, hgt, silhouette) {
    var e = spById(id), c = h('canvas', { class: 'vr-sppic', width: w * 2, height: hgt * 2, 'aria-hidden': 'true' });
    c.style.width = w + 'px'; c.style.height = hgt + 'px';
    var ctx = c.getContext('2d');
    if (!e || !VR.art) return c;
    ctx.scale(2, 2);
    var sc = Math.min(1.6, (hgt - 12) / Math.max(20, e.size), (w - 16) / Math.max(24, e.size * 1.3));
    VR.art.species(ctx, id, w / 2, hgt - 6, sc, { season: W.seasonOf(G.state.clock), facing: 1 });
    if (silhouette) { ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = '#3b4a44'; ctx.fillRect(0, 0, w, hgt); }
    return c;
  }
  function openSpeciesCard(f) {
    var s = G.state, e = spById(f.id);
    if (!e) return;
    var body = h('div', { class: 'vr-spcard' });
    function render() {
      body.innerHTML = '';
      var logged = !!(s.journal && s.journal[f.id]);
      body.appendChild(speciesPic(f.id, 220, 150, false));
      body.appendChild(h('p', { class: 'vr-lead', text: e.cue + '.' }));
      if (!W.isHeld(s, f.region)) {
        var other = W.region(f.region);
        body.appendChild(h('p', { class: 'vr-muted', text: D.LINES.border.replace('{ranger}', other.ranger).replace('{region}', other.short.toLowerCase()) }));
        return;
      }
      if (!logged) {
        body.appendChild(h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn big', text: '📓 Log it in the journal', onclick: function () {
          if (W.logSpecies(s, f.id, f.region)) {
            var jc = W.journalCount(s, f.region);
            G.addPoints(5, 'Journal: ' + e.name);
            toast('Survey of the ' + W.region(f.region).short.toLowerCase() + ': ' + jc.got + ' of ' + jc.of + ' logged.');
          }
          render(); G.redraw(); refresh();
        } })]));
        if (VR.collectui) body.appendChild(VR.collectui.photoRow(f));
        return;
      }
      body.appendChild(speciesFacts(e, f.region));
      if (VR.collectui) body.appendChild(VR.collectui.photoRow(f));
    }
    render();
    openPanel('species', spById(f.id) && s.journal[f.id] ? e.name : 'A closer look', body, { icon: '🔎', cls: 'small',
      onOpen: null });
    void render;
  }
  // What the journal says about a logged species: its role, what it eats, when it is out, its numbers.
  function speciesFacts(e, n) {
    var s = G.state, box = h('div', { class: 'vr-spfacts' });
    var ROLE = (VR.species && VR.species.ROLE_NAME) || {};
    box.appendChild(h('p', {}, [h('b', { text: e.name }), ' · ' + (ROLE[e.role] || e.role) + (e.atRisk ? ' · ' + e.atRisk + ' in Alberta' : '')]));
    box.appendChild(h('p', { text: 'Eats: ' + e.eats + '.' + (e.note ? ' ' + e.note + '.' : '') }));
    var act = W.ACTIVE[e.id];
    if (act && act.ph) box.appendChild(h('p', { text: 'Out at ' + act.ph.map(function (p) { return D.PHASES[p].toLowerCase(); }).join(', ') + '.' }));
    if (act && act.why) box.appendChild(h('p', { text: act.why }));
    if (n && W.isHeld(s, n) && M.modelled(n)) {
      var a = M.abundance(s.model, n, e.id);
      if (a !== null) box.appendChild(h('p', { class: 'vr-meta', text: M.isGone(s.model, n, e.id) ? 'Gone from the ' + W.region(n).short.toLowerCase() + '.' :
        'In the ' + W.region(n).short.toLowerCase() + ': ' + (a >= 60 ? 'plenty' : a >= 30 ? 'some' : a >= 8 ? 'a few' : 'very few') + ' (' + Math.round(a) + ' of 100).' }));
    }
    return box;
  }
  // Batch 7c: the badge case (design §16). An unearned badge shows "?" with its clue and reward.
  function badgesBody() {
    var s = G.state, B = VR.badges, wrap = h('div', { class: 'vr-badges' });
    var all = B.progress(s, G.prestigeRec);
    var nE = B.earnedCount(s, G.prestigeRec);
    wrap.appendChild(h('p', { class: 'vr-lead', text: nE + ' badge' + (nE === 1 ? '' : 's') + ' earned (each tier of a I–III badge counts as one). Every badge counts something you do in the valley; none of them is a race.' }));
    var grid = h('div', { class: 'vr-bgrid' });
    all.forEach(function (p) {
      var got = B.best(s, p), rw = B.BADGES.filter(function (b) { return b.id === p.id; })[0].reward;
      var nextRw = Array.isArray(rw) ? rw[Math.min(got, rw.length - 1)] : rw;
      grid.appendChild(h('div', { class: 'vr-badge' + (got ? ' got' : ''), 'data-badge': p.id }, [
        h('div', { class: 'vr-bicon', text: got ? '🏅' + (p.tiers > 1 ? ['', 'I', 'II', 'III'][got] : '') : '?' }),
        h('div', {}, [
          h('b', { text: got ? p.name : p.base + (p.tiers > 1 ? ' I' : '') }),
          h('p', { class: 'vr-meta', text: p.clue }),
          h('p', { class: 'vr-meta', text: (p.done ? 'Done.' : p.count + '/' + p.of) + (p.done && got ? '' : ' · reward: ' + nextRw) })
        ])
      ]));
    });
    wrap.appendChild(grid);
    return wrap;
  }
  function journalBody() {
    var s = G.state, wrap = h('div', { class: 'vr-journal' });
    wrap.appendChild(h('p', { class: 'vr-lead', text: 'Click an animal or plant in the valley to log it. Half of each region\'s species is its survey, and you need the survey for promotion.' }));
    s.held.slice().sort().forEach(function (n) {
      var reg = W.region(n), list = M.regionSpecies(n);
      if (!list.length) list = ((VR.species && VR.species.SPECIES) || []).filter(function (x) { return x.regions.indexOf(n) >= 0; }).map(function (x) { return x.id; });
      var got = list.filter(function (id) { return s.journal[id]; }).length;
      wrap.appendChild(h('h3', { text: reg.name + ' · ' + got + ' of ' + list.length + (M.modelled(n) ? ' (survey: ' + Math.ceil(list.length / 2) + ')' : '') }));
      var grid = h('div', { class: 'vr-jgrid' });
      list.forEach(function (id) {
        var e = spById(id), logged = !!s.journal[id];
        if (!e) return;
        var cell = h('button', { class: 'vr-jcell' + (logged ? ' got' : ''), 'aria-label': logged ? e.name : 'Not logged yet: ' + e.cue,
          onclick: function () {
            var det = wrap.querySelector('.vr-jdet');
            det.innerHTML = '';
            det.appendChild(logged ? speciesFacts(e, n) : h('p', { text: 'Not logged yet. Look for: ' + e.cue.toLowerCase() + '.' + (W.ACTIVE[id] && W.ACTIVE[id].ph ? ' Out at ' + W.ACTIVE[id].ph.map(function (p) { return D.PHASES[p].toLowerCase(); }).join(', ') + '.' : '') }));
          } }, [speciesPic(id, 72, 56, !logged), h('span', { text: logged ? e.name : '?' })]);
        grid.appendChild(cell);
      });
      wrap.appendChild(grid);
    });
    if (VR.collectui) wrap.appendChild(VR.collectui.fieldNotesBlock());
    wrap.appendChild(h('div', { class: 'vr-jdet', 'aria-live': 'polite' }));
    return wrap;
  }
  function openJournal() {
    if (blocking()) return;
    openPanel('journal', 'Field journal', journalBody(), { icon: '📓', cls: 'wide' });
  }

  // ── animal signs: the clue card (design §8, batch 3a) ──
  var ROLE_LABEL = { producer: 'Producers', primary: 'Primary consumers', secondary: 'Secondary consumers',
    tertiary: 'Tertiary consumers', omnivore: 'Omnivores', decomposer: 'Decomposers', other: 'Other animals' };
  var SIGN_ICON = { track: '🐾', scat: '🟤', chew: '🪵', browse: '🌿', call: '🔊', feather: '🪶', burrow: '🕳️', cache: '🌰', other: '🔍' };

  function dots(n) { return (n >= 1 ? '●' : '○') + (n >= 2 ? '●' : '○') + (n >= 3 ? '●' : '○'); }
  function signName(sign) {
    var id = sign.species || sign.answer;
    var sp = ((VR.species && VR.species.SPECIES) || []).filter(function (x) { return x.id === id; })[0];
    if (sp) return sp.name;
    var ex = ((VR.signs && VR.signs.EXTRA_NAMES) || []).filter(function (x) { return x.id === id; })[0];
    return ex ? ex.name : 'Sign';
  }

  function openSignCard(sign) {
    var s = G.state;
    var body = h('div', { class: 'vr-signcard' });
    function render() {
      body.innerHTML = '';
      var entry = s.signs && s.signs[sign.id];
      var lvl = entry ? entry.level : 0;
      body.appendChild(h('p', { class: 'vr-lead', text: W.signText(sign, lvl) || 'Something here. Take a look.' }));
      body.appendChild(h('p', { class: 'vr-signlvl' }, [
        h('span', { class: 'vr-dots', 'aria-hidden': 'true', text: dots(lvl) }),
        h('span', { text: 'Sightings: ' + lvl + ' of 3' })
      ]));
      if (lvl >= 3) {
        body.appendChild(h('p', { class: 'vr-signname' }, [h('b', { text: signName(sign) })]));
        return;
      }
      if (!W.isHeld(s, sign.region)) {        // peek: nothing can be logged here (design §3)
        var other = W.region(sign.region);
        body.appendChild(h('p', { class: 'vr-muted', text: D.LINES.border.replace('{ranger}', other.ranger).replace('{region}', other.short.toLowerCase()) }));
        return;
      }
      var live = h('p', { class: 'vr-signwrong', 'aria-live': 'polite' });
      body.appendChild(live);
      body.appendChild(h('h3', { text: 'Name it' }));
      var groups = {};
      W.nameOptions(s).forEach(function (o) { (groups[o.role] = groups[o.role] || []).push(o); });
      Object.keys(groups).forEach(function (role) {
        body.appendChild(h('h4', { class: 'vr-role', text: ROLE_LABEL[role] || role }));
        var grid = h('div', { class: 'vr-guess' });
        groups[role].forEach(function (o) {
          grid.appendChild(h('button', { class: 'vr-btn ghost', text: o.name, onclick: function () {
            var res = W.guessSign(s, sign, o.id);
            if (res.right) {
              G.addPoints(5, 'Named a sign');
              toast(res.line);
              render();
            } else {
              live.textContent = res.line;
            }
            G.redraw();
          } }));
        });
        body.appendChild(grid);
      });
    }
    render();
    openPanel('sign', 'Sign', body, { icon: '🐾', cls: 'wide' });
  }

  // ── ➜ Go ──
  function go() {
    var g = G.goal();
    if (g.strip !== G.state.strip) {           // batch 7: drive to the other valley first
      var vp = G.valleyTrip(g.strip, g.x);
      if (vp) toast('About ' + Math.round(vp.seconds) + ' s to ' + D.STRIPS[g.strip].name + '.');
      return;
    }
    var p = G.travel(g.x, { canoe: g.canoe });
    if (p) toast(W.describePlan(p) + ' to ' + (g.kind === 'main' || g.kind === 'free' ? (g.strip === 'coulee' ? 'the ranger office' : 'the station') : g.title.toLowerCase()) + '.');
    if (tut && tut.wantGo) tut.went = true;
  }
  function arrived() {
    var g = G.goal();
    if (g.kind === 'main' && g.strip === G.state.strip && Math.abs(g.x - G.state.x) < W.NEAR) toast((g.strip === 'coulee' ? 'At the ranger office.' : 'At the station.') + ' Space or the button to go inside.');
  }

  // ── job board ──
  function boardBody(inStation) {
    var s = G.state;
    var wrap = h('div', { class: 'vr-board' });
    // main problem for the newest region
    var g = G.goal(), newest = Math.max.apply(null, s.held);
    var reg = W.region(newest);
    wrap.appendChild(h('h3', { text: 'Main problem' }));
    wrap.appendChild(jobCard({ icon: '📻', title: reg.problem.title, who: reg.problem.who, text: reg.problem.text,
      meta: reg.short + ' · ' + reg.section, tracked: s.tracked === 'main', main: true,
      onTrack: function () { s.tracked = 'main'; rerender(); }, onGo: function () { s.tracked = 'main'; closeAll(); go(); } }));
    wrap.appendChild(problemBox(newest, rerender));
    // regional tasks (fixed content, one time per region: design §9)
    var tjobs = s.jobs.filter(function (j) { return !j.done && j.task; });
    var titems = VR.tasksui ? VR.tasksui.boardItems(closeAll) : [];
    if (tjobs.length || titems.length) {
      wrap.appendChild(h('h3', { text: 'Regional tasks' }));
      titems.forEach(function (el) { wrap.appendChild(el); });
      tjobs.forEach(function (j) {
        var q = W.reqOf(j);
        wrap.appendChild(jobCard({ icon: q.icon, title: q.title, who: q.who, meta: W.region(j.region).short + ' · regional task',
          progress: j.got.filter(Boolean).length + ' of ' + j.spots.length, isNew: (s.newOnBoard || []).indexOf(j.uid) >= 0 || j.isNew,
          tracked: s.tracked === j.uid, onTrack: function () { s.tracked = j.uid; rerender(); },
          onGo: function () { s.tracked = j.uid; closeAll(); go(); } }));
      });
    }
    // field requests
    var open = s.jobs.filter(function (j) { return !j.done && !j.task; });
    wrap.appendChild(h('h3', { text: 'Field requests (' + open.length + ')' }));
    if (!open.length) wrap.appendChild(h('p', { class: 'vr-muted', text: 'All done. New requests come with the next season.' }));
    open.forEach(function (j) {
      var q = W.reqOf(j);
      var meta = W.region(j.region).short + (q.phase ? ' · ' + q.phase.map(function (p) { return D.PHASES[p].toLowerCase(); }).join(' or ') + ' only' : '') + (q.mode === 'canoe' ? ' · by canoe' : '');
      var isNew = (s.newOnBoard || []).indexOf(j.uid) >= 0 || j.isNew;
      wrap.appendChild(jobCard({ icon: q.icon, title: q.title, who: q.who, meta: meta, progress: j.spots.length > 1 ? j.got.filter(Boolean).length + ' of ' + j.spots.length : null,
        isNew: isNew, tracked: s.tracked === j.uid,
        onTrack: function () { s.tracked = j.uid; rerender(); },
        onGo: function () { s.tracked = j.uid; closeAll(); go(); } }));
    });
    // rumour
    var ru = W.currentRumour(s);
    wrap.appendChild(h('h3', { text: 'Rumour' }));
    wrap.appendChild(h('div', { class: 'vr-job rumour' }, [h('span', { class: 'vr-ji', 'aria-hidden': 'true', text: '👂' }),
      h('div', {}, [h('p', { text: ru ? ru.rumour : 'No rumours right now.' }), ru ? h('p', { class: 'vr-meta', text: 'A rare find, somewhere in the ' + W.region(ru.region).short.toLowerCase() + '.' }) : null])]));
    // alerts (batch 6)
    wrap.appendChild(h('h3', { text: 'Alerts' }));
    wrap.appendChild(h('p', { class: 'vr-muted', text: 'No alerts. The valley is quiet.' }));
    // mark seen
    open.forEach(function (j) { j.isNew = false; });
    tjobs.forEach(function (j) { j.isNew = false; });
    s.newOnBoard = [];
    function rerender() { var b = wrap.parentNode; if (b) { b.replaceChild(boardBody(inStation), wrap); } }
    void g;
    return wrap;
  }
  // Progress on the main problem, hints and the consultant (design §3, §8).
  function problemBox(n, rerender) {
    var s = G.state, reg = W.region(n), pr = M.problem(s.model, n), P = reg.problem;
    var box = h('div', { class: 'vr-prob' });
    if (!pr) return box;
    var p = W.promotion(s);
    var rows = [
      [s.solved[n] ? '✅' : pr.solvedRun ? '◐' : '○', s.solved[n] ? 'Problem solved' : 'Problem: ' + (pr.solvedRun ? 'getting there (' + pr.solvedRun + ' of 2 seasons)' : 'not solved yet')],
      [pr.streak >= (p ? p.need : 3) ? '✅' : '○', 'Health at ' + reg.target + ' or more: ' + Math.min(pr.streak, p ? p.need : 3) + ' of ' + (p ? p.need : 3) + ' seasons in a row' + (p && p.lowSupport ? ' (town support is low, so 4)' : '')]
    ];
    if (p && p.region === n) rows.push([p.journal.got >= p.journal.need ? '✅' : '○', 'Survey: ' + p.journal.got + ' of ' + p.journal.need + ' species logged']);
    rows.forEach(function (r) { box.appendChild(h('p', { class: 'vr-progline' }, [h('span', { 'aria-hidden': 'true', text: r[0] }), ' ' + r[1]])); });
    if (s.solved[n]) return box;
    var used = s.hints[n] || 0;
    for (var i = 0; i < used; i++) box.appendChild(h('p', { class: 'vr-hint' }, [h('b', { text: 'Hint ' + (i + 1) + ': ' }), P.hints[i]]));
    var c = s.consult[n];
    if (c && s.model.step >= c.ready) {
      var C = P.consultant;
      box.appendChild(h('div', { class: 'vr-report' }, [h('b', { text: C.firm + ' · report' }),
        h('p', { text: 'What is going wrong: ' + C.what }), h('p', { text: 'Why: ' + C.cause }), h('p', { text: 'Try: ' + C.range })]));
    } else if (c) box.appendChild(h('p', { class: 'vr-muted', text: C_WAIT }));
    var btns = h('div', { class: 'vr-row' });
    var factor = G.problemFactor(n);
    if (used < (P.hints || []).length) btns.appendChild(h('button', { class: 'vr-btn ghost', text: '💡 Hint (points ×½)', onclick: function () {
      s.hints[n] = used + 1; rerender && rerender(); } }));
    if (!c && pr.since >= 3) btns.appendChild(h('button', { class: 'vr-btn ghost', text: '📄 Call in the consultant (points ×½)', onclick: function () {
      s.consult[n] = { asked: s.model.step, ready: s.model.step + 1 };
      toast('The county has hired ' + P.consultant.firm + '. Their report comes next season.'); rerender && rerender(); } }));
    if (btns.children.length) box.appendChild(btns);
    box.appendChild(h('p', { class: 'vr-meta', text: 'Solving it is worth ' + Math.round(30 * factor) + ' points' + (factor < 1 ? ' (hints used)' : '') + '.' }));
    return box;
  }
  var C_WAIT = 'The consultant\'s report comes at the end of this season.';

  function jobCard(o) {
    return h('div', { class: 'vr-job' + (o.tracked ? ' tracked' : '') + (o.main ? ' main' : '') }, [
      h('span', { class: 'vr-ji', 'aria-hidden': 'true', text: o.icon }),
      h('div', { class: 'vr-jt' }, [
        h('p', { class: 'vr-jtitle' }, [o.title, o.isNew ? h('span', { class: 'vr-new', text: 'New' }) : null]),
        o.text ? h('p', { text: o.text }) : null,
        h('p', { class: 'vr-meta', text: (o.who ? o.who + ' · ' : '') + o.meta + (o.progress ? ' · ' + o.progress : '') })
      ]),
      h('div', { class: 'vr-jb' }, [
        o.tracked ? h('span', { class: 'vr-tag', text: '★ Goal' }) : h('button', { class: 'vr-btn ghost', onclick: o.onTrack, text: 'Make goal' }),
        h('button', { class: 'vr-btn', onclick: o.onGo, text: '➜ Go' })
      ])
    ]);
  }
  function openBoard() {
    if (blocking()) return;
    openPanel('board', 'Job board', boardBody(false), { icon: '📋' });
    if (tut && tut.wantBoard) tut.boarded = true;
  }
  function closeAll() { while (stack.length) closeById(stack[stack.length - 1].id); }

  // ── station ──
  function openStation(tab) {
    var s = G.state;
    var tabs = [['board', '📋 Board'], ['dials', '🎚️ Dials'], ['season', '🗓️ Season'], ['gear', '🎒 Gear'], ['signs', '🐾 Signs'], ['journal', '📓 Journal'], ['museum', '🏛️ Museum'], ['album', '📷 Album'], ['badges', '🏅 Badges'], ['supplies', '🛒 Supplies']];
    if (VR.tasks && VR.tasks.webStatus(s).open) tabs.splice(5, 0, ['web', '🕸️ Food web']);
    var body = h('div', { class: 'vr-station' });
    var bar = h('div', { class: 'vr-tabs', role: 'tablist' });
    var pane = h('div', { class: 'vr-tabpane', role: 'tabpanel' });
    tabs.forEach(function (t) {
      bar.appendChild(h('button', { class: 'vr-tab', role: 'tab', 'data-tab': t[0], onclick: function () { show(t[0]); }, text: t[1] }));
    });
    body.appendChild(bar); body.appendChild(pane);
    function show(id) {
      Array.prototype.forEach.call(bar.children, function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === id ? 'true' : 'false'); });
      pane.innerHTML = '';
      if (id === 'board') pane.appendChild(boardBody(true));
      if (id === 'dials') pane.appendChild(dialsBody());
      if (id === 'season') pane.appendChild(seasonBody());
      if (id === 'gear') pane.appendChild(gearBody());
      if (id === 'signs') pane.appendChild(signsBody());
      if (id === 'journal') pane.appendChild(journalBody());
      if (id === 'supplies') pane.appendChild(VR.foodui.suppliesBody());
      if (id === 'museum') pane.appendChild(VR.collectui.museumBody());
      if (id === 'album') pane.appendChild(VR.collectui.albumBody());
      if (id === 'web') pane.appendChild(VR.tasksui.webTab());
      if (id === 'badges') pane.appendChild(badgesBody());
    }
    openPanel('station', s.strip === 'coulee' ? 'Coulee Bend ranger office' : 'Ghost Pine ranger station', body, { icon: '🏠', cls: 'wide' });
    show(tab || 'board');
    if (tut && tut.wantStation) tut.stationed = true;
    void s;
  }

  function dialsBody() {
    var s = G.state;
    var wrap = h('div', { class: 'vr-dials' });
    wrap.appendChild(h('p', { class: 'vr-lead', text: 'Each dial changes the valley at the end of the season. Watch the trend before you move it again.' }));
    s.held.slice().sort().forEach(function (n) {
      var reg = W.region(n);
      var ids = Object.keys(D.DIALS).filter(function (id) { var d = D.DIALS[id]; return d.region === n && (!d.opens || W.isHeld(s, d.opens)); });
      if (!ids.length) return;
      wrap.appendChild(h('h3', { text: reg.name }));
      ids.forEach(function (id) {
        var d = D.DIALS[id];
        var out = h('output', { class: 'vr-dval', text: fmtDial(s.dials[id], d) });
        var inp = h('input', { type: 'range', min: d.min, max: d.max, step: d.step, value: s.dials[id], 'aria-label': d.name,
          oninput: function () { s.dials[id] = +inp.value; out.textContent = fmtDial(s.dials[id], d); } });
        wrap.appendChild(h('div', { class: 'vr-dial' }, [
          h('div', { class: 'vr-dtop' }, [h('label', { text: d.name }), out]),
          inp,
          h('div', { class: 'vr-dfoot' }, [h('span', { text: d.min + ' ' + d.unit }), h('span', { class: 'vr-sparks' }, dialSparks(id, n)), h('span', { text: d.max + ' ' + d.unit })])
        ]));
      });
    });
    return wrap;
  }
  function fmtDial(v, d) { return v + ' ' + d.unit; }

  // The meters a dial moves, each as a 4-season sparkline with its name (design §7). Falls back
  // to the region's health for dials whose region has no model yet.
  function dialSparks(id, n) {
    var list = M.DIAL_METERS[id];
    if (!list || !M.modelled(n)) return [spark(n)];
    return list.map(function (pair) {
      var hist = M.series(G.state.model, n, pair[0], 4);
      return h('span', { class: 'vr-sp1' }, [sparkOf(hist, pair[1]), h('small', { text: pair[1] })]);
    });
  }
  function sparkOf(hist, label) {
    var svg = '<svg viewBox="0 0 80 24" width="80" height="24" role="img" aria-label="' + label + (hist.length ? ', last ' + hist.length + ' seasons: ' + hist.map(Math.round).join(', ') : ': no seasons yet') + '">';
    if (hist.length > 1) {
      var lo = Math.min.apply(null, hist) - 2, hi = Math.max.apply(null, hist) + 2;
      var pts = hist.map(function (v, i) { return (i * 76 / (hist.length - 1) + 2).toFixed(1) + ',' + (22 - (v - lo) / (hi - lo) * 20).toFixed(1); });
      var up = hist[hist.length - 1] >= hist[0];
      svg += '<polyline fill="none" stroke="' + (up ? '#059669' : '#b45309') + '" stroke-width="2" points="' + pts.join(' ') + '"/>';
    } else svg += '<text x="40" y="16" text-anchor="middle" font-size="11" fill="#475569">no trend yet</text>';
    return h('span', { class: 'vr-spark', html: svg + '</svg>' });
  }

  // The last 4 seasons of a region's health, as a sparkline (the dial's trend; design §7).
  function spark(n) {
    var hist = G.state.model.history.filter(function (r) { return r.rh[n] !== undefined; }).slice(-4).map(function (r) { return r.rh[n]; });
    var svg = '<svg viewBox="0 0 80 24" width="80" height="24" role="img" aria-label="' + (hist.length ? 'Health, last ' + hist.length + ' seasons: ' + hist.map(Math.round).join(', ') : 'No seasons yet') + '">';
    if (hist.length > 1) {
      var lo = Math.min.apply(null, hist) - 2, hi = Math.max.apply(null, hist) + 2;
      var pts = hist.map(function (v, i) { return (i * 76 / (hist.length - 1) + 2).toFixed(1) + ',' + (22 - (v - lo) / (hi - lo) * 20).toFixed(1); });
      svg += '<polyline fill="none" stroke="#059669" stroke-width="2" points="' + pts.join(' ') + '"/>';
    } else svg += '<text x="40" y="16" text-anchor="middle" font-size="11" fill="#475569">no trend yet</text>';
    return h('span', { class: 'vr-spark', html: svg + '</svg>' });
  }

  function seasonBody() {
    var s = G.state, cl = W.clockLabel(s.clock);
    var next = D.SEASONS[(W.seasonOf(s.clock) + 1) % 4];
    return h('div', {}, [
      h('p', { class: 'vr-lead', text: 'It\'s ' + cl.season.toLowerCase() + ', ' + cl.phase.toLowerCase() + ', in year ' + cl.year + '.' }),
      h('p', { text: 'Ending the season skips ahead to dawn in ' + next.toLowerCase() + '. The valley changes from your dials, and the board gets new requests.' }),
      h('div', { class: 'vr-row' }, [
        h('button', { class: 'vr-btn big', text: '⏭ End the season', onclick: function () { closeAll(); G.endSeason(); } }),
        h('button', { class: 'vr-btn ghost', text: '📈 Season report', onclick: function () { openReport(); } })
      ])
    ]);
  }

  function gearBody() {
    var s = G.state;
    var list = h('ul', { class: 'vr-gear' });
    D.GEAR.forEach(function (g) {
      var has = W.hasGear(s, g.id);
      list.appendChild(h('li', { class: has ? 'has' : 'locked' }, [
        h('span', { class: 'vr-gi', 'aria-hidden': 'true', text: has ? g.icon : '🔒' }),
        h('span', {}, [h('b', { text: g.name }), h('small', { text: has ? 'In your kit' : 'Earned by: ' + g.earn })]),
        has && VR.alertsui && (g.id === 'drone' || g.id === 'hydrophone') ? h('button', { class: 'vr-btn ghost', text: g.id === 'drone' ? 'Fly it (C)' : 'Record (R)',
          onclick: function () { closeById('station'); if (g.id === 'drone') VR.alertsui.openDrone(); else VR.alertsui.openRecorder(); } }) : null
      ]));
    });
    return h('div', {}, [h('p', { class: 'vr-lead', text: s.gear.length + ' of ' + D.GEAR.length + ' pieces. Gear opens new finds; it never sets a dial for you.' }), list]);
  }

  function signsBody() {
    var s = G.state;
    var all = (VR.signs && VR.signs.SIGNS) || [];
    var types = (VR.signs && VR.signs.TYPE_NAME) || {};
    var seen = all.filter(function (sg) { return s.signs && s.signs[sg.id] && s.signs[sg.id].level >= 1; });
    var wrap = h('div', { class: 'vr-signs' });
    wrap.appendChild(h('p', { class: 'vr-lead', text: 'Signs you have read so far. A new sighting at a new time of day teaches you more.' }));
    if (!seen.length) {
      wrap.appendChild(h('p', { class: 'vr-muted', text: 'No signs yet. Point at tracks, scat, chews and calls out in the valley.' }));
      return wrap;
    }
    Object.keys(types).forEach(function (type) {
      var list = seen.filter(function (sg) { return sg.type === type; });
      if (!list.length) return;
      wrap.appendChild(h('h3', { class: 'vr-signtype', text: types[type] }));
      list.forEach(function (sg) {
        var e = s.signs[sg.id];
        var lvl = e.level || 0;
        var name = lvl >= 3 ? signName(sg) : 'Unknown';
        wrap.appendChild(h('div', { class: 'vr-signitem' }, [
          h('div', { class: 'vr-signhead' }, [
            h('span', { class: 'vr-si', 'aria-hidden': 'true', text: SIGN_ICON[sg.type] || '•' }),
            h('span', { text: name }),
            h('span', { class: 'vr-dots', 'aria-hidden': 'true', text: dots(lvl) })
          ]),
          h('p', { text: W.signText(sg, lvl) })
        ]));
      });
    });
    var firstLook = seen.filter(function (sg) { return s.signs[sg.id].firstLook; }).length;
    var known = seen.filter(function (sg) { return s.signs[sg.id].level >= 3; }).length;
    wrap.appendChild(h('p', { class: 'vr-meta', text: 'Identified: ' + known + ' of ' + all.length }));
    wrap.appendChild(h('p', { class: 'vr-meta', text: 'Named on the first look: ' + firstLook }));
    return wrap;
  }

  // ── truck ──
  function openTruck() {
    var s = G.state;
    var stops = W.truckStops(s, s.strip).filter(function (l) { return Math.abs(l.x - s.x) > W.NEAR; });
    var body = h('div', {}, [h('p', { class: 'vr-lead', text: 'Drive to a stop you\'ve already reached. Every trip takes ' + D.MODES.truck.drive + ' s.' + (W.hasGear(s, 'floatplane') ? ' The floatplane lands at the lake docks (✈️).' : '') + (W.hasGear(s, 'helicopter') ? ' The helicopter lands at the helipads (🚁).' : '') })]);
    if (!stops.length && s.held.indexOf(7) < 0) body.appendChild(h('p', { class: 'vr-muted', text: 'No other stops yet. Walk to a trailhead to add it.' }));
    if (s.held.indexOf(7) >= 0) {             // batch 7: the drive between the valleys, station to station
      var other = s.strip === 'ghost' ? 'coulee' : 'ghost';
      body.appendChild(h('button', { class: 'vr-btn wide', 'data-valley': other, onclick: function () { closeAll(); G.valleyTrip(other); } },
        ['🛻 ' + D.STRIPS[other].name + ' · ' + G.stationOn(other).name + ' · about ' + G.VALLEY_DRIVE + ' s']));
    }
    stops.forEach(function (l) {
      body.appendChild(h('button', { class: 'vr-btn wide', onclick: function () {
        closeAll();
        var air = W.airKind(s, l);
        G.route = { legs: [{ mode: 'truck', from: s.x, to: l.x, sec: D.MODES.truck.drive, stop: l.name, plane: air === 'plane', heli: air === 'heli' }], i: 0, plan: { mode: 'truck', seconds: D.MODES.truck.drive, legs: [] } };
      } }, [({ plane: '✈️ ', heli: '🚁 ' }[W.airKind(s, l)] || '🛻 ') + l.name + ' · ' + W.regionAt(s.strip, l.x).short]));
    });
    openPanel('truck', 'Truck', body, { icon: '🛻', cls: 'small' });
  }

  // ── map ──
  function openMap() {
    if (blocking()) return;
    var s = G.state, strip = s.strip, sw = D.STRIPS[strip].screens;
    var Wd = 1000, Hh = 150, px = Wd / sw;
    var svg = '<svg viewBox="0 0 ' + Wd + ' ' + Hh + '" class="vr-mapsvg" role="img" aria-label="Map of ' + D.STRIPS[strip].name + '">';
    D.REGIONS.filter(function (r) { return r.strip === strip; }).forEach(function (r) {
      var held = W.isHeld(s, r.n);
      svg += '<rect x="' + r.x0 * px + '" y="20" width="' + (r.x1 - r.x0) * px + '" height="90" fill="' + (held ? r.land : '#d5d8d6') + '" stroke="#1f2a24" stroke-width="2"/>';
      svg += '<text x="' + (r.x0 + r.x1) / 2 * px + '" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#1f2a24">' + r.short + '</text>';
      svg += '<text x="' + (r.x0 + r.x1) / 2 * px + '" y="70" text-anchor="middle" font-size="13" fill="#1f2a24">' + (held ? 'Health ' + Math.round(M.regionHealth(s.model, r.n)) : r.ranger) + '</text>';
      if (!held) svg += '<text x="' + (r.x0 + r.x1) / 2 * px + '" y="92" text-anchor="middle" font-size="18">🔒</text>';
    });
    (D.WATER[strip] || []).forEach(function (w) { svg += '<rect x="' + w.x0 * px + '" y="104" width="' + (w.x1 - w.x0) * px + '" height="6" fill="#3f8fa6"/>'; });
    // ranger
    svg += '<g transform="translate(' + s.x * px + ',16)"><path d="M0 0 L-9 -14 L9 -14 Z" fill="#ffd23f" stroke="#1f2a24" stroke-width="2"/></g>';
    svg += '</svg>';
    var body = h('div', { class: 'vr-map' });
    body.appendChild(h('p', { class: 'vr-lead', text: 'Valley Health ' + M.valleyHealth(s.model, s.held) + ' · the average of the regions you hold' + (s.held.indexOf(7) >= 0 ? ', in both valleys.' : '.') }));
    body.appendChild(h('div', { html: svg }));
    var range = W.walkRange(s, strip);
    var places = W.landmarks(strip).filter(function (l) { return l.use && l.x >= range[0] && l.x <= range[1]; });
    var grid = h('div', { class: 'vr-places' });
    var planOut = h('p', { class: 'vr-meta', 'aria-live': 'polite', text: 'Pick a place to see how long it takes.' });
    places.forEach(function (l) {
      var p = G.planTo(l.x);
      grid.appendChild(h('button', { class: 'vr-btn ghost', onclick: function () {
        closeAll();
        var pl = G.travel(l.x);
        if (pl) toast(W.describePlan(pl) + ' to ' + l.name + '.');
      }, onfocus: function () { planOut.textContent = l.name + ': ' + (p ? W.describePlan(p) : 'out of reach'); },
        onmouseenter: function () { planOut.textContent = l.name + ': ' + (p ? W.describePlan(p) : 'out of reach'); } },
        [iconFor(l) + ' ' + l.name, h('small', { text: p ? W.describePlan(p) : '' })]));
    });
    body.appendChild(planOut);
    body.appendChild(grid);
    var cb = W.isHeld(s, 7) ? null : h('p', { class: 'vr-muted', text: '🔒 Coulee Bend, the second valley, opens later in your career.' });
    if (cb) body.appendChild(cb);
    openPanel('map', 'Map · ' + D.STRIPS[strip].name, body, { icon: '🗺️', cls: 'wide' });
  }
  function iconFor(l) { return { station: '🏠', garden: '🍓', dock: '🛶', trailhead: '🛻', helipad: '🚁' }[l.kind] || '📍'; }

  // ── news (design §4): every session except the very first ──
  function openNews() {
    var s = G.state;
    var body = h('div', { class: 'vr-news' });
    body.appendChild(h('p', { class: 'vr-ican', text: ICAN }));
    // Last season
    var ls = s.lastSeason;
    var sec1 = h('div', { class: 'vr-nsec' }, [h('h3', { text: '📰 Last season' })]);
    if (!ls) sec1.appendChild(h('p', { text: 'No full season yet. Your first season report comes at the end of ' + W.clockLabel(s.clock).season.toLowerCase() + '.' }));
    else {
      var ul = h('ul', { class: 'vr-deltas' });
      Object.keys(ls.after).forEach(function (n) {
        var d = Math.round(ls.after[n]) - Math.round(ls.before[n]);
        ul.appendChild(h('li', {}, [W.region(+n).short + ' ', h('b', { text: Math.round(ls.after[n]) }), ' ', arrow(d)]));
      });
      sec1.appendChild(ul);
      sec1.appendChild(h('p', { text: biggestLine(ls) }));
    }
    body.appendChild(sec1);
    // New on the board
    var newJobs = s.jobs.filter(function (j) { return !j.done && ((s.newOnBoard || []).indexOf(j.uid) >= 0 || j.isNew); });
    var sec2 = h('div', { class: 'vr-nsec' }, [h('h3', { text: '📋 New on the board' })]);
    if (!newJobs.length) sec2.appendChild(h('p', { text: 'Nothing new. ' + s.jobs.filter(function (j) { return !j.done; }).length + ' requests still open.' }));
    else { var ul2 = h('ul'); newJobs.forEach(function (j) { var q = W.reqOf(j); ul2.appendChild(h('li', { text: q.icon + ' ' + q.title })); }); sec2.appendChild(ul2); }
    body.appendChild(sec2);
    // Rumour
    var ru = W.currentRumour(s);
    body.appendChild(h('div', { class: 'vr-nsec' }, [h('h3', { text: '👂 Rumour' }), h('p', { text: ru ? ru.rumour : 'No rumours this week.' })]));
    // Nearly there
    body.appendChild(h('div', { class: 'vr-nsec' }, [h('h3', { text: '🏅 Closest to done' }), h('p', { text: nearlyThere() })]));
    body.appendChild(h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn big', text: 'Start the day', onclick: function () { closeById('news'); } })]));
    openPanel('news', 'Valley news · ' + W.clockLabel(s.clock).season + ', year ' + W.clockLabel(s.clock).year, body, { icon: '📰', cls: 'wide', noClose: false,
      onClose: function () { if (!s.tutorialDone) startTutorial(); } });
  }
  function arrow(d) { return h('span', { class: 'vr-arrow ' + (d > 0.4 ? 'up' : d < -0.4 ? 'down' : 'flat'), text: d > 0.4 ? '▲ ' + (+d.toFixed(1)) : d < -0.4 ? '▼ ' + (+Math.abs(d).toFixed(1)) : '● steady' }); }
  function biggestLine(ls) {
    var b = ls.biggest;
    if (ls.event) return ls.event + (b.text && b.text.indexOf('quiet') < 0 ? ' ' + b.text : '');
    if (b.text) return b.text;
    var reg = W.region(b.region);
    return (b.delta > 0 ? 'The ' + reg.short.toLowerCase() + ' did best: health up ' : 'The ' + reg.short.toLowerCase() + ' slipped: health down ') + Math.abs(b.delta).toFixed(1) + '.';
  }
  // The closest goal to done: the nearest badge, or the next rank if that is closer.
  function nearlyThere() {
    var s = G.state, rk = W.rankOf(s.points), opts = [];
    if (rk.next) opts.push({ left: (rk.next.at - s.points) / rk.next.at, text: 'Ranger Rank: ' + s.points + '/' + rk.next.at + ' points for ' + rk.next.name + '.' });
    var b = VR.badges && VR.badges.nearest(s, G.prestigeRec);
    if (b) opts.push({ left: (b.need - b.count) / b.need, text: b.name + ': ' + b.count + '/' + b.of + '. ' + b.clue });
    if (!opts.length) return 'Every rank reached. Check the badge case at the station.';
    opts.sort(function (a, b2) { return a.left - b2.left; });
    return opts[0].text;
  }

  // ── season card (3–5 s; tap for the full report) ──
  var cardTimer = 0;
  function seasonCard(ls) {
    var c = $('vr-card');
    var s = G.state, cl = W.clockLabel(s.clock);
    c.innerHTML = '';
    c.appendChild(h('b', { text: ['🌱', '☀️', '🍂', '❄️'][W.seasonOf(s.clock)] + ' ' + cl.season + ', year ' + cl.year }));
    var n = Math.max.apply(null, Object.keys(ls.after).map(Number));
    var here = G.region().n;
    if (ls.after[here] !== undefined) n = here;
    var d = Math.round(ls.after[n]) - Math.round(ls.before[n]);   // the change between the two numbers shown
    c.appendChild(h('span', {}, [W.region(n).short + ' health ' + Math.round(ls.before[n]) + ' → ' + Math.round(ls.after[n]) + ' ', arrow(d)]));
    c.appendChild(h('small', { text: biggestLine(ls) + ' Tap for the report.' }));
    c.hidden = false;
    clearTimeout(cardTimer);
    cardTimer = setTimeout(function () { c.hidden = true; }, 4500);
  }

  // ── season report (trend graphs) ──
  function openReport() {
    var s = G.state;
    var body = h('div', { class: 'vr-report' });
    s.held.slice().sort().forEach(function (n) {
      var reg = W.region(n);
      var hist = s.model.history.filter(function (r) { return r.rh[n] !== undefined; }).slice(-16);
      var Wd = 520, Hh = 140, pad = 28;
      var svg = '<svg viewBox="0 0 ' + Wd + ' ' + Hh + '" class="vr-trend" role="img" aria-label="' + reg.short + ' health over the last ' + hist.length + ' seasons">';
      for (var g = 0; g <= 100; g += 25) { var gy = Hh - pad - g / 100 * (Hh - pad - 10); svg += '<line x1="' + pad + '" x2="' + (Wd - 6) + '" y1="' + gy + '" y2="' + gy + '" stroke="#e2e8f0"/><text x="' + (pad - 4) + '" y="' + (gy + 4) + '" font-size="10" text-anchor="end" fill="#64748b">' + g + '</text>'; }
      var ty = Hh - pad - reg.target / 100 * (Hh - pad - 10);
      svg += '<line x1="' + pad + '" x2="' + (Wd - 6) + '" y1="' + ty + '" y2="' + ty + '" stroke="#059669" stroke-dasharray="6 4" stroke-width="2"/><text x="' + (Wd - 8) + '" y="' + (ty - 4) + '" font-size="11" text-anchor="end" fill="#047857">target ' + reg.target + '</text>';
      if (hist.length > 1) {
        var pts = hist.map(function (r, i) { return (pad + i * (Wd - pad - 12) / (hist.length - 1)).toFixed(1) + ',' + (Hh - pad - r.rh[n] / 100 * (Hh - pad - 10)).toFixed(1); });
        svg += '<polyline fill="none" stroke="#1f2a24" stroke-width="2.5" points="' + pts.join(' ') + '"/>';
        pts.forEach(function (p) { var xy = p.split(','); svg += '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="3" fill="#1f2a24"/>'; });
      } else svg += '<text x="' + Wd / 2 + '" y="' + Hh / 2 + '" text-anchor="middle" font-size="13" fill="#64748b">The graph starts after your first full season.</text>';
      svg += '<text x="' + pad + '" y="' + (Hh - 8) + '" font-size="10" fill="#64748b">older</text><text x="' + (Wd - 6) + '" y="' + (Hh - 8) + '" font-size="10" text-anchor="end" fill="#64748b">last season</text></svg>';
      body.appendChild(h('h3', { text: reg.name + ' · health ' + Math.round(M.regionHealth(s.model, n)) }));
      body.appendChild(h('div', { html: svg }));
    });
    openPanel('report', 'Season report', body, { icon: '📈', cls: 'wide' });
  }

  // ── pause menu ──
  function openPause() {
    if (blocking()) { closeTop(); return; }
    var s = G.state;
    var rm = h('input', { type: 'checkbox', id: 'vr-rm' });
    rm.checked = G.reduced;
    rm.addEventListener('change', function () { G.reduced = rm.checked; s.settings.reduced = rm.checked; G.save(); });
    var body = h('div', { class: 'vr-pause' }, [
      h('p', { class: 'vr-ican', text: ICAN }),
      h('div', { class: 'vr-row' }, [
        h('button', { class: 'vr-btn big', text: '▶ Keep playing', onclick: function () { closeById('pause'); } }),
        h('button', { class: 'vr-btn ghost', text: '❓ How to play', onclick: function () { closeAll(); startTutorial(); } }),
        h('button', { class: 'vr-btn ghost', text: '📖 About the model', onclick: openAbout }),
        h('button', { class: 'vr-btn ghost', text: '🖨️ Teacher report', 'data-act': 'report', onclick: openTeacherReport })
      ]),
      h('label', { class: 'vr-check', for: 'vr-rm' }, [rm, ' Less motion (no sway, parallax or snow)']),
      h('h3', { text: 'Keys' }),
      h('p', { class: 'vr-meta', text: '← → or A D walk or paddle · Space use · F eat (pack) · H get on or off the horse · G go to goal · J job board · M map · N journal · T camp · Esc menu' }),
      h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn danger', text: 'New game', onclick: confirmNew })])
    ]);
    openPanel('pause', 'Valley Ranger', body, { icon: '☰' });
  }
  // Batch 7c: the teacher report (design §17). One page that prints on its own.
  function openTeacherReport() {
    var s = G.state;
    var name = h('input', { type: 'text', id: 'vr-rname', maxlength: 40, placeholder: 'Your name', value: (s.settings && s.settings.name) || '',
      'aria-label': 'Your name for the report' });
    var view = h('div', { class: 'vr-rpview' });
    function draw() { view.innerHTML = VR.report.html(VR.report.build(s, G.prestigeRec)); }
    name.addEventListener('input', function () { s.settings.name = name.value.trim(); draw(); G.save(); });
    draw();
    var body = h('div', { class: 'vr-tr' }, [
      h('div', { class: 'vr-row' }, [name,
        h('button', { class: 'vr-btn big', text: '🖨️ Print', 'data-act': 'print', onclick: function () { printReport(view.innerHTML); } })]),
      view
    ]);
    openPanel('treport', 'Teacher report', body, { icon: '🖨️', cls: 'wide' });
  }
  // Printing: the report goes in its own top-level box, and print CSS hides everything else.
  function printReport(markup) {
    var box = document.getElementById('vr-print');
    if (!box) { box = h('div', { id: 'vr-print' }); document.body.appendChild(box); }
    box.innerHTML = markup;
    document.body.classList.add('vr-printing');
    var done = function () { document.body.classList.remove('vr-printing'); root.removeEventListener('afterprint', done); };
    root.addEventListener('afterprint', done);
    if (root.print && !G.debug) root.print(); else done();
  }
  function confirmNew() {
    openPanel('confirm', 'Start a new game?', h('div', {}, [
      h('p', { text: 'Your valley, gear and points will be cleared. This can\'t be undone.' }),
      h('div', { class: 'vr-row end' }, [
        h('button', { class: 'vr-btn ghost', text: 'Cancel', onclick: function () { closeById('confirm'); } }),
        h('button', { class: 'vr-btn danger', text: 'Start over', onclick: function () { closeAll(); G.newGame(); refresh(); startTutorial(); } })
      ])]), { cls: 'small' });
  }
  function openAbout() {
    var limits = [
      'Populations are scores from 0 to 100, not real counts.',
      'The food web has 45 journal species plus 4 hidden food groups; real valleys have thousands.',
      'The 10% rule is used as a fixed share; real transfer varies (about 5–20%).',
      'A lost species comes back only through a restoration job; in real valleys it might come back on its own, or never.',
      'Fire, drought and the hard winter come on a fixed or seeded schedule so every player sees them.',
      'The wolf–elk–willow link is shown stronger and faster than in nature; researchers still debate how strong it is.',
      'Dial sweet spots are simplified. Real managers argue about them, and they change with weather and years.',
      'Costs show only as town support, not dollars.',
      'The garden is sped up: a real strawberry from seed takes about a year to fruit, and a bed needs water every few days, not a few times a season. Most gardeners start strawberries from runner plants, not seeds.',
      'Your energy is a score from 0 to 100. Real food energy is measured in kilojoules or Calories.'
    ];
    var ol = h('ol', { class: 'vr-limits' });
    limits.forEach(function (l) { ol.appendChild(h('li', { text: l })); });
    openPanel('about', 'About the model', h('div', {}, [
      h('p', { class: 'vr-lead', text: 'Each species\' numbers each season depend on its habitat, the food energy from the level below (about 10% passes up), and what eats it. Your dials change the habitat and the non-living meters.' }),
      h('p', { text: 'Region Health is half biodiversity (how many kinds do well; species at risk count twice), 30% services (what the region gives people, like clean water or fewer crop pests, and how the town feels about your plan: people are part of the ecosystem), and 20% how intact it is (damage, and species lost).' }),
      h('h3', { text: 'What the game simplifies' }), ol]), { icon: '📖' });
  }

  // ── first launch: title card, then the radio, then the tutorial ──
  function openTitle() {
    openPanel('title', 'Valley Ranger', h('div', { class: 'vr-title' }, [
      h('p', { class: 'vr-ican', text: ICAN }),
      h('p', { class: 'vr-lead', text: 'You\'re the new ranger in Ghost Pine Valley, and they\'ve given you one small patch: the creek and the wetland. Keep it healthy, and the station chief gives you more.' }),
      h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn big', text: 'Start', onclick: function () { closeById('title'); } })])
    ]), { icon: '🌲', cls: 'wide noesc', noClose: true, focus: '.vr-btn.big', onClose: function () { radio('Sam', D.LINES.welcome, startTutorial); } });
  }

  // Radio: a portrait line, not a panel (the clock keeps running).
  function radio(who, line, then) {
    var r = $('vr-radio');
    r.innerHTML = '';
    r.appendChild(h('span', { class: 'vr-ri', 'aria-hidden': 'true', text: '📻' }));
    r.appendChild(h('div', {}, [h('b', { text: who }), h('p', { text: line })]));
    var ok = h('button', { class: 'vr-btn', text: 'Got it', onclick: function () { r.hidden = true; if (then) then(); } });
    r.appendChild(ok);
    r.hidden = false;
    ok.focus();
  }

  // ── promotion card (design §3, §11): one optional question, then a typed field note ──
  function openPromotion(n) {
    var s = G.state, reg = W.region(n), W1 = reg.problem.why;
    var body = h('div', { class: 'vr-promo' });
    body.appendChild(h('p', { class: 'vr-lead', text: 'Promoted! The ' + W.region(n + 1).short.toLowerCase() + ' is yours now. Its main problem is on the board.' }));
    if (W1) {
      var tries = 0, done = false;
      var live = h('p', { class: 'vr-signwrong', 'aria-live': 'polite' });
      body.appendChild(h('h3', { text: 'Why did this happen?' }));
      body.appendChild(h('p', { text: W1.q }));
      var opts = [{ t: W1.right, ok: true }].concat(W1.wrong.map(function (w) { return { t: w[0], why: w[1] }; }));
      var r = M.rng(s.seed + n * 101);
      for (var i = opts.length - 1; i > 0; i--) { var k = Math.floor(r() * (i + 1)); var tmp = opts[i]; opts[i] = opts[k]; opts[k] = tmp; }
      var list = h('div', { class: 'vr-why' });
      opts.forEach(function (o) {
        list.appendChild(h('button', { class: 'vr-btn ghost vr-whyopt', text: o.t, onclick: function (ev) {
          if (done) return;
          tries++;
          s.answers.push({ region: n, q: W1.q, chose: o.t, right: !!o.ok, try: tries });
          if (o.ok) {
            done = true;
            ev.currentTarget.classList.add('right');
            var pts = tries === 1 ? 10 : 5;
            G.addPoints(pts, 'Why did this happen?');
            live.className = 'vr-whyok';
            live.textContent = 'Right. ' + (tries === 1 ? '+10 for the first try.' : '+5.');
          } else {
            ev.currentTarget.classList.add('wrong');
            ev.currentTarget.disabled = true;
            live.textContent = 'Not quite. ' + o.why;
          }
        } }));
      });
      body.appendChild(list);
      body.appendChild(live);
    }
    body.appendChild(h('h3', { text: 'Field note' }));
    var prompt = D.LINES.fieldNote.replace('{region}', reg.short.toLowerCase());
    body.appendChild(h('label', { for: 'vr-note', text: prompt }));
    var ta = h('textarea', { id: 'vr-note', rows: 3, maxlength: 400 });
    ta.value = (s.notes[n] && s.notes[n].text) || '';
    body.appendChild(ta);
    body.appendChild(h('div', { class: 'vr-row end' }, [
      h('button', { class: 'vr-btn ghost', text: 'Later', onclick: function () { closeById('promo'); } }),
      h('button', { class: 'vr-btn big', text: 'Save the note', onclick: function () {
        if (ta.value.trim()) s.notes[n] = { text: ta.value.trim(), prompt: prompt, season: s.clock.season };
        closeById('promo');
      } })
    ]));
    openPanel('promo', 'Promotion · ' + reg.short, body, { icon: '🎖️', cls: 'wide' });
  }

  // ── tutorial (games rule 7: on the real controls, skippable, replayable) ──
  var TUT = [
    { text: 'Walk with ← → or A and D. On a touch screen, hold the left or right side.', anchor: 'ranger',
      start: function (t) { t.x0 = G.state.x; }, done: function (t) { return Math.abs(G.state.x - t.x0) > 0.25; } },
    { text: 'Point at things to read about them. Try the dock or the station.', anchor: 'ranger', next: true,
      start: function (t) { t.wantHover = true; }, done: function (t) { return t.hovered; } },
    { text: 'This is your job board. It always holds something to do. Open it.', anchor: 'vr-b-board',
      start: function (t) { t.wantBoard = true; }, done: function (t) { return t.boarded && !blocking(); } },
    { text: 'The clock: one season is 5 minutes, and it stops whenever a panel is open. The tent skips to the next time of day.', anchor: 'vr-clock', next: true,
      done: function () { return false; } },
    { text: 'Press ➜ Go to travel to your goal. Your first goal is the station.', anchor: 'vr-go',
      start: function (t) { G.state.tracked = 'main'; t.wantGo = true; t.wantStation = true; }, done: function (t) { return t.stationed; } }
  ];
  function startTutorial() {
    tut = { i: -1 };
    nextTut();
  }
  function nextTut() {
    tut.i++;
    var box = $('vr-tut');
    if (tut.i >= TUT.length) { endTutorial(); return; }
    var st = TUT[tut.i];
    if (st.start) st.start(tut);
    box.innerHTML = '';
    box.appendChild(h('p', { text: st.text }));
    var row = h('div', { class: 'vr-row' });
    if (st.next) row.appendChild(h('button', { class: 'vr-btn', text: 'Next', onclick: nextTut }));
    row.appendChild(h('button', { class: 'vr-btn ghost', text: 'Skip tutorial', onclick: endTutorial }));
    box.appendChild(row);
    box.appendChild(h('small', { text: (tut.i + 1) + ' of ' + TUT.length }));
    box.hidden = false;
    tutPlace();
  }
  function tutTick() {
    var st = TUT[tut.i];
    if (st && st.done(tut)) { nextTut(); return; }
    tutPlace();
  }
  function tutPlace() {
    var st = TUT[tut.i]; if (!st) return;
    var box = $('vr-tut');
    var x, y, arrowDir = 'down';
    if (st.anchor === 'ranger' && G.view) {
      x = (G.drawX * VR.draw.SW - G.view.left) * G.view.k;
      y = ((W.groundY(G.state.strip, G.drawX) - 130 - G.view.top) * G.view.k) - box.offsetHeight - 30;
      if (y < 70) y = 70;
    } else {
      var a = $(st.anchor);
      if (!a) return;
      var ar = a.getBoundingClientRect(), sr = $('vr-stage').getBoundingClientRect();
      x = ar.left - sr.left + ar.width / 2;
      if (ar.top - sr.top < sr.height / 2) { y = ar.bottom - sr.top + 14; arrowDir = 'up'; }
      else y = ar.top - sr.top - box.offsetHeight - 14;
      document.querySelectorAll('.vr-glow').forEach(function (e) { if (e !== a) e.classList.remove('vr-glow'); });
      a.classList.add('vr-glow');
    }
    var bw = box.offsetWidth;
    var bx = Math.max(8, Math.min(G.cssW - bw - 8, x - bw / 2));
    box.style.transform = 'translate(' + Math.round(bx) + 'px,' + Math.round(y) + 'px)';
    box.setAttribute('data-arrow', arrowDir);
    box.style.setProperty('--ax', Math.round(Math.max(16, Math.min(bw - 16, x - bx))) + 'px');
  }
  function endTutorial() {
    tut = null;
    $('vr-tut').hidden = true;
    document.querySelectorAll('.vr-glow').forEach(function (e) { e.classList.remove('vr-glow'); });
    G.state.tutorialDone = true;
    G.save();
  }
  // The clock waits while the tutorial is reading to the student.
  function tutorialHoldsClock() { return !!tut || !$('vr-radio').hidden; }

  function init(game, opts) {
    G = game;
    buildHud();
    bindPointer();
    $('vr-stage').setAttribute('tabindex', '-1');
    if (opts.first && !G.state.sessions_seenTitle) { G.state.sessions_seenTitle = true; openTitle(); }
    else if (!G.state.tutorialDone) startTutorial();   // reloaded mid-tutorial: pick it back up
    else openNews();
  }

  VR.ui = { openPanel: openPanel, closeById: closeById, init: init, frame: frame, refresh: refresh, toast: toast, blocking: blocking, closeTop: closeTop,
    openStation: openStation, openBoard: openBoard, openMap: openMap, openTruck: openTruck, openPause: openPause,
    openReport: openReport, openNews: openNews, seasonCard: seasonCard, arrived: arrived, go: go,
    tutorialHoldsClock: tutorialHoldsClock, isOpen: isOpen, startTutorial: startTutorial,
    radio: radio, openPromotion: openPromotion, openJournal: openJournal, openSpeciesCard: openSpeciesCard,
    h: h, speciesPic: speciesPic, closeAll: closeAll, openTeacherReport: openTeacherReport, badgesBody: badgesBody };
})(this);
