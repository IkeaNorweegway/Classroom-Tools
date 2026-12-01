#!/usr/bin/env python3
"""Render the Grade 7 Science concept reference sheets in the Math 9 visual style.

Each sheet has one large numbered diagram, a matching vocabulary legend, and a
visual card for every rule. Worked examples and misconception tables are not
included; they live in the notes and practice.

The shared CSS is taken from the powers concepts page so the Science sheets
match the Math 9 concept sheets. Running the script rewrites the served HTML in
public/materials/ and the markdown summary in worksheets/grade-7-science/.

    python3 scripts/render_sci7_concepts.py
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
  .fig-card { fill: #fff; stroke: #cbd5e1; stroke-width: 1.5; }
  .fig-card-soft { fill: #f8fafc; stroke: #e2e8f0; stroke-width: 1.5; }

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
<title>{title} — Concept Reference | Grade 7 Science</title>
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
Grade 7 Science · Alberta Curriculum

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
    pub = ROOT / f'public/materials/sci7-{slug}-concepts-v1.html'
    pub.write_text(html, encoding='utf-8')
    md = ROOT / f'worksheets/grade-7-science/{slug}/sci7-{slug}-concepts-v1.md'
    md.parent.mkdir(parents=True, exist_ok=True)
    md.write_text(md_page(title, legend, cards, kw.get('note', 'This sheet uses one large numbered diagram, a matching vocabulary legend, and a visual card for each rule. Worked examples and misconception tables are in the notes and practice, not here.')), encoding='utf-8')
    print('wrote', pub.name)


# ── Interactions and Ecosystems ────────────────────────────────────────────
eco_legend = [
    ('Ecosystem', 'All the living and non-living things in an area, interacting.', 'a wetland'),
    ('Biotic factor', 'A living part of the ecosystem.', 'grass, rabbit, fox'),
    ('Abiotic factor', 'A non-living part of the ecosystem.', 'sunlight, water, soil'),
    ('Producer', 'Makes its own food from sunlight.', 'grass, algae'),
    ('Consumer', 'Eats other organisms for energy.', 'rabbit, fox'),
    ('Decomposer', 'Breaks down dead matter and recycles nutrients.', 'mushroom, bacteria'),
    ('Food web', 'All the connected food chains in an ecosystem.', 'who eats whom'),
    ('Trophic level', 'A feeding level in a food chain or energy pyramid.', 'producer → primary consumer'),
    ('Biodiversity', 'The variety of species and ecosystems in an area.', 'many species, many habitats'),
    ('Keystone species', 'A species with a large effect relative to its numbers.', 'beaver, wolf, grizzly'),
]
eco_svg = f'''
      <defs>
        <marker id="eco-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#475569"/>
        </marker>
        <marker id="eco-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#1d4ed8"/>
        </marker>
      </defs>

      <rect x="18" y="48" width="440" height="380" rx="16" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
      <text class="fig-sub" x="34" y="72" font-size="11" letter-spacing="1">ALBERTA ECOSYSTEM</text>

      <rect class="fig-card" x="36" y="84" width="96" height="44" rx="9"/>
      <text class="fig-label" x="84" y="104" text-anchor="middle" font-size="14">Sun</text>
      <text class="fig-sub" x="84" y="119" text-anchor="middle" font-size="10">abiotic</text>
      <rect class="fig-card" x="36" y="250" width="110" height="44" rx="9"/>
      <text class="fig-label" x="91" y="270" text-anchor="middle" font-size="14">Soil + water</text>
      <text class="fig-sub" x="91" y="285" text-anchor="middle" font-size="10">abiotic</text>

      <rect class="fig-card" x="70" y="322" width="110" height="44" rx="9"/>
      <text class="fig-label" x="125" y="342" text-anchor="middle" font-size="14">Grass</text>
      <text class="fig-sub" x="125" y="357" text-anchor="middle" font-size="10">producer</text>
      <rect class="fig-card" x="198" y="268" width="110" height="44" rx="9"/>
      <text class="fig-label" x="253" y="288" text-anchor="middle" font-size="14">Rabbit</text>
      <text class="fig-sub" x="253" y="303" text-anchor="middle" font-size="10">consumer</text>
      <rect class="fig-card" x="330" y="312" width="100" height="44" rx="9"/>
      <text class="fig-label" x="380" y="332" text-anchor="middle" font-size="14">Fox</text>
      <text class="fig-sub" x="380" y="347" text-anchor="middle" font-size="10">consumer</text>
      <rect class="fig-card" x="198" y="150" width="120" height="44" rx="9"/>
      <text class="fig-label" x="258" y="170" text-anchor="middle" font-size="14">Mushroom</text>
      <text class="fig-sub" x="258" y="185" text-anchor="middle" font-size="10">decomposer</text>

      <path class="fig-line" d="M36 106 C22 170 24 280 70 340" marker-end="url(#eco-arrow)" stroke="#f59e0b"/>
      <path class="fig-line" d="M180 344 C190 330 192 315 198 312" marker-end="url(#eco-arrow)"/>
      <path class="fig-line" d="M308 290 C320 300 326 315 332 330" marker-end="url(#eco-arrow)"/>
      <path class="fig-line" d="M240 268 C242 240 246 215 250 196" marker-end="url(#eco-arrow)" stroke-dasharray="5 4"/>
      <path class="fig-line" d="M198 172 C170 200 155 225 146 248" marker-end="url(#eco-arrow)"/>
      <path class="fig-line" d="M92 250 C94 280 102 300 106 320" marker-end="url(#eco-arrow)"/>
      <text class="fig-sub" x="252" y="232" font-size="10">dead matter</text>
      <text class="fig-sub" x="150" y="238" font-size="10">nutrients</text>

      {pin(1, 30, 412)}
      {pin(2, 422, 286)}
      {lead(414, 292, 398, 316)}
      {pin(3, 150, 104)}
      {lead(142, 106, 132, 108)}
      {pin(4, 54, 336)}
      {lead(64, 330, 70, 326)}
      {pin(5, 188, 250)}
      {lead(198, 258, 214, 270)}
      {pin(6, 334, 156)}
      {lead(330, 164, 318, 170)}
      {pin(7, 160, 210)}
      {lead(168, 220, 178, 230)}

      <g>
        <text class="fig-sub" x="590" y="68" text-anchor="middle" font-size="11" letter-spacing="1">ENERGY PYRAMID</text>
        <rect x="490" y="210" width="200" height="28" rx="4" fill="#dcfce7" stroke="#86efac"/>
        <text class="fig-sub" x="590" y="228" text-anchor="middle" font-size="10" fill="#166534">producers</text>
        <rect x="520" y="176" width="140" height="28" rx="4" fill="#fef9c3" stroke="#fde047"/>
        <text class="fig-sub" x="590" y="194" text-anchor="middle" font-size="10" fill="#854d0e">primary consumers</text>
        <rect x="550" y="142" width="80" height="28" rx="4" fill="#fed7aa" stroke="#fdba74"/>
        <text class="fig-sub" x="590" y="160" text-anchor="middle" font-size="9" fill="#9a3412">secondary</text>
        <rect x="575" y="112" width="30" height="24" rx="4" fill="#fecaca" stroke="#fca5a5"/>
        <text class="fig-sub" x="590" y="128" text-anchor="middle" font-size="8" fill="#991b1b">tertiary</text>
        <path class="fig-line-strong" d="M688 230 V118" stroke="#047857" marker-end="url(#eco-arrow-blue)"/>
        <text class="fig-sub" x="698" y="204" text-anchor="end" font-size="10" fill="#047857">10%</text>
        <text class="fig-sub" x="698" y="170" text-anchor="end" font-size="10" fill="#047857">10%</text>
        <text class="fig-sub" x="698" y="136" text-anchor="end" font-size="10" fill="#047857">10%</text>
        {pin(8, 472, 222)}
        {lead(482, 224, 490, 224)}
      </g>

      <g>
        <rect x="480" y="276" width="220" height="152" rx="12" fill="#fff" stroke="#e2e8f0"/>
        <text class="fig-sub" x="590" y="298" text-anchor="middle" font-size="11" letter-spacing="1">BIODIVERSITY</text>
        <g>
          <circle cx="520" cy="322" r="8" fill="#86efac"/><text class="fig-sub" x="520" y="342" text-anchor="middle" font-size="9">grass</text>
          <circle cx="570" cy="322" r="8" fill="#cbd5e1"/><text class="fig-sub" x="570" y="342" text-anchor="middle" font-size="9">rabbit</text>
          <circle cx="620" cy="322" r="8" fill="#fca5a5"/><text class="fig-sub" x="620" y="342" text-anchor="middle" font-size="9">fox</text>
          <circle cx="670" cy="322" r="8" fill="#d8b4fe"/><text class="fig-sub" x="670" y="342" text-anchor="middle" font-size="9">fungi</text>
        </g>
        <text class="fig-sub" x="500" y="366" font-size="10" fill="#7c3aed" font-weight="700">Keystone species</text>
        <text class="fig-sub" x="500" y="382" font-size="10">beaver builds wetlands →</text>
        <text class="fig-sub" x="500" y="396" font-size="10">many other species move in</text>
        {pin(9, 468, 292)}
        {lead(478, 296, 500, 300)}
        {pin(10, 468, 380)}
        {lead(478, 376, 498, 370)}
      </g>
'''
eco_cards = [
    dict(name='Energy flows one way', eq='Sun → producer → consumer → decomposer', move='→ arrows show the direction of energy',
         eg='Energy is not recycled back to the Sun.'),
    dict(name='The 10% rule', eq='10%', move='→ only about 10% of energy passes to the next level',
         eg='Most energy is lost as heat.'),
    dict(name='Food chain vs food web', eq='chain = one path<br><span style="font-size:.72em;color:#64748b">web = all paths</span>', move='→ a web shows every feeding connection',
         eg='Remove one species and the web changes.'),
    dict(name='Biodiversity', eq='species richness = number of species', move='→ variety of species and habitats',
         eg='Alberta parkland has high biodiversity.'),
    dict(name='Keystone species', eq='large effect, small numbers', move='→ remove it and the ecosystem changes',
         eg='Beaver, wolf, grizzly.'),
    dict(name='Change and succession', eq='disturbance → succession', move='→ ecosystems recover in stages',
         eg='Fire, flood, drought, invasive species.'),
]
write_topic(
    'interactions-ecosystems', 'Interactions and Ecosystems', eco_legend, eco_cards,
    figure=('0 0 720 460', eco_svg),
    eyebrow='Grade 7 Science · Alberta Curriculum · Unit 1',
    dek='A visual reference: an ecosystem scene, the roles in a food web, and the rules that move energy and matter through it.',
    aria='An Alberta ecosystem with the Sun, soil, grass, rabbit, fox and mushroom connected by food-web arrows; an energy pyramid with the 10 percent rule; and a biodiversity panel with a keystone beaver.',
    big_mark='→',
    big_text='<strong>The big idea:</strong> energy flows one way and matter cycles. Every organism is connected to others in a food web, and removing one species can change the whole system.',
    rules_title='The ecosystem rules',
    rules_intro='Energy flow, feeding levels, biodiversity and change, one card each.',
    legend_mode='grid',
)


# ── Plants for Food and Fibre ──────────────────────────────────────────────
plant_legend = [
    ('Cell wall', 'Rigid outer layer; gives the cell support and shape.', 'made of cellulose'),
    ('Cell membrane', 'Controls what enters and leaves the cell.', 'inside the cell wall'),
    ('Chloroplast', 'Site of photosynthesis; contains chlorophyll.', 'green oval bodies'),
    ('Vacuole', 'Large central storage sac; maintains cell pressure.', 'takes up most of the cell'),
    ('Nucleus', 'Controls cell activities; contains DNA.', 'the dark round body'),
    ('Xylem', 'Carries water and minerals up from the roots.', 'supply pipes going up'),
    ('Phloem', 'Carries sugar from the leaves to the rest of the plant.', 'distribution pipes going down'),
    ('Photosynthesis', 'Uses light, CO₂ and water to make glucose and oxygen.', 'CO₂ + H₂O + light → glucose + O₂'),
    ('Pollination', 'Pollen moves from the anther to the stigma.', 'bees, wind, water'),
    ('Germination', 'A seed sprouts when conditions are right.', 'water, warmth, oxygen'),
]
plant_svg = f'''
      <defs>
        <marker id="plant-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#475569"/>
        </marker>
        <marker id="plant-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#1d4ed8"/>
        </marker>
        <marker id="plant-arrow-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#c2410c"/>
        </marker>
      </defs>

      <g>
        <text class="fig-sub" x="34" y="76" font-size="11" letter-spacing="1">PLANT CELL</text>
        <rect x="44" y="94" width="168" height="190" rx="8" fill="#dcfce7" stroke="#4d7c0f" stroke-width="4"/>
        <rect x="56" y="106" width="144" height="166" rx="6" fill="#f0fdf4" stroke="#86efac" stroke-width="2.5"/>
        <rect x="92" y="126" width="86" height="112" rx="26" fill="#dbeafe" stroke="#3b82f6" stroke-width="2"/>
        <ellipse cx="74" cy="126" rx="11" ry="6" fill="#86efac" stroke="#166534" stroke-width="1.5"/>
        <ellipse cx="178" cy="136" rx="11" ry="6" fill="#86efac" stroke="#166534" stroke-width="1.5"/>
        <ellipse cx="124" cy="258" rx="11" ry="6" fill="#86efac" stroke="#166534" stroke-width="1.5"/>
        <ellipse cx="180" cy="256" rx="11" ry="6" fill="#86efac" stroke="#166534" stroke-width="1.5"/>
        <circle cx="76" cy="206" r="17" fill="#c4b5fd" stroke="#7c3aed" stroke-width="2"/>
        <text class="fig-sub" x="134" y="190" text-anchor="middle" font-size="10" fill="#1e40af">vacuole</text>
        {pin(1, 30, 104)}
        {lead(42, 112, 48, 116)}
        <text class="fig-sub" x="34" y="310" font-size="10">cell wall</text>
        {pin(2, 210, 120)}
        {lead(200, 116, 196, 110)}
        <text class="fig-sub" x="222" y="126" font-size="10">membrane</text>
        {pin(3, 226, 258)}
        {lead(214, 252, 190, 256)}
        <text class="fig-sub" x="222" y="278" font-size="10">chloroplast</text>
        {pin(4, 196, 178)}
        {lead(184, 182, 178, 186)}
        {pin(5, 44, 206)}
        {lead(56, 206, 60, 206)}
        <text class="fig-sub" x="30" y="230" font-size="10">nucleus</text>
      </g>

      <g>
        <text class="fig-sub" x="360" y="76" text-anchor="middle" font-size="11" letter-spacing="1">PLANT SYSTEMS</text>
        <line x1="300" y1="390" x2="430" y2="390" stroke="#8a6a3a" stroke-width="3"/>
        <path d="M360 390 V150" stroke="#3f6b33" stroke-width="7" stroke-linecap="round"/>
        <path d="M360 260 C334 250 318 230 306 208" stroke="#3f6b33" stroke-width="3" fill="none"/>
        <path d="M360 220 C386 208 400 190 410 168" stroke="#3f6b33" stroke-width="3" fill="none"/>
        <path d="M360 330 C336 322 322 306 312 288" stroke="#3f6b33" stroke-width="3" fill="none"/>
        <ellipse cx="308" cy="208" rx="26" ry="14" fill="#86efac" stroke="#3f6b33" stroke-width="2"/>
        <ellipse cx="410" cy="168" rx="26" ry="14" fill="#86efac" stroke="#3f6b33" stroke-width="2"/>
        <ellipse cx="314" cy="288" rx="26" ry="14" fill="#86efac" stroke="#3f6b33" stroke-width="2"/>
        <path d="M360 390 C350 414 340 426 328 436 M360 390 C370 414 380 426 392 436" stroke="#8a6a3a" stroke-width="2.5" fill="none"/>
        <path d="M346 370 V168" stroke="#1d4ed8" stroke-width="4" marker-end="url(#plant-arrow-blue)"/>
        <path d="M374 178 V370" stroke="#c2410c" stroke-width="4" marker-end="url(#plant-arrow-orange)"/>
        <text class="fig-sub" x="300" y="160" font-size="11" fill="#1d4ed8" font-weight="700">xylem</text>
        <text class="fig-sub" x="300" y="174" font-size="10" fill="#1d4ed8">water up</text>
        <text class="fig-sub" x="384" y="206" font-size="11" fill="#c2410c" font-weight="700">phloem</text>
        <text class="fig-sub" x="384" y="220" font-size="10" fill="#c2410c">sugar down</text>
        {pin(6, 332, 350)}
        {lead(340, 356, 346, 360)}
        {pin(7, 400, 320)}
        {lead(394, 330, 378, 336)}
      </g>

      <g>
        <rect x="462" y="60" width="238" height="132" rx="12" fill="#fff" stroke="#e2e8f0"/>
        <text class="fig-sub" x="581" y="84" text-anchor="middle" font-size="11" letter-spacing="1">PHOTOSYNTHESIS</text>
        <text class="fig-math" x="581" y="120" text-anchor="middle" font-size="17">CO₂ + H₂O + light</text>
        <text class="fig-math fig-accent" x="581" y="150" text-anchor="middle" font-size="20">→ glucose + O₂</text>
        <text class="fig-sub" x="581" y="176" text-anchor="middle" font-size="10">chlorophyll captures the light</text>
        {pin(8, 476, 74)}
      </g>

      <g>
        <text class="fig-sub" x="581" y="214" text-anchor="middle" font-size="11" letter-spacing="1">FLOWER TO SEED</text>
        <line x1="520" y1="390" x2="660" y2="390" stroke="#8a6a3a" stroke-width="2.5"/>
        <line x1="560" y1="390" x2="560" y2="300" stroke="#3f6b33" stroke-width="4"/>
        <circle cx="560" cy="286" r="16" fill="#fde68a" stroke="#c98a0a" stroke-width="2"/>
        <g fill="#f9a8d4" stroke="#be185d" stroke-width="1.5">
          <ellipse cx="560" cy="256" rx="12" ry="18"/><ellipse cx="590" cy="278" rx="18" ry="12"/>
          <ellipse cx="530" cy="278" rx="18" ry="12"/><ellipse cx="560" cy="306" rx="12" ry="16"/>
        </g>
        <path class="fig-line" d="M590 250 C610 230 610 210 590 196" marker-end="url(#plant-arrow)" stroke="#be185d"/>
        <text class="fig-sub" x="608" y="226" font-size="10" fill="#be185d">pollination</text>
        <text class="fig-sub" x="560" y="244" text-anchor="middle" font-size="10">flower</text>
        <path d="M630 390 C626 370 626 360 630 348" stroke="#3f6b33" stroke-width="3" fill="none"/>
        <ellipse cx="646" cy="360" rx="16" ry="9" fill="#86efac" stroke="#3f6b33" stroke-width="1.5" transform="rotate(-30 646 360)"/>
        <text class="fig-sub" x="646" y="382" text-anchor="middle" font-size="10">germination</text>
        {pin(9, 476, 230)}
        {lead(488, 236, 540, 258)}
        {pin(10, 476, 360)}
        {lead(488, 364, 610, 370)}
      </g>
'''
plant_cards = [
    dict(name='Cell theory', eq='all living things are made of cells', move='→ cells come from existing cells',
         eg='One cell or many, the cell is the unit of life.'),
    dict(name='Plant cell vs animal cell', eq='cell wall · chloroplasts · large vacuole', move='→ three plant-only features',
         eg='Animal cells have a membrane but no wall.'),
    dict(name='Xylem vs phloem', eq='xylem: water up<br><span style="font-size:.75em;color:#1d4ed8">phloem: sugar down</span>', move='→ two vascular tissues, two directions',
         eg='Roots send water up; leaves send sugar down.'),
    dict(name='Photosynthesis', eq='CO₂ + H₂O + light → glucose + O₂', move='→ chlorophyll captures the light',
         eg='Leaves are the main food factory.'),
    dict(name='Sexual vs asexual reproduction', eq='two parents → variation<br><span style="font-size:.75em;color:#64748b">one parent → clones</span>', move='→ variation vs speed',
         eg='Seeds vs runners, bulbs, cuttings.'),
    dict(name='Pollination → fertilization → germination', eq='pollen → egg → seed sprouts', move='→ three steps in order',
         eg='Wind, water or animals can pollinate.'),
]
write_topic(
    'plants-food-fibre', 'Plants for Food and Fibre', plant_legend, plant_cards,
    figure=('0 0 720 460', plant_svg),
    eyebrow='Grade 7 Science · Alberta Curriculum · Unit 2',
    dek='A visual reference: a plant cell, the tissues that move water and sugar, and the processes that feed and reproduce a plant.',
    aria='A plant cell labelled with cell wall, membrane, chloroplast, vacuole and nucleus; a plant showing xylem carrying water up and phloem carrying sugar down; a photosynthesis equation; and a flower-to-seed panel.',
    big_mark='CO₂',
    big_text='<strong>The big idea:</strong> plants capture light, move water and sugar through vascular tissue, and reproduce sexually or asexually.',
    rules_title='The plant rules',
    rules_intro='Cells, tissues, photosynthesis and reproduction, one card each.',
    legend_mode='grid',
)


# ── Heat and Temperature ───────────────────────────────────────────────────
heat_legend = [
    ('Temperature', 'The average kinetic energy of the particles; measured in °C or K.', '20 °C, 293 K'),
    ('Heat', 'Thermal energy transferred from a hotter object to a colder one.', 'flows hot → cold'),
    ('Thermal energy', 'The total kinetic energy of all the particles in an object.', 'a lake stores more than a cup'),
    ('Thermal equilibrium', 'No net heat flow; objects are at the same temperature.', 'both at 80 °C'),
    ('Conduction', 'Heat transfer by direct contact, mainly in solids.', 'a metal spoon in soup'),
    ('Convection', 'Heat transfer by moving fluids; currents carry the energy.', 'boiling water, wind'),
    ('Radiation', 'Heat transfer by electromagnetic waves; no medium needed.', 'sunlight, a campfire'),
    ('Insulator', 'A material that slows heat transfer.', 'wool, foam, air'),
    ('Specific heat capacity', 'Energy needed to raise the temperature of 1 g by 1 °C.', 'water is high; metal is low'),
    ('Absolute zero', 'The lowest possible temperature; particles have minimum energy.', '0 K = −273 °C'),
]
heat_svg = f'''
      <defs>
        <marker id="heat-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#c2410c"/>
        </marker>
        <marker id="heat-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#1d4ed8"/>
        </marker>
      </defs>

      <g>
        <text class="fig-sub" x="34" y="72" font-size="11" letter-spacing="1">TEMPERATURE</text>
        <rect x="72" y="86" width="24" height="112" rx="12" fill="#fff" stroke="#94a3b8" stroke-width="2"/>
        <rect x="78" y="130" width="12" height="68" rx="6" fill="#dc2626"/>
        <circle cx="84" cy="212" r="20" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
        <g class="fig-sub" font-size="9">
          <text x="106" y="102">100 °C</text><text x="172" y="102">373 K</text>
          <text x="106" y="174">0 °C</text><text x="172" y="174">273 K</text>
          <text x="106" y="240">−273 °C</text><text x="172" y="240">0 K</text>
        </g>
        <text class="fig-sub" x="200" y="140" font-size="10">hot → particles move faster</text>
        <text class="fig-sub" x="200" y="158" font-size="10">cold → particles move slower</text>
        {pin(1, 42, 94)}
        {lead(54, 100, 70, 102)}
        {pin(10, 42, 234)}
        {lead(56, 228, 66, 220)}
      </g>

      <g>
        <text class="fig-sub" x="34" y="272" font-size="11" letter-spacing="1">HEAT VS TEMPERATURE</text>
        <rect x="58" y="292" width="66" height="58" rx="6" fill="#dbeafe" stroke="#3b82f6" stroke-width="2"/>
        <text class="fig-math fig-accent" x="91" y="326" text-anchor="middle" font-size="17">80 °C</text>
        <text class="fig-sub" x="91" y="370" text-anchor="middle" font-size="9">few particles</text>
        <ellipse cx="232" cy="320" rx="52" ry="23" fill="#bfdbfe" stroke="#3b82f6" stroke-width="2"/>
        <text class="fig-math fig-accent" x="232" y="326" text-anchor="middle" font-size="17">80 °C</text>
        <text class="fig-sub" x="232" y="370" text-anchor="middle" font-size="9">many particles</text>
        <text class="fig-sub" x="170" y="400" text-anchor="middle" font-size="10">same temperature, different total energy</text>
        {pin(2, 40, 298)}
        {lead(52, 302, 58, 306)}
        {pin(3, 310, 308)}
        {lead(300, 310, 286, 316)}
        {pin(4, 40, 420)}
        {lead(52, 414, 100, 404)}
      </g>

      <g>
        <text class="fig-sub" x="535" y="72" text-anchor="middle" font-size="11" letter-spacing="1">SPECIFIC HEAT</text>
        <line x1="402" y1="190" x2="688" y2="190" stroke="#475569" stroke-width="2"/>
        <line x1="402" y1="190" x2="402" y2="88" stroke="#475569" stroke-width="2"/>
        <path d="M406 186 C470 178 520 136 688 108" fill="none" stroke="#1d4ed8" stroke-width="3"/>
        <path d="M406 186 C450 150 480 108 555 92" fill="none" stroke="#c2410c" stroke-width="3"/>
        <text class="fig-sub" x="588" y="116" font-size="10" fill="#1d4ed8">water: slow</text>
        <text class="fig-sub" x="548" y="86" font-size="10" fill="#c2410c">metal: fast</text>
        <text class="fig-sub" x="545" y="208" text-anchor="middle" font-size="9">time →</text>
        {pin(9, 384, 100)}
        {lead(396, 106, 410, 120)}
      </g>

      <g>
        <rect x="370" y="240" width="160" height="90" rx="10" fill="#fff" stroke="#e2e8f0"/>
        <text class="fig-sub" x="450" y="260" text-anchor="middle" font-size="10" letter-spacing="1">CONDUCTION</text>
        <line x1="386" y1="300" x2="484" y2="300" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>
        <path d="M402 318 C398 308 404 300 414 297 C424 300 430 308 426 318 Z" fill="#f59e0b" stroke="#c2410c"/>
        <path class="fig-line" d="M420 296 C430 286 442 280 456 276" marker-end="url(#heat-arrow)" stroke="#c2410c"/>
        <text class="fig-sub" x="450" y="322" text-anchor="middle" font-size="9">contact, solids</text>
        {pin(5, 380, 276)}
        {lead(392, 278, 400, 288)}
      </g>

      <g>
        <rect x="540" y="240" width="160" height="90" rx="10" fill="#fff" stroke="#e2e8f0"/>
        <text class="fig-sub" x="620" y="260" text-anchor="middle" font-size="10" letter-spacing="1">CONVECTION</text>
        <path d="M580 282 H660 L652 316 H588 Z" fill="#dbeafe" stroke="#3b82f6" stroke-width="2"/>
        <path d="M596 298 C614 290 630 290 644 300" fill="none" stroke="#1d4ed8" stroke-width="2" marker-end="url(#heat-arrow-blue)"/>
        <path d="M640 310 C622 318 606 318 594 308" fill="none" stroke="#c2410c" stroke-width="2" marker-end="url(#heat-arrow)"/>
        <text class="fig-sub" x="620" y="322" text-anchor="middle" font-size="9">moving fluids</text>
        {pin(6, 550, 276)}
        {lead(562, 278, 578, 286)}
      </g>

      <g>
        <rect x="370" y="340" width="160" height="90" rx="10" fill="#fff" stroke="#e2e8f0"/>
        <text class="fig-sub" x="450" y="360" text-anchor="middle" font-size="10" letter-spacing="1">RADIATION</text>
        <circle cx="414" cy="392" r="16" fill="#fde047" stroke="#c98a0a" stroke-width="2"/>
        <g stroke="#e0a515" stroke-width="2">
          <line x1="414" y1="370" x2="414" y2="364"/><line x1="414" y1="414" x2="414" y2="420"/>
          <line x1="392" y1="392" x2="386" y2="392"/><line x1="436" y1="392" x2="442" y2="392"/>
        </g>
        <path d="M436 386 C456 380 470 386 480 398" fill="none" stroke="#e0a515" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#heat-arrow)"/>
        <path d="M454 414 C466 404 476 400 488 398" fill="none" stroke="#e0a515" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#heat-arrow)"/>
        <text class="fig-sub" x="450" y="422" text-anchor="middle" font-size="9">electromagnetic waves</text>
        {pin(7, 384, 366)}
        {lead(394, 372, 404, 382)}
      </g>

      <g>
        <rect x="540" y="340" width="160" height="90" rx="10" fill="#fff" stroke="#e2e8f0"/>
        <text class="fig-sub" x="620" y="360" text-anchor="middle" font-size="10" letter-spacing="1">INSULATOR</text>
        <rect x="590" y="388" width="60" height="30" rx="8" fill="#fce7f3" stroke="#be185d" stroke-width="2"/>
        <rect x="602" y="376" width="36" height="16" rx="6" fill="#dbeafe" stroke="#3b82f6" stroke-width="1.5"/>
        <text class="fig-sub" x="620" y="426" text-anchor="middle" font-size="9">slows heat</text>
        {pin(8, 550, 376)}
        {lead(562, 380, 588, 392)}
      </g>
'''
heat_cards = [
    dict(name='Heat vs temperature', eq='heat = total energy transferred<br><span style="font-size:.75em;color:#64748b">temperature = average particle motion</span>', move='→ same temperature does not mean same energy',
         eg='A lake at 20 °C holds more thermal energy than a cup at 20 °C.'),
    dict(name='Celsius ↔ Kelvin', eq='K = °C + 273', move='→ add 273 to go from °C to K',
         eg='0 °C = 273 K'),
    dict(name='Particle model', eq='heat → faster particles → expansion', move='→ cooling → slower particles → contraction',
         eg='A balloon shrinks in the cold.'),
    dict(name='Three transfer modes', eq='conduction · convection · radiation', move='→ contact, currents, waves',
         eg='Conduction needs contact; radiation does not.'),
    dict(name='Thermal equilibrium', eq='heat flows hot → cold until equal', move='→ then the net flow stops',
         eg='A warm drink cools to room temperature.'),
    dict(name='Specific heat and insulation', eq='water: high specific heat', move='→ water heats and cools slowly; insulators slow transfer',
         eg='Coastal air changes temperature slowly.'),
]
write_topic(
    'heat-temperature', 'Heat and Temperature', heat_legend, heat_cards,
    figure=('0 0 720 460', heat_svg),
    eyebrow='Grade 7 Science · Alberta Curriculum · Unit 3',
    dek='A visual reference: temperature and heat, the particle model, and the three ways energy moves.',
    aria='A thermometer with Celsius and Kelvin scales, a cup and a lake at the same temperature with different thermal energy, a specific-heat graph, and panels for conduction, convection, radiation and insulation.',
    big_mark='°C',
    big_text='<strong>The big idea:</strong> heat is energy in transit; temperature measures the average motion of the particles. Heat always flows from hot to cold until equilibrium.',
    rules_title='The heat rules',
    rules_intro='Heat and temperature, the particle model, and the three transfer modes.',
    legend_mode='grid',
)


# ── Structures and Forces ──────────────────────────────────────────────────
struct_legend = [
    ('Solid structure', 'Made throughout of solid material; no internal spaces.', 'dam, brick wall'),
    ('Frame structure', 'A rigid network of connected members with open spaces.', 'bicycle, Eiffel Tower'),
    ('Shell structure', 'A thin curved surface that distributes forces.', 'egg, dome, car body'),
    ('Dead load', 'The permanent weight of the structure itself.', 'beams, walls, roof'),
    ('Live load', 'Temporary weight the structure carries.', 'people, furniture, snow'),
    ('Compression', 'A pushing force that squashes or shortens.', 'top of a loaded beam'),
    ('Tension', 'A pulling force that stretches or lengthens.', 'bottom of a loaded beam'),
    ('Centre of gravity', 'The point where the whole weight acts.', 'low CoG = stable'),
    ('Base of support', 'The area under a structure that keeps it upright.', 'wide base = stable'),
    ('Mechanical advantage', 'Load force divided by effort force.', 'MA > 1 multiplies force'),
]
struct_svg = f'''
      <defs>
        <marker id="st-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#475569"/>
        </marker>
        <marker id="st-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#dc2626"/>
        </marker>
        <marker id="st-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#1d4ed8"/>
        </marker>
      </defs>

      <g>
        <text class="fig-sub" x="34" y="76" font-size="11" letter-spacing="1">STRUCTURE TYPES</text>
        <path d="M40 130 H126 L148 190 H18 Z" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
        <text class="fig-sub" x="82" y="214" text-anchor="middle" font-size="10">SOLID</text>
        {pin(1, 30, 108)}
        {lead(42, 116, 56, 132)}

        <path d="M188 190 V120 L250 190 Z M188 120 L250 190 M188 190 L250 120" fill="none" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round"/>
        <text class="fig-sub" x="219" y="214" text-anchor="middle" font-size="10">FRAME</text>
        {pin(2, 178, 108)}
        {lead(190, 116, 198, 124)}

        <path d="M310 190 Q360 100 410 190 Z" fill="#e2e8f0" stroke="#475569" stroke-width="3"/>
        <path d="M320 190 Q360 120 400 190" fill="none" stroke="#94a3b8" stroke-width="1.5"/>
        <text class="fig-sub" x="360" y="214" text-anchor="middle" font-size="10">SHELL</text>
        {pin(3, 300, 108)}
        {lead(312, 116, 326, 128)}
      </g>

      <g>
        <text class="fig-sub" x="34" y="268" font-size="11" letter-spacing="1">LOADS AND INTERNAL FORCES</text>
        <text class="fig-sub" x="160" y="292" text-anchor="middle" font-size="10" fill="#b91c1c">dead load</text>
        <text class="fig-sub" x="300" y="292" text-anchor="middle" font-size="10" fill="#b91c1c">live load</text>
        <path class="fig-line" d="M160 300 V338" marker-end="url(#st-arrow)" stroke="#dc2626"/>
        <path class="fig-line" d="M300 300 V338" marker-end="url(#st-arrow)" stroke="#dc2626"/>
        <rect x="60" y="344" width="360" height="24" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>
        <path d="M72 368 L60 388 H84 Z" fill="#475569"/>
        <path d="M408 368 L396 388 H420 Z" fill="#475569"/>
        <path class="fig-line" d="M60 332 H100" marker-end="url(#st-arrow-red)" stroke="#dc2626"/>
        <path class="fig-line" d="M420 332 H380" marker-end="url(#st-arrow-red)" stroke="#dc2626"/>
        <text class="fig-sub" x="240" y="326" text-anchor="middle" font-size="10" fill="#b91c1c">compression (top)</text>
        <path class="fig-line" d="M120 384 H76" marker-end="url(#st-arrow-blue)" stroke="#1d4ed8"/>
        <path class="fig-line" d="M360 384 H404" marker-end="url(#st-arrow-blue)" stroke="#1d4ed8"/>
        <text class="fig-sub" x="240" y="402" text-anchor="middle" font-size="10" fill="#1d4ed8">tension (bottom)</text>
        {pin(4, 96, 286)}
        {lead(108, 290, 140, 298)}
        {pin(5, 364, 286)}
        {lead(352, 290, 320, 298)}
        {pin(6, 100, 312)}
        {lead(104, 322, 82, 330)}
        {pin(7, 240, 418)}
        {lead(240, 406, 240, 394)}
      </g>

      <g>
        <text class="fig-sub" x="600" y="268" text-anchor="middle" font-size="11" letter-spacing="1">STABILITY</text>
        <rect x="552" y="292" width="96" height="92" rx="3" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>
        <circle cx="600" cy="330" r="7" fill="#dc2626"/>
        <line x1="530" y1="384" x2="670" y2="384" stroke="#475569" stroke-width="4"/>
        <path d="M600 330 V384" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="4 3"/>
        <text class="fig-sub" x="600" y="404" text-anchor="middle" font-size="10">base of support</text>
        {pin(8, 528, 314)}
        {lead(540, 318, 552, 326)}
        {pin(9, 528, 398)}
        {lead(540, 396, 566, 388)}
      </g>

      <g>
        <text class="fig-sub" x="34" y="436" font-size="11" letter-spacing="1">SIMPLE MACHINE</text>
        <path d="M100 480 L280 462 M100 480 L280 462" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
        <path d="M180 496 L196 466 H164 Z" fill="#475569"/>
        <rect x="82" y="446" width="34" height="28" rx="3" fill="#fca5a5" stroke="#b91c1c"/>
        <text class="fig-sub" x="99" y="464" text-anchor="middle" font-size="9">load</text>
        <path class="fig-line" d="M300 446 V476" marker-end="url(#st-arrow)" stroke="#1d4ed8"/>
        <text class="fig-sub" x="300" y="438" text-anchor="middle" font-size="9" fill="#1d4ed8">effort</text>
        <text class="fig-sub" x="190" y="522" text-anchor="middle" font-size="10">lever</text>
      </g>

      <g>
        <rect x="380" y="432" width="320" height="96" rx="12" fill="#fff" stroke="#e2e8f0"/>
        <text class="fig-sub" x="540" y="456" text-anchor="middle" font-size="11" letter-spacing="1">MECHANICAL ADVANTAGE</text>
        <text class="fig-math" x="540" y="488" text-anchor="middle" font-size="22">MA = load force / effort force</text>
        <text class="fig-sub" x="540" y="510" text-anchor="middle" font-size="10">MA &gt; 1 multiplies force; MA &lt; 1 changes direction</text>
        {pin(10, 392, 448)}
      </g>
'''
struct_cards = [
    dict(name='Structure types', eq='solid · frame · shell · combination', move='→ how the load travels through the structure',
         eg='A dam is solid; a bicycle is a frame; an egg is a shell.'),
    dict(name='Loads', eq='dead · live · dynamic', move='→ permanent, temporary, moving',
         eg='Walls are dead; people are live; wind is dynamic.'),
    dict(name='Internal forces', eq='compression · tension · shear · torsion', move='→ push, pull, slide, twist',
         eg='The top of a loaded beam is in compression; the bottom is in tension.'),
    dict(name='Stability', eq='low centre of gravity + wide base', move='→ add triangulation to stop wobble',
         eg='A low, wide bookshelf is harder to tip.'),
    dict(name='Simple machines', eq='lever · pulley · wheel and axle · inclined plane · wedge · screw', move='→ change the size or direction of a force',
         eg='A ramp is an inclined plane.'),
    dict(name='Mechanical advantage', eq='MA = load force / effort force', move='→ MA &gt; 1 multiplies the effort',
         eg='A pulley can lift a heavy load with less effort.'),
]
write_topic(
    'structures-forces', 'Structures and Forces', struct_legend, struct_cards,
    figure=('0 0 720 540', struct_svg),
    eyebrow='Grade 7 Science · Alberta Curriculum · Unit 4',
    dek='A visual reference: the three structure types, the loads they carry, the forces inside them, and how machines give a mechanical advantage.',
    aria='A solid dam, a frame truss and a shell dome; a loaded beam with compression and tension arrows; a centre of gravity and base of support diagram; and a lever with a mechanical advantage card.',
    big_mark='F',
    big_text='<strong>The big idea:</strong> every structure carries loads by pushing, pulling, bending or twisting. Stability comes from a low centre of gravity and a wide base.',
    rules_title='The structures rules',
    rules_intro='Structure types, loads, internal forces, stability and simple machines.',
    legend_mode='grid',
)


# ── Planet Earth ───────────────────────────────────────────────────────────
earth_legend = [
    ('Crust', 'The thin, rocky outer layer of Earth.', 'where we live'),
    ('Mantle', 'Hot rock that flows slowly; drives plate motion.', 'convection currents'),
    ('Outer core', 'Liquid metal layer around the inner core.', 'creates the magnetic field'),
    ('Inner core', 'Solid metal centre under extreme pressure.', 'iron and nickel'),
    ('Igneous rock', 'Forms when magma or lava cools and solidifies.', 'granite, basalt'),
    ('Sedimentary rock', 'Forms when sediments are compacted and cemented.', 'limestone, sandstone'),
    ('Metamorphic rock', 'Forms when existing rock is changed by heat and pressure.', 'marble, slate'),
    ('Tectonic plate', 'A large moving slab of Earth’s crust and upper mantle.', 'North American plate'),
    ('Divergent boundary', 'Plates move apart; magma rises to fill the gap.', 'mid-ocean ridge'),
    ('Convergent boundary', 'Plates move together; one may subduct.', 'mountains, volcanoes'),
    ('Transform boundary', 'Plates slide past each other.', 'San Andreas fault'),
]
earth_svg = f'''
      <defs>
        <marker id="earth-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#475569"/>
        </marker>
        <marker id="earth-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#dc2626"/>
        </marker>
      </defs>

      <g>
        <text class="fig-sub" x="34" y="76" font-size="11" letter-spacing="1">EARTH'S LAYERS</text>
        <circle cx="150" cy="236" r="118" fill="#a16207" stroke="#713f12" stroke-width="3"/>
        <circle cx="150" cy="236" r="106" fill="#f97316" stroke="#c2410c" stroke-width="2"/>
        <circle cx="150" cy="236" r="68" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
        <circle cx="150" cy="236" r="36" fill="#fbbf24" stroke="#92400e" stroke-width="2"/>
        <text class="fig-sub" x="150" y="240" text-anchor="middle" font-size="10" fill="#713f12">inner core</text>
        <text class="fig-sub" x="150" y="176" text-anchor="middle" font-size="10" fill="#7c2d12">outer core</text>
        <text class="fig-sub" x="150" y="146" text-anchor="middle" font-size="10" fill="#fff">mantle</text>
        <text class="fig-sub" x="150" y="128" text-anchor="middle" font-size="10" fill="#fff">crust</text>
        {pin(1, 34, 120)}
        {lead(46, 128, 82, 142)}
        {pin(2, 34, 172)}
        {lead(46, 176, 94, 166)}
        {pin(3, 34, 218)}
        {lead(46, 220, 104, 194)}
        {pin(4, 34, 292)}
        {lead(46, 288, 118, 248)}
      </g>

      <g>
        <text class="fig-sub" x="370" y="76" text-anchor="middle" font-size="11" letter-spacing="1">ROCK CYCLE</text>
        <rect class="fig-card" x="300" y="100" width="140" height="44" rx="9"/>
        <text class="fig-label" x="370" y="120" text-anchor="middle" font-size="14">Igneous</text>
        <text class="fig-sub" x="370" y="135" text-anchor="middle" font-size="9">cooling magma</text>
        <rect class="fig-card" x="300" y="250" width="140" height="44" rx="9"/>
        <text class="fig-label" x="370" y="270" text-anchor="middle" font-size="14">Sedimentary</text>
        <text class="fig-sub" x="370" y="285" text-anchor="middle" font-size="9">compaction + cementing</text>
        <rect class="fig-card" x="300" y="350" width="140" height="44" rx="9"/>
        <text class="fig-label" x="370" y="370" text-anchor="middle" font-size="14">Metamorphic</text>
        <text class="fig-sub" x="370" y="385" text-anchor="middle" font-size="9">heat + pressure</text>
        <path class="fig-line" d="M430 144 C490 164 490 230 442 250" marker-end="url(#earth-arrow)" stroke-dasharray="5 4"/>
        <text class="fig-sub" x="496" y="196" font-size="9">weathering</text>
        <path class="fig-line" d="M442 294 C490 314 490 336 442 350" marker-end="url(#earth-arrow)" stroke-dasharray="5 4"/>
        <text class="fig-sub" x="496" y="326" font-size="9">heat + pressure</text>
        <path class="fig-line" d="M300 372 C250 352 250 160 300 124" marker-end="url(#earth-arrow)" stroke-dasharray="5 4"/>
        <text class="fig-sub" x="240" y="250" font-size="9">melting</text>
        {pin(5, 288, 110)}
        {lead(300, 118, 316, 120)}
        {pin(6, 288, 260)}
        {lead(300, 268, 316, 270)}
        {pin(7, 288, 360)}
        {lead(300, 368, 316, 370)}
      </g>

      <g>
        <text class="fig-sub" x="600" y="76" text-anchor="middle" font-size="11" letter-spacing="1">PLATE BOUNDARIES</text>
        <text class="fig-sub" x="600" y="100" text-anchor="middle" font-size="9">divergent</text>
        <rect x="530" y="108" width="60" height="22" rx="3" fill="#dbeafe" stroke="#1d4ed8"/>
        <rect x="610" y="108" width="60" height="22" rx="3" fill="#dbeafe" stroke="#1d4ed8"/>
        <path class="fig-line" d="M560 119 H530" marker-end="url(#earth-arrow)"/>
        <path class="fig-line" d="M640 119 H670" marker-end="url(#earth-arrow)"/>
        <path d="M590 130 L600 108 L610 130" fill="#f97316" stroke="#c2410c"/>
        {pin(8, 512, 108)}
        {lead(524, 114, 530, 118)}
        {pin(9, 512, 140)}
        {lead(524, 138, 570, 132)}

        <text class="fig-sub" x="600" y="184" text-anchor="middle" font-size="9">convergent</text>
        <rect x="530" y="192" width="60" height="22" rx="3" fill="#dbeafe" stroke="#1d4ed8"/>
        <rect x="610" y="192" width="60" height="22" rx="3" fill="#dbeafe" stroke="#1d4ed8"/>
        <path class="fig-line" d="M530 203 H570" marker-end="url(#earth-arrow)"/>
        <path class="fig-line" d="M670 203 H630" marker-end="url(#earth-arrow)"/>
        <path d="M590 214 L600 226 L610 214" fill="#f97316" stroke="#c2410c"/>
        {pin(10, 512, 196)}
        {lead(524, 200, 544, 202)}

        <text class="fig-sub" x="600" y="268" text-anchor="middle" font-size="9">transform</text>
        <rect x="530" y="276" width="60" height="22" rx="3" fill="#dbeafe" stroke="#1d4ed8"/>
        <rect x="610" y="276" width="60" height="22" rx="3" fill="#dbeafe" stroke="#1d4ed8"/>
        <path class="fig-line" d="M560 288 H530" marker-end="url(#earth-arrow)"/>
        <path class="fig-line" d="M640 276 H670" marker-end="url(#earth-arrow)"/>
        <path d="M590 288 H610" stroke="#dc2626" stroke-width="3" stroke-dasharray="4 3"/>
        {pin(11, 512, 280)}
        {lead(524, 284, 544, 286)}
      </g>
'''
earth_cards = [
    dict(name="Earth's layers", eq='crust · mantle · outer core · inner core', move='→ rocky, hot rock, liquid metal, solid metal',
         eg='The outer core is liquid; the inner core is solid.'),
    dict(name='The rock cycle', eq='igneous · sedimentary · metamorphic', move='→ cooling, compaction, heat and pressure',
         eg='Any rock type can become any other.'),
    dict(name='Plate boundaries', eq='divergent · convergent · transform', move='→ apart, together, slide past',
         eg='Earthquakes and volcanoes cluster at boundaries.'),
    dict(name='Evidence for plate tectonics', eq='fit · fossils · magnetic stripes · GPS', move='→ matching clues across continents',
         eg='Africa and South America fit like puzzle pieces.'),
    dict(name='Earthquakes', eq='focus (inside) · epicenter (surface)', move='→ Richter measures energy; Mercalli measures effects',
         eg='The epicenter is directly above the focus.'),
    dict(name='Volcanoes', eq='shield: fluid lava, gentle<br><span style="font-size:.75em;color:#64748b">composite: thick lava, explosive</span>', move='→ lava viscosity controls the eruption style',
         eg='Mauna Loa is a shield volcano.'),
]
write_topic(
    'planet-earth', 'Planet Earth', earth_legend, earth_cards,
    figure=('0 0 720 460', earth_svg),
    eyebrow='Grade 7 Science · Alberta Curriculum · Unit 5',
    dek='A visual reference: Earth’s layers, the rock cycle, and the plate boundaries that build mountains, volcanoes and earthquakes.',
    aria='A cutaway of Earth with crust, mantle, outer core and inner core; a rock cycle triangle with igneous, sedimentary and metamorphic rocks; and diagrams of divergent, convergent and transform plate boundaries.',
    big_mark='O',
    big_text='<strong>The big idea:</strong> Earth is dynamic: its plates move, rocks recycle, and surface features are built and worn down.',
    rules_title='The Planet Earth rules',
    rules_intro='Layers, rocks, plates, earthquakes and volcanoes, one card each.',
    legend_mode='grid',
)
