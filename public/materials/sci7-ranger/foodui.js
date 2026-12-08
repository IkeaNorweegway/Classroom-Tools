/* Valley Ranger · foodui.js
   The food and garden parts of the screen: the energy-and-money chip on the HUD, the pack (eat),
   the station's Supplies tab (strawberries, seeds and runner plants), the garden panel (plant, pick,
   water, compost, weed), and the small strawberry bed drawn by the dock path with a hover pop-up for every plot.
   Rules live in food.js. Loaded after ui.js and before engine.js. */
(function (root) {
  'use strict';
  var VR = root.VR, F = VR.food, W = VR.world, D = VR.data;
  var G = null, INK = '#1f2a24';
  var $ = function (id) { return document.getElementById(id); };
  var cache = {};

  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function food() { return F.ensure(G.state); }
  function money(n) { return '$' + n; }

  // ── HUD chip: energy bar and money. Click (or F) opens the pack. ──
  function init(game) {
    G = game;
    var left = document.querySelector('.vr-hud > div');
    var chip = h('button', { class: 'vr-chip vr-energy', id: 'vr-b-energy', 'aria-label': 'Energy and pack (F)', onclick: function () { if (!VR.ui.blocking()) openPack(); } }, [
      h('span', { class: 'vr-eico', id: 'vr-e-ico', 'aria-hidden': 'true', text: '🍓' }),
      h('span', { class: 'vr-et' }, [
        h('span', { class: 'vr-erow' }, [h('span', { text: 'Energy' }), h('b', { id: 'vr-e-val', text: '80' })]),
        h('span', { class: 'vr-track' }, [h('span', { class: 'vr-fill', id: 'vr-e-fill' })])
      ]),
      h('b', { class: 'vr-money', id: 'vr-money', text: '$20' })
    ]);
    left.appendChild(chip);
  }
  function setc(el, key, val) { var id = el.id + ':' + key; if (cache[id] === val) return; cache[id] = val; if (key === 'text') el.textContent = val; else if (key === 'transform') el.style.transform = val; else el.setAttribute(key, val); }
  function frame() {
    var f = food(), e = Math.round(f.energy), m = F.mood(f);
    setc($('vr-e-val'), 'text', String(e));
    setc($('vr-e-fill'), 'transform', 'scaleX(' + (f.energy / F.MAX).toFixed(3) + ')');
    setc($('vr-money'), 'text', money(f.money));
    setc($('vr-e-ico'), 'text', m === 'empty' ? '😩' : m === 'hungry' ? '🥱' : '🍓');
    setc($('vr-b-energy'), 'class', 'vr-chip vr-energy ' + m);
    setc($('vr-b-energy'), 'aria-label', 'Energy ' + e + ' of 100' + (m === 'hungry' ? ', hungry: walking slower' : m === 'empty' ? ', out of energy: walking slowly' : '') + '. Money ' + money(f.money) + '. Open the pack (F)');
  }
  function refresh() { cache = {}; }

  // Messages when energy crosses a line (from the engine's drain).
  function hungerLine(kind) {
    if (kind === 'hungry') VR.ui.toast('🥱 You\'re getting hungry, so you walk a bit slower. Eat from your pack (F).', 'big');
    if (kind === 'empty') VR.ui.toast('😩 Out of energy. You can still walk, just slowly. Eat strawberries from your pack (F), or pick from the garden.', 'big');
  }

  // ── Pack: eat ──
  function openPack() {
    var f = food();
    var body = h('div', { class: 'vr-pack' });
    body.appendChild(h('p', { class: 'vr-lead', text: 'Energy ' + Math.round(f.energy) + ' of 100 · ' + money(f.money) + '. Walking and paddling use energy; standing still uses a little. Panels stop the clock, so they use none.' }));
    var ids = Object.keys(F.ITEMS).filter(function (id) { return f.pack[id] > 0; });
    body.appendChild(h('h3', { text: 'Food' }));
    if (!ids.length) body.appendChild(h('p', { class: 'vr-muted', text: 'Your pack is empty. Buy a basket at the station (Supplies), or pick from the garden.' }));
    var list = h('ul', { class: 'vr-shop' });
    ids.forEach(function (id) {
      var it = F.ITEMS[id];
      list.appendChild(h('li', {}, [
        h('span', { class: 'vr-si', 'aria-hidden': 'true', text: it.icon }),
        h('span', { class: 'vr-st' }, [h('b', { text: it.name + ' ×' + f.pack[id] }), h('small', { text: '+' + it.energy + ' energy. ' + it.from })]),
        h('button', { class: 'vr-btn', text: 'Eat', 'aria-label': 'Eat ' + it.name, onclick: function () {
          var r = F.eat(f, id);
          if (r && r.full) VR.ui.toast('You\'re full. Save it for later.');
          else if (r) VR.ui.toast(it.icon + ' +' + Math.round(r.gain) + ' energy');
          rerender();
        } })
      ]));
    });
    if (ids.length) body.appendChild(list);
    var sids = Object.keys(f.seeds).filter(function (id) { return f.seeds[id] > 0; });
    if (sids.length) {
      body.appendChild(h('h3', { text: 'For the garden' }));
      body.appendChild(h('p', { class: 'vr-meta', text: sids.map(function (id) { return F.SEEDS[id].icon + ' ' + F.SEEDS[id].name + ' ×' + f.seeds[id]; }).join(' · ') + '. Plant them in the garden by the station.' }));
    }
    VR.ui.openPanel('pack', 'Pack', body, { icon: '🎒', cls: 'small' });
    function rerender() { VR.ui.closeById('pack'); openPack(); }
  }

  // ── Station: Supplies tab ──
  function suppliesBody() {
    var f = food();
    var wrap = h('div', { class: 'vr-supplies' });
    var lead = h('p', { class: 'vr-lead', text: '' });
    function lines() { lead.textContent = 'You have ' + money(f.money) + '. Your pay is ' + money(F.payFor(G.state)) + ' at the end of every season (more as you earn regions).'; }
    lines();
    wrap.appendChild(lead);
    function row(id, it, isSeed) {
      var have = (isSeed ? f.seeds : f.pack)[id] || 0;
      var note = isSeed ? it.pop : '+' + it.energy + ' energy. ' + it.from;
      var btn = h('button', { class: 'vr-btn', text: 'Buy ' + money(it.price), 'aria-label': 'Buy ' + it.name + ' for ' + money(it.price) });
      var count = h('b', { text: it.name + (have ? ' (have ' + have + ')' : '') });
      btn.addEventListener('click', function () {
        var r = F.buy(f, id);
        if (!r.ok) { VR.ui.toast(r.why); return; }
        VR.ui.toast(it.icon + ' ' + it.name + ' bought.');
        count.textContent = it.name + ' (have ' + ((isSeed ? f.seeds : f.pack)[id] || 0) + ')';
        lines(); syncButtons();
      });
      btns.push({ b: btn, price: it.price });
      return h('li', {}, [h('span', { class: 'vr-si', 'aria-hidden': 'true', text: it.icon }), h('span', { class: 'vr-st' }, [count, h('small', { text: note })]), btn]);
    }
    var btns = [];
    function syncButtons() { btns.forEach(function (x) { x.b.disabled = f.money < x.price; }); }
    wrap.appendChild(h('h3', { text: 'Strawberries' }));
    var ul = h('ul', { class: 'vr-shop' });
    Object.keys(F.ITEMS).forEach(function (id) { var it = F.ITEMS[id]; if (it.price) ul.appendChild(row(id, it, false)); });
    wrap.appendChild(ul);
    wrap.appendChild(h('h3', { text: 'To grow your own' }));
    var ul2 = h('ul', { class: 'vr-shop' });
    Object.keys(F.SEEDS).forEach(function (id) { ul2.appendChild(row(id, F.SEEDS[id], true)); });
    wrap.appendChild(ul2);
    syncButtons();
    return wrap;
  }

  // ── Garden panel ──
  function plotName(p) { return 'Spot ' + (p.i + 1); }
  function plantName(p) {
    if (!p.kind) return '';
    return 'Strawberry' + (p.from === 'seed' ? ' (from seed)' : ' (runner clone)');
  }
  function plotIcon(p) { var st = F.stage(p); if (!p.kind) return '🟫'; if (st.key === 'seed') return '🫘'; if (st.key === 'sprout') return '🌱'; return p.ripe ? '🍓' : '🌿'; }
  function weedWord(n) { return n === 0 ? 'none' : n < 3 ? 'a few' : 'lots'; }

  // The three jobs that keep the bed going. Each meter shows how much, never where the sweet spot is:
  // the plants' look is the clue.
  var JOBS = [
    { key: 'water', icon: '💧', label: 'Soil water', btn: '💧 Water', lo: 'dry', hi: 'soaked', act: function (f) { F.water(f); return '💧 Watered the bed.'; } },
    { key: 'minerals', icon: '🍂', label: 'Minerals in the soil', btn: '🍂 Add compost', lo: 'few', hi: 'lots', act: function (f) { F.compost(f); return '🍂 Dug a scoop of compost into the bed.'; } },
    { key: 'weeds', icon: '🌾', label: 'Weeds', btn: '🌾 Pull weeds', act: function (f) { var n = F.weed(f); return n ? '🌾 Pulled ' + n + (n > 1 ? ' weeds.' : ' weed.') : 'No weeds to pull.'; } }
  ];

  function openGarden(focusKey) {
    var f = food(), g = f.garden, season = W.seasonOf(G.state.clock);
    var body = h('div', { class: 'vr-garden' });
    body.appendChild(h('p', { class: 'vr-lead' }, [h('b', { text: 'How the plants look: ' }), g.lookLine || F.looks(g, season).line]));
    var jobs = h('div', { class: 'vr-dials' });
    JOBS.forEach(function (j) {
      var max = F.SOIL[j.key].max, v = g[j.key];
      var meter = j.key === 'weeds' ? h('p', { class: 'vr-meta', text: weedWord(v) + (v ? ' (' + v + ')' : '') })
        : h('div', {}, [
          h('span', { class: 'vr-track', role: 'img', 'aria-label': j.label + ': ' + Math.round(v * 10) + '%' }, [h('span', { class: 'vr-fill', style: 'transform:scaleX(' + (v / max).toFixed(2) + ')' })]),
          h('div', { class: 'vr-dfoot' }, [h('span', { text: j.lo }), h('span', { text: j.hi })])
        ]);
      var b = h('button', { class: 'vr-btn', 'data-job': j.key, text: j.btn, onclick: function () { VR.ui.toast(j.act(f)); redo(j.key); } });
      if (season === 3) { b.disabled = true; b.title = 'The ground is frozen until spring.'; }
      jobs.appendChild(h('div', { class: 'vr-dial' }, [h('div', { class: 'vr-dtop' }, [h('label', { text: j.icon + ' ' + j.label })]), meter, b]));
    });
    body.appendChild(jobs);
    var bag = h('p', { class: 'vr-meta', hidden: true, text: 'The bag says "PLANT FOOD!", but compost isn\'t food for a plant. It holds minerals that roots take up with water. A plant makes its own food, sugar, in its leaves from light, water and carbon dioxide.' });
    body.appendChild(h('p', { class: 'vr-meta' }, [season === 3 ? 'The bed is frozen until spring. ' : 'The soil dries out and the plants use up minerals, so come back often. The plants show a change after the next time of day. ',
      h('button', { class: 'vr-btn ghost small', text: '🔎 Read the compost bag', onclick: function () { bag.hidden = !bag.hidden; } })]));
    body.appendChild(bag);
    var grid = h('div', { class: 'vr-plots' });
    g.plots.forEach(function (p) { grid.appendChild(plotCard(p)); });
    body.appendChild(grid);
    body.appendChild(h('p', { class: 'vr-muted', text: 'Plants grow in daylight. They rest at night and all winter. Nothing here dies or spoils.' }));
    VR.ui.openPanel('garden', 'Station garden', body, { icon: '🍓', cls: 'wide' });
    if (focusKey) { var fb = document.querySelector('#vr-p-garden [data-job="' + focusKey + '"]'); if (fb && !fb.disabled) fb.focus(); }
    function plotCard(p) {
      var st = F.stage(p);
      var acts = h('div', { class: 'vr-jb' });
      if (!p.kind) {
        var seeds = Object.keys(f.seeds).filter(function (id) { return f.seeds[id] > 0; });
        if (!seeds.length) acts.appendChild(h('small', { class: 'vr-muted', text: 'Nothing to plant. Seeds and runner plants are at the station (Supplies).' }));
        seeds.forEach(function (id) {
          var sd = F.SEEDS[id];
          acts.appendChild(h('button', { class: 'vr-btn', text: sd.icon + ' Plant ' + (id === 'runner' ? 'a runner' : 'a seed') + ' (' + f.seeds[id] + ')', onclick: function () {
            var r = F.plant(f, p.i, id);
            if (!r.ok) { VR.ui.toast(r.why); return; }
            VR.ui.toast(sd.icon + ' Planted in ' + plotName(p).toLowerCase() + '.');
            redo();
          } }));
        });
      } else {
        if (p.ripe) acts.appendChild(h('button', { class: 'vr-btn', text: 'Pick 🍓 ×' + p.ripe, onclick: function () {
          var r = F.pick(f, p.i);
          if (r) VR.ui.toast('🍓 ' + r.n + (r.n > 1 ? ' handfuls' : ' handful') + ' of strawberries into your pack.');
          redo();
        } }));
        var dig = h('button', { class: 'vr-btn ghost small', text: 'Dig up' });
        dig.addEventListener('click', function () {
          if (dig.getAttribute('data-sure')) { F.dig(f, p.i); VR.ui.toast('Dug up. ' + plotName(p) + ' is empty.'); redo(); return; }
          dig.setAttribute('data-sure', '1'); dig.textContent = 'Sure? Dig up';
        });
        acts.appendChild(dig);
      }
      var bar = h('span', { class: 'vr-track' }, [h('span', { class: 'vr-fill', style: 'transform:scaleX(' + Math.min(1, st.frac).toFixed(2) + ')' })]);
      return h('div', { class: 'vr-plot' + (p.ripe ? ' ripe' : '') }, [
        h('span', { class: 'vr-ji', 'aria-hidden': 'true', text: plotIcon(p) }),
        h('div', { class: 'vr-jt' }, [
          h('p', { class: 'vr-jtitle', text: plotName(p) + (p.kind ? ' · ' + plantName(p) : '') }),
          h('p', { class: 'vr-meta', text: st.name + (p.kind && st.frac < 1 ? ' · ' + Math.round(st.frac * 100) + '% grown' : '') }),
          p.kind ? bar : null
        ]),
        acts
      ]);
    }
    function redo(k) { VR.ui.closeById('garden'); openGarden(k); }
  }

  // ── Garden drawing: one small raised bed beside the dock path ──
  var LEAF = { good: '#2f8a3e', weeds: '#2f8a3e', weedy: '#3f8a3a', dryish: '#4f8a38', wilt: '#6d8a3a', wettish: '#7fa142', soggy: '#b3b54a', palish: '#6faa55', pale: '#a5cf84', edgy: '#2f8a3e', burnt: '#3f7f38', dormant: '#8a8f6a' };
  var SPOT_X = [-26, 0, 26], WEED_X = [-39, 13, -13, 39], S = 1.25;

  function drawGarden(ctx, l, x, y, season, t) {
    var f = food(), g = f.garden, look = g.lookKey || 'good';
    var top = G.cam.y;
    // whole-garden hit first, so each spot's hit (pushed after) wins under the mouse
    G.hits.push({ kind: 'landmark', ref: l, x: x - 48 * S, y: y - 50 * S - top, w: 96 * S, h: 56 * S, name: l.name, pop: l.pop });
    ctx.save(); ctx.scale(S, S);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillStyle = '#7a5a38'; ctx.fillRect(-44, -12, 88, 14); ctx.strokeRect(-44, -12, 88, 14);
    ctx.fillStyle = look === 'soggy' ? '#4a3a2c' : look === 'wilt' ? '#8a7254' : '#5a4330';
    ctx.fillRect(-41, -15, 82, 5);
    if (look === 'soggy') { ctx.fillStyle = 'rgba(120,170,200,0.7)'; ctx.beginPath(); ctx.ellipse(-14, -14, 9, 2.5, 0, 0, Math.PI * 2); ctx.ellipse(18, -14, 7, 2, 0, 0, Math.PI * 2); ctx.fill(); }
    if (look === 'wilt') { ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 1; [-20, 6, 30].forEach(function (cx) { ctx.beginPath(); ctx.moveTo(cx, -15); ctx.lineTo(cx + 3, -11); ctx.stroke(); }); }
    if (season !== 3) for (var w = 0; w < g.weeds; w++) drawWeed(ctx, WEED_X[w], -14);
    SPOT_X.forEach(function (bx, k) {
      var p = g.plots[k];
      ctx.save(); ctx.translate(bx, -14);
      drawStraw(ctx, p, season, look);
      ctx.restore();
      G.hits.push({ kind: 'plot', ref: p, x: x + (bx - 13) * S, y: y - 46 * S - top, w: 26 * S, h: 48 * S, name: plotName(p) + (p.kind ? ' · ' + plantName(p) : ''), pop: plotPop(p, g, season) });
    });
    ctx.restore();
    return null;     // hits pushed here
  }
  function drawWeed(ctx, wx, wy) {
    ctx.save(); ctx.translate(wx, wy); ctx.strokeStyle = '#7d8f2c'; ctx.lineWidth = 1.6;
    [-0.5, 0, 0.45].forEach(function (a) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * 9, -Math.cos(a) * 12); ctx.stroke(); });
    ctx.restore();
  }
  function plotPop(p, g, season) {
    if (!p.kind) return 'An empty spot in the strawberry bed. Press Space here to plant.';
    var st = F.stage(p);
    var s = st.name + '. ';
    if (st.key === 'seed') return s + 'Under the soil, the seed is taking up water. Its stored food feeds it until the first leaves open.';
    return s + (g.lookLine || F.looks(g, season).line);
  }

  function leafFill(look, season) { return LEAF[season === 3 ? 'dormant' : look] || LEAF.good; }
  function leaf(ctx, x, y, r, ang, look) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang + (look === 'wilt' ? 0.7 : look === 'dryish' ? 0.35 : 0));
    ctx.beginPath(); ctx.ellipse(0, -r, r * 0.6, r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (look === 'burnt' || look === 'edgy') { ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -r, r * 0.6, r, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    ctx.restore();
  }

  function drawStraw(ctx, p, season, look) {
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    if (!p.kind) return;
    var st = F.stage(p);
    if (season === 3 && st.key !== 'seed') {   // straw mulch over the crowns
      ctx.fillStyle = '#d9c27a'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 6, 0, Math.PI, 0); ctx.fill(); ctx.stroke(); return;
    }
    ctx.fillStyle = leafFill(look, season);
    if (st.key === 'seed') { ctx.fillStyle = '#4a3624'; ctx.beginPath(); ctx.arc(0, 0, 3, Math.PI, 0); ctx.fill(); return; }
    if (st.key === 'sprout') { leaf(ctx, 0, 0, 4, -0.6, look); leaf(ctx, 0, 0, 4, 0.6, look); return; }
    var n = st.key === 'young' ? 3 : 5, r = st.key === 'young' ? 6 : 8;
    for (var i = 0; i < n; i++) leaf(ctx, 0, 0, r, (i - (n - 1) / 2) * 0.55, look);
    if (st.key !== 'grown') return;
    if (p.ripe) {
      ctx.fillStyle = '#d7263d';
      for (var b = 0; b < Math.min(3, p.ripe + 1); b++) { ctx.beginPath(); ctx.moveTo(-8 + b * 8, -4); ctx.lineTo(-11 + b * 8, -10); ctx.lineTo(-5 + b * 8, -10); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    } else if (p.fruit < F.STRAW.cycle / 2) {
      ctx.fillStyle = '#fff'; [[-9, -16], [8, -18]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(c[0], c[1], 1.2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; });
    } else {
      ctx.fillStyle = '#b8d66a'; [[-8, -6], [8, -7]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    }
  }

  VR.foodui = { init: init, frame: frame, refresh: refresh, hungerLine: hungerLine, openPack: openPack, openGarden: openGarden,
    suppliesBody: suppliesBody, drawGarden: drawGarden };
})(this);
