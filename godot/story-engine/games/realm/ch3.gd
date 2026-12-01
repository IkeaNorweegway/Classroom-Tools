# The Measure of the Realm, Chapter 3 ("The Bridge", Square roots and the Pythagorean theorem, SR1–SR4): the numbers,
# questions and rules. No nodes. Design: math9-realm-ch3-design-v1.md; lines: math9-realm-ch3-script-v1.md (verbatim).
# Every answer is worked here (exact fractions; a root is kept as its radicand), and tests/test_realm.gd checks each one
# against the design and that no named error or wrong option gives the right value.
#
# Lengths in the root box are written as specs: "13", "−12", "0.7" (a number) or "√84" (a root, compared as its radicand).
# A typed answer is read as { kind: "root", n } (√n, sqrt n, sqrt(n)) or { kind: "num", v, dec }. A number stands for a
# root spec when it squares to the radicand, or (an irrational root) when it is the root rounded to a tenth.
extends RefCounted

const Frac = preload("res://engine/core/frac.gd")


static func F(s: String) -> Array:
	return Frac.parse(s)


static func sq(v: Array) -> Array:
	return Frac.mul(v, v)


static func _isqrt(k: int) -> int:
	if k <= 0:
		return 0
	var r := int(floor(sqrt(float(k))))
	while r * r > k:
		r -= 1
	while (r + 1) * (r + 1) <= k:
		r += 1
	return r


## The exact root of a fraction, or [] when it has none (√50, √(1/2)).
static func exact_root(n: Array) -> Array:
	if n.size() != 2 or n[0] < 0:
		return []
	var a := _isqrt(int(n[0]))
	var b := _isqrt(int(n[1]))
	if a * a == int(n[0]) and b * b == int(n[1]):
		return [a, b]
	return []


static func root_float(n: Array) -> float:
	return sqrt(Frac.to_float(n))


## The root rounded to a tenth, as an exact fraction (√84 → 92/10).
static func tenth(n: Array) -> Array:
	return Frac.make(int(round(root_float(n) * 10.0)), 10)


## Read a root-box answer (see the header). {} when it can't be read.
static func read(typed: String) -> Dictionary:
	var s := typed.strip_edges().to_lower()
	for pre in ["√", "sqrt", "root"]:
		if s.begins_with(pre):
			var rest := s.substr(pre.length()).strip_edges()
			if rest.begins_with("("):
				var close := rest.find(")")
				if close < 0:
					return {}
				rest = rest.substr(1, close - 1)
			var n = Frac.parse(rest)
			if n == null or int(n[0]) < 0:
				return {}
			return {"kind": "root", "n": n}
	var info := {}
	var v = Frac.parse(typed, info)
	if v == null:
		return {}
	return {"kind": "num", "v": v, "dec": str(info.get("form", "")) == "dec"}


## Does what was typed stand for the spec (an answer or a named error)?
static func matches(inp: Dictionary, spec: String) -> bool:
	var sp := read(spec)
	if inp.is_empty() or sp.is_empty():
		return false
	if sp.kind == "root":
		if inp.kind == "root":
			return Frac.eq(inp.n, sp.n)
		if int(inp.v[0]) < 0:
			return false
		if Frac.eq(sq(inp.v), sp.n):
			return true
		return exact_root(sp.n).is_empty() and Frac.eq(inp.v, tenth(sp.n))
	if inp.kind == "num":
		return Frac.eq(inp.v, sp.v)
	return int(sp.v[0]) >= 0 and Frac.eq(inp.n, sq(sp.v))


## The value a spec or a typed answer stands for, as a float (for too short / too long).
static func value_of(inp: Dictionary) -> float:
	if inp.is_empty():
		return 0.0
	return root_float(inp.n) if inp.kind == "root" else Frac.to_float(inp.v)


static func spec_value(spec: String) -> float:
	return value_of(read(spec))


## The radicand of a length spec (a number v ≥ 0 is √(v²)).
static func radicand(spec: String) -> Array:
	var sp := read(spec)
	return sp.n if sp.kind == "root" else sq(sp.v)


static func irrational(spec: String) -> bool:
	var sp := read(spec)
	return sp.kind == "root" and exact_root(sp.n).is_empty()


## A neighbouring tenth of an irrational answer (or a decimal within a tenth of it): "Close. Check the next digit.", not a try.
static func is_close(inp: Dictionary, spec: String) -> bool:
	if inp.is_empty() or inp.kind != "num" or not irrational(spec):
		return false
	return absf(Frac.to_float(inp.v) - Frac.to_float(tenth(radicand(spec)))) <= 0.1001


## A length as the panels show it: "√84 ≈ 9.2", "13", "0.7", "5/6".
static func length_text(spec: String) -> String:
	var sp := read(spec)
	if sp.kind == "root":
		var ex := exact_root(sp.n)
		if ex.is_empty():
			return "√%s ≈ %s" % [Frac.dec_text(sp.n), _tenth_text(sp.n)]
		return Frac.dec_text(ex)
	return Frac.dec_text(sp.v)


static func _tenth_text(n: Array) -> String:
	return "%.1f" % (float(round(root_float(n) * 10.0)) / 10.0)


## What the test player types for a spec ("√84" stays "√84"; numbers with a plain minus).
static func spec_typed(spec: String) -> String:
	return spec.replace("−", "-")


const CLOSE_LINE := "Close. Check the next digit."
const TENTH_LINE := "Nearly. Round it to a tenth: one digit after the point."
const ROOT_HELP := "Type √84 or sqrt 84, or round to a tenth, like 9.2."


