# The Measure of the Realm — Chapter 3 Script v1
## "The Bridge" · the lines, step by step
*Written 2026-11-15 for the build (board T-042). Goes with `math9-realm-ch3-design-v1.md`: the design has every check, answer, option, named error, hint and "why" line; this file has the story lines around them, in step order, plus the feedback, praise and labels the build needs. Where both give a line, they match. Speaker `""` is the narrator. `{name}`, `{they}`, `{them}`, `{their}`, `{cat}` as in Chapters 1 and 2. A `/` between quoted lines means a new box. Narrator boxes stay under about 25 words.*

**Teacher's answers (2026-11-15, Q1–Q14 in `_realm-review/ch3-questions.md`):** all as recommended. Five quests and five pips; √n or the correct tenth; field-squares; the far cable 8 m and 15 m; the ledge under the bridge, no new area; the chapter ends in Brindle Ford; Orrin says the bible's line only; Sefa seen, no choice; the initials in the gorge wall; the ½-power question not recorded; Mags Carrow; late starters get the cat in the recap; the Emberdale hat with hat swapping; the title "The Bridge".

Speaker ids: `hesper`, `pell`, `orrin`, `odile`, `bram`, `gale`, `rowan`, `mags` (new), and `""`. Sefa does not speak.

---

## 0. Starting at Chapter 3 with no Chapter 2 save (`ch3_recap`)

After the hero is made:
- `""`: "Brindle Ford, the first frost. You are {name}, apprentice to the hedge-witch Hesper Marrow."
- hesper: "Four lines, since you slept through the last two parts." / "The old magic is coming undone. You can see its gold lines, and you've mended two false runes: the grain-share stone and the seed vault." / "Orrin Vael, a Warden, says the same hand carved both. You carry a chip of each." / "I've lent you Balance and Growth until you earn your own. And that cat has decided it's yours."
- Name box: "Name the cat" (default "Soot").
- `""`: "{cat} sits on your boots, as if this had always been the plan."
- Journal: "Hesper lent me Balance and Growth. Balance freezes and thaws by adding and taking away. Growth multiplies by powers."

Then `ch3_open` as below.

## 1. Opening (`ch3_open`)

- `""`: "A week after the vault. First frost on the stubble."
- Goal: "Orrin Vael is waiting at the top of the bank above the seed vault, in Highstead."
- If the vault vine was not grown in Chapter 2: `""`: "The bank is too steep to climb. There's a green-gold star at its foot." (the Growth spot, Top up; then go on.)
- At the top: `""`: "From the top of the bank you can see the far end of the broken bridge." / `""`: "Its cables hang down into the gorge. Gold lines still crawl along them."
- orrin: "Before the snow, that bridge goes back up. The village can't live on the Low Road all winter."
- pell: "Who's going to build it? Nobody's built a bridge here since my gran."
- orrin: "Mags Carrow will build it. But a bridge is lengths, and lengths are squares and their roots." / "Go to Hesper first."
- `""`: "Orrin keeps one hand in his coat pocket the whole time. He does not take it out."
- Goal: "Go to Hesper's cottage. She is laying stones on the garden path."
- Journal: "Orrin says the gorge bridge goes back up before the snow. Mags Carrow will build it. First, squares and roots."

## 2. The lesson (`lesson3`)

- hesper: "Square stones, laid in square patches. Watch."
- (square-tiles worked example, as design §5, then:) hesper: "Seven along, seven down. 7² is 49." / "Going back the other way, from the patch to its side, is the **square root**: √49 = 7." / "And 9² is 81, so √81 is 9. Squaring and rooting undo each other." / "A number like 49, the square of a whole number, is a **perfect square**."
- pell: "√49. Half of forty-nine. Twenty-four and a half."
- hesper: "{name}? Is he right?" → `sr1_lesson`
- hesper: "My big patch, by the door, is 121 stones. How many along a side?" → `sr1_stones`
- hesper: "Now the other way. A patch with 12 stones on a side. How many stones?" → `sr1_back`
- `""`: "Hesper tips out a bucket: twenty stones." / `""`: "She lays them 4 by 4, with 4 left over. Then she tries 5 by 5, and it is 5 short."
- hesper: "So the side of 20 is between 4 and 5. Not a whole number at all." / "We'll come back to that."
- hesper: "Pell still thinks the root sign means halve. Tell him what it means." → `sr1_pell` (typed)
- hesper: "Square and root, root and square. That's the whole of it." / "Odile has a floor to lay at the common barn. Start there, when your notes are ready."
- Journal: "√ means the side of a square with that area. √49 = 7 because 7 × 7 = 49. It is not half."

