#!/usr/bin/env python3
#!/usr/bin/env python3
"""Render the Math 9 concept reference sheets in the visual style of the powers sheet.

Each sheet has one large numbered diagram, a matching vocabulary legend, and a
visual card for every rule. Worked examples and misconception tables are not
included; they live in the notes and practice.

The shared CSS is taken from the powers concepts page, so the sheets stay in
step with that design. Running the script rewrites both copies (the worksheet
source and public/materials) plus the markdown summary beside each source.

    python3 scripts/render_math9_concepts.py
"""
import re
from pathlib import Path

ROOT = Path('/home/ejanbremness/Documents/classroom-tools-site')
POWERS = ROOT / 'public/materials/math-9/worksheets/number/powers-exponents/math9-powers-concepts-v1.html'

BASE_CSS = re.search(r'<style>(.*?)</style>', POWERS.read_text(encoding='utf-8'), re.S).group(1)

EXTRA_CSS = """
  /* ── Grid legend for units with many terms ───────────────────────────── */
  .legend-grid {
    list-style: none;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 7px;
    margin-top: 14px;
  }
  .legend-grid li {
    display: grid;
    grid-template-columns: 1.5rem minmax(0, 1fr);
    column-gap: 8px;
    align-items: baseline;
    padding: 7px 9px;
    border-radius: 9px;
    background: #fff;
    border: 1px solid var(--rule);
  }
  .legend-grid li:nth-child(3n+1) { background: #fcfdff; }
  .legend-grid .legend-num { width: 1.35rem; height: 1.35rem; font-size: 8.5pt; grid-row: span 3; align-self: start; margin-top: 1px; }
  .legend-grid .legend-term { font-size: 10pt; }
  .legend-grid .legend-mean { font-size: 9pt; line-height: 1.35; }
  .legend-grid .legend-eg { font-size: 8.5pt; margin-top: 2px; }

  /* ── Extra important-rule band ───────────────────────────────────────── */
  .band {
    margin-top: 24px;
    padding: 15px 18px 17px;
    border: 1px solid #fcd34d;
    border-radius: 14px;
    background: #fffdf5;
  }
  .band h2 { font-size: 13.5pt; font-weight: 800; color: #92400e; margin-bottom: 4px; }
  .band p { font-size: 10.5pt; color: #78350f; }
  .band .band-eq {
    margin-top: 10px;
    padding: 9px 12px;
    border-radius: 9px;
    background: #fffbeb;
    font-family: 'Cambria Math', Georgia, serif;
    font-size: 13pt;
    color: #0f172a;
  }
  .band .band-eq sup { font-size: .68em; }

  /* ── Rule-card mini visuals ──────────────────────────────────────────── */
  .law-visual { margin: 4px 0 8px; }
  .law-visual svg { display: block; width: 100%; height: auto; max-height: 132px; }
  .law-steps { display: grid; gap: 4px; margin: 4px 0 8px; }
  .law-step { display: flex; align-items: baseline; gap: 7px; font-size: 9.5pt; color: #334155; }
  .law-step b { color: var(--accent-dark); }

  /* ── Generic SVG figure text ─────────────────────────────────────────── */
  .fig-label { fill: #0f172a; font-family: 'Segoe UI', system-ui, sans-serif; font-size: 17px; font-weight: 700; }
  .fig-sub { fill: #64748b; font-family: 'Segoe UI', system-ui, sans-serif; font-size: 14px; font-weight: 600; }
  .fig-math { fill: #0f172a; font-family: 'Cambria Math', Georgia, serif; font-weight: 700; }
  .fig-accent { fill: var(--accent); }
  .fig-muted { fill: #64748b; }
  .fig-line { fill: none; stroke: #94a3b8; stroke-width: 2; }
  .fig-line-strong { fill: none; stroke: var(--accent); stroke-width: 3.5; stroke-linecap: round; }
  .fig-fill { fill: var(--accent-light); }
  .fig-fill-strong { fill: var(--accent-soft); }
  .fig-bar { stroke: var(--accent-dark); stroke-width: 3; stroke-linecap: round; }

  @media (max-width: 760px) {
    .legend-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 520px) {
    .legend-grid { grid-template-columns: 1fr; }
    .legend-grid .legend-num { grid-row: span 3; }
  }
  @media print {
    .legend-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; }
    .legend-grid li { padding: 5px 7px; }
    .band { margin-top: 14px; padding: 11px 14px 12px; }
  }
"""


def pin(n, x, y, r=18):
    return (f'<circle class="pin" cx="{x}" cy="{y}" r="{r}"/>'
            f'<text class="pin-num" x="{x}" y="{y + r * 0.36:.1f}" text-anchor="middle">{n}</text>')


def lead(x1, y1, x2, y2):
    return f'<line class="leader" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>'


def dot(x, y, r=4):
    return f'<circle class="dot" cx="{x}" cy="{y}" r="{r}"/>'


def label(x, y, text, cls='fig-label', anchor='start', size=None):
    s = f' font-size="{size}"' if size else ''
    return f'<text class="{cls}" x="{x}" y="{y}" text-anchor="{anchor}"{s}>{text}</text>'


def sup(text, base='.62em', dy='-10'):
    """Inline SVG superscript tspan."""
    return f'<tspan baseline-shift="super" font-size="{base}" dy="{dy}">{text}</tspan>'


def legend_rows(items):
    out = ['<ol class="legend">']
    for i, (term, mean, eg) in enumerate(items, 1):
        out.append(
            f'<li><span class="legend-num">{i}</span>'
            f'<span class="legend-term">{term}</span>'
            f'<span class="legend-mean">{mean}</span>'
            f'<span class="legend-eg">{eg}</span></li>'
        )
    out.append('</ol>')
    return '\n'.join(out)


def legend_grid(items):
    out = ['<ul class="legend legend-grid">']
    for i, (term, mean, eg) in enumerate(items, 1):
        out.append(
            f'<li><span class="legend-num">{i}</span>'
            f'<span class="legend-term">{term}</span>'
            f'<span class="legend-mean">{mean}</span>'
            f'<span class="legend-eg">{eg}</span></li>'
        )
    out.append('</ul>')
    return '\n'.join(out)


def cards_html(cards):
    out = ['<div class="law-grid">']
    for i, c in enumerate(cards, 1):
        wide = ' law-wide' if c.get('wide') else ''
        visual = f'<div class="law-visual">{c["visual"]}</div>' if c.get('visual') else ''
        steps = ''
        if c.get('steps'):
            steps = '<div class="law-steps">' + ''.join(
                f'<div class="law-step"><b>{n}</b><span>{t}</span></div>' for n, t in c['steps']
            ) + '</div>'
        out.append(
            f'<article class="law{wide}">'
            f'<div class="law-top"><span class="law-num">{i}</span><span class="law-name">{c["name"]}</span></div>'
            f'{visual}{steps}'
            f'<div class="law-eq">{c["eq"]}</div>'
            f'<span class="law-move">{c["move"]}</span>'
            f'<div class="law-eg">{c["eg"]}</div>'
            f'</article>'
        )
    out.append('</div>')
    return '\n'.join(out)


def band_html(title, intro, body):
    return (f'<section class="band"><h2>{title}</h2><p>{intro}</p>{body}</section>')


def page(title, eyebrow, dek, figure, aria, legend, big_mark, big_text, rules_title, rules_intro, cards, band='', legend_mode='rows'):
    legend_html = legend_grid(legend) if legend_mode == 'grid' else legend_rows(legend)
    band = f'\n{band}\n' if band else ''
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title} — Concept Reference | Grade 9 Mathematics</title>
<style>{BASE_CSS}{EXTRA_CSS}</style>
</head>
<body>

<header class="page-head">
  <div class="eyebrow">{eyebrow}</div>
  <h1>{title}</h1>
  <p class="dek">{dek}</p>
</header>

<section class="section" aria-labelledby="picture-title">
  <div class="section-head">
    <h2 id="picture-title">The big picture</h2>
    <span class="count">Numbers match the legend</span>
  </div>

  <div class="figure">
    <svg class="anatomy" viewBox="{figure[0]}" role="img" aria-label="{aria}">
{figure[1]}
    </svg>
  </div>

  {legend_html}
</section>

<div class="big-idea">
  <span class="mark">{big_mark}</span>
  <p>{big_text}</p>
</div>

<section class="section" aria-labelledby="rules-title">
  <div class="section-head">
    <h2 id="rules-title">{rules_title}</h2>
    <span class="count">{len(cards)} rules</span>
  </div>
  <p class="section-intro">{rules_intro}</p>
  {cards_html(cards)}
</section>
{band}
</body>
</html>
'''


def clean_md(v):
    import re as _re
    v = v.replace('<br>', ' / ').replace('&nbsp;', ' ')
    v = v.replace('&gt;', '>').replace('&lt;', '<').replace('&amp;', '&')
    v = _re.sub(r'<[^>]+>', '', v)
    return v


def md_page(title, legend, cards, note):
    rows = '\n'.join(f'| {i} | {t} | {m} | {e} |' for i, (t, m, e) in enumerate(legend, 1))
    rules = '\n'.join(f'| {c["name"]} | {clean_md(c["eq"])} | {clean_md(c["move"]).replace("→ ", "")} | {clean_md(c["eg"])} |' for c in cards)
    return f'''# {title} — Concept Summary
Grade 9 Mathematics · Alberta Curriculum

{note}

---

## Key Vocabulary

| Pin | Term | Meaning | Example |
|---|---|---|---|
{rows}

---

## Rules at a Glance

