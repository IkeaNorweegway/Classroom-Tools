# Valley Ranger — Design v2
## Science 7 · Interactions and Ecosystems · an open side-scrolling ranger game for the whole unit
*Written 2026-12-06. Replaces design v1 (kept for reference). Not built yet. This file is the one place where the game's content is decided: regions, species, dials, model numbers, clues, badges and endings. The build reads it; if the build has to differ, record it under "As built".*

> **Gate (games):** Outcomes: 7-1-01, 7-1-02, 7-1-03, 7-1-04, 7-1-05. Model: each species' population each season = its habitat × the food energy from the level below (about 10% passes up) × predation, with abiotic meters, all driven by the player's dial settings. Real-time exploring; the clock stops whenever a panel, dial, map or the journal is open. Test hook included (`?debug=1`, the model on `window.RANGER`, bots `auto=expert|experimenter|random`).

**Read with:**
- `_courses/grade-7-science/interactions-ecosystems/_context.md` (outcomes, misconceptions, depth ceiling);
- `notes-packages/grade-7-science/interactions-ecosystems/sci7-interactions-ecosystems-notes-v1.md`;
- `_games-context.md` (rules for games);
- `valley-ranger-design-v1.md` (the earlier chapter design; species art notes and model terms still apply where this file does not replace them).

**I can:** *I can describe how living and non-living things in Alberta ecosystems depend on each other, follow energy through a food web, and use evidence to choose how people should care for an ecosystem.*

**File and save:**
- Entry page: `public/materials/sci7-valley-ranger-game-v1.html` (the game is unbuilt, so the first build is game v1).
- Parts: `public/materials/sci7-ranger/` (`engine.js`, `draw.js`, `world.js`, `model.js`, `ui.js`, `regions.js`, `ranger.css`).
- Save key: `sci7-valley-ranger-v1`. The prestige record (section 15) is saved under `sci7-valley-ranger-v1-prestige`, so it survives a new game.

---

## 1. What changed from v1

| v1 | v2 |
|---|---|
| Five chapters, played in order, each with one 2–3-way choice | Seven regions, earned one at a time. Every decision is a **dial** on a scale. |
| The whole valley open from the start | Start with **one region** (the wetland). Keep its health up to earn the next. Early problems are smaller and travel is shorter. |
| A soft "has your class done Section N?" gate | **No teacher checks in the game.** Regions follow the notes order, so play follows class. |
| Chapters scripted; little to do between them | **Valley news** each time the game opens, and a job board that is never empty. Exploring, clues, rare finds, specimens and photos. |
| Gentle and Real modes | One mode. **Hints are always there but halve the points.** An outside consultant's report can be called in; it also halves the points. |
| An explanation question gates each chapter | A few optional "Why did this happen?" questions after big changes. They earn points and never block. |
| About 2 hours | Story about **5–6 hours**; **10–12 hours to 100%**. Then keep playing, or **New Game+** with gear kept. |
| Knowledge tested by questions | **Knowledge makes play easier:** you set dials well on the first try, and you know where and when to look for animals. |

---

## 2. The pitch

*You're the new ranger in Ghost Pine Valley, and they've given you one small patch: the creek and the wetland. Learn it. Keep it healthy, and the station chief gives you more: the town's parkland, the prairie, the boreal forest, the foothills, the peaks. Every problem has a dial: how far back the campground sits, how many cattle the prairie can feed, how much of the fire to let burn. Set it well and the valley thrives. Set it badly and the valley tells you, if you know how to read it. Track the rare animals, fill your museum, and one day you'll be sent to save a valley that's already in trouble.*

Ghost Pine Valley, Coulee Bend (the second valley), Pine Bend town and every person in them are made up. The species, problems and science are real Alberta ones.

---

## 3. Regions and the notes order

The territory grows in the notes order, and each new region borders one already held.

| # | Region | Screens | Notes section · LO | Main problem (its dials) | Story time |
|---|---|---|---|---|---|
| 1 | Wetland and creek | 10–13 | §1 Ecosystems and their components · 7-1-01, 7-1-05 | The new campground: **setback from the water** and **number of sites** | ~30 min |
| 2 | Parkland and Pine Bend | 13–16 | §2 Energy flow · 7-1-02 | Ground squirrels in the town's fields: **poison bait** and **raptor perch poles** | ~40 min |
| 3 | Prairie | 16–20 | §3 Energy pyramids · 7-1-02 | Grazing lease: **cattle stocking rate** and **fence bottom-wire height** | ~40 min |
| 4 | Boreal forest | 6–10 | §4 Biodiversity · 7-1-03 | Caribou and cut lines: **line restoration rate** and **old-growth set-aside**. Back in the wetland, the beaver pond floods the road: **pond leveller height** (keystone species). | ~50 min |
| 5 | Foothills | 3–6 | §5 Environmental change · 7-1-04 | Box K's wolves (human change): **guard dogs and fencing**, **wolf removal**. The lightning fire (natural change): **share left to burn**, **prescribed burn area**. Back in the wetland, loosestrife arrives: **boat-wash coverage**. | ~50 min |
| 6 | Rockies | 0–3 | §6 Sustainability and stewardship · 7-1-04, 7-1-05 | Visitors and the whitebark pine: **trail visitor limit** and **rust-resistant seedlings planted**. Draft the Ghost Pine Stewardship Plan. | ~40 min |
| 7 | Coulee Bend (second valley) | its own 16-screen strip | All sections, mixed · all LOs | A badlands river valley already in trouble: **spring flood release from the dam** (cottonwoods), **grazing**, **road crossings**. Ends at the council. | ~60 min |

**Promotion rule** (to the next region):
1. The main problem's target meter is back in its healthy band (section 7, per dial), and
2. the **Region Health** is at or above its target for **3 seasons in a row** (targets: R1 70, R2 70, R3 72, R4 72, R5 74, R6 75), and
3. at least half of that region's journal species are logged (the region's survey; the rest can be found later).

The radio then calls: *"Sam here. Council's noticed what you've done with the [region]. The [next region] is yours too. Your ranger keys are at the station."* A short promotion card follows, with one optional "Why did this happen?" question and a typed field note (section 11).

Regions you already hold stay live. Their meters keep running, events still happen in them, and their dials stay at the station. Two problems come back to the wetland on purpose (the beaver pond in R4 and loosestrife in R5), so the first region is never "finished".

**Beyond your border:** you can walk one screen into the next region to look (a boundary sign: *"Not your patch yet — Ranger Tamsin looks after the prairie."*). Nothing there can be tagged, logged or changed. Unheld regions run at a steady "another ranger" state until they become yours.

---

## 4. Each time you play

**Valley news** opens every session (it is skipped on the very first launch, which opens the tutorial):
- **Last season:** the Region Health ▲▼ for each held region, and the one biggest change in plain words (*"Fewer frogs calling at the marsh."*);
- **New on the board:** jobs, requests or alerts added;
- **Rumour:** one clue towards a rare find not yet logged (*"A hiker heard something like a squeaky toy at night in the spruce."* — the flying squirrel);
- **Nearly there:** the badge closest to done (*"Specimens: 4/5 for Collector I."*).

Game time does **not** pass while the game is closed. The news is about the last season played, so nothing happens behind a student's back.

**The job board** (radio badge, and on the wall in the station) always holds at least 3 things:
- the **main problem** for the newest region (until it is solved);
- **field requests**, drawn from a pool for each held region, so the board refills (section 9);
- a **rumour** about a rare find;
- any open **alert** (section 10).

**Always on screen:** the clock (season and time of day), the Region Health meter for the region you are in, Ranger Rank, the job board badge, and the goal strip with **➜ Go**.

---

## 5. Time

- **1 season = 5 minutes of play**, so a year is 20 minutes. Each season shows 4 times of day: dawn, day, dusk and night (75 s each).
- **The clock stops** while any panel is open: the station dials, the journal, the map, a name card, the camera viewfinder, the consultant report, a question, the pause menu. Decorative motion stops with it (games build rule 9).
- **Camp** (tent icon) skips to the next time of day. **End the season** at the station skips to the next season. Both are there so a student hunting a dusk-only animal doesn't wait.
- **Season tick:** at the end of each season, the model runs one step (section 6) and a **season card** shows for 3–5 s (Region Health change, one line of what changed most). Tap to open the full report with trend graphs.
- The story takes about 60 seasons (15 game years). Dials take a season to show their effect, so fiddling every minute doesn't help, but a student can change them whenever they are at the station.

---

## 6. The model

No DOM. It runs in Node, and every random draw uses a seeded generator. All numbers are **starting values**; the bots tune them (section 18) and this table is updated.

### 6.1 State
- **Abundance** `a[s]`, 0–100, for each modelled species, per region where it lives. Displayed as icons and a scaled count.
- **Hidden food groups** (not in the journal): `insects`, `smallMammals`, `smallFish`, `algae`.
- **Abiotic meters** (0–100), each kept for the region(s) where it applies:
  - `water` (pond, marsh, river);
  - `creekTemp` (shown in °C as 8 + 12 × value ÷ 100; bull trout need under about 15 °C);
  - `waterQuality` (runoff, bank damage);
  - `nutrients` (soil);
  - `grassHeight` (prairie; shown in cm);
  - `cover` (intact old boreal forest);
  - `lines` (linear disturbance);
  - `loosestrife` (% of the marsh);
  - `fuel` (fire fuel load);
  - `burnStage` (0 none, 1 fresh, 2 fireweed, 3 young aspen, 4 mixed mosaic);
  - `rust` (whitebark pine blister rust, Rockies);
  - `floodPulse` (Coulee Bend spring flood, 0–100).
- **People:** `support` (town support, 0–100). Every problem has a people side: dials that are best for the valley but ignore the town cost support, and low support slows promotion (see 6.4).
- **History:** every season's values, for the trend graphs, the news and the council evidence.

### 6.2 One season
Same order as v1 §6.2, with the dials feeding in:
1. **Abiotic first** (water, temperature, water quality, nutrients, grass height, fuel), from the dials and events.
2. **Producers:** logistic growth with K set by the abiotic meters, minus grazing and browsing.
3. **The 10% rule:** each consumer's carrying capacity = 0.10 × the energy of the food it can reach ÷ the energy one unit of it needs.
4. **Predation**, with a handling term so no predator wipes out its prey.
5. **Fear:** with wolves present, elk browsing on creek willow × 0.5.
6. **Lines:** wolf predation on caribou × (1 + 2 × lines/100).
7. **Floor:** below 5, a species counts as **gone from that region**. Unlike v1, it can come back: a **restoration job** (section 9) brings it back once its habitat meter is healthy again. Restoration takes 2–4 seasons and several field steps, so losing a species always costs time.

### 6.3 Region Health (0–100)
RH = 50 × Biodiversity + 30 × Services + 20 × Integrity (each 0–1), worked out as in v1 §6.3 but over that region's own species and meters. **Valley Health** (shown on the map) = the average RH of the held regions.

### 6.4 Support
Support moves with each dial's people side (section 7). Below 40, the town council slows promotion: the 3-season health streak needs 4. Support never blocks a dial.

### 6.5 Events (seeded and fair)
| Event | When | Effect | What it tests |
|---|---|---|---|
| Drought | 1 summer in R4, always | water −30 over two seasons; the beaver pond cuts it to −10 | the pond leveller dial |
| Lightning fire | R5, always | the R5 fire dials decide the outcome | change and succession |
| Hard winter | one seeded winter from R2 on, then about every 3rd year | hare −15, elk −10; smaller drop when Biodiversity > 0.7 | biodiversity buffers change |
| Flood year | Coulee Bend, seeded | the flood pulse dial decides cottonwood seedlings | natural disturbance |
| Live-valley events (after the story) | about one a year | outbreak, a new invasive, a big storm, a grasshopper year | section 15 |

---

## 7. The dials

Every dial is a slider at the station, set with a drag or the ← → keys, in steps. **Each has a sweet spot that a student who knows the science can find from the region's evidence. Both ends are worse.** The model rewards the sweet spot through the meters; the game never says "correct".

A dial shows: its name, units, the current setting, and **the last 4 seasons' trend** of the meters it moves (small sparklines). It never shows the sweet spot.

