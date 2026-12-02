# Simulations and Trainers
## Design and Build Context
*Covers every browser simulation (`*-sim-*`) and trainer (`*-trainer-*`): what each one is, how it is built and tested, and the evidence behind it.*

**Read with:**
- the unit `_context.md` (outcomes, misconceptions, depth ceiling). For STEAM, that is `steam/grade-[N]/_context.md`.
- `_site-context.md` (colours, routing).
- `_games-context.md`. Several of its rules apply here too, and this file names them rather than copying them.
- `research/simulations-research.md`, the evidence behind the design rules below.

---

## Sim, trainer or game?

| Kind | What it is | Can the student fail? | Rules |
|---|---|---|---|
| **Game** | A goal to reach, with a model behind it | Yes | `_games-context.md` |
| **Simulation** | A model the student changes and watches, with tasks beside free play | No: a wrong prediction is evidence, not a loss | This file |
| **Trainer** | Checked steps that follow a notes package or journal in order, then free play | A step's check can fail, and the student retries | This file |

If a build has a win and a loss, it is a game, even if it is called a lab.

---

## What's built

All are HTML only, with no markdown source: the HTML is the source. The v1 file of each sim is kept so old links work. The site links only the newest.

### Simulations

| File | Course · unit | Outcomes | What the student does | Model and simplifications | Save key | Test hook |
|---|---|---|---|---|---|---|
| `public/materials/sci7-photosynthesis-sim-v2.html` (*Plant Lab*) | Science 7 · Plants for Food and Fibre | 7-2-02, 7-2-03 | Changes the surroundings and the plant's parts, then reads glucose and plant health. 5 predict-then-test missions (soil, roots, phloem, sealed jar, white leaves). One wilting alert per run. | Glucose = the scarcest of (light captured, water at leaves, CO₂) × leaf share | `plantlab-v2` (finished missions, tour seen). Reads `plantlab-missions-v1` once. | `?debug=1` |
| `public/materials/sci7-flower-reproduction-sim-v2.html` (*Flower Lab*) | Science 7 · Plants for Food and Fibre | 7-2-04 | Changes the flower's parts and surroundings, runs a season, and reads where the chain from pollen to seed broke. 5 missions (petals, anthers, style, no bees, disease). One alert when the chain breaks while the flower is open. | Pollen reaching the ovary = pollen carried × pollen source × stigma × style | `flowerlab-v2`. Reads `flowerlab-missions-v1` once. | `?debug=1` |
| `public/materials/math-9/practice/math9-fraction-sim-v2.html` (**superseded, not linked**: replaced by the Rational Numbers Trainer) | Math 9 · Number: Rational numbers | RN1–RN4 (parts) | 3 tabs: equivalent fractions (bar model, with an "add to top and bottom" mode that shows the mistake), simplifying, and cross-cancelling (÷ needs a flip first). | Positive fractions only. The sign is handled in the notes. | `math9-fraction-tour-v2` (tour seen only) | None |
| `public/materials/math-9/practice/math9-pythagorean-sim-v1.html` (**superseded, not linked**: replaced by the Square Roots Trainer) | Math 9 · Number: Square roots, Section 3 | SR3 | 3 tabs: squares on the sides (with an angle slider from 30° to 150°), why it works (rearrangement), and scale it. Scale it gives specific feedback on 7 named errors. `#why` or `#scale` opens a tab. | Legs 1–12 | `math9-pythagorean-tour-v1` (tour seen only) | None |
| `public/materials/math-9/practice/math9-linear-relations-sim-v1.html` (**superseded, not linked**: replaced by the Linear Relations Trainer below) | Math 9 · Algebra: Linear relations | LR1–LR4 | 4 tabs:<br>**LR1 Four views:** words, a sideways table, the equation and the graph change together. Tap a column to see it worked out. "Not linear?" shows a curve. A Mystery rule mode asks for m and b from one view; solving it draws the line.<br>**LR2 Slope:** drag P and Q along a line (the slope never changes) or freely. A rise/run triangle is drawn, plus a "make each slope" list (−3, 0, undefined, 1/2, 5, −5).<br>**LR3 y = mx + b:** m and b steppers; the line slides smoothly with the intercepts marked. Graph it: place the two points, then Check.<br>**LR4 Direct or partial:** two phone plans with a texts slider, a ×2 test, and a fee stepper. Sort 8 in a row. `#slope`, `#mxb` or `#vary` opens a tab. | Exact y = mx + b on an integer grid (x −6 to 10, y −6 to 12). Context presets keep y ≥ 0. Named errors: m and b swapped, slope sign, b read at x = 1, a y-value for the slope, rise/run swapped, the x-axis for the y-intercept, "both go up" means direct. | `math9-linear-relations-sim-v1` (tabs seen) | `?debug=1` (`window.SIM`) |

The Fraction and Pythagorean sims use the older light layout: a side task panel where each tab runs **Worked example → Try this → Explain it in your notes**, with **Watch out** boxes. The Linear Relations sim set the current look (see design rules 14–17): the same content opens in the **Task** and **In your notes** popups, and a one-line **Try this** strip stays on screen.

### Trainers

| File | Course · unit | Follows | What the student does | Simplifications | Save key | Test hook |
|---|---|---|---|---|---|---|
| `public/materials/steam5-dash-trainer-v1.html` | STEAM 5 · Unit 1 Dash Bot | Notes Parts 1–3, Journal Parts A–D | Drags or taps blocks (drive, turn, beep, light, repeat, if/else) to drive a robot on a grid. 14 checked steps and 1 Extra, then free play. | The sensor is a count of empty squares. The blocks are simpler than the Blockly app's. Notes Part 4 (micro:bit) is not covered. | `steam5-dash-trainer-v1` | None |
| `public/materials/steam6-littlebits-trainer-v1.html` | STEAM 6 · Unit 1 littleBits | Notes Parts 1–4, Journal Steps 1–5 | Drags or taps bits into one chain and watches the signal travel. 12 checked steps and 1 Extra, then free play. | One straight chain. The light sensor passes the signal when the room is dark. A backwards bit stops the signal. The bit list comes from the notes, not the school's kits. | `steam6-littlebits-trainer-v1` | None |
| `public/materials/steam9-python-trainer-v1.html` | STEAM 9 · Unit 1 Python | Notes Concepts 1–4, Journal Part D | Writes and runs Python in the browser. 18 checked steps and 1 Extended, then an unchecked workshop for the game (Journal Parts A–G) and a playground. | Skulpt runs a subset of Python. There is no Java version (the Grade 9 language decision is still open). | `steam9-python-trainer-v1` | None |

### Math 9 narrow trainers (design rules 19–25)

One page per topic, one narrow skill per tab, 10 items a round. Built from one shared shell (see build rule 7).