| Rule | Statement | What to do | Example |
|---|---|---|---|
{rules}
'''


def write_topic(slug, title, legend, cards, figure, **kw):
    html = page(title=title, figure=figure, legend=legend, cards=cards, **kw)
    # source + served copy
    src = None
    for p in (ROOT / 'worksheets/math-9').rglob(f'math9-{slug}-concepts-v1.html'):
        src = p
        break
    if src is None:
        raise SystemExit(f'no source for {slug}')
    rel = src.relative_to(ROOT / 'worksheets/math-9')
    pub = ROOT / 'public/materials/math-9/worksheets' / rel
    src.write_text(html, encoding='utf-8')
    pub.write_text(html, encoding='utf-8')
    md = src.with_suffix('.md')
    md.write_text(md_page(title, legend, cards, kw.get('note', 'This sheet uses one large numbered diagram, a matching vocabulary legend, and a visual card for each rule. Worked examples and misconception tables are in the notes and practice, not here.')), encoding='utf-8')
    print('wrote', rel)


# ── Rational numbers ───────────────────────────────────────────────────────
rat_legend = [
    ('Rational number', 'Any number written as a/b where a and b are integers and b ≠ 0.', '−3/4, 5, 0.25'),
    ('Principal', 'The positive version of the number, used with roots and fractions.', 'principal of −3/4 is 3/4'),
    ('LCD', 'Least common denominator: the smallest shared denominator.', 'LCD of 1/4 and 1/6 is 12'),
    ('Reciprocal', 'Flip the numerator and denominator.', 'reciprocal of 2/3 is 3/2'),
    ('BEDMAS', 'Order of operations: Brackets, Exponents, Divide/Multiply, Add/Subtract.', '2 + 3 × 4 = 14'),
]
rat_svg = f'''
      <rect x="24" y="54" width="228" height="222" rx="14" class="fig-fill" stroke="#dbeafe"/>
      <text class="fig-math" x="122" y="146" text-anchor="middle" font-size="64">a</text>
      <line class="fig-bar" x1="86" y1="166" x2="158" y2="166"/>
      <text class="fig-math" x="122" y="234" text-anchor="middle" font-size="64">b</text>
      <text class="fig-sub" x="174" y="140" font-size="13">numerator</text>
      <text class="fig-sub" x="174" y="228" font-size="13">denominator</text>
      <text class="fig-sub" x="138" y="262" text-anchor="middle" font-size="13">b ≠ 0</text>
      {pin(1, 44, 88)}
      {lead(60, 104, 86, 128)}

      <rect x="270" y="54" width="196" height="222" rx="14" fill="#fff" stroke="#e2e8f0"/>
      <text class="fig-sub" x="368" y="82" text-anchor="middle" font-size="12" letter-spacing="1">RECIPROCAL</text>
      <text class="fig-math" x="318" y="142" text-anchor="middle" font-size="42">2</text>
      <line class="fig-bar" x1="298" y1="154" x2="338" y2="154"/>
      <text class="fig-math" x="318" y="194" text-anchor="middle" font-size="42">3</text>
      <path class="fig-line-strong" d="M344 160 H382 M374 152 L384 162 L374 172" stroke="#3b82f6"/>
      <text class="fig-math fig-accent" x="420" y="142" text-anchor="middle" font-size="42">3</text>
      <line class="fig-bar" x1="400" y1="154" x2="440" y2="154"/>
      <text class="fig-math fig-accent" x="420" y="194" text-anchor="middle" font-size="42">2</text>
      <text class="fig-sub" x="368" y="226" text-anchor="middle" font-size="13">flip the fraction</text>
      {pin(4, 286, 70)}

      <rect x="494" y="54" width="202" height="222" rx="14" fill="#fff" stroke="#e2e8f0"/>
      <text class="fig-sub" x="595" y="82" text-anchor="middle" font-size="12" letter-spacing="1">LCD</text>
      <text class="fig-math" x="595" y="126" text-anchor="middle" font-size="25">1/4 + 1/6</text>
      <path class="fig-line-strong" d="M595 144 V168 M587 160 L595 171 L603 160" stroke="#3b82f6"/>
      <text class="fig-math fig-accent" x="595" y="202" text-anchor="middle" font-size="25">3/12 + 2/12</text>
      <text class="fig-sub" x="595" y="238" text-anchor="middle" font-size="13">same-size pieces</text>
      {pin(3, 508, 70)}

      <text class="fig-sub" x="60" y="318" font-size="12" letter-spacing="1">NUMBER LINE</text>
      <line class="fig-line-strong" x1="60" y1="350" x2="470" y2="350" stroke="#475569"/>
      <g class="fig-sub" text-anchor="middle" font-size="14">
        <text x="60" y="380">−1</text><text x="111" y="380">−3/4</text><text x="214" y="380">−1/4</text>
        <text x="265" y="380">0</text><text x="419" y="380">3/4</text><text x="470" y="380">1</text>
      </g>
      <circle cx="111" cy="350" r="5" fill="#94a3b8"/>
      <circle cx="214" cy="350" r="5" fill="#94a3b8"/>
      <circle cx="265" cy="350" r="5" fill="#0f172a"/>
      <circle cx="419" cy="350" r="8" fill="#1d4ed8"/>
      <path class="fig-line" d="M128 330 Q265 296 402 330" stroke="#3b82f6" stroke-dasharray="4 4"/>
      <text class="fig-sub" x="265" y="306" text-anchor="middle" font-size="12">opposites</text>
      <text class="fig-accent" x="392" y="326" text-anchor="middle" font-size="12" font-weight="700">principal</text>
      {pin(2, 455, 300)}
      {lead(448, 315, 428, 342)}

      <rect x="494" y="300" width="202" height="136" rx="12" fill="#fff" stroke="#e2e8f0"/>
      <text class="fig-sub" x="595" y="324" text-anchor="middle" font-size="12" letter-spacing="1">BEDMAS</text>
      <g font-family="'Segoe UI', system-ui, sans-serif" font-size="14" font-weight="700" fill="#334155">
        <text x="512" y="350">B</text><text x="548" y="350" font-weight="400" font-size="13">Brackets</text>
        <text x="512" y="370">E</text><text x="548" y="370" font-weight="400" font-size="13">Exponents</text>
        <text x="506" y="390">D/M</text><text x="548" y="390" font-weight="400" font-size="13">Divide / multiply</text>
        <text x="506" y="410">A/S</text><text x="548" y="410" font-weight="400" font-size="13">Add / subtract</text>
      </g>
      {pin(5, 508, 316)}
'''
rat_cards = [
    dict(name='Compare negatives', eq='−1/4 &gt; −3/4', move='→ closer to zero is greater',
         eg='−1/4 is closer to 0, so it is larger.'),
    dict(name='Add or subtract fractions', eq='1/2 + 1/3 = 3/6 + 2/6 = 5/6', move='→ find the LCD first',
         eg='Only the numerators are added.'),
    dict(name='Multiply fractions', eq='(−3/4) × (2/5) = −6/20 = −3/10', move='→ multiply across',
         eg='Negative × positive = negative.'),
    dict(name='Divide fractions', eq='(3/4) ÷ (2/5) = (3/4) × (5/2) = 15/8', move='→ multiply by the reciprocal',
         eg='Keep the first, flip the second, multiply.'),
    dict(name='Sign rules', eq='(−) × (−) = + &nbsp;·&nbsp; (−) × (+) = −', move='→ count negative factors',
         eg='Odd number of negatives → negative result.'),
    dict(name='BEDMAS order', eq='B → E → D/M → A/S', move='→ left to right within a step',
         eg='2 + 3 × 4 = 2 + 12 = 14'),
]
write_topic(
    'rational-numbers', 'Rational Numbers', rat_legend, rat_cards,
    figure=('0 0 720 460', rat_svg),
    eyebrow='Grade 9 Mathematics · Alberta Curriculum · Number',
    dek='A visual reference: the parts of a rational number, the words you need, and the rules for computing with fractions and signs.',
    aria='A rational number shown as a fraction a over b, with labels for numerator and denominator; a reciprocal card, an LCD card, a number line showing opposites and the principal value, and a BEDMAS order panel.',
    big_mark='a/b',
    big_text='<strong>The big idea:</strong> a rational number is a fraction in disguise. Find the LCD to add or subtract, flip to divide, and count the negative signs.',
    rules_title='Rules at a glance',
    rules_intro='Every rule for fractions and signs, with the move that makes it work.',
    legend_mode='rows',
)


# ── Square roots ───────────────────────────────────────────────────────────
sqrt_legend = [
    ('Perfect square', 'An integer that is the square of another integer.', '25 = 5², 49 = 7²'),
    ('Principal square root', 'The positive square root; what √ always means.', '√25 = 5, not ±5'),
    ('Radicand', 'The number under the radical symbol.', 'in √49, radicand = 49'),
    ('Irrational number', 'Cannot be written as a/b; its decimal never terminates or repeats.', '√2, √7, π'),
    ('Hypotenuse', 'The side opposite the right angle; always the longest side.', 'side c in a² + b² = c²'),
]
sqrt_svg = f'''
      <g>
        <rect x="40" y="80" width="120" height="120" fill="#eff6ff" stroke="#93c5fd" stroke-width="2"/>
        <g stroke="#bfdbfe" stroke-width="1.5">
          <line x1="64" y1="80" x2="64" y2="200"/><line x1="88" y1="80" x2="88" y2="200"/>
          <line x1="112" y1="80" x2="112" y2="200"/><line x1="136" y1="80" x2="136" y2="200"/>
          <line x1="40" y1="104" x2="160" y2="104"/><line x1="40" y1="128" x2="160" y2="128"/>
          <line x1="40" y1="152" x2="160" y2="152"/><line x1="40" y1="176" x2="160" y2="176"/>
        </g>
        <text class="fig-math fig-accent" x="100" y="150" text-anchor="middle" font-size="34">25</text>
        <text class="fig-sub" x="100" y="225" text-anchor="middle" font-size="13">5 × 5 = 25</text>
        {pin(1, 52, 68)}
      </g>

      <g>
        <path class="fig-line-strong" d="M224 166 L246 208 L286 116 H438" stroke="#1e3a8a" stroke-width="6"/>
        <text class="fig-math" x="362" y="172" text-anchor="middle" font-size="62">49</text>
        <text class="fig-math fig-accent" x="478" y="172" text-anchor="start" font-size="52">= 7</text>
        <text class="fig-sub" x="362" y="246" text-anchor="middle" font-size="13">radicand</text>
        {pin(2, 220, 118)}
        {lead(228, 134, 242, 168)}
        {pin(3, 420, 250)}
        {lead(408, 238, 392, 206)}
      </g>

      <g>
        <text class="fig-sub" x="470" y="92" font-size="12" letter-spacing="1">ESTIMATE √40</text>
        <line class="fig-line-strong" x1="470" y1="150" x2="700" y2="150" stroke="#475569"/>
        <g class="fig-sub" text-anchor="middle" font-size="14">
          <text x="500" y="180">36</text><text x="560" y="180">40</text><text x="640" y="180">49</text>
        </g>
        <circle cx="500" cy="150" r="5" fill="#94a3b8"/><circle cx="640" cy="150" r="5" fill="#94a3b8"/>
        <circle cx="560" cy="150" r="8" fill="#1d4ed8"/>
        <text class="fig-math" x="590" y="122" text-anchor="middle" font-size="24" fill="#1d4ed8">6 &lt; √40 &lt; 7</text>
        {pin(4, 438, 122)}
        {lead(450, 132, 550, 146)}
      </g>

      <g>
        <path d="M500 402 V300 H660 Z" fill="#eff6ff" stroke="#1d4ed8" stroke-width="3"/>
        <path d="M500 380 H522 V402" fill="none" stroke="#1d4ed8" stroke-width="2"/>
        <text class="fig-math" x="484" y="360" text-anchor="middle" font-size="22">7</text>
        <text class="fig-math" x="580" y="426" text-anchor="middle" font-size="22">24</text>
        <text class="fig-math fig-accent" x="606" y="342" text-anchor="middle" font-size="22">25</text>
        <text class="fig-sub" x="580" y="288" text-anchor="middle" font-size="12">hypotenuse</text>
        {pin(5, 682, 302)}
        {lead(670, 316, 648, 372)}
      </g>