## The root box's verdict for a typed answer: { state: empty | right | trap | close | wrong, line, inp }.
## Order (design §6, script): the answer, then the named errors, then a neighbouring tenth, then the judge (Bridgecraft).
static func root_check(typed: String, answer: String, traps: Array, judge = null) -> Dictionary:
	var inp := read(typed)
	if inp.is_empty():
		return {"state": "empty", "line": "", "inp": inp}
	if matches(inp, answer):
		return {"state": "right", "line": "", "inp": inp}
	for t in traps:
		if matches(inp, str(t[0])):
			return {"state": "trap", "line": str(t[1]), "inp": inp}
	if is_close(inp, answer):
		var dot := typed.strip_edges().find(".")
		if dot >= 0 and typed.strip_edges().length() - dot - 1 > 1:
			return {"state": "close", "line": TENTH_LINE, "inp": inp}
		return {"state": "close", "line": CLOSE_LINE, "inp": inp}
	var extra := ""
	if judge is Callable and (judge as Callable).is_valid():
		extra = str(judge.call(inp))
	return {"state": "wrong", "line": extra, "inp": inp}


# ════ The checks ════
# ── The lesson (SR1) ──
static func stones() -> Array: return exact_root(F("121"))                  # 11
static func back() -> Array: return sq(F("12"))                             # 144
const STONE_STEPS := [[7, "7² = 49"], [7, "√49 = 7"], [9, "9² = 81"], [9, "√81 = 9"]]   # the worked example's patches

# ── The quests ──
static func floor_side() -> Array: return exact_root(F("144"))              # 12
static func negs() -> Array: return Frac.neg(exact_root(F("25")))           # −√25 = −5
const STACKS := [64, 90, 121, 150]
static func square_stacks() -> Array:
	var out := []
	for s in STACKS:
		if not exact_root([s, 1]).is_empty():
			out.append(s)
	return out                                                              # [64, 121]
const RAFT := 50
const RAFT_POSTS := 7
static func raft_between() -> Array: return [_isqrt(RAFT), _isqrt(RAFT) + 1] # 7 and 8
const RAFT_LINE := ["√20", "4", "√10", "3.5", "√15"]
static func raft_order() -> Array:
	var items: Array = RAFT_LINE.duplicate()
	items.sort_custom(func(a, b): return spec_value(a) < spec_value(b))
	return items                                                            # √10, 3.5, √15, 4, √20
const LADDER := [12, 5]
static func ladder() -> String: return hyp(LADDER[0], LADDER[1])            # 13
const BEAMS := [[6, 8, 10], [5, 7, 9], [9, 12, 15]]
static func right_angled(t: Array) -> bool: return t[0] * t[0] + t[1] * t[1] == t[2] * t[2]
const POST := [15, 9]
static func post() -> String: return leg(POST[0], POST[1])                  # 12
const LEG2 := [10, 4]
static func leg2() -> String: return leg(LEG2[0], LEG2[1])                  # √84
static func pen() -> Array: return exact_root(F("0.36"))                    # 0.6
static func pen_frac() -> Array: return exact_root(F("9/16"))               # 3/4
static func pens_sum() -> Array: return [exact_root(F("25")), Frac.add(exact_root(F("9")), exact_root(F("16")))]   # 5, and Pell's 7
static func half_power() -> Array: return exact_root(F("9"))                # 9^½ = 3

## The hypotenuse from two legs, and a leg from the hypotenuse and the other leg, as length specs.
static func hyp(a: int, b: int) -> String:
	return _root_spec(a * a + b * b)


static func leg(c: int, a: int) -> String:
	return _root_spec(c * c - a * a)


static func _root_spec(n: int) -> String:
	var r := _isqrt(n)
	return str(r) if r * r == n else "√%d" % n


# ── The rune (the gorge bridge) ──
const PLATE := [9, 12]
const PLATE2 := [8, 15]
static func cable() -> String: return hyp(PLATE[0], PLATE[1])               # 15
static func cable2() -> String: return hyp(PLATE2[0], PLATE2[1])            # 17
static func plate_says() -> int: return PLATE[0] + PLATE[1]                 # 21
static func plate2_says() -> int: return PLATE2[0] + PLATE2[1]              # 23
## Stage 2's boxes on the square-tiles panel: [label, value].
static func tile_boxes() -> Array:
	return [["Square on the post", PLATE[0] * PLATE[0]], ["Square on the deck run", PLATE[1] * PLATE[1]],
		["Both together", PLATE[0] * PLATE[0] + PLATE[1] * PLATE[1]], ["The cable: √ of that", int(cable())]]
static func plate_box() -> Array: return ["What the plate did: √81 + √144", _isqrt(PLATE[0] * PLATE[0]) + _isqrt(PLATE[1] * PLATE[1])]


