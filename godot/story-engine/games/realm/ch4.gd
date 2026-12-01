# The Measure of the Realm, Chapter 4 ("The Rising Water", Linear relations, LR1–LR4): the numbers, questions and rules.
# No nodes. Design: math9-realm-ch4-design-v1.md; lines: math9-realm-ch4-script-v1.md (verbatim, except the feedback the design
# left bare, filled here and listed under OPEN POINTS below for the teacher to confirm). tests/test_realm.gd checks each answer
# against the design and that no named error, wrong option or second-look variant gives the right value.
#
# A rule is typed into the equation box (d = [ ]t + [ ]): the two slots are the slope (m) and the start (b). An answer is a
# pair [m, b] of exact fractions; a named error is a [[m, b], line] pair. A value (a time, a distance, a cost) is a single
# fraction checked by the engine's T.frac.
#
# OPEN POINTS (signed off by the teacher 2026-11-27: 1–6 as built; 7 wants the two-line graph, see T-047):
#   1. lr1_upper "Yes, it goes up every minute" and lr4_direct "Perrin's, because it has a fixed part" had no feedback in the
#      design; the lines here are the build's.
#   2. rune4_predict's three wrong options had no feedback in the design; the lines here are the build's.
#   3. The script's "Irrational seeds add …" line is not used: design §8 gives whole/half/quarter slopes only (no √ seeds).
#   4. The lock second look, variant B (d = 0.75t + 0): "minute-1 depth as the slope" equals the answer, so B gets only the
#      swapped error (design §8.1's own "no named error equals its answer" rule).
#   5. Spot "area" ids riverholm and threemouths now match maps.gd (the Riverholm and Three Mouths areas).
#   6. (Build choice, kept after review 2026-11-17.) The step drawing labels the rise and run in Gentle; in Real the student
#      types the rise, the run and the slope on the two chosen points (the slope is the recorded value).
#   7. lr4_same shows both rules as two lines on one graph (Pn.two_lines_show, T-047) with the tables below; the crossing is
#      marked only after the answer. The rune's Stage 2 compare panel draws the true and plate lines (R-019).
extends RefCounted

const Frac = preload("res://engine/core/frac.gd")


static func F(s: String) -> Array:
	return Frac.parse(s)


## A number as the panels show it (a terminating decimal stays a decimal; 1/3 stays a fraction).
static func _num(v: Array) -> String:
	return Frac.dec_text(v)


# ════ The equation box ════
## Read the two slots (slope, start) as exact fractions; [] when either box can't be read.
static func eq_pair(m_s: String, b_s: String) -> Array:
	var m = Frac.parse(m_s)
	var b = Frac.parse(b_s)
	if m == null or b == null:
		return []
	return [m, b]


## The equation box's verdict for two typed slots: { state: empty | right | trap | wrong, line, pair }.
## answer: [m, b] (exact). traps: [[[m_spec, b_spec], line], …]; the first named error is what auto=wrong types.
static func eq_check(m_s: String, b_s: String, answer: Array, traps: Array) -> Dictionary:
	var got := eq_pair(m_s, b_s)
	if got.is_empty():
		return {"state": "empty", "line": "", "pair": []}
	if Frac.eq(got[0], answer[0]) and Frac.eq(got[1], answer[1]):
		return {"state": "right", "line": "", "pair": got}
	for t in traps:
		var tm = Frac.parse(str(t[0][0]))
		var tb = Frac.parse(str(t[0][1]))
		if tm != null and tb != null and Frac.eq(got[0], tm) and Frac.eq(got[1], tb):
			return {"state": "trap", "line": str(t[1]), "pair": got}
	return {"state": "wrong", "line": "", "pair": got}


## The equation box's hint under the input (script, "Panel wording").
const EQ_HELP := "Each slot takes a whole number, a fraction or a decimal, with a sign."


## A rule as the panel shows it: "d = 0.5t + 1.5" (a negative start shows "− 2"). letters: [y, x] ("d", "t" / "C", "n").
static func pair_text(answer: Array, letters: Array) -> String:
	var m := _num(answer[0])
	var x := str(letters[1])
	var b: Array = answer[1]
	if Frac.lt(b, [0, 1]):
		return "%s = %s%s − %s" % [str(letters[0]), m, x, _num(Frac.neg(b))]
	return "%s = %s%s + %s" % [str(letters[0]), m, x, _num(b)]


# ════ The lesson (LR1): Taddeus's test basin, h = 4t + 10 ════
static func basin() -> Array: return F("34")                      # 4 × 6 + 10
const BASIN_TRAPS := [["84", "That's 14 six times. The 10 is there once, at the start."],
	["24", "That's only the turns' water. The basin started at 10."], ["60", "That's 6 × 10. The 10 is the start, not the step."]]
const RULE_OF_FOUR := {"start": "10", "step": "4"}


# ── The help quests ──
# 6.1 The lock-keeper's table (LR1), Nell: d = 0.5t + 1.5
static func lock_rule() -> Array: return [F("0.5"), F("1.5")]
static func lock_full() -> Array: return F("9")                   # (6.0 − 1.5) ÷ 0.5
const LOCK_EQ_TRAPS := [[["1.5", "0.5"], "That starts at 0.5 and climbs 1.5 a minute. What was the depth at minute 0?"],
	[["2.0", "1.5"], "2.0 is the depth at minute 1, not the climb. How much does it go up each minute?"],
	[["0.5", "0"], "That's an empty lock at minute 0. Nell's log says 1.5."]]
