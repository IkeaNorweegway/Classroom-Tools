// Machine "handwriting" for testing the Challenge recogniser: Write It!'s own letter shapes with random size,
// slant, rotation, smooth wobble and position, in box units (see recognize.js).
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function messy(strokes, r, amt) {
  amt = amt == null ? 1 : amt;
  const sc = 1 + (r() - 0.5) * 0.4 * amt, shear = (r() - 0.5) * 0.4 * amt, rot = (r() - 0.5) * 0.14 * amt;
  const dx = 0.08 + r() * 0.12, dy = (r() - 0.5) * 0.12 * amt;
  const ph = [r() * 6, r() * 6, r() * 6, r() * 6], A = 0.03 * amt;
  return strokes.map(s => {
    // densify so the wobble bends lines
    const pts = [];
    for (let i = 0; i < s.length; i++) {
      const p = s[i];
      if (i) { const q = s[i - 1]; for (let t = 0.25; t < 1; t += 0.25) pts.push([q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]); }
      pts.push([p[0], p[1]]);
    }
    return pts.map(([x, y]) => {
      let X = x * sc + (1 - y) * shear, Y = 1 - (1 - y) * sc;
      const c = Math.cos(rot), sn = Math.sin(rot);
      const X2 = (X - 0.3) * c - (Y - 0.75) * sn + 0.3, Y2 = (X - 0.3) * sn + (Y - 0.75) * c + 0.75;
      return { x: X2 + dx + A * Math.sin(Y2 * 9 + ph[0]) + A * 0.6 * Math.sin(X2 * 13 + ph[1]), y: Y2 + dy + A * Math.sin(X2 * 8 + ph[2]) + A * 0.5 * Math.sin(Y2 * 11 + ph[3]) };
    });
  });
}
function writeWord(word, GLYPHS, r, amt) { return word.replace(/\s+/g, '').split('').map(ch => messy(GLYPHS[ch].strokes, r, amt)); }
module.exports = { rng, messy, writeWord };