# ── Named errors: [spec, line]. The first one is what auto=wrong types. ──
const TRAPS := {
	"sr1_stones": [["60.5", "That's half of 121. What number times itself is 121?"]],
	"sr1_back": [["24", "That's 12 × 2. A square patch is 12 rows of 12."]],
	"sr1_floor": [["-12", "A floor can't be minus twelve stones long. The √ sign means the positive root."], ["72", "That's half of 144. What times itself is 144?"]],
	"sr1_negs": [["5", "The minus is outside the root. Take √25 first, then put the minus on."]],
	"sr4_pen": [["0.06", "Check it: 0.06 × 0.06 = 0.0036. What times itself is 0.36?"], ["0.18", "That's half. What times itself is 0.36?"],
		["6", "That's √36. The pen is less than a whole field-square, so its side is less than 1."]],
	"sr4_frac": [["3/16", "You rooted the top only. Root the bottom too."], ["9/4", "You rooted the bottom only."], ["9/32", "That's half. Root the top, root the bottom."]],
	# the root box
	"sr2_raft": [["25", "That's half of 50. The raft's side times itself must make 50."], ["7", "Between 7 and 8, yes. Now to a tenth: is it exactly 7?"],
		["8", "50 is far nearer 49 than 64."]],
	"sr3_ladder": [["17", "That's walking up the wall and across the ditch. The ladder takes the short way, the slanted side."], ["169", "That's c². One more step."],
		["√119", "You took 5² away. The ladder is the longest side, so add the squares."], ["7", "That's 12 − 5. Square the sides first."]],
	"sr3_post": [["√306", "You added. The brace is the longest side here, so take the other square away."], ["6", "That's 15 − 9. Square them first."],
		["144", "That's the post's square. One more step."]],
	"sr3_leg": [["√116", "You added. The brace is the longest side."], ["6", "That's 10 − 4. Square them first."], ["84", "That's the post's square. Take the root."]],
}
## The rune's fixes (script, "The rune's fixes").
const L_PLATE := "That's what the plate says. Square, add, then root."
const L_C2 := "That's the square on the cable. Take the root."
const L_DIFF := "The cable is the longest side. Add the squares."
const FIX_TRAPS := {"sr3_rune_fix": [["21", L_PLATE], ["225", L_C2], ["√63", L_DIFF]], "sr4_rune_fix2": [["23", L_PLATE], ["289", L_C2], ["√161", L_DIFF]]}
const FIX_HINT := "Square the post. Square the deck run. Add them. Then one root, of the whole."
const FIX_WHY := {"sr3_rune_fix": "9² + 12² = 81 + 144 = 225, and √225 = 15 m.", "sr4_rune_fix2": "8² + 15² = 64 + 225 = 289, and √289 = 17 m."}
static func fixes() -> Dictionary: return {"sr3_rune_fix": cable(), "sr4_rune_fix2": cable2()}


# ── The questions (T.ask): [text, right?, feedback]. ──
const ASK_LESSON := {"text": "Why is √49 equal to 7 and not 24.5?", "opts": [
	["The square root is the side of a square with that area: 7 × 7 = 49.", true, ""],
	["√49 means 49 ÷ 2.", false, "That's half. Halving 49 gives 24.5, and 24.5 × 24.5 is about 600 stones."],
	["√49 means 49², so it's 2401.", false, "That's squaring, the other way. The root goes from the patch back to its side."],
	["√49 is 7 because 7 + 7 is about 14, near enough.", false, "A side times itself makes the patch, not a side plus itself. 7 × 7 = 49."]]}

const ASK_PLUSMINUS := {"text": "Pell says √144 = ±12. Is he right?", "opts": [
	["No. 12 and −12 both square to 144, but the √ sign means the positive root only: √144 = 12. If you want both, you write ±√144.", true, ""],
	["Yes, a square root always has two answers", false, "144 has two square roots, but the √ sign picks one. Which one can be a length?"],
	["No, because (−12)² is −144", false, "(−12) × (−12) is positive. Work it out: 144. So that's not the reason."]]}

const ASK_NEG_ROOT := {"text": "And the other one, √(−25)?", "opts": [
	["No real number. Nothing times itself gives a negative.", true, ""],
	["−5", false, "(−5) × (−5) is +25. What times itself gives −25?"],
	["5", false, "5 × 5 is +25. What times itself gives −25?"]]}

const ASK_WHICH := {"text": "I've spare flags in four stacks: 64, 90, 121 and 150. Which could each be laid as a full square, none left over?", "opts": [
	["64 and 121 (8 × 8 and 11 × 11).", true, ""],
	["64 and 90", false, "Try 90: 9 × 9 = 81 and 10 × 10 = 100. Is there a whole number in between?"],
	["90 and 150, the even ones", false, "Even doesn't make a square. 64 is 8 × 8; which whole number times itself is 90?"],
	["All four, if you cut stones", false, "Every stone used, none cut. Which stacks are a whole number times itself?"]]}

const ASK_FIT := {"text": "Does the raft fit between the posts, 7 m apart?", "opts": [
	["No. √50 is a little more than 7, about 7.1 m, so it's too wide by about 7 cm.", true, ""],
	["Yes, √50 is about 7", false, "About, but which side of 7? 7² is 49, and the raft is 50."],
	["No, √50 is 25 m, far too wide", false, "25 is half of 50. 25 × 25 is 625."]]}

const ASK_IRRATIONAL := {"text": "Can he?", "opts": [
	["Not as a decimal or a fraction. √50 never ends and never repeats. The exact length is √50; 7.07 is only close.", true, ""],
	["Yes, with enough decimal places", false, "Work out more places and they keep coming, with no repeat. A decimal that stops is never exactly √50."],
	["Yes, it's some fraction nobody has found yet", false, "It's been known since the old Wardens' time that no fraction squares to exactly 50. The only exact way to write it is √50."]]}

const ASK_WHYROOT := {"text": "Why take the root at the end?", "opts": [
	["12² + 5² is the area of the square on the ladder. The ladder is that square's side, so take the root.", true, ""],
	["To make the number smaller", false, "Smaller isn't the reason. 169 is an area: the square drawn on the ladder. What is its side?"],
	["You don't need to; the answer is 169", false, "169 is the square on the ladder, in square metres. A ladder is a length."]]}

const ASK_BEAMS := {"text": "While the glue sets. I've three spare beams in the yard, lying as triangles. Which ones make a right angle?", "opts": [
	["6, 8, 10 and 9, 12, 15. 36 + 64 = 100, 81 + 144 = 225. For 5, 7, 9: 25 + 49 = 74, not 81.", true, ""],
	["All three", false, "Check 5, 7, 9: 25 + 49 = 74. Is that 9²?"],
	["Only 6, 8, 10", false, "Check 9, 12, 15: 81 + 144 = 225. What is 15²?"]]}

