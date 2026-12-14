/* Say It, Trace It · scene.js: draws a word's picture (a 240 × 160 scene) into any rectangle of a canvas.
 * Species come from Valley Ranger's art (sci7-ranger/species.js + art.js, loaded first): each is measured once
 * and scaled to the height the word file asks for. Everything else is drawn here in the same flat style:
 * flat fills, a dark green-black outline, no text (a picture must never give the word away).
 * Browser only: window.ST.scene = { draw, measure }. */
(function (root) {
  'use strict';
  const INK = '#1f2a24';
  const VR = () => root.VR || {};

  // ───────────── species, measured once ─────────────
  const boxes = {};
  function drawSpecies(ctx, id, x, y, s, facing) {
    const A = VR().art; if (!A) return false;
    const sp = (VR().species && VR().species.SPECIES) || [];
    if (A.people && A.people[id]) A.person(ctx, id, x, y, s);
    else if (sp.some(e => e.id === id)) A.species(ctx, id, x, y, s, { facing: facing || 1 });
    else A.fieldNote(ctx, id, x, y, s);
    return true;
  }
  function measure(id) {
    if (boxes[id]) return boxes[id];
    const N = 720, cv = document.createElement('canvas'); cv.width = N; cv.height = N;
    const c = cv.getContext('2d');
    if (!drawSpecies(c, id, 360, 560, 1, 1)) return null;
    const d = c.getImageData(0, 0, N, N).data;
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) if (d[(y * N + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const b = x1 < 0 ? { h: 60, w: 60, dx: 0, dy: 0 } : { h: Math.max(4, 560 - y0), w: x1 - x0, cx: (x0 + x1) / 2 - 360 };
    boxes[id] = b; return b;
  }

  // ───────────── little helpers ─────────────
  function line(ctx, w, col) { ctx.lineWidth = w; ctx.strokeStyle = col || INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
  function blob(ctx, fill, w) { ctx.fillStyle = fill; ctx.fill(); line(ctx, w || 1.6); ctx.stroke(); }
  function ell(ctx, x, y, rx, ry, fill, w) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); blob(ctx, fill, w); }
  function poly(ctx, pts, fill, w) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); blob(ctx, fill, w); }

  // ───────────── backgrounds ─────────────
  function sky(ctx, top, bottom) { const g = ctx.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 160); }
  function ground(ctx, y, col, edge) {
    ctx.fillStyle = col; ctx.fillRect(0, y, 240, 160 - y);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(240, y); line(ctx, 1.4, edge || 'rgba(31,42,36,0.35)'); ctx.stroke();
  }
  const BG = {
    plain(ctx) { ctx.fillStyle = '#eef3ee'; ctx.fillRect(0, 0, 240, 160); ctx.fillStyle = '#e1e9d8'; ctx.fillRect(0, 140, 240, 20); },
    meadow(ctx) {
      sky(ctx, '#d5e8f0', '#eef5f1');
      ctx.fillStyle = '#cfe2b5'; ctx.beginPath(); ctx.ellipse(70, 150, 150, 40, 0, Math.PI, 0); ctx.fill();
      ground(ctx, 138, '#b5d394');
    },
    forest(ctx) {
      sky(ctx, '#d3e6ee', '#eaf3ef');
      ctx.fillStyle = '#a9c7a4';
      for (let x = -6; x < 250; x += 16) { const h = 26 + ((x * 37) % 17); ctx.beginPath(); ctx.moveTo(x, 132); ctx.lineTo(x + 9, 132 - h); ctx.lineTo(x + 18, 132); ctx.fill(); }
      ground(ctx, 136, '#9ec488');
    },
    prairie(ctx) {
      sky(ctx, '#dbe9ef', '#f3f1e4');
      ctx.fillStyle = '#e3d9a4'; ctx.fillRect(0, 126, 240, 14);
      ground(ctx, 138, '#d6c983');
    },
    wetland(ctx) {
      sky(ctx, '#d5e8f0', '#edf5f1');
      ctx.fillStyle = '#9fc8d4'; ctx.fillRect(0, 110, 240, 50);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.4;
      [[30, 132], [96, 146], [150, 128], [196, 150], [120, 154]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 18, y); ctx.stroke(); });
      poly(ctx, [[0, 116], [44, 116], [70, 160], [0, 160]], '#b5d394', 1.2);
      poly(ctx, [[176, 124], [240, 120], [240, 160], [160, 160]], '#b5d394', 1.2);
    },
    soil(ctx) {
      sky(ctx, '#d5e8f0', '#eef5f1');
      ctx.fillStyle = '#9a7552'; ctx.fillRect(0, 112, 240, 48);
      ctx.fillStyle = '#8ab872'; ctx.fillRect(0, 106, 240, 7);
      ctx.fillStyle = '#7d5d40';
      [[20, 128], [64, 146], [110, 132], [160, 150], [206, 130], [228, 152], [88, 154]].forEach(([x, y]) => { ctx.beginPath(); ctx.ellipse(x, y, 4, 2.6, 0, 0, 7); ctx.fill(); });
    },
    flood(ctx) {
      sky(ctx, '#c9d4db', '#e3e8ea');
      ctx.fillStyle = '#b6c9a2'; ctx.fillRect(0, 96, 240, 10);
      ctx.fillStyle = '#86adbd'; ctx.fillRect(0, 104, 240, 56);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.6;
      for (let r = 0; r < 4; r++) { ctx.beginPath(); for (let x = 0; x <= 240; x += 4) ctx.lineTo(x, 116 + r * 12 + Math.sin(x / 9 + r) * 2.2); ctx.stroke(); }
    }
  };

  // ───────────── props ─────────────
  const P = {
    sun(ctx, x, y, r) {
      line(ctx, 2.2, '#e0a92e');
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3); ctx.lineTo(x + Math.cos(a) * r * 1.65, y + Math.sin(a) * r * 1.65); ctx.stroke(); }
      ell(ctx, x, y, r, r, '#f4c84e');
    },
    rays(ctx, x1, y1, x2, y2) {
      line(ctx, 2, 'rgba(224,169,46,0.85)'); ctx.setLineDash([5, 5]);
      [-10, 0, 10].forEach(o => { ctx.beginPath(); ctx.moveTo(x1 + o * 0.4, y1 + o * 0.6); ctx.lineTo(x2 + o, y2 + o * 0.3); ctx.stroke(); });
      ctx.setLineDash([]);
    },
    cloud(ctx, x, y, s) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.beginPath(); ctx.arc(-14, 4, 10, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(-2, -6, 13, Math.PI, Math.PI * 1.9); ctx.arc(14, 2, 11, Math.PI * 1.4, Math.PI * 0.5); ctx.closePath();
      blob(ctx, '#ffffff', 1.4); ctx.restore();
    },
    drops(ctx, x, y) {
      [[0, 0], [12, 8], [24, 2], [6, 18], [20, 20]].forEach(([dx, dy]) => {
        const px = x + dx, py = y + dy;
        ctx.beginPath(); ctx.moveTo(px, py - 5); ctx.quadraticCurveTo(px + 4, py + 1, px, py + 4); ctx.quadraticCurveTo(px - 4, py + 1, px, py - 5); blob(ctx, '#6fa9d6', 1);
      });
    },
    pond(ctx, x, y, rx, ry) { ell(ctx, x, y, rx, ry, '#8fc1d2'); line(ctx, 1.4, 'rgba(255,255,255,0.8)'); ctx.beginPath(); ctx.moveTo(x - rx * 0.4, y); ctx.lineTo(x + rx * 0.1, y); ctx.stroke(); },
    rock(ctx, x, y, s) { poly(ctx, [[x - 16 * s, y], [x - 12 * s, y - 11 * s], [x - 2 * s, y - 16 * s], [x + 12 * s, y - 10 * s], [x + 16 * s, y]], '#a8a69e'); },
    lodge(ctx, x, y, s) {
      ctx.beginPath(); ctx.ellipse(x, y, 34 * s, 22 * s, 0, Math.PI, 0); ctx.closePath(); blob(ctx, '#8a6a4a');
      line(ctx, 1.3, '#5e4630');
      for (let i = 0; i < 9; i++) { const a = Math.PI + 0.2 + i * 0.33; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 30 * s, y + Math.sin(a) * 18 * s); ctx.lineTo(x + Math.cos(a + 0.5) * 18 * s, y + Math.sin(a + 0.5) * 9 * s); ctx.stroke(); }
    },
    ring(ctx, x, y, rx, ry) { ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); line(ctx, 2, '#2e7d72'); ctx.stroke(); ctx.setLineDash([]); },
    glow(ctx, x, y) { ctx.fillStyle = 'rgba(111,174,139,0.28)'; ctx.beginPath(); ctx.ellipse(x, y, 24, 6, 0, 0, 7); ctx.fill(); },
    thermo(ctx, x, y) {
      ctx.beginPath(); ctx.moveTo(x - 4, y - 40); ctx.arc(x, y - 40, 4, Math.PI, 0); ctx.lineTo(x + 4, y - 4); ctx.arc(x, y, 7, -1.1, Math.PI + 1.1); ctx.closePath(); blob(ctx, '#ffffff');
      ell(ctx, x, y, 4.5, 4.5, '#d9614c', 1); ctx.fillStyle = '#d9614c'; ctx.fillRect(x - 1.6, y - 26, 3.2, 24);
    },
    arrow(ctx, x1, y1, x2, y2) {
      const a = Math.atan2(y2 - y1, x2 - x1), L = 8;
      line(ctx, 3.2, '#2e7d72'); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4); ctx.stroke();
      ctx.fillStyle = '#2e7d72'; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - L * Math.cos(a - 0.5), y2 - L * Math.sin(a - 0.5)); ctx.lineTo(x2 - L * Math.cos(a + 0.5), y2 - L * Math.sin(a + 0.5)); ctx.closePath(); ctx.fill();
    },
    bolt(ctx, x, y, s) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      poly(ctx, [[2, -16], [-7, 1], [0, 1], [-3, 15], [8, -3], [1, -3], [5, -16]], '#f4c84e', 1.4 / s);
      ctx.restore();
    },
    munch(ctx, x, y) { line(ctx, 2, '#2e7d72'); [0, 7, 14].forEach(d => { ctx.beginPath(); ctx.arc(x + d, y, 4, -0.8, 0.8); ctx.stroke(); }); },
    log(ctx, x, y, s) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.beginPath(); ctx.moveTo(-40, -14); ctx.lineTo(34, -14); ctx.lineTo(34, 0); ctx.lineTo(-40, 0); ctx.closePath(); blob(ctx, '#8b6a47', 1.4 / s);
      ell(ctx, 34, -7, 5, 7, '#c9a679', 1.4 / s); ell(ctx, 34, -7, 2, 3, '#a88457', 1 / s);
      line(ctx, 1 / s, '#6a4f33'); [[-30, -9, -12], [-4, -5, 16]].forEach(([a, yy, b]) => { ctx.beginPath(); ctx.moveTo(a, yy); ctx.lineTo(b, yy); ctx.stroke(); });
      ctx.restore();
    },
    dots(ctx, x, y) { ctx.fillStyle = '#7cc47a'; [[-40, 2], [-22, 10], [-4, 4], [14, 12], [34, 6], [52, 14], [-56, 12]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.6, 0, 7); ctx.fill(); }); },
    speed(ctx, x, y) { line(ctx, 2, 'rgba(31,42,36,0.45)'); [0, 9, 18].forEach(d => { ctx.beginPath(); ctx.moveTo(x - 14 + d / 2, y + d - 9); ctx.lineTo(x + 10, y + d - 9); ctx.stroke(); }); },
    eyes(ctx, x, y) { ell(ctx, x - 7, y, 4.5, 3, '#f2d14e', 1); ell(ctx, x + 7, y, 4.5, 3, '#f2d14e', 1); ctx.fillStyle = INK; ctx.fillRect(x - 7.6, y - 2.6, 1.4, 5.2); ctx.fillRect(x + 6.4, y - 2.6, 1.4, 5.2); },
    fire(ctx, x, y, s) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      const flame = (dx, h, w, col) => { ctx.beginPath(); ctx.moveTo(dx - w, 0); ctx.quadraticCurveTo(dx - w * 1.1, -h * 0.55, dx, -h); ctx.quadraticCurveTo(dx + w * 1.1, -h * 0.55, dx + w, 0); ctx.closePath(); blob(ctx, col, 1.4 / s); };
      flame(-14, 30, 10, '#e8743b'); flame(12, 36, 11, '#e8743b'); flame(0, 50, 14, '#ef8f3c'); flame(0, 28, 8, '#f6c94b'); flame(-14, 16, 5, '#f6c94b'); flame(12, 18, 5, '#f6c94b');
      ctx.restore();
    },
    smoke(ctx, x, y) { [[0, 18, 14], [16, 4, 12], [34, -6, 10], [52, -12, 8]].forEach(([dx, dy, r]) => ell(ctx, x + dx, y + dy, r, r * 0.8, 'rgba(160,164,166,0.85)', 1)); },
    fence(ctx, x, y) {
      [0, 22, 44].forEach(d => { ctx.beginPath(); ctx.rect(x + d - 3, y - 18, 6, 18); blob(ctx, '#a07a54', 1.2); });
      line(ctx, 1.4, '#6a4f33'); ctx.beginPath(); ctx.moveTo(x - 3, y - 12); ctx.lineTo(x + 47, y - 12); ctx.stroke();
    },
    factory(ctx, x, y) {
      poly(ctx, [[x - 30, y + 26], [x - 30, y - 6], [x - 14, y + 4], [x - 14, y - 6], [x + 2, y + 4], [x + 2, y - 6], [x + 30, y - 6], [x + 30, y + 26]], '#b9b4ab');
      ctx.beginPath(); ctx.rect(x + 14, y - 44, 9, 38); blob(ctx, '#9f988d');
      [[x - 22, y + 10], [x - 6, y + 10], [x + 10, y + 10]].forEach(([wx, wy]) => { ctx.beginPath(); ctx.rect(wx, wy, 8, 7); blob(ctx, '#e8e1cf', 1); });
    },
    trash(ctx, x, y, s) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      poly(ctx, [[-14, 0], [-14, -14], [-10, -18], [-10, -24], [-6, -24], [-6, -18], [-2, -14], [-2, 0]], 'rgba(170,215,226,0.9)', 1.4 / s);
      ctx.beginPath(); ctx.rect(4, -12, 12, 12); blob(ctx, '#d9614c', 1.4 / s);
      ctx.restore();
    },
    oil(ctx, x, y) { ctx.beginPath(); ctx.ellipse(x, y, 24, 6, 0.05, 0, 7); ctx.fillStyle = 'rgba(40,40,46,0.75)'; ctx.fill(); line(ctx, 1.2, 'rgba(180,120,220,0.6)'); ctx.beginPath(); ctx.ellipse(x - 4, y - 1, 12, 2.4, 0, 0, 7); ctx.stroke(); },
    sapling(ctx, x, y) {
      ctx.beginPath(); ctx.moveTo(x - 18, y); ctx.quadraticCurveTo(x, y - 12, x + 18, y); ctx.closePath(); blob(ctx, '#8a6a4a');
      line(ctx, 3, '#6a4f33'); ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, y - 34); ctx.stroke();
      ell(ctx, x - 9, y - 30, 9, 5, '#7cc47a'); ell(ctx, x + 9, y - 36, 9, 5, '#7cc47a'); ell(ctx, x, y - 44, 7, 9, '#8fd08a');
    },
    heart(ctx, x, y) {
      ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.bezierCurveTo(x - 22, y - 4, x - 10, y - 20, x, y - 8); ctx.bezierCurveTo(x + 10, y - 20, x + 22, y - 4, x, y + 10); blob(ctx, '#e07a6a');
    },
    spurge(ctx, x, y) {
      line(ctx, 2, '#6f8f3a');
      [-10, -4, 2, 8, 13].forEach((dx, i) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + dx * 0.4, y - 20, x + dx, y - 30 - (i % 2) * 6); ctx.stroke(); });
      [-10, -4, 2, 8, 13].forEach((dx, i) => ell(ctx, x + dx, y - 31 - (i % 2) * 6, 5, 4, '#cfd64a', 1));
    },
    stump(ctx, x, y) {
      ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.lineTo(x - 9, y - 16); ctx.lineTo(x + 9, y - 16); ctx.lineTo(x + 12, y); ctx.closePath(); blob(ctx, '#8b6a47');
      ell(ctx, x, y - 16, 9, 3.4, '#d6b588', 1.2);
    },
    road(ctx, x, y) {
      ctx.fillStyle = '#9a9a96'; ctx.fillRect(0, y - 4, 240, 160 - y + 4);
      line(ctx, 2, '#f1e7c3'); ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(0, y + 3); ctx.lineTo(240, y + 3); ctx.stroke(); ctx.setLineDash([]);
    }
  };

  /* Draw a picture fitted (centred, kept in proportion) into the rectangle (x, y, w, h) of ctx. */
  function draw(ctx, pic, x, y, w, h) {
    if (!pic) return;
    const k = Math.min(w / 240, h / 160), ox = x + (w - 240 * k) / 2, oy = y + (h - 160 * k) / 2;
    ctx.save();
    ctx.beginPath(); ctx.rect(ox, oy, 240 * k, 160 * k); ctx.clip();
    ctx.translate(ox, oy); ctx.scale(k, k);
    (BG[pic.bg] || BG.plain)(ctx);
    (pic.items || []).forEach(it => {
      const [kind, ...a] = it;
      if (kind === 'sp' || kind === 'person') {
        const [id, sx, sy, hh, facing] = a, b = measure(id);
        if (!b) return;
        const s = hh / b.h;
        drawSpecies(ctx, id, sx - (b.cx || 0) * s * (facing || 1), sy, s, facing);
      } else if (P[kind]) { ctx.save(); P[kind](ctx, ...a); ctx.restore(); }
    });
    ctx.restore();
  }

  root.ST = root.ST || {};
  root.ST.scene = { draw, measure };
})(typeof window !== 'undefined' ? window : globalThis);
