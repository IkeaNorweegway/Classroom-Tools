#!/usr/bin/env python3
"""Phone layout and text contrast for rendered materials.

1. Adds one screen-only, small-screen rule (<style data-ux="phone">) so a page
   never scrolls sideways at 390 px. Print and desktop layout are not touched.
2. Darkens the few text colours that were under 4.5:1.

CSS only; safe to re-run. Interactives (sims, games, trainers), prereq practice,
slides and unit tests are skipped for the phone rule.

Usage: python scripts/apply_material_ux.py [--dry-run] [FILE...]
With no files, does every published HTML page in public/materials/.
"""
import glob
import os
import re
import sys

PHONE = """<style data-ux="phone">
@media screen and (max-width: 640px) {
  body { overflow-wrap: break-word; }
  img, svg[viewBox] { max-width: 100% !important; }
  img[width], svg[viewBox][width] { height: auto !important; }
  table { max-width: 100% !important; min-width: 0 !important; font-size: .85em; }
  th, td { width: auto !important; min-width: 0 !important; padding-left: 4px !important; padding-right: 4px !important; overflow-wrap: anywhere; white-space: normal !important; }
  pre { white-space: pre-wrap !important; overflow-wrap: anywhere; }
  .name-row, .name-line { flex-wrap: wrap !important; row-gap: 10px; }
  .name-row .b, .b, .blank, [class*="blank"] { max-width: 100% !important; }
  th .b, td .b, td [class*="blank"] { width: 2.5em !important; min-width: 0 !important; }
  th > .b:only-child, td > .b:only-child { width: 100% !important; }
  .blank[style] { min-width: 4em !important; }
  table[style*="margin-left"] { margin-left: 0 !important; }
  .ch, .ch > :not(.ch-l) { min-width: 0 !important; overflow-wrap: anywhere; }
  .q-body, .question > *, .t-main { min-width: 0 !important; }
  .student-line, .name-date-row { flex-wrap: wrap !important; }
  .student-line span, .name-date-row label { white-space: normal !important; max-width: 100%; }
  .choices { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; flex-wrap: wrap !important; }
  .choices > *, .qgrid > * { min-width: 0 !important; }
}
</style>
"""

UNIT_TEST = r"(?<!practice)-test-v\d"
SKIP = re.compile(r"-(sim|game|trainer|slides)-|prereq-practice|/(realm|town2)/|concept-quiz-template|" + UNIT_TEST)

# (file pattern, find, replace): text colours that were under 4.5:1
CONTRAST = [
    # Math 7/8 teacher notes: white on amber
    (r"math[78]-.*teachernotes", r"(\.teacher-badge \{[^}]*?background: )#d97706", r"\1#b45309"),
    (r"math[78]-.*teachernotes", r"(\.section-title[^{}]*\{[^}]*?background: )#d97706", r"\1#b45309"),
    # Science 7 home sheets: course green on its own tint
    (r"sci7-.*-home-", r"--accent: #2e7d55;", "--accent: #2a744e;"),
    # dark "Stretch" banner in workbooks
    (r"workbook", r"(\.stretch-header p \{[^}]*?color: )#6b665d", r"\1#c9c4b9"),
    (r"-home-", r"(\.header-strip \.(?:meta|notes-link) \{[^}]*?color: )#64748b", r"\1#544f47"),
    (r"-home-|workbook-answers", r"(\.label \{[^}]*?color: )#16a34a", r"\1#15803d"),
    (r"math9-polynomials-notes", r"(\.(?:fill|work-box)\s*\{[^}]*?color: )#94a3b8", r"\1#6b665d"),
    (r"plant-hunt", r"#a8906a", "#7a6642"),
    (r"soc7-immigration-workbook", r"(--violet: +)#0f766e", r"\1#115e59"),
    (r"sci6-.*workbook", r"(background: ?)#059669", r"\1#047857"),
    (r"python-trainer", r"--good: #059669;", "--good: #047857;"),
    (r"python-trainer", r"(\.course-label \{[^}]*?color: )var\(--accent-mid\)", r"\1var(--accent)"),
    (r"python-trainer", r"(\.paper \.label \{[^}]*?color: )#ea580c", r"\1#c2410c"),
    (r"python-trainer", r"(\.crumb \{[^}]*?color: )var\(--accent-mid\)", r"\1var(--accent)"),
]


def process(path, dry):
    p = path.replace(os.sep, "/")
    raw = open(path, "rb").read()
    text = raw.decode("utf-8")
    new = text
    for files, find, rep in CONTRAST:
        if re.search(files, p) and not re.search(UNIT_TEST, p):
            new = re.sub(find, rep, new)
    if not SKIP.search(p) and "<style" in new and "</head>" in new:
        eol = "\r\n" if "\r\n" in new else "\n"
        block = PHONE.replace("\n", eol)
        old = re.search(r'<style data-ux="phone">.*?</style>\r?\n', new, re.S)
        if old:
            new = new[:old.start()] + block + new[old.end():]
        else:
            new = new.replace("</head>", block + "</head>", 1)
    if new != text and not dry:
        open(path, "wb").write(new.encode("utf-8"))
    return new != text


def main(argv):
    dry = "--dry-run" in argv
    files = [a for a in argv if not a.startswith("--")]
    if not files:
        root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "materials")
        files = glob.glob(os.path.join(root, "**", "*.html"), recursive=True)
    changed = sum(process(f, dry) for f in files)
    print(f"{changed} of {len(files)} files changed")


if __name__ == "__main__":
    main(sys.argv[1:])