const ASK_PREDICT := {"text": "Will Pell's 3, 4, 6 make a right angle?", "opts": [
	["No. 3² + 4² = 25 and 6² = 36. The squares only add up for a right triangle.", true, ""],
	["Yes, a² + b² = c² works for any triangle", false, "Check it. 9 + 16 and 36: are they the same?"],
	["Yes, near enough", false, "Near enough leans a post. Check it: 9 + 16 against 36."],
	["Can't tell without measuring the angle", false, "You can tell from the sides. The squares add up only for a right triangle: try 9 + 16 against 36."]]}

const ASK_TRIPLE := {"text": "Is this one square?", "opts": [
	["Yes. 49 + 576 = 625 = 25².", true, ""],
	["No, 7 + 24 is 31, not 25", false, "Add the squares, not the sides: 49 + 576. What is 25²?"],
	["Yes, because 25 is the longest", false, "The longest side is c, but that's not the test. Do the squares add up?"]]}

const ASK_WHYSUB := {"text": "Why take 4² away from 10², and not take roots first?", "opts": [
	["The squares add up, not the sides. 4² + h² = 10², so h² = 100 − 16, then root.", true, ""],
	["Because 10 − 4 = 6 is the height", false, "Try it: 6² + 4² = 52, not 100. The squares add up, not the sides."],
	["It doesn't matter which order", false, "Try roots first: 10 − 4 = 6, and 6² + 4² isn't 10². Square first."]]}

const ASK_SUM := {"text": "Is Pell right?", "opts": [
	["No. One pen of 25 square paces has a side of √25 = 5. √(9 + 16) is not √9 + √16.", true, ""],
	["Yes, add the sides: 3 + 4 = 7", false, "A pen 7 by 7 is 49 square paces. Rowan only has 25."],
	["No, it's √9 × √16 = 12", false, "That's √(9 × 16). Rowan's pens are added, not multiplied."]]}

const ASK_HALF := {"text": "In the powers you learned 9^½ × 9^½ = 9^(½ + ½) = 9¹. And √9 × √9 is 9 too. So what is 9^½?", "opts": [
	["3. A power of ½ is the square root.", true, ""],
	["4.5, half of 9", false, "4.5 × 4.5 is 20.25. What times itself is 9?"],
	["81", false, "That's 9². A power of ½ goes the other way."]]}

const ASK_RUNE_PREDICT := {"text": "Before you touch it. A 21 m cable, from the post top to the deck end. Too long, too short, or right?", "opts": [
	["Too long. Going up 9 and across 12 is longer than the straight line, so the cable sagged.", true, ""],
	["Right: 9 + 12 = 21", false, "Up 9 and across 12 is walking round the corner. Is the straight line as long as that?"],
	["Too short: the slant should be longer than both", false, "Longer than each one, yes. Longer than both together?"],
	["Can't tell until it's hung.", false, "You can tell first. Is a straight line longer or shorter than going round the corner?"]]}

const ASK_RUNE_EXPLAIN := {"text": "Say what is wrong with the plate.", "opts": [
	["The root of a sum isn't the sum of the roots. √(81 + 144) = √225 = 15, but √81 + √144 = 21. The plate rooted each square on its own.", true, ""],
	["√(a + b) = √a + √b, so the plate is right.", false, "That's what the plate says. Your test made 15 and 21. Which did the bridge need?"],
	["The plate forgot to square: it should be 9² + 12² = 225 m.", false, "225 is the square on the cable. A cable is a length: its side."],
	["Roots never split up, not even over ×.", false, "√(4 × 9) = 6 = √4 × √9. They split over × and ÷, not + and −."]]}

## The value each wrong option stands for (the tests check none is the right answer).
const WRONG_VALUES := {"lesson": ["24.5", "2401", "14"], "plusminus": ["-12"], "neg_root": ["-5", "5"], "fit": ["7", "25"], "whyroot": ["169"],
	"sum": ["7", "12"], "half": ["4.5", "81"], "rune_predict": ["21"], "rune_explain": ["21", "225"], "whysub": ["6"]}


# ── Hints, why lines, praise (design §6 and the script) ──
const HINT_LESSON := "Hesper: \"Picture the patch. Its side times itself is the number of stones.\""
const HINT := {
	"floor": "Hesper: \"Picture the square floor. What number of stones along a side, times itself, makes 144?\"",
	"raft": "Hesper: \"Find the perfect squares on either side of 50. Which one is it nearer?\"",
	"ladder": "Hesper: \"Draw the tower, the ground and the ladder. Which side is across from the right angle?\"",
	"footings": "Hesper: \"Which side is the brace? It's across from the right angle, so it's c. You know c and one leg.\"",
	"pens": "Hesper: \"Write the decimal as a fraction: 0.36 = 36⁄100. Root the top and the bottom.\""}
const WHY := {
	"floor": "12 × 12 = 144, so √144 = 12. The √ sign means the positive root, and a floor's side is a length.",
	"raft": "49 < 50 < 64, so 7 < √50 < 8, and 50 is just past 49. √50 ≈ 7.07, a little over 7: too wide for posts 7 m apart.",
	"ladder": "12² + 5² = 144 + 25 = 169, and √169 = 13. The ladder is 13 m, not 17.",
	"footings": "9² + h² = 15², so h² = 225 − 81 = 144 and h = 12 m.",
	"pens": "0.36 = 36⁄100, and √(36⁄100) = 6⁄10 = 0.6. Check: 0.6 × 0.6 = 0.36."}
