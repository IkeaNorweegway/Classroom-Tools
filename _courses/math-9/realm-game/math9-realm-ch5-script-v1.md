# The Measure of the Realm — Chapter 5 Script v1
## "The Sealed Gates" · the lines, step by step
*Written 2026-11-30 for the build (board T-065). Goes with `math9-realm-ch5-design-v1.md`: the design has every check, answer, option, named error and hint; this file has the story lines around them, in step order, plus the feedback, "why" lines, praise and labels the build needs. Where both give a line, they match. Speaker `""` is the narrator. `{name}`, `{they}`, `{them}`, `{their}`, `{cat}` as in Chapters 1 to 4. A `/` between quoted lines means a new box. Narrator boxes stay under about 25 words.*

**Design §14, open points 1–4: not answered by the teacher yet.** The script takes the design's first reading of each. Where each one lives, so it can be changed alone:

| Point | Taken here | To change it |
|---|---|---|
| 1 The secret names M. as Orrin's apprentice | Kept, in this chapter | §15, "Taddeus's press" (three boxes, one Journal line) |
| 2 Sefa's `watch` choice | Sefa is out by morning; Act III works for every save | §12, `watch` row, and §14, first `watch` line |
| 3 Sefa's face | The `sefa` model's own tint; no line describes skin, hair or eyes | Nothing in the script; the voxel-people task only |
| 4 `le4_both`, either route | Both accepted, and the success line says so | §8, the box after `le4_both` |

**Choices made here that the design left open:**
- **Sefa gives a name.** No one in the game has said it yet, so §12 has Sefa say it. The speaker label is "A grey-cloaked figure" until then, and "Sefa" after (flag `sefa_named`).
- **Sefa's choice stays out of the report.** Log lines are printed in the report, so the choice is saved as the flag `sefa_ch5` and a `T.remember` note only. The Journal's log line is the same for all three choices.
- **What Chapter 4 saved.** `roan_ch4` is remembered for **both** choices, so test the note: `T.knows("roan_ch4", "You explain it, Captain. You can.")`. `sefa_ch4_mark` is remembered with no note, so test that it was met. `sefa_ch2` is a flag.
- **Marks:** Scales spots are **bronze-gold marks**, Ward spots are **silver-gold marks**.
- `m_classbook` is a flag, as `orrin_floodmark` was.

Speaker ids: `taddeus`, `orrin`, `roan`, `bram`, `nell`, `hollis`, `tamsin`, `dace`, `sefa`, and `""`.

---

## 0. Starting at Chapter 5 with no save (`ch5_recap`)

After the hero is made:
- `""`: "The Measure of the Realm: the old magic of gold lines, that a few can see and fewer can mend."
- `""`: "The Wardens keep it. You, {name}, are an apprentice. You have mended four false runes."
- `""`: "Orrin Vael, a Warden, found you. Now you study in Riverholm with Taddeus Quill, Keeper of the Great Scales."
- `""`: "One hand carved every false rune: Morvane, a student once, who would not wait for the why."
- `""`: "The spring flood reached the top of Riverholm's wall, and stopped. You had read the line in time."
- `""`: "Now the rain is over. But the water is still in the streets, and the gates will not open."
- Name box: "Name the cat" (default "Soot").
- `""`: "{cat} has found the one dry step in the Low Town, and is sitting on it."
- Journal: "Lent Balance, Growth, Bridgecraft and Pathsight. Riverholm is flooded, and the gates will not open."

Then `ch5_open` as below. (No Emberdale hat.)

**Report reminder**, title "Go on to Chapter 5": "From here your report shows Chapter 5 only. If your teacher wants your Chapter 4 report, download it first." Buttons: "Go on to Chapter 5" · "Back". Journal, once Chapter 4 is finished: "Chapter 4 is done. Download your report before you go on to Chapter 5."

## 1. Opening: the water will not leave (`ch5_open`)

- Banner: "Chapter 5" · "The Sealed Gates"
- `""`: "Four days after the crest. The rain has stopped. The Low Market is ankle-deep, and the houses below it are worse."
- roan: "The river's dropped. The town hasn't. The water can't get out."
- One line:
  - You made Roan explain (`roan_ch4`, the second choice): roan: "I had the new plate to explain, up on the tower. I explained it. Twice. The second time they listened."
  - You explained it: roan: "You explained that plate well. I'd have gone red."
  - Start-here: roan: "The plate's been right every hour since you fixed it."
- `""`: "Roan walks you along the quay. Below the lock, three gates are shut across the Millbourne."
- nell: "Every key I have. Every key my mother had." / "They've got number-locks on them. Nobody in Riverholm put those there."
- roan: "Same on the great floodgate, out on the Greyrush. A bronze wheel, with numbers round it. Won't move."
- `""`: "Taddeus Quill is at the Scale-Hall door, holding his robe out of the water."
- taddeus: "They are equations. A gate like that opens to the one number that balances it." / "Come in out of the wet."
- Goal: "Go to the Scale-Hall on the high street."
- Journal: "The rain is over but the flood can't drain. Every gate is sealed with a number-lock nobody here set."

## 2. The lesson: the Great Scales (`lesson5`)

