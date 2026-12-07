#!/usr/bin/env python3
"""Contrast check for the editorial look (src/styles/editorial.css).

Reads the per-course canvas tokens from src/styles/global.css and fails when:
  - solid cream text is under 4.5:1 on a course's lightest canvas colour (glow)
  - the pale-yellow kicker text is under 4.5:1 on it
  - the cream CTA text (canvas-deep) is under 4.5:1 on cream
  - dark ink on yellow, pink or mint is under 4.5:1
Large text needs only 3:1, but everything here is checked at 4.5:1.
Run from the repo root:  python3 scripts/check_editorial_contrast.py
"""
import re, sys

CREAM, YELLOW_TEXT, INK = '#f6f4ef', '#fff3b0', '#1a1a1a'
SHAPES = {'yellow': '#ffd23f', 'pink': '#ff6b9d', 'mint': '#6ee7b7'}
MIN = 4.5


def lum(h):
    h = h.lstrip('#')
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


css = open('src/styles/global.css').read()
courses = {}
for sel, body in re.findall(r"(:root|\[data-course='(\w+)'\]|body\[data-audience='(\w+)'\]:not\(\[data-course\]\))\s*\{([^}]*--ed-canvas-glow[^}]*)\}", css) and [
    (m.group(2) or (m.group(3) and 'hub-' + m.group(3)) or 'default', m.group(4)) for m in re.finditer(r"(:root|\[data-course='(\w+)'\]|body\[data-audience='(\w+)'\]:not\(\[data-course\]\))\s*\{([^}]*--ed-canvas-glow[^}]*)\}", css)
]:
    vals = dict(re.findall(r'--ed-canvas(-glow|-deep|)\s*:\s*(#[0-9a-fA-F]{6})', body))
    courses[sel] = {'glow': vals['-glow'], 'canvas': vals[''], 'deep': vals['-deep']}

expected = {'default', 'hub-parent', 'hub-teacher', 'science', 'math7', 'math8', 'math9', 'science7', 'social7', 'social8', 'social9', 'steam', 'cefl', 'ela5'}
fails = []
if not expected <= set(courses):
    fails.append(f'missing canvas tokens for: {sorted(expected - set(courses))}')

for name, c in sorted(courses.items()):
    checks = [
        ('cream text on glow', CREAM, c['glow']),
        ('cream text on canvas', CREAM, c['canvas']),
        ('cream text on deep', CREAM, c['deep']),
        ('pale-yellow kicker on glow', YELLOW_TEXT, c['glow']),
        ('CTA text (deep) on cream button', c['deep'], CREAM),
    ]
    for label, fg, bg in checks:
        r = ratio(fg, bg)
        ok = r >= MIN
        print(f"{'ok  ' if ok else 'FAIL'} {name:9} {label:34} {r:5.2f}")
        if not ok:
            fails.append(f'{name}: {label} {r:.2f}')

for sname, hexv in SHAPES.items():
    r = ratio(INK, hexv)
    ok = r >= MIN
    print(f"{'ok  ' if ok else 'FAIL'} shared    ink on {sname:30} {r:5.2f}")
    if not ok:
        fails.append(f'ink on {sname} {r:.2f}')

if fails:
    print('\nFAILED:\n  ' + '\n  '.join(fails))
    sys.exit(1)
print('\nAll editorial contrast checks pass.')