| File | Course · unit | Tabs (code · skill · picture) | Named errors | Save key | Test hook |
|---|---|---|---|---|---|
| `public/materials/math-9/practice/math9-linear-relations-trainer-v1.html` | Math 9 · Algebra: Linear relations | **LR1 Table:** write y = mx + b from a table (columns may start past x = 0); change arrows and work-back columns.<br>**LR2 Slope:** slope from two grid points; rise/run triangle and m = rise/run.<br>**LR3 Graph it:** tap two grid points for an equation.<br>**LR3 Equation:** write y = mx + b for a drawn line.<br>**LR4 Direct?:** direct or partial from a graph, table or equation. | m and b swapped, sign of m, run over rise, rise only, b read as the first y in the table, b on the x-axis, sign of b | `math9-linear-relations-trainer-v1` (last tab, best score per tab) | `?debug=1` (`window.DRILL`, `MODEL`) |
| `public/materials/math-9/practice/math9-linear-equations-trainer-v2.html` | Math 9 · Algebra: Linear equations and inequalities | **LE1 Two-step:** solve; a balance and the written steps play out.<br>**LE2 Brackets:** expand; arrows from the outside number and an area model.<br>**LE2 Both sides:** solve on the balance.<br>**LE3 Fractions:** type the equation after × LCD; a × LCD arrow under every term.<br>**LE4 Flip?:** pick < or > after one step; a test point checked in both lines.<br>**LE4 Graph it:** tap the boundary, pick ● or ○ and ← or →. | wrong inverse, dividing one term, not dividing, first term only, sign, adding the x term, an LCD term left out, no flip, flip when adding or dividing by a positive, boundary, dot, side, "3 < x" read backwards | `math9-linear-equations-trainer-v2` | `?debug=1` |
| `public/materials/math-9/practice/math9-polynomials-trainer-v2.html` | Math 9 · Algebra: Polynomials | **PO1 Parts:** degree, number of terms, constant, leading coefficient, a coefficient; term chips with degree badges.<br>**PO2 Like terms**, **PO3 Add**, **PO4 Subtract:** algebra tiles sort by shape, zero pairs fade; the subtracted row flips colour.<br>**PO5 Monomial ×**, **PO6 Binomial ×:** area models. | degree from the first term or the coefficient, terms vs degree, constant sign, leading coefficient from the first-written term, unlike terms combined, red tiles counted positive, minus not applied or applied to the first term only, x · x = x, first term only, middle term dropped or half added | `math9-polynomials-trainer-v2` | `?debug=1` |
| `public/materials/math-9/practice/math9-powers-exponents-trainer-v1.html` | Math 9 · Number: Powers and exponents | **PE1 Base:** (−a)ⁿ, −aⁿ, aⁿ; factor chips, negatives pair up.<br>**PE2 Zero:** a⁰ forms; the ÷ base ladder lands on 1.<br>**PE3 Multiply**, **PE4 Divide**, **PE5 Power of a power:** type base and exponent; groups join, pairs cancel, rows × columns.<br>**PE6 Brackets:** (kxᵐ)ⁿ; n copies, every factor gets the power.<br>**PE7 Negative:** the ladder goes below 0.<br>**Which law?:** add, subtract, multiply, or no law. | base × exponent, brackets decide the base, odd/even negatives, a⁰ = 0 or a, base multiplied, wrong exponent operation, coefficient not raised or × n, negative exponent read as a negative answer, no reciprocal | `math9-powers-exponents-trainer-v1` | `?debug=1` |
| `public/materials/math-9/practice/math9-rational-numbers-trainer-v1.html` | Math 9 · Number: Rational numbers | **RN1 Compare:** <, =, > across forms (−3/4, 3/−4, −0.75); number line.<br>**RN2 Add fractions:** jump on a line ticked in 1/LCD.<br>**RN2 Signs:** decimals; minus a negative rewritten as plus.<br>**RN3 Multiply:** sign rule and an area model.<br>**RN4 Divide:** flip the second; a bar shows how many pieces fit.<br>**RN4 Bigger?:** n ÷ f or n × f against n.<br>**RN5 First step:** pick the first operation; every step shown. | negatives compared by size, adding denominators, tops not renamed, minus a negative, sign rules, top × bottom, no flip or flipping the first, brackets / exponents / × ÷ before + − / left to right | `math9-rational-numbers-trainer-v1` | `?debug=1` |
| `public/materials/math-9/practice/math9-square-roots-trainer-v1.html` | Math 9 · Number: Square roots | **SR1 Perfect squares:** √n, −√n; a square of n tiles.<br>**SR2 Between:** a square ruler (k² above k).<br>**SR2 Estimate:** one decimal; tenths and their squares.<br>**SR2 Rational?:** √n, √(a/b), √0.09 vs √0.9.<br>**SR3 Hypotenuse**, **SR3 Leg:** squares on the three sides.<br>**SR4 Fractions & decimals:** a shaded square inside the unit square. | negative root, − outside, √ as half, squares for roots, adding the sides, no root, adding for a leg, rooting only the top, decimal places | `math9-square-roots-trainer-v1` | `?debug=1` |
| `public/materials/math-9/practice/math9-circle-geometry-trainer-v1.html` | Math 9 · M&G: Circle geometry | **CG1 Name it:** radius, diameter, chord or tangent.<br>**CG2 Chords:** chord, distance or radius by the right triangle under the chord.<br>**CG3 Angles:** inscribed = ½ central; 90° on a diameter; same arc, same angle.<br>**CG4 Tangent:** tangent ⟂ radius; length or angle at P. | chord vs diameter, half the chord, full chord in Pythagoras, r as a leg, no halving, doubling the wrong way, 90° off a diameter, the right angle at T missed | `math9-circle-geometry-trainer-v1` | `?debug=1` |
| `public/materials/math-9/practice/math9-measurement-trainer-v1.html` | Math 9 · M&G: Surface area and volume | **ME1 Area**, **ME2 Surface area** (the net unfolds with face areas), **ME3 Volume** (base shaded, × h), **ME4 ⅓ rule** (cone or pyramid inside its cylinder or prism; slant given as a distractor), **ME4 Sphere**, **ME5 Composite** (glued faces lift apart), **SA or V?** (short jobs). | no ½, d for r, circumference for area, slant for height, one circle only, half the faces, SA and V swapped, no ⅓, ⁴⁄₃ forgotten, glued faces counted or subtracted once | `math9-measurement-trainer-v1` | `?debug=1` |
| `public/materials/math-9/practice/math9-similarity-trainer-v1.html` | Math 9 · M&G: Similarity | **SI1 Proportion** (ratio table, × k), **SI1 Scale factor**, **SI2 Missing side** (matching sides share a colour), **SI2 Similar?** (congruent, similar, neither; ratios listed), **SI3 Which rule?** (AA, SSS, SAS, not enough), **SI4 Shadows**, **SI4 Map scale**. | adding instead of multiplying, a flipped proportion, k upside down, the wrong matching side, SSA, cm left as cm | `math9-similarity-trainer-v1` | `?debug=1` |
| `public/materials/math-9/practice/math9-statistics-trainer-v1.html` | Math 9 · S&P: Statistics | **ST1 1 or 2 variables?** (a small table), **ST2 Direction**, **ST2 Strength** (a band shows the spread), **ST3 Best fit** (three lines: the others join first and last, are forced through 0, or are too steep; above/below counts shown), **ST4 Predict** (read y from the line), **ST4 Inside or outside?** | names as a variable, direction, strength, a line that ignores the middle or is forced through 0, reading a point instead of the line, inter- vs extrapolation | `math9-statistics-trainer-v1` | `?debug=1` |
| `public/materials/math-9/practice/math9-probability-trainer-v1.html` | Math 9 · S&P: Probability | **PR1 Probability** (bag or die), **PR1 Not** (a bar split into A and not A), **PR1 Expected** (n × P beside one simulated run), **PR2 Outcomes** (a grid), **PR3 And** (matching cells shaded), **PR4 No replacement** (the bag before and after), **Next one?** (no memory vs a changed bag). | part to part, the complement for the event, counting the rest, adding instead of multiplying, putting back when you shouldn't, the gambler's fallacy | `math9-probability-trainer-v1` | `?debug=1` |
| `public/materials/math-9/practice/math9-pat-trainer-v1.html` (**PAT Word Problems**, linked from PAT Prep) | Math 9 · PAT prep, all strands | One PAT word problem type per tab; a two-sentence story on the right, a schematic of the story on the left (numerical response):<br>**RN3 Trip** (a road in two coloured legs), **SR1 Rug** (a square inside a room: area, then √), **LR4 Bill** (fee block + usage block; total or n), **LE5 Save up** (a money bar to the goal; round up), **LE4 Budget** (fee + rate chunks against the budget line; round down), **LE5 Shares** (a bar model of three people), **LE5 Catch up** (two plans as tapes; the fee gap closes by the rate gap), **SR3 Ladder** (ladder, kite, screen, park shortcut), **ME2 Paint** (a box, then its faces listed; open or closed), **PR1 Predict** (a sample grid × copies), **Mixed** (any of the ten). Each tab's 📖 opens its own topic's notes. | minutes as decimal hours, one leg, speeds added; area for the side, √ as ÷ 2, the percent left out; the fee left out or multiplied; rounding the wrong way, what you have not taken off, dollars for hours; the extra amount not fixed first or fixed the wrong way, another person's share, the block count; the fee gap not divided, rates added, the cost for n; adding sides, no root, adding for a leg, the diagonal for "how much shorter"; the top on an open box, one face of each pair, volume, the bottom left out; part to part, the percent for the count, the sample count | `math9-pat-trainer-v1` | `?debug=1` |
| `public/materials/math-9/practice/math9-pat-questions-trainer-v1.html` (**PAT Questions**, linked from PAT Prep) | Math 9 · PAT prep, all strands | The 47 released PAT items (2013, 2015, 2019) plus 13 PAT-style generators, one strand per tab: **N Number**, **PR Patterns**, **SS Shape & Space**, **SP Stats & Prob**, **PAT Mixed** (weighted 32/36/24/8). Multiple choice (tap) and numerical response (typed) in the same tab. Word problems get a schematic of the story (phone bill tape, two-leg road, bar model, horse payment plans, club-fee graph, gong and tangent chain, isometric cubes, sails, similar triangles, the school and its sample); computations show worked steps (first step on a wrong try, all on Show me). Released items stay out for the next 6 items of their strand; weighting is by outcome code. | each released option's error (fee left out, wrong flip, Jennifer's share, one plan only, round down, $20 per cupcake, edge for area, one hidden face per join, nail to centre, only girls / one grade / only skaters); typed: power of a power added, √ as the number, the sign, dollars for hours, the extra not taken off | `math9-pat-questions-trainer-v1` | `?debug=1` |
| `public/materials/math-9/practice/math9-word-problems-trainer-v1.html` (**Word Problems**, linked from `/math9/word-problems`) | Math 9 · every topic (all 11 done 2026-11-17) | One tab per topic plus **Mixed**; every tab is the same narrow skill, turning a short story into the right steps. A round ramps: items 1–3 Level 1 (one step), 4–7 Level 2 (two steps), 8–10 Level 3 (three or more); three story types per level. **RN** (temperature change, lunch balance, a dive; cooling, rope in eighths, change; mean − coldest, a diver, shares with a fee), **SR** (side from area, decimal root, estimate; fence, TV diagonal, guy wire; ladder above a sill, two squares' perimeter, park shortcut), **PE** (doubling, cube volume, powers of ten; a culture, USB photos, (bᵐ)²; packing cubes, half-life, a chain message), **LR** (phone bill, candle, pay rate; plumber's rate from two jobs, bowling games, plant table; electrician's next job, balloon landing, tile pattern), **LE** (novels, a fraction of savings, card packs ≤; tickets + fee, fair rides ≤, number trick; two gyms, dog run, market profit ≥), **PO** (triangle perimeter, money kept, lockers; deck, poster, flower bed; shed, cut-out with x substituted, frame), **CG** (arena camera, pond fountain, path angle at a tangent; table crack, bike chain, base angle of △AOB; tunnel height, two tangents then an inscribed angle, kite perimeter), **ME** (tank, snow cone with the slant as a distractor, ball cover; beach ball from d, soup label, tent with a floor; grain elevator, silo with a dome, rain tank fill time), **SI** (map, photo enlargement, canoe scale factor; shadow, similar triangle, model truck 1 : n; house plan area, sod cost with k², mirror then compare), **ST** (dots on a scatter plot, slope as a rate, predict; actual − predicted, plant trend from b and one point, solve for x; two points → predict, extend to zero snow, hot chocolate on two cold days; ST2 has no number answer and stays on the Statistics trainer), **PR** (P from a bag, P(not), lunch combos; expected spins, coin and die, actual − expected; two draws kept out, rain at least once, expected wins with replacement); π answers accepted to 0.2 %; a probability may be typed as a fraction, a 2-place decimal or a percent (a number over 1 gets its own cue). PO answers typed into coefficient boxes (an x² box whenever the story has x², even if it cancels). Picture: a schematic (number line, bar, rectangles or an area model, a triangle in its scene, a × chain, a cube, a graph with rise/run or a reading, a table of values, a flow of operations with its undo arrows, a labelled triangle, a circle with chords, tangents and angle wedges, a solid (cylinder, cone, sphere, prism, pyramid, stacked), two similar triangles in matching colours, a shadow or mirror scene, a scatter plot with its line of best fit, a bag of counters with one kept out, a spinner, an outcome grid or area model) above a step chain that fills in on Show me; a wrong try turns the named mistake's step red. Each item's 📖 opens its own section (RN2, SR3, PE5, LR3, PO6…). | per story type, e.g. subtracting a negative, the sign of a fall, one step left out (the fee, the coldest day, the shared edge), √ as ÷ 2, area for side, no root, adding sides, the exponent for the value, adding exponents in a power of a power, × 3 for cubed; the fee left out or multiplied, slope from totals, off by one figure, undoing in the wrong order, rounding the wrong way, rates added, the middle terms, one term multiplied, only the first term subtracted, the shed or photo left in, perimeter for area; central for inscribed, the right angle at T missed, half the chord, r as a leg, no ⅓, d for r, SA for V, the floor or roof left out, m³ not changed to litres, adding instead of × k, k flipped, area × k not k², cm not changed to m; two values per dot, b for the slope, counting from the first data point, − × − on a cold day; part to part, P(not A) for P(A), adding for "and", putting back what was kept, adding the rain chances, neither for at least once | `math9-word-problems-trainer-v1` | `?debug=1`; `#gen=<story type>` in `shot.sh` |

LE5 (word problems) has no tab on the Equations page. PAT-style word problems have their own page, the PAT Word Problems trainer (user request, 2026-10-29). The Word Problems trainer (user request, 2026-11-17) is the second page that keeps a short story on screen (rule 21): two or three short sentences, numbers in bold, and a level chip above. Every story ends with the question written out in full as a sentence (`ask`, bold, on its own line), so there is no short title above it (user request, 2026-11-17: "a definitive question in the written description, not as a title or a few key words").

**Worksheet Creator (2026-12-02):** `math9-worksheet-creator-v1.html` loads every Math 9 trainer's `model-<p>.js` and `view-<p>.js` (and the word problems model and `wp.js`) inside a print stand-in for `DRILL` (`ws-drill.js`) and prints their items. Keep tab `q`, `prompt`, `slots`, `choices` and `answer` working without the shell, and keep `draw` drawing only through `A`. `build.sh` rebuilds it after any Math 9 trainer; run `sh scripts/drill/ws-build.sh` on its own after changing `wp.js`. Rules in `worksheets/_context.md`.

### Science 7 concept trainers (narrow format, 2026-10-29)

One page per unit, 8 tabs each, same shell as Math 9 plus `scripts/drill/sci.js` (icon cards, arrows, the sort-into-bins picture). Almost every tab is tap choices (one try); three tabs type a number. Tabs carry the LO code (7-1-02). The 📖 link uses `PAGE.secText` for the "Section 2:" headings. Pictures are icon cards, labels and arrows (emoji icons up to Unicode 13), plus schematic cells, a flower, a lever, Earth's layers and plate maps.

| File | Unit | Tabs | Named errors | Save key | Test hook |
|---|---|---|---|---|---|
| `public/materials/sci7-interactions-ecosystems-trainer-v1.html` | Interactions and Ecosystems | **Biotic?**, **Role** (producer, consumer, decomposer), **Level** (yellow card in an Alberta food chain), **Arrow** ("lynx eats hare": which way), **Food web** (one species crossed out: a linked one goes up or down), **10% rule** (type the energy; pyramid with ÷ 10 and heat lost), **Biodiversity** (two plots: count kinds, not living things), **Change** (natural or human-caused) | producer counted as a consumer, arrow as "eats", energy growing up the pyramid, 90% passed on, one ÷ 10 for two levels, individuals counted | `sci7-interactions-ecosystems-trainer-v1` | `?debug=1` |
| `public/materials/sci7-plants-food-fibre-trainer-v1.html` | Plants for Food and Fibre | **Cell parts**, **Plant/animal** (onion cells: plant, no chloroplasts), **Jobs** (root, stem, leaf, flower), **Xylem/phloem** (both directions; "food from the soil" offered), **Photosynthesis** (flowchart with one box blank; "soil" offered), **Flower** (7 parts; a part and its whole never both offered), **Sexual?**, **Biotech** (selective breeding or GMO) | food from the soil, roots taking in food, wall vs membrane, onion cell called animal, anther/stamen and stigma/pistil | `sci7-plants-food-fibre-trainer-v1` | `?debug=1` |
| `public/materials/sci7-heat-temperature-trainer-v1.html` | Heat and Temperature | **°C ↔ K** (typed; two scales), **Heat or temp?** (cup vs bathtub, pool, lake: A, B or same), **Heat flow** (or no flow at the same temperature), **Particles** (expand or contract; why: spread apart, never bigger), **Transfer** (conduction, convection, radiation), **Conductors** (metal and wood both at 21 °C), **Heats faster?** (sand vs water, Calgary vs Vancouver), **Insulation** (slows heat both ways; insulation taken off: faster) | subtracting 273, negative kelvin, temperature as amount, cold flowing, particles growing, metal "colder", insulation making heat | `sci7-heat-temperature-trainer-v1` | `?debug=1` |
| `public/materials/sci7-structures-forces-trainer-v1.html` | Structures and Forces | **Type**, **Load** (no snow: the notes call it both), **Forces** (arrows or an example), **Beam** (top squeezed, bottom stretched; where concrete cracks, where rebar goes), **Stable?** (two blocks with CoG; tipping angle shown after), **Lever class**, **MA** (typed; the fulcrum is drawn where the arms give that MA), **Machines** (six simple machines) | compression/tension swapped, MA upside down or subtracted, a tall or top-heavy block judged stable, screwdriver called a screw | `sci7-structures-forces-trainer-v1` | `?debug=1` |
| `public/materials/sci7-planet-earth-trainer-v1.html` | Planet Earth | **Layers** (yellow layer or a property), **Rock type**, **Crystals** (texture to cooling, and back), **Boundaries** (top-view arrows or a place), **Earthquake** (focus, epicenter, fault), **Volcano** (shape or fact), **Surface** (weathering, erosion, deposition), **Oldest?** (superposition; which fossil lived first) | top layer called oldest, melting called metamorphic, crystal size backwards, epicenter underground, boundary types mixed | `sci7-planet-earth-trainer-v1` | `?debug=1` |
| `public/materials/sci7-word-problems-trainer-v1.html` (**Word Problems v1**, superseded by v2 and unlinked; v2 `sci7-word-problems-trainer-v2.html` is linked from `/science7/word-problems` and adds the reading steps described under build rule 7; user request 2026-11-17: science questions, not math) | Science 7 · every unit | One tab per unit (**7-1** … **7-5**) plus **Mixed**; the same narrow skill everywhere: turn a short Alberta story into the right science reasoning, then tap the answer (one try). A round ramps: items 1–3 Level 1 (name the idea), 4–7 Level 2 (apply it to one link), 8–10 Level 3 (a cause-and-effect chain, or the fix that matches the cause). 46 story types, each labelled with its LO in the level chip; each item's 📖 opens its own unit's notes section. Picture: a schematic (icon cards and arrows, layers, a plant cell with one part glowing, a bent beam with its squeezed and stretched sides, two blocks with their CoG and tipping angle) above a reasoning chain that fills in after the answer; the step a wrong choice broke turns red. | per story type, e.g. producer as consumer, the arrow as "eats", energy growing up the chain, "stays the same" in a web, nature always (or never) recovers, fixing the count not the cause; food from the soil, sunlight as mass, xylem/phloem swapped, GMO vs breeding; cold flowing, particles growing or melting, temperature as total energy, metal "colder", insulation making heat; compression/tension swapped, machines making energy; melting called metamorphic, a flood for marine fossils, the top layer as oldest | `sci7-word-problems-trainer-v1` | `?debug=1`; `#gen=<story type>` in `shot.sh` |
| `public/materials/sci7-word-problems-trainer-v3.html` (**Word Problems v3: scenarios**, user request 2026-11-17: real scenarios like the workbook and unit tests, Apply and Analyze; not yet linked, v2 stays on the site until all five units are written) | Science 7 · Ecosystems so far (7-1, 12 scenarios); Plants, Heat, Structures, Earth and Mixed to come | One tab per unit. A scenario is one Alberta situation (60–110 words, most with a data table) with 2–3 linked parts: part a Apply, parts b–c Analyze (read data, predict a chain, judge a claim, pick the fix for the cause). Each part is one item in the round of 10. Steps per part (kit `scripts/drill/sws.js`): key facts for this part (sentences and table rows; details to skip are believable scenario details, not filler), key idea, what we can assume (most Analyze parts), answer (two tries), and on the last part the best of three written answers that share the right claim: complete, no reasoning, or misconception reasoning. Picture after: icon cards, an energy pyramid, or a bar chart of the data, with the reasoning chain. Numbers change each play. | per part (in `model-sc7.js`), e.g. cattle blamed when the data rules them out, living algae using up oxygen, pike thriving at the top, plants planted after a fire, beetles adapting in a winter, owls short of food not nests, clear water as healthy, decomposers as cleaners or producers, biomass as biodiversity, feeding caribou instead of fixing the lines, a test that changes two factors | `sci7-word-problems-trainer-v3` | `?debug=1`; `#gen=<scenario>&part=<n>&step=<n>&end=show` in `shot.sh` |

Left on paper because they need reading: Ecosystems §6 (stewardship), Plants §5 (crops), Structures §6 (materials).

### Social 9 concept trainers (narrow format, 2026-11-03)

One page per unit, 5–7 tabs, same shell plus `sci.js` and `scripts/drill/soc.js`. Every tab is tap choices (one try). Social 9 has no course context and its quizzes number LO 1–4 per unit without a section map, so tabs carry the notes section (§2) instead of an outcome code. Three tab types beyond the Science sort:
- **First?** (`S.orderTab`): two dated event cards, then a timeline places both. It is built from a bank of 7–12 dated events, so each tab has 21–66 pairs.
- **Words** (`S.pickTab`): a card with three term choices drawn from a longer list, so the choices change each time.
- **Missing step** (`S.chainTab`): a chain (snaking onto two rows past four steps) or a loop, with one blank and three choices. Used for the bill path and the Depression spiral.

| File | Unit | Tabs | Named errors | Save key | Test hook |
|---|---|---|---|---|---|
| `public/materials/soc9-urbanization-industry-trainer-v1.html` | Urbanization and the Growth of Industry | **Push/pull**, **DP?** (displaced person or another kind of move), **Industry** (infrastructure, oil and gas, hydro, cars and paper), **Loop** (cities need oil and gas, or it needs them), **Impact** (pollution, land consumption, land division, wildlife route), **Area** (population, economy, environment) | push and pull swapped, every immigrant called displaced, consumption vs division (the highway pair) | `soc9-urbanization-industry-trainer-v1` | `?debug=1` |
| `public/materials/soc9-independence-democratic-rights-trainer-v1.html` | Canada's Independence and Democratic Rights | **Which act?** (Balfour 1926 or Westminster 1931), **Why?** (war exhaustion, Dominion pressure, cooperation), **Who decides?** (colony or sovereign nation), **Vote/office**, **Persons** (true or false), **First?** (1914–1960), **Words** | the Persons Case read as winning the vote, Balfour and Westminster swapped, "women" as one group | `soc9-independence-democratic-rights-trainer-v1` | `?debug=1` |
| `public/materials/soc9-canada-in-wwii-trainer-v1.html` | Canada in the Second World War | **1914/1939**, **First?** (Sept 3 vs Sept 10 1939, the five campaigns), **Who?** (Force 136, Cree code talkers, both), **Evidence** (independence, military role, diverse contributions), **Words** | automatic war in 1939, campaigns out of order, the two groups mixed | `soc9-canada-in-wwii-trainer-v1` | `?debug=1` |
| `public/materials/soc9-postwar-canada-trainer-v1.html` | Post-War Canada | **Why?** (the Depression or the war), **Program?** (a social program or not), **World** (NATO, NORAD, Korea, Suez), **Points** (counted by the 1967 points system or not), **Region** (Quebec or the West), **1982** (before or after), **First?** (1940–1987) | one cause for the welfare state, peacekeeping credited to NATO, the points system judging origin, the Charter before 1982 | `soc9-postwar-canada-trainer-v1` | `?debug=1` |
| `public/materials/soc9-modern-economy-trainer-v1.html` | Building a Modern Economy | **Spiral** (the downward-spiral loop, one step blank), **Cause** (overproduction, falling demand, trade collapse, financial instability), **Tool** (public works, social welfare, deficit spending), **Deficit?** (two bars, collects and spends; made-up round amounts), **Sector**, **Free trade?**, **First?** (1929–2020) | overproduction vs demand, deficit read as "spending a lot", any trade deal read as free trade | `soc9-modern-economy-trainer-v1` | `?debug=1` |
| `public/materials/soc9-system-of-government-trainer-v1.html` | Canada's System of Government | **Parliament** (Crown, House, Senate), **True?** (responsible government, ridings), **Bill path** (seven steps, one blank), **Shortcut?** (a new bill or a regulation or order), **Fed/prov**, **Court** (lower, appeal, Supreme), **Words** | the Senate elected or holding confidence, steps out of order, every rule needing a bill, healthcare or resources called federal | `soc9-system-of-government-trainer-v1` | `?debug=1` |

Left on paper on purpose: residential schools and the Sixties Scoop (Post-War §3). They need discussion, not a tap-to-sort drill; the Post-War tests check that neither appears. Also left on paper: every "evaluate" and "who did not share in the benefits" question.
Icons: no flag emoji (Windows shows letters) and nothing newer than Unicode 13. `test-soc.js` checks both, plus no repeated cards, two or more cards per answer, and cues of six words or fewer.

### Older Math 9 trainers (superseded, not linked)

| File | Course · unit | Follows | What the student does | Simplifications | Save key | Test hook |
|---|---|---|---|---|---|---|
| `public/materials/math-9/practice/math9-linear-equations-trainer-v1.html` | Math 9 · Algebra: Linear equations and inequalities (LE1–LE5) | Notes Sections 1–5, then Mixed practice | Types each line of working. Every line is checked against the first one (same solution, or same solution set). A balance stays level or tips; for inequalities, a number line where a tap tests a point in the original, and the answer is shaded once solved. 12 steps of 3 problems (Mixed: 5 random). Predict boxes on LE1, LE3 and LE4. Word problems (Lethbridge hot chocolate, plumber, Edmonton catch-up) start with "write the first line", then an interpret question. **Show me** gives the next line and says why. | Linear in one letter, with exact fractions. Named errors: first-term distribution, a negative outside the brackets, LCD on some terms, the wrong inverse operation, dividing only one term, adding the x term instead of subtracting, flip and no-flip, the "or equal" part, the sign. | `math9-linear-equations-trainer-v1` | `?debug=1` (`window.TR`) |
| `public/materials/math-9/practice/math9-polynomials-trainer-v1.html` | Math 9 · Algebra: Polynomials (PO1–PO6) | Notes Sections 1–6, then Mixed practice | Types each answer.<br>**PO1:** names the parts (degree, leading coefficient, constant, type).<br>**PO2–PO4:** algebra tiles group like terms, cancel zero pairs, and flip colour for "Take the opposite".<br>**PO5–PO6:** an area model shows every partial product.<br>Equal but unsimplified answers are not accepted, and any order is accepted with a standard-form tip. | Exact integer arithmetic, degree up to 4 as in the notes (tiles only up to degree 2). Named errors: degree vs coefficient, the number of terms, the first-written term as leading, naming before combining like terms, adding unlike terms, the negative on the first term only, adding instead of subtracting, x·x = 2x, the first term only, the missing middle terms. | `math9-polynomials-trainer-v1` | `?debug=1` (`window.TR`) |

Every STEAM trainer step names the page of the notes or journal it matches (its `paper` field) and gives hints after a failed check. The STEAM trainers share one layout: a step list, the task, and the workspace. The two v1 Math 9 trainers used a full-window shell with a Goal strip and popups; the narrow trainers above replaced them (user request, 2026-10-29).

**What was and was not tested** for each one is in `_status.md` (search for the file name). None has been tried by students, on a touch screen, or on school devices.

---

## Build rules

1. **Shared with games.** `_games-context.md` build rules 1 (one HTML file), 2 (no CDN; a vendored library is pinned, with its licence), 8 (site fit) and 9 (cheap motion) apply as written. The Python Trainer is the one vendored case: Skulpt in `public/vendor/skulpt/` (MIT).
2. **Name and place.**
   - Sims are named `[subject]-[topic]-sim-v[N].html` and trainers `[subject]-[unit]-trainer-v[N].html`.
   - Science, Social and STEAM files go in `public/materials/`. Math 9 files go in `public/materials/math-9/practice/`.
   - A significant rework is a new version file. The old file stays.
3. **Header comment.** Put it at the top of the `<style>` block or the first `<script>`. It gives:
   - the course, unit and outcome codes;
   - what the student does, in two lines;
   - the model in one line;
   - for a trainer, the notes and journal parts it follows.
   
   The Science 7 sims are the model to copy.
4. **Model apart from page.** The model goes in its own part of the script with no DOM calls (games build rule 5).
5. **Test hook.** `?debug=1` puts the model on `window` and turns saving off (games build rule 6). It also skips the first-visit popups and tutorial, and turns off tweens, so scripted checks are exact. Every new build needs one. The Fraction and Pythagorean sims and the STEAM trainers do not have it yet.
6. **Save only what helps a student come back.** That means finished missions, finished steps, and whether the tour was seen. Use a versioned key, check its shape on load, and start fresh if it does not fit. When a new version should keep progress, read the old key once (Plant Lab does this).
7. **Narrow trainers are stitched from one shell.** The exception to "the HTML is the source": the narrow trainers (Math 9, Science 7 and Social 9) are built by `scripts/drill/build.sh` from parts in `scripts/drill/`. Edit the parts, never the HTML.
   - `pages.sh` lists each page's key, file name, output folder (`dir`: Science 7 and Social 9 go flat in `public/materials/`), extra shared parts (`libs`: Science 7 adds `sci.js` after `shell.js`; Social 9 adds `sci.js soc.js`) and extra test parts (`tlibs`: Social 9 adds `test-soc.js`).
   - `shot.sh` takes `item=<json>` to draw one given item (for example two events a week apart).
   - Shared by every page: `shell-css.html` (look and layout), `kit.js` (exact fractions, seeded random), `shell.js` (tabs, rounds, checking, feedback, notes link, drawing helpers), `tail.html`.
   - Per page: `top-<p>.html` (title and header comment), `model-<p>.js` (generators and checkers, no DOM), `view-<p>.js` (pictures and the tab list).
   - A fix to the shell rebuilds every page with `sh scripts/drill/build.sh`. Test with `sh scripts/drill/test.sh` (prints failures only).
   - A new topic: copy a `top`, `model` and `view` trio, add its key and file name to `pages.sh`, and write an `extra-<p>.js` with its named-error tests. `sh scripts/drill/shot.sh <key> "tab=<id>&do=show"` takes a screenshot (do = ask, wrong, wrong2, right, show).
   - `PAGE.sep` sets the notes heading separator for the 📖 link when a notes package uses "Section 1 ·" instead of "Section 1 —" (Powers).
   - `TAB.notes` (and `TAB.sep`) override the page notes link for one tab, for a page that spans topics (PAT Word Problems).
   - `TAB.link(item)` returns `{notes, sec}` for the current item, and `TAB.kind` may be a function of the item (`'choice'` or `'slots'`), for a tab that mixes topics and formats (PAT Questions).
   - **Word problems pages** add `wp.js` (`libs`): the picture kit (number line, bar, rectangles, triangle scenes, × chain, cube, graph with scatter `dot`s, table, flow, shape, circ, solid, pair, scene, bag, spin, grid; `foot` captions on most), the step chain and `WP.tab(...)`. A probability item sets `prob` (answers 0 to 1, typed as a fraction, decimal or %) and `et` (how close a typed answer must be to a named mistake; the default 0.051 is too coarse for probabilities). The model gives each item `story`, `q`, `v`, `errs` (value, cue, step), `steps` and `pic`; a polynomial answer gives `poly` ({2, 1, 0}) and `deg` instead of `v`, and `WP.tab` then shows coefficient boxes (`MODEL.resp` turns a value into a response for the tests). The shell passes `gen(n)` the item's place in the round (0–9), which the word problems pages use to ramp the level; other pages ignore it. `test-common.js` samples weighting types with `gen(0)` for the same reason.
   - **The Science 7 word problems page** adds `sci.js sw.js` instead: tap choices, not typed numbers. The model gives each item `story`, `q`, `a` (the right choice), `errs` (choice text, cue, the reasoning step it breaks), `steps` and `pic`; `SW.tab(...)` shuffles nothing itself (the model shuffles `opts`). Pictures: `scene` (cards on a grid with arrows; `dir` hides an arrow's direction until solved), `layers`, `cell`, `beam`, `tip`.
   - **v2 (reading, user request 2026-11-17)** uses `SW.readTab(...)` (`kind: 'custom'`): the passage is HTML in a `foreignObject` on the stage, and the panel walks the steps Key facts → Key idea → Assume (Levels 2–3) → Answer, each with its own buttons (`#bCheck` is hidden until it becomes Next). `MODEL.reading(it)` builds `it.read` = {p (chunks: must / opt / no), ask, idea, assume} from the story (a sentence with `<b>` is a must) and `READ[type]`. The shell's `check` may return `partial` (right, but an earlier step slipped): the dot is yellow. This page breaks rule 21 on purpose: reading is the skill.

---

## Design rules

### Learning
1. **Named outcomes.** Every sim and trainer lists its outcome codes in the header comment and labels each tab or step with its code. Math 9 uses the local codes in `_courses/math-9/_context.md` (RN1–5, PE1–7, SR1–4, LR1–4, LE1–5, PO1–6, CG1–4, ME1–5, SI1–4, ST1–4, PR1–4). The "I can" line opens at the top of the Task popup, which shows automatically on a student's first visit. The Science 7 sims show it under the title.
2. **A true model, with its limits named.** What the sim shows must be true at the unit's depth ceiling. Name every simplification in the header comment and in the table above. If a student could carry a simplification away as a misconception, say so on screen. The littleBits Trainer's single chain is an example.
3. **Guided, never free play alone.** Every sim gives tasks (missions, or a task panel) beside free play. Every trainer runs checked steps before its free play. Open exploration with no task teaches less than guided exploration (Alfieri et al. 2011; de Jong & van Joolingen 1998).
4. **Predict, then test.** A mission locks in the student's prediction before the run. When the evidence does not match, it asks what the student assumed. Predicting first is what makes a demonstration teach (Crouch et al. 2004).
5. **Change one thing at a time.** Tasks ask the student to change one setting and compare. Left alone, students change several at once and can't read the result (de Jong & van Joolingen 1998).
6. **Let the mistake fail on screen.** Take the misconceptions from the unit list and let the student try them. Examples:
   - the Fraction Simulator's "add to top and bottom" mode;
   - the Pythagorean angle slider;
   - the Pythagorean Simulator's feedback on named errors such as c² instead of c, or adding instead of subtracting.
7. **Back to paper.** Every task names where the student writes or explains:
   - in Science, the written prompt on each mission;
   - in Math, "Explain it in your notes";
   - in the trainers, each step's `paper` reference.
   
   Producing from memory happens here. The on-screen choices are recognition.
8. **Worked example first in Math.** Each Math tab opens with a worked example before "Try this".
9. **Trainers supplement the kit.** A trainer prepares students for the real robot, bits or editor. It never replaces time on them. Say what it leaves out (Dash: micro:bit; littleBits: the school's actual bits).

### Play
10. **The interface must be obvious.** If a student has to work out how to use the sim, they stop thinking about the science (Adams et al. 2008). Put icons on controls and use the unit's vocabulary. Detail sits behind a tap (games design rule 6).
11. **Tutorial on the real controls** (games design rule 7). It runs once on the first visit, can be skipped and replayed, and never blocks the controls. The Math sims have one tour per tab.
12. **At most one "What would help?" alert per run.** Use the games answer-table rule (games design rule 5): a choice is right only if it fixes the problem, and wrong only if it changes almost nothing.

### Access
13. Games design rules 12–15 apply as written: 44 px buttons and visible focus, 600 px wide, reduced motion, and never colour alone.

### Layout and look (user request, 2026-10-28)
14. **Full window, nothing to scroll for.** The page fills the browser: a top bar, a one-line strip, and an app area (picture on the left, inputs on the right). Every toggle, input and its feedback stays on screen without scrolling at Chromebook size (1366 × 768, inside the site viewer) and at 1000 × 700. Phones (under 760 px) stack, with controls first. Ways to make it fit:
    - one **Explore / Challenge** switch per tab, so only one set of inputs is up at a time (LR1 Explore / Mystery rule; LR3 Explore / Graph it);
    - sideways tables;
    - a dropdown for long option lists;
    - icon-only top buttons under 1180 px;
    - a compact spacing mode under 700 px of height;
    - a prediction card that collapses to "Your prediction: …" once answered and hides after the first check.
    
    Test it: the scripted run reports the page and side-panel scroll sizes at both sizes, and they must match the window.
15. **Written material is a popup.** The intro, worked example, full Try this list, Watch out, the "I can", hints and In your notes open in a `<dialog>` from buttons in the top bar. Only a one-line **Try this** (sims) or **Goal** (trainers) strip stays on screen, with ‹ ›. Short feedback stays next to the input.
16. **3Blue1Brown look.** A near-black canvas with a bright, high-contrast palette:
    - blue `#58c4dd`, yellow `#f7d96f`, teal `#5cd0b3`, gold `#f0ac5f`, green `#83c167`, red `#fc6255`;
    - text `#f5f7fb` on panels `#0f1520`, and muted text `#a7b4c8` (still above 7:1);
    - every colour has the same job in every build: blue for the main line, P and slope; yellow for the thing you move or predict; green for right, intercepts and the solution; red for wrong and negative; gold and teal for rise and run, and for the tile powers.
    
    Equations are set in a math serif (Cambria Math) with italic letters. Labels on the canvas carry a dark halo so they read over grid lines.

    **Narrow trainers since 2026-12-02:** only the picture (`.stage`) keeps this dark look. The top bar is the site's editorial colour zone on the course canvas (Math 9 blue, Science 7 green, Social 9 red, set from `PAGE.course` in `shell.js`), with pill tabs (yellow when picked) and a large cream "Jump back to the notes §N" button. The answer panel (`.side`) is cream with ink text: white answer boxes with a 3 px ink border and a yellow focus ring, round buttons (Check in the course colour, Next in yellow). Inside `.side` the colour variables are redefined to darker versions that read on cream. Styles: the "Editorial look" block at the end of `scripts/drill/shell-css.html`.
17. **Motion that explains.** Values tween to their new place (a line slides when b changes), new lines draw themselves in, and a balance swings and settles. Rules:
    - Animate transform, opacity, or a value redrawn by `requestAnimationFrame`.
    - Keep the grid in its own layer, so a frame only redraws what moves.
    - Animation never carries meaning alone.
    - Reduced motion and `?debug=1` jump straight to the end.
18. **The viewer.** On the site, a `-sim-` or `-trainer-` page opens in the course viewer without the site nav. It gets a slim Back bar and a **⛶ Full screen** button (Math 9, Science 7 and STEAM viewers).

### Narrow trainer format (Math 9 and Science 7, user request 2026-10-29)
These pages are used **after** the lesson. They do not teach: they give practice on one narrow skill and point back to the notes. Where they differ from rules 3, 4, 8, 11 and 15, these rules win. Evidence: `research/simulations-research.md`, "Narrow practice after instruction".

19. **One narrow skill per tab.** A tab practises one thing (slope from two points, not "slope"; the sign flip, not "inequalities"). A few tabs share a page to save clicks. Tabs follow the notes order and carry the local code (LR2, PO4).
20. **Same format on every tab and page.** A top bar (name, tabs, 📖 notes link), the picture on the left, and one answer area on the right: a short label, the prompt, then answer boxes inside the math (`y = [ ]x + [ ]`), tap choices, or taps on the picture. Then **Check** and 👁 **Show me**, one feedback line, and 10 round dots.
21. **Little to no text.** No intro, tour, Task or Hint popups. The label is two to four words ("Find the slope"). Feedback is ✓ or ✗ plus a cue of six words or fewer. If a skill needs reading, it stays on paper. **Exception, the PAT Word Problems trainer (user request, 2026-10-29):** the prompt is a story of two short sentences in the plain font, with the numbers in bold, and the picture is a schematic of the story (a tape, a road, a bar model, the triangle in the scene), never decoration.
22. **The picture does the explaining.** Each tab has one picture that makes the skill visible: a rise/run triangle, the balance with its written steps, × LCD arrows, a test point checked in both lines, tiles that sort and cancel, an area model. It is drawn for the question, then on a wrong try it shows the part the named error got wrong (a dashed triangle, the y-axis glowing, the missed term in red). Colour keeps one job per page (LR: m gold, b teal, lines blue).
23. **Two tries, then the answer.** First wrong try: ✗, the cue, and the picture hint. Second wrong try, or 👁: the answer fills in grey and the picture plays the full solution. Tap choices get one try. Dots: green on the first try, yellow on the second, red when shown.
24. **Point back to the notes.** The 📖 button opens the notes package at the tab's section, using a text fragment (`#:~:text=Section 2 —`), which jumps to the heading in Chrome. A round under 7 out of 10 shows the same link next to **Again**.
25. **Rounds, not progress bars.** Ten items, generated from the model (no repeats in a row), then a score, **Again**, and the next tab. The best score per tab is saved; 8 or more puts a green dot on the tab.
26. **Missed types come back more often (user request, 2026-10-29).** Each tab keeps a score per question type, saved in the page's `localStorage` key.
    - **How the score moves:** a miss, a second-try answer, or Show me raises it (up to about 2.5× weight). A first-try right answer lowers it (down to half weight, never zero).
    - **How it is used:** each new item is drawn from 8 generated candidates by weight. Missed types return more often, and types a student gets right still appear, just less often.
    - **What counts as a type:** `TAB.typeOf(item)`, or the item's `form`/`kind`/`shape`/`type`/`rep`/`ask`/`what`/`mode`/`rule`/`ans` fields. Give a tab a `typeOf` when those fields don't name the trap (sign of the slope, minus a negative, letter vs number base).
    - **Test:** the test suite checks that a missed type's share rises and a right type's share falls but stays above zero.
27. **No small fixed lists.** If a tab draws from a list (jobs, situations), make it big enough that answers can't be memorized. Pair items on the same object with opposite answers (the can's label vs the soup inside) so the object never gives the answer away. SA or V? has 36 jobs in pairs. Next one? has 9 situation types (coin, die, spinner, bag and deck, each put back or kept out). Name it adds near-diameter chords and a faint part to ignore. Which rule? marks the angle at any vertex and turns or flips the second triangle.

---

## Evidence check

`templates/evidence-design-principles.md` applies. How a sim or trainer meets its checklist:

| Checklist item | In a sim or trainer |
|---|---|
| Produce from memory | The written prompts only (rule 7). The choices are recognition. |
| Explain or justify | Mission write prompts; "Explain it in your notes"; "what did you assume?" after a wrong prediction |
| Prior content mixed in | Plant Lab joins plant systems and photosynthesis. The Pythagorean Simulator uses squares, square roots and similar triangles. The trainers reuse vocabulary from earlier grades (sequence, loop, conditional, debug). |
| Formative signal | Prediction results, step checks, the trainers' progress bar. **Gap:** no sim or trainer has a report to show a teacher (games design rule 4). |
| Worked example before practice | The tutorial; Math's Worked example box; the notes package each trainer follows |

---

## Test routine

Use the games test routine (`_games-context.md`):
- headless Chrome only, with scripted players;
- the same results when the model is meant to be unchanged;
- answer tables for alerts;
- every flow by click;
- screenshots at 1340, 1000 and 600 px;
- a list of what was not tested.

Also:
- **Trainers:** run every step's check with a right solution, a wrong one, and an empty one.
- **Math sims:** run many random problems through each tab's feedback and check that every named error gets its own message. The Pythagorean build ran 400.

---

## Adding one to the site

| Course | Where the link goes |
|---|---|
| Science 7 | `src/data/science7.ts` (`type: 'interactive'`) and the doc list in `src/pages/science7/view/[unit]/[doc].astro` |
| Math 9 | `src/data/math9.ts`: `extras.unshift({ label, path: 'practice/…', type: 'interactive' })` on the topic, so it is first under Extra help |
| STEAM | `trainer(…)` in `src/data/steam.ts` and the doc list in `src/pages/steam/view/[grade]/[doc].astro` |
| Social 9 | the `trainers` record in `src/data/social9.ts` (a "Practice after the lesson" section, `type: 'interactive'`) |

Then add a row to the tables above and an entry to `_status.md` (what it does, what was tested, what was not). Push to `master` and check the Actions run.

---

## Known gaps

- **Math 9 plan (2026-10-28, narrowed 2026-10-29):** one narrow trainer page per topic (rules 19–25), built a strand at a time.
  - Done for all 11 topics (2026-10-29): Algebra, Number, Measurement & Geometry, Statistics & Probability.
  - Correlation vs causation needs reading, so it stays on paper. Word problems now have the PAT Word Problems trainer.
- **Science 7 trainers (2026-10-29):** all five units done. Emoji icons look different on each device (Chromebook, Windows, iPad), so a picture may not match its label exactly; the label always names it. No teacher read-through yet. All five have three levels per tab (2026-12-02; what each level holds is in each page's top-*.html header).
- **Social 9 trainers (2026-11-03):** all three batches done: Time and Place (units 1–4), Systems (5–6) and Evolving Citizenship (7; 7 tabs, the Charter tab uses a 2-column choice grid for five groups).  Facts beyond the notes (a few Alberta firsts, the 1980 Quebec referendum, the Veterans Charter) need a teacher check. The shared weighting test is borderline on 10-card banks and fails about one run in four.
- **Narrow trainers:** the graph taps (LR3 Graph it, LE4 Graph it) have no keyboard route yet. The Monomial × answer row wraps onto two lines in the 330 px panel; it still fits without scrolling.
- **Not on the new layout and look yet (rules 14–17):** the Science 7 sims and the STEAM trainers. (The Fraction and Pythagorean sims are replaced and unlinked.)
- The Fraction and Pythagorean sims and the STEAM trainers have no `?debug=1` hook. No sim or trainer has a teacher report.
- Plant Lab has no recording sheet or teacher notes. Grade 6 would need a cut-down version.
- The littleBits Trainer's bit list has not been matched to the school's kits.
- The Dash Trainer does not cover Notes Part 4 (micro:bit).
- The Python Trainer has no Java version, and the vendored Skulpt version was not recorded.
- None has been tried by students, on touch screens, or on school devices.
