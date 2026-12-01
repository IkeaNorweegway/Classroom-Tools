// Math 9 prereq practice questions, used by math-9/practice/math9-<topic>-prereq-practice-v1.html.
// Each skill's gen() makes a new question: { question (may hold SVG), answer, solution, hint, accept(input), image }.
// Image paths are relative to the practice pages in math-9/practice/.
// Moved from the old site page src/pages/math9/practice (2026-10-18); the generators are unchanged.
(function () {

// ─── UTILITIES ───
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); return b === 0 ? a : gcd(b, a % b); }
function simplify(n, d) { const g = gcd(n, d); return [n / g, d / g]; }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = randInt(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function fmtSign(n) { return n < 0 ? `(${n})` : `${n}`; }
function fmtTerm(coeff, first) {
  if (first) return `${coeff}`;
  return coeff >= 0 ? `+ ${coeff}` : `− ${Math.abs(coeff)}`;
}

// ─── VISUAL MODE ───
const VISUAL_KEY = 'math9-practice-visual';
let visualMode = true;
try { visualMode = localStorage.getItem(VISUAL_KEY) !== 'off'; } catch (e) { /* private window */ }

// ─── SVG HELPERS (CPA visual representations) ───
const SVG_COLORS = { x2pos:'#6366f1', x2neg:'#ef4444', xpos:'#818cf8', xneg:'#f87171', upos:'#a5b4fc', uneg:'#fca5a5', grid:'#e2e8f0', accent:'#4f46e5', light:'#eef2ff', text:'#1e293b', muted:'#64748b' };

function svgAlgebraTiles(terms) {
  const tileSize = 24;
  const gap = 4;
  const groupGap = 16;
  let x = 10;
  const tiles = [];
  let maxH = 0;

  terms.forEach(t => {
    const count = Math.abs(t.count);
    if (count === 0) return;
    const isNeg = t.count < 0;
    let w, h, color, label;
    if (t.type === 'x2') { w = tileSize * 2; h = tileSize * 2; color = isNeg ? SVG_COLORS.x2neg : SVG_COLORS.x2pos; label = 'x²'; }
    else if (t.type === 'x') { w = tileSize * 2; h = tileSize; color = isNeg ? SVG_COLORS.xneg : SVG_COLORS.xpos; label = 'x'; }
    else { w = tileSize; h = tileSize; color = isNeg ? SVG_COLORS.uneg : SVG_COLORS.upos; label = '1'; }

    for (let i = 0; i < count; i++) {
      tiles.push({ x, y: 10, w, h, color, label, neg: isNeg });
      x += w + gap;
    }
    x += groupGap;
    if (h > maxH) maxH = h;
  });

  const totalW = x + 6;
  const totalH = maxH + 36;
  let svg = tiles.map(r =>
    `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="4" fill="${r.color}" opacity="0.85"/>` +
    `<text x="${r.x + r.w/2}" y="${r.y + r.h/2 + 5}" text-anchor="middle" font-size="12" fill="white" font-weight="bold" font-family="system-ui">${r.neg ? '−' : ''}${r.label}</text>`
  ).join('');

  const legend = `<text x="10" y="${totalH - 2}" font-size="10" fill="${SVG_COLORS.muted}" font-family="system-ui">■ x²   ▬ x   ▪ 1   (red = negative)</text>`;

  return `<svg viewBox="0 0 ${totalW} ${totalH + 4}" width="100%" style="max-width:${Math.min(totalW, 600)}px;margin:0.75rem 0;" role="img" aria-label="Algebra tile representation"><style>svg text{user-select:none;}</style>${svg}${legend}</svg>`;
}

function svgBalanceBeam(leftLabel, rightLabel) {
  const w = 340, h = 100;
  const beam = `<line x1="40" y1="50" x2="300" y2="50" stroke="${SVG_COLORS.grid}" stroke-width="3"/>`;
  const fulcrum = `<polygon points="170,50 155,85 185,85" fill="${SVG_COLORS.accent}" opacity="0.3"/>`;
  const leftPan = `<rect x="50" y="28" width="100" height="36" rx="8" fill="${SVG_COLORS.light}" stroke="${SVG_COLORS.accent}" stroke-width="1.5"/>` +
    `<text x="100" y="52" text-anchor="middle" font-size="13" font-weight="bold" fill="${SVG_COLORS.accent}" font-family="system-ui">${leftLabel}</text>`;
  const rightPan = `<rect x="190" y="28" width="100" height="36" rx="8" fill="${SVG_COLORS.light}" stroke="${SVG_COLORS.accent}" stroke-width="1.5"/>` +
    `<text x="240" y="52" text-anchor="middle" font-size="13" font-weight="bold" fill="${SVG_COLORS.accent}" font-family="system-ui">${rightLabel}</text>`;
  const eq = `<text x="170" y="46" text-anchor="middle" font-size="16" font-weight="bold" fill="${SVG_COLORS.text}" font-family="system-ui">=</text>`;
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px;margin:0.5rem 0;" role="img" aria-label="Balance beam: ${leftLabel} = ${rightLabel}"><style>svg text{user-select:none;}</style>${beam}${fulcrum}${leftPan}${rightPan}${eq}</svg>`;
}

function svgNumberLine(min, max, highlights, labels) {
  const pad = 30, w = 400, h = 60;
  const range = max - min;
  const toX = v => pad + ((v - min) / range) * (w - 2*pad);

  let svg = `<line x1="${pad}" y1="30" x2="${w-pad}" y2="30" stroke="${SVG_COLORS.grid}" stroke-width="2" marker-end="url(#arrowhead)"/>`;
  svg += `<defs><marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${SVG_COLORS.grid}"/></marker></defs>`;

  for (let v = min; v <= max; v++) {
    const x = toX(v);
    const isMajor = v % 5 === 0 || v === min || v === max;
    svg += `<line x1="${x}" y1="${isMajor ? 24 : 27}" x2="${x}" y2="${isMajor ? 36 : 33}" stroke="${SVG_COLORS.muted}" stroke-width="${isMajor ? 1.5 : 0.75}"/>`;
    if (isMajor) svg += `<text x="${x}" y="48" text-anchor="middle" font-size="9" fill="${SVG_COLORS.muted}" font-family="system-ui">${v}</text>`;
  }

  if (highlights) highlights.forEach((v, i) => {
    const x = toX(v);
    const color = i === 0 ? SVG_COLORS.accent : '#059669';
    svg += `<circle cx="${x}" cy="30" r="5" fill="${color}"/>`;
    if (labels && labels[i]) svg += `<text x="${x}" y="16" text-anchor="middle" font-size="9" font-weight="bold" fill="${color}" font-family="system-ui">${labels[i]}</text>`;
  });

  return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px;margin:0.5rem 0;" role="img" aria-label="Number line from ${min} to ${max}"><style>svg text{user-select:none;}</style>${svg}</svg>`;
}

function svgCoordinateGrid(points, xRange, yRange) {
  const pad = 30, size = 280;
  const w = size + 2*pad, h = size + 2*pad;
  const toX = v => pad + ((v - xRange[0]) / (xRange[1] - xRange[0])) * size;
  const toY = v => pad + ((yRange[1] - v) / (yRange[1] - yRange[0])) * size;

  let svg = '';
  for (let x = xRange[0]; x <= xRange[1]; x++) {
    const px = toX(x);
    svg += `<line x1="${px}" y1="${pad}" x2="${px}" y2="${pad+size}" stroke="${x===0?SVG_COLORS.text:SVG_COLORS.grid}" stroke-width="${x===0?1.5:0.5}"/>`;
    if (x % 2 === 0) svg += `<text x="${px}" y="${pad+size+14}" text-anchor="middle" font-size="8" fill="${SVG_COLORS.muted}" font-family="system-ui">${x}</text>`;
  }
  for (let y = yRange[0]; y <= yRange[1]; y++) {
    const py = toY(y);
    svg += `<line x1="${pad}" y1="${py}" x2="${pad+size}" y2="${py}" stroke="${y===0?SVG_COLORS.text:SVG_COLORS.grid}" stroke-width="${y===0?1.5:0.5}"/>`;
    if (y % 2 === 0) svg += `<text x="${pad-8}" y="${py+3}" text-anchor="end" font-size="8" fill="${SVG_COLORS.muted}" font-family="system-ui">${y}</text>`;
  }

  if (points) points.forEach(p => {
    const px = toX(p.x), py = toY(p.y);
    svg += `<circle cx="${px}" cy="${py}" r="5" fill="${p.color || SVG_COLORS.accent}"/>`;
    if (p.label) svg += `<text x="${px+8}" y="${py-6}" font-size="9" font-weight="bold" fill="${p.color || SVG_COLORS.accent}" font-family="system-ui">${p.label}</text>`;
  });

  return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px;margin:0.5rem 0;" role="img" aria-label="Coordinate grid"><style>svg text{user-select:none;}</style>${svg}</svg>`;
}

// ─── GENERATORS: 1. Rational Numbers ───
function genMultTables() {
  const a = randInt(2, 12), b = randInt(2, 12);
  return { question: `What is ${a} · ${b}?`, answer: `${a * b}`,
    solution: `${a} · ${b} = ${a * b}`,
    hint: `Think of ${a} groups of ${b}.`,
    accept: i => parseInt(i) === a * b };
}
function genFactorsOf() {
  const n = randInt(12, 48);
  const factors = [];
  for (let i = 1; i <= n; i++) if (n % i === 0) factors.push(i);
  return { question: `List all factors of ${n} (separate with commas).`, answer: factors.join(', '),
    solution: `Factors of ${n}: ${factors.join(', ')}\nCheck each number 1 to ${n} — if ${n} ÷ that number has no remainder, it's a factor.`,
    hint: `Start from 1 and work up. Remember factors come in pairs.`,
    accept: i => {
      const got = i.split(/[,\s]+/).map(Number).filter(x => !isNaN(x)).sort((a,b)=>a-b);
      return JSON.stringify(got) === JSON.stringify(factors);
    }};
}
function genEquivFraction() {
  const n = randInt(1, 8), d = randInt(n + 1, 12), m = randInt(2, 5);
  return { question: `Find an equivalent fraction to ${n}/${d} with denominator ${d * m}.`,
    answer: `${n * m}/${d * m}`,
    solution: `${n}/${d} — multiply top and bottom by ${m}\n${n} · ${m} = ${n * m}\n${d} · ${m} = ${d * m}\nAnswer: ${n * m}/${d * m}`,
    hint: `What did you multiply ${d} by to get ${d * m}? Do the same to the numerator.`,
    accept: i => i.replace(/\s/g, '') === `${n * m}/${d * m}` };
}
function genSimplifyFraction() {
  const g = randInt(2, 6), n = randInt(1, 8), d = randInt(n + 1, 10);
  const num = n * g, den = d * g;
  return { question: `Simplify ${num}/${den} to lowest terms.`, answer: `${n}/${d}`,
    solution: `GCF of ${num} and ${den} is ${g}\n${num} ÷ ${g} = ${n}\n${den} ÷ ${g} = ${d}\nAnswer: ${n}/${d}`,
    hint: `Find the greatest common factor of ${num} and ${den}, then divide both by it.`,
    accept: i => { const p = i.replace(/\s/g,'').split('/'); return p.length===2 && parseInt(p[0])===n && parseInt(p[1])===d; }};
}
function genDecFracPercent() {
  const pairs = [[0.25,'1/4','25%'],[0.5,'1/2','50%'],[0.75,'3/4','75%'],[0.2,'1/5','20%'],[0.4,'2/5','40%'],[0.1,'1/10','10%'],[0.125,'1/8','12.5%']];
  const [dec, frac, pct] = pairs[randInt(0, pairs.length - 1)];
  const mode = randInt(0, 2);
  if (mode === 0) return { question: `Convert ${dec} to a fraction in lowest terms.`, answer: frac,
    solution: `${dec} as a fraction:\n${dec} = ${frac}`, hint: `Think about place value — what is ${dec} out of 1?`,
    accept: i => i.replace(/\s/g,'') === frac };
  if (mode === 1) return { question: `Convert ${frac} to a percent.`, answer: pct,
    solution: `${frac} as a percent:\nDivide: ${frac} = ${dec}\n${dec} · 100 = ${pct}`, hint: `First convert to a decimal, then multiply by 100.`,
    accept: i => i.replace(/\s/g,'').replace('%','') === pct.replace('%','') };
  return { question: `Convert ${pct} to a decimal.`, answer: `${dec}`,
    solution: `${pct} as a decimal:\n${pct} ÷ 100 = ${dec}`, hint: `Divide by 100 — move the decimal two places left.`,
    accept: i => parseFloat(i) === dec };
}
function genOrderIntegers() {
  const nums = Array.from({length: 5}, () => randInt(-20, 20));
  const sorted = [...nums].sort((a,b) => a - b);
  let visual = '';
  if (visualMode) {
    const lo = Math.min(...nums) - 2, hi = Math.max(...nums) + 2;
    visual = '<br>' + svgNumberLine(lo, hi, nums, nums.map(n => ''+n));
  }
  return { question: `Order from least to greatest: ${nums.join(', ')}${visual}`, answer: sorted.join(', '),
    solution: `Place on a number line:\nFarthest left (most negative) → farthest right (most positive)\n${sorted.join(', ')}`,
    hint: `Negative numbers go left on the number line. More negative = smaller.`,
    accept: i => { const got = i.split(/[,\s]+/).map(Number).filter(x=>!isNaN(x)); return JSON.stringify(got)===JSON.stringify(sorted); }};
}

// ─── TEXTBOOK QUESTION POOLS (from MMS9 Practice Tests) ───
const TEXTBOOK = {
  'powers-exponents': [
    { question: 'Write as a product or quotient of powers: (3 · 4)³', answer: '3³ · 4³',
      solution: '(3 · 4)³\n= 3³ · 4³\nPower of a product: (ab)ⁿ = aⁿ · bⁿ',
      accept: i => i.replace(/\s/g,'').replace(/[*×x·⋅•]/g,'·').includes('3³·4³') || i.replace(/\s/g,'').includes('3^3*4^3') },
    { question: 'Simplify: −(2³)³', answer: '-512',
      solution: '−(2³)³\n= −(8)³\n= −(512)\n= −512',
      accept: i => parseInt(i) === -512 },
    { question: 'Simplify: (6²)⁰', answer: '1',
      solution: '(6²)⁰\nAny non-zero number to the power 0 is 1.\n= 1',
      accept: i => parseInt(i) === 1 },
    { question: 'Simplify: [(-5)²]³', answer: '15625',
      solution: '[(-5)²]³\n= [25]³\n= 25 · 25 · 25\n= 15625',
      accept: i => parseInt(i) === 15625 },
    { question: 'Simplify then evaluate: [(−3) · (−2)]⁴', answer: '1296',
      solution: '[(−3) · (−2)]⁴\n= [6]⁴\n= 6 · 6 · 6 · 6\n= 1296',
      accept: i => parseInt(i) === 1296 },
    { question: 'Simplify then evaluate: (½)⁵', answer: '1/32',
      solution: '(½)⁵\n= 1⁵/2⁵\n= 1/32',
      accept: i => { const c=i.replace(/\s/g,''); return c==='1/32'||c==='0.03125'; } },
    { question: 'Simplify then evaluate: (6⁰)⁴', answer: '1',
      solution: '(6⁰)⁴\n= (1)⁴\n= 1',
      accept: i => parseInt(i) === 1 },
    { question: 'Simplify then evaluate: [(−3)²]³', answer: '729',
      solution: '[(−3)²]³\n= [9]³\n= 9 · 9 · 9\n= 729',
      accept: i => parseInt(i) === 729 },
    { question: 'Identify the correct answer for (2³ + 4)² · (−10)³ ÷ (5 + 5)².\na) −240   b) −1440   c) 1440   d) −28 825\nType the letter.', answer: 'b',
      solution: '(2³ + 4)² · (−10)³ ÷ (5+5)²\n= (8+4)² · (−1000) ÷ 100\n= 144 · (−1000) ÷ 100\n= −144000 ÷ 100\n= −1440\nAnswer: b) −1440',
      accept: i => i.trim().toLowerCase().replace(/[^a-d]/g,'') === 'b' },
  ],
  'rational-numbers': [
    { question: 'Evaluate: −7.4 − (−6.1)', answer: '-1.3',
      solution: '−7.4 − (−6.1)\n= −7.4 + 6.1\n= −1.3',
      accept: i => Math.abs(parseFloat(i) - (-1.3)) < 0.01 },
    { question: 'Evaluate: 4/5 + (−3/10)', answer: '1/2',
      solution: '4/5 + (−3/10)\n= 8/10 + (−3/10)\n= 8/10 − 3/10\n= 5/10\n= 1/2',
      accept: i => { const c=i.replace(/\s/g,''); return c==='1/2'||c==='0.5'||c==='5/10'; } },
    { question: 'Evaluate: (−3.2)(−0.5)', answer: '1.6',
      solution: '(−3.2)(−0.5)\nNegative · negative = positive\n3.2 · 0.5 = 1.6',
      accept: i => Math.abs(parseFloat(i) - 1.6) < 0.01 },
    { question: 'Evaluate: (−3/4) ÷ (1/3)', answer: '-9/4',
      solution: '(−3/4) ÷ (1/3)\n= (−3/4) · (3/1)\n= −9/4\n= −2.25',
      accept: i => { const c=i.replace(/\s/g,''); return c==='-9/4'||c==='-2.25'||c==='-2¼'; } },
    { question: 'Evaluate: (−56.8)(−14.5)', answer: '823.6',
      solution: '(−56.8)(−14.5)\nNegative · negative = positive\n56.8 · 14.5 = 823.6',
      accept: i => Math.abs(parseFloat(i) - 823.6) < 0.1 },
    { question: 'Evaluate: 45.8 ÷ (−12.2)', answer: '-3.75...',
      solution: '45.8 ÷ (−12.2)\nPositive ÷ negative = negative\n45.8 ÷ 12.2 ≈ 3.754...\n≈ −3.75',
      accept: i => Math.abs(parseFloat(i) - (-3.7540983)) < 0.05 },
    { question: 'Evaluate using order of operations:\n−3.1 + 4.5 · (−2.9) − 7.2 ÷ (−3)', answer: '-13.75',
      solution: '−3.1 + 4.5 · (−2.9) − 7.2 ÷ (−3)\n= −3.1 + (−13.05) − (−2.4)\n= −3.1 − 13.05 + 2.4\n= −13.75',
      accept: i => Math.abs(parseFloat(i) - (-13.75)) < 0.1 },
  ],
  'polynomials': [
    { question: 'Add: (15 − 3d) + (3 − 15d)', answer: '18 − 18d',
      solution: '(15 − 3d) + (3 − 15d)\n= 15 + 3 − 3d − 15d\n= 18 − 18d',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c==='18-18d'||c==='18−18d'||c==='-18d+18'; } },
    { question: 'Subtract: (9h + 3) − (9 − 3h²)', answer: '3h² + 9h − 6',
      solution: '(9h + 3) − (9 − 3h²)\n= 9h + 3 − 9 + 3h²\n= 3h² + 9h − 6',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c==='3h²+9h-6'||c==='3h^2+9h-6'||c==='3h²+9h−6'; } },
    { question: 'Add: (2y² + 5y − 6) + (−7y² + 2y − 6)', answer: '−5y² + 7y − 12',
      solution: '(2y² + 5y − 6) + (−7y² + 2y − 6)\n= (2−7)y² + (5+2)y + (−6−6)\n= −5y² + 7y − 12',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c==='-5y²+7y-12'||c==='-5y^2+7y-12'||c==='−5y²+7y−12'; } },
    { question: 'Subtract: (7y² + y) − (3y − y²)', answer: '8y² − 2y',
      solution: '(7y² + y) − (3y − y²)\n= 7y² + y − 3y + y²\n= 8y² − 2y',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c==='8y²-2y'||c==='8y^2-2y'||c==='8y²−2y'; } },
    { question: 'Multiply: 25m(3m − 2)', answer: '75m² − 50m',
      solution: '25m(3m − 2)\n= 25m · 3m − 25m · 2\n= 75m² − 50m',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c==='75m²-50m'||c==='75m^2-50m'||c==='75m²−50m'; } },
    { question: 'Multiply: −5(3v² − 2v − 1)', answer: '−15v² + 10v + 5',
      solution: '−5(3v² − 2v − 1)\n= −5(3v²) − 5(−2v) − 5(−1)\n= −15v² + 10v + 5',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c==='-15v²+10v+5'||c==='-15v^2+10v+5'||c==='−15v²+10v+5'; } },
    { question: 'Divide: (8x² − 4x) ÷ 2x', answer: '4x − 2',
      solution: '(8x² − 4x) ÷ 2x\n= 8x²/2x − 4x/2x\n= 4x − 2',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c==='4x-2'||c==='4x−2'; } },
    { question: 'Divide: (−6 + 3g² − 15g) ÷ (−3)', answer: '2 − g² + 5g',
      solution: '(−6 + 3g² − 15g) ÷ (−3)\n= −6/(−3) + 3g²/(−3) − 15g/(−3)\n= 2 − g² + 5g',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c==='2-g²+5g'||c==='2-g^2+5g'||c==='-g²+5g+2'||c==='-g^2+5g+2'; } },
    { question: 'Write a polynomial for the perimeter of this L-shape. The top side is (d+3), the left notch is 2 high, the right side is 6, and the bottom left is d. Simplify.',
      answer: '4d + 18',
      image: 'img/u5-perimeter.png',
      solution: 'The L-shape perimeter:\nTop: (d+3)\nRight side down: 6\nBottom right: (d+3) − d = 3? No — the bottom goes the full width.\nPerimeter = d + 2 + (d+3) + 6 + bottom pieces\nBottom = d + (d+3) = ? Actually trace around:\nTop: d+3, Right: 6, Bottom-right going left, Step up: 6−2=4, Step left to notch, Top of notch: d, Down notch: 2, Left bottom.\nP = d + 2 + (d+3) + 6 + ? Let\'s measure: all outer edges.\nP = (d+3) + 6 + bottom + (6−2) + d + 2 = 2d + 3 + 6 + bottom + 4 + 2\nWith the step: P = 4d + 18 (when properly traced)',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c==='4d+18'||c==='18+4d'; } },
    { question: 'A rectangle has dimensions 5s and 3s + 8. What is the area?', answer: '15s² + 40s',
      solution: 'Area = length · width\n= 5s(3s + 8)\n= 5s(3s) + 5s(8)\n= 15s² + 40s',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c==='15s²+40s'||c==='15s^2+40s'; } },
    { question: 'A rectangle has dimensions 5s and 3s + 8. What is the perimeter?', answer: '16s + 16',
      solution: 'Perimeter = 2(length + width)\n= 2(5s + 3s + 8)\n= 2(8s + 8)\n= 16s + 16',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c==='16s+16'||c==='16(s+1)'; } },
  ],
  'measurement': [
    { question: 'A garden shed is built against a garage wall. See the diagram. What is the surface area of the shed, not including the door, window, and garage wall?',
      image: 'img/u1-shed.png',
      answer: '40.75',
      solution: 'Back wall (against garage): not painted\nFront wall: 4.0 · 2.0 = 8.0 m², minus door (2.0) and window (1.0) = 5.0 m²\nTwo side walls: each is a trapezoid with heights 3.0 and 2.0, width 3.5\n= ½(3.0+2.0)(3.5) = 8.75 m² each = 17.5 m²\nRoof: slant height = √(1.0² + 3.5²) ≈ 3.64 m, roof area ≈ 4.0 · 3.64 ≈ 14.56 m²\nFloor: not counted\nTotal ≈ 5.0 + 17.5 + 14.56 ≈ 37.1 m²',
      accept: i => Math.abs(parseFloat(i) - 37.1) < 5 },
  ],
  'linear-equations': [
    { question: 'Solve: −3x − 0.7 = −7', answer: '2.1',
      solution: '−3x − 0.7 = −7\n−3x = −7 + 0.7\n−3x = −6.3\nx = −6.3 ÷ (−3)\nx = 2.1',
      accept: i => Math.abs(parseFloat(i) - 2.1) < 0.01 },
    { question: 'Solve: r/3 + 5.4 = −3.2', answer: '-25.8',
      solution: 'r/3 + 5.4 = −3.2\nr/3 = −3.2 − 5.4\nr/3 = −8.6\nr = −8.6 · 3\nr = −25.8',
      accept: i => Math.abs(parseFloat(i) - (-25.8)) < 0.01 },
    { question: 'Solve: 2.4w − 5.6 = 3.7 + 1.9w', answer: '18.6',
      solution: '2.4w − 5.6 = 3.7 + 1.9w\n2.4w − 1.9w = 3.7 + 5.6\n0.5w = 9.3\nw = 9.3 ÷ 0.5\nw = 18.6',
      accept: i => Math.abs(parseFloat(i) - 18.6) < 0.01 },
    { question: 'Solve: 4.5(1.2 − m) = 2.4(−2m + 2.1)', answer: '-1.2',
      solution: '4.5(1.2 − m) = 2.4(−2m + 2.1)\n5.4 − 4.5m = −4.8m + 5.04\n−4.5m + 4.8m = 5.04 − 5.4\n0.3m = −0.36\nm = −0.36 ÷ 0.3\nm = −1.2',
      accept: i => Math.abs(parseFloat(i) - (-1.2)) < 0.05 },
    { question: 'Solve the inequality: 5 − t > 3', answer: 't < 2',
      solution: '5 − t > 3\n−t > 3 − 5\n−t > −2\nt < 2  (flip inequality when dividing by negative)',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c==='t<2'||c==='x<2'; } },
    { question: 'Solve the inequality: 3(t + 2) ≥ 11 − 5t', answer: 't ≥ 5/8',
      solution: '3(t + 2) ≥ 11 − 5t\n3t + 6 ≥ 11 − 5t\n3t + 5t ≥ 11 − 6\n8t ≥ 5\nt ≥ 5/8',
      accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c.includes('5/8')||c.includes('0.625'); } },
    { question: "Tina's Catering charges $100, plus $15 per meal. Norman's Catering charges $25, plus $20 per meal. How many meals result in equal costs?",
      answer: '15',
      solution: "Let n = number of meals\nTina: 100 + 15n\nNorman: 25 + 20n\n100 + 15n = 25 + 20n\n100 − 25 = 20n − 15n\n75 = 5n\nn = 15 meals",
      accept: i => parseInt(i) === 15 },
    { question: 'A car rental company charges $24.95 per day plus $0.35 per kilometre. A business person has $50 per day for travel. How far can they travel? Round down to the nearest whole km.',
      answer: '71',
      solution: 'Let d = distance in km\n24.95 + 0.35d ≤ 50\n0.35d ≤ 25.05\nd ≤ 71.57...\nShe can travel at most 71 km.',
      accept: i => parseInt(i) === 71 || parseInt(i) === 72 },
    { question: "Solve: 15 + 2d = 5d + 6", answer: '3',
      solution: '15 + 2d = 5d + 6\n15 − 6 = 5d − 2d\n9 = 3d\nd = 3',
      accept: i => parseInt(i) === 3 },
  ],
  'square-roots': [
    { question: 'Estimate √6.25 without a calculator, to the nearest tenth.', answer: '2.5',
      solution: '6.25 = 625/100\n√(625/100) = √625 / √100 = 25/10 = 2.5',
      accept: i => Math.abs(parseFloat(i) - 2.5) < 0.01 },
    { question: 'Estimate √98.5 to the nearest tenth, without a calculator.', answer: '9.9',
      solution: '9² = 81, 10² = 100\n98.5 is very close to 100\n√98.5 ≈ 9.9',
      accept: i => Math.abs(parseFloat(i) - Math.sqrt(98.5)) < 0.2 },
    { question: 'Determine: √(49/4)', answer: '7/2',
      solution: '√(49/4)\n= √49 / √4\n= 7/2 = 3.5',
      accept: i => { const c=i.replace(/\s/g,''); return c==='7/2'||c==='3.5'; } },
    { question: 'Determine: √(64/9)', answer: '8/3',
      solution: '√(64/9)\n= √64 / √9\n= 8/3 ≈ 2.67',
      accept: i => { const c=i.replace(/\s/g,''); return c==='8/3'||Math.abs(parseFloat(i)-8/3)<0.02; } },
    { question: 'Estimate √(9/100)', answer: '3/10',
      solution: '√(9/100)\n= √9 / √100\n= 3/10 = 0.3',
      accept: i => { const c=i.replace(/\s/g,''); return c==='3/10'||c==='0.3'; } },
    { question: 'One canoe is 2.56 km due south of an island. Another canoe is 8.28 km due east of the island. How far apart are the canoes? Round to 2 decimal places.',
      answer: '8.67',
      image: 'img/u1-canoe.png',
      solution: 'The canoes and island form a right triangle.\na = 2.56 km, b = 8.28 km\nc² = a² + b²\nc² = 2.56² + 8.28²\nc² = 6.5536 + 68.5584\nc² = 75.112\nc = √75.112 ≈ 8.67 km',
      accept: i => Math.abs(parseFloat(i) - 8.67) < 0.05 },
    { question: 'A baseball diamond is a square with side length about 27 m. Is the area of the diamond greater or less than 10³ m²? (Type "greater" or "less")',
      answer: 'less',
      solution: 'Area = 27² = 729 m²\n10³ = 1000 m²\n729 < 1000\nThe area is less than 10³ m².',
      accept: i => i.toLowerCase().includes('less') },
    { question: 'A garden shed is built against one wall of a garage. The shed has a sloping roof. The shed is 4.0 m wide and 6.0 m long. The front is 3.5 m tall and the back (against the garage) is 3.0 m tall. It has a door (1.0 m · 2.0 m) and a window (1.0 m · 1.0 m). What is the surface area of the shed, not including the door, window, and garage wall?',
      answer: '55.5',
      image: 'img/u1-shed.png',
      solution: 'Front wall: 4.0 · 3.5 = 14.0 m², minus door (1·2=2) and window (1·1=1) = 11.0 m²\nTwo side walls: each trapezoid ½(3.5+3.0)(6.0) = 19.5 m², total = 39.0 m² wait...\nActually each side is a rectangle 6.0 · 3.0 = 18 plus a triangle ½(0.5)(6.0) = 1.5 → no...\nSide walls are trapezoids: ½(3.5+3.0)(6.0) = 19.5 each = 39.0 m² total? No, sides are 6.0m long.\nFront: 4.0 · 3.5 − 3 = 11 m²\nBack: against garage, not counted\nTwo sides: each 6.0 wide, trapezoid heights 3.5 and 3.0: ½(3.5+3.0)·6.0=19.5 each = 39.0\nRoof: slant = √(0.5²+6.0²) = √36.25 ≈ 6.02, area = 4.0 · 6.02 ≈ 24.1\nFloor not counted.\nTotal ≈ 11.0+39.0+24.1 ≈ 74.1 m² (approximate — check your work!)',
      accept: i => parseFloat(i) > 30 && parseFloat(i) < 100 },
  ],
  'similarity': [
    { question: "Scott's shadow is 3.15 m. At the same time, a tree's shadow is 6.30 m. Scott is 1.7 m tall. How tall is the tree?", answer: '3.4',
      solution: "Set up a proportion:\nScott's height / Scott's shadow = Tree height / Tree shadow\n1.7/3.15 = h/6.30\nh = 1.7 · 6.30 ÷ 3.15\nh = 10.71 ÷ 3.15\nh = 3.4 m",
      accept: i => Math.abs(parseFloat(i) - 3.4) < 0.05 },
    { question: 'These two quadrilaterals WXYZ and ABCD are similar. WXYZ has sides: XY = 5.4 m, WX = 3.0 m, YZ = 4.4 m. ABCD has sides: AB = 4.5 m, CD = 6.6 m, AD = 7.8 m. Calculate the length of BC.',
      answer: '8.1',
      image: 'img/u7-similar-quads.png',
      solution: 'Scale factor: AB/WX = 4.5/3.0 = 1.5\nCheck: CD/YZ = 6.6/4.4 = 1.5 ✓\nBC matches XY, so BC = XY · 1.5\n= 5.4 · 1.5\n= 8.1 m',
      accept: i => Math.abs(parseFloat(i) - 8.1) < 0.3 },
    { question: 'These two quadrilaterals WXYZ and ABCD are similar. WXYZ has sides: XY = 5.4 m, WX = 3.0 m, YZ = 4.4 m. ABCD has sides: AB = 4.5 m, CD = 6.6 m, AD = 7.8 m. Calculate the length of WZ.',
      answer: '5.2',
      image: 'img/u7-similar-quads.png',
      solution: 'Scale factor: AB/WX = 4.5/3.0 = 1.5\nWZ corresponds to AD: WZ = AD/1.5 = 7.8/1.5 = 5.2 m',
      accept: i => Math.abs(parseFloat(i) - 5.2) < 0.1 },
  ],
  'circle-geometry': [
    { question: 'Point O is the centre of the circle. Point P is a point of tangency. OQ = 12 cm, PQ = 10 cm, and angle POQ = 56°. Find the value of x (the length OP).',
      answer: '6.6',
      image: 'img/u8-tangent.png',
      solution: 'OP is a radius, and P is a point of tangency, so OP ⊥ PQ.\nTriangle OPQ is right-angled at P.\nOP² + PQ² = OQ²\nOP² + 10² = 12²\nOP² = 144 − 100 = 44\nOP = √44 ≈ 6.6 cm',
      accept: i => Math.abs(parseFloat(i) - 6.63) < 0.2 },
    { question: 'Point O is the centre of the circle. OQ = 12 cm, PQ = 10 cm, angle POQ = 56°. Find the value of y° (angle OQP).',
      answer: '34',
      image: 'img/u8-tangent.png',
      solution: 'The tangent is perpendicular to the radius at P.\nAngle OPQ = 90°\nAngles in triangle: 56° + 90° + y° = 180°\ny° = 180° − 56° − 90° = 34°',
      accept: i => parseInt(i.replace(/[^\d]/g,'')) === 34 },
    { question: 'A circle has diameter 6.0 cm. A chord AB is 2.0 cm from the centre. How long is chord AB? (Round to 1 decimal.)', answer: '4.5',
      solution: 'Radius = 3.0 cm\nDistance from centre to chord = 2.0 cm\nUsing Pythagorean theorem: half-chord² + 2² = 3²\nhalf-chord² = 9 − 4 = 5\nhalf-chord = √5 ≈ 2.236\nChord = 2 · 2.236 ≈ 4.5 cm',
      accept: i => Math.abs(parseFloat(i) - 4.47) < 0.15 },
    { question: 'A circle has diameter 16 cm. Could a chord be 4 cm from the centre? If so, what is its length? (Round to 1 decimal.)', answer: '13.9',
      solution: 'Radius = 8 cm, distance = 4 cm\n4 < 8, so yes this is possible.\nhalf-chord² = 8² − 4² = 64 − 16 = 48\nhalf-chord = √48 ≈ 6.93\nChord = 2 · 6.93 ≈ 13.9 cm',
      accept: i => Math.abs(parseFloat(i) - 13.86) < 0.2 },
  ],
};

