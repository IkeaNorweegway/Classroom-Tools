#!/bin/sh
# UX probe runner (Git Bash on Windows, or Linux with google-chrome or chromium).
#   sh scripts/ux/run.sh OUTDIR PAGE [PAGE ...]
# PAGE is a site path under /Classroom-Tools/, e.g. "" (home), math9/, math9/circle-geometry/
# Each page is loaded in an exact-size frame at three sizes: 1366x768 (classroom laptop),
# 390x844 (phone), 1920x1080 (projector). Set UX_SIZES="1366,768" to run fewer.
# Writes OUTDIR/<slug>-<size>.png and OUTDIR/<slug>-<size>.txt (probe findings), and prints the findings.
# Serves dist/ itself (scripts/ux/serve.py); build the site first if dist/ is stale.
[ $# -ge 2 ] || { echo "usage: run.sh OUTDIR PAGE [PAGE ...]"; exit 1; }
cd "$(dirname "$0")/../.."
OUT=$1; shift; mkdir -p "$OUT"
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
[ -x "$CH" ] || CH=$(command -v google-chrome || command -v chromium || command -v chromium-browser)
[ -n "$CH" ] || { echo "no Chrome found"; exit 1; }
PY=python3; $PY --version >/dev/null 2>&1 || PY=python   # Windows has a python3 stub that does nothing
win() { command -v cygpath >/dev/null && cygpath -w "$1" || echo "$1"; }
PORT=${UX_PORT:-$((4400 + $$ % 500))}   # own port per run, so parallel runs do not stop each other's server
SRV=""
if ! curl -s -o /dev/null "http://127.0.0.1:$PORT/Classroom-Tools/"; then
  "$PY" scripts/ux/serve.py $PORT >/dev/null 2>&1 & SRV=$!
  for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null "http://127.0.0.1:$PORT/Classroom-Tools/" && break; sleep 0.5; done
fi
PROF=$(mktemp -d)
# Always remove the profile and stop the server, also after an error or Ctrl-C.
# A Chrome helper that is still shutting down can write part of the folder back, so check again.
tidy() {
  [ -n "$SRV" ] && kill $SRV 2>/dev/null
  for i in 1 2 3 4 5 6 7 8 9 10; do rm -rf "$PROF" 2>/dev/null; sleep 0.2; [ -e "$PROF" ] || break; done
}
trap tidy EXIT
trap 'exit 1' INT TERM HUP
# Chrome's own temp files go in the profile too, unless its path is long: Chrome cannot start when its socket
# path passes 107 characters.
[ ${#PROF} -le 60 ] && export TMPDIR="$PROF"
for p in "$@"; do
  slug=$(echo "${p:-home}" | sed 's#/$##; s#[/?&=\#]#_#g'); [ -n "$slug" ] || slug=home
  enc=$(printf '%s' "/Classroom-Tools/$p" | sed 's/%/%25/g; s/&/%26/g; s/?/%3F/g; s/#/%23/g')
  for sz in ${UX_SIZES:-1366,768 390,844 1920,1080}; do
    w=${sz%,*}; h=${sz#*,}; s=${w}x$h
    f="http://127.0.0.1:$PORT/__ux/frame?w=$w&h=$h&u=$enc"
    ww=$((w > 520 ? w + 20 : 540)); wh=$((h + 120))
    "$CH" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$(win "$PROF")" --window-size=$ww,$wh \
      --virtual-time-budget=15000 --dump-dom "$f" 2>/dev/null \
      | "$PY" -c 'import sys,re,html;m=re.search(r"<pre id=\"ux-results\"[^>]*>(.*?)</pre>",sys.stdin.read(),re.S);print(html.unescape(m.group(1)) if m else "")' > "$OUT/$slug-$s.txt"
    "$CH" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$(win "$PROF")" --window-size=$ww,$wh \
      --virtual-time-budget=8000 --screenshot="$(win "$OUT/$slug-$s.png")" "$f" >/dev/null 2>&1
    echo "=== /$p @ $s"
    if grep -q . "$OUT/$slug-$s.txt"; then cat "$OUT/$slug-$s.txt"; else echo "PROBE | no results (page failed to load or probe did not run)"; fi
  done
done
exit 0