const LOCK_FULL_TRAPS := [["12", "That's 6 ÷ 0.5, from an empty lock. It started at 1.5."],
	["4.5", "That's the metres still to fill. How many minutes, at half a metre a minute?"],
	["3", "That's 1.5 ÷ 0.5. Where does the 6 come in?"]]

# 6.2 The market steps (LR2), Roan + Orrin: (0, 1.2) to (4, 1.8), slope 0.15
static func market_rate() -> Array: return F("0.15")             # 0.6 ÷ 4
static func market_again() -> Array: return F("0.15")             # 0.3 ÷ 2
static func market_when() -> Array: return F("8")                # (2.4 − 1.2) ÷ 0.15
const MARKET_RATE_TRAPS := [["0.6", "That's the rise. Over how many hours?"], ["4", "That's the run. Rise over run."],
	["20/3", "That's hours per metre: run over rise. Rise over run gives metres per hour."],
	["6.67", "That's hours per metre: run over rise. Rise over run gives metres per hour."],
	["0.45", "That's 1.8 ÷ 4, the whole depth. The river was already 1.2 m at dawn; only the climb counts."]]

## A rounded 20/3 (6.7, 6.667, 6.6667 …): within 1/20 of 20/3 gets the run-over-rise line. Exact 20/3 and 6.67 are traps already.
static func market_rate_judge(v: Array) -> String:
	var d: Array = Frac.sub(v, [20, 3])
	if Frac.lt(d, [0, 1]):
		d = Frac.neg(d)
	return str(MARKET_RATE_TRAPS[2][1]) if Frac.lt(d, [1, 20]) else ""

const MARKET_WHEN_TRAPS := [["16", "That's 2.4 ÷ 0.15, from an empty river. It was 1.2 m at dawn."],
	["4", "Four hours after hour 4. What hour is that?"], ["2", "That's 2.4 ÷ 1.2. The river climbs by adding, not by doubling."]]

# 6.3 The towpath ramps (LR2), Bram: cart ramp 3 over 12 (¼); ferry ramp −6 over 8 (−¾); switchback −6 over 15 (−⅖)
static func ramp() -> Array: return F("0.25")                    # 3 ÷ 12
static func ramp_down() -> Array: return F("-0.75")               # −6 ÷ 8
static func ramp_switch() -> Array: return F("-0.4")              # −6 ÷ 15
const RAMP_TRAPS := [["4", "That's run over rise. Rise over run."], ["9", "That's 12 − 3. Slope divides."],
	["15", "That's the two added. Rise over run."]]
const RAMP_DOWN_TRAPS := [["0.75", "It goes down. What sign does the rise have?"], ["-4/3", "Run over rise. Flip it."]]
const SWITCH_TRAPS := [["0.4", "It goes down."], ["-2.5", "Run over rise."]]

# 6.4 The draining cistern (LR3), Hollis: d = −1.5t + 6; empty at 4
static func cistern_empty() -> Array: return F("4")               # 6 ÷ 1.5
static func cistern_rule() -> Array: return [F("-0.5"), F("4")]   # −0.5 × 2 + b = 3 → b = 4
const CISTERN_EMPTY_TRAPS := [["6", "That's the depth at the start, where the line meets the depth axis. When is the depth 0?"],
	["9", "That's 6 × 1.5. How many 1.5s are there in 6?"], ["0.25", "That's 1.5 ÷ 6. Flip it."],
	["-4", "Hours from now can't be negative. How many 1.5 m falls take 6 m to 0?"]]
const CISTERN_EQ_TRAPS := [[["-0.5", "3"], "3 m is after 2 hours, not at the start. What was it 2 hours ago?"],
	[["0.5", "4"], "It's falling."], [["-0.5", "2"], "That's 3 − 1, two hours on. The start is two hours back: 3 + 1."]]

# 6.5 Two ferries (LR4), Tamsin: Perrin C = n + 5, Dace C = 2n
static func ferry_rule() -> Array: return [F("1"), F("5")]
static func ferry_week() -> Array: return F("13")                 # Perrin: 8 + 5
static func ferry_same() -> Array: return F("5")                   # n + 5 = 2n at n = 5
const FERRY_EQ_TRAPS := [[["5", "1"], "That's 5 coppers a crossing and a 1-copper token. Which one is paid once?"],
	[["6", "0"], "That's 6 every crossing. The token is paid once a week."],
	[["1", "0"], "The token's still 5, even before the first crossing."]]
const FERRY_WEEK_TRAPS := [["16", "That's Dace's. Which is cheaper past 5 crossings?"]]
const FERRY_SAME_TRAPS := [["2.5", "That's 5 ÷ 2. Look along the table: where are the two costs equal?"],
	["10", "10 is the cost there. How many crossings?"]]


# ════ The false rune (LR2 + LR3): the flood-gauge tower ════
## The true rule h = 0.4t + 0.1 (reaches the 4.1 m wall at hour 10); the plate reads the start and the slope swapped.
static func rune_hours() -> Array: return F("10")                 # (4.1 − 0.1) ÷ 0.4
const RUNE_TRUE := ["0.4", "0.1"]    # slope, start: h = 0.4t + 0.1 reaches 4.1 at hour 10
const RUNE_PLATE := ["0.1", "0.4"]   # what the plate says: h = 0.1t + 0.4 reaches 4.1 at hour 37
const RUNE_WALL := "4.1"
static func rune_fix2() -> Array: return [F("0.3"), F("0.2")]      # Ashwater: log 0→0.2, 2→0.8 → h = 0.3t + 0.2
const RUNE_SLOPE_TRAPS := [["0.1", "0.1 is where it started, hour 0. The slope is how much it climbs each hour."],
	["0.5", "0.5 is the level at hour 1, not a change. How much does it climb each hour?"]]