| Region | Dial | Range | Too low | Too high | Sweet spot (start; tune) | Science |
|---|---|---|---|---|---|---|
| R1 | Campground setback from water | 0–200 m | Frogs and mallards lose nesting edge; runoff lowers water quality; cattail falls | Sites on the dry hill: support falls (long walk to the water) | 100–140 m (tuned, batch 4: the peak is 100–140) | Habitat; biotic and abiotic link (water quality) |
| R1 | Campsites | 10–80 | Support falls (town wants a campground) | Trampled banks, litter, noise: water quality and frog K fall | 30–45 (tuned: peak 31–38) | Humans are part of the ecosystem |
| R2 | Poison bait for ground squirrels | 0–100% of fields | Squirrels boom in the hay fields: support falls | Hawks, owls, badgers and coyotes eat poisoned squirrels and decline; squirrels bounce back with no predators | 0–15% (tuned: 0 is best) | Energy and matter move along food-web arrows |
| R2 | Raptor perch poles | 0–30 | Not enough hawks hunting the open fields | Past ~20, no more gain, and support falls (cost) | 12–20 (tuned: peak 18) | Predators control prey; food web |
| R3 | Cattle stocking rate | 0–40 head per section | Grass grows tall and thick: burrowing owls and pronghorn need some short grass; ranch income falls (support) | Fescue eaten faster than it grows: grass, then pronghorn, owls and soil fall | 14–20 ("take half, leave half") | Energy pyramid: the grass sets how many grazers it can feed |
| R3 | Fence bottom wire height (smooth wire) | 0–60 cm | Pronghorn can't crawl under (they don't jump fences): herds cut off from winter range | Above ~50 cm, calves get through: support falls | 40–50 cm | Habitat links; animal behaviour |
| R4 | Line restoration | 0–20 km a year | Wolves travel the cut lines into the caribou range | Past ~12, costs support (forestry and oil field jobs) with little extra gain | 8–12 | Habitat fragmentation; species at risk |
| R4 | Old-growth set-aside | 0–100% of the caribou range | Lichen and cover fall; caribou fall | Above ~80%, support falls (mill jobs) | 60–80% | Biodiversity; habitat |
| R4 (wetland) | Pond leveller pipe height | 0–100 cm below the dam crest | Pipe set high: the pond overtops the road (support falls fast) | Pipe set deep: the pond drains, and the drought then hits fully | 30–50 cm | Keystone species; water storage |
| R5 | Guard dogs and fencing at Box K | 0–100 (effort) | Calves lost; Dale's support falls; he asks for wolf removal | Past ~70, no extra gain; support falls (cost) | 50–70 | Living with predators |
| R5 | Wolf removal | 0–100% of the pack | — (0 is fine if the dogs dial is set) | Fear term weakens, elk crowd the creek, willow, beaver, warbler and trout fall (the cascade) | 0–10% | Removing one species spreads through the web |
| R5 | Share of the backcountry fire left to burn | 0–100% | Fire put out everywhere: fuel builds, no mosaic, a bigger fire later | Fire reaches the town edge: support falls hard | 60–80% (town edge protected) | Natural disturbance; succession |
| R5 | Prescribed burns next spring | 0–30 ha | Fuel builds | Too much at once: hare and moose cover lost for a season | 10–20 ha | The Elder's teaching about careful burning |
| R5 (wetland) | Boat-wash coverage | 0–100% of boats | Loosestrife spreads (to 60% in 3 years) | Past ~90%, long lines at the launch: support falls | 70–90% (+ beetle release, a field job) | Human-caused change; invasive species |
| R6 | Trail visitor limit | 0–1000 a day | Support falls (tourism) | Trampled alpine, grizzlies avoid the trails | 250–400 | Stewardship; balance |
| R6 | Rust-resistant whitebark seedlings | 0–2000 a year | Rust kills pines; nutcrackers leave; fewer seeds | Past ~1200, no gain (not enough cached sites) | 600–1200 | Mutualism (pine and nutcracker) |
| R7 | Spring flood release from the dam | 0–100% of a natural spring flood | No new cottonwoods: the old ones die without replacing themselves | Above ~90%, the riverside road floods (support) | 60–85% | Disturbance renews habitat |
| R7 | Grazing on the river flats | 0–40 head per section | (as R3) | Cattle trample cottonwood seedlings | 8–14 | Mixed: the energy pyramid returns |
| R7 | Rattlesnake road crossings (culverts with guide fences) | 0–10 | Snakes killed on the road | Past ~6, no gain; support falls (cost) | 4–6 | Species at risk; human change |

**Main problem solved** = its dials have been in the healthy band long enough that the target meter has recovered and held for 2 seasons (for example R1: water quality ≥ 70 and frogs ≥ 30).

**Tests (Node):** for every dial, across 200 seeds, the middle of the sweet spot gives a higher RH after 4 seasons than either end. A setting that matches a misconception (for example, maximum wolf removal, 100% poison bait, zero fire) always gives a lower RH than the sweet spot.

---

## 8. Clues: reading the valley

Knowledge makes play easier here, not through questions.

**Symptoms** show in the world as state art (v1 §3, extended): bare willow, a warm or muddy creek, purple in the marsh, short brown grass, quiet frogs at dusk, empty perch poles, dead pines. Each symptom can be inspected with a field tool for a reading.

