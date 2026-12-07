/* Valley Ranger · draw.js
   Canvas drawing of the side-view strip. Reads the game; never changes it, except to list
   what can be hovered this frame (G.hits). Logical view: 720 px high, 1 screen = 1280 px.
   Flat shapes with a 2 px dark outline (silhouette rule, design v1 §5). Species art and
   state art arrive in batch 3; scenery plants here already follow their silhouette cues
   (willow: many thin stems; aspen: white trunk, round leaves; spruce: tall narrow cone;
   cattail: brown head; fescue: tufted bunch; lichen: pale mat). */
(function (root) {
  'use strict';
  var VR = root.VR, D = VR.data, W = VR.world;
  var SW = 1280, VH = 720;
  var INK = '#1f2a24';

  // ── colour helpers ──
  function hex(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgb(a) { return 'rgb(' + (a[0] | 0) + ',' + (a[1] | 0) + ',' + (a[2] | 0) + ')'; }
  function mixc(a, b, t) { a = typeof a === 'string' ? hex(a) : a; b = typeof b === 'string' ? hex(b) : b; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function shade(c, f) { c = typeof c === 'string' ? hex(c) : c; return f < 0 ? mixc(c, [0, 0, 0], -f) : mixc(c, [255, 255, 255], f); }

  // A region colour at world x, blended across borders so the land changes smoothly.
  function regionColour(strip, x, key) {
    var r = W.regionAt(strip, x);
    var c = hex(r[key]);
    var next = null, t = 0;
    if (x > r.x1 - 0.35) { next = W.regionAt(strip, r.x1 + 0.01); t = (x - (r.x1 - 0.35)) / 0.7; }
    else if (x < r.x0 + 0.35) { next = W.regionAt(strip, r.x0 - 0.01); t = ((r.x0 + 0.35) - x) / 0.7; }
    if (next && next !== r) c = mixc(c, next[key], Math.min(0.5, t));
    return c;
  }

  function seasonTint(c, season, kind) {
    // kind: 'leaf' (deciduous), 'grass', 'land'
    if (season === 0 && kind !== 'land') return shade(c, 0.12);
    if (season === 2) return kind === 'leaf' ? mixc(c, '#e2b23a', 0.75) : mixc(c, '#c8a860', kind === 'grass' ? 0.6 : 0.35);
    if (season === 3) return kind === 'land' ? mixc(c, '#f4f7fb', 0.85) : mixc(c, '#b9a98a', 0.6);
    return c;
  }

  // Time of day: sky multiplier and overlay. Blends from the last phase over its first 8 s.
  var PHASE_LOOK = [
    { sky: ['#f6c6b0', '#fde6c8'], over: [255, 170, 140, 0.10] },   // dawn
    { sky: null, over: [0, 0, 0, 0] },                               // day
    { sky: ['#f19a6b', '#fbd09a'], over: [255, 120, 60, 0.16] },    // dusk
    { sky: ['#0e1a38', '#2a3c64'], over: [12, 22, 58, 0.48] }       // night
  ];
  function phaseBlend(clock) {
    var p = clock.phase, prev = (p + 3) % 4;
    var t = Math.min(1, clock.t / 8);
    return { p: p, prev: prev, t: t };
  }

  // ── main ──
  function render(G, ctx, cssW, cssH, dpr, now) {
    var s = G.state, cam = G.cam;
    var k = cssH / VH;
    var LW = cssW / k;                       // logical width visible
    var left = cam.x * SW - LW / 2;          // logical px of the left edge
    var top = cam.y;                         // logical px of the top edge (canoe drop)
    var strip = s.strip;
    var clock = s.clock, season = W.seasonOf(clock);
    var anim = G.animating && !G.reduced;
    var t = anim ? now / 1000 : 0;
    G.hits = [];

    ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    var cx = cam.x;
    var pb = phaseBlend(clock);

    // 1. Sky
    var r0 = W.regionAt(strip, cx);
    var skyTop = hex(r0.sky[0]), skyBot = hex(r0.sky[1]);
    function skyFor(ph) { var L = PHASE_LOOK[ph]; return L.sky ? [hex(L.sky[0]), hex(L.sky[1])] : [skyTop, skyBot]; }
    var sp = skyFor(pb.prev), sn = skyFor(pb.p);
    var sTop = mixc(sp[0], sn[0], pb.t), sBot = mixc(sp[1], sn[1], pb.t);
    if (season === 3) { sTop = mixc(sTop, '#c9d3dc', 0.3); sBot = mixc(sBot, '#e8edf2', 0.3); }
    var g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, rgb(sTop)); g.addColorStop(1, rgb(sBot));
    ctx.fillStyle = g; ctx.fillRect(0, 0, LW, VH);

    // Sun or moon, along an arc through the four times of day.
    var dayPos = (clock.phase + clock.t / D.PHASE_SECONDS) / 4;     // 0..1 over a season's "day"
    var night = clock.phase === 3;
    var arc = night ? (clock.t / D.PHASE_SECONDS) : Math.min(1, dayPos / 0.75);
    var sx = LW * (0.1 + 0.8 * arc), sy = 330 - Math.sin(arc * Math.PI) * 250 - top * 0.1;
    ctx.fillStyle = night ? '#eef2ff' : (clock.phase === 1 ? '#fff6c8' : '#ffd08a');
    ctx.beginPath(); ctx.arc(sx, sy, night ? 22 : 30, 0, Math.PI * 2); ctx.fill();
    if (night) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (var st = 0; st < 40; st++) { var px = (st * 397 % 1000) / 1000 * LW, py = (st * 211 % 1000) / 1000 * 300; ctx.fillRect(px, py, 2, 2); } }

    ctx.save();
    ctx.translate(0, -top);

    // 2. Far layer: mountains in the west, low hills or mesas elsewhere (parallax 0.15)
    var par1 = G.reduced ? 1 : 0.15, par2 = G.reduced ? 1 : 0.45;
    drawRange(ctx, strip, left, LW, par1, 'far', function (wx, u) {
      var r = W.regionAt(strip, wx);
      var amp = strip === 'coulee' ? 60 : (r.id === 'rockies' ? 280 : r.id === 'foothills' ? 200 : r.id === 'boreal' ? 120 : r.id === 'prairie' ? 40 : 90);
      var base = strip === 'coulee' ? 380 : 410;
      var m = tri(u * 2.7) * 0.55 + tri(u * 6.1 + 0.37) * 0.3 + tri(u * 13.3 + 0.11) * 0.12;
      if (strip === 'coulee') m = (Math.sin(u * 5.3) > 0.1 ? 0.95 : 0.55) + Math.sin(u * 31) * 0.02;   // flat-topped mesas
      return base - amp * m;
    }, season, clock);
    // snow caps on the far peaks in the west
    // 3. Mid layer: rolling hills with a tree fringe (parallax 0.45)
    drawRange(ctx, strip, left, LW, par2, 'mid', function (wx, u) {
      var r = W.regionAt(strip, wx);
      var amp = r.id === 'rockies' ? 90 : r.id === 'foothills' ? 70 : r.id === 'prairie' ? 18 : 40;
      return 455 - amp * (0.5 + 0.5 * Math.sin(u * 3.1 + 0.4)) - 10 * Math.sin(u * 8.3);
    }, season, clock);

    var x0 = left / SW - 0.2, x1 = (left + LW) / SW + 0.2;

    // 4. Ground: surface band, topsoil, then the underground layer (bottom fifth)
    drawGround(ctx, strip, left, LW, x0, x1, season, waterY);

    // 5. Water over the ground (cross-section), then banks and the boardwalk
    var waterY = D.STRIPS[strip].waterY;
    (D.WATER[strip] || []).forEach(function (w) {
      if (w.x1 < x0 || w.x0 > x1) return;
      var a = Math.max(w.x0, x0) * SW - left, b = Math.min(w.x1, x1) * SW - left;
      var frozen = season === 3;
      var wg = ctx.createLinearGradient(0, waterY, 0, 680);
      wg.addColorStop(0, frozen ? '#dfeaf2' : '#5aa6b8'); wg.addColorStop(1, frozen ? '#8fb0c2' : '#1f5b6e');
      ctx.fillStyle = wg; ctx.fillRect(a, waterY, b - a, 680 - waterY);
      // shimmer lines (decorative: stop with the clock)
      if (!frozen) {
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
        for (var i = 0; i < 14; i++) {
          var lx = ((i * 173.3 + t * 18) % (b - a + 200)) + a - 100, ly = waterY + 8 + (i * 37 % 90);
          if (lx > a && lx < b - 30) { ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 26, ly); ctx.stroke(); }
        }
      } else {
        ctx.fillStyle = '#f2f7fb'; ctx.fillRect(a, waterY - 3, b - a, 10);
      }
      // water plants and stones on the bed
      ctx.fillStyle = '#3d4a3a';
      for (var xx = Math.ceil(Math.max(w.x0, x0) * 10) / 10; xx < Math.min(w.x1, x1); xx += 0.1) {
        var bx = xx * SW - left, h = 30 + (Math.sin(xx * 97) + 1) * 22;
        ctx.strokeStyle = frozen ? '#5c7462' : '#3f7a4d'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(bx, 680); ctx.quadraticCurveTo(bx + 8 * Math.sin(t + xx * 9), 680 - h / 2, bx + 4, 680 - h); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(bx + 30, 678, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
      }
    });

    drawBanks(ctx, strip, left, LW, x0, x1, season, waterY);
    // 6. Back scenery
    var dec = W.decor(strip);
    var front = [];
    for (var di = 0; di < dec.length; di++) {
      var d = dec[di];
      if (d.x < x0 || d.x > x1) continue;
      if (d.d === 2 && (d.kind === 'grass' || d.kind === 'reeds' || d.kind === 'lichen' || d.kind === 'sage')) { front.push(d); continue; }
      drawDecor(ctx, d, d.x * SW - left, W.groundY(strip, d.x) - (2 - d.d) * 8, season, t, strip);
    }

    // 6b. State art (batch 3c): each symptom in the state its meter picks, before the landmarks.
    W.artItems(s, strip).forEach(function (pair) {
      var st = W.artState(s, pair.item);
      if (!st || st.pop === null || st.pop === undefined) return;
      drawStateArt(ctx, G, pair, st, strip, left, x0, x1, season, t, waterY, top);
    });

    // 7. Landmarks
    W.landmarks(strip).forEach(function (l) {
      if (l.x < x0 - 0.2 || l.x > x1 + 0.2) return;
      var lx = l.x * SW - left, ly = W.groundY(strip, l.x);
      var box = drawLandmark(ctx, l, lx, ly, season, t, s, waterY);
      if (box) G.hits.push({ kind: 'landmark', ref: l, x: box[0], y: box[1] - top, w: box[2], h: box[3], name: l.name, pop: l.pop });
    });

    // 8. Peek zone and border signs
    drawBorders(ctx, G, left, LW, x0, x1);

    // 9. Job spots
    s.jobs.forEach(function (j) {
      if (j.done || j.strip !== strip) return;
      var q = W.reqOf(j);
      j.spots.forEach(function (x, i) {
        if (j.got[i] || x < x0 || x > x1) return;
        var jx = x * SW - left, jy = q.mode === 'canoe' ? waterY - 4 : W.groundY(strip, x);
        var tracked = s.tracked === j.uid;
        var bob = anim ? Math.sin(t * 3 + x * 7) * 4 : 0;
        drawPin(ctx, jx, jy - 96 + bob, q.icon, tracked);
        G.hits.push({ kind: 'spot', ref: j, i: i, x: jx - 26, y: jy - 150 + bob - top, w: 52, h: 80, name: q.title, pop: q.title + (q.phase ? ' (' + q.phase.map(function (p) { return D.PHASES[p].toLowerCase(); }).join(' or ') + ')' : '') });
      });
    });

    // 9b. Animal signs (design §8): flat markers on the ground, one per sighting type.
    var signList = (VR.signs && VR.signs.SIGNS) || [];
    signList.forEach(function (sign) {
      if (!W.signVisible(sign, s)) return;
      var entry = s.signs && s.signs[sign.id];
      var lvl = entry ? entry.level : 0;
      var peek = !W.isHeld(s, sign.region);
      sign.at.forEach(function (x) {
        if (x < x0 || x > x1) return;
        var sx = x * SW - left, gy = W.groundY(strip, x) - 4;
        var cy = gy - signLift(sign.type);
        drawSignMarker(ctx, sign.type, sx, gy, anim ? t : 0);
        if (lvl >= 3) drawTick(ctx, sx + 12, cy - 4);
        var name = 'Sign', pop;
        if (peek) pop = sign.l1;
        else {
          pop = lvl ? W.signText(sign, lvl) : 'Something here. Take a look.';
          if (lvl >= 3) name = signName(sign);
        }
        G.hits.push({ kind: 'sign', ref: sign, x: sx - 18, y: cy - 20 - top, w: 36, h: 40, name: name, pop: pop });
      });
    });

    // 10. The ranger (or the canoe, or the truck while driving)
    var rx = G.drawX * SW - left;
    if (G.drive) {
      var dy = W.groundY(strip, G.drawX);
      drawTruck(ctx, rx, dy, G.drive.dir, t);
    } else if (s.mode === 'canoe') {
      drawCanoe(ctx, rx, waterY + 34, s.facing, t, G.moving);
    } else {
      drawRanger(ctx, rx, W.groundY(strip, G.drawX), s.facing, G.moving ? G.walkT : 0, G.reduced);
    }

    // 11. Front scenery
    front.forEach(function (d) { drawDecor(ctx, d, d.x * SW - left, W.groundY(strip, d.x) + 6, season, t, strip); });

    ctx.restore();

    // 12. Time-of-day overlay
    var ov = PHASE_LOOK[pb.p].over, op = PHASE_LOOK[pb.prev].over;
    var oc = [op[0] + (ov[0] - op[0]) * pb.t, op[1] + (ov[1] - op[1]) * pb.t, op[2] + (ov[2] - op[2]) * pb.t];
    var oa = op[3] + (ov[3] - op[3]) * pb.t;
    if (oa > 0.01) { ctx.fillStyle = 'rgba(' + (oc[0] | 0) + ',' + (oc[1] | 0) + ',' + (oc[2] | 0) + ',' + oa.toFixed(3) + ')'; ctx.fillRect(0, 0, LW, VH); }
    // A soft light around the ranger at night, so the path stays readable.
    if (clock.phase === 3) {
      var ry = (s.mode === 'canoe' ? waterY + 34 : W.groundY(strip, G.drawX)) - 40 - top;
      var lg = ctx.createRadialGradient(rx, ry, 10, rx, ry, 260);
      lg.addColorStop(0, 'rgba(255,240,200,0.28)'); lg.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = lg; ctx.fillRect(rx - 260, ry - 260, 520, 520);
    }
    // Falling snow in winter (decorative)
    if (season === 3 && anim) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (var f = 0; f < 70; f++) {
        var fx = ((f * 151.7 + t * (14 + f % 7) * 2) % (LW + 40)) - 20, fy = ((f * 89.3 + t * (30 + f % 5 * 6)) % VH);
        ctx.fillRect(fx + Math.sin(t + f) * 6, fy, 3, 3);
      }
    }
    G.view = { k: k, left: left, top: top, LW: LW };
  }

  function tri(v) { var f = v - Math.floor(v); return 1 - Math.abs(f * 2 - 1); }   // 0..1 triangle wave: sharp peaks

  // A parallax hill range. hf(wx, u) gives the top y; u is the layer coordinate.
  function drawRange(ctx, strip, left, LW, par, key, hf, season, clock) {
    var off = left * par;
    var cxw = (left + LW / 2) / SW;
    var c = regionColour(strip, Math.max(0, cxw), key);
    if (season === 3) c = mixc(c, '#dfe6ee', 0.45);
    else if (season === 2 && key === 'mid') c = mixc(c, '#b99a55', 0.3);
    if (clock.phase === 3) c = shade(c, -0.35);
    ctx.fillStyle = rgb(c);
    ctx.beginPath(); ctx.moveTo(0, VH + 200);
    var tops = [];
    for (var px = -20; px <= LW + 20; px += 16) {
      var u = (off + px) / SW;
      var wx = (left + px) / SW;
      var y = hf(wx, u);
      tops.push([px, y]);
      ctx.lineTo(px, y);
    }
    ctx.lineTo(LW + 20, VH + 200); ctx.closePath(); ctx.fill();
    // snow caps on high far peaks
    if (key === 'far') {
      ctx.fillStyle = 'rgba(248,250,252,0.9)';
      for (var i = 1; i < tops.length - 1; i++) {
        var y0 = tops[i][1];
        if (y0 < 205 && tops[i - 1][1] > y0 && tops[i + 1][1] >= y0) {
          var px0 = tops[i][0];
          ctx.beginPath(); ctx.moveTo(px0 - 34, y0 + 30); ctx.lineTo(px0, y0); ctx.lineTo(px0 + 34, y0 + 30); ctx.lineTo(px0 + 12, y0 + 22); ctx.lineTo(px0, y0 + 32); ctx.lineTo(px0 - 14, y0 + 22); ctx.closePath(); ctx.fill();
        }
      }
    }
  }

  // Horizontal gradient that follows the region colours across the view (one fill, no seams).
  function hgrad(ctx, strip, left, LW, key, f) {
    var g = ctx.createLinearGradient(0, 0, LW, 0);
    for (var i = 0; i <= 10; i++) {
      var wx = (left + i / 10 * LW) / SW;
      g.addColorStop(i / 10, rgb(f(regionColour(strip, Math.max(0, wx), key))));
    }
    return g;
  }

  function drawGround(ctx, strip, left, LW, x0, x1, season, waterY) {
    var STEP = 16, soilTop = 576;
    var pts = [];
    for (var px = -20; px <= LW + 20; px += STEP) pts.push([px, W.groundY(strip, (left + px) / SW)]);
    // topsoil body
    ctx.fillStyle = hgrad(ctx, strip, left, LW, 'soil', function (c) { return shade(c, 0.15); });
    ctx.beginPath(); ctx.moveTo(pts[0][0], VH + 200);
    pts.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
    ctx.lineTo(pts[pts.length - 1][0], VH + 200); ctx.closePath(); ctx.fill();
    // underground layer (the bottom fifth): darker, with a dashed line where it starts
    ctx.fillStyle = hgrad(ctx, strip, left, LW, 'soil', function (c) { return shade(c, -0.12); });
    ctx.fillRect(-20, soilTop + 8, LW + 40, VH + 200);
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2; ctx.setLineDash([10, 10]);
    ctx.beginPath(); ctx.moveTo(0, soilTop + 8); ctx.lineTo(LW, soilTop + 8); ctx.stroke(); ctx.setLineDash([]);
    // surface band (grass, or snow in winter)
    ctx.fillStyle = hgrad(ctx, strip, left, LW, 'land', function (c) { return seasonTint(c, season, 'land'); });
    ctx.beginPath();
    pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    for (var j = pts.length - 1; j >= 0; j--) ctx.lineTo(pts[j][0], pts[j][1] + 16);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(31,42,36,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke();
    // stones in the soil (seeded by position)
    ctx.fillStyle = 'rgba(40,30,20,0.35)';
    for (var sx = Math.floor(x0 * 8) / 8; sx < x1; sx += 0.125) {
      if (W.waterAt(strip, sx)) continue;
      var h = Math.sin(sx * 911.7) * 43758.5; h -= Math.floor(h);
      ctx.beginPath(); ctx.ellipse(sx * SW - left + h * 120, soilTop + 40 + h * 90, 10 + h * 12, 6 + h * 5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Sloped banks where the land meets the water, the bed under it, and the boardwalk along it.
  function drawBanks(ctx, strip, left, LW, x0, x1, season, waterY) {
    var bank = D.STRIPS[strip].waterY - 14;
    (D.WATER[strip] || []).forEach(function (w) {
      if (w.x1 < x0 - 0.2 || w.x0 > x1 + 0.2) return;
      var a2 = Math.max(w.x0, x0 - 0.2) * SW - left, b2 = Math.min(w.x1, x1 + 0.2) * SW - left;
      ctx.fillStyle = rgb(shade(regionColour(strip, (w.x0 + w.x1) / 2, 'soil'), -0.2));
      ctx.fillRect(a2, 680, b2 - a2, VH + 200);
      [[w.x0, 1], [w.x1, -1]].forEach(function (e) {
        var ex = e[0] * SW - left; if (ex < -200 || ex > LW + 200) return;
        var gy = W.groundY(strip, e[0] - e[1] * 0.02), dir = e[1];
        ctx.fillStyle = rgb(shade(regionColour(strip, e[0], 'soil'), 0.15));
        ctx.beginPath(); ctx.moveTo(ex - dir * 2, gy); ctx.lineTo(ex + dir * 18, waterY + 4); ctx.lineTo(ex + dir * 90, 682); ctx.lineTo(ex - dir * 2, 682); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(31,42,36,0.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(ex - dir * 2, gy); ctx.lineTo(ex + dir * 18, waterY + 4); ctx.lineTo(ex + dir * 90, 682); ctx.stroke();
      });
      ctx.fillStyle = '#8a6a45'; ctx.fillRect(a2, bank, b2 - a2, waterY - bank);
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a2, bank); ctx.lineTo(b2, bank); ctx.moveTo(a2, waterY); ctx.lineTo(b2, waterY); ctx.stroke();
      ctx.fillStyle = '#6b5236';
      for (var p = Math.ceil((left + a2) / 120) * 120 - left; p < b2; p += 120) ctx.fillRect(p, waterY, 7, 36);
      if (season === 3) { ctx.fillStyle = '#f4f7fb'; ctx.fillRect(a2, bank - 4, b2 - a2, 5); }
    });
  }

  // ── scenery plants ──
  function drawDecor(ctx, d, x, y, season, t, strip) {
    var s = d.s * (0.8 + d.d * 0.12);
    var fade = d.d === 0 ? 0.25 : d.d === 1 ? 0.1 : 0;
    var sway = t ? Math.sin(t * 1.3 + d.x * 40) * 2 : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = INK; ctx.lineWidth = 2 / s;
    function F(c) { ctx.fillStyle = rgb(fade ? mixc(c, '#dfe8e6', fade) : c); }
    switch (d.kind) {
      case 'spruce': case 'blackspruce': {
        var tall = d.kind === 'spruce' ? 150 : 120, wide = d.kind === 'spruce' ? 38 : 22;
        F(hex('#5b4630')); ctx.fillRect(-4, -14, 8, 14);
        F(hex(d.kind === 'spruce' ? '#2f5b40' : '#3a5a3c'));
        ctx.beginPath(); ctx.moveTo(0, -tall);
        for (var i = 0; i < 5; i++) { var yy = -tall + (i + 1) * tall / 5.6; var ww = wide * (i + 1) / 5; ctx.lineTo(ww + sway * 0.3, yy); ctx.lineTo(ww * 0.45, yy - 4); }
        ctx.lineTo(wide, -12); ctx.lineTo(-wide, -12);
        for (var j = 4; j >= 0; j--) { var y2 = -tall + (j + 1) * tall / 5.6; var w2 = wide * (j + 1) / 5; ctx.lineTo(-w2 * 0.45, y2 - 4); ctx.lineTo(-w2 + sway * 0.3, y2); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        if (season === 3) { ctx.fillStyle = '#f5f8fb'; for (var k2 = 1; k2 < 5; k2++) { var y3 = -tall + k2 * tall / 5.6; ctx.fillRect(-wide * k2 / 5 * 0.7, y3 - 2, wide * k2 / 5 * 1.4, 4); } }
        break;
      }
      case 'whitebark': {
        F(hex('#6a5a48')); ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-3, -70); ctx.lineTo(4, -70); ctx.lineTo(6, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        F(hex('#4f6b4a'));
        [[-20, -78, 26], [16, -88, 22], [-2, -104, 24]].forEach(function (c) { ctx.beginPath(); ctx.ellipse(c[0], c[1], c[2], c[2] * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
        if (season === 3) { ctx.fillStyle = '#f5f8fb'; ctx.fillRect(-26, -96, 52, 5); }
        break;
      }
      case 'aspen': case 'cottonwood': {
        var big = d.kind === 'cottonwood';
        F(hex(big ? '#8a7a66' : '#eef0ea'));
        ctx.beginPath(); ctx.rect(-4, -95, 8, 95); ctx.fill(); ctx.stroke();
        if (!big) { ctx.fillStyle = '#2b2b2b'; for (var m = 0; m < 4; m++) ctx.fillRect(-3, -20 - m * 18, 5, 2); }
        if (season !== 3) {
          F(seasonTint(hex(big ? '#5f8a47' : '#6fa44c'), season, 'leaf'));
          var blobs = big ? [[-34, -110, 34], [22, -118, 36], [-4, -146, 32], [36, -94, 22]] : [[-18, -104, 20], [14, -112, 22], [-2, -134, 20]];
          blobs.forEach(function (c) { ctx.beginPath(); ctx.arc(c[0] + sway, c[1], c[2], 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
        } else {
          ctx.strokeStyle = '#59524a'; ctx.lineWidth = 2 / s;
          [[-24, -128], [20, -134], [0, -150], [-30, -100], [26, -104]].forEach(function (c) { ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(c[0], c[1]); ctx.stroke(); });
        }
        break;
      }
      case 'willow': {
        var stem = season === 3 ? '#9a4a32' : '#6c5a3a';
        ctx.strokeStyle = stem; ctx.lineWidth = 3 / s;
        for (var n = -4; n <= 4; n++) { ctx.beginPath(); ctx.moveTo(n * 3, 0); ctx.quadraticCurveTo(n * 8, -30, n * 12 + sway, -62 - Math.abs(n) * -2); ctx.stroke(); }
        if (season !== 3) {
          F(seasonTint(hex('#7fae58'), season, 'leaf'));
          for (var n2 = -4; n2 <= 4; n2 += 2) { ctx.beginPath(); ctx.ellipse(n2 * 12 + sway, -60, 9, 16, n2 * 0.08, 0, Math.PI * 2); ctx.fill(); }
          ctx.strokeStyle = INK; ctx.lineWidth = 2 / s;
        }
        break;
      }
      case 'reeds': {
        ctx.strokeStyle = season === 3 ? '#a59a7a' : '#4d7a3c'; ctx.lineWidth = 3 / s;
        for (var r = -3; r <= 3; r++) { ctx.beginPath(); ctx.moveTo(r * 4, 0); ctx.lineTo(r * 6 + sway, -50 - (r & 1) * 10); ctx.stroke(); }
        F(hex('#6b4a2c')); ctx.lineWidth = 2 / s; ctx.strokeStyle = INK;
        ctx.beginPath(); ctx.ellipse(6 + sway, -52, 4, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();   // cattail head
        break;
      }
      case 'grass': {
        ctx.strokeStyle = rgb(seasonTint(hex(strip === 'coulee' ? '#a7a05a' : '#7c9a48'), season, 'grass')); ctx.lineWidth = 2.5 / s;
        for (var gq = -5; gq <= 5; gq++) { ctx.beginPath(); ctx.moveTo(gq * 2, 0); ctx.quadraticCurveTo(gq * 4, -12, gq * 6 + sway, -24 - (gq & 1) * 6); ctx.stroke(); }
        break;
      }
      case 'sage': {
        F(season === 3 ? hex('#c7cbc4') : hex('#9fae9b'));
        [[-10, -12, 12], [6, -16, 13], [0, -24, 10]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
        break;
      }
      case 'lichen': {
        F(hex('#d9dccb'));
        ctx.beginPath(); ctx.ellipse(0, -3, 22, 6, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
        break;
      }
      case 'yucca': {
        ctx.strokeStyle = '#5d7a4a'; ctx.lineWidth = 3 / s;
        for (var yv = -5; yv <= 5; yv++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(yv * 5, -26 + Math.abs(yv) * 2); ctx.stroke(); }
        if (season === 1) { ctx.strokeStyle = '#6b5a3a'; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(2, -64); ctx.stroke(); F(hex('#f3f0dc')); for (var b = 0; b < 4; b++) { ctx.beginPath(); ctx.arc(3, -40 - b * 6, 4, 0, Math.PI * 2); ctx.fill(); } }
        break;
      }
      case 'rock': {
        F(hex('#8d8f8a'));
        ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-16, -16); ctx.lineTo(2, -22); ctx.lineTo(20, -10); ctx.lineTo(24, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (season === 3) { ctx.fillStyle = '#f5f8fb'; ctx.fillRect(-14, -22, 26, 5); }
        break;
      }
      case 'hoodoo': {
        F(hex('#c69a6a')); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-9, -80); ctx.lineTo(9, -80); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        F(hex('#7a6552')); ctx.beginPath(); ctx.ellipse(0, -84, 18, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        break;
      }
      case 'fencepost': {
        F(hex('#7a6040')); ctx.fillRect(-3, -36, 6, 36); ctx.strokeRect(-3, -36, 6, 36);
        ctx.strokeStyle = 'rgba(60,60,60,0.7)'; ctx.lineWidth = 1 / s;
        ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(40, -30); ctx.moveTo(-40, -18); ctx.lineTo(40, -18); ctx.stroke();
        break;
      }
      case 'bale': {
        F(hex('#d8b65a')); ctx.beginPath(); ctx.arc(0, -16, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -16, 8, 0, Math.PI * 2); ctx.stroke();
        break;
      }
    }
    ctx.restore();
  }

  // ── animal sign markers: flat shapes, 2 px outline, about 18 px across ──
  function signLift(type) {
    if (type === 'call') return 60;
    if (type === 'feather') return 12;
    if (type === 'chew') return 9;
    if (type === 'browse' || type === 'other') return 8;
    if (type === 'scat' || type === 'cache') return 7;
    if (type === 'track') return 6;
    return 4;
  }

  function drawSignMarker(ctx, type, x, gy, t) {
    ctx.save(); ctx.translate(x, gy);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (type === 'call') ctx.translate(0, -60);
    switch (type) {
      case 'track':
        ctx.fillStyle = '#3b2a1c';
        [-6, 0, 6].forEach(function (dx) { ctx.beginPath(); ctx.ellipse(dx, -4, 3, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
        break;
      case 'scat':
        ctx.fillStyle = '#6b4a2c';
        [[-4, -5, 4, 3], [4, -4, 4, 3]].forEach(function (b) { ctx.beginPath(); ctx.ellipse(b[0], b[1], b[2], b[3], 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
        break;
      case 'chew':
        ctx.fillStyle = '#c69a6a';
        ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-4, -12); ctx.lineTo(0, -18); ctx.lineTo(4, -12); ctx.lineTo(6, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      case 'browse':
        ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(4, -12); ctx.stroke();
        ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(4, -12); ctx.stroke();
        ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(4, -12); ctx.lineTo(9, -18); ctx.stroke();
        ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(4, -12); ctx.lineTo(9, -18); ctx.stroke();
        break;
      case 'call':
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
        [6, 11, 16].forEach(function (r) { ctx.beginPath(); ctx.arc(0, 0, r, -0.6, 0.6); ctx.stroke(); });
        break;
      case 'feather':
        ctx.fillStyle = '#d9c7a3';
        ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(10, -12, 0, 0); ctx.quadraticCurveTo(-10, -12, 0, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#8a7a66'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, -2); ctx.stroke();
        break;
      case 'burrow':
        ctx.fillStyle = '#3b2a1c';
        ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      case 'cache':
        ctx.fillStyle = '#8a6a3a';
        [[-6, -3], [-2, -6], [3, -5], [6, -2], [0, -2]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 2.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
        break;
      default:
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, -8, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(4, -3); ctx.lineTo(9, 3); ctx.stroke();
        break;
    }
    ctx.restore();
  }

  function drawTick(ctx, x, y) {
    ctx.save(); ctx.strokeStyle = '#059669'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 3, y + 2); ctx.lineTo(x, y + 6); ctx.lineTo(x + 7, y - 4); ctx.stroke();
    ctx.restore();
  }

  function signName(sign) {
    var id = sign.species || sign.answer;
    var sp = ((VR.species && VR.species.SPECIES) || []).filter(function (x) { return x.id === id; })[0];
    if (sp) return sp.name;
    var ex = ((VR.signs && VR.signs.EXTRA_NAMES) || []).filter(function (x) { return x.id === id; })[0];
    return ex ? ex.name : 'Sign';
  }

  // ── landmarks. Return a hover box [x, y, w, h] in view coordinates (before the camera drop). ──
  function drawLandmark(ctx, l, x, y, season, t, s, waterY) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    var box = null;
    var snow = season === 3;
    switch (l.kind) {
      case 'station': {
        ctx.fillStyle = '#8a5a34'; ctx.fillRect(-120, -120, 240, 120); ctx.strokeRect(-120, -120, 240, 120);
        ctx.strokeStyle = 'rgba(31,42,36,0.35)';
        for (var lg = -110; lg < 0; lg += 14) { ctx.beginPath(); ctx.moveTo(-120, lg); ctx.lineTo(120, lg); ctx.stroke(); }
        ctx.strokeStyle = INK;
        ctx.fillStyle = snow ? '#eef3f7' : '#2f6a4a';
        ctx.beginPath(); ctx.moveTo(-140, -116); ctx.lineTo(0, -190); ctx.lineTo(140, -116); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#4a3220'; ctx.fillRect(-22, -72, 44, 72); ctx.strokeRect(-22, -72, 44, 72);       // door
        ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-92, -86, 44, 34); ctx.fillRect(48, -86, 44, 34);
        ctx.strokeRect(-92, -86, 44, 34); ctx.strokeRect(48, -86, 44, 34);
        ctx.fillStyle = '#f6f1de'; ctx.fillRect(-86, -150, 172, 24); ctx.strokeRect(-86, -150, 172, 24);
        ctx.fillStyle = INK; ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('GHOST PINE RANGERS', 0, -133);
        // flag + antenna
        ctx.beginPath(); ctx.moveTo(150, 0); ctx.lineTo(150, -210); ctx.stroke();
        ctx.fillStyle = '#059669'; ctx.beginPath(); ctx.moveTo(150, -210); ctx.lineTo(196 + (t ? Math.sin(t * 2) * 4 : 0), -198); ctx.lineTo(150, -186); ctx.closePath(); ctx.fill(); ctx.stroke();
        box = [x - 140, y - 200, 280, 200];
        break;
      }
      case 'dock': {
        var wy = waterY - y;
        ctx.fillStyle = '#9b7a52'; ctx.fillRect(-60, wy - 18, 120, 10); ctx.strokeRect(-60, wy - 18, 120, 10);
        ctx.fillStyle = '#6b5236'; [-52, 0, 48].forEach(function (p) { ctx.fillRect(p, wy - 8, 7, 40); });
        if (l.truck) { drawSign(ctx, -70, 'Boat launch'); }
        box = [x - 64, y - 70, 128, 90];
        break;
      }
      case 'trailhead': {
        drawSign(ctx, 0, l.name);
        ctx.fillStyle = '#e9ddc0'; ctx.beginPath(); ctx.ellipse(36, 2, 46, 6, 0, 0, Math.PI * 2); ctx.fill();
        box = [x - 60, y - 96, 120, 100];
        break;
      }
      case 'helipad': {
        ctx.fillStyle = '#9aa1a6'; ctx.beginPath(); ctx.ellipse(0, 2, 70, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f2f2f2'; ctx.font = '700 14px system-ui'; ctx.textAlign = 'center'; ctx.fillText('H', 0, 7);
        box = [x - 70, y - 30, 140, 40];
        break;
      }
      case 'barn': {
        ctx.fillStyle = '#a63c2c'; ctx.fillRect(-90, -110, 180, 110); ctx.strokeRect(-90, -110, 180, 110);
        ctx.fillStyle = snow ? '#eef3f7' : '#5b5b5b'; ctx.beginPath(); ctx.moveTo(-104, -106); ctx.lineTo(-60, -160); ctx.lineTo(60, -160); ctx.lineTo(104, -106); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#f2e6d0'; ctx.lineWidth = 4; ctx.strokeRect(-30, -78, 60, 78); ctx.beginPath(); ctx.moveTo(-30, -78); ctx.lineTo(30, 0); ctx.moveTo(30, -78); ctx.lineTo(-30, 0); ctx.stroke();
        box = [x - 104, y - 160, 208, 160];
        break;
      }
      case 'town': {
        [[-170, '#d9c7a3', 70], [-80, '#a8c3d6', 90], [20, '#e3b08a', 76], [120, '#c9d7b8', 64]].forEach(function (h) {
          ctx.fillStyle = h[1]; ctx.fillRect(h[0], -h[2], 80, h[2]); ctx.strokeRect(h[0], -h[2], 80, h[2]);
          ctx.fillStyle = snow ? '#eef3f7' : '#6a4a3a'; ctx.beginPath(); ctx.moveTo(h[0] - 8, -h[2]); ctx.lineTo(h[0] + 40, -h[2] - 34); ctx.lineTo(h[0] + 88, -h[2]); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffe9a8'; ctx.fillRect(h[0] + 26, -h[2] + 18, 26, 20); ctx.strokeRect(h[0] + 26, -h[2] + 18, 26, 20);
        });
        box = [x - 180, y - 130, 380, 130];
        break;
      }
      case 'townhall': {
        ctx.fillStyle = '#e8e1d0'; ctx.fillRect(-80, -120, 160, 120); ctx.strokeRect(-80, -120, 160, 120);
        ctx.fillStyle = '#7d6b58'; ctx.beginPath(); ctx.moveTo(-92, -118); ctx.lineTo(0, -160); ctx.lineTo(92, -118); ctx.closePath(); ctx.fill(); ctx.stroke();
        for (var c = -60; c <= 60; c += 30) { ctx.fillStyle = '#f6f1de'; ctx.fillRect(c - 4, -110, 8, 110); ctx.strokeRect(c - 4, -110, 8, 110); }
        ctx.fillStyle = INK; ctx.font = '700 12px system-ui'; ctx.textAlign = 'center'; ctx.fillText('TOWN HALL', 0, -126);
        box = [x - 92, y - 160, 184, 160];
        break;
      }
      case 'gravel': {
        ctx.fillStyle = '#b3aa9a'; ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(-40, -70, 20, -54); ctx.quadraticCurveTo(80, -40, 110, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        box = [x - 110, y - 70, 220, 70];
        break;
      }
      case 'snowfield': {
        ctx.fillStyle = '#f5f8fb'; ctx.beginPath(); ctx.ellipse(0, 2, 220, 18, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
        box = [x - 220, y - 30, 440, 34];
        break;
      }
      case 'treeline': case 'oldgrowth': case 'fescue': case 'marsh': case 'pond': {
        box = l.kind === 'pond' || l.kind === 'marsh' ? [x - 140, waterY - 10 + 0 - (0), 280, 120] : [x - 120, y - 150, 240, 150];
        if (l.kind === 'marsh') {
          ctx.translate(0, waterY - y);
          for (var ci = -6; ci <= 6; ci++) {
            ctx.strokeStyle = snow ? '#a59a7a' : '#4d7a3c'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(ci * 22, 6); ctx.lineTo(ci * 22 + 3, -60 - (ci & 1) * 12); ctx.stroke();
            ctx.fillStyle = '#6b4a2c'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(ci * 22 + 3, -60 - (ci & 1) * 12, 5, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          box = [x - 140, waterY - 80, 280, 90];
        }
        if (l.kind === 'pond') box = [x - 140, waterY, 280, 100];
        break;
      }
      case 'dam': {
        ctx.translate(0, waterY - y);
        ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.moveTo(-40, 120); ctx.lineTo(-18, -6); ctx.lineTo(20, -6); ctx.lineTo(44, 120); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#4e3a24'; ctx.lineWidth = 3;
        for (var st = 0; st < 9; st++) { ctx.beginPath(); ctx.moveTo(-30 + st * 3, 100 - st * 12); ctx.lineTo(30 - st * 2, 90 - st * 12 + (st % 2 ? 8 : -6)); ctx.stroke(); }
        box = [x - 44, waterY - 10, 88, 130];
        break;
      }
      case 'sign': {
        drawSign(ctx, 0, 'Caribou range');
        box = [x - 60, y - 96, 120, 100];
        break;
      }
      case 'burrows': {
        ctx.fillStyle = '#3b2a1c';
        [-60, -10, 50].forEach(function (b) { ctx.beginPath(); ctx.ellipse(b, 2, 12, 5, 0, 0, Math.PI * 2); ctx.fill(); });
        ctx.strokeStyle = 'rgba(59,42,28,0.8)'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(-60, 4); ctx.quadraticCurveTo(-40, 80, 10, 90); ctx.quadraticCurveTo(50, 92, 50, 4); ctx.stroke();
        box = [x - 80, y - 20, 160, 110];
        break;
      }
      case 'mound': {
        ctx.fillStyle = '#b89c62'; ctx.beginPath(); ctx.ellipse(0, 2, 60, 22, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3b2a1c'; ctx.beginPath(); ctx.ellipse(18, -6, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
        box = [x - 60, y - 26, 120, 30];
        break;
      }
      case 'damwall': {
        ctx.fillStyle = '#b9bcbf'; ctx.fillRect(-50, -170, 100, 190 + (waterY - y)); ctx.strokeRect(-50, -170, 100, 190 + (waterY - y));
        box = [x - 50, y - 170, 100, 180];
        break;
      }
      case 'hoodoos': {
        [-50, 0, 46].forEach(function (h, i) {
          var hh = 110 + i * 30 - (i === 2 ? 50 : 0);
          ctx.fillStyle = '#c69a6a'; ctx.beginPath(); ctx.moveTo(h - 18, 0); ctx.lineTo(h - 11, -hh); ctx.lineTo(h + 11, -hh); ctx.lineTo(h + 18, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#7a6552'; ctx.beginPath(); ctx.ellipse(h, -hh - 4, 22, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        box = [x - 80, y - 170, 160, 170];
        break;
      }
    }
    ctx.restore();
    return box;
  }

  function drawSign(ctx, x, text) {
    ctx.save(); ctx.translate(x, 0);
    ctx.fillStyle = '#6b5236'; ctx.fillRect(-4, -70, 8, 70); ctx.strokeRect(-4, -70, 8, 70);
    ctx.font = '700 13px system-ui, sans-serif';
    var w = Math.max(70, ctx.measureText(text).width + 20);
    ctx.fillStyle = '#7a5a34'; ctx.fillRect(-w / 2, -96, w, 28); ctx.strokeRect(-w / 2, -96, w, 28);
    ctx.fillStyle = '#fbf3dc'; ctx.textAlign = 'center'; ctx.fillText(text, 0, -77);
    ctx.restore();
  }

  function drawBorders(ctx, G, left, LW, x0, x1) {
    var s = G.state, strip = s.strip;
    var span = W.heldSpan(s, strip), range = W.walkRange(s, strip);
    if (!span) return;
    // a grey wash over every region you don't hold yet, fading in below the skyline
    D.REGIONS.forEach(function (rg) {
      if (rg.strip !== strip || W.isHeld(s, rg.n)) return;
      var a = rg.x0 * SW - left, b = rg.x1 * SW - left;
      if (b < 0 || a > LW) return;
      var wg = ctx.createLinearGradient(0, 330, 0, 470);
      wg.addColorStop(0, 'rgba(225,229,232,0)'); wg.addColorStop(1, 'rgba(225,229,232,0.34)');
      ctx.fillStyle = wg; ctx.fillRect(a, 330, b - a, VH + 200);
    });
    [[range[0], span[0]], [span[1], range[1]]].forEach(function (z, i) {
      if (z[1] - z[0] < 0.01) return;
      var a = z[0] * SW - left, b = z[1] * SW - left;
      if (b < -300 || a > LW + 300) return;
      // boundary sign at the held edge
      var edge = i === 0 ? span[0] : span[1];
      var ex = edge * SW - left, ey = W.groundY(strip, edge + (i === 0 ? -0.02 : 0.02));
      var other = W.regionAt(strip, edge + (i === 0 ? -0.05 : 0.05));
      ctx.save(); ctx.translate(ex, ey); ctx.strokeStyle = INK; ctx.lineWidth = 2;
      drawSign(ctx, 0, other.short + ' · ' + other.ranger);
      ctx.restore();
      G.hits.push({ kind: 'border', x: ex - 70, y: ey - 100 - G.cam.y, w: 140, h: 100, name: 'Region border',
        pop: D.LINES.border.replace('{ranger}', other.ranger).replace('{region}', other.short.toLowerCase()) });
      // rope at the far edge of the peek
      var fx = (i === 0 ? range[0] : range[1]) * SW - left;
      if (Math.abs((i === 0 ? range[0] : range[1]) - (i === 0 ? 0 : D.STRIPS[strip].screens)) > 0.01) {
        var fy = W.groundY(strip, i === 0 ? range[0] : range[1]);
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillStyle = '#e2c26a';
        ctx.fillRect(fx - 4, fy - 50, 8, 50); ctx.strokeRect(fx - 4, fy - 50, 8, 50);
        ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.moveTo(fx, fy - 40); ctx.lineTo(fx + (i === 0 ? -200 : 200), fy - 36); ctx.stroke(); ctx.setLineDash([]);
      }
    });
  }

  function drawPin(ctx, x, y, icon, tracked) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = tracked ? '#ffd23f' : '#fdfaf0'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, 19); ctx.lineTo(0, 34); ctx.lineTo(8, 19); ctx.fillStyle = tracked ? '#ffd23f' : '#fdfaf0'; ctx.fill(); ctx.stroke();
    ctx.font = '22px "Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = INK; ctx.fillText(icon, 0, 1);
    ctx.restore();
  }

  // ── the ranger: flat-brim hat, green shirt, pack; 2 px outline ──
  function drawRanger(ctx, x, y, facing, walkT, reduced) {
    ctx.save(); ctx.translate(x, y); ctx.scale(facing, 1);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    var sw = reduced ? 0 : Math.sin(walkT * 9) * 0.5;
    var bob = reduced ? 0 : Math.abs(Math.sin(walkT * 9)) * 2;
    ctx.translate(0, -bob);
    // legs
    ctx.fillStyle = '#6b5a3e';
    leg(ctx, -5, sw); leg(ctx, 5, -sw);
    // pack
    ctx.fillStyle = '#9b6b3a'; rr(ctx, -24, -62, 14, 30, 4); ctx.fill(); ctx.stroke();
    // body
    ctx.fillStyle = '#3e7a52'; rr(ctx, -12, -66, 24, 36, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(5, -56, 3, 0, Math.PI * 2); ctx.fill();   // badge
    // arm
    ctx.save(); ctx.translate(0, -60); ctx.rotate(-sw * 0.8);
    ctx.fillStyle = '#3e7a52'; rr(ctx, -4, 0, 8, 26, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c98f63'; ctx.beginPath(); ctx.arc(0, 28, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    // head
    ctx.fillStyle = '#c98f63'; ctx.beginPath(); ctx.arc(2, -76, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(7, -77, 1.6, 0, Math.PI * 2); ctx.fill();
    // hat
    ctx.fillStyle = '#8a6a3e';
    ctx.beginPath(); ctx.ellipse(2, -84, 18, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -85); ctx.lineTo(-6, -97); ctx.lineTo(10, -97); ctx.lineTo(12, -85); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function leg(ctx, x, a) { ctx.save(); ctx.translate(x, -32); ctx.rotate(a); rr(ctx, -4, 0, 8, 32, 3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a2a1a'; rr(ctx, -4, 28, 12, 6, 2); ctx.fill(); ctx.restore(); ctx.fillStyle = '#6b5a3e'; }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function drawCanoe(ctx, x, wy, facing, t, moving) {
    ctx.save(); ctx.translate(x, wy + (t ? Math.sin(t * 2) * 1.5 : 0)); ctx.scale(facing, 1);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    // ranger sitting
    ctx.fillStyle = '#3e7a52'; rr(ctx, -10, -40, 20, 26, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c98f63'; ctx.beginPath(); ctx.arc(2, -48, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8a6a3e'; ctx.beginPath(); ctx.ellipse(2, -55, 16, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-7, -56); ctx.lineTo(-5, -66); ctx.lineTo(9, -66); ctx.lineTo(11, -56); ctx.closePath(); ctx.fill(); ctx.stroke();
    // paddle
    var pa = moving && t ? Math.sin(t * 6) * 0.5 : 0.3;
    ctx.save(); ctx.translate(6, -30); ctx.rotate(0.5 + pa);
    ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, 44); ctx.stroke();
    ctx.fillStyle = '#9b7a52'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 50, 6, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    // hull
    ctx.fillStyle = '#c4572e';
    ctx.beginPath(); ctx.moveTo(-80, -14); ctx.quadraticCurveTo(-70, 10, 0, 10); ctx.quadraticCurveTo(70, 10, 82, -16); ctx.lineTo(-80, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8d6b0'; ctx.fillRect(-74, -16, 150, 4);
    ctx.restore();
  }

  function drawTruck(ctx, x, y, dir, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillStyle = '#2f6a4a'; rr(ctx, -90, -60, 120, 38, 6); ctx.fill(); ctx.stroke();       // box
    ctx.beginPath(); ctx.moveTo(30, -22); ctx.lineTo(30, -76); ctx.lineTo(66, -76); ctx.lineTo(88, -50); ctx.lineTo(92, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cfe8ef'; ctx.beginPath(); ctx.moveTo(38, -70); ctx.lineTo(62, -70); ctx.lineTo(78, -50); ctx.lineTo(38, -50); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(-60, -50, 40, 12); ctx.strokeRect(-60, -50, 40, 12);
    ctx.fillStyle = '#222'; [-58, 60].forEach(function (w) { ctx.beginPath(); ctx.arc(w, -18, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9aa'; ctx.beginPath(); ctx.arc(w, -18, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#222'; });
    if (t) { ctx.fillStyle = 'rgba(200,190,170,0.6)'; for (var i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-110 - i * 22, -10 - i * 4, 8 + i * 3, 0, Math.PI * 2); ctx.fill(); } }
    ctx.restore();
  }

  VR.draw = { render: render, SW: SW, VH: VH };
})(this);
