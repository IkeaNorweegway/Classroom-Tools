# The Measure of the Realm — Chapter 3 Design v1
## "The Bridge" · Square roots and the Pythagorean theorem · Sigil: Bridgecraft
*Written 2026-11-15 (board T-042), not built. Story: `math9-realm-story-v1.md`, §6 (Chapter 3 and the Act I ending). Same shape as `math9-realm-ch2-design-v1.md`; anything not said here works as in Chapters 1 and 2. Lines in step order: `math9-realm-ch3-script-v1.md`. The teacher's decisions (Q1 to Q14, `_realm-review/ch3-questions.md`) were all taken as recommended on 2026-11-15; each is marked **(Q n)** where it applies.*

**Chapter 3 closes Act I.** The board's note "Act II opens" was a slip: in the bible, Act II (Riverholm) opens in Chapter 4.

> **Gate (games):** Outcomes: SR1–SR4. Model: a step-based story; every check is an exact value (an integer, a fraction or a decimal) or an irrational length given as √n or rounded to a tenth; the rune breaks only when the prediction, test and fix are right. Turn-based. Test hook included (`?debug=1`, `auto=right|second|wrong`, a `solve` on every panel).

**Read with:** `notes-packages/math-9/square-roots/math9-square-roots-notes-v1.md` (every quest matches one section), `_courses/math-9/_context.md` (depth ceiling: principal root, estimating, Pythagoras applications, irrational as a concept, x^½ at concept level only), `_games-context.md` (story engine rules).

**I can** (under the title): *I can find square roots, estimate the ones that aren't whole, use the Pythagorean theorem to find a missing side, and explain why √(a + b) is not √a + √b.*

---

## 1. What changed from the story bible

The notes have four sections. The bible's list had three quests (SR3, SR2, SR1 with SR4) out of notes order, and no quest for the principal-root trap (√9 = ±3). Chapter 3 now has **the lesson plus one quest per notes section, in notes order, with SR3 split in two** as Chapter 2 split the moths and the nests **(Q1)**:

| Notes section | Code | In the game |
|---|---|---|
| 1 Perfect squares and principal square roots | SR1 | The lesson (Hesper's square stones); **The threshing floor** (new) |
| 2 Non-perfect squares and irrational numbers | SR2 | Rope for the ferry (the raft) |
| 3 The Pythagorean theorem | SR3 | The tower rescue (find the hypotenuse); **The bridge footings** (new: find a leg, and "is it a right angle?") |
| 4 Square roots of rational numbers | SR4 | The goat pens; the rune |

Other changes:
- **The goat pens' units.** The bible's 0.36 km² is a 36-hectare pen. The pens are measured in **field-squares** (a square of the common field) and their sides in **field-lengths**, so the numbers stay as the bible's (0.6 and ¾) and the size makes sense **(Q3)**.
- **The ferry** is a raft at the Highstead ford: the autumn rain has the ford running too deep for carts, and the raft has to pass between the old ford posts. Estimating to a tenth matters, because √50 is just over 7 (§6.2).
- **The tower** in the tower rescue is a Highstead grain tower, and the one up it is Pell, who climbed after the cat.
- **The rune** keeps the bible's numbers (9 m and 12 m, true 15 m, the rune's 21 m) and adds a transfer fix on the far cable (8 m and 15 m: true 17 m, rune 23 m) **(Q4)**.
- **New person:** Mags Carrow, bridgewright of Highstead (the footings and the rebuild) **(Q11)**. Everyone else is the Chapter 1 and 2 cast.
- **The Act I ending** happens on the rebuilt bridge and the ledge under its north end, with no new area **(Q5)**. The chapter ends with the farewell at Brindle Ford; the road to Riverholm opens Chapter 4 **(Q6)**.

When the questions are answered, the bible's Chapter 3 list is updated to match (as was done for Chapter 2).

---

## 2. Shape of the chapter

Notes order, with the soft gate before each new section, as in Chapters 1 and 2.

```
ch3_open → lesson3 → floor                                (after notes Section 1)
gate:2 → raft                                             (after Section 2)
gate:3 → ladder → footings                                (after Section 3)
gate:4 → pens → bridge (rune) → sigil3 → under → chapter_end3   (after Section 4)
```

| Part | Time | Save point |
|---|---|---|
| Opening + lesson | ~10 min | each step |
| Threshing floor | ~7 min | each step |
| Each other quest (four) | 8–10 min | each step |
| Bridge to chapter end | ~25 min | each step; the rune saves at each stage |
| **Whole chapter** | **~80 min**, spread across the unit | |

