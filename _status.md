# Project Status
*Last updated: 2026-11-14*

Current state only, one line per item. Keep it under 130 lines: put session detail in the commit message, and move finished build or test logs to `_status-archive.md`. The archive's **2026-11-01 snapshot** has the full detail behind every line here: test logs, file lists, and the exact facts to check before printing.

---

## Workspace

- **One repo**, sources and site together (GitHub: `IkeaNorweegway/Classroom-Tools`, **public**). Windows copy at `D:\Classroom tools`, Linux copy at `~/Documents/classroom-tools-site`.
- **Site:** Astro + Tailwind, published to https://ikeanorweegway.github.io/Classroom-Tools/ by GitHub Actions on every push to `master`. Design rules: `_site-context.md`.
- **Where files go:** markdown sources in the type folders (`notes-packages/`, `worksheets/`, `tests-quizzes/`, `lesson-plans/`, `steam/`). HTML and PDF renders only in `public/materials/`.
- **Games:** `_games-context.md`. **Sims and trainers:** `_sims-context.md` (evidence in `research/simulations-research.md`).
- **Never committed** (`.gitignore`): `legislation/`, school admin files, third-party reference PDFs, unreleased tests. Students can read this repo.
- **Windows machine:** no Node, Python, Perl or LaTeX on the PATH; headless Edge hangs, headless **Chrome** works (`--headless=new --dump-dom` or `--screenshot`). The Linux machine can build the site and run the render scripts.

---

## In progress