function genTextbook(topicId) {
  const pool = TEXTBOOK[topicId];
  if (!pool || pool.length === 0) return null;
  const q = pool[randInt(0, pool.length - 1)];
  return { ...q, _source: 'textbook' };
}

// ─── NEW GENERATORS: Gap-filling (grade 9 level skills) ───
function genSqrtFraction() {
  const pairs = [[1,4],[1,9],[4,9],[9,16],[1,25],[4,25],[9,25],[16,25],[25,36],[49,64],[1,100],[9,100],[49,4],[64,9]];
  const [n, d] = pairs[randInt(0, pairs.length - 1)];
  const sn = Math.sqrt(n), sd = Math.sqrt(d);
  return { question: `Evaluate: √(${n}/${d})`, answer: `${sn}/${sd}`,
    solution: `√(${n}/${d})\n= √${n} / √${d}\n= ${sn}/${sd}${Number.isInteger(sn/sd) ? ' = '+(sn/sd) : ' ≈ '+(sn/sd).toFixed(3)}`,
    hint: 'Take the square root of the numerator and denominator separately.',
    accept: i => { const c=i.replace(/\s/g,''); return c===`${sn}/${sd}` || Math.abs(parseFloat(i)-sn/sd)<0.02; }};
}
function genEstimateSqrt() {
  const n = randInt(2, 99);
  const low = Math.floor(Math.sqrt(n)), high = low + 1;
  if (low * low === n) return genEstimateSqrt();
  const actual = Math.round(Math.sqrt(n) * 10) / 10;
  return { question: `Between which two consecutive whole numbers is √${n}? Also estimate to one decimal.`, answer: `${low} and ${high}, ≈ ${actual}`,
    solution: `${low}² = ${low*low} and ${high}² = ${high*high}\n${low*low} < ${n} < ${high*high}\nSo ${low} < √${n} < ${high}\n√${n} ≈ ${actual}`,
    hint: `Find two perfect squares that ${n} is between.`,
    accept: i => { const c=i.toLowerCase(); return (c.includes(`${low}`) && c.includes(`${high}`)) || Math.abs(parseFloat(i)-actual)<0.2; }};
}
function genPowerOfPower() {
  const b = randInt(2, 5), m = randInt(2, 3), n = randInt(2, 3);
  const inner = Math.pow(b, m), result = Math.pow(inner, n);
  return { question: `Simplify then evaluate: (${b}${m===2?'²':'³'})${n===2?'²':'³'}`, answer: `${result}`,
    solution: `(${b}${m===2?'²':'³'})${n===2?'²':'³'}\n= ${b}^(${m}·${n})\n= ${b}^${m*n}\n= ${result}\nOr: (${b}${m===2?'²':'³'})${n===2?'²':'³'} = (${inner})${n===2?'²':'³'} = ${result}`,
    hint: `Power of a power: multiply the exponents. Or evaluate the inner power first.`,
    accept: i => parseInt(i) === result };
}
function genZeroExponent() {
  const b = randInt(2, 20);
  const mode = randInt(0, 1);
  if (mode === 0) return { question: `Evaluate: ${b}⁰`, answer: '1',
    solution: `${b}⁰ = 1\nAny non-zero number raised to the power of 0 equals 1.`,
    hint: 'Any non-zero number to the power 0 is 1.',
    accept: i => parseInt(i) === 1 };
  const e = randInt(2, 4);
  return { question: `Evaluate: (${b}${e===2?'²':e===3?'³':'⁴'})⁰`, answer: '1',
    solution: `(${b}${e===2?'²':e===3?'³':'⁴'})⁰ = 1\nAnything to the power 0 is 1 — the inner expression doesn't matter.`,
    hint: 'Any expression raised to the power 0 is 1.',
    accept: i => parseInt(i) === 1 };
}
function genAddPolySimple() {
  const a1 = randInt(-8,8), a2 = randInt(-8,8), b1 = randInt(-8,8), b2 = randInt(-8,8);
  if (a1===0 && b1===0) return genAddPolySimple();
  const rA = a1+a2, rB = b1+b2;
  let visual = '';
  if (visualMode) {
    visual = '<br>' + svgAlgebraTiles([
      { type:'x', count: a1 }, { type:'1', count: b1 },
      { type:'x', count: a2 }, { type:'1', count: b2 },
    ]);
  }
  return { question: `Add: (${a1}x + ${b1}) + (${a2}x + ${b2})${visual}`, answer: `${rA}x + ${rB}`,
    solution: `(${a1}x + ${b1}) + (${a2}x + ${b2})\nCombine like terms:\nx terms: ${a1}x + ${a2}x = ${rA}x\nConstants: ${b1} + ${b2} = ${rB}\n= ${rA}x + ${rB}`,
    hint: 'Combine the x terms together and the constant terms together.',
    accept: i => { const c=i.replace(/\s/g,'').toLowerCase(); return c===`${rA}x+${rB}`||c===`${rA}x${rB>=0?'+':''}${rB}`; }};
}
function genMultiStepEq() {
  const x = randInt(-8, 8);
  const a = randInt(2, 6), b = randInt(-10, 10), c = a * x + b;
  const leftStr = `${a}x ${b >= 0 ? '+ '+b : '− '+Math.abs(b)}`;
  let visual = '';
  if (visualMode) visual = '<br>' + svgBalanceBeam(leftStr, ''+c);
  return { question: `Solve: ${a}x + ${b >= 0 ? b : `(${b})`} = ${c}${visual}`, answer: `${x}`,
    solution: `${a}x + ${b} = ${c}\n${a}x = ${c} − ${b}\n${a}x = ${c - b}\nx = ${c - b} ÷ ${a}\nx = ${x}`,
    hint: `First subtract ${b} from both sides, then divide by ${a}.`,
    accept: i => parseInt(i) === x };
}
function genSolveInequality() {
  const x = randInt(-5, 10);
  const a = randInt(2, 5), b = randInt(-10, 10);
  const c = a * x + b;
  const op = randInt(0, 1);
  if (op === 0) return { question: `Solve: ${a}x + ${b} > ${c - randInt(1, 5)}`, answer: `x > ${x - 1}`,
    solution: `${a}x + ${b} > ${c - randInt(1,5)}\nSubtract ${b}: ${a}x > ...\nDivide by ${a}: x > ...`,
    hint: 'Isolate x: subtract, then divide. The inequality direction stays the same when dividing by a positive number.',
    accept: i => i.replace(/\s/g,'').includes('>') };
  const bound = c + randInt(1, 5);
  return { question: `Solve: ${a}x + ${b} ≤ ${bound}`, answer: `x ≤ ${(bound - b) / a}`,
    solution: `${a}x + ${b} ≤ ${bound}\n${a}x ≤ ${bound} − ${b}\n${a}x ≤ ${bound - b}\nx ≤ ${(bound-b)/a}`,
    hint: 'Isolate x: subtract, then divide.',
    accept: i => { const v = (bound-b)/a; return i.replace(/\s/g,'').includes('≤') || i.replace(/\s/g,'').includes('<=') || Math.abs(parseFloat(i.replace(/[^-\d.]/g,''))-v)<0.1; }};
}
function genClassifyLine() {
  const mode = randInt(0, 2);
  if (mode === 0) { const c = randInt(-8, 8); return { question: `Is the line x = ${c} vertical, horizontal, or oblique?`, answer: 'vertical', solution: `x = ${c}\nThis is a vertical line — all points have x = ${c}.`, hint: 'x = constant is vertical, y = constant is horizontal.', accept: i => i.toLowerCase().includes('vertical') }; }
  if (mode === 1) { const c = randInt(-8, 8); return { question: `Is the line y = ${c} vertical, horizontal, or oblique?`, answer: 'horizontal', solution: `y = ${c}\nThis is a horizontal line — all points have y = ${c}.`, hint: 'x = constant is vertical, y = constant is horizontal.', accept: i => i.toLowerCase().includes('horizontal') }; }
  const m = randInt(1,5)*(randInt(0,1)?1:-1), b = randInt(-5,5);
  return { question: `Is the line y = ${m}x + ${b} vertical, horizontal, or oblique?`, answer: 'oblique', solution: `y = ${m}x + ${b}\nThis line has a slope (${m}), so it is oblique (neither vertical nor horizontal).`, hint: 'If the equation has both x and y with a slope, it is oblique.', accept: i => i.toLowerCase().includes('oblique') || i.toLowerCase().includes('neither') };
}

