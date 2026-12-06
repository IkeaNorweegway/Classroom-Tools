# Valley Ranger — Design v1
## Science 7 · Interactions and Ecosystems · a side-scrolling game for the whole unit
*Written 2026-12-05. Not built yet. This file is the one place where the game's content is decided: species, model numbers, chapter scripts, questions, endings and badges. The build reads it; if the build has to differ, record it here under "As built".*

> **Gate (games):** Outcomes: 7-1-01, 7-1-02, 7-1-03, 7-1-04, 7-1-05. Model: each species' population each season = its habitat × the food energy from the level below (about 10% passes up) × predation, with abiotic meters for water level, water temperature, soil nutrients and cover. Real-time movement, turn-based seasons. Test hook included (`?debug=1`, `auto=right|second|wrong`, a `solve` on every panel, the model on `window.RANGER`).

**Read with:**
- `_courses/grade-7-science/interactions-ecosystems/_context.md` (outcomes, misconceptions, depth ceiling, Alberta content);
- `notes-packages/grade-7-science/interactions-ecosystems/sci7-interactions-ecosystems-notes-v1.md` (each chapter follows one or two sections);
- `_games-context.md` (rules for games).

**I can** (under the title): *I can describe how living and non-living things in Alberta ecosystems depend on each other, follow energy through a food web, and use evidence to choose how people should care for an ecosystem.*

**File and save:**
- Entry page: `public/materials/sci7-valley-ranger-game-v1.html`.
- Parts: `public/materials/sci7-ranger/` (`engine.js`, `draw.js`, `world.js`, `model.js`, `ui.js`, `chapters.js`, `ranger.css`).
- Save key: `sci7-valley-ranger-v1`.

---

## 1. The pitch

*You're the new ranger in Ghost Pine Valley. The rancher wants the wolves gone, the beavers are flooding the road, and the fire is spreading towards the caribou range. Ride, paddle and fly the length of the valley, set camera traps, fill your species journal, and make the call. Then watch the valley change over the seasons because of what you decided. At the end, stand in front of the town council and defend your valley with your own evidence.*

Ghost Pine Valley, the town of Pine Bend and everyone in them are made up. The species, the problems and the science are real Alberta ones.

---

## 2. Unit map

| Notes section | LO | Chapter | What the student does |
|---|---|---|---|
| 1 Ecosystems and their components | 7-1-01, 7-1-05 | 1 · New Ranger | Survey the six zones, tag biotic and abiotic factors, start the journal; choose where the campground goes |
| 2 Energy flow | 7-1-02 | 2 · Wolves at the Fence | Set camera traps, build the food web; decide about the wolves |
| 3 Energy pyramids | 7-1-02 | 2 (second half) | Fill in the pyramid for the valley (no timer) |
| 4 Biodiversity | 7-1-03 | 3 · The Beaver Problem | Keystone species; decide about the beavers; a drought tests the choice |
| 5 Environmental change | 7-1-04 | 4 · Fire Season | A natural fire, a pipeline and an invasive plant at once; choose 2 of 4 actions; succession |
| 6 Sustainability and stewardship | 7-1-04, 7-1-05 | 5 · Council | Build a stewardship case from your own evidence; ending and epilogue |

**Soft gate** (honour system, as in Realm and CEFL Town): before each chapter the radio asks, for example, "Has your class done Section 4, Biodiversity? **Start it now** · **Not yet: keep exploring**." It is not a lock. The site is public, so a teacher code could not be kept secret; the teacher sets the pace in class.

---

## 3. The world: a west-to-east transect

The world is one side-view strip, 20 screens wide (1 screen = 1280 logical px). From west to east:

| Zone | Screens | Palette | Landmarks (screen number) |
|---|---|---|---|
| Rockies | 0–3 | Grey-blue, white | Alpine snowfield (0.5), treeline whitebark pines (1.5), **helipad** (2), **trail post** (3) |
| Foothills | 3–6 | Sage, tan | Box K ranch and barn (room) (4), creek headwaters and **dock** (5), **trailhead** (5.5) |
| Boreal forest | 6–10 | Deep green | Old-growth spruce and lichen (7), the caribou range (7–8.5), proposed pipeline route (8), **trail post** (8.5), **lake dock + floatplane** (9.5) |
| Wetland and creek | 10–13 | Teal | Beaver pond and dam (11), boat launch (11.5), marsh (12), **dock** (12.5) |
| Parkland and Pine Bend | 13–16 | Light green, warm | **Ranger station** (room, badge case, job board, floatplane lake) (13.5), town hall (room) (14.5), gravel pit (15), **trailhead** (15.5) |
| Prairie | 16–20 | Gold | Native fescue, pronghorn flats (17), burrowing owl colony (18), swift fox den (19), **trail post** (19.5) |

**Layers in every screen:**
- sky and background (2–3 parallax layers; parallax off under reduced motion);
- above ground: canopy, understory, ground plants, animals in profile;
- underground, about the bottom fifth of the screen: roots, fungi, bacteria (a soft glow), burrows, millipedes and beetles;
- water, at the creek, the pond, the marsh and the lakes: plants, insects, fish and frogs.

**State art** (swapped from model values; section 6):
- the willow along the creek (full, browsed, bare);
- the pond (full, low, mud);
- the burn (fresh, fireweed, young aspen, mixed);
- loosestrife in the marsh (none, patches, a solid purple stand);
- the pipeline line (none, along the road, a new cut through the caribou range);
- the campground (none, gravel pit, wetland edge).