## 3. Gates

Chapter 1's gate, with these section names: 2 "Non-perfect squares and irrational numbers", 3 "The Pythagorean theorem", 4 "Square roots of rational numbers". Hesper's waiting line and the "I've done the notes" choice are Chapter 1's words unchanged.

## 4. The threshing floor (`floor`)

- Goal: "Find Reeve Odile at the threshing floor, by the common barn."
- `""`: "The old threshing floor is split in a dozen places. The frost got under it."
- odile: "{name}. Good. This has to be relaid before spring, or there's no threshing." / "I have 144 new flags. The floor has to be square, and every flag used." / "How many along each side?"
- pell: "Twelve. Or minus twelve. Both of them square to a hundred and forty-four. Hesper said so."
- odile: "Minus twelve flags. I'd like to see that." → `sr1_floor`
- odile: "Pell's still muttering. Settle it." → `sr1_plusminus`
- `""`: "Odile's tally board has two sums chalked on it, in Pell's hand: −√25 and √(−25)."
- odile: "One of those has a value and one doesn't. Give me the one that does: −√25." → `sr1_negs`
- odile: "And the other one, √(−25)?" → the unrecorded `T.ask`
- odile: "I've spare flags in four stacks: 64, 90, 121 and 150. Which could each be laid as a full square, none left over?" → `sr1_which`
- Payoff. `""`: "Odile chalks the floor out in a 12-by-12 grid. The village relays it in an afternoon." / odile: "Twelve and twelve. I'll have it carved on the barn door so nobody argues."
- Journal: "√144 = 12, not ±12. The √ sign means the positive root. If you want both, you write ±√144."

## 5. Rope for the ferry (`raft`)

- Goal: "Bram Ostler is at the Highstead ford with his cart. The ford is running high."
- `""`: "The autumn rain has the ford running fast and deep. Bram's cart stands on the bank."
- bram: "Can't drive her through. Water's up to the axles." / "So I've built a raft. Square, fifty square metres of deck. I'll ferry her over on a rope." / "But she has to go between those two old ford posts, and they're seven metres apart." / "Fifty square. Will she go between the posts or won't she?"
- pell: "√50… that's about 7. So it fits. Just."
- → `sr2_raft` (squeeze panel)
- bram: "So does she fit?" → `sr2_fit`
- bram: "Then I'll measure her exact and write it on the raft."
- `""`: "Orrin has come down to the ford. He leans on the near post."
- orrin: "Can he?" → `sr2_irrational`
- bram: "I've five other rafts, by side: √20, 4, √10, 3.5 and √15. Put them in order for me, smallest first." → `sr2_line` (number line)
- Payoff. `""`: "You and Bram saw the far post out and reset it a hand further over." / `""`: "The raft goes through with a hand to spare." / bram: "A hand's a lot, on a ford."
- Journal: "√50 is between 7 and 8, and just past 7, because 50 is just past 49. It never ends and never repeats: the exact length is √50."

## 6. The tower rescue (`ladder`)