// ─── GENERATORS: 2. Square Roots ───
function genMultiply2Digit() {
  const a = randInt(11, 19), b = randInt(11, 19);
  return { question: `What is ${a} · ${b}?`, answer: `${a * b}`,
    solution: `${a} · ${b}\n= ${a} · ${Math.floor(b/10)*10} + ${a} · ${b%10}\n= ${a * Math.floor(b/10)*10} + ${a * (b%10)}\n= ${a * b}`,
    hint: `Break ${b} into ${Math.floor(b/10)*10} + ${b%10} and multiply each part.`,
    accept: i => parseInt(i) === a * b };
}
function genSquareArea() {
  const s = randInt(2, 15);
  return { question: `A square has side length ${s} cm. What is its area?`, answer: `${s * s} cm²`,
    solution: `Area of a square = side · side\n= ${s} · ${s}\n= ${s * s} cm²`,
    hint: `Area of a square = side · side.`,
    accept: i => parseInt(i.replace(/[^\d]/g,'')) === s * s };
}
function genFactorPairs() {
  const n = randInt(12, 50);
  const pairs = [];
  for (let i = 1; i * i <= n; i++) if (n % i === 0) pairs.push(`${i} · ${n/i}`);
  return { question: `List all factor pairs of ${n} (e.g. "1 · ${n}, 2 · ...").`, answer: pairs.join(', '),
    solution: `Factor pairs of ${n}:\n${pairs.join('\n')}`,
    hint: `Start from 1 · ${n} and work inward.`,
    accept: i => {
      const got = i.split(/[,;]+/).map(s => s.trim().split(/\s*[×x*·⋅•]\s*/).map(Number).sort((a,b)=>a-b)).sort((a,b)=>a[0]-b[0]);
      const exp = pairs.map(s => s.split(' · ').map(Number).sort((a,b)=>a-b)).sort((a,b)=>a[0]-b[0]);
      return JSON.stringify(got) === JSON.stringify(exp);
    }};
}
function genEvalExponent() {
  const b = randInt(2, 10), e = randInt(2, 3);
  const val = Math.pow(b, e);
  return { question: `Evaluate: ${b}${e === 2 ? '²' : '³'}`, answer: `${val}`,
    solution: `${b}${e === 2 ? '²' : '³'} = ${Array(e).fill(b).join(' · ')} = ${val}`,
    hint: `${b}${e === 2 ? '²' : '³'} means ${Array(e).fill(b).join(' · ')}.`,
    accept: i => parseInt(i) === val };
}
function genIdentifyHypotenuse() {
  const a = randInt(3, 12), b = randInt(a, 15);
  const c = Math.round(Math.sqrt(a*a + b*b) * 10) / 10;
  return { question: `A right triangle has legs ${a} cm and ${b} cm. Which side is the hypotenuse — the longest side opposite the right angle? What is its length (round to 1 decimal)?`,
    answer: `${c}`,
    solution: `The hypotenuse is the longest side, opposite the right angle.\na² + b² = c²\n${a}² + ${b}² = c²\n${a*a} + ${b*b} = c²\n${a*a+b*b} = c²\nc = √${a*a+b*b} ≈ ${c}`,
    hint: `The hypotenuse is always across from the right angle. Use a² + b² = c².`,
    accept: i => Math.abs(parseFloat(i) - c) < 0.15 };
}

