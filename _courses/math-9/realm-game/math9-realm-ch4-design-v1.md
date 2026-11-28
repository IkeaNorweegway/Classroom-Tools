# The Measure of the Realm — Chapter 4 Design v1
## "The Rising Water" · Linear relations · Sigil: Pathsight
*Written 2026-11-16 (board T-045), not built. Story: `math9-realm-story-v1.md`, §7 (Act II, Chapter 4). Same shape as `math9-realm-ch3-design-v1.md`; anything not said here works as in Chapters 1 to 3. The teacher's decisions (Q1 to Q12, `_realm-review/ch4-questions.md`) were all taken as recommended on 2026-11-17; each is marked **(Q n)** where it applies. The script (`math9-realm-ch4-script-v1.md`) is written next.*

**Chapter 4 opens Act II** (Riverholm, mentor Taddeus Quill). **It needs Chapter 3 built first:** Bridgecraft spots, the root box and the new bridge are used here.

> **Gate (games):** Outcomes: LR1–LR4. Model: a step-based story; every check is an exact value (a whole number, a fraction or a decimal), an equation typed into two boxes (y = □x + □), or points plotted on a graph; the rune breaks only when the prediction, test and fixes are right. Turn-based. Test hook included (`?debug=1`, `auto=right|second|wrong`, a `solve` on every panel).

**Read with:** `notes-packages/math-9/linear-relations/math9-linear-relations-notes-v1.md` (every quest matches one section), `_courses/math-9/_context.md` (depth ceiling: y = mx + b, graphing, slope as rise/run and as a rate, direct and partial variation, **no systems of equations**), `_games-context.md` (story engine rules).

**I can** (under the title): *I can show a steady change as a table, an equation, a graph and in words, find its slope as a rate, read y = mx + b, and tell direct from partial variation.*

---

## 1. What changed from the story bible

The notes have four sections. The bible's four quests were out of notes order (LR2/LR3, LR4, LR1, LR2), with no quest for the steepness trap ("a steeper line always has a bigger slope", a course misconception). Chapter 4 now has **the lesson plus one quest per notes section, in notes order, with LR2 split in two** **(Q1)**:

