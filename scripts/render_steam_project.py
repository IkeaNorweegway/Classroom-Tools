#!/usr/bin/env python3
"""Render a STEAM special project's markdown (build guide, wiring sheet) to HTML.

The other STEAM notes and journals were made by hand and have no renderer, so
this takes its <style> blocks from one of them (TEMPLATE) and adds only what the
special-project pages need: warning boxes, code diagrams, pictures. No packages
needed. It reads only the markdown these sources use: # title, a subtitle line,
## / ### headings, ---, > boxes, fenced code, tables, lists, images, **bold**,
*italic*, `code` and ____ write-on blanks.

Pictures: PICTURES maps a bare file name used in the markdown (kept beside the
source) to its published name in public/materials/, and the renderer copies it
there. An all-italic line under a picture becomes its caption.

Usage: python scripts/render_steam_project.py   (from the repo root)
"""
import html
import os
import re
import shutil
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "public", "materials")
TEMPLATE = os.path.join(OUT, "steam8-motor-notes-v1.html")
SOURCES = [
    "steam/grade-8/cyberdeck/steam8-cyberdeck-guide-v1.md",
    "steam/grade-8/cyberdeck/steam8-cyberdeck-wiring-v1.md",
    "steam/grade-8/cyberdeck/steam8-cyberdeck-submit-game-v1.md",
]
# One-page handouts: these get body class "one-page" (tight print spacing).
ONE_PAGE = {"steam8-cyberdeck-submit-game-v1"}
PICTURES = {"concept-keyboard-deck.svg": "steam8-cyberdeck-concept-v1.svg"}

EXTRA = """<style>
  /* ── Special project pages ── */
  .draft-box { border: 2px dashed #b45309; background: #fffbeb; border-radius: 8px; padding: 10px 14px; margin: 14px 0; }
  .safety-box { border: 2px solid #dc2626; border-left-width: 6px; background: #fef2f2; border-radius: 6px; padding: 10px 14px; margin: 14px 0; }
  .draft-box p, .safety-box p { margin: 0; }
  code { font-family: var(--font-mono); font-size: .92em; background: #f4f2ed; border-radius: 3px; padding: 0 3px; overflow-wrap: anywhere; }
  pre { font-family: Consolas, 'DejaVu Sans Mono', Menlo, 'Courier New', monospace; font-size: 9.5pt; line-height: 1.25; background: #faf9f6; border: 1px solid #c9c4b9; border-radius: 8px; padding: 12px 14px; margin: 10px 0 14px; white-space: pre; overflow-x: auto; max-width: 100%; }
  pre code { font-family: inherit; font-size: inherit; background: none; padding: 0; overflow-wrap: normal; }
  figure { margin: 12px 0; }
  figure img { display: block; width: 100%; max-width: 640px; height: auto; margin: 0 auto; }
  figcaption { margin-top: 6px; text-align: center; font-size: 9.5pt; }
  .b.fill { width: 90px; }
  td.empty { height: 2.6rem; }
  ul.tasks { list-style: none; padding-left: 0; }
  ul.tasks li::before { content: ""; display: inline-block; width: .8em; height: .8em; border: 1.5px solid #333; border-radius: 2px; margin-right: .5em; vertical-align: -1px; }
  @media screen and (max-width: 640px) {
    body { padding: 18px 14px 32px; }
    pre { white-space: pre !important; overflow-wrap: normal !important; font-size: 8pt; padding: 10px 8px; }
  }
  @media print {
    pre { overflow: visible; font-size: 9pt; }
    pre, .draft-box, .safety-box, figure, tr { break-inside: avoid; }
    .draft-box, .safety-box, th, td, pre { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    table.long { break-inside: auto; }
    figure img { max-width: 540px; }
    @page { margin: 0.4in; }
    body.one-page { font-size: 9pt; line-height: 1.25; padding: 0; max-width: none; }
    body.one-page h1 { font-size: 17pt; margin-bottom: 0; }
    body.one-page .header-strip { margin-bottom: 8px; }
    body.one-page hr.section-break { margin: 6px 0; }
    body.one-page h2 { margin: 8px 0 3px; font-size: 11.5pt; }
    body.one-page p, body.one-page ul, body.one-page ol { margin-top: 2px; margin-bottom: 4px; }
    body.one-page li { margin-bottom: 1px; }
    body.one-page pre { font-size: 8pt; padding: 5px 10px; margin: 4px 0 6px; }
    body.one-page table th, body.one-page table td { padding: 2px 6px; }
    body.one-page .name-row { margin: 6px 0 8px; }
    body.one-page .header-strip { padding-top: 6px; padding-bottom: 6px; }
  }
</style>"""


def inline(text):
    codes = []

    def keep(m):
        codes.append("<code>%s</code>" % html.escape(m.group(1), quote=False))
        return "\0%d\0" % (len(codes) - 1)

    text = re.sub(r"`([^`]+)`", keep, text)
    text = html.escape(text, quote=False)
    text = re.sub(r"_{4,}", lambda m: '<span class="b %s">&nbsp;</span>' % ("b-xl" if len(m.group()) > 20 else "fill"), text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"\*(?!\s)([^*]+?)\*", r"<em>\1</em>", text)
    return re.sub("\0(\\d+)\0", lambda m: codes[int(m.group(1))], text)