'''
sqrt_cards = [
    dict(name='Principal square root', eq='√a ≥ 0', move='→ take the positive root',
         eg='√9 = 3, not ±3'),
    dict(name='Square root of a fraction', eq='√(a/b) = √a / √b', move='→ root the top and bottom',
         eg='√(9/25) = 3/5'),
    dict(name='Distribute over ×, not +', eq='√(ab) = √a × √b<br><span style="font-size:.72em;color:#64748b">√(a + b) ≠ √a + √b</span>', move='→ multiply first, then root',
         eg='√(9 × 16) = 12, but √25 = 5'),
    dict(name='Perfect square test', eq='√n is rational only when n is a perfect square', move='→ check the square list',
         eg='√49 = 7 &nbsp;·&nbsp; √50 is irrational'),
    dict(name='Estimate a square root', eq='36 &lt; 40 &lt; 49 → 6 &lt; √40 &lt; 7', move='→ bracket between perfect squares',
         eg='√40 ≈ 6.3'),
    dict(name='Pythagorean theorem', eq='a² + b² = c²', move='→ c is the hypotenuse',
         eg='6² + 8² = 10²'),
]
write_topic(
    'square-roots', 'Square Roots and Radicals', sqrt_legend, sqrt_cards,
    figure=('0 0 720 440', sqrt_svg),
    eyebrow='Grade 9 Mathematics · Alberta Curriculum · Number',
    dek='A visual reference: the parts of a radical, the words you need, and the rules for estimating roots and using the Pythagorean theorem.',
    aria='A five by five square showing 25 is a perfect square; the radical root of 49 equals 7 with the radicand labelled; a number line placing the square root of 40 between 6 and 7; and a right triangle with legs 7 and 24 and hypotenuse 25.',
    big_mark='√',
    big_text='<strong>The big idea:</strong> a square root asks what number multiplied by itself gives this. The principal root is the positive answer, and roots distribute over multiplication, not addition.',
    rules_title='Rules at a glance',
    rules_intro='The root rules and the Pythagorean relationship, one card each.',
    legend_mode='rows',
)


# ── Linear relations ───────────────────────────────────────────────────────
lr_legend = [
    ('Linear relation', 'Equal changes in x produce equal changes in y.', 'y = −2x + 8'),
    ('Slope (m)', 'Rate of change; steepness and direction of the line.', 'm = rise/run'),
    ('y-intercept (b)', 'Where the line crosses the y-axis (x = 0).', 'in y = 2x + 5, b = 5'),
    ('x-intercept', 'Where the line crosses the x-axis (y = 0).', 'set y = 0 and solve'),
    ('Direct variation', 'Linear relation with y-intercept 0; passes through the origin.', 'y = kx'),
    ('Partial variation', 'Linear relation with a non-zero y-intercept.', 'y = kx + b'),
    ('Rate of change', 'How much y changes per unit increase in x; the same as slope.', '$50/hour → m = 50'),
]
lr_svg = f'''
      <g stroke="#e2e8f0" stroke-width="1">
        <line x1="80" y1="80" x2="520" y2="80"/><line x1="80" y1="120" x2="520" y2="120"/>
        <line x1="80" y1="160" x2="520" y2="160"/><line x1="80" y1="200" x2="520" y2="200"/>
        <line x1="80" y1="240" x2="520" y2="240"/><line x1="80" y1="280" x2="520" y2="280"/>
        <line x1="80" y1="320" x2="520" y2="320"/><line x1="80" y1="360" x2="520" y2="360"/>
        <line x1="120" y1="60" x2="120" y2="400"/><line x1="160" y1="60" x2="160" y2="400"/>
        <line x1="200" y1="60" x2="200" y2="400"/><line x1="240" y1="60" x2="240" y2="400"/>
        <line x1="280" y1="60" x2="280" y2="400"/><line x1="320" y1="60" x2="320" y2="400"/>
        <line x1="360" y1="60" x2="360" y2="400"/><line x1="400" y1="60" x2="400" y2="400"/>
        <line x1="440" y1="60" x2="440" y2="400"/><line x1="480" y1="60" x2="480" y2="400"/>
      </g>
      <line class="fig-line-strong" x1="80" y1="400" x2="520" y2="400" stroke="#0f172a"/>
      <line class="fig-line-strong" x1="80" y1="400" x2="80" y2="60" stroke="#0f172a"/>
      <text class="fig-sub" x="520" y="426" text-anchor="end" font-size="13">x</text>
      <text class="fig-sub" x="66" y="70" text-anchor="end" font-size="13">y</text>

      <line class="fig-line-strong" x1="80" y1="400" x2="500" y2="250" stroke="#93c5fd" stroke-dasharray="7 5"/>
      <text class="fig-accent" x="425" y="292" font-size="13" font-weight="700">direct: y = x</text>
      {pin(5, 500, 310)}
      {lead(490, 298, 466, 286)}

      <line class="fig-line-strong" x1="80" y1="200" x2="360" y2="400" stroke="#1d4ed8"/>
      <text class="fig-accent" x="138" y="176" font-size="13" font-weight="700">partial: y = −2x + 8</text>
      {pin(6, 100, 148)}
      {lead(112, 160, 130, 190)}

      <g>
        <path d="M150 280 H220 V320" fill="none" stroke="#047857" stroke-width="2.5"/>
        <text class="fig-sub" x="185" y="272" text-anchor="middle" font-size="12" fill="#047857">run 1</text>
        <text class="fig-sub" x="232" y="304" font-size="12" fill="#047857">rise −2</text>
      </g>
      {pin(2, 185, 305)}
      {lead(196, 292, 212, 286)}

      <circle cx="80" cy="200" r="7" fill="#1d4ed8"/>
      <text class="fig-sub" x="92" y="196" font-size="13">(0, 8)</text>
      {pin(3, 58, 210)}
      {lead(68, 208, 76, 202)}

      <circle cx="360" cy="400" r="7" fill="#1d4ed8"/>
      <text class="fig-sub" x="360" y="426" text-anchor="middle" font-size="13">(4, 0)</text>
      {pin(4, 382, 380)}
      {lead(376, 388, 364, 398)}

      {pin(1, 300, 340)}
      {lead(300, 352, 300, 364)}

      <rect x="540" y="70" width="160" height="150" rx="12" fill="#fff" stroke="#e2e8f0"/>
      <text class="fig-sub" x="620" y="94" text-anchor="middle" font-size="11" letter-spacing="1">RULE OF FOUR</text>
      <g font-family="'Segoe UI', system-ui, sans-serif" font-size="13" fill="#334155">
        <text x="556" y="120">Verbal</text><text x="556" y="142">Table</text>
        <text x="556" y="164">Equation</text><text x="556" y="186">Graph</text>
      </g>
      <g font-family="'Cambria Math', Georgia, serif" font-size="13" fill="#1d4ed8">
        <text x="620" y="120">"starts at 8"</text><text x="620" y="142">(0,8), (1,6), (2,4)</text>
        <text x="620" y="164">y = −2x + 8</text><text x="620" y="186">this line</text>
      </g>
      <text class="fig-sub" x="620" y="254" text-anchor="middle" font-size="12">rate = Δy/Δx</text>
      <text class="fig-accent" x="620" y="276" text-anchor="middle" font-size="12" font-weight="700">same as slope</text>
      {pin(7, 540, 252)}
      {lead(552, 252, 566, 252)}