- **Math 8 rebuilt on the June 2026 draft** (on `master` since 2026-11-01): 12 new topics with the full suite, 4 strand workbooks (v2), new `_courses/math-8/_context.md`. The 2016 context is kept as `_context-2016.md`, and the old 2016 materials are kept, unlinked (including the 2016 practice tests and unit tests, which have no draft version yet). Waiting for the teacher read-through. Facts to confirm: Alberta minimum wage, licence ages, Calaway Park height limits (Inequalities); guiding questions are written from the outcome stems; made-up data is listed in each teacher notes file.
- **Math 8 (draft) tests:** all four strands done (Rational Numbers, Square Roots & Irrational Numbers, Proportional Reasoning; Polynomials, Solving Equations, Inequalities, Linear Functions; Similarity & Dilations, Triangle Theorems, Surface Area; Distributions & Circle Graphs, Independent & Dependent Events): a 40-mark, 60-minute practice test + key on each topic page, and a 30-mark, 40-minute teacher-only unit test + key (HTML and PDF beside the source, git-ignored; PDFs uploaded to Drive 2026-11-03, Classroom Tools — Teacher Materials › Grade 8 › Mathematics › Tests and Answer Keys). Source format: top of `scripts/render_math8.pl` (unit tests render only when named, and only if git-ignored). Needs a teacher read-through. Made-up data is listed in each source's comment.
- **Math 7** (on `master` since 2026-11-01): built, waiting for the teacher read-through.
- **Social 9 trainers** (narrow format, `scripts/drill/`, new shared `soc.js`): all three batches done 2026-11-03: Urbanization, Independence, WWII, Post-War, Modern Economy, Government, Evolving Citizenship (`soc9-<unit>-trainer-v1.html`). Site page not yet built or checked (no Node on Windows). Tested: model and UI checks pass in headless Chrome, plus layout at 1366, 1000 and 1280×600; screenshots checked. Not tested: students, touch screens, Chromebooks. Teacher check: facts beyond the notes (Alberta 1916 vote, McKinney 1917, Macphail 1921, Wilson 1930, Quebec 1940 and 1980, the Veterans Charter, the Meech Lake year 1987). The Citizenship trainer leaves out the amending formula (the notes misstate it). Residential schools and the Sixties Scoop are left on paper on purpose.
- **CEFL Town v2 (Godot, 3D)** (2026-11-09): engine in `godot/story-engine/` (the shared story engine; Realm runs on it too) draws low-poly 3D (no real-time shadows; areas built in 8×8-tile sections as you walk). **The town is done** (see above). **Payday batch 2a (2026-11-09): live shifts.** Every shift is about 2 minutes in 3D on the job's own work floor (customers walk in with patience rings, a docked work card, the clock keeps running; Gentle slows it and shows an arrow), a new twist each paycheque, all nine jobs (`engine/live_shift.gd`, `games/payday/jobs/`). `tests/test_jobs.gd` passes on every twist, both modes, plus floor layouts; all nine jobs finish all 49 steps; the pay model still matches v1 to the cent. **Payday batch 2b (2026-11-09):** between-lesson features done: `bubble()` override with `"$"` (help) and `"news"` (gossip) icons in art.gd; `_free_roam` flag in `gate()`; 10 help requests (gross pay, fill a stub, explain a deduction, check a Pay-O-Matic stub); 20-item GOSSIP arc; Town Mail (5 task kinds: gross, tax, ei, where, wrong); wallet HUD chip and `_earn()`; plan wall `use()` case. All new pd keys backwards-compatible with `.get()`. **Exported 2026-11-09** to `public/materials/cefl/town2/` (pck 562 KB, no Realm files; built from a clean checkout because a Realm session had uncommitted engine changes) and checked in headless Chrome: Payday title, test player, live shifts (grocer, clinic), demo, 600 px; no console errors. Clinic check-in card now says "nobody else (all checked in)" instead of an empty list. Open: `test_jobs.gd` fails one check, clinic Real paycheque 3, the steady bot is poor 30% (limit 25%): retune or loosen. **Student avatar + Pat's stall (2026-11-09):** pick a male or female student (Blender models, `scripts/blender/town_people.py`), 13 clothes at Pat's stall ($15–$40, 2–5 help jobs), change at the closet at home, wallet in the profile; Payday's job outfits drawn on the new models (`_games-context.md`, The student avatar). Not yet exported to the web build. **Next:** the 14 other missions a grade per batch. Not tested: real Chromebooks, touch (including the shift work card), screen readers, students (how fast students really play the shifts: the bots' "steady" speed is a guess).
- **Math 9 Realm game** (*The Measure of the Realm*, 2026-11-08): story bible v1 written (`_courses/math-9/realm-game/math9-realm-story-v1.md`): 4 acts, 11 chapters, one per topic, each with help quests, a false rune (a misconception to break) and a sigil (power). 3D on the story engine (`godot/story-engine/`, shared with CEFL Town); student-made hero. **Chapter 1 designed** (`math9-realm-ch1-design-v1.md`): prologue, Hesper's lesson, five quests (one per notes section, RN1–RN5, answers checked), the grain-share rune (½ + ⅓ = 2⁄5), the Balance sigil and its spots, Brindle Ford and Highstead sketches, report, evidence check, and the engine pieces to build (`T.frac`, number-line, pie and step-order panels, sigils, pronouns, fantasy art). **Art (2026-11-09):** Blender model packs added (`scripts/blender/`, loader `engine/world3d/pack.gd`, rules in `_games-context.md`); the Emberdale pack has 113 models (terrain, buildings, props), including **Orrin's tower** (`wizard_tower`, 2026-11-09), placed on the Brindle Ford north bank (dark until Orrin arrives, locked in Ch 1; story bible and Ch 1 design updated); ten winding footpath variants and two rounded corner tiles (2026-11-09) replace the single straight footpath tile and are picked per cell; the market squares are weathered cobblestone in three mixed variants, with clean new red/buff brick paving tiles kept for sidewalks, and the pack gained a wider town tree and bush set (elm, maple, birch, willow, orchard; hedge, blossom, berry and a large shrub); the people pack (batch 2) has 15 rigged models with looping clips: the tintable hero, the Chapter 1 cast, a Hollow, sheep, lamb, hen and dog, and town people can use them (`look.model`). Batch 2 also fixed pack colours (all pack models drew too dark). **Chapter 1 is built** (`games/realm/`, `-- game=realm`; `test_realm` 9996 checks, 0 problems on 2026-11-14) and now uses the voxel people (next entry). **Web export (2026-11-14):** `scripts/export_realm.sh` → `public/materials/math-9/realm/math9-realm-game-v1.html` (pck 2.8 MB; tests run first), linked from the Math 9 student index and teacher page on branch `realm` only; title card seen in headless Chrome at 1366×768 and 600×800, not played past Start in a browser. **Chapter 2 is built (2026-11-14):** design `math9-realm-ch2-design-v1.md`, every story line and later fix in `math9-realm-ch2-script-v1.md` (Powers, PE1–PE7: lesson, six quests in notes order, the seed-vault rune, the Growth sigil with four spots, the cat; §13 answered: six pips, Sefa's choice, start-at-Chapter-2 with a lent Balance sigil, one letter check, the painting). `games/realm/ch2.gd`, new power-card and pattern panels, chapter picker and `chapter=2`; Bram and a cart horse in the voxel pack (26 models), 13 new Emberdale props. `test_realm` 28260 checks, 0 problems; `test_nav` 0 problems; all four self-played kinds reach the report; Chapter 1 unchanged against a baseline. Not checked: a person walking it, the Gentle hint buttons by hand, students. Differences from the design are on the board (T-029). **Fixes batch (2026-11-15):** the manager's Chapter 2 issues R-010 to R-017 are closed as `fixed?`: wording pass, two new checks ((−15)⁰ in the moss tally, (⅓)⁻² in the boulder quest), a "download your Chapter 1 report first" box on "Go on to Chapter 2" (one small change to `engine/town.gd`'s title), probe false positives gone, Orrin moved, designs and story bible match the build; `test_realm` 28289 checks, 0 problems. **Next:** board T-038 (save/resume and the new confirm box by hand), T-044 (re-export), T-043 (teacher: name the report's "Part N" rows), then design Chapter 3 (T-042). **Chapter 4 design draft (2026-11-16, T-045):** `math9-realm-ch4-design-v1.md` (Linear relations, LR1–LR4, Riverholm, Act II opens: lesson plus five quests in notes order, the flood-gauge rune, Pathsight, equation-box and graph panels, a two-area Riverholm). Waiting on the teacher's answers in `_realm-review/ch4-questions.md` (local); then the script. Build after Chapter 3 is wired in.
- **Realm v2 trials** (2026-11-10 to 12, parked 2026-11-14): Aseprite sprites, Blender cutscene stills and video, ElevenLabs music (local only, git-ignored), LDtk levels and Dialogic are saved on branch `realm2-trials`, not on `realm`. **Next:** write the Realm v2 design (how it differs from v1) before picking any of them back up.
- **Realm voxel characters** (2026-11-14): the hand-built voxel hero in `Hero-pixel.blend` was measured into a build template (`templates/realm-voxel-character-template.md`) and a builder (`scripts/blender/realm_voxel_people.py`). The voxel people pack (`assets/realm/voxpeople/`, 24 models: reference hero, tinted hero, hero_f and hero_m with the earned wardrobe, the Chapter 1 cast, Taddeus, Ilsabet, Wenna, Roan, Morvane, and sheep, lamb, hen, dog, cat) builds, and `tests/test_voxpeople.gd` passes; looked at in Blender sheets and a Godot line-up. Realm stays in the 3D angled view. **In the game** since 2026-11-14 (`games/realm/game.gd` and `maps.gd` name `realm/voxpeople`); the figures stay two voxels deep as hand-built (the user's call), so they are thin side-on. Committed on branch `realm` (2026-11-14) with Chapter 1 and the board fixes: **Board fixes 2026-11-14:** report shows no BBCode or raw keys; a new result "third" (right on the third Gentle try) in `T.frac` and the Realm panels; the Brindle Ford pocket opened and the mill race by the wheel made a ford; long boxes split; Hesper's praise names the skill after the first time; on the order line, twelfths and picked points are a Gentle hint after a wrong try; the playtest probe knows the far-bank rule and the nightly prompt has three Realm plays. Hand-off batch (2026-11-14): room tiles (T-019), cast polish (T-021), Highstead hay stack (T-018), the probe counts sigil-gated tiles as expected (T-024), mill race water back with a two-span footbridge, wheel 8 steps from the door (T-025); Dialogic removed, Realm uses the old textbox. Details and what is left: the 2026-11-14 notes in `_realm-review/board.md`. Not seen by students.
- **Math 9 diagrams onto the Math 7/8 library** (trial 2026-11-07): a Math 9 notes fragment can now hold `@viz` lines (`scripts/viz_line.pl`, via `add_notes_visuals.py`). There is a new `scatter` type in `scripts/vizext/scatter.pl`. Statistics fragments 02, 04, 05 and 06 now use it; 01 and 03 stay hand-drawn. Rule for library vs. hand-drawn: `_courses/math-9/_context.md`, "Diagrams". Next: the 14 Statistics diagrams typed straight into the page (empty grids, trend sketches), then other topics. `viz_gallery_m9.py --compare` pairs one old figure with each panel of a multi-panel `@viz` fragment, so its before/after cells can line up wrong.

---


### Merged from master (2026-10-29 to 30; details in those commit messages)
- **Site search:** nav search button (`/` opens it) and search boxes on the home page and `/parents`; finds units, notes section titles, vocabulary, sims, games and practice.
- **Math 9 narrow trainers** replace the broad Algebra sim and trainers, one per topic, in `scripts/drill/`; missed question types come back more often.
- **Math 9 PAT prep:** a PAT Word Problems trainer and a PAT Questions trainer (47 released items, 2013/2015/2019) with a picture for every word problem. Teacher read of the shortened stems still to do.
- **Science 7:** a concept trainer for every unit.

## Open items

### Needs a teacher decision or a source check
- **Student / parent / teacher views:** read the student and parent copy, especially the grade-to-grade progressions (best guesses for earlier grades).
- **Science 7 notes keys v2:** approximate figures marked "confirm"; magnitude-7 energy wording; snow as both live and dead load.
- **Math 9:** circle geometry Core Q6 and Challenge Q3 have no valid solution (flagged in the keys, not fixed). Rational Numbers uses local codes RN1–RN5.
- **Math 9 inquiry projects:** read-through and classroom trial; confirm the transit fares and sample prices; download weather data and NHL standings before running.
- **CEFL 7–9:** review the units, codes, misconceptions and depth ceilings in `_courses/cefl/_context.md`. Re-check dated figures each January (wages, tax, CPP, EI, TFSA/RRSP, payday cap) and tuition each year. Book audiences early.
- **CEFL 9 Post-Secondary workbook, Moment 1:** $9,949.29 should be $9,949.20 (same slip in the $4,873.22 comparison). Not fixed; the game accepts both.
- **Lily Lab:** one card per group; a multi-bloom stem would allow one per student.
- **STEAM:** Grade 9 Unit 1 language; soldering, wood shop, littleBits inventory and Rube Goldberg protocol (open in `steam/_context.md`).
- **Slow reveal graphs:** build a generic daily recording sheet or not.
- **Materials suite:** decide whether web decks (`slides/`) replace the PPTX line in `_meta-context.md`.
- **Home sheet notes links:** skim the `sections:` matches (122 sheets). Math 9 "Can You Trust the Data?" has no matching notes section.
- **Notes answer-key links:** decide whether students should see key links this easily (77 notes packages).
- **Social 9 Urbanization notes key:** the prompt is "a population ___" but the notes blank is "a ___ boom". Fix the key.
- **Social 7:** read all five units, especially the sensitive content and this workspace's additions in the course context. Check the facts listed in the snapshot before printing.
- **Grade 5 ELA:** read every original story, passage and poem; check the facts listed in the snapshot (regions, chinook, recess, First Nations names with the FNMI lead); check OL1–2 codes against the PDF; the regions map edges and icons.
- **Math 7:** teacher read-through; check the guiding questions against the draft wording; all data is made up or rounded (each teacher notes file lists it).
- **Math 8 (2016 version):** check Saskatchewan PST 6% and Ontario HST 13% before printing.

### Not yet checked or finished
- **Needs a teacher read-through:** prereq practice questions (Science 6, Science 7 rewrite, Social 8/9), Math 8 and Math 9 practice and unit tests, Social 8/9 notes visuals.
- **Science 7 Plants unit test v2** (teacher-only, git-ignored, in `tests-quizzes/grade-7-science/plants-food-fibre/`): split into a Sections 1–4 test (/40) and a Plant Uses test for Sections 5–6 (/22), one key file (`-test-v2-key.md`). Rendered to `../test-renders`; both tests and the key uploaded to Drive 2026-11-03 (Grade 7 › Science › Tests and Answer Keys). v1 stays on the site. Needs a read-through; aspen-clone and beaver-girdling contexts are new.
- **Social 8/9 notes sources:** Government S2 says "six steps" but lists seven; Citizenship S3 misstates the amending formula and the notwithstanding clause.
- **Science prereq diagrams:** the printed 10-question sheet now runs to two pages.
- **Notes visuals (Science 7, Math 9, Social 8/9):** markdown sources have no `[SVG: …]` placeholders; old Math 9 HTML copies in `notes-packages/math-9/` not updated; no copier print test.
- **Site fonts:** not yet on teacher notes and guides, tests, quizzes, exits, home sheets (`scripts/apply_site_fonts.py`).
- **Multiple-choice letters:** Square Roots and Rational Numbers practice tests not rebalanced.
- **Never opened in a browser:** photosynthesis sim v1, Science 7 notes keys v2, Math 9 Rational Numbers test and bank, slow reveal page and worksheet.
- **Plant Hunt:** PDFs may be stale against the HTML; no answer key.
- **Photosynthesis sim:** no recording sheet or teacher notes; Grade 6 needs a cut-down version.
- **Slow reveal trial:** not on the site.
- **Social 9:** no course context in `_courses/`.
- **ASCII-to-SVG conversion:** 16 files pending (`notes-packages/_ascii-to-svg-status.md`).
- **STEAM research summaries** (progression; design thinking, graphic and web design): never written.
- **Reconstructed sources** (56 files, Linux only, in `.git/info/exclude`): no render script reads them, nobody has read them through.
- **Grade 6 unit pages** (`src/content/units/*.md`): rewrite as hook → explore → can do → real-world link.
- **Games, sims and trainers:** none tried with students, on touch screens or on school Chromebooks.

---

## Build status

✓ = built · — = not started · "site" = HTML published in `public/materials/`

| Course | State | Notes |
|---|---|---|
| Grade 6 Science | site ✓ | 6 units + year review: notes, workbook, teacher notes, workbook key (EN, EF, FR). Forces exits, project brief, sub plan |
| Grade 7 Science | site ✓ | 5 units, full suite (notes + key v2, workbook + key, exits, quiz, test, teacher guide). Plants extras: Plant Hunt, Lily Lab, organizers, 3 games and 2 sims (v2). The site workbook HTML is newer than its v2 markdown, so don't re-render it. No FR/EF |
| Math 7 | site ✓ (draft) | 12 topics, June 2026 draft. Per topic: notes + key, concept sheet, Core/Challenge + keys, exits, quiz, teacher notes, 2 home sheets, prereq practice. 4 strand workbooks + keys. Renders with `render_math8.pl` |
| Math 8 | site ✓ (draft rebuild; 2016 files unlinked) | Draft: 12 topics (Rational Numbers … Independent & Dependent Events), same suite as Math 7, 4 strand workbooks v2. New diagram types in `scripts/vizext/<slug>.pl`. 2016: full suite, practice tests, unit tests (teacher only, Drive), workbooks v1, kept unlinked |
| Math 9 | site ✓ | 11 topics: notes + key, teacher notes, concept sheet, Core/Challenge + keys, poster, exits, 4 strand workbooks, practice tests, unit tests (Drive), 4 inquiry projects. Sims: Fraction v2, Pythagorean, Linear Relations, Equations and Polynomials trainers. No quizzes |
| Grade 5 ELA | site ✓ | 6 genre units (170 lessons), editions A/B/C, regions map. Render with `render_ela5.pl` |
| Grade 7 Social | site ✓ | 5 units, full suite. Source and HTML match, so edit the markdown and re-render |
| Grade 8 Social | site ✓ | 4 units: notes + key, workbook + key, teacher guide. Exits and tests in markdown only |
| Grade 9 Social | site ✓ | 7 units, HTML only in the repo. Urbanization has a 13-slide class deck |
| STEAM 5–9 | site ✓ | Notes + design journal per unit. Python (G9), Dash (G5) and littleBits (G6) trainers. No quizzes, exits, guides or keys |
| CEFL 7–9 | site ✓ | 15 units × workbook, key, project, teacher guide. CEFL Town: 15 missions, one per unit |
| eSports | partial | Context, 9-week plan, season workbook and club materials. No domain worksheets, exits, rubrics |
| PhysEd 5–6, 7–9 | context only | 7 units each; nothing built |

### Next up
- Teacher read-through of Math 7 and Math 8 (merged to `master` 2026-11-01).
- Math 8 (draft): teacher read of all practice and unit tests (unit tests are on Drive).
- Math 9 answer keys follow `research/answer-key-design-research.md` (full solutions for Core, partial for Challenge, faded in workbooks).