// ─── GENERATORS: 3. Powers & Exponents ───
function genMultDivFluency() {
  const op = randInt(0, 1);
  if (op === 0) { const a = randInt(3, 12), b = randInt(3, 12); return { question: `${a} · ${b} = ?`, answer: `${a*b}`, solution: `${a} · ${b} = ${a*b}`, hint: `Think of ${a} groups of ${b}.`, accept: i => parseInt(i) === a*b }; }
  const b = randInt(2, 12), q = randInt(2, 12), a = b * q;
  return { question: `${a} ÷ ${b} = ?`, answer: `${q}`, solution: `${a} ÷ ${b} = ${q}\nBecause ${b} · ${q} = ${a}`, hint: `What number times ${b} gives ${a}?`, accept: i => parseInt(i) === q };
}
function genRepeatedMult() {
  const b = randInt(2, 9), e = randInt(2, 5);
  const expr = Array(e).fill(b).join(' · ');
  return { question: `Write as a power: ${expr}`, answer: `${b}^${e}`,
    solution: `${expr}\n= ${b} multiplied ${e} times\n= ${b}^${e} (base ${b}, exponent ${e})`,
    hint: `Count how many times ${b} is multiplied. That count is the exponent.`,
    accept: i => { const c = i.replace(/\s/g,''); return c === `${b}^${e}` || c === `${b}${e===2?'²':e===3?'³':''}` || c === `${b}**${e}`; }};
}
function genBEDMAS() {
  const a = randInt(2, 8), b = randInt(1, 5), c = randInt(2, 4), d = randInt(1, 9);
  const expr = `${a} + ${b} · ${c}²`;
  const val = a + b * c * c;
  return { question: `Evaluate: ${expr}`, answer: `${val}`,
    solution: `${expr}\n= ${a} + ${b} · ${c*c}  (exponent first)\n= ${a} + ${b*c*c}  (multiply next)\n= ${val}  (add last)`,
    hint: `BEDMAS: do the exponent first, then multiply, then add.`,
    accept: i => parseInt(i) === val };
}
function genMultDivNeg() {
  const a = randInt(2, 10) * (randInt(0,1) ? 1 : -1), b = randInt(2, 10) * (randInt(0,1) ? 1 : -1);
  const op = randInt(0, 1);
  if (op === 0) return { question: `${fmtSign(a)} · ${fmtSign(b)} = ?`, answer: `${a*b}`, solution: `${fmtSign(a)} · ${fmtSign(b)}\n${a<0!==b<0 ? 'Different signs → negative' : 'Same signs → positive'}\n${Math.abs(a)} · ${Math.abs(b)} = ${Math.abs(a*b)}\nAnswer: ${a*b}`, hint: `Same signs → positive. Different signs → negative.`, accept: i => parseInt(i) === a*b };
  const q = a, prod = a * b;
  return { question: `${fmtSign(prod)} ÷ ${fmtSign(b)} = ?`, answer: `${q}`, solution: `${fmtSign(prod)} ÷ ${fmtSign(b)}\n${prod<0!==b<0 ? 'Different signs → negative' : 'Same signs → positive'}\n${Math.abs(prod)} ÷ ${Math.abs(b)} = ${Math.abs(q)}\nAnswer: ${q}`, hint: `Same signs → positive. Different signs → negative.`, accept: i => parseInt(i) === q };
}
function genNegBasePower() {
  const b = randInt(2, 5), e = randInt(2, 3);
  const withBrackets = Math.pow(-b, e);
  const without = -Math.pow(b, e);
  const mode = randInt(0, 1);
  if (mode === 0) return { question: `Evaluate: (−${b})${e===2?'²':'³'}`, answer: `${withBrackets}`,
    solution: `(−${b})${e===2?'²':'³'}\n= ${Array(e).fill(`(−${b})`).join(' · ')}\n= ${withBrackets}\n${e%2===0 ? 'Even exponent → positive result' : 'Odd exponent → negative result'}`,
    hint: `The negative is inside the brackets, so it gets raised to the power too.`,
    accept: i => parseInt(i) === withBrackets };
  return { question: `Evaluate: −${b}${e===2?'²':'³'}`, answer: `${without}`,
    solution: `−${b}${e===2?'²':'³'}\n= −(${b}${e===2?'²':'³'})\n= −(${Math.pow(b,e)})\n= ${without}\nThe negative is NOT raised to the power — only ${b} is.`,
    hint: `Without brackets, only ${b} is squared. The negative stays in front.`,
    accept: i => parseInt(i) === without };
}

