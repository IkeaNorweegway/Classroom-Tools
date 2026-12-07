"""Shared kit for the concept reference sheets (Math 9 and Science 7).

A figure is a list of panels. Each panel is its own small SVG, so panels sit
side by side on a wide screen and on paper, and stack at full width on a phone.

Rules for figures
- Work out coordinates (p(), on_circle(), a scale), never place them by eye.
- Text sizes and colours are set on each element. No CSS class sets a font size,
  fill or stroke inside an SVG: a class beats the attribute and hides it.
- pin(n, x, y, tx, ty) puts the number at (x, y) with a leader to a dot at (tx, ty).
- Panel widths: span 2 = 214, span 3 = 330, span 4 = 446, span 6 = 680.
"""
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POWERS = ROOT / 'public/materials/math-9/worksheets/number/powers-exponents/math9-powers-concepts-v1.html'
BASE_CSS = re.search(r'<style>(.*?)</style>', POWERS.read_text(encoding='utf-8'), re.S).group(1)

INK, GREY, MUTE, RULE = '#0f172a', '#475569', '#64748b', '#cbd5e1'
BLUE, NAVY, SKY, PALE = '#1d4ed8', '#1e3a8a', '#dbeafe', '#eff6ff'
RED, GREEN, PURPLE, TEAL, ORANGE, AMBER = '#b91c1c', '#047857', '#7c3aed', '#0e7490', '#c2410c', '#f59e0b'
WIDTH = {2: 214, 3: 330, 4: 446, 6: 680}
SANS = "'Segoe UI', system-ui, sans-serif"
SERIF = "'Cambria Math', Georgia, serif"

CSS = """
  /* ── Figure panels ───────────────────────────────────────────────────── */
  .panels { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; padding: 8px; }
  .panel { margin: 0; padding: 7px 8px 6px; background: #fff; border: 1px solid var(--rule); border-radius: 11px; break-inside: avoid; }
  .panel svg { display: block; width: 100%; height: auto; }
  .panel figcaption { font-size: 9.5pt; font-weight: 800; letter-spacing: .01em; color: #475569; margin-bottom: 3px; line-height: 1.25; }
  .s2 { grid-column: span 2; } .s3 { grid-column: span 3; } .s4 { grid-column: span 4; } .s6 { grid-column: span 6; }

  /* ── Legend, three across ────────────────────────────────────────────── */
  .legend.legend-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-top: 12px; }
  .legend.legend-grid li { display: grid; grid-template-columns: 1.5rem minmax(0, 1fr); gap: 0 8px; align-content: start; padding: 6px 9px; }
  .legend-grid .legend-num { width: 1.35rem; height: 1.35rem; font-size: 8.5pt; grid-row: 1; align-self: center; }
  .legend-grid .legend-term { grid-column: 2; font-size: 10pt; line-height: 1.3; align-self: center; }
  .legend-grid .legend-mean { grid-column: 2; font-size: 9pt; line-height: 1.35; }
  .legend-grid .legend-eg { grid-column: 2; justify-self: start; text-align: left; white-space: normal; font-size: 9.5pt; line-height: 1.3; }

  /* ── Extra important-rule band ───────────────────────────────────────── */
  .band { margin-top: 24px; padding: 15px 18px 17px; border: 1px solid #fcd34d; border-radius: 14px; background: #fffdf5; break-inside: avoid; }
  .band h2 { font-size: 13.5pt; font-weight: 800; color: #92400e; margin-bottom: 4px; }
  .band p { font-size: 10.5pt; color: #78350f; }
  .band .band-eq { margin-top: 10px; padding: 9px 12px; border-radius: 9px; background: #fffbeb; font-family: 'Cambria Math', Georgia, serif; font-size: 13pt; color: #0f172a; }

  .law-visual { margin: 2px 0 8px; }
  .law-visual svg { display: block; width: 100%; height: auto; max-height: 150px; }
  .law-eq .second { display: block; font-size: .8em; color: #475569; }
  .law-move { border-radius: 12px; text-transform: none; letter-spacing: 0; font-size: 9.5pt; }

  @media (max-width: 640px) {
    .s2, .s3, .s4, .s6 { grid-column: 1 / -1; }
    .s4 { overflow-x: auto; }
    .s4 svg { width: 440px; max-width: none; }
    .legend.legend-grid { grid-template-columns: 1fr; }
    .law-visual .mini { grid-template-columns: repeat(2, 1fr) !important; }
  }
  @media print {
    @page { size: letter; margin: 9mm 11mm; }
    body { padding: 0; max-width: none; }
    .page-head { padding: 7px 16px 8px; margin-bottom: 8px; }
    .page-head h1 { font-size: 21pt; }
    .page-head .dek { display: none; }
    .section-head { margin-bottom: 6px; }
    .panels { gap: 6px; padding: 6px; }
    .panel { padding: 4px 6px 3px; }
    .panel figcaption { font-size: 8.25pt; margin-bottom: 1px; }
    .legend.legend-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; margin-top: 7px; }
    .legend.legend-grid.many { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .legend.legend-grid li { padding: 3px 7px; }
    .legend-grid .legend-term { font-size: 9.25pt; }
    .legend-grid .legend-mean { font-size: 8.25pt; line-height: 1.25; }
    .legend-grid .legend-eg { font-size: 8.5pt; line-height: 1.2; }
    .big-idea { margin-top: 7px; padding: 7px 12px; }
    .big-idea p { font-size: 9.75pt; line-height: 1.35; }
    .big-idea .mark { font-size: 17pt; }
    .law-move { font-size: 9pt; }
    .rules { break-before: page; margin-top: 0; }
    .band { margin-top: 14px; padding: 11px 14px 12px; }
  }
"""


