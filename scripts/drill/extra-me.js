<script>
window.EXTRA = ok => {
  const M = MODEL, P = Q.parse, q = Q.q;
  ok(M.checkArea({ shape: 'tri', b: 6, h: 4, v: 12 }, { v: P('24') }).cue.indexOf('½') >= 0, 'area: no ½ named');
  ok(M.checkArea({ shape: 'circle', r: 5, useD: true, pi: 1, v: 25 }, { v: q(100) }).cue.indexOf('radius') >= 0, 'area: d used for r named');
  ok(M.checkArea({ shape: 'circle', r: 5, pi: 1, v: 25 }, { v: q(10) }).cue.indexOf('circumference') >= 0, 'area: circumference named');
  ok(M.leavePi({ shape: 'circle', r: 5, pi: 1, v: 25 }, P('78.5'), M.errsArea) && !M.checkArea({ shape: 'circle', r: 5, pi: 1, v: 25 }, { v: P('78.5') }).ok, 'area: 25π typed as 78.5 is told to leave π in');
  let badA1 = 0, a1 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genArea(0, 1); a1.add(JSON.stringify(it));
    if (it.form) badA1++;
    if (it.shape === 'rect') { if (it.l < 3 || it.l > 10 || it.w < 2 || it.w > 9 || it.v !== it.l * it.w) badA1++; }
    else if (it.shape === 'tri') { if (it.b < 2 || it.b > 10 || it.b % 2 || it.h < 2 || it.h > 9 || it.v !== it.b * it.h / 2) badA1++; }
    else if (it.shape === 'circle') { if (it.r < 2 || it.r > 10 || it.useD !== false || it.pi !== 1 || it.v !== it.r * it.r) badA1++; }
    else badA1++;
    if (!M.checkArea(it, it.form === 'semi' ? { n: q(it.n), p: q(it.p) } : { v: q(it.v) }).ok) badA1++;
  }
  ok(badA1 === 0 && a1.size >= 25, 'area L1: rect, tri (even b), circle r 2..10, 25+ different (' + a1.size + ')');
  let badA2 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genArea(0, 2);
    if (it.form) badA2++;
    if (it.shape === 'rect') { if (it.l < 3 || it.l > 12 || it.w < 2 || it.w > 12 || it.v !== it.l * it.w) badA2++; }
    else if (it.shape === 'tri') { if (it.b < 3 || it.b > 12 || it.h < 2 || it.h > 12 || (it.b * it.h) % 2 || it.v !== it.b * it.h / 2) badA2++; }
    else if (it.shape === 'para') { if (it.b < 4 || it.b > 12 || it.h < 2 || it.h > 10 || it.s < it.h + 1 || it.s > it.h + 4 || it.v !== it.b * it.h) badA2++; }
    else if (it.shape === 'circle') { if (it.r < 2 || it.r > 12 || it.pi !== 1 || it.v !== it.r * it.r || typeof it.useD !== 'boolean') badA2++; }
    else badA2++;
    if (!M.checkArea(it, { v: q(it.v) }).ok) badA2++;
  }
  ok(badA2 === 0 && !M.genArea().form, 'area L2: rect, tri (b × h even), para, circle r 2..12 with π');
  const AF = ['semi', 'ring', 'turn', 'ell'], ac = {}, asub = {};
  for (let i = 0; i < 800; i++) { const it = M.genArea(0, 3); ac[it.form] = (ac[it.form] || 0) + 1; if (it.sh) asub[it.sh] = (asub[it.sh] || 0) + 1; }
  const badAF = AF.filter(f => !(ac[f] >= 100 && ac[f] <= 400));
  ok(badAF.length === 0 && asub.c > 0 && asub.t > 0 && asub.p > 0, 'area L3: each form half to double its even share of 800 ' + JSON.stringify(ac) + ' ' + JSON.stringify(asub));
  let badA3 = 0, a3msg = '';
  for (let i = 0; i < 400; i++) {
    const it = M.genArea(0, 3); let bad = false; const fail = m => { bad = true; if (!a3msg) a3msg = m + ' ' + JSON.stringify(it); };
    if (!AF.includes(it.form)) fail('form');
    if (it.form === 'semi') { if (![2, 4, 6, 8, 10].includes(it.r) || it.l < 3 || it.l > 10 || it.l === 2 * it.r || it.n !== 2 * it.r * it.l || it.p !== it.r * it.r / 2) fail('semi'); }
    else if (it.form === 'ring') { if (it.R < 3 || it.R > 10 || it.r < 1 || it.r > it.R - 1 || it.pi !== 1 || it.v !== it.R * it.R - it.r * it.r) fail('ring'); }
    else if (it.form === 'ell') { if (it.a < 6 || it.a > 12 || it.b < 6 || it.b > 12 || it.c < 2 || it.c > it.a - 2 || it.e < 2 || it.e > it.b - 2 || it.v !== it.a * it.b - it.c * it.e) fail('ell'); }
    else if (it.sh === 'c') { const k = Math.sqrt(it.A); if (!Number.isInteger(k) || k < 2 || k > 12 || it.v !== 2 * k) fail('turn c'); }
    else if (it.sh === 't') { if (it.g < 3 || it.g > 12 || it.v < 2 || it.v > 12 || it.A !== it.v * it.g / 2 || !Number.isInteger(it.A)) fail('turn t'); }
    else { if (it.g < 3 || it.g > 12 || it.v < 2 || it.v > 12 || it.A !== it.v * it.g || it.s < it.g + 1 || it.s > it.g + 4) fail('turn p'); }
    const ans = it.form === 'semi' ? { n: q(it.n), p: q(it.p) } : { v: q(it.v) };
    if (!M.checkArea(it, ans).ok) fail('right answer');
    if (bad) badA3++;
  }
  ok(badA3 === 0, 'area L3: forms, ranges and the right answer by arithmetic ' + a3msg);
  const aSemi = { form: 'semi', l: 6, r: 4, n: 48, p: 8 };
  ok(M.checkArea(aSemi, { n: q(48), p: q(16) }).cue === 'Half a circle: half of π r²', 'area semi: half of πr² named');
  ok(M.checkArea(aSemi, { n: q(48), p: q(32) }).cue === 'Use r, half the short side', 'area semi: 2r used as r named');
  ok(M.checkArea(aSemi, { n: q(48), p: q(4) }).cue === 'Half of π × r × r', 'area semi: other half circle named');
  ok(M.checkArea(aSemi, { n: q(40), p: q(8) }).cue === 'Rectangle: l × w', 'area semi: rectangle part wrong named');
  ok(M.checkArea(aSemi, { n: q(40), p: q(4) }).cue === 'Rectangle + half circle', 'area semi: else cue');
  const aRing = { form: 'ring', R: 5, r: 3, pi: 1, v: 16 };
  ok(M.checkArea(aRing, { v: q(64) }).cue === 'Use radii: halve both', 'area ring: diameters used as radii named');
  ok(M.checkArea(aRing, { v: q(4) }).cue === 'Square each radius first', 'area ring: (R − r)² named');
  ok(M.checkArea(aRing, { v: q(34) }).cue === 'Take away the hole', 'area ring: radii added named');
  ok(M.checkArea(aRing, { v: q(25) }).cue === 'Take away the hole', 'area ring: big circle only named');
  ok(M.checkArea(aRing, { v: q(7) }).cue === 'Big circle − small circle', 'area ring: else cue');
  const aTc = { form: 'turn', sh: 'c', A: 49, v: 14 };
  ok(M.checkArea(aTc, { v: q(7) }).cue === 'That’s r. d = 2 × r', 'area turn c: r given for d named');
  ok(M.checkArea(aTc, { v: q(49, 2) }).cue === 'r × r = 49', 'area turn c: half the area named');
  ok(M.checkArea(aTc, { v: q(49) }).cue === 'r × r = 49', 'area turn c: the area named');
  ok(M.checkArea(aTc, { v: q(3) }).cue === 'r × r = 49', 'area turn c: else cue');
  const aTt = { form: 'turn', sh: 't', A: 20, g: 8, v: 5 };
  ok(M.checkArea(aTt, { v: q(5, 2) }).cue === 'Triangle: undo the ½ first', 'area turn t: A ÷ g named');
  ok(M.checkArea(aTt, { v: q(3) }).cue === '½ × b × h = 20', 'area turn t: else cue');
  const aTp = { form: 'turn', sh: 'p', A: 60, g: 6, s: 10, v: 10 };
  ok(M.checkArea(aTp, { v: q(6) }).cue === 'Use the height, not the slant', 'area turn p: slant used named');
  ok(M.checkArea(aTp, { v: q(20) }).cue === 'Parallelogram: no ½', 'area turn p: half the area named');
  ok(M.checkArea(aTp, { v: q(3) }).cue === 'b × 6 = 60', 'area turn p: else cue');
  const aEll = { form: 'ell', a: 12, b: 10, c: 5, e: 6, v: 90 };
  ok(M.checkArea(aEll, { v: q(92) }).cue === 'Find the missing sides first', 'area ell: shown sides used as cut named');
  ok(M.checkArea(aEll, { v: q(120) }).cue === 'Take away the corner', 'area ell: corner not taken named');
  ok(M.checkArea(aEll, { v: q(150) }).cue === 'Take away the corner', 'area ell: corner added named');
  ok(M.checkArea(aEll, { v: q(7) }).cue === 'Big rectangle − corner', 'area ell: else cue');
  SHOWN.run(ok, 'area', 300, it => ({
    prompt: false,
    yes: it.sh === 'c' ? [{ r: Math.round(Math.sqrt(it.A)) }] : it.sh === 't' ? [{ h: it.v }] : it.sh === 'p' ? [{ b: it.v }] : [{}]
  }));
  const cyl = { shape: 'cyl', r: 3, h: 10, pi: 1, v: 2 * 9 + 2 * 30 };
  ok(M.checkSA(cyl, { v: q(69) }).cue.indexOf('Two circles') >= 0, 'surface area: one circle named');
  ok(M.checkSA(cyl, { v: q(M.VOL2(cyl)) }).code === 'vol', 'surface area: volume given named');
  const box = { shape: 'box', l: 5, w: 3, h: 2, v: 62 };
  ok(M.checkSA(box, { v: q(31) }).cue.indexOf('twin') >= 0, 'surface area: half the faces named');
  let badS1 = 0, s1 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genSA(0, 1); s1.add(JSON.stringify(it));
    if (it.form || (it.shape !== 'box' && it.shape !== 'cyl')) badS1++;
    if (it.shape === 'box') { if (it.l < 2 || it.l > 5 || it.w < 2 || it.w > 5 || it.h < 2 || it.h > 5 || it.v !== 2 * (it.l * it.w + it.l * it.h + it.w * it.h)) badS1++; }
    else { if (it.r < 2 || it.r > 5 || it.h < 2 || it.h > 6 || it.useD !== false || it.pi !== 1 || it.v !== 2 * it.r * it.r + 2 * it.r * it.h) badS1++; }
    if (!M.checkSA(it, { v: q(it.v) }).ok) badS1++;
  }
  ok(badS1 === 0 && s1.size >= 25, 'surface area L1: box and cylinder only, ranges, 25+ different (' + s1.size + ')');
  let badS2 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genSA(0, 2);
    if (it.form) badS2++;
    if (it.shape === 'box') { if (it.l < 3 || it.l > 10 || it.w < 2 || it.w > 6 || it.h < 2 || it.h > 6 || it.v !== 2 * (it.l * it.w + it.l * it.h + it.w * it.h)) badS2++; }
    else if (it.shape === 'cyl') { if (![2, 3, 4, 5, 6, 10].includes(it.r) || it.h < 2 || it.h > 10 || it.pi !== 1 || it.v !== 2 * it.r * it.r + 2 * it.r * it.h || typeof it.useD !== 'boolean') badS2++; }
    else { const okT = [[3, 4, 5], [6, 8, 10], [5, 12, 13]].some(t => t[0] === it.a && t[1] === it.b && t[2] === it.c); if (!okT) badS2++; if (it.a === 3 ? (it.L < 2 || it.L > 10) : ![2, 3, 4, 5, 10].includes(it.L)) badS2++; if (it.v !== it.a * it.b + (it.a + it.b + it.c) * it.L) badS2++; }
    if (!M.checkSA(it, { v: q(it.v) }).ok) badS2++;
  }
  ok(badS2 === 0 && !M.genSA().form, 'surface area L2: box, cylinder (r from the list), triangular prism');
  const SF = ['open', 'find', 'leg', 'net'], sc = {}, ssd = {};
  for (let i = 0; i < 800; i++) { const it = M.genSA(0, 3); sc[it.form] = (sc[it.form] || 0) + 1; if (it.sd) ssd[it.sd] = (ssd[it.sd] || 0) + 1; }
  const badSF = SF.filter(f => !(sc[f] >= 100 && sc[f] <= 400));
  ok(badSF.length === 0 && ssd.cyl > 0 && ssd.box > 0, 'surface area L3: each form half to double its even share of 800 ' + JSON.stringify(sc) + ' ' + JSON.stringify(ssd));
  let badS3 = 0, s3msg = '';
  for (let i = 0; i < 400; i++) {
    const it = M.genSA(0, 3); let bad = false; const fail = m => { bad = true; if (!s3msg) s3msg = m + ' ' + JSON.stringify(it); };
    if (!SF.includes(it.form)) fail('form');
    if (it.form === 'open' || it.form === 'find') {
      if (!['cyl', 'box'].includes(it.sd)) fail('sd');
      if (it.sd === 'cyl') { if (![2, 3, 4, 5, 6, 10].includes(it.r) || it.h < 2 || it.h > 10) fail('cyl range'); if (it.form === 'open') { if (it.pi !== 1 || it.v !== it.r * it.r + 2 * it.r * it.h) fail('open cyl v'); } else { if (it.S !== 2 * it.r * it.r + 2 * it.r * it.h || it.v !== it.h || it.pi) fail('find cyl'); } }
      else if (it.form === 'open') { if (it.l < 3 || it.l > 8 || it.w < 2 || it.w > 6 || it.h < 2 || it.h > 6 || it.v !== it.l * it.w + 2 * it.l * it.h + 2 * it.w * it.h) fail('open box'); }
      else { if (it.w < 2 || it.w > 6 || it.h < 2 || it.h > 8 || it.S !== 2 * (it.l * it.w + it.l * it.h + it.w * it.h) || it.v !== it.h || it.pi) fail('find box'); }
    } else if (it.form === 'leg') {
      const okT = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]].some(t => (t[0] === it.a && t[1] === it.b && t[2] === it.c) || (t[0] === it.b && t[1] === it.a && t[2] === it.c));
      if (!okT) fail('leg triple'); if (it.c * it.c !== it.a * it.a + it.b * it.b) fail('leg right'); if (it.v !== it.a * it.b + (it.a + it.b + it.c) * it.L) fail('leg v');
    } else { if (![2, 3, 4, 5, 6, 10].includes(it.r) || it.h < 2 || it.h > 10 || it.C !== 2 * it.r || it.pi !== 1 || it.v !== 2 * it.r * it.r + 2 * it.r * it.h) fail('net'); }
    if (!M.checkSA(it, { v: q(it.v) }).ok) fail('right answer');
    if (bad) badS3++;
  }
  ok(badS3 === 0, 'surface area L3: forms, ranges and the right answer by arithmetic ' + s3msg);
  const sOpenC = { form: 'open', sd: 'cyl', r: 4, h: 5, pi: 1, v: 16 + 40 };
  ok(M.checkSA(sOpenC, { v: q(72) }).cue === 'No lid: one circle', 'SA open cyl: both circles named');
  ok(M.checkSA(sOpenC, { v: q(40) }).cue === 'Add the bottom circle', 'SA open cyl: curved side only named');
  ok(M.checkSA(sOpenC, { v: q(144) }).cue === 'Use r, not d', 'SA open cyl: d used as r named');
  ok(M.checkSA(sOpenC, { v: q(104) }).cue === 'Use r, not d', 'SA open cyl: half of d named');
  ok(M.checkSA(sOpenC, { v: q(80) }).cue === 'That’s volume. Add the faces', 'SA open cyl: volume named');
  const sOpenB = { form: 'open', sd: 'box', l: 5, w: 3, h: 4, v: 15 + 40 + 24 };
  ok(M.checkSA(sOpenB, { v: q(94) }).cue === 'No lid: one l × w face', 'SA open box: six faces named');
  ok(M.checkSA(sOpenB, { v: q(64) }).cue === 'Add the bottom', 'SA open box: sides only named');
  ok(M.checkSA(sOpenB, { v: q(60) }).cue === 'That’s volume. Add the faces', 'SA open box: volume named');
  ok(M.checkSA(sOpenB, { v: q(7) }).cue === 'Five faces: no top', 'SA open box: else cue');
  const sFindC = { form: 'find', sd: 'cyl', r: 4, h: 10, S: 112, v: 10 };
  ok(M.checkSA(sFindC, { v: q(14) }).cue === 'Take away both circles first', 'SA find cyl: circles not taken named');
  ok(M.checkSA(sFindC, { v: q(12) }).cue === 'Two circles: top and bottom', 'SA find cyl: one circle taken named');
  ok(M.checkSA(sFindC, { v: q(7) }).cue === 'That’s for volume', 'SA find cyl: volume formula named');
  ok(M.checkSA(sFindC, { v: q(3) }).cue === 'Circles first, then the side', 'SA find cyl: else cue');
  const sFindB = { form: 'find', sd: 'box', l: 6, w: 3, h: 4, S: 108, v: 4 };
  ok(M.checkSA(sFindB, { v: q(6) }).cue === 'That’s for volume', 'SA find box: volume formula named');
  ok(M.checkSA(sFindB, { v: q(5) }).cue === 'Top and bottom: take both', 'SA find box: one face taken named');
  ok(M.checkSA(sFindB, { v: q(7) }).cue === 'Take away top and bottom', 'SA find box: else cue');
  const sLeg = { form: 'leg', a: 6, b: 8, c: 10, L: 5, v: 48 + 120 };
  ok(M.checkSA(sLeg, { v: q(190) }).cue === 'c is not a leg: find b', 'SA leg: c used as a leg named');
  ok(M.checkSA(sLeg, { v: q(60 + 120) }).cue === 'c is not a leg: find b', 'SA leg: c used in the sum named');
  ok(M.checkSA(sLeg, { v: q(24 + 120) }).cue === 'Two triangles: front and back', 'SA leg: one triangle named');
  ok(M.checkSA(sLeg, { v: q(96 + 120) }).cue === 'Triangle: ½ × a × b each', 'SA leg: two rectangles as triangles named');
  ok(M.checkSA(sLeg, { v: q(128) }).cue === 'Three rectangles', 'SA leg: one rectangle missing named');
  ok(M.checkSA(sLeg, { v: q(120) }).cue === 'That’s volume. Add the faces', 'SA leg: volume named');
  ok(M.checkSA(sLeg, { v: q(7) }).cue === 'Find the leg, then five faces', 'SA leg: else cue');
  const sNet = { form: 'net', C: 10, r: 5, h: 6, pi: 1, v: 50 + 60 };
  ok(M.checkSA(sNet, { v: q(60) }).cue === 'Add the two circles', 'SA net: rectangle only named');
  ok(M.checkSA(sNet, { v: q(85) }).cue === 'Two circles: top and bottom', 'SA net: one circle named');
  ok(M.checkSA(sNet, { v: q(260) }).cue === 'C is the way around: halve it', 'SA net: C squared named');
  ok(M.checkSA(sNet, { v: q(7) }).cue === 'C = 2 × π × r: find r', 'SA net: else cue');
  SHOWN.run(ok, 'sa', 300, it => ({ prompt: false, yes: it.form === 'find' ? [{ h: it.v }] : [{}] }));
  const bv = { shape: 'box', l: 5, w: 3, h: 2, v: 30 };
  ok(M.checkVol(bv, { v: q(62) }).code === 'sa', 'volume: surface area given named');
  const vBox = { shape: 'box', l: 5, w: 3, h: 2, v: 30 };
  ok(M.checkVol(vBox, { v: q(10) }).cue === 'Multiply, don’t add', 'volume box: added named');
  ok(M.checkVol(vBox, { v: q(17) }).cue === 'Base area × height', 'volume box: base + h named');
  const vCyl = { shape: 'cyl', r: 3, h: 10, pi: 1, v: 90 };
  ok(M.checkVol(vCyl, { v: q(360) }).cue === 'Use r, not d', 'volume cyl: d used as r named');
  ok(M.checkVol(vCyl, { v: q(60) }).cue === 'Base is a circle: πr²', 'volume cyl: circumference named');
  ok(M.checkVol(vCyl, { v: q(30) }).cue === 'Square the radius', 'volume cyl: radius not squared named');
  ok(M.checkVol(vCyl, { v: q(78) }).code === 'sa', 'volume cyl: surface area given named');
  const vTri = { shape: 'tri', a: 3, b: 4, c: 5, L: 10, v: 60 };
  ok(M.checkVol(vTri, { v: q(120) }).cue === 'Triangle base: ½ × a × b', 'volume tri: no ½ named');
  let badV1 = 0, v1 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genVol(0, 1); v1.add(JSON.stringify(it));
    if (it.form || (it.shape !== 'box' && it.shape !== 'cyl')) badV1++;
    if (it.shape === 'box') { if (it.l < 2 || it.l > 6 || it.w < 2 || it.w > 6 || it.h < 2 || it.h > 6 || it.v !== it.l * it.w * it.h) badV1++; }
    else { if (![2, 3, 4, 5, 10].includes(it.r) || it.h < 2 || it.h > 6 || it.useD !== false || it.pi !== 1 || it.v !== it.r * it.r * it.h) badV1++; }
    if (!M.checkVol(it, { v: q(it.v) }).ok) badV1++;
  }
  ok(badV1 === 0 && v1.size >= 25, 'volume L1: box 2..6, cylinder r 2..5 or 10, 25+ different (' + v1.size + ')');
  let badV2 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genVol(0, 2);
    if (it.form) badV2++;
    if (it.shape === 'box') { if (it.l < 2 || it.l > 10 || it.w < 2 || it.w > 6 || it.h < 2 || it.h > 6 || it.v !== it.l * it.w * it.h) badV2++; }
    else if (it.shape === 'cyl') { if (![2, 3, 4, 5, 6, 10].includes(it.r) || it.h < 2 || it.h > 10 || it.pi !== 1 || it.v !== it.r * it.r * it.h || typeof it.useD !== 'boolean') badV2++; }
    else { const okT = [[3, 4, 5], [6, 8, 10], [5, 12, 13]].some(t => t[0] === it.a && t[1] === it.b && t[2] === it.c); if (!okT) badV2++; if (it.a === 3 ? (it.L < 2 || it.L > 10) : ![2, 3, 4, 5, 10].includes(it.L)) badV2++; if (it.v !== it.a * it.b / 2 * it.L) badV2++; }
    if (!M.checkVol(it, { v: q(it.v) }).ok) badV2++;
  }
  ok(badV2 === 0 && !M.genVol().form, 'volume L2: box, cylinder, triangular prism');
  const VF = ['find', 'pipe', 'leg', 'part'], vc = {}, vsd = {};
  for (let i = 0; i < 800; i++) { const it = M.genVol(0, 3); vc[it.form] = (vc[it.form] || 0) + 1; if (it.sd) vsd[it.sd] = (vsd[it.sd] || 0) + 1; }
  const badVF = VF.filter(f => !(vc[f] >= 100 && vc[f] <= 400));
  ok(badVF.length === 0 && vsd.cylh > 0 && vsd.cylr > 0 && vsd.box > 0, 'volume L3: each form half to double its even share of 800 ' + JSON.stringify(vc) + ' ' + JSON.stringify(vsd));
  let badV3 = 0, v3msg = '';
  for (let i = 0; i < 400; i++) {
    const it = M.genVol(0, 3); let bad = false; const fail = m => { bad = true; if (!v3msg) v3msg = m + ' ' + JSON.stringify(it); };
    if (!VF.includes(it.form)) fail('form');
    if (it.form === 'find') {
      if (!['cylh', 'cylr', 'box'].includes(it.sd)) fail('sd');
      if (it.sd === 'cylh') { if (![2, 3, 4, 5, 6, 10].includes(it.r) || it.h < 2 || it.h > 10 || it.S !== it.r * it.r * it.h || it.v !== it.h || it.pi) fail('cylh'); }
      else if (it.sd === 'cylr') { if (it.r < 2 || it.r > 10 || it.h < 2 || it.h > 6 || it.S !== it.r * it.r * it.h || it.v !== it.r || it.pi) fail('cylr'); }
      else { if (it.l < 2 || it.l > 10 || it.w < 2 || it.w > 6 || it.h < 2 || it.h > 10 || it.S !== it.l * it.w * it.h || it.v !== it.h || it.pi) fail('box'); }
    } else if (it.form === 'pipe') { if (it.R < 2 || it.R > 6 || it.r < 1 || it.r > it.R - 1 || it.h < 2 || it.h > 10 || it.pi !== 1 || it.v !== (it.R * it.R - it.r * it.r) * it.h) fail('pipe'); }
    else if (it.form === 'leg') {
      const okT = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]].some(t => (t[0] === it.a && t[1] === it.b && t[2] === it.c) || (t[0] === it.b && t[1] === it.a && t[2] === it.c));
      if (!okT || it.c * it.c !== it.a * it.a + it.b * it.b || it.v !== it.a * it.b * it.L / 2) fail('leg');
    } else {
      if (![[1, 2], [1, 4], [3, 4], [1, 3], [2, 3], [2, 5], [3, 5]].some(f => f[0] === it.t && f[1] === it.b)) fail('fraction');
      if (it.H % it.b || it.H < 4 || it.H > 12) fail('H');
      if (it.sd === 'box') { if (it.l < 2 || it.l > 6 || it.w < 2 || it.w > 6 || it.pi || it.v !== it.t * it.l * it.w * it.H / it.b) fail('part box'); }
      else { if (it.r < 2 || it.r > 5 || it.pi !== 1 || it.v !== it.t * it.r * it.r * it.H / it.b) fail('part cyl'); }
    }
    if (!M.checkVol(it, { v: q(it.v) }).ok) fail('right answer');
    if (bad) badV3++;
  }
  ok(badV3 === 0, 'volume L3: forms, ranges and the right answer by arithmetic ' + v3msg);
  const vFindH = { form: 'find', sd: 'cylh', r: 4, h: 8, S: 128, v: 8 };
  ok(M.checkVol(vFindH, { v: q(2) }).cue === 'Use r, not d', 'volume find cylh: d used as r named');
  ok(M.checkVol(vFindH, { v: q(16) }).cue === 'Base is r × r', 'volume find cylh: diameter as base named');
  ok(M.checkVol(vFindH, { v: q(3) }).cue === 'V ÷ base area', 'volume find cylh: else cue');
  const vFindR = { form: 'find', sd: 'cylr', r: 6, h: 5, S: 180, v: 6 };
  ok(M.checkVol(vFindR, { v: q(36) }).cue === 'That’s r × r', 'volume find cylr: r² given named');
  ok(M.checkVol(vFindR, { v: q(18) }).cue === 'Square root, not half', 'volume find cylr: half of r² named');
  ok(M.checkVol(vFindR, { v: q(7) }).cue === 'r × r = V ÷ h', 'volume find cylr: else cue');
  const vFindB = { form: 'find', sd: 'box', l: 6, w: 3, h: 4, S: 72, v: 4 };
  ok(M.checkVol(vFindB, { v: q(8) }).cue === 'Base is l × w', 'volume find box: l + w named');
  ok(M.checkVol(vFindB, { v: q(54) }).cue === 'Divide by the base', 'volume find box: base not divided named');
  ok(M.checkVol(vFindB, { v: q(7) }).cue === 'V ÷ base area', 'volume find box: else cue');
  const vPipe = { form: 'pipe', R: 5, r: 3, h: 4, pi: 1, v: 64 };
  ok(M.checkVol(vPipe, { v: q(256) }).cue === 'Use radii: halve both', 'volume pipe: diameters used named');
  ok(M.checkVol(vPipe, { v: q(16) }).cue === 'Square each radius first', 'volume pipe: (R − r)² named');
  ok(M.checkVol(vPipe, { v: q(100) }).cue === 'Take away the hole', 'volume pipe: outer only named');
  ok(M.checkVol(vPipe, { v: q(136) }).cue === 'Take away the hole', 'volume pipe: radii added named');
  ok(M.checkVol(vPipe, { v: q(7) }).cue === 'Big cylinder − hole', 'volume pipe: else cue');
  const vLeg = { form: 'leg', a: 6, b: 8, c: 10, L: 5, v: 120 };
  ok(M.checkVol(vLeg, { v: q(150) }).cue === 'c is not a leg: find b', 'volume leg: c used as a leg named');
  ok(M.checkVol(vLeg, { v: q(240) }).cue === 'Triangle base: ½ × a × b', 'volume leg: no ½ named');
  ok(M.checkVol(vLeg, { v: q(7) }).cue === 'Find the leg first', 'volume leg: else cue');
  const vPart = { form: 'part', sd: 'box', t: 3, b: 4, l: 6, w: 4, H: 8, v: 144 };
  ok(M.checkVol(vPart, { v: q(192) }).cue === 'It is only 3/4 full', 'volume part box: full volume named');
  ok(M.checkVol(vPart, { v: q(48) }).cue === 'Times 3 as well', 'volume part box: divided but not times t named');
  ok(M.checkVol(vPart, { v: q(7) }).cue === 'Volume, then the fraction', 'volume part box: else cue');
  const vPart1 = { form: 'part', sd: 'box', t: 1, b: 4, l: 6, w: 4, H: 8, v: 48 };
  ok(M.checkVol(vPart1, { v: q(144) }).cue === 'That’s the empty part', 'volume part box: empty part named');
  const vPartC = { form: 'part', sd: 'cyl', t: 3, b: 4, r: 3, H: 8, pi: 1, v: 54 };
  ok(M.checkVol(vPartC, { v: q(72) }).cue === 'It is only 3/4 full', 'volume part cyl: full volume named');
  ok(M.checkVol(vPartC, { v: q(18) }).cue === 'Times 3 as well', 'volume part cyl: divided but not times t named');
  const vPartC1 = { form: 'part', sd: 'cyl', t: 1, b: 4, r: 3, H: 8, pi: 1, v: 18 };
  ok(M.checkVol(vPartC1, { v: q(54) }).cue === 'That’s the empty part', 'volume part cyl: empty part named');
  SHOWN.run(ok, 'vol', 300, it => ({ prompt: false, yes: it.form === 'find' ? (it.sd === 'cylr' ? [{ r: it.v }] : [{ h: it.v }]) : [{}] }));
  const tCone = { shape: 'cone', r: 3, h: 4, l: 5, pi: 1, v: 12 };
  ok(M.checkThird(tCone, { v: q(36) }).cue.indexOf('⅓') >= 0, 'cone: no ⅓ named');
  ok(M.checkThird(tCone, { v: q(15) }).cue.indexOf('slant') >= 0, 'cone: slant used named');
  const tPyr = { shape: 'pyr', s: 6, h: 4, l: 5, v: 48 };
  ok(M.checkThird(tPyr, { v: q(144) }).cue.indexOf('⅓') >= 0, 'pyramid: no ⅓ named');
  ok(M.checkThird(tPyr, { v: q(60) }).cue.indexOf('slant') >= 0, 'pyramid: slant used named');
  let badT1 = 0, t1 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genThird(0, 1); t1.add(JSON.stringify(it));
    if (it.form || it.l != null) badT1++;
    if (it.shape === 'cone') { if (it.r < 2 || it.r > 6 || ![3, 6, 9, 12].includes(it.h) || it.pi !== 1 || it.v !== it.r * it.r * it.h / 3) badT1++; }
    else { if (it.s < 2 || it.s > 10 || ![3, 6, 9, 12].includes(it.h) || it.pi || it.v !== it.s * it.s * it.h / 3) badT1++; }
    if (!M.checkThird(it, { v: q(it.v) }).ok) badT1++;
  }
  ok(badT1 === 0 && t1.size >= 20, '⅓ L1: no slant, cone r 2..6, pyramid s 2..10, 20+ different (' + t1.size + ')');
  const TP = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17]];
  let badT2 = 0, t2 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genThird(0, 2); t2.add(JSON.stringify(it));
    if (it.form) badT2++;
    const pair = it.shape === 'cone' ? [it.r, it.h, it.l] : [it.s / 2, it.h, it.l];
    if (!TP.some(t => t[0] === pair[0] && t[1] === pair[1] && t[2] === pair[2])) badT2++;
    if (it.shape === 'cone') { if (it.pi !== 1 || it.v !== it.r * it.r * it.h / 3) badT2++; }
    else if (it.pi || it.v !== it.s * it.s * it.h / 3) badT2++;
    if (!M.checkThird(it, { v: q(it.v) }).ok) badT2++;
  }
  ok(badT2 === 0 && t2.size >= 18, '⅓ L2: the ten pairs, cone with π, pyramid plain, 18+ different (' + t2.size + ')');
  const TF = ['slant', 'find', 'silo', 'share'], tc2 = {}, tsd = {};
  for (let i = 0; i < 800; i++) { const it = M.genThird(0, 3); tc2[it.form] = (tc2[it.form] || 0) + 1; if (it.sd) tsd[it.sd] = (tsd[it.sd] || 0) + 1; }
  const badTF = TF.filter(f => !(tc2[f] >= 100 && tc2[f] <= 400));
  ok(badTF.length === 0 && tsd.cone > 0 && tsd.pyr > 0 && tsd.cyl > 0 && tsd.box > 0 && tsd.rest > 0, '⅓ L3: each form half to double its even share of 800 ' + JSON.stringify(tc2) + ' ' + JSON.stringify(tsd));
  let badT3 = 0, t3msg = '';
  for (let i = 0; i < 400; i++) {
    const it = M.genThird(0, 3); let bad = false; const fail = m => { bad = true; if (!t3msg) t3msg = m + ' ' + JSON.stringify(it); };
    if (!TF.includes(it.form)) fail('form');
    if (it.form === 'slant') {
      if (!TP.some(t => t[0] === it.a && t[1] === it.h && t[2] === it.l)) fail('pair');
      if (it.sd === 'cone') { if (it.pi !== 1 || it.v !== it.a * it.a * it.h / 3) fail('cone'); }
      else if (it.pi || it.v !== 4 * it.a * it.a * it.h / 3) fail('pyr');
    } else if (it.form === 'find') {
      if (it.sd === 'cone') { if (it.r < 2 || it.r > 6 || ![3, 6, 9, 12].includes(it.h) || it.S !== it.r * it.r * it.h / 3 || it.v !== it.h || it.pi) fail('find cone'); }
      else if (it.s < 2 || it.s > 10 || ![3, 6, 9, 12].includes(it.h) || it.S !== it.s * it.s * it.h / 3 || it.v !== it.h || it.pi) fail('find pyr');
    } else if (it.form === 'silo') {
      if (![3, 6, 9].includes(it.k) || it.H < 2 || it.H > 10) fail('silo k H');
      if (it.sd === 'cyl') { if (![2, 3, 4, 5, 6, 10].includes(it.r) || it.pi !== 1 || it.v !== it.r * it.r * it.H + it.r * it.r * it.k / 3) fail('silo cyl'); }
      else if (![2, 3, 4, 5, 6, 10].includes(it.s) || it.pi || it.v !== it.s * it.s * it.H + it.s * it.s * it.k / 3) fail('silo box');
    } else {
      if (it.sd === 'cyl') { if (it.S < 2 || it.S > 40 || it.pi !== 1 || it.v !== 3 * it.S) fail('share cyl'); }
      else { if (it.S < 6 || it.S > 120 || it.S % 3 || it.pi !== 1 || it.v !== (it.sd === 'cone' ? it.S / 3 : 2 * it.S / 3)) fail('share'); }
    }
    if (!M.checkThird(it, { v: q(it.v) }).ok) fail('right answer');
    if (bad) badT3++;
  }
  ok(badT3 === 0, '⅓ L3: forms, ranges and the right answer by arithmetic ' + t3msg);
  const sCone = { form: 'slant', sd: 'cone', a: 6, h: 8, l: 10, pi: 1, v: 96 };
  ok(M.checkThird(sCone, { v: q(120) }).cue === 'Volume uses h, not the slant', '⅓ slant cone: slant used named');
  ok(M.checkThird(sCone, { v: q(288) }).cue === '⅓ of the cylinder', '⅓ slant cone: no ⅓ named');
  ok(M.checkThird(sCone, { v: q(384) }).cue === 'Use r, not d', '⅓ slant cone: diameter used named');
  ok(M.checkThird(sCone, { v: q(7) }).cue === 'Find h first, then ⅓', '⅓ slant cone: else cue');
  const sPyr = { form: 'slant', sd: 'pyr', a: 6, h: 8, l: 10, v: 384 };
  ok(M.checkThird(sPyr, { v: q(480) }).cue === 'Volume uses h, not the slant', '⅓ slant pyramid: slant used named');
  ok(M.checkThird(sPyr, { v: q(1152) }).cue === '⅓ of the box', '⅓ slant pyramid: no ⅓ named');
  const fCone = { form: 'find', sd: 'cone', r: 5, h: 9, S: 75, v: 9 };
  ok(M.checkThird(fCone, { v: q(3) }).cue === 'Undo the ⅓: × 3 first', '⅓ find cone: divided without × 3 named');
  ok(M.checkThird(fCone, { v: q(7) }).cue === '⅓ × base × h = V', '⅓ find cone: else cue');
  const fPyr = { form: 'find', sd: 'pyr', s: 6, h: 9, S: 108, v: 9 };
  ok(M.checkThird(fPyr, { v: q(3) }).cue === 'Undo the ⅓: × 3 first', '⅓ find pyramid: divided without × 3 named');
  const siloC = { form: 'silo', sd: 'cyl', r: 3, H: 5, k: 6, pi: 1, v: 63 };
  ok(M.checkThird(siloC, { v: q(99) }).cue === 'The top is ⅓', '⅓ silo cyl: cone not divided named');
  ok(M.checkThird(siloC, { v: q(33) }).cue === 'Only the top is ⅓', '⅓ silo cyl: whole divided named');
  ok(M.checkThird(siloC, { v: q(45) }).cue === 'Add the top', '⅓ silo cyl: bottom only named');
  ok(M.checkThird(siloC, { v: q(18) }).cue === 'Add the bottom', '⅓ silo cyl: top only named');
  ok(M.checkThird(siloC, { v: q(7) }).cue === 'Add the two volumes', '⅓ silo cyl: else cue');
  const siloB = { form: 'silo', sd: 'box', s: 3, H: 5, k: 6, v: 63 };
  ok(M.checkThird(siloB, { v: q(99) }).cue === 'The top is ⅓', '⅓ silo box: cone not divided named');
  const shCone = { form: 'share', sd: 'cone', S: 90, pi: 1, v: 30 };
  ok(M.checkThird(shCone, { v: q(270) }).cue === 'The cone is smaller', '⅓ share cone: cylinder given named');
  ok(M.checkThird(shCone, { v: q(45) }).cue === '⅓, not ½', '⅓ share cone: half named');
  ok(M.checkThird(shCone, { v: q(60) }).cue === 'That’s what is left', '⅓ share cone: rest named');
  ok(M.checkThird(shCone, { v: q(7) }).cue === 'Cone = ⅓ of the cylinder', '⅓ share cone: else cue');
  const shCyl = { form: 'share', sd: 'cyl', S: 30, pi: 1, v: 90 };
  ok(M.checkThird(shCyl, { v: q(10) }).cue === 'The cylinder is bigger', '⅓ share cyl: cone given named');
  ok(M.checkThird(shCyl, { v: q(60) }).cue === '3 times, not 2', '⅓ share cyl: doubled named');
  const shRest = { form: 'share', sd: 'rest', S: 90, pi: 1, v: 60 };
  ok(M.checkThird(shRest, { v: q(30) }).cue === 'That’s the cone', '⅓ share rest: cone named');
  ok(M.checkThird(shRest, { v: q(45) }).cue === '⅓, not ½', '⅓ share rest: half named');
  ok(M.checkThird(shRest, { v: q(7) }).cue === 'Cylinder − ⅓ of it', '⅓ share rest: else cue');
  SHOWN.run(ok, 'third', 300, it => ({ prompt: false, yes: it.form === 'find' ? [{ h: it.v }] : [{}] }));
  ok(M.checkSphere({ what: 'V', r: 6, pi: 1, v: 288 }, { v: q(144) }).cue.indexOf('surface') >= 0, 'sphere: SA for V named');
  let badSp1 = 0, sp1 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genSphere(0, 1); sp1.add(JSON.stringify(it));
    if (it.form || it.useD !== false || it.pi !== 1) badSp1++;
    if (it.what === 'V') { if (![3, 6, 9].includes(it.r) || it.v !== 4 * it.r * it.r * it.r / 3) badSp1++; }
    else if (it.r < 2 || it.r > 10 || it.v !== 4 * it.r * it.r) badSp1++;
    if (!M.checkSphere(it, { v: q(it.v) }).ok) badSp1++;
  }
  ok(badSp1 === 0 && sp1.size >= 12, 'sphere L1: V r 3, 6, 9; SA r 2..10; useD false; 12+ different (' + sp1.size + ')');
  let badSp2 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genSphere(0, 2);
    if (it.form || it.pi !== 1 || typeof it.useD !== 'boolean') badSp2++;
    if (it.what === 'V') { if (![3, 6, 9, 12].includes(it.r) || it.v !== 4 * it.r * it.r * it.r / 3) badSp2++; }
    else if (it.r < 2 || it.r > 10 || it.v !== 4 * it.r * it.r) badSp2++;
    if (!M.checkSphere(it, { v: q(it.v) }).ok) badSp2++;
  }
  ok(badSp2 === 0 && !M.genSphere().form, 'sphere L2: V r 3, 6, 9, 12; SA r 2..10; π');
  const SpF = ['find', 'hemi', 'both', 'caps'], spc = {}, spsd = {}, spd = {};
  for (let i = 0; i < 800; i++) { const it = M.genSphere(0, 3); spc[it.form] = (spc[it.form] || 0) + 1; if (it.sd) spsd[it.sd] = (spsd[it.sd] || 0) + 1; if (it.form === 'caps') spd[it.showD] = (spd[it.showD] || 0) + 1; }
  const badSpF = SpF.filter(f => !(spc[f] >= 100 && spc[f] <= 400));
  ok(badSpF.length === 0 && spsd.sa > 0 && spsd.v > 0 && spd.true > 0 && spd.false > 0, 'sphere L3: each form half to double its even share of 800 ' + JSON.stringify(spc) + ' ' + JSON.stringify(spsd) + ' ' + JSON.stringify(spd));
  let badSp3 = 0, sp3msg = '';
  for (let i = 0; i < 400; i++) {
    const it = M.genSphere(0, 3); let bad = false; const fail = m => { bad = true; if (!sp3msg) sp3msg = m + ' ' + JSON.stringify(it); };
    if (!SpF.includes(it.form)) fail('form');
    if (it.form === 'find') {
      if (it.sd === 'sa') { if (it.r < 2 || it.r > 10 || it.S !== 4 * it.r * it.r || it.v !== 2 * it.r || it.pi) fail('find sa'); }
      else if (![3, 6, 9].includes(it.r) || it.S !== 4 * it.r * it.r * it.r / 3 || it.v !== it.r || it.pi) fail('find v');
    } else if (it.form === 'hemi') {
      if (it.sd === 'v') { if (![3, 6, 9, 12].includes(it.r) || it.pi !== 1 || it.v !== 2 * it.r * it.r * it.r / 3) fail('hemi v'); }
      else if (it.r < 2 || it.r > 10 || it.pi !== 1 || it.v !== 3 * it.r * it.r) fail('hemi sa');
    } else if (it.form === 'both') {
      if (![6, 9, 12].includes(it.r) || it.pi !== 1) fail('both r');
      if (it.sd === 'sa') { if (it.S !== 4 * it.r * it.r || it.v !== 4 * it.r * it.r * it.r / 3) fail('both sa'); }
      else if (it.S !== 4 * it.r * it.r * it.r / 3 || it.v !== 4 * it.r * it.r) fail('both v');
    } else {
      if (![3, 6].includes(it.r) || it.h < 2 || it.h > 10 || typeof it.showD !== 'boolean' || it.pi !== 1 || it.v !== it.r * it.r * it.h + 4 * it.r * it.r * it.r / 3) fail('caps');
    }
    if (!M.checkSphere(it, { v: q(it.v) }).ok) fail('right answer');
    if (bad) badSp3++;
  }
  ok(badSp3 === 0, 'sphere L3: forms, ranges and the right answer by arithmetic ' + sp3msg);
  const fSA = { form: 'find', sd: 'sa', r: 6, S: 144, v: 12 };
  ok(M.checkSphere(fSA, { v: q(6) }).cue === 'That’s r. d = 2 × r', 'sphere find sa: radius named');
  ok(M.checkSphere(fSA, { v: q(36) }).cue === 'That’s r × r', 'sphere find sa: r² named');
  ok(M.checkSphere(fSA, { v: q(72) }).cue === 'Divide by 4, then √', 'sphere find sa: half S named');
  ok(M.checkSphere(fSA, { v: q(7) }).cue === '4 × r × r = 144', 'sphere find sa: else cue');
  const fV = { form: 'find', sd: 'v', r: 6, S: 288, v: 6 };
  ok(M.checkSphere(fV, { v: q(72) }).cue === 'Undo ⁴⁄₃: × 3, ÷ 4', 'sphere find v: not undone named');
  ok(M.checkSphere(fV, { v: q(12) }).cue === 'That’s d, not r', 'sphere find v: diameter named');
  ok(M.checkSphere(fV, { v: q(7) }).cue === '⁴⁄₃ × r³ = 288', 'sphere find v: else cue');
  const hV = { form: 'hemi', sd: 'v', r: 6, pi: 1, v: 144 };
  ok(M.checkSphere(hV, { v: q(288) }).cue === 'Half a sphere: ÷ 2', 'sphere hemi v: full sphere named');
  ok(M.checkSphere(hV, { v: q(1152) }).cue === 'Use r, half of d', 'sphere hemi v: diameter used named');
  ok(M.checkSphere(hV, { v: q(108) }).cue === 'That’s surface area', 'sphere hemi v: surface area named');
  ok(M.checkSphere(hV, { v: q(7) }).cue === 'Half of ⁴⁄₃ r³', 'sphere hemi v: else cue');
  const hSA = { form: 'hemi', sd: 'sa', r: 6, pi: 1, v: 108 };
  ok(M.checkSphere(hSA, { v: q(72) }).cue === 'Add the flat circle', 'sphere hemi sa: curved only named');
  ok(M.checkSphere(hSA, { v: q(144) }).cue === 'Half the sphere + a circle', 'sphere hemi sa: full sphere named');
  ok(M.checkSphere(hSA, { v: q(432) }).cue === 'Use r, half of d', 'sphere hemi sa: diameter used named');
  ok(M.checkSphere(hSA, { v: q(180) }).cue === 'Half the sphere + a circle', 'sphere hemi sa: five circles named');
  ok(M.checkSphere(hSA, { v: q(7) }).cue === '2r² + r²', 'sphere hemi sa: else cue');
  const bSA = { form: 'both', sd: 'sa', r: 6, S: 144, pi: 1, v: 288 };
  ok(M.checkSphere(bSA, { v: q(144) }).cue === 'That’s SA. Find r first', 'sphere both: SA given named');
  ok(M.checkSphere(bSA, { v: q(6) }).cue === 'That’s r. Now the volume', 'sphere both: radius named');
  ok(M.checkSphere(bSA, { v: q(216) }).cue === 'Don’t forget the ⁴⁄₃', 'sphere both: r³ named');
  ok(M.checkSphere(bSA, { v: q(7) }).cue === 'Find r first', 'sphere both: else cue');
  const bV = { form: 'both', sd: 'v', r: 6, S: 288, pi: 1, v: 144 };
  ok(M.checkSphere(bV, { v: q(288) }).cue === 'That’s V. Find r first', 'sphere both v: V given named');
  ok(M.checkSphere(bV, { v: q(6) }).cue === 'That’s r. Now 4r²', 'sphere both v: radius named');
  ok(M.checkSphere(bV, { v: q(36) }).cue === 'Four circles: 4r²', 'sphere both v: r² named');
  const cap = { form: 'caps', r: 3, h: 5, showD: false, pi: 1, v: 81 };
  ok(M.checkSphere(cap, { v: q(63) }).cue === 'Two half spheres make one', 'sphere caps: one half sphere named');
  ok(M.checkSphere(cap, { v: q(45) }).cue === 'Add the ends', 'sphere caps: cylinder only named');
  ok(M.checkSphere(cap, { v: q(36) }).cue === 'Add the cylinder', 'sphere caps: sphere only named');
  ok(M.checkSphere(cap, { v: q(117) }).cue === 'Two half spheres make one', 'sphere caps: four half spheres named');
  ok(M.checkSphere(cap, { v: q(7) }).cue === 'Cylinder + one sphere', 'sphere caps: else cue');
  ok(M.checkSphere({ form: 'caps', r: 3, h: 5, showD: true, pi: 1, v: 81 }, { v: q(468) }).cue === 'Use r, not d', 'sphere caps: d used named');
  SHOWN.run(ok, 'sphere', 300, it => ({ prompt: false, yes: it.form === 'find' || it.form === 'both' ? [{ r: it.r }] : [{}] }));
  const c = M.genComp();
  ok(M.checkComp(c, { v: Q.q(c.s1 + c.s2) }).code === 'nohide', 'composite: glued faces counted named');
  ok(M.checkComp(c, { v: Q.q(c.s1 + c.s2 - c.l * c.w) }).code === 'once', 'composite: subtracted once named');
  let badC1 = 0, c1 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genComp(0, 1); c1.add(JSON.stringify(it));
    if (it.form || it.L !== it.W || it.W !== it.H || it.L < 4 || it.L > 10 || it.l !== it.w || it.w !== it.h || it.l < 1 || it.l > it.L - 2) badC1++;
    if (it.s1 !== 6 * it.L * it.L || it.s2 !== 6 * it.l * it.l || it.v !== it.s1 + it.s2 - 2 * it.l * it.l) badC1++;
    if (!M.checkComp(it, { v: q(it.v) }).ok) badC1++;
  }
  ok(badC1 === 0 && c1.size >= 25, 'composite L1: cube on cube, 25+ different (' + c1.size + ')');
  let badC2 = 0;
  for (let i = 0; i < 400; i++) {
    const it = M.genComp(0, 2);
    if (it.form || it.L < 5 || it.L > 10 || it.W < 4 || it.W > 6 || it.H < 2 || it.H > 5) badC2++;
    if (it.l < 2 || it.l > Math.min(5, it.L - 2) || it.w < 2 || it.w > Math.min(4, it.W - 2) || it.h < 2 || it.h > 5) badC2++;
    if (it.s1 !== 2 * (it.L * it.W + it.L * it.H + it.W * it.H) || it.s2 !== 2 * (it.l * it.w + it.l * it.h + it.w * it.h) || it.v !== it.s1 + it.s2 - 2 * it.l * it.w) badC2++;
    if (!M.checkComp(it, { v: q(it.v) }).ok) badC2++;
  }
  ok(badC2 === 0 && !M.genComp().form, 'composite L2: box on box, ranges');
  const CF = ['three', 'cubes', 'hole', 'cyl'], cc = {}, cshape = {};
  for (let i = 0; i < 800; i++) { const it = M.genComp(0, 3); cc[it.form] = (cc[it.form] || 0) + 1; if (it.form === 'cubes') cshape[JSON.stringify(it.cells)] = (cshape[JSON.stringify(it.cells)] || 0) + 1; }
  const badCF = CF.filter(f => !(cc[f] >= 100 && cc[f] <= 400));
  ok(badCF.length === 0 && Object.keys(cshape).length === 7, 'composite L3: each form half to double its even share of 800 ' + JSON.stringify(cc) + ' shapes ' + Object.keys(cshape).length);
  let badC3 = 0, c3msg = '';
  for (let i = 0; i < 400; i++) {
    const it = M.genComp(0, 3); let bad = false; const fail = m => { bad = true; if (!c3msg) c3msg = m + ' ' + JSON.stringify(it); };
    if (!CF.includes(it.form)) fail('form');
    if (it.form === 'three') {
      const [b1, b2, b3] = it.b, [l1, w1, h1] = b1, [l2, w2, h2] = b2, [l3, w3, h3] = b3;
      if (l1 < 6 || l1 > 10 || w1 < 5 || w1 > 6 || h1 < 2 || h1 > 4) fail('bottom');
      if (l2 > l1 - 2 || w2 > w1 - 1 || l3 > l2 - 2 || w3 > w2 - 1 || l3 < 2 || w3 < 2) fail('taper');
      if ([h1, h2, h3].some(h => h < 2 || h > 4)) fail('h');
      if (it.v !== 2 * (l1 * w1 + l1 * h1 + w1 * h1) + 2 * h2 * (l2 + w2) + 2 * h3 * (l3 + w3)) fail('three v');
    } else if (it.form === 'cubes') {
      const sh = [[[0,0],[1,0],[2,0],2],[[0,0],[1,0],[0,1],2],[[0,0],[1,0],[2,0],[3,0],3],[[0,0],[1,0],[2,0],[0,1],3],[[0,0],[1,0],[2,0],[1,1],3],[[0,0],[1,0],[1,1],[2,1],3],[[0,0],[1,0],[0,1],[1,1],4]].find(x => JSON.stringify(x.slice(0, -1)) === JSON.stringify(it.cells));
      if (!sh) fail('cells'); if (it.a < 2 || it.a > 10 || it.joins !== sh[sh.length - 1]) fail('a joins');
      if (it.v !== (6 * it.cells.length - 2 * it.joins) * it.a * it.a) fail('cubes v');
    } else if (it.form === 'hole') {
      if (it.L < 5 || it.L > 10 || it.W < 4 || it.W > 6 || it.H < 2 || it.H > 5 || it.s < 1 || it.s > it.W - 2) fail('hole range');
      if (it.v !== 2 * (it.L * it.W + it.L * it.H + it.W * it.H) - 2 * it.s * it.s + 4 * it.s * it.H) fail('hole v');
    } else {
      if (it.L < 5 || it.L > 12 || it.W < 5 || it.W > 12 || it.W < 2 * it.r + 1 || it.H < 2 || it.H > 5 || it.r < 2 || it.r > 5 || it.h < 2 || it.h > 6) fail('cyl range');
      if (it.n !== 2 * (it.L * it.W + it.L * it.H + it.W * it.H) || it.p !== 2 * it.r * it.h) fail('cyl n p');
    }
    const ans = it.form === 'cyl' ? { n: q(it.n), p: q(it.p) } : { v: q(it.v) };
    if (!M.checkComp(it, ans).ok) fail('right answer');
    if (bad) badC3++;
  }
  ok(badC3 === 0, 'composite L3: forms, ranges and the right answer by arithmetic ' + c3msg);
  const cThree = { form: 'three', b: [[8, 6, 3], [6, 5, 3], [3, 3, 2]], v: 270 };
  ok(M.checkComp(cThree, { v: q(348) }).cue === 'The glued faces are hidden', 'composite three: all faces named');
  ok(M.checkComp(cThree, { v: q(309) }).cue === 'Hidden on both boxes: 2 ×', 'composite three: one face per join named');
  ok(M.checkComp(cThree, { v: q(252) }).cue === 'That’s volume. Add the faces', 'composite three: volume named');
  ok(M.checkComp(cThree, { v: q(7) }).cue === 'Bottom box + sides of the others', 'composite three: else cue');
  const cCubes = { form: 'cubes', a: 5, cells: [[0, 0], [1, 0], [2, 0], [3, 0]], joins: 3, v: 450 };
  ok(M.checkComp(cCubes, { v: q(600) }).cue === 'The glued faces are hidden', 'composite cubes: all faces named');
  ok(M.checkComp(cCubes, { v: q(525) }).cue === 'Each join hides two faces', 'composite cubes: one face per join named');
  ok(M.checkComp(cCubes, { v: q(500) }).cue === 'That’s volume. Add the faces', 'composite cubes: volume named');
  ok(M.checkComp(cCubes, { v: q(18) }).cue === 'Times the area of a face', 'composite cubes: faces alone named');
  ok(M.checkComp(cCubes, { v: q(7) }).cue === 'Count the faces you can touch', 'composite cubes: else cue');
  const cHole = { form: 'hole', L: 8, W: 5, H: 3, s: 2, v: 174 };
  ok(M.checkComp(cHole, { v: q(158) }).cue === 'The hole has walls too', 'composite hole: no walls named');
  ok(M.checkComp(cHole, { v: q(150) }).cue === 'Add the hole’s four walls', 'composite hole: walls missing named');
  ok(M.checkComp(cHole, { v: q(182) }).cue === 'Two openings are missing', 'composite hole: openings not removed named');
  ok(M.checkComp(cHole, { v: q(126) }).cue === 'Walls inside are added', 'composite hole: walls removed named');
  ok(M.checkComp(cHole, { v: q(108) }).cue === 'That’s volume. Add the faces', 'composite hole: volume named');
  const cCyl = { form: 'cyl', L: 6, W: 5, H: 4, r: 2, h: 3, n: 148, p: 12 };
  ok(M.checkComp(cCyl, { n: q(148), p: q(20) }).cue === 'The bottom circle is hidden', 'composite cyl: both circles named');
  ok(M.checkComp(cCyl, { n: q(148), p: q(16) }).cue === 'Its top fills the covered circle', 'composite cyl: one circle named');
  ok(M.checkComp(cCyl, { n: q(148), p: q(6) }).cue === 'Curved side: 2 × π × r × h', 'composite cyl: half the side named');
  ok(M.checkComp(cCyl, { n: q(148), p: q(7) }).cue === 'Curved side: 2 × π × r × h', 'composite cyl: else side cue');
  ok(M.checkComp(cCyl, { n: q(100), p: q(12) }).cue === 'Box: six faces', 'composite cyl: box wrong named');
  ok(M.checkComp(cCyl, { n: q(100), p: q(7) }).cue === 'Box + curved side', 'composite cyl: else cue');
  SHOWN.run(ok, 'comp', 300, () => ({ prompt: false, yes: [{}] }));
  let badJ1 = 0, j1 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genJob(0, 1); j1.add(JSON.stringify(it));
    if (it.form || !M.JOBS.slice(0, 18).some(j => j[1] === it.text && j[2] === it.ans)) badJ1++;
    if (!M.checkJob(it, { v: it.ans }).ok) badJ1++;
    const c = M.checkJob(it, { v: it.ans === 'sa' ? 'v' : 'sa' });
    if (it.ans === 'sa' ? c.cue.indexOf('outside') < 0 : c.cue.indexOf('inside') < 0) badJ1++;
  }
  ok(badJ1 === 0 && j1.size === 18, 'SA or V L1: first 18 jobs, 18 different (' + j1.size + ')');
  let badJ2 = 0, j2 = new Set();
  for (let i = 0; i < 400; i++) {
    const it = M.genJob(0, 2); j2.add(JSON.stringify(it));
    if (it.form || !M.JOBS.some(j => j[1] === it.text && j[2] === it.ans)) badJ2++;
    if (!M.checkJob(it, { v: it.ans }).ok) badJ2++;
  }
  ok(badJ2 === 0 && j2.size >= 25 && !M.genJob().form, 'SA or V L2: all jobs, 25+ different (' + j2.size + ')');
  const JRATE = { sa: ['One can of paint covers 10 m²', 'Fabric costs $8 for 1 m²', '1 L of sealer does 6 m²', 'Foil: 1 roll is 5 m²', 'Tiles come in boxes of 2 m²', '1 kg of icing covers 900 cm²', 'Gold leaf: 80 cm² a sheet', 'Shrink wrap: $2 for 1 m²'], v: ['Concrete costs $200 for 1 m³', 'The hose gives 20 L a minute', '1 m³ of grain is 770 kg', '1 m³ is 1000 L', 'A scoop holds 60 cm³', '1 bag of soil fills 28 L', 'A truck carries 12 m³', 'Helium costs $9 for 1 m³'] };
  const JF = ['unit', 'expr', 'rate'], jc = {}, jw = {};
  for (let i = 0; i < 800; i++) { const it = M.genJob(0, 3); jc[it.form] = (jc[it.form] || 0) + 1; jw[it.form + ':' + it.w] = (jw[it.form + ':' + it.w] || 0) + 1; }
  const badJF = JF.filter(f => !(jc[f] >= 100 && jc[f] <= 400));
  ok(badJF.length === 0 && Object.keys(jw).length === 6 && JF.every(f => jw[f + ':sa'] > 0 && jw[f + ':v'] > 0), 'SA or V L3: each form half to double its even share of 800, sa and v in each ' + JSON.stringify(jc) + ' ' + JSON.stringify(jw));
  let badJ3 = 0, j3 = new Set(), j3msg = '';
  for (let i = 0; i < 400; i++) {
    const it = M.genJob(0, 3); j3.add(JSON.stringify(it)); let bad = false; const fail = m => { bad = true; if (!j3msg) j3msg = m + ' ' + JSON.stringify(it); };
    if (!JF.includes(it.form) || !['sa', 'v'].includes(it.w)) fail('form w');
    if (it.form === 'unit') {
      const m = it.text.match(/^([A-Z][a-z]+(?: [a-z]+)?): (\d+) (mm²|cm²|m²|mm³|cm³|m³|L|mL)$/);
      if (!m) fail('unit text'); else { if (+m[2] < 1 || +m[2] > 9000) fail('number'); if ((m[3].indexOf('²') > 0) !== (it.w === 'sa')) fail('unit'); }
    } else if (it.form === 'expr') { if (!/^[\d½⅓⁴⁄₃π ×+]+$/.test(it.text) || (it.text.indexOf('+') > 0 || /^4 × π/.test(it.text)) !== (it.w === 'sa')) fail('expr text'); }
    else if (!JRATE[it.w].includes(it.text)) fail('rate text');
    if (!M.checkJob(it, { v: it.w }).ok) fail('right answer');
    if (M.checkJob(it, { v: it.w === 'sa' ? 'v' : 'sa' }).ok) fail('wrong answer accepted');
    if (bad) badJ3++;
  }
  ok(badJ3 === 0 && j3.size >= 25, 'SA or V L3: forms, ranges and the right answer ' + j3.size + ' ' + j3msg);
  ok(M.checkJob({ form: 'unit', text: 'Tank: 240 L', w: 'v' }, { v: 'sa' }).cue === 'Cubic units or litres: volume', 'SA or V unit: litre cue');
  ok(M.checkJob({ form: 'unit', text: 'Box: 12 cm²', w: 'sa' }, { v: 'v' }).cue === 'Square units: surface area', 'SA or V unit: square cue');
  ok(M.checkJob({ form: 'expr', text: '5 × 3 × 4', w: 'v' }, { v: 'sa' }).cue === 'Three lengths multiplied: volume', 'SA or V expr: volume cue');
  ok(M.checkJob({ form: 'expr', text: '4 × π × 6 × 6', w: 'sa' }, { v: 'v' }).cue === 'Areas added: surface area', 'SA or V expr: area cue');
  ok(M.checkJob({ form: 'rate', text: '1 m³ is 1000 L', w: 'v' }, { v: 'sa' }).cue === 'It fills space: volume', 'SA or V rate: volume cue');
  ok(M.checkJob({ form: 'rate', text: 'Foil: 1 roll is 5 m²', w: 'sa' }, { v: 'v' }).cue === 'It covers area: surface area', 'SA or V rate: area cue');
  ok(document.querySelectorAll('.tab').length === 7, 'seven tabs');
  let badWhole = 0, wholeMsg = '';
  const walk = (o, path) => {
    if (typeof o === 'number' && !Number.isInteger(o)) { badWhole++; if (!wholeMsg) wholeMsg = path + ' = ' + o; }
    else if (Array.isArray(o)) o.forEach((v, i) => walk(v, path + '[' + i + ']'));
    else if (o && typeof o === 'object') Object.keys(o).forEach(k => walk(o[k], path + '.' + k));
  };
  window.DRILL.PAGE.tabs.forEach(t => { for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 120; i++) walk(t.gen(0, lv), t.id + ' L' + lv); });
  ok(badWhole === 0, 'no item holds a non-whole number (no item field is a Q fraction) ' + wholeMsg);
  // a typed decimal is asked to leave π in, and costs no try
  { const D = window.DRILL; D.setTab('area'); D.setLevel(2); D.newItem({ shape: 'circle', r: 5, useD: false, pi: 1, v: 25 });
    D.fill({ v: '78.5' }); D.check(); const a = D.state(), fa = document.getElementById('fb').textContent; D.fill({ v: '25' }); D.check(); const b = D.state();
    ok(!a.resolved && fa.indexOf('Leave π in') >= 0 && b.marks[b.marks.length - 1] === 'g', 'area: 78.5 gets Leave π in and costs no try (' + fa + ')'); }
};
</script>