'''
lr_cards = [
    dict(name='Slope from two points', eq='m = (y₂ − y₁) / (x₂ − x₁)', move='→ rise over run',
         eg='(1, 3) and (4, 12): m = 9/3 = 3'),
    dict(name='Slope-intercept form', eq='y = mx + b', move='→ m is slope, b is y-intercept',
         eg='y = 2x + 5: m = 2, b = 5'),
    dict(name='Find b from a point', eq='y = mx + b', move='→ substitute a point, solve for b',
         eg='m = 3, point (1, 3): 3 = 3(1) + b → b = 0'),
    dict(name='Direct vs partial variation', eq='y = kx &nbsp;·&nbsp; y = kx + b', move='→ direct passes through the origin',
         eg='y = 3x is direct; y = 3x + 2 is partial'),
    dict(name='Rate of change', eq='m = Δy / Δx', move='→ change in y per one unit of x',
         eg='$50/hour → m = 50'),
    dict(name='Rule of Four', eq='verbal · table · equation · graph', move='→ one relation, four views',
         eg='y = 3x + 8 in all four forms'),
]
write_topic(
    'linear-relations', 'Linear Relations', lr_legend, lr_cards,
    figure=('0 0 720 460', lr_svg),
    eyebrow='Grade 9 Mathematics · Alberta Curriculum · Algebra',
    dek='A visual reference: a line on a graph, the words that describe it, and the formulas that connect its four representations.',
    aria='A coordinate graph with a partial-variation line y equals negative 2x plus 8, a dashed direct-variation line y equals x, a slope triangle, and labelled x- and y-intercepts; a Rule of Four panel.',
    big_mark='y=mx+b',
    big_text='<strong>The big idea:</strong> every straight line tells the same story four ways: a sentence, a table, an equation, and a graph. Slope is the rate of change; the y-intercept is the starting value.',
    rules_title='Formulas and rules',
    rules_intro='The four representations, the two intercepts, and the slope that connects them.',
    legend_mode='rows',
)


# ── Linear equations and inequalities ──────────────────────────────────────
eq_legend = [
    ('Equation', 'Two expressions set equal.', '3x + 5 = 14'),
    ('Solution', 'The value that makes the equation true.', 'x = 3'),
    ('Verify', 'Substitute back into the original equation to check.', '3(3) + 5 = 14 ✓'),
    ('Inequality', 'Two expressions compared with &lt;, &gt;, ≤, or ≥.', '2x + 1 &gt; 7'),
    ('LCD', 'Least common denominator; use it to clear fractions.', 'LCD of 1/3 and 1/4 is 12'),
    ('Solution set', 'All values that satisfy an inequality.', 'x &gt; 3'),
]
eq_svg = f'''
      <g>
        <line class="fig-line-strong" x1="200" y1="160" x2="200" y2="292" stroke="#475569"/>
        <line class="fig-line-strong" x1="100" y1="160" x2="300" y2="160" stroke="#0f172a"/>
        <line x1="200" y1="292" x2="150" y2="306" stroke="#475569" stroke-width="3"/>
        <line x1="200" y1="292" x2="250" y2="306" stroke="#475569" stroke-width="3"/>
        <line x1="100" y1="160" x2="76" y2="214" stroke="#475569" stroke-width="2"/>
        <line x1="100" y1="160" x2="124" y2="214" stroke="#475569" stroke-width="2"/>
        <rect x="58" y="214" width="88" height="10" rx="5" fill="#dbeafe" stroke="#3b82f6"/>
        <line x1="300" y1="160" x2="276" y2="214" stroke="#475569" stroke-width="2"/>
        <line x1="300" y1="160" x2="324" y2="214" stroke="#475569" stroke-width="2"/>
        <rect x="256" y="214" width="88" height="10" rx="5" fill="#dbeafe" stroke="#3b82f6"/>
        <text class="fig-math" x="102" y="264" text-anchor="middle" font-size="30">3x + 5</text>
        <text class="fig-math" x="300" y="264" text-anchor="middle" font-size="30">14</text>
        {pin(1, 200, 136)}
        {lead(200, 150, 200, 158)}
        <rect x="166" y="316" width="68" height="34" rx="8" fill="#eff6ff" stroke="#93c5fd"/>
        <text class="fig-math fig-accent" x="200" y="340" text-anchor="middle" font-size="22">x = 3</text>
        {pin(2, 142, 326)}
        {lead(154, 330, 166, 334)}
      </g>

      <g>
        <text class="fig-sub" x="400" y="94" font-size="12" letter-spacing="1">INEQUALITY</text>
        <line class="fig-line-strong" x1="410" y1="150" x2="700" y2="150" stroke="#475569"/>
        <g class="fig-sub" text-anchor="middle" font-size="13">
          <text x="440" y="178">0</text><text x="480" y="178">1</text><text x="520" y="178">2</text>
          <text x="560" y="178">3</text><text x="600" y="178">4</text><text x="640" y="178">5</text>
        </g>
        <line x1="520" y1="150" x2="690" y2="150" stroke="#1d4ed8" stroke-width="8" opacity=".28"/>
        <circle cx="520" cy="150" r="9" fill="#1d4ed8"/>
        <text class="fig-math fig-accent" x="590" y="124" text-anchor="middle" font-size="25">x ≥ 2</text>
        {pin(4, 410, 118)}
        {lead(422, 128, 456, 146)}
        {pin(5, 660, 196)}
        {lead(654, 184, 636, 158)}
      </g>

      <g>
        <rect x="400" y="236" width="300" height="132" rx="12" fill="#fff" stroke="#e2e8f0"/>
        <text class="fig-sub" x="550" y="260" text-anchor="middle" font-size="11" letter-spacing="1">CLEAR THE FRACTIONS</text>
        <text class="fig-math" x="550" y="296" text-anchor="middle" font-size="24">x/3 + 1/4 = 5/12</text>
        <text class="fig-accent" x="550" y="322" text-anchor="middle" font-size="15" font-weight="700">multiply every term by 12</text>
        <text class="fig-math" x="550" y="352" text-anchor="middle" font-size="24">4x + 3 = 5</text>
        {pin(6, 414, 250)}
      </g>

      <g>
        <text class="fig-sub" x="40" y="402" font-size="12" letter-spacing="1">SOLVE IN ORDER</text>
        <g font-family="'Segoe UI', system-ui, sans-serif" font-size="11.5" font-weight="700">
          <rect x="40" y="414" width="102" height="30" rx="7" fill="#eff6ff" stroke="#dbeafe"/><text x="91" y="433" text-anchor="middle" fill="#1e3a8a">Distribute</text>
          <rect x="150" y="414" width="102" height="30" rx="7" fill="#eff6ff" stroke="#dbeafe"/><text x="201" y="433" text-anchor="middle" fill="#1e3a8a">Combine</text>
          <rect x="260" y="414" width="102" height="30" rx="7" fill="#eff6ff" stroke="#dbeafe"/><text x="311" y="433" text-anchor="middle" fill="#1e3a8a">Variables</text>
          <rect x="370" y="414" width="102" height="30" rx="7" fill="#eff6ff" stroke="#dbeafe"/><text x="421" y="433" text-anchor="middle" fill="#1e3a8a">Constants</text>
          <rect x="480" y="414" width="102" height="30" rx="7" fill="#eff6ff" stroke="#dbeafe"/><text x="531" y="433" text-anchor="middle" fill="#1e3a8a">Divide</text>
          <rect x="590" y="414" width="102" height="30" rx="7" fill="#dcfce7" stroke="#bbf7d0"/><text x="641" y="433" text-anchor="middle" fill="#166534">Verify</text>
        </g>
        {pin(3, 641, 390)}
        {lead(641, 402, 641, 412)}
      </g>
'''
eq_cards = [
    dict(name='Solve in order', eq='Distribute → Combine → Variables → Constants → Divide → Verify', move='→ same order every time',
         eg='4(x − 3) = 2x + 6 → x = 9'),
    dict(name='Clear the fractions', eq='multiply every term by the LCD', move='→ do this before anything else',
         eg='x/3 + 1/4 = 5/12 → 4x + 3 = 5'),
    dict(name='Inequality sign flip', eq='multiply or divide by a negative', move='→ flip the inequality sign',
         eg='−3x ≤ −6 → x ≥ 2'),
    dict(name='Verify the solution', eq='substitute back into the original', move='→ check both sides',
         eg='3(3) + 5 = 14 ✓'),
    dict(name='Graph a solution set', eq='open circle &lt;, &gt; &nbsp;·&nbsp; closed circle ≤, ≥', move='→ shade the true side',
         eg='x ≥ 2: closed dot, arrow right'),
    dict(name='Solution set', eq='{x | x &gt; 3}', move='→ read “all x greater than 3”',
         eg='the set of every number that works'),
]
eq_band = band_html(
    'The one inequality rule',
    'Solve inequalities exactly like equations — with one exception.',
    '<div class="band-eq">When you <strong>multiply or divide both sides by a negative</strong>, flip the inequality sign.<br>−3x ≤ −6 &nbsp;→&nbsp; x ≥ 2</div>',
)
write_topic(
    'linear-equations', 'Linear Equations and Inequalities', eq_legend, eq_cards,
    figure=('0 0 720 460', eq_svg),
    eyebrow='Grade 9 Mathematics · Alberta Curriculum · Algebra',
    dek='A visual reference: the balance model, the words you need, and the six-step path that solves equations and inequalities.',
    aria='A balance scale showing 3x plus 5 equals 14 and the solution x equals 3; an inequality number line showing x is greater than or equal to 2; an LCD card clearing fractions; and a six-step solve-in-order strip.',
    big_mark='x = ?',
    big_text='<strong>The big idea:</strong> an equation is a balance — whatever you do to one side, you do to the other. An inequality is the same balance with a direction that flips when you multiply or divide by a negative.',
    rules_title='The solving rules',
    rules_intro='The step order, the fraction-clearing move, and the one inequality exception.',
    legend_mode='grid',
    band=eq_band,
)


# ── Polynomials ────────────────────────────────────────────────────────────
poly_legend = [
    ('Polynomial', 'One or more terms joined by + or −.', '3x² − 2x + 5'),
    ('Term', 'A number, a variable, or their product.', '−2x is a term'),
    ('Coefficient', 'The number in front of the variable.', 'in −2x, coefficient = −2'),
    ('Degree of a term', 'The exponent on the variable.', '5x³ has degree 3'),
    ('Degree of a polynomial', 'The highest degree among its terms.', '3x² − 2x + 5 has degree 2'),
    ('Like terms', 'Same variable raised to the same power.', '3x² and −7x²'),
    ('Standard form', 'Terms ordered from highest to lowest degree.', '4x³ − 2x² + x − 1'),
]
poly_svg = f'''
      <text class="fig-math" x="40" y="142" font-size="44">3x<tspan baseline-shift="super" font-size="24" dy="-14">2</tspan><tspan dy="14"> − 2x + 5</tspan></text>
      {pin(1, 46, 58)}
      {lead(56, 70, 68, 104)}
      <path class="fig-line" d="M40 162 H118 M40 162 V172 M118 162 V172" stroke="#93c5fd"/>
      <path class="fig-line" d="M166 162 H238 M166 162 V172 M238 162 V172" stroke="#93c5fd"/>
      <path class="fig-line" d="M266 162 H316 M266 162 V172 M316 162 V172" stroke="#93c5fd"/>
      <text class="fig-sub" x="40" y="190" font-size="12">3x²</text>
      <text class="fig-sub" x="166" y="190" font-size="12">−2x</text>
      <text class="fig-sub" x="266" y="190" font-size="12">+5</text>
      {pin(2, 202, 212)}
      {lead(202, 200, 202, 174)}
      <text class="fig-sub" x="202" y="236" text-anchor="middle" font-size="12">term</text>
      {pin(3, 118, 246)}
      {lead(130, 236, 176, 170)}
      <text class="fig-sub" x="118" y="270" font-size="12">coefficient −2</text>
      {pin(4, 300, 86)}
      {lead(294, 100, 276, 126)}
      <text class="fig-sub" x="312" y="80" font-size="12">degree = 2</text>
      <path class="fig-line-strong" d="M334 210 H424 M414 200 L426 210 L414 220" stroke="#3b82f6"/>
      <text class="fig-sub" x="380" y="238" text-anchor="middle" font-size="12">highest → lowest</text>
      {pin(7, 428, 186)}
      {lead(428, 198, 428, 216)}

      <g>
        <text class="fig-sub" x="40" y="308" font-size="11" letter-spacing="1">DEGREE OF THE POLYNOMIAL</text>
        <text class="fig-math" x="40" y="350" font-size="27">4x³ − 2x² + x − 1</text>
        <circle cx="104" cy="340" r="15" fill="none" stroke="#1d4ed8" stroke-width="2"/>
        <text class="fig-sub" x="132" y="382" font-size="12">highest degree = 3</text>
        {pin(5, 60, 386)}
        {lead(74, 374, 94, 352)}
      </g>

      <rect x="470" y="60" width="220" height="150" rx="12" fill="#fff" stroke="#e2e8f0"/>
      <text class="fig-sub" x="580" y="84" text-anchor="middle" font-size="11" letter-spacing="1">LIKE TERMS</text>
      <text class="fig-math" x="580" y="122" text-anchor="middle" font-size="24">3x² + (−7x²)</text>
      <text class="fig-math fig-accent" x="580" y="166" text-anchor="middle" font-size="24">= −4x²</text>
      <text class="fig-sub" x="580" y="194" text-anchor="middle" font-size="12">same variable and power</text>
      {pin(6, 484, 74)}

      <g>
        <text class="fig-sub" x="470" y="240" font-size="11" letter-spacing="1">AREA MODEL</text>
        <rect x="494" y="264" width="196" height="140" fill="#fff" stroke="#cbd5e1"/>
        <line x1="548" y1="264" x2="548" y2="404" stroke="#cbd5e1"/><line x1="494" y1="314" x2="690" y2="314" stroke="#cbd5e1"/>
        <g font-family="'Cambria Math', Georgia, serif" font-size="19" fill="#0f172a">
          <text x="521" y="296" text-anchor="middle">2x²</text><text x="619" y="296" text-anchor="middle">−x</text>
          <text x="521" y="358" text-anchor="middle">6x</text><text x="619" y="358" text-anchor="middle">−3</text>
        </g>
        <g font-family="'Cambria Math', Georgia, serif" font-size="17" fill="#1d4ed8">
          <text x="570" y="256" text-anchor="middle">2x</text><text x="666" y="256" text-anchor="middle">−1</text>
          <text x="478" y="296" text-anchor="middle">x</text><text x="478" y="354" text-anchor="middle">+3</text>
        </g>
        <text class="fig-sub" x="592" y="426" text-anchor="middle" font-size="12">(x + 3)(2x − 1) = 2x² + 5x − 3</text>
      </g>