const RUNE_FIX_TRAPS := [["37", "That's the plate's number. Your test found 0.4 an hour."],
	["41", "That's 4.1 ÷ 0.1, the plate's rate. True: 0.4 an hour."],
	["10.25", "That's 4.1 ÷ 0.4, from an empty river. It started at 0.1."],
	["4", "That's metres still to climb. How many hours at 0.4 an hour?"],
	["0.1", "0.1 is where it started, hour 0. The slope is how much it climbs each hour."]]
const RUNE_FIX2_EQ_TRAPS := [[["0.2", "0.3"], "That's what the plate says."],
	[["0.6", "0.2"], "0.6 is the climb in 2 hours. How much an hour?"],
	[["0.4", "0.2"], "0.8 ÷ 2 counts the start too. Only the climb counts: 0.8 − 0.2."]]
const FIX_HINT := "Where does it start, and how much does it climb each hour? The plate swapped them."
const FIX_WHY := {"rune4_fix": "The slope 0.4 m an hour is how fast it climbs; 0.1 m is where it started. The watch used the start as the rate.",
	"rune4_fix2": "0.3 the rate, 0.2 the start: h = 0.3t + 0.2."}

# The named errors by key, for the engine's typed-value and equation-box helpers (game.gd _f4 / _eq4).
const TRAPS := {"lr1_basin": BASIN_TRAPS, "lr1_full": LOCK_FULL_TRAPS, "lr2_rate": MARKET_RATE_TRAPS, "lr2_when": MARKET_WHEN_TRAPS,
	"lr2_ramp": RAMP_TRAPS, "lr2_down": RAMP_DOWN_TRAPS, "lr2_switch": SWITCH_TRAPS, "lr3_empty": CISTERN_EMPTY_TRAPS,
	"lr4_week": FERRY_WEEK_TRAPS, "lr4_same": FERRY_SAME_TRAPS, "rune4_fix": RUNE_FIX_TRAPS}
const EQ_TRAPS := {"lr1_rule": LOCK_EQ_TRAPS, "lr3_findb": CISTERN_EQ_TRAPS, "lr4_rule": FERRY_EQ_TRAPS, "rune4_fix2": RUNE_FIX2_EQ_TRAPS}


# ════ The questions (T.ask): [text, right?, feedback]. ════
const ASK_LESSON := {"text": "Why do the table, the equation and the graph all show the same basin?", "opts": [
	["Each one says: start at 10, add 4 every turn.", true, ""],
	["They don't: the graph shows more, because it's a picture.", false, "The graph has the same points as the table, joined up. What does each one start at?"],
	["Because they all have the number 4 in them.", false, "They do, but they all have 10 too. What do the 4 and the 10 each say?"],
	["The table is the real one; the others are guesses.", false, "h = 4t + 10 gives every row of the table. Try t = 3."]]}

const ASK_DEPENDS := {"text": "Which depends on which?", "opts": [
	["The depth depends on the turns. Turns are the independent variable, t; depth is the dependent variable, h.", true, ""],
	["The turns depend on the depth.", false, "The depth changes because you turn the wheel. It is the depth that depends on the turns."],
	["Neither, they're just numbers.", false, "One changes because the other changes. Which is chosen, and which follows?"]]}

const ASK_LINEAR := {"text": "Is Nell's log a linear relation?", "opts": [
	["Yes. It goes up 0.5 m every minute, the same each time.", true, ""],
	["Yes, because the numbers go up.", false, "1, 2, 4, 8 go up too. What makes it a line is going up by the same amount."],
	["No, because it doesn't start at 0.", false, "A line can start anywhere. Look at the steps between rows."]]}

const ASK_UPPER := {"text": "Same kind of rule?", "opts": [
	["No. The steps are 1, 2, 4: they double. That's a power of 2, like Hesper's seed, not a line.", true, ""],
	["Yes, it goes up every minute.", false, "It does, but by 1 then 2 then 4. A line goes up by the same amount each minute."],
	["Yes, the rule is d = 2t.", false, "Try t = 3: 2 × 3 = 6, but the log says 8."]]}

const ASK_UNITS := {"text": "What does 0.15 mean here?", "opts": [
	["The river climbs 0.15 m every hour.", true, ""],
	["The river is 0.15 m deep.", false, "0.15 is a change, not a depth. What goes up 0.15 each hour?"],
	["It takes 0.15 hours to climb a metre.", false, "It climbs a metre in over six hours, not 0.15. Metres per hour, or hours per metre?"]]}

const ASK_AGAIN := {"text": "Is Roan right, that hours 4 and 6 give a different rate?", "opts": [
	["No. On a straight line, any two points give the same slope.", true, ""],
	["Yes, it's speeding up.", false, "0.3 m in 2 hours is still 0.15 an hour. The river is not speeding up."],
	["Yes, different points always give different slopes.", false, "Try it: 0.3 ÷ 2 is the same as 0.6 ÷ 4. A straight line has one slope."]]}

const ASK_STEEPER := {"text": "Is he right, that a minus makes it gentler?", "opts": [
	["No. How steep a line is depends on the size of the slope: ¾ is steeper than ¼. The minus only says it goes down.", true, ""],
	["Yes, −¾ is the smaller number.", false, "Smaller, yes. Gentler? Draw both: 6 down in 8 across, and 3 up in 12 across."],
	["They're the same steepness.", false, "Draw them. 6 down in 8 across is steeper than 3 up in 12 across."]]}