**Rooms** (one screen each, through a door): ranger station, Box K barn, town hall (council).

---

## 4. Moving fast

| Mode | Where | Speed | Notes |
|---|---|---|---|
| Run | Everywhere | 1 screen/s (whole valley in 20 s) | ← → or A/D, or hold a tap on the side of the screen. Small rises are climbed automatically; no jumping. |
| Horse | Mount at a trail post | 3 screens/s on land (7 s end to end) | Dismount anywhere. The horse waits at the nearest post. |
| Canoe | Launch at a dock | 3 screens/s along the creek and marsh (screens 5–13) | The camera drops so the water layer fills half the screen. |
| Truck | Ranger station or a trailhead | One tap to any trailhead reached; a 2 s drive-by | Gravel road along the bottom of the valley. |
| Floatplane | Ranger station lake | 3 s to any lake or helipad visited | **Helicopter** in Chapter 4 (screens 2 and 8 for the fire). |
| Tap to travel | The **M** map, the **➜ Go** button, or a tap far ahead | Picks the fastest unlocked mode | Shows "4 s by horse" before going. |

Docks, posts and helipads unlock when you first reach them. Travel never costs anything: it is only there to make the valley quick to cross.

**Time of day:** dawn, day, dusk and night. A phase lasts 3 real minutes. **Camp** (the tent icon, anywhere outside) or **Radio → Wait** skips to the next phase. **Season** follows the chapter (section 9). Between chapters, camping can also move to the next season, for journal hunting.

---

## 5. Species: the journal (24) and rare finds (8)

**Silhouette rule:** every species is drawn in profile as flat shapes with a 2 px dark outline. Its silhouette alone must tell it apart. A tap shows its name card: name, role, level, what it eats, and its at-risk status. Colour never carries meaning alone.

| # | Species | Zone(s) | Role · level | Eats | Silhouette cue | At risk (Alberta) |
|---|---|---|---|---|---|---|
| 1 | Rough fescue | Prairie, parkland | Producer | (sunlight) | Tufted bunch | |
| 2 | Willow | Creek, wetland | Producer | | Many thin stems | |
| 3 | Trembling aspen | Parkland, foothills, burn | Producer | | White trunk, round leaves | |
| 4 | White spruce | Boreal, foothills | Producer | | Tall narrow cone | |
| 5 | Cattail | Marsh | Producer | | Brown "hot dog" head | |
| 6 | Reindeer lichen | Old boreal floor | Producer (an alga + fungus partnership) | | Pale branched mat | |
| 7 | Elk | Foothills, parkland | Primary consumer | Grass, willow, aspen | Big neck mane, branched antlers | |
| 8 | Moose | Boreal, wetland | Primary consumer | Willow, water plants | Hump, long face, bell | |
| 9 | Snowshoe hare | Boreal | Primary consumer | Willow, shrubs, bark | Long ears, big feet | |
| 10 | Beaver | Creek, pond | Primary consumer | Aspen, willow bark | Flat paddle tail | |
| 11 | Woodland caribou | Old boreal | Primary consumer | Lichen | Antlers on both sexes, pale neck | Threatened |
| 12 | Pronghorn | Prairie | Primary consumer | Grass, sage | Pronged horns, white rump | |
| 13 | Mallard | Marsh, pond | Primary consumer (mostly plants) | Water plants, seeds, insects | Curly tail feather | |
| 14 | Mayfly (larva) | Creek water | Primary consumer | Algae, dead leaves | Three tail threads | |
| 15 | Gray wolf | Foothills, boreal | Secondary / top consumer | Elk, moose, caribou, hare | Long legs, straight tail | |
| 16 | Canada lynx | Boreal | Secondary consumer | Snowshoe hare | Ear tufts, short tail | |
| 17 | Burrowing owl | Prairie | Secondary consumer | Grasshoppers, mice | Long legs, no ear tufts | Endangered |
| 18 | Bull trout | Cold creek | Secondary consumer | Mayflies, small fish | Spotted, no black on the back fin | Threatened |
| 19 | Northern leopard frog | Marsh | Secondary consumer | Insects | Round spots | Threatened |
| 20 | Yellow warbler | Willow | Secondary consumer | Insects | Small, thin beak | |
| 21 | Great blue heron | Marsh | Tertiary consumer | Fish, frogs | S-shaped neck, long legs | |
| 22 | Grizzly bear | Rockies, foothills | Omnivore (several levels) | Roots, berries, elk calves, ground squirrels | Shoulder hump, dished face | Threatened |
| 23 | Fungi (shelf fungus, mushrooms) | Boreal floor, logs | Decomposer | Dead wood and leaves | Shelf on a log; mushroom caps | |
| 24 | Soil bacteria | Every soil layer | Decomposer | Dead matter | A glow in the soil (microscope card) | |

**Field notes** (not journal entries; they count for **Decomposer Day**): millipede and carrion beetle, both found in the underground layer. Earthworms are left out on purpose: in most of Alberta they are not native.

**Rare finds** (8 bonus entries; each also gives a badge, section 13):