| Notes section | Code | In the game |
|---|---|---|
| 1 Patterns and the four representations | LR1 | The lesson (Taddeus's test basin); **The lock-keeper's table** |
| 2 Slope as rate of change | LR2 | **The market steps** (the bible's "when does the water reach the market?"); **The towpath ramps** (new: negative, zero and undefined slopes; steepness) |
| 3 The equation y = mx + b | LR3 | **The draining cistern** (moved here from LR2: "where does the line hit zero?" is the x-intercept, Section 3's misconception) |
| 4 Direct and partial variation | LR4 | **Two ferries** |
| 2 and 3 together | LR2, LR3 | The rune (the flood-gauge tower) |

Other changes:
- **The two ferries** keep the bible's prices. Ferry B's "5 coppers to board" becomes a **week token**: 5 coppers once, then 1 copper a crossing, so "partial" has a reason. Where the two cost the same is read **from the table or the graph only** (where the lines cross), not by setting the rules equal and solving, which is a system of equations and above the depth ceiling **(Q3)**.
- **The rune** keeps the bible's idea (the watch reads the start as the rate and thinks it has far longer than it does) with numbers that make it happen: start 0.1 m, rise 0.4 m an hour, wall top 4.1 m. True: 10 hours. The plate's: 37 hours **(Q4)**.
- **Roan Ashby walks with the apprentice** in Pell's old job: he says the tempting wrong idea first, as Pell did. That starts his arc ("maths is wizard stuff" → asks the hero to teach the watch in Act IV) **(Q2)**.
- **Spring.** The chapter opens months after the bridge, at the spring melt, the bible's flood season **(Q9)**.
- **New region.** Riverholm, two outdoor areas and three rooms, laid out now for all of Act II **(Q7)**.

When the questions are answered, the bible's Chapter 4 list is updated to match (as for Chapters 2 and 3).

---

## 2. Shape of the chapter

Notes order, with the soft gate before each new section, as in Chapters 1 to 3.

```
ch4_open (the North Road) → arrive → lesson4 → locks              (after notes Section 1)
gate:2 → market → ramps                                           (after Section 2)
gate:3 → cistern                                                  (after Section 3)
gate:4 → ferries → gauge (rune) → sigil4 → chapter_end4           (after Section 4)
```

| Part | Time | Save point |
|---|---|---|
| Opening, the road and the arrival | ~5 min | each step |
| Lesson | ~10 min | each step |
| Each quest (five) | 7–9 min | each step |
| Gauge tower to chapter end | ~20 min | each step; the rune saves at each stage |
| **Whole chapter** | **~75–80 min**, spread across the unit | |

**Modes, tries, the answer after the last try, the "third" tier:** as Chapter 1. **The hint button** is **Ask Taddeus**. (Orrin is in Riverholm with the apprentice; he still asks his own "why?" in the lines. The hint becomes Orrin's voice only after the Act II ending, bible §7.)

**Starting Chapter 4:** it opens when Chapter 3 is finished, with the "download your Chapter 3 report first" box. A class that starts the game here gets the **Act II recap** (six lines: the Measure, the Wardens, Orrin, the false runes, Morvane's name, "the river is rising"), makes the hero on the usual screen, and is lent **Balance, Growth and Bridgecraft**. The cat follows, named in the recap's name box (default "Soot"). The Emberdale hat is not lent. This is also the bible's strand-order fallback: a class that teaches Algebra first can start here **(Q12)**.

---

## 3. People of Chapter 4

| Person | Where | Role |
|---|---|---|
| **Taddeus Quill** | The Scale-Hall | Mentor; the lesson; his voice in quests away from the Hall; the sigil |
| **Orrin Vael** | Travels with the apprentice; at the gauge tower for the rune | Asks the predict and "why?" questions at the market and the rune |
| **Captain Roan Ashby** | Meets you at the gate, then follows you | Says the wrong idea first (Pell's old job) **(Q2)**; the market steps; the rune (it is his watch's plate) |
| **Bram Ostler** | Drives you to Riverholm; then the quay with his cart and horse | The towpath ramps |
| **Nell Brannock**, lock-keeper *(new)* | The Three-Mouth lock, The Three Mouths | The lock-keeper's table |
| **Hollis Fen**, cistern-warden *(new)* | The cistern-house, Riverholm | The draining cistern |
| **Tamsin Reed**, baker *(new)* | The ferry landing | Two ferries |
| **Dace** and **Perrin**, ferry-keepers *(new: one model, two colourings)* | The ferry landing, one each side | Two ferries (a line or two each) |
| **The cat** | Follows | — |
| **Sefa** | Not seen; one trace at the gauge tower (§7) **(Q10)** | — |

**Taddeus's lines:**
- First try right: *"Neat, and the units on. That is how it's done."* (After the first time he names the skill; per-quest praise goes in the script.)
- A wrong answer: *"Start, and step. Which number is where it starts, and which is how much it changes each time?"*

**New people, for the voxel pack** (bible ages and style as the Chapter 1 to 3 cast):
- **Nell Brannock:** a stocky woman of about sixty, weathered face, grey hair under a knitted cap, a navy oilskin coat over a cream jumper, high boots. Holds a long iron lock-key (a windlass). Clips `idle walk talk cheer`.
- **Hollis Fen:** a thin, tidy man of about thirty, pale, round spectacles, dark hair combed flat, a slate-grey waistcoat and white shirt, sleeves gartered, a ring of keys at the belt. Holds a ledger.
- **Tamsin Reed:** a young woman of about twenty-five, brown skin, black hair tied up in a scarf (rust red), a flour-dusted apron over a mustard dress, a basket of loaves on one arm.
- **Dace and Perrin:** one ferry-keeper model (a broad man, beard, rolled sleeves, a flat cap, a pole), coloured two ways: Dace in faded red, Perrin in green.

---

## 4. Opening: "The North Road" (~5 min, no maths)

1. **Spring at Brindle Ford.** The snow is going off the fields and the river in the gorge is loud. Orrin is on the new bridge with Bram's cart (a load of Highstead seed for the Riverholm market) **(Q9)**. Hesper and Pell see them off. Pell: *"Bring me back a square root. A big one."*
2. The apprentice walks over the bridge (their own Bridgecraft from Chapter 3) and up through Highstead to the **North Road** sign at the town's north edge. Talking to the sign: *"Go to Riverholm?"* (only after `rune3_broken`; it is the way back too) **(Q8)**.
3. Travel card: *"Four days down the North Road. The rivers are brown with snowmelt."*
4. **The Riverholm gate arch.** Three rivers meet below the city: the Greyrush, the Ashwater and the Millbourne. Canals, lock gates, water-wheels; over the roofs, the bronze arms of the Great Scales. **Roan Ashby** at the gate: *"Wizard business? Keeper Quill's in the Scale-Hall. The river's up a hand since dawn, so don't be long."* Taddeus has sent for them; Roan is told to show the apprentice the city, and is not pleased. *"Numbers are wizard stuff. I ring bells."*

Sets up: the rising water (every quest), Roan (the rune), the Great Scales (Chapter 5), Orrin uneasy near the floodgates (Act II ending).

---

## 5. The lesson: Taddeus's test basin (LR1)

**Setting:** the Scale-Hall. A glass-sided test basin with a bronze valve-wheel and a marked gauge. The Great Scales stand behind, still (Chapter 5).

**Worked example** (the Rule-of-Four panel, §12; the notes' worked example in Riverholm dress): the basin starts at **10 cm**, and each turn of the wheel adds **4 cm**. Taddeus fills each corner of the panel in turn:
- **Words:** "It starts at 10 cm and rises 4 cm every turn."
- **Table:** turns 0 to 4 → 10, 14, 18, 22, 26.
- **Equation:** *h = 4t + 10.*
- **Graph:** the five points, then the line through them.

*"Four ways of saying one thing. Get any one of them right and you can make the other three."*

**Roan's guess:** "So after 6 turns it's 6 lots of 14. Eighty-four."

**Self-explanation** (`T.ask`, key `lr1_lesson`; shuffled): *"Why do the table, the equation and the graph all show the same basin?"*

| Option | Right? | Feedback on a wrong pick |
|---|---|---|
| "Each one says: start at 10, add 4 every turn." | ✓ | — |
| "They don't: the graph shows more, because it's a picture." | ✗ | "The graph has the same points as the table, joined up. What does each one start at?" |
| "Because they all have the number 4 in them." | ✗ | "They do, but they all have 10 too. What do the 4 and the 10 each say?" |
| "The table is the real one; the others are guesses." | ✗ | "h = 4t + 10 gives every row of the table. Try t = 3." |

**Check 1** (`T.frac`, key `lr1_basin`): the depth after **6** turns: **34** cm. Named error 84: "That's 14 six times. The 10 is there once, at the start." Named error 24: "That's only the turns' water. The basin started at 10." Named error 60: "That's 6 × 10. The 10 is the start, not the step."

**Check 2** (`T.ask`, key `lr1_depends`): *"Which depends on which?"* Right: "**The depth depends on the turns. Turns are the independent variable, t; depth is the dependent variable, h.**" Wrong: "The turns depend on the depth"; "Neither, they're just numbers".

**`T.typed`** (id `lr1_roan`, at least 30 characters): *"Tell Roan, in your own words, what the 4 and the 10 mean in h = 4t + 10."* Kept for the report, not marked.

---

## 6. The help quests

Input kinds used below:
- **`T.frac`**: a typed exact value, as before (whole numbers, fractions, exact decimals; ¼ and 0.25 are the same answer).
- **Equation box** (new panel, §12): *letter* = [ ] *letter* + [ ], with the quest's own letters (d and t, C and n). Each slot takes a whole number, a fraction or a decimal, with a sign. A minus in the second slot shows as "− 2". Named errors are pairs (slope, start) **(Q5)**.
- **Graph panel** (new panel, §12): a grid with labelled axes. The student clicks to plot points from a table (they snap to the grid), the line draws through them, then the student picks two points on it, the rise-and-run step draws. In Gentle the step's rise and run are labelled and the student types the slope; in Real they type the rise, the run and the slope (the slope is the recorded value; build choice 2026-11-17, kept: Gentle's labels are the fading support). It can draw a second line (grey or a second colour) and mark where two lines cross **(Q6)**.

### 6.1 The lock-keeper's table (LR1) — Nell Brannock
- **Lead-in:** at the Three-Mouth lock, boats are queuing to get up out of the flood onto the high canal. Nell fills the lock chamber through a sluice, and her log for the last filling reads (minutes → depth in metres): **0 → 1.5 · 1 → 2.0 · 2 → 2.5 · 3 → 3.0 · 4 → 3.5**. *"The new lad wants a rule, not a log. Can you give him one?"*
- **Roan:** "Rule's easy. It starts at 0.5 and goes up 1.5."
- **Check 1** (`T.ask`, key `lr1_linear`): *"Is Nell's log a linear relation?"* Right: "**Yes. It goes up 0.5 m every minute, the same each time.**" Wrong: "Yes, because the numbers go up" (feedback: "1, 2, 4, 8 go up too. What makes it a line is going up by the *same* amount."); "No, because it doesn't start at 0" (feedback: "A line can start anywhere. Look at the steps between rows.").
- **Check 2** (equation box, key `lr1_rule`, **the pip**): *d* = **0.5** *t* + **1.5**. Named errors: (1.5, 0.5): "That starts at 0.5 and climbs 1.5 a minute. What was the depth at minute 0?" · (2, 1.5) or (2.0, 1.5): "2.0 is the depth at minute 1, not the climb. How much does it go up each minute?" · (0.5, 0): "That's an empty lock at minute 0. Nell's log says 1.5."
- **Check 3** (`T.frac`, key `lr1_full`): the lock is full at **6.0 m**. At what minute? **9**. Named error 12: "That's 6 ÷ 0.5, from an empty lock. It started at 1.5." Named error 4.5: "That's the metres still to fill. How many minutes, at half a metre a minute?" Named error 3: "That's 1.5 ÷ 0.5. Where does the 6 come in?" (Found by extending the table or counting steps: no equation solving.)
- **Check 4** (`T.ask`, key `lr1_upper`): Nell's log for the old upper lock, which leaks in through a crack that keeps widening: **0 → 1 · 1 → 2 · 2 → 4 · 3 → 8**. *"Same kind of rule?"* Right: "**No. The steps are 1, 2, 4: they double. That's a power of 2, like Hesper's seed, not a line.**" Wrong: "Yes, it goes up every minute"; "Yes, the rule is d = 2t" (feedback: "Try t = 3: 2 × 3 = 6, but the log says 8."). (Mixed review: PE1.)
- **Hint:** "Look at minute 0 first. Then look at how much the depth changes from one minute to the next."
- **Why:** "It starts at 1.5 m and climbs 0.5 m a minute, so d = 0.5t + 1.5. Check minute 4: 0.5 × 4 + 1.5 = 3.5."
- **Payoff:** Nell chalks *d = 0.5t + 1.5* on the lock-house door. *"Nine minutes to fill. I'll let the first boat in at eight."*

### 6.2 The market steps (LR2) — Roan Ashby, with Orrin
- **Lead-in:** the Low Market is on the quays of the Ashwater. The watch reads the market-steps gauge every hour. Two readings from this morning: at dawn (hour **0**) the river was **1.2 m**; at hour **4** it was **1.8 m**. The market floods at **2.4 m**.
- **Roan:** "It's 1.8 and the market's at 2.4. Point six to go. Plenty of time."
- **Check 1** (graph panel then `T.frac`, key `lr2_rate`, **the pip**): plot the two readings, the line draws, pick them, and the step shows a rise of 0.6 m over a run of 4 h. Slope: **0.15** m an hour. Named error 0.6: "That's the rise. Over how many hours?" Named error 4: "That's the run. Rise over run." Named error 6.67 (or 20⁄3): "That's hours per metre: run over rise. Rise over run gives metres per hour." Named error 0.45: "That's 1.8 ÷ 4, the whole depth. The river was already 1.2 m at dawn; only the climb counts."
- **Check 2** (`T.ask`, key `lr2_units`): *"What does 0.15 mean here?"* Right: "**The river climbs 0.15 m every hour.**" Wrong: "The river is 0.15 m deep"; "It takes 0.15 hours to climb a metre".
- **Check 3** (`T.frac`, key `lr2_again`): the hour-6 reading comes in: **2.1 m**. Roan: *"Use hours 4 and 6 and you'll get a different rate. Bet you."* Slope from hours 4 and 6: 0.3 ÷ 2 = **0.15**. Then a `T.ask` (not recorded): *"Is Roan right?"* Right: "**No. On a straight line, any two points give the same slope.**" Wrong: "Yes, it's speeding up"; "Yes, different points always give different slopes". (The notes' Section 2 misconception.)
- **Check 4** (`T.frac`, key `lr2_when`): Orrin: *"Then when does the market go under?"* Hour **8**. Named error 16: "That's 2.4 ÷ 0.15, from an empty river. It was 1.2 m at dawn." Named error 4: "Four hours after hour 4. What hour is that?" Named error 2: "That's 2.4 ÷ 1.2. The river climbs by adding, not by doubling." (By counting on from a reading, or by extending the graph: no equation solving.)
- **Hint:** "Two readings. How much did the river climb between them, and in how many hours?"
- **Why:** "From hour 0 to hour 4 it climbed 1.8 − 1.2 = 0.6 m. 0.6 ÷ 4 = 0.15 m an hour."
- **Payoff:** Roan's watch clears the Low Market by hour 7. At hour 8 the water is over the bottom step. Roan, watching it: *"Point one five. Huh."*
- **Mixed review:** dividing decimals (RN4).

### 6.3 The towpath ramps (LR2) — Bram Ostler
- **Lead-in:** Bram has to get his loaded cart from the Low Market (now underwater) up to the high street, then down to the ferry. His horse can pull up or hold back down any ramp **no steeper than ½** either way. Four ways off the quay:
  - the **cart ramp** up to the high street: rises **3 m** over **12 m**;
  - the **ferry ramp** down to the landing: from 6 m up to the landing, over **8 m** across;
  - the **sluice stair**: straight up the wall;
  - the **towpath** along the quay: flat.
- **Check 1** (`T.frac`, key `lr2_ramp`, **the pip**): the cart ramp's slope: **¼** (0.25). Named error 4: "That's run over rise. Rise over run." Named error 9: "That's 12 − 3. Slope divides." Named error 15: "That's the two added. Rise over run."
- **Check 2** (`T.frac`, key `lr2_down`): the ferry ramp, from (0, 6) to (8, 0): **−¾**. Named error ¾: "It goes down. What sign does the rise have?" Named error −4⁄3: "Run over rise. Flip it."
- **Check 3** (`T.ask`, key `lr2_steeper`): **Roan:** "−¾ is less than ¼. So the ferry ramp's the gentle one." Right: "**No. How steep a line is depends on the size of the slope: ¾ is steeper than ¼. The minus only says it goes down.**" Wrong: "Yes, −¾ is the smaller number" (feedback: "Smaller, yes. Gentler? Draw both: 6 down in 8 across, and 3 up in 12 across."); "They're the same steepness" (the course misconception's mirror).
- **Check 4** (`T.ask`, key `lr2_types`): *"And the stair and the towpath?"* Right: "**The towpath is flat: slope 0. The stair is straight up: there's no run, so its slope is undefined.**" Wrong: "Stair 0, towpath undefined"; "Both 0, nobody drives on them"; "Stair 1, it goes up 1 for 1".
- **Check 5** (`T.frac`, key `lr2_switch`): the ferry ramp is too steep, so Bram takes the switchback, which drops **6 m** over **15 m**: **−0.4** (−⅖). Can the horse take it? It's gentler than ½, so yes. Named error 0.4: "It goes down." Named error −2.5: "Run over rise."
- **Hint:** "Rise over run. Up is plus, down is minus. Then ask: how big is it, ignoring the sign?"
- **Why:** "The cart ramp rises 3 m over 12 m: 3 ÷ 12 = ¼. Gentler than ½, so the horse can take it."
- **Payoff:** Bram goes up the cart ramp and down the switchback. *"The long way round's the quick way, with a load."*

### 6.4 The draining cistern (LR3) — Hollis Fen
- **Lead-in:** under the cistern-house is the clean-water cistern for the whole Low Town. If the flood gets in, the water's spoiled for months. Hollis is pumping it up into the high tanks first. His pump-rule, on a slate: ***d* = −1.5*t* + 6** (depth in metres, *t* in hours).
- **Roan:** "Six. It's empty in six hours, it says so."
- **Check 1** (`T.ask`, key `lr3_read`): *"What do the −1.5 and the 6 mean?"* Right: "**It starts 6 m deep and falls 1.5 m every hour.**" Wrong: "It falls 6 m an hour for 1.5 hours"; "It's empty after 6 hours"; "It starts at 1.5 m and falls 6".
- **Check 2** (`T.frac`, key `lr3_empty`, **the pip**): when is it empty? **4** hours. Named error 6: "That's the depth at the start, where the line meets the depth axis. When is the depth 0?" Named error 9: "That's 6 × 1.5. How many 1.5s are there in 6?" Named error 0.25: "That's 1.5 ÷ 6. Flip it." Named error −4: "Hours from now can't be negative. How many 1.5 m falls take 6 m to 0?"
- **Check 3** (`T.ask`, key `lr3_intercepts`): Hollis's ledger says *"y-intercept: 4 hours (when it hits nothing)."* Right: "**No. 4 hours is where the line crosses the time axis, the x-intercept, when the depth is 0. The y-intercept is 6 m, the depth at hour 0.**" Wrong: "Yes, the intercept is where it hits zero"; "No, the y-intercept is −1.5". (The notes' Section 3 misconception.)
- **Check 4** (equation box, key `lr3_findb`): the small cistern falls **0.5 m an hour**, and after **2 hours** it is **3 m** deep. Its rule: *d* = **−0.5** *t* + **4**. Named errors: (−0.5, 3): "3 m is after 2 hours, not at the start. What was it 2 hours ago?" · (0.5, 4): "It's falling." · (−0.5, 2): "That's 3 − 1, two hours on. The start is two hours back: 3 + 1."
- **Hint:** "In y = mx + b, b is where the line starts (x = 0). The line hits zero somewhere else: set the depth to 0."
- **Why:** "It falls 1.5 m an hour from 6 m: 6 ÷ 1.5 = 4 hours to empty. That's the x-intercept, (4, 0). The y-intercept is (0, 6)."
- **Payoff:** the cistern is empty, the high tanks full, an hour before the water reaches the cistern-house door. Hollis corrects the ledger in red. *"Intercepts. I'll never mix them up again. I will, but not today."*
- **Mixed review:** dividing by a decimal (RN4); a negative rate (Balance's idea, RN2).

### 6.5 Two ferries (LR4) — Tamsin Reed
- **Lead-in:** with the market steps underwater, Tamsin bakes in the high town and sells across the Ashwater, so she crosses every day. Two ferries:
  - **Dace's:** 2 coppers a crossing.
  - **Perrin's:** a week token, 5 coppers, then 1 copper a crossing.
- **Tamsin:** "Perrin's has a token, so it's dearer. Everybody knows that."
- **Check 1** (equation box, key `lr4_rule`, **the pip**): Perrin's cost for *n* crossings: *C* = **1** *n* + **5**. Named errors: (5, 1): "That's 5 coppers a crossing and a 1-copper token. Which one is paid once?" · (6, 0): "That's 6 every crossing. The token is paid once a week." · (1, 0): "The token's still 5, even before the first crossing."
- **Check 2** (`T.ask`, key `lr4_direct`): *"Which ferry's cost is a direct variation?"* Right: "**Dace's: C = 2n. No crossings cost nothing, and the cost is always 2 × the crossings. Its line goes through (0, 0).**" Wrong: "Both: the cost goes up with the crossings" (the notes' Section 4 misconception; feedback: "Both go up. But what does Perrin's cost for 0 crossings?"); "Perrin's, because it has a fixed part".
- **Check 3** (typed value, key `lr4_same`): both rules as tables (0 to 8 crossings), plotted as two lines. *"For how many crossings do they cost the same?"* **5** (10 coppers each), where the lines cross and the tables meet. Named error 2.5: "That's 5 ÷ 2. Look along the table: where are the two costs equal?" Named error 10: "10 is the cost there. How many crossings?" (From the table or the crossing point only **(Q3)**.) Prompt opens "Read the graph or the table." The crossing is marked only after the answer. **Why (this check only):** "At 5 crossings, Dace costs 2 × 5 = 10 and Perrin costs 5 + 5 = 10."
- **Check 4** (`T.frac`, key `lr4_week`): Tamsin crosses **8** times a week. What does the cheaper ferry cost her? **13** coppers (Perrin's; Dace's is 16). Named error 16: "That's Dace's. Which is cheaper past 5 crossings?"
- **Check 5** (`T.ask`, key `lr4_three`): her brother crosses **3** times a week. Which ferry? Right: "**Dace's: 6 coppers against Perrin's 8. Under 5 crossings, the token doesn't pay.**" Wrong: "Perrin's, it's always cheaper"; "Either, they're the same".
- **Hint:** "What does each ferry cost for 0 crossings? Then what does each crossing add?"
- **Why:** "Perrin's is 5 to start and 1 a crossing: C = n + 5. Dace's is 2 a crossing and nothing to start: C = 2n."
- **Payoff:** Dace and Perrin, who have not spoken in years, paint one sign together: *"Under 5 crossings: Dace. Over 5: Perrin. At 5: either."* Tamsin buys a token.

---

## 7. The false rune: the flood-gauge tower (LR2 + LR3)

**Where:** the Three Mouths, at the flood-gauge tower on the Greyrush, the river that floods the Low Town first. The watch's warning plate is bolted to the tower: the rule the watch uses to know when to ring the flood bell. The floodwall below the Low Town is **4.1 m** high. The watch rings the bell 10 hours before the water reaches the top.

**The plate, re-carved under grey lines:**

*Greyrush gauge · **Level h = 0.1t + 0.4** · Rise: 0.1 m an hour · Start: 0.4 m · Wall (4.1 m) reached: hour 37*

(Check: 0.1 × 37 + 0.4 = 4.1. The true rule is h = 0.4t + 0.1, which reaches 4.1 m at hour 10.)

Roan: *"That's our plate. By that, we ring the bell tomorrow afternoon."* Orrin: *"And this morning's readings?"* The watch's log, chalked on the tower door: **hour 0 → 0.1 m · hour 1 → 0.5 m · hour 2 → 0.9 m.**

Beside the grey carving, scratched small and recent, a **question mark**. *(Sefa's trace, §7 end **(Q10)**.)*

**The panel** (`T.box("rune4", …)`, three stages, each saved):

**Stage 1 · Predict** (`T.ask`, key `rune4_predict`). Orrin: *"Before you touch it. The plate says the river rises 0.1 m an hour. Is that right, too slow or too fast?"*
- Right: "**Too slow. The log goes up 0.4 m every hour. 0.1 is where it started.**"
- Wrong: "Right: 0.1 is the first number in the log, so it's the rate" (the rune itself); "Too fast: it only rose 0.1 by hour 0"; "It rises 0.5 an hour, the hour-1 reading".

**Stage 2 · Test** (the graph panel). Plot the three readings; the line draws. Pick two points: rise **0.4**, run **1**, slope **0.4**. Read where the line meets the level axis: **0.1**. Then the plate's line (*h* = 0.1*t* + 0.4) is drawn beside it in grey, shallow, reaching 4.1 m off the right edge of the panel; the true line reaches it at hour **10**, marked with a gold tick. (Pathsight's first glimmer: the true line glows a little past the last reading.)

**Stage 3 · Explain and fix.**
- `T.ask` (key `rune4_explain`):
  - ✓ "The plate swapped them. The slope, 0.4 m an hour, is how fast it climbs: rise over run. The y-intercept, 0.1 m, is where it started. The watch used the start as the rate."
  - ✗ "The plate is right: the slope is where the line starts." (the rune; feedback: "Your test found 0.4 for rise over run, and 0.1 where the line meets the axis. Which did the plate call the rise?")
  - ✗ "The slope is 0.5, the reading at hour 1." (feedback: "0.5 is a level, not a change. How much did it change from hour 0 to hour 1?")
  - ✗ "It doesn't matter which is which; it's the same two numbers." (feedback: "Look at the two lines on the panel. One reaches the wall at hour 10, the other at hour 37.")
- `T.typed` (id `rune4_why`, at least 40 characters): *"Roan wants it in plain words for the watch. What does the 0.4 tell you, and what does the 0.1 tell you?"*
- **Fix 1** (`T.frac`, key `rune4_fix`): how many hours until the water reaches the top of the 4.1 m wall? **10**. Named errors: 37: "That's the plate's number." · 41: "That's 4.1 ÷ 0.1, the plate's rate." · 10.25: "That's 4.1 ÷ 0.4, from an empty river. It started at 0.1." · 4: "That's metres still to climb. How many hours at 0.4 an hour?"
- **Fix 2** (the transfer check; equation box, key `rune4_fix2`): the Ashwater's plate, same hand: *"Rise: 0.2 m an hour · Start: 0.3 m"*. Its log: **hour 0 → 0.2 m · hour 2 → 0.8 m**. Write the true rule: *h* = **0.3** *t* + **0.2**. Named errors: (0.2, 0.3): "That's what the plate says." · (0.6, 0.2): "0.6 is the climb in 2 hours. How much an hour?" · (0.4, 0.2): "0.8 ÷ 2 counts the start too. Only the climb counts: 0.8 − 0.2."

**Losing:** as before. Two wrong fixes in Real (three in Gentle) and the rune **flares**: the grey lines thicken, the bell-rope frays grey, and brown water slops over the lowest quay; the panel closes. Orrin's one question: *"Which number tells you how fast: where it starts, or how much it climbs each hour?"* It starts again from Stage 3. After a second loss Taddeus's worked basin (h = 4t + 10) is shown beside the gauge, the result is recorded as "later", and the rune breaks.

**Breaking it:** the carving cracks with a gold flash and re-cuts itself: *h = 0.4t + 0.1 · Rise 0.4 m an hour · Start 0.1 m · Wall reached: hour 10.* Roan rings the bell himself. A short montage card: sandbags on the quays, boats tied high, the Low Town carried up the ramps. *"Ten hours later, in the dark, the Greyrush reaches the top of the wall, and stops there."* Roan: *"Ten hours. The plate gave us thirty-seven."* Orrin: *"It would have kept giving you thirty-seven, right up until the wall went."*

**Sefa (Q10):** no meeting. The scratched question mark beside the rune is a prop. If the student talks to it: *"Someone scratched this here, after the carving. Small, as if they didn't want to be seen asking."* `T.remember` `sefa_ch4_mark`. If `sefa_ch2` was `call` or `chip`, Orrin adds: *"Someone in grey is having doubts."*

---

## 8. The Pathsight sigil

*See a steady change as a glowing line, and see where it goes next.*

**Earning it (`sigil4`):** in the Scale-Hall, the morning after the flood crest. Taddeus: *"You saw the line before the water did. That's Pathsight. Wardens used to stand on the gauge towers with it."* Banner, the sigil drawn in river-blue and gold on the apprentice's palm, confetti, a line in the Journal. (After the rune, as in Chapters 1 and 2.)

**Using it.** At a Pathsight spot (a blue-gold marker: a short line with an arrow and two dots) something moves or changes steadily: a drifting barge, a draining lock, a tide over steps, a line of stepping marks in the mist. The panel shows a small table or graph of it. Three kinds, seeded per spot and visit:

| Kind | Example | Answer | Practises |
|---|---|---|---|
| **Ahead** | "The barge is 3 m off the quay and drifts 2 m further out each count. Where is it at count 6? Step on when it gets there." | **15** | LR1, LR3 (use the rule) |
| **When** | "The lock steps are under 3.5 m of water. It falls 0.5 m a minute. At what minute do the steps clear?" | **7** | LR3 (x-intercept) |
| **Rule** | "Two glowing marks: (0, 2) and (4, 10). Give the line, so the rest of the path lights up." | ***y* = 2*x* + 2** | LR2, LR3 |

- Numbers: whole-number counts and minutes; slopes whole, halves or quarters; about one seed in three has a negative slope (Balance's negative rates in the bible's reuse map).
- **Wrong:** the barge comes to rest somewhere else ("The barge drifts past the mark."), the steps stay under ("Still under water."), or the path lights up crooked into the canal ("The light runs off into the water."). Try again.
- After 3 wrong tries the answer is shown and the spot works anyway.

**Charge.** As before, **five pips** (one per quest's pip check: `lr1_rule`, `lr2_rate`, `lr2_ramp`, `lr3_empty`, `lr4_rule`) **(Q1)**. Pips come back from gold rings (a Pathsight spot solved on the first try) and second looks (§8.1). **All five pips** open the chapter's secret **(Q11)**: Pathsight shows a hidden line of drowned steps down the side of the Greyrush floodgate. At the bottom, on the old floodgate pier, a column of flood-marks cut into the stone, years and heights, and at the highest mark, very old: a Warden's square-and-circle and *O.V.*, and beside it, smaller, *"held."* (`T.remember` on Orrin: `orrin_floodmark`. Journal: "On the floodgate pier: the highest flood ever cut, and beside it O.V., held.") It foreshadows the Act II ending (Orrin holding the floodgates) without anyone saying so.

### 8.1 Second looks

Rules as Chapter 1 §8.1. They open once the gauge is fixed (`rune4_broken`) and stay open after the chapter end.

| Quest (pip key) | A | B | C |
|---|---|---|---|
| Lock `lr1_rule` (table, minutes 0–3) | 2, 2.5, 3, 3.5 → **d = 0.5t + 2** | 0, 0.75, 1.5, 2.25 → **d = 0.75t + 0** | 4, 3.5, 3, 2.5 → **d = −0.5t + 4** |
| Market `lr2_rate` (two readings) | (0, 0.8), (5, 1.8) → **0.2** | (2, 1.0), (6, 2.0) → **0.25** | (0, 3.0), (4, 2.2) → **−0.2** |
| Ramp `lr2_ramp` | rises 2 over 10 → **⅕** | rises 4 over 6 → **⅔** | drops 5 over 20 → **−¼** |
| Cistern `lr3_empty` | d = −2t + 9 → **4.5** | d = −0.5t + 3 → **6** | d = −0.25t + 2 → **8** |
| Ferry `lr4_rule` | a week token of 4, then 3 a crossing → **C = 3n + 4** | a week token of 6, then ½ a crossing → **C = 0.5n + 6** | no token, 4 a crossing → **C = 4n + 0** |

Named errors follow the originals:
- Lock: slope and start swapped (A (2, 0.5); B (0, 0.75); C (4, −0.5)); the minute-1 depth as the slope (A 2.5, C 3.5; not B, where the minute-1 depth 0.75 is the answer).
- Market: rise only (1.0, 1.0, −0.8); run over rise (5, 4, −5); the sign dropped (C: 0.2).
- Ramp: run over rise (5, 3⁄2, −4); the sign dropped (C: ¼).
- Cistern: the y-intercept (9, 3, 2); start × rate (18, 1.5, 0.5); rate ÷ start (2⁄9, ⅙, ⅛).
- Ferry: swapped (A (4, 3); B (6, 0.5); C (0, 4)); token added to each crossing (A (7, 0); B (6.5, 0)).

B's lock rule (0.75t + 0) and C's ferry rule (4n + 0) are direct variations on purpose: the second look asks "direct or partial?" after them (not recorded). All variants to be checked by hand and in `test_realm` before the build (no named error equals its answer).

**Places Pathsight opens:**

| Spot | Area | Kind | Opens | Later use |
|---|---|---|---|---|
| The drifting barge | Riverholm, the Low Canal by the cistern-house | Ahead | A short cut across the canal to the ferry landing | — |
| The drowned lock steps | The Three Mouths, below the lock | When | The towpath under the lock to the far side of the Millbourne | Ch 5: the sealed lock gates |
| The mist path | The Three Mouths, the Greyrush bank | Rule | A path along the river to the gauge tower without the long way round | — |
| The floodgate steps | The Three Mouths, the Greyrush floodgate (needs 5 pips) | Rule | The secret | Act II ending |

**Old sigils in Riverholm (spaced practice, bible §11):**
- **Bridgecraft:** two canal crossings (the bible's "canal crossings"), Span and Drop, with fresh numbers. One is on the way to the cistern-house, so it is used in the story (a Bridgecraft spot inside the story, as Growth's vault vine in Chapter 3).
- **Balance:** an ice-jam on the Millbourne (spring ice): thaw it by an exact amount to open the upper towpath (RN2, RN3).
- **Growth:** one vine up the old city wall to a lookout over the three rivers (optional).
- The Emberdale spots stay live, reached by the North Road (§4, **(Q8)**).

---

## 9. Chapter end (`chapter_end4`)

1. In the Scale-Hall, after the sigil, Taddeus walks the apprentice to the Great Scales. The two great pans hang level, but one arm has a hairline grey crack. *"The Scales balance the three rivers. Someone has been near them. Next time, you learn to balance anything."* (Chapter 5.)
2. Roan, at the hall door: *"The watch wants the new plate explained. By someone who isn't me."* The apprentice: one `T.choose` (remembered, not a check): **"I'll explain it." / "You explain it, Captain. You can."** Roan's reply to the second: *"…Point four an hour. Start at point one. Right."* (`T.remember` `roan_ch4`, for his Act IV turn.)
3. Orrin, alone with the apprentice on the floodgate walk, looking at the gates: *"I've stood here before. A long time ago."* He says no more. If `orrin_floodmark` is remembered, the apprentice can ask (`T.choose`, not a check): **"The flood-mark with your initials…" / say nothing**. Orrin: *"Another time."*
4. `""`: "End of Chapter 4: The Rising Water." Then the report.

---

## 10. Places

**Riverholm is a new region (Q7):** two 60 × 46 outdoor areas and three rooms, laid out now for all of Act II so Chapters 5 and 6 add to them, not move them.

| Area | What's there | Chapter 4 use | Later (Ch 5–6) |
|---|---|---|---|
| **Riverholm** (the city) | The gate arch (west edge, from the North Road); the Low Market quays on the Ashwater with the market-steps gauge; the cart ramp, the ferry ramp, the switchback, the sluice stair; the ferry landing and both ferries; the cistern-house; the high street; the Scale-Hall's front; the Low Canal | Arrival; market; ramps; cistern; ferries; the barge spot | The flooded gardens, the market square widened, the new dock (Ch 6) |
| **The Three Mouths** (upstream, where the rivers meet) | The Three-Mouth lock and Nell's lock-house; the old upper lock; the flood-gauge tower on the Greyrush; the Greyrush floodgate and pier; the Millbourne towpath; the mist path | Locks; the rune; the lock-steps, mist and floodgate spots | The sealed lock gates, the floodgate seal (Ch 5); the Act II ending |

| Room | Where | Use |
|---|---|---|
| **The Scale-Hall** | Riverholm high street | The lesson (test basin); the sigil; the chapter end; the Great Scales (Ch 5 lesson, Act II ending) |
| **The cistern** | Under the cistern-house | The draining cistern |
| **Nell's lock-house** | The Three Mouths | Nell's log on the wall (optional to enter) |

**Flags that change the map:** the Low Market quay tiles are underwater after `market_done` (the flood is rising) until `rune4_broken` plus the crest scene, then wet but walkable; the Low Town sandbags after the rune; the lock-steps towpath only by Pathsight; the gauge-tower plate re-cut after the rune.

**New models (a Riverholm pack, blender-models):** stone quay walls and steps, canal water tiles (still and running), lock chamber with two gates and a sluice, a lock-house, the flood-gauge tower (stone, with a marked gauge staff and a bell), the warning plate (grey-carved and re-cut), floodwall and floodgate with pier and flood-marks, the cistern-house and cistern interior (pump, ladder, depth staff), two ferry boats and a ferry sign, cart ramp and switchback, a water-wheel, city houses (stone, bronze-green roofs), the Scale-Hall (front, and the hall interior with the test basin and the Great Scales), the Riverholm gate arch, sandbags, the North Road sign, Pathsight markers. **New people (voxel-people):** Nell, Hollis, Tamsin, the ferry-keeper (two colourings).

**Area rules kept:** as Chapter 1 §9. `test_nav` with the market dry and flooded, each Pathsight spot open and shut, both Bridgecraft canal spots, the Balance ice-jam, and the floodgate steps before and after 5 pips.

---

## 11. Report

| Row | From |
|---|---|
| First try by code: LR1 (lesson, basin, depends, linear?, lock rule, full, upper lock), LR2 (market rate, units, again, when, ramp, down-ramp, steeper, types, switchback), LR3 (read, empty, intercepts, find b, rune fix), LR4 (ferry rule, direct, same, week, three), LR2 + LR3 (rune predict, rune fix 2) | `Story.record` keys above |
| "In my own words": what the 4 and 10 mean, for Roan; what the 0.4 and 0.1 mean, for the watch | `T.typed` ids `lr1_roan`, `rune4_why` |
| The rune: predicted right? broke on the first attempt or after a flare? | rune stages |
| Pathsight charge (0–5 pips): from first tries, gold rings and second looks; spots solved | sigil state |
| Balance, Growth and Bridgecraft spots solved in this chapter | sigil state |
| Mode (Gentle or Real), time played | engine |

One chapter at a time, as before. Not recorded: Roan's "different points" question, the second-look "direct or partial?". Report labels by key go in the script.

---

## 12. Evidence check (Tier 1 unit: all five)

| Checklist item | Where in Chapter 4 |
|---|---|
| Produce from memory | Every slope, intercept, time and cost is **typed** (`T.frac`); rules are **typed** into the equation box; points are **plotted** on the graph panel; the two typed explanations |
| Explain or justify | The lesson's self-explanation; "what does 0.15 mean?"; "is Roan right about different points?"; steepness against sign; the intercepts in Hollis's ledger; direct or partial; the prediction and explanation at the rune; the rune's typed reason |
| Prior content mixed in | Doubling log in the upper lock (PE1); dividing decimals and negative rates (RN2, RN4); Balance, Growth and Bridgecraft spots in Riverholm; the Emberdale spots still live |
| Formative signal | The report by LR code; named errors say which wrong rule was used (start and step swapped, run over rise, the sign dropped, the y-intercept as "when it hits zero", the start forgotten) |
| Worked example before practice | Taddeus's basin in all four forms before the first check; the rise-and-run step drawn on the graph panel before the slope is typed; each quest's *why* line after the last try; the worked basin after a second rune loss |

**Rule of Four** (course context: linear relations appear in all four forms): words (every lead-in, the typed explanations), tables (Nell's log, the ferry tables, the gauge log), equations (equation box: lock, cistern, ferry, rune), graphs (graph panel: market, ferries, rune; Pathsight).

---

## 13. What the build needs

**Reuse:** everything Chapters 1 to 3 use (`T.frac`, `T.ask`, `T.typed`, `T.choose`, `T.box`, the soft gate, second looks, sigil spots, the chapter picker, the report, the start-here path). The "third" tier applies to the new panels too.

**New pieces:**

| Piece | What it does | Test-player move |
|---|---|---|
| Equation box (Realm panel) | *letter* = [ ] *letter* + [ ], letters from the caller; each slot a signed whole number, fraction or decimal (0.5 = ½); right if both match exactly; named errors as (m, b) pairs; "− 2" shown for a negative start | right / second / wrong like `frac` |
| Graph panel (Realm panel) | Axes with labels and steps from the caller; click to plot points (snap to grid; wrong spot: "That point isn't in the table."); the line draws when all are plotted; pick two points for the rise-and-run step, then type the slope (in Real also the rise and run; in Gentle they are labelled). can draw a second line (grey or a second colour) and mark where two lines cross; can extend the line past the last point (Pathsight glow) | plots every point, picks two, types the slope (and the rise and run in Real); or the named wrong value |
| Rule-of-Four panel (Realm panel) | Four corners (words, table, equation, graph) filled in turn for the lesson; the graph corner reuses the graph panel's drawing | steps through |
| Pathsight spots | A fourth sigil kind: Ahead, When, Rule; `spot_numbers`, `spot_judge`; Rule uses the equation box; state in flags and `S.lr` | types the value or the rule |
| Riverholm region | Two areas and three rooms (`maps.gd`), the North Road travel between Highstead and the gate arch, both ways | — |
| Map change on a flag | The Low Market quays flooded after `market_done`, wet after the crest | — |
| Chapter 4 | `ch4.gd` (answers, variants, judges), the picker's fourth entry, the Act II start-here path with three lent sigils and the six-line recap | `chapter=4` |

**Tests** (headless Godot, added to `test_realm.gd`):
- An answer table for every check and every second-look variant: no option or named error marked wrong gives the right value; every equation-box pair checked exactly.
- The equation box: decimals and fractions as the same value, signs, a missing slot, every named pair.
- The graph panel: every table's points plot, the slope from any two of them matches, the crossing point of the ferry lines is (5, 10).
- Pathsight spots: for every seed, the answer is exact; one more and one less are wrong; Rule seeds give a whole or half-unit line.
- The full chapter by `auto=right|second|wrong`, Gentle and Real, two rune losses, and starting at Chapter 4 with no save.
- Save, stop and resume at each rune stage (by hand, as T-038).
- `test_nav` as §10.

---

## 14. Open points

Build open points 1–7 signed off 2026-11-27: 1–6 as built (point 6 is the Gentle-labels / Real-types split in §6); 7: the two-line graph is built for `lr4_same` (§6.5 Check 3). Issues R-021 to R-025 as the manager fixed them.

Q1–Q12 were answered on 2026-11-17, all as recommended; this design is written with option (a) of each. The script (`math9-realm-ch4-script-v1.md`) is written next, then the bible's Chapter 4 list is updated to match.