'''
poly_cards = [
    dict(name='Add polynomials', eq='(3x² + 2x) + (x² − 5x) = 4x² − 3x', move='→ remove brackets, collect like terms',
         eg='Only like terms combine.'),
    dict(name='Subtract polynomials', eq='(3x² + 2x) − (x² − 5x) = 2x² + 7x', move='→ distribute the negative to every term',
         eg='−(−5x) becomes +5x.'),
    dict(name='Monomial × polynomial', eq='3x(2x² − x + 4) = 6x³ − 3x² + 12x', move='→ multiply every term inside',
         eg='Each term gets the monomial.'),
    dict(name='Binomial × binomial', eq='(x + 3)(2x − 1) = 2x² + 5x − 3', move='→ four partial products',
         eg='Use the area model to keep them straight.'),
    dict(name='Multiply powers', eq='x<sup>m</sup> × x<sup>n</sup> = x<sup>m+n</sup>', move='→ add the exponents',
         eg='x × x = x², not 2x'),
    dict(name='Standard form', eq='4x³ − 2x² + x − 1', move='→ highest degree first',
         eg='The degree is the largest exponent.'),
]
write_topic(
    'polynomials', 'Polynomials', poly_legend, poly_cards,
    figure=('0 0 720 460', poly_svg),
    eyebrow='Grade 9 Mathematics · Alberta Curriculum · Algebra',
    dek='A visual reference: the parts of a polynomial, the words you need, and the rules for adding, subtracting and multiplying.',
    aria='The polynomial 3x squared minus 2x plus 5 with brackets under each term; a like-terms panel combining 3x squared and negative 7x squared; and an area model for x plus 3 times 2x minus 1.',
    big_mark='3x²',
    big_text='<strong>The big idea:</strong> a polynomial is a sum of terms. Only like terms can combine, and every term in one bracket must multiply every term in the other.',
    rules_title='The polynomial rules',
    rules_intro='Adding, subtracting and multiplying, one card each.',
    legend_mode='grid',
)


# ── Circle geometry ────────────────────────────────────────────────────────
circle_legend = [
    ('Centre (O)', 'The point equidistant from every point on the circle.', 'the middle point'),
    ('Radius (r)', 'Segment from the centre to any point on the circle.', 'OA'),
    ('Diameter (d)', 'The longest chord; passes through the centre; d = 2r.', 'BC'),
    ('Chord', 'Segment with both endpoints on the circle.', 'not necessarily through the centre'),
    ('Arc', 'Part of the circle between two points.', 'the curved piece FG'),
    ('Central angle', 'Angle with its vertex at the centre.', '∠AOB'),
    ('Inscribed angle', 'Angle with its vertex on the circle; sides are chords.', '∠APB'),
    ('Tangent', 'A line touching the circle at exactly one point.', 'line PT'),
    ('Point of tangency', 'The single point where the tangent meets the circle.', 'T'),
]
circle_svg = f'''
      <g>
        <circle cx="150" cy="240" r="100" fill="#eff6ff" stroke="#1d4ed8" stroke-width="3"/>
        <path d="M75 170 A100 100 0 0 1 225 175" fill="none" stroke="#f59e0b" stroke-width="7" stroke-linecap="round"/>
        <line x1="150" y1="240" x2="150" y2="140" stroke="#1d4ed8" stroke-width="3"/>
        <line x1="50" y1="240" x2="250" y2="240" stroke="#1d4ed8" stroke-width="2.5"/>
        <line x1="75" y1="170" x2="225" y2="190" stroke="#1d4ed8" stroke-width="2.5"/>
        <circle cx="150" cy="240" r="5" fill="#0f172a"/>
        <text class="fig-sub" x="160" y="260" font-size="13">O</text>
        <text class="fig-sub" x="158" y="196" font-size="12">r</text>
        <text class="fig-sub" x="214" y="234" font-size="12">d</text>
        <text class="fig-sub" x="156" y="168" font-size="12">chord</text>
        <text class="fig-accent" x="184" y="124" text-anchor="start" font-size="12" font-weight="700">arc</text>
        {pin(1, 150, 272)}
        {lead(150, 260, 150, 246)}
        {pin(2, 100, 202)}
        {lead(112, 208, 146, 220)}
        {pin(3, 268, 250)}
        {lead(254, 248, 246, 242)}
        {pin(4, 56, 146)}
        {lead(68, 156, 82, 166)}
        {pin(5, 150, 96)}
        {lead(150, 108, 150, 136)}
      </g>

      <g>
        <circle cx="390" cy="240" r="100" fill="#f8fafc" stroke="#1d4ed8" stroke-width="3"/>
        <line x1="390" y1="240" x2="325" y2="165" stroke="#7c3aed" stroke-width="3"/>
        <line x1="390" y1="240" x2="455" y2="165" stroke="#7c3aed" stroke-width="3"/>
        <path d="M366 210 A36 36 0 0 1 414 210" fill="none" stroke="#7c3aed" stroke-width="3"/>
        <line x1="390" y1="140" x2="315" y2="210" stroke="#0891b2" stroke-width="3"/>
        <line x1="390" y1="140" x2="465" y2="210" stroke="#0891b2" stroke-width="3"/>
        <path d="M370 158 A28 28 0 0 1 410 158" fill="none" stroke="#0891b2" stroke-width="3"/>
        <text class="fig-sub" x="390" y="232" text-anchor="middle" font-size="11" fill="#7c3aed">central angle</text>
        <text class="fig-sub" x="350" y="122" text-anchor="end" font-size="11" fill="#0891b2">inscribed angle</text>
        {pin(6, 322, 250)}
        {lead(334, 246, 360, 240)}
        {pin(7, 390, 92)}
        {lead(390, 104, 390, 132)}
      </g>

      <g>
        <circle cx="620" cy="235" r="90" fill="#eff6ff" stroke="#1d4ed8" stroke-width="3"/>
        <line x1="520" y1="325" x2="720" y2="325" stroke="#dc2626" stroke-width="4"/>
        <line x1="620" y1="235" x2="620" y2="325" stroke="#1d4ed8" stroke-width="3"/>
        <path d="M620 311 H634 V325" fill="none" stroke="#0f172a" stroke-width="2.5"/>
        <circle cx="620" cy="325" r="5" fill="#dc2626"/>
        <text class="fig-sub" x="630" y="314" font-size="12" fill="#b91c1c">tangent</text>
        <text class="fig-sub" x="620" y="365" text-anchor="middle" font-size="12">point of tangency</text>
        {pin(8, 700, 292)}
        {lead(690, 304, 672, 320)}
        {pin(9, 540, 350)}
        {lead(552, 344, 598, 330)}
      </g>
