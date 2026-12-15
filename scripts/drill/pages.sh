# Page list for build.sh, test.sh and shot.sh: short key -> published file name, output folder, extra shared parts.
PAGES="lr le po pe rn sr cg me si st pr pat pq wp9 wp7 sc7 eco pla hea str ear urb ind ww2 pwc mec gov cit"
name() { case $1 in
  lr) echo math9-linear-relations-trainer-v1;; le) echo math9-linear-equations-trainer-v2;; po) echo math9-polynomials-trainer-v2;;
  pe) echo math9-powers-exponents-trainer-v1;; rn) echo math9-rational-numbers-trainer-v1;; sr) echo math9-square-roots-trainer-v1;;
  cg) echo math9-circle-geometry-trainer-v1;; me) echo math9-measurement-trainer-v1;; si) echo math9-similarity-trainer-v1;;
  st) echo math9-statistics-trainer-v1;; pr) echo math9-probability-trainer-v1;; pat) echo math9-pat-trainer-v1;; pq) echo math9-pat-questions-trainer-v1;;
  wp9) echo math9-word-problems-trainer-v1;; wp7) echo sci7-word-problems-trainer-v2;; sc7) echo sci7-word-problems-trainer-v3;;
  eco) echo sci7-interactions-ecosystems-trainer-v1;; pla) echo sci7-plants-food-fibre-trainer-v1;; hea) echo sci7-heat-temperature-trainer-v1;;
  str) echo sci7-structures-forces-trainer-v1;; ear) echo sci7-planet-earth-trainer-v1;;
  urb) echo soc9-urbanization-industry-trainer-v1;; ind) echo soc9-independence-democratic-rights-trainer-v1;;
  ww2) echo soc9-canada-in-wwii-trainer-v1;; pwc) echo soc9-postwar-canada-trainer-v1;;
  mec) echo soc9-modern-economy-trainer-v1;; gov) echo soc9-system-of-government-trainer-v1;;
  cit) echo soc9-evolving-citizenship-trainer-v1;;
esac; }
# Science 7 and Social 9 pages go flat in public/materials and add the science kit (icon cards, arrows, sorting bins).
dir() { case $1 in wp7|sc7|eco|pla|hea|str|ear|urb|ind|ww2|pwc|mec|gov|cit) echo ../../public/materials;; *) echo ../../public/materials/math-9/practice;; esac; }
libs() { case $1 in pe|le|po|lr|cg|me|si) echo rows.js;; wp9) echo wp.js wpc.js;; wp7) echo sci.js sw.js;; sc7) echo sci.js sw.js sws.js;; eco|pla|hea|str|ear) echo sci.js;; urb|ind|ww2|pwc|mec|gov|cit) echo sci.js soc.js;; esac; }
# The unit review page a trainer links to (Units button), if its course has one.
review() { case $1 in lr|le|po|pe|rn|sr|cg|me|si|st|pr) echo math9-unit-review-trainer-v1.html;; eco|pla|hea|str|ear) echo sci7-unit-review-trainer-v1.html;; esac; }
# Extra test parts (Social 9 adds its shared checks).
tlibs() { case $1 in pe|le|po|lr|cg|me|si) echo test-rows.js;; urb|ind|ww2|pwc|mec|gov|cit) echo test-soc.js;; esac; }
