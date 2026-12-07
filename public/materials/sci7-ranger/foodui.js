/* Valley Ranger · foodui.js
   The food and garden parts of the screen: the energy-and-money chip on the HUD, the pack (eat),
   the station's Supplies tab (buy food and seeds), the garden panel (plant, pick, the two care dials),
   and the garden drawn beside the station with a hover pop-up for every plot.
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
      h('span', { class: 'vr-eico', id: 'vr-e-ico', 'aria-hidden': 'true', text: '🍎' }),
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
    setc($('vr-e-ico'), 'text', m === 'empty' ? '😩' : m === 'hungry' ? '🥱' : '🍎');
    setc($('vr-b-energy'), 'class', 'vr-chip vr-energy ' + m);
    setc($('vr-b-energy'), 'aria-label', 'Energy ' + e + ' of 100' + (m === 'hungry' ? ', hungry: walking slower' : m === 'empty' ? ', out of energy: walking slowly' : '') + '. Money ' + money(f.money) + '. Open the pack (F)');
  }
  function refresh() { cache = {}; }

  // Messages when energy crosses a line (from the engine's drain).
  function hungerLine(kind) {
    if (kind === 'hungry') VR.ui.toast('🥱 You\'re getting hungry, so you walk a bit slower. Eat from your pack (F).', 'big');
    if (kind === 'empty') VR.ui.toast('😩 Out of energy. You can still walk, just slowly. Eat something, or pick from the garden.', 'big');
  }

  // ── Pack: eat ──
  function openPack() {
    var f = food();
    var body = h('div', { class: 'vr-pack' });
    body.appendChild(h('p', { class: 'vr-lead', text: 'Energy ' + Math.round(f.energy) + ' of 100 · ' + money(f.money) + '. Walking and paddling use energy; standing still uses a little. Panels stop the clock, so they use none.' }));
    var ids = Object.keys(F.ITEMS).filter(function (id) { return f.pack[id] > 0; });
    body.appendChild(h('h3', { text: 'Food' }));
    if (!ids.length) body.appendChild(h('p', { class: 'vr-muted', text: 'Your pack is empty. Buy food at the station (Supplies), or pick from the garden.' }));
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
      body.appendChild(h('h3', { text: 'Seeds and saplings' }));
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
    wrap.appendChild(h('h3', { text: 'Food' }));
    var ul = h('ul', { class: 'vr-shop' });
    Object.keys(F.ITEMS).forEach(function (id) { var it = F.ITEMS[id]; if (it.price) ul.appendChild(row(id, it, false)); });
    wrap.appendChild(ul);
    wrap.appendChild(h('h3', { text: 'Seeds and saplings for the garden' }));
    var ul2 = h('ul', { class: 'vr-shop' });
    Object.keys(F.SEEDS).forEach(function (id) { ul2.appendChild(row(id, F.SEEDS[id], true)); });
    wrap.appendChild(ul2);
    syncButtons();
    return wrap;
  }

  // ── Garden panel ──
  function plotName(p) { return (p.spot === 'tree' ? 'Tree spot ' + (p.i - F.GARDEN.beds + 1) : 'Bed ' + (p.i + 1)); }
  function plantName(p) {
    if (!p.kind) return '';
    if (p.kind === 'straw') return 'Strawberry' + (p.from === 'runner' ? ' (runner clone)' : '');
    return 'Apple · ' + p.variety + (p.grafted ? ' (grafted)' : ' (from seed)');
  }
  function plotIcon(p) { var st = F.stage(p); if (!p.kind) return p.spot === 'tree' ? '🕳️' : '🟫'; if (st.key === 'seed') return '🫘'; if (st.key === 'sprout') return '🌱'; return p.kind === 'straw' ? (p.ripe ? '🍓' : '🌿') : (p.ripe ? '🍎' : '🌳'); }

  function openGarden() {
    var f = food(), g = f.garden, season = W.seasonOf(G.state.clock);
    var body = h('div', { class: 'vr-garden' });
    body.appendChild(h('p', { class: 'vr-lead' }, [h('b', { text: 'How the plants look: ' }), g.lookLine || F.looks(g, season).line]));
    // dials
    var dials = h('div', { class: 'vr-dials' });
    ['water', 'compost'].forEach(function (key) {
      var d = F.DIALS[key];
      var out = h('output', { class: 'vr-dval', text: g[key] + ' ' + d.unit });
      var inp = h('input', { type: 'range', min: d.min, max: d.max, step: d.step, value: g[key], 'aria-label': d.name + ' (' + d.unit + ')' });
      inp.addEventListener('input', function () { g[key] = +inp.value; out.textContent = g[key] + ' ' + d.unit; });
      dials.appendChild(h('div', { class: 'vr-dial' }, [
        h('div', { class: 'vr-dtop' }, [h('label', { text: key === 'water' ? '💧 Water for each plant' : '🍂 Compost for each bed, each season' }), out]),
        inp,
        h('div', { class: 'vr-dfoot' }, [h('span', { text: d.min + ' ' + d.unit }), h('span', { text: d.max + ' ' + d.unit })])
      ]));
    });
    body.appendChild(dials);
    var bag = h('p', { class: 'vr-meta', hidden: true, text: 'The bag says "PLANT FOOD!", but compost isn\'t food for a plant. It holds minerals that roots take up with water. A plant makes its own food, sugar, in its leaves from light, water and carbon dioxide.' });
    body.appendChild(h('p', { class: 'vr-meta' }, ['The plants show a change after the next time of day. ',
      h('button', { class: 'vr-btn ghost small', text: '🔎 Read the compost bag', onclick: function () { bag.hidden = !bag.hidden; } })]));
    body.appendChild(bag);
    // plots
    var grid = h('div', { class: 'vr-plots' });
    g.plots.forEach(function (p) { grid.appendChild(plotCard(p)); });
    body.appendChild(grid);
    body.appendChild(h('p', { class: 'vr-muted', text: 'Plants grow in daylight. They rest at night and all winter. Nothing here dies or spoils.' }));
    VR.ui.openPanel('garden', 'Station garden', body, { icon: '🌱', cls: 'wide' });
    function plotCard(p) {
      var st = F.stage(p);
      var acts = h('div', { class: 'vr-jb' });
      if (!p.kind) {
        var seeds = Object.keys(f.seeds).filter(function (id) { return f.seeds[id] > 0 && F.SEEDS[id].spot === p.spot; });
        if (!seeds.length) acts.appendChild(h('small', { class: 'vr-muted', text: p.spot === 'tree' ? 'No apple seeds or saplings. Supplies at the station.' : 'No strawberry seeds. Supplies at the station.' }));
        seeds.forEach(function (id) {
          var sd = F.SEEDS[id];
          acts.appendChild(h('button', { class: 'vr-btn', text: sd.icon + ' Plant ' + (sd.variety ? sd.variety + ' sapling' : sd.name.toLowerCase()) + ' (' + f.seeds[id] + ')', onclick: function () {
            var r = F.plant(f, p.i, id);
            if (!r.ok) { VR.ui.toast(r.why); return; }
            VR.ui.toast(sd.icon + ' Planted in ' + plotName(p).toLowerCase() + '.');
            redo();
          } }));
        });
      } else {
        if (p.ripe) acts.appendChild(h('button', { class: 'vr-btn', text: 'Pick ' + (p.kind === 'straw' ? '🍓' : '🍎') + ' ×' + p.ripe, onclick: function () {
          var r = F.pick(f, p.i);
          if (r) { VR.ui.toast((r.id === 'berries' ? '🍓 ' + r.n + (r.n > 1 ? ' handfuls' : ' handful') + ' of strawberries' : '🍎 ' + r.n + (r.n > 1 ? ' apples' : ' apple')) + ' into your pack.'); }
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
    function redo() { VR.ui.closeById('garden'); openGarden(); }
  }

  // ── Garden drawing (beside the station) ──
  var LEAF = { good: '#2f8a3e', dryish: '#4f8a38', wilt: '#6d8a3a', wettish: '#7fa142', soggy: '#b3b54a', palish: '#6faa55', pale: '#a5cf84', edgy: '#2f8a3e', burnt: '#3f7f38', dormant: '#8a8f6a' };
  var BEDS_X = [-39, -13, 13, 39], TREES_X = [-62, 62], S = 1.3;   // drawn 1.3× so the plants read at play size

  function drawGarden(ctx, l, x, y, season, t) {
    var f = food(), g = f.garden, look = g.lookKey || 'good';
    var top = G.cam.y;
    // whole-garden hit first, so each plot's hit (pushed after) wins under the mouse
    G.hits.push({ kind: 'landmark', ref: l, x: x - 82 * S, y: y - 140 * S - top, w: 164 * S, h: 150 * S, name: l.name, pop: l.pop });
    ctx.save(); ctx.scale(S, S);
    // tree spots (behind the bed)
    TREES_X.forEach(function (tx, k) {
      var p = g.plots[F.GARDEN.beds + k];
      ctx.save(); ctx.translate(tx, 0);
      drawTree(ctx, p, season, look, t);
      ctx.restore();
      G.hits.push({ kind: 'plot', ref: p, x: x + (tx - 26) * S, y: y - 130 * S - top, w: 52 * S, h: 122 * S, name: plotName(p) + (p.kind ? ' · ' + plantName(p) : ''), pop: plotPop(p, g, season) });
    });
    // raised bed
    ctx.fillStyle = '#7a5a38'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillRect(-52, -12, 104, 14); ctx.strokeRect(-52, -12, 104, 14);
    ctx.fillStyle = look === 'soggy' ? '#4a3a2c' : look === 'wilt' ? '#8a7254' : '#5a4330';
    ctx.fillRect(-49, -15, 98, 5);
    if (look === 'soggy') { ctx.fillStyle = 'rgba(120,170,200,0.7)'; ctx.beginPath(); ctx.ellipse(-20, -14, 10, 2.5, 0, 0, Math.PI * 2); ctx.ellipse(22, -14, 8, 2, 0, 0, Math.PI * 2); ctx.fill(); }
    if (look === 'wilt') { ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 1; [-30, 4, 30].forEach(function (cx) { ctx.beginPath(); ctx.moveTo(cx, -15); ctx.lineTo(cx + 3, -11); ctx.stroke(); }); }
    BEDS_X.forEach(function (bx, k) {
      var p = g.plots[k];
      ctx.save(); ctx.translate(bx, -14);
      drawStraw(ctx, p, season, look);
      ctx.restore();
      G.hits.push({ kind: 'plot', ref: p, x: x + (bx - 13) * S, y: y - 48 * S - top, w: 26 * S, h: 50 * S, name: plotName(p) + (p.kind ? ' · ' + plantName(p) : ''), pop: plotPop(p, g, season) });
    });
    ctx.restore();
    return null;     // hits pushed here
  }
  function plotPop(p, g, season) {
    if (!p.kind) return p.spot === 'tree' ? 'An empty spot for an apple tree. Press Space here to plant.' : 'An empty bed for strawberries. Press Space here to plant.';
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

  function drawTree(ctx, p, season, look, t) {
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    if (!p.kind) {      // a stake marks the empty spot
      ctx.fillStyle = '#5a4330'; ctx.beginPath(); ctx.ellipse(0, 0, 12, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a86b'; ctx.fillRect(-2, -26, 4, 26); ctx.strokeRect(-2, -26, 4, 26); return;
    }
    var st = F.stage(p);
    ctx.fillStyle = leafFill(look, season);
    if (st.key === 'seed') { ctx.fillStyle = '#4a3624'; ctx.beginPath(); ctx.arc(0, 0, 4, Math.PI, 0); ctx.fill(); return; }
    if (st.key === 'sprout') {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -16); ctx.stroke();
      if (season !== 3) { leaf(ctx, 0, -14, 5, -0.8, look); leaf(ctx, 0, -14, 5, 0.8, look); }
      return;
    }
    var grown = st.key === 'grown';
    var th = grown ? 66 : 30 + 30 * Math.min(1, st.frac), cr = grown ? 30 : 12 + 12 * Math.min(1, st.frac);
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-3.5, -th, 7, th); ctx.strokeRect(-3.5, -th, 7, th);
    if (season === 3) {      // bare branches in winter
      ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 3;
      [[-cr, -th - cr * 0.7], [cr, -th - cr * 0.6], [0, -th - cr * 1.1], [-cr * 0.6, -th - cr * 1.0], [cr * 0.6, -th - cr * 0.9]].forEach(function (b) { ctx.beginPath(); ctx.moveTo(0, -th + 4); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
      ctx.strokeStyle = INK; ctx.lineWidth = 2; return;
    }
    var sway = t ? Math.sin(t * 1.3 + p.i) * 1.5 : 0;
    ctx.fillStyle = leafFill(look, season);
    [[-cr * 0.45, -th - cr * 0.3, cr * 0.75], [cr * 0.45, -th - cr * 0.35, cr * 0.72], [0, -th - cr * 0.85, cr * 0.8]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0] + sway, c[1], c[2], 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    if (look === 'burnt' || look === 'edgy') { ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sway, -th - cr * 0.85, cr * 0.8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.strokeStyle = INK; }
    if (!grown) return;
    var spots = [[-18, -th - 6], [14, -th - 10], [-4, -th - 30], [20, -th - 30], [-22, -th - 26], [4, -th - 14]];
    if (season === 0) {       // blossom
      ctx.fillStyle = '#fbe3ec'; spots.forEach(function (c) { ctx.beginPath(); ctx.arc(c[0] + sway, c[1], 3.5, 0, Math.PI * 2); ctx.fill(); });
    } else if (p.ripe || p.set) {
      var n = p.ripe || p.set;
      ctx.fillStyle = p.ripe ? '#c8102e' : '#9fcf5a'; ctx.lineWidth = 1.5;
      spots.slice(0, n).forEach(function (c) { ctx.beginPath(); ctx.arc(c[0] + sway, c[1], p.ripe ? 5 : 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    }
  }

  VR.foodui = { init: init, frame: frame, refresh: refresh, hungerLine: hungerLine, openPack: openPack, openGarden: openGarden,
    suppliesBody: suppliesBody, drawGarden: drawGarden };
})(this);