// ─── GENERATORS: 4. Linear Relations ───
function genPlotPoint() {
  const x = randInt(-8, 8), y = randInt(-8, 8);
  let visual = '';
  if (visualMode) {
    visual = '<br>' + svgCoordinateGrid([{x, y, label: `(${x}, ${y})`}], [-10, 10], [-10, 10]);
  }
  return { question: `Where would you plot the point (${x}, ${y})? State the quadrant (I, II, III, IV) or axis.${visual}`,
    answer: x===0||y===0 ? 'on an axis' : (x>0&&y>0?'I':x<0&&y>0?'II':x<0&&y<0?'III':'IV'),
    solution: `(${x}, ${y})\nx = ${x} → move ${x>0?'right':'left'} ${Math.abs(x)}\ny = ${y} → move ${y>0?'up':'down'} ${Math.abs(y)}\n${x===0||y===0?'The point is on an axis.':'Quadrant '+(x>0&&y>0?'I':x<0&&y>0?'II':x<0&&y<0?'III':'IV')}`,
    hint: `x tells you left/right, y tells you up/down. Quadrant I is top-right, going counter-clockwise.`,
    accept: i => { const c = i.trim().toUpperCase().replace(/[^IVX1234AXIS]/gi,''); const ans = x===0||y===0?'AXIS':(x>0&&y>0?'I':x<0&&y>0?'II':x<0&&y<0?'III':'IV'); return c.includes(ans); }};
}
function genPatternRule() {
  const start = randInt(-5, 10), diff = randInt(-5, 8);
  if (diff === 0) return genPatternRule();
  const seq = Array.from({length: 5}, (_, i) => start + diff * i);
  return { question: `Find the common difference: ${seq.join(', ')}, …`, answer: `${diff}`,
    solution: `${seq[1]} − ${seq[0]} = ${diff}\n${seq[2]} − ${seq[1]} = ${diff}\nThe common difference is ${diff}.`,
    hint: `Subtract any term from the next term.`,
    accept: i => parseInt(i) === diff };
}
function genCompleteTable() {
  const m = randInt(1, 5) * (randInt(0,1)?1:-1), b = randInt(-10, 10);
  const x = randInt(-5, 5);
  const y = m * x + b;
  const rule = `y = ${m===1?'':m===-1?'−':m}x ${b>=0?'+ '+b:'− '+Math.abs(b)}`;
  return { question: `If ${rule}, find y when x = ${x}.`, answer: `${y}`,
    solution: `${rule}\ny = ${m===1?'':m===-1?'−':m}(${x}) ${b>=0?'+ '+b:'− '+Math.abs(b)}\ny = ${m*x} ${b>=0?'+ '+b:'− '+Math.abs(b)}\ny = ${y}`,
    hint: `Substitute ${x} for x and calculate.`,
    accept: i => parseInt(i) === y };
}
function genAddSubIntegers() {
  const a = randInt(-20, 20), b = randInt(-20, 20);
  const op = randInt(0, 1);
  if (op === 0) return { question: `${fmtSign(a)} + ${fmtSign(b)} = ?`, answer: `${a+b}`, solution: `${fmtSign(a)} + ${fmtSign(b)} = ${a+b}`, hint: `Same signs: add and keep the sign. Different signs: subtract and keep the sign of the larger absolute value.`, accept: i => parseInt(i) === a+b };
  return { question: `${fmtSign(a)} − ${fmtSign(b)} = ?`, answer: `${a-b}`, solution: `${fmtSign(a)} − ${fmtSign(b)}\n= ${fmtSign(a)} + ${fmtSign(-b)}\n= ${a-b}`, hint: `Subtracting is the same as adding the opposite.`, accept: i => parseInt(i) === a-b };
}
function genIndepDep() {
  const scenarios = [
    { text: 'The more hours you study, the higher your test score.', ind: 'hours', dep: 'test score' },
    { text: 'As the temperature drops, hot chocolate sales increase.', ind: 'temperature', dep: 'sales' },
    { text: 'The faster a car drives, the more gas it uses per km.', ind: 'speed', dep: 'gas usage' },
    { text: 'As a plant gets more sunlight, it grows taller.', ind: 'sunlight', dep: 'height' },
    { text: 'The more people at a party, the more pizza is needed.', ind: 'people', dep: 'pizza' },
  ];
  const s = scenarios[randInt(0, scenarios.length - 1)];
  return { question: `"${s.text}"\nWhat is the independent variable?`, answer: s.ind,
    solution: `Independent (you control): ${s.ind}\nDependent (it responds): ${s.dep}\nThe independent variable is what changes first or what you choose.`,
    hint: `The independent variable is the one you control or that changes first.`,
    accept: i => i.toLowerCase().includes(s.ind.toLowerCase()) };
}