# ── Drawing ────────────────────────────────────────────────────────────────
def n(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def T(x, y, s, size=14, fill=GREY, anchor='middle', w=600, math_=False, halo=False, italic=False):
    h = ' stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"' if halo else ''
    i = ' font-style="italic"' if italic else ''
    return (f'<text x="{n(x)}" y="{n(y)}" text-anchor="{anchor}" font-family="{SERIF if math_ else SANS}" '
            f'font-size="{size}" font-weight="{w}" fill="{fill}"{h}{i}>{s}</text>')


def M(x, y, s, size=18, fill=INK, anchor='middle', w=700, **k):
    return T(x, y, s, size, fill, anchor, w, math_=True, **k)


def L(x1, y1, x2, y2, c=INK, w=2.5, dash=''):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<line x1="{n(x1)}" y1="{n(y1)}" x2="{n(x2)}" y2="{n(y2)}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"{d}/>'


def head(x, y, ang, c, size=9):
    pts = [(x, y)] + [(x - size * math.cos(ang + d), y - size * math.sin(ang + d)) for d in (0.45, -0.45)]
    return f'<polygon points="{" ".join(f"{n(a)},{n(b)}" for a, b in pts)}" fill="{c}"/>'


def A(x1, y1, x2, y2, c=GREY, w=2.5, dash='', size=9):
    """Straight arrow; the head is drawn, so no marker ids are shared between panels."""
    ang = math.atan2(y2 - y1, x2 - x1)
    bx, by = x2 - size * .8 * math.cos(ang), y2 - size * .8 * math.sin(ang)
    return L(x1, y1, bx, by, c, w, dash) + head(x2, y2, ang, c, size)


def Q(x1, y1, cx, cy, x2, y2, c=GREY, w=2.5, dash='', size=9, arrow=True):
    """Quadratic curve with an arrowhead on its end."""
    ang = math.atan2(y2 - cy, x2 - cx)
    bx, by = (x2 - size * .8 * math.cos(ang), y2 - size * .8 * math.sin(ang)) if arrow else (x2, y2)
    d = f' stroke-dasharray="{dash}"' if dash else ''
    out = f'<path d="M{n(x1)} {n(y1)} Q{n(cx)} {n(cy)} {n(bx)} {n(by)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"{d}/>'
    return out + (head(x2, y2, ang, c, size) if arrow else '')


def R(x, y, w, h, fill='#fff', c=RULE, sw=1.5, r=6):
    return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{r}" fill="{fill}" stroke="{c}" stroke-width="{sw}"/>'


def C(x, y, r, fill='none', c=BLUE, sw=2.5):
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{fill}" stroke="{c}" stroke-width="{sw}"/>'


def dot(x, y, r=3.5, c=INK):
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{r}" fill="{c}"/>'


def E(x, y, rx, ry, fill='none', c=BLUE, sw=2, rot=0):
    t = f' transform="rotate({rot} {n(x)} {n(y)})"' if rot else ''
    return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(rx)}" ry="{n(ry)}" fill="{fill}" stroke="{c}" stroke-width="{sw}"{t}/>'