- `""`: "The Scale-Hall. The Great Scales are still. The hairline grey crack runs along one arm."
- taddeus: "It holds. For now."
- `""`: "Taddeus loads the pans. Left: two sealed sacks and three 1 kg weights. Right: eleven 1 kg weights. The beam is level."
- taddeus: "The sacks weigh the same. What is one sack?" / "Written down: 2x + 3 = 11."
- roan: "Easy. Take the three off."
- (One-pan tip: Roan lifts three weights off the **left** pan. The beam tips right.)
- `""`: "The right pan drops with a clang. {cat} leaves the room."
- taddeus: "You have changed what it says. Put them back."
- roan: "I only took three."
- taddeus: "You took three from *one pan*. Watch. Whatever is done to one side is done to the other."
- (Balance panel, stepped through by Taddeus, design §5.)
  - 2x + 3 = 11 · taddeus: "Level."
  - 2x = 8 · taddeus: "Three from each. Still level."
  - x = 4 · taddeus: "Half of each. Still level."
  - 2(4) + 3 = 11 · taddeus: "And back to the line we *started* with. Eight and three, eleven. Now I believe it."
- taddeus: "Why did I take 3 from both pans?" → `le1_lesson`
- taddeus: "Your turn. Three sacks and four weights, against twenty-five." → `le1_scale`
- taddeus: "How can you be sure of 7?" → `le1_verify`
- taddeus: "Roan still wants to take weights off one pan. Tell him, in your own words, what goes wrong." → `le1_roan` (typed, at least 30 characters)
- roan: "…So it's not *moving* the three. It's taking three, twice."
- taddeus: "Nearly poetry."
- Journal: "An equation is a level scale. Do the same to both sides and it stays level. Check the answer in the original line."

## 3. Gates

Chapter 4's gate, with these section names: 2 "Brackets, like terms and x on both sides", 3 "Equations with fractions and decimals", 4 "Inequalities", 5 "Solving word problems". Mentor Taddeus, place "Riverholm", home "the Scale-Hall". The waiting line and the "Yes, I learned it in class." choice are unchanged. The hint button is **Ask Taddeus**.

## 4. The cistern ledger (`ledger`) — Hollis Fen, with Roan

- Goal: "Hollis Fen is in the cistern-house, drying a book."
- `""`: "Hollis is refilling the cistern from the high tanks. His ledger went under, and every line has lost one number."
- hollis: "Levels in centimetres from the safe mark. Above it is plus, below it is minus." / "I know what happened. I don't know the number it happened to."
- roan: "Below the mark's minus. So you just stick a minus on the answer."
- hollis: "Monday. It was *something*, it rose 6, and then it stood at −2." → `le1_one`
- hollis: "Tuesday. It stood at 10. Four pulls of the pump, and it was at −18. How far did one pull lower it?" → `le1_two` (the pip)
- roan: "It's a plus! There were minuses everywhere, and it's a plus."
- hollis: "Wednesday. The gauge had moved x litres, shared equally over five tanks. One tank got 3 more, and read −1." → `le1_frac`
- hollis: "And this one isn't smudged. It's only wrong: 'x − 7 = 12, so x = 5.' What did I do?" → `le1_ledger`
- Payoff. `""`: "Hollis inks four numbers into the gaps. The columns add up for the first time since the flood."
- hollis: "I shall write in pencil and check in ink."
- Journal: "Hollis's ledger: 10 − 4x = −18, so −4x = −28 and x = 7. Undo the last thing first, on both sides."

## 5. The sealed lock gates (`gates`) — Nell Brannock, with Tamsin

- Goal: "Nell Brannock is at the Three-Mouth lock, with three shut gates."
- `""`: "Three gates cross the Millbourne. Each has a bronze plate, and on the plate an equation with a wheel of numbers under it."
- nell: "Turn the wheel wrong and it spins back. I've been turning it wrong since dawn."
- roan: "Three times x minus 2. That's 3x − 2."
- nell: "Is it? There's a bracket. 3(x − 2) is three bundles of (x − 2)." → `le2_dist`
- nell: "Then the first gate: 3(x − 2) + 4 = 19." → `le2_gate` (the pip)
- `""`: "The wheel stops at 7 with a click like a knuckle. The first gate swings, and brown water shoves through."
- nell: "Second gate. There's x on both sides. 7x − 4 = 3x + 12." → `le2_both`
- nell: "Third. Somebody was in a temper. −2(x − 5) = 4x − 8." → `le2_neg`
- `""`: "The third gate opens. Tamsin Reed comes along the towpath with a tray of buns, looking for a boat."
- tamsin: "Dace is 2 coppers a crossing. Perrin's 5, and then 1 a crossing. You read off the graph where they match." / "Can you get it without the graph? Somebody's chalked it on the landing: 2n = n + 5." → `le2_ferries`
- tamsin: "Same as the graph. It had better be."
- Payoff. `""`: "Brown water pours out of the Low Town all afternoon. Then it stops, still over your ankles."
- nell: "That's all my gates can do. The rest has to go by the great floodgate, and that's still shut."
- Journal: "Three gates opened. 3(x − 2) + 4 = 19: the 3 multiplies both, 3x − 6 + 4 = 19, x = 7. The great floodgate is still sealed."

## 6. The lost cargo (`cargo`) — Bram Ostler, with Roan

