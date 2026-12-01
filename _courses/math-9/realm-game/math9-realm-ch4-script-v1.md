# The Measure of the Realm — Chapter 4 Script v1
## "The Rising Water" · the lines, step by step
*Written 2026-11-17 for the build (board T-045). Goes with `math9-realm-ch4-design-v1.md`: the design has every check, answer, option, named error, hint and "why" line; this file has the story lines around them, in step order, plus the feedback, praise and labels the build needs. Where both give a line, they match. Speaker `""` is the narrator. `{name}`, `{they}`, `{them}`, `{their}`, `{cat}` as in Chapters 1 to 3. A `/` between quoted lines means a new box. Narrator boxes stay under about 25 words.*

**Teacher's answers (2026-11-17, Q1–Q12 in `_realm-review/ch4-questions.md`):** all as recommended. Lesson (LR1) plus five quests in notes order — the lock-keeper's table, the market steps, the towpath ramps, the draining cistern, two ferries — for five pips; Captain Roan Ashby follows the apprentice and says the wrong idea first; the ferries' "when do they cost the same?" is read from the table or the graph only; the rune's numbers are the true h = 0.4t + 0.1 against the plate's h = 0.1t + 0.4 on a 4.1 m wall; equations are typed into a two-box equation panel; the student plots points, picks two and types the slope, typing the rise and run too in Real (Gentle labels them); Riverholm is two outdoor areas and three rooms, laid out now for all of Act II; the North Road runs both ways and Emberdale stays open; the chapter is set in spring; Sefa is not seen (a question mark and one remembered line); the five-pip secret is the drowned floodgate steps; a start-here class gets the six-line Act II recap and lent Balance, Growth and Bridgecraft.

Speaker ids: `taddeus`, `orrin`, `roan`, `bram`, `nell`, `hollis`, `tamsin`, `dace`, `perrin`, and `""`. Sefa does not speak.

---

## 0. Starting at Chapter 4 with no save (`ch4_recap`)

After the hero is made:
- `""`: "The Measure of the Realm: the old magic of gold lines, that a few can see and fewer can mend."
- `""`: "The Wardens keep it. You, {name}, have mended three false runes and earned Balance, Growth and Bridgecraft."
- `""`: "Orrin Vael, a Warden, walked the whole of Emberdale with you."
- `""`: "One hand carved every false rune: Morvane, a student once, who would not wait for the why."
- `""`: "Winter is over, months after the bridge. The fields are bare. And the river is rising."
- Name box: "Name the cat" (default "Soot").
- `""`: "{cat} follows you still, up the North Road to Riverholm."
- Journal: "Lent Balance, Growth and Bridgecraft, I set out for Riverholm with Orrin. The river is rising."

Then `arrive` as below.

## 1. The North Road (`ch4_open`)

- `""`: "Spring at Brindle Ford. The snow is going off the fields, and the river in the gorge is loud."
- `""`: "Orrin is on the new bridge with Bram's cart — a load of Highstead seed for the Riverholm market."
- `""`: "Hesper and Pell see you off from the bridge."
- pell: "Bring me back a square root. A big one."
- Goal: "Walk up through Highstead to the North Road sign at the town's north edge."
- At the North Road sign, talking to it asks: "Go to Riverholm?" (only once `rune3_broken`); the sign is the way back too.
- Travel card: "Four days down the North Road. The rivers are brown with snowmelt."
- Journal: "We left Emberdale for Riverholm in the spring melt. Four days down the North Road."

## 2. Arrival (`arrive`)

- `""`: "The Riverholm gate arch. Three rivers meet below the city: the Greyrush, the Ashwater and the Millbourne."
- `""`: "Canals, lock gates, water-wheels; over the roofs, the bronze arms of the Great Scales."
- roan: "Wizard business? Keeper Quill's in the Scale-Hall. The river's up a hand since dawn, so don't be long."
- `""`: "Taddeus has sent for you. Roan has to show you the city, and he is not pleased."
- roan: "Numbers are wizard stuff. I ring bells."
- Goal: "Follow Roan to the Scale-Hall on the high street."
- Journal: "Riverholm. Taddeus Quill waits in the Scale-Hall. Captain Roan Ashby is not impressed by wizard stuff."