def poly(pts, fill='none', c=BLUE, sw=2.5):
    return f'<polygon points="{" ".join(f"{n(a)},{n(b)}" for a, b in pts)}" fill="{fill}" stroke="{c}" stroke-width="{sw}" stroke-linejoin="round"/>'


def path(d, fill='none', c=BLUE, sw=2.5, dash=''):
    ds = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<path d="{d}" fill="{fill}" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"{ds}/>'


def on_circle(cx, cy, r, deg):
    """Point on a circle; degrees counter-clockwise from the right, as in class."""
    a = math.radians(deg)
    return cx + r * math.cos(a), cy - r * math.sin(a)


def arc(cx, cy, r, d1, d2, c=ORANGE, sw=3):
    x1, y1 = on_circle(cx, cy, r, d1)
    x2, y2 = on_circle(cx, cy, r, d2)
    return path(f'M{n(x1)} {n(y1)} A{n(r)} {n(r)} 0 {1 if d2 - d1 > 180 else 0} 0 {n(x2)} {n(y2)}', c=c, sw=sw)


def angle_arc(v, p, q, r, c=PURPLE, sw=2.5):
    """Arc marking the angle p-v-q, always the angle less than 180°."""
    a = math.degrees(math.atan2(-(p[1] - v[1]), p[0] - v[0]))
    b = math.degrees(math.atan2(-(q[1] - v[1]), q[0] - v[0]))
    if (b - a) % 360 > 180:
        a, b = b, a
    return arc(v[0], v[1], r, a, a + (b - a) % 360, c, sw)


def square(v, p, q, s=9, c=INK):
    """Right-angle mark at v between the directions to p and q."""
    def u(t):
        d = math.hypot(t[0] - v[0], t[1] - v[1])
        return (t[0] - v[0]) / d * s, (t[1] - v[1]) / d * s
    (ax, ay), (bx, by) = u(p), u(q)
    return path(f'M{n(v[0]+ax)} {n(v[1]+ay)} L{n(v[0]+ax+bx)} {n(v[1]+ay+by)} L{n(v[0]+bx)} {n(v[1]+by)}', c=c, sw=2)


def pin(k, x, y, tx=None, ty=None):
    out = ''
    if tx is not None:
        out = L(x, y, tx, ty, '#3b82f6', 1.8) + dot(tx, ty, 2.8, '#3b82f6')
    return out + (f'<circle cx="{n(x)}" cy="{n(y)}" r="11" fill="{BLUE}" stroke="#fff" stroke-width="2"/>'
                  f'<text class="pin-no" x="{n(x)}" y="{n(y + 4.6)}" text-anchor="middle" font-family="{SANS}" font-size="13" font-weight="800" fill="#fff">{k}</text>')


def panel(title, span, h, aria, *body, top=0):
    """top crops empty space: the picture shows y from top to h."""
    return dict(title=title, span=span, h=h, top=top, aria=aria, body=''.join(body))