- Goal: "Bram Ostler is on the quay with a cart of wet seed."
- `""`: "Bram's Highstead seed sat in the Low Market when the water came. The labels gave the full weights. The ink has run."
- bram: "The miller pays by the label. No label, no pay." / "First crate. A third of the seed washed out, and 4 kilos of mud got in. Now it weighs 22."
- `""`: "Bram scratches it on the crate, with L for the label: ⅔L + 4 = 22."
- roan: "Clear the fraction: times 3 gets rid of it. 2L + 4 = 66."
- bram: "Does it? You find L." → `le3_crate` (the pip)
- roan: "I left the 4 behind."
- bram: "Two sacks now, with the same label. Half of one, less 3 kilos spilled, balances a third of the other with a kilo of mud in it." → `le3_both`
- bram: "And I want to know when it got to my wheels, for the miller. They're 0.3 metres up." / "At midnight it stood at 1.5, and it was rising 0.4 an hour. x hours after midnight." → `le3_dec`
- bram: "Minus three?" (not recorded: `T.choose` **"Three hours before midnight: nine o'clock."** / **"The sum went wrong."** — to the second, bram: "Put it back in, then. 0.4 times −3, and 1.5 more." / `""`: "−1.2 + 1.5 = 0.3. It fits: nine o'clock, the evening before.")
- bram: "Why must **every** term be multiplied?" → `le3_every`
- Payoff. `""`: "The miller reads your working twice, and pays for 27 kilos."
- bram: "Never was so glad of a fraction."
- Journal: "Bram's crate: ⅔L + 4 = 22. Times 3, every term: 2L + 12 = 66, so L = 27 kg."

Then `sigil5a`.

## 7. The Scales sigil (`sigil5a`)

- Goal: "Taddeus wants you at the Great Scales."
- `""`: "The Scale-Hall, lamps lit. Taddeus lays your hand flat on the bronze beam."
- taddeus: "Three gates and a crate, and you did not once touch only one side." / "It should know you, by now."
- `""`: "The beam hums under your palm. The crack in the far arm stays dark."
- Banner: "The Scales sigil" · under it: "Balance what a lock says, and it opens."
- taddeus: "At a bronze-gold mark, something is locked by an equation. Find the number that balances it."
- Charge line: "Your Scales are charged %s. There are bronze-gold marks at the cistern strongroom and the boat-shed, if you want the practice." (three pips)
- If a pip was missed: taddeus: "A missed pip comes back from a mark solved at the first try." (Second looks open later, §13.)
- Journal: "I have the Scales sigil. At a bronze-gold mark, find the number that balances the lock."

## 8. The floodwall (`wall`) — Captain Roan Ashby, with Taddeus

- Goal: "Captain Roan is at the floodwall below the Low Town, with the masons."
- `""`: "The masons sit on their tools. Behind the floodwall the trapped pool is 6.5 m deep, and the pumps are running."
- roan: "They can start mending once the pool's **at most 4 metres**. The pumps take it down half a metre an hour." / "6.5 − 0.5t ≤ 4. I wrote that. Me."
- taddeus: "And wrote it well. Before you solve it, look at this."
- (Swing animation.) `""`: "Taddeus chalks a number line on the wall, with two marks, at 1 and 3. *3 > 1.*"
- taddeus: "Now both sides times −1." (The marks swing across zero to −1 and −3.) "Which is greater now? Choose the sign." (picker, not recorded)
- taddeus: "They changed places. So the sign must."
- roan: "t ≤ 5. Subtract, divide, done."
- roan: "When can they start?" → `le4_level` (Ward panel, the pip)
- `""`: "Further along, the old wall-stone hums. Its carving: *4x + 20 > 8*, with x in centimetres on its mark."
- roan: "Where does it hum?" → `le4_noflip` (Ward panel)
- roan: "And the two sluices. After x turns of the crank, the mason says, the left one's lower while 5 − 3x < x − 7." → `le4_both` (Ward panel)
- After a right answer, taddeus: "Some take x from both sides, and flip at the end. Some add 3x, and never flip: 12 < 4x. Both are right."
- roan: "So it always flips." → `le4_always`
- Payoff. `""`: "At hour 5 the pool stands at exactly 4 metres, and the masons start."
- roan (to a sergeant): "At hour five **or later**. It's a whole line, not a dot."
- Journal: "6.5 − 0.5t ≤ 4 gives t ≥ 5. The sign flips only when both sides are multiplied or divided by a negative."

## 9. Safe barge loads (`barge`) — Dace, with Roan

- Goal: "Dace has the barge at the ferry landing, and forty sacks of flour."
- `""`: "The Low Town has had no bread in four days. Dace's barge may carry **at most 620 kg**."
- dace: "I'm 80. A sack's 40. Last spring somebody guessed, and we fished for flour till dark."
- `""`: "Chalked on the mooring post, in Taddeus's square hand: *Define · Translate · Solve · Interpret.*"
- dace: "Let n be the number of sacks. Write it as one line." → `le5_write` (inequality box)
- dace: "Now solve it." → `le5_solve` (Ward panel)
- roan: "Thirteen and a half. Call it fourteen."
- dace: "Would you stand on it? What's the most sacks I can take?" → `le5_sacks` (the pip)
- dace: "The mooring rings on this side have even numbers. My three are in a row, and they add to 78. What's the first?" → `le5_rings`
- dace: "One for me. A new pole cost 84 coppers, and I earn 3 a load. What's the fewest loads before I make a **profit**?" → `le5_profit`
- taddeus (from the landing steps): "Why does 13.5 become 13 for the sacks, but 'more than 28' become 29 for the loads?" → `le5_why` (typed, at least 30 characters)
- Payoff. `""`: "Flour goes into the Low Town, load after load. By dusk there is smoke from Tamsin's oven."
- dace: "Thirteen. And I've a hand's breadth of board to spare."
- Journal: "80 + 40n ≤ 620 gives n ≤ 13.5, so 13 sacks. What the number means decides which way to round."

## 10. On the way to the seal (`seal`)