## 3. The lesson: Taddeus's test basin (`lesson4`)

- `""`: "The Scale-Hall. A glass-sided test basin with a bronze valve-wheel and a marked gauge. Behind it, the Great Scales stand still."
- taddeus: "Every steady change says one thing, four ways. Watch."
- (Rule-of-Four panel, as design §5: the basin starts at 10 cm, each turn adds 4 cm. Taddeus fills words, table, equation h = 4t + 10, graph.)
- taddeus: "Words, a table, an equation, a graph. Four ways of saying one thing." / "Get any one of them right and you can make the other three."
- roan: "So after 6 turns it's 6 lots of 14. Eighty-four."
- taddeus: "Why do the table, the equation and the graph all show the same basin?" → `lr1_lesson`
- taddeus: "The basin after 6 turns?" → `lr1_basin`
- taddeus: "Which depends on which?" → `lr1_depends`
- taddeus: "Tell Roan, in your own words, what the 4 and the 10 mean in h = 4t + 10." → `lr1_roan` (typed, at least 30 characters)
- Journal: "Four ways of saying one change: words, a table, an equation and a graph. h = 4t + 10 starts at 10 and climbs 4 every turn."

## 4. Gates

Chapter 1's gate, with these section names: 2 "Slope as rate of change", 3 "The equation y = mx + b", 4 "Direct and partial variation". Taddeus's waiting line and the "I've done the notes" choice are Chapter 1's words unchanged. The hint button is **Ask Taddeus**.

## 5. The lock-keeper's table (`locks`) — Nell Brannock, with Roan

- Goal: "The lock-keeper Nell Brannock is at the Three-Mouth lock."
- `""`: "Boats are queuing to get up out of the flood onto the high canal. Nell fills the lock chamber through a sluice."
- `""`: "Her log for the last filling reads (minutes → depth in metres): 0 → 1.5, 1 → 2.0, 2 → 2.5, 3 → 3.0, 4 → 3.5."
- nell: "The new lad wants a rule, not a log. Can you give him one?"
- roan: "Rule's easy. It starts at 0.5 and goes up 1.5."
- nell: "Is the lad's log a straight line at all?" → `lr1_linear`
- nell: "Then give him the rule. Depth is d, minutes are t." → `lr1_rule` (equation box, the pip)
- nell: "The lock is full at 6.0 m. What minute is that?" → `lr1_full`
- `""`: "Nell shows you the old upper lock's log, from a crack that keeps widening: 0 → 1, 1 → 2, 2 → 4, 3 → 8."
- nell: "Same kind of rule?" → `lr1_upper`
- Payoff. `""`: "Nell chalks d = 0.5t + 1.5 on the lock-house door."
- nell: "Nine minutes to fill. I'll let the first boat in at eight."
- Journal: "The lock fills at half a metre a minute from 1.5 m: d = 0.5t + 1.5. The leaking upper lock doubles, so it is no line."

## 6. The market steps (`market`) — Roan Ashby, with Orrin

- Goal: "Roan is reading the Low Market's gauge on the quays of the Ashwater."
- `""`: "The watch reads the market-steps gauge every hour. This morning at dawn the river was 1.2 m; at hour 4 it was 1.8 m. The market floods at 2.4 m."
- roan: "From dawn 1.2, at hour four 1.8, and the market's at two four. Point six to go. Plenty of time."
- orrin: "Plot the two readings from this morning, and find how fast it climbs." → `lr2_rate` (graph panel, the pip)
- orrin: "What does that 0.15 mean, here?" → `lr2_units`
- `""`: "The hour-6 reading comes in: 2.1 m."
- roan: "Use hours 4 and 6 and you'll get a different rate. Bet you." → `lr2_again`
- roan: "Is that a different rate, then?" → the unrecorded `T.ask`
- orrin: "Then when does the market go under?" → `lr2_when`
- Payoff. `""`: "Roan's watch clears the Low Market by hour 7. At hour 8 the water is over the bottom step."
- roan: "Point one five. Huh."
- Journal: "The river climbed 0.6 m in 4 hours: 0.15 m an hour. It will reach the market's 2.4 m at hour 8."