const ASK_TYPES := {"text": "And the stair and the towpath?", "opts": [
	["The towpath is flat: slope 0. The stair is straight up: there's no run, so its slope is undefined.", true, ""],
	["Stair 0, towpath undefined.", false, "The stair goes straight up: no run. The towpath is flat: no rise."],
	["Both 0, nobody drives on them.", false, "0 slope is flat. The stair is anything but flat."],
	["Stair 1, it goes up 1 for 1.", false, "The stair has no run at all. The towpath is the one with slope 0."]]}

const ASK_READ := {"text": "What do the −1.5 and the 6 mean?", "opts": [
	["It starts 6 m deep and falls 1.5 m every hour.", true, ""],
	["It falls 6 m an hour for 1.5 hours.", false, "In d = −1.5t + 6, the 6 is where it starts and the −1.5 is the change each hour."],
	["It's empty after 6 hours.", false, "6 m is the depth at hour 0, not the hours. When is the depth 0?"],
	["It starts at 1.5 m and falls 6.", false, "The start is 6 m; 1.5 is how fast it falls each hour."]]}

const ASK_INTERCEPTS := {"text": "My ledger's wrong, isn't it. Both intercepts, correctly.", "opts": [
	["No. 4 hours is where the line crosses the time axis, the x-intercept, when the depth is 0. The y-intercept is 6 m, the depth at hour 0.", true, ""],
	["Yes, the intercept is where it hits zero.", false, "There are two. 4 hours is where it crosses the time axis; the y-intercept is where it starts, 6 m."],
	["No, the y-intercept is −1.5.", false, "−1.5 is the slope. The y-intercept is where the line meets the depth axis at t = 0."]]}

const ASK_DIRECT := {"text": "Which ferry's cost is a direct variation?", "opts": [
	["Dace's: C = 2n. No crossings cost nothing, and the cost is always 2 × the crossings. Its line goes through (0, 0).", true, ""],
	["Both: the cost goes up with the crossings.", false, "Both go up. But what does Perrin's cost for 0 crossings?"],
	["Perrin's, because it has a fixed part.", false, "A fixed part means the line does not go through (0, 0). Direct variation has no fixed part."]]}

const ASK_THREE := {"text": "My brother crosses 3 times a week. Which ferry for him?", "opts": [
	["Dace's: 6 coppers against Perrin's 8. Under 5 crossings, the token doesn't pay.", true, ""],
	["Perrin's, it's always cheaper.", false, "Try 3: Dace's 6, Perrin's 3 + 5 = 8. The token has to pay for itself first."],
	["Either, they're the same.", false, "At 5 they are the same. Three is not five."]]}

const ASK_PREDICT := {"text": "Before you touch it. The plate says the river rises 0.1 m an hour. Is that right, too slow or too fast?", "opts": [
	["Too slow. The log goes up 0.4 m every hour. 0.1 is where it started.", true, ""],
	["Right: 0.1 is the first number in the log, so it's the rate.", false, "0.1 is where the river started, hour 0. The rate is how much it climbs each hour."],
	["Too fast: it only rose 0.1 by hour 0.", false, "Hour 0 is the start, not a change. How much does it climb from hour 0 to hour 1?"],
	["It rises 0.5 an hour, the hour-1 reading.", false, "0.5 is a level at hour 1, not a change. From 0.1 to 0.5 is a climb of 0.4."]]}

const ASK_EXPLAIN := {"text": "Say what is wrong with the plate.", "opts": [
	["The plate swapped them. The slope, 0.4 m an hour, is how fast it climbs: rise over run. The y-intercept, 0.1 m, is where it started. The watch used the start as the rate.", true, ""],
	["The plate is right: the slope is where the line starts.", false, "Your test found 0.4 for rise over run, and 0.1 where the line meets the axis. Which did the plate call the rise?"],
	["The slope is 0.5, the reading at hour 1.", false, "0.5 is a level, not a change. How much did it change from hour 0 to hour 1?"],
	["It doesn't matter which is which; it's the same two numbers.", false, "Look at the two lines on the panel. One reaches the wall at hour 10, the other at hour 37."]]}


# ── Hints, why lines, praise (design §5–7 and the script) ──
const HINT_LESSON := "Taddeus: \"The basin starts at 10 cm, and each turn of the valve-wheel adds 4 cm.\""
const HINT := {
	"locks": "Taddeus: \"Look at minute 0 first. Then look at how much the depth changes from one minute to the next.\"",
	"market": "Taddeus: \"Two readings. How much did the river climb between them, and in how many hours?\"",
	"ramps": "Taddeus: \"Rise over run. Up is plus, down is minus. Then ask: how big is it, ignoring the sign?\"",
	"cistern": "Taddeus: \"In y = mx + b, b is where the line starts (x = 0). The line hits zero somewhere else: set the depth to 0.\"",
	"ferries": "Taddeus: \"What does each ferry cost for 0 crossings? Then what does each crossing add?\"",
}
const WHY := {
	"locks": "It starts at 1.5 m and climbs 0.5 m a minute, so d = 0.5t + 1.5. Check minute 4: 0.5 × 4 + 1.5 = 3.5.",
	"market": "From hour 0 to hour 4 it climbed 1.8 − 1.2 = 0.6 m. 0.6 ÷ 4 = 0.15 m an hour.",
	"ramps": "The cart ramp rises 3 m over 12 m: 3 ÷ 12 = ¼. Gentler than ½, so the horse can take it.",
	"cistern": "It falls 1.5 m an hour from 6 m: 6 ÷ 1.5 = 4 hours to empty. That's the x-intercept, (4, 0). The y-intercept is (0, 6).",
	"ferries": "Perrin's is 5 to start and 1 a crossing: C = n + 5. Dace's is 2 a crossing and nothing to start: C = 2n.",
}
## lr4_same has its own line (teacher 2026-11-28): the quest line gives the two rules, not why they meet at 5.
const WHY_FERRY_SAME := "At 5 crossings, Dace costs 2 × 5 = 10 and Perrin costs 5 + 5 = 10."
## The first praise, then each quest's own line (script, "Taddeus's praise by quest").
const PRAISE_FIRST := "Neat, and the units on. That is how it's done."
const PRAISE := {"lesson4": "Words, table, equation, graph — you moved between them.",
	"locks": "You read the start and the step from the table. Good.", "market": "Rise over run, in metres an hour. Good.",
	"ramps": "The sign says direction, the size says steepness. Good.", "cistern": "You found both intercepts. Good.",
	"ferries": "A fixed part or none. That is direct and partial. Good."}


