#!/bin/sh
# Screenshot one tab in one state:  sh scripts/drill/shot.sh pe "tab=base&do=show&seed=3" [WxH]
# do = ask | wrong | wrong2 | right | show. Writes scripts/drill/t/shots/<page>-<tab>-<do>.png (ignored by git).
# mix=pick (the mixed review picker) or mix=go (a mixed round of every tab, at level=) or mix=end (its score screen).
cd "$(dirname "$0")"; . ./pages.sh
k=$1; hash=$2; size=${3:-1366,734}; n=$(name $k)
mkdir -p t/shots
{ sed '/<\/body>/,$d' $(dir $k)/$n.html; cat extra-$k.js $(tlibs $k) shot-inject.js; printf '</body></html>\n'; } > t/$n-shot.html
tab=$(echo "$hash" | sed 's/.*tab=\([^&]*\).*/\1/'); d=$(echo "$hash" | sed -n 's/.*do=\([^&]*\).*/\1/p')
out="t/shots/$k-$tab-${d:-ask}.png"
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"; [ -x "$CH" ] || CH=$(command -v google-chrome || command -v chromium)
if command -v cygpath >/dev/null; then shot="$(cygpath -m "$PWD/$out")"; page="file:///$(cygpath -m "$PWD/t/$n-shot.html")"; else shot="$PWD/$out"; page="file://$PWD/t/$n-shot.html"; fi
"$CH" --headless=new --disable-gpu --hide-scrollbars --window-size=$size --virtual-time-budget=3000 --screenshot="$shot" "$page?debug=1#$hash" >/dev/null 2>&1
echo "$PWD/$out"
