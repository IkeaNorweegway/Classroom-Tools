#!/bin/sh
# Headless Chrome tests for the unit review pages: sh scripts/drill/review-test.sh [m9 s7]
cd "$(dirname "$0")"
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
[ -x "$CH" ] || CH=$(command -v google-chrome || command -v chromium)
url() { if command -v cygpath >/dev/null; then echo "file:///$(cygpath -m "$PWD/$1")"; else echo "file://$PWD/$1"; fi; }
run() { "$CH" --headless=new --disable-gpu --window-size=$2 --virtual-time-budget=20000 --dump-dom "$(url $1)?debug=1$3" 2>/dev/null | sed -n '/<pre id="results">/,/<\/pre>/p' | sed 's/<[^>]*>//g'; }
mkdir -p t
for c in ${@:-m9 s7}; do
  case $c in m9) f=../../public/materials/math-9/practice/math9-unit-review-trainer-v1.html;; s7) f=../../public/materials/sci7-unit-review-trainer-v1.html;; esac
  n=$(basename $f .html)
  { sed 's#<script>#<script>window.__errs=[];window.addEventListener("error",e=>window.__errs.push(e.message+" @"+e.lineno));#' $f | sed '/<\/body>/,$d'; cat test-review.js; printf '</body></html>\n'; } > t/$n.html
  r=$(run t/$n.html 1366,734); echo "$n: $(echo "$r" | grep -c '^PASS') pass"; echo "$r" | grep '^FAIL'
  for sz in 1366,734 1000,700 1280,600; do run t/$n.html $sz '#lay' | grep '^FAIL'; done
done