- Goal: "Orrin is at the great floodgate on the Greyrush."
- The Pathsight spot used in the story (kind *When*, seeded; §15): the sluice stair below the gate. Label: "The sluice stair". First time: `""`: "The stair to the floodgate drains a step at a time. You see the line before the water does."
- `""`: "The great floodgate, black and dripping. In its side is a low bronze door, with a lock."
- orrin: "There's a seal room behind that. It was never locked when I knew it."
- The seal-room door (Scales, kind *Lock*; §15). On opening, `""`: "The Scales sigil warms. The bronze door swings in on a stair, going down."
- orrin: "I'll hold the lamp."

## 11. The false rune: the floodgate seal (`rune5`)

- `""`: "The seal room. A bronze wheel as wide as a cart, with a ring of numbers. Grey lines crawl over the carving."
- `""`: "*Open to x, where −3x + 5 = 17.* / *−3x = 12. Divide by a negative: flip the sign. x = 4.*"
- roan: "Flip it. We just learned that. On the wall."
- **Stage 1.** orrin: "Before you turn it. Will 4 open it?" → `rune5_predict`
- **Stage 2** (balance panel, then the wheel). orrin: "Now test it. Take it down one step at a time, and see if it stays level."
  - `""`: "−3x + 5 = 17. Take 5 from both sides: −3x = 12. Level."
  - orrin: "Both sides by −3. Where should the wheel go?" → `rune5_test`
  - `""`: "In the first line, side by side: −3(4) + 5 = −7. −3(−4) + 5 = 17."
  - roan: "…Seventeen. It's the other one."
- **Stage 3.** orrin: "Then say what the carving did." → `rune5_explain`
  - roan: "I want it for the watch. When does a sign flip, when doesn't it, and why?" → `rune5_why` (typed, at least 40 characters)
  - `""`: "The wheel has a second ring, cut by the same hand: *−2x − 7 = 9. x = 8.*"
  - orrin: "Cut it true." → `rune5_fix`
  - `""`: "Beside the wheel is a water-ward, grey too: *−2x + 1 ≤ 9, so x ≤ −4.*"
  - orrin: "Same hand. Is it the same mistake?" → `rune5_fix2` (Ward panel)
  - orrin: "It flips where it shouldn't, and doesn't where it should. That's what a rule is worth without its reason."
- **Stage 4.** `""`: "The wheel turns. Behind it are two iron doors. Both are stamped UNSOLVABLE."
  - `""`: "A note in Taddeus's square hand is tucked under Orrin's lamp."
  - Note panel: "Most equations balance for one number. Some balance for every number, some for none. Try a few keys. Then solve, and see what is left when the x's are gone."
  - roan: "Unsolvable. That's that, then."
  - orrin: "It's one word on two doors. Are they the same?"
  - **Door A**, *2(x + 3) = 2x + 6*: two keys of the student's choice → what is left (`rune5_a`) → which is it (`rune5_a_kind`)
  - `""`: "Every key turns in Door A. Inside it is a latch, with a lock of its own: *3(x + 1) = 2x + 3.*" → `rune5_zero`
  - orrin: "The latch says 0. Is 0 'no solution'?" → the unrecorded `T.ask`
  - **Door B**, *x + 5 = x + 2*: two keys → `rune5_b` → `rune5_b_kind`
  - roan: "So one's everything and one's nothing, and they wrote the same word on both."
  - orrin: "It's a useful word, if you don't want anyone to look."
- **Flare.** `""`: "The grey lines thicken. The wheel spins shut, and a hand's height of brown water comes under the door."
  - orrin: "What are you dividing: an equals, or an order?"
- **After a second loss.** taddeus (his voice): "Slowly, with me. 2x + 3 = 11. Three from both, half of both: x = 4. An equals, all the way down." / "Now two with an order. 2x < 6: divide by 2, and x < 3. −2x < 6: divide by −2, and they change places. x > −3."
  - `""`: "The lines come right under his voice."
- **Breaking.** `""`: "Gold runs round the wheel and the carving cuts itself again: *x = −4.*"
  - `""`: "Door A swings open on the floodgate's winch. You take one handle and Roan takes the other."
  - `""`: "The great gate rises. The Low Town drains into the Greyrush with a noise like applause."
  - `""`: "Door B has no key, and never did. Its carving cracks, and the door comes off the wall in one grey sheet."
- Journal: "The seal flipped a sign in an equation: −3x = 12, so x = −4, not 4. Door A opened to every number. Door B, to none."

## 12. Sefa (`sefa5`)

