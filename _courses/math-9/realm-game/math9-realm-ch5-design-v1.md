# The Measure of the Realm — Chapter 5 Design v1
## "The Sealed Gates" · Linear equations and inequalities · Sigils: the Scales and Wards
*Written 2026-11-30 (board T-064), not built. Story: `math9-realm-story-v1.md`, §7 (Act II, Chapter 5). Same shape as `math9-realm-ch4-design-v1.md`; anything not said here works as in Chapters 1 to 4. The teacher's decisions (2026-11-30) are marked **(Q n)** where they apply: Q1 Scales mid-chapter, Wards at the end; Q2 typed answers with a balance panel as support; Q3 the two doors are the rune's last stage and Sefa is behind the second; Q4 the ferries come back as a given one-variable equation. The script is `math9-realm-ch5-script-v1.md`.*

**It needs Chapter 4:** Riverholm, the Three Mouths, the equation box and Pathsight spots are used here.

> **Gate (games):** Outcomes: LE1–LE5. Model: a step-based story; every check is an exact value, a filled-in inequality, or a solution set on a number line; the rune breaks only when the prediction, test, fixes and doors are right. Turn-based. Test hook included (`?debug=1`, `chapter=5`, `auto=right|second|wrong`, a `solve` on every panel).

**Read with:** `notes-packages/math-9/linear-equations/math9-linear-equations-notes-v1.md` (every quest matches one section), `_courses/math-9/_context.md` (depth ceiling: multi-step linear equations with rational coefficients, one-variable inequalities on a number line, **no compound inequalities, no systems, no quadratics**), `_games-context.md`.

**I can** (under the title): *I can solve a linear equation by doing the same thing to both sides, check it in the original, solve an inequality and show it on a number line, and turn a problem in words into either one.*

---

## 1. What changed from the story bible

| Notes section | Code | In the game |
|---|---|---|
| 1 One- and two-step equations | LE1 | The lesson (the Great Scales); **The cistern ledger** (new) |
| 2 Brackets, like terms, both sides | LE2 | **The sealed lock gates** |
| 3 Rational coefficients | LE3 | **The lost cargo**; then the Scales sigil |
| 4 Inequalities | LE4 | **The floodwall** |
| 5 Problem solving | LE5 | **Safe barge loads** |
| 1, 2 and 4 together | LE1, LE2, LE4 | The rune (the floodgate seal and the two doors) |

- **Five quests, not four.** The bible put LE1 and LE2 in one quest, and had the barge loads (a word problem, LE5) before the floodwall (LE4). Now one per section, in notes order, five pips.
- **The barge holds 620 kg, not 600.** At 600 the answer is exactly 13 sacks. At 620 the algebra gives 13.5, so the student must round down in context, as the notes' plumber example does.
- **Wards are one-sided.** "Hold any amount in a safe range" would be a compound inequality, above the ceiling. A Ward holds everything on one side of a mark.
- **The lost cargo is Bram's Highstead seed**, soaked in the flood. No new merchant.
- **The doors are in the rune, and Sefa is behind the second (Q3).** Identities and contradictions are on the course misconception list ("an equation must have exactly one solution"), but the notes only raise them in the pre-check and the synthesis. So the rune gives a short teaching line first (§7, Stage 4).

---

## 2. Shape of the chapter

```
ch5_open → lesson5 → ledger                                 (after notes Section 1)
gate:2 → gates                                              (after Section 2)
gate:3 → cargo → sigil5a (the Scales)                       (after Section 3)
gate:4 → wall                                               (after Section 4)
gate:5 → barge → seal (rune) → sigil5b (Wards) → chapter_end5   (after Section 5)
```

| Part | Time | Save point |
|---|---|---|
| Opening | ~4 min | each step |
| Lesson | ~10 min | each step |
| Each quest (five) | 7–9 min | each step |
| The Scales sigil | ~3 min | each step |
| Seal to chapter end | ~25 min | each step; the rune saves at each stage |
| **Whole chapter** | **~85–90 min**, spread across the unit | |

**No clock anywhere.** The rising or falling water is story only; no calculation is timed.

**Modes, tries, the answer after the last try, the "third" tier:** as Chapter 1. **The hint button** is **Ask Taddeus**.