# ════ The Pathsight sigil ════
## Quest checks whose first try charges Pathsight (one pip each): five, one per quest (design §8, Q1).
const PIP_KEYS := ["lr1_rule", "lr2_rate", "lr2_ramp", "lr3_empty", "lr4_rule"]
const PIPS := 5
## Spots: the kind on the first visit (design §8's table); later visits draw any of the three kinds.
## Secrets needing all five pips carry "pips": true. area ids are proposed until maps.gd builds the region.
const SPOTS := {
	"path_barge": {"kind": "ahead", "flag": "path_barge", "what": "The drifting barge", "area": "riverholm"},
	"path_locks": {"kind": "when", "flag": "path_locks", "what": "The drowned lock steps", "area": "threemouths"},
	"path_mist": {"kind": "rule", "flag": "path_mist", "what": "The mist path", "area": "threemouths"},
	"path_gate": {"kind": "rule", "flag": "path_gate", "what": "The floodgate steps", "area": "threemouths", "pips": true},
}
const KINDS := ["ahead", "when", "rule"]
const SLOPES_M := ["1/4", "1/2", "3/4", "1", "3/2", "2", "3"]


## A Pathsight spot's numbers for one visit: { kind, answer }. Ahead: s off, r each count, n counts → s + r·n. When: s under,
## r a minute → s ÷ r minutes. Rule: two marks on y = mx + b → the [m, b] pair. About one Rule seed in three has a negative slope.
static func spot_numbers(id: String, visit: int, seed: int) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = hash("%s:%d:%d" % [id, visit, seed])
	var sp: Dictionary = SPOTS[id]
	var kind: String = sp.kind if visit == 0 else KINDS[rng.randi_range(0, 2)]
	var out := {"kind": kind, "answer": null}
	match kind:
		"ahead":
			var r := rng.randi_range(1, 3)
			var n := rng.randi_range(3, 8)
			var s := rng.randi_range(1, 8)   # off the quay by at least 1 m, so the spot never reads "0 m off"
			out.s = Frac.make(s, 1)
			out.r = Frac.make(r, 1)
			out.n = n
			out.answer = Frac.make(s + r * n, 1)
		"when":
			var r: Array = [F("1/2"), F("1"), F("2")][rng.randi_range(0, 2)]
			var mins: int = rng.randi_range(3, 8)
			out.s = Frac.mul(r, [mins, 1])
			out.r = r
			out.answer = Frac.make(mins, 1)
		"rule":
			var m: Array = F(SLOPES_M[rng.randi_range(0, SLOPES_M.size() - 1)])
			if rng.randi_range(0, 2) == 0:
				m = Frac.neg(m)
			var b: Array = Frac.make(rng.randi_range(-2, 6), 1)
			var x1: int = [0, 4, 8][rng.randi_range(0, 2)]
			var x2: int = x1 + 4
			out.m = m
			out.b = b
			out.x1 = x1
			out.x2 = x2
			out.y1 = Frac.add(Frac.mul(m, [x1, 1]), b)
			out.y2 = Frac.add(Frac.mul(m, [x2, 1]), b)
			out.answer = [m, b]
	return out


## The panel's words for a spot (script, "Pathsight spots: panel text").
static func spot_prompt(nums: Dictionary) -> String:
	match str(nums.kind):
		"ahead":
			return "The barge is %s m off the quay and drifts %s m further out each count. Where is it at count %d?" % [_num(nums.s), _num(nums.r), int(nums.n)]
		"when":
			return "The lock steps are under %s m of water. It falls %s m a minute. At what minute do the steps clear?" % [_num(nums.s), _num(nums.r)]
		_:
			return "Two glowing marks: (%d, %s) and (%d, %s). Give the line, so the rest of the path lights up." % [int(nums.x1), _num(nums.y1), int(nums.x2), _num(nums.y2)]


const L_WRONG := {"ahead": "The barge drifts past the mark.", "when": "Still under water.", "rule": "The light runs off into the water."}


static func spot_wrong(nums: Dictionary) -> String:
	return str(L_WRONG.get(str(nums.kind), ""))


static func spot_reveal(nums: Dictionary) -> String:
	if str(nums.kind) == "rule":
		return pair_text(nums.answer, ["y", "x"])
	return _num(nums.answer)


# ── The charge (design §8; as Chapter 3) ──
static func _lr(S: Dictionary) -> Dictionary:
	return S.get("lr", {})


static func first_pips(S: Dictionary) -> int:
	var n := 0
	for k in PIP_KEYS:
		if S.answers.has(k) and S.answers[k].tier == "first":
			n += 1
	return n