## 7. The towpath ramps (`ramps`) — Bram Ostler, with Roan

- Goal: "Bram Ostler has his loaded cart on the quay of the Low Market."
- `""`: "The market is going under, so Bram has to get his cart from the quay up to the high street, then down to the ferry. His horse can pull up or hold back any ramp no steeper than ½ either way."
- bram: "Four ways off the quay: the cart ramp up, the ferry ramp down, the sluice stair, and the towpath."
- bram: "The cart ramp rises 3 m over 12 m. Its slope?" → `lr2_ramp` (the pip)
- bram: "The ferry ramp drops from 6 m up to the landing, 8 m across. Its slope?" → `lr2_down`
- roan: "−¾ is less than ¼. So the ferry ramp's the gentle one."
- bram: "Is he right, that a minus makes it gentler?" → `lr2_steeper`
- bram: "And the stair and the towpath?" → `lr2_types`
- bram: "The ferry ramp's too steep for the old mare. I'll take the switchback: it drops 6 m over 15 m." → `lr2_switch`
- Payoff. `""`: "Bram goes up the cart ramp and down the switchback."
- bram: "The long way round's the quick way, with a load."
- Journal: "Rise over run: the cart ramp is 3 ÷ 12 = ¼, gentler than ½. The ferry ramp is −¾ — steep, the minus only says down."

## 8. The draining cistern (`cistern`) — Hollis Fen, with Roan

- Goal: "Hollis Fen, the cistern-warden, is at the cistern-house."
- `""`: "Under the cistern-house is the clean-water cistern for the whole Low Town. If the flood gets in, the water is spoiled for months. Hollis is pumping it up into the high tanks."
- hollis: "My pump-rule, on the slate: d = −1.5t + 6, depth in metres, t in hours."
- roan: "Six. It's empty in six hours, it says so."
- hollis: "What do the −1.5 and the 6 mean?" → `lr3_read`
- hollis: "When is it empty?" → `lr3_empty` (the pip)
- `""`: "Hollis's ledger says: 'y-intercept: 4 hours (when it hits nothing).'"
- hollis: "My ledger's wrong, isn't it. Both intercepts, correctly." → `lr3_intercepts`
- hollis: "The small cistern falls 0.5 m an hour, and after 2 hours it is 3 m deep. Its rule?" → `lr3_findb` (equation box)
- Payoff. `""`: "The cistern is empty, the high tanks full, an hour before the water reaches the door."
- hollis: "Intercepts. I'll never mix them up again. I will, but not today."
- Journal: "d = −1.5t + 6 hits empty at t = 4, the x-intercept. The y-intercept is 6 m at t = 0."

## 9. Two ferries (`ferries`) — Tamsin Reed, with Dace and Perrin

- Goal: "Tamsin Reed is baking at the ferry landing."
- `""`: "With the market steps underwater, Tamsin sells across the Ashwater, so she crosses every day. Dace charges 2 coppers a crossing; Perrin sells a week token for 5, then 1 a crossing."
- tamsin: "Perrin's has a token, so it's dearer. Everybody knows that."
- tamsin: "Perrin's cost for n crossings? Write the rule." → `lr4_rule` (equation box, the pip)
- tamsin: "And which ferry's cost is a direct variation?" → `lr4_direct`
- `""`: "You plot both rules for 0 to 8 crossings on the graph panel. The two lines cross."
- tamsin: "For how many crossings do they cost the same?" → `lr4_same` (graph panel)
- tamsin: "I cross 8 times a week. What does the cheaper ferry cost me?" → `lr4_week`
- tamsin: "My brother crosses 3 times a week. Which ferry for him?" → `lr4_three`
- Payoff. `""`: "Dace and Perrin, who have not spoken in years, paint one sign together."
- dace: "Under 5 crossings: Dace."
- perrin: "Over 5: Perrin. At 5: either."
- `""`: "Tamsin buys a token."
- Journal: "Perrin's is C = n + 5 to Dace's C = 2n. They cost the same at 5 crossings; under 5, Dace is cheaper."

## 10. The false rune: the flood-gauge tower (`gauge`)