const HINT_NEGS := "Hesper: \"Root first, then the minus outside it. And can anything times itself be negative?\""
const WHY_NEGS := "√25 = 5, and the minus is outside, so −√25 = −5. √(−25) has no real value: nothing times itself is negative."
const WHY_LEG := "4² + h² = 10², so h² = 100 − 16 = 84 and h = √84 ≈ 9.2 m."
const HINT_FRAC := "Hesper: \"Root the top and root the bottom.\""
const WHY_FRAC := "√9 = 3 and √16 = 4, so √(9⁄16) = 3⁄4. Check: 3⁄4 × 3⁄4 = 9⁄16."
const HINT_LINE := "Hesper: \"Square each one to compare them. √10 squared is 10, and 3.5 squared is 12.25.\""
const WHY_LINE := "Squared: 10, 12.25, 15, 16, 20. So √10 < 3.5 < √15 < 4 < √20."
const SPOT_HINT := {
	"span": "Hesper: \"The beam is across from the right angle. Square the two sides, add, then one root.\"",
	"drop": "Hesper: \"The rope is the longest side. Square it, take away the other side's square, then one root.\"",
	"deck": "Hesper: \"A square's side, times itself, makes its area. What times itself makes that?\""}
## Stage 2's boxes by index (post², run², sum, root): named errors.
const TILE_TRAPS := {
	0: [[18, "That's 9 × 2. The square on the post is 9 × 9."]],
	1: [[24, "That's 12 × 2. The square on the run is 12 × 12."]],
	2: [[21, "You added the sides. Add the squares: 81 + 144."]],
	3: [[225, "That's the square on the cable. Take its root."], [21, "That's what the plate says. Take the root of the sum, 225."]]}
const WHY_LESSON := {"sr1_stones": "11 × 11 = 121, so √121 = 11.", "sr1_back": "12 rows of 12: 12 × 12 = 144."}
const PRAISE_FIRST := "Square and root, root and square. You undid it cleanly."
const PRAISE := {"lesson3": "Side times itself makes the patch. You undid it.", "floor": "Positive root, because a floor is a length. Good.",
	"raft": "Between two squares, then nearer one. That's estimating a root.", "ladder": "Longest side, across from the right angle. You added the squares.",
	"footings": "You knew which side was c, so you took a square away.", "pens": "Top and bottom both rooted. That's a fraction's root."}
## The squeeze panel's step labels (script, "Panel wording").
const SQUEEZE_STEPS := ["50 is between which two perfect squares?", "So √50 is between ? and ?", "Nearer which? Now to a tenth:"]


# ════ The Bridgecraft sigil ════
## Quest checks whose first try charges Bridgecraft (one pip each): five, one per quest (design §8, Q1).
const PIP_KEYS := ["sr1_floor", "sr2_raft", "sr3_ladder", "sr3_post", "sr4_pen"]
const PIPS := 5
## Spots: the kind on the first visit (design §8's table); later visits draw any of the three. irr: always an irrational seed.
const SPOTS := {
	"bridge_lookout": {"kind": "span", "flag": "bridge_lookout", "what": "The pond lookout", "area": "brindle"},
	"bridge_race": {"kind": "span", "flag": "bridge_race", "what": "The race crossing", "area": "brindle", "irr": true},
	"bridge_vault": {"kind": "drop", "flag": "bridge_vault", "what": "The vault bank", "area": "highstead"},
	"bridge_wall": {"kind": "span", "flag": "bridge_wall", "what": "The gorge wall", "area": "brindle"},
}
const KINDS := ["span", "drop", "deck"]
const TRIPLES := [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]
const DECK_SIDES := ["0.3", "0.4", "0.5", "0.6", "0.7", "0.8", "0.9", "1.1", "1.2", "1.3", "1.4", "1.5"]


## Every multiple of the four triples with the long side up to 40.
static func triples() -> Array:
	var out := []
	for t in TRIPLES:
		var k := 1
		while t[2] * k <= 40:
			out.append([t[0] * k, t[1] * k, t[2] * k])
			k += 1
	return out


## A Bridgecraft spot's numbers for one visit: { kind: span | drop | deck, a, b, c, area, irr, answer (a length spec) }.
## Span: legs a (up) and b (across), the beam c. Drop: rope c, out a, down b. Deck: a square of the given area, side answer.
static func spot_numbers(id: String, visit: int, seed: int) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = hash("%s:%d:%d" % [id, visit, seed])
	var sp: Dictionary = SPOTS[id]
	var kind: String = sp.kind if visit == 0 else KINDS[rng.randi_range(0, 2)]
	var irr: bool = sp.get("irr", false) or rng.randi_range(0, 2) == 0
	var out := {"kind": kind, "a": 0, "b": 0, "c": 0, "area": [0, 1], "irr": irr, "answer": ""}
	match kind:
		"span":
			if irr:
				while true:
					out.a = rng.randi_range(2, 12)
					out.b = rng.randi_range(2, 12)
					if _isqrt(out.a * out.a + out.b * out.b) ** 2 != out.a * out.a + out.b * out.b:
						break
			else:
				var ts := triples()
				var t: Array = ts[rng.randi_range(0, ts.size() - 1)]
				var flip := rng.randi_range(0, 1) == 1
				out.a = t[1] if flip else t[0]
				out.b = t[0] if flip else t[1]
			out.answer = hyp(out.a, out.b)
			out.c = 0
		"drop":
			if irr:
				while true:
					out.c = rng.randi_range(5, 15)
					out.a = rng.randi_range(2, out.c - 1)
					var n: int = out.c * out.c - out.a * out.a
					if _isqrt(n) ** 2 != n:
						break
			else:
				var ts := triples()
				var t: Array = ts[rng.randi_range(0, ts.size() - 1)]
				var flip := rng.randi_range(0, 1) == 1
				out.c = t[2]
				out.a = t[1] if flip else t[0]
			out.answer = leg(out.c, out.a)
			out.b = 0
		"deck":
			if irr:
				var n := 4
				while _isqrt(n) ** 2 == n:
					n = rng.randi_range(2, 30)
				out.area = [n, 1]
				out.answer = "√%d" % n
			else:
				var side := F(DECK_SIDES[rng.randi_range(0, DECK_SIDES.size() - 1)])
				out.area = sq(side)
				out.answer = Frac.dec_text(side)
	return out