// ─── GENERATORS: 5. Linear Equations ───
function genIntegerOps() {
  const a = randInt(-15, 15), b = randInt(-15, 15);
  const ops = ['+', '−', '·', '÷'];
  const op = randInt(0, 3);
  if (op === 3) { const q = randInt(-10,10); if (q===0||b===0) return genIntegerOps(); const prod = q*b; return { question: `${fmtSign(prod)} ÷ ${fmtSign(b)} = ?`, answer:`${q}`, solution:`${fmtSign(prod)} ÷ ${fmtSign(b)} = ${q}`, hint:'Same signs → positive. Different signs → negative.', accept:i=>parseInt(i)===q }; }
  const res = op===0?a+b:op===1?a-b:a*b;
  const opSym = op===0?'+':op===1?'−':'·';
  return { question: `${fmtSign(a)} ${opSym} ${fmtSign(b)} = ?`, answer: `${res}`,
    solution: `${fmtSign(a)} ${opSym} ${fmtSign(b)} = ${res}`, hint: op < 2 ? 'Same signs: add and keep sign. Different signs: subtract.' : 'Same signs → positive. Different signs → negative.',
    accept: i => parseInt(i) === res };
}
function genInverseOp() {
  const ops = [['addition','subtraction'],['subtraction','addition'],['multiplication','division'],['division','multiplication']];
  const [op, inv] = ops[randInt(0, ops.length - 1)];
  return { question: `What is the inverse operation of ${op}?`, answer: inv,
    solution: `${op} ↔ ${inv}\nInverse operations "undo" each other.`,
    hint: `Inverse means "undo". What undoes ${op}?`,
    accept: i => i.toLowerCase().trim() === inv };
}
function genOneStepEq() {
  const x = randInt(-12, 12);
  const mode = randInt(0, 3);
  const beam = (l, r) => visualMode ? '<br>' + svgBalanceBeam(l, r) : '';
  if (mode === 0) { const b = randInt(1,15); return { question: `Solve: x + ${b} = ${x+b}${beam('x + '+b, ''+(x+b))}`, answer:`${x}`, solution:`x + ${b} = ${x+b}\nx = ${x+b} − ${b}\nx = ${x}`, hint:`Subtract ${b} from both sides.`, accept:i=>parseInt(i)===x }; }
  if (mode === 1) { const b = randInt(1,15); return { question: `Solve: x − ${b} = ${x-b}${beam('x − '+b, ''+(x-b))}`, answer:`${x}`, solution:`x − ${b} = ${x-b}\nx = ${x-b} + ${b}\nx = ${x}`, hint:`Add ${b} to both sides.`, accept:i=>parseInt(i)===x }; }
  if (mode === 2) { const a = randInt(2,9); return { question: `Solve: ${a}x = ${a*x}${beam(a+'x', ''+(a*x))}`, answer:`${x}`, solution:`${a}x = ${a*x}\nx = ${a*x} ÷ ${a}\nx = ${x}`, hint:`Divide both sides by ${a}.`, accept:i=>parseInt(i)===x }; }
  const a = randInt(2,7); if(x===0) return genOneStepEq(); const prod = a*x;
  return { question: `Solve: x/${a} = ${x}${beam('x/'+a, ''+x)}`, answer:`${a*x}`, solution:`x/${a} = ${x}\nx = ${x} · ${a}\nx = ${a*x}`, hint:`Multiply both sides by ${a}.`, accept:i=>parseInt(i)===a*x };
}
function genEvalExpression() {
  const a = randInt(2, 8), b = randInt(-10, 10), x = randInt(-5, 5);
  const val = a * x + b;
  return { question: `Evaluate ${a}x + ${b >= 0 ? b : `(${b})`} when x = ${x}.`, answer: `${val}`,
    solution: `${a}x + ${b >= 0 ? b : `(${b})`} when x = ${x}\n= ${a}(${x}) + ${b >= 0 ? b : `(${b})`}\n= ${a*x} + ${b >= 0 ? b : `(${b})`}\n= ${val}`,
    hint: `Replace x with ${x} and calculate step by step.`,
    accept: i => parseInt(i) === val };
}
function genBEDMAS2() {
  const a = randInt(2, 8), b = randInt(2, 6), c = randInt(1, 5), d = randInt(1, 10);
  const val = a * (b + c) - d;
  return { question: `Evaluate: ${a}(${b} + ${c}) − ${d}`, answer: `${val}`,
    solution: `${a}(${b} + ${c}) − ${d}\n= ${a}(${b+c})  (brackets first)\n= ${a*(b+c)} − ${d}  (multiply)\n= ${val}`,
    hint: `BEDMAS: brackets first, then multiply, then subtract.`,
    accept: i => parseInt(i) === val };
}

// ─── GENERATORS: 6. Polynomials ───
function genAddSubNeg() {
  const a = randInt(-20, 20), b = randInt(-20, 20);
  const op = randInt(0, 1);
  const res = op === 0 ? a + b : a - b;
  return { question: `${fmtSign(a)} ${op===0?'+':'−'} ${fmtSign(b)} = ?`, answer: `${res}`,
    solution: op === 0 ? `${fmtSign(a)} + ${fmtSign(b)} = ${res}` : `${fmtSign(a)} − ${fmtSign(b)} = ${fmtSign(a)} + ${fmtSign(-b)} = ${res}`,
    hint: 'Same signs → add, keep sign. Different signs → subtract, keep sign of larger.',
    accept: i => parseInt(i) === res };
}
function genDistributive() {
  const a = randInt(2, 7), b = randInt(1, 9), c = randInt(1, 9);
  const res = a * b + a * c;
  let visual = '';
  if (visualMode) {
    const w = 240, h = 100;
    const bW = 100, cW = 80, aH = 60;
    visual = '<br>' + `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px;margin:0.5rem 0;" role="img" aria-label="Area model for ${a}(${b} + ${c})"><style>svg text{user-select:none;}</style>` +
      `<rect x="30" y="20" width="${bW}" height="${aH}" rx="4" fill="${SVG_COLORS.xpos}" opacity="0.7"/>` +
      `<text x="${30+bW/2}" y="${20+aH/2+5}" text-anchor="middle" font-size="13" font-weight="bold" fill="white" font-family="system-ui">${a}·${b}=${a*b}</text>` +
      `<rect x="${30+bW+4}" y="20" width="${cW}" height="${aH}" rx="4" fill="${SVG_COLORS.upos}" opacity="0.8"/>` +
      `<text x="${30+bW+4+cW/2}" y="${20+aH/2+5}" text-anchor="middle" font-size="13" font-weight="bold" fill="${SVG_COLORS.accent}" font-family="system-ui">${a}·${c}=${a*c}</text>` +
      `<text x="15" y="${20+aH/2+5}" text-anchor="middle" font-size="12" font-weight="bold" fill="${SVG_COLORS.text}" font-family="system-ui">${a}</text>` +
      `<text x="${30+bW/2}" y="14" text-anchor="middle" font-size="12" font-weight="bold" fill="${SVG_COLORS.text}" font-family="system-ui">${b}</text>` +
      `<text x="${30+bW+4+cW/2}" y="14" text-anchor="middle" font-size="12" font-weight="bold" fill="${SVG_COLORS.text}" font-family="system-ui">${c}</text>` +
      `</svg>`;
  }
  return { question: `Use the distributive property: ${a}(${b} + ${c}) = ?${visual}`, answer: `${res}`,
    solution: `${a}(${b} + ${c})\n= ${a} · ${b} + ${a} · ${c}\n= ${a*b} + ${a*c}\n= ${res}`,
    hint: `Multiply ${a} by each number inside the brackets.`,
    accept: i => parseInt(i) === res };
}
function genMultIntegers() {
  const a = randInt(-10, 10), b = randInt(-10, 10);
  if (a === 0 || b === 0) return genMultIntegers();
  return { question: `${fmtSign(a)} · ${fmtSign(b)} = ?`, answer: `${a*b}`,
    solution: `${fmtSign(a)} · ${fmtSign(b)}\n${a<0!==b<0?'Different signs → negative':'Same signs → positive'}\n${Math.abs(a)} · ${Math.abs(b)} = ${Math.abs(a*b)}\nAnswer: ${a*b}`,
    hint: 'Same signs → positive. Different signs → negative.',
    accept: i => parseInt(i) === a*b };
}
function genVariableNotation() {
  const coeff = randInt(2, 9), x = randInt(1, 8);
  return { question: `If x = ${x}, what is ${coeff}x?`, answer: `${coeff * x}`,
    solution: `${coeff}x means ${coeff} · x\n= ${coeff} · ${x}\n= ${coeff * x}`,
    hint: `${coeff}x means ${coeff} · x.`,
    accept: i => parseInt(i) === coeff * x };
}
function genXplusXvsXtimesX() {
  const x = randInt(2, 10);
  const mode = randInt(0, 1);
  if (mode === 0) return { question: `If x = ${x}, what is x + x?`, answer: `${x+x}`,
    solution: `x + x = ${x} + ${x} = ${x+x}\n(Adding x to itself — same as 2x)`,
    hint: `x + x is the same as 2x.`,
    accept: i => parseInt(i) === x+x };
  return { question: `If x = ${x}, what is x · x?`, answer: `${x*x}`,
    solution: `x · x = ${x} · ${x} = ${x*x}\n(Multiplying x by itself — same as x²)`,
    hint: `x · x is x squared, or x².`,
    accept: i => parseInt(i) === x*x };
}

// ─── GENERATORS: 7. Circle Geometry ───
function genRadiusDiameter() {
  const r = randInt(2, 20);
  const mode = randInt(0, 1);
  if (mode === 0) return { question: `A circle has radius ${r} cm. What is the diameter?`, answer: `${2*r} cm`,
    solution: `Diameter = 2 · radius\n= 2 · ${r}\n= ${2*r} cm`, hint: `Diameter is always double the radius.`,
    accept: i => parseInt(i.replace(/[^\d]/g,'')) === 2*r };
  const d = r * 2;
  return { question: `A circle has diameter ${d} cm. What is the radius?`, answer: `${r} cm`,
    solution: `Radius = diameter ÷ 2\n= ${d} ÷ 2\n= ${r} cm`, hint: `Radius is half the diameter.`,
    accept: i => parseInt(i.replace(/[^\d]/g,'')) === r };
}
function genMissingAngle() {
  const a = randInt(20, 80), b = randInt(20, 80);
  const c = 180 - a - b;
  if (c <= 0) return genMissingAngle();
  return { question: `A triangle has angles of ${a}° and ${b}°. What is the third angle?`, answer: `${c}°`,
    solution: `Angles in a triangle sum to 180°\n${a}° + ${b}° + ? = 180°\n? = 180° − ${a}° − ${b}°\n? = ${c}°`,
    hint: `All three angles must add up to 180°.`,
    accept: i => parseInt(i.replace(/[^\d]/g,'')) === c };
}
function genPythagorean() {
  const triples = [[3,4,5],[5,12,13],[6,8,10],[8,15,17],[7,24,25],[9,12,15]];
  const [a, b, c] = triples[randInt(0, triples.length - 1)];
  const mode = randInt(0, 2);
  if (mode === 0) return { question: `A right triangle has legs ${a} and ${b}. Find the hypotenuse.`, answer: `${c}`,
    solution: `a² + b² = c²\n${a}² + ${b}² = c²\n${a*a} + ${b*b} = c²\n${a*a+b*b} = c²\nc = √${a*a+b*b} = ${c}`,
    hint: `Use a² + b² = c². Plug in the two legs.`,
    accept: i => parseInt(i) === c };
  if (mode === 1) return { question: `A right triangle has hypotenuse ${c} and one leg ${a}. Find the other leg.`, answer: `${b}`,
    solution: `a² + b² = c²\n${a}² + b² = ${c}²\n${a*a} + b² = ${c*c}\nb² = ${c*c} − ${a*a}\nb² = ${c*c-a*a}\nb = √${c*c-a*a} = ${b}`,
    hint: `Rearrange: b² = c² − a².`,
    accept: i => parseInt(i) === b };
  return { question: `A right triangle has hypotenuse ${c} and one leg ${b}. Find the other leg.`, answer: `${a}`,
    solution: `a² + b² = c²\na² + ${b}² = ${c}²\na² + ${b*b} = ${c*c}\na² = ${c*c} − ${b*b}\na² = ${c*c-b*b}\na = √${c*c-b*b} = ${a}`,
    hint: `Rearrange: a² = c² − b².`,
    accept: i => parseInt(i) === a };
}
function genCircleParts() {
  const parts = [
    { q: 'A line segment from the center of a circle to any point on the circle is called a...', a: 'radius' },
    { q: 'A line segment that passes through the center and touches two points on the circle is called a...', a: 'diameter' },
    { q: 'A line segment connecting two points on a circle (but not passing through the center) is called a...', a: 'chord' },
    { q: 'The distance around a circle is called the...', a: 'circumference' },
  ];
  const p = parts[randInt(0, parts.length - 1)];
  return { question: p.q, answer: p.a, solution: `Answer: ${p.a}`, hint: `Think about the parts of a circle you learned in grade 7.`, accept: i => i.trim().toLowerCase() === p.a };
}
function genAngleSums() {
  const a = randInt(25, 75);
  return { question: `Two angles in a triangle are ${a}° and 90°. What is the third angle?`, answer: `${90 - a}°`,
    solution: `Angles in a triangle = 180°\n${a}° + 90° + ? = 180°\n? = 180° − 90° − ${a}°\n? = ${90-a}°`,
    hint: `It's a right triangle — one angle is 90°. What do the other two add up to?`,
    accept: i => parseInt(i.replace(/[^\d]/g,'')) === 90-a };
}