- Goal: "Roan wants you at the flood-gauge tower on the Greyrush, where the rivers meet."
- `""`: "The watch's warning plate is bolted to the tower: the rule the watch rings the flood bell by. The floodwall below the Low Town is 4.1 m high."
- `""`: "The plate, re-carved under grey lines: *Greyrush gauge · Level h = 0.1t + 0.4 · Rise: 0.1 m an hour · Start: 0.4 m · Wall (4.1 m) reached: hour 37.*"
- `""`: "Beside the grey carving, scratched small and recent, a question mark." (talking to it: "Someone scratched this here, after the carving. Small, as if they didn't want to be seen asking." → `sefa_ch4_mark`)
- roan: "That's our plate. By that, we ring the bell tomorrow afternoon."
- orrin: "And this morning's readings?" — the watch's log, chalked on the tower door: **hour 0 → 0.1 m · hour 1 → 0.5 m · hour 2 → 0.9 m.**
- Stage 1 (`rune4_predict`). orrin: "Before you touch it. The plate says the river rises 0.1 m an hour. Is that right, too slow or too fast?"
- Stage 2 (the graph panel). orrin: "Now test it. Plot the morning's readings." / "Pick two points, and find the rise, the run and the slope." / "And where does the line meet the level axis?"
- `""`: "The plate's line, h = 0.1t + 0.4, is drawn beside it in grey, shallow, reaching 4.1 m off the right edge. Your line reaches the wall at hour 10, marked with a gold tick."
- Stage 3. orrin: "Say what is wrong with the plate." → `rune4_explain` / roan: "I want it in plain words for the watch. What does the 0.4 tell you, and what does the 0.1?" → `rune4_why` (typed, at least 40 characters) / orrin: "How many hours until the water reaches the top of the 4.1 m wall?" → `rune4_fix`
- `""`: "Orrin turns over the Ashwater's plate. Same hand: *Rise: 0.2 m an hour · Start: 0.3 m.* Its log reads hour 0 → 0.2 m, hour 2 → 0.8 m."
- orrin: "Write the true rule for the Ashwater." → `rune4_fix2` (equation box)
- Flare. `""`: "The grey lines thicken. The bell-rope frays grey, and brown water slops over the lowest quay."
- orrin: "Which number tells you how fast: where it starts, or how much it climbs each hour?"
- After a second loss. taddeus (his voice): "Slowly, with me. It starts at 0.1 and climbs 0.4 an hour. The worked basin: h = 4t + 10. There is the start, and the step." / `""`: "The lines come right under his voice."
- Breaking. `""`: "The carving cracks with a gold flash and re-cuts itself: *h = 0.4t + 0.1 · Rise 0.4 m an hour · Start 0.1 m · Wall reached: hour 10.*"
- roan: "Ten hours. The plate gave us thirty-seven."
- orrin: "It would have kept giving you thirty-seven, right up until the wall went."
- If `sefa_ch2` is `call` or `chip`: orrin: "Someone in grey is having doubts."
- `""`: "A montage: sandbags on the quays, boats tied high, the Low Town carried up the ramps." / `""`: "Ten hours later, in the dark, the Greyrush reaches the top of the wall, and stops there."
- Journal: "The gauge plate swapped the slope and the start: 0.1 and 0.4. The true rule h = 0.4t + 0.1 reaches 4.1 m at hour 10, not 37." If `sefa_ch2` is `call` or `chip`: "And Orrin says someone in grey is having doubts."

## 11. The Pathsight sigil (`sigil4`)