- `""`: "Behind Door B is a bare stone cell. A grey-cloaked figure is sitting on the floor with their hood down."
- One line, if it was seen:
  - the grain-share stone (Chapter 1's note on `sefa`): `""`: "You have seen that cloak before, slipping away from the grain-share stone."
  - not that, but `sefa_ch3_seen`: `""`: "You have seen that cloak before, on the far bank of the gorge."
  - neither: `""`: "It is the grey the Hollow wear. Morvane's people."
- sefa: "They told me to guard it. Then they shut it." / "I tried every number. I thought I was slow."
- orrin: "You weren't slow. There wasn't one."
- sefa: "…Nobody said that could happen."
- sefa: "Sefa. That's my name. No one's had a use for it lately." (flag `sefa_named`)
- If `sefa_ch2` is:
  - `call`: sefa: "You called out to me once. I should have stayed."
  - `chip`: sefa: "You held up a chip. I kept thinking about it."
  - `go`: sefa: "You let me go, once. Why?" / `""`: "Sefa doesn't wait for an answer."
- If `sefa_ch4_mark`: sefa: "The question mark, on the gauge tower. It was mine."
- `""`: "Roan has a hand on the bell-rope, and is looking at you."
- `T.choose`, never a check, saved as `sefa_ch5`:

| Choice | Lines | Saved |
|---|---|---|
| **"Go. Ask your questions out loud."** | sefa: "Out loud." / `""`: "Sefa says it as if trying on a coat. At the winch stair Sefa looks back, once, and goes." / roan: "I never saw anyone. I was holding a winch." | `go` |
| **"Sit down. Tell me how it ended up shut."** | `""`: "Sefa looks at the cell, and sits on the step outside it instead." / sefa: "The orders come in grey ink. Whoever writes them never explains. If you ask, you get the same order again." / sefa: "And he is coming here himself." / roan: "Who is?" / `""`: "Sefa shakes their head, stands up, and goes by the winch stair." | `talk` |
| **"Captain, call the watch."** | roan: "Right." / sefa: "All right." / `""`: "Roan walks Sefa up the stair to the lock-house. Nobody hurries." | `watch` |

- `T.remember` on Sefa, shown on the People page (never in the report): `go` "You told Sefa to ask out loud." · `talk` "You asked Sefa how the door came to be shut." · `watch` "You called the watch for Sefa."
- Log line, the same for all three: "Behind Door B we found Sefa, shut in with a lock no number opens."

## 13. Wards (`sigil5b`)

- `""`: "The floodgate walk. Below you the water is leaving, street by street."
- `""`: "Taddeus has come out to see it. He has forgotten to hold up his robe."
- taddeus: "A number is a place. This is a direction." / "You have found the one side of a mark where a wall is safe, and a barge, and a ward. Hold out your hand."
- Banner: "The Wards sigil" · under it: "Hold everything on one side of a mark."
- taddeus: "At a silver-gold mark, find where the trouble starts, whether the mark itself counts, and which way it lies."
- Charge line: "Your Wards are charged %s. There are silver-gold marks on the wet walkway and at the stone bridge, if you want the practice." (two pips)
- If any pip is missing (Scales or Wards): taddeus: "Missed a pip? Look for a gold ? over anyone you helped." / "That's a second look: the same skill with new numbers. Right first time wins the pip back."
- Journal: "I have the Wards sigil. At a silver-gold mark, hold back everything on one side."

## 14. Chapter end (`chapter_end5`)

- Goal: "Walk the floodgate walk with Orrin."
- If `sefa_ch5` is `watch`: `""`: "Roan comes up the walk from the lock-house, carrying a slate." / roan: "Door was open this morning. Nobody forced it. Found this." / `""`: "On the slate: *x + 5 = x + 2*. Under it, worked properly: *no number.*" (The night passes here, so the scene is the **next** evening for this save only: `""`: "The next evening." before Roan's line.)
- `""`: "Evening. The Low Town is mud and lamplight, and dry enough to sleep in."
- roan: "I've been chalking the watch's shifts as inequalities. Don't tell anyone."
- `""`: "Orrin leans on his staff and looks at the gate you opened."
- orrin: "The last time I stood here I held it shut with my two hands." / "You opened it with a pencil."
- `""`: "He is tired. He does not stop leaning on the staff."
- If `sefa_ch5` is `talk`: `""`: "You tell him what Sefa said: someone is coming here, himself." / orrin: "I know. I have been hoping to be wrong."
- Otherwise: `""`: "Taddeus comes along the walk, not quite running." / taddeus: "The crack in the Great Scales. It is a finger longer."
- `""`: "End of Chapter 5: The Sealed Gates." Then the report.

---

## 15. Spots: panel text

Seeded per spot and visit (design §8).

- **Scales · Lock:** "The lock reads {a}x {+ or −} {b} = {c}. What opens it?"
- **Scales · Two pans:** "The lock reads {a}(x + {b}) = x + {c}. What balances both pans?"
- **Scales · Split:** "The lock reads x⁄{d} + {b} = {c}. What opens it?"
- **Wards · Hold:** "The water comes over while {inequality}. Set the Ward on it." (Ward panel)
- **Wards · Count:** "The walkway bears {max} kg. You and {cat} are {start}; each stone is {step}. How many stones at most?"
- Wrong: Scales `""`: "The pans tip. The lock stays shut." · Wards `""`: "The Ward slides off the mark."
- Count, not rounded: "Part of a stone? The walkway needs whole ones." · rounded up: "One too many: it creaks."
- After 3 wrong tries: `""`: "Taddeus's voice: \"{answer}. Both sides, and check it in the first line.\"" (Hold: "\"{answer}. Test one value inside the mark, and one outside.\"" Count: "\"{answer}. Solve it, then round down: the limit is the limit.\"") and the spot works.
- Hints (Ask Taddeus). Lock: "Undo the adding or taking away first, then the multiplying. Both sides." · Two pans: "Expand the bracket. Then take x from both sides." · Split: "Take the number away first. Then undo the sharing." · Hold: "Solve it like an equation. Divide by a negative, and the sign turns round." · Count: "What is on it before the first stone? Take that from both sides."

| Spot | Label | First time open |
|---|---|---|
| Seal-room door | "The bronze door" | §10 |
| Cistern strongroom | "The cistern strongroom" | `""`: "The strongroom opens on forty years of ledgers, and Hollis's lunch." |
| Boat-shed | "The boat-shed" | `""`: "The boat-shed's far door lets out on the quay. A short cut." |
| Wet walkway | "The wet walkway" | `""`: "A grey-cloak is standing on the path, where the water was." / `""`: "You set the Ward. The grey-cloak looks at the mark on the stones, and steps back behind it. Then there is only mist." (first time only) / `""`: "A path along the foot of the floodwall." |
| Stone bridge | "The stone bridge" | `""`: "The last stone holds. The bridge goes over the drained market to a lookout above the quay." |
| Taddeus's press, fewer than five pips | "Taddeus's press" | `""`: "A locked press, and a bronze-gold mark, faint. Your sigils aren't charged enough to light it." |

- **Taddeus's press (the secret, five pips):** `""`: "Inside is one old class-book, in Taddeus's square hand." / `""`: "*Orrin's apprentice, M. Right every time. No working. Says the lines are for slow minds.*" / `""`: "Below it, later: *Asked M. why. M. could not say. I should have told Orrin.*" (flag `m_classbook`.) Journal: "Taddeus's class-book: M. was right every time, and could not say why."
- Taddeus, talked to after it: taddeus: "You found the class-book. Yes. I should have."

**Old sigils** (one line each, then the existing panels):
- Pathsight, the sluice stair (in the story): "The stair is under {s} m of water. It falls {r} m a minute. At what minute does it clear?"
- Bridgecraft: the two canal crossings, Chapter 4's words, fresh numbers.
- Balance, "The silt bar": `""`: "Silt from the flood has blocked the cut below the open gates." Done: `""`: "The silt settles to just the depth you gave it. The cut runs clear."

## 16. Second looks: prompts

The giver's Chapter 1 second-look opener is reused. They open once `rune5_broken` and stay open after the chapter end. Answers and named-error values are in the design §8.1. `le4_level` uses the Ward panel; the others are one typed value.

| Key | A | B | C |
|---|---|---|---|
| `le1_two` (Hollis) | "It stood at 6. Five pulls of x each, and it was at −14: 6 − 5x = −14. One pull?" | "Three tubs of x, and 11 more, and the gauge read −4: 3x + 11 = −4. One tub?" | "−2x − 9 = 5. The smudge took the x." |
| `le2_gate` (Nell) | "A gate on the mill cut: 2(x + 5) − 3 = 17." | "The weed hatch: 4(x − 1) + 6 = −10." | "The old upper lock: 5(x − 3) + 2 = 22." |
| `le3_crate` (Bram) | "A quarter of the oats washed out, and 2 kg of mud got in. It weighs 17: ¾x + 2 = 17. The label?" | "Two fifths of the barley is left, and 3 kg more got spilled. It weighs 9: ⅖x − 3 = 9. The label?" | "A sixth of the rye washed out, and 1 kg of mud got in. It weighs 16: ⅚x + 1 = 16. The label?" |
| `le4_level` (Roan) | "The inner pool must be at most 3 m. It is 9 m, and falls 2 m an hour: 9 − 2t ≤ 3. When?" | "The stone hums while 1 − 0.5t > −3. Where?" | "The gauge is safe while 3t + 8 ≥ 2. Where?" |
| `le5_sacks` (Dace; C is Tamsin's sum) | "A boatman of 90 kg, sacks of 35 kg, at most 400 kg. The most sacks?" | "A boatman of 60 kg, sacks of 25 kg, at most 300 kg. The most sacks?" | "Tamsin has 20 coppers, earns 12 a tray, and needs at least 150. The fewest trays?" |

Named-error lines (one per kind, used for every variant of that quest):
- Ledger: sign flipped "Check the sign: put it back in the first line." · constant undone the wrong way "Undo the plain number first, with its opposite, on both sides." · not divided "That's the whole x-term. What is one x?"
- Gates: first term only "The number outside multiplies both terms in the bracket." · constant the wrong way "Undo the number outside the bracket with its opposite." · stopped early "That's the bracket. What is x?"
- Cargo: constant not cleared "The plain number has to be multiplied too." · right side not cleared "The other side has to be multiplied too." · times the fraction "Undo × a fraction by dividing by it." · constant the wrong way "Undo the plain number with its opposite first."
- Wall: flip missed (A, B) "You divided by a negative. What happens to the order?" · flipped when it shouldn't (C) "You divided by 3, a positive. Nothing changed places." · circle "Put the endpoint in. Is it allowed?"
- Barge: not rounded "Part of one? Give a whole number." · rounded the wrong way (A, B) "Too many: work out the total weight." (C) "Not enough: work out Tamsin's total." · start forgotten "What is there before the first one?" · added instead of taken "Undo the start by taking it from both sides."

A named error is checked before "Close. Check the next digit."

## 17. Report labels

Quest names: "The Great Scales", "The cistern ledger", "The sealed lock gates", "The lost cargo", "The floodwall", "Safe barge loads", "The floodgate seal".

`le1_lesson` "Why both pans" · `le1_scale` "3x + 4 = 25" · `le1_verify` "How to check an answer" · `le1_one` "x + 6 = −2" · `le1_two` "10 − 4x = −18" · `le1_frac` "x⁄5 + 3 = −1" · `le1_ledger` "The mistake in x − 7 = 12" · `le2_dist` "Expanding 3(x − 2)" · `le2_gate` "3(x − 2) + 4 = 19" · `le2_both` "7x − 4 = 3x + 12" · `le2_neg` "−2(x − 5) = 4x − 8" · `le2_ferries` "2n = n + 5" · `le3_crate` "⅔L + 4 = 22" · `le3_both` "x⁄2 − 3 = x⁄3 + 1" · `le3_dec` "0.4x + 1.5 = 0.3" · `le3_every` "Why every term is multiplied" · `le4_level` "6.5 − 0.5t ≤ 4" · `le4_noflip` "4x + 20 > 8" · `le4_both` "5 − 3x < x − 7" · `le4_always` "When the sign flips" · `le5_write` "Writing the barge inequality" · `le5_solve` "Solving it" · `le5_sacks` "Whole sacks" · `le5_rings` "Three even numbers" · `le5_profit` "Loads to a profit".
Number lines: `le4_level_line`, `le4_noflip_line`, `le4_both_line`, `le5_solve_line`, `rune5_fix2_line`: the check's own label, then " · number line".
Rune rows: `rune5_predict` "Predicted the seal" · `rune5_test` "−3x = 12" · `rune5_explain` "Explained the seal" · `rune5_fix` "−2x − 7 = 9" · `rune5_fix2` "−2x + 1 ≤ 9" · `rune5_a` "Door A: what is left" · `rune5_a_kind` "Door A: how many solutions" · `rune5_zero` "The latch, x = 0" · `rune5_b` "Door B: what is left" · `rune5_b_kind` "Door B: how many solutions".
"In my own words" rows: "What goes wrong with one pan, for Roan" (`le1_roan`) · "Why 13 and why 29" (`le5_why`) · "When a sign flips, for the watch" (`rune5_why`).
Charge rows: "Scales charge: n of 3" · "Wards charge: n of 2".

Not recorded: verify boxes, the two keys at each door, the swing, "minus three?", "is 0 no solution?". Sefa's choice is never in the report.

---

## 18. Feedback on wrong options the design left bare

| Key | Wrong option | Feedback |
|---|---|---|
| `le1_ledger` | "He should divide: 12⁄7" | "x − 7 says 7 was taken away, not that x was multiplied. What undoes taking away?" |
| `le3_every` | "Only fractions need it; whole numbers are already clear" | "Roan did that: 2L + 4 = 66 gives 31. Put 31 in the first line. Does it make 22?" |
| | "It's just neater" | "Leave one out and you get a different answer. What has happened to the scale?" |
| `le4_always` | "Yes, in every inequality" | "Adding 20 and taking 20 away: did either one flip it?" |
| | "Yes, whenever there's a minus sign in it" | "4x > −12 has a minus sign in it. Did it flip?" |
| swing (not recorded) | ">" | "Look at the line. Which mark is further right, −1 or −3?" |
| "Is 0 no solution?" (not recorded) | "Yes: 0 means nothing, so nothing works" | "Put 0 in: 3(0 + 1) = 3, and 2(0) + 3 = 3. Does it balance?" |
| | "Yes: both sides came to 0" | "The sides came to 3 and 3. It's x that is 0." |

"Is 0 no solution?" needs these two wrong options; the design gives the right one only.

## 19. "Why" lines (shown after the last try)

Where the design gives a quest's *why*, it is that quest's pip check. The rest:

- `le1_scale`: "3x + 4 = 25. Take 4 from both: 3x = 21. Divide both by 3: x = 7. Check: 21 + 4 = 25."
- `le1_one`: "x + 6 = −2. Take 6 from both: x = −8. Check: −8 + 6 = −2."
- `le1_frac`: "x⁄5 + 3 = −1. Take 3 from both: x⁄5 = −4. Times 5: x = −20. Check: −4 + 3 = −1."
- `le2_both`: "Take 3x from both: 4x − 4 = 12. Add 4: 4x = 16. x = 4. Check: 24 and 24."
- `le2_neg`: "Expand: −2x + 10 = 4x − 8. Add 2x: 10 = 6x − 8. Add 8: 18 = 6x. x = 3. Check: 4 and 4."
- `le2_ferries`: "2n = n + 5. Take n from both: n = 5. Check: 10 and 10."
- `le3_both`: "Times 6, every term: 3x − 18 = 2x + 6. Take 2x: x − 18 = 6. Add 18: x = 24. Check: 9 and 9."
- `le3_dec`: "Take 1.5 from both: 0.4x = −1.2. Divide by 0.4: x = −3. Check: −1.2 + 1.5 = 0.3."
- `le4_noflip`: "Take 20: 4x > −12. Divide by 4, a positive, so no flip: x > −3. Test 0: 20 > 8, yes. Test −4: 4 > 8, no."
- `le4_both`: "Add 3x: 5 < 4x − 7. Add 7: 12 < 4x. Divide by 4: 3 < x, so x > 3. Test 4: −7 < −3, yes. Test 0: 5 < −7, no."
- `le5_write`: "80 is there from the start. Each sack adds 40. 'At most 620' is ≤ 620: 80 + 40n ≤ 620."
- `le5_solve`: "Take 80: 40n ≤ 540. Divide by 40, a positive: n ≤ 13.5."
- `le5_sacks`: the design's quest *why*.
- `le5_rings`: "n + (n + 2) + (n + 4) = 78. Collect: 3n + 6 = 78. 3n = 72. n = 24. Check: 24 + 26 + 28 = 78."
- `le5_profit`: "3c − 84 > 0. Add 84: 3c > 84. Divide by 3: c > 28. Whole loads, so 29. Check: 87 − 84 = 3."
- `rune5_test`: "−3x = 12. Divide both by −3: x = −4. Check: 12 + 5 = 17."
- `rune5_fix`: "−2x − 7 = 9. Add 7: −2x = 16. Divide by −2: x = −8. Check: 16 − 7 = 9."
- `rune5_fix2`: "−2x + 1 ≤ 9. Take 1: −2x ≤ 8. Divide by −2 and flip: x ≥ −4. Test 0: 1 ≤ 9, yes."
- `rune5_a`: "2x + 6 = 2x + 6. Take 2x: 6 = 6. Take 6: 0 = 0. Always true: every number."
- `rune5_b`: "x + 5 = x + 2. Take x: 5 = 2. Take 5: 0 = −3. Never true: no number."
- `rune5_zero`: "Expand: 3x + 3 = 2x + 3. Take 2x: x + 3 = 3. Take 3: x = 0. Check: 3 and 3."
- Second looks: "The answer is {answer}." then the quest's steps with the variant's numbers.

**Hints the design left out.** Lesson: Taddeus: "What was done to the sack last? Undo that first, on both pans." · Rune fixes (Gentle): Taddeus's note: "Is it an equals or an order? Divide first. Then ask whether anything had an order to lose." · Doors: "Take the x's from both sides. What is left, and is it true?" · Latch: "Expand. Take 2x from both. Then finish, and put it back in."

## 20. Praise, after the first (Taddeus's voice)

First praise, first try right: "Both sides, every time. Neatly done." A wrong answer: "What was done to the unknown last? Undo that first, and on both sides."
- Lesson: "You kept it level, and checked it in the first line."
- Ledger: "You undid the last thing first, and watched the signs."
- Gates: "Both terms in the bracket. Then one side at a time."
- Cargo: "Every term. Nothing left behind."
- Wall: "You knew why it flipped, and when it didn't."
- Barge: "You solved it, and then you asked what it meant."

## 21. Panel wording

- **Balance panel:** buttons "Expand brackets", "Collect like terms", "Do to both sides". Row: "+ − × ÷" then a box, "a number or an x-term". Legal, no help: "Level, but x is no closer." · × 0 or ÷ 0: "That would wipe out the equation. Choose another number." · last step: "One division left. That one is yours." · "Undo".
- **Typed x:** under the box: "A whole number, a fraction or a decimal, with a sign."
- **Verify:** "Put your answer in the first line. What does each side come to?" (one number on the right: "What does the left side come to?") · slip: "Work it out again. Multiply first."
- **Ward panel:** "Which side of which number?" → symbol, endpoint → "Is the endpoint in?" (open, closed) → "Which way?" (left, right) → "Test one value inside, and one outside." · the test value is on the wrong side: "That one is inside. Choose one outside." (or the other way round) · the test disagrees with the line: "It says no, but your Ward covers it. Look again." (or "It says yes, but your Ward leaves it out.") · endpoint picked as a test: "Choose one clearly to one side."
- The symbol picker always has x on the left. Under it: "Got 3 < x? Read it from the x: x > 3."
- **Inequality box:** four slots; under it: "What is there at the start, what each one adds, and the limit."
- **Swing:** "3 > 1. Now times −1, both." · picker "−3 ? −1".
- **Doors:** "Try a key." → "{key}: {left} = {right}. It balances." or "{key}: {left} and {right}. It doesn't balance." · after two: "Now solve it. What is left when the x's are gone?" box "0 = [ ]" · kind options: "Every number" · "No number" · "One number: 0".
- **Wheel:** wrong number `""`: "The wheel spins back."
- Kickers: "Quest · LE1" and so on; rune "The floodgate seal · Stage 1".

## 22. Looking at things

No line gives a number a quest asks for.
- Great Scales: "Two bronze pans, wide as carts. The crack in the arm is as fine as a hair." · after the chapter end: "The crack is a finger longer."
- Taddeus's press (no mark near it before `sigil5a`): "A tall press, locked. It smells of ink."
- Hollis's ledger: "Wet, and pegged open to dry like a fish."
- Sealed lock gate, shut: "A bronze plate, an equation, and a wheel of numbers under it." · open: "Open. The Millbourne is in a hurry."
- Bram's crates: "Labels, with the ink run to a blue smear."
- The chalk number line on the wall: "Taddeus's chalk: 3 > 1, and under it, −3 < −1." (after the swing only)
- The wall-stone: "It hums, if you stand in the right place."
- Mooring post: "Define · Translate · Solve · Interpret."
- The floodgate, before: "Shut. It is taller than the house you grew up in." · after: "Up. The Greyrush is taking the flood away."
- The seal wheel, before: "Grey lines crawl over the bronze." · after: "x = −4, in gold."
- Door A, after: "Every key fits it." · Door B, after: "A grey sheet of iron, flat on the floor. It never had a keyhole."

**Everyday lines** (talked to between quests, before / after their quest):
- taddeus: "Level is not the same as finished. Keep going until x is alone." / once `rune5_broken`: "An equals, or an order. Ask which, every time."
- roan: "My boots have been wet for a week." / "Not a dot. A line. I like that."
- orrin: "The gate's a question. Somebody carved the answer before they'd asked it."
- nell: "I've a lock with a lock on it." / "Three open. Listen to that."
- hollis: "Don't lean on the pages." / "Pencil, then ink."
- bram: "Seed's no good wet. Nor's the cart, nor am I." / "Twenty-seven, and paid."
- tamsin: "No boats, no buns." / "Without the graph, even."
- dace: "I'm not loading by guess." / "Thirteen to the load. Painted it on the side."
- Sefa has no everyday line: after §12 Sefa is not on any map.

## 23. Resuming

As Chapter 4 (changed 2026-11-30): a game closed after the second flare resumes at Taddeus's worked lines, not a third try. In Stage 3 the explanation and each finished fix are saved; in Stage 4 Door A, the latch and Door B are saved as they are finished. A flare starts its stage over. Closing the game during §12 before the choice resumes at Sefa's first line.