- Goal: "Gale Harrow is shouting in the tower yard at Highstead."
- `""`: "{cat} is on the roof of a grain tower. Pell is at the top hatch, beside it."
- gale: "Your cat went up my inside stair and out of the hatch. This one went after it." / "The rotten top of the stair gave way behind him. They're twelve metres up." / "My long ladders are all in pieces from harvest. The yard ditch runs round the tower, so the foot can't go closer than five metres out." / "How long a ladder do I build?"
- pell (from above): "Twelve and five! Seventeen! Bring seventeen!"
- → `sr3_ladder`
- orrin: "Why take the root at the end?" → `sr3_whyroot`
- gale: "While the glue sets. I've three spare beams in the yard, lying as triangles. Which ones make a right angle?" → `sr3_which`
- Payoff. `""`: "Gale's thirteen-metre ladder reaches the hatch with a rung to spare." / `""`: "{cat} comes down first, on Gale's shoulder. Pell comes down slowly." / gale: "Seventeen, and you'd have had it in the ditch."
- pell: "I'm not going up anything again. Ever."
- Journal: "The ladder is the longest side, across from the right angle. 12² + 5² = 169, so the ladder is √169 = 13 m, not 17."

## 7. The bridge footings (`footings`)

- Goal: "Mags Carrow, the bridgewright, is at the north end of the broken bridge."
- `""`: "A tall woman in a leather apron is driving stakes at the gorge edge. A knotted rope hangs coiled at her hip."
- mags: "Mags Carrow. You'll be the one Orrin talks about." / "A footing has to meet the cliff at a true right angle, or the posts lean. I square my corners with a knotted rope."
- pell: "Three knots, four knots, six knots. Near enough. Then use the squares rule on it."
- orrin: "Will Pell's 3, 4, 6 make a right angle?" → `sr3_predict`
- `""`: "Mags lays out a longer rope: 7 knots, 24 knots, 25 knots."
- mags: "Is this one square?" → `sr3_triple`
- mags: "Good. First post. A fifteen-metre brace runs from its top to a stake nine metres out along the ground." / "How tall is the post?" → `sr3_post`
- mags: "The second post leans out over the drop. Ten-metre brace, stake four metres out. How tall?" → `sr3_leg` (root box)
- orrin: "Why take 4² away from 10², and not take roots first?" → `sr3_whysub`
- Payoff. `""`: "Mags drives the first stake." / mags: "Twelve metres, true as a plumb line." / `""`: "Orrin is looking at the cables hanging into the gorge." / orrin: "Now the cables."
- Journal: "To find a leg: c is across from the right angle. Take the leg's square from c², then root. √(15² − 9²) = √144 = 12."

## 8. The goat pens (`pens`)

- Goal: "Rowan Tull is moving the goats onto the common field."
- rowan: "With the blight gone, the goats winter on the common field. Square pens." / "The council's given me 0.36 of a field-square for the young ones, and 9⁄16 of a field-square for the nannies." / "I stake the corners in field-lengths. So I need the sides."
- pell: "Root of 0.36. Root of 36 is 6. So 0.06."
- → `sr4_pen`
- rowan: "And the nannies' pen, 9⁄16?" → `sr4_frac`
- rowan: "One more. I've two old pens, 9 square paces and 16 square paces. I want one square pen as big as both."
- pell: "3 paces and 4 paces. So a side of 7."
- → `sr4_sum` ("Is Pell right?")
- hesper (her voice): "Something to carry home from the powers." → `sr4_half` (not recorded)
- Payoff. `""`: "Rowan paces out the young goats' pen, 0.6 of a field each way." / rowan: "Same as I'd have guessed. But now I can say why."
- Journal: "√0.36 = √(36⁄100) = 6⁄10 = 0.6. Root the top, root the bottom. And √(9 + 16) is 5, not √9 + √16 = 7."

## 9. The gorge bridge (`bridge`, the rune)