static func pips(S: Dictionary) -> int:
	return mini(PIPS, first_pips(S) + int(_lr(S).get("spot_pips", 0)) + look_pips(S))


static func pip_text(n: int) -> String:
	return "●".repeat(n) + "○".repeat(PIPS - n)


# ── The report (design §11; labels from the script) ──
const CODES := [
	["LR1", "Patterns and the four representations", ["lr1_lesson", "lr1_basin", "lr1_depends", "lr1_linear", "lr1_rule", "lr1_full", "lr1_upper"]],
	["LR2", "Slope as a rate of change", ["lr2_rate", "lr2_units", "lr2_again", "lr2_when", "lr2_ramp", "lr2_down", "lr2_steeper", "lr2_types", "lr2_switch"]],
	["LR3", "The equation y = mx + b", ["lr3_read", "lr3_empty", "lr3_intercepts", "lr3_findb", "rune4_fix"]],
	["LR4", "Direct and partial variation", ["lr4_rule", "lr4_direct", "lr4_same", "lr4_week", "lr4_three"]],
	["LR2 + LR3", "Rates and the equation (the false rune)", ["rune4_predict", "rune4_explain", "rune4_fix2"]],
]
const LABEL := {"lr1_lesson": "Why the four forms match", "lr1_basin": "Depth after 6 turns", "lr1_depends": "Which depends on which",
	"lr1_linear": "Is Nell's log linear?", "lr1_rule": "The lock's rule", "lr1_full": "Minute the lock is full", "lr1_upper": "The upper lock's rule",
	"lr2_rate": "The river's rate", "lr2_units": "What 0.15 means", "lr2_again": "Rate from hours 4 and 6", "lr2_when": "Hour the market floods",
	"lr2_ramp": "The cart ramp's slope", "lr2_down": "The ferry ramp's slope", "lr2_steeper": "Steeper, with a minus?", "lr2_types": "Stair and towpath",
	"lr2_switch": "The switchback", "lr3_read": "What −1.5 and 6 mean", "lr3_empty": "When the cistern is empty", "lr3_intercepts": "Hollis's intercepts",
	"lr3_findb": "The small cistern's rule", "lr4_rule": "Perrin's rule", "lr4_direct": "Which ferry is direct?", "lr4_same": "Crossings that cost the same",
	"lr4_week": "Cheaper ferry for 8 crossings", "lr4_three": "Ferry for 3 crossings",
	"rune4_predict": "Predicted the rate", "rune4_explain": "Explained the plate", "rune4_fix": "The Greyrush hours", "rune4_fix2": "The Ashwater rule"}
const TYPED_LABEL := {"lr1_roan": "What the 4 and 10 mean, for Roan", "rune4_why": "What the 0.4 and 0.1 mean, for the watch"}
## Quest names (T-043): the "What I decided" rows and the second looks.
const QUEST := {"lesson4": ["Taddeus's basin", "The lesson · LR1"], "locks": ["The lock-keeper's table", "Quest · LR1"],
	"market": ["The market steps", "Quest · LR2"], "ramps": ["The towpath ramps", "Quest · LR2"],
	"cistern": ["The draining cistern", "Quest · LR3"], "ferries": ["Two ferries", "Quest · LR4"],
	"gauge": ["The flood-gauge tower", "The flood-gauge tower"]}


static func code_of(key: String) -> String:
	for c in CODES:
		if c[2].has(key):
			return c[0]
	return ""


static func label(key: String) -> String:
	var c := code_of(key)
	return ("%s · %s" % [c, LABEL[key]]) if c != "" else str(LABEL.get(key, key))


## Every key Chapter 4 records.
static func keys() -> Dictionary:
	var out := {}
	for k in LABEL:
		out[k] = true
	for k in TYPED_LABEL:
		out[k] = true
	return out


# ── Second looks (design §8.1; prompts and lines from the script) ──
# S.lr.looks = { pip key: { tries: [], passed, lock_rings, lock_date } }, as Chapters 1 to 3.
## What you read when you look at a Chapter 4 thing (no numbers a quest asks for).
const LOOK_AT := {
	"test_basin": "Taddeus's test basin: glass sides, a bronze valve-wheel and a marked gauge.",
	"gauge_staff": "The gauge staff. It is marked in centimetres, from the bottom up.",
	"great_scales": "The Great Scales. Two bronze pans, wide as carts, hang still.",
	"cistern_pump": "The pump. It lifts the clean water up to the high tanks.",
	"depth_staff": "The depth staff. It shows how deep the water is, in metres.",
	"nell_log": "Nell's log: the lock's water level, written down minute by minute.",
	"riverholm_gate": "The Riverholm gate, where the North Road comes in.",
	"north_road": "The sign says: North Road, to Highstead.",
	"ferry_sign": "The ferry sign. Two boats, two ways to pay.",
}
const LOOK_GIVER := {"lr1_rule": "nell", "lr2_rate": "roan", "lr2_ramp": "bram", "lr3_empty": "hollis", "lr4_rule": "tamsin"}
const LOOK_NAME := {"lr1_rule": "The lock-keeper's table", "lr2_rate": "The market steps", "lr2_ramp": "The towpath ramps",
	"lr3_empty": "The draining cistern", "lr4_rule": "Two ferries"}