def table(rows):
    cells = [[c.strip() for c in r.strip().strip("|").split("|")] for r in rows]
    head, body = cells[0], cells[2:]
    out = ['<table class="long">' if len(body) > 8 else "<table>","<thead><tr>%s</tr></thead>" % "".join("<th>%s</th>" % inline(c) for c in head), "<tbody>"]
    for r in body:
        out.append("<tr>%s</tr>" % "".join("<td>%s</td>" % inline(c) if c else '<td class="empty"></td>' for c in r))
    return "\n".join(out + ["</tbody>", "</table>"])


def picture(alt, name, folder, caption):
    if name not in PICTURES:
        sys.exit("picture has no published name in PICTURES: " + name)
    shutil.copyfile(os.path.join(folder, name), os.path.join(OUT, PICTURES[name]))
    cap = "<figcaption>%s</figcaption>" % inline(caption) if caption else ""
    return '<figure><img src="%s" alt="%s">%s</figure>' % (PICTURES[name], html.escape(alt), cap)


def convert(lines, folder):
    out, i, n = [], 0, len(lines)
    while i < n:
        line = lines[i].rstrip()
        if not line:
            i += 1
        elif line.startswith("```"):
            j = i + 1
            while not lines[j].startswith("```"):
                j += 1
            out.append("<pre><code>%s</code></pre>" % html.escape("\n".join(lines[i + 1:j]), quote=False))
            i = j + 1
        elif line == "---":
            out.append('<hr class="section-break">')
            i += 1
        elif m := re.match(r"(##+) (.*)", line):
            level = len(m.group(1))
            out.append("<h%d>%s</h%d>" % (level, inline(m.group(2)), level))
            i += 1
        elif line.startswith(">"):
            text = line.lstrip("> ")
            kind = "draft-box" if "PROTOTYPE DRAFT" in text else "safety-box"
            out.append('<div class="%s"><p>%s</p></div>' % (kind, inline(text)))
            i += 1
        elif line.startswith("|"):
            j = i
            while j < n and lines[j].startswith("|"):
                j += 1
            out.append(table(lines[i:j]))
            i = j
        elif m := re.match(r"!\[(.*?)\]\((.*?)\)$", line):
            j = i + 1
            while j < n and not lines[j].strip():
                j += 1
            caption = lines[j].strip() if j < n and re.fullmatch(r"\*[^*].*[^*]\*", lines[j].strip()) else ""
            out.append(picture(m.group(1), m.group(2), folder, caption))
            i = j + 1 if caption else i + 1
        elif re.fullmatch(r"_{20,}", line):
            out.append('<div class="al"></div>')
            i += 1
        elif m := re.match(r"(\d+\.|-) ", line):
            tag = "ul" if m.group(1) == "-" else "ol"
            marker = r"- " if tag == "ul" else r"\d+\. "
            # A list split by write-on lines keeps the source's numbers.
            start = "" if tag == "ul" or m.group(1) == "1." else ' start="%s"' % m.group(1)[:-1]
            items, tasks = [], False
            while i < n and re.match(marker, lines[i]):
                body = re.sub("^" + marker, "", lines[i].rstrip())
                if tag == "ul" and body.startswith("[ ] "):
                    tasks, body = True, body[4:]
                items.append("<li>%s</li>" % inline(body))
                i += 1
            cls = ' class="tasks"' if tasks else ""
            out.append("<%s%s%s>\n%s\n</%s>" % (tag, cls, start, "\n".join(items), tag))
        else:
            out.append("<p>%s</p>" % inline(line))
            i += 1
    return "\n".join(out)


def render(src, styles):
    with open(os.path.join(ROOT, src), encoding="utf-8") as f:
        lines = f.read().splitlines()
    name = os.path.splitext(os.path.basename(src))[0]
    title = lines[0].lstrip("# ")
    label = lines[1]
    rest = lines[2:]
    name_row = ""
    for k, line in enumerate(rest):
        if line.startswith("**Name:**"):
            fields = re.findall(r"\*\*(.+?):\*\*", line)
            name_row = '<div class="name-row">\n%s\n</div>\n' % "\n".join(
                '  <span>%s:</span><span class="b b-lg">&nbsp;</span>' % x for x in fields)
            del rest[k]
            break
    page = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>%s | STEAM Grade 8</title>
%s
%s
</head>
<body%s>

<div class="header-strip">
  <div class="course-label">%s</div>
  <h1>%s</h1>
</div>

%s%s

</body>
</html>
""" % (html.escape(title, quote=False), styles, EXTRA, ' class="one-page"' if name in ONE_PAGE else "", inline(label), inline(title), name_row, convert(rest, os.path.dirname(os.path.join(ROOT, src))))
    dest = os.path.join(OUT, name + ".html")
    with open(dest, "w", encoding="utf-8", newline="\n") as f:
        f.write(page)
    print("wrote", os.path.relpath(dest, ROOT))


def main():
    with open(TEMPLATE, encoding="utf-8") as f:
        styles = "\n".join(re.findall(r"<style[^>]*>.*?</style>", f.read(), re.S))
    for src in SOURCES:
        render(src, styles)


if __name__ == "__main__":
    main()