| Rare find | Place | Season · time | Science it shows |
|---|---|---|---|
| Wolverine | Alpine snowfield | Winter · any | A top predator that needs huge territories (§3) |
| Swift fox | Prairie den | Any · dusk | A species brought back to Alberta |
| Northern flying squirrel | Boreal spruce | Any · night | A night niche (§4) |
| Clark's nutcracker caching whitebark pine seeds | Treeline | Fall · day | Mutualism: the pine needs the bird |
| Fungi joined to tree roots | Boreal underground, with the soil probe | Any · any | Fungi trade nutrients with trees |
| Bull trout spawning bed (redd) | Upper creek, by canoe | Fall · dawn | Needs cold, clean water (abiotic) |
| Leopard frog eggs | Marsh | Spring · day | A species at risk's breeding habitat |
| Burrowing owl at its burrow | Prairie underground layer | Summer · dusk | Uses old ground-squirrel or badger burrows |

**Rare-find guarantee:** with the right place, season and time, the chance is 40% on the first visit, 60% on the second and 100% on the third. A "visit" is arriving on that screen, at most once per time-of-day phase. If the model says the species is gone (for example, no bull trout because the creek is too warm), the find can't appear, and its "?" card says why. That is a consequence, not a bug. The finds are tied to stable parts of the valley, so every rare find can still be reached in a valley that ends **Thriving** (tested by a bot).

---

## 6. The model

No DOM. It runs in Node, and every random draw uses a seeded generator. All the numbers below are **starting values**: batch 4 tunes them with bots, then updates this table.

### 6.1 State
- **Abundance** `a[s]` from 0 to 100 for each modelled species. On screen it shows as icons and a count. For example, caribou = round(a ÷ 100 × 20), so the herd starts at about 12; wolves = round(a ÷ 100 × 12), a pack of about 7.
- **Hidden food nodes** (not in the journal): `prairieInsects`, `smallMammals`, `smallFish`, `algae`.
- **Abiotic meters** from 0 to 100:
  - `water`: pond and marsh water level;
  - `creekTemp`: shown in °C as 8 + 12 × value ÷ 100. Bull trout need it under about 15 °C;
  - `nutrients`: soil;
  - `cover`: intact old boreal forest;
  - `lines`: linear disturbance (roads and cut lines);
  - `loosestrife`: % of the marsh;
  - `fuel`: fire fuel load;
  - `burnStage`: 0 none, 1 fresh, 2 fireweed, 3 young aspen, 4 mixed mosaic.
- **People:** `support` (community support, 0–100) and `budget` (Chapter 4 only).
- **History:** every season's values are kept, for the trend graphs and the council evidence.

**Starting values (year 0):**

| Thing | Start | Thing | Start |
|---|---|---|---|
| Fescue | 80 | Wolf | 55 |
| Willow | 75 | Lynx | 45 |
| Aspen | 70 | Burrowing owl | 30 |
| Spruce | 80 | Bull trout | 50 |
| Cattail | 70 | Leopard frog | 40 |
| Lichen | 70 | Warbler | 60 |
| Elk | 55 | Heron | 40 |
| Moose | 45 | Grizzly | 35 |
| Hare | 60 | Fungi | 70 |
| Beaver | 55 | Bacteria | 70 |
| Caribou | 60 | water | 70 |
| Pronghorn | 50 | creekTemp | 35 (12 °C) |
| Mallard | 60 | nutrients | 70 |
| Mayfly | 65 | cover | 80 |
| | | lines | 20 |
| | | loosestrife | 0 |
| | | fuel | 50 |
| | | support | 60 |

### 6.2 One season (four seasons a year; a season reel shows one year)
1. **Abiotic first.**
   - `water` goes up with beaver dams, goes down in a drought, and goes down without beavers.
   - `creekTemp` goes up as willow shade falls (less willow, warmer water) and as `water` falls.
   - `nutrients` += decomposition − uptake. Decomposition = k_d × (fungi + bacteria)/2 × dead matter. Without decomposers, nutrients fall each season.
2. **Producers:** a += g × a × (1 − a/K) − grazing.
   - K depends on the abiotic meters. Willow K = 90 × (water/100)^0.5. Lichen K = 90 × cover/100. Fescue K = 90 × nutrients/100. Cattail K = 90 × water/100 × (1 − loosestrife/100).
   - grazing = Σ (each consumer × its share of that plant × browse rate).
3. **Energy limit, the 10% rule:** each consumer's carrying capacity K_c = 0.10 × (the energy of the food it can reach) ÷ (the energy one unit of it needs). So a wolf unit needs about 10 times the energy of an elk unit, and an elk about 10 times that of the grass it eats. This is why the valley holds far fewer wolves than elk, and far fewer elk than the grass could feed. Then a += g × a × (1 − a/K_c) − predation.
4. **Predation:** each predator removes prey in proportion to predator × prey ÷ (prey + h). The h term stops a predator from wiping out its prey completely.
5. **Fear (behaviour):** when wolves are present, elk stay out of the open creek bottoms, so elk browsing on willow × 0.5. With no wolves, elk browse the willow freely (× 1.0). This is the Bow Valley effect.
6. **Lines:** wolves move faster along cut lines. Wolf predation on caribou × (1 + 2 × lines/100).
7. **Floor:** below 5, a species counts as gone from the valley. In 7-1-04's sense this is a tipping point: no species comes back by itself in this game, except by the restoration in the **Second Chance** epilogue.