const LOOK_QUEST := {"lr1_rule": "locks", "lr2_rate": "market", "lr2_ramp": "ramps", "lr3_empty": "cistern", "lr4_rule": "ferries"}
const LOOK_EQ := {"lr1_rule": true, "lr4_rule": true}   # the equation box; the others are T.frac values
const VARIANTS := ["A", "B", "C"]
const LOOK_PROMPT := {
	"lr1_ruleA": "The evening log: 0 → 2, 1 → 2.5, 2 → 3, 3 → 3.5. Give the rule.", "lr1_ruleB": "The weed hatch: 0 → 0, 1 → 0.75, 2 → 1.5, 3 → 2.25. Give the rule.",
	"lr1_ruleC": "A draining lock: 0 → 4, 1 → 3.5, 2 → 3, 3 → 2.5. Give the rule.",
	"lr2_rateA": "Dawn 0.8 m, hour 5 1.8 m. The rate?", "lr2_rateB": "Hour 2 1.0 m, hour 6 2.0 m. The rate?", "lr2_rateC": "Dawn 3.0 m, hour 4 2.2 m. The rate?",
	"lr2_rampA": "A ramp rises 2 m over 10 m. The slope?", "lr2_rampB": "A ramp rises 4 m over 6 m. The slope?", "lr2_rampC": "A ramp drops 5 m over 20 m. The slope?",
	"lr3_emptyA": "d = −2t + 9. When is it empty?", "lr3_emptyB": "d = −0.5t + 3. When is it empty?", "lr3_emptyC": "d = −0.25t + 2. When is it empty?",
	"lr4_ruleA": "A new ferry: a week token, 4; then 3 a crossing. The rule?", "lr4_ruleB": "A week token, 6; then ½ a crossing. The rule?", "lr4_ruleC": "No token, 4 a crossing. The rule?",
}
## The numbers behind each variant (exact strings): lock/ferry the [m, b]; market [y0, y1, run]; ramp [rise, run]; cistern [m, b].
const LOOK_NUMS := {"lr1_ruleA": ["0.5", "2"], "lr1_ruleB": ["0.75", "0"], "lr1_ruleC": ["-0.5", "4"],
	"lr2_rateA": ["0.8", "1.8", "5"], "lr2_rateB": ["1.0", "2.0", "4"], "lr2_rateC": ["3.0", "2.2", "4"],
	"lr2_rampA": ["2", "10"], "lr2_rampB": ["4", "6"], "lr2_rampC": ["-5", "20"],
	"lr3_emptyA": ["-2", "9"], "lr3_emptyB": ["-0.5", "3"], "lr3_emptyC": ["-0.25", "2"],
	"lr4_ruleA": ["3", "4"], "lr4_ruleB": ["0.5", "6"], "lr4_ruleC": ["4", "0"]}

# Second-look named-error lines (design §8.1's errors, worded for the variant's numbers).
const L_LOCK_SWAP := "You've swapped the start and the step. What was it at minute 0?"
const L_LOCK_M1 := "That's the depth at minute 1, not the climb. The climb is the change each minute."
const L_RATE_RISE := "That's the rise. Over how many hours?"
const L_RATE_RUN := "Run over rise gives hours per metre. Rise over run gives metres per hour."
const L_RATE_SIGN := "It's falling. The change is negative."
const L_RAMP_RUN := "Run over rise. Flip it."
const L_RAMP_SIGN := "It goes down. The sign says so."
const L_CIS_B := "That's the start, the y-intercept. When is the depth 0?"
const L_CIS_MB := "That's the start times the fall. How many falls of that size empty it?"
const L_CIS_MB2 := "Fall over depth. Flip it: it's the depth over the fall."
const L_FERRY_SWAP := "That's the token and the crossing fee swapped."
const L_FERRY_TOKEN := "The token is paid once, not added to every crossing."


## A variant's answer: a [m, b] pair for the equation box, or a single fraction for a value.
static func look_answer(key: String, v: String) -> Variant:
	var nums = LOOK_NUMS[key + v]
	match key:
		"lr1_rule", "lr4_rule":
			return [F(str(nums[0])), F(str(nums[1]))]
		"lr2_rate":
			return Frac.div(Frac.sub(F(str(nums[1])), F(str(nums[0]))), F(str(nums[2])))
		"lr2_ramp":
			return Frac.div(F(str(nums[0])), F(str(nums[1])))
		"lr3_empty":
			return Frac.div(F(str(nums[1])), Frac.neg(F(str(nums[0]))))
	return []


## A variant's named errors (design §8.1). For the equation box the spec is a [m, b] pair; otherwise a single value.
## The first is what auto=wrong types.
static func look_traps(key: String, v: String) -> Array:
	var nums = LOOK_NUMS[key + v]
	match key:
		"lr1_rule":
			var m: Array = F(str(nums[0]))
			var b: Array = F(str(nums[1]))
			var out := [[[Frac.text(b), Frac.text(m)], L_LOCK_SWAP]]
			if v != "B":   # in B the minute-1 depth 0.75 equals the slope; only the swap applies
				out.append([[Frac.text(Frac.add(b, m)), Frac.text(b)], L_LOCK_M1])
			return out
		"lr2_rate":
			var rise: Array = Frac.sub(F(str(nums[1])), F(str(nums[0])))
			var run: Array = F(str(nums[2]))
			var slope: Array = Frac.div(rise, run)
			var out := [[Frac.text(rise), L_RATE_RISE], [Frac.text(Frac.div(run, rise)), L_RATE_RUN]]
			if Frac.lt(slope, [0, 1]):
				out.append([Frac.text(Frac.neg(slope)), L_RATE_SIGN])
			return out
		"lr2_ramp":
			var rise: Array = F(str(nums[0]))
			var run: Array = F(str(nums[1]))
			var slope: Array = Frac.div(rise, run)
			var out := [[Frac.text(Frac.div(run, rise)), L_RAMP_RUN]]
			if Frac.lt(slope, [0, 1]):
				out.append([Frac.text(Frac.neg(slope)), L_RAMP_SIGN])
			return out
		"lr3_empty":
			var m: Array = F(str(nums[0]))
			var b: Array = F(str(nums[1]))
			return [[Frac.text(b), L_CIS_B], [Frac.text(Frac.mul(b, Frac.neg(m))), L_CIS_MB],
				[Frac.text(Frac.div(Frac.neg(m), b)), L_CIS_MB2]]
		"lr4_rule":
			var m: Array = F(str(nums[0]))
			var b: Array = F(str(nums[1]))
			var out := [[[Frac.text(b), Frac.text(m)], L_FERRY_SWAP]]
			if v != "C":   # C has no token
				out.append([[Frac.text(Frac.add(m, b)), "0"], L_FERRY_TOKEN])
			return out
	return []