**Hover descriptions.** Everything in the world that can be read has a description that pops up beside it: plants, animals, state art (bare willow, the purple marsh, the burn), meters on screen, signs. Mouse: hover. Touch: one tap shows the pop-up; a second tap opens the full card (which stops the clock; the hover pop-up doesn't). The pop-up is one or two short lines in the ranger's own voice, with an icon, and never covers the thing it describes.
- **Obvious things are always exact.** State art and things plainly in view are named right the first time: *"Willow chewed down to stubs. Something has been browsing it hard."* · *"The creek is low and muddy here."* · *"Purple flowers all along the marsh edge. Not a plant from here."* The description changes as the state art changes, so hovering the same willow a year later tells the student what happened.
- **Signs need a few looks.** Tracks, scat, chewed bark, feathers, hair on a fence, calls, burrows and cached seeds are identified **step by step** (below).

**Signs** of animals: tracks in mud and snow, scat, chewed bark, browse lines, calls (sound plus a caption), feathers, burrows, cached seeds. Each kind of sign has **3 levels of identification**. Each new sighting of that kind (anywhere, at most once per time of day) moves it up one level, and the pop-up and clue card say what the ranger now knows:

| Sighting | What the pop-up says (lynx track example) | How it reads |
|---|---|---|
| 1st | Common animal: *"A cat-like track. Small, no claw marks."* · **Rare-find animal: always** *"This track looks like nothing I've seen before."* | The rare wording tells the student it's worth chasing. |
| 2nd | *"Must be a big cat. Wide as my palm, 4 toes, no claws showing."* | The group (cat, dog family, deer family, weasel family, bird of prey, rodent…). |
| 3rd | *"Canada lynx. Big furry feet for snow. It'll be where the hares are."* | Named, plus **one clue to where the animal is**, which raises the find chance there. |

**Knowing it already pays.** At any level, the student can **name it** from the journal list on the clue card. A right guess identifies the sign at once (bonus 5 points, and the clue to the animal straight away). A wrong guess costs nothing and gets one line of why: *"Doesn't fit. Wolf tracks show claw marks."* A student who knows their tracks can identify on the first look; a student who doesn't gets there by finding more signs. Gear helps but never skips the step: the scope or the night camera can count as a sighting.

**Rare signs** sit where the rare animal is (the right region, season and time of day), so following a "nothing I've seen before" sign is how most rare finds start. Every identified sign is saved in the journal's **Signs** page (tracks, scat, calls, other), with its sketch. Identifying all of them is part of 100% (Tracker badges, section 16).

A student who knows who eats what and where it lives reads the clues faster: lynx tracks are where hares are plentiful; heron at the marsh only while there are fish and frogs; burrowing owls only in short-grass prairie with ground squirrel burrows.

**When a problem stays:**
1. **Season 1–2 of a problem:** symptoms and signs only.
2. **Hints** (any time, from the radio, **halve the points** for that problem each time): 1st hint names the meter to look at; 2nd hint names the dial.
3. **Outside consultant** (offered once a problem has lasted 3 seasons): *"The county has hired Bradley & Moss Ecological to look at the marsh."* A report arrives next season: what is going wrong, the cause, and a dial range to try. It **halves the points** for that problem (it counts as one hint level; it never stacks below a quarter).

---

## 9. Things to do

### Field kit verbs
Tag (biotic/abiotic), inspect (a symptom, a reading), count (binoculars, a survey), photograph, collect a specimen, set a camera trap, sample (water kit, soil probe, dip net), build (food-web board, pyramid board).

### Field requests (the refilling pool)
Each held region has a pool of 8–12 request types, each with different targets each time it is drawn. A request takes 2–5 minutes. Up to 3 are open at once. Examples:
- **R1:** count the ducks on the pond; take a water sample below the campground; photograph a frog calling; find 3 signs of beaver.
- **R2:** survey ground squirrel burrows in a field; check the perch poles for hawks at dusk; a kid found an injured hawk (identify, call the vet).
- **R3:** count pronghorn by drone; measure grass height at 3 posts; find a burrowing owl at dusk.
- **R4:** walk a cut line and log wolf tracks; lichen survey; a hare count.
- **R5:** check the burn for fireweed; boat-wash duty (find plant fragments on 3 boats); count calves with Dale.
- **R6:** count visitors at the trailhead; check whitebark pines for rust; listen for pikas.
- **R7:** count cottonwood seedlings; snake survey at the culverts; dig out a yucca seed pod.

### Restoration jobs
When a species is gone from a region (6.2), the board shows a restoration job once its habitat meter is healthy: 3–4 field steps (survey the site, fix the habitat, move or release animals, follow up). The species returns in 2–4 seasons.

### Regional tasks with fixed content (one-time, per region)
| Region | Task | Notes section |
|---|---|---|
| R1 | **Tag 18 things** biotic or abiotic across the wetland; a sort round (timed is fine: no calculation) | §1 |
| R2 | **Camera traps** (4), then the **food-web board**: drag arrows from the food to the eater | §2 |
| R3 | **Prairie pyramid**: type the energy that reaches ground squirrels and coyotes (one chain: grass → ground squirrels → coyotes; changed from cattle after the 2026-12-09 playtest) from 10 000 units of grass (no timer; 2 tries) | §3 |
| R4 | **Biodiversity survey**: count the kinds at the beaver pond and at a drained ditch | §4 |
| R5 | **Natural or human-caused?** Sort the fire, the wolf removal pressure, the loosestrife and the cut lines. The Elder at the station talks about fire (section 13). | §5 |
| R6 | **Ecosystem services match**, then draft the stewardship plan from your evidence | §6 |
| R7 | **Council** (section 14) | all |

These give a worked example first (the first link, the first tag), then practice (evidence rule).

---

## 10. "What would help?" alerts

An alert fires when a region's RH drops 10 or more in one season, or a species at risk drops below 20. **Limits:** at most one alert per season tick, never two seasons in a row, and a kind becomes a one-line note after two first-try answers or four showings (games rules 8–9).

**Rule (games rule 5):** the right choice points at the dial or field job that fixes the biggest loss. A wrong choice changes almost nothing and gets one line of why. A first-try right answer earns points; it isn't required.

The v1 §11 answer table carries over (caribou, willow, bull trout, water, loosestrife, nutrients), with the right action now naming a dial or a restoration job. New rows:

| Alert | Right | Wrong, with one line of why |
|---|---|---|
| Hawks and badgers falling (R2) | **Lower the poison bait** | "Put up more perch poles": the hawks are being poisoned, not short of perches. · "Feed the hawks": they're eating poisoned squirrels. |
| Pronghorn falling (R3) | **Raise the fence bottom wire** (or lower stocking if the grass is short) | "Plant more grass": the herd can't reach it. · "Bring in more pronghorn": they'll be stuck too. |
| Cottonwoods not replacing themselves (R7) | **Raise the spring flood release** | "Water the trees": seedlings need fresh flood-laid sand, not a hose. · "Plant spruce": wrong tree for a dry river valley. |

**Test:** in Node, from many random states, the right choice beats every wrong one over the next 2 seasons.

---

## 11. "Why did this happen?" questions (a few, optional)

Shown after a promotion, after the season a species is lost or comes back, and after a big event (drought, fire, flood). At most one per 3 seasons. **Never blocks play** (a "Later" button keeps it in the journal for a week of game time). Right on the first try: 10 points; second: 5; with a hint: halved.

Full explanations; wrong options from the unit's misconception list. Examples:

> **R1, after the campground:** *Why did the frogs [stay / leave] the marsh?*
> - ✓ The frogs need the marsh edge and clean water. Sites close to the water took away their habitat and made the water worse.
> - ✗ People aren't part of the ecosystem, so the campground can't affect it. (*Humans are separate*)
> - ✗ Water is abiotic, so a change to it only affects non-living things. (Biotic and abiotic depend on each other.)

> **R2, after poisoning:** *Why did the hawks decline when only the ground squirrels were poisoned?*
> - ✓ Hawks eat ground squirrels, so the poison moved along the food chain to them.
> - ✗ Removing prey only affects the prey. (*Food chains are linear*)
> - ✗ Hawks are at the top, so they have the most energy and can't be hurt. (*Energy increases up the chain*)

> **R3, after overgrazing:** *Why could the prairie feed so few cattle?*
> - ✓ Only about 10% of the grass's energy becomes cattle; the rest is used for living or lost as heat.
> - ✗ Cattle eat all the energy in the grass, so more grass = many more cattle.
> - ✗ Energy is recycled back to the grass by decomposers. (Matter cycles; energy doesn't.)

> **R4, after the drought:** *Why did the marsh survive / dry up?*
> - ✓ The beaver dam stored water, so marsh plants and the animals that need them had water through the drought.
> - ✗ Nature always recovers, so the marsh would be fine either way. (*Nature always recovers*)
> - ✗ More individual animals means more biodiversity. (Biodiversity counts kinds.)

> **R5, after the fire:** *Why did the burn fill with fireweed and young aspen?*
> - ✓ Succession: fast-growing plants move in first, then shrubs and trees, and the animals that eat them return.
> - ✗ Fire destroys an ecosystem forever.
> - ✗ The ash is a producer, so it feeds the new plants.

> **R6:** *Why did the nutcrackers leave when the whitebark pines died?* (Mutualism.)

> **R7:** *Why did the cottonwoods stop replacing themselves after the dam?* (Disturbance renews habitat.)

**Typed field note** at each promotion, collected in the report: *"Name one thing you changed in the [region] and the evidence that it worked."*

---

## 12. Species, journal and rare finds

**Journal: 44 species** (v1's 24 plus 20). Silhouette rule as in v1 §5. Added species:

| Region | Added species (role) |
|---|---|
| R2 Parkland | Richardson's ground squirrel (primary), Swainson's hawk (secondary), American badger (secondary), coyote (secondary/omnivore), black-billed magpie (omnivore) |
| R3 Prairie | Grasshopper (primary), sharp-tailed grouse (primary/omnivore), ferruginous hawk (secondary; at risk), prairie sage (producer) |
| R4 Boreal | Black spruce (producer), red squirrel (primary) |
| R5 Foothills | Fireweed (producer), mule deer (primary) |
| R6 Rockies | Whitebark pine (producer; endangered), bighorn sheep (primary), American pika (primary), Clark's nutcracker (primary) |
| R7 Coulee Bend | Plains cottonwood (producer), prairie rattlesnake (secondary), short-horned lizard (secondary; at risk), golden eagle (tertiary) |

(The Clark's nutcracker moves from a rare find to the journal; its *caching* stays rare.)

**Rare finds: 16** (v1's 8 plus 8). Each needs the right place, season, time of day and often a piece of gear. The v1 chance rule applies (40% / 60% / 100% on visits 1–3). A rare find can't appear if the model says its species is gone, and its "?" card says why.

| New rare find | Place · when · gear | Science |
|---|---|---|
| Badger digging out a ground squirrel | Parkland · summer dusk · binoculars | A predator–prey link |
| Sharp-tailed grouse dancing ground (lek) | Prairie · spring dawn · scope | Courtship; needs open grass |
| Pronghorn crawling under a fence | Prairie · fall · camera trap at a fence ≥ 40 cm | The fence dial works |
| Lynx with kittens | Boreal · summer · night camera; hares ≥ 50 | Predators follow prey numbers |
| Fireweed honey bees on the burn | Foothills burn stage 2 · summer day | Succession feeds pollinators |
| Pika haying (stacking grass) | Rockies talus · late summer · hydrophone/listening | Storing food for winter |
| Yucca moth on soapweed | Coulee Bend · summer night · night camera | Mutualism (each needs the other) |
| Cottonwood seedlings on new sand | Coulee Bend · the summer after a flood release ≥ 60% | Disturbance renews habitat |

**Field notes** (count for Decomposer badges): millipede, carrion beetle, springtail, slime mould. Earthworms are left out on purpose (not native in most of Alberta).

---

## 13. Gear, the museum and the album

### Field gear (kept in New Game+)
Gear opens new finds; it never makes the dials easier.

| Gear | Earned by | Opens |
|---|---|---|
| Field notebook, binoculars | Start | Tags, counts, day finds |
| Canoe | Start (R1 dock) | The creek and marsh |
| Water kit (thermometer, clarity tube) | R1 tagging task | Creek temperature and water-quality readings |
| Trail camera | R2 promotion step | Camera-trap links, shy animals by day |
| Truck | R2 | Trailhead travel |
| Horse | R3 | Fast land travel |
| Soil probe | 3 field notes found | Underground layer readings, fungi on roots |
| Drone | R3 promotion | Herd counts, the view from above |
| Floatplane | R4 | Lake-to-lake travel |
| Night camera | 5 rare finds | Night finds |
| Spotting scope | R4 promotion | Far, shy animals (wolverine, grouse lek) |
| Helicopter | R5 (fire) | Fire flights, helipads |
| Hydrophone / sound recorder | R5 promotion | Calls: pika, frogs, owls at night |
| Dip net | R1 field request ×3 | Mayfly and creek-bug survey |

### Ranger look (kept in New Game+)
Hats, jackets, badge pins, horse coats, canoe paint, and station decorations, earned from badges (one item per badge, listed in section 16).

### Station museum (kept)
**30 specimens** on shelves: feathers, shed antlers, a beaver-chewed stick, pressed plants (fireweed, fescue, cattail), a shelf fungus, an owl pellet, a pika's hay, a cottonwood seed, a fossil from Coulee Bend, and so on. Each is found at a place and season, picked up with the **collect** verb, and placed on its shelf with a name card. Never collected from a living animal or a species at risk.

### Photo album (kept)
Any animal can be photographed. A photo scores 1–3 ★: **in frame**, **behaviour shown** (feeding, calling, caching, hunting), and **habitat shown**. The album keeps the best photo of each species (44) and each rare find (16). Photo requests on the board ask for a behaviour.

---

### Food, energy and the station garden (added 2026-12-07)
*Requested by the teacher: the ranger has to eat and buys food with seasonal pay, or grows it. Revised the same day: strawberries are the only food (students last played Seed to Seed, which grows a wild strawberry), and the garden is one small bed that students have to keep up. Very relaxed: nothing dies or spoils, and low energy only slows the ranger down.*

> **Gate (games):** Outcomes: 7-2-02, 7-2-03, 7-2-04, 7-2-05 (review of the plants unit), plus 7-1-02 (energy flow). Model: energy drains with play time; the soil's water and minerals drift down and weeds come up as time passes; each daylight time of day every plant gains growth = light × water factor × mineral factor × weed factor, and the water and mineral factors peak in a band and fall off on both sides. Real-time, with the clock stopped in every panel. Test hook: `RANGER.food()`, `RANGER.energy(v)`.

**Energy (0–100).** Shown on the HUD with your money (🍓 chip; click it or press F for the pack). It drains only while the clock runs: 0.24 a second on foot, 0.3 paddling or doing a field step, and 0.06 standing still. A season of nonstop walking uses about 70. Under 25 the ranger is **hungry** and walks and paddles at 80% speed. At 0 they move at 55% and a field step takes 1.5 times as long. Each threshold shows one toast. Nothing else changes: no fainting, no lost items, no blocked jobs.

**Pay and supplies.** Pay is $20 at the end of every season, plus $5 for each extra region held. A new game starts with $20, 80 energy, 2 baskets, 2 strawberry seeds and 1 runner plant. The station's **🛒 Supplies** tab sells:

| Item | Price | Energy | Note |
|---|---|---|---|
| Basket of strawberries | $6 | +30 | From a farm near Pine Bend: someone else kept those plants up |
| Strawberries from your bed (a handful) | — | +15 | Picked in the garden |
| Strawberry seeds | $2 | | Each seed is a new mix of two parents (sexual); grows up over about a season and a half |
| Strawberry runner plant | $5 | | A rooted runner from a farm plant: a clone (asexual); starts with leaves and fruits in its first season |

One season of pay buys three baskets (90 energy), more than a season of walking uses, so nobody gets stuck. A kept-up bed saves the money.

**The garden** sits at screen 12.2, on the bank above the marsh, west of the station dock (Space: **Tend**, only within 0.054 screens so the dock keeps its Space). One raised bed, 3 spots. Every spot has a hover pop-up with its stage and how the plants look. Note: the "Take a water sample" job spot is also at 12.2, and job spots take Space first while that job is on the board.

**Keeping up the bed: three jobs (games rule: dials with a sweet spot, not quizzes).** The panel shows a bar for soil water and for minerals (no band marked), a weed count, and one button for each.

| Job | Button | Sweet spot (0–10) | Drifts | Too little | Too much | Science |
|---|---|---|---|---|---|---|
| Soil water | 💧 Water (+2) | 4–7 | −0.6 dawn, −1 day, −0.6 dusk, −0.2 night; ×1.6 in summer; more with weeds | Drooping leaves, dry cracked soil | Soggy soil, puddles, yellow lower leaves | Roots take up water; waterlogged roots can't get air |
| Minerals | 🍂 Add compost (+2) | 3–6 | −0.2 for each plant each lit time of day (×1.5 at midday) | Pale, small plants | Brown, burnt leaf edges | Compost gives minerals, not food |
| Weeds | 🌾 Pull weeds (all) | 0 | A 35% chance of one more each lit time of day in spring and summer, up to 4 | — | Crowding, shaded leaves | Weeds compete for light, water and minerals |

Growth factor: water 1 − 0.18 per unit outside the band (at least 0.2). Minerals 1 − 0.2 per unit below (at least 0.4) and 1 − 0.15 per unit above (at least 0.4). Weeds 1 − 0.12 each. A bed tended about once a time of day fruits on time; once a season is a little slower; left alone it is much slower but still fruits. In winter the soil is frozen: nothing drifts, and the buttons are off. The plants' look (the clue) **changes only after the next time of day**, so care takes time to show, as in §5. The look lines describe the plants and never name the answer. The compost bag says "PLANT FOOD!", and a 🔎 note in the panel refutes it: *compost holds minerals that roots take up with water; a plant makes its own food, sugar, in its leaves from light, water and carbon dioxide.* (Misconception: "plants get their food from soil".)

**Growth.** Light per time of day: dawn 1, day 2, dusk 1, night 0 (no light, so no photosynthesis). Nothing grows in winter: the plants rest under straw. Growth for skipped time (Camp, End the season) still counts.
- **Strawberry:** grown at 5 points. A runner plant starts at 3 (ripe by the end of its first spring when kept up); a seed starts at 0 (by the end of summer). After that, a handful ripens for every 2 points, up to 3 waiting. Flowers, then green berries, then red.
- **Runners (asexual):** in summer, a grown strawberry may root a **clone** in an empty spot (chance 0.3 × the time of day's growth). A toast names it as a clone, and the spot is marked "runner clone".

**Model limits (added to "About the model").** The garden is sped up: a strawberry from seed takes about a year to fruit, and a real bed needs water every few days. Most gardeners start strawberries from runner plants. Energy is a 0–100 score, not kilojoules.

**Files.** `food.js` holds the rules (no DOM). `foodui.js` holds the HUD chip, pack, Supplies tab, garden panel and garden drawing. The hooks are in `engine.js` (energy drain, speed, garden time, payday, Tend, the F key, the old-save backfill), `ui.js` (Supplies tab, F in the keys list), `draw.js` (the `garden` landmark) and `regions.js` (the landmark). Tests: `scripts/ranger/test_food.cjs` (rules: sweet spots beat both ends, the soil drifts and the jobs fix it, kept-up vs neglected timing, light and winter, runners, skipped time, pay) and `test_food_page.cjs` (flows by clicks and keys, an old save, layout at 1366, 1000 and 600 px).

## 14. The council and the endings (Coulee Bend)

After Coulee Bend's main problem is solved and its RH ≥ 75 for 3 seasons, the county council meets.

**Build the case:** three claims for the Coulee Bend plan, each needing one evidence card from **the student's own** journal, photos, readings and trend graphs:
- an **abiotic** clue (flood pulse, water quality, grass height);
- a **biotic** clue (a species count, a food-web link, a photo of behaviour);
- a **trend** (one graph over the seasons).
Misconception cards are in the deck and don't count.

**Endings** (as v1 §10, with the Valley Health over all held regions):

| Ending | Valley Health | Evidence (claims with fitting cards + 1 if support ≥ 60) |
|---|---|---|
| Thriving Valley | ≥ 75 | 4 |
| Hard-won Balance | ≥ 75 | ≤ 3 |
| Second Chance | < 75 | 4 |
| Fragile Valley | 40–74 | ≤ 3 |
| Lost Valley | < 40 | ≤ 3 |

Because species can come back (6.2), a weaker ending isn't final: the student keeps playing and can call the council again after 4 seasons. **"10 years later"** epilogue cards (one per region) read from that region's dials and meters.

---

## 15. After the story

The ending screen offers two choices:
- **Keep playing:** both valleys stay live. Events keep coming (about one a year: an outbreak, a new invasive, a big storm, a grasshopper year), the board keeps refilling, and the rest of the journal, museum, album and badges are there to finish.
- **New Game+ (Ranger Prestige):** a new Ghost Pine, starting already degraded (the starting values are set lower and some species are already gone; restoration jobs come early). Gear, ranger look, museum, album, journal and badges are kept; travel starts unlocked. A prestige star (★1, ★2, …) is added to the ranger badge. Region targets stay the same; the starting state makes it harder.

---

## 16. Points, rank and badges

### Ranger Rank points
| Points | For |
|---|---|
| 30 | Each main problem solved (**halved per hint or consultant**, never below a quarter) |
| 20 | Each promotion |
| 10 / 5 | A "Why did this happen?" question right on the first / second try (halved with a hint) |
| 5 | Each field request, each journal species, each specimen, each restoration |
| 10 | Each rare find |
| 1–3 | Each album photo (its stars; only the best per species counts) |
| 5 | Each council claim with a fitting card |

Ranks: Trainee 0 · Ranger I 150 · Ranger II 400 · Ranger III 700 · Senior Ranger 1000 · Chief Ranger 1400. A thorough story run reaches about Senior Ranger; Chief Ranger needs most of the 100% content.

### Badge progress messages
Every time something is found or done that counts towards a badge, a toast shows: **"Found the swift fox — that's 2/5 for Prairie Ghosts."** If it counts towards more than one, the toast lists the closest one and a "+1 more" chip. The badge case (station) shows every badge with its count, and unearned ones show a "?" with a clue.

### Badges (32, or 40 counting each tier of a I–III badge)
| Group | Badge | Condition (count shown) | Look reward |
|---|---|---|---|
| Region | Wetland Warden | Promoted out of R1 | Canoe paint: teal |
| Region | Town Ranger | Promoted out of R2 | Station flag |
| Region | Grass Keeper | Promoted out of R3 | Prairie hat |
| Region | Boreal Guardian | Promoted out of R4 | Spruce-green jacket |
| Region | Fire Watch | Promoted out of R5 | Fire-line pin |
| Region | Peak Steward | Promoted out of R6 | Mountain hat |
| Region | Coulee Keeper | Council plan passed in Coulee Bend | Coulee bolo tie |
| Journal | Field Guide I–III | Journal 15 / 30 / 44 | Notebook covers |
| Rare | Prairie Ghosts | 5 rare finds in the prairie and Coulee Bend (swift fox, owl at burrow, grouse lek, pronghorn under fence, short-horned lizard sighting counts here) | Fox pin |
| Rare | Night Shift | 4 night-only finds | Headlamp |
| Rare | Partners | 3 mutualism finds (nutcracker caching, fungi on roots, yucca moth) | Pine-cone pin |
| Rare | Every Rare | 16/16 rare finds | Gold ranger badge |
| Museum | Collector I–III | Specimens 10 / 20 / 30 | Shelves, lamp, display case |
| Album | Shutterbug I–III | 3-★ photos 10 / 25 / 50 | Camera strap, lens, hat badge |
| Gear | Fully Kitted | All 14 pieces of gear | Gear vest |
| Skill | Dialed In | A main problem solved with no hints or consultant (count 0/7) | Brass dial pin |
| Skill | Clean Sweep | Dialed In on all 7 | Chief's hat |
| Signs | Tracker I–III | Signs identified 10 / 25 / all (count) | Tracking stick, boot print pin, tracker's vest |
| Signs | Know It Cold | 10 signs named right on the first look (count) | Field-guide pin |
| Skill | Web Master | All camera-trap links plus 6 more on the food-web board | Web pin |
| Skill | Perfect Pyramid | Pyramid values right first try | Pyramid pin |
| Skill | Sharp Eye | 10 "Why did this happen?" questions right first try (count) | Spectacles |
| Skill | Evidence Expert | Evidence strength 4 at the council | Briefcase |
| Niche | Coexistence | Wolves and elk both ≥ 40 three seasons after the R5 dials are set | Wolf-and-elk patch |
| Niche | Beaver Whisperer | Water ≥ 50 at the end of the drought | Beaver patch |
| Niche | Fire Keeper | Burn stage reaches 4 in the foothills | Fireweed patch |
| Niche | Comeback Ranger | Bring back 3 species after they were gone (count) | Sprout patch |
| Niche | Decomposer Day | Fungi, bacteria and the 4 field notes logged (count 0/6) | Mushroom patch |
| Niche | All Aboard | Canoe, truck, horse, floatplane and helicopter used in one season (count 0/5) | Horse coat |
| Niche | Untouchable | Every held region's RH ≥ 70 at every season tick for a full year | Silver star |
| End | Every Ending | All 5 endings seen, across replays (count) | Ending gallery at the station |
| End | Prestige | Finish a New Game+ run | Prestige star |

**Test:** a Node and click bot earns each badge. No badge needs speed on a calculation.

---

## 17. Teacher report

A printable panel from the menu (games rule 4), keyed to LOs:
- name, total time played, regions held, rank;
- each region: the dial history (settings by season), seasons to solve, hints and consultant used, Region Health over time;
- "Why did this happen?" answers (first-try right or not, option chosen);
- typed field notes;
- food-web links (right and wrong arrows) and pyramid answers;
- council claims and evidence;
- journal, rare finds, museum, album counts; badges.

---

## 18. Model limits (games rule 2)

On screen in "About the model" and in the header comment:
1. Populations are scores 0–100, not real counts.
2. The food web has 44 journal species plus 4 hidden food groups; real valleys have thousands.
3. The 10% rule is applied as a fixed share; real transfer varies (about 5–20%).
4. A lost species comes back only through a restoration job; real recolonisation can happen on its own, or never.
5. Fire, drought and the hard winter come on a fixed or seeded schedule so every player sees them.
6. The wolf–elk–willow link is shown as stronger and faster than in nature; researchers still debate how strong it is.
7. Dial sweet spots are simplified. Real managers argue about them, and they change with weather and years.
8. Costs show only as town support, not dollars.

---

## 19. The Elder

The Elder's lines stay as written in v1 (§9, Chapter 4, step 3), now in the foothills at the R5 fire. Placeholder name "the Elder" until a name and nation are chosen. Lines stay general and publicly shared:
- fire has always been part of this country;
- the old burns made meadows and berry patches;
- people burned carefully, in the right season, to keep the land open;
- watch what grows back.
The Elder's knowledge is presented as knowledge (TEK), alongside the biologist's data, not as a legend. No ceremony or protected knowledge.

---

## 20. Facts to confirm before release

v1 §17 list, plus:
- pronghorn-friendly fence: smooth bottom wire at about 40–46 cm;
- secondary poisoning of hawks and badgers from ground squirrel bait;
- "take half, leave half" grazing and burrowing owls' use of short grass;
- spring flood pulses and plains cottonwood seedlings below dams (Alberta rivers);
- whitebark pine blister rust and rust-resistant seedlings;
- the at-risk statuses of the added species (ferruginous hawk, short-horned lizard, whitebark pine);
- the yucca moth and soapweed in southeastern Alberta;
- (added in batch 4, the animals' habits that decide when they show in the world) Richardson's ground squirrels underground from late summer to spring; Swainson's hawks wintering in Argentina; yellow warblers leaving at the end of summer; leopard frogs wintering on the pond bottom; mallards and herons leaving when the water freezes; badgers out at dusk and night.

---

## 21. Evidence check (`templates/evidence-design-principles.md`)

| Item | Where |
|---|---|
| Produce from memory | Typed field notes; pyramid values; reading clues without a hint |
| Explain or justify | "Why did this happen?" questions; council claims with evidence |
| Prior content mixed in | Earlier regions stay live and their problems come back (beaver pond in R4, loosestrife in R5); Coulee Bend mixes every section |
| Formative signal | The report's dial history and hint use show which idea is missing |
| Worked example before practice | Tutorial on the real controls; the first tag, link and pyramid row shown first |

Tier 1: retrieval (notes, clue reading), self-explanation (questions, council), spaced and interleaved practice (regions return).

---

## 22. Build batches

1. **This document.** Done when the teacher has read it.
2. **Engine, transect, territory and travel:** the side-view strip, regions and borders, canoe and truck first, the clock that stops in panels, camp and end season, the station and job board shell, Valley news. Check: crossing the held regions by the fastest mode takes 10 s or less.
3. **Silhouettes and signs:** 44 species, 16 rare finds, field notes, people; every sign (tracks, scat, chew marks, feathers) with its 3 pop-up levels; hover pop-ups for all state art; the contact sheet.
4. **`model.js` + R1–R2**, the dials panel, clues, hints and the consultant; Node bots (expert, experimenter, random). Tune section 7 and update it here.
5. **R3–R4**, including the wetland's beaver-pond return; gear, museum and album.
6. **R5–R6**, including loosestrife; the Elder; alerts.
7. **Coulee Bend, council, endings, Keep playing and New Game+, badges with progress toasts, the report.** Site link, a row in `_games-context.md`, `_status.md`.

**Bots must show:**
- every dial's sweet spot beats both ends (200 seeds);
- the **expert bot** (sets every dial in the sweet spot at once, reads clues) finishes the story in about 45 seasons; the **experimenter bot** (starts in the middle, moves each dial towards whichever way RH rose last season) finishes in about 60–70; the **random bot** never finishes R2;
- every misconception setting lowers RH;
- every ending is reachable; every badge is earnable; the alert table holds;
- an expert story run takes about 5 hours of play at the real clock (seasons × 5 min + task time estimates).

---

## As built

### Batch 2 (2026-12-06): engine, transect, territory, travel, clock, news and job board

**Files.** `public/materials/sci7-valley-ranger-game-v1.html` loads `sci7-ranger/regions.js` (all content tables), `model.js` (stub, below), `world.js` (rules with no DOM: territory, terrain, water, travel planner, clock, board, rank, rumours, scenery), `draw.js` (canvas), `ui.js` (HUD and panels), `engine.js` (state, save, loop, input; boots last) and `ranger.css` (header comment with the outcomes and model). `chapters.js` from v1 is not needed. Tests: `scripts/ranger/test_world.cjs` (Node) and `test_page.cjs` (headless Chrome through `cdp.cjs`, no packages). The repo's `package.json` is `"type": "module"`, so Node loads the parts with `scripts/ranger/load.cjs` (a `vm` context, as the page does).

**Where things differ from this design or v1:**
- **The station is at screen 12.85**, at the east edge of the wetland, not 13.5 (v1). A new ranger holds only R1, so the station has to be inside R1.
- **Water is two stretches in Ghost Pine**: Ghost Creek from Long Lake through the beaver pond to the marsh (9.15–12.62), and the headwaters pool (4.7–5.3). The boreal (6–9.15) is dry land, so the forest has its floor. The canoe stays on one stretch and gets in and out at its docks. Coulee Bend has three river reaches (1.4–3.0, 7.2–8.8, 13.2–14.8), to be redrawn in batch 7. On foot, the ranger walks a boardwalk or bank along the water. The camera drops 110 px in the canoe.
- **The creek freezes in winter**: no canoe and no open-water requests. At the winter tick the ranger is put ashore at the nearest dock on that stretch. This is not in the design, but it is true to Alberta winters.
- **Truck stops** are the trailheads plus the station and the boat launch. A stop works once it has been reached on foot (the station always works). Every drive takes 2 s. The truck comes with R2 (gear table); until promotion is built in batch 4 it is only given through the test hook.
- **Peek:** the walk range is the held span plus one screen each side. A rope marks the end, every region not held gets a grey wash below the skyline, and a sign at the border names its ranger. Added names: Okafor (parkland), Tamsin (prairie, from §3), Lindqvist (boreal), Haldane (foothills), Moreau (Rockies), Delgado (Coulee Bend). Nothing in a peek zone can be done ("Not your patch yet").
- **The clock** starts in spring, at day, in year 1. It stops in every panel (station, board, map, truck, news, report, card, pause) and while the tutorial or the radio is reading. Times of day blend over 8 s. Camp is a HUD button (T). End the season is in the station's Season tab.
- **Field requests:** the R1 pool has 10 types (2 wait for gear: water kit, dip net). R2–R7 have 2–3 each, from the §9 examples, to fill to 8–12 in their batches. A step is a 1.2 s action at the spot, and its verb (Count, Listen, Search…) is a placeholder until the field tools arrive in batches 3–4. Each request is worth 5 points. Up to 3 are open, and the last 4 drawn are not drawn again straight away.
- **The job board** shows the main problem (with ➜ Go to the station), the requests (Make goal, ➜ Go), one rumour and an Alerts line (empty until batch 6). The HUD badge counts the main problem plus the open requests.
- **Valley news** has four parts. "Last season" shows each held region's health with ▲▼ and one line. The model stub can only describe health, so species and meters wait for batch 4. "Nearly there" shows the closest of rank or Field Guide I until badges exist (batch 7). Rumours: 16, one per rare find, from held regions first.
- **Dials:** the station's Dials tab shows each held region's dials (the wetland's leveller and boat wash appear once R4 and R5 are held). Each dial is a range input, with arrows in its steps, the value with units, and a 4-season sparkline of the region's health. Values are saved; the stub does not read them yet.
- **Hover pop-ups** in batch 2 cover landmarks, job pins and border signs. Pop-ups for species and state art come in batch 3. Touch: the first tap shows the pop-up, the second opens the card.
- **The tutorial** has 5 steps on the real controls: walk, hover, open the board, the clock and Camp, ➜ Go to the station. It is skippable and can be replayed from the menu. The first launch shows a title card with the I-can line, then Sam's welcome, then the tutorial. Every later session opens Valley news.
- **Horse, floatplane and helicopter** exist as data only (batches 5–6).

**Model stub (batch 4 replaces it).** `model.js` keeps the interface (`newModel`, `stepSeason`, `regionHealth`, `valleyHealth`, seeded `rng`). For now Region Health is a fixed start (R1 62, R2 64, R3 66, R4 63, R5 65, R6 66, R7 52) with a seeded drift of ±2 a season. It reads no dials.

**Checks (2026-12-06).**
- `test_world.cjs`: 5,967 checks pass. Crossing the held regions by the fastest mode takes at most 5.1 s, at every stage R1 to R6 in every season (R1 alone: 2.0 s by canoe, 3 s on foot; all six: 5.1 s by truck; Coulee Bend under 10 s). The other checks: 400 random travel plans (legs join, never slower than walking, canoe legs on one stretch), the clock (5 min a season, camp, end season), 200 seeded boards (always requests and a rumour; they refill after 10 rounds of finishing everything; gear and winter rules), content tables (regions tile 0–20, each new region borders one held, dial ranges, docks on water, request spots in their region) and the model stub's interface.
- `test_page.cjs`: 192 checks pass, twice in a row. They cover every flow by real keys, clicks and taps: title, radio, tutorial, hover (the pop-up never covers its thing), board, ➜ Go, the station, dials by arrow keys, end season, the season card and report, Camp, a field request from Go to +5 and a refilled board, a canoe job, the border stop at x = 14 with its toast, the frozen dock, truck stops and a 2 s drive, news and map. They also check that the clock stops in each of the 6 panels, that save and reload keep points and open Valley news, that a bad save falls back to a new game, touch (tap, second tap, hold a side), reduced motion, and layout at 1340, 1366, 1000 and 600 px (no scrolling, no HUD overlap, every button at least 44 px, panels fit). There were no console errors. The impeccable detector is clean, after the white-on-pink count badge was fixed.
- **Not tested:** a person playing a full 5-minute season in real time, Chromebooks, real touch devices, the site's iframe viewer (not linked until batch 7), and students.

### Batch 4 (2026-12-08): the model for R1–R2, animals and the journal, hints, the consultant, promotion

**Files.** `model.js` (the real model for R1 and R2; R3–R7 keep the steady stub until batches 5–6), `world.js` (promotion, the animals' places and habits, logging, restoration jobs), `draw.js` (animals in the world), `ui.js` (species card, journal, problem progress, hints, consultant, dial meters, promotion card), `engine.js` (the season tick's solved, restoration and promotion steps), `regions.js` (hints, consultant reports and questions for R1–R2), the HUD's 📓 Journal button (N). Tests: `scripts/ranger/test_model.cjs` (Node: dials, misconceptions, science links, bots, promotion) and `test_b4_page.cjs` (headless Chrome; `--shots` saves `shots/b4-*.png`).

**The model as built (design §6).**
- One season per held region with a model: meters move halfway to a target set by the dials and the living things; producers grow logistically towards K from the meters; consumers move towards K = 100 × habitat × min(1, food energy ÷ need), where each food counts its abundance × 0.10 × 10^(levels between), capped at 2 (so a grazer gets its plant's energy one for one and a top predator needs far more prey); predation has a handling term (prey ÷ (prey + 15)); poison passes to whatever eats poisoned squirrels; below 5 a species is gone until restored. Predators recover at 0.25 a season (one litter or clutch a year), ground squirrels at 0.7.
- **Region Health** keeps 50 / 30 / 20 but with two changes from v1 §6.3. *Biodiversity* counts each species smoothly, min(1, a ÷ 80), species at risk twice (v1 counted species with a ≥ 10, which never moved). *Services* is half the region's own services (R1 clean water; R2 pest control and food) and half the town's side of the plan, because the design's dials have ends that only cost support (setback 200 m, 10 sites, 30 poles), and the sweet spot has to beat both ends in Region Health. *Integrity* = (1 − damage, which lags a season) × the share of species still present.
- **Support** (shown on the board; under 40 the streak needs 4 seasons) is the average of the held regions' town side.
- **Unheld regions don't step.** A region starts its model the season it is earned. Start values sit between the healthy and the problem state, so R1 starts at 66 and R2 at 63, both under their target of 70.
- **The campground** is built at the first season tick, with whatever plan is set then.
- **Hard winter** (from R2 on): first in year 2 or 3 (seeded), then every 3rd year; elk −10, mule deer −8 (half with Biodiversity > 0.7).

**Main problem solved** (held 2 seasons): R1 water quality ≥ 70 and leopard frogs ≥ 30; R2 poison ≤ 20 (out of the food web), Swainson's hawks ≥ 50, badgers ≥ 35 and ground squirrels ≤ 60. The poison condition was added so a run that keeps baiting can't count as solved.

**Tuning results** (`node scripts/ranger/test_model.cjs --report`, 200 seeds):
- Every dial's sweet spot beats both ends after 4 seasons in every seed, and every misconception setting (camp at the water, 80 sites, 100% bait, no perch poles) lowers Region Health at 4 and 8 seasons in all 400 runs. Curves after 12 seasons: setback 0 → 57, 100–140 → 87–88, 200 → 80; sites 10 → 83, 31–38 → 88, 80 → 75; bait 0 → 86, 100 → 55; perches 0 → 76, 18 → 83, 30 → 79.
- The science shows in the numbers: campsites at the water drop water quality by more than 15 and frogs by more than 25; full bait drops hawks and badgers by more than 25; with no perch poles there are more squirrels; once the bait stops, the squirrels recover faster than the hawks; 4 years at the water's edge loses the frogs, and the restoration job only opens once the habitat is healthy.
- **Bots:** the expert does R1 in 6 seasons and R2 in 6. Both are set by the journal (the bot logs one species a season and the survey is 6), so a real student is faster if they log quickly. At the real clock that is 60 min, against the design's 30 + 40. The **experimenter** works as a student would: it changes one dial a fifth of its range, waits a season, then keeps the change or puts it back. It does R1 in 6 and R2 in 15, and finishes R2 in nearly every seed. A first version that moved a dial every season got lost in the one-season lag and took 40+ seasons. The **random** bot finishes R2 in 1 of 200 seeds within the 60-season story, where the design says "never". In that seed the draws kept the bait low several seasons running, which is the right action; the test allows at most 1%.

**Animals and the journal.** Each journal species is drawn in its region, as 0–3 animals from its abundance (1 plant; 1–2 in regions not held or not yet modelled). Water animals are on the water (trout and mayfly larvae under it, nothing in the water in winter), and land animals may stand on the bank over the creek. Each species keeps its real habits (`W.ACTIVE`: times of day out, seasons away, with the reason shown on its card). Hover gives the look, not the name ("Unknown animal" + its cue). Click (or a second tap) opens its card with **📓 Log it** (+5). After that the card shows its role, what it eats, when it is out, and how many are in the region. Beyond the border there is no Log button. The **journal** (HUD 📓, N, or the station's Journal tab) shows each held region's species: silhouettes until logged, then a picture and name, with the survey count. Animals draw before signs, so a small sign on the ground stays on top for hovering.

**Hints and the consultant (design §8).** The board's main problem shows its progress (solved, the health streak with its length, and the survey). **💡 Hint** (two per problem: the meter, then the dial) and **📄 Call in the consultant** (offered once the region has been held 3 seasons; the report arrives at the end of the season, with what is wrong, why, and a dial range). Each halves the 30 points, never below a quarter.

**Promotion (design §3, §11).** At the season tick: the problem solved (toast, points), restoration jobs, then promotion. Sam's radio line, +20, the next region held, its gear (the truck with R2), and the promotion card: the region's "Why did this happen?" question (3 full explanations; wrong ones from the misconception list, with one line of why; 10 first try, 5 second), then the typed field note. **Later** closes it, and the answers and note are kept for the report (batch 7). The R1 question is worded for the healthy outcome ("Why did the frogs stay at the marsh?").

**Restoration (design §9).** When a species is gone and its habitat is healthy again (habitat ≥ 0.45), a job "Bring back the …" goes on the board on top of the 3 requests. Its 3 steps are at the places that species lives. Finishing it brings 8 back (+5), protected for 2 seasons.

**Other changes.** A debug override (`RANGER.art`) now wins over the model, so the state-art tests can force a state; `campSetback` reads the dial itself. The dials show the meters each one moves (two sparklines with names, green rising, amber falling); dials in regions without a model show health. The news and the season card name the biggest change in plain words ("Fewer frogs calling at the marsh.").

**Not built in batch 4 (later batches).** The fixed regional tasks (R1 tag 18 things; R2 camera traps and the food-web board), so the water kit and trail camera are not earned yet. Alerts (batch 6), the report panel (batch 7), and the R3–R7 models (batches 5–6; until then a promotion to R3 gives a region whose health only drifts).

**Checks (2026-12-08).** `test_model.cjs` 40 pass; `test_b4_page.cjs` 52 pass (logging and its card, the peek has no Log button, the journal by N and by button, habits by time and season, the health falling under the start plan, the season card's words, the board's progress, a hint halving the points, the consultant after 3 seasons and its report next season, the dial meters, promotion with the truck, the radio, the question (wrong then right) and the saved note, the board moving on to the parkland, restoration from loss to 8 frogs back, the journal button at 600 px, no console errors). `test_world.cjs` 9,634, `test_page.cjs` 254, `test_food.cjs` 71 and `test_food_page.cjs` 76 pass. Screenshots looked at: the wetland by day, the parkland at dusk, winter in the wetland, the journal, the board with a hint, the dials and the promotion card. **Not tested:** a person playing real 5-minute seasons (whether 6 seasons for R1 feels right), Chromebooks, real touch, the site viewer, students.


### Batch 4b (2026-12-08): the R1–R2 regional tasks

**Files.** `tasks.js` (content and rules, no DOM: the 18 tags, the sort pool, the cameras and clips, the food-web board's nodes and right links) and `tasksui.js` (the tag card, the sort round, the clip viewer, the board, and their part of the job board and the station). Hooks: `world.js` (task jobs have their own request and blocked rule and don't take a field-request place), `engine.js` (`T.sync` on a new game, on load and at promotion; Space at a flag opens the tag card; a camera step calls `afterStep`; the tracked job wins Space, and a survey flag gives way to another job's spot), `draw.js` (small orange survey flags, set cameras on posts), `ui.js` (a "Regional tasks" part of the board, a 🕸️ Food web station tab once the cameras are checked). Tests: `scripts/ranger/test_tasks.cjs` (Node) and `test_tasks_page.cjs` (headless Chrome; `--shots` saves `shots/tasks-*.png`).

**R1 · Wetland survey (§1, 7-1-01).** A job on the board from the first launch: 18 survey flags across the wetland (9 biotic, 9 abiotic: willow, mayfly larvae, shelf fungus, mallard, beaver, algae, leopard frog, cattails, bacteria in the mud; a boulder, creek water, gravel, wind, oxygen in the water, sunlight, soil, air temperature, rain). Space at a flag opens a card with a picture, a look line and **Biotic / Abiotic**. The first card shows the worked example (an aspen tree, biotic; snow, abiotic). A wrong tag gets one line of why and the other button; a right tag on the first try is +1. After the 18th, the **sort round**: 20 cards (10 of each) from a pool of 34, 7 seconds each (sorting, so a timer is allowed: games rule 12), by ← → or the buttons. A miss or a timeout shows its why for 2 s. **15 right passes** (+10 and the **water kit**); otherwise Play again with new cards. In Node, random guessing passes under 3% of rounds and doing nothing never passes.
- **Dead things are left out** of the tags and the sort (a fallen log, dead leaves). The notes say biotic = living and don't say how to class something that was once alive, so the game doesn't ask. The shelf fungus is the living thing on the old log. *Teacher to decide* whether to add "once living" items.

**R2 · Camera traps and the food-web board (§2, 7-1-02).** At promotion to R2 a job asks for 4 cameras: the beaver pond (11.15) and the marsh (11.95) in the wetland, the field edge (13.45) and a hay field (15.65) in the parkland (v1 had foothills and boreal cameras, which aren't held yet). Once all 4 are set they film through the next night (Camp skips there); checking each one shows 2 clips, each one feeding link with the time of day: willow → beaver, cattail → mallard, leopard frog → heron, insects → leopard frog, fescue → ground squirrel, grasshopper → magpie, ground squirrel → badger, ground squirrel → Swainson's hawk. Then Ranger Okafor radios, and the **food-web board** opens (also on the board and in the station's Food web tab).
- **The board:** 17 nodes (16 journal species plus "Insects"), producers at the bottom as in the notes, the wetland on the left and the parkland on the right, the fungi at the side. Pick the food, then the eater (or drag from the food to the eater). The worked example is drawn first (fescue → grasshopper, green dashed). A backwards arrow gets *"Arrows show where the energy goes: from the food to the eater."*; a plant as the eater gets *"Plants don't eat other living things…"*; anything else gets the eater's diet (*"Doesn't fit. The heron eats: fish, frogs."*). Arrows into the fungi (anything → fungi is right: dead things feed the decomposers) are brown and dashed. 33 feeding links count as right, from the species' diets and the model's food web, generous where a diet line allows it (games rule 5). Wrong arrows are kept for the report.
- **Done** = the 8 camera links plus 4 of the student's own (the example doesn't count): +10 and the **trail camera** (the design's "R2 promotion step"). The Web Master badge (batch 7) can count from the same link log.
- The layout was placed by hand: no camera link, the example or a common link passes behind a third node (`test_tasks.cjs` checks it). A few rare right links (fescue → mallard, mallard → coyote, insects → Swainson's hawk) still pass behind a node; nodes are clamped inside the board on small screens.

**Points (add to §16):** survey tag right first try +1 (18 max); sort round passed +10; food-web board done +10.

**Checks (2026-12-08).** `test_tasks.cjs` 65 pass (content: 9/9 tags in the wetland, clear of every dock, stop, the garden and the station; the example not among the 18; tagging and old saves; the sort round's balance, a random player under 3%, an idle one never, a careful one always; the cameras in their regions, waiting for the night, set at night ready by dawn; the board's links, messages, finishing once, and the layout). `test_tasks_page.cjs` 87 pass (the board's Regional tasks and badge, Make goal and Go to a flag, the flag pop-up, the example card, wrong then right, +1 only first try, Next flag, the last flag to the sort round, Later on the board, a failed round by keys then a passed one, the water kit, the clock still in every panel, a card timing out; a tracked field request beating a flag on the same spot; 4 cameras set by walking and Space, blocked until morning, Camp through the night, 2 clips per camera, the radio to the board, a backwards arrow, a plant eater, a drag, all links by clicks, the trail camera, the station tab; every panel fits and the 17 nodes stay inside the board, apart and 44 px tall at 1366, 1000 and 600). World, model, food, food page and batch 4 page tests still pass. **Not tested:** students doing the sort round on Chromebooks (is 7 s a card enough for slow readers?), real touch drag on the board, a person finding all 18 flags in a real season.

### Batch 5a (2026-12-08): the R3 and R4 models, and the wetland's beaver pond

**Files.** `model.js` (R[3], R[4], the pond and the drought), `regions.js` (R3–R4 hints, consultant reports and questions; request pools to 8 for each), `stateart.js` (two new items: the pond road and the leveller), `world.js` (habits for the prairie and boreal species; `wireHeight`, `levellerDepth` and `roadFlood` read for the state art; requests with `opens` wait for a region), `draw.js` (the road and leveller drawings), `engine.js` (the `pondRises` flag; the drought's line on the season card, in the news and as a toast). Tests: `test_model.cjs` (now 75 checks) and the new `test_b5_page.cjs` (38).

**R3 Prairie (design §7).** Cattle graze 1.1% of the fescue per head per section each season, so the grass sets how many they can feed. Grass height is in cm (tall ≥ 46, knee high 15–45, short < 15). Burrowing owls need short grass and ground squirrel burrows, pronghorn need some short grass and the bottom wire high enough to crawl under (access = (wire − 8) ÷ 36), sharp-tailed grouse need some cover, and sage spreads where cattle graze the grass down. The town side: ranch income falls under 15 head, calves slip under a wire above 48 cm, thin cattle on bare ground cost the ranch. **Solved:** grass 15–50 cm, pronghorn ≥ 45, burrowing owls ≥ 30.

**R4 Boreal (design §7).** New lines are cut every year for wells and roads, so the restoration rate sets where the lines settle (88 × (1 − 0.88 × min(1, km ÷ 12))); old forest cover = 28 + 64 × min(1, set-aside ÷ 80). Lichen grows with the old forest, caribou eat lichen, and wolves hunting along the lines take caribou × (1 + 2 × lines/100). Moose like the young forest on cuts and lines, so open lines feed more moose and more wolves. Restoring past 12 km or setting aside past 80% costs support. **Solved:** caribou ≥ 40, lines ≤ 35, and in the wetland the road dry (flooding ≤ 15) and the pond ≥ 45 (the leveller is part of the R4 problem).

**The beaver pond (design §6.5, §7).** Before the boreal is held, the pond sits at 38 + 0.6 × beavers. Once it is held, the beavers raise the dam: 38 + 0.5 × beavers + 28 − 0.5 × the pipe depth (cm). Above 90 the pond floods the road (×6), which costs support (0.6 a point) and gets beavers trapped by the county (30% of them a season at full flooding): removing the keystone species. **The drought** is the first summer at least one season after the boreal is earned, for the summer and the fall: −30 on the pond, cut to −10 when the pond is full (its stored water). It is forecast on the season card the season before. The water at its end is kept for the Beaver Whisperer badge.
- *Not in the design:* the county trapping the beavers when the road floods. It is what happens to real flooding beaver ponds, and it shows what losing a keystone species does.
- *State art:* the road (dry, puddles, "Road closed" with water across it) and the leveller (a caged pipe drawn at the dial's depth, high, partway, deep). The cut-line art now reads "replanted" under 30 (was 15), so 10 km a year looks healing.

**Tuning (200 seeds, `test_model.cjs --report`).** Every dial's sweet spot beats both ends at 4 seasons in every seed (stocking 14–20, wire 40–48, lines 8–12, set-aside 60–80, leveller 30–50, judged on the wetland's health), and every misconception setting lowers health at 4 and 8 seasons in all 400 runs: 40 head ("more grass eaten, more cattle fed"), wire at 0 ("pronghorn jump fences"), no line restoration, no set-aside, the pipe at 100 cm ("drain the pond"). Curves after 12 seasons: stocking 0 → 77, 12–16 → 86, 40 → 37; wire 0 → 81, 42–48 → 85, 60 → 80; lines 0 → 74, 12 → 87, 20 → 83; set-aside 0 → 66, 80 → 86, 100 → 82; leveller 0 → 84, 30–40 → 88, 100 → 73. The science checks: overgrazing drops pronghorn and grouse; no cattle grows tall grass with fewer owls; a low wire cuts off the pronghorn; open lines lower the caribou and feed more moose; no set-aside drops lichen and caribou; a high pipe floods the road and loses beavers; a deep pipe dries the marsh in the drought (water < 40 at its end, ≥ 50 at the sweet spot).
- **Bots:** expert R3 4 seasons, R4 4 (the journal is already half done from shared species, so the survey doesn't hold them back); experimenter R3 17, R4 5 (the middle of each R4 dial is close to its sweet spot); random finishes R3 in 1 of 200 seeds (the same seed that finished R2). Expert R1–R4 at the real clock ≈ 100 min against the design's 160: real students log slower and read clues.
- **Teacher to decide:** the survey for promotion counts any logged species of the region, so R3 (6 of 11 shared with the parkland) is usually met on arrival. A per-region survey would need the journal to record where each was logged. And the animals' habits added for design §20: pronghorn dawn to dusk; sharp-tailed grouse dawn and day; burrowing owls dusk and night, away fall and winter; ferruginous hawks by day, away fall and winter; caribou dawn to dusk; hares dawn, dusk and night; lynx dusk and night; wolves dawn, dusk and night; red squirrels dawn and day.

**Checks (2026-12-08).** `test_model.cjs` 75, `test_b5_page.cjs` 38 (prairie dials and meters, the overgrazed and the kept-up grass and wire in the art, the hint, owls at dusk and away in winter, pronghorn by day, promotion to the boreal with the floatplane and the question right first try +10; the leveller and boreal dials and meters, the flooded road and the high pipe in the art, support falling, the drought forecast, felt and ended, the dry road and the pipe partway down after the plan, replanted lines and old forest, lynx at night, promotion to the foothills with the drought question, request pools), `test_world.cjs` 9,665 (17 state-art items), `test_page.cjs` 260 twice (the mouse-leave check now moves to an empty spot, which fixes the hover failure left from the faster travel), `test_b4_page` 52, food 71 + 76, tasks 65 + 87. Screenshots looked at: the flooded pond road with the pipe and cage, the overgrazed prairie, the dials with the leveller.

### Batch 5b (2026-12-08): the R3–R4 regional tasks

**Files.** `tasks.js` (plots, pyramid, survey: content and rules), `tasksui.js` (the pyramid board, the survey plot card, a typed-number row shared by both, their board items), `engine.js` (Space at a survey plot opens its card), `ranger.css`. Tests: `test_tasks.cjs` (now 102) and `test_b5_page.cjs` (now 74).

**R3 · Prairie pyramid (§3, 7-1-02).** Held R3 puts *Clip and weigh 3 grass plots* on the board (16.62, 17.78, 19.12; a 1.2 s step each, with the grams). Then Ranger Tamsin radios that the lease grows about 10 000 units of energy in grass, and the **pyramid board** opens (also on the job board). A worked example comes first on a different chain and number (creek willow 2 000 → beavers 200). The student types the energy for **ground squirrels** (1 000) and the **coyotes** that eat them (100), one food chain (was cattle and coyotes, two chains drawn as one; changed 2026-12-09), top level first, with no timer and two tries a box. A first wrong try gets a hint ("10 000 × 0.1"; "then 10% of that"), and a second shows the answer with its working. Spaces and commas in typed numbers are fine, and a non-number costs no try. Then one follow-up: *where did most of the 10 000 go?* (✓ used for living and lost as heat; ✗ stored in the ground squirrels; ✗ recycled by decomposers → "decomposers recycle matter, not energy"). The bars are drawn not to scale, and a note says so.

**R4 · Biodiversity survey (§4, 7-1-03).** Held R4 puts *Biodiversity survey: 2 plots* on the board: the **beaver pond plot** (11.12, wetland: 9 kinds, 16 living things, all journal species) and a **drained roadside ditch** (8.62, boreal, by the cut-line road: smooth brome ×10, Canada thistle ×5, grasshoppers ×6, so 3 kinds and 21 living things). Space opens the plot: every living thing in a seeded jumble, then *How many kinds?* and *How many living things in all?* (two tries each; the hint is "count each different kind once"). A worked example comes first (2 aspens, 1 moose: 2 kinds, 3 living things), before the first plot only. With both plots counted, the comparison: *Which plot has more biodiversity?* (✓ the pond, more kinds; ✗ the ditch, more living things → "biodiversity counts the kinds, not how many of each"; ✗ the same).

**Points (add to §16):** each pyramid value right first try +5, the follow-up first try +5, the pyramid done +10 (Perfect Pyramid = both values first try, kept as `tasks.pyr.perfect`); each survey count first try +2, the comparison first try +5, the survey done +10. All answers and tries are kept for the report (batch 7).

**Checks (2026-12-08).** `test_tasks.cjs` 102 (plots in their regions and clear of stops; the pyramid opens after 3 plots; typed numbers; first-try and second-try rows; two wrong closes with the answer; the follow-up's matter-not-energy line; finishes once; a perfect run; the survey's counts, the ditch with more living things but fewer kinds, hints, the comparison's line, older saves). `test_b5_page.cjs` 74 (Clip by Space at each plot, Tamsin's radio, the board with the example first, the clock stopped, an answer by Enter, the hint, the follow-up, Pin it up +10; the survey by Space, the example only before the first plot, 16 and 21 tiles, hints, the comparison, Send +10; both panels fit at 1366, 1000 and 600 with 44 px controls; no console errors). `test_page.cjs` 260 three times in a row: the hover check now snaps the camera first (it was still easing after the walk, so the hit boxes moved under the pointer). Tasks page 87, b4 page 52 still pass. Screenshots looked at: the pyramid board, the pond plot.

### Batch 5c (2026-12-09): gear, rare finds, the museum and the album

**Files.** New `collect.js` (rules and content, no DOM) and `collectui.js` (the find card, the photo row, the Museum and Album tabs, the journal's field notes). Also `draw.js` (finds on the ground with a glint, the horse with the ranger seated, the floatplane on plane trips), `engine.js` (rare-find visits, gear toasts and counts, H for the horse, promotion gear), `world.js` (`riding`, `footSpeed`; plane docks become stops once the floatplane is owned), `regions.js` (`plane: true` on the Headwaters and Long Lake docks), `ui.js` (clicking a find, the photo row on the species card, two station tabs, the action prompt raised over a rider), `ranger.css`. Tests: new `test_collect.cjs` (56) and `test_b5_page.cjs` (now 107; `--collect` runs only the new part).

**Gear (§13).** The horse comes with R3 and is ridden on land by default (1.5 → 3 screens a second; travel times say "by horse"); **H** gets off and on. The floatplane comes with R4: the two lake docks join the truck stops (✈️ in the truck panel) and the trip is drawn as a flight. The promotion out of R3 gives the drone, out of R4 the spotting scope, out of R5 the sound recorder. Counts give the rest, each with a toast naming what it opens: **dip net** after 3 wetland field requests, **soil probe** after 3 field notes, **night camera** after 5 rare finds.

**Museum (30 specimens).** Each lies at one place in its seasons, drawn small on the ground with a glint; hover gives its look, click opens a card with **Collect** (+5). The station's Museum tab has a shelf per region; an empty place gives a clue (region and season). Nothing comes from a species at risk; hair, feathers and antlers are picked up where they fell. Positions are inside their regions, clear of every dock, stop and the garden, and at least 0.1 screens from each other.

**Field notes (4 decomposers).** Millipede (boreal, spring to fall), carrion beetle (prairie, summer), springtail (boreal, on winter snow), slime mould (boreal, summer). Click, **Add a field note** (+5). They show in the journal once the prairie or boreal is held; 3 earn the soil probe.

**Rare finds (16).** Each has a place, seasons, times of day, often gear, and sometimes a model condition (burrowing owls ≥ 25 for the owl at its burrow, a bottom wire ≥ 40 cm for the pronghorn crawling under the fence, hares ≥ 50 for the lynx kittens, fireweed on the burn, a spring flood ≥ 60 for cottonwood seedlings). A species the model says is gone can't be found. Within 0.3 screens at the right time, each time of day rolls once: 40%, then 60%, then certain on the third visit (v1's chance rule). It then shows until that time of day ends, with a toast ("Something unusual near the spruce edge"); **Photograph it** logs it (+10) at three stars in the album. The album's "?" for a rare find gives its where and when once the region is held.

**Album.** Any journal species from a held region, from its species card: **Take a photo**. One star for being in frame, one for its behaviour now (`BEHAVIOUR`: e.g. caribou digging for lichen on a winter day, burrowing owls bobbing at a summer dusk), one for good habitat (the model's habitat for it ≥ 0.6; for plants, abundance ÷ 80). The card says which stars it got and why. The album keeps the best; a better photo earns the extra stars as points.

**Changes from the design.** Photo requests on the board were not built (the design says "photo requests on the board ask for a behaviour"); the album and behaviour stars are in. The drone and the sound recorder are given but open nothing yet: herd counts and calls come with R5–R6 (batch 6). Finds are picked up by click or tap only, not Space, so they never compete with a job spot or a dock.

**Checks (2026-12-09).** `test_collect.cjs` 56 (content counts and ids; every find in its region, clear of stops, 0.1 apart; nothing from a species at risk; season, time, gear and model gates; the 40% first visit over 2 000 seeds, once per time of day, certain on the third; photo stars, the best kept, no points for a repeat; gear by counts once; older saves). `test_b5_page.cjs` 107 (a specimen by hover and click, the clock stopped, Collect +5 and gone from the ground; a field note earning the soil probe with its toast; a rare find drawn, clicked and photographed +10; a winter caribou photo with the behaviour star; the museum's count and a clue; the album's counts; the journal's field notes; H off and on with the speeds; the plane dock in the truck panel; museum, album and find card fit at 1366, 1000 and 600; no console errors). `test_world` 9,565 (fewer travel legs now that the random plans ride), `test_model` 75, `test_tasks` 102, `test_page` 260, b4 page 52, tasks page 87, food 71 + 76. Screenshots looked at: a find on the wetland boardwalk from horseback, the rare lynx card, the photo stars, the museum and album at 1366 and 600.

### Batch 6a (2026-12-09): the R5 and R6 models, the lightning fire, loosestrife and the helicopter

**Files.** `model.js` (R[5], R[6], the wetland's loosestrife, the fire schedule, an `events` step for meters that are set outright, `releaseBeetles`), `regions.js` (R5–R6 hints, consultant reports and questions; request pools to 8 each; the fire-base helipad at 5.82; `heli: true` on the helipads and the station), `world.js` (state art reads the region it stands in; the visitor dial for the trail art; habits for grizzly, bighorn, pika, nutcracker and golden eagle; requests with `needs` and `once`; `airKind` for flown stops), `engine.js` (the fire's lines on the season card, Kai's loosestrife call, the beetle release, Fly at a helipad), `draw.js` (the helicopter), `ui.js` (🚁 stops). Tests: `test_model.cjs` (now 118) and the new `test_b6_page.cjs` (41).

**R5 Foothills (design §7).** *Wolves:* calves lost = 85 × wolves ÷ 50 × (1 − 0.95 × guard ÷ 55), so guard dogs at 55+ keep the calves safe with the pack still there. Wolf removal takes 0.9 × its share of the pack each season. Fear = (wolves − 10) ÷ 35, set at once each season (elk change where they feed as soon as the wolves change); elk browse the creek willow × (1 − 0.68 × fear), and with no fear they crowd the creek banks (muddier water, more damage). Willow shades the creek: creek temperature = 18 + 48 × (1 − willow) °-units, so the cascade runs willow → temperature → mayflies and bull trout. *Fire:* the lightning fire is the first summer at least one season after the foothills are held, forecast the season before. Burn area = 5 + 0.95 × the share left to burn; it clears 92% of the fuel it covers; above 80% it reaches the town edge (support −0.55 a point, fading by 15% a season). Fuel builds 2.5 a season; prescribed burns each spring take 1.8 per ha up to 16 ha, and past about 20 ha the deer lose their cover for a season. After the lightning fire, any summer with fuel ≥ 85 brings a big fire to the town edge (what years of putting every fire out lead to). Succession: stage 1 for 2 seasons, fireweed (2) to season 6, young aspen (3) to season 12, then mosaic (4); fireweed, berries and aspen follow the stage, and the old spruce keeps its patches unless more than 75% burns. **Solved:** calves lost ≤ 15, wolves ≥ 30, foothills willow ≥ 48, burn area ≥ 40%, town edge ≤ 10, fuel ≤ 55, and wetland loosestrife ≤ 20%.
- *Not in the design:* the elk "crowding the creek" also muddies it. The design names the willow only; without the banks, the cascade took 4+ seasons to show in Region Health, too slow for anyone to read.

**Loosestrife (design §7 R5 wetland dial).** Once the foothills are held it arrives on boats: 8 × (1 − wash)^1.5 points a season, spreading at 0.22 × (1 − 0.7 × wash) of itself in open marsh, held back by thick cattails (0.2 × cattail) and by leaf beetles once released. Past 90% wash the launch lines cost support. The **leaf-beetle release** is a one-time field job (two spots on the marsh) that opens once loosestrife passes 10% (`needs`, `once`, `effect: 'beetles'` on the request). A marsh that has gone fully purple doesn't come back with the wash alone, only with the beetles.

**R6 Rockies (design §7).** Resistant stand: +9 a season × min(1, seedlings ÷ 800); rust heads to 72 × (1 − 0.72 × resistant share); past 1 200 a year the extra seedlings only cost support (not enough cached sites). Whitebark K = (22 + 72 × (1 − rust)) × (0.5 + 0.5 × nutcrackers ÷ 50), and nutcracker habitat follows the healthy pines: **mutualism** both ways. Visitors: meadow trampled = (v − 300) ÷ 6.5, grizzlies and bighorns kept off by (v − 260) ÷ 6; under 275 a day the town loses tourism. **Solved:** rust ≤ 50, nutcrackers ≥ 35, trampled ≤ 25, grizzlies ≥ 30. Promotion out of R6 waits for Coulee Bend (batch 7).

**Tuning (200 seeds, `test_model.cjs --report`).** Every new dial's sweet spot beats both ends at 4 seasons in every seed (guard 50–70, removal 0–10, burn share 60–80, prescribed 10–20, boat wash 70–90 judged on the wetland, visitors 250–400, seedlings 600–1200), and every misconception setting lowers health at 4 and 8 seasons in all 400 runs: remove the whole pack, put every fire out, never burn on purpose, no boat wash ("it will sort itself out"), no visitor limit, no seedlings ("the pines will come back"). Curves after 12 seasons: removal 0 → 87, 100 → 71; guard 0 → 80, 65 → 87, 100 → 81; burn share 0 → 84, 75 → 87, 100 → 81; visitors 0 → 84, 250 → 89, 1000 → 60; seedlings 0 → 73, 1000 → 88, 2000 → 87. Science checks: full removal drops the wolves, the willow (52 → 36) and the trout (82 → 51); guard dogs save the calves with the wolves kept; the fire comes the first summer after and is forecast; succession runs 1 → 2 → 3 → 4; putting every fire out builds to a big fire; letting it all burn reaches town; no wash spreads loosestrife past 50% in 3 years, 80% holds it under 20%, beetles cut a stand back; no seedlings leaves the rust and loses pines and nutcrackers; with the nutcrackers gone, fewer new pines; 1 000 hikers a day trample the meadow and push the grizzlies off.
- **Bots:** expert R5 4 seasons, R6 7 (the pines take time); the expert story through R6 is 31 seasons (design: about 45 for all 7). The **experimenter** now waits a season after putting a dial back, so the undo isn't credited to its next try (without this, 92 of 200 seeds never finished R5: putting the guard dogs back made 90% wolf removal look good). It also judges the boat wash and the leveller by the wetland's health. With those changes it finishes every seed: R5 in about 42 seasons and R6 in 34, with R2 now 33 (was 15). That is far slower than the design's 60–70 for the whole story, because the bot tries one dial every 3–4 seasons and R5 has five; a student also gets hints, the consultant and (batch 6c) alerts. The random bot keeps its 60-season story; the others get 200 so the R5–R6 times can be measured. Bots do the beetle job once loosestrife passes 30%, as the alert will ask.

**Helicopter.** Comes with the foothills (with a toast). Helipads at the station, the fire base (5.82) and the Rockies (2.05) join the travel stops (🚁 in the panel; Space at a helipad: Fly), and the trip is drawn as a flight.

**Teacher to confirm (design §20):** grizzlies denned from late fall to spring; pikas under the snow all winter on stored hay; golden eagles hunting by day; nutcrackers at dawn and day.

**Checks (2026-12-09).** `test_model.cjs` 118, `test_b6_page.cjs` 41 (the foothills dials with their meters and the panel fitting at 1366, 1000 and 600; the hint; the helicopter given, the fire base listed with 🚁, flown and landed, Fly at a helipad; the fire forecast and burn; the burn black, then fireweed; the foothills willow reading its own region; no wash turning the marsh purple, the beetle job opening, released by walking and Space, one time only, and the loosestrife falling; grizzlies and pikas away in winter; promotion to the Rockies with the fireweed question; the Rockies dials, the crowded trail and rusty pines, then the quiet trail, healed pines and the problem solved; no promotion out of R6 yet; the Rockies helipad; no console errors). `test_world` 9,652, `test_page` 260, b4 page 52, b5 page 107, tasks 102 + 87, collect 56, food 71 + 76. Screenshots looked at: the helicopter over the wetland, the burn with fireweed and young aspen, the Rockies at the start, the dials.

### Batch 6b (2026-12-09): the change photos, the Elder, natural or human-caused, the services match and the stewardship plan

**Files.** `tasks.js` (content and rules: `CHANGE_SITES`, `ELDER`, `CHANGES`, `SERVICES`, `EVIDENCE_KEYS`, `PLAN`; `photoSite`, `elderHeard`, `changePick`, `servicePick`, `evidenceCards`, `planEvidence`, `planChoice`, their status and finish), `tasksui.js` (the Elder panel, the sort board, the services match, the plan, their board items), `engine.js` (Talk at the Elder, `verbAt`/`iconAt` on a job's spots, `T.sync` at each season tick), `draw.js` (the Elder on a log at the burn), `ui.js` (click the Elder to talk), `ranger.css`. Tests: `test_tasks.cjs` (now 145), `test_b6_page.cjs` (now 71).

**R5: changes in the valley.** The season tick after the lightning fire puts Ranger Haldane's job on the board: talk with the Elder (3.3, at the edge of the burn) and photograph four changes: the burn (3.6), the wolf snares at Box K (4.15), an old cut line in the boreal (8.3) and the boat-wash bin at the marsh (11.8). Any order. When all five are done, Haldane's radio opens **Natural or human-caused?**: a worked example of each (a beaver dam floods a meadow; a highway cuts a forest), then 10 changes from the student's own valley, 5 of each, two buttons, no timer. A wrong pick shows the why and the card stays open; +1 for each first-try right. Then a ranger log: one natural change, one human-caused, and which was harder to recover from (15 characters at least), +10.

**The Elder (design §19).** Sits on a log at the edge of the burn from the fire on, while the foothills are held; click or Space to talk at any time. Four general, publicly shared lines (fire has always been part of this country; old burns made meadows; people burned in early spring to keep the land open; watch what grows back), beside Ranger Haldane's burn plots from the model: fuel before the fire → now, fireweed before → now, and the share burned. Haldane: "My plots say the same thing…". Knowledge beside the data, not a legend.
- *Differs from the design:* §9 puts the Elder at the station; §19 at the burn. Built at the burn, where the talk is about what the student is looking at.
- **Teacher to confirm with the school's Indigenous education lead (design §20):** the Elder has no name or nation yet ("the Elder"). The four lines are general on purpose; check them before students see the game.

**R6: ecosystem services.** On the board once the Rockies are held: 11 services from all six regions (the marsh filters the water, the beaver pond stores it, hawks and badgers keep the ground squirrels down, the whitebark pines slow the snowmelt, native grass feeds cattle, spruce goes to the mill, fireweed honey, hikers and the views, the Elder teaching about fire, fungi recycling nutrients, roots building prairie soil). Match each to the notes' four types: provisioning, regulating, cultural, supporting. Worked example first (trout for supper: provisioning). Two tries each, then the answer and the why; +1 first try, +5 when done.

**R6: the Ghost Pine Stewardship Plan.** Opens 4 seasons after the Rockies are held and the services match is done. (1) Pick a service, then the trend card that backs it from the student's own seasons (first season held → now, e.g. "Whitebark pine · Rockies · 41 → 38"); a card that isn't about that service says why. (2) A biodiversity principle: many kinds (right), more of the animals people like, or "nature always recovers". (3) Fire: let backcountry fires burn when the town is safe and burn in the right season (right), put every fire out, or "burning was only long ago". (4) One sentence for the Pine Bend council (20 characters at least). Send: +10. The plan text is kept for the report (batch 7).

**Checks (2026-12-09).** `test_tasks.cjs` 145 (sites west to east and clear of stops; 10 cards, 5 each, examples not among them; no job or Elder before the fire, then both; Talk and Photograph; the board opens only with all four photos and the Elder; a wrong pick keeps the first try lost; the log only after all ten, 15 characters, once; 11 services, every type used, every key an evidence card; two wrong picks close a service with the answer; the plan waits 4 seasons; trend cards from the model history; fescue isn't evidence for snowmelt, whitebark is; the principle and fire choices; the sentence; older saves). `test_b6_page.cjs` 71 (the change job after the fire by the season tick; the Elder drawn and Talk with 💬; the Elder's lines and the burn data; the panel fitting at 1366 and 600; four photos by walking and Space; the radio opening the sort board; +10 for ten first-try sorts; the log; the services on the board, a second try, done; the plan waiting on the board, a wrong card, the whitebark card, the choices, sent). Everything else still passes: model 118, world 9,652, page 260, b4 page 52, b5 page 107, tasks page 87, collect 56, food 71 + 76. Screenshots looked at: the Elder beside the ranger at the burn, the Elder panel, the sort board, the plan.

### Batch 6c (2026-12-09): "What would help?" alerts, the drone and the sound recorder

**Files.** New `alerts.js` (rules, no DOM) and `alertsui.js` (panels); `engine.js` (the check after each season tick; keys C and R; `RANGER.alert(id)`), `tasksui.js` (the board's Alerts lines), `ui.js` (Fly it / Record in the gear tab), the page's script list. Tests: new `test_alerts.cjs` (55), `test_b6_page.cjs` (now 89).

**Alerts (design §10).** 12 kinds, each with a right answer naming one dial and two wrong ones with a line of why: caribou below 20 (cut-line restoration), creek willow below 40 and foothills bull trout below 20 (stop wolf removal), wetland bull trout and leopard frogs below 20 (campground setback), pond water below 30 (raise the leveller), loosestrife above 30 (boat wash, and the beetle job), old forest cover below 40 (set-aside), hawks and badgers (Swainson's hawks below 20: lower the bait), pronghorn below 20 (raise the bottom wire), grizzlies below 30 and whitebark below 38 in the Rockies (visitor limit, seedlings). An alert fires after a season tick when a value is past its line, the dial isn't already where the answer points, and it is a species at risk, or it got worse this season, or the region's health fell 10+. The worst one wins. At most one a tick, never two seasons in a row, none on a promotion's tick, and a kind becomes a one-line toast after 2 first-try answers or 4 showings. A first-try right answer is +5. The right answer says which dial to move and to about what ("it's 100 now"); **the alert never moves a dial**: the student does that at the station (the gear tab's rule, "it never sets a dial for you"). "Not now" closes it with nothing changed. The board keeps an "Alert:" line while the value is still past its line.
- **Test (design §10):** for each kind, 60 random states with its dial on the wrong side; wherever the alert fires, setting the dial as the answer says leaves the region healthier after 2 seasons than leaving everything as it is (wrong answers change nothing), and the watched value is no worse. Every kind passes in every state (worst gains: loosestrife +0.1, pronghorn +0.3, whitebark +0.7; most +2 to +8).
- *Differs from the design:* the thresholds fit the model's ranges: willow 40 (the model's floor is about 33), grizzlies 30 (the R6 solved line; 1 000 hikers a day hold them near 25), whitebark 38 (it settles near 35). The v1 "nutrients below 30" row became **old forest cover below 40**, because the boreal's soil nutrients only move between about 64 and 71. Wetland bull trout and leopard frogs are added rows. The cottonwood row (R7) comes with Coulee Bend (batch 7). Caribou and foothills trout rarely fall below 20 inside 40 random seasons (4 of 60 states each), so those alerts are rare.

**Drone (C, or "Fly it" in the gear tab).** Counts the herds of the region you stand in (elk, mule deer, pronghorn, caribou, bighorn, moose, the wolf pack) from the model, with last season's count and ▲▼; +2 the first count of a region each season. Not at night, not in the peek.

**Sound recorder (R, or "Record" in the gear tab).** Five minutes of sound where you stand: who is calling now (14 callers, each with its call, e.g. leopard frogs "a long rattling snore from the shallows", pikas "a sharp eeep"), as many, several or a few from the model, following each animal's habits (elk bugle in fall, sharp-tailed grouse dance in spring). Callers that should be calling now but are under 8 are listed as **Quiet**: a clue. +2 the first recording of a region, season and time of day.

**Checks (2026-12-09).** `test_alerts.cjs` 55 (content; the right-beats-wrong test above; a wrong choice's line; right on a second try with no points; one answer only; no alert the next season; retire after 2 first-try or 4 showings; no alert when the dial is already set; Not now; only held regions). `test_b6_page.cjs` 89 (with the bait at 100 the season tick brings the hawks alert; it fits at 1366 and 600; a wrong line; the right answer naming the bait dial; no points on a second try; the dial unmoved; none the next season; the board's Alerts line; +5 first try; Not now; C counts pronghorn on the prairie, not at night; R hears leopard frogs on a spring dawn; the gear tab's buttons). All others still pass: model 118, world 9,652, tasks 145, collect 56, food 71 + 76, page 260, b4 52, b5 107, tasks page 87. Screenshots looked at: the alert, the drone count, the recorder.

### Batch 7a (2026-12-09): Coulee Bend, its model, and the drive between the valleys

**Files.** `model.js` (R[7], the flood year), `regions.js` (R7 hints, consultant report, question; the Coulee Bend ranger office at 12.35 and the county hall at 12.75; request pool to 8; Sam's `toCoulee` line), `stateart.js` (the cottonwoods get a "sprouting" state; new: the riverside road at 7.0 and the culvert at 5.35; the grass item also stands on the flats at 11.9 and 15.0), `world.js` (promotion R6 → R7; rattlesnake and lizard habits; the crossings dial read for the culvert art), `alerts.js` (2 rows), `engine.js` (the goal points at the office of the newest region's valley; the drive between the valleys; the flood year's lines), `ui.js` (➜ Go and the truck panel cross valleys; the office's title), `draw.js` (culvert and river road; the office and hall signs). Tests: `test_model.cjs` (now 137), `test_alerts.cjs` (61), the new `test_b7_page.cjs` (30).

**R7 Coulee Bend (design §7).** Each spring the release lays down fresh sand bars: (release − 30) × 1.4, capped at 70, × 1.25 in a flood year. Seedlings take on the sand in spring and summer (0.4 × sand), cattle trample them past about 12 head per section, and 12% a season grow into young trees; the old stand loses 1 a season and is only renewed by the young. A release above 90% (85% in a flood year) floods the riverside road (town support −0.9 a point, fading over the summer), and above about 86% it also scours the seedlings off the bars. Grass on the flats = 0.85 × grass − 0.9 × head + 2 cm (badlands grass is thinner than the fescue prairie). The short-horned lizard needs open ground (grass 14–40 cm best) but loses its slopes to trampling past 14 head; rattlesnakes lose up to 75% of their habitat to road kill, which the culverts cut (full at 5). The town: ranch income under 8 head, the flooded road, culverts past 6. **Solved:** young cottonwoods ≥ 30, rattlesnakes ≥ 40, lizards ≥ 30, the road flooding ≤ 10. Biodiversity counts the cottonwood twice as well as the lizard (the riverside forest is the problem).
- **The flood year** (design §6.5, seeded): a big snowpack spring 1–2 years after Coulee Bend is held, then every third year. Forecast the winter before ("Big snowpack in the mountains this year…"), and the spring card says what the release did.
- *Differs from the design:* the scouring above ~86% is not in the design; it is what a flood far bigger than the valley floor does, and it gives the top of the dial a cost in the trees as well as the road.

**Tuning (200 seeds).** Every R7 dial's sweet spot beats both ends at 4 seasons in every seed (flood 60–85, grazing 8–14, crossings 4–6), and every misconception setting lowers health at 4 and 8 seasons in all 400 runs: hold the whole flood back ("floods only destroy"), 40 head ("more grass eaten, more cattle fed"), no crossings ("a few snakes don't matter"). Curves after 12 seasons (50 seeds): flood 0 → 83, 72 → 91, 100 → 86; grazing 0 → 82, 11 → 91, 40 → 49; crossings 0 → 85, 5 → 91, 10 → 89. Science checks: no flood, no young cottonwoods, and the old stand thins; a full flood floods the road and scours the seedlings; heavy grazing tramples seedlings and lizards; no cattle costs the ranch and leaves the grass too tall for the lizard; no crossings, fewer rattlesnakes; flood years every third spring.
- **Bots:** expert R7 8 seasons; the expert story is 40 seasons (design: about 45); experimenter R7 21 seasons, and it solves Coulee Bend in all 200 seeds. R6 now counts to promotion (8 seasons, was 7 to "solved").

**The drive between the valleys.** Ghost Pine's prairie end meets Coulee Bend's dam end. From the station (or the office) the truck panel has "🛻 Coulee Bend · Coulee Bend ranger office · about 3 s"; ➜ Go to anything in the other valley drives to this valley's station first, then over (3 s), then walks on. You arrive at the other valley's station. Promotion out of the Rockies is Sam's `toCoulee` line; the goal then points at the Coulee Bend ranger office, which works like the station (all the dials, the board, the tabs).

**Alerts.** The design's cottonwood row: young cottonwoods below 12 → raise the flood release ("Water the trees" and "Plant spruce" wrong). The release only acts in spring, so this alert only comes after the fall or winter tick, and not while more than 24 head graze the flats; then a new row points to the bigger loss: **short-horned lizards below 20 → lower the grazing on the flats** (added). Both pass the right-beats-nothing test in every state they fire (cottonwood 39 states, worst +0.2; flats 50, worst +14). The sound recorder also hears rattlesnakes and golden eagles.

**Teacher to confirm (design §20):** rattlesnakes denning in winter, short-horned lizards dug in for winter, both out by day; and as for R3, the promotion survey counts any logged species, so Coulee Bend's (sage, golden eagle and bacteria are shared) is met on arrival.

**Checks (2026-12-09).** `test_b7_page.cjs` 30 (promotion out of the Rockies with Sam's Coulee Bend line; the goal and Go across the valleys; arriving at the office, Go inside, its title, the three dials and their meters, fitting at 1366, 1000 and 600; the board's problem and hint; the old cottonwoods and the flattened snake at the start; a full release closing the road; the sweet-spot plan's flood year lines, the problem solved, the young cottonwoods, the culvert built, knee-high grass; rattlesnakes in their den in winter; the drive home from the office's truck panel; the cottonwood alert fitting at 1366 and 600; no console errors). World 9,740, model 137, alerts 61; the batch 2 and 6 page tests had their "Coulee Bend not yet" checks updated.

### Batch 7b (2026-12-09): the council, the endings, Keep playing and New Game+

**Files.** New `council.js` (rules, no DOM: the claims, the deck, the endings, the epilogue, live events, the prestige record, New Game+'s carry and degrade) and `councilui.js` (the council, the ending, the New Game+ confirm, the board items); `engine.js` (Delgado's radio when the council is ready, live events at the season tick, Meet the council at the county hall, `G.newGamePlus`, `G.savePrestige`, the prestige record loaded at boot), `ui.js` (★ on the rank chip; the map's Valley Health covers both valleys), `tasksui.js` (the council first on the board), `ranger.css`, the page's script list. Tests: new `test_council.cjs` (49); `test_b7_page.cjs` (now 54).

**The council (design §14).** The first meeting is called when Coulee Bend's problem is solved and its health has been 75+ for 3 seasons: Delgado radios, the goal strip and the board point at the county hall (12.75 in Coulee Bend), and Space there opens the council. Three claims, each needing one card: (1) "A spring flood release brings back the cottonwoods" (abiotic: the flood-release reading at 55%+ or fresh sand bars that reached 30); (2) "The river flats are coming back to life" (biotic: a count of rattlesnakes, lizards or cottonwoods at 30+, or a 2–3-star photo of one); (3) "The plan is working" (a trend graph that got at least 5 better). The deck is the student's own: 4 readings, a count for each Coulee Bend species they have logged, their Coulee Bend photos, 5 trend graphs from their seasons, and 4 misconception notes ("Nature always recovers", "Floods only destroy", "Water is non-living, so the river can't affect the trees", "More cattle, more of everything"), shuffled so the order doesn't give the type away. A card is used once; Present waits for three. Each claim is judged once (a presentation), and a card that doesn't fit gets one line of why. +5 for each backed claim. Evidence = claims backed + 1 if town support ≥ 60.
- **Endings** follow §14's table on Valley Health over all 7 regions. **Differs from the design:** Lost Valley is under **50**, not 40. With every dial at its worst end for 15 years, the model's Valley Health bottoms out near 45 (the town side keeps Services up), so under 40 could never happen; under 50 is a valley wrecked for years. Fragile is 50–74. *Teacher to decide* whether that is right, or whether the models should be able to fall further.
- **Calling it again:** after any ending but Thriving, the council can be called again every 4 seasons (the board shows the wait); a recalled council doesn't need Coulee Bend solved again, so a student can see what a run-down valley's case looks like. All meetings are kept for the report.
- **"10 years later":** one card per held region, good or weak by whether its health is at its target, with the student's own dial values in the good lines (the setback, the bait, the wire).

**After the story (design §15).** The ending offers **Keep playing** (both valleys stay live) and **⭐ New Game+** (with a confirm). Live events after the story: at most one every 3 seasons, a 30% chance each tick (about one a year): a grasshopper year (prairie fescue −18), a new loosestrife patch (+15), a windstorm in Coulee Bend (old cottonwoods −12), a bark beetle outbreak in the Rockies (whitebark −10); each is a toast and the season's news line. **New Game+:** a new seed; gear, journal, museum, album, signs, field notes, rare finds (and badges, batch 7c) kept; every truck stop found; every region's numbers × 0.82 and its damage +12, with the leopard frogs, burrowing owls and caribou already gone (their restoration jobs open as soon as the habitat is healthy, so they come early); the tutorial skipped; Sam's welcome-back radio; a prestige star (★1, ★2…) on the rank chip. **The prestige record** (`sci7-valley-ranger-v1-prestige`) keeps the endings seen, the stars, the runs and whether a New Game+ run was finished, for the Every Ending and Prestige badges.

**Checks (2026-12-09).** `test_council.cjs` 49 (the table; the council ready only once solved and 75+ for 3 seasons, and only once; the deck's kinds, only logged species counted, shuffled; photos by stars; every wrong kind's why; the best case backs 3 claims, +15, evidence with support, the ending from the table; 7 epilogue cards; a weak case backs nothing, the recall after 4 seasons, both meetings kept; **all five endings reached in play** (Thriving and Balance with the best case, Second Chance and Fragile with Ghost Pine let slide, Lost after 10 years at the worst settings, Valley Health 48); about one live event a year over 20 years, never two within 3 seasons, all four kinds, none before the story ends; New Game+ keeps what §15 says and starts fresh otherwise, the degraded valley, the frog restoration opening early, the prestige record). `test_b7_page.cjs` 54 (Delgado's radio; the goal and the board; Meet the council at the hall; 3 claims, 10+ cards, Present waiting, fitting at 1366, 1000 and 600; picks by clicks moving to the next claim; a used card disabled; Thriving with 3 ✓, 7 epilogue cards, +15; the ending fitting at 1366 and 600; the prestige record; Keep playing; New Game+ from the confirm: the wetland only, ★1, gear and journal kept, frogs gone, ★1 on the HUD; no console errors). All other tests still pass: world 9,740, model 137, alerts 61, tasks 145, collect 56, food 71 + 76, page 267, b4 52, b5 107, b6 89, tasks page 87. Screenshots looked at: the council, the ending.

### Batch 7c (2026-12-09): badges and the teacher report

**Files.** New `badges.js` (32 badges with their counts, progress, the diff for toasts, the nearest badge; no DOM) and `report.js` (the teacher report's data and its printable HTML; no DOM); `engine.js` (`G.checkBadges` after points, at each save and quietly at boot; `G.ride` for All Aboard; `s.restored` for Comeback Ranger; `s.playMs` for time played), `model.js` (each season's history record keeps the dial settings), `ui.js` (the 🏅 Badges tab at the station, "Nearly there" in the news, 🖨️ Teacher report in the menu), `ranger.css`, the page's script list. Tests: new `test_badges.cjs` (54); `test_b7_page.cjs` (now 76).

**Badges (design §16).** All 32 (40 counting each tier of Field Guide, Collector, Shutterbug and Tracker), each counting something already in the save, so none needs speed. A points toast names the badge it moved closest ("+5 · Restoration — that's 2/3 for Comeback Ranger (+1 more)"); a new tier is a big toast with its reward. The station's badge case shows every badge: earned ones with their tier, the rest as "?" with the clue, the count and the reward. "Nearly there" in the news is the badge (or the next rank) closest to done. Earned tiers are kept as a running best, so New Game+ never loses or re-toasts one.
- **Differs from the design:** the region badges count the promotion *out of* a region (Wetland Warden = the parkland gained). Night Shift counts rare finds that only happen at dusk or night (6 of the 16 qualify; 4 needed). All Aboard counts canoe, truck, horse, floatplane and helicopter in one season (walking doesn't count). Comeback Ranger counts restorations finished. The **rewards are listed, not drawn**: the ranger look items (hats, pins, canoe paint) are named in the badge case but nothing on the ranger changes yet.
- **Checked:** every badge reaches done from a full save (the model badges from 60 seasons at the sweet spot: Coexistence, Beaver Whisperer, Fire Keeper's mosaic, Untouchable); a solve with a hint doesn't count for Clean Sweep; a Fragile vote isn't Coulee Keeper.

**The teacher report (design §17).** ☰ menu → 🖨️ Teacher report: a name box (kept in the save) and one page, each section keyed to its outcome: name, time played, seasons, rank (and ★ New Game+); each held region's problem, seasons to solve (from the season it was gained), hints, consultant, Region Health as a line by season (dashed at 70) and every dial's settings as runs ("40 m (seasons 1–4) → 120 m (seasons 5–12)"); the "Why did this happen?" answers (chosen option, first try or not); the typed field notes; the food-web arrows drawn and the wrong ones tried (with the why); the pyramid rows as typed; the natural-or-human change log, the stewardship plan sentence, and every council meeting's claims, cards, evidence, support and ending; journal, rare-find, museum, album and sign counts and the badges; the last 40 ranger-log lines. Print puts the report in its own box and print CSS hides the game, so only the report prints. Typed text is escaped. Saves from before 7c have no dial history or time played for earlier seasons; those show as the current setting and 0 min.

**Checks (2026-12-09).** `test_badges.cjs` 54; `test_b7_page.cjs` 76 (the quiet first look; the points toast naming Comeback Ranger at 2/3; the big badge toast with its reward, once; All Aboard per season; the badge case with 32, one earned, "?" with clue and reward, fitting at 1366 and 600; Nearly there; the report from the menu with its outcomes and badges; the name as text; fitting at 1366 and 600; Print; the print CSS; no console errors). All other tests pass: world 9,740, model 137, alerts 61, council 49, tasks 145, collect 56, food 71 + 76, page 267, b4 52, b5 107, b6 89, tasks page 87. Screenshots looked at: the badge case, the report.

**Batch 7 teacher to confirm:** Lost Valley under 50 (7b); the R7 animal habits (rattlesnakes denning, lizards dug in for winter); the Coulee Bend survey met on arrival (shared species); Night Shift as dusk-or-night finds; whether the ranger-look rewards should be drawn.