- Goal: "Mags has the deck timbers ready at the north end of the bridge. Only the cables are left."
- `""`: "The north bridge post still stands. On it is a carved plate, grey lines crawling over it."
- `""`: "Post 9 m. Deck run 12 m. Cable √(9² + 12²) = √9² + √12² = 9 + 12 = 21 m."
- mags: "That's the old table. Cut by this, every cable was twenty-one metres." / "I'd have cut mine the same."
- orrin (quietly): "That's what it's for."
- `""`: "On the far bank, a grey-cloaked figure is watching."
- Stage 1. orrin: "Before you touch it. A 21 m cable, from the post top to the deck end. Too long, too short, or right?" → `rune3_predict`
- Stage 2 lines. orrin: "Now test it. Draw the squares." / (after the squares and the root) orrin: "And what did the plate do?" / (after 21) `""`: "Two cables hang side by side: fifteen metres, taut, and twenty-one, sagging into the gorge."
- Stage 3. orrin: "Say what is wrong with the plate." → `rune3_explain` / mags: "I'll want it in plain words on the new plate. Why is the cable fifteen metres and not twenty-one?" → `rune3_why` (typed) / orrin: "Now cut the true length." → fix 1 / `""`: "Mags turns over the far post's plate. Same hand: Post 8 m. Deck run 15 m. Cable 8 + 15 = 23 m." / mags: "The far cable, then?" → fix 2
- Flare. `""`: "The grey lines thicken. A deck timber slides off the end and drops into the gorge." / orrin: "Where do the squares go: on the sides, or on the roots?"
- After a second loss. hesper (her voice): "Slowly, with me. Square the post: 81. Square the run: 144. Add: 225. Then one root, of the whole: 15." / `""`: "The lines come right under your hand as she says them."
- Breaking. `""`: "The carving cracks with a gold flash and cuts itself again: √(9² + 12²) = √225 = 15 m."
- `""`: "Mags cuts the cables, fifteen metres and seventeen. You hold your palm to the first one."
- Then the sigil (§10), then:
- mags: "Fifteen. Six metres less rope, and it holds."
- orrin: "Less, done right, usually is."
- Sefa (no choice; `T.remember` `sefa_ch3_seen`). `""`: "The figure on the far bank watches the deck lift. They do not move until it is level." / if `sefa_ch2` is `call` or `chip`: `""`: "For a moment they lift a hand, as if to wave." / `""`: "Then they are gone."
- Journal: "The bridge plate said √(9² + 12²) = 9 + 12 = 21 m. True: √225 = 15 m. The root of a sum is not the sum of the roots." If `sefa_ch2` is `call` or `chip`: "The grey-cloak almost waved."

## 10. The Bridgecraft sigil (`sigil3`, inside the rune scene)