**Modes, tries, the answer after the last try, the "third" tier:** as Chapter 1. **The hint button** is **Ask Hesper**. (Orrin is with the apprentice for most of this chapter, but he asks his own "why?" questions in the lines; the hint stays Hesper's until Orrin becomes the hint voice in Act II.)

**Starting Chapter 3:** it opens when Chapter 2 is finished, with the same "download your Chapter 2 report first" box as Chapter 2. A class that starts the game here gets a four-line recap, makes the hero on the usual screen, and is lent **Balance and Growth** (as Chapter 2 lends Balance). The cat is already following the hero in the recap, named in the recap's name box (default "Soot") **(Q12)**. See §13.

---

## 3. People of Chapter 3

| Person | Where | Role |
|---|---|---|
| **Hesper Marrow** | Her cottage | Mentor; the lesson; her voice in quests away from home |
| **Pell** | Follows you, until he goes up the grain tower | Says the misconception first, as before; stays with Hesper at the end |
| **Orrin Vael** | From the opening on: the bank above the vault, the footings, the bridge | Asks the predict and "why?" questions at the footings and the rune; the Act I ending |
| **Reeve Odile Marsh** | The common barn | The threshing floor |
| **Bram Ostler** | The Highstead ford, with his cart | Rope for the ferry |
| **Gale Harrow** | The tower yard, Highstead | The tower rescue (it is Gale's tower) |
| **Mags Carrow**, bridgewright *(new)* | The north end of the broken bridge, Brindle Ford | The footings; works the rebuild |
| **Rowan Tull** | The fold, then the common field | The goat pens |
| **Sefa** | The far end of the broken bridge | Seen once, no choice (§7) **(Q8)** |
| **The cat** | Follows; up the grain tower in the rescue | — |

**Hesper's lines:**
- First try right: *"Square and root, root and square. You undid it cleanly."* (After the first time she names the skill, as before; per-quest praise in §6.)
- A wrong answer: *"Draw the square. What is its side?"*

**Mags Carrow** (for the voxel pack): a tall, lean woman of about forty, sun-browned face, dark hair in a short braid, a red-brown leather apron over a blue-grey work shirt, sleeves rolled, dark trousers, heavy boots. Holds a knotted measuring rope (a coil at the hip). Clips: the usual `idle walk talk cheer`.

---

## 4. Opening: "The far end" (~3 min, no maths)

1. First frost, a week after the vault. Orrin is waiting at the top of the bank above the vault in Highstead (the vault vine from Chapter 2). If the vault vine was not grown, growing it is the way up (a Growth spot inside the story: Top up; PE3/PE4 again).
2. From the top: the far end of the broken bridge, its cables hanging into the gorge, gold lines still moving on them. Orrin: *"Before the snow, that bridge goes back up. The village can't live on the Low Road all winter."*
3. Orrin: *"Mags Carrow will build it. But a bridge is lengths, and lengths are squares and their roots. Go to Hesper first."*

Sets up: the bridge (the rune), Mags, Orrin's carving (he keeps one hand in his coat pocket; the chip from harvest night).

---

## 5. The lesson: Hesper's square stones (SR1)

**Setting:** Hesper's garden path. She is laying square flagstones in square patches.

**Worked example** (a `T.box`, the square-tiles panel, §12): a patch of 49 small stones laid as a square. *"Seven along, seven down. 7² is 49. Going back the other way, from the patch to its side, is the **square root**: √49 = 7."* Then 9² = 81 and √81 = 9. *"Squaring and rooting undo each other. A number like 49, the square of a whole number, is a **perfect square**."*

**Pell's guess:** "√49. Half of forty-nine. Twenty-four and a half."

**Self-explanation** (`T.ask`, key `sr1_lesson`; shuffled): *"Why is √49 equal to 7 and not 24.5?"*

| Option | Right? | Feedback on a wrong pick |
|---|---|---|
| "The square root is the side of a square with that area: 7 × 7 = 49." | ✓ | — |
| "√49 means 49 ÷ 2." | ✗ | "That's half. Halving 49 gives 24.5, and 24.5 × 24.5 is about 600 stones." |
| "√49 means 49², so it's 2401." | ✗ | "That's squaring, the other way. The root goes from the patch back to its side." |
| "√49 is 7 because 7 + 7 is about 14, near enough." | ✗ | "A side times itself makes the patch, not a side plus itself. 7 × 7 = 49." |

**Check 1** (`T.frac`, key `sr1_stones`): Hesper's big patch has **121** stones. Side? **11**. Named error 60.5: "That's half of 121. What number times itself is 121?"

**Check 2** (`T.frac`, key `sr1_back`): a patch with **12** stones on a side. How many stones? **144**. Named error 24: "That's 12 × 2. A square patch is 12 rows of 12."

**Some numbers have no whole side.** Hesper tips out **20** stones. They make a 4 × 4 square with 4 left over, or a 5 × 5 square 5 short. *"So the side of 20 is between 4 and 5. Not a whole number at all. We'll come back to that."* (The bible's line; the full idea is SR2's quest.)

**`T.typed`** (id `sr1_pell`, at least 30 characters): *"Tell Pell, in your own words, what √ means, so he stops halving."* Kept for the report, not marked.

---

## 6. The help quests

Three input kinds are used below:
- **`T.frac`**: a typed exact value, as before (whole numbers, fractions, exact decimals).
- **Root box** (new panel, §12): for a length that may be irrational. It takes **√n** typed exactly (`√84`, `sqrt 84`, `sqrt(84)`), or a decimal **rounded to a tenth** (9.2). The neighbouring tenths (9.1, 9.3) get "Close. Check the next digit." and do not count as a try **(Q2)**. Named errors are checked first: a whole number that is also a neighbouring tenth (7 for √50 ≈ 7.1, 9 for √80 ≈ 8.9) gets its named-error line and counts as a try. A whole-number answer (13) is typed as usual.
- **Squeeze panel** (new panel, §12): the radicand sits on a ladder of perfect squares; the student types the two whole numbers it lies between, then the estimate to a tenth.

### 6.1 The threshing floor (SR1) — Reeve Odile Marsh
- **Problem:** the village threshing floor, by the common barn, cracked in the frost and has to be relaid before spring. Odile has **144** new square flagstones and the floor must be square, every stone used. How many stones along each side?
- **Pell:** "Twelve. Or minus twelve. Both of them square to a hundred and forty-four, Hesper said so."
- **Check 1** (`T.frac`, key `sr1_floor`, **the pip**): √144 = **12**. Named error −12: "A floor can't be minus twelve stones long. The √ sign means the positive root." Named error 72: "That's half of 144. What times itself is 144?"
- **Check 2** (`T.ask`, key `sr1_plusminus`): *"Pell says √144 = ±12. Is he right?"* Right: "**No. 12 and −12 both square to 144, but the √ sign means the positive root only: √144 = 12. If you want both, you write ±√144.**" Wrong: "Yes, a square root always has two answers" (feedback: "144 has two square roots, but the √ sign picks one. Which one can be a length?"); "No, because (−12)² is −144" (feedback: "(−12) × (−12) is positive. Work it out: 144. So that's not the reason.").
- **Check 3** (`T.frac`, key `sr1_negs`): Odile's tally board has two sums Pell chalked: **−√25** and **√(−25)**. *"Which one has a value? Give it."* Type the value of −√25: **−5**. Then a `T.ask` (not recorded): *"And √(−25)?"* Right: "**No real number. Nothing times itself gives a negative.**" Wrong: "−5"; "5". Named error on the value, 5: "The minus is outside the root. Take √25 first, then put the minus on."
- **Check 4** (`T.ask`, key `sr1_which`): Odile has spare stones in four stacks: **64, 90, 121, 150**. Which stacks can each be laid as a full square with none left over? Right: "**64 and 121 (8 × 8 and 11 × 11).**" Wrong: "64 and 90"; "90 and 150, the even ones"; "All four, if you cut stones".
- **Hint:** "Picture the square floor. What number of stones along a side, times itself, makes 144?"
- **Why:** "12 × 12 = 144, so √144 = 12. The √ sign means the positive root, and a floor's side is a length."
- **Payoff:** Odile chalks the floor out in a 12-by-12 grid, and the village relays it in an afternoon. *"Twelve and twelve. I'll have it carved on the barn door so nobody argues."*

### 6.2 Rope for the ferry (SR2) — Bram Ostler
- **Lead-in:** the autumn rain has the Highstead ford running deep. Bram has built a **square raft** to ferry his cart across on a rope. Its deck has an area of **50 m²**. The raft has to pass between the two old ford posts, which stand **7 m** apart.
- **Bram:** "Fifty square. Will she go between the posts or won't she?"
- **Pell:** "√50… that's about 7. So it fits. Just."
- **The squeeze** (squeeze panel, key `sr2_raft`, **the pip**): 50 sits between the perfect squares **49** and **64**, so √50 is between **7** and **8** (steps, not recorded), and nearer 7 since 50 is much nearer 49. Estimate to a tenth: **7.1** (7.07…). Named error 25: "That's half of 50. The raft's side times itself must make 50." Named error 7: "Between 7 and 8, yes. Now to a tenth: is it exactly 7?" Named error 8: "50 is far nearer 49 than 64."
- **Check 2** (`T.ask`, key `sr2_fit`): *"Does the raft fit between the posts, 7 m apart?"* Right: "**No. √50 is a little more than 7, about 7.1 m, so it's too wide by about 7 cm.**" Wrong: "Yes, √50 is about 7" (feedback: "About, but which side of 7? 7² is 49, and the raft is 50."); "No, √50 is 25 m, far too wide" (feedback: "25 is half of 50. 25 × 25 is 625.").
- **Check 3** (`T.ask`, key `sr2_irrational`): Bram: *"Then I'll measure it exact and write it on the raft."* Orrin (he has come down to the ford): *"Can he?"* Right: "**Not as a decimal or a fraction. √50 never ends and never repeats. The exact length is √50; 7.07 is only close.**" Wrong: "Yes, with enough decimal places"; "Yes, it's some fraction nobody has found yet" (the notes' misconception; feedback: "It's been known since the old Wardens' time that no fraction squares to exactly 50. The only exact way to write it is √50.").
- **Check 4** (number-line panel from Chapter 1, key `sr2_line`): Bram's other rafts, by side: **√20, 4, √10, 3.5, √15**. Put them in order, smallest first: **√10, 3.5, √15, 4, √20**. (Mixed review: RN1's ordering.)
- **Hint:** "Find the perfect squares on either side of 50. Which one is it nearer?"
- **Why:** "49 < 50 < 64, so 7 < √50 < 8, and 50 is just past 49. √50 ≈ 7.07, a little over 7: too wide for posts 7 m apart."
- **Payoff:** Bram and the apprentice saw one post out and reset it a hand further over. The raft goes through with a hand to spare. *"A hand's a lot, on a ford."*

### 6.3 The tower rescue (SR3) — Gale Harrow
- **Lead-in:** at Highstead, the cat has gone up the inside stair of a grain tower and out of the top hatch onto the roof. Pell went after it. The rotten top of the stair gave way behind him. Pell and the cat are at the hatch, **12 m** up.
- **Gale:** "My long ladders are all in pieces from harvest. The yard ditch runs round the tower, so the foot can't go closer than **5 m** out. How long a ladder do I build?"
- **Pell** (from above): "Twelve and five! Seventeen! Bring seventeen!"
- **Check 1** (`T.frac`, key `sr3_ladder`, **the pip**): the ladder is the hypotenuse: √(12² + 5²) = √169 = **13 m**. Named error 17: "That's walking up the wall and across the ditch. The ladder takes the short way, the slanted side." Named error 169: "That's c². One more step." Named error √119 (or 10.9): "You took 5² away. The ladder is the longest side, so add the squares." Named error 7: "That's 12 − 5. Square the sides first."
- **Check 2** (`T.ask`, key `sr3_whyroot`): Orrin: *"Why take the root at the end?"* Right: "**12² + 5² is the area of the square on the ladder. The ladder is that square's side, so take the root.**" Wrong: "To make the number smaller"; "You don't need to; the answer is 169".
- **Check 3** (`T.ask`, key `sr3_which`): Gale's yard has three spare beams, lying as triangles: **6, 8, 10** · **5, 7, 9** · **9, 12, 15**. Which ones make a right angle? Right: "**6, 8, 10 and 9, 12, 15. 36 + 64 = 100, 81 + 144 = 225. For 5, 7, 9: 25 + 49 = 74, not 81.**" Wrong: "All three"; "Only 6, 8, 10". (Sets up the footings.)
- **Hint:** "Draw the tower, the ground and the ladder. Which side is across from the right angle?"
- **Why:** "12² + 5² = 144 + 25 = 169, and √169 = 13. The ladder is 13 m, not 17."
- **Payoff:** Gale's 13 m ladder reaches the hatch with a rung to spare. The cat comes down first, on Gale's shoulder. Pell comes down slowly. *"Seventeen,"* says Gale, *"and you'd have had it in the ditch."*

### 6.4 The bridge footings (SR3) — Mags Carrow, with Orrin
- **Lead-in:** Mags is at the north end of the broken bridge, setting out new footings. A footing has to meet the cliff edge at a true right angle, or the posts lean.
- **Mags:** "I square my corners with a knotted rope."
- **Pell:** "Three knots, four knots, six knots. Near enough. Then use the squares rule on it."
- **Predict** (`T.ask`, key `sr3_predict`): Orrin: *"Will Pell's 3, 4, 6 make a right angle?"* Right: "**No. 3² + 4² = 25 and 6² = 36. The squares only add up for a right triangle.**" Wrong: "Yes, a² + b² = c² works for any triangle" (the notes' misconception; feedback: "Check it. 9 + 16 and 36: are they the same?"); "Yes, near enough"; "Can't tell without measuring the angle".
- **Check 1** (`T.ask`, key `sr3_triple`): Mags lays out **7, 24, 25** knots. *"Is this one square?"* Right: "**Yes. 49 + 576 = 625 = 25².**" Wrong: "No, 7 + 24 is 31, not 25"; "Yes, because 25 is the longest".
- **Check 2** (`T.frac`, key `sr3_post`, **the pip**): the first post needs a **15 m** brace from its top to a stake **9 m** out along the ground. How tall is the post? √(15² − 9²) = √144 = **12 m**. Named error 17.5 (or √306): "You added. The brace is the longest side here, so take the other square away." Named error 6: "That's 15 − 9. Square them first." Named error 144: "That's the post's square. One more step."
- **Check 3** (root box, key `sr3_leg`): the second post leans out over the drop. Its brace is **10 m**, and the stake is **4 m** out. How tall? √(100 − 16) = **√84 ≈ 9.2 m**. Named error 10.8 (√116): "You added. The brace is the longest side." Named error 6: "That's 10 − 4. Square them first." Named error 84: "That's the post's square. Take the root." (Notes Worked Example 2.)
- **Check 4** (`T.ask`, key `sr3_whysub`): *"Why take 4² away from 10², and not take roots first?"* Right: "**The squares add up, not the sides. 4² + h² = 10², so h² = 100 − 16, then root.**" Wrong: "Because 10 − 4 = 6 is the height"; "It doesn't matter which order".
- **Hint:** "Which side is the brace? It's across from the right angle, so it's c. You know c and one leg."
- **Why:** "9² + h² = 15², so h² = 225 − 81 = 144 and h = 12 m."
- **Payoff:** Mags drives the first stake. *"Twelve metres, true as a plumb line."* Orrin, looking at the hanging cables: *"Now the cables."*

### 6.5 The goat pens (SR4) — Rowan Tull
- **Lead-in:** with the blight gone, Rowan is moving the goats onto the common field for the winter, in square pens. The council has given him **0.36 of a field-square** for the young goats and **9⁄16 of a field-square** for the nannies. He has to stake the corners and needs the side of each pen in **field-lengths**.
- **Pell:** "Root of 0.36. Root of 36 is 6. So 0.06."
- **Check 1** (`T.frac`, key `sr4_pen`, **the pip**): √0.36 = **0.6** (⅗ accepted). Named error 0.06: "Check it: 0.06 × 0.06 = 0.0036. What times itself is 0.36?" Named error 0.18: "That's half. What times itself is 0.36?" Named error 6: "That's √36. The pen is less than a whole field-square, so its side is less than 1."
- **Check 2** (`T.frac`, key `sr4_frac`): √(9⁄16) = **¾**. Named error 3⁄16: "You rooted the top only. Root the bottom too." Named error 9⁄4: "You rooted the bottom only." Named error 9⁄32: "That's half. Root the top, root the bottom."
- **Check 3** (`T.ask`, key `sr4_sum`): Rowan has two old pens, **9** square paces and **16** square paces. He wants **one** square pen as big as both. Pell: "3 paces and 4 paces. So a side of 7." Right: "**No. One pen of 25 square paces has a side of √25 = 5. √(9 + 16) is not √9 + √16.**" Wrong: "Yes, add the sides: 3 + 4 = 7" (feedback: "A pen 7 by 7 is 49 square paces. Rowan only has 25."); "No, it's √9 × √16 = 12" (feedback: "That's √(9 × 16). Rowan's pens are added, not multiplied."). (The rune's misconception, met first.)
- **Check 4** (`T.ask`, key `sr4_half`, not a pip, not recorded **(Q10)**): Hesper's voice: *"In the powers you learned 9^½ × 9^½ = 9^(½ + ½) = 9¹. And √9 × √9 is 9 too. So what is 9^½?"* Right: "**3. A power of ½ is the square root.**" Wrong: "4.5, half of 9"; "81".
- **Hint:** "Write the decimal as a fraction: 0.36 = 36⁄100. Root the top and the bottom."
- **Why:** "0.36 = 36⁄100, and √(36⁄100) = 6⁄10 = 0.6. Check: 0.6 × 0.6 = 0.36."
- **Payoff:** Rowan paces out the young goats' pen, 0.6 of a field each way. *"Same as I'd have guessed, but now I can say why."*
- **Mixed review:** decimals and fractions (RN1); the power of ½ (PE3).

---

## 7. The false rune: the gorge bridge (SR3 + SR4) — the Act I trial

**Where:** the north end of the broken bridge, Brindle Ford (bridge tiles, cells 24–26, row 13). Mags has the deck timbers ready; only the cables are left.

**Scene:** each side of the old bridge was held by stay cables, from the top of a post down to the deck. On the north post there is a carved plate, the bridgewright's table the cables were cut from. Under the grey lines it reads:

*Post 9 m · Deck run 12 m · **Cable √(9² + 12²) = √9² + √12² = 9 + 12 = 21 m***

Mags: *"That's the old table. Cut by this, every cable was twenty-one metres. I'd have cut mine the same."* Orrin, quietly: *"That's what it's for."* On the far bank, a grey-cloaked figure is watching (Sefa: no choice this time, §7 end) **(Q8)**.

**The panel** (`T.box("rune3", …)`, three stages, each saved):

**Stage 1 · Predict** (`T.ask`, key `rune3_predict`). Orrin: *"Before you touch it. A 21 m cable, from the post top to the deck end. Too long, too short, or right?"*
- Right: "**Too long. Going up 9 and across 12 is longer than the straight line, so the cable sagged.**"
- Wrong: "Right: 9 + 12 = 21"; "Too short: the slant should be longer than both"; "Can't tell until it's hung."

**Stage 2 · Test** (the square-tiles panel, built on the bridge triangle). Squares are drawn on each side and the student types:
- the square on the post: 9² = **81**; on the deck run: 12² = **144**;
- both together: **225**;
- the cable's side: √225 = **15**.
- Then Orrin: *"And what the plate did?"* √81 + √144 = **21**. The two cables are drawn side by side, 15 m taut and 21 m sagging into the gorge.

**Stage 3 · Explain and fix.**
- `T.ask` (key `rune3_explain`):
  - ✓ "The root of a sum isn't the sum of the roots. √(81 + 144) = √225 = 15, but √81 + √144 = 21. The plate rooted each square on its own."
  - ✗ "√(a + b) = √a + √b, so the plate is right." (the rune itself; feedback: "That's what the plate says. Your test made 15 and 21. Which did the bridge need?")
  - ✗ "The plate forgot to square: it should be 9² + 12² = 225 m." (feedback: "225 is the square on the cable. A cable is a length: its side.")
  - ✗ "Roots never split up, not even over ×." (feedback: "√(4 × 9) = 6 = √4 × √9. They split over × and ÷, not + and −.")
- `T.typed` (id `rune3_why`, at least 40 characters): *"Mags wants it in plain words on the new plate. Why is the cable 15 m and not 21 m?"*
- **Fix 1** (`T.frac`, key `sr3_rune_fix`): the north cable: **15 m**.
- **Fix 2** (the transfer check; `T.frac`, key `sr4_rune_fix2`): the far post's plate, same hand: *"Post 8 m · Deck run 15 m · Cable 8 + 15 = 23 m"*. The true cable: √(64 + 225) = √289 = **17 m**.

Named errors on the fixes: the plate's own value (21, 23): "That's what the plate says. Square, add, then root." · c² (225, 289): "That's the square on the cable. Take the root." · the difference rooted (√63, √161): "The cable is the longest side. Add the squares."

**Losing:** as before. Two wrong fixes in Real (three in Gentle) and the rune **flares**: the grey lines thicken, a timber slips off the deck end and drops into the gorge, the panel closes. Orrin's one question: *"Where do the squares go: on the sides, or on the roots?"* It starts again from Stage 3. After a second loss Hesper's worked triangle is shown, the result is recorded as "later", and the rune breaks.

**Breaking it:** the carving cracks with a gold flash and re-cuts itself: *√(9² + 12²) = √225 = 15 m.* Mags cuts the cables to 15 m and 17 m, and the apprentice casts **Bridgecraft** for the first time (§8): gold lines run along the new cables, and the deck lifts into place. Mags: *"Fifteen. Six metres less rope, and it holds."* Orrin: *"Less, done right, usually is."*

**Sefa:** the figure on the far bank watches the deck lift and does not run until it is level. No choice this time; remembered as seen (`T.remember` `sefa_ch3_seen`). If `sefa_ch2` was `call` or `chip`, one extra narrator line: *"For a moment they lift a hand, as if to wave, and then they are gone."*

---

## 8. The Bridgecraft sigil

*Span any gap with a beam or rope of exact length.*

**Earning it (`sigil3`):** on the bridge, as the rune breaks (above): the first cast is the deck lifting. Banner, the sigil drawn in copper-gold on the apprentice's palm, confetti, a line in the Journal. (Unlike Chapters 1 and 2, the sigil is earned in the rune scene, not after it, since the bridge is the sigil's first use.)

**Using it.** At a Bridgecraft spot (a copper-gold marker: a right triangle with a square at the right angle) the panel draws the gap as a right triangle and names what is known. Three kinds, seeded per spot and visit:

| Kind | Example | Answer | Practises |
|---|---|---|---|
| **Span** | "The ledge is 6 m up and 8 m across. Beam length?" | **10** | SR3 (hypotenuse) |
| **Drop** | "Your rope is 13 m. The ledge foot is 5 m out from below the anchor. How far down does it reach?" | **12** | SR3 (leg) |
| **Deck** | "A square landing of 0.49 m² fits the gap. Its side?" | **0.7** | SR1, SR4 |

- Lengths come from Pythagorean triples (3-4-5, 5-12-13, 8-15-17, 7-24-25 and multiples up to 40) for most seeds; about one seed in three is irrational and takes the root box (√n or a tenth).
- **Too short:** "The beam drops into the gap. Too short." **Too long:** "The rope sags into the gap. Too long." Try again.
- The sum of the sides typed (a + b): "That's walking round the corner. The beam goes straight across." Counts as too long.
- After 3 wrong tries the answer is shown and the spot works anyway.

**Charge.** As before, **five pips** (one per quest's pip check: `sr1_floor`, `sr2_raft`, `sr3_ladder`, `sr3_post`, `sr4_pen`) **(Q1)**. Pips come back from gold rings (a Bridgecraft spot solved on the first try) and second looks (§8.1). **All five pips** open the chapter's secret **(Q9)**: a span from the ledge under the north end of the bridge to a hollow in the gorge wall. Inside, two old sets of initials cut side by side in the rock, *O.V.* and *M.*, with a Warden's square-and-circle mark between them, and a faded tally of squares: 1, 4, 9, 16, 25… left off at 25. (`T.remember` on Orrin: `orrin_initials`. Journal: "In the gorge wall: O.V. and M., carved side by side, a long time ago.") Pays off the Chapter 1 notebook page and the Chapter 2 painting without anyone saying the name before the Act I ending.

### 8.1 Second looks

Rules as Chapter 1 §8.1. They open once the bridge is built (`rune3_broken`) and stay open after the chapter end.

| Quest (pip key) | A | B | C |
|---|---|---|---|
| Floor `sr1_floor` | √169 = **13** | √225 = **15** | √400 = **20** |
| Raft `sr2_raft` (to a tenth) | √20 ≈ **4.5** (4.47) | √80 ≈ **8.9** (8.94) | √30 ≈ **5.5** (5.48) |
| Ladder `sr3_ladder` | legs 6, 8 → **10** | legs 9, 40 → **41** | legs 8, 15 → **17** |
| Post `sr3_post` | brace 13, out 5 → **12** | brace 25, out 7 → **24** | brace 10, out 6 → **8** |
| Pen `sr4_pen` | √0.49 = **0.7** | √(25⁄36) = **⅚** | √1.44 = **1.2** |

Named errors follow the originals:
- Floor: half (84.5, 112.5, 200); the negative root (−13, −15, −20).
- Raft: half (10, 40, 15); the lower whole number (4, 8, 5); the upper (5, 9, 6).
- Ladder: legs added (14, 49, 23); c² left unrooted (100, 1681, 289).
- Post: sides taken away unsquared (8, 18, 4); h² left unrooted (144, 576, 64); squares added (√194, √674, √136, accepted as their tenths 13.9, 26.0, 11.7).
- Pen: the decimal point moved (0.07, —, 0.12); the top only rooted (B: 5⁄36); the bottom only (B: 25⁄6).

All variants to be checked by hand and in `test_realm` before the build (no named error equals its answer).

**Places Bridgecraft opens:**

| Spot | Area | Kind | Opens | Later use |
|---|---|---|---|---|
| The gorge bridge | Brindle Ford, cells 24–26, row 13 | (the rune) | The village to the far bank, so Highstead is a short walk | Ch 4: the road out |
| The pond ledge lookout | Brindle Ford, on from the Chapter 2 pond ledge | Span | A plank to the rock spur above the waterfall: a view down the gorge (what Chapter 2 promised) | — |
| The mill race | Brindle Ford, beside the mill wheel | Span (irrational seeds) | A short cut over the race to the north field | — |
| The vault bank | Highstead, the top of the bank (Chapter 2's vault vine) | Drop | A rope down the bank to the old quarry path: a short cut to the Highstead end of the new bridge (after the rune, like every spot) | — |
| The gorge wall | Brindle Ford, the ledge under the bridge's north end (needs 5 pips) | Span | The secret | — |

**Balance and Growth in this chapter (spaced practice):** the Chapter 1 and 2 spots stay live with fresh numbers. In the story: the vault vine in the opening (Growth, if not grown in Chapter 2). The ford-post (§6.2) is plain work, not a spot.

---

## 9. The Act I ending: "Same hand" (`under`, `chapter_end3`)

1. **Under the bridge** (`under`): Orrin leads the apprentice down cut steps to the ledge under the bridge's north end (a short in-scene walk on the gorge tiles, no new area **(Q5)**). On the old cable stub, the carving he saw on harvest night, now cracked. He takes the chip from his coat (from the prologue) and lays it beside the apprentice's two.
2. Orrin: *"Three stones. Same hand. Someone is doing this on purpose."* / *"His name is Morvane. He was a student once."* He says no more **(Q7)**. If `orrin_painting` or `orrin_initials` is remembered, the apprentice gets one `T.choose` (not a check): **"The painting in your tower…"** / **"The initials in the wall…"** / **say nothing**. Orrin's answer to either: *"Another time."* (Remembered as `asked_orrin_morvane`.)
3. **The Emberdale hat** **(Q13)**: back at Hesper's cottage, Hesper gives the apprentice the Emberdale hat (canola-gold band, wheat sprig, frost-blue tip; bible §2). *"Every bit of Emberdale's maths you've learned, you've used for someone. That's the hat."* It can be swapped for the Novice hat at home or at Hesper's cottage (bible §2).
4. **Pell stays:** Hesper asks Pell to be her apprentice. Pell: *"Me? I halve square roots."* Hesper: *"You did. You don't now."*
5. **The village crosses the new bridge** to Highstead for the first time since harvest night, the same walk as the prologue, this time in daylight.
6. Orrin: *"Riverholm next. Taddeus Quill keeps the Great Scales there, and the river is rising. We leave when you're ready."* `""`: "End of Chapter 3: The Bridge. End of Act I." Then the report **(Q6)**.

---

## 10. Places

No new areas: Brindle Ford and Highstead as built. New or changed things:

| Thing | Where | Notes |
|---|---|---|
| The broken bridge → the new bridge | Brindle Ford, cells 24–26, row 13 (and the far-bank end) | Broken and blocked until `rune3_broken`; then a timber deck with two posts at each end and stay cables (two lengths), walkable. Joins the village to the far bank |
| The old cable plate | North bridge post | A prop to talk at; the carving cracks and re-cuts |
| Cut steps and the ledge | Brindle Ford, the north side of the gorge under the bridge | Opened after the rune, for `under`; the gorge-wall spot and the hollow (secret) on the same ledge |
| The threshing floor | Beside the common barn | Cracked flags, then a 12 × 12 grid of new flags after `floor_done` |
| Hesper's garden path | Beside her cottage | Square patches of stones (the lesson) |
| The ford posts and raft | Highstead ford | Two posts; Bram's square raft and rope after `raft` starts; the moved post after `raft_done` |
| The grain-tower hatch and ladder | Highstead, a grain tower | Pell and the cat at the hatch during `ladder`; a 13 m ladder against the tower after |
| The footings | North end of the bridge | Stakes and a knotted rope; two posts after `footings_done` |
| Goat pens | Common field (north field) | Two square pens of hurdles after `pens_done`; goats (check the pack; sheep recoloured if none) |
| Bridgecraft spots | As the table in §8 | Copper-gold right-triangle mark, a different shape and colour from Balance's gold and Growth's green-gold |

**New models:** new bridge (deck, posts, cables at two lengths, so the rune can show the sagging cable), cable plate, ladder (13 m), raft, ford post, hurdles, goats, knotted rope, flagstone grid, plank and rope for the spots, the Emberdale hat (voxel-people). **New person:** Mags Carrow.

**Area rules kept:** as Chapter 1 §9. The bridge must be blocked until the rune and walkable after; `test_nav` with the bridge broken and built, each Bridgecraft spot open and shut, and the ledge reachable only after the rune.

---

## 11. Report

| Row | From |
|---|---|
| First try by code: SR1 (lesson, stones, back, floor, ±, −√25, which squares), SR2 (raft, fit, irrational, order), SR3 (ladder, why root, which triangles, predict, 7-24-25, post, √84 leg, why subtract, rune fix), SR4 (pen, ⁹⁄₁₆, the sum, rune fix 2) | `Story.record` keys above |
| "In my own words": what √ means, for Pell; why the cable is 15 m, for Mags | `T.typed` ids `sr1_pell`, `rune3_why` |
| The rune: predicted right? broke on the first attempt or after a flare? | rune stages |
| Bridgecraft charge (0–5 pips): from first tries, gold rings and second looks; spots solved | sigil state |
| Balance and Growth spots solved in this chapter | sigil state |
| Mode (Gentle or Real), time played | engine |

One chapter at a time, as Chapter 2. Not recorded: the √(−25) question, the 9^½ question. Report labels by key go in the script (`math9-realm-ch3-script-v1.md`, phase 2).

---

## 12. Evidence check (Tier 1 unit: all five)

| Checklist item | Where in Chapter 3 |
|---|---|
| Produce from memory | Every length and root is **typed** (`T.frac`, root box, squeeze panel); the two typed explanations |
| Explain or justify | The lesson's self-explanation; ± on the floor; "can he write it exactly?" at the ford; "why root at the end?" and "why subtract?"; predictions at the footings and the rune; the rune's typed reason |
| Prior content mixed in | Ordering roots and decimals on Chapter 1's number line (RN1); decimals and fractions in the pens (RN1, RN3); 9^½ by the product law (PE3); Balance and Growth spots; Growth in the opening |
| Formative signal | The report by SR code; named errors say which wrong rule was used (halving, adding the sides, c² left unrooted, rooting the top only) |
| Worked example before practice | Hesper's square stones before the first check; the squeeze shown on the panel before the estimate; Pythagoras on the square-tiles panel in the ladder quest's hint; each quest's *why* line after the last try |

---

## 13. What the build needs

**Reuse:** everything Chapters 1 and 2 use (`T.frac`, `T.ask`, `T.typed`, `T.box`, the number-line panel, the soft gate, second looks, sigil spots, the chapter picker, the report). The "third" tier applies to the new panels too.

**New pieces:**

| Piece | What it does | Test-player move |
|---|---|---|
| Root box (Realm panel) | Takes `√n` / `sqrt n` (exact, compared as n), a decimal to a tenth, or an exact value. Right if √n matches, or the decimal is √n correctly rounded to a tenth. The tenths either side: "Close. Check the next digit.", not a try. Returns the tier and the value, so named errors (given as n or as a tenth) can be matched. | right / second / wrong like `frac` |
| Squeeze panel (Realm panel) | A ladder of perfect squares with the radicand slotted in; two boxes for the whole numbers either side (steps), then a root-box estimate | fills the steps, then the estimate, or the named wrong value first |
| Square-tiles panel (Realm panel) | Draws a right triangle with a square on each side, sized to the numbers; boxes for each square, the sum and the root (lesson, ladder hint, rune Stage 2). An option draws two cables side by side. | fills every box |
| Bridgecraft spots | A third sigil kind: Span, Drop, Deck; `spot_numbers`, `spot_judge` (too short / too long); state in flags (`bridge_lookout` …) and `S.sr` | types the length |
| Chapter 3 | `ch3.gd` (answers, variants, judges), the chapter picker's third entry, the start-here path with two lent sigils | `chapter=3` |
| Map change on a flag | The bridge tiles walkable after `rune3_broken`; the ledge steps after it too | — |
| Hat swap | The Emberdale hat on the profile; "Change hat" at the hat peg, at home and at Hesper's cottage | — |

**Tests** (headless Godot, added to `test_realm.gd`):
- An answer table for every check and every second-look variant: no option or named error marked wrong gives the right value, worked exactly (√n compared as n).
- The root box: √n forms, the correct tenth, both neighbours as "close", and every named error.
- Bridgecraft spots: for every seed, the answer fits exactly; one tenth (or one unit) less and more are too short and too long; a + b is too long.
- The full chapter by `auto=right|second|wrong`, Gentle and Real, two rune losses, and starting at Chapter 3 with no save.
- Save, stop and resume at each rune stage (by hand, as T-038).
- `test_nav` with the bridge broken and built, each spot solved and unsolved, the ledge before and after.

---

## 14. Open points

None. Q1–Q14 were answered on 2026-11-15, all as recommended. The script (`math9-realm-ch3-script-v1.md`) and the bible's Chapter 3 list match this design.
