#!/bin/sh
# Stitch the narrow trainers (Math 9 and Science 7) from the shared shell and each page's parts.
#   sh scripts/drill/build.sh            build all
#   sh scripts/drill/build.sh lr eco     build some (keys in pages.sh)
# Parts: top-<p>.html (head + header comment), shell-css.html, kit.js, model-<p>.js, shell.js, [sci.js], view-<p>.js, tail.html.
cd "$(dirname "$0")"
. ./pages.sh
for p in ${@:-$PAGES}; do
  [ -f model-$p.js ] || continue
  f="$(dir $p)/$(name $p).html"
  { cat top-$p.html shell-css.html kit.js; r=$(review $p); [ -n "$r" ] && echo "const REVIEW_LINK = '$r';   // the course's unit review page (Units button)"; cat model-$p.js shell.js $(libs $p) view-$p.js tail.html; } > "$f"
  echo "built $f"
done
# The Math 9 Worksheet Creator reuses the Math 9 trainers' models and views: rebuild it with them.
case " ${*:-$PAGES} " in *" lr "*|*" le "*|*" po "*|*" pe "*|*" rn "*|*" sr "*|*" cg "*|*" me "*|*" si "*|*" st "*|*" pr "*|*" wp9 "*) sh ./ws-build.sh;; esac
# The unit review pages join the Math 9 topic trainers and the Science 7 unit trainers: rebuild them too.
case " ${*:-$PAGES} " in *" lr "*|*" le "*|*" po "*|*" pe "*|*" rn "*|*" sr "*|*" cg "*|*" me "*|*" si "*|*" st "*|*" pr "*) sh ./review-build.sh m9;; esac
case " ${*:-$PAGES} " in *" eco "*|*" pla "*|*" hea "*|*" str "*|*" ear "*) sh ./review-build.sh s7;; esac