- `""`: "Copper-gold light runs from your palm along the new cable, then the next." / `""`: "The deck timbers rise off the bank and settle into place across the gorge."
- Banner: "The Bridgecraft sigil" · under it: "Span any gap with a beam or rope of exact length."
- orrin: "Bridgecraft. Find the right angle, and a beam or rope will go exactly where the squares say." / "Too short and it drops. Too long and it sags. There are copper-gold marks where it's wanted."
- Journal: "I have the Bridgecraft sigil. At a copper-gold mark: find the right triangle, then the length. Square, add or take away, then one root."
- Charge line (as Chapter 1's, with Bridgecraft and the mark places): "Your Bridgecraft is charged %s. There are copper-gold marks at the pond ledge, by the mill race and on the vault bank, if you want the practice."

## 11. Under the bridge (`under`)

- orrin: "Come with me. There are steps."
- Goal: "Follow Orrin down the cut steps under the north end of the bridge."
- `""`: "Steps cut in the rock lead down to a ledge under the deck. The river is loud below." / `""`: "On the old cable stub, under the new cable, there is a carving. It is cracked now."
- orrin: "I saw this on the night the bridge fell. I took a chip of it."
- `""`: "He takes his hand out of his coat at last. He lays a chip of stone beside your two."
- orrin: "Three stones. Same hand." / "Someone is doing this on purpose." / "His name is Morvane. He was a student once."
- If `orrin_painting` or `orrin_initials` is remembered: `T.choose` (remembered as `asked_orrin_morvane`): **"The painting in your tower…"** (only if `orrin_painting`) · **"The initials in the wall…"** (only if `orrin_initials`) · **Say nothing.**
  - either question: orrin: "Another time."
  - say nothing: no line.
- Then, for everyone: `""`: "Orrin puts the three chips in your hand and closes your fingers over them."
- Bag: "A chip of the bridge carving" · about: "Orrin kept it from the night the bridge fell. Three stones now, all cut by the same hand: Morvane's, he says."
- Journal: "Under the bridge: the third carving. Orrin says the same hand cut all three. His name is Morvane, and he was a student once."

The gorge-wall star is on this ledge (§ Bridgecraft spots). It stays faint until the charge is full.

## 12. Chapter end (`chapter_end3`)

- Goal: "Walk home to Hesper's cottage."
- hesper: "A bridge, a floor, a raft, a ladder and two goat pens. And none of it halved." / "Every bit of Emberdale's maths you've learned, you've used for someone. That's what this is for."
- `""`: "She takes a hat down from the peg: canola-gold band, a sprig of wheat, a frost-blue tip."
- Banner: "The Emberdale hat" · under it: "Earned by finishing Emberdale."
- hesper: "Wear it or don't. It's yours either way. The peg by my door will hold it whenever you want it off."
- Journal: "Hesper gave me the Emberdale hat. I can swap hats at home or at her cottage."
- hesper: "Pell. Come here." / "I'll need an apprentice of my own, now this one's going."
- pell: "Me? I halve square roots."
- hesper: "You did. You don't now."
- `""`: "The next morning, the whole village crosses the new bridge to Highstead." / `""`: "It is the first time since harvest night. This time it is daylight."
- orrin: "Riverholm next. Taddeus Quill keeps the Great Scales there, and the river is rising." / "We leave when you're ready."
- `""`: "End of Chapter 3: The Bridge. End of Act I." Then the report.

**Hat swap** (at home and at Hesper's cottage, once the Emberdale hat is earned): an option on the hat peg, "Change hat", listing the hats earned ("Novice hat", "Emberdale hat"). Choosing one: `""`: "You put on the {hat}." The hero wears the chosen hat from then on; the save keeps it.

**Report reminder** (as T-040). Title, "Go on to Chapter 3": "From here your report shows Chapter 3 only. If your teacher wants your Chapter 2 report, download it first." Buttons: "Go on to Chapter 3" · "Back". Journal, once Chapter 2 is finished: "Chapter 2 is done. Download your report before you go on to Chapter 3."

---

## Bridgecraft spots: panel text

Seeded per spot and visit (design §8). The panel draws the right triangle with the right angle marked and the unknown side labelled "?".
- **Span:** "The ledge is {a} m up and {b} m across. How long a beam?"
- **Drop:** "Your rope is {c} m. The foot of the drop is {a} m out from below the anchor. How far down does it reach?"
- **Deck:** "A square landing of {area} m² fits the gap. How long is its side?"
- Irrational seeds add, under the prompt: "Give √n, or round to a tenth."
- Too short: "The beam drops into the gap. Too short." (Drop: "The rope stops short of the ledge. Too short.") Too long: "The rope sags into the gap. Too long." (Span: "The beam overhangs and tips. Too long.")
- The sides added (a + b): "That's walking round the corner. The beam goes straight across."
- c² left unrooted: "That's the square on the beam. Take the root."
- A neighbouring tenth: "Close. Check the next digit." (not a try)
- After 3 wrong tries: `""`: "Orrin's voice: \"{answer}. Square, add, then one root.\"" (Drop: "Square, take away, then one root.") and the spot works.
- Spot labels: "The pond lookout", "The race crossing", "The vault bank", "The gorge wall".
- Pond lookout, first time across: `""`: "From the rock spur you can see down the whole gorge to where the river bends west." / `""`: "Somewhere past that bend is Riverholm."
- Race crossing: `""`: "The plank lands across the mill race. A short cut to the north field."
- Vault bank: `""`: "The rope drops down the bank to the old quarry path. A short cut to the Highstead end of the bridge."
- Gorge wall without five pips: `""`: "A copper-gold mark, faint, across the gap to a hollow in the gorge wall. Your Bridgecraft isn't charged enough to span it."
- Gorge wall (the secret): `""`: "The beam lands in the mouth of a hollow in the rock." / `""`: "Two sets of initials are cut side by side in the wall: O.V. and M. Between them, a Warden's mark, a square in a circle." / `""`: "Under them, a tally of squares, faded: 1, 4, 9, 16, 25. It stops there." (`T.remember` on Orrin: `orrin_initials`.) Journal: "In the gorge wall: O.V. and M., carved side by side, a long time ago."

## Second looks: prompts

The giver's Chapter 1 second-look opener is reused ("One more like the other day?" pattern). They open once the bridge is built (`rune3_broken`) and stay open after the chapter end. Answers and named-error values are in the design §8.1.

| Key | A | B | C |
|---|---|---|---|
| `sr1_floor` (Odile, value) | "The barn loft floor: 169 flags, square, all used. How many along a side?" | "The mill yard: 225 flags. How many along a side?" | "The market square: 400 flags. How many along a side?" |
| `sr2_raft` (Bram, root box) | "A square raft of 20 m². Its side, to a tenth?" | "A square raft of 80 m². Its side, to a tenth?" | "A square raft of 30 m². Its side, to a tenth?" |
| `sr3_ladder` (Gale, value) | "A loft door 8 m up, the foot 6 m out. How long a ladder?" | "A tower top 40 m up, the foot 9 m out. How long a ladder?" | "A hatch 15 m up, the foot 8 m out. How long a ladder?" |
| `sr3_post` (Mags, value) | "A 13 m brace, the stake 5 m out. How tall is the post?" | "A 25 m brace, the stake 7 m out. How tall?" | "A 10 m brace, the stake 6 m out. How tall?" |
| `sr4_pen` (Rowan, value) | "A pen of 0.49 of a field-square. Its side in field-lengths?" | "A pen of 25⁄36 of a field-square. Its side?" | "A pen of 1.44 field-squares. Its side?" |

Named-error lines for the variants (one per kind, used for every variant of that quest):
- Floor, half: "That's half. What number times itself makes it?" · the negative root: "A floor can't be a negative number of flags long. The √ sign means the positive root."
- Raft, half: "That's half. The raft's side times itself must make the area." · the lower whole number: "Between those two whole numbers, yes. Now to a tenth." · the upper whole number: "Too far. Which perfect square is the area nearer?"
- Ladder, legs added: "That's walking up and across. The ladder takes the slanted side." · c² unrooted: "That's c². One more step."
- Post, sides taken away unsquared: "Square them first, then take away." · h² unrooted: "That's the post's square. Take the root." · squares added: "You added. The brace is the longest side, so take the other square away."
- Pen, the decimal point moved: "Check it: multiply your answer by itself. What times itself makes the pen?" · the top only rooted: "Root the bottom too." · the bottom only: "Root the top too."

A named error is checked before "Close. Check the next digit.", so a whole number that is also a neighbouring tenth (7 for √50, 9 for √80) gets its named-error line and counts as a try.

## Report labels

Quest names (T-043, for the "What I decided" rows): "The square stones", "The threshing floor", "Rope for the ferry", "The tower rescue", "The bridge footings", "The goat pens", "The gorge bridge".

Row labels by key (the report shows these, never raw keys):
`sr1_lesson` "Why √49 is 7" · `sr1_stones` "√121" · `sr1_back` "12²" · `sr1_floor` "√144 on the floor" · `sr1_plusminus` "√144 or ±12" · `sr1_negs` "−√25" · `sr1_which` "Which are perfect squares" · `sr2_raft` "√50 to a tenth" · `sr2_fit` "Does √50 fit in 7?" · `sr2_irrational` "Can √50 be written exactly?" · `sr2_line` "Roots and decimals in order" · `sr3_ladder` "Ladder: legs 12 and 5" · `sr3_whyroot` "Why root at the end" · `sr3_which` "Which triangles are right" · `sr3_predict` "Is 3, 4, 6 a right angle?" · `sr3_triple` "7, 24, 25" · `sr3_post` "Post: brace 15, out 9" · `sr3_leg` "Post: brace 10, out 4 (√84)" · `sr3_whysub` "Why subtract the squares" · `sr4_pen` "√0.36" · `sr4_frac` "√(9⁄16)" · `sr4_sum` "√(9 + 16) or 3 + 4" · rune rows: "Predicted the cable" (`rune3_predict`), "Explained the plate" (`rune3_explain`), "The 9–12 cable" (`sr3_rune_fix`), "The 8–15 cable" (`sr4_rune_fix2`).
"In my own words" rows: "What √ means, for Pell" (`sr1_pell`) · "Why the cable is 15 m, for Mags" (`rune3_why`).
Charge row: "Bridgecraft charge: n of 5".

Not recorded: the √(−25) question, `sr4_half`.

---

## Feedback on wrong options the design left bare

| Key | Wrong option | Feedback |
|---|---|---|
| `sr1_negs` follow-up (√(−25)) | "−5" | "(−5) × (−5) is +25. What times itself gives −25?" |
| | "5" | "5 × 5 is +25. What times itself gives −25?" |
| `sr1_which` | "64 and 90" | "Try 90: 9 × 9 = 81 and 10 × 10 = 100. Is there a whole number in between?" |
| | "90 and 150, the even ones" | "Even doesn't make a square. 64 is 8 × 8; which whole number times itself is 90?" |
| | "All four, if you cut stones" | "Every stone used, none cut. Which stacks are a whole number times itself?" |
| `sr2_irrational` | "Yes, with enough decimal places" | "Work out more places and they keep coming, with no repeat. A decimal that stops is never exactly √50." |
| `sr3_whyroot` | "To make the number smaller" | "Smaller isn't the reason. 169 is an area: the square drawn on the ladder. What is its side?" |
| | "You don't need to; the answer is 169" | "169 is the square on the ladder, in square metres. A ladder is a length." |
| `sr3_which` | "All three" | "Check 5, 7, 9: 25 + 49 = 74. Is that 9²?" |
| | "Only 6, 8, 10" | "Check 9, 12, 15: 81 + 144 = 225. What is 15²?" |
| `sr3_predict` | "Yes, near enough" | "Near enough leans a post. Check it: 9 + 16 against 36." |
| | "Can't tell without measuring the angle" | "You can tell from the sides. The squares add up only for a right triangle: try 9 + 16 against 36." |
| `sr3_triple` | "No, 7 + 24 is 31, not 25" | "Add the squares, not the sides: 49 + 576. What is 25²?" |
| | "Yes, because 25 is the longest" | "The longest side is c, but that's not the test. Do the squares add up?" |
| `sr3_whysub` | "Because 10 − 4 = 6 is the height" | "Try it: 6² + 4² = 52, not 100. The squares add up, not the sides." |
| | "It doesn't matter which order" | "Try roots first: 10 − 4 = 6, and 6² + 4² isn't 10². Square first." |
| `sr4_half` | "4.5, half of 9" | "4.5 × 4.5 is 20.25. What times itself is 9?" |
| | "81" | "That's 9². A power of ½ goes the other way." |
| `rune3_predict` | "Right: 9 + 12 = 21" | "Up 9 and across 12 is walking round the corner. Is the straight line as long as that?" |
| | "Too short: the slant should be longer than both" | "Longer than each one, yes. Longer than both together?" |
| | "Can't tell until it's hung." | "You can tell first. Is a straight line longer or shorter than going round the corner?" |

## Hesper's praise by quest (after the first praise, as Chapters 1 and 2)

- Lesson: "Side times itself makes the patch. You undid it."
- Floor: "Positive root, because a floor is a length. Good."
- Raft: "Between two squares, then nearer one. That's estimating a root."
- Ladder: "Longest side, across from the right angle. You added the squares."
- Footings: "You knew which side was c, so you took a square away."
- Pens: "Top and bottom both rooted. That's a fraction's root."

Where the quest giver is not Hesper, it is her voice, as in Chapters 1 and 2.

## The rune's fixes

- Typing the plate's own value (21, 23): "That's what the plate says. Square, add, then root."
- c² (225, 289): "That's the square on the cable. Take the root."
- The difference rooted (√63, √161, or their tenths 7.9, 12.7): "The cable is the longest side. Add the squares."
- Hint (Gentle), both: "Square the post. Square the deck run. Add them. Then one root, of the whole."
- Why, after the last try: "9² + 12² = 81 + 144 = 225, and √225 = 15 m." (far cable: "8² + 15² = 64 + 225 = 289, and √289 = 17 m.")

## Second looks and the lesson

- Second looks use their quest's hint. The why line after the last try is "The answer is {answer}." followed by the quest's why line with the variant's numbers.
- The lesson's why lines. `sr1_stones`: "11 × 11 = 121, so √121 = 11." `sr1_back`: "12 rows of 12: 12 × 12 = 144." Hint on both: "Picture the patch. Its side times itself is the number of stones."

## Panel wording

- Root box hint under the input: "Type √84 or sqrt 84, or round to a tenth, like 9.2."
- Squeeze panel steps: "50 is between which two perfect squares?" · "So √50 is between ? and ?" · "Nearer which? Now to a tenth:".
- Square-tiles panel (rune Stage 2) box labels: "Square on the post" · "Square on the deck run" · "Both together" · "The cable: √ of that" · "What the plate did: √81 + √144".
- Kickers as before: "Quest · SR1" and so on.

## Lines added at the build (2026-11-16)

Written in the main session for gaps the build found.
- `sr1_negs` hint: Hesper: "Root first, then the minus outside it. And can anything times itself be negative?" · why: "√25 = 5, and the minus is outside, so −√25 = −5. √(−25) has no real value: nothing times itself is negative."
- `sr3_leg` why: "4² + h² = 10², so h² = 100 − 16 = 84 and h = √84 ≈ 9.2 m."
- `sr4_frac` hint: Hesper: "Root the top and root the bottom." · why: "√9 = 3 and √16 = 4, so √(9⁄16) = 3⁄4. Check: 3⁄4 × 3⁄4 = 9⁄16."
- `sr2_line` hint: Hesper: "Square each one to compare them. √10 squared is 10, and 3.5 squared is 12.25." · why: "Squared: 10, 12.25, 15, 16, 20. So √10 < 3.5 < √15 < 4 < √20."
- Root box, a decimal past a tenth that is within a tenth (9.17 for √84): "Nearly. Round it to a tenth: one digit after the point." Not a try.
- Bridgecraft hints: Span: Hesper: "The beam is across from the right angle. Square the two sides, add, then one root." · Drop: Hesper: "The rope is the longest side. Square it, take away the other side's square, then one root." · Deck: Hesper: "A square's side, times itself, makes its area. What times itself makes that?" · Deck reveal: "A square's side is the root of its area."
- Rune Stage 2 named errors: post² 18: "That's 9 × 2. The square on the post is 9 × 9." · run² 24: "That's 12 × 2. The square on the run is 12 × 12." · sum 21: "You added the sides. Add the squares: 81 + 144." · cable 225: "That's the square on the cable. Take its root." · cable 21: "That's what the plate says. Take the root of the sum, 225."
- Hesper's everyday line (talking to her between quests): "Square and root, root and square. Somebody out there needs a length. Go and find them."
- Places as built (to confirm: sensible, but not yet walked on screen): "north end" of the bridge is the village (west) end; the pond lookout is by the waterfall at (46, 22), since the Chapter 2 pond ledge has no view of the gorge; the hollow is in the wall across from the ledge, so the plank has a gap to span; both goat pens are 4 × 4 tiles; the hat peg is only at Hesper's cottage (the game has no home map); the Deck kind appears on later visits to any spot.
- Accepted from the build: the ladder, the first post and both rune fixes use the root box; Orrin says the charge and "Missed a pip?" lines at the bridge; second-look why lines are the quest's why line with the variant's numbers, the raft's cut to its first sentence.
- §13 test plan: one tenth either side of an irrational answer is "Close" (the Q2 rule), not too short or too long; the spot judges are tested at ±0.2 and ±1.