## The panel's words for a spot (script, "Bridgecraft spots: panel text").
static func spot_prompt(nums: Dictionary) -> String:
	var t := ""
	match str(nums.kind):
		"span":
			t = "The ledge is %d m up and %d m across. How long a beam?" % [nums.a, nums.b]
		"drop":
			t = "Your rope is %d m. The foot of the drop is %d m out from below the anchor. How far down does it reach?" % [nums.c, nums.a]
		_:
			t = "A square landing of %s m² fits the gap. How long is its side?" % Frac.dec_text(nums.area)
	if irrational(str(nums.answer)):
		t += "\nGive √n, or round to a tenth."
	return t


const L_SHORT := "The beam drops into the gap. Too short."
const L_SHORT_DROP := "The rope stops short of the ledge. Too short."
const L_LONG := "The rope sags into the gap. Too long."
const L_LONG_SPAN := "The beam overhangs and tips. Too long."
const L_CORNER := "That's walking round the corner. The beam goes straight across."
const L_UNROOTED := "That's the square on the beam. Take the root."


## Too short (−1), right (0) or too long (+1) for what was typed. The sides added count as too long.
static func spot_side(nums: Dictionary, inp: Dictionary) -> int:
	if matches(inp, str(nums.answer)):
		return 0
	return -1 if value_of(inp) < spec_value(str(nums.answer)) else 1


## The line for a wrong length at a spot: the sides added, c² left unrooted, too short or too long. "" for the right one.
static func spot_judge(nums: Dictionary, inp: Dictionary) -> String:
	var ans := str(nums.answer)
	if inp.is_empty() or matches(inp, ans):
		return ""
	if str(nums.kind) == "span" and inp.kind == "num" and Frac.eq(inp.v, [int(nums.a) + int(nums.b), 1]):
		return L_CORNER
	if inp.kind == "num" and Frac.eq(inp.v, radicand(ans)):
		return L_UNROOTED
	if spot_side(nums, inp) < 0:
		return L_SHORT_DROP if str(nums.kind) == "drop" else L_SHORT
	return L_LONG_SPAN if str(nums.kind) == "span" else L_LONG


static func spot_reveal(nums: Dictionary) -> String:
	var how := "Square, take away, then one root." if str(nums.kind) == "drop" else "Square, add, then one root."
	if str(nums.kind) == "deck":
		how = "A square's side is the root of its area."
	return "Orrin's voice: \"%s. %s\"" % [length_text(str(nums.answer)), how]


## What the test player types wrong at a spot: one unit (or two tenths) short.
static func spot_bot_wrong(nums: Dictionary) -> String:
	var v := spec_value(str(nums.answer))
	if irrational(str(nums.answer)):
		return "%.1f" % (float(round(v * 10.0)) / 10.0 - 0.3)
	if str(nums.kind) == "deck":
		return "%.1f" % (v - 0.1)
	return str(int(round(v)) - 1)


# ── The charge ──
static func _sr(S: Dictionary) -> Dictionary:
	return S.get("sr", {})


static func first_pips(S: Dictionary) -> int:
	var n := 0
	for k in PIP_KEYS:
		if S.answers.has(k) and S.answers[k].tier == "first":
			n += 1
	return n


static func pips(S: Dictionary) -> int:
	return mini(PIPS, first_pips(S) + int(_sr(S).get("spot_pips", 0)) + look_pips(S))


static func pip_text(n: int) -> String:
	return "●".repeat(n) + "○".repeat(PIPS - n)


# ── The report (design §11; labels from the script) ──
const CODES := [
	["SR1", "Perfect squares and principal square roots", ["sr1_lesson", "sr1_stones", "sr1_back", "sr1_floor", "sr1_plusminus", "sr1_negs", "sr1_which"]],
	["SR2", "Non-perfect squares and irrational numbers", ["sr2_raft", "sr2_fit", "sr2_irrational", "sr2_line"]],
	["SR3", "The Pythagorean theorem", ["sr3_ladder", "sr3_whyroot", "sr3_which", "sr3_predict", "sr3_triple", "sr3_post", "sr3_leg", "sr3_whysub", "sr3_rune_fix"]],
	["SR4", "Square roots of rational numbers", ["sr4_pen", "sr4_frac", "sr4_sum", "sr4_rune_fix2"]],
]
const LABEL := {"sr1_lesson": "Why √49 is 7", "sr1_stones": "√121", "sr1_back": "12²", "sr1_floor": "√144 on the floor", "sr1_plusminus": "√144 or ±12",
	"sr1_negs": "−√25", "sr1_which": "Which are perfect squares", "sr2_raft": "√50 to a tenth", "sr2_fit": "Does √50 fit in 7?",
	"sr2_irrational": "Can √50 be written exactly?", "sr2_line": "Roots and decimals in order", "sr3_ladder": "Ladder: legs 12 and 5",
	"sr3_whyroot": "Why root at the end", "sr3_which": "Which triangles are right", "sr3_predict": "Is 3, 4, 6 a right angle?", "sr3_triple": "7, 24, 25",
	"sr3_post": "Post: brace 15, out 9", "sr3_leg": "Post: brace 10, out 4 (√84)", "sr3_whysub": "Why subtract the squares", "sr4_pen": "√0.36",
	"sr4_frac": "√(9⁄16)", "sr4_sum": "√(9 + 16) or 3 + 4",
	"rune3_predict": "Predicted the cable", "rune3_explain": "Explained the plate", "sr3_rune_fix": "The 9–12 cable", "sr4_rune_fix2": "The 8–15 cable"}