def mini_svg(w, h, aria, *body):
    return f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{aria}">{"".join(body)}</svg>'


# ── Page ───────────────────────────────────────────────────────────────────
def figure_html(panels):
    return '<div class="figure panels">' + '\n'.join(
        f'<figure class="panel s{p["span"]}"><figcaption>{p["title"]}</figcaption>'
        f'<svg viewBox="0 {p["top"]} {WIDTH[p["span"]]} {p["h"] - p["top"]}" role="img" aria-label="{p["aria"]}">{p["body"]}</svg></figure>'
        for p in panels) + '</div>'


def legend_html(items):
    many = ' many' if len(items) > 9 else ''
    return f'<ol class="legend legend-grid{many}">' + '\n'.join(
        f'<li><span class="legend-num">{i}</span><span class="legend-term">{t}</span>'
        f'<span class="legend-mean">{m}</span><span class="legend-eg">{e}</span></li>'
        for i, (t, m, e) in enumerate(items, 1)) + '</ol>'


def cards_html(cards):
    out = ['<div class="law-grid">']
    for i, c in enumerate(cards, 1):
        visual = f'<div class="law-visual">{c["visual"]}</div>' if c.get('visual') else ''
        out.append(
            f'<article class="law{" law-wide" if c.get("wide") else ""}">'
            f'<div class="law-top"><span class="law-num">{i}</span><h3 class="law-name">{c["name"]}</h3></div>'
            f'{visual}<div class="law-eq">{c["eq"]}</div>'
            f'<span class="law-move">{c["move"]}</span><div class="law-eg">{c["eg"]}</div></article>')
    return '\n'.join(out + ['</div>'])


def band_html(title, intro, body):
    return f'<section class="band"><h2>{title}</h2><p>{intro}</p>{body}</section>'


def page(course, title, eyebrow, dek, panels, legend, big_mark, big_text, rules_title, rules_intro, cards, band='', count=None):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title} — Concept Reference | {course}</title>
<style>{BASE_CSS}{CSS}</style>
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
  {figure_html(panels)}
  {legend_html(legend)}
</section>

<div class="big-idea">
  <span class="mark" aria-hidden="true">{big_mark}</span>
  <p>{big_text}</p>
</div>

<section class="section rules" aria-labelledby="rules-title">
  <div class="section-head">
    <h2 id="rules-title">{rules_title}</h2>
    <span class="count">{count or f"{len(cards)} rules"}</span>
  </div>
  <p class="section-intro">{rules_intro}</p>
  {cards_html(cards)}
</section>
{band}
</body>
</html>
'''


def clean_md(v):
    # Tags out first, entities after: the other order eats "<, >" as if it were a tag.
    v = v.replace('<span class="second">', ' / ').replace('<br>', ' / ').replace('&nbsp;', ' ')
    v = re.sub(r'<sup>(.*?)</sup>', r'^(\1)', v)
    v = re.sub(r'<[^>]+>', '', v)
    v = v.replace('&gt;', '>').replace('&lt;', '<').replace('&amp;', '&')
    return re.sub(r' +', ' ', v).replace('|', '\\|').strip()


NOTE = ('Generated by the render script; edit the script, not this file. The sheet has a numbered figure, a matching '
        'vocabulary legend, and a card for each rule. Worked examples and misconceptions are in the notes and practice.')


def md_page(course, title, legend, cards):
    rows = '\n'.join(f'| {i} | {clean_md(t)} | {clean_md(m)} | {clean_md(e)} |' for i, (t, m, e) in enumerate(legend, 1))
    rules = '\n'.join(f'| {clean_md(c["name"])} | {clean_md(c["eq"])} | {clean_md(c["move"]).replace("→ ", "", 1)} | {clean_md(c["eg"])} |' for c in cards)
    return f'''# {title} — Concept Summary
{course} · Alberta Curriculum

{NOTE}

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
