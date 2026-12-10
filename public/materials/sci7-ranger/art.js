/* Valley Ranger · art.js
   Flat profile silhouettes for every species, field note, rare-find scene and person in
   species.js. Same style as draw.js: flat fills with a 2 px #1f2a24 outline, the cue
   exaggerated so the silhouette reads. Each draw stands on the point (x, y) and faces right;
   opts.facing = -1 mirrors it, opts.season 0-3 changes the winter/summer look.
   The contact sheet (scripts/ranger/contact.html) uses the same functions. */
(function (root) {
  'use strict';
  var VR = root.VR || (root.VR = {});
  var SP = (VR.species || {});
  var INK = '#1f2a24';
  var QS = 1;                                  // current draw scale (for stroke widths)
  function lw(ctx, w) { ctx.lineWidth = w / QS; }
  function setInk(ctx) { ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function ell(ctx, x, y, rx, ry, rot, col) {
    if (col) ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  function poly(ctx, pts, col) {
    if (col) ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  function rect(ctx, x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); }
  function legAt(ctx, x, yTop, w, col, hoof) {
    ctx.fillStyle = col; rr(ctx, x - w / 2, yTop, w, -yTop, Math.min(3, w * 0.4)); ctx.fill(); ctx.stroke();
    if (hoof) { ctx.fillStyle = hoof; rr(ctx, x - w / 2 - 1, -5, w + 2, 5, 2); ctx.fill(); ctx.stroke(); }
  }
  function blade(ctx, bx, tipx, tipy, w, col) {          // a leaf/blade: outlined stroke
    ctx.beginPath(); ctx.moveTo(bx, 0); ctx.quadraticCurveTo(bx + (tipx - bx) * 0.35, tipy * 0.6, tipx, tipy);
    ctx.strokeStyle = INK; lw(ctx, w + 2); ctx.stroke();
    ctx.strokeStyle = col; lw(ctx, w); ctx.stroke();
    setInk(ctx); lw(ctx, 2);
  }
  function twig(ctx, pts, w, col) {                      // an antler/branch: outlined polyline
    function path() { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); }
    path(); ctx.strokeStyle = INK; lw(ctx, w + 2); ctx.stroke();
    path(); ctx.strokeStyle = col; lw(ctx, w); ctx.stroke();
    setInk(ctx); lw(ctx, 2);
  }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function eye(ctx, x, y, r) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }

  // ── producers ──────────────────────────────────────────────────────────────
  var PRODUCERS = {
    fescue: function (ctx, e) {
      var c = e.colours[0], h = e.size;
      ell(ctx, 0, -6, 15, 4, 0, c);
      [[-14, -h + 10], [-9, -h + 4], [-3, -h + 6], [2, -h + 4], [8, -h + 8], [13, -h + 12], [-6, -h + 13], [5, -h + 13]]
        .forEach(function (t) { blade(ctx, 0, t[0], t[1], 2.2, c); });
    },
    willow: function (ctx, e, o) {
      var stem = e.colours[0], leaf = e.colours[1], h = e.size, bare = o.season === 3;
      for (var i = -3; i <= 3; i++) blade(ctx, 0, i * 11, -h + Math.abs(i) * 6, 2.4, bare ? '#9a4a32' : stem);
      if (!bare) for (var j = -3; j <= 3; j++) ell(ctx, j * 11, -h + 12 + Math.abs(j) * 4, 3, 7, 0.25 * j, leaf);
    },
    aspen: function (ctx, e, o) {
      var trunk = e.colours[0], leaf = e.colours[1], h = e.size, bare = o.season === 3;
      rect(ctx, -5, -h + 18, 10, h - 18, trunk);
      ctx.fillStyle = '#2b2b2b';
      for (var i = 0; i < 6; i++) ctx.fillRect(-4, -h + 32 + i * ((h - 46) / 6), 6, 2);
      if (!bare) {
        [[-20, -h + 34, 18], [20, -h + 30, 20], [0, -h + 22, 22], [-9, -h + 44, 15], [11, -h + 44, 15]]
          .forEach(function (c) { ell(ctx, c[0], c[1], c[2], c[2], 0, leaf); });
      } else {
        twig(ctx, [[0, -h + 30], [-20, -h + 8]], 3, '#6a5a48');
        twig(ctx, [[0, -h + 30], [18, -h + 10]], 3, '#6a5a48');
        twig(ctx, [[0, -h + 40], [0, -h]], 3, '#6a5a48');
      }
    },
    spruce: function (ctx, e) {
      var c = e.colours[0], h = e.size;
      rect(ctx, -4, -14, 8, 14, '#5b4630');
      for (var i = 0; i < 5; i++) {
        var yT = -h + i * h * 0.16, half = 8 + i * 6;
        poly(ctx, [[0, yT], [half, yT + h * 0.32], [-half, yT + h * 0.32]], c);
      }
    },
    cattail: function (ctx, e) {
      var g = e.colours[0], b = e.colours[1], h = e.size;
      ell(ctx, 0, -3, 12, 4, 0, g);
      for (var i = -3; i <= 3; i++) blade(ctx, i * 3, i * 5, -h + Math.abs(i) * 4, 2.6, g);
      blade(ctx, 0, 2, -h, 2.6, g);
      ell(ctx, 3, -h + 14, 4.5, 11, 0, b);
    },
    lichen: function (ctx, e) {
      var c = e.colours[0], h = e.size;
      ell(ctx, 0, -2, 16, 3, 0, c);
      [[-10, -h + 6], [-4, -h + 2], [3, -h + 3], [9, -h + 7]].forEach(function (t) { blade(ctx, t[0] * 0.6, t[0], t[1], 2, c); });
    },
    sage: function (ctx, e) {
      var c = e.colours[0], h = e.size;
      ell(ctx, -8, -h * 0.42, 11, h * 0.42, 0, c);
      ell(ctx, 8, -h * 0.46, 11, h * 0.44, 0, c);
      ell(ctx, 0, -h + 9, 11, 9, 0, c);
    },
    blackSpruce: function (ctx, e) {
      var c = e.colours[0], h = e.size;
      rect(ctx, -3, -22, 6, 22, '#5b4630');
      for (var i = 0; i < 5; i++) {
        var yT = -h + i * h * 0.15, w = 5 + i * 4;
        poly(ctx, [[0, yT], [w, yT + h * 0.24], [-w, yT + h * 0.24]], c);
      }
      ell(ctx, 0, -h + 14, 8, 12, 0, c);
    },
    fireweed: function (ctx, e, o) {
      var stem = e.colours[0], fl = e.colours[1], h = e.size, bare = o.season === 3, sc = bare ? '#8a6a3a' : stem;
      rect(ctx, -1.5, -h + 8, 3, h - 8, sc);
      [[-5, -h + 30, -0.4], [5, -h + 38, 0.4], [-5, -h + 48, -0.4], [5, -h + 56, 0.4]]
        .forEach(function (l) { ell(ctx, l[0], l[1], 3, 7, l[2], sc); });
      if (!bare) {
        for (var i = 0; i < 7; i++) ell(ctx, (i % 2 ? 3 : -3), -h + 6 + i * 7, 3.5, 5, 0, fl);
        ell(ctx, 0, -h + 52, 4, 4, 0, fl);
      }
    },
    whitebark: function (ctx, e) {
      var trunk = e.colours[0], fol = e.colours[1], h = e.size;
      poly(ctx, [[-6, 0], [-4, -h * 0.5], [-7, -h * 0.7], [3, -h * 0.62], [5, 0]], trunk);
      [[-22, -h + 16], [-7, -h + 10], [11, -h + 12], [26, -h + 18], [2, -h + 24]]
        .forEach(function (c) { ell(ctx, c[0], c[1], 14, 9, 0, fol); });
    },
    cottonwood: function (ctx, e, o) {
      var trunk = e.colours[0], leaf = e.colours[1], h = e.size, bare = o.season === 3;
      poly(ctx, [[-12, 0], [-9, -h * 0.5], [-4, -h * 0.6], [4, -h * 0.6], [9, -h * 0.5], [12, 0]], trunk);
      ctx.strokeStyle = 'rgba(31,42,36,0.4)'; lw(ctx, 1.5);
      for (var f = 0; f < 4; f++) { ctx.beginPath(); ctx.moveTo(-6 + f * 3, -8); ctx.lineTo(-3 + f * 2, -h * 0.45); ctx.stroke(); }
      setInk(ctx); lw(ctx, 2);
      if (!bare) {
        [[-40, -h + 46, 26], [34, -h + 42, 28], [0, -h + 24, 30], [-28, -h + 24, 22], [24, -h + 20, 22], [0, -h + 58, 22]]
          .forEach(function (c) { ell(ctx, c[0], c[1], c[2], c[2], 0, leaf); });
      } else {
        [[-40, -h + 30], [36, -h + 24], [0, -h + 10], [-24, -h + 50], [20, -h + 52]].forEach(function (t) {
          twig(ctx, [[0, -h * 0.58], [t[0], t[1]]], 3, '#6a5a48');
        });
        twig(ctx, [[0, -h * 0.58], [0, -h]], 3, '#6a5a48');
      }
    }
  };

  // ── four-legged animals ────────────────────────────────────────────────────
  var ANIMALS = {
    beaver: function (ctx, e) {
      var S = e.size, body = e.colours[0], tail = e.colours[1];
      ell(ctx, -1.05 * S, -0.12 * S, 0.55 * S, 0.13 * S, -0.1, tail);       // flat paddle tail, behind the body
      ctx.strokeStyle = 'rgba(31,42,36,0.5)'; lw(ctx, 1);
      for (var t = 0; t < 4; t++) { ctx.beginPath(); ctx.moveTo(-1.5 * S + t * 0.25 * S, -0.16 * S); ctx.lineTo(-1.45 * S + t * 0.25 * S, -0.08 * S); ctx.stroke(); }
      setInk(ctx); lw(ctx, 2);
      ell(ctx, 0, -0.47 * S, 0.67 * S, 0.47 * S, 0, body);                  // body
      ell(ctx, 0.6 * S, -0.67 * S, 0.27 * S, 0.23 * S, 0, body);            // head
      eye(ctx, 0.7 * S, -0.73 * S, 0.05 * S);
      rect(ctx, 0.77 * S, -0.53 * S, 0.1 * S, 0.13 * S, '#f2e6c8');         // teeth
    },
    mallard: function (ctx, e) {
      var S = e.size, c0 = e.colours[0], c1 = e.colours[1];
      ell(ctx, 0, -0.42 * S, 0.62 * S, 0.3 * S, 0, c1);                     // body
      ell(ctx, 0.3 * S, -0.3 * S, 0.34 * S, 0.14 * S, -0.1, '#7a6a52');     // wing
      ell(ctx, 0.46 * S, -0.68 * S, 0.24 * S, 0.24 * S, 0, c0);             // green head
      poly(ctx, [[0.66 * S, -0.7 * S], [0.86 * S, -0.64 * S], [0.66 * S, -0.58 * S]], '#e0a33a'); // bill
      poly(ctx, [[-0.56 * S, -0.5 * S], [-0.72 * S, -0.6 * S], [-0.62 * S, -0.42 * S], [-0.56 * S, -0.46 * S]], c1); // curled tail
      eye(ctx, 0.5 * S, -0.72 * S, 0.02 * S);
    },
    mayfly: function (ctx, e) {
      var S = e.size, c = e.colours[0];
      ell(ctx, 0.1 * S, -0.5 * S, 0.9 * S, 0.28 * S, 0, c);                 // long body
      ell(ctx, 0.9 * S, -0.55 * S, 0.22 * S, 0.18 * S, 0, c);              // head
      ell(ctx, -0.2 * S, -0.64 * S, 0.5 * S, 0.12 * S, -0.4, '#cfd8d0');    // wings
      ell(ctx, 0.15 * S, -0.66 * S, 0.5 * S, 0.11 * S, -0.3, '#cfd8d0');
      [-0.6, 0, 0.6].forEach(function (a) { twig(ctx, [[-0.8 * S, -0.5 * S], [-1.4 * S, (-0.5 + a * 0.3) * S]], 1.6, c); }); // 3 tails
      [0.2, 0.5, 0.8].forEach(function (x) { legAt(ctx, x * S, -0.2 * S, 0.05 * S, c, null); });
    },
    grasshopper: function (ctx, e) {
      var S = e.size, c = e.colours[0];
      ell(ctx, 0, -0.45 * S, 1.1 * S, 0.22 * S, 0, c);                      // long body
      ell(ctx, 1.0 * S, -0.5 * S, 0.22 * S, 0.2 * S, 0, c);                 // head
      twig(ctx, [[1.15 * S, -0.6 * S], [1.5 * S, -0.75 * S]], 1.4, c);      // antenna
      poly(ctx, [[-0.35 * S, -0.45 * S], [-0.15 * S, -0.86 * S], [-0.05 * S, -0.78 * S], [-0.2 * S, -0.4 * S]], c); // big bent hind leg
      poly(ctx, [[-0.17 * S, -0.86 * S], [-0.4 * S, -0.76 * S]], c);
      [0.2, 0.45, 0.7].forEach(function (x) { legAt(ctx, x * S, -0.25 * S, 0.06 * S, c, null); });
      eye(ctx, 1.06 * S, -0.52 * S, 0.03 * S);
    },
    sharptail: function (ctx, e) {
      var S = e.size, c = e.colours[0];
      poly(ctx, [[-0.3 * S, -0.5 * S], [-0.62 * S, -0.66 * S], [-0.5 * S, -0.4 * S]], c); // short pointed tail
      ell(ctx, 0, -0.5 * S, 0.42 * S, 0.34 * S, 0, c);                      // plump body
      ell(ctx, 0.34 * S, -0.82 * S, 0.2 * S, 0.18 * S, 0, c);               // head
      poly(ctx, [[0.5 * S, -0.84 * S], [0.68 * S, -0.8 * S], [0.5 * S, -0.76 * S]], c); // beak
      legAt(ctx, 0.05 * S, -0.18 * S, 0.07 * S, '#8a6a48', null);
      legAt(ctx, 0.22 * S, -0.18 * S, 0.07 * S, '#8a6a48', null);
      ctx.fillStyle = '#6a5540';
      for (var i = 0; i < 5; i++) ctx.fillRect(-0.2 * S + i * 0.1 * S, -0.62 * S + (i % 2) * 0.08 * S, 0.04 * S, 0.04 * S);
      eye(ctx, 0.4 * S, -0.85 * S, 0.02 * S);
    },
    pika: function (ctx, e) {
      var S = e.size, c = e.colours[0];
      ell(ctx, 0, -0.48 * S, 0.5 * S, 0.42 * S, 0, c);                      // round ball
      ell(ctx, 0.28 * S, -0.72 * S, 0.22 * S, 0.18 * S, 0, c);              // head
      ell(ctx, 0.22 * S, -0.86 * S, 0.1 * S, 0.06 * S, 0, c);               // round ears
      ell(ctx, 0.42 * S, -0.82 * S, 0.08 * S, 0.05 * S, 0, c);
      ell(ctx, 0.5 * S, -0.56 * S, 0.14 * S, 0.15 * S, 0, c);               // front paws
      eye(ctx, 0.34 * S, -0.74 * S, 0.025 * S);
    },
    nutcracker: function (ctx, e) {
      var S = e.size, c = e.colours[0], b = e.colours[1];
      poly(ctx, [[-0.4 * S, -0.5 * S], [-0.9 * S, -0.4 * S], [-0.5 * S, -0.3 * S]], c); // tail
      ell(ctx, 0, -0.46 * S, 0.4 * S, 0.3 * S, 0, c);                       // body
      ell(ctx, 0.34 * S, -0.78 * S, 0.2 * S, 0.18 * S, 0, c);               // head
      poly(ctx, [[0.08 * S, -0.5 * S], [0.4 * S, -0.62 * S], [0.08 * S, -0.66 * S]], b); // black wing
      poly(ctx, [[0.14 * S, -0.52 * S], [0.36 * S, -0.58 * S], [0.16 * S, -0.6 * S]], '#ffffff');
      poly(ctx, [[0.5 * S, -0.8 * S], [0.9 * S, -0.76 * S], [0.5 * S, -0.72 * S]], b); // long pointed beak
      legAt(ctx, 0.02 * S, -0.16 * S, 0.06 * S, '#5a5a56', null);
      legAt(ctx, 0.18 * S, -0.16 * S, 0.06 * S, '#5a5a56', null);
      eye(ctx, 0.4 * S, -0.8 * S, 0.02 * S);
    },
    burrowingOwl: function (ctx, e) {
      var S = e.size, c0 = e.colours[0], c1 = e.colours[1];
      legAt(ctx, -0.02 * S, -0.34 * S, 0.05 * S, '#8a6a48', null);
      legAt(ctx, 0.1 * S, -0.34 * S, 0.05 * S, '#8a6a48', null);
      ell(ctx, 0, -0.55 * S, 0.28 * S, 0.24 * S, 0, c0);                    // body
      ell(ctx, 0.04 * S, -0.79 * S, 0.24 * S, 0.22 * S, 0, c0);             // round head, no tufts
      ell(ctx, 0.12 * S, -0.79 * S, 0.14 * S, 0.16 * S, 0, c1);             // pale face
      eye(ctx, 0.02 * S, -0.82 * S, 0.05 * S); eye(ctx, 0.2 * S, -0.82 * S, 0.05 * S);
    },
    bullTrout: function (ctx, e) {
      var S = e.size, c0 = e.colours[0], c1 = e.colours[1];
      poly(ctx, [[-0.9 * S, -0.5 * S], [-1.2 * S, -0.75 * S], [-1.05 * S, -0.5 * S], [-1.2 * S, -0.25 * S]], c0); // tail fin
      ell(ctx, 0, -0.5 * S, 1.0 * S, 0.34 * S, 0, c0);                     // long body
      poly(ctx, [[-0.1 * S, -0.82 * S], [0.15 * S, -S], [0.25 * S, -0.84 * S]], c0); // back fin (no black marks)
      ell(ctx, 0.85 * S, -0.5 * S, 0.22 * S, 0.22 * S, 0, c0);             // head
      poly(ctx, [[1.05 * S, -0.52 * S], [1.2 * S, -0.48 * S], [1.05 * S, -0.44 * S]], c1); // mouth
      ctx.fillStyle = c1;
      [[-0.4, -0.55], [0.1, -0.6], [0.5, -0.45], [-0.1, -0.4], [0.3, -0.62]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0] * S, p[1] * S, 0.03 * S, 0, Math.PI * 2); ctx.fill(); });
      eye(ctx, 0.95 * S, -0.54 * S, 0.03 * S);
    },
    leopardFrog: function (ctx, e) {
      var S = e.size, c0 = e.colours[0], c1 = e.colours[1];
      ell(ctx, 0, -0.5 * S, 0.7 * S, 0.42 * S, 0, c0);                      // squat body
      poly(ctx, [[-0.6 * S, -0.4 * S], [-0.9 * S, -0.12 * S], [-0.5 * S, -0.2 * S]], c0); // bent hind leg
      ell(ctx, 0.44 * S, -0.72 * S, 0.24 * S, 0.2 * S, 0, c0);              // head
      ell(ctx, 0.34 * S, -0.9 * S, 0.08 * S, 0.08 * S, 0, c0);              // eye bumps
      ell(ctx, 0.56 * S, -0.9 * S, 0.08 * S, 0.08 * S, 0, c0);
      ctx.fillStyle = c1;
      [[-0.1, -0.55], [0.15, -0.4], [-0.3, -0.42], [0.05, -0.62]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0] * S, p[1] * S, 0.09 * S, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e6f0c8'; lw(ctx, 1.5); ctx.stroke(); setInk(ctx); lw(ctx, 2);
      });
      eye(ctx, 0.34 * S, -0.92 * S, 0.03 * S); eye(ctx, 0.56 * S, -0.92 * S, 0.03 * S);
    },
    warbler: function (ctx, e) {
      var S = e.size, c = e.colours[0];
      poly(ctx, [[-0.3 * S, -0.5 * S], [-0.8 * S, -0.35 * S], [-0.3 * S, -0.35 * S]], c); // tail
      ell(ctx, 0, -0.5 * S, 0.36 * S, 0.28 * S, 0, c);                      // body
      ell(ctx, 0.32 * S, -0.78 * S, 0.2 * S, 0.18 * S, 0, c);               // head
      poly(ctx, [[0.48 * S, -0.8 * S], [0.66 * S, -0.77 * S], [0.48 * S, -0.74 * S]], '#d9a63a'); // thin pointed beak
      legAt(ctx, 0.02 * S, -0.16 * S, 0.05 * S, '#8a6a48', null);
      legAt(ctx, 0.16 * S, -0.16 * S, 0.05 * S, '#8a6a48', null);
      eye(ctx, 0.38 * S, -0.8 * S, 0.02 * S);
    },
    swainsons: function (ctx, e) {
      var S = e.size, c0 = e.colours[0], c1 = e.colours[1];
      poly(ctx, [[-0.25 * S, -0.45 * S], [-0.7 * S, -0.28 * S], [-0.3 * S, -0.25 * S]], c0); // tail
      ell(ctx, 0, -0.46 * S, 0.42 * S, 0.3 * S, 0, c0);                     // body
      poly(ctx, [[0.0 * S, -0.5 * S], [0.26 * S, -0.56 * S], [0.26 * S, -0.42 * S], [0.0 * S, -0.4 * S]], c1); // pale throat
      rect(ctx, -0.08 * S, -0.5 * S, 0.34 * S, 0.12 * S, c0);               // dark chest bib
      ell(ctx, 0.34 * S, -0.8 * S, 0.19 * S, 0.17 * S, 0, c0);              // head
      poly(ctx, [[0.5 * S, -0.8 * S], [0.66 * S, -0.77 * S], [0.5 * S, -0.74 * S]], '#d9a63a');
      legAt(ctx, 0.04 * S, -0.14 * S, 0.06 * S, '#d9a63a', null);
      legAt(ctx, 0.18 * S, -0.14 * S, 0.06 * S, '#d9a63a', null);
      eye(ctx, 0.4 * S, -0.82 * S, 0.02 * S);
    },
    ferruginous: function (ctx, e) {
      var S = e.size, pale = e.colours[0], rust = e.colours[1];
      poly(ctx, [[-0.25 * S, -0.5 * S], [-0.75 * S, -0.3 * S], [-0.3 * S, -0.3 * S]], rust); // rusty tail
      ell(ctx, 0, -0.5 * S, 0.44 * S, 0.32 * S, 0, pale);                   // big pale body
      poly(ctx, [[-0.2 * S, -0.6 * S], [0.18 * S, -0.66 * S], [0.16 * S, -0.46 * S], [-0.2 * S, -0.42 * S]], rust); // rusty back
      ell(ctx, 0.34 * S, -0.84 * S, 0.2 * S, 0.18 * S, 0, pale);            // head
      poly(ctx, [[0.5 * S, -0.84 * S], [0.7 * S, -0.8 * S], [0.5 * S, -0.76 * S]], '#c8a23a');
      legAt(ctx, 0.04 * S, -0.14 * S, 0.06 * S, rust, null);
      legAt(ctx, 0.18 * S, -0.14 * S, 0.06 * S, rust, null);
      eye(ctx, 0.4 * S, -0.86 * S, 0.02 * S);
    },
    rattlesnake: function (ctx, e) {
      var S = e.size, c0 = e.colours[0], c1 = e.colours[1];
      ctx.fillStyle = c0;
      ctx.beginPath(); ctx.ellipse(-0.25 * S, -0.32 * S, 0.65 * S, 0.28 * S, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0.2 * S, -0.36 * S, 0.5 * S, 0.24 * S, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c1;
      [[-0.4, -0.38], [-0.1, -0.42], [0.2, -0.34], [-0.25, -0.26], [0.35, -0.42]].forEach(function (p) {
        ctx.beginPath(); ctx.ellipse(p[0] * S, p[1] * S, 0.09 * S, 0.06 * S, 0, 0, Math.PI * 2); ctx.fill();
      });
      // raised neck and head
      ctx.fillStyle = c0;
      ctx.beginPath(); ctx.moveTo(0.55 * S, -0.42 * S); ctx.quadraticCurveTo(0.7 * S, -0.66 * S, 0.66 * S, -0.84 * S);
      ctx.lineTo(0.82 * S, -0.84 * S); ctx.quadraticCurveTo(0.82 * S, -0.56 * S, 0.7 * S, -0.4 * S); ctx.closePath(); ctx.fill(); ctx.stroke();
      ell(ctx, 0.72 * S, -0.88 * S, 0.1 * S, 0.07 * S, 0, c0);
      // rattle
      ctx.fillStyle = '#d9c7a0';
      [-0.8, -0.9, -1.0].forEach(function (x, i) { ell(ctx, x * S, -0.26 * S, 0.04 * S, 0.03 * S, 0, '#d9c7a0'); });
      eye(ctx, 0.75 * S, -0.9 * S, 0.02 * S);
    },
    hornedLizard: function (ctx, e) {
      var S = e.size, c = e.colours[0];
      ell(ctx, 0, -0.46 * S, 1.0 * S, 0.3 * S, 0, c);                       // flat pancake
      ell(ctx, 0.85 * S, -0.46 * S, 0.28 * S, 0.2 * S, 0, c);               // head
      [[0.78, -0.74], [0.9, -0.8], [0.62, -0.72]].forEach(function (p) {     // short horns around the head
        poly(ctx, [[(p[0] - 0.03) * S, -0.6 * S], [p[0] * S, p[1] * S], [(p[0] + 0.03) * S, -0.6 * S]], c);
      });
      legAt(ctx, -0.6 * S, -0.16 * S, 0.08 * S, c, null);
      legAt(ctx, 0.55 * S, -0.16 * S, 0.08 * S, c, null);
      eye(ctx, 0.9 * S, -0.5 * S, 0.03 * S);
    },
    heron: function (ctx, e) {
      var S = e.size, c = e.colours[0];
      legAt(ctx, -0.06 * S, -0.42 * S, 0.04 * S, '#5a5a56', null);
      legAt(ctx, 0.06 * S, -0.42 * S, 0.04 * S, '#5a5a56', null);
      ell(ctx, 0, -0.5 * S, 0.2 * S, 0.1 * S, 0, c);                        // body
      // S-shaped neck up to the head
      ctx.strokeStyle = INK; lw(ctx, 0.14 * S); ctx.beginPath();
      ctx.moveTo(0.02 * S, -0.56 * S); ctx.bezierCurveTo(0.12 * S, -0.68 * S, -0.08 * S, -0.8 * S, 0.06 * S, -0.9 * S); ctx.stroke();
      ctx.strokeStyle = c; lw(ctx, 0.14 * S - 3); ctx.beginPath();
      ctx.moveTo(0.02 * S, -0.56 * S); ctx.bezierCurveTo(0.12 * S, -0.68 * S, -0.08 * S, -0.8 * S, 0.06 * S, -0.9 * S); ctx.stroke();
      setInk(ctx); lw(ctx, 2);
      ell(ctx, 0.06 * S, -0.93 * S, 0.1 * S, 0.07 * S, 0, c);               // head
      poly(ctx, [[0.15 * S, -0.95 * S], [0.42 * S, -0.92 * S], [0.15 * S, -0.89 * S]], '#d9a63a'); // dagger beak
      eye(ctx, 0.1 * S, -0.95 * S, 0.018 * S);
    },
    goldenEagle: function (ctx, e) {
      var S = e.size, dark = e.colours[0], gold = e.colours[1];
      poly(ctx, [[-0.4 * S, -0.45 * S], [-1.0 * S, -0.28 * S], [-0.5 * S, -0.22 * S]], dark); // tail
      ell(ctx, 0, -0.48 * S, 0.45 * S, 0.34 * S, 0, dark);                  // big body
      ell(ctx, 0.34 * S, -0.8 * S, 0.22 * S, 0.2 * S, 0, dark);             // head
      poly(ctx, [[0.14 * S, -0.86 * S], [0.3 * S, -S], [0.46 * S, -0.84 * S]], gold); // golden nape
      poly(ctx, [[0.52 * S, -0.8 * S], [0.72 * S, -0.76 * S], [0.52 * S, -0.72 * S]], '#d9a63a');
      legAt(ctx, 0.04 * S, -0.14 * S, 0.09 * S, dark, '#d9a63a');            // feathered legs
      legAt(ctx, 0.2 * S, -0.14 * S, 0.09 * S, dark, '#d9a63a');
      eye(ctx, 0.42 * S, -0.82 * S, 0.02 * S);
    },
    magpie: function (ctx, e) {
      var S = e.size, b = e.colours[0], w = e.colours[1];
      poly(ctx, [[-0.3 * S, -0.35 * S], [-1.0 * S, -0.1 * S], [-0.35 * S, -0.2 * S]], b); // very long tail
      ell(ctx, 0, -0.4 * S, 0.4 * S, 0.28 * S, 0, b);                       // body
      poly(ctx, [[-0.1 * S, -0.5 * S], [0.2 * S, -0.55 * S], [0.18 * S, -0.42 * S], [-0.1 * S, -0.4 * S]], w); // white side
      ell(ctx, 0.32 * S, -0.74 * S, 0.2 * S, 0.18 * S, 0, b);               // head
      poly(ctx, [[0.5 * S, -0.76 * S], [0.72 * S, -0.73 * S], [0.5 * S, -0.7 * S]], b); // long straight beak
      legAt(ctx, 0.02 * S, -0.14 * S, 0.06 * S, b, null);
      legAt(ctx, 0.16 * S, -0.14 * S, 0.06 * S, b, null);
      eye(ctx, 0.38 * S, -0.76 * S, 0.02 * S);
    },
    fungi: function (ctx, e) {
      var S = e.size, cap = e.colours[0], stem = e.colours[1];
      rect(ctx, -0.9 * S, -0.22 * S, 1.8 * S, 0.22 * S, '#7a5a34');         // log
      ell(ctx, -0.3 * S, -0.34 * S, 0.36 * S, 0.2 * S, 0, cap);             // shelf fungus (half-round)
      rect(ctx, 0.22 * S, -0.6 * S, 0.14 * S, 0.4 * S, stem);               // mushroom stem
      ell(ctx, 0.29 * S, -0.66 * S, 0.26 * S, 0.16 * S, 0, cap);            // mushroom cap
      rect(ctx, 0.55 * S, -0.4 * S, 0.1 * S, 0.2 * S, stem);
      ell(ctx, 0.6 * S, -0.52 * S, 0.18 * S, 0.12 * S, 0, cap);
      ell(ctx, -0.62 * S, -0.7 * S, 0.18 * S, 0.14 * S, 0, cap);            // cap on top, to S
      rect(ctx, -0.66 * S, -0.56 * S, 0.08 * S, 0.36 * S, stem);
    },
    bacteria: function (ctx, e) {
      var S = e.size, g = e.colours[0];
      ell(ctx, 0, -0.35 * S, 0.9 * S, 0.35 * S, 0, '#c9b48a');              // soil
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, -0.5 * S, 0.7 * S, 0.35 * S, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; lw(ctx, 0.5); ctx.stroke(); setInk(ctx); lw(ctx, 2);
      ctx.fillStyle = '#6a9a4a'; ctx.strokeStyle = INK;
      [[-0.5, -0.55, 0.14], [-0.1, -0.7, 0.12], [0.35, -0.6, 0.13], [0.0, -0.4, 0.1]].forEach(function (p) {
        rr(ctx, p[0] * S, p[1] * S, p[2] * S, p[2] * S * 0.4, p[2] * S * 0.2); ctx.fill(); ctx.stroke();
      });
      [[-0.3, -0.45], [0.2, -0.45], [0.5, -0.5], [-0.6, -0.65]].forEach(function (p) { ell(ctx, p[0] * S, p[1] * S, 0.03 * S, 0.03 * S, 0, '#6a9a4a'); });
    }
  };

  // ── field notes (tiny soil creatures) ──────────────────────────────────────
  var FIELD = {
    millipede: function (ctx, e) {
      var S = e.size, c = e.colours[0];
      // a curled spiral of overlapping segments
      for (var i = 0; i < 15; i++) {
        var a = i * 0.62, r = 0.42 * S * (1 - i / 17);
        ell(ctx, Math.cos(a) * r, -0.5 * S + Math.sin(a) * r, 0.16 * S, 0.14 * S, a, c);
      }
      ctx.strokeStyle = c; lw(ctx, 1);
      for (var j = 0; j < 8; j++) {
        var aa = j * 0.78, rr = 0.42 * S * (1 - (j * 1.6) / 17) + 0.16 * S;
        ctx.beginPath(); ctx.moveTo(Math.cos(aa) * rr, -0.5 * S + Math.sin(aa) * rr);
        ctx.lineTo(Math.cos(aa) * (rr + 0.12 * S), -0.5 * S + Math.sin(aa) * (rr + 0.12 * S)); ctx.stroke();
      }
      setInk(ctx); lw(ctx, 2);
    },
    carrionBeetle: function (ctx, e) {
      var S = e.size, b = e.colours[0], o = e.colours[1];
      ell(ctx, 0, -0.5 * S, 0.8 * S, 0.36 * S, 0, b);                       // black body
      rect(ctx, -0.2 * S, -0.78 * S, 0.3 * S, 0.5 * S, o);                  // orange bands
      rect(ctx, 0.25 * S, -0.72 * S, 0.22 * S, 0.4 * S, o);
      ell(ctx, 0.7 * S, -0.5 * S, 0.2 * S, 0.2 * S, 0, b);                  // head
      [0.1, 0.4, 0.65].forEach(function (x) { legAt(ctx, x * S, -0.2 * S, 0.05 * S, b, null); });
    },
    springtail: function (ctx, e) {
      var S = e.size, c = e.colours[0];
      ell(ctx, 0, -0.45 * S, 0.4 * S, 0.3 * S, 0, c);                       // tiny body
      ell(ctx, 0.4 * S, -0.5 * S, 0.16 * S, 0.16 * S, 0, c);                // head
      twig(ctx, [[0.5 * S, -0.55 * S], [0.8 * S, -0.7 * S]], 1.2, c);       // antenna
      twig(ctx, [[-0.3 * S, -0.4 * S], [-0.9 * S, -0.1 * S]], 1.4, c);      // spring (furca)
    },
    slimeMould: function (ctx, e) {
      var S = e.size, c = e.colours[0];
      rect(ctx, -0.9 * S, -0.2 * S, 1.8 * S, 0.2 * S, '#7a5a34');           // log
      ell(ctx, -0.2 * S, -0.4 * S, 0.5 * S, 0.3 * S, 0, c);                 // yellow blob
      ell(ctx, 0.2 * S, -0.6 * S, 0.35 * S, 0.25 * S, 0, c);
      ell(ctx, -0.5 * S, -0.55 * S, 0.25 * S, 0.2 * S, 0, c);
      ell(ctx, 0.4 * S, -0.4 * S, 0.3 * S, 0.18 * S, 0, c);
    }
  };

  // ── rare finds: scenes inside a 160 x 110 box (bottom-centre at 0,0) ───────
  var RARE = {
    frogEggs: function (ctx) {
      ctx.fillStyle = '#7fb3c4'; rect(ctx, -80, -22, 160, 22, '#7fb3c4');
      [ -50, -10, 30, 62].forEach(function (x) { rect(ctx, x, -84, 4, 84, '#4d7a3c'); ell(ctx, x + 2, -80, 4, 10, 0, '#6b4a2c'); });
      [[-30, -12], [10, -9], [45, -14]].forEach(function (p) {
        ell(ctx, p[0], p[1], 14, 9, 0, '#e6f2ee');
        [[-6, -2], [2, 3], [6, -3], [-3, 4]].forEach(function (d) { ell(ctx, p[0] + d[0], p[1] + d[1], 2.4, 2.4, 0, '#2a2a2a'); });
      });
    },
    swiftFox: function (ctx) {                                              // tiny pale fox, big ears, black-tipped tail, at dusk
      rect(ctx, -80, -110, 160, 110, '#e9c9a8');                            // dusk sky
      ctx.save(); ctx.beginPath(); ctx.rect(-80, -110, 160, 110); ctx.clip();
      ell(ctx, -34, 4, 46, 22, 0, '#b89a6a');                               // low mound with the den
      ell(ctx, -36, -8, 8, 5, 0, '#2a1f14');
      ctx.restore(); setInk(ctx); lw(ctx, 2);
      ctx.save(); ctx.translate(28, 0);
      QUADS.coyote(ctx, { size: 44, colours: ['#e2d2b0'] });
      ctx.restore();
    },
    owlBurrow: function (ctx) {
      ell(ctx, 0, -8, 78, 16, 0, '#8a6a45');                                // dirt mound
      ell(ctx, 20, -8, 16, 8, 0, '#2a2018');                                // burrow mouth
      [ -4, 4].forEach(function (x) { rect(ctx, 20 + x, -18, 3, 12, '#8a6a48'); });
      ell(ctx, 20, -30, 12, 14, 0, '#a07a4a');                              // owl
      ell(ctx, 20, -40, 11, 10, 0, '#a07a4a');                              // round head
      ell(ctx, 20, -40, 6, 7, 0, '#efe4cc');
      ell(ctx, 16, -41, 2.4, 2.4, 0, INK); ell(ctx, 24, -41, 2.4, 2.4, 0, INK);
    },
    lek: function (ctx) {
      ell(ctx, 0, -6, 80, 12, 0, '#b9a97a');                                // flattened patch
      [-46, 0, 46].forEach(function (x, i) {
        poly(ctx, [[x, -24], [x - 22, -32 - i * 3], [x - 12, -22]], '#a08a6a'); // raised wing
        poly(ctx, [[x + 6, -24], [x + 28, -30 - i * 3], [x + 16, -22]], '#a08a6a');
        ell(ctx, x, -20, 12, 10, 0, '#a08a6a');                             // body
        ell(ctx, x + 8, -28, 6, 5, 0, '#a08a6a');                           // head
        poly(ctx, [[x - 10, -18], [x - 24, -34], [x - 2, -22]], '#a08a6a'); // tail up
      });
    },
    pronghornFence: function (ctx) {
      [ -60, 60].forEach(function (x) { rect(ctx, x - 3, -80, 6, 80, '#7a6040'); });
      [ -50, -32, -14].forEach(function (y) { rect(ctx, -68, y, 136, 3, '#555'); });
      ell(ctx, -6, -18, 28, 11, 0, '#c28a4a');                              // body low on its knees
      ell(ctx, 22, -18, 12, 9, 0, '#c28a4a');                               // head
      poly(ctx, [[24, -26], [22, -38], [30, -28]], '#fbf6ee');              // horns
      poly(ctx, [[-28, -18], [-42, -42], [-34, -16]], '#c28a4a');           // hind legs bent
      poly(ctx, [[-34, -16], [-46, -6], [-28, -8]], '#c28a4a');
      ell(ctx, -30, -16, 7, 6, 0, '#fbf6ee');                               // white rump
    },
    flyingSquirrel: function (ctx) {
      [ -55, 55].forEach(function (x) { rect(ctx, x - 7, -100, 14, 100, '#5b4630'); });
      ell(ctx, 0, -58, 16, 10, 0, '#8a7a66');                               // body mid-glide
      poly(ctx, [[0, -50], [-30, -60], [-20, -76], [0, -62]], '#a89a80');   // membrane
      poly(ctx, [[0, -50], [28, -56], [22, -74], [0, -62]], '#a89a80');
      ell(ctx, 14, -66, 8, 6, 0, '#8a7a66');                                // head
      poly(ctx, [[-14, -58], [-38, -52], [-16, -50]], '#8a7a66');           // flat tail
    },
    rootFungi: function (ctx) {
      rect(ctx, -80, -20, 160, 20, '#7c9a48');                              // ground
      rect(ctx, -80, -80, 160, 60, '#6b4a2c');                              // underground cutaway
      rect(ctx, -6, -80, 12, 60, '#8a6a45');                                // spruce trunk going down
      ctx.save(); ctx.beginPath(); ctx.rect(-80, -80, 160, 60); ctx.clip();
      ctx.strokeStyle = '#f4f0e8'; lw(ctx, 3);
      [[-6, -30], [4, -40], [-4, -52], [6, -60]].forEach(function (p) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] * 12, p[1] + 16, p[0] * 22, p[1] + 26); ctx.stroke(); });
      ctx.restore(); setInk(ctx); lw(ctx, 2);
      ell(ctx, 0, -60, 34, 20, 0, 'rgba(244,240,232,0.25)');                // white threads haze
    },
    lynxKits: function (ctx) {
      rect(ctx, -80, -110, 160, 110, '#16203a');                            // night
      [ -60, -20, 30, 62].forEach(function (x) { poly(ctx, [[x, 0], [x - 18, -70], [x + 18, -70]], '#1f3326'); });
      ell(ctx, 0, -30, 26, 14, 0, '#a89a80');                               // mother lynx
      ell(ctx, 24, -38, 12, 10, 0, '#a89a80');
      poly(ctx, [[20, -46], [22, -56], [30, -46]], '#a89a80');
      ell(ctx, -30, -16, 10, 7, 0, '#b8a98a');                              // kitten 1
      ell(ctx, 12, -14, 9, 7, 0, '#b8a98a');                                // kitten 2
      ell(ctx, 28, -40, 2, 2, 0, INK);
    },
    redd: function (ctx) {
      rect(ctx, -80, -30, 160, 30, '#6a7d6a');                              // creek bottom
      ell(ctx, 0, -30, 60, 10, 0, '#c9c2b0');                               // clean gravel oval
      ell(ctx, 0, -36, 26, 12, 0, '#5a6a5a');                               // bull trout
      poly(ctx, [[-24, -36], [-40, -46], [-32, -34], [-40, -28]], '#5a6a5a');
      poly(ctx, [[22, -40], [34, -36], [22, -32]], '#9aa');
      ell(ctx, 6, -34, 3, 2, 0, INK);
    },
    fireweedBees: function (ctx) {
      rect(ctx, -80, -14, 160, 14, '#3a3530');                              // burned ground
      [ -55, -20, 15, 50].forEach(function (x) { poly(ctx, [[x, 0], [x - 3, -34], [x + 3, -34]], '#2a2724'); });
      [ -40, 0, 40].forEach(function (x) { rect(ctx, x, -70, 3, 70, '#4d7a3c'); for (var i = 0; i < 6; i++) ell(ctx, x + (i % 2 ? 3 : -2), -66 + i * 8, 3.5, 5, 0, '#d64a9a'); });
      [[-30, -72], [8, -78], [45, -68]].forEach(function (p) {
        ell(ctx, p[0], p[1], 4, 3, 0, '#f2d23a');
        ell(ctx, p[0], p[1] - 4, 3, 2, 0, '#ffffff');
        ctx.strokeStyle = INK; lw(ctx, 1); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0], p[1] + 6); ctx.stroke(); setInk(ctx); lw(ctx, 2);
      });
    },
    nutcracker: function (ctx) {
      poly(ctx, [[-80, 0], [-30, -80], [80, -80], [80, 0]], '#b9a97a');     // slope
      poly(ctx, [[-40, -60], [-36, -104], [-30, -104], [-26, -60]], '#6a5a48');
      [[-46, -96], [-30, -102], [-18, -94]].forEach(function (p) { ell(ctx, p[0], p[1], 13, 8, 0, '#4f6b4a'); });
      ell(ctx, 20, -66, 12, 9, 0, '#a6a8a6');                               // bird
      ell(ctx, 30, -74, 6, 5, 0, '#a6a8a6');
      poly(ctx, [[35, -75], [46, -73], [35, -71]], '#1f2a24');
      poly(ctx, [[12, -66], [24, -60], [14, -58]], '#1f2a24');
      ell(ctx, 34, -60, 3, 2, 0, '#6a5232');                                // hole with seeds
    },
    pikaHay: function (ctx) {
      ell(ctx, -20, -20, 46, 22, 0, '#8d8f8a');                             // big rock
      ell(ctx, -50, -10, 28, 14, 0, '#7a7c78');
      ell(ctx, 40, -8, 12, 8, 0, '#8a7a6a');                                // pika
      ell(ctx, 48, -16, 8, 7, 0, '#8a7a6a');
      poly(ctx, [[48, -22], [46, -30], [54, -22]], '#8a7a6a');              // ear
      ctx.strokeStyle = '#8a9a4a'; lw(ctx, 1.5);
      [[58, -16], [62, -20], [56, -12]].forEach(function (p) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 6, p[1] - 6); ctx.stroke(); });
      setInk(ctx); lw(ctx, 2);
      ell(ctx, 24, -10, 16, 10, 0, '#8a9a4a');                              // hay pile
      ell(ctx, 24, -16, 14, 8, 0, '#a7a04a');
      ell(ctx, 52, -17, 2, 2, 0, INK);
    },
    yuccaMoth: function (ctx) {
      rect(ctx, -80, -110, 160, 110, '#16203a');                            // night
      rect(ctx, 0, -70, 3, 70, '#4d7a3c');
      [ -60, -44, -28].forEach(function (y) {                               // cream flowers
        [[-12, 0], [12, 0], [0, -8]].forEach(function (d) { ell(ctx, d[0], y + d[1], 9, 7, 0, '#f3f0dc'); });
      });
      ell(ctx, 10, -74, 6, 4, 0, '#ffffff');                                // small white moth
      poly(ctx, [[6, -74], [-2, -80], [2, -72]], '#ffffff');
      poly(ctx, [[14, -74], [22, -80], [18, -72]], '#ffffff');
      ell(ctx, 10, -74, 1.5, 1.5, 0, INK);
    },
    cottonSeedlings: function (ctx) {
      rect(ctx, -80, -46, 160, 46, '#5aa6b8');                              // water
      ell(ctx, 0, -30, 70, 22, 0, '#d8c7a0');                               // fresh wet sand bar
      for (var r = 0; r < 3; r++) for (var c = 0; c < 6; c++) {
        var x = -54 + c * 22 + (r % 2) * 6, y = -40 + r * 9;
        ctx.fillStyle = '#5f8a47'; rect(ctx, x, y, 2, 8, '#5f8a47');
        ell(ctx, x + 1, y - 2, 4, 3, 0, '#6fa44c');
      }
    }
  };

  // ── people: flat figures in the ranger's style, about 100 px tall ──────────
  function legsPerson(ctx, pants, boots) {
    rect(ctx, -10, -42, 8, 36, pants); rect(ctx, 2, -42, 8, 36, pants);
    rect(ctx, -11, -8, 10, 8, boots); rect(ctx, 1, -8, 10, 8, boots);
  }
  function personBase(ctx, cfg) {
    legsPerson(ctx, cfg.pants || '#4a4a48', cfg.boots || '#3a2a1a');
    if (cfg.pack) { ctx.fillStyle = '#9b6b3a'; rr(ctx, -24, -74, 14, 32, 4); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = cfg.shirt; rr(ctx, -13, -78, 26, 38, 6); ctx.fill(); ctx.stroke();
    // arm
    ctx.save(); ctx.translate(4, -72); ctx.rotate(cfg.arm || 0.15);
    ctx.fillStyle = cfg.shirt; rr(ctx, -4, 0, 8, 28, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c98f63'; ctx.beginPath(); ctx.arc(0, 30, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    // head
    ctx.fillStyle = cfg.skin || '#c98f63'; ctx.beginPath(); ctx.arc(2, -88, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    eye(ctx, 7, -89, 1.6);
  }
  function hatFlat(ctx, col) {
    ell(ctx, 2, -96, 19, 4, 0, col);
    poly(ctx, [[-9, -97], [-7, -108], [11, -108], [13, -97]], col);
  }
  function hatWide(ctx, col) {
    ell(ctx, 2, -96, 24, 5, 0, col);
    poly(ctx, [[-10, -97], [-7, -106], [11, -106], [14, -97]], col);
  }
  function hatCap(ctx, col) {
    ctx.beginPath(); ctx.arc(2, -98, 11, Math.PI, 0); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
    rect(ctx, 2, -99, 15, 4, col);
  }
  var PEOPLE = {
    sam: function (ctx) {
      personBase(ctx, { shirt: '#8a8f8a' }); hatFlat(ctx, '#6a6a60');
      ctx.strokeStyle = INK; lw(ctx, 1.5);
      ctx.beginPath(); ctx.moveTo(-6, -96); ctx.quadraticCurveTo(-10, -86, -2, -84); ctx.stroke(); setInk(ctx); lw(ctx, 2);
      rect(ctx, -19, -80, 7, 10, '#3a3a3a');                    // radio
    },
    dale: function (ctx) {
      personBase(ctx, { shirt: '#4a6a8a', arm: 0.35 });
      ell(ctx, 2, -98, 20, 4, 0.05, '#7a5a34');                  // cowboy hat
      poly(ctx, [[-8, -99], [-4, -110], [10, -110], [13, -99]], '#7a5a34');
      ctx.fillStyle = '#c9b48a'; ell(ctx, 4, -55, 5, 4, 0, '#c9b48a'); // work glove
    },
    ruiz: function (ctx) {
      personBase(ctx, { shirt: '#5a4a6a' });
      poly(ctx, [[-13, -78], [-16, -40], [16, -40], [13, -78]], '#4a3a5a'); // blazer
      rect(ctx, -6, -70, 14, 4, '#c04a4a');                      // scarf
      rect(ctx, 16, -56, 13, 18, '#e8e1d0');                     // clipboard
      ell(ctx, 2, -88, 10, 10, 0, '#c98f63');                    // head over collar
      cxHair(ctx, '#3a2a1a');
    },
    tamsin: function (ctx) {
      personBase(ctx, { shirt: '#3e7a52', pack: true }); hatWide(ctx, '#c9b48a');
      rect(ctx, -6, -66, 14, 8, '#2a2a2a'); ell(ctx, -6, -63, 3, 4, 0, '#2a2a2a'); ell(ctx, 8, -63, 3, 4, 0, '#2a2a2a'); // binoculars
    },
    okafor: function (ctx) {
      personBase(ctx, { shirt: '#3e7a52', pack: true }); hatCap(ctx, '#2f5b40');
      rect(ctx, 16, -58, 14, 20, '#dfe6ee');                     // tablet
      rect(ctx, 18, -56, 10, 12, '#5aa6b8');
    },
    lindqvist: function (ctx) {
      personBase(ctx, { shirt: '#3e7a52', pack: true });
      ctx.beginPath(); ctx.arc(2, -96, 11, Math.PI, 0); ctx.fillStyle = '#a8582e'; ctx.fill(); ctx.stroke();
      ell(ctx, 2, -96, 11, 3, 0, '#8a4422');                     // wool toque
      ell(ctx, -18, -60, 5, 16, -0.4, '#8a6a3a');                // snowshoes on pack
      ell(ctx, -22, -60, 5, 16, 0.3, '#8a6a3a');
    },
    haldane: function (ctx) {
      personBase(ctx, { shirt: '#3e7a52', pack: true });
      ctx.beginPath(); ctx.arc(2, -97, 11, Math.PI, 0); ctx.fillStyle = '#d9a63a'; ctx.fill(); ctx.stroke();
      ell(ctx, 2, -97, 11, 3, 0, '#c08a2a');                     // fire helmet on the pack
      ell(ctx, -19, -64, 7, 7, 0, '#d9a63a');
    },
    moreau: function (ctx) {
      personBase(ctx, { shirt: '#3e7a52', pack: true });
      ctx.beginPath(); ctx.arc(2, -97, 11, Math.PI, 0); ctx.fillStyle = '#3a6a8a'; ctx.fill(); ctx.stroke(); // climbing helmet
      ell(ctx, -16, -64, 8, 12, 0.4, '#c9a46a');                 // rope coil
      ell(ctx, -16, -64, 4, 7, 0.4, '#a8823a');
    },
    delgado: function (ctx) {
      personBase(ctx, { shirt: '#3e7a52', pack: true }); hatWide(ctx, '#9a8a6a');
      twig(ctx, [[18, -50], [44, -30]], 2.5, '#6a6a66');          // snake tongs
      poly(ctx, [[42, -34], [50, -26], [44, -24]], '#6a6a66');
    },
    elder: function (ctx) {
      personBase(ctx, { shirt: '#7a5a3a' });
      ctx.beginPath(); ctx.arc(2, -96, 11, Math.PI, 0); ctx.fillStyle = '#5a4a3a'; ctx.fill(); ctx.stroke();
      rect(ctx, 2, -97, 14, 4, '#5a4a3a');                        // plain cap
      ctx.fillStyle = '#8a8a84';
      ctx.beginPath(); ctx.moveTo(-8, -92); ctx.quadraticCurveTo(2, -84, 12, -92); ctx.stroke(); // warm collar
    },
    scouts: function (ctx) {
      [-22, 22].forEach(function (dx, i) {
        ctx.save(); ctx.translate(dx, 0); ctx.scale(0.72, 0.72);
        personBase(ctx, { shirt: '#6a8a4a', pants: '#4a5a7a' });
        poly(ctx, [[-6, -70], [0, -80], [6, -70], [0, -64]], '#d94a3a'); // neckerchief
        rect(ctx, -22, -34, 12, 22, '#8a8a84');                    // litter bag
        ctx.restore();
      });
    },
    kid: function (ctx) {
      ctx.save(); ctx.translate(0, 8); ctx.scale(0.9, 0.9);
      personBase(ctx, { shirt: '#e0a33a', pants: '#3a5a8a' });
      ctx.beginPath(); ctx.arc(2, -97, 12, Math.PI, 0); ctx.fillStyle = '#d94a3a'; ctx.fill(); ctx.stroke();
      ell(ctx, 2, -97, 12, 3, 0, '#b83a2a');                      // bike helmet
      rect(ctx, 16, -54, 18, 16, '#c9a46a');                      // cardboard box
      ctx.restore();
    }
  };
  function cxHair(ctx, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(2, -92, 10, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); }

  // ── four-legged animals (redrawn in review) ────────────────────────────────
  // Each is designed in its own units, ground at y = 0, facing right; U() scales the drawing so
  // its top (passed as h) lands at the species' size. torso() is one outline from rump over the
  // back and up the neck, then down the throat, chest and belly, so legs and head join the body.
  function U(ctx, S, h, fn) {
    var k = S / h, q = QS;
    ctx.save(); ctx.scale(k, k); QS = q * k; setInk(ctx); lw(ctx, 2);
    fn(); QS = q; ctx.restore();
  }
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function c(v) { return Math.max(0, Math.min(255, Math.round(v * f))); }
    return 'rgb(' + c(r) + ',' + c(g) + ',' + c(b) + ')';
  }
  function torsoPath(ctx, t) {                 // t: x0 rump, x1 chest, L belly height, D depth, wx withers, hump, nx ny head joint, nw neck
    var top = -t.L - t.D;
    ctx.beginPath(); ctx.moveTo(t.x0, top + 0.2 * t.D);
    ctx.quadraticCurveTo((t.x0 + t.wx) / 2, top - 1, t.wx, top - (t.hump || 0));
    ctx.quadraticCurveTo(t.nx - t.nw * 0.8, t.ny - t.nw * 0.2, t.nx - t.nw * 0.3, t.ny - t.nw * 0.45);
    ctx.lineTo(t.nx + t.nw * 0.35, t.ny + t.nw * 0.45);
    ctx.quadraticCurveTo(t.x1 + 3, -t.L - t.D * 0.6, t.x1, -t.L - t.D * 0.2);
    ctx.quadraticCurveTo(t.x1 - 1, -t.L + 1, t.x1 - t.D * 0.45, -t.L);
    ctx.lineTo(t.x0 + t.D * 0.55, -t.L + 1);
    ctx.quadraticCurveTo(t.x0 - t.D * 0.2, -t.L - t.D * 0.05, t.x0, top + 0.2 * t.D);
    ctx.closePath();
  }
  function torso(ctx, t, col, patches) {        // patches(): drawn clipped inside the body
    torsoPath(ctx, t); ctx.fillStyle = col; ctx.fill();
    if (patches) { ctx.save(); torsoPath(ctx, t); ctx.clip(); patches(); ctx.restore(); setInk(ctx); lw(ctx, 2); }
    torsoPath(ctx, t); ctx.stroke();
  }
  function foot(ctx, x, w, kind) {
    if (kind === 'hoof') poly(ctx, [[x - 0.55 * w, -4], [x + 0.5 * w, -4], [x + 0.75 * w, 0], [x - 0.6 * w, 0]], '#2a221c');
    else if (kind === 'bighoof') poly(ctx, [[x - 0.8 * w, -5], [x + 0.7 * w, -5], [x + 1.2 * w, 0], [x - 0.9 * w, 0]], '#2a221c');
    else if (kind) ell(ctx, x + 0.35 * w, -kind.ry, kind.rx, kind.ry, 0, kind.col);
  }
  function hind(ctx, x, t, w, col, ft) {        // hip at height t, hock bent back
    poly(ctx, [[x - w, -t], [x + w, -t], [x + 0.45 * w, -0.6 * t], [x + 0.05 * w, -0.36 * t], [x + 0.3 * w, 0],
      [x - 0.3 * w, 0], [x - 0.6 * w, -0.32 * t], [x - 1.0 * w, -0.42 * t], [x - 1.05 * w, -0.66 * t]], col);
    foot(ctx, x, w, ft);
  }
  function front(ctx, x, t, w, col, ft) {
    poly(ctx, [[x - 0.9 * w, -t], [x + 0.9 * w, -t], [x + 0.5 * w, -0.55 * t], [x + 0.45 * w, -0.28 * t], [x + 0.32 * w, 0],
      [x - 0.32 * w, 0], [x - 0.42 * w, -0.28 * t], [x - 0.55 * w, -0.55 * t]], col);
    foot(ctx, x, w, ft);
  }
  function legs4(ctx, hx, fx, t, w, col, ft) {   // far pair darker and offset, then the near pair
    var far = shade(col.charAt(0) === '#' ? col : '#777777', 0.72);
    hind(ctx, hx + 5, t, w * 0.9, far, ft); front(ctx, fx - 5, t, w * 0.9, far, ft);
    hind(ctx, hx, t, w, col, ft); front(ctx, fx, t, w, col, ft);
  }
  function horn(ctx, pts, w, col) { twig(ctx, pts, w, col); }

  var QUADS = {
    elk: function (ctx, e) {
      var c0 = e.colours[0], c1 = e.colours[1], c2 = e.colours[2];
      U(ctx, e.size, 100, function () {
        legs4(ctx, -26, 14, 44, 5, c1, 'hoof');
        var t = { x0: -40, x1: 22, L: 38, D: 22, wx: 8, hump: 3, nx: 36, ny: -68, nw: 14 };
        torso(ctx, t, c0, function () {
          ell(ctx, -40, -50, 9, 13, 0, c2);                                   // pale rump
          poly(ctx, [[2, -66], [30, -80], [44, -66], [34, -54], [30, -46], [25, -42], [20, -46], [14, -42], [10, -50]], c1); // dark shaggy mane
        });
        poly(ctx, [[29, -76], [37, -78], [56, -65], [54, -59], [40, -60], [32, -66]], c1); // head
        poly(ctx, [[31, -75], [22, -81], [34, -79]], c1);                     // ear
        horn(ctx, [[36, -77], [30, -88], [22, -95], [10, -99], [0, -97]], 3.4, '#e2d2b0'); // beam swept back
        [[[32, -84], [42, -91]], [[26, -92], [32, -100]], [[15, -98], [18, -100]], [[36, -78], [47, -80]]].forEach(function (p) { horn(ctx, p, 2.6, '#e2d2b0'); });
        eye(ctx, 41, -71, 1.6); eye(ctx, 55, -62, 1.4);
      });
    },
    moose: function (ctx, e) {
      var c = e.colours[0];
      U(ctx, e.size, 100, function () {
        legs4(ctx, -24, 14, 52, 5, '#8a7866', 'hoof');                         // long pale legs
        torso(ctx, { x0: -38, x1: 22, L: 46, D: 26, wx: 10, hump: 13, nx: 36, ny: -72, nw: 17 }, c);
        poly(ctx, [[40, -62], [37, -44], [42, -42], [46, -58]], c);            // bell under the chin
        poly(ctx, [[28, -80], [37, -83], [46, -76], [61, -59], [61, -51], [55, -48], [45, -56], [33, -68]], c); // long drooping face
        ell(ctx, 58, -53, 5, 6, 0, shade(c, 0.8));                            // big overhanging nose
        poly(ctx, [[30, -80], [25, -90], [35, -83]], c);                      // ear
        poly(ctx, [[33, -82], [22, -86], [12, -95], [19, -94], [21, -100], [27, -93], [31, -100], [35, -92], [40, -99], [42, -90], [47, -93], [44, -83], [38, -80]], '#c8b48a'); // flat palm antler
        eye(ctx, 41, -74, 1.6);
      });
    },
    caribou: function (ctx, e) {
      var c0 = e.colours[0], c1 = e.colours[1];
      U(ctx, e.size, 100, function () {
        legs4(ctx, -24, 12, 40, 5, c0, 'bighoof');                             // big round hooves
        torso(ctx, { x0: -38, x1: 20, L: 36, D: 22, wx: 8, hump: 2, nx: 34, ny: -64, nw: 14 }, c0, function () {
          ell(ctx, -38, -46, 8, 11, 0, c1);                                    // pale rump
          poly(ctx, [[4, -58], [28, -74], [40, -62], [34, -50], [30, -42], [26, -36], [22, -42], [18, -36], [13, -44], [8, -50]], c1); // pale neck and mane
        });
        poly(ctx, [[27, -71], [35, -73], [52, -61], [51, -56], [38, -57], [30, -63]], c0); // head
        ell(ctx, 49, -58, 4.5, 3.5, 0, c1);                                    // pale muzzle
        horn(ctx, [[33, -73], [24, -82], [20, -92], [26, -99], [38, -100], [46, -95]], 3.4, '#dccbaa'); // big C-curve
        horn(ctx, [[35, -73], [30, -84], [31, -93], [40, -96], [48, -91]], 2.6, '#dccbaa');
        poly(ctx, [[34, -73], [44, -79], [49, -73], [41, -70]], '#dccbaa');   // brow shovel over the face
        eye(ctx, 39, -66, 1.6);
      });
    },
    pronghorn: function (ctx, e) {
      var c0 = e.colours[0], c1 = e.colours[1];
      U(ctx, e.size, 100, function () {
        legs4(ctx, -22, 12, 48, 3.4, c0, 'hoof');                              // slim legs
        torso(ctx, { x0: -34, x1: 18, L: 42, D: 20, wx: 10, hump: 0, nx: 32, ny: -76, nw: 11 }, c0, function () {
          ell(ctx, -34, -52, 11, 13, 0, c1);                                   // big white rump
          ell(ctx, -4, -41, 30, 6, 0, c1);                                     // white belly
          poly(ctx, [[18, -60], [27, -73], [32, -70], [24, -57]], c1);         // white neck bands
          poly(ctx, [[22, -50], [30, -62], [34, -58], [27, -46]], c1);
        });
        poly(ctx, [[26, -83], [33, -86], [49, -76], [48, -71], [36, -71], [28, -77]], c0); // head
        ell(ctx, 47, -73, 2.6, 2.4, 0, INK);                                  // black nose
        poly(ctx, [[27, -83], [21, -91], [30, -87]], c0);                     // ear
        horn(ctx, [[31, -86], [31, -95], [27, -100]], 3.4, INK);              // short black horn, hooked back
        horn(ctx, [[31, -92], [36, -94]], 2.6, INK);                          // the prong
        eye(ctx, 37, -80, 1.6);
      });
    },
    muleDeer: function (ctx, e) {
      var c = e.colours[0];
      U(ctx, e.size, 100, function () {
        legs4(ctx, -20, 12, 42, 3.8, c, 'hoof');
        torso(ctx, { x0: -32, x1: 18, L: 38, D: 20, wx: 8, hump: 0, nx: 30, ny: -68, nw: 12 }, c, function () {
          ell(ctx, -32, -46, 7, 10, 0, '#f4efe4');                             // white rump
          ell(ctx, 26, -60, 4, 5, 0.4, '#f4efe4');                             // white throat
        });
        horn(ctx, [[-32, -52], [-36, -42]], 3, '#f4efe4'); ell(ctx, -36.5, -40, 2.4, 3, 0, INK); // rope tail, black tip
        poly(ctx, [[24, -74], [31, -77], [46, -65], [45, -60], [34, -61], [26, -67]], c); // head
        ell(ctx, 44, -62, 3, 2.5, 0, '#e9e2d4'); eye(ctx, 46, -63, 1.2);       // pale muzzle, nose
        ell(ctx, 17, -80, 5.5, 12, -0.95, shade(c, 0.85));                   // very big ears
        ell(ctx, 21, -84, 5.5, 12, -0.55, c);
        horn(ctx, [[29, -78], [27, -87]], 2.8, '#d8c8a8');                    // forked antlers: Y then Y again
        horn(ctx, [[27, -87], [20, -93], [16, -100]], 2.4, '#d8c8a8'); horn(ctx, [[20, -93], [24, -99]], 2.2, '#d8c8a8');
        horn(ctx, [[27, -87], [35, -93], [33, -100]], 2.4, '#d8c8a8'); horn(ctx, [[35, -93], [41, -98]], 2.2, '#d8c8a8');
        eye(ctx, 33, -70, 1.5);
      });
    },
    bighorn: function (ctx, e) {
      var c0 = e.colours[0], c1 = e.colours[1];
      U(ctx, e.size, 74, function () {
        legs4(ctx, -22, 12, 34, 5.5, c0, 'hoof');                              // stocky legs
        torso(ctx, { x0: -34, x1: 20, L: 30, D: 26, wx: 8, hump: 2, nx: 32, ny: -60, nw: 15 }, c0, function () {
          ell(ctx, -34, -42, 8, 12, 0, c1);                                    // white rump
        });
        poly(ctx, [[25, -67], [33, -70], [47, -58], [46, -52], [34, -53], [27, -59]], c0); // head
        ell(ctx, 44, -55, 3.6, 3.2, 0, c1);                                    // white muzzle
        ctx.beginPath(); ctx.arc(24, -60, 9.5, -0.9, 0.55, true);             // heavy curled horn
        ctx.strokeStyle = INK; lw(ctx, 9.5); ctx.stroke();
        ctx.strokeStyle = '#c9b48a'; lw(ctx, 6.5); ctx.stroke(); setInk(ctx); lw(ctx, 2);
        eye(ctx, 36, -61, 1.5);
      });
    },
    wolf: function (ctx, e) {
      var c0 = e.colours[0], c1 = e.colours[1];
      U(ctx, e.size, 80, function () {
        legs4(ctx, -24, 16, 42, 4.6, c0, { rx: 5.5, ry: 2.6, col: c1 });     // long legs, big feet
        poly(ctx, [[-35, -58], [-41, -50], [-49, -30], [-52, -22], [-56, -28], [-50, -42], [-44, -58]], c0); // long straight tail held low
        ell(ctx, -53, -24, 3, 4, 0.4, INK);
        torso(ctx, { x0: -38, x1: 24, L: 38, D: 20, wx: 12, hump: 2, nx: 38, ny: -62, nw: 14 }, c0, function () {
          ell(ctx, -6, -60, 28, 7, 0, c1);                                     // dark saddle
          ell(ctx, -4, -37, 30, 5, 0, '#c9c6bc');                              // pale belly
        });
        poly(ctx, [[28, -68], [37, -72], [45, -68], [61, -62], [61, -57], [46, -55], [35, -56], [29, -60]], c0); // head, long muzzle
        poly(ctx, [[31, -69], [31, -79], [38, -71]], c1);                    // short rounded ears
        eye(ctx, 59, -60, 1.8); eye(ctx, 41, -65, 1.5);
      });
    },
    coyote: function (ctx, e) {
      var c = e.colours[0];
      U(ctx, e.size, 84, function () {
        legs4(ctx, -20, 14, 36, 3.4, c, { rx: 3.8, ry: 2, col: shade(c, 0.7) }); // thin legs, small feet
        poly(ctx, [[-31, -50], [-41, -44], [-48, -28], [-46, -16], [-40, -14], [-37, -26], [-28, -44]], c); // bushy tail hanging down
        ell(ctx, -43, -15, 4, 3.5, 0, INK);
        torso(ctx, { x0: -32, x1: 20, L: 34, D: 17, wx: 10, hump: 0, nx: 32, ny: -58, nw: 11 }, c, function () {
          ell(ctx, -4, -33, 26, 4.5, 0, '#ece0c8');                            // pale belly
          ell(ctx, 28, -50, 5, 6, 0.4, '#ece0c8');                             // pale throat
        });
        poly(ctx, [[26, -63], [33, -67], [39, -64], [56, -58], [56, -55], [39, -52], [29, -54]], c); // narrow pointed muzzle
        poly(ctx, [[27, -64], [26, -84], [35, -67]], c);                      // big pointed ears
        poly(ctx, [[32, -66], [37, -82], [40, -65]], shade(c, 0.85));
        eye(ctx, 55, -57, 1.4); eye(ctx, 39, -61, 1.3);
      });
    },
    lynx: function (ctx, e) {
      var c = e.colours[0];
      U(ctx, e.size, 82, function () {
        legs4(ctx, -18, 12, 34, 4.6, c, { rx: 7, ry: 3.6, col: shade(c, 0.9) }); // big furry feet
        torso(ctx, { x0: -30, x1: 18, L: 30, D: 20, wx: 6, hump: -2, nx: 26, ny: -52, nw: 12 }, c);
        ell(ctx, -31, -46, 5, 3.5, 0.5, c); ell(ctx, -34, -44, 2.4, 2.2, 0, INK); // very short tail, black tip
        poly(ctx, [[22, -52], [26, -42], [30, -46], [34, -42], [37, -46], [40, -44], [40, -54]], '#d8cdb8'); // cheek ruff
        ell(ctx, 31, -56, 10, 9, 0, c);                                        // round head
        poly(ctx, [[23, -62], [23, -72], [29, -64]], c); poly(ctx, [[29, -64], [33, -73], [36, -62]], c); // ears
        horn(ctx, [[23, -72], [22, -81]], 1.6, INK); horn(ctx, [[33, -73], [34, -82]], 1.6, INK);          // black ear tufts
        eye(ctx, 36, -58, 1.6); eye(ctx, 40.5, -54, 1.2);
      });
    },
    grizzly: function (ctx, e) {
      var c0 = e.colours[0], c1 = e.colours[1];
      U(ctx, e.size, 80, function () {
        legs4(ctx, -26, 18, 34, 8, c0, { rx: 8, ry: 3, col: shade(c0, 0.7) });
        [0, 4, 8].forEach(function (d) { horn(ctx, [[22 + d, -1], [30 + d, 0]], 1.6, '#e8dcc0'); }); // long front claws
        torso(ctx, { x0: -40, x1: 26, L: 26, D: 40, wx: 12, hump: 12, nx: 36, ny: -56, nw: 20 }, c0, function () {
          ell(ctx, 8, -76, 20, 12, 0, c1);                                     // pale grizzled hump
        });
        poly(ctx, [[28, -64], [37, -68], [43, -63], [48, -60], [57, -58], [59, -54], [55, -50], [40, -48], [30, -52]], c0); // dished face
        ell(ctx, 33, -67, 4, 4, 0, c0);                                        // small round ear
        eye(ctx, 57, -56, 1.8); eye(ctx, 43, -60, 1.5);
      });
    },
    badger: function (ctx, e) {
      var c0 = e.colours[0], c1 = e.colours[1], c2 = e.colours[2];
      U(ctx, e.size, 26, function () {
        legs4(ctx, -18, 14, 12, 5, c2, { rx: 4, ry: 1.6, col: c2 });
        [0, 3].forEach(function (d) { horn(ctx, [[16 + d, -1], [23 + d, 0]], 1.4, '#e8dcc0'); }); // long front claws
        poly(ctx, [[-30, -16], [-38, -13], [-31, -11]], c0);                  // short tail
        torso(ctx, { x0: -30, x1: 26, L: 6, D: 16, wx: 14, hump: 0, nx: 32, ny: -16, nw: 12 }, c0);
        poly(ctx, [[-24, -6], [-18, -3], [-12, -6], [-6, -3], [0, -6], [6, -3], [12, -6], [-24, -9]], c0); // fur fringe
        poly(ctx, [[24, -22], [33, -24], [49, -14], [50, -10], [43, -7], [28, -9]], c0); // flat wedge head
        ell(ctx, 37, -14, 5, 3.5, 0, c2);                                      // black cheek
        horn(ctx, [[48, -14], [36, -22], [18, -23]], 3, c1);                  // white stripe nose to back
        eye(ctx, 49, -12, 1.3); eye(ctx, 40, -17, 1);
      });
    },
    hare: function (ctx, e, o) {
      var c = o.season === 3 ? e.colours[1] : e.colours[0];
      U(ctx, e.size, 52, function () {
        ell(ctx, -4, -3, 16, 3.2, 0, c);                                       // huge hind foot
        ell(ctx, -4, -15, 16, 12, -0.15, c);                                   // hunched body
        ell(ctx, -9, -12, 9, 9, 0, c);                                         // haunch
        ell(ctx, -20, -17, 3, 3, 0, '#f4f4f0');                                // tail
        front(ctx, 9, 12, 2.4, c, { rx: 3, ry: 1.4, col: c });
        ell(ctx, 7, -40, 3, 12, -0.3, c); ell(ctx, 6, -49, 2, 2.6, -0.3, INK);   // long ears, black tips
        ell(ctx, 11, -40, 3, 12, -0.1, c); ell(ctx, 12, -50, 2, 2.6, -0.1, INK);
        ell(ctx, 13, -25, 8, 6.5, 0.2, c);                                     // head
        eye(ctx, 16, -27, 1.4);
      });
    },
    groundSquirrel: function (ctx, e) {
      var c = e.colours[0];
      U(ctx, e.size, 38, function () {
        poly(ctx, [[-5, -4], [-15, -3], [-15, -6], [-5, -8]], shade(c, 0.8));  // short thin tail
        ell(ctx, 2, -2, 6, 2, 0, c);                                           // feet
        ell(ctx, 0, -15, 7.5, 13, 0, c);                                       // upright post body
        ell(ctx, 2, -13, 4.5, 9, 0, '#e8d8b4');                                // pale belly
        ell(ctx, 6, -21, 2.4, 2, 0, c);                                        // paws at the chest
        ell(ctx, 2, -31, 6, 5, 0.1, c);                                        // head
        ell(ctx, -1, -35, 1.8, 1.6, 0, c);                                     // small ear
        eye(ctx, 5, -32, 1);
      });
    },
    redSquirrel: function (ctx, e) {
      var c = e.colours[0];
      U(ctx, e.size, 30, function () {
        poly(ctx, [[-5, -4], [-12, -6], [-16, -14], [-15, -23], [-9, -29], [-1, -30], [3, -26], [-3, -25], [-8, -21], [-9, -14], [-4, -9]], shade(c, 0.82)); // bushy tail up the back
        ell(ctx, 0, -8, 8, 6.5, -0.4, c);                                      // body
        ell(ctx, 3, -1.5, 5, 1.6, 0, c);                                       // foot
        ell(ctx, 8, -15, 5, 4.5, 0, c);                                        // head
        poly(ctx, [[5, -18], [5, -23], [8, -19]], c);                          // tufted ear
        ell(ctx, 6, -9, 2.6, 3.4, 0, '#f2e6d2');                               // pale chest
        ctx.fillStyle = '#f2e6d2'; ctx.beginPath(); ctx.arc(10, -16, 1.8, 0, Math.PI * 2); ctx.fill();
        eye(ctx, 10, -16, 0.9);
      });
    }
  };
  RARE.badger = function (ctx) {                                            // head-first in a fresh hole, squirrel diving into the next
    ctx.save(); ctx.beginPath(); ctx.rect(-80, -110, 160, 110); ctx.clip();
    ell(ctx, 0, 6, 80, 24, 0, '#8a6a45');                                   // dirt mound
    ell(ctx, 22, -10, 14, 6, 0, '#2a1f14');                                 // fresh hole
    ell(ctx, 60, -6, 9, 4, 0, '#2a1f14');                                   // next hole
    ctx.restore(); setInk(ctx); lw(ctx, 2);
    ctx.save(); ctx.translate(-10, -10); ctx.rotate(0.3);
    QUADS.badger(ctx, { size: 30, colours: ['#8a7a66', '#f4f0e8', '#2a2a2a'] });
    ctx.restore();
    [[-36, -44], [-46, -36], [-28, -54], [-52, -50], [-40, -60]].forEach(function (p) { ell(ctx, p[0], p[1], 2.6, 2.2, 0, '#6b4a2c'); }); // dirt flying back
    ctx.save(); ctx.translate(60, -8); ctx.rotate(1.2);
    ell(ctx, 0, -6, 4, 7, 0, '#b8955e'); poly(ctx, [[-1, -12], [-3, -20], [1, -13]], '#b8955e'); // squirrel diving, tail up
    ctx.restore();
  };
  Object.keys(QUADS).forEach(function (k) { ANIMALS[k] = QUADS[k]; });
  RARE.wolverine = function (ctx) {
    rect(ctx, -80, -30, 160, 30, '#dfe6ee');                                 // snowfield
    ctx.save(); ctx.translate(-6, -12);
    U(ctx, 48, 30, function () {
      legs4(ctx, -20, 18, 12, 5, '#3a2a1a', { rx: 5, ry: 2, col: '#2a1f14' });
      poly(ctx, [[-34, -22], [-48, -20], [-52, -14], [-44, -12], [-34, -16]], '#4a3a2a'); // bushy tail
      torso(ctx, { x0: -36, x1: 26, L: 9, D: 18, wx: 12, hump: 3, nx: 34, ny: -20, nw: 13 }, '#5a4a3a', function () {
        poly(ctx, [[-34, -18], [-10, -16], [16, -20], [18, -16], [-10, -12], [-34, -13]], '#d8c4a0'); // pale side band
      });
      poly(ctx, [[27, -26], [35, -28], [48, -20], [48, -16], [36, -14], [28, -18]], '#4a3a2a'); // broad head
      ell(ctx, 31, -27, 3, 3, 0, '#4a3a2a'); eye(ctx, 47, -18, 1.2); eye(ctx, 38, -22, 1);
    });
    ctx.restore();
  };

  // ── public drawing wrappers ────────────────────────────────────────────────
  function begin(ctx, x, y, scale, facing) {
    QS = scale;
    ctx.save(); ctx.translate(x, y); ctx.scale(scale * (facing || 1), scale);
    setInk(ctx); lw(ctx, 2);
  }
  function end(ctx) { ctx.restore(); QS = 1; }

  function species(ctx, id, x, y, scale, opts) {
    var e = byId(SP.SPECIES || [], id), fn = e && (PRODUCERS[id] || ANIMALS[id]);
    if (!fn) return;
    opts = opts || {};
    begin(ctx, x, y, scale, opts.facing);
    fn(ctx, e, { season: opts.season == null ? 1 : opts.season, facing: opts.facing || 1 });
    end(ctx);
  }
  function fieldNote(ctx, id, x, y, scale) {
    var e = byId(SP.FIELD_NOTES || [], id), fn = e && FIELD[id];
    if (!fn) return;
    begin(ctx, x, y, scale, 1);
    fn(ctx, e, { season: 1, facing: 1 });
    end(ctx);
  }
  function rare(ctx, id, x, y, scale) {
    var fn = RARE[id]; if (!fn) return;
    begin(ctx, x, y, scale, 1);
    fn(ctx);
    end(ctx);
  }
  function person(ctx, id, x, y, scale) {
    var fn = PEOPLE[id]; if (!fn) return;
    begin(ctx, x, y, scale, 1);
    fn(ctx);
    end(ctx);
  }

  VR.art = { species: species, fieldNote: fieldNote, rare: rare, person: person,
             producers: PRODUCERS, animals: ANIMALS, field: FIELD, rareScenes: RARE, people: PEOPLE };
})(this);