const TYPED_LABEL := {"sr1_pell": "What √ means, for Pell", "rune3_why": "Why the cable is 15 m, for Mags"}
## Quest names (T-043): the "What I decided" rows and the second looks.
const QUEST := {"lesson3": ["The square stones", "The lesson · SR1"], "floor": ["The threshing floor", "Quest · SR1"], "raft": ["Rope for the ferry", "Quest · SR2"],
	"ladder": ["The tower rescue", "Quest · SR3"], "footings": ["The bridge footings", "Quest · SR3"], "pens": ["The goat pens", "Quest · SR4"],
	"bridge": ["The gorge bridge", "The gorge bridge"]}


static func code_of(key: String) -> String:
	for c in CODES:
		if c[2].has(key):
			return c[0]
	return ""


static func label(key: String) -> String:
	var c := code_of(key)
	return ("%s · %s" % [c, LABEL[key]]) if c != "" else str(LABEL.get(key, key))


## Every key Chapter 3 records.
static func keys() -> Dictionary:
	var out := {}
	for k in LABEL:
		out[k] = true
	for k in TYPED_LABEL:
		out[k] = true
	return out


# ── Second looks (design §8.1; prompts and lines from the script) ──
# S.sr.looks = { pip key: { tries: [{ v, tier, date }], passed, lock_rings, lock_date } }, as Chapters 1 and 2.
const LOOK_GIVER := {"sr1_floor": "odile", "sr2_raft": "bram", "sr3_ladder": "gale", "sr3_post": "mags", "sr4_pen": "rowan"}
const LOOK_NAME := {"sr1_floor": "The threshing floor", "sr2_raft": "Rope for the ferry", "sr3_ladder": "The tower rescue", "sr3_post": "The bridge footings",
	"sr4_pen": "The goat pens"}
const LOOK_QUEST := {"sr1_floor": "floor", "sr2_raft": "raft", "sr3_ladder": "ladder", "sr3_post": "footings", "sr4_pen": "pens"}
const LOOK_ROOT := {"sr2_raft": true, "sr3_ladder": true, "sr3_post": true}   # the root box; the others are T.frac values
const VARIANTS := ["A", "B", "C"]
const LOOK_PROMPT := {
	"sr1_floorA": "The barn loft floor: 169 flags, square, all used. How many along a side?", "sr1_floorB": "The mill yard: 225 flags. How many along a side?",
	"sr1_floorC": "The market square: 400 flags. How many along a side?",
	"sr2_raftA": "A square raft of 20 m². Its side, to a tenth?", "sr2_raftB": "A square raft of 80 m². Its side, to a tenth?",
	"sr2_raftC": "A square raft of 30 m². Its side, to a tenth?",
	"sr3_ladderA": "A loft door 8 m up, the foot 6 m out. How long a ladder?", "sr3_ladderB": "A tower top 40 m up, the foot 9 m out. How long a ladder?",
	"sr3_ladderC": "A hatch 15 m up, the foot 8 m out. How long a ladder?",
	"sr3_postA": "A 13 m brace, the stake 5 m out. How tall is the post?", "sr3_postB": "A 25 m brace, the stake 7 m out. How tall?",
	"sr3_postC": "A 10 m brace, the stake 6 m out. How tall?",
	"sr4_penA": "A pen of 0.49 of a field-square. Its side in field-lengths?", "sr4_penB": "A pen of 25⁄36 of a field-square. Its side?",
	"sr4_penC": "A pen of 1.44 field-squares. Its side?"}
const L_FLOOR_HALF := "That's half. What number times itself makes it?"
const L_FLOOR_NEG := "A floor can't be a negative number of flags long. The √ sign means the positive root."
const L_RAFT_HALF := "That's half. The raft's side times itself must make the area."
const L_RAFT_LOW := "Between those two whole numbers, yes. Now to a tenth."
const L_RAFT_HIGH := "Too far. Which perfect square is the area nearer?"
const L_LADDER_ADD := "That's walking up and across. The ladder takes the slanted side."
const L_LADDER_C2 := "That's c². One more step."
const L_POST_SUB := "Square them first, then take away."
const L_POST_H2 := "That's the post's square. Take the root."
const L_POST_ADD := "You added. The brace is the longest side, so take the other square away."
const L_PEN_POINT := "Check it: multiply your answer by itself. What times itself makes the pen?"
const L_PEN_TOP := "Root the bottom too."
const L_PEN_BOTTOM := "Root the top too."
## The numbers behind each variant: floor and raft the area; ladder [up, out]; post [brace, out]; pen the area.
const LOOK_NUMS := {"sr1_floorA": 169, "sr1_floorB": 225, "sr1_floorC": 400, "sr2_raftA": 20, "sr2_raftB": 80, "sr2_raftC": 30,
	"sr3_ladderA": [8, 6], "sr3_ladderB": [40, 9], "sr3_ladderC": [15, 8], "sr3_postA": [13, 5], "sr3_postB": [25, 7], "sr3_postC": [10, 6],
	"sr4_penA": "0.49", "sr4_penB": "25/36", "sr4_penC": "1.44"}


## A variant's answer as a length spec ("13", "√20", "0.7", "5/6").
static func look_answer(key: String, v: String) -> String:
	var nums = LOOK_NUMS[key + v]
	match key:
		"sr1_floor":
			return _root_spec(int(nums))
		"sr2_raft":
			return "√%d" % int(nums)
		"sr3_ladder":
			return hyp(nums[0], nums[1])
		"sr3_post":
			return leg(nums[0], nums[1])
		"sr4_pen":
			var r := exact_root(F(str(nums)))
			return Frac.dec_text(r) if Frac.terminates(r) else Frac.text(r)
	return ""