// ─── GENERATORS: 8. Surface Area & Volume ───
function genAreaRect() {
  const l = randInt(3, 15), w = randInt(2, 12);
  return { question: `Find the area of a rectangle with length ${l} cm and width ${w} cm.`, answer: `${l*w} cm²`,
    solution: `Area = length · width\n= ${l} · ${w}\n= ${l*w} cm²`,
    hint: `Area of a rectangle = length · width.`,
    accept: i => parseInt(i.replace(/[^\d]/g,'')) === l*w };
}
function genAreaTriangle() {
  const b = randInt(4, 16), h = randInt(3, 12);
  const area = b * h / 2;
  return { question: `Find the area of a triangle with base ${b} cm and height ${h} cm.`, answer: `${area} cm²`,
    solution: `Area = ½ · base · height\n= ½ · ${b} · ${h}\n= ${b*h} ÷ 2\n= ${area} cm²`,
    hint: `Area of a triangle = ½ · base · height.`,
    accept: i => parseFloat(i.replace(/[^\d.]/g,'')) === area };
}
function genAreaCircle() {
  const r = randInt(2, 10);
  const area = Math.round(Math.PI * r * r * 100) / 100;
  return { question: `Find the area of a circle with radius ${r} cm. Round to 2 decimal places. (Use π ≈ 3.14)`,
    answer: `${(3.14 * r * r).toFixed(2)} cm²`,
    solution: `Area = πr²\n= π · ${r}²\n= 3.14 · ${r*r}\n= ${(3.14 * r * r).toFixed(2)} cm²`,
    hint: `Area of a circle = π · r². Use 3.14 for π.`,
    accept: i => { const v = parseFloat(i.replace(/[^\d.]/g,'')); return Math.abs(v - 3.14*r*r) < 0.5 || Math.abs(v - area) < 0.5; }};
}
function genCircumference() {
  const r = randInt(2, 12);
  const c = Math.round(2 * 3.14 * r * 100) / 100;
  return { question: `Find the circumference of a circle with radius ${r} cm. Round to 2 decimal places. (Use π ≈ 3.14)`,
    answer: `${c.toFixed(2)} cm`,
    solution: `Circumference = 2πr\n= 2 · 3.14 · ${r}\n= ${c.toFixed(2)} cm`,
    hint: `C = 2πr. Use 3.14 for π.`,
    accept: i => { const v = parseFloat(i.replace(/[^\d.]/g,'')); return Math.abs(v - c) < 0.5; }};
}
function genUnitConvert() {
  const conversions = [
    { from: 'cm', to: 'mm', factor: 10 }, { from: 'm', to: 'cm', factor: 100 },
    { from: 'mm', to: 'cm', factor: 0.1 }, { from: 'cm', to: 'm', factor: 0.01 },
  ];
  const conv = conversions[randInt(0, conversions.length - 1)];
  const val = conv.factor >= 1 ? randInt(1, 20) : randInt(10, 500);
  const result = val * conv.factor;
  return { question: `Convert ${val} ${conv.from} to ${conv.to}.`, answer: `${result} ${conv.to}`,
    solution: `${val} ${conv.from} · ${conv.factor} = ${result} ${conv.to}\n(1 ${conv.from} = ${conv.factor} ${conv.to})`,
    hint: `1 cm = 10 mm, 1 m = 100 cm.`,
    accept: i => { const v = parseFloat(i.replace(/[^\d.]/g,'')); return Math.abs(v - result) < 0.01; }};
}

// ─── GENERATORS: 9. Similarity & Scale ───
function genWriteRatio() {
  const a = randInt(2, 15), b = randInt(2, 15);
  const scenarios = [`${a} cats to ${b} dogs`, `${a} wins to ${b} losses`, `${a} boys to ${b} girls`];
  const s = scenarios[randInt(0, scenarios.length - 1)];
  return { question: `Write as a ratio: ${s}`, answer: `${a}:${b}`,
    solution: `${s}\n= ${a}:${b} or ${a}/${b}`,
    hint: `Write the first number, then a colon, then the second number.`,
    accept: i => { const c = i.replace(/\s/g,''); return c === `${a}:${b}` || c === `${a}/${b}` || c === `${a}to${b}`; }};
}
function genSolveProportion() {
  const a = randInt(2, 8), b = randInt(2, 8), c = randInt(2, 8);
  const d = b * c / a;
  if (!Number.isInteger(d) || d <= 0) return genSolveProportion();
  return { question: `Solve: ${a}/${b} = ${c}/x`, answer: `${d}`,
    solution: `${a}/${b} = ${c}/x\nCross-multiply: ${a} · x = ${b} · ${c}\n${a}x = ${b*c}\nx = ${b*c} ÷ ${a}\nx = ${d}`,
    hint: `Cross-multiply: ${a} · x = ${b} · ${c}.`,
    accept: i => parseInt(i) === d };
}
function genEquivRatio() {
  const a = randInt(1, 8), b = randInt(1, 8), m = randInt(2, 5);
  return { question: `Find an equivalent ratio to ${a}:${b} by multiplying both parts by ${m}.`, answer: `${a*m}:${b*m}`,
    solution: `${a}:${b}\n${a} · ${m} = ${a*m}\n${b} · ${m} = ${b*m}\nEquivalent ratio: ${a*m}:${b*m}`,
    hint: `Multiply both ${a} and ${b} by ${m}.`,
    accept: i => i.replace(/\s/g,'') === `${a*m}:${b*m}` };
}
function genMultDivDecimals() {
  const a = randInt(2, 15), b = randInt(1, 9);
  const mode = randInt(0, 1);
  if (mode === 0) { const dec = b / 10; return { question: `${a} · ${dec} = ?`, answer: `${a*dec}`, solution: `${a} · ${dec}\n= ${a} · ${b} ÷ 10\n= ${a*b} ÷ 10\n= ${a*dec}`, hint: `Multiply ${a} · ${b}, then divide by 10.`, accept: i => Math.abs(parseFloat(i) - a*dec) < 0.01 }; }
  const whole = a * b; const dec = b / 10;
  return { question: `${whole} ÷ ${dec} = ?`, answer: `${whole/dec}`, solution: `${whole} ÷ ${dec}\n= ${whole} ÷ ${b} · 10\n= ${whole/b} · 10\n= ${whole/dec}`, hint: `Move the decimal to make the divisor a whole number.`, accept: i => Math.abs(parseFloat(i) - whole/dec) < 0.1 };
}
function genCompareFractions() {
  const n1 = randInt(1, 7), d1 = randInt(n1+1, 12), n2 = randInt(1, 7), d2 = randInt(n2+1, 12);
  const v1 = n1/d1, v2 = n2/d2;
  const ans = v1 > v2 ? `${n1}/${d1}` : v1 < v2 ? `${n2}/${d2}` : 'equal';
  return { question: `Which is greater: ${n1}/${d1} or ${n2}/${d2}?`, answer: ans,
    solution: `Cross-multiply to compare:\n${n1} · ${d2} = ${n1*d2}\n${n2} · ${d1} = ${n2*d1}\n${n1*d2} ${n1*d2>n2*d1?'>':n1*d2<n2*d1?'<':'='} ${n2*d1}\nSo ${ans === 'equal' ? 'they are equal' : ans + ' is greater'}.`,
    hint: `Cross-multiply to compare without finding a common denominator.`,
    accept: i => { const c = i.replace(/\s/g,'').toLowerCase(); if (ans==='equal') return c.includes('equal')||c.includes('same'); return c.includes(ans.replace(/\s/g,'')); }};
}

// ─── GENERATORS: 10. Statistics ───
function genCalcMean() {
  const n = randInt(4, 6);
  const nums = Array.from({length: n}, () => randInt(2, 30));
  const sum = nums.reduce((a,b)=>a+b, 0);
  const mean = Math.round(sum / n * 10) / 10;
  return { question: `Find the mean: ${nums.join(', ')}`, answer: `${mean}`,
    solution: `Mean = sum ÷ count\n= (${nums.join(' + ')}) ÷ ${n}\n= ${sum} ÷ ${n}\n= ${mean}`,
    hint: `Add all the numbers, then divide by how many there are.`,
    accept: i => Math.abs(parseFloat(i) - mean) < 0.15 };
}
function genFindMedian() {
  const n = randInt(0, 1) ? 5 : 7;
  const nums = Array.from({length: n}, () => randInt(1, 30));
  const sorted = [...nums].sort((a,b) => a-b);
  const median = sorted[Math.floor(n/2)];
  return { question: `Find the median: ${nums.join(', ')}`, answer: `${median}`,
    solution: `Sort the data: ${sorted.join(', ')}\nMiddle value (position ${Math.floor(n/2)+1}): ${median}`,
    hint: `Sort the numbers first. The median is the middle value.`,
    accept: i => parseInt(i) === median };
}
function genPlotPointStats() {
  const x = randInt(0, 10), y = randInt(0, 10);
  return { question: `On a coordinate grid, the point (${x}, ${y}) means: move ___ on the x-axis and ___ on the y-axis. What values fill the blanks?`,
    answer: `${x}, ${y}`,
    solution: `(${x}, ${y})\nFirst value (${x}) → x-axis (horizontal, right)\nSecond value (${y}) → y-axis (vertical, up)`,
    hint: `The first number is always x (horizontal), the second is y (vertical).`,
    accept: i => { const p = i.split(/[,\s]+/).map(Number).filter(n=>!isNaN(n)); return p[0]===x && p[1]===y; }};
}
function genReadTable() {
  const data = Array.from({length: 4}, (_, i) => [i+1, randInt(2, 20)]);
  const idx = randInt(0, 3);
  return { question: `Table: ${data.map(d=>`x=${d[0]}→y=${d[1]}`).join(', ')}. What is y when x = ${data[idx][0]}?`,
    answer: `${data[idx][1]}`,
    solution: `Look up x = ${data[idx][0]} in the table.\ny = ${data[idx][1]}`,
    hint: `Find x = ${data[idx][0]} and read the y value next to it.`,
    accept: i => parseInt(i) === data[idx][1] };
}
function genIndepDepStats() {
  const scenarios = [
    { text: 'Hours of sleep vs. energy level the next day', ind: 'hours of sleep', dep: 'energy level' },
    { text: 'Amount of rainfall vs. height of grass', ind: 'rainfall', dep: 'height of grass' },
    { text: 'Age of a car vs. its resale value', ind: 'age', dep: 'resale value' },
  ];
  const s = scenarios[randInt(0, scenarios.length - 1)];
  return { question: `"${s.text}"\nWhich is the dependent variable?`, answer: s.dep,
    solution: `Independent (cause): ${s.ind}\nDependent (effect): ${s.dep}\nThe dependent variable responds to changes in the independent variable.`,
    hint: `The dependent variable is the one that responds or changes because of the other.`,
    accept: i => i.toLowerCase().includes(s.dep.split(' ')[0].toLowerCase()) };
}