'''
circle_cards = [
    dict(name='Perpendicular from centre bisects a chord', visual='''<svg viewBox="0 0 220 100"><circle cx="110" cy="52" r="40" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><line x1="78" y1="38" x2="142" y2="38" stroke="#0f172a" stroke-width="2.5"/><line x1="110" y1="52" x2="110" y2="10" stroke="#1d4ed8" stroke-width="2.5"/><path d="M110 44 H118 V38" fill="none" stroke="#0f172a" stroke-width="2"/><text x="88" y="32" font-size="12" font-family="Cambria Math, Georgia, serif">A</text><text x="146" y="32" font-size="12" font-family="Cambria Math, Georgia, serif">B</text><text x="116" y="32" font-size="12" font-family="Cambria Math, Georgia, serif">M</text></svg>''',
         eq='OM ⊥ AB → AM = MB', move='→ the perpendicular cuts the chord in half',
         eg='A diameter is the closest chord (distance 0).'),
    dict(name='Equal chords are equidistant from the centre', visual='''<svg viewBox="0 0 220 100"><circle cx="110" cy="52" r="40" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><line x1="76" y1="34" x2="144" y2="34" stroke="#0f172a" stroke-width="2.5"/><line x1="76" y1="70" x2="144" y2="70" stroke="#0f172a" stroke-width="2.5"/><line x1="110" y1="52" x2="110" y2="34" stroke="#7c3aed" stroke-width="2" stroke-dasharray="3 2"/><line x1="110" y1="52" x2="110" y2="70" stroke="#7c3aed" stroke-width="2" stroke-dasharray="3 2"/></svg>''',
         eq='PQ = RS → distances from O are equal', move='→ equal chords sit equally far from the centre',
         eg='The longer chord is closer to the centre.'),
    dict(name='Inscribed angle theorem', visual='''<svg viewBox="0 0 220 100"><circle cx="110" cy="55" r="38" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><line x1="110" y1="55" x2="80" y2="25" stroke="#7c3aed" stroke-width="2.5"/><line x1="110" y1="55" x2="140" y2="25" stroke="#7c3aed" stroke-width="2.5"/><line x1="110" y1="17" x2="80" y2="25" stroke="#0891b2" stroke-width="2.5"/><line x1="110" y1="17" x2="140" y2="25" stroke="#0891b2" stroke-width="2.5"/><text x="116" y="50" font-size="11" font-family="Cambria Math, Georgia, serif" fill="#7c3aed">central</text><text x="116" y="16" font-size="11" font-family="Cambria Math, Georgia, serif" fill="#0891b2">inscribed</text></svg>''',
         eq='inscribed angle = ½ × central angle', move='→ when both subtend the same arc',
         eg='A diameter makes the inscribed angle 90°.'),
    dict(name='Tangent–radius', visual='''<svg viewBox="0 0 220 100"><circle cx="110" cy="48" r="36" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><line x1="56" y1="84" x2="164" y2="84" stroke="#dc2626" stroke-width="2.5"/><line x1="110" y1="48" x2="110" y2="84" stroke="#1d4ed8" stroke-width="2.5"/><path d="M110 74 H120 V84" fill="none" stroke="#0f172a" stroke-width="2"/><circle cx="110" cy="84" r="3" fill="#dc2626"/><text x="118" y="80" font-size="11" font-family="Cambria Math, Georgia, serif">T</text></svg>''',
         eq='tangent ⊥ radius at T', move='→ the point of tangency creates a right angle',
         eg='This gives a right triangle for Pythagoras.'),
]
write_topic(
    'circle-geometry', 'Circle Geometry', circle_legend, circle_cards,
    figure=('0 0 720 460', circle_svg),
    eyebrow='Grade 9 Mathematics · Alberta Curriculum · Measurement &amp; Geometry',
    dek='A visual reference: the parts of a circle, the words you need, and the four properties that connect chords, angles and tangents.',
    aria='Three circle diagrams: one labels the centre, radius, diameter, chord and arc; one shows a central angle and an inscribed angle; one shows a tangent line with its point of tangency and a right angle.',
    big_mark='O',
    big_text='<strong>The big idea:</strong> a circle is full of right angles and half-angles. The perpendicular from the centre bisects a chord, a tangent meets a radius at 90°, and an inscribed angle is half its central angle.',
    rules_title='The four circle properties',
    rules_intro='Each property has a small diagram so you can see the relationship, not just read it.',
    legend_mode='grid',
)


# ── Measurement: surface area and volume ──────────────────────────────────
meas_legend = [
    ('Surface area', 'The total outside area, measured in square units (cm²).', 'material needed to cover it'),
    ('Volume', 'The space inside, measured in cubic units (cm³).', 'how much it holds'),
    ('Radius (r)', 'Distance from the centre of a circular face to its edge.', 'half the diameter'),
    ('Perpendicular height (h)', 'Straight height at 90° to the base; used for volume.', 'not the slant height'),
    ('Slant height (l)', 'Height along the slanted side of a cone or pyramid; used for surface area.', 'l² = r² + h²'),
    ('Base area (B)', 'Area of the shape the solid stands on.', 'V = B × h'),
    ('Composite object', 'A solid made by joining two or more solids.', 'cylinder + hemisphere'),
]
meas_svg = f'''
      <g>
        <ellipse cx="150" cy="118" rx="70" ry="20" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
        <path d="M80 118 V292 A70 20 0 0 0 220 292 V118" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/>
        <ellipse cx="150" cy="292" rx="70" ry="20" fill="none" stroke="#1d4ed8" stroke-width="2.5"/>
        <line x1="150" y1="118" x2="220" y2="118" stroke="#0f172a" stroke-width="2"/>
        <text class="fig-sub" x="185" y="110" font-size="12">r</text>
        <line x1="86" y1="118" x2="86" y2="292" stroke="#0f172a" stroke-width="2"/>
        <text class="fig-sub" x="66" y="210" font-size="12">h</text>
        <text class="fig-accent" x="150" y="214" text-anchor="middle" font-size="13" font-weight="700">volume</text>
        <text class="fig-accent" x="150" y="234" text-anchor="middle" font-size="12">inside</text>
        {pin(1, 58, 104)}
        {lead(70, 114, 82, 122)}
        {pin(2, 240, 214)}
        {lead(228, 214, 182, 214)}
        {pin(3, 238, 92)}
        {lead(230, 104, 214, 114)}
        {pin(4, 54, 264)}
        {lead(64, 256, 82, 244)}
      </g>

      <g>
        <ellipse cx="360" cy="300" rx="66" ry="18" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
        <line x1="360" y1="120" x2="294" y2="300" stroke="#1d4ed8" stroke-width="2.5"/>
        <line x1="360" y1="120" x2="426" y2="300" stroke="#1d4ed8" stroke-width="2.5"/>
        <line x1="360" y1="120" x2="360" y2="300" stroke="#64748b" stroke-width="2" stroke-dasharray="5 4"/>
        <text class="fig-sub" x="338" y="216" font-size="12">h</text>
        <text class="fig-sub" x="398" y="200" font-size="12">l</text>
        <text class="fig-accent" x="360" y="120" text-anchor="middle" font-size="12" font-weight="700">slant</text>
        {pin(5, 440, 190)}
        {lead(428, 196, 414, 204)}
      </g>

      <g>
        <path d="M500 170 H620 V300 H500 Z" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/>
        <path d="M500 170 L545 140 H665 L620 170" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
        <path d="M620 170 L665 140 V270 L620 300" fill="#f8fafc" stroke="#1d4ed8" stroke-width="2.5"/>
        <text class="fig-accent" x="580" y="160" text-anchor="middle" font-size="13" font-weight="700">B</text>
        <text class="fig-sub" x="580" y="326" text-anchor="middle" font-size="12">base area</text>
        {pin(6, 482, 156)}
        {lead(492, 166, 512, 170)}
      </g>

      <g>
        <ellipse cx="150" cy="390" rx="52" ry="14" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>
        <path d="M98 390 V432 A52 14 0 0 0 202 432 V390" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/>
        <path d="M98 390 A52 40 0 0 1 202 390" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>
        <text class="fig-sub" x="150" y="450" text-anchor="middle" font-size="11">composite</text>
        {pin(7, 72, 374)}
        {lead(84, 382, 96, 390)}
      </g>

      <g>
        <circle cx="380" cy="390" r="46" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/>
        <text class="fig-sub" x="380" y="396" text-anchor="middle" font-size="12">sphere</text>
      </g>
'''
meas_cards = [
    dict(name='Rectangular prism', eq='SA = 2(lw + lh + wh)<br><span style="font-size:.75em;color:#64748b">V = lwh</span>', move='→ six faces; length × width × height',
         eg='l = 4, w = 3, h = 2 → V = 24 cm³'),
    dict(name='Cylinder', eq='SA = 2πr² + 2πrh<br><span style="font-size:.75em;color:#64748b">V = πr²h</span>', move='→ two circles + curved rectangle',
         eg='r = 5, h = 8 → V = 200π cm³'),
    dict(name='Square-based pyramid', eq='SA = s² + 2sl<br><span style="font-size:.75em;color:#64748b">V = ⅓s²h</span>', move='→ square base + four triangles',
         eg='l is the slant height, h is perpendicular'),
    dict(name='Cone', eq='SA = πr² + πrl<br><span style="font-size:.75em;color:#64748b">V = ⅓πr²h</span>', move='→ circle base + curved sector',
         eg='r = 3, h = 4 → l = 5'),
    dict(name='Sphere', eq='SA = 4πr²<br><span style="font-size:.75em;color:#64748b">V = (4/3)πr³</span>', move='→ one curved surface',
         eg='r = 3 → V = 36π cm³'),
    dict(name='Slant height', eq='l² = r² + h²', move='→ Pythagoras on the cone cross-section',
         eg='r = 3, h = 4 → l = 5'),
]
meas_band = band_html(
    'Height or slant height?',
    'They are not interchangeable. The formula tells you which one it needs.',
    '<div class="band-eq"><strong>Volume</strong> uses the perpendicular height h. &nbsp; <strong>Surface area</strong> of a cone or pyramid uses the slant height l.<br>l² = r² + h² &nbsp;→&nbsp; l = √(r² + h²)</div>',
)
write_topic(
    'measurement', 'Surface Area and Volume', meas_legend, meas_cards,
    figure=('0 0 720 460', meas_svg),
    eyebrow='Grade 9 Mathematics · Alberta Curriculum · Measurement &amp; Geometry',
    dek='A visual reference: the outside and the inside of a solid, the heights that formulas need, and the five formulas to know.',
    aria='A cylinder labelled with radius, perpendicular height, surface area and volume; a cone with slant height and perpendicular height; a rectangular prism with base area; a composite cylinder plus hemisphere; and a sphere.',
    big_mark='V',
    big_text='<strong>The big idea:</strong> surface area is the outside (cm²); volume is the inside (cm³). Use perpendicular height for volume and slant height for surface area.',
    rules_title='The five formulas',
    rules_intro='Each card gives the surface area and the volume for one solid.',
    legend_mode='grid',
    band=meas_band,
)


# ── Similarity ─────────────────────────────────────────────────────────────
sim_legend = [
    ('Similar (~)', 'Same shape, proportional sides, equal corresponding angles.', '△ABC ~ △DEF'),
    ('Congruent (≅)', 'Same shape and same size; scale factor 1.', '△ABC ≅ △DEF'),
    ('Scale factor', 'Ratio of an image length to the original length.', 'image 8, original 4 → k = 2'),
    ('Corresponding sides', 'Sides in matching positions between similar figures.', 'AB corresponds to DE'),
    ('Corresponding angles', 'Angles in matching positions.', '∠A corresponds to ∠D'),
    ('Proportion', 'An equation stating two ratios are equal.', 'AB/DE = BC/EF'),
]
sim_svg = f'''
      <g>
        <polygon points="70,310 170,310 120,200" fill="#eff6ff" stroke="#1d4ed8" stroke-width="3"/>
        <polygon points="220,380 440,380 330,160" fill="#dbeafe" stroke="#1d4ed8" stroke-width="3"/>
        <path d="M86 310 A22 22 0 0 0 76 291" fill="none" stroke="#7c3aed" stroke-width="2.5"/>
        <path d="M240 380 A36 36 0 0 0 225 351" fill="none" stroke="#7c3aed" stroke-width="2.5"/>
        <text class="fig-math" x="120" y="332" text-anchor="middle" font-size="16">AB</text>
        <text class="fig-math" x="330" y="404" text-anchor="middle" font-size="16">DE</text>
        <text class="fig-sub" x="104" y="264" font-size="12">6</text>
        <text class="fig-sub" x="274" y="290" font-size="12">12</text>
        <path class="fig-line-strong" d="M182 340 H214 M206 332 L216 342 L206 352" stroke="#047857"/>
        <text class="fig-sub" x="198" y="370" text-anchor="middle" font-size="12" fill="#047857">×2</text>
        <text class="fig-sub" x="120" y="190" text-anchor="middle" font-size="12">△ABC</text>
        <text class="fig-sub" x="330" y="148" text-anchor="middle" font-size="12">△DEF</text>
        {pin(1, 196, 226)}
        {pin(3, 198, 322)}
        {lead(198, 334, 198, 338)}
        {pin(4, 360, 420)}
        {lead(352, 408, 340, 390)}
        {pin(5, 50, 286)}
        {lead(62, 292, 78, 300)}
      </g>

      <g>
        <text class="fig-sub" x="580" y="78" text-anchor="middle" font-size="11" letter-spacing="1">CONGRUENT</text>
        <polygon points="500,160 560,160 530,110" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/>
        <polygon points="600,160 660,160 630,110" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/>
        <text class="fig-math" x="580" y="146" text-anchor="middle" font-size="24" fill="#1d4ed8">≅</text>
        {pin(2, 580, 92)}
      </g>

      <g>
        <rect x="476" y="190" width="208" height="66" rx="10" fill="#fff" stroke="#e2e8f0"/>
        <text class="fig-sub" x="580" y="214" text-anchor="middle" font-size="11" letter-spacing="1">PROPORTION</text>
        <text class="fig-math" x="580" y="242" text-anchor="middle" font-size="22">AB/DE = BC/EF</text>
        {pin(6, 490, 204)}
      </g>

      <g>
        <text class="fig-sub" x="580" y="288" text-anchor="middle" font-size="11" letter-spacing="1">INDIRECT MEASUREMENT</text>
        <line x1="490" y1="400" x2="700" y2="400" stroke="#475569" stroke-width="2"/>
        <line x1="540" y1="400" x2="540" y2="350" stroke="#0f172a" stroke-width="3"/>
        <line x1="540" y1="400" x2="576" y2="400" stroke="#f59e0b" stroke-width="3"/>
        <line x1="650" y1="400" x2="650" y2="310" stroke="#0f172a" stroke-width="3"/>
        <line x1="650" y1="400" x2="700" y2="400" stroke="#f59e0b" stroke-width="3"/>
        <line x1="540" y1="350" x2="576" y2="400" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4 3"/>
        <line x1="650" y1="310" x2="700" y2="400" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4 3"/>
        <text class="fig-sub" x="595" y="330" text-anchor="middle" font-size="11">same sun angle</text>
      </g>
