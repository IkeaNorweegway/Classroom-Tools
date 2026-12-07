#!/bin/sh
# Build the unit review pages (Math 9, Science 7) from the unit trainers' own parts.
#   sh scripts/drill/review-build.sh          build both
#   sh scripts/drill/review-build.sh m9       build one (m9 | s7)
# Parts: top-review-<c>.html, shell-css.html, kit.js, shell.js, a collector that keeps each unit's PAGE, then every
# unit's model + libs + view in its own scope, then review-app.js, which joins them. build.sh runs this after any
# trainer build, so the review pages follow the trainers.
cd "$(dirname "$0")"
. ./pages.sh
for c in ${@:-m9 s7}; do
  case $c in
    m9) out=../../public/materials/math-9/practice/math9-unit-review-trainer-v1.html
        conf="{ key: 'math9-unit-review-trainer-v1', course: 'Math 9 · Review', title: 'Unit Review', units: [
  { id: 'rn', code: 'RN', name: 'Rational Numbers', short: 'Rational' }, { id: 'pe', code: 'PE', name: 'Powers & Exponents', short: 'Powers' },
  { id: 'sr', code: 'SR', name: 'Square Roots', short: 'Roots' }, { id: 'lr', code: 'LR', name: 'Linear Relations', short: 'Relations' },
  { id: 'le', code: 'LE', name: 'Equations & Inequalities', short: 'Equations' }, { id: 'po', code: 'PO', name: 'Polynomials', short: 'Polynomials' },
  { id: 'cg', code: 'CG', name: 'Circle Geometry', short: 'Circles' }, { id: 'me', code: 'ME', name: 'Surface Area & Volume', short: 'Measurement' },
  { id: 'si', code: 'SI', name: 'Similarity & Scale', short: 'Similarity' }, { id: 'st', code: 'ST', name: 'Statistics', short: 'Statistics' },
  { id: 'pr', code: 'PR', name: 'Probability', short: 'Probability' }] }"
        keys="rn pe sr lr le po cg me si st pr";;
    s7) out=../../public/materials/sci7-unit-review-trainer-v1.html
        conf="{ key: 'sci7-unit-review-trainer-v1', course: 'Science 7 · Review', title: 'Unit Review', sans: true, units: [
  { id: 'eco', code: '7-1', name: 'Interactions and Ecosystems', short: 'Ecosystems' }, { id: 'pla', code: '7-2', name: 'Plants for Food and Fibre', short: 'Plants' },
  { id: 'hea', code: '7-3', name: 'Heat and Temperature', short: 'Heat' }, { id: 'str', code: '7-4', name: 'Structures and Forces', short: 'Structures' },
  { id: 'ear', code: '7-5', name: 'Planet Earth', short: 'Earth' }] }"
        keys="eco pla hea str ear";;
    *) echo "unknown review page $c" >&2; continue;;
  esac
  {
    cat top-review-$c.html shell-css.html kit.js shell.js
    echo "/* ===== UNIT REVIEW COLLECTOR: each unit's DRILL.boot(PAGE) is kept, not run ===== */"
    echo "const REVIEW = $conf;"
    echo "const REVIEW_PAGES = {}, REVIEW_BOOT = DRILL.boot; let REVIEW_CUR = '';"
    echo "DRILL.boot = P => { REVIEW_PAGES[REVIEW_CUR] = P; };"
    for p in $keys; do
      echo "/* ===== UNIT: $(name $p) ===== */"
      echo "REVIEW_CUR = '$p';"
      echo '(() => {'
      cat model-$p.js $(libs $p) view-$p.js
      echo '})();'
    done
    cat review-app.js tail.html
  } > "$out"
  echo "built $out"
done