### 6.3 Valley Health (0–100)
VH = 50 × Biodiversity + 30 × Services + 20 × Integrity, where each part runs from 0 to 1:
- **Biodiversity** = (species with a ≥ 10, with species at risk counting 2) ÷ (the most possible).
- **Services** = the average of:
  - clean water: (willow + 100 − creekTemp + water) ÷ 300;
  - flood protection: (water + beaver) ÷ 200;
  - pollination and food: (fescue + aspen + nutrients) ÷ 300;
  - tourism: (Biodiversity + the 4 charismatic species wolf, grizzly, caribou and moose being present) ÷ 2.
- **Integrity** = 1 − (lines + loosestrife + the campground's damage + fuel above 70) ÷ 300.

VH starts at about 82. **Each decision changes VH by about 5–25 points over the season reel that follows**, so students can see it move.

### 6.4 Natural events (seeded and fair)
- **Drought:** the year after Chapter 3, always. water −35 over two seasons, unless beaver dams hold it (−10).
- **Lightning fire:** Chapter 4, always (it is the chapter's problem).
- **Hard winter:** one random year (seeded) from years 1–4. Hare −15, elk −10. A valley with more species shrugs it off: the drop is smaller when Biodiversity > 0.7.

---

## 7. Decisions and what they do

The four decisions combine to **2 × 3 × 3 × 6 = 108 valleys**.

### Chapter 1: where does the campground go?
| Choice | Model | Support |
|---|---|---|
| **Wetland edge** (closer to the water, cheaper to build) | Mallard K × 0.6, leopard frog K × 0.7; campground damage 20 (into Integrity) | +5 |
| **Old gravel pit** (already disturbed) | No habitat loss; campground damage 2 | +5 |

### Chapter 2: the rancher and the wolves
| Choice | Model | Support |
|---|---|---|
| **Remove the wolves** | Wolf → 0 (gone; the floor rule). Fear term off: elk browse × 1.0, elk boom, willow falls, so beaver, warbler and moose fall, creekTemp rises and bull trout fall. Calf losses stop. | Rancher +15, town −5 |
| **Fencing + guard dogs** (the ranger helps pay) | Wolves stay. Calf losses fall by about 80%. | Rancher +10, town +5 |
| **Do nothing** | Wolves stay. Calf losses go on. | Rancher −20 |

### Chapter 3: beavers are flooding the road
| Choice | Model | Support |
|---|---|---|
| **Trap the beavers out** | Beaver → 0. Dam fails: water −40 over 2 seasons, then the drought hits fully. Cattail, mallard, frog, moose and heron all fall. | Road crew +10 |
| **Pond leveller** (a pipe through the dam that holds the pond at a safe height) | Beavers stay; water −5. The drought hits only −10. | +10 |
| **Bigger culvert** | Beavers stay but the pond partly drains: water −25. The drought hits −20. | +5 |

### Chapter 4: three problems at once; choose 2 of 4 actions (6 pairs)
**Costs:** Elder's fire plan 2, pipeline reroute 3, loosestrife control 1, full fire suppression 4.

| Action | If chosen | If not chosen |
|---|---|---|
| **A · Elder's fire plan:** protect the town edge, let the backcountry fire burn, prescribed burns next spring | burnStage moves to a mosaic (4 in 3 years); fuel → 30; hare, moose and aspen go up in later years; town edge safe | (with D not chosen) the fire burns naturally: the mosaic still forms, but the town edge is damaged (support −15) |
| **B · Reroute the pipeline** along the existing road | lines +2 | A new cut through the caribou range: lines +35, so caribou fall steeply. With A or D chosen, the line also takes old forest: cover −10. |
| **C · Loosestrife control** (boat wash station, pull plants, release leaf beetles) | loosestrife stays under 5 | loosestrife grows to 60% over 3 years: cattail, mallard and frog fall |
| **D · Full suppression** (water bombers on every fire) | Fire out fast; burnStage stays 1 then goes back to spruce; fuel climbs (+15 a year), so a large fire is likely in the epilogue; no mosaic, so less variety. Town safe. | (see A) |

**Ecology best pair:** B + C (cost 4; the town edge is damaged). **Best for both people and the valley:** there isn't one; every pair has a trade-off, and the season reel shows it. The explanation question asks the student to name theirs.

### Field-request choice: dead logs (Chapter 2 gap, optional)
A town volunteer wants to "clean up the forest": burn the fallen logs and spray the shelf fungus "that's rotting the trees".
- **Agree:** fungi −40, nutrients fall each season, and aspen and spruce K drop.
- **Explain why not:** no change, and Ranger Rank +10.

This is how "decomposers are just cleaners" fails on screen.

---

## 8. How tasks reach the student

| Kind | Source | On screen |
|---|---|---|
| **Main job** | The ranger radio: a portrait, a name and one line. | **On my way** (sets the waypoint, offers tap to travel) or **Later**. Becomes the goal strip. |
| **Field request** | A person or thing with a "!" bubble on the strip | Walk up, press Space or tap. One kit verb. At most 2 open. |
| **Valley alert** | The model (section 11) | The radio, then a "What would help?" panel |

**Always on screen:**
- the goal strip with **➜ Go**;
- an edge arrow to an off-screen target ("Boreal · 4 s by horse");
- the radio badge with its job-board count;
- the Valley Health meter (number plus bar);
- the Ranger Rank chip.

The job board also stands in the ranger station.

**Season reel** (after each decision; about 40 s; skippable after the first time):
1. The camera pans along the strip through four seasons.
2. The state art swaps.
3. Icons for species that changed pop up or fade, with +/− labels.
4. A report card: VH before → after, species gained or lost, one line of cause.

Then one explanation question and the ranger log.

---

## 9. Chapter scripts

Seasons: Ch 1 summer · Ch 2 fall · Ch 3 spring, then the drought summer · Ch 4 summer (fire season) · Ch 5 winter.

### Chapter 1 · New Ranger (§1 · 7-1-01, 7-1-05) · about 20 min
1. **Radio, the station chief, Sam Okafor-Reid:** "Welcome to Ghost Pine, Ranger. Before you can protect a valley, you have to know it. Survey every zone." The tutorial uses the real controls: run, mount the horse at the post, tap to travel once.
2. **Survey:** in each of the 6 zones, tag 3 things with the field notebook (tap a thing, then **Biotic** or **Abiotic**). There are 18 tags, including sunlight, snow, creek water, soil, rock, wind, the spruce, fungi on a log and a beaver. A wrong tag gets one line of why. Example: "A dead log is biotic: it was alive, and it feeds fungi now."
3. **The journal starts.** Each zone's 2 marked species are logged by tapping them. Scenery species can be logged too.
4. **Sort round:** biotic or abiotic, a sortRush (timed is fine: no calculation). 20 cards drawn from the valley.
5. **Decision, radio from Mayor Lin Halvorsen:** "Pine Bend needs a campground by summer. The wetland edge is cheaper and closer to the water. The old gravel pit is already flat. Ranger, your call." The panel shows both sites on the strip with what lives there.
6. **Season reel** for one summer. The wetland edge loses ducks and frogs; the gravel pit changes nothing.
7. **Explanation question:**
   > *The campground went in at the [site]. Why did the [mallards and frogs stay / leave]?*
   > - ✓ The marsh edge is their habitat: nesting cover, water and insects. Building there takes it away.
   > - ✗ "Campers bring food, so the animals should do better." (Food is not the limit; habitat is.)
   > - ✗ "People aren't part of the ecosystem, so the campground doesn't affect it." (*Humans are separate* misconception.)
   > - ✗ "Water is abiotic, so the change only affects non-living things." (Biotic and abiotic depend on each other.)
8. **Ranger log (typed):** "Name one abiotic factor in your favourite zone and one living thing that depends on it. How does it depend on it?"

### Chapter 2 · Wolves at the Fence (§2–3 · 7-1-02) · about 25 min
1. **Radio, Dale Moreno, Box K ranch:** "Ranger, wolves took a calf last night. I want them gone." Visit the barn (a room): Dale explains, and his kid Rosie asks what the wolves even do.
2. **Camera traps:** place 4 (foothills, boreal ×2, creek). Camp one night, then view the clips. Each clip is one feeding link: wolf→elk, lynx→hare, elk→willow, hare→willow, beaver→aspen, bull trout→mayfly, mayfly→dead leaves (detritus), fungi→fallen log.
3. **Build the food web:** drag arrows *from the food to the eater* on a web board of the journal species. A backwards arrow gets: "Arrows show where the energy goes: from the food to the eater." It is checked link by link. This builds the **Web Master** badge's link log.
4. **Energy pyramid** (no timer): producers have 10,000 units. Type the energy for elk, then wolves (1,000 and 100). Two tries, then shown. Then a choose-the-reason question: "Why does the valley hold so few wolves?"
5. **Decision:** remove the wolves / fencing + guard dogs / do nothing. The panel shows Dale's losses and what the wolves eat. **Gentle:** one hint, "Look at what the wolf eats on your web."
6. **Season reel**, one fall to the next summer. With no wolves: the elk crowd the creek, the willow is stripped, warblers fall silent and the beaver pond shrinks.
7. **Explanation question:**
   > *Without wolves, why did the willow along the creek disappear?*
   > - ✓ With no wolves to fear, the elk stayed on the creek all year and ate the willow faster than it could grow.
   > - ✗ "Wolves eat willow, so it should have grown back." (Wolves are carnivores; arrow direction.)
   > - ✗ "Removing a predator only affects its prey, so the willow shouldn't change." (*Food chains are linear*.)
   > - ✗ "The wolves had the most energy, so the valley lost its energy." (*Energy increases up the chain*.)
8. **Ranger log:** "Trace the energy from the sun to a wolf in three arrows. Where does most of the energy go at each step?"

**Field requests opened after Chapter 2:** dead logs (section 7); a hare count in the boreal (count by binoculars); the "creek feels warm" angler (water kit).

### Chapter 3 · The Beaver Problem (§4 · 7-1-03) · about 20 min
1. **Radio, Priya Shah, road crew:** "The beaver pond is over the road again. Third time this spring."
2. **Biodiversity survey:** count the *kinds* of species (not the individuals) at the beaver pond and at a drained ditch upstream. Pick which has more biodiversity (a K.pick with a reason). A trap card: the ditch has 200 mosquitoes but only 3 kinds.
3. **Keystone card:** follow what depends on the pond: moose, mallard, frog, heron, mayfly, and the willow that the beaver's water keeps green. The journal tags beaver as **keystone**.
4. **Decision:** trap / pond leveller / bigger culvert.
5. **Season reel**, spring to the drought summer (the drought always comes). With a full pond the marsh holds; drained, the cattails die back and the frogs are gone.
6. **Explanation question:**
   > *The drought hit the whole valley. Why did the [marsh survive / dry up]?*
   > - ✓ The beaver dam stored water, so the marsh plants and the animals that need them had water through the drought.
   > - ✗ "Nature always recovers, so the marsh would be fine either way." (*Nature always recovers*.)
   > - ✗ "Beavers are just pests: they only cause flooding." (Keystone role missed.)
   > - ✗ "More individual animals means more biodiversity." (Biodiversity counts kinds.)
7. **Ranger log:** "Why does a valley with more kinds of species handle a drought better? Use one example from Ghost Pine."

**Field requests after Chapter 3:** the kid with the strange purple plant (inspect it: loosestrife; report it, which sets up Chapter 4); a heron count; frog egg photos (spring).

### Chapter 4 · Fire Season (§5 · 7-1-04) · about 25 min
1. **Radio, Sam:** "Lightning strike in the boreal. Smoke at screen 8." The helicopter unlocks. Fly over the fire (2 screens burning, a slow-moving front, no timer on any decision).
2. **The same day, two more calls:**
   - Harlan Petroleum's planner, Evan Cho: "We'd like to route the new line straight through the old forest. It's shorter."
   - Kai, the boat-launch attendant: "That purple plant is all along the marsh now."
3. **The Elder** at the ranger station (a teacher-reviewed person; see section 15) explains about fire and the land:
   - fire has always been part of this country;
   - the old burns made meadows and berry patches;
   - people burned carefully, in the right season, to keep the land open;
   - watch what grows back.
   The Elder's knowledge is presented as knowledge (TEK), alongside the biologist's data, not as a legend.
4. **Natural or human-caused?** A sort of the three problems: the fire is natural; the pipeline line and the loosestrife (it arrived on boats) are human-caused.
5. **Decision:** choose 2 of the 4 action cards (A–D). The panel shows each card's cost and what it fixes. **Gentle:** a hint, "Which problems would get worse every year if you left them?"
6. **Season reel**, 3 years in fast motion. Succession on the burn: fresh → fireweed → young aspen → mosaic. The new line and the caribou icons fading, or not. The marsh turning purple, or not.
7. **Explanation question:**
   > *Why did the burned forest fill with fireweed and young aspen instead of staying bare?*
   > - ✓ Succession: after a fire, fast-growing plants move in first, then shrubs and trees, and the animals that eat them return.
   > - ✗ "Fire destroys an ecosystem forever." (Natural disturbance is part of the cycle.)
   > - ✗ "Nature always recovers, so the pipeline cut will grow back on its own too." (*Nature always recovers*: lines and invasive species don't fix themselves.)
   > - ✗ "The ash is a producer, so it feeds the new plants." (Ash is abiotic; plants make their own food.)
8. **Ranger log:** "Name one natural change and one human-caused change in Ghost Pine. Which was harder to recover from, and why?"

**Field requests after Chapter 4:** count the caribou (binoculars, boreal); boat-wash duty (an inspect: find the plant fragments on 3 boats); fireweed photos on the burn.

### Chapter 5 · Council (§6 · 7-1-04, 7-1-05) · about 20 min
1. **Radio, Mayor Halvorsen:** "Council meets tonight to vote on the Ghost Pine Stewardship Plan. Bring your evidence, Ranger."
2. **Ecosystem services:** match each service to the part of the valley that provides it, such as clean water → willow and wetland, and flood protection → beaver pond. Then a K.pick: what would it cost the town if the wetland were gone? (Prices are read from cards; no arithmetic.)
3. **Build the case:** three claims, each needing one evidence card from **the student's own** journal, logs, camera clips and trend graphs:
   - an **abiotic** clue (creek temperature, water level, lines);
   - a **biotic** clue (a species count or a food web link);
   - a **trend** (one graph over the seasons).
   Each card must actually support its claim. Misconception cards are in the deck, and they don't count. Example: "The marsh will recover by itself."
4. **The vote.** The council members react to each claim. The outcome follows section 10.
5. **Ending screen and epilogue** (section 10).
6. **Final ranger log:** "Which one decision would you change, and what evidence tells you so?"

---

## 10. Endings

**Evidence strength** = the number of claims with a fitting card (0–3), plus 1 if support ≥ 60 (the town listens).
- **Strong:** 4, or 3 in Gentle mode.
- **Weak:** anything less.

| Ending | Valley Health | Evidence | Ending card |
|---|---|---|---|
| **Thriving Valley** | ≥ 75 | Strong | The plan passes. Ghost Pine becomes a protected area, with every species at risk still present. Senior Ranger badge if Rank allows. |
| **Hard-won Balance** | ≥ 75 | Weak | A watered-down plan passes. The valley holds for now; the epilogue names the one risk left open (the lowest meter). |
| **Second Chance** | < 75 | Strong | Council funds restoration: willow planting, line restoration, beaver relocation. Species already gone stay gone. |
| **Fragile Valley** | 40–74 | Weak | No plan passes. The epilogue names the next species to go (the lowest a ≥ 5). |
| **Lost Valley** | < 40 | Weak | An honest ending: what is gone and why. Then **Replay from a chapter** (from the snapshot taken at each chapter start). |

**"10 years later" epilogue:** four cards, one for each decision, using the text for that choice. In Chapter 4 a card is shown for the chosen pair, and also for each problem left unchosen.

| Decision | Choice | Card |
|---|---|---|
| Ch 1 | Wetland edge | "The campground is full every summer. The marsh beside it is quiet: the ducks nest elsewhere now." |
| Ch 1 | Gravel pit | "The campground is full every summer, and the ducks still nest at the wetland." |
| Ch 2 | Remove wolves | "Without wolves, the elk never left the creek. The willows never came back, and the trout moved upstream, looking for cold water." |
| Ch 2 | Fencing + dogs | "Dale's dogs still bark at night. The wolves still hunt elk, and the creek is lined with willow." |
| Ch 2 | Do nothing | "The wolves stayed, but Dale sold the ranch. The new owner wants the wolves gone." |
| Ch 3 | Trap | "The pond is a meadow now. In dry years the creek nearly stops." |
| Ch 3 | Leveller | "The pond is still there, at the height the pipe allows. A beaver family has lived there for ten years." |
| Ch 3 | Culvert | "The road stays dry. The pond is smaller, and some years the frogs don't call." |
| Ch 4 | A chosen | "Spring burns keep the meadows open. Berry patches grow where the fire went through." |
| Ch 4 | D chosen | "No fire has burned for ten years. The deadwood is piling up, and everyone watches the summer sky." |
| Ch 4 | B chosen | "The pipeline follows the road. The caribou still use the old forest." |
| Ch 4 | B not chosen | "Wolves travel the pipeline cut. The caribou herd is down to [count]." |
| Ch 4 | C chosen | "The boat wash runs all summer. The cattails and the frogs are still there." |
| Ch 4 | C not chosen | "Purple loosestrife fills the marsh. The cattails are gone, and so are most of the nesting ducks." |

**Ending screen:** the ending's name and art, VH, Ranger Rank, the journal count, the badges earned in this run, the four epilogue cards and the final log. **Every Ending** tracks which endings have been seen, across replays.

---

## 11. "What would help?" alerts

**Limits (games rules 8–9):**
- At most one alert per season reel, never in two reels in a row.
- A kind of alert stops after two first-try answers or four showings.
- An alert fires when VH drops by 10 or more in one reel, or when a species at risk drops below 20.

**Rule:** a right choice fixes the biggest loss. A wrong choice changes almost nothing. Choices that help a little are left out (games rule 5). The **right** fix is a real field action that changes the model (it costs no budget, but it takes a season to work).

| Alert | Right (model effect) | Wrong (no effect), with its one line of why |
|---|---|---|
| Caribou below 20 | **Restore old cut lines**: plant spruce on 3 lines; lines −15 | "Feed the caribou hay": food isn't their problem, wolves travelling the lines are. · "Move the caribou to the prairie": no lichen, wrong habitat. |
| Willow below 30 (wolves gone) | **Fence willow plots along the creek** (exclosures); willow browse × 0.4 inside | "Plant grass for the elk": the elk still eat willow first. · "Spray the willow with fertilizer": the plants aren't short of food, they're being eaten. |
| Bull trout below 20 | **Plant willow shade on the creek**: creekTemp −8 over 2 seasons | "Stock more trout": they die in the warm water too. · "Add rocks to the creek": the temperature is the limit. |
| Water below 30 | **Let beavers back / a beaver dam analogue**: water +20 over 2 seasons | "Pump water from town": a drought takes it again. · "Plant cattails": no water, no cattails. |
| Loosestrife above 30 | **Release leaf beetles + boat wash**: loosestrife −10 a year | "Mow it": it regrows from roots. · "Wait for winter": it comes back each spring. |
| Nutrients below 30 (logs burned) | **Leave fallen logs and stop the spraying**: fungi recover, nutrients +10 a year | "Add more trees": they need the nutrients too. · "Water the forest": water isn't the limit. |

**Test:** each right action moves its meter at least 3 times as much as either wrong one (checked in Node).

---

## 12. Scores

**Valley Health:** section 6.3. Always on screen, with a ▲▼ after each reel.

**Ranger Rank points:**
| Points | For |
|---|---|
| 10 | Each main step |
| 10 | Each explanation question right on the first try (5 on the second) |
| 5 | Each field request |
| 10 | The dead-logs "Explain why not" |
| 5 | Each rare find |
| 5 | Each correct council claim |

| Rank | Points |
|---|---|
| Trainee | 0 |
| Ranger I | 60 |
| Ranger II | 140 |
| Ranger III | 230 |
| Senior Ranger | 320 |

The maximum is about 420. Senior Ranger needs most main steps, most first-try answers, and about half of the requests and rare finds.

**Species Journal:** 24 entries, plus 8 rare bonus entries.

---

## 13. Badges (24)

| Group | Badge | Exact condition |
|---|---|---|
| Rare | Ghost of the Peaks | Log the wolverine |
| Rare | Prairie Ghost | Log the swift fox |
| Rare | Night Glider | Log the northern flying squirrel |
| Rare | Seed Partners | Log the Clark's nutcracker caching |
| Rare | Hidden Network | Log the fungi joined to tree roots (soil probe) |
| Rare | Redd Alert | Log the bull trout redd (needs bull trout a ≥ 10) |
| Rare | Spring Chorus | Log the leopard frog eggs (needs frog a ≥ 10) |
| Rare | Owl Underground | Log the burrowing owl at its burrow |
| Score | Field Guide | Journal 24 of 24. Can be finished in Chapter 1–2, before any loss, so it is always reachable. |
| Score | Web Master | All 8 camera-trap links plus 6 more links drawn on the web board |
| Score | Perfect Pyramid | Both pyramid values right on the first try |
| Score | Sharp Eye | One chapter with every question right on the first try (the explanation question and the chapter's other choice questions) |
| Score | Untouchable | VH never below 80 at the end of any reel |
| Score | Evidence Expert | Evidence strength 4 |
| Score | Senior Ranger | Rank reaches Senior Ranger |
| Score | Every Ending | All 5 endings seen (saved across replays) |
| Niche | Coexistence | Fencing + dogs, with elk ≥ 40 and wolf ≥ 40 three seasons later |
| Niche | Beaver Whisperer | Pond leveller, and water ≥ 50 at the end of the drought |
| Niche | Fire Keeper | Action A chosen, and burnStage reaches 4 |
| Niche | Cheap and Smart | Chapter 4 pair B + C (cost 4) with VH ≥ 75 after the reel |
| Niche | Comeback Ranger | VH below 40 at some reel end, then above 60 later |
| Niche | Second Look | Replay a chapter from its snapshot and finish its reel ≥ 20 VH higher than before |
| Niche | Decomposer Day | Fungi, bacteria, millipede and carrion beetle all logged |
| Niche | All Aboard | Run, horse, canoe, truck and floatplane (or helicopter) all used in one chapter |

The badge case is in the ranger station. Each badge not yet earned shows a "?" card with a clue, for example "Something hunts the snowfield in winter." Badges are listed in the report.

**Test:** a Node and click bot earns each badge. No badge needs speed on a calculation.

---

## 14. Gentle and Real

| | Gentle | Real |
|---|---|---|
| Tries on checks | 3, with a hint after a wrong try | 2, no hints |
| Alerts | As in section 11 | As in section 11, at half the frequency |
| Decision hints | One line before each decision | None |
| Council "Strong" | 3 | 4 |
| Snapshots | At each chapter start | At each chapter start |

Mode is chosen at the start and can be switched to Gentle (never back) after a Lost Valley ending.

---

## 15. Teacher report (games rule 4)

The report is a printable panel from the menu, keyed to LOs:
- the name the student chose, the mode, and the chapters finished;
- each decision, with VH before and after;
- each explanation question: first-try right or not, and the option picked;
- every ranger log, as typed;
- food web links (right and wrong arrows);
- the pyramid answers;
- the council claims and the evidence chosen;
- the ending;
- badges;
- the journal count.

---

## 16. Model limits (games rule 2: name every simplification)

On screen in the "About the model" card, and in the header comment:
1. Populations are scores from 0 to 100, not real counts. Counts on screen are scaled for display.
2. The food web has 24 journal species plus 4 hidden food groups. Real valleys have thousands of species.
3. The 10% rule is applied as a fixed share. Real transfer varies (about 5–20%).
4. A species below 5 counts as gone from the valley and does not return by itself. Real recolonisation can happen from outside; this game keeps the valley closed so that tipping points are visible.
5. Fire, drought and the hard winter come on a fixed or seeded schedule so every class sees them.
6. The wolf–elk–willow link is shown as stronger and faster than in nature. Researchers still debate how strong it is.
7. Costs are points, not dollars.

---

## 17. Teacher checks before release

- **The Elder:**
  - their name, nation (Stoney Nakoda fits the foothills and mountains in the unit context) and every line need review by the school's Indigenous education lead or a knowledge keeper;
  - lines stay general and publicly shared (fire as part of the land, careful seasonal burning, observing what returns);
  - no ceremony or protected knowledge.
  Until then, the build uses the placeholder "the Elder".
- **Facts to confirm:**
  - wolves, elk and willow in the Bow Valley;
  - swift fox reintroduction in Alberta;
  - linear features and caribou;
  - purple loosestrife leaf-beetle biocontrol;
  - the Clark's nutcracker and whitebark pine;
  - the at-risk statuses in section 5;
  - the bull trout temperature of about 15 °C;
  - earthworms not native in most of Alberta.
- **Silhouettes:** a contact sheet at real size, checked to see whether students can name each one.
- **Made up:** all characters, Ghost Pine Valley, Pine Bend, Box K ranch, Harlan Petroleum. No real company or person.

---

## 18. Evidence check (`templates/evidence-design-principles.md`)

| Item | Where |
|---|---|
| Produce from memory | Ranger logs (5 plus the final one); pyramid values typed |
| Explain or justify | An explanation question each chapter; council claims with evidence |
| Prior content mixed in | Every chapter's reel runs the whole model, so food webs and energy come back in Chapters 3–5; Grade 6 Trees and Forests ideas (forest layers, decomposition of logs) in the boreal zone |
| Formative signal | The report; alerts show which idea is missing |
| Worked example before practice | The tutorial on the real controls; the first camera-trap link is shown before the web board |

Tier 1 strategies:
- retrieval: the logs;
- explanation and self-explanation: the questions and the council;
- spaced, interleaved practice: one chapter after each section, and the whole model every chapter.

---

## 19. Build batches

1. **This document.** Teacher review: species, decisions, consequences, the Elder.
2. **Engine + transect + travel + time of day.** Check the speed: the whole valley in 10 seconds or less, by horse or faster.
3. **Silhouettes** (24 + 8 rare + field notes + 6 people) and the contact sheet.
4. **`model.js` + Chapters 1–2**, and the Node bots (steward, "remove the problem", random). Tune section 6 and update it here.
5. **Chapters 3–5, endings, epilogue, badges, report, Gentle and Real.** Site link, a row in `_games-context.md`, and `_status.md`.

**Bots must show:**
- the steward bot is highest on VH in every one of 200 seeded runs;
- each misconception choice lowers VH;
- all 5 endings are reachable;
- every badge is earnable;
- the alert answer table holds.