**Starting Chapter 5:** opens when Chapter 4 is finished, with the "download your Chapter 4 report first" box. A class that starts here gets a six-line recap (the Measure, the Wardens, Orrin, the false runes and Morvane's name, the flood, "the gates will not open"), makes the hero, and is lent **Balance, Growth, Bridgecraft and Pathsight**. The cat is named in the recap (default "Soot"). No Emberdale hat.

---

## 3. People of Chapter 5

| Person | Where | Role |
|---|---|---|
| **Taddeus Quill** | The Scale-Hall | Mentor; the lesson; both sigils |
| **Captain Roan Ashby** | Follows you | Says the wrong idea first; the floodwall |
| **Orrin Vael** | The floodgate | Asks the predict and "why?" questions at the rune |
| **Hollis Fen** | The cistern | The cistern ledger |
| **Nell Brannock** | The Three-Mouth lock | The sealed lock gates |
| **Tamsin Reed** | Beside Nell, waiting for a boat | One check (the ferries) |
| **Bram Ostler** | The quay | The lost cargo |
| **Dace** | The ferry landing | Safe barge loads |
| **Sefa** | The seal room | Speaks for the first time (§7) |
| **The cat** | Follows | — |

**No new models of people.** Sefa uses the existing `sefa` model; a hood-down copy is wanted for §7 (§10).

**Roan has changed a little.** Chapter 4's `roan_ch4` (the note "You explain it, Captain. You can."; both choices are remembered, and start-here classes have neither and get a third line) gives one opening line: *"I explained it. Twice. The second time they listened."* Otherwise: *"You explained it well. I'd have gone red."* Roan still guesses first, now as a guess and not a boast.

**Taddeus's lines:**
- First try right: *"Both sides, every time. Neatly done."*
- A wrong answer: *"What was done to the unknown last? Undo that first, and on both sides."*

---

## 4. Opening: "The water will not leave" (~4 min, no maths)

1. Four days after the crest. The rain has stopped, but the Low Town is still knee-deep. Roan: *"The river's dropped. The town hasn't. The water can't get out."*
2. The flood must drain through the lock gates on the Millbourne and the great floodgate on the Greyrush. **All of them are shut, and each carries a number-lock nobody in Riverholm set.**
3. Nell has tried every key she has. Taddeus, at the Scale-Hall door: *"They are equations. A gate like that opens to the one number that balances it. Come in out of the wet."*

Sets up: the gates (quest 2), the seal (the rune), why Dace and Bram can't move.

---

## 5. The lesson: the Great Scales (LE1)

**Setting:** the Scale-Hall. The hairline grey crack from Chapter 4 is still there. Taddeus: *"It holds. For now."* (No one explains it. Chapter 6.)

**Refutation first.** On the left pan, two sealed sacks and three 1 kg weights; on the right, eleven 1 kg weights. Level. *2x + 3 = 11.* **Roan:** *"Easy. Take the three off."* He lifts three weights off the **left pan only**. The beam tips right. Taddeus: *"You have changed what it says. Put them back."*

**Worked example** (balance panel, §13, stepped through by Taddeus):

| Line | What was done |
|---|---|
| 2x + 3 = 11 | the start: level |
| 2x = 8 | − 3 on both sides: level |
| x = 4 | ÷ 2 on both sides: level |
| 2(4) + 3 = 11 ✓ | check in the **original** |

**Self-explanation** (`T.ask`, key `le1_lesson`): *"Why did Taddeus take 3 from both pans?"*

| Option | Right? | Feedback on a wrong pick |
|---|---|---|
| "Because the pans were equal, and taking the same from each keeps them equal." | ✓ | — |
| "Because you always subtract first." | ✗ | "If it said 2x − 3, he would add. What does doing it to both pans keep true?" |
| "To move the 3 over to the other side." | ✗ | "Nothing moved across. Three came off each pan." |
| "Because 11 is bigger than 3." | ✗ | "It works for any numbers. What stays true after each step?" |

**Check 1** (`T.frac`, key `le1_scale`): Taddeus loads *3x + 4 = 25*. **7**. Named errors: 29⁄3: "That adds 4 to the right. Undo + 4 by subtracting." · 21: "That's 3x. One sack?" · 63: "That multiplies by 3. Undo × 3 by dividing." · 13⁄3: "That shares the 25 by 3 but not the 4. Take the 4 off first, or divide everything."

**Check 2** (`T.ask`, key `le1_verify`): *"How can you be sure of 7?"* Right: "**Put 7 into 3x + 4 = 25: 21 + 4 = 25.**" Wrong: "Put 7 into 3x = 21" (feedback: "If a step before that line was wrong, that check would miss it. Use the original."); "Do the same steps again" (feedback: "You could make the same slip twice.").

**`T.typed`** (id `le1_roan`, at least 30 characters): *"Roan still wants to take weights off one pan. Tell Roan, in your own words, what goes wrong."*

---

## 6. The help quests

**How an equation check works (Q2).** The student solves on paper and **types x** (`T.frac`, exact values). Three supports:
- **Balance panel** (§13): *Expand brackets* (only when there are any), *Collect like terms*, and *Do to both sides* + − × ÷ a number or an x-term. It writes the next line. It stops one step short: the last division is the student's. It never types the answer. In **Gentle** it is open from the start; in **Real** it opens after a first miss, with the named error.
- **Verify**: after a right answer the student types **both sides' values** in the original (one value when the right side is a number). A slip here is corrected and not recorded.
- The first typed answer is the recorded one.

**How an inequality check works.** The **Ward panel** (§13): pick the symbol (< > ≤ ≥), type the endpoint, set the circle (open or closed) and the arrow (left or right), then **test one value inside and one outside**. Recorded: the symbol and endpoint (key), and the drawn circle and arrow (`key_line`).

Named errors marked * are the misconceptions the notes refute.

### 6.1 The cistern ledger (LE1) — Hollis Fen
- **Lead-in:** Hollis is refilling the cistern from the high tanks. The flood smudged his ledger: every line has lost one number. Levels are in centimetres from the safe mark, so some are negative.
- **Roan:** "Below the mark's minus. So you just stick a minus on the answer."
- **Check 1** (key `le1_one`): the level was *x*, rose 6, and stood at −2. *x + 6 = −2*: **−8**. Errors: 4: "That's −2 + 6. Undo + 6." · 8: "The size is right. Which side of the mark?" · −4: "Is −4 + 6 equal to −2?"
- **Check 2** (key `le1_two`, **the pip**): it stood at 10, and 4 pulls of the pump lowered it *x* each, to −18. *10 − 4x = −18*: **7**. Errors: −7*: "−28 ÷ −4. Negative divided by negative?" · 2: "That adds 10 to −18. Undo the 10 by subtracting it from both sides." · −2: "Try it: 10 − 4(−2) is 18, not −18." · 28: "That's 4 pulls. How much was one?"
- **Check 3** (key `le1_frac`): *x* litres were shared among five tanks; one tank got 3 more, and its gauge read −1. *x⁄5 + 3 = −1*: **−20**. (The gauge counts litres above or below its mark; x is the change, so it can be negative.) Errors: −4: "That's x⁄5." · −4⁄5: "Undo ÷ 5 by multiplying." · 10: "−1 + 3. Undo + 3 first." · −8*: "You multiplied the −1 by 5 but not the 3."
- **Check 4** (`T.ask`, key `le1_ledger`): the ledger says *"x − 7 = 12, so x = 5."* Right: "**He took 7 away. To undo − 7, add 7 to both sides: x = 19.**" Wrong: "Nothing: 12 − 7 is 5" (feedback: "Put 5 in: 5 − 7 is −2."); "He should divide: 12⁄7".
- **Hint:** "Read it as a story of what happened to x. Undo the last thing first."
- **Why:** "10 − 4x = −18. Take 10 from both sides: −4x = −28. Divide both by −4: x = 7. Check: 10 − 28 = −18."
- **Payoff:** the ledger balances. Hollis: *"I shall write in pencil and check in ink."*
- **Mixed review:** integer operations (RN2).

### 6.2 The sealed lock gates (LE2) — Nell Brannock, with Tamsin
- **Lead-in:** three gates on the Millbourne, each with a number-lock. A gate opens only to the value that balances it.
- **Roan:** "Three times x minus 2. That's 3x − 2."
- **Check 1** (`T.ask`, key `le2_dist`): *"3(x − 2) is three bundles of (x − 2). What is it?"* Right: "**3x − 6: the 3 multiplies both.**" Wrong: "3x − 2" * (feedback: "Try x = 10. 3 × 8 is 24. 3x − 2 is 28."); "3x + 6" (feedback: "3 × −2 is −6.").
- **Check 2** (key `le2_gate`, **the pip**): *3(x − 2) + 4 = 19*: **7**. Errors: 17⁄3*: "That's from 3x − 2 + 4. The 3 multiplies the 2 as well." · 3: "x − 2 = 5. Undo − 2 by adding." · 29⁄3: "You added the 4. Undo + 4 by subtracting." · 5: "That's x − 2."
- **Check 3** (key `le2_both`): *7x − 4 = 3x + 12*: **4**. Errors: 8⁄5: "7x and 3x are on opposite sides. Take 3x from both." · 2: "Undo − 4 by adding it to both sides." · 16: "That's 4x."
- **Check 4** (key `le2_neg`): *−2(x − 5) = 4x − 8*: **3**. Errors: ½*: "The −2 multiplies the −5 too." · −1⁄3*: "−2 × −5 is +10." · 9: "Undo −2x by adding 2x to both sides: 6x, not 2x." · −3: "−6x = −18. Negative divided by negative?"
- **Check 5** (key `le2_ferries`) **(Q4)**: the gates are open, and Tamsin is waiting. *"Dace is 2 coppers a crossing, Perrin 5 and then 1 a crossing. You read off the graph where they match. Can you get it without the graph?"* The equation is **given**: *2n = n + 5*. **5**. Errors: 5⁄3: "Take n from both sides, don't add it." · 10: "10 coppers is the cost. How many crossings?" *"Same as the graph. It had better be."* (One equation, one unknown; nothing is set up by the student.)
- **Hint:** "Expand, collect, get the x's on one side, then undo."
- **Why:** "3(x − 2) + 4 = 19. Expand: 3x − 6 + 4 = 19. Collect: 3x − 2 = 19. Add 2: 3x = 21. Divide by 3: x = 7. Check: 3 × 5 + 4 = 19."
- **Payoff:** three gates swing. Brown water pours out of the Low Town, but only to the ankle: the great floodgate is still shut.
- **Mixed review:** the ferries (LR4).

### 6.3 The lost cargo (LE3) — Bram Ostler
- **Lead-in:** Bram's Highstead seed was caught in the Low Market. The labels have the full weights, or had. The miller pays by the label.
- **Roan:** "Clear the fraction: times 3 gets rid of it. 2L + 4 = 66."
- **Check 1** (key `le3_crate`, **the pip**): a third of the seed washed out and 4 kg of mud got in. The crate weighs 22 kg. *⅔L + 4 = 22*: **27** kg. Errors: 31*: "That's Roan's: the 4 has to be multiplied by 3 too." · 5*: "You multiplied the 4 by 3 but not the 22." · 12: "18 × ⅔. Undo × ⅔ by dividing." · 39: "You added the 4."
- **Check 2** (key `le3_both`): two sacks of the same label. Half of one, less 3 kg spilled, balances a third of the other with 1 kg of mud. *x⁄2 − 3 = x⁄3 + 1*: **24** kg. Errors: 4*: "The 6 clears the fractions, but the −3 and the 1 need it too." · 19*: "The 1 needs × 6 as well." · 9*: "The −3 needs × 6 as well."
- **Check 3** (key `le3_dec`): on the night of the crest the water by Bram's cart stood 1.5 m at midnight and rose 0.4 m an hour. When was it at 0.3 m? *0.4x + 1.5 = 0.3*, x hours after midnight: **−3**. Errors: 3: "0.3 is lower than 1.5. Was that before midnight or after?" · 4.5: "You added 1.5." · −3.675*: "You multiplied the left side by 10. The 0.3 too." Then Bram (not recorded): "Minus three?" → *"Three hours before midnight: nine o'clock."*
- **Check 4** (`T.ask`, key `le3_every`): *"Why must **every** term be multiplied?"* Right: "**Both whole sides are multiplied by the same number, so the scale stays level. Missing a term changes one side.**" Wrong: "Only fractions need it; whole numbers are already clear" *; "It's just neater".
- **Hint:** "What number clears every bottom at once? Multiply every term on both sides by it."
- **Why:** "⅔L + 4 = 22. Times 3, every term: 2L + 12 = 66. Take 12: 2L = 54. L = 27. Check: 18 + 4 = 22."
- **Payoff:** the miller pays for 27 kg. *"Never was so glad of a fraction."*
- **Mixed review:** fraction and decimal operations (RN3, RN4); a negative time read as "before".

**Then `sigil5a`: the Scales** (§8).

### 6.4 The floodwall (LE4) — Captain Roan Ashby
- **Lead-in:** the masons must mend the floodwall before the next rain. They can start once the pool behind it is **at most 4 m**. It is 6.5 m and the pumps lower it 0.5 m an hour.
- **Why it flips, before the rule.** Taddeus's chalk on the wall, two marks at 1 and 3: *3 > 1.* Times −1: the marks swing across zero to −3 and −1 (a short number-line animation; the student picks the symbol, not recorded): *−3 < −1.* *"They changed places. So the sign must."*
- **Check 1** (Ward panel, key `le4_level`, **the pip**): *6.5 − 0.5t ≤ 4*: **t ≥ 5**, closed, right. Roan: "t ≤ 5. Subtract, divide, done." Errors: (≤, 5)*: "Test t = 0: the pool is 6.5 m. Is that at most 4?" · (>, 5): "At hour 5 it is exactly 4. Does 'at most 4' allow 4?" · (≥, 21) or (≤, 21): "Undo the 6.5 by subtracting it." · "= 5": "Is hour 6 all right too? Then 5 alone isn't the whole answer." Line errors: open circle: "5 is in: use a closed circle." · arrow left: "Is hour 0 in?"
- **Check 2** (key `le4_noflip`): the old wall-stone hums while *4x + 20 > 8* (x cm on its mark): **x > −3**, open, right. Errors: (<, −3)*: "You divided by 4, a positive. Nothing changed places." · (≥, −3): "At −3 it is exactly 8. Is 8 greater than 8?" · (>, 7) : "Undo + 20 by subtracting."
- **Check 3** (key `le4_both`): the two sluices: *5 − 3x < x − 7*: **x > 3**, open, right. Errors: (<, 3)*: "You divided by −4. What happens to the sign?" · (>, −3) or (<, −3): "−12 ÷ −4: what sign?" (Solving to 12 < 4x, so 3 < x, with no flip, is just as right. Feedback on success says so.)
- **Check 4** (`T.ask`, key `le4_always`): Roan: "So it always flips." Right: "**No. Only when you multiply or divide both sides by a negative, because that reverses the order. Adding or subtracting anything never does.**" Wrong: "Yes, in every inequality" *; "Yes, whenever there's a minus sign in it" (feedback: "4x > −12 has a minus sign in it. Did it flip?").
- **Hint:** "Solve it like an equation. Each time you multiply or divide, ask: by a negative?"
- **Why:** "6.5 − 0.5t ≤ 4. Take 6.5: −0.5t ≤ −2.5. Divide by −0.5 and flip: t ≥ 5. Test 6: 3.5 ≤ 4, yes. Test 0: 6.5 ≤ 4, no."
- **Payoff:** the masons start at hour 5. Roan, to a sergeant: *"At hour five **or later**. It's a whole line, not a dot."*

### 6.5 Safe barge loads (LE5) — Dace
- **Lead-in:** the Low Town needs flour. Dace's barge may carry **at most 620 kg**. Dace weighs 80 kg; a sack is 40 kg. The four steps are chalked on the mooring post: **Define · Translate · Solve · Interpret.**
- **Roan:** "Thirteen and a half. Call it fourteen."
- **Check 1** (inequality box, key `le5_write`): *n* = number of sacks. [80] + [40] *n* [≤] [620]. Errors: 80 and 40 swapped: "Which one does each sack add?" · ≥: "'At most 620' means 620 or less." · <: "Could it carry exactly 620?" · =: "Does it have to be full?"
- **Check 2** (Ward panel, key `le5_solve`): **n ≤ 13.5**, closed, left. Errors: (≥, 13.5)*: "You divided by 40, a positive." · (≤, 15.5): "Where's Dace?" · (≤, 17.5): "Undo + 80 by subtracting."
- **Check 3** (`T.frac`, key `le5_sacks`, **the pip**): the most sacks Dace can carry: **13**. Errors: 13.5: "Half a sack?" · 14: "80 + 40 × 14 = 640. Over." · 15: "That leaves Dace on the bank." · 17: "Undo + 80 by subtracting."
- **Check 4** (`T.frac`, key `le5_rings`): the mooring rings on this side have even numbers. Three in a row add to 78. The first? *n + (n + 2) + (n + 4) = 78*: **24**. The student writes it on paper; only the answer is typed. Errors: 25: "That's n, n + 1, n + 2. Even numbers go up by 2." · 26: "That's the middle one." · 28: "That's the last one."
- **Check 5** (`T.frac`, key `le5_profit`): Dace spent 84 coppers on a new pole and earns 3 a load. The fewest loads to make a **profit**: 3c − 84 > 0, c > 28, so **29**. Errors: 28: "At 28, Dace has exactly 0. Is that a profit?" · 81: "Undo × 3 by dividing." · 87: "Where does the 3 come in? Each load earns 3."
- **Interpret** (`T.typed`, id `le5_why`, at least 30 characters): *"Why does 13.5 become 13 for the sacks, but 'more than 28' become 29 for the loads?"*
- **Hint:** "Write what n is, in words, with its unit. Then read the sentence one piece at a time."
- **Why:** "80 + 40n ≤ 620. Take 80: 40n ≤ 540. Divide by 40: n ≤ 13.5. Whole sacks, so at most 13. Check: 80 + 520 = 600."
- **Payoff:** flour in the Low Town. Dace: *"Thirteen. And I've a hand's breadth of board to spare."*

---

## 7. The false rune: the floodgate seal (LE1, LE2, LE4)

**Where:** the **seal room**, a new room inside the Greyrush floodgate, behind a door the Scales sigil opens (its first story use). The seal is a bronze wheel with a number ring. Orrin waits at the foot of the stair and stays there: *"I'll hold the lamp."*

**The seal, re-carved under grey lines:**

*Open to x, where **−3x + 5 = 17.** −3x = 12. Divide by a negative: flip the sign. **x = 4.***

Roan: *"Flip it. We just learned that. On the wall."* (It is a half-remembered truth, which is why it is tempting.)

**The panel** (`T.box("rune5", …)`, four stages, each saved):

**Stage 1 · Predict** (`T.ask`, key `rune5_predict`). Orrin: *"Before you turn it. Will 4 open it?"*
- Right: "**No. −3 × 4 + 5 is −7, not 17.**"
- Wrong: "Yes: dividing by a negative flips the sign" * (feedback: "Put 4 into the top line and see."); "Yes: −3 × 4 is 12" (feedback: "−3 × 4 is −12."); "No: it should be 12" (feedback: "12 is what −3x equals. What is x?").

**Stage 2 · Test** (the balance panel shows −3x + 5 = 17 and stays level at each step; the wheel takes numbers). Type the value the panel's last line gives: −3x = 12, ÷ −3 → **−4** (key `rune5_test`). Errors: 4*: "The wheel turns to 4. The seal reads −7 on one side and 17 on the other. Grey." · −22⁄3: "Undo + 5 by subtracting." · 22⁄3: same. Then both are put in the original side by side: **−3(4) + 5 = −7** and **−3(−4) + 5 = 17**.

**Stage 3 · Explain and fix.**
- `T.ask` (key `rune5_explain`):
  - ✓ "12 ÷ −3 is already −4; that is where the sign comes from. An equation says two things are equal, and equal things have no order to reverse. Only an inequality sign flips."
  - ✗ "The seal is right: always flip when you divide by a negative." * (feedback: "What did 4 give you?")
  - ✗ "You never flip anything, in equations or inequalities." (feedback: "Remember 3 > 1 and −3 < −1 on the wall.")
  - ✗ "You flip only if the answer comes out positive." (feedback: "What does the sign on x say about the order of two sides?")
- `T.typed` (id `rune5_why`, at least 40 characters): *"Roan wants it for the watch: when does a sign flip, when doesn't it, and why?"*
- **Fix 1** (`T.frac`, key `rune5_fix`): the second ring: *−2x − 7 = 9*: **−8**. Errors: 8*: "That's the seal's way. Put it in: −2(8) − 7." · −1: "Undo − 7 by adding." · 16 or −16: "That's the whole x-term. Divide by the −2." 
- **Fix 2** (the transfer check; Ward panel, key `rune5_fix2`): the water-ward beside it, same hand: *−2x + 1 ≤ 9, so **x ≤ −4**.* Here the hand flipped nothing. **x ≥ −4**, closed, right. Errors: (≤, −4)*: "Test 0: is 1 ≤ 9? Then 0 must be in." · (≥, 4) or (≤, 4): "8 ÷ −2: what sign?" · (>, −4): "Test −4: 9 ≤ 9 is true." Orrin: *"It flips where it shouldn't, and doesn't where it should. That's what a rule is worth without its reason."*

**Stage 4 · The two doors.** The wheel turns. Behind the seal are two doors, both stamped **UNSOLVABLE**.

Teaching line (Taddeus's note, pinned by Orrin's lamp): *"Most equations balance for one number. Some balance for every number, some for none. Try a few keys. Then solve, and see what is left when the x's are gone."*

| | Door A | Door B |
|---|---|---|
| Equation | 2(x + 3) = 2x + 6 | x + 5 = x + 2 |
| Try any two keys (typed; not recorded) | every key balances | no key balances |
| Solve on the panel: what is left? (typed, `0 = [ ]`) | **0 = 0** (key `rune5_a`) | **0 = −3** (key `rune5_b`) |
| Which is it? (`T.ask`, keys `rune5_a_kind`, `rune5_b_kind`) | **Every number** | **No number** |

- For the last line, both sides have the left-hand constant taken away: Door A 6 − 6 = 0; Door B 2 − 5 = −3. Door B also accepts **3** (from 5 − 2 on the other side: 3 = 0). Error 7 for B: "Take 5 from both sides: 2 − 5." Error 12 for A: "Take 6 from both sides."
- Wrong kind options: "One number: 0" (feedback: "x disappeared. The 0 left is not x. Is the sentence true, or false?"); the other kind ("Read what is left. Is it ever true?").
- **The latch** (`T.frac`, key `rune5_zero`; the trap the other way): Door A's inner latch: *3(x + 1) = 2x + 3*: **0**. Errors: 2*: "The 3 multiplies the 1 as well." · 6⁄5: "Take 2x and 3 from both sides, don't add them." Then (`T.ask`, not recorded): "Is 0 'no solution'?" Right: "**No. x = 0 is one solution, and it balances: 3 = 3.**" (Wrong options: script §18.)

**Losing:** two wrong fixes in Real (three in Gentle), counted over Fix 1, Fix 2, the two kinds and the latch: the rune **flares**, the wheel spins shut, and a hand's height of brown water comes under the door; the panel closes. Orrin's question: *"What are you dividing: an equals, or an order?"* It starts again from Stage 3 (or from Stage 4 if Stage 4 was reached). After a second loss Taddeus's worked example (2x + 3 = 11) and one line of each kind (2x < 6; −2x < 6) are shown, the result is recorded as "later", and the rune breaks.

**Breaking it:** gold runs round the wheel: *x = −4.* Door A swings open on the floodgate's winch. The apprentice and Roan turn it, the gate rises, and the Low Town drains into the Greyrush. Door B has no key and never did: its carving cracks, and the door comes off the wall in one grey sheet.

**Sefa (Q3).** Behind Door B, in a bare cell, a grey-cloaked figure sits with their hood down. It is the one from the grain stone.
- sefa: *"They told me to guard it. Then they shut it."* / *"I tried every number. I thought I was slow."*
- If `sefa_ch2` is `call`: *"You called out to me once. I should have stayed."* · `chip`: *"You held up a chip. I kept thinking about it."* · `go`: *"You let me go, once. Why?"* (start-here classes: none.)
- If `sefa_ch4_mark`: *"The question mark was mine."*
- Roan has a hand on the bell-rope. A choice, remembered as `sefa_ch5`, never a check:

| Choice | What happens | Saved |
|---|---|---|
| **"Go. Ask your questions out loud."** | Sefa goes out by the winch stair, looking back once. | `go` |
| **"Sit down. Tell me how it ended up shut."** | Sefa tells two things: the orders come in grey ink, from someone who never explains; and "he is coming here himself." Then goes. | `talk` |
| **"Captain, call the watch."** | Roan takes Sefa to the lock-house. Roan, after: *"Door was open this morning. Nobody forced it. Found this."* A slate: *x + 5 = x + 2*, and under it, worked properly, *no number.* | `watch` |

All three leave Sefa alive and away, so Act III works for every save. `go` and `talk` count as "spared" (bible §8); `watch` does not.

---

## 8. The two sigils

*The Scales unlock by balancing. A Ward holds everything on one side of a mark.*

**`sigil5a`, the Scales** (after the cargo, in the Scale-Hall) **(Q1)**. Taddeus lays the apprentice's hand on the beam. Banner, the sigil in bronze and gold, confetti, Journal line. **Three pips:** `le1_two`, `le2_gate`, `le3_crate`.

**`sigil5b`, Wards** (after the rune, on the floodgate walk). *"A number is a place. This is a direction."* **Two pips:** `le4_level`, `le5_sacks`.

| Kind | Example | Answer | Practises |
|---|---|---|---|
| **Scales · Lock** | "The lock reads 4x − 7 = 13." | **5** | LE1 |
| **Scales · Two pans** | "The lock reads 2(x + 1) = x + 9." | **7** | LE2 |
| **Scales · Split** | "The lock reads x⁄3 + 2 = 6." | **12** | LE3 |
| **Wards · Hold** | "The water comes over while 8 − 2x < 2. Set the Ward on it." | **x > 3** (open, right) | LE4 |
| **Wards · Count** | "The walkway bears 400 kg. You and the cat are 50; each stone is 60. How many stones at most?" | **5** (350 ÷ 60 is not whole) | LE5 |

- Answers are whole numbers from −12 to 12 (Split: multiples of the denominator, up to 30). About one seed in three has a negative answer. Half of the Hold seeds divide by a negative, half do not. Count seeds never come out whole.
- **Wrong:** Scales: "The pans tip. The lock stays shut." Wards: "The Ward slides off the mark." After 3 wrong tries the answer is shown and the spot works anyway.

**Places they open:**

| Spot | Area | Kind | Opens | Later use |
|---|---|---|---|---|
| The seal-room door | The Three Mouths, the Greyrush floodgate | Lock (in the story) | The seal room | Act II ending |
| The cistern strongroom | Riverholm, the cistern-house | Two pans | A gold ring; Hollis's old ledgers | — |
| The boat-shed | Riverholm, by the ferry landing | Split | A gold ring; a short cut along the quay | Ch 6: the new dock |
| The wet walkway | The Three Mouths, the Greyrush bank | Hold | A path along the foot of the floodwall | Ch 6: the new floodwall |
| The stone bridge | Riverholm, the Low Market | Count | Across the drained market to a lookout | Ch 6: the market square |
| Taddeus's press (needs 5 pips) | The Scale-Hall | Two pans | The secret | Ch 6 |

A Ward also holds back **a Hollow**: at the wet walkway, the first time only, a grey-cloak stands on the path and steps back behind the mark when the Ward is set. No fight.

**The secret (five pips).** In a locked press in the Scale-Hall, Taddeus's old class-book. On one page: *"Orrin's apprentice, M. Right every time. No working. Says the lines are for slow minds."* Below, in the same ink, later: *"Asked M. why. M. could not say. I should have told Orrin."* (Flag `m_classbook`. Journal: "Taddeus's class-book: M. was right every time, and could not say why.") Sets up Morvane's offer in Chapter 6. Taddeus, if asked: *"Yes. I should have."*

**Pips come back** from gold rings (a spot solved on the first try) and second looks.

### 8.1 Second looks

Open once the seal is broken (`rune5_broken`), and stay open.

| Quest (pip key) | A | B | C |
|---|---|---|---|
| Ledger `le1_two` | 6 − 5x = −14 → **4** | 3x + 11 = −4 → **−5** | −2x − 9 = 5 → **−7** |
| Gates `le2_gate` | 2(x + 5) − 3 = 17 → **5** | 4(x − 1) + 6 = −10 → **−3** | 5(x − 3) + 2 = 22 → **7** |
| Cargo `le3_crate` | ¾x + 2 = 17 → **20** | ⅖x − 3 = 9 → **30** | ⅚x + 1 = 16 → **18** |
| Wall `le4_level` | 9 − 2t ≤ 3 → **t ≥ 3** | 1 − 0.5t > −3 → **t < 8** | 3t + 8 ≥ 2 → **t ≥ −2** (no flip) |
| Barge `le5_sacks` | 90 kg boatman, 35 kg sacks, at most 400 → **8** | 60 kg, 25 kg sacks, at most 300 → **9** | Tamsin has 20 coppers, earns 12 a tray, needs at least 150 → **11** (rounds **up**) |

Named errors:
- Ledger: sign flipped on x (−4, 5, 7); constant undone the wrong way (8⁄5, 7⁄3, 2); not divided (−20, −15, 14).
- Gates: only the first term multiplied (15⁄2, −15⁄4, 23⁄5); constant undone the wrong way (2, 0, 39⁄5); stopped at the divided bracket (10, −4, 4).
- Cargo: the constant not cleared (22, 24, 19); the right side not cleared (3, 12, 2); times instead of divided by the fraction (45⁄4, 24⁄5, 25⁄2); constant undone the wrong way (76⁄3, 15, 102⁄5).
- Wall: the flip missed (A ≤ 3, B > 8) or made when it shouldn't be (C ≤ −2); the endpoint's circle wrong.
- Barge: not rounded (62⁄7, 48⁄5, 65⁄6); rounded the wrong way (9, 10, 10); the fixed amount forgotten (11, 12, 13); added instead of taken (14, 14, 15).

**Checked 2026-11-30** by exact fractions: every answer above and in §§5–7 solves its equation or inequality, and no named value does. `test_realm` repeats it.

**Old sigils (spaced practice):** Pathsight (a draining lock gives its time), Bridgecraft (the two canal crossings, fresh numbers), Balance (a silt bar below the open gates, an exact negative rate). All optional except Pathsight, used once on the way to the seal room.

---

## 9. Chapter end (`chapter_end5`)

1. The floodgate walk, evening. The Low Town is mud and lamplight, and dry enough to sleep in. Roan: *"I've been chalking the watch's shifts as inequalities. Don't tell anyone."*
2. Orrin looks at the gate the apprentice opened. *"The last time I stood here I held it shut with my two hands. You opened it with a pencil."* He is tired. He leans on the staff.
3. If `sefa_ch5` is `talk`: the apprentice tells Orrin that someone is coming. Orrin: *"I know. I have been hoping to be wrong."* Otherwise Taddeus brings word from the hall: the crack in the Great Scales is a finger longer.
4. `""`: "End of Chapter 5: The Sealed Gates." Then the report.

---

## 10. Places

No new outdoor area. One new room; the rest is added to the two Riverholm areas.

| Place | Change |
|---|---|
| **Riverholm** | Low Market drained after `rune5_broken` (mud, walkable); ankle-deep before; cistern strongroom door; boat-shed; stone bridge |
| **The Three Mouths** | Three sealed lock gates (shut / open by flag); seal-room door in the floodgate; the wet walkway; floodgate up after the rune |
| **The seal room** (new, 11 × 8) | The bronze wheel, the water-ward, Door A (winch), Door B (cell) |
| **The Scale-Hall** | Great Scales with working pans (lesson); Taddeus's press |

**Map flag rule.** Chapter 4 ends with the Low Market wet but walkable. The Chapter 5 opening makes it ankle-deep **and still walkable**, so no save loads on a blocked tile.

**New models (blender-models):** a sealed lock gate (shut and open), the seal wheel (grey and gold), a number-lock plate, Door A, Door B (whole and cracked), the winch, the Scales and Ward markers, a boat-shed, Taddeus's press, mud tiles. **People (voxel-people):** Sefa with the hood down (same cloak, skin and hair as the `sefa` model's tint; a young, tired face); one idle and one talk clip.