- `""`: "The morning after the flood crest, in the Scale-Hall."
- taddeus: "You saw the line before the water did. That's Pathsight." / "Wardens used to stand on the gauge towers with it."
- Banner: "The Pathsight sigil" · under it: "See a steady change as a glowing line, and see where it goes next."
- Journal: "I have the Pathsight sigil. At a blue-gold mark, read a steady change and see where it goes next."
- Charge line (as Chapter 1's, with Pathsight and the mark places): "Your Pathsight is charged %s. The marks are on the Low Canal, below the lock, on the Greyrush bank and by the floodgate, if you want the practice."

The old sigils stay live in Riverholm (design §8, "Old sigils in Riverholm"): Bridgecraft's two canal crossings, Balance's ice-jam on the Millbourne, Growth's vine up the old city wall.

## 12. Chapter end (`chapter_end4`)

- `""`: "In the Scale-Hall, Taddeus walks you to the Great Scales."
- taddeus: "The Scales balance the three rivers. Someone has been near them." / "Next time, you learn to balance anything."
- `""`: "The two great pans hang level, but one arm has a hairline grey crack."
- roan (at the hall door): "The watch wants the new plate explained. By someone who isn't me."
- A `T.choose`, remembered (not a check): **"I'll explain it." / "You explain it, Captain. You can."**
  - roan, to the second: "…Point four an hour. Start at point one. Right." (`roan_ch4`)
- `""`: "Orrin, alone with you on the floodgate walk, looks at the gates."
- orrin: "I've stood here before. A long time ago."
- If `orrin_floodmark` is remembered: a `T.choose`, not a check: **"The flood-mark with your initials…" / say nothing.** → orrin: "Another time."
- `""`: "End of Chapter 4: The Rising Water." Then the report.

Report reminder (as T-040): title, "Go on to Chapter 4": "From here your report shows Chapter 4 only. If your teacher wants your Chapter 3 report, download it first." Buttons: "Go on to Chapter 4" · "Back". Journal, once Chapter 3 is finished: "Chapter 3 is done. Download your report before you go on to Chapter 4."

---

## Pathsight spots: panel text

Seeded per spot and visit (design §8); three kinds, with whole counts and minutes, slopes whole, halves or quarters, about one seed in three negative.
- **Ahead:** "The barge is {s} m off the quay and drifts {r} m further out each count. Where is it at count {n}?" (step on it when it gets there)
- **When:** "The lock steps are under {s} m of water. It falls {r} m a minute. At what minute do the steps clear?"
- **Rule:** "Two glowing marks: ({x1}, {y1}) and ({x2}, {y2}). Give the line, so the rest of the path lights up." (equation box)
- After 3 wrong tries: the answer is shown and the spot works anyway.
- Wrong lines: Ahead "The barge drifts past the mark." · When "Still under water." · Rule "The light runs off into the water."
- Spot labels: "The drifting barge", "The drowned lock steps", "The mist path", "The floodgate steps".
- The drifting barge, first time across: `""`: "The plank path crosses the Low Canal to the ferry landing. A short cut."
- The drowned lock steps: `""`: "The towpath under the lock opens to the far side of the Millbourne."
- The mist path: `""`: "A path along the Greyrush bank to the gauge tower, without the long way round."
- The floodgate steps without five pips: `""`: "A blue-gold mark, faint, down the side of the Greyrush floodgate. Your Pathsight isn't charged enough to light it."
- The floodgate steps (the secret): `""`: "The drowned steps light down to the old floodgate pier." / `""`: "A column of flood-marks is cut into the stone, years and heights." / `""`: "At the highest, very old: a Warden's square-and-circle and O.V., and beside it, smaller: held." (`T.remember` on Orrin: `orrin_floodmark`.) Journal: "On the floodgate pier: the highest flood ever cut, and beside it O.V., held."

## Second looks: prompts

The giver's Chapter 1 second-look opener is reused ("One more like the other day?" pattern). They open once the gauge is fixed (`rune4_broken`) and stay open after the chapter end. Answers and named-error values are in the design §8.1.

| Key | A | B | C |
|---|---|---|---|
| `lr1_rule` (Nell, equation box) | "The evening log: 0 → 2, 1 → 2.5, 2 → 3, 3 → 3.5. Give the rule." | "The weed hatch: 0 → 0, 1 → 0.75, 2 → 1.5, 3 → 2.25. Give the rule." | "A draining lock: 0 → 4, 1 → 3.5, 2 → 3, 3 → 2.5. Give the rule." |
| `lr2_rate` (Roan, graph) | "Dawn 0.8 m, hour 5 1.8 m. The rate?" | "Hour 2 1.0 m, hour 6 2.0 m. The rate?" | "Dawn 3.0 m, hour 4 2.2 m. The rate?" |
| `lr2_ramp` (Bram, value) | "A ramp rises 2 m over 10 m. The slope?" | "A ramp rises 4 m over 6 m. The slope?" | "A ramp drops 5 m over 20 m. The slope?" |
| `lr3_empty` (Hollis, value) | "d = −2t + 9. When is it empty?" | "d = −0.5t + 3. When is it empty?" | "d = −0.25t + 2. When is it empty?" |
| `lr4_rule` (Tamsin, equation box) | "A new ferry: a week token, 4; then 3 a crossing. The rule?" | "A week token, 6; then ½ a crossing. The rule?" | "No token, 4 a crossing. The rule?" |

Named-error lines for the variants (one per kind, used for every variant of that quest):
- Lock: slope and start swapped · the minute-1 depth as the slope.
- Market: rise only · run over rise · the sign dropped.
- Ramp: run over rise · the sign dropped.
- Cistern: the y-intercept · start × rate · rate ÷ start.
- Ferry: swapped · token added to each crossing.
- B's lock rule and C's ferry rule are direct variations on purpose; the second look asks "direct or partial?" after them (not recorded).

A named error is checked before "Close. Check the next digit.", so a whole number that is also a neighbouring tenth gets its named-error line and counts as a try.

## Report labels

Quest names (T-043, for the "What I decided" rows): "Taddeus's basin", "The lock-keeper's table", "The market steps", "The towpath ramps", "The draining cistern", "Two ferries", "The flood-gauge tower".

Row labels by key (the report shows these, never raw keys):
`lr1_lesson` "Why the four forms match" · `lr1_basin` "Depth after 6 turns" · `lr1_depends` "Which depends on which" · `lr1_linear` "Is Nell's log linear?" · `lr1_rule` "The lock's rule" · `lr1_full` "Minute the lock is full" · `lr1_upper` "The upper lock's rule" · `lr2_rate` "The river's rate" · `lr2_units` "What 0.15 means" · `lr2_again` "Rate from hours 4 and 6" · `lr2_when` "Hour the market floods" · `lr2_ramp` "The cart ramp's slope" · `lr2_down` "The ferry ramp's slope" · `lr2_steeper` "Steeper, with a minus?" · `lr2_types` "Stair and towpath" · `lr2_switch` "The switchback" · `lr3_read` "What −1.5 and 6 mean" · `lr3_empty` "When the cistern is empty" · `lr3_intercepts` "Hollis's intercepts" · `lr3_findb` "The small cistern's rule" · `lr4_rule` "Perrin's rule" · `lr4_direct` "Which ferry is direct?" · `lr4_same` "Crossings that cost the same" · `lr4_week` "Cheaper ferry for 8 crossings" · `lr4_three` "Ferry for 3 crossings" · rune rows: "Predicted the rate" (`rune4_predict`), "Explained the plate" (`rune4_explain`), "The Greyrush hours" (`rune4_fix`), "The Ashwater rule" (`rune4_fix2`).
"In my own words" rows: "What the 4 and 10 mean, for Roan" (`lr1_roan`) · "What the 0.4 and 0.1 mean, for the watch" (`rune4_why`).
Charge row: "Pathsight charge: n of 5".

Not recorded: Roan's "different points" question, the second-look "direct or partial?".

---

## Feedback on wrong options the design left bare

| Key | Wrong option | Feedback |
|---|---|---|
| `lr1_depends` | "The turns depend on the depth" | "The depth changes because you turn the wheel. It is the depth that depends on the turns." |
| | "Neither, they're just numbers" | "One changes because the other changes. Which is chosen, and which follows?" |
| `lr2_units` | "The river is 0.15 m deep" | "0.15 is a change, not a depth. What goes up 0.15 each hour?" |
| | "It takes 0.15 hours to climb a metre" | "It climbs a metre in over six hours, not 0.15. Metres per hour, or hours per metre?" |
| `lr2_again` | "Yes, it's speeding up" | "0.3 m in 2 hours is still 0.15 an hour. The river is not speeding up." |
| | "Yes, different points always give different slopes" | "Try it: 0.3 ÷ 2 is the same as 0.6 ÷ 4. A straight line has one slope." |
| `lr2_types` | "Stair 0, towpath undefined" | "The stair goes straight up: no run. The towpath is flat: no rise." |
| | "Both 0, nobody drives on them" | "0 slope is flat. The stair is anything but flat." |
| | "Stair 1, it goes up 1 for 1" | "The stair has no run at all. The towpath is the one with slope 0." |
| `lr3_read` | "It falls 6 m an hour for 1.5 hours" | "In d = −1.5t + 6, the 6 is where it starts and the −1.5 is the change each hour." |
| | "It's empty after 6 hours" | "6 m is the depth at hour 0, not the hours. When is the depth 0?" |
| | "It starts at 1.5 m and falls 6" | "The start is 6 m; 1.5 is how fast it falls each hour." |
| `lr3_intercepts` | "Yes, the intercept is where it hits zero" | "There are two. 4 hours is where it crosses the time axis; the y-intercept is where it starts, 6 m." |
| | "No, the y-intercept is −1.5" | "−1.5 is the slope. The y-intercept is where the line meets the depth axis at t = 0." |
| `lr4_three` | "Perrin's, it's always cheaper" | "Try 3: Dace's 6, Perrin's 3 + 5 = 8. The token has to pay for itself first." |
| | "Either, they're the same" | "At 5 they are the same. Three is not five." |

## Taddeus's praise by quest (after the first praise, as Chapters 1 to 3)

- Lesson: "Words, table, equation, graph — you moved between them."
- Locks: "You read the start and the step from the table. Good."
- Market: "Rise over run, in metres an hour. Good."
- Ramps: "The sign says direction, the size says steepness. Good."
- Cistern: "You found both intercepts. Good."
- Ferries: "A fixed part or none. That is direct and partial. Good."

Where the quest giver is not Taddeus, it is his voice, as in Chapters 1 to 3.

## The rune's fixes

- Typing the plate's own answer (37, or 0.1 as the rate): "That's the plate's number. Your test found 0.4 an hour."
- The start as the slope (0.1): "0.1 is where it started, hour 0. The slope is how much it climbs each hour."
- 41 (4.1 ÷ 0.1): "That's the plate's rate. True: 0.4 an hour."
- 4 (the metres still to climb): "That's metres still to climb. How many hours at 0.4 an hour?"
- The Ashwater: swapped (0.2, 0.3) "That's what the plate says." · the 2-hour climb as the rate "0.6 is the climb in 2 hours. How much an hour?" · 0.4 "0.8 ÷ 2 counts the start too. Only the climb counts: 0.8 − 0.2."
- Hint (Gentle), both: "Where does it start, and how much does it continue each hour? The plate swapped them."
- Why, after the last try: "The slope 0.4 m an hour is how fast it climbs; 0.1 m is where it started. The watch used the start as the rate." (Ashwater: "0.3 the rate, 0.2 the start: h = 0.3t + 0.2.")

## Panel wording

- Equation box hint under the input: "Each slot takes a whole number, a fraction or a decimal, with a sign."
- Graph panel: "Plot the points from the table. They snap to the grid." · the plot of a point not in the table: "That point isn't in the table." · after the line draws: "Pick two points on the line." · the rise-and-run step draws, then in Real: "Type the rise, the run and the slope." (Gentle labels the rise and run.)
- Rule-of-Four panel: the four corners (words, table, equation, graph) filled in turn; the graph corner reuses the graph panel's drawing.
- Kickers as before: "Quest · LR1" and so on.

## Looking at things (added 2026-11-30)

Every labelled thing says one line (`Ch4.LOOK_AT`): the test basin, gauge staff, Great Scales, pump, depth staff, Nell's log, the Riverholm gate, the North Road sign, the ferry sign. No line gives a number a quest asks for. After the chapter end the Great Scales say: "The two great pans hang level. One arm has a hairline grey crack."

## Resuming at the rune (changed 2026-11-30)

A game closed after the second flare resumes at Taddeus's worked basin (Chapters 1 to 3 the same, with their own), not a third try. In Stage 3 the explanation and the first fix are saved as they are finished and are not asked again after a reload. A flare still starts Stage 3 over.
