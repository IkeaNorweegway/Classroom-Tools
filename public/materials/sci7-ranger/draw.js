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
      var st = W.artState(s, pair.item, pair.region);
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
      if (j.done || j.strip !== strip || j.uid !== s.tracked) return;   // only the one current job shows
      var q = W.reqOf(j);
      j.spots.forEach(function (x, i) {
        if (j.got[i] || x < x0 || x > x1) return;
        var jx = x * SW - left, jy = q.mode === 'canoe' ? waterY - 4 : W.groundY(strip, x);
        var tracked = s.tracked === j.uid;
        var spop = q.spotPop ? q.spotPop(i) : null;
        if (q.flag) {                       // survey flags (regional task): small, so 18 of them don't crowd the wetland
          drawFlag(ctx, jx, jy, tracked);
          G.hits.push({ kind: 'spot', ref: j, i: i, x: jx - 16, y: jy - 58 - top, w: 34, h: 60, name: q.title, pop: spop || q.title });
          return;
        }
        var bob = anim ? Math.sin(t * 3 + x * 7) * 4 : 0;
        drawPin(ctx, jx, jy - 96 + bob, q.iconAt ? q.iconAt(i) : q.icon, tracked);
        G.hits.push({ kind: 'spot', ref: j, i: i, x: jx - 26, y: jy - 150 + bob - top, w: 52, h: 80, name: q.title, pop: spop || (q.title + (q.phase ? ' (' + q.phase.map(function (p) { return D.PHASES[p].toLowerCase(); }).join(' or ') + ')' : '')) });
      });
    });

    // 9-cam. Camera traps that are set and not yet checked (R2 regional task)
    if (VR.tasks && s.tasks) {
      VR.tasks.CAMS.forEach(function (c) {
        if (strip !== 'ghost' || !s.tasks.cams.set[c.id] || s.tasks.cams.checked[c.id] || c.x < x0 || c.x > x1) return;
        var cx = c.x * SW - left, cy = W.groundY(strip, c.x);
        drawCam(ctx, cx + 18, cy);
      });
    }

    // 9a. Journal species (batch 4): as many as the model says, where and when they are out.
    // Before the signs, so a small sign on the ground stays on top and hoverable.
    if (VR.art) {
      var SPX = (VR.species && VR.species.SPECIES) || [];
      W.fauna(s, strip).forEach(function (f, i) {
        if (f.x < x0 || f.x > x1) return;
        var e = SPX.filter(function (q) { return q.id === f.id; })[0];
        if (!e) return;
        var fx = f.x * SW - left;
        var fy = f.deep ? waterY + 46 : f.wet ? (e.pose === 'wading' ? waterY + 16 : waterY + 6) : W.groundY(strip, f.x) - 2;
        if (f.wet && season === 3) return;                                   // under the ice in winter
        if (e.pose === 'glow') fy += 9;                                      // soil bacteria glow in the soil, not on it
        var facing = (i % 2) ? -1 : 1;
        if (f.deep) { ctx.save(); ctx.globalAlpha = 0.8; }
        VR.art.species(ctx, f.id, fx, fy, 1, { season: season, facing: facing });
        if (f.deep) ctx.restore();
        var bw = Math.max(36, e.size * 1.15), bh = Math.max(32, e.size);
        var logged = !!(s.journal && s.journal[f.id]);
        var peekR = !W.isHeld(s, f.region);
        if (logged && !peekR) drawTick(ctx, fx + bw / 2 - 6, fy - bh + 4);
        G.hits.push({ kind: 'species', ref: f, x: fx - bw / 2, y: fy - bh - top, w: bw, h: bh + 4,
          name: logged ? e.name : 'Unknown ' + (e.role === 'producer' ? 'plant' : e.role === 'decomposer' ? 'decomposer' : 'animal'),
          pop: logged ? e.cue + '.' : e.cue + '. ' + (peekR ? 'Not my patch yet.' : 'Click to look closer and log it.') });
      });
    }

    // 9a2. Finds (batch 5): museum specimens, field notes and rare finds that have shown.
    if (VR.collect) {
      VR.collect.finds(s, strip).forEach(function (fd) {
        if (fd.x < x0 - 0.1 || fd.x > x1 + 0.1) return;
        var fx = fd.x * SW - left, gy = W.groundY(strip, fd.x), box;
        if (fd.kind === 'rare') {
          if (VR.art) VR.art.rare(ctx, fd.ref.id, fx, gy - 2, 0.9);
          box = [fx - 60, gy - 90, 120, 94];
          drawGlint(ctx, fx + 48, gy - 84, anim ? t : 0, '#f59e0b');
        } else if (fd.kind === 'fieldNote') {
          if (VR.art) VR.art.fieldNote(ctx, fd.ref.id, fx, gy - 2, 2.2);
          box = [fx - 22, gy - 30, 44, 34];
          drawGlint(ctx, fx + 14, gy - 24, anim ? t : 0, '#fde68a');
        } else {
          drawSpecimen(ctx, fd.ref, fx, gy);
          box = [fx - 22, gy - 34, 44, 38];
          drawGlint(ctx, fx + 12, gy - 26, anim ? t : 0, '#fde68a');
        }
        var peekF = !W.isHeld(s, fd.region);
        var nm = fd.kind === 'rare' ? 'Something unusual' : fd.kind === 'fieldNote' ? 'Something small' : 'Something on the ground';
        var pp = fd.kind === 'rare' ? 'Something I\'ve never seen before. Click to look closer.' : fd.ref.look + (peekF ? ' Not my patch yet.' : ' Click to look closer.');
        G.hits.push({ kind: 'find', ref: fd, x: box[0], y: box[1] - top, w: box[2], h: box[3], name: nm, pop: pp });
      });
    }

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

    // 9-elder. The Elder, on a log at the edge of the burn, once the lightning fire is out (design §19)
    if (VR.tasks && strip === 'ghost' && VR.tasks.elderHere(s)) {
      var ex = VR.tasks.CHANGE_SITES[0].x, el = ex * SW - left + 56, ey = W.groundY(strip, ex);   // just east of where the ranger stands to talk
      if (ex > x0 - 0.1 && ex < x1 + 0.1) {
        ctx.fillStyle = '#6b4a2e'; ctx.fillRect(el - 30, ey - 12, 60, 12);
        ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.arc(el + 30, ey - 6, 6, 0, Math.PI * 2); ctx.fill();
        if (VR.art) VR.art.person(ctx, 'elder', el, ey - 4, 0.9);
        G.hits.push({ kind: 'person', ref: 'elder', x: el - 30, y: ey - 110 - top, w: 60, h: 110, name: 'The Elder',
          pop: 'The Elder, watching the burn. Walk over and press Space to talk.' });
      }
    }

    // 10. The ranger (or the canoe, or the truck while driving)
    var rx = G.drawX * SW - left;
    if (G.drive) {
      var dy = W.groundY(strip, G.drawX);
      if (G.drive.plane) drawPlane(ctx, rx, dy - 150 - 90 * Math.sin(Math.PI * Math.min(1, G.drive.t / G.drive.dur)), G.drive.dir);
      else if (G.drive.heli) drawHeli(ctx, rx, dy - 60 - 160 * Math.sin(Math.PI * Math.min(1, G.drive.t / G.drive.dur)), G.drive.dir, t);
      else drawTruck(ctx, rx, dy, G.drive.dir, t);
    } else if (s.mode === 'canoe') {
      drawCanoe(ctx, rx, waterY + 34, s.facing, t, G.moving);
    } else {
      var gyR = W.groundY(strip, G.drawX);
      if (W.riding(s)) { drawHorse(ctx, rx, gyR, s.facing, G.moving ? G.walkT : 0, G.reduced); drawRanger(ctx, rx - 4 * s.facing, gyR - 42, s.facing, 0, true, true); }
      else drawRanger(ctx, rx, gyR, s.facing, G.moving ? G.walkT : 0, G.reduced);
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
      var ry = (s.mode === 'canoe' ? waterY + 34 : W.groundY(strip, G.drawX) - (W.riding(s) ? 30 : 0)) - 40 - top;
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

  // ── state art (batch 3c): one flat, outlined drawing per meter state ──
  function drawStateArt(ctx, G, pair, st, strip, left, x0, x1, season, t, waterY, top) {
    var item = pair.item, x = pair.x;
    if (x < x0 - 0.35 || x > x1 + 0.35) return;
    var sx = x * SW - left, gy = W.groundY(strip, x);
    var wy = waterY - gy;
    var v = W.meter(G.state, item.meter, pair.region);
    ctx.save();
    ctx.translate(sx, gy);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    var box = [-200, -90, 400, 95];
    var i, ox;

    switch (item.id) {
      case 'willow': {
        var stem = season === 3 ? '#9a4a32' : '#6c5a3a';
        for (i = 0; i < 7; i++) {
          ox = -180 + i * 60;
          if (st.id === 'full') {
            drawDecor(ctx, { kind: 'willow', x: x + ox / SW, s: 1.05, d: 2, v: i / 7 }, ox, 0, season, t, strip);
          } else if (st.id === 'browsed') {
            artWillowStems(ctx, ox, 34, true, stem, season);
          } else {
            artWillowStems(ctx, ox, 15, false, season === 3 ? '#b0563a' : '#9a4a32', season);
          }
        }
        box = [-205, -80, 410, 85];
        break;
      }
      case 'pond': {
        var px0 = (10.8 - x) * SW, px1 = (11.4 - x) * SW;
        if (st.id === 'low') {
          ctx.fillStyle = '#6b4a2a';
          ctx.fillRect(px0, wy, px1 - px0, 20);
          ctx.strokeStyle = '#4e3a24'; ctx.lineWidth = 2;
          for (i = 1; i < (px1 - px0) / 54; i++) {
            var mx = px0 + i * 54 + (i % 3) * 7;
            ctx.beginPath(); ctx.moveTo(mx, wy + 3); ctx.lineTo(mx + 9, wy + 9); ctx.lineTo(mx + 3, wy + 16); ctx.stroke();
          }
          ctx.strokeStyle = INK; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(px0, wy + 20); ctx.lineTo(px1, wy + 20); ctx.stroke();
        } else if (st.id === 'mud') {
          ctx.fillStyle = '#8a6a45';
          ctx.fillRect(px0, wy, px1 - px0, 680 - gy - wy);
          ctx.fillStyle = '#4e3a24';
          for (i = 0; i < 7; i++) {
            var cx0 = px0 + 40 + i * 105, cy0 = wy + 24 + (i % 3) * 26;
            ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.lineTo(cx0 + 26, cy0 + 8); ctx.lineTo(cx0 + 8, cy0 + 20); ctx.lineTo(cx0 + 38, cy0 + 28); ctx.lineTo(cx0 + 16, cy0 + 40);
            ctx.strokeStyle = '#4e3a24'; ctx.lineWidth = 2; ctx.stroke();
          }
          ctx.strokeStyle = INK; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(px0, wy); ctx.lineTo(px1, wy); ctx.stroke();
        }
        box = [px0, wy - 8, px1 - px0, 120];
        break;
      }
      case 'culverts': {
        // the road, a culvert mouth under it, and low guide fences angled towards it
        ctx.fillStyle = '#8a7a62'; ctx.fillRect(-110, -8, 220, 9); ctx.strokeRect(-110, -8, 220, 9);
        ctx.fillStyle = '#f2e7b0'; for (i = 0; i < 5; i++) ctx.fillRect(-96 + i * 44, -5, 20, 3);
        if (st.id !== 'none') {
          ctx.fillStyle = '#4b5563'; ctx.beginPath(); ctx.ellipse(0, 6, 15, 11, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1f2a24'; ctx.beginPath(); ctx.ellipse(0, 6, 9, 7, 0, Math.PI, 0); ctx.fill();
          if (st.id === 'built') {
            ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 3;
            [[-100, -26, -18, 0], [100, -26, 18, 0]].forEach(function (f) { ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(f[2], f[3] - 4); ctx.stroke(); });
            ctx.strokeStyle = INK; ctx.lineWidth = 2;
          }
        } else {
          ctx.strokeStyle = '#6a5232'; ctx.lineWidth = 4;     // a flattened snake on the road
          ctx.beginPath(); ctx.moveTo(-30, -4); ctx.quadraticCurveTo(-14, -9, 0, -4); ctx.quadraticCurveTo(14, 1, 28, -4); ctx.stroke();
          ctx.strokeStyle = INK; ctx.lineWidth = 2;
        }
        box = [-112, -32, 224, 44];
        break;
      }
      case 'riverroad':
      case 'pondroad': {
        // a gravel road edge on the bank; water over it when the pond backs up
        ctx.fillStyle = '#a08a68'; ctx.fillRect(-60, -6, 120, 8); ctx.strokeRect(-60, -6, 120, 8);
        if (st.id !== 'dry') {
          ctx.fillStyle = 'rgba(90,140,170,0.85)';
          if (st.id === 'flooded') { ctx.beginPath(); ctx.ellipse(0, -5, 68, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
          else [-34, 6, 38].forEach(function (px) { ctx.beginPath(); ctx.ellipse(px, -4, 11, 3, 0, 0, Math.PI * 2); ctx.fill(); });
        }
        if (st.id === 'flooded') {
          // a road-closed barrier: two legs and a striped bar
          ctx.fillStyle = '#5a4632'; ctx.fillRect(-34, -40, 4, 36); ctx.fillRect(30, -40, 4, 36);
          ctx.fillStyle = '#f4f1e8'; ctx.fillRect(-40, -48, 80, 12); ctx.strokeRect(-40, -48, 80, 12);
          ctx.fillStyle = '#c2410c';
          for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-36 + i * 20, -36); ctx.lineTo(-28 + i * 20, -48); ctx.lineTo(-20 + i * 20, -48); ctx.lineTo(-28 + i * 20, -36); ctx.closePath(); ctx.fill(); }
        }
        box = [-70, -54, 140, 62];
        break;
      }
      case 'leveller': {
        // a pipe through the dam at the dial's depth, caged on the pond side
        var depth = Math.max(0, Math.min(100, +v || 0));
        var py = wy + 4 + depth * 0.85;
        ctx.fillStyle = '#6b7280'; ctx.fillRect(-70, py - 5, 120, 10); ctx.strokeRect(-70, py - 5, 120, 10);
        ctx.strokeStyle = '#374151'; ctx.lineWidth = 1.5;
        ctx.strokeRect(-96, py - 16, 28, 32);
        for (i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-96 + i * 7, py - 16); ctx.lineTo(-96 + i * 7, py + 16); ctx.stroke(); }
        for (i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-96, py - 16 + i * 8); ctx.lineTo(-68, py - 16 + i * 8); ctx.stroke(); }
        if (st.id !== 'high') {
          ctx.strokeStyle = 'rgba(120,170,200,0.9)'; ctx.lineWidth = st.id === 'deep' ? 5 : 3;
          ctx.beginPath(); ctx.moveTo(50, py); ctx.quadraticCurveTo(66, py + 4, 70, py + 26); ctx.stroke();
        }
        box = [-100, py - 22, 176, 54];
        break;
      }
      case 'creek': {
        var seg = W.waterAt(strip, x);
        if (!seg) { ctx.restore(); return; }
        var cx0 = (Math.max(seg.x0, x - 0.225) - x) * SW;
        var cx1 = (Math.min(seg.x1, x + 0.225) - x) * SW;
        if (st.id === 'muddy') {
          ctx.fillStyle = 'rgba(130,92,48,0.62)';
          ctx.fillRect(cx0, wy, cx1 - cx0, 680 - gy - wy);
        } else if (st.id === 'warm') {
          ctx.strokeStyle = 'rgba(236,214,170,0.9)'; ctx.lineWidth = 3;
          for (i = 0; i < 5; i++) {
            var sy = wy + 18 + i * 15, sxx = cx0 + 12 + (i % 2) * 18;
            ctx.beginPath(); ctx.moveTo(sxx, sy); ctx.quadraticCurveTo(sxx + 26, sy - 3, sxx + 52, sy); ctx.stroke();
          }
        }
        box = [cx0, wy - 8, cx1 - cx0, 100];
        break;
      }
      case 'marsh': {
        if (st.id === 'solid') {
          var mx0 = (11.5 - x) * SW, mx1 = (12.6 - x) * SW;
          for (ox = mx0; ox <= mx1; ox += 58) artSpike(ctx, ox, wy + 8, 48 + ((ox / 58) % 3) * 5, '#8b5fb0');
          box = [mx0 - 10, wy - 60, mx1 - mx0 + 20, 90];
        } else if (st.id === 'patches') {
          [-120, 0, 120].forEach(function (px, k) {
            for (var j = 0; j < 5; j++) artSpike(ctx, px - 24 + j * 12, wy + 8, 44 + ((j + k) % 3) * 5, '#8b5fb0');
          });
          box = [-200, wy - 60, 400, 90];
        } else {
          box = [-200, wy - 60, 400, 90];
        }
        break;
      }
      case 'frogs': {
        var fx = 82, fy = wy - 128;
        ctx.fillStyle = '#fdfaf0';
        rr(ctx, fx - 48, fy, 96, 48, 14); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fx - 6, fy + 46); ctx.lineTo(fx + 4, fy + 62); ctx.lineTo(fx + 14, fy + 46); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
        [-0.7, -0.35, 0].forEach(function (a, k) {
          ctx.beginPath(); ctx.arc(fx - 8, fy + 24, 9 + k * 9, a, a + 1.2); ctx.stroke();
        });
        box = [fx - 56, fy - 6, 112, 76];
        break;
      }
      case 'campground': {
        // on the land between the station dock and the station (12.6-12.73), so the station doesn't hide it
        if (st.id === 'edge') {                 // tents at the water, bank trampled bare
          ctx.fillStyle = '#8a6a45';
          ctx.beginPath(); ctx.ellipse(-66, 0, 24, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          artTent(ctx, -48, 0, 1); artTent(ctx, -4, 0, 0);
        } else {                                // back or hill: a willow strip between the water and the tents
          artWillowStems(ctx, -66, 30, true, season === 3 ? '#9a4a32' : '#6c5a3a', season);
          artTent(ctx, -22, 0, 1); artTent(ctx, 22, 0, 0);
        }
        if (st.id === 'hill') {                 // the sites are up the hill: a path sign instead of a second tent
          ctx.fillStyle = '#9b7a52'; ctx.fillRect(56, -40, 4, 40); ctx.strokeRect(56, -40, 4, 40);
          ctx.beginPath(); ctx.moveTo(48, -44); ctx.lineTo(74, -44); ctx.lineTo(80, -38); ctx.lineTo(74, -32); ctx.lineTo(48, -32); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = '#8a6a45'; ctx.fillRect(48, -18, 36, 6); ctx.strokeRect(48, -18, 36, 6);   // picnic table
          ctx.fillRect(52, -12, 4, 12); ctx.fillRect(76, -12, 4, 12);
          ctx.strokeRect(52, -12, 4, 12); ctx.strokeRect(76, -12, 4, 12);
        }
        box = [-90, -60, 178, 66];
        break;
      }
      case 'perches': {
        ctx.fillStyle = '#7a5a34'; ctx.fillRect(-3, -90, 6, 90); ctx.strokeRect(-3, -90, 6, 90);
        ctx.fillRect(-14, -92, 28, 5); ctx.strokeRect(-14, -92, 28, 5);
        if (st.id === 'hawk') {
          ctx.fillStyle = '#6b4a2c';
          ctx.beginPath(); ctx.ellipse(0, -100, 12, 7, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(10, -107, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(14, -107); ctx.lineTo(22, -105); ctx.lineTo(14, -103); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-10, -98); ctx.lineTo(-22, -94); ctx.lineTo(-10, -94); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        box = [-24, -116, 48, 120];
        break;
      }
      case 'grass': {
        var gcol = rgb(seasonTint(hex(strip === 'coulee' ? '#a7a05a' : '#7c9a48'), season, 'grass'));
        var sway = t ? Math.sin(t * 1.4 + x * 5) * 3 : 0;
        if (st.id === 'short') {
          ctx.fillStyle = '#9a7a50';
          ctx.beginPath(); ctx.ellipse(0, -2, 190, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          for (i = 0; i < 7; i++) artGrassTuft(ctx, -150 + i * 50, 0, 11 + (i % 3) * 4, '#8a6a3a', sway);
        } else {
          var tall = st.id === 'tall';
          for (i = 0; i < 14; i++) {
            if (!tall && i % 4 === 2) continue;
            artGrassTuft(ctx, -182 + i * 28, 0, tall ? 50 + (i % 3) * 5 : 26 + (i % 3) * 5, gcol, sway);
          }
        }
        box = [-200, -62, 400, 68];
        break;
      }
      case 'fence': {
        var bottom = -Math.max(0, Math.min(60, +v || 0)) * 1.2;
        var postH = Math.max(64, -bottom + 48);
        ctx.fillStyle = '#7a6040';
        [-70, 70].forEach(function (px) { ctx.fillRect(px - 3, -postH, 6, postH); ctx.strokeRect(px - 3, -postH, 6, postH); });
        ctx.strokeStyle = INK; ctx.lineWidth = 2;
        [0, 16, 32].forEach(function (d) { ctx.beginPath(); ctx.moveTo(-130, bottom - d); ctx.lineTo(130, bottom - d); ctx.stroke(); });
        box = [-140, -postH - 8, 280, postH + 12];
        break;
      }
      case 'cutlines': {
        // A pale clearing through the trees, with a flat dirt line on the ground.
        ctx.fillStyle = rgb(shade(regionColour(strip, x, 'mid'), 0.45));
        ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-22, -120); ctx.lineTo(22, -120); ctx.lineTo(34, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#8a6a45'; ctx.fillRect(-98, -8, 196, 8); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-98, -8, 196, 8);
        [-92, 92].forEach(function (tx) {
          ctx.fillStyle = '#8a6a45'; ctx.fillRect(tx - 8, -10, 16, 10); ctx.strokeRect(tx - 8, -10, 16, 10);
          ctx.fillStyle = '#c9a875'; ctx.beginPath(); ctx.ellipse(tx, -10, 8, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        if (st.id === 'healing') {
          [-20, 0, 20].forEach(function (tx, k) {
            drawDecor(ctx, { kind: 'spruce', x: x + tx / SW, s: 0.34 + (k % 2) * 0.05, d: 2, v: k / 3 }, tx, 0, season, t, strip);
          });
        }
        box = [-100, -130, 200, 138];
        break;
      }
      case 'oldgrowth': {
        if (st.id === 'old') {
          drawDecor(ctx, { kind: 'spruce', x: x, s: 1.7, d: 2, v: 0.4 }, 0, 0, season, t, strip);
          ctx.strokeStyle = '#c7cbc4'; ctx.lineWidth = 2;
          for (i = 0; i < 9; i++) {
            var lx = -46 + i * 12, ly = -112 - (i % 4) * 26;
            ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx + 4, ly + 24, lx - 2, ly + 46); ctx.stroke();
          }
        } else {
          [-80, -6].forEach(function (tx) {
            ctx.fillStyle = '#8a6a45'; ctx.fillRect(tx - 11, -20, 22, 20); ctx.strokeRect(tx - 11, -20, 22, 20);
            ctx.fillStyle = '#c9a875'; ctx.beginPath(); ctx.ellipse(tx, -20, 11, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
          [38, 76, 114].forEach(function (tx, k) {
            drawDecor(ctx, { kind: 'spruce', x: x + tx / SW, s: 0.32 + (k % 2) * 0.07, d: 2, v: k / 3 }, tx, 0, season, t, strip);
          });
        }
        box = [-180, -278, 360, 288];
        break;
      }
      case 'burn': {
        if (st.id === 'mosaic') {
          artGrassTuft(ctx, -120, 0, 24, rgb(seasonTint(hex('#7c9a48'), season, 'grass')), 0);
          artGrassTuft(ctx, -70, 0, 20, rgb(seasonTint(hex('#7c9a48'), season, 'grass')), 0);
          artAspen(ctx, -10, 0, 56, season, 0.8);
          artAspen(ctx, 60, 0, 48, season, 0.7);
          drawDecor(ctx, { kind: 'spruce', x: x + 130 / SW, s: 0.42, d: 2, v: 0.7 }, 130, 0, season, t, strip);
        } else {
          ctx.fillStyle = '#9a9a92'; ctx.fillRect(-190, -12, 380, 12);
          ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-190, -12); ctx.lineTo(190, -12); ctx.stroke();
          [-140, -70, 0, 76, 146].forEach(function (tx) {
            ctx.fillStyle = '#2a2724'; ctx.beginPath(); ctx.moveTo(tx - 4, 0); ctx.lineTo(tx - 2, -118); ctx.lineTo(tx + 2, -118); ctx.lineTo(tx + 4, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(tx, -70); ctx.lineTo(tx - 20, -92); ctx.moveTo(tx, -88); ctx.lineTo(tx + 18, -108); ctx.stroke();
          });
          if (st.id === 'fireweed') {
            [-110, -34, 40, 112].forEach(function (tx, k) { artSpike(ctx, tx, 0, 46 + (k % 2) * 8, '#d96fa8'); });
          } else if (st.id === 'aspen') {
            [-100, -24, 52].forEach(function (tx, k) { artAspen(ctx, tx, 0, 48 + (k % 2) * 10, season, 0.9); });
          }
        }
        box = [-200, -130, 400, 140];
        break;
      }
      case 'pines': {
        if (st.id === 'dead') {
          artDeadPine(ctx, -62, 0, 118); artDeadPine(ctx, 56, 0, 102);
        } else {
          [-62, 56].forEach(function (tx, k) {
            drawDecor(ctx, { kind: 'whitebark', x: x + tx / SW, s: 1.1, d: 2, v: k / 2 }, tx, 0, season, t, strip);
            if (st.id === 'rusty') {
              ctx.fillStyle = '#d9772a';
              [[-20, -78], [16, -88], [-2, -104]].forEach(function (c) {
                ctx.beginPath(); ctx.arc(tx + c[0] * 1.1, c[1] * 1.1, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              });
            }
          });
        }
        box = [-160, -150, 320, 160];
        break;
      }
      case 'trail': {
        if (st.id === 'crowded') {
          ctx.fillStyle = '#9a7a50';
          ctx.beginPath(); ctx.ellipse(148, -2, 54, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          for (i = 0; i < 6; i++) artHiker(ctx, -120 + i * 48, 0, 0.9 + (i % 2) * 0.12);
        } else {
          artHiker(ctx, 0, 0, 1);
        }
        box = [-200, -66, 400, 74];
        break;
      }
      case 'cottonwoods': {
        [-80, 0, 80].forEach(function (tx, k) {
          drawDecor(ctx, { kind: 'cottonwood', x: x + tx / SW, s: 1.15, d: 2, v: k / 3 }, tx, 0, season, t, strip);
        });
        if (st.id === 'young' || st.id === 'sprouting') {
          (st.id === 'young' ? [-120, -40, 40, 120] : [-120, 120]).forEach(function (tx, k) {
            drawDecor(ctx, { kind: 'cottonwood', x: x + tx / SW, s: 0.38, d: 2, v: k / 4 }, tx, 0, season, t, strip);
          });
        }
        box = [-190, -190, 380, 200];
        break;
      }
    }
    ctx.restore();
    G.hits.push({ kind: 'art', ref: item, x: sx + box[0], y: gy + box[1] - top, w: box[2], h: box[3], name: item.name, pop: st.pop });
  }

  function artWillowStems(ctx, x, height, leaves, colour, season) {
    for (var n = -4; n <= 4; n++) {
      var tipx = x + n * 12, tipy = -height - Math.abs(n) * 2;
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + n * 3, 0); ctx.quadraticCurveTo(x + n * 8, -height * 0.55, tipx, tipy); ctx.stroke();
      ctx.strokeStyle = colour; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + n * 3, 0); ctx.quadraticCurveTo(x + n * 8, -height * 0.55, tipx, tipy); ctx.stroke();
    }
    if (leaves && season !== 3) {
      ctx.fillStyle = rgb(seasonTint(hex('#7fae58'), season, 'leaf'));
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      for (var i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.ellipse(x - 30 + i * 20, -height + 6, 6, 10, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
  }

  function artSpike(ctx, x, base, h, colour) {
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x - 3, base - h * 0.6, x, base - h); ctx.stroke();
    ctx.strokeStyle = '#4d7a3c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x - 3, base - h * 0.6, x, base - h); ctx.stroke();
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = colour; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x + (i % 2 ? 4 : -4), base - h + 8 + i * (h * 0.15), 3.5, 6, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
  }

  function artGrassTuft(ctx, x, base, h, colour, sway) {
    for (var i = -3; i <= 3; i++) {
      var tipx = x + i * 7 + (sway || 0) * (1 + (i & 1)), tipy = base - h + Math.abs(i) * 2;
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + i * 3, base); ctx.quadraticCurveTo(x + i * 4, base - h * 0.55, tipx, tipy); ctx.stroke();
      ctx.strokeStyle = colour; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + i * 3, base); ctx.quadraticCurveTo(x + i * 4, base - h * 0.55, tipx, tipy); ctx.stroke();
    }
  }

  function artAspen(ctx, x, base, h, season, crown) {
    ctx.fillStyle = '#eef0ea'; ctx.fillRect(x - 2, base - h, 4, h);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - 2, base - h, 4, h);
    if (season !== 3) {
      ctx.fillStyle = rgb(seasonTint(hex('#6fa44c'), season, 'leaf'));
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      [[-10, -6], [9, -12], [0, -24]].forEach(function (c) {
        ctx.beginPath(); ctx.arc(x + c[0] * crown, base - h + c[1] * crown, 11 * crown, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else {
      ctx.strokeStyle = '#59524a'; ctx.lineWidth = 2;
      [[-10, -10], [9, -14], [0, -24]].forEach(function (c) {
        ctx.beginPath(); ctx.moveTo(x, base - h * 0.6); ctx.lineTo(x + c[0] * crown, base - h + c[1] * crown); ctx.stroke();
      });
    }
  }

  function artDeadPine(ctx, x, base, h) {
    ctx.fillStyle = '#8a8a84';
    ctx.beginPath(); ctx.moveTo(x - 4, base); ctx.lineTo(x - 2, base - h); ctx.lineTo(x + 2, base - h); ctx.lineTo(x + 4, base); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    for (var i = 0; i < 5; i++) {
      var yy = base - h * (0.45 + i * 0.11);
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + (i % 2 ? 1 : -1) * (22 - i * 2), yy - 16); ctx.stroke();
    }
  }

  function artHiker(ctx, x, base, sc) {
    ctx.save(); ctx.translate(x, base); ctx.scale(sc, sc);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillStyle = '#9b6b3a'; ctx.fillRect(-10, -24, 5, 11); ctx.strokeRect(-10, -24, 5, 11);
    ctx.fillStyle = '#3e7a52'; ctx.fillRect(-3, -22, 7, 13); ctx.strokeRect(-3, -22, 7, 13);
    ctx.fillStyle = '#c98f63'; ctx.beginPath(); ctx.arc(0, -28, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(-5, 0); ctx.moveTo(0, -9); ctx.lineTo(5, 0); ctx.stroke();
    ctx.restore();
  }

  function artTent(ctx, x, base, colour) {
    ctx.fillStyle = colour ? '#c4572e' : '#d9c7a3';
    ctx.beginPath(); ctx.moveTo(x - 22, base); ctx.lineTo(x, base - 30); ctx.lineTo(x + 22, base); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#4a3a28';
    ctx.beginPath(); ctx.moveTo(x - 6, base); ctx.lineTo(x, base - 16); ctx.lineTo(x + 6, base); ctx.closePath(); ctx.fill();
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
      case 'garden': {
        box = VR.foodui ? VR.foodui.drawGarden(ctx, l, x, y, season, t) : null;
        break;
      }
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
        ctx.fillText(l.strip === 'coulee' ? 'COULEE BEND RANGERS' : 'GHOST PINE RANGERS', 0, -133);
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
        ctx.fillStyle = INK; ctx.font = '700 12px system-ui'; ctx.textAlign = 'center'; ctx.fillText(l.strip === 'coulee' ? 'COUNTY HALL' : 'TOWN HALL', 0, -126);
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

  // A survey flag on a stake (the wetland survey's 18 tags).
  function drawFlag(ctx, x, y, tracked) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -52); ctx.stroke();
    ctx.fillStyle = tracked ? '#ffd23f' : '#f97316';
    ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(24, -44); ctx.lineTo(0, -36); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // A trail camera strapped to a short post.
  function drawCam(ctx, x, y) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillStyle = '#8a6a44'; ctx.fillRect(-3, -40, 6, 40); ctx.strokeRect(-3, -40, 6, 40);
    ctx.fillStyle = '#4d5a3a'; rr(ctx, -11, -38, 22, 18, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1f2a24'; ctx.beginPath(); ctx.arc(0, -29, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e11d48'; ctx.beginPath(); ctx.arc(7, -34, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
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
  function drawRanger(ctx, x, y, facing, walkT, reduced, seated) {
    ctx.save(); ctx.translate(x, y); ctx.scale(facing, 1);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    var sw = reduced ? 0 : Math.sin(walkT * 9) * 0.5;
    var bob = reduced ? 0 : Math.abs(Math.sin(walkT * 9)) * 2;
    ctx.translate(0, -bob);
    // legs (seated on the horse: one leg forward over its side)
    ctx.fillStyle = '#6b5a3e';
    if (seated) { ctx.save(); ctx.translate(0, -32); ctx.rotate(-0.5); rr(ctx, -4, 0, 8, 30, 3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a2a1a'; rr(ctx, -4, 26, 12, 6, 2); ctx.fill(); ctx.restore(); ctx.fillStyle = '#6b5a3e'; }
    else { leg(ctx, -5, sw); leg(ctx, 5, -sw); }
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
  // The horse (batch 5): a bay with a dark mane, in the ranger's flat style. The ranger sits at y − 42.
  function drawHorse(ctx, x, y, facing, walkT, reduced) {
    ctx.save(); ctx.translate(x, y); ctx.scale(facing, 1);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var sw = reduced ? 0 : Math.sin(walkT * 7) * 0.35;
    var coat = '#8a5a34', dark = '#3a2618';
    function hleg(lx, a) { ctx.save(); ctx.translate(lx, -38); ctx.rotate(a); ctx.fillStyle = coat; rr(ctx, -4, 0, 8, 36, 3); ctx.fill(); ctx.stroke(); ctx.fillStyle = dark; rr(ctx, -5, 32, 10, 6, 2); ctx.fill(); ctx.stroke(); ctx.restore(); }
    hleg(-26, -sw); hleg(22, sw);                 // far legs
    // tail
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-36, -60); ctx.quadraticCurveTo(-52, -40, -46, -18); ctx.lineTo(-40, -22); ctx.quadraticCurveTo(-42, -42, -32, -54); ctx.closePath(); ctx.fill(); ctx.stroke();
    // body
    ctx.fillStyle = coat; ctx.beginPath(); ctx.ellipse(-2, -54, 38, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // neck and head
    ctx.beginPath(); ctx.moveTo(22, -64); ctx.lineTo(38, -92); ctx.lineTo(50, -88); ctx.lineTo(36, -52); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, -96); ctx.lineTo(60, -82); ctx.quadraticCurveTo(64, -76, 58, -74); ctx.lineTo(42, -80); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(38, -96); ctx.lineTo(41, -104); ctx.lineTo(44, -95); ctx.closePath(); ctx.fill(); ctx.stroke();   // ear
    ctx.beginPath(); ctx.moveTo(36, -94); ctx.lineTo(20, -66); ctx.lineTo(25, -64); ctx.lineTo(40, -90); ctx.closePath(); ctx.fill();               // mane
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(47, -86, 1.6, 0, Math.PI * 2); ctx.fill();
    // saddle blanket
    ctx.fillStyle = '#2f6b4a'; rr(ctx, -16, -72, 26, 14, 3); ctx.fill(); ctx.stroke();
    hleg(-18, sw); hleg(28, -sw);                 // near legs
    ctx.restore();
  }
  // The floatplane (batch 5), flying a lake-to-lake hop.
  function drawPlane(ctx, x, y, dir) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    ctx.fillStyle = '#f4f1e8'; ctx.beginPath(); ctx.ellipse(0, 0, 44, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c2410c'; ctx.fillRect(-14, -14, 40, 5); ctx.strokeRect(-14, -14, 40, 5);
    ctx.beginPath(); ctx.moveTo(-40, -2); ctx.lineTo(-48, -18); ctx.lineTo(-38, -18); ctx.lineTo(-30, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9fc3d9'; rr(ctx, 14, -7, 14, 7, 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-10, 9); ctx.lineTo(-14, 20); ctx.moveTo(14, 9); ctx.lineTo(18, 20); ctx.stroke();
    ctx.fillStyle = '#e5e7eb'; rr(ctx, -30, 18, 62, 6, 3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(44, -8); ctx.lineTo(44, 8); ctx.stroke();
    ctx.restore();
  }
  // The helicopter (batch 6), a hop between helipads: a red fire-service machine with skids and a spinning rotor.
  function drawHeli(ctx, x, y, dir, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath(); ctx.moveTo(-18, -4); ctx.lineTo(-62, -8); ctx.lineTo(-62, -2); ctx.lineTo(-18, 6); ctx.closePath(); ctx.fill(); ctx.stroke();   // tail boom
    ctx.beginPath(); ctx.moveTo(-66, -20); ctx.lineTo(-58, -20); ctx.lineTo(-56, -2); ctx.lineTo(-64, -2); ctx.closePath(); ctx.fill(); ctx.stroke(); // fin
    ctx.beginPath(); ctx.ellipse(4, 0, 28, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();                                                       // cabin
    ctx.fillStyle = '#9fc3d9'; ctx.beginPath(); ctx.moveTo(10, -12); ctx.quadraticCurveTo(30, -10, 31, 2); ctx.lineTo(12, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10, 16); ctx.lineTo(-14, 26); ctx.moveTo(16, 16); ctx.lineTo(20, 26); ctx.stroke();
    ctx.fillStyle = '#e5e7eb'; rr(ctx, -26, 25, 56, 5, 2.5); ctx.fill(); ctx.stroke();                                                               // skids
    ctx.fillStyle = INK; ctx.fillRect(1, -22, 4, 7);
    var span = 58 * Math.abs(Math.cos((t || 0) * 18));                                                                                              // rotor (still when motion is reduced)
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(3 - Math.max(span, 20), -23); ctx.lineTo(3 + Math.max(span, 20), -23); ctx.stroke();
    ctx.restore();
  }
  // A museum specimen lying on the ground: a small object, by kind (its icon picks the shape).
  function drawSpecimen(ctx, sp, x, y) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var k = sp.icon;
    if (k === '🪶') { ctx.fillStyle = '#9aa3ad'; ctx.beginPath(); ctx.moveTo(-16, -4); ctx.quadraticCurveTo(0, -20, 16, -10); ctx.quadraticCurveTo(0, -4, -16, -4); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-18, -2); ctx.lineTo(14, -10); ctx.stroke(); }
    else if (k === '🦌') { ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-18, -3); ctx.quadraticCurveTo(0, -6, 16, -20); ctx.moveTo(-2, -6); ctx.lineTo(2, -22); ctx.moveTo(8, -11); ctx.lineTo(16, -26); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); }
    else if (k === '🪵') { ctx.fillStyle = '#d9c39a'; rr(ctx, -18, -9, 36, 8, 3); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-18, -9); ctx.lineTo(-14, -5); ctx.lineTo(-18, -1); ctx.stroke(); }
    else if (k === '🌾' || k === '🌿' || k === '🌸') { ctx.strokeStyle = k === '🌿' ? '#7c9a7a' : '#8a7a40'; ctx.lineWidth = 2; for (var i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 2, -1); ctx.lineTo(i * 6, -22); ctx.stroke(); } if (k === '🌸') { ctx.fillStyle = '#d98ac0'; ctx.beginPath(); ctx.arc(0, -24, 5, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); } }
    else if (k === '🌲' || k === '🌰') { ctx.fillStyle = '#7a5434'; ctx.beginPath(); ctx.ellipse(0, -7, k === '🌲' ? 6 : 14, k === '🌲' ? 12 : 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    else if (k === '🐚') { ctx.fillStyle = '#e8d9b8'; ctx.beginPath(); ctx.arc(0, -8, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(1, -8, 4, 0, Math.PI * 1.6); ctx.stroke(); }
    else if (k === '🍄') { ctx.fillStyle = '#c9a46a'; ctx.beginPath(); ctx.ellipse(0, -6, 13, 6, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else { ctx.fillStyle = k === '⚫' ? '#2a2a2a' : k === '🤍' || k === '☁️' ? '#f8f8f4' : k === '🧶' ? '#d8b88a' : k === '🦗' ? '#c9d6a0' : k === '🐾' ? '#a08a68' : '#9a9a90';
      ctx.beginPath(); ctx.ellipse(0, -5, 11, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  // A small twinkle that says "something to pick up here" (still when motion is reduced).
  function drawGlint(ctx, x, y, t, col) {
    var r = 6 + (t ? Math.sin(t * 3) * 1.5 : 0);
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.3, -r * 0.3); ctx.lineTo(r, 0); ctx.lineTo(r * 0.3, r * 0.3); ctx.lineTo(0, r); ctx.lineTo(-r * 0.3, r * 0.3); ctx.lineTo(-r, 0); ctx.lineTo(-r * 0.3, -r * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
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