'''
sim_cards = [
    dict(name='Similar polygons', eq='angles equal + sides proportional', move='→ both conditions, every time',
         eg='Same shape, different size.'),
    dict(name='Triangle shortcuts', eq='AA &nbsp;·&nbsp; SSS &nbsp;·&nbsp; SAS', move='→ three ways to prove triangles similar',
         eg='AA is the most common: two equal angles.'),
    dict(name='Scale factor', eq='k = image length / original length', move='→ multiply every side by k',
         eg='image 8, original 4 → k = 2'),
    dict(name='Proportions', eq='AB/DE = BC/EF', move='→ match corresponding parts, then cross-multiply',
         eg='Solve for the missing side.'),
    dict(name='Indirect measurement', eq='h/6 = 1.5/0.9', move='→ same sun angle gives similar triangles',
         eg='h = 6 × (1.5/0.9) = 10 m'),
    dict(name='Map scale', eq='real = map × scale', move='→ multiply, then convert units',
         eg='3.6 cm × 50 000 = 1.8 km'),
]
write_topic(
    'similarity', 'Similarity and Scale', sim_legend, sim_cards,
    figure=('0 0 720 460', sim_svg),
    eyebrow='Grade 9 Mathematics · Alberta Curriculum · Measurement &amp; Geometry',
    dek='A visual reference: two similar triangles, the words that compare their parts, and the rules for scaling and measuring indirectly.',
    aria='Two similar triangles with corresponding sides and angles marked, a scale factor arrow, a congruent pair, a proportion, and a shadow diagram for indirect measurement.',
    big_mark='~',
    big_text='<strong>The big idea:</strong> similar means same shape, different size. Match the corresponding parts, write a proportion, then scale.',
    rules_title='The similarity rules',
    rules_intro='The two conditions, the three triangle shortcuts, and the scale relationships.',
    legend_mode='grid',
)


# ── Statistics ─────────────────────────────────────────────────────────────
stat_legend = [
    ('Bivariate data', 'Data with two variables measured on each subject.', '(height, shoe size)'),
    ('Scatter plot', 'Graph of bivariate data; each point is one subject.', 'x and y axes'),
    ('Correlation', 'The tendency of two variables to change together.', 'positive or negative'),
    ('Line of best fit', 'A straight line that represents the trend.', 'follows the middle'),
    ('Interpolation', 'Predicting inside the data range; more reliable.', 'within the points'),
    ('Extrapolation', 'Predicting beyond the data range; less reliable.', 'past the last point'),
    ('Outlier', 'A point far from the general pattern.', 'an unusual pair'),
]
stat_svg = f'''
      <defs>
        <linearGradient id="interp" x1="0" x2="1"><stop offset="0" stop-color="#dbeafe"/><stop offset="1" stop-color="#eff6ff"/></linearGradient>
        <linearGradient id="extrap" x1="0" x2="1"><stop offset="0" stop-color="#fef3c7"/><stop offset="1" stop-color="#fffbeb"/></linearGradient>
      </defs>
      <rect x="86" y="78" width="390" height="304" fill="url(#interp)"/>
      <rect x="476" y="78" width="44" height="304" fill="url(#extrap)"/>
      <g stroke="#e2e8f0" stroke-width="1">
        <line x1="80" y1="120" x2="520" y2="120"/><line x1="80" y1="170" x2="520" y2="170"/>
        <line x1="80" y1="220" x2="520" y2="220"/><line x1="80" y1="270" x2="520" y2="270"/>
        <line x1="80" y1="320" x2="520" y2="320"/><line x1="80" y1="370" x2="520" y2="370"/>
        <line x1="160" y1="80" x2="160" y2="382"/><line x1="240" y1="80" x2="240" y2="382"/>
        <line x1="320" y1="80" x2="320" y2="382"/><line x1="400" y1="80" x2="400" y2="382"/>
        <line x1="480" y1="80" x2="480" y2="382"/>
      </g>
      <line class="fig-line-strong" x1="80" y1="382" x2="520" y2="382" stroke="#0f172a"/>
      <line class="fig-line-strong" x1="80" y1="382" x2="80" y2="70" stroke="#0f172a"/>
      <g fill="#1d4ed8">
        <circle cx="100" cy="350" r="5"/><circle cx="140" cy="330" r="5"/><circle cx="180" cy="310" r="5"/>
        <circle cx="220" cy="292" r="5"/><circle cx="260" cy="280" r="5"/><circle cx="300" cy="250" r="5"/>
        <circle cx="340" cy="238" r="5"/><circle cx="380" cy="212" r="5"/><circle cx="420" cy="196" r="5"/>
        <circle cx="460" cy="172" r="5"/>
      </g>
      <circle cx="300" cy="160" r="7" fill="#dc2626"/>
      <line class="fig-line-strong" x1="90" y1="360" x2="515" y2="140" stroke="#047857" stroke-width="3.5"/>
      <path class="fig-line-strong" d="M420 200 L470 176 M462 164 L474 176 L460 184" stroke="#047857"/>
      <text class="fig-sub" x="380" y="100" font-size="11" letter-spacing="1"></text>
      <text class="fig-accent" x="270" y="90" font-size="12" font-weight="700">data range</text>
      <text class="fig-sub" x="498" y="90" text-anchor="middle" font-size="11">beyond</text>
      <text class="fig-sub" x="498" y="106" text-anchor="middle" font-size="11">the data</text>
      {pin(1, 60, 100)}
      <line x1="130" y1="250" x2="300" y2="250" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3"/>
      <line x1="300" y1="250" x2="300" y2="382" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3"/>
      <circle cx="300" cy="250" r="6" fill="#0f172a"/>
      {pin(2, 250, 226)}
      {lead(260, 234, 288, 246)}
      {pin(3, 360, 300)}
      {lead(370, 290, 402, 270)}
      {pin(4, 430, 250)}
      {lead(424, 238, 412, 214)}
      <text class="fig-accent" x="170" y="402" font-size="12" font-weight="700">interpolation</text>
      <text class="fig-sub" x="150" y="420" font-size="11">inside → reliable</text>
      {pin(5, 120, 402)}
      {lead(132, 392, 178, 366)}
      <text class="fig-accent" x="610" y="402" text-anchor="middle" font-size="12" font-weight="700">extrapolation</text>
      <text class="fig-sub" x="610" y="420" text-anchor="middle" font-size="11">beyond → less reliable</text>
      {pin(6, 498, 350)}
      {lead(498, 362, 498, 376)}
      <text class="fig-sub" x="345" y="138" font-size="11" fill="#b91c1c">outlier</text>
      {pin(7, 330, 182)}
      {lead(322, 172, 308, 164)}
      <text class="fig-sub" x="520" y="442" text-anchor="end" font-size="12">x</text>
      <text class="fig-sub" x="66" y="80" text-anchor="end" font-size="12">y</text>
