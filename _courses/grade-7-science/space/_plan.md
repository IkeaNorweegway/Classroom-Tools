# Science 7: a 5-week Space unit (build plan)

*Accepted 2026-12-10. Not built yet.*

## Context
New Grade 7 Space content (draft curriculum, outcome 7B) is being field tested, and 7B is the only outcome reported on. The goal is a fun, quick unit of about 5 weeks (15 one-hour classes) with scored simulations, demos and hands-on activities. It goes on the Science 7 site as a sixth unit (`space`, files `sci7-space-*`).

## Before building
- Pull the latest `master` first.
- The plan was drafted from an older copy. Science 7 units have since gained a **concept reference sheet**, **word problem scenarios**, a **unit review page**, **textbook figures** in notes and **read aloud**. The concept sheet is part of every unit page, so build one for Space. Decide on the other four at the start.
- Re-read `src/data/science7.ts`, the Science 7 pages, `scripts/render_social.pl` and `scripts/drill/`: all have changed.

## Scope (checked against the full 7–9 draft)
- **In:** lunar phases (four main), solar and lunar eclipses, tides, gravity and orbits, geocentric vs heliocentric, AU, scale models, movement patterns.
- **Out:** galaxies, stars, Big Bang, history of astronomers (Grade 8). Space exploration, astrobiology (Grade 9). Light and shadow theory (Grade 9). No gravity formula or Kepler's laws. The Grade 7 computer science outcome (7A) is not part of this unit.
- **Wording:** public files paraphrase the outcome. Both source PDFs are saved locally in `legislation/` (never committed): `sci7-field-testing-highlighted-2026-27.pdf` and `sci7-9-draft-curriculum-2026-12-10.pdf`.

## Codes (local, all under 7B)
| Code | Focus | Main misconception |
|---|---|---|
| SP1 | Moon phases | Earth's shadow causes the phases |
| SP2 | Solar and lunar eclipses | There should be an eclipse every month |
| SP3 | Gravity and orbits | There is no gravity in space |
| SP4 | Tides | Only the side facing the Moon has a high tide |
| SP5 | Earth-centred and Sun-centred models | The Sun circles Earth; early astronomers were just foolish |
| SP6 | AU, scale and movement patterns | Textbook pictures show true spacing |

## Five weeks: demos, activities and sims
| Week | Teacher demo | Students do | Sims |
|---|---|---|---|
| 1 Moon phases (SP1) | Lamp as the Sun in a dark room; a ball orbits a volunteer's head | Moon on a stick (each student is Earth); cookie phases (allergy check); start a Moon journal | Moon Mover, Moon Time-lapse |
| 2 Eclipses (SP2) | A coin blocks the wall clock: a small, near thing hides a big, far one. A tilted hoop shows why not monthly | Make shadows with lamp, ball and globe; build a pinhole viewer for safe Sun viewing | Eclipse Maker |
| 3 Gravity, orbits, tides (SP3, SP4) | Swing a soft ball on a string and let go (outdoors). Stretched fabric with marbles, and what that model gets wrong | Three-person tide tug (near side, centre, far side); tape Fundy's tide height up a wall and graph real tide data | Orbit Launcher, Gravity Sandbox, Tide Lab |
| 4 Models and scale (SP5, SP6) | Basketball Earth, tennis-ball Moon: guess the gap (about 7 m) | "Solar system on trial": teams argue the two models from evidence cards. Backward-Mars walk on a track. Toilet-paper solar system, then a field walk | Space Road Trip, Planet Clock |
| 5 Show what you know | Revisit the week-1 predictions | Station rotation of favourite demos, taught by students; best-score replay; quiz and test | All |

Every demo is run as predict, watch, explain. Safety notes cover never looking at the Sun, swung objects and food.

**Alberta hooks:** the 2044 total solar eclipse; lunar eclipses seen from Alberta. Check dates, tide figures and astronomy facts by web search before writing. Any First Nations or Métis sky knowledge is cited and flagged for FNMI-lead review.

## Sims: eight, in three tabbed pages
Each tab has free play and a scored challenge where the student predicts first. There is no losing: wrong answers show why and can be retried. Best scores are saved on the device and copied into the mission log. They are practice, not report marks.

| Page | Tab | Scored challenge |
|---|---|---|
| `sci7-space-moon-sim-v1` | Moon Mover | Put the Moon where it makes the target phase |
| | Moon Time-lapse | Order the photos; predict the next full Moon |
| | Eclipse Maker | Make each eclipse; orbit tilt on/off |
| `sci7-space-gravity-sim-v1` | Orbit Launcher | Hit a target orbit in the fewest launches |
| | Gravity Sandbox | Build a system that stays in orbit; count laps |
| | Tide Lab | Predict high or low tide as Moon and Sun move |
| `sci7-space-solar-sim-v1` | Space Road Trip | Guess each planet's distance in AU |
| | Planet Clock | Tap where a planet will be months from now |

Planet Clock also gets an Earth-centred / Sun-centred view switch, because no other sim compares the two models. Pages follow `_sims-context.md`: model separate from drawing, `?debug=1` hook, no scrolling at 1366×768, simplifications named on screen.

## Trainer
`sci7-space-trainer-v1`, built from `scripts/drill/` (new `spa` parts), for narrow practice after each lesson: phase name, phase order, which eclipse, high or low tide, orbit, which model, AU.

## Materials (short)
- `_courses/grade-7-science/space/_context.md`; add Space to the course context.
- Notes and key; concept reference sheet; a "mission log" workbook and key (predictions, scores, demo sketches, explanations); exits; quiz; teacher guide with demo steps and a shopping list.
- A printable activity pack: phase cards, evidence cards, scale tables.
- Unit test and key, kept off the public repo.
- Field-test extras: a one-page tracker of where each of the six outcome skills is assessed, and a feedback log (timing, grade fit, clarity).
- Parent guide, 2 home sheets, prereq practice.

## How it is built
- Notes, workbook, teacher guide: one source each through `scripts/render_social.pl`. Exits and quiz: `scripts/render_assessments.pl`. Home sheets: `scripts/render_home_practice.pl`.
- Rendering and site pages go to the `render-and-site` agent: `src/data/science7.ts` (no public test, `-v1` keys, sim and trainer links), `src/data/courses.ts`, Science 7 index, teacher hub and view page, `src/content/science7-units/space.md`, parent guide.
- Add `tests-quizzes/grade-7-science/space/*-test-*` to `.gitignore` before writing the test.

## Batches (each ends committed and pushed)
1. Context, notes, concept sheet, mission log, activity pack, teacher guide, exits, quiz, test, unit page.
2. The three sim pages.
3. Trainer, prereq practice, parent guide, home sheets.

## Verification
- Headless Chrome screenshots of every page; `svg-audit` on notes; evidence checklist; every assessment item carries an SP code.
- Sims: scripted checks of each model and score with right and wrong answers; layout at 1366×768, 1000 and 600 px. Trainer: `sh scripts/drill/test.sh spa`.
- Check the GitHub Actions run after each push.
