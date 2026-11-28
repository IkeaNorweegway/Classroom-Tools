#!/usr/bin/env python3
"""Build the story engine's two fallback fonts from the symbols its game text uses. A web export cannot fall back to
system fonts, so a character with no glyph in godot/story-engine/fonts/ shows as an empty box on the site.
Run from the repo root with fonttools and brotli installed; it prints what is still missing. Needs Google's Noto fonts
(Fedora: google-noto-sans-symbols2-fonts, google-noto-sans-math-fonts, google-noto-emoji-fonts)."""
import glob, os
from fontTools import subset
from fontTools.ttLib import TTFont

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../godot/story-engine"))
N = "/usr/share/fonts/"
SOURCES = [("symbols.ttf", N + "google-noto/NotoSansSymbols2-Regular.ttf"), ("math.ttf", N + "google-noto/NotoSansMath-Regular.ttf"),
           ("emoji.ttf", N + "google-noto-emoji-fonts/NotoEmoji-Regular.ttf")]
have = set()
for f in ("fonts/atkinson.woff2", "fonts/realm-sup.ttf"):
    have |= set(TTFont(f).getBestCmap())
used = set()
for f in glob.glob("games/**/*.gd", recursive=True) + glob.glob("engine/**/*.gd", recursive=True):
    for line in open(f, encoding="utf-8"):
        if not line.strip().startswith("#"):
            used |= {ord(c) for c in line if ord(c) > 126}
need = used - have
for out, src in SOURCES:
    take = need & set(TTFont(src).getBestCmap())
    need -= take
    if not take:
        continue
    opt = subset.Options()
    opt.layout_features = []
    opt.name_IDs = [0, 1, 2, 13, 14]
    font = subset.load_font(src, opt)
    s = subset.Subsetter(opt)
    s.populate(unicodes=take)
    s.subset(font)
    subset.save_font(font, "fonts/" + out, opt)
    print(out, len(take), "glyphs,", os.path.getsize("fonts/" + out) // 1024, "KB")
print("still missing:", " ".join(f"U+{c:04X}" for c in sorted(need)) or "none")