'''
mini_corr = [
    ('Strong positive', [(8, 35), (16, 30), (24, 22), (32, 18), (40, 10)], '#047857'),
    ('Weak positive', [(8, 32), (16, 34), (24, 24), (32, 20), (40, 16)], '#65a30d'),
    ('No correlation', [(8, 20), (16, 8), (24, 30), (32, 14), (40, 26)], '#64748b'),
    ('Weak negative', [(8, 12), (16, 20), (24, 16), (32, 26), (40, 30)], '#f59e0b'),
    ('Strong negative', [(8, 10), (16, 16), (24, 20), (32, 28), (40, 34)], '#b91c1c'),
]
def corr_icon(points, color):
    dots = ''.join(f'<circle cx="{x+8}" cy="{y+6}" r="2.6" fill="{color}"/>' for x, y in points)
    return f'<svg viewBox="0 0 64 52" style="display:block;width:64px;height:52px;margin:0 auto"><rect x="4" y="4" width="52" height="44" rx="5" fill="#fff" stroke="#e2e8f0"/><line x1="8" y1="44" x2="56" y2="44" stroke="#cbd5e1"/><line x1="8" y1="8" x2="8" y2="44" stroke="#cbd5e1"/>{dots}</svg>'
corr_visual = '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">' + ''.join(
    f'<div style="text-align:center"><div style="height:52px">{corr_icon(pts,c)}</div><div style="font-size:8.5pt;font-weight:700;color:#334155;line-height:1.15">{name}</div></div>'
    for name, pts, c in mini_corr
) + '</div>'
stat_cards = [
    dict(name='Five correlation types', visual=corr_visual, eq='strong + &nbsp;·&nbsp; weak + &nbsp;·&nbsp; none &nbsp;·&nbsp; weak − &nbsp;·&nbsp; strong −',
         move='→ describe direction and strength', eg='Look at the trend, not one point.', wide=True),
    dict(name='Line of best fit', eq='through the middle of the data', move='→ follows the trend; equal points above and below',
         eg='It need not pass through the origin or a data point.'),
    dict(name='Find the equation', eq='m = (y₂ − y₁) / (x₂ − x₁)', move='→ pick two points on the line, then solve for b',
         eg='y = 7.6x + 44.4'),
    dict(name='Interpolation vs extrapolation', eq='inside the range &nbsp;·&nbsp; beyond the range', move='→ inside is more reliable',
         eg='A prediction past the data can be impossible.'),
    dict(name='Correlation ≠ causation', eq='a third variable can drive both', move='→ do not claim cause from a scatter plot',
         eg='Ice cream sales and drowning rise together in summer.'),
    dict(name='Outliers', eq='a point far from the pattern', move='→ check it before trusting the line',
         eg='One unusual pair can pull the line.'),
]
write_topic(
    'statistics', 'Statistics and Scatter Plots', stat_legend, stat_cards,
    figure=('0 0 720 460', stat_svg),
    eyebrow='Grade 9 Mathematics · Alberta Curriculum · Statistics &amp; Probability',
    dek='A visual reference: a scatter plot, the words that describe its pattern, and the rules for drawing and using a line of best fit.',
    aria='A scatter plot with a positive trend, a line of best fit, an outlier, a shaded interpolation region inside the data range and a shaded extrapolation region beyond it.',
    big_mark='↗',
    big_text='<strong>The big idea:</strong> a scatter plot shows a relationship; the line of best fit summarizes it. Predict inside the data with confidence, outside with caution.',
    rules_title='Reading a scatter plot',
    rules_intro='Correlation, the line of best fit, and the limits of a prediction.',
    legend_mode='grid',
)


# ── Probability ────────────────────────────────────────────────────────────
prob_legend = [
    ('Sample space', 'All possible outcomes.', '{HH, HT, TH, TT}'),
    ('Event', 'One or more outcomes of interest.', 'at least one head'),
    ('Theoretical probability', 'Calculated from equally likely outcomes.', 'P(even on a die) = 1/2'),
    ('Experimental probability', 'From actual trials.', '14 heads in 20 flips = 0.7'),
    ('Complementary event', 'All outcomes that are not event A.', 'P(not A) = 1 − P(A)'),
    ('Independent events', 'One outcome does not affect the other.', 'with replacement'),
    ('Dependent events', 'The first outcome changes the second.', 'without replacement'),
]
prob_svg = f'''
      <g>
        <text class="fig-sub" x="60" y="86" font-size="11" letter-spacing="1">SAMPLE SPACE · TWO COINS</text>
        <rect x="60" y="100" width="200" height="200" fill="#fff" stroke="#94a3b8" stroke-width="2"/>
        <line x1="160" y1="100" x2="160" y2="300" stroke="#cbd5e1" stroke-width="2"/>
        <line x1="60" y1="200" x2="260" y2="200" stroke="#cbd5e1" stroke-width="2"/>
        <rect x="60" y="100" width="100" height="100" fill="#dbeafe"/>
        <rect x="160" y="100" width="100" height="100" fill="#dbeafe"/>
        <rect x="60" y="200" width="100" height="100" fill="#dbeafe"/>
        <g class="fig-math" text-anchor="middle" font-size="24">
          <text x="110" y="158">HH</text><text x="210" y="158">HT</text>
          <text x="110" y="258">TH</text><text x="210" y="258">TT</text>
        </g>
        <text class="fig-sub" x="160" y="320" text-anchor="middle" font-size="12">at least one head: 3 of 4 outcomes</text>
        {pin(1, 44, 116)}
        {pin(2, 150, 220)}
        {lead(150, 232, 138, 242)}
        {pin(5, 270, 284)}
        {lead(258, 274, 236, 262)}
      </g>

      <g>
        <rect x="300" y="100" width="190" height="90" rx="10" fill="#fff" stroke="#e2e8f0"/>
        <text class="fig-sub" x="395" y="122" text-anchor="middle" font-size="11" letter-spacing="1">THEORETICAL</text>
        <text class="fig-math" x="395" y="154" text-anchor="middle" font-size="20">P(A) = favourable / total</text>
        <text class="fig-sub" x="395" y="176" text-anchor="middle" font-size="11">equally likely outcomes</text>
        {pin(3, 314, 114)}
        <rect x="300" y="210" width="190" height="90" rx="10" fill="#fff" stroke="#e2e8f0"/>
        <text class="fig-sub" x="395" y="232" text-anchor="middle" font-size="11" letter-spacing="1">EXPERIMENTAL</text>
        <text class="fig-math" x="395" y="264" text-anchor="middle" font-size="20">P(A) = successes / trials</text>
        <text class="fig-sub" x="395" y="286" text-anchor="middle" font-size="11">what actually happened</text>
        {pin(4, 314, 224)}
      </g>

      <g>
        <text class="fig-sub" x="620" y="86" text-anchor="middle" font-size="11" letter-spacing="1">REPLACEMENT</text>
        <path d="M540 110 H660 L650 250 H550 Z" fill="#f8fafc" stroke="#475569" stroke-width="2.5"/>
        <g>
          <circle cx="570" cy="150" r="11" fill="#dc2626"/><circle cx="600" cy="140" r="11" fill="#dc2626"/>
          <circle cx="630" cy="155" r="11" fill="#dc2626"/>
          <circle cx="560" cy="190" r="11" fill="#1d4ed8"/><circle cx="590" cy="180" r="11" fill="#1d4ed8"/>
          <circle cx="620" cy="192" r="11" fill="#1d4ed8"/><circle cx="640" cy="178" r="11" fill="#1d4ed8"/>
          <circle cx="580" cy="220" r="11" fill="#1d4ed8"/>
        </g>
        <text class="fig-sub" x="600" y="268" text-anchor="middle" font-size="12">3 red · 5 blue</text>
        <text class="fig-sub" x="520" y="310" font-size="12" fill="#047857">replace → independent</text>
        {pin(6, 506, 300)}
        {lead(518, 304, 532, 308)}
        <text class="fig-sub" x="520" y="342" font-size="12" fill="#b91c1c">no replace → dependent</text>
        {pin(7, 506, 332)}
        {lead(518, 336, 532, 340)}
      </g>

      <g>
        <text class="fig-sub" x="60" y="382" font-size="11" letter-spacing="1">PROBABILITY SCALE</text>
        <line class="fig-line-strong" x1="60" y1="414" x2="700" y2="414" stroke="#475569"/>
        <g class="fig-sub" text-anchor="middle" font-size="13">
          <text x="60" y="438">0</text><text x="380" y="438">1/2</text><text x="700" y="438">1</text>
        </g>
        <text class="fig-sub" x="60" y="404" text-anchor="start" font-size="11">impossible</text>
        <text class="fig-sub" x="380" y="404" text-anchor="middle" font-size="11">even chance</text>
        <text class="fig-sub" x="700" y="404" text-anchor="end" font-size="11">certain</text>
        <circle cx="380" cy="414" r="7" fill="#1d4ed8"/>
      </g>
'''
prob_cards = [
    dict(name='Theoretical probability', eq='P(A) = favourable / total', move='→ count equally likely outcomes',
         eg='P(even on a die) = 3/6 = 1/2'),
    dict(name='Experimental probability', eq='P(A) = successes / trials', move='→ use the data you collected',
         eg='14 heads in 20 flips = 0.7'),
    dict(name='Complement', eq='P(not A) = 1 − P(A)', move='→ subtract from 1',
         eg='P(not a 6) = 1 − 1/6 = 5/6'),
    dict(name='Counting principle', eq='n₁ × n₂ × n₃ × …', move='→ multiply the choices at each step',
         eg='2 coins × 6 die faces = 12 outcomes'),
    dict(name='Independent events', eq='P(A and B) = P(A) × P(B)', move='→ with replacement',
         eg='(3/8) × (5/8) = 15/64'),
    dict(name='Dependent events', eq='P(A then B) = P(A) × P(B | A)', move='→ without replacement; update the total',
         eg='(3/8) × (2/7) = 3/28'),
]
write_topic(
    'probability', 'Probability', prob_legend, prob_cards,
    figure=('0 0 720 460', prob_svg),
    eyebrow='Grade 9 Mathematics · Alberta Curriculum · Statistics &amp; Probability',
    dek='A visual reference: sample spaces, the words for events, and the rules for independent and dependent probabilities.',
    aria='A two-by-two sample space for two coins, with the event at least one head highlighted; theoretical and experimental probability cards; a bag of three red and five blue marbles with replace and no-replace arrows; and a probability scale from 0 to 1.',
    big_mark='P(A)',
    big_text='<strong>The big idea:</strong> probability is favourable outcomes over total outcomes. With replacement, events stay independent; without replacement, the sample space changes.',
    rules_title='The probability rules',
    rules_intro='One card for each formula and the situation it describes.',
    legend_mode='grid',
)