**`test_nav`:** gates shut and open; market before and after the rune; each spot open and shut; the seal room before and after; the press with and without 5 pips.

---

## 11. Report

| Row | From |
|---|---|
| First try by code: LE1 (lesson, scale, verify, one-step, two-step, fraction, ledger), LE2 (bracket, gate, both sides, negative bracket, ferries), LE3 (crate, both sides, decimals, every term), LE4 (pool, no flip, both sides, always; each one's number line), LE5 (write, solve, sacks, rings, profit), rune (predict, test, explain, two fixes, the doors, the latch) | `Story.record` keys above |
| "In my own words": one pan only; 13 and 29; when a sign flips | `le1_roan`, `le5_why`, `rune5_why` |
| The rune: predicted right? first attempt or after a flare? | rune stages |
| Scales (0–3) and Wards (0–2) charge; spots solved; old sigils' spots | sigil state |
| Mode, time played | engine |

Not recorded: the verify boxes, the test keys, "is 0 no solution?", "minus three?", the swing animation. Sefa's choice is never in the report.

---

## 12. Evidence check (Tier 1 unit: all five)

| Checklist item | Where |
|---|---|
| Produce from memory | Every x, endpoint, count and inequality is typed; the number line is built; three typed explanations |
| Explain or justify | Why both pans; why the original; why every term; why it flips; the ledger error; predict and explain at the rune; what "0 = −3" means |
| Prior content mixed in | Integer and fraction operations (RN2–RN4); the ferries (LR4); Pathsight, Bridgecraft and Balance spots |
| Formative signal | The report by LE code; named errors say which rule was used (partial distribution, a term not cleared, the flip missed or overused, the context not read) |
| Worked example before practice | Taddeus's scale; the swing before the flip rule; the balance panel as fading support; each quest's *why*; the example after a second loss |

**Representations** (at least two of symbolic, tabular, graphical, verbal): symbolic (every check), verbal (lead-ins, LE5, typed), graphical (balance, number line), with the Chapter 4 graph recalled at the ferries.

---

## 13. What the build needs

**Reuse:** `T.frac`, `T.ask`, `T.typed`, `T.choose`, `T.box`, the soft gate, second looks, sigil spots, chapter picker, report, start-here path, and the "third" tier.

| Piece | What it does | Test-player move |
|---|---|---|
| Balance panel (Realm panel) | Two expressions on a beam; *Expand*, *Collect*, *Do to both sides*; writes the next line; exact fractions; Undo; stops before the last division; a legal step that doesn't help is allowed ("Level, but x is no closer."). Sacks and weights are drawn only when every term is positive; otherwise the beam carries the expressions | does the listed steps, then types |
| One-pan tip | The lesson's refutation: lifting from one pan tips the beam | steps through |
| Verify boxes | Type each side's value in the original | types both |
| Ward panel (Realm panel) | Symbol, endpoint, circle, arrow; then one value in and one out; the line from `frost_line` | right / second / wrong (named pair) |
| Inequality box | [ ] + [ ] *n* [symbol] [ ]: the equation box with a relation picker | fills, or a named wrong fill |
| Swing animation | Two marks cross zero under × −1 | picks < |
| Number wheel and doors | Rune Stages 2 and 4; keys typed, both sides shown | types the keys |
| Two sigils | Kinds `lock`, `pans`, `split`, `hold`, `count`; `spot_numbers`, `spot_judge`; two charges in one chapter | types, or sets the Ward |
| Chapter 5 | `ch5.gd`; picker entry; start-here with four lent sigils; `chapter=5` | — |

**Tests** (`test_realm.gd`):
- Every check and second look: the answer solves it; no named error does.
- Ward answers against a grid of quarter steps from −30 to 30: the set matches the inequality exactly, endpoint included or not.
- Balance panel: every legal step keeps the solution (Doors A and B: keeps all and none); both-sides × 0 and ÷ 0 are refused.
- Equivalent forms accepted: fractions and decimals; a Ward written as 3 < x (the symbol picker has x on the left, so the student turns it round).
- Every spot seed: exact answer; one more and one less wrong; Count never whole.
- The full chapter by `auto=right|second|wrong`, Gentle and Real, two rune losses, each Sefa choice, and starting at Chapter 5 with no save.
- Save and resume at each rune stage, and after a second flare. A save made in the market loads on an open tile.
- `test_nav` as §10.

---

## 14. Open points

Not blocking the script; the design takes the first reading of each. *2026-11-30: not answered yet. The script is written on these readings and says where each can be changed (top of the script).*
1. **The secret** names M. as Orrin's apprentice in Taddeus's hand (§8). The bible has Orrin say only "was a student once". Is this the right chapter for it?
2. **Sefa's `watch` choice** (§7): Sefa is out by morning, so Act III works for every save. Or should the choice close the path?
3. **Sefa's face.** The hood is down for the first time. The voxel-people task needs a look, or takes the `sefa` model's tint as written.
4. **Le4_both** accepts either route (with a flip or without). Keep, or ask for one?
5. **The latch** (§7, `rune5_zero`; found while writing the script): 0 also comes out if 2x is added instead of taken away (5x + 3 = 3), so that slip is not caught. Any latch that opens to 0 has this; kept, because the point is x = 0 as a solution, and `le2_both` catches the slip.

**Next:** the build, from the script (`math9-realm-ch5-script-v1.md`, 2026-11-30).
