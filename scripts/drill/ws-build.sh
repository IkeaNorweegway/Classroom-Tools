#!/bin/sh
# Build the Math 9 Worksheet Creator (a printable worksheet + answer key from the trainers' own generators).
#   sh scripts/drill/ws-build.sh
# It reuses, unchanged: kit.js (exact fractions, seeded random), the SVG drawing kit from shell.js, every Math 9
# trainer's model-<p>.js + view-<p>.js (each wrapped in its own scope), and the word problems model + pictures
# (model-wp9.js, wp.js). A print stand-in for DRILL (ws-drill.js) gives them light print colours and records each
# trainer's tabs when its view calls DRILL.boot. Rebuild after any change to a trainer so the worksheets follow it.
set -e
cd "$(dirname "$0")"
. ./pages.sh
out=../../public/materials/math-9/practice/math9-worksheet-creator-v1.html
kit=$(mktemp)
# The drawing kit: shell.js from "SVG drawing kit" up to "drawing the stage".
awk '/\/\* ---------- SVG drawing kit/{on=1} /\/\* ---------- drawing the stage/{on=0} on' shell.js > "$kit"
[ -s "$kit" ] || { echo "drawing kit not found in shell.js" >&2; exit 1; }
grep -q 'return { tab, draw, PIC, LVN };' wp.js || { echo "wp.js return line changed: update ws-build.sh" >&2; exit 1; }
{
  cat ws-top.html
  echo '<script>'
  cat kit.js
  sed -e "/@@KIT@@/{r $kit" -e 'd}' ws-drill.js
  for p in rn pe sr lr le po cg me si st pr; do
    echo "/* ===== TRAINER: $(name $p) ===== */"
    echo "DRILL.cur = '$p';"
    echo '(() => {'
    cat model-$p.js
    for l in $(libs $p); do cat $l; done
    cat view-$p.js
    echo '})();'
  done
  echo '/* ===== WORD PROBLEMS: model-wp9.js + wp.js ===== */'
  echo 'const WPX = (() => {'
  cat model-wp9.js
  sed 's/return { tab, draw, PIC, LVN };/return { tab, draw, PIC, LVN, setItem: it => { ITEM = it; } };/' wp.js
  echo 'return { MODEL, WP };'
  echo '})();'
  cat ws-app.js
  echo '</script>'
  echo '</body>'
  echo '</html>'
} > "$out"
rm -f "$kit"
echo "built $out"