## A variant's named errors: [[spec, line]], worked from its numbers (design §8.1). The first is what auto=wrong types.
static func look_traps(key: String, v: String) -> Array:
	var nums = LOOK_NUMS[key + v]
	match key:
		"sr1_floor":
			var n := int(nums)
			return [[Frac.dec_text(Frac.make(n, 2)), L_FLOOR_HALF], [str(-_isqrt(n)), L_FLOOR_NEG]]
		"sr2_raft":
			var n := int(nums)
			return [[Frac.dec_text(Frac.make(n, 2)), L_RAFT_HALF], [str(_isqrt(n)), L_RAFT_LOW], [str(_isqrt(n) + 1), L_RAFT_HIGH]]
		"sr3_ladder":
			var u: int = nums[0]
			var o: int = nums[1]
			return [[str(u + o), L_LADDER_ADD], [str(u * u + o * o), L_LADDER_C2]]
		"sr3_post":
			var c: int = nums[0]
			var o: int = nums[1]
			return [[str(c - o), L_POST_SUB], [str(c * c - o * o), L_POST_H2], ["√%d" % (c * c + o * o), L_POST_ADD]]
		"sr4_pen":
			match v:
				"A": return [["0.07", L_PEN_POINT]]
				"B": return [["5/36", L_PEN_TOP], ["25/6", L_PEN_BOTTOM]]
				"C": return [["0.12", L_PEN_POINT]]
	return []


## A variant's why line: the quest's why line with the variant's numbers (script, "Second looks and the lesson").
## The raft keeps only the squeeze (its "just past" and "too wide" parts belong to √50 and the posts).
static func look_why(key: String, v: String) -> String:
	var nums = LOOK_NUMS[key + v]
	match key:
		"sr1_floor":
			var r := _isqrt(int(nums))
			return "%d × %d = %d, so √%d = %d. The √ sign means the positive root, and a floor's side is a length." % [r, r, int(nums), int(nums), r]
		"sr2_raft":
			var n := int(nums)
			var lo := _isqrt(n)
			return "%d < %d < %d, so %d < √%d < %d. √%d ≈ %.2f." % [lo * lo, n, (lo + 1) * (lo + 1), lo, n, lo + 1, n, root_float([n, 1])]
		"sr3_ladder":
			var u: int = nums[0]
			var o: int = nums[1]
			var c := _isqrt(u * u + o * o)
			return "%d² + %d² = %d + %d = %d, and √%d = %d. The ladder is %d m, not %d." % [u, o, u * u, o * o, u * u + o * o, u * u + o * o, c, c, u + o]
		"sr3_post":
			var c: int = nums[0]
			var o: int = nums[1]
			return "%d² + h² = %d², so h² = %d − %d = %d and h = %d m." % [o, c, c * c, o * o, c * c - o * o, _isqrt(c * c - o * o)]
		"sr4_pen":
			match v:
				"A": return "0.49 = 49⁄100, and √(49⁄100) = 7⁄10 = 0.7. Check: 0.7 × 0.7 = 0.49."
				"B": return "√(25⁄36) = 5⁄6. Check: 5⁄6 × 5⁄6 = 25⁄36."
				"C": return "1.44 = 144⁄100, and √(144⁄100) = 12⁄10 = 1.2. Check: 1.2 × 1.2 = 1.44."
	return ""


static func _looks(S: Dictionary) -> Dictionary:
	return _sr(S).get("looks", {})


static func look_missed(S: Dictionary, key: String) -> bool:
	return S.answers.has(key) and str(S.answers[key].tier) != "first"


static func look_passed(S: Dictionary, key: String) -> bool:
	return str(_looks(S).get(key, {}).get("passed", "")) != ""


static func look_variant(S: Dictionary, key: String) -> String:
	return VARIANTS[(_looks(S).get(key, {}).get("tries", []) as Array).size() % 3]


## Open once the bridge is built (rune3_broken) for a missed pip; a miss locks the giver until one more Bridgecraft spot
## is solved or a later date.
static func look_open(S: Dictionary, key: String, today: String) -> bool:
	if not S.flags.get("rune3_broken", false) or not look_missed(S, key) or look_passed(S, key):
		return false
	var L: Dictionary = _looks(S).get(key, {})
	if str(L.get("lock_date", "")) == "":
		return true
	return int(_sr(S).get("rings_right", 0)) > int(L.get("lock_rings", 0)) or today > str(L.lock_date)


static func look_result(S: Dictionary, key: String, v: String, tier: String, today: String) -> void:
	if not S.sr.has("looks"):
		S.sr.looks = {}
	if not S.sr.looks.has(key):
		S.sr.looks[key] = {"tries": [], "passed": "", "lock_rings": 0, "lock_date": ""}
	var L: Dictionary = S.sr.looks[key]
	L.tries.append({"v": v, "tier": tier, "date": today})
	if tier == "first":
		L.passed = v
		L.lock_date = ""
	else:
		L.lock_rings = int(S.sr.get("rings_right", 0))
		L.lock_date = today


static func look_pips(S: Dictionary) -> int:
	var n := 0
	for k in PIP_KEYS:
		if look_missed(S, k) and look_passed(S, k):
			n += 1
	return n


static func look_text(S: Dictionary, key: String) -> String:
	var word := {"second": "right on the second try", "third": "right on the third try", "later": "not right on the first try"}
	var bits := []
	for t in _looks(S).get(key, {}).get("tries", []):
		bits.append("recharged on a second look (variant %s, try 1)" % t.v if str(t.tier) == "first" else "variant %s: %s" % [t.v, word.get(str(t.tier), str(t.tier))])
	return "; ".join(bits)