## A variant's why line: the quest's why line with the variant's numbers (script, "Second looks and the lesson").
static func look_why(key: String, v: String) -> String:
	var nums = LOOK_NUMS[key + v]
	match key:
		"lr1_rule":
			var m := _num(F(str(nums[0])))
			var b := _num(F(str(nums[1])))
			var m1 := _num(Frac.add(F(str(nums[1])), F(str(nums[0]))))
			return "It starts at %s m and climbs %s m a minute, so d = %st + %s. Check minute 1: %s." % [b, m, m, b, m1]
		"lr2_rate":
			var y0 := _num(F(str(nums[0])))
			var y1 := _num(F(str(nums[1])))
			var run := str(nums[2])
			var rise_v: Array = Frac.sub(F(str(nums[1])), F(str(nums[0])))
			var move := "climb" if not Frac.lt(rise_v, [0, 1]) else "fall"
			var mag := _num(rise_v) if not Frac.lt(rise_v, [0, 1]) else _num(Frac.neg(rise_v))
			var slope := _num(Frac.div(rise_v, F(str(nums[2]))))
			var div := mag if not Frac.lt(rise_v, [0, 1]) else _num(rise_v)
			return "From %s m to %s m is a %s of %s m in %s hours. %s ÷ %s = %s m an hour." % [y0, y1, move, mag, run, div, run, slope]
		"lr2_ramp":
			var rise_v: Array = F(str(nums[0]))
			var run := str(nums[1])
			var move := "rises" if not Frac.lt(rise_v, [0, 1]) else "drops"
			var mag := _num(rise_v) if not Frac.lt(rise_v, [0, 1]) else _num(Frac.neg(rise_v))
			var slope := _num(Frac.div(rise_v, F(str(nums[1]))))
			var div := mag if not Frac.lt(rise_v, [0, 1]) else _num(rise_v)
			return "It %s %s m over %s m: %s ÷ %s = %s." % [move, mag, run, div, run, slope]
		"lr3_empty":
			var fall := _num(Frac.neg(F(str(nums[0]))))
			var b := _num(F(str(nums[1])))
			var t := _num(Frac.div(F(str(nums[1])), Frac.neg(F(str(nums[0])))))
			return "It falls %s m an hour from %s m: %s ÷ %s = %s hours to empty." % [fall, b, b, fall, t]
		"lr4_rule":
			var m := _num(F(str(nums[0])))
			var b := _num(F(str(nums[1])))
			return "A week token of %s, then %s a crossing: C = %sn + %s." % [b, m, m, b] if b != "0" else "No token, %s a crossing: C = %sn + 0." % [m, m]
	return ""


static func _looks(S: Dictionary) -> Dictionary:
	return _lr(S).get("looks", {})


static func look_missed(S: Dictionary, key: String) -> bool:
	return S.answers.has(key) and str(S.answers[key].tier) != "first"


static func look_passed(S: Dictionary, key: String) -> bool:
	return str(_looks(S).get(key, {}).get("passed", "")) != ""


static func look_variant(S: Dictionary, key: String) -> String:
	return VARIANTS[(_looks(S).get(key, {}).get("tries", []) as Array).size() % 3]


## Open once the false rune is broken (rune4_broken) for a missed pip; a miss locks the giver until one more Pathsight
## spot is solved or a later date.
static func look_open(S: Dictionary, key: String, today: String) -> bool:
	if not S.flags.get("rune4_broken", false) or not look_missed(S, key) or look_passed(S, key):
		return false
	var L: Dictionary = _looks(S).get(key, {})
	if str(L.get("lock_date", "")) == "":
		return true
	return int(_lr(S).get("spots_done", 0)) > int(L.get("lock_rings", 0)) or today > str(L.lock_date)


static func look_result(S: Dictionary, key: String, v: String, tier: String, today: String) -> void:
	if not S.lr.has("looks"):
		S.lr.looks = {}
	if not S.lr.looks.has(key):
		S.lr.looks[key] = {"tries": [], "passed": "", "lock_rings": 0, "lock_date": ""}
	var L: Dictionary = S.lr.looks[key]
	L.tries.append({"v": v, "tier": tier, "date": today})
	if tier == "first":
		L.passed = v
		L.lock_date = ""
	else:
		L.lock_rings = int(S.lr.get("spots_done", 0))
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
		if str(t.tier) == "first":
			bits.append("recharged on a second look (variant %s, try 1)" % t.v)
		else:
			bits.append("variant %s: %s" % [t.v, word.get(str(t.tier), str(t.tier))])
	return "; ".join(bits)