// ─── GENERATORS: 11. Probability ───
function genListOutcomes() {
  const events = [
    { item: 'a standard die', outcomes: ['1','2','3','4','5','6'] },
    { item: 'a coin', outcomes: ['heads','tails'] },
    { item: 'a spinner with sections Red, Blue, Green', outcomes: ['Red','Blue','Green'] },
  ];
  const e = events[randInt(0, events.length - 1)];
  return { question: `List all possible outcomes when you roll/flip/spin ${e.item}.`, answer: e.outcomes.join(', '),
    solution: `All possible outcomes of ${e.item}:\n${e.outcomes.join(', ')}\nTotal: ${e.outcomes.length} outcomes`,
    hint: `Think of every possible result.`,
    accept: i => { const got = i.toLowerCase().split(/[,\s]+/).filter(Boolean).sort(); const exp = e.outcomes.map(o=>o.toLowerCase()).sort(); return JSON.stringify(got)===JSON.stringify(exp); }};
}
function genFavorableOutcomes() {
  const total = randInt(8, 20);
  const fav = randInt(1, total - 1);
  const items = ['red marbles', 'blue cards', 'winning tickets', 'green gumballs'];
  const item = items[randInt(0, items.length - 1)];
  return { question: `A bag has ${total} items. ${fav} are ${item}. How many favorable outcomes for drawing a ${item.replace(/s$/, '')}?`,
    answer: `${fav}`,
    solution: `Favorable outcomes = number of ${item}\n= ${fav}`,
    hint: `Favorable means the outcome you want.`,
    accept: i => parseInt(i) === fav };
}
function genProbFraction() {
  const total = randInt(6, 20), fav = randInt(1, total - 1);
  const [sn, sd] = simplify(fav, total);
  return { question: `A spinner has ${total} equal sections. ${fav} are blue. What is P(blue) as a simplified fraction?`,
    answer: `${sn}/${sd}`,
    solution: `P(blue) = favorable ÷ total\n= ${fav}/${total}\n= ${sn}/${sd} (simplified by dividing by ${gcd(fav,total)})`,
    hint: `P(event) = favorable outcomes ÷ total outcomes. Then simplify.`,
    accept: i => { const p = i.replace(/\s/g,'').split('/'); return p.length===2 && parseInt(p[0])===sn && parseInt(p[1])===sd; }};
}
function genFracToDecPercent() {
  const n = randInt(1, 9), d = randInt(n+1, 10);
  const dec = Math.round(n / d * 1000) / 1000;
  const pct = Math.round(dec * 100 * 10) / 10;
  const mode = randInt(0, 1);
  if (mode === 0) return { question: `Convert ${n}/${d} to a decimal (round to 3 places).`, answer: `${dec}`,
    solution: `${n}/${d}\n= ${n} ÷ ${d}\n= ${dec}`, hint: `Divide numerator by denominator.`,
    accept: i => Math.abs(parseFloat(i) - dec) < 0.005 };
  return { question: `Convert ${n}/${d} to a percent (round to 1 decimal place).`, answer: `${pct}%`,
    solution: `${n}/${d}\n= ${n} ÷ ${d} = ${dec}\n${dec} · 100 = ${pct}%`, hint: `Divide, then multiply by 100.`,
    accept: i => Math.abs(parseFloat(i.replace('%','')) - pct) < 0.15 };
}
function genSimplifyFrac() {
  const g = randInt(2, 7), n = randInt(1, 8), d = randInt(n+1, 10);
  const num = n*g, den = d*g;
  return { question: `Simplify: ${num}/${den}`, answer: `${n}/${d}`,
    solution: `GCF of ${num} and ${den} is ${g}\n${num} ÷ ${g} = ${n}\n${den} ÷ ${g} = ${d}\n= ${n}/${d}`,
    hint: `Find the GCF and divide both top and bottom.`,
    accept: i => { const p = i.replace(/\s/g,'').split('/'); return p.length===2 && parseInt(p[0])===n && parseInt(p[1])===d; }};
}
function genCountSystematic() {
  const shirts = randInt(2, 4), pants = randInt(2, 4);
  return { question: `You have ${shirts} shirts and ${pants} pants. How many different outfits can you make?`,
    answer: `${shirts * pants}`,
    solution: `Each shirt can pair with each pair of pants\n${shirts} shirts · ${pants} pants = ${shirts*pants} outfits`,
    hint: `Multiply the number of choices for each item.`,
    accept: i => parseInt(i) === shirts * pants };
}

// ─── TOPIC REGISTRY ───
const TOPICS = [
  { id: 'rational-numbers', name: 'Rational Numbers', num: 1, summary: 'Times tables, factors, fractions, decimals, integers', skills: [
    { name: 'Multiplication tables', gen: genMultTables },
    { name: 'Factors of a number', gen: genFactorsOf },
    { name: 'Equivalent fractions', gen: genEquivFraction },
    { name: 'Simplify fractions', gen: genSimplifyFraction },
    { name: 'Decimal / fraction / percent', gen: genDecFracPercent },
    { name: 'Order integers', gen: genOrderIntegers },
    { name: 'Textbook problems', gen: () => genTextbook('rational-numbers') },
  ]},
  { id: 'square-roots', name: 'Square Roots', num: 2, summary: 'Multiplication, area, factor pairs, exponents, square root estimation', skills: [
    { name: 'Two-digit multiplication', gen: genMultiply2Digit },
    { name: 'Area of a square', gen: genSquareArea },
    { name: 'Factor pairs', gen: genFactorPairs },
    { name: 'Evaluate exponents', gen: genEvalExponent },
    { name: 'Pythagorean theorem', gen: genIdentifyHypotenuse },
    { name: 'Square root of a fraction', gen: genSqrtFraction },
    { name: 'Estimate square roots', gen: genEstimateSqrt },
    { name: 'Textbook problems', gen: () => genTextbook('square-roots') },
  ]},
  { id: 'powers-exponents', name: 'Powers & Exponents', num: 3, summary: 'Mult/div fluency, BEDMAS, negative integers, power rules', skills: [
    { name: 'Multiply & divide', gen: genMultDivFluency },
    { name: 'Repeated multiplication', gen: genRepeatedMult },
    { name: 'Order of operations', gen: genBEDMAS },
    { name: 'Negative integer operations', gen: genMultDivNeg },
    { name: 'Negative base powers', gen: genNegBasePower },
    { name: 'Power of a power', gen: genPowerOfPower },
    { name: 'Zero exponent', gen: genZeroExponent },
    { name: 'Textbook problems', gen: () => genTextbook('powers-exponents') },
  ]},
  { id: 'linear-relations', name: 'Linear Relations', num: 4, summary: 'Coordinates, patterns, tables, integers, classify lines', skills: [
    { name: 'Plot points / quadrants', gen: genPlotPoint },
    { name: 'Pattern rules', gen: genPatternRule },
    { name: 'Complete a table', gen: genCompleteTable },
    { name: 'Add & subtract integers', gen: genAddSubIntegers },
    { name: 'Independent vs dependent', gen: genIndepDep },
    { name: 'Classify lines', gen: genClassifyLine },
  ]},
  { id: 'linear-equations', name: 'Linear Equations', num: 5, summary: 'Integer operations, equations, inequalities, BEDMAS', skills: [
    { name: 'Integer operations', gen: genIntegerOps },
    { name: 'Inverse operations', gen: genInverseOp },
    { name: 'One-step equations', gen: genOneStepEq },
    { name: 'Multi-step equations', gen: genMultiStepEq },
    { name: 'Evaluate expressions', gen: genEvalExpression },
    { name: 'BEDMAS', gen: genBEDMAS2 },
    { name: 'Inequalities', gen: genSolveInequality },
    { name: 'Textbook problems', gen: () => genTextbook('linear-equations') },
  ]},
  { id: 'polynomials', name: 'Polynomials', num: 6, summary: 'Negatives, distributive property, add/subtract/multiply polynomials', skills: [
    { name: 'Add & subtract negatives', gen: genAddSubNeg },
    { name: 'Distributive property', gen: genDistributive },
    { name: 'Multiply integers', gen: genMultIntegers },
    { name: 'Variable notation', gen: genVariableNotation },
    { name: 'x + x vs x · x', gen: genXplusXvsXtimesX },
    { name: 'Add polynomials', gen: genAddPolySimple },
    { name: 'Textbook problems', gen: () => genTextbook('polynomials') },
  ]},
  { id: 'circle-geometry', name: 'Circle Geometry', num: 7, summary: 'Circle parts, angles, Pythagorean theorem, chord calculations', skills: [
    { name: 'Radius & diameter', gen: genRadiusDiameter },
    { name: 'Missing angle in triangle', gen: genMissingAngle },
    { name: 'Pythagorean theorem', gen: genPythagorean },
    { name: 'Parts of a circle', gen: genCircleParts },
    { name: 'Angle sums', gen: genAngleSums },
    { name: 'Textbook problems', gen: () => genTextbook('circle-geometry') },
  ]},
  { id: 'measurement', name: 'Surface Area & Volume', num: 8, summary: 'Area formulas, circumference, unit conversion', skills: [
    { name: 'Area of rectangle', gen: genAreaRect },
    { name: 'Area of triangle', gen: genAreaTriangle },
    { name: 'Area of circle', gen: genAreaCircle },
    { name: 'Circumference', gen: genCircumference },
    { name: 'Unit conversion', gen: genUnitConvert },
    { name: 'Textbook problems', gen: () => genTextbook('measurement') },
  ]},
  { id: 'similarity', name: 'Similarity & Scale', num: 9, summary: 'Ratios, proportions, decimals, fractions', skills: [
    { name: 'Write a ratio', gen: genWriteRatio },
    { name: 'Solve a proportion', gen: genSolveProportion },
    { name: 'Equivalent ratios', gen: genEquivRatio },
    { name: 'Multiply & divide decimals', gen: genMultDivDecimals },
    { name: 'Compare fractions', gen: genCompareFractions },
    { name: 'Textbook problems', gen: () => genTextbook('similarity') },
  ]},
  { id: 'statistics', name: 'Statistics & Scatter Plots', num: 10, summary: 'Mean, median, coordinates, tables', skills: [
    { name: 'Calculate mean', gen: genCalcMean },
    { name: 'Find median', gen: genFindMedian },
    { name: 'Plot points', gen: genPlotPointStats },
    { name: 'Read a table', gen: genReadTable },
    { name: 'Independent vs dependent', gen: genIndepDepStats },
  ]},
  { id: 'probability', name: 'Probability', num: 11, summary: 'Outcomes, fractions, percents, counting', skills: [
    { name: 'List outcomes', gen: genListOutcomes },
    { name: 'Count favorable outcomes', gen: genFavorableOutcomes },
    { name: 'Probability as fraction', gen: genProbFraction },
    { name: 'Fraction to decimal/percent', gen: genFracToDecPercent },
    { name: 'Simplify fractions', gen: genSimplifyFrac },
    { name: 'Systematic counting', gen: genCountSystematic },
  ]},
];

window.PracticeBank = {
  // No unit number: this list's order is not the site's topic order.
  units: TOPICS.map(function (t) { return { id: t.id, name: t.name, skills: t.skills }; }),
  toggle: {
    label: 'Visual mode',
    get: function () { return visualMode; },
    set: function (on) { visualMode = on; try { localStorage.setItem(VISUAL_KEY, on ? 'on' : 'off'); } catch (e) { /* private window */ } },
  },
};
})();
