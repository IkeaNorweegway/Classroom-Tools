# Realm Chapter 1, without a window: the typed-fraction checker, every quest answer against the design, the question tables
# (one right option each; no wrong option gives the right value), the Balance spots on many seeds, the charge rule (5 for the cellar),
# the cross-cancel feed, every second-look variant and its named errors, the second-look lock, and old saves.
# Chapter 2 (_chapter2): every answer against its design (worked with exact fractions), the questions, every named error and
# power-card trap, the pattern boards, every second-look variant, the Growth spots on many seeds, the six-pip charge, the lock,
# the report labels and filter, the chapter picker, and a Chapter 2 save.
# _log_names: "What I decided" rows carry the scene's name (a Chapter 2 auto=right play, run as a second program); old saves read "Part N".
#   godot --headless --path godot/story-engine -s res://tests/test_realm.gd
extends SceneTree

const Frac = preload("res://engine/core/frac.gd")
const Ch1 = preload("res://games/realm/ch1.gd")
const Ch2 = preload("res://games/realm/ch2.gd")
const Ch3 = preload("res://games/realm/ch3.gd")
const Ch4 = preload("res://games/realm/ch4.gd")
const MapData = preload("res://engine/world/map_data.gd")

var fails := []
var checks := 0


func ok(cond: bool, what: String) -> void:
	checks += 1
	if not cond:
		fails.append(what)


func _initialize() -> void:
	# 1. Every quest answer is what the design says.
	var want := {"well": [Ch1.well(), "25/4"], "ledger": [Ch1.ledger_net(), "-5/12"], "snap": [Ch1.snap(), "-3"], "back": [Ch1.snap_back(), "2"],
		"harvest": [Ch1.harvest(), "6"], "harvest2": [Ch1.harvest2(), "4"], "recipe": [Ch1.recipe(), "-1/2"], "melt": [Ch1.recipe_melt(), "11/4"],
		"rune": [Ch1.rune_fix(), "5/6"], "rune2": [Ch1.rune_fix2(), "11/12"], "false": [Ch1.rune_false(), "2/5"]}
	for k in want:
		ok(Frac.eq(want[k][0], Frac.parse(want[k][1])), "answer %s is %s, design says %s" % [k, Frac.text(want[k][0]), want[k][1]])
	ok(Ch1.sorted(Ch1.lesson_items()) == Ch1.lesson_order(), "lesson order")
	ok(Ch1.sorted(Ch1.ledger_items()) == Ch1.ledger_order(), "ledger order")
	ok(Frac.lt(Ch1.rune_false(), Frac.parse("1/2")) and Frac.lt(Frac.parse("1/2"), Ch1.rune_fix()), "2/5 < 1/2 < 5/6")

	# 2. The typed-answer checker: every accepted form, and the wrong ones.
	var right := [
		["6.25", "25/4"], ["25/4", "25/4"], ["6 1/4", "25/4"], ["6.25 °C", "25/4"], ["+6.25", "25/4"], ["6.250", "25/4"], ["6,25", "25/4"],
		["-5/12", "-5/12"], ["−5/12", "-5/12"], ["−5⁄12", "-5/12"], ["5/-12", "-5/12"], ["-(5/12)", "-5/12"], ["(-5)/12", "-5/12"], [" - 5 / 12 ", "-5/12"],
		["-3", "-3"], ["−3 °C", "-3"], ["-3.0", "-3"], ["-6/2", "-3"], ["2", "2"], ["+2", "2"], ["4/2", "2"],
		["6", "6"], ["6 families", "6"], ["48/8", "6"], ["4", "4"], ["-1/2", "-1/2"], ["-0.5", "-1/2"], ["−.5", "-1/2"], ["1/-2", "-1/2"], ["-2/4", "-1/2"],
		["5/6", "5/6"], ["10/12", "5/6"], ["11/12", "11/12"], ["-4.75", "-19/4"], ["-4 3/4", "-19/4"], ["-19/4", "-19/4"], ["3/(-4)", "-3/4"],
	]
	for r in right:
		var c := Frac.check(r[0], r[1])
		ok(c.ok, "\"%s\" should be right for %s" % r)
	for r in [["-10/24", "-5/12"], ["50/8", "25/4"], ["6 2/8", "25/4"], ["-2/4", "-1/2"], ["10/12", "5/6"]]:
		ok(not Frac.check(r[0], r[1]).simplest, "\"%s\" is right but not in simplest form" % r[0])
	for r in [["-5/12", "-5/12"], ["6.25", "25/4"], ["-3", "-3"]]:
		ok(Frac.check(r[0], r[1]).simplest, "\"%s\" counts as simplest" % r[0])
	var wrong := [["31.25", "25/4"], ["-6.25", "25/4"], ["5/12", "-5/12"], ["-14/12", "-5/12"], ["3", "-3"], ["-8/3", "-3"], ["-2", "2"],
		["3/32", "6"], ["1/9", "4"], ["11/4", "-1/2"], ["2/5", "5/6"], ["2/6", "5/6"], ["3/7", "11/12"], ["3/12", "11/12"], ["6 1/3", "25/4"]]
	for r in wrong:
		var c := Frac.check(r[0], r[1])
		ok(not c.ok and not c.empty and not c.close, "\"%s\" should be wrong for %s" % r)
	for r in [["0.83", "5/6"], ["0.833", "5/6"], ["0.92", "11/12"], ["-0.42", "-5/12"]]:
		var c := Frac.check(r[0], r[1])
		ok(c.close and not c.ok, "\"%s\" should be 'close: give a fraction' for %s" % r)
	ok(not Frac.check("0.8", "5/6").close, "0.8 is too far from 5/6 to be close")
	ok(not Frac.check("6.2", "25/4").close, "a terminating answer is never 'close'")
	for e in ["", "abc", "1/0", "5//6", "1 1/0", "1 5/4", "12345678901234/2"]:
		ok(Frac.check(e, "1/2").empty, "\"%s\" should not read as a number" % e)

	# 3. The question tables: one right option; no wrong option's value is the right answer.
	for q in [Ch1.ASK_LESSON, Ch1.ASK_THAW, Ch1.ASK_SNAP_WHY, Ch1.ASK_HARVEST, Ch1.ASK_RUNE_PREDICT, Ch1.ASK_RUNE_EXPLAIN]:
		var n := 0
		for o in q.opts:
			if o[1]:
				n += 1
			else:
				ok(str(o[2]) != "", "every wrong option explains itself: " + str(o[0]))
		ok(n == 1, "exactly one right option: " + q.text)
	for v in Ch1.WRONG_VALUES.thaw:
		ok(not Frac.eq(Frac.parse(v), Ch1.well()), "thaw wrong option %s isn't the answer" % v)
	for v in Ch1.WRONG_VALUES.snap_why:
		ok(not Frac.eq(Frac.parse(v), Ch1.snap_back()), "snap-why wrong option %s isn't the answer" % v)
	for v in Ch1.WRONG_VALUES.rune:
		ok(not Frac.eq(Frac.parse(v), Ch1.rune_fix()), "rune wrong option %s isn't the answer" % v)
	ok(Ch1.RECIPE_ORDER.size() == 4 and not Ch1.RECIPE_ORDER.has("decoy"), "recipe order")

	# 4. Balance spots on many seeds: target − now, quarter degrees, the right kind of change, judged wrong answers.
	var n_spots := 0
	for sid in Ch1.SPOTS:
		for seed in 300:
			var nums := Ch1.spot_numbers(sid, seed % 7, seed)
			n_spots += 1
			ok(Frac.eq(nums.answer, Frac.sub(nums.target, nums.current)), "%s: change = target − now" % sid)
			ok(4 % int(nums.answer[1]) == 0, "%s: answers in quarters" % sid)
			var freeze: bool = Ch1.SPOTS[sid].kind == "freeze"
			ok((Frac.to_float(nums.answer) < 0) == freeze, "%s: a freeze chills, a thaw warms" % sid)
			ok(Frac.to_float(nums.current) > 0 if freeze else Frac.to_float(nums.current) < 0, "%s: starts on the other side of zero" % sid)
			for d in [[1, 4], [-1, 4], [3, 1]]:
				var w := Frac.add(nums.answer, d)
				if not Frac.eq(w, nums.answer):
					ok(Ch1.spot_judge(Ch1.SPOTS[sid].kind, nums.answer, w) != "", "%s: wrong values get a line" % sid)
			ok(Frac.check(Frac.dec_text(nums.answer), nums.answer).ok, "%s: the shown decimal reads back" % sid)

	# 5. The charge: first tries on the five quest checks, plus spot pips, never above 5.
	var S := {"answers": {}, "rn": {"spot_pips": 0}}
	ok(Ch1.pips(S) == 0, "no answers, no pips")
	for k in Ch1.PIP_KEYS:
		S.answers[k] = {"tier": "first"}
	ok(Ch1.pips(S) == 5, "five first tries, five pips")
	S.rn.spot_pips = 3
	ok(Ch1.pips(S) == 5, "never above 5")
	S.answers.rn2_well.tier = "second"
	S.answers.rn3_snap.tier = "later"
	S.rn.spot_pips = 1
	ok(Ch1.pips(S) == 4, "3 first tries + 1 spot = 4")
	ok(Ch1.CELLAR_PIPS == 5, "the cellar needs all five pips")

	# 6. The cross-cancel feed (§6.3 Check 3): 4/9 × 6/5 = 8/15; Pell's two-tops cancel gives 2/15.
	ok(Frac.eq(Ch1.cancel(), Frac.parse("8/15")), "feed is 8/15")
	ok(Frac.eq(Ch1.cancel_pell(), Frac.parse("2/15")), "Pell's cancel is 2/15")
	for r in ["8/15", "24/45", "16/30", "0 8/15"]:
		ok(Frac.check(r, "8/15").ok, "\"%s\" is right for 8/15" % r)
	for r in ["24/45", "16/30"]:
		ok(not Frac.check(r, "8/15").simplest, "\"%s\" gets the simplest-form nudge" % r)
	ok(Frac.check("8/15", "8/15").simplest, "8/15 is simplest")
	var c215 := Frac.check("2/15", "8/15")
	ok(not c215.ok and not c215.empty and not c215.close, "2/15 is wrong for 8/15")
	ok(Frac.eq(c215.value, Frac.parse("2/15")), "2/15 reads as the trap value (the named error matches it)")
	for r in ["-8/15", "0.53", "6/45", "1/3"]:
		ok(not Frac.check(r, "8/15").ok, "\"%s\" is not 8/15" % r)
	var nc := 0
	for o in Ch1.ASK_CANCEL.opts:
		nc += 1 if o[1] else 0
		if not o[1]:
			ok(str(o[2]) != "", "cancel: wrong option explains itself")
	ok(nc == 1, "cancel: exactly one right option")
	for v in Ch1.WRONG_VALUES.cancel:
		ok(not Frac.eq(Frac.parse(v), Ch1.cancel()), "cancel wrong value %s isn't the answer" % v)
	ok(Ch1.CODES[2][2].has("rn3_cancel_why") and Ch1.CODES[2][2].has("rn3_cancel"), "the feed is on the RN3 report row")
	ok(not Ch1.PIP_KEYS.has("rn3_cancel"), "the feed is not a pip check")

	# 7. Second looks (§8.1): every variant answer and its named-error values, from the design's table.
	var table := {
		"rn2_well": {"A": "13/4", "B": "-23/4", "C": "15/4"},
		"rn2_ledger": {"A": "5/12", "B": "-3/20", "C": "-7/24"},
		"rn3_snap": {"A": "-2", "B": "-3", "C": "-3"},
		"rn4_harvest": {"A": "10", "B": "8", "C": "3"},
		"rn5_recipe": {"A": "-1/3", "B": "-1/4", "C": "-2/3"}}
	var errs := {   # each variant's named error(s), worked by hand
		"rn2_well": {"A": ["-3.25", "19.75"], "B": ["5.75", "25.25"], "C": ["-3.75", "16.55"]},
		"rn2_ledger": {"A": ["1/3", "-5/12"], "B": ["-1/7", "3/20"], "C": ["2/21", "7/24"]},
		"rn3_snap": {"A": ["2", "-3/2"], "B": ["3", "-5/2"], "C": ["3", "-8/3"]},
		"rn4_harvest": {"A": ["5/72"], "B": ["2/25"], "C": ["27/16"]},
		"rn5_recipe": {"A": ["10/9"], "B": ["91/36"], "C": ["28/9"]}}
	for k in table:
		for v in Ch1.VARIANTS:
			var a := Ch1.look_answer(k, v)
			ok(Frac.eq(a, Frac.parse(table[k][v])), "%s %s is %s, design says %s" % [k, v, Frac.text(a), table[k][v]])
			ok(Frac.check(Frac.text(a).replace("−", "-"), a).ok, "%s %s: the answer reads back" % [k, v])
			var c := Ch1.look_check(k, v)
			for f in ["say", "prompt", "hint", "why"]:
				ok(c.has(f) and str(c[f]) != "", "%s %s has %s" % [k, v, f])
			var tr := Ch1.look_traps(k, v)
			ok(tr.size() == errs[k][v].size(), "%s %s: %d named errors" % [k, v, errs[k][v].size()])
			for i in tr.size():
				ok(Frac.eq(Frac.parse(str(tr[i][0])), Frac.parse(errs[k][v][i])), "%s %s: named error %s is %s" % [k, v, tr[i][0], errs[k][v][i]])
				ok(not Frac.eq(Frac.parse(str(tr[i][0])), a), "%s %s: named error %s isn't the answer" % [k, v, tr[i][0]])
				var cw := Frac.check(str(tr[i][0]), a)
				ok(not cw.ok and not cw.empty and not cw.close, "%s %s: %s is judged wrong" % [k, v, tr[i][0]])
				ok(str(tr[i][1]) != "", "%s %s: named error has feedback" % [k, v])
			if k == "rn4_harvest":
				ok(Frac.lt(Frac.parse(str(tr[0][0])), Ch1.look_cart(v)) and Frac.lt(Ch1.look_cart(v), a), "%s %s: the error is below the cart, the answer above" % [k, v])
			if c.has("ask"):
				var n_right := 0
				for o in c.ask.opts:
					if o[1]:
						n_right += 1
						ok(o[0].begins_with("No") == (v == "B"), "well %s: thaw answer (B stays frozen)" % v)
					else:
						ok(str(o[2]) != "", "well %s: wrong thaw option explains itself" % v)
				ok(n_right == 1, "well %s: one right thaw option" % v)
			if c.has("bar"):
				ok(Frac.eq(Frac.make(int(c.bar[1]), int(c.bar[0])), Ch1.look_cart(v)), "harvest %s: the bar shows the cart" % v)
	ok(Frac.to_float(Ch1.look_answer("rn2_well", "B")) < 0 and Frac.to_float(Ch1.look_answer("rn2_well", "A")) > 0 and Frac.to_float(Ch1.look_answer("rn2_well", "C")) > 0, "well: only B stays frozen")
	ok(Ch1.look_check("rn2_well", "A").has("ask") and Ch1.look_check("rn2_well", "B").has("ask"), "every well variant asks: thaw?")
	for v in Ch1.VARIANTS:
		ok(Frac.eq(Ch1.look_melt(v), Frac.parse({"A": "10/9", "B": "91/36", "C": "28/9"}[v])), "recipe %s melting value" % v)

	# 8. Second looks: the pips, the cap, the lock (a gold ring or a later date opens it, not before).
	var D1 := "2026-11-09"
	var D2 := "2026-11-10"
	var L := {"answers": {}, "rn": {"spot_pips": 0, "rings_right": 0, "looks": {}}, "flags": {}}
	for k in Ch1.PIP_KEYS:
		L.answers[k] = {"tier": "later"}
	L.answers.rn2_well.tier = "first"
	ok(Ch1.pips(L) == 1, "one first try, one pip")
	ok(not Ch1.look_open(L, "rn2_ledger", D1), "no second looks before the sigil")
	L.flags.sigil = true
	ok(not Ch1.look_open(L, "rn2_well", D1), "no second look for a pip already won")
	for k in ["rn2_ledger", "rn3_snap", "rn4_harvest", "rn5_recipe"]:
		ok(Ch1.look_open(L, k, D1), "%s open after the sigil" % k)
	ok(Ch1.look_variant(L, "rn2_ledger") == "A", "first look is variant A")
	Ch1.look_result(L, "rn2_ledger", "A", "later", D1)
	ok(not Ch1.look_open(L, "rn2_ledger", D1), "a miss locks the giver the same day")
	ok(Ch1.look_variant(L, "rn2_ledger") == "B", "next look is variant B")
	ok(Ch1.pips(L) == 1, "a miss adds no pip")
	L.rn.rings_right = 1
	ok(Ch1.look_open(L, "rn2_ledger", D1), "one more gold ring opens it")
	Ch1.look_result(L, "rn2_ledger", "B", "second", D1)
	ok(not Ch1.look_open(L, "rn2_ledger", D1), "right on the second try still locks")
	ok(Ch1.look_open(L, "rn2_ledger", D2), "a later date opens it")
	ok(not Ch1.look_open(L, "rn2_ledger", "2026-11-08"), "an earlier date doesn't")
	ok(Ch1.look_variant(L, "rn2_ledger") == "C", "third look is variant C")
	Ch1.look_result(L, "rn2_ledger", "C", "first", D2)
	ok(Ch1.look_passed(L, "rn2_ledger") and not Ch1.look_open(L, "rn2_ledger", "2026-12-01"), "passed: the ? clears for good")
	ok(Ch1.pips(L) == 2 and Ch1.look_pips(L) == 1, "a second look right first time recharges one pip")
	ok(L.answers.rn2_ledger.tier == "later", "the first-try record is unchanged")
	ok(Ch1.look_text(L, "rn2_ledger").ends_with("recharged on a second look (variant C, try 1)"), "report: " + Ch1.look_text(L, "rn2_ledger"))
	Ch1.look_result(L, "rn3_snap", "A", "later", D1)
	Ch1.look_result(L, "rn3_snap", "B", "later", D2)
	Ch1.look_result(L, "rn3_snap", "C", "later", "2026-11-11")
	ok(Ch1.look_variant(L, "rn3_snap") == "A", "after C, back to A")
	for k in ["rn3_snap", "rn4_harvest", "rn5_recipe"]:
		Ch1.look_result(L, k, Ch1.look_variant(L, k), "first", D2)
	ok(Ch1.pips(L) == 5 and Ch1.look_pips(L) == 4, "1 first try + 4 second looks = 5: the cellar opens")
	L.rn.spot_pips = 2
	ok(Ch1.pips(L) == 5, "never above 5, with rings and second looks")
	L.rn.spot_pips = 0
	L.rn.looks.rn5_recipe.passed = ""
	ok(Ch1.pips(L) == 4 and Ch1.pips(L) < Ch1.CELLAR_PIPS, "4 pips: the cellar stays shut")

	# 9. Old saves (before second looks and the feed): no looks, no rings_right; everything reads with defaults.
	var O := {"answers": {"rn2_well": {"tier": "second"}, "rn3_snap": {"tier": "first"}}, "rn": {"gate_wait": -1, "rune_stage": 1, "rune_losses": 0,
		"spot_visits": {}, "spot_pips": 1, "spot_first": 1, "spots_used": {}}, "flags": {"sigil": true}}
	ok(Ch1.pips(O) == 2 and Ch1.look_pips(O) == 0, "old save: 1 first try + 1 ring")
	ok(Ch1.look_open(O, "rn2_well", D1) and not Ch1.look_open(O, "rn3_snap", D1), "old save: a missed pip gets a second look")
	ok(Ch1.look_variant(O, "rn2_well") == "A" and Ch1.look_text(O, "rn2_well") == "", "old save: no looks yet")
	Ch1.look_result(O, "rn2_well", "A", "first", D1)
	ok(Ch1.pips(O) == 3, "old save: a second look adds to it")
	var G = load("res://games/realm/game.gd").new()
	var O2 := {"answers": {"rn2_well": {"tier": "later", "label": "RN2 · The frozen well: −12.5 + 18.75"}}, "rn": {"gate_wait": -1, "rune_stage": 1, "rune_losses": 0,
		"spot_visits": {}, "spot_pips": 0, "spot_first": 0, "spots_used": {}, "rune_result": "first attempt"}, "flags": {"sigil": true, "rune_broken": true}, "inv": {}}
	ok(G.validate(O2), "old save still validates")
	var rep: Array = G.report(O2)
	ok(rep.size() == 3 and str(rep[2].rows).contains("none yet"), "old save: the report builds")
	ok(G.bubble("marta", O2) == "q_gold" and G.bubble("abel", O2) == "", "old save: a gold ? over Marta only")
	ok(G.summary(O2).pips == 0, "old save: summary builds")

	var n_grow := await _chapter2()
	var n_bc := await _chapter3()
	var n_lr := _chapter4()
	_log_names()
	_ch4_fixes()
	print("REALM %d checks (%d spot draws, %d Growth draws, %d Bridgecraft draws, %d Pathsight draws), %d problems" % [checks, n_spots, n_grow, n_bc, n_lr, fails.size()])
	for f in fails:
		print("  ✗ ", f)
	quit(1 if fails.size() else 0)


func _fq(v: String) -> Array:
	return Frac.parse(v)


## Chapter 2 (math9-realm-ch2-design-v1.md). Returns the number of Growth spot draws.
func _chapter2() -> int:
	# 1. Every answer is the design's.
	var want := {"seeds": [Ch2.seeds(), "64"], "turn": [Ch2.turn(), "-32"], "brackets": [Ch2.brackets(), "-16"], "day0": [Ch2.day0(), "1"],
		"other": [Ch2.other_moss(), "1"], "negzero": [Ch2.negzero(), "1"], "flip": [Ch2.flip(), "9"], "cure value": [Ch2.cure_value(), "512"], "far bed": [Ch2.bed_value(), "72"], "pots": [Ch2.pots(), "27"],
		"nook": [Ch2.nook(), "1"], "nest value": [Ch2.nest_value(), "6561"], "jar": [Ch2.jar(), "36"], "pell's jar": [Ch2.jar_pell(), "18"],
		"small bed": [Ch2.small_bed(), "4/9"], "boulder": [Ch2.boulder(), "1/8"], "weight": [Ch2.weight(), "12"], "negbase": [Ch2.negbase(), "-1/8"],
		"route2": [Ch2.route2(), "1"], "sum 49": [Ch2.sum_bed()[0], "49"], "sum 25": [Ch2.sum_bed()[1], "25"], "sum 144": [Ch2.sum_bed()[2], "144"],
		"fix 3^0": [Ch2.fixes().pe2_rune_fix, "1"], "fix 3^-2": [Ch2.fixes().pe7_rune_fix, "1/9"], "fix 4^0": [Ch2.fixes().pe2_rune_fix2, "1"],
		"fix 4^-2": [Ch2.fixes().pe7_rune_fix2, "1/16"], "2^-3 = 1/2^3": [Ch2.pw(2, -3), "1/8"], "(-2)^4": [Ch2.pw(-2, 4), "16"]}
	for k in want:
		ok(Frac.eq(want[k][0], _fq(want[k][1])), "ch2 %s is %s, design says %s" % [k, Frac.text(want[k][0]), want[k][1]])
		ok(Frac.check(Frac.text(want[k][0]).replace("−", "-"), want[k][0]).ok, "ch2 %s: the answer reads back" % k)
	ok(Ch2.cure_exp() == 9 and Ch2.moths_exp() == 3 and Ch2.nook_exp() == 0 and Ch2.nest_exp() == 8, "ch2 exponents 9, 3, 0, 8")
	ok(Ch2.pair() == [6, 8] and Ch2.same() == [12, 12] and Ch2.crate() == [8, 3], "ch2 pair 3⁶ 3⁸, same 2¹², crate 8x³")
	ok(Frac.eq(Ch2.pw(2, Ch2.cure_exp()), Ch2.cure_value()) and Frac.eq(Ch2.pw(3, Ch2.moths_exp()), Ch2.pots()) and Frac.eq(Ch2.pw(3, Ch2.nest_exp()), Ch2.nest_value()), "ch2 card powers match their values")
	ok(Frac.lt(_fq("500"), Ch2.cure_value()), "ch2 512 is enough for 500 spots")
	ok(Frac.lt(Ch2.weight(), _fq("15")), "ch2 12 stone is under the horse's 15")
	ok(Frac.eq(Frac.sub(Ch2.jar(), Ch2.jar_pell()), _fq("18")), "ch2 Pell is 18 seeds short")
	for c in [Ch2.CARD_CURE, Ch2.CARD_MOTHS, Ch2.CARD_NOOK, Ch2.CARD_NEST, Ch2.CARD_PAIR[0], Ch2.CARD_PAIR[1], Ch2.CARD_ROUTE2]:
		ok(Frac.eq(Ch2.pw(int(c.base), int(c.answer)), {"2": Ch2.cure_value(), "3": Ch2.pw(3, int(c.answer))}[str(c.base)]), "ch2 card %s" % c.expr)
	ok(Ch2.CARD_CURE.answer == Ch2.cure_exp() and Ch2.CARD_MOTHS.answer == Ch2.moths_exp() and Ch2.CARD_NOOK.answer == Ch2.nook_exp() and Ch2.CARD_NEST.answer == Ch2.nest_exp(), "ch2 the cards hold the computed exponents")
	ok(Ch2.CARD_PAIR[0].answer == Ch2.pair()[0] and Ch2.CARD_PAIR[1].answer == Ch2.pair()[1] and Ch2.CARD_CRATE.coef == Ch2.crate()[0] and Ch2.CARD_CRATE.answer == Ch2.crate()[1], "ch2 pair and crate cards")

	# 2. Named errors: never the answer, always judged wrong (not close), each with its line.
	var ans_of := {"pe1_seeds": Ch2.seeds(), "pe1_turn": Ch2.turn(), "pe1_brackets": Ch2.brackets(), "pe2_day0": Ch2.day0(), "pe2_other": Ch2.other_moss(), "pe2_negzero": Ch2.negzero(), "pe7_flip": Ch2.flip(), "pe4_pots": Ch2.pots(),
		"pe4_equal": Ch2.nook(), "pe6_jar": Ch2.jar(), "pe6_quot": Ch2.small_bed(), "pe7_boulder": Ch2.boulder(), "pe7_negbase": Ch2.negbase()}
	for k in Ch2.TRAPS:
		ok(ans_of.has(k), "ch2 traps %s belong to a check" % k)
		for t in Ch2.TRAPS[k]:
			var c := Frac.check(str(t[0]), ans_of[k])
			ok(not c.ok and not c.empty and not c.close, "ch2 %s: named error %s is judged wrong" % [k, t[0]])
			ok(str(t[1]) != "", "ch2 %s: named error %s has a line" % [k, t[0]])
	ok(Frac.eq(_fq(Ch2.TRAPS.pe1_brackets[0][0]), Ch2.pw(-2, 4)), "ch2 −2⁴ trap is (−2)⁴")
	ok(Frac.eq(_fq(Ch2.TRAPS.pe7_negbase[0][0]), Frac.neg(Ch2.negbase())), "ch2 (−2)⁻³ trap is the positive ⅛")
	# 3. Power cards: every named wrong exponent is wrong and gives its own line; the answer gives none.
	for c in [Ch2.CARD_CURE, Ch2.CARD_MOTHS, Ch2.CARD_NEST, Ch2.CARD_CRATE]:
		var coef := int(c.get("coef", 0))
		ok(Ch2.card_right(c, int(c.answer), coef) and Ch2.card_line(c, int(c.answer), coef) == "", "ch2 card %s: the answer is right" % c.expr)
		ok(not Ch2.card_right(c, int(c.answer) + 1, coef), "ch2 card %s: one more is wrong" % c.expr)
		for t in c.traps:
			ok(int(t[0]) != int(c.answer) and not Ch2.card_right(c, int(t[0]), coef), "ch2 card %s: %d is wrong" % [c.expr, t[0]])
			ok(Ch2.card_line(c, int(t[0]), coef) == str(t[1]), "ch2 card %s: %d gives its own line" % [c.expr, t[0]])
		for t in c.get("coef_traps", []):
			ok(not Ch2.card_right(c, int(c.answer), int(t[0])) and Ch2.card_line(c, int(c.answer), int(t[0])) == str(t[1]), "ch2 card %s: %d in front gives its line" % [c.expr, t[0]])
	ok(Ch2.CARD_CURE.traps[0][0] == 6 * 3 and Ch2.CARD_MOTHS.traps[0][0] == 7 + 4 and Ch2.CARD_MOTHS.traps[1][0] == 7 * 4 and Ch2.CARD_NEST.traps[0][0] == 2 + 4 and Ch2.CARD_NEST.traps[1][0] == 4 * 4, "ch2 card traps are the wrong rules")
	ok(Ch2.CARD_CRATE.coef_traps[0][0] == 2 and Ch2.CARD_CRATE.coef_traps[1][0] == 2 * 3, "ch2 crate: 2 (unraised) and 6 (2 × 3) in front")
	ok(Ch2.card_text(Ch2.CARD_CRATE) == "8x³" and Ch2.card_text(Ch2.CARD_CURE) == "2⁹", "ch2 card text")
	ok(Ch2.sup(-12) == "⁻¹²" and Ch2.pow_text("3", -2) == "3⁻²", "ch2 raised exponents")

	# 4. Questions: one right option; every wrong option's value is not the answer.
	for q in [Ch2.ASK_LESSON, Ch2.ASK_TALLY_WHY, Ch2.ASK_CURE_ENOUGH, Ch2.ASK_BASES, Ch2.ASK_MOTHS_WHY, Ch2.ASK_SAME, Ch2.ASK_JAR, Ch2.ASK_SUM,
			Ch2.ASK_BOULDER, Ch2.ASK_NEGBASE, Ch2.ASK_RUNE_PREDICT, Ch2.ASK_RUNE_EXPLAIN]:
		var n := 0
		for o in q.opts:
			n += 1 if o[1] else 0
		ok(n == 1, "ch2 exactly one right option: " + q.text)
	for q in [Ch2.ASK_LESSON, Ch2.ASK_TALLY_WHY, Ch2.ASK_CURE_ENOUGH, Ch2.ASK_BASES, Ch2.ASK_MOTHS_WHY, Ch2.ASK_SAME, Ch2.ASK_JAR, Ch2.ASK_SUM,
			Ch2.ASK_BOULDER, Ch2.ASK_NEGBASE, Ch2.ASK_RUNE_PREDICT, Ch2.ASK_RUNE_EXPLAIN]:
		for o in q.opts:
			if not o[1]:
				ok(str(o[2]) != "", "ch2 every wrong option explains itself: " + str(o[0]))
	var wv := {"lesson": Ch2.pw(2, 5), "tally_why": Ch2.day0(), "enough": Ch2.cure_value(), "bases": Ch2.bed_value(), "jar": Ch2.jar(),
		"sum": Ch2.sum_bed()[0], "boulder": Ch2.boulder(), "negbase": Ch2.negbase(), "rune": Ch2.pw(3, 0)}
	for k in Ch2.WRONG_VALUES:
		for v in Ch2.WRONG_VALUES[k]:
			ok(not Frac.eq(_fq(v), wv[k]), "ch2 %s wrong option value %s isn't the answer" % [k, v])
	ok(Frac.eq(_fq("7776"), Ch2.pw(6, 5)) and Frac.eq(_fq("46656"), Ch2.pw(6, 6)), "ch2 Pell's 6⁵ and 6⁶")

	# 5. The pattern boards: each row is the one above ÷ base; the stone's false lines are not the true ones.
	for bd in [[Ch2.TALLY_ROWS, 3], [Ch2.BOARD_ROWS, 2], [Ch2.RUNE_ROWS, 3]]:
		var rows: Array = bd[0]
		for i in range(1, rows.size()):
			ok(Frac.eq(_fq(rows[i][1]), Frac.div(_fq(rows[i - 1][1]), [bd[1], 1])), "ch2 board row %s is the row above ÷ %d" % [rows[i][0], bd[1]])
	ok(Frac.eq(_fq(Ch2.TALLY_ROWS[0][1]), Ch2.pw(3, 4)) and Frac.eq(_fq(Ch2.BOARD_ROWS[0][1]), Ch2.pw(2, 3)) and Frac.eq(_fq(Ch2.RUNE_ROWS[0][1]), Ch2.pw(3, 3)), "ch2 boards start at 3⁴, 2³, 3³")
	for i in 3:
		ok(Frac.eq(_fq(Ch2.RUNE_ROWS[3 + i][1]), Ch2.ladder()[i]) and Frac.eq(Ch2.ladder()[i], Ch2.pw(3, -i)), "ch2 ladder rung %d" % i)
		ok(not Frac.eq(Ch2.rune_false()[i], Ch2.ladder()[i]), "ch2 the stone's line %d is false" % i)
		ok(Frac.eq(_fq(Ch2.RUNE_STONE[3 + i]), Ch2.rune_false()[i]), "ch2 the stone column shows the false line %d" % i)
	ok(Ch2.RUNE_STONE.size() == Ch2.RUNE_ROWS.size(), "ch2 one stone line per rung")
	for k in Ch2.FIX_TRAPS:
		ok(Ch2.FIX_WHY.has(k), "ch2 rune fix %s has a why line" % k)
		for t in Ch2.FIX_TRAPS[k]:
			var cw := Frac.check(str(t[0]), Ch2.fixes()[k])
			ok(not cw.ok and not cw.empty and not cw.close and str(t[1]) != "", "ch2 rune fix %s: %s judged wrong with its line" % [k, t[0]])
	ok(Frac.eq(_fq(Ch2.FIX_TRAPS.pe7_rune_fix[0][0]), Ch2.rune_false()[2]) and Frac.eq(_fq(Ch2.FIX_TRAPS.pe7_rune_fix[2][0]), Ch2.pw(3, -1)), "ch2 rune fix traps: the stone's −9 and 3⁻¹")
	ok(Frac.eq(_fq(Ch2.FIX_TRAPS.pe7_rune_fix2[1][0]), Frac.neg(Ch2.pw(4, -2))), "ch2 rune fix trap: −1/16")
	ok(Frac.eq(_fq(Ch2.TRAPS.pe6_quot[2][0]), _fq("2/3")) and Frac.check("4/6", Ch2.small_bed()).value == _fq("2/3"), "ch2 (⅔)² trap: the side ⅔, also typed 4/6")
	for q in ["lesson2", "tally", "cure", "moths", "nests", "jar", "boulder"]:
		ok(str(Ch2.PRAISE.get(q, "")) != "", "ch2 praise for %s" % q)
	for k in Ch2.PIP_KEYS:
		ok(Ch2.HINT.has(Ch2.LOOK_QUEST[k]) and Ch2.WHY.has(Ch2.LOOK_QUEST[k]), "ch2 second look %s has its quest's hint and why" % k)
	ok(Frac.eq(Ch2.fixes().pe2_rune_fix, Ch2.ladder()[0]) and Frac.eq(Ch2.fixes().pe7_rune_fix, Ch2.ladder()[2]), "ch2 the fixes are the ladder's 1 and 1/9")

	# 6. Second looks: every variant answer and named error, from the design's table (§8.1, with the script's fix to Cure C).
	var table := {"pe2_day0": {"A": "5", "B": "6", "C": "2"}, "pe3_cure": {"A": "6", "B": "10", "C": "3"}, "pe4_moths": {"A": "3", "B": "2", "C": "0"},
		"pe5_nest": {"A": "10", "B": "6", "C": "9"}, "pe6_jar": {"A": "100", "B": "216", "C": "144"}, "pe7_boulder": {"A": "1/9", "B": "1/16", "C": "1/1000"}}
	var vals := {"pe3_cure": {"A": "729", "B": "1024", "C": "125"}, "pe4_moths": {"A": "8", "B": "25", "C": "1"}}
	var errs := {"pe2_day0": {"A": ["4", "8"], "B": ["0", "60"], "C": ["0", "9"]}, "pe3_cure": {"A": ["8"], "B": ["25"], "C": ["2"]},
		"pe4_moths": {"A": ["15"], "B": ["10"], "C": ["10"]}, "pe5_nest": {"A": ["7"], "B": ["5"], "C": ["6"]},
		"pe6_jar": {"A": ["50", "20"], "B": ["24", "18"], "C": ["36", "24"]}, "pe7_boulder": {"A": ["-9", "-6", "9"], "B": ["-16", "-8", "16"], "C": ["-1000", "-30", "1000"]}}
	for k in table:
		ok(Ch2.LOOK_GIVER.has(k) and Ch2.LOOK_NAME.has(k) and Ch2.PIP_KEYS.has(k), "ch2 %s has a giver, a name and a pip" % k)
		for v in Ch2.VARIANTS:
			ok(Ch2.LOOK_PROMPT.has(k + v) and str(Ch2.LOOK_PROMPT[k + v]) != "", "ch2 %s %s has a prompt" % [k, v])
			var tr := Ch2.look_traps(k, v)
			ok(tr.size() == errs[k][v].size(), "ch2 %s %s: %d named errors" % [k, v, errs[k][v].size()])
			if Ch2.LOOK_CARD.has(k):
				var c := Ch2.look_card(k, v)
				ok(int(c.answer) == int(table[k][v]), "ch2 %s %s is %s, design says %s" % [k, v, c.answer, table[k][v]])
				if vals.has(k):
					ok(Frac.eq(Ch2.look_answer(k, v), _fq(vals[k][v])), "ch2 %s %s value %s" % [k, v, vals[k][v]])
				for i in tr.size():
					ok(int(tr[i][0]) == int(errs[k][v][i]) and int(tr[i][0]) != int(c.answer), "ch2 %s %s: named error %s" % [k, v, errs[k][v][i]])
					var card := {"expr": c.expr, "base": c.base, "answer": c.answer, "traps": tr}
					ok(not Ch2.card_right(card, int(tr[i][0])) and Ch2.card_line(card, int(tr[i][0])) == str(tr[i][1]) and str(tr[i][1]) != "", "ch2 %s %s: %s judged wrong with its line" % [k, v, tr[i][0]])
			else:
				var a := Ch2.look_answer(k, v)
				ok(Frac.eq(a, _fq(table[k][v])), "ch2 %s %s is %s, design says %s" % [k, v, Frac.text(a), table[k][v]])
				for i in tr.size():
					ok(Frac.eq(_fq(str(tr[i][0])), _fq(errs[k][v][i])), "ch2 %s %s: named error %s is %s" % [k, v, tr[i][0], errs[k][v][i]])
					var cw := Frac.check(str(tr[i][0]), a)
					ok(not cw.ok and not cw.empty and not cw.close and str(tr[i][1]) != "", "ch2 %s %s: %s judged wrong with its line" % [k, v, tr[i][0]])
	ok(Frac.check("0.001", Ch2.look_answer("pe7_boulder", "C")).ok, "ch2 boulder C: 0.001 accepted")
	ok(Ch2.look_traps("pe3_cure", "C").size() == 1, "ch2 cure C: one line for the answer 2 (script's fix)")

	# 7. Growth spots on many seeds: the answer reaches the target exactly; one less and one more are too little and too far.
	var n_draws := 0
	for sid in Ch2.SPOTS:
		for seed in 300:
			var nums := Ch2.spot_numbers(sid, seed % 5, seed)
			n_draws += 1
			var b: int = nums.b
			var a: int = nums.answer
			ok(Ch2.BASES.has(b), "%s: base from 2, 3, 4, 5, 10" % sid)
			ok(a != 0, "%s: never a nought cast" % sid)
			ok(Frac.eq(Ch2.spot_after(nums, a), Ch2.pw(b, int(nums.n))), "%s: the answer reaches the target" % sid)
			for x in [Ch2.pw(b, int(nums.m)), Ch2.pw(b, int(nums.n))]:
				ok(Frac.lt(x, _fq("1000")) and Frac.lt(_fq("1/1000"), x), "%s: sizes under 1000 and above 1/1000" % sid)
			ok(Ch2.spot_judge(nums, a) == "" and Ch2.spot_side(nums, a) == 0, "%s: the answer is right" % sid)
			var sg := 1 if a > 0 else -1
			var less := a - sg
			if less != 0:
				ok(Ch2.spot_side(nums, less) == -1, "%s: one less is too little" % sid)
				ok(Ch2.spot_judge(nums, less).contains("Try again"), "%s: too little says so (%s)" % [sid, Ch2.spot_judge(nums, less)])
			else:
				ok(Ch2.spot_judge(nums, 0).contains("nought"), "%s: 0 changes nothing" % sid)
			ok(Ch2.spot_side(nums, a + sg) == 1, "%s: one more is too far" % sid)
			ok(Ch2.spot_judge(nums, a + sg).contains("Too far"), "%s: too far says so" % sid)
			ok(Ch2.spot_judge(nums, -a).contains("other way"), "%s: the wrong sign says so" % sid)
			ok(Ch2.spot_prompt(nums).ends_with("Cast %d to the…?" % b), "%s: prompt names the base" % sid)
			ok(Ch2.spot_reveal(nums).contains(Ch2.num(a)), "%s: the reveal gives the answer" % sid)
			match str(nums.kind):
				"reach":
					ok(int(nums.m) == 0 and a > 0, "%s: reach grows from 1" % sid)
				"shrink":
					ok(int(nums.m) == 0 and a < 0, "%s: shrink goes below 1" % sid)
				"up":
					ok(a > 0 and int(nums.m) >= 1, "%s: top up grows" % sid)
				"down":
					ok(a < 0 and int(nums.n) >= 1, "%s: back down shrinks" % sid)
			ok(Ch2.SPOTS[sid].kind == {"reach": "reach", "shrink": "shrink", "up": "topup", "down": "topup"}[str(nums.kind)], "%s: the spot's kind" % sid)
	var fv := Ch2.first_vine()
	ok(fv.answer == 5 and Frac.eq(Ch2.spot_after(fv, 5), _fq("32")) and Ch2.spot_prompt(fv).contains("doubles") and Ch2.spot_prompt(fv).contains("32 hands"), "ch2 the first vine: 1 hand doubling to 32, 2⁵")
	ok(Ch2.spot_judge(fv, 4) == "The vine stops short at 16 hands. Try again.", "ch2 first vine: 2⁴ stops short at 16 hands")
	var up := {"kind": "up", "b": 2, "m": 3, "n": 8, "answer": 5}
	ok(Ch2.spot_prompt(up) == "The vine has grown 2³ hands. It needs 2⁸. Cast 2 to the…?", "ch2 top up prompt")
	var dn := {"kind": "down", "b": 3, "m": 5, "n": 2, "answer": -3}
	ok(Frac.eq(Ch2.spot_after(dn, -3), Ch2.pw(3, 2)), "ch2 back down: 3⁵ to 3² is 3⁻³")
	ok(Ch2.spot_judge(dn, -2) == "The vine is still too long, at 27 hands. Try again." and Ch2.spot_judge(dn, -4) == "The vine shrivels to almost nothing. Too far.", "ch2 back down: too long at 3³ = 27, too far")
	var sh := {"kind": "shrink", "b": 3, "m": 0, "n": -2, "answer": -2}
	ok(Ch2.spot_prompt(sh).begins_with("The gap is 1⁄9 of your height") and Ch2.spot_judge(sh, -1).contains("1⁄3"), "ch2 shrink: ⅑, and 3⁻¹ leaves you 1⁄3")

	# 8. The charge: six pips, from first tries, Growth spots and second looks, never above six.
	var S := {"answers": {}, "flags": {}, "pe": {"spot_pips": 0, "rings_right": 0, "looks": {}}}
	ok(Ch2.pips(S) == 0 and Ch2.PIPS == 6 and Ch2.PIP_KEYS.size() == 6, "ch2 six pips, none yet")
	for k in Ch2.PIP_KEYS:
		S.answers[k] = {"tier": "first"}
	ok(Ch2.pips(S) == 6 and Ch2.pip_text(6) == "●●●●●●", "ch2 six first tries, six pips")
	S.pe.spot_pips = 2
	ok(Ch2.pips(S) == 6, "ch2 never above six")
	S.answers.pe2_day0.tier = "second"
	S.answers.pe7_boulder.tier = "later"
	S.pe.spot_pips = 1
	ok(Ch2.pips(S) == 5 and Ch2.pip_text(5) == "●●●●●○", "ch2 4 first tries + 1 spot = 5")
	ok(not Ch2.look_open(S, "pe2_day0", "2026-11-14"), "ch2 no second looks before Growth")
	S.flags.sigil2 = true
	ok(Ch2.look_open(S, "pe2_day0", "2026-11-14") and not Ch2.look_open(S, "pe3_cure", "2026-11-14"), "ch2 a missed pip opens a look")
	Ch2.look_result(S, "pe2_day0", "A", "later", "2026-11-14")
	ok(not Ch2.look_open(S, "pe2_day0", "2026-11-14") and Ch2.look_variant(S, "pe2_day0") == "B", "ch2 a miss locks; next is B")
	S.pe.rings_right = 1
	ok(Ch2.look_open(S, "pe2_day0", "2026-11-14"), "ch2 a Growth spot opens it")
	Ch2.look_result(S, "pe2_day0", "B", "first", "2026-11-14")
	ok(Ch2.look_passed(S, "pe2_day0") and Ch2.look_pips(S) == 1 and Ch2.pips(S) == 6, "ch2 right first time: a pip back")
	ok(S.answers.pe2_day0.tier == "second", "ch2 the first-try record is unchanged")

	# 9. The report: a label for every key, by PE code; pe4_equal under PE2 and PE4; the filter; a Chapter 2 save.
	for c in Ch2.CODES:
		for k in c[2]:
			ok(Ch2.LABEL.has(k), "ch2 %s has a report label" % k)
	ok(Ch2.CODES[1][2].has("pe4_equal") and Ch2.CODES[3][2].has("pe4_equal"), "ch2 3⁴ ÷ 3⁴ is under PE2 and PE4")
	ok(Ch2.label("pe3_cure") == "PE3 · 2⁶ × 2³ as one power" and Ch2.label("rune2_predict") == "Predicted the next line", "ch2 labels")
	var G = load("res://games/realm/game.gd").new()
	var C2 := {"answers": {"pe3_cure": {"tier": "first", "label": Ch2.label("pe3_cure")}, "pe4_equal": {"tier": "second", "label": Ch2.label("pe4_equal")},
		"rn2_well": {"tier": "first", "label": "RN2 · The frozen well: −12.5 + 18.75"}, "rune2_predict": {"tier": "first", "label": "x"},
		"pe2_rune_fix": {"tier": "first", "label": "x"}, "pe7_rune_fix": {"tier": "later", "label": "x"}},
		"typed": {"pe1_pell": {"prompt": "p", "text": "t"}, "rn1_pell": {"prompt": "p", "text": "t"}}, "log": [{"day": 1, "text": "ch1"}, {"day": 1, "text": "ch2"}],
		"rn": {"gate_wait": -1, "rune_stage": 1, "rune_losses": 0, "spot_visits": {}, "spot_pips": 0, "spot_first": 0, "spots_used": {}},
		"pe": {"gate_wait": -1, "rune_stage": 3, "rune_losses": 1, "spot_visits": {}, "spot_pips": 0, "spot_first": 0, "spots_used": {"growth_hedge": 2},
			"rings_right": 0, "looks": {}, "balance_used": {"spot_gate": 1}, "log_from": 1}, "chapter": 2,
		"flags": {"ch2": true, "sigil2": true, "at_vault": true}, "inv": {}, "seed": 3}
	ok(G.validate(C2), "ch2 save validates")
	var C3 := C2.duplicate(true)
	C3.erase("pe")
	ok(not G.validate(C3), "ch2 save without S.pe does not validate")
	ok(G.report_keep(C2, "answer", "pe3_cure") and not G.report_keep(C2, "answer", "rn2_well"), "ch2 report: Chapter 2's answers only")
	ok(not G.report_keep(C2, "log", 0) and G.report_keep(C2, "log", 1), "ch2 report: Chapter 2's log lines only")
	ok(not G.report_keep(C2, "typed", "pe1_pell") and not G.report_keep(C2, "typed", "rn1_pell"), "ch2 report: typed answers in the game's own rows")
	var rep: Array = G.report(C2)
	var txt := JSON.stringify(rep)
	ok(txt.contains("PE3 Product of powers") and txt.contains("PE2 The zero exponent") and txt.contains("Growth charge: 1 of 6") and txt.contains("−2⁴ and (−2)⁴, for Pell")
		and txt.contains("3⁰ and 3⁻²") and txt.contains("Not yet (1 flares so far)") and txt.contains("the tower-yard gate ×1") and txt.contains("The hedge gap ×2"), "ch2 report rows: " + txt.substr(0, 200))
	ok(not txt.contains("rn2_well") and not txt.contains("frozen well"), "ch2 report leaves Chapter 1 out")
	var C1 := {"answers": {"rn2_well": {"tier": "first", "label": "x"}}, "flags": {}, "log": [{"day": 1, "text": "a"}]}
	ok(G.report_keep(C1, "answer", "rn2_well") and G.report_keep(C1, "log", 0) and G.report_keep(C1, "typed", "rn1_pell"), "ch1 report keeps everything of Chapter 1")
	ok(G.summary(C2).chapter == 2, "ch2 summary builds")
	ok(G.hud(C2)[0].label == "Chapter 2" and G.hud(C2)[2].value == Ch2.pip_text(Ch2.pips(C2)), "ch2 hud")
	ok(G.bubble("bram", C2) == "" and G.where("bram", C2) == null, "ch2 Bram not on the map before the boulder")
	# the title: Chapter 2 once Chapter 1 is done; with no save, a choice of where to start
	var t0: Array = G.title_buttons(null, [])
	ok(t0.size() == 4 and t0[1][1] == "game:ch2new" and t0[2][1] == "game:ch3new" and t0[3][1] == "game:ch4new", "title with no save offers Chapters 2, 3 and 4")
	var g1 := {"done": true, "S": {"flags": {}}}
	ok(G.title_buttons(g1, [["Continue", "continue", true], ["New game", "new"]])[1][1] == "game:ch2", "title after Chapter 1 offers Chapter 2")
	var g2 := {"done": false, "S": {"flags": {}}}
	ok(G.title_buttons(g2, [["Continue", "continue", true], ["New game", "new"]]).size() == 2, "title mid Chapter 1: Continue and New game only")
	ok(G.title_buttons({"done": false, "S": {"chapter": 2, "flags": {}}}, [1, 2]) == [1, 2], "title in Chapter 2: unchanged")
	ok((await G.title_pick("ch2", g1, false)) == g1 and int(g1.S.want_ch) == 2, "title pick: go on with the same save")
	return n_draws


## Chapter 3 (math9-realm-ch3-design-v1.md). Returns the number of Bridgecraft spot draws.
func _chapter3() -> int:
	var rc := func(typed: String, ans: String, traps := []) -> Dictionary: return Ch3.root_check(typed, ans, traps)
	# 1. Every answer is the design's (§5–§7), worked from the numbers.
	var want := {"stones": [Ch3.stones(), "11"], "back": [Ch3.back(), "144"], "floor": [Ch3.floor_side(), "12"], "negs": [Ch3.negs(), "-5"],
		"pen": [Ch3.pen(), "0.6"], "pen ⅗": [Ch3.pen(), "3/5"], "pen frac": [Ch3.pen_frac(), "3/4"], "one pen": [Ch3.pens_sum()[0], "5"], "pell's pen": [Ch3.pens_sum()[1], "7"],
		"9^½": [Ch3.half_power(), "3"]}
	for k in want:
		ok(Frac.eq(want[k][0], _fq(want[k][1])), "ch3 %s is %s, design says %s" % [k, Frac.text(want[k][0]), want[k][1]])
		ok(Frac.check(Frac.text(want[k][0]).replace("−", "-"), want[k][0]).ok, "ch3 %s: the answer reads back" % k)
	ok(Ch3.square_stacks() == [64, 121], "ch3 the square stacks are 64 and 121")
	ok(Ch3.raft_between() == [7, 8] and Frac.eq(Ch3.tenth([50, 1]), _fq("7.1")) and Ch3.root_float([50, 1]) > float(Ch3.RAFT_POSTS), "ch3 √50: between 7 and 8, 7.1, wider than the 7 m posts")
	ok(Ch3.raft_order() == ["√10", "3.5", "√15", "4", "√20"], "ch3 the rafts in order: " + str(Ch3.raft_order()))
	ok(Ch3.ladder() == "13" and Ch3.post() == "12" and Ch3.leg2() == "√84" and Frac.eq(Ch3.tenth([84, 1]), _fq("9.2")), "ch3 ladder 13, post 12, second post √84 ≈ 9.2")
	ok(Ch3.right_angled(Ch3.BEAMS[0]) and not Ch3.right_angled(Ch3.BEAMS[1]) and Ch3.right_angled(Ch3.BEAMS[2]), "ch3 beams: 6-8-10 and 9-12-15 right, 5-7-9 not")
	ok(not Ch3.right_angled([3, 4, 6]) and Ch3.right_angled([7, 24, 25]), "ch3 3-4-6 isn't right, 7-24-25 is")
	ok(Ch3.cable() == "15" and Ch3.cable2() == "17" and Ch3.plate_says() == 21 and Ch3.plate2_says() == 23, "ch3 cables 15 and 17; the plates 21 and 23")
	var tb := Ch3.tile_boxes()
	ok(tb[0][1] == 81 and tb[1][1] == 144 and tb[2][1] == 225 and tb[3][1] == 15 and Ch3.plate_box()[1] == 21, "ch3 the square-tiles boxes: 81, 144, 225, 15; the plate 21")
	ok(Ch3.STONE_STEPS[0][0] * Ch3.STONE_STEPS[0][0] == 49 and Ch3.STONE_STEPS[2][0] * Ch3.STONE_STEPS[2][0] == 81, "ch3 the lesson's patches: 7 and 9")

	# 2. The root box: every way to write a root, the tenth, both neighbours "close", the rest wrong; whole answers as usual.
	for t in ["√84", "sqrt 84", "sqrt(84)", "√(84)", "SQRT 84", "sqrt84", " √ 84 ", "9.2", "9.2 m", "√84 m"]:
		ok(rc.call(t, "√84").state == "right", "ch3 root box: \"%s\" is right for √84" % t)
	for t in ["9.1", "9.3", "9.17", "9.15"]:
		ok(rc.call(t, "√84").state == "close", "ch3 root box: \"%s\" is close for √84 (not a try)" % t)
	for t in ["9", "9.0", "9.4", "84", "√85", "42", "-9.2"]:
		ok(rc.call(t, "√84").state == "wrong", "ch3 root box: \"%s\" is wrong for √84" % t)
	for t in ["13", "√169", "13.0", "sqrt(169)"]:
		ok(rc.call(t, "13").state == "right", "ch3 root box: \"%s\" is right for 13" % t)
	for t in ["13.1", "12.9", "-13", "√170"]:
		ok(rc.call(t, "13").state == "wrong", "ch3 root box: \"%s\" is wrong (not close) for 13" % t)
	for t in ["", "abc", "√", "√(-4)", "sqrt(", "√x"]:
		ok(rc.call(t, "√84").state == "empty", "ch3 root box: \"%s\" doesn't read" % t)
	ok(rc.call("0.7", "0.7").state == "right" and rc.call("√0.49", "0.7").state == "right" and rc.call("7/10", "0.7").state == "right", "ch3 root box: 0.7, √0.49, 7/10")
	ok(rc.call("5/6", "5/6").state == "right" and rc.call("√(25/36)", "5/6").state == "right", "ch3 root box: 5/6 and √(25/36)")
	ok(Ch3.length_text("√84") == "√84 ≈ 9.2" and Ch3.length_text("13") == "13" and Ch3.length_text("0.7") == "0.7", "ch3 length text")

	# 3. Named errors: never the answer; each typed (as n or as its tenth) gives its own line; a named error comes before "close".
	var ans_of := {"sr1_stones": Ch3.stones(), "sr1_back": Ch3.back(), "sr1_floor": Ch3.floor_side(), "sr1_negs": Ch3.negs(), "sr4_pen": Ch3.pen(), "sr4_frac": Ch3.pen_frac()}
	var root_ans := {"sr2_raft": "√50", "sr3_ladder": Ch3.ladder(), "sr3_post": Ch3.post(), "sr3_leg": Ch3.leg2(), "sr3_rune_fix": Ch3.cable(), "sr4_rune_fix2": Ch3.cable2()}
	for k in Ch3.TRAPS:
		ok(ans_of.has(k) or root_ans.has(k), "ch3 traps %s belong to a check" % k)
		for t in Ch3.TRAPS[k]:
			ok(str(t[1]) != "", "ch3 %s: named error %s has a line" % [k, t[0]])
			if ans_of.has(k):
				var c := Frac.check(str(t[0]), ans_of[k])
				ok(not c.ok and not c.empty and not c.close, "ch3 %s: named error %s is judged wrong" % [k, t[0]])
			else:
				var r: Dictionary = rc.call(Ch3.spec_typed(str(t[0])), root_ans[k], Ch3.TRAPS[k])
				ok(r.state == "trap" and r.line == str(t[1]), "ch3 %s: named error %s gives its own line (%s)" % [k, t[0], r.state])
	for k in Ch3.FIX_TRAPS:
		for t in Ch3.FIX_TRAPS[k]:
			var r: Dictionary = rc.call(Ch3.spec_typed(str(t[0])), Ch3.fixes()[k], Ch3.FIX_TRAPS[k])
			ok(r.state == "trap" and r.line == str(t[1]), "ch3 %s: named error %s gives its own line" % [k, t[0]])
		ok(Ch3.FIX_WHY.has(k), "ch3 rune fix %s has a why line" % k)
	for pair in [["10.9", "sr3_ladder"], ["17.5", "sr3_post"], ["10.8", "sr3_leg"]]:   # the design's tenths of the √ named errors
		var r: Dictionary = rc.call(pair[0], root_ans[pair[1]], Ch3.TRAPS[pair[1]])
		ok(r.state == "trap", "ch3 %s: %s is the named error's tenth" % [pair[1], pair[0]])
	for pair in [["7.9", "sr3_rune_fix"], ["12.7", "sr4_rune_fix2"]]:
		ok(rc.call(pair[0], Ch3.fixes()[pair[1]], Ch3.FIX_TRAPS[pair[1]]).state == "trap", "ch3 %s: %s is the difference rooted" % [pair[1], pair[0]])
	var r7: Dictionary = rc.call("7", "√50", Ch3.TRAPS.sr2_raft)
	ok(r7.state == "trap" and r7.line.begins_with("Between 7 and 8"), "ch3 √50: 7 is a neighbouring tenth but its named error comes first")
	ok(rc.call("7.2", "√50", Ch3.TRAPS.sr2_raft).state == "close" and rc.call("7.07", "√50", Ch3.TRAPS.sr2_raft).state == "close", "ch3 √50: 7.2 and 7.07 are close")
	ok(Frac.eq(_fq(Ch3.TRAPS.sr1_floor[0][0]), Frac.neg(Ch3.floor_side())), "ch3 the floor's −12 is the negative root")

	# 4. Questions: one right option each, every wrong option explains itself; no wrong option's value is the answer.
	for q in [Ch3.ASK_LESSON, Ch3.ASK_PLUSMINUS, Ch3.ASK_NEG_ROOT, Ch3.ASK_WHICH, Ch3.ASK_FIT, Ch3.ASK_IRRATIONAL, Ch3.ASK_WHYROOT, Ch3.ASK_BEAMS,
			Ch3.ASK_PREDICT, Ch3.ASK_TRIPLE, Ch3.ASK_WHYSUB, Ch3.ASK_SUM, Ch3.ASK_HALF, Ch3.ASK_RUNE_PREDICT, Ch3.ASK_RUNE_EXPLAIN]:
		var n := 0
		for o in q.opts:
			n += 1 if o[1] else 0
			if not o[1]:
				ok(str(o[2]) != "", "ch3 every wrong option explains itself: " + str(o[0]))
		ok(n == 1, "ch3 exactly one right option: " + q.text)
	var wv := {"lesson": 7.0, "plusminus": 12.0, "fit": sqrt(50.0), "whyroot": 13.0, "sum": 5.0, "half": 3.0, "rune_predict": 15.0, "rune_explain": 15.0, "whysub": sqrt(84.0)}
	for k in wv:
		for v in Ch3.WRONG_VALUES[k]:
			ok(not is_equal_approx(Frac.to_float(_fq(v)), float(wv[k])), "ch3 %s wrong option value %s isn't the answer" % [k, v])
	for k in ["floor", "raft", "ladder", "footings", "pens"]:
		ok(Ch3.HINT.has(k) and Ch3.WHY.has(k) and Ch3.PRAISE.has(k), "ch3 %s has a hint, a why line and praise" % k)

	# 5. Second looks (§8.1): every variant's answer and named errors from the design's table; none is the answer.
	var table := {"sr1_floor": {"A": "13", "B": "15", "C": "20"}, "sr2_raft": {"A": "√20", "B": "√80", "C": "√30"}, "sr3_ladder": {"A": "10", "B": "41", "C": "17"},
		"sr3_post": {"A": "12", "B": "24", "C": "8"}, "sr4_pen": {"A": "0.7", "B": "5/6", "C": "1.2"}}
	var tenths := {"sr2_raft": {"A": "4.5", "B": "8.9", "C": "5.5"}}
	var errs := {"sr1_floor": {"A": ["84.5", "-13"], "B": ["112.5", "-15"], "C": ["200", "-20"]},
		"sr2_raft": {"A": ["10", "4", "5"], "B": ["40", "8", "9"], "C": ["15", "5", "6"]},
		"sr3_ladder": {"A": ["14", "100"], "B": ["49", "1681"], "C": ["23", "289"]},
		"sr3_post": {"A": ["8", "144", "√194"], "B": ["18", "576", "√674"], "C": ["4", "64", "√136"]},
		"sr4_pen": {"A": ["0.07"], "B": ["5/36", "25/6"], "C": ["0.12"]}}
	var err_tenths := {"sr3_post": {"A": "13.9", "B": "26.0", "C": "11.7"}}
	for k in table:
		ok(Ch3.LOOK_GIVER.has(k) and Ch3.LOOK_NAME.has(k) and Ch3.PIP_KEYS.has(k) and Ch3.LOOK_QUEST.has(k), "ch3 %s has a giver, a name, a pip and a quest" % k)
		for v in Ch3.VARIANTS:
			var a := Ch3.look_answer(k, v)
			ok(Ch3.matches(Ch3.read(a), table[k][v]) and Ch3.matches(Ch3.read(table[k][v]), a), "ch3 %s %s is %s, design says %s" % [k, v, a, table[k][v]])
			ok(str(Ch3.LOOK_PROMPT.get(k + v, "")) != "" and Ch3.look_why(k, v) != "", "ch3 %s %s has a prompt and a why line" % [k, v])
			if tenths.has(k):
				ok(Frac.eq(Ch3.tenth(Ch3.radicand(a)), _fq(tenths[k][v])) and rc.call(tenths[k][v], a).state == "right", "ch3 %s %s: the tenth %s" % [k, v, tenths[k][v]])
			var tr := Ch3.look_traps(k, v)
			ok(tr.size() == errs[k][v].size(), "ch3 %s %s: %d named errors" % [k, v, errs[k][v].size()])
			for i in tr.size():
				ok(Ch3.matches(Ch3.read(str(tr[i][0])), errs[k][v][i]), "ch3 %s %s: named error %s is %s" % [k, v, tr[i][0], errs[k][v][i]])
				ok(not Ch3.matches(Ch3.read(str(tr[i][0])), a), "ch3 %s %s: named error %s isn't the answer" % [k, v, tr[i][0]])
				ok(str(tr[i][1]) != "", "ch3 %s %s: named error has a line" % [k, v])
				if Ch3.LOOK_ROOT.has(k):
					var r: Dictionary = rc.call(Ch3.spec_typed(str(tr[i][0])), a, tr)
					ok(r.state == "trap" and r.line == str(tr[i][1]), "ch3 %s %s: %s gives its own line (%s)" % [k, v, tr[i][0], r.state])
				else:
					var c := Frac.check(str(tr[i][0]), Ch3.F(a))
					ok(not c.ok and not c.empty and not c.close, "ch3 %s %s: %s is judged wrong" % [k, v, tr[i][0]])
			if err_tenths.has(k):
				var r2: Dictionary = rc.call(err_tenths[k][v], a, tr)
				ok(r2.state == "trap" and r2.line == Ch3.L_POST_ADD, "ch3 %s %s: %s (the added squares' tenth) is the named error" % [k, v, err_tenths[k][v]])
	ok(rc.call("9", "√80", Ch3.look_traps("sr2_raft", "B")).line == Ch3.L_RAFT_HIGH, "ch3 raft B: 9 (also a neighbouring tenth) gets its named error")

	# 6. Bridgecraft seeds: the answer fits; one unit (or, irrational, two tenths) either side is too short / too long;
	#    the neighbouring tenths are close; a + b is too long with its own line; c² unrooted has its line.
	var n_draws := 0
	var irr_n := 0
	var free_n := 0
	var kinds := {}
	for sid in Ch3.SPOTS:
		for seed in 300:
			var visit := seed % 6
			var nums := Ch3.spot_numbers(sid, visit, seed)
			n_draws += 1
			var ans := str(nums.answer)
			var val := Ch3.spec_value(ans)
			kinds[nums.kind] = true
			if visit == 0:
				ok(nums.kind == Ch3.SPOTS[sid].kind, "%s: the first visit is the spot's kind" % sid)
			if Ch3.SPOTS[sid].get("irr", false):
				ok(Ch3.irrational(ans), "%s: always an irrational seed" % sid)
			else:
				free_n += 1
				irr_n += 1 if Ch3.irrational(ans) else 0
			ok(Ch3.irrational(ans) == bool(nums.irr), "%s: irr matches the answer (%s)" % [sid, ans])
			var right: Dictionary = rc.call(Ch3.spec_typed(ans), ans)
			ok(right.state == "right" and Ch3.spot_judge(nums, right.inp) == "" and Ch3.spot_side(nums, right.inp) == 0, "%s: the answer %s fits" % [sid, ans])
			match str(nums.kind):
				"span":
					ok(Frac.eq(Ch3.radicand(ans), [nums.a * nums.a + nums.b * nums.b, 1]), "%s: span a² + b²" % sid)
					var ab := Ch3.read(str(nums.a + nums.b))
					ok(Ch3.spot_judge(nums, ab) == Ch3.L_CORNER and Ch3.spot_side(nums, ab) == 1, "%s: a + b is walking round the corner, too long" % sid)
				"drop":
					ok(Frac.eq(Ch3.radicand(ans), [nums.c * nums.c - nums.a * nums.a, 1]) and nums.a < nums.c, "%s: drop c² − a²" % sid)
					ok(Ch3.spot_side(nums, Ch3.read(str(nums.c + nums.a))) == 1, "%s: the sides added are too long" % sid)
				"deck":
					ok(Frac.eq(Ch3.radicand(ans), nums.area), "%s: deck side² is the area" % sid)
			if not nums.irr and str(nums.kind) != "deck":
				ok(val <= 40.0 and is_equal_approx(val, roundf(val)), "%s: a triple's length, at most 40" % sid)
			var step := 0.2 if Ch3.irrational(ans) else (0.1 if str(nums.kind) == "deck" else 1.0)
			var tv := float(round(val * 10.0)) / 10.0 if Ch3.irrational(ans) else val
			var lo := Ch3.read("%.2f" % (tv - step))
			var hi := Ch3.read("%.2f" % (tv + step))
			ok(Ch3.spot_side(nums, lo) == -1 and Ch3.spot_judge(nums, lo).contains("Too short"), "%s: %s is too short for %s" % [sid, "%.2f" % (tv - step), ans])
			ok(Ch3.spot_side(nums, hi) == 1 and Ch3.spot_judge(nums, hi).contains("Too long"), "%s: %s is too long for %s" % [sid, "%.2f" % (tv + step), ans])
			if Ch3.irrational(ans):
				for d in [-0.1, 0.1]:
					ok(rc.call("%.1f" % (tv + d), ans).state == "close", "%s: the neighbouring tenth %.1f is close" % [sid, tv + d])
				ok(rc.call(_tenth_s(tv), ans).state == "right", "%s: the tenth %s fits" % [sid, _tenth_s(tv)])
			var rad := Ch3.radicand(ans)
			if not is_equal_approx(Frac.to_float(rad), val):
				var j := Ch3.spot_judge(nums, Ch3.read(Frac.dec_text(rad).replace("−", "-")))
				ok(j == Ch3.L_UNROOTED or j == Ch3.L_CORNER, "%s: c² left unrooted (%s)" % [sid, j])
			var bw: Dictionary = Ch3.root_check(Ch3.spot_bot_wrong(nums), ans, [], func(inp): return Ch3.spot_judge(nums, inp))
			ok(bw.state == "wrong" and str(bw.line) != "", "%s: the test player's wrong length is judged (%s for %s)" % [sid, Ch3.spot_bot_wrong(nums), ans])
			ok(Ch3.spot_prompt(nums) != "" and Ch3.spot_reveal(nums).contains(Ch3.length_text(ans)), "%s: prompt and reveal" % sid)
	ok(kinds.has("span") and kinds.has("drop") and kinds.has("deck"), "ch3 all three kinds are drawn")
	var share := float(irr_n) / float(free_n)
	ok(share > 0.22 and share < 0.45, "ch3 about one seed in three is irrational (%.2f)" % share)
	var sp := {"kind": "span", "a": 6, "b": 8, "c": 0, "area": [0, 1], "irr": false, "answer": "10"}
	ok(Ch3.spot_prompt(sp) == "The ledge is 6 m up and 8 m across. How long a beam?" and Ch3.spot_reveal(sp) == "Orrin's voice: \"10. Square, add, then one root.\"", "ch3 span words")
	ok(Ch3.spot_judge(sp, Ch3.read("9")) == Ch3.L_SHORT and Ch3.spot_judge(sp, Ch3.read("11")) == Ch3.L_LONG_SPAN and Ch3.spot_judge(sp, Ch3.read("14")) == Ch3.L_CORNER
		and Ch3.spot_judge(sp, Ch3.read("100")) == Ch3.L_UNROOTED, "ch3 span: 9 short, 11 overhangs, 14 round the corner, 100 unrooted")
	var dp := {"kind": "drop", "a": 5, "b": 0, "c": 13, "area": [0, 1], "irr": false, "answer": "12"}
	ok(Ch3.spot_judge(dp, Ch3.read("11")) == Ch3.L_SHORT_DROP and Ch3.spot_judge(dp, Ch3.read("13")) == Ch3.L_LONG and Ch3.spot_reveal(dp).ends_with("Square, take away, then one root.\""), "ch3 drop words")
	var dk := {"kind": "deck", "a": 0, "b": 0, "c": 0, "area": [49, 100], "irr": false, "answer": "0.7"}
	ok(Ch3.spot_prompt(dk) == "A square landing of 0.49 m² fits the gap. How long is its side?", "ch3 deck words")

	# 7. The charge: five pips from first tries, marks and second looks, never above five; the lock; the gorge wall's five.
	var S := {"answers": {}, "flags": {}, "sr": {"spot_pips": 0, "rings_right": 0, "looks": {}}}
	ok(Ch3.pips(S) == 0 and Ch3.PIPS == 5 and Ch3.PIP_KEYS.size() == 5, "ch3 five pips, none yet")
	for k in Ch3.PIP_KEYS:
		S.answers[k] = {"tier": "first"}
	ok(Ch3.pips(S) == 5 and Ch3.pip_text(5) == "●●●●●", "ch3 five first tries, five pips")
	S.sr.spot_pips = 2
	ok(Ch3.pips(S) == 5, "ch3 never above five")
	S.answers.sr2_raft.tier = "second"
	S.answers.sr4_pen.tier = "later"
	S.sr.spot_pips = 1
	ok(Ch3.pips(S) == 4 and Ch3.pip_text(4) == "●●●●○", "ch3 3 first tries + 1 mark = 4")
	ok(not Ch3.look_open(S, "sr2_raft", "2026-11-15"), "ch3 no second looks before the bridge is built")
	S.flags.rune3_broken = true
	ok(Ch3.look_open(S, "sr2_raft", "2026-11-15") and not Ch3.look_open(S, "sr1_floor", "2026-11-15"), "ch3 a missed pip opens a look once the bridge is built")
	Ch3.look_result(S, "sr2_raft", "A", "later", "2026-11-15")
	ok(not Ch3.look_open(S, "sr2_raft", "2026-11-15") and Ch3.look_variant(S, "sr2_raft") == "B", "ch3 a miss locks; next is B")
	S.sr.rings_right = 1
	ok(Ch3.look_open(S, "sr2_raft", "2026-11-15"), "ch3 a Bridgecraft mark opens it")
	Ch3.look_result(S, "sr2_raft", "B", "second", "2026-11-15")
	ok(Ch3.look_open(S, "sr2_raft", "2026-11-16") and not Ch3.look_open(S, "sr2_raft", "2026-11-15"), "ch3 a later date opens it")
	Ch3.look_result(S, "sr2_raft", "C", "first", "2026-11-16")
	ok(Ch3.look_passed(S, "sr2_raft") and Ch3.look_pips(S) == 1 and Ch3.pips(S) == 5, "ch3 right first time: a pip back, five")
	ok(S.answers.sr2_raft.tier == "second" and Ch3.look_text(S, "sr2_raft").ends_with("recharged on a second look (variant C, try 1)"), "ch3 the first try stays on the report")

	# 8. The report, the save, the title.
	for c in Ch3.CODES:
		for k in c[2]:
			ok(Ch3.LABEL.has(k), "ch3 %s has a report label" % k)
	ok(Ch3.label("sr1_floor") == "SR1 · √144 on the floor" and Ch3.label("rune3_predict") == "Predicted the cable" and Ch3.label("sr4_rune_fix2") == "SR4 · The 8–15 cable", "ch3 labels")
	ok(not Ch3.keys().has("sr4_half") and not Ch3.keys().has("pe3_cure"), "ch3 9^½ is not recorded")
	var G = load("res://games/realm/game.gd").new()
	var C3 := {"answers": {"sr1_floor": {"tier": "first", "label": "x"}, "sr3_ladder": {"tier": "second", "label": "x"}, "pe3_cure": {"tier": "first", "label": "x"},
			"rune3_predict": {"tier": "first", "label": "x"}, "sr3_rune_fix": {"tier": "later", "label": "x"}},
		"typed": {"sr1_pell": {"prompt": "p", "text": "t"}, "pe1_pell": {"prompt": "p", "text": "t"}}, "log": [{"day": 1, "text": "ch2"}, {"day": 1, "text": "ch3"}],
		"rn": {"gate_wait": -1, "rune_stage": 1, "rune_losses": 0, "spot_visits": {}, "spot_pips": 0, "spot_first": 0, "spots_used": {}},
		"pe": {"gate_wait": -1, "rune_stage": 1, "rune_losses": 0, "spot_visits": {}, "spot_pips": 0, "spot_first": 0, "spots_used": {}, "looks": {}},
		"sr": {"gate_wait": -1, "rune_stage": 3, "rune_losses": 1, "spot_visits": {}, "spot_pips": 0, "spot_first": 0, "spots_used": {"bridge_race": 2},
			"rings_right": 0, "looks": {}, "balance_used": {"spot_pond": 1}, "growth_used": {"growth_hedge": 1}, "log_from": 1}, "chapter": 3,
		"flags": {"ch2": true, "ch3": true, "sigil3": true, "at_bridge3": true}, "inv": {}, "seed": 3}
	ok(G.validate(C3), "ch3 save validates")
	var C4 := C3.duplicate(true)
	C4.erase("sr")
	ok(not G.validate(C4), "ch3 save without S.sr does not validate")
	ok(G.report_keep(C3, "answer", "sr1_floor") and not G.report_keep(C3, "answer", "pe3_cure"), "ch3 report: Chapter 3's answers only")
	ok(not G.report_keep(C3, "log", 0) and G.report_keep(C3, "log", 1) and not G.report_keep(C3, "typed", "sr1_pell"), "ch3 report: log from Chapter 3; typed in its own rows")
	var txt := JSON.stringify(G.report(C3))
	ok(txt.contains("SR1 Perfect squares and principal square roots") and txt.contains("√144 on the floor: first try") and txt.contains("Bridgecraft charge: 1 of 5")
		and txt.contains("What √ means, for Pell") and txt.contains("Not yet (1 flares so far)") and txt.contains("The race crossing ×2")
		and txt.contains("the mill pond ×1") and txt.contains("The hedge gap ×1") and txt.contains("The 9–12 cable"), "ch3 report rows: " + txt.substr(0, 300))
	ok(not txt.contains("pe3_cure") and not txt.contains("Product of powers"), "ch3 report leaves Chapter 2 out")
	ok(G.summary(C3).chapter == 3 and G.hud(C3)[0].label == "Chapter 3" and G.hud(C3)[2].label == "Bridgecraft", "ch3 summary and hud")
	ok(G.where("mags", C3) == null and G.where("bram", C3) == null, "ch3 Mags and Bram not on the map before their quests")
	var g2 := {"done": true, "S": {"chapter": 2, "flags": {}}}
	var tb3: Array = G.title_buttons(g2, [["Continue", "continue", true], ["New game", "new"]])
	ok(tb3[1][1] == "game:ch3" and tb3[1][0] == "Go on to Chapter 3", "title after Chapter 2 offers Chapter 3")
	ok(G.title_buttons({"done": true, "S": {"chapter": 3, "flags": {}}}, [1, 2])[1][1] == "game:ch4", "title after Chapter 3 offers Chapter 4")
	ok(G.title_buttons({"done": true, "S": {"flags": {}}}, [1, 2])[1][1] == "game:ch2", "title after Chapter 1 still offers Chapter 2")
	ok((await G.title_pick("ch3", g2, false)) == g2 and int(g2.S.want_ch) == 3, "title pick: go on to Chapter 3 with the same save")
	ok((await G.title_pick("ch3new", null, false)) == null and G._want_chapter == 3, "title pick: start at Chapter 3")
	var look: Dictionary = G.my_look({"flags": {"hat": "emberdale"}}, {"skin": 1})
	ok(look.wear.hat == "emberdale" and look.model == G.HERO and not G.my_look({"flags": {}}, {"skin": 1}).has("wear"), "ch3 the hat is worn once chosen")
	return n_draws


# Chapter 4 (math9-realm-ch4-design-v1.md): every answer, the equation box, the named errors, the questions, the second
# looks, the Pathsight seeds, the charge, and the report labels. game.gd is not wired yet, so this is the data layer alone.
func _chapter4() -> int:
	var rc := func(m: String, b: String, ans: Array, traps: Array) -> Dictionary: return Ch4.eq_check(m, b, ans, traps)
	# 1. Every answer is the design's (§5–§7), worked from the numbers.
	var want := {"basin": [Ch4.basin(), "34"], "lock full": [Ch4.lock_full(), "9"], "market rate": [Ch4.market_rate(), "0.15"],
		"market when": [Ch4.market_when(), "8"], "ramp": [Ch4.ramp(), "0.25"], "down": [Ch4.ramp_down(), "-0.75"],
		"switch": [Ch4.ramp_switch(), "-0.4"], "cistern": [Ch4.cistern_empty(), "4"], "ferry week": [Ch4.ferry_week(), "13"],
		"ferry same": [Ch4.ferry_same(), "5"], "rune hours": [Ch4.rune_hours(), "10"]}
	for k in want:
		ok(Frac.eq(want[k][0], _fq(want[k][1])), "ch4 %s is %s, design says %s" % [k, Frac.text(want[k][0]), want[k][1]])
	ok(Frac.eq(Ch4.lock_rule()[0], _fq("0.5")) and Frac.eq(Ch4.lock_rule()[1], _fq("1.5")), "ch4 lock rule [0.5, 1.5]")
	ok(Frac.eq(Ch4.cistern_rule()[0], _fq("-0.5")) and Frac.eq(Ch4.cistern_rule()[1], _fq("4")), "ch4 cistern rule [−0.5, 4]")
	ok(Frac.eq(Ch4.ferry_rule()[0], _fq("1")) and Frac.eq(Ch4.ferry_rule()[1], _fq("5")), "ch4 ferry rule [1, 5]")
	ok(Frac.eq(Ch4.rune_fix2()[0], _fq("0.3")) and Frac.eq(Ch4.rune_fix2()[1], _fq("0.2")), "ch4 rune fix2 [0.3, 0.2]")
	ok(Ch4.pair_text([_fq("0.5"), _fq("1.5")], ["d", "t"]) == "d = 0.5t + 1.5", "ch4 pair text")
	ok(Ch4.pair_text([_fq("-0.5"), _fq("-4")], ["d", "t"]) == "d = −0.5t − 4", "ch4 pair text, negative start")
	ok(Ch4.pair_text([_fq("1"), _fq("5")], ["C", "n"]) == "C = 1n + 5", "ch4 pair text, whole slope")

	# 2. The equation box: equivalent forms right; unreadable empty; named errors before wrong.
	for t in [["0.5", "1.5"], ["1/2", "1.5"], ["0.5", "1 1/2"], ["0.50", "1.50"], [" 0.5 ", " 1.5 "]]:
		ok(rc.call(t[0], t[1], Ch4.lock_rule(), []).state == "right", "ch4 eq: \"%s\", \"%s\" is right" % [t[0], t[1]])
	for t in [["", "1.5"], ["abc", "1.5"], ["0.5", ""], ["1/3??", "1.5"]]:
		ok(rc.call(t[0], t[1], Ch4.lock_rule(), []).state == "empty", "ch4 eq: \"%s\", \"%s\" doesn't read" % [t[0], t[1]])
	ok(rc.call("1.5", "0.5", Ch4.lock_rule(), Ch4.LOCK_EQ_TRAPS).state == "trap" and rc.call("1.5", "0.5", Ch4.lock_rule(), Ch4.LOCK_EQ_TRAPS).line == str(Ch4.LOCK_EQ_TRAPS[0][1]), "ch4 eq: the swap gives its own line")
	ok(rc.call("0.5", "2", Ch4.lock_rule(), []).state == "wrong", "ch4 eq: a plain wrong pair")

	# 3. Named errors: never the answer; each gives its own line.
	var val_ans := {"lr1_basin": Ch4.basin(), "lr1_full": Ch4.lock_full(), "lr2_rate": Ch4.market_rate(), "lr2_when": Ch4.market_when(),
		"lr2_ramp": Ch4.ramp(), "lr2_down": Ch4.ramp_down(), "lr2_switch": Ch4.ramp_switch(), "lr3_empty": Ch4.cistern_empty(),
		"lr4_week": Ch4.ferry_week(), "lr4_same": Ch4.ferry_same()}
	var val_tr := {"lr1_basin": Ch4.BASIN_TRAPS, "lr1_full": Ch4.LOCK_FULL_TRAPS, "lr2_rate": Ch4.MARKET_RATE_TRAPS,
		"lr2_when": Ch4.MARKET_WHEN_TRAPS, "lr2_ramp": Ch4.RAMP_TRAPS, "lr2_down": Ch4.RAMP_DOWN_TRAPS, "lr2_switch": Ch4.SWITCH_TRAPS,
		"lr3_empty": Ch4.CISTERN_EMPTY_TRAPS, "lr4_week": Ch4.FERRY_WEEK_TRAPS, "lr4_same": Ch4.FERRY_SAME_TRAPS}
	for k in val_tr:
		for t in val_tr[k]:
			ok(str(t[1]) != "", "ch4 %s: named error %s has a line" % [k, t[0]])
			var c := Frac.check(str(t[0]), val_ans[k])
			ok(not c.ok and not c.empty and not c.close, "ch4 %s: named error %s is judged wrong" % [k, t[0]])
	var eq_ans := {"lr1_rule": Ch4.lock_rule(), "lr3_findb": Ch4.cistern_rule(), "lr4_rule": Ch4.ferry_rule(), "rune4_fix2": Ch4.rune_fix2()}
	var eq_tr := {"lr1_rule": Ch4.LOCK_EQ_TRAPS, "lr3_findb": Ch4.CISTERN_EQ_TRAPS, "lr4_rule": Ch4.FERRY_EQ_TRAPS, "rune4_fix2": Ch4.RUNE_FIX2_EQ_TRAPS}
	for k in eq_tr:
		for t in eq_tr[k]:
			ok(not (Frac.eq(_fq(str(t[0][0])), eq_ans[k][0]) and Frac.eq(_fq(str(t[0][1])), eq_ans[k][1])), "ch4 %s: the pair trap isn't the answer" % k)
			var r: Dictionary = rc.call(str(t[0][0]), str(t[0][1]), eq_ans[k], eq_tr[k])
			ok(r.state == "trap" and r.line == str(t[1]), "ch4 %s: named error %s gives its own line (%s)" % [k, t[0], r.state])

	# 4. Questions: one right option each, every wrong option explains itself.
	for q in [Ch4.ASK_LESSON, Ch4.ASK_DEPENDS, Ch4.ASK_LINEAR, Ch4.ASK_UPPER, Ch4.ASK_UNITS, Ch4.ASK_AGAIN, Ch4.ASK_STEEPER,
			Ch4.ASK_TYPES, Ch4.ASK_READ, Ch4.ASK_INTERCEPTS, Ch4.ASK_DIRECT, Ch4.ASK_THREE, Ch4.ASK_PREDICT, Ch4.ASK_EXPLAIN]:
		var n := 0
		for o in q.opts:
			n += 1 if o[1] else 0
			if not o[1]:
				ok(str(o[2]) != "", "ch4 every wrong option explains itself: " + str(o[0]))
		ok(n == 1, "ch4 exactly one right option: " + q.text)
	for k in ["locks", "market", "ramps", "cistern", "ferries"]:
		ok(Ch4.HINT.has(k) and Ch4.WHY.has(k) and Ch4.PRAISE.has(k), "ch4 %s has a hint, a why line and praise" % k)

	# 5. Second looks (§8.1): every variant's answer and named errors; none is the answer.
	for k in Ch4.LOOK_GIVER:
		ok(Ch4.LOOK_NAME.has(k) and Ch4.LOOK_QUEST.has(k) and Ch4.PIP_KEYS.has(k), "ch4 %s has a giver, a name and a pip" % k)
		for v in Ch4.VARIANTS:
			var a = Ch4.look_answer(k, v)
			ok(str(Ch4.LOOK_PROMPT.get(k + v, "")) != "" and Ch4.look_why(k, v) != "", "ch4 %s %s has a prompt and a why line" % [k, v])
			for t in Ch4.look_traps(k, v):
				ok(str(t[1]) != "", "ch4 %s %s: named error has a line" % [k, v])
				if Ch4.LOOK_EQ.has(k):
					ok(not (Frac.eq(_fq(str(t[0][0])), a[0]) and Frac.eq(_fq(str(t[0][1])), a[1])), "ch4 %s %s: named error %s isn't the answer" % [k, v, t[0]])
					var r: Dictionary = rc.call(str(t[0][0]), str(t[0][1]), a, Ch4.look_traps(k, v))
					ok(r.state == "trap" and r.line == str(t[1]), "ch4 %s %s: %s gives its own line (%s)" % [k, v, t[0], r.state])
				else:
					var c := Frac.check(str(t[0]), a)
					ok(not c.ok and not c.empty and not c.close, "ch4 %s %s: %s is judged wrong" % [k, v, t[0]])
	ok(Ch4.look_traps("lr1_rule", "B").size() == 1 and Ch4.look_traps("lr4_rule", "C").size() == 1, "ch4 B-lock and C-ferry drop the trap that would equal the answer")

	# 6. Pathsight seeds: valid answers, whole counts and minutes; about one Rule seed in three negative; all three kinds drawn.
	var n_draws := 0
	var neg_n := 0
	var rule_n := 0
	var kinds := {}
	for sid in Ch4.SPOTS:
		for seed in 300:
			var visit := seed % 6
			var nums := Ch4.spot_numbers(sid, visit, seed)
			n_draws += 1
			kinds[nums.kind] = true
			if visit == 0:
				ok(nums.kind == Ch4.SPOTS[sid].kind, "%s: the first visit is the spot's kind" % sid)
			ok(Ch4.spot_prompt(nums) != "" and Ch4.spot_reveal(nums) != "" and Ch4.spot_wrong(nums) != "", "%s: prompt, reveal and wrong line" % sid)
			match str(nums.kind):
				"ahead":
					ok(Frac.eq(nums.answer, Frac.add(nums.s, Frac.mul(nums.r, [int(nums.n), 1]))) and nums.answer[1] == 1, "%s: ahead s + r·n, whole" % sid)
				"when":
					ok(Frac.eq(nums.answer, Frac.div(nums.s, nums.r)) and nums.answer[1] == 1, "%s: when s ÷ r, whole" % sid)
				"rule":
					rule_n += 1
					neg_n += 1 if Frac.lt(nums.m, [0, 1]) else 0
					ok(Frac.eq(nums.y1, Frac.add(Frac.mul(nums.m, [int(nums.x1), 1]), nums.b)) and Frac.eq(nums.y2, Frac.add(Frac.mul(nums.m, [int(nums.x2), 1]), nums.b)), "%s: rule marks on the line" % sid)
					ok(Frac.eq(nums.answer[0], nums.m) and Frac.eq(nums.answer[1], nums.b), "%s: rule answer is [m, b]" % sid)
	ok(kinds.has("ahead") and kinds.has("when") and kinds.has("rule"), "ch4 all three kinds are drawn")
	var share := float(neg_n) / float(rule_n)
	ok(share > 0.15 and share < 0.5, "ch4 about one Rule seed in three negative (%.2f)" % share)

	# 7. The charge: five pips from first tries, spots and second looks, never above five.
	var S := {"answers": {}, "flags": {}, "lr": {"spot_pips": 0, "spots_done": 0, "looks": {}}}
	ok(Ch4.pips(S) == 0 and Ch4.PIPS == 5 and Ch4.PIP_KEYS.size() == 5, "ch4 five pips, none yet")
	for k in Ch4.PIP_KEYS:
		S.answers[k] = {"tier": "first"}
	ok(Ch4.pips(S) == 5 and Ch4.pip_text(5) == "●●●●●", "ch4 five first tries, five pips")
	S.lr.spot_pips = 2
	ok(Ch4.pips(S) == 5, "ch4 never above five")
	S.answers.lr2_rate.tier = "second"
	S.answers.lr4_rule.tier = "later"
	S.lr.spot_pips = 1
	ok(Ch4.pips(S) == 4 and Ch4.pip_text(4) == "●●●●○", "ch4 3 first tries + 1 spot = 4")
	ok(not Ch4.look_open(S, "lr2_rate", "2026-11-15"), "ch4 no second looks before the rune is broken")
	S.flags.rune4_broken = true
	ok(Ch4.look_open(S, "lr2_rate", "2026-11-15") and not Ch4.look_open(S, "lr1_rule", "2026-11-15"), "ch4 a missed pip opens a look once the rune is broken")
	Ch4.look_result(S, "lr2_rate", "A", "later", "2026-11-15")
	ok(not Ch4.look_open(S, "lr2_rate", "2026-11-15") and Ch4.look_variant(S, "lr2_rate") == "B", "ch4 a miss locks; next is B")
	S.lr.spots_done = 1
	ok(Ch4.look_open(S, "lr2_rate", "2026-11-15"), "ch4 a Pathsight spot opens it")
	Ch4.look_result(S, "lr2_rate", "B", "second", "2026-11-15")
	ok(Ch4.look_open(S, "lr2_rate", "2026-11-16") and not Ch4.look_open(S, "lr2_rate", "2026-11-15"), "ch4 a later date opens it")
	Ch4.look_result(S, "lr2_rate", "C", "first", "2026-11-16")
	ok(Ch4.look_passed(S, "lr2_rate") and Ch4.look_pips(S) == 1 and Ch4.pips(S) == 5, "ch4 right first time: a pip back, five")

	# 8. The report labels.
	for c in Ch4.CODES:
		for k in c[2]:
			ok(Ch4.LABEL.has(k), "ch4 %s has a report label" % k)
	ok(Ch4.label("lr1_rule") == "LR1 · The lock's rule" and Ch4.label("rune4_fix") == "LR3 · The Greyrush hours" and Ch4.label("lr4_week") == "LR4 · Cheaper ferry for 8 crossings", "ch4 labels")
	ok(Ch4.keys().has("lr1_rule") and Ch4.keys().has("rune4_why") and Ch4.keys().has("lr1_roan"), "ch4 keys include the typed ones")
	ok(Ch4.code_of("rune4_explain") == "LR2 + LR3" and Ch4.code_of("rune4_fix2") == "LR2 + LR3" and Ch4.code_of("lr2_when") == "LR2", "ch4 the rune rows are under LR2 + LR3")

	# 9. The rune's two lines meet the 4.1 m wall at hour 10 and hour 37; a rounded 20/3 gets the run-over-rise line.
	var wall: Array = _fq(Ch4.RUNE_WALL)
	ok(Frac.eq(Frac.add(Frac.mul(_fq(str(Ch4.RUNE_TRUE[0])), [10, 1]), _fq(str(Ch4.RUNE_TRUE[1]))), wall), "ch4 0.4 × 10 + 0.1 is the 4.1 m wall")
	ok(Frac.eq(Frac.add(Frac.mul(_fq(str(Ch4.RUNE_PLATE[0])), [37, 1]), _fq(str(Ch4.RUNE_PLATE[1]))), wall), "ch4 0.1 × 37 + 0.4 is the 4.1 m wall")
	ok(Frac.eq(Ch4.rune_hours(), _fq("10")), "ch4 the true line reaches the wall at hour 10")
	ok(Ch4.market_rate_judge(_fq("6.7")) == str(Ch4.MARKET_RATE_TRAPS[2][1]), "ch4 6.7 gets the 20/3 line")
	ok(Ch4.market_rate_judge(_fq("6.667")) == str(Ch4.MARKET_RATE_TRAPS[2][1]), "ch4 6.667 gets the 20/3 line")
	for v in ["0.15", "6.5", "4"]:
		ok(Ch4.market_rate_judge(_fq(v)) == "", "ch4 %s is not a rounded 20/3" % v)
	var slope_has := false
	for tr in Ch4.RUNE_SLOPE_TRAPS:
		if str(tr[0]) == "0.5":
			slope_has = true
	ok(str(Ch4.RUNE_SLOPE_TRAPS[0][0]) == "0.1" and slope_has, "ch4 the rune slope traps keep 0.1 first and add 0.5")
	return n_draws


static func _tenth_s(v: float) -> String:
	return "%.1f" % v


## The report's "What I decided" rows: each log line carries the name of the quest or scene it came from (T-043).
func _log_names() -> void:
	const Story = preload("res://engine/core/story.gd")
	var L := {"day": 2, "log": []}
	Story.log_line(L, "a")
	Story.log_line(L, "b", "The moss tally")
	ok(not L.log[0].has("label") and L.log[1].label == "The moss tally", "log: a label is stored only when given")
	var G = load("res://games/realm/game.gd").new()
	var T = load("res://engine/town.gd").new()
	T.D = G
	ok(T._log_name({"day": 3, "text": "old"}) == "Part 3", "log: an old Realm line with no label reads Part 3")
	ok(T._log_name({"day": 3, "text": "x", "label": "The seed vault"}) == "The seed vault", "log: a label names the row")
	T.D = RefCounted.new()
	ok(T._log_name({"day": 4, "text": "x"}) == "Day 4", "log: a game with no log_unit and no label reads Day 4")
	T.free()
	for st in G.steps():
		var n := str(st).split(":")[0]
		ok(n.begins_with("gate") or G.STEP_NAME.has(n) or G.QUEST2.has(n), "log: step %s has a name" % n)
	G._chapter = 2
	for st in G.steps():
		var n := str(st).split(":")[0]
		ok(n.begins_with("gate") or G.STEP_NAME.has(n) or G.QUEST2.has(n), "log: step %s has a name" % n)
	# a Chapter 2 auto=right play: every row of "What I decided" has a quest or scene name, none "Part N"
	var path := ProjectSettings.globalize_path("user://test_realm_ch2_report.html")
	DirAccess.remove_absolute(path)
	var out := []
	OS.execute(OS.get_executable_path(), ["--headless", "--path", ProjectSettings.globalize_path("res://"), "--", "game=realm", "debug=1",
		"chapter=2", "auto=right", "quit=1", "report=" + path], out, true)
	var html := FileAccess.get_file_as_string(path)
	ok(html != "" and not str(out).contains("SCRIPT ERROR"), "log: the Chapter 2 play ran and wrote its report")
	var at := html.find("<h2>What I decided</h2>")
	ok(at >= 0, "log: the Chapter 2 report has What I decided")
	var rx := RegEx.new()
	rx.compile("<tr><td><b>(.*?)</b></td>")
	var names := []
	for m in rx.search_all(html.substr(at)):
		names.append(m.get_string(1).xml_unescape())
	var known := ["Hesper's recap", "Opening", "Second look", "A gold ring", "Orrin's window"]
	known.append_array(G.STEP_NAME.values())
	for q in G.QUEST2:
		known.append(G.QUEST2[q][0])
	ok(names.size() >= 10, "log: the Chapter 2 play logged %d lines" % names.size())
	for nm in names:
		ok(not nm.begins_with("Part ") and known.has(nm), "log: row named \"%s\"" % nm)
	DirAccess.remove_absolute(path)
	# Chapter 3: every step has a name; an auto=second play with every Bridgecraft spot (second looks too) names every row
	G._chapter = 3
	for st in G.steps():
		var n := str(st).split(":")[0]
		ok(n.begins_with("gate") or G.STEP_NAME.has(n), "log: ch3 step %s has a name" % n)
	var path3 := ProjectSettings.globalize_path("user://test_realm_ch3_report.html")
	DirAccess.remove_absolute(path3)
	var out3 := []
	OS.execute(OS.get_executable_path(), ["--headless", "--path", ProjectSettings.globalize_path("res://"), "--", "game=realm", "debug=1",
		"chapter=3", "auto=second", "spots=1", "quit=1", "report=" + path3], out3, true)
	var html3 := FileAccess.get_file_as_string(path3)
	ok(html3 != "" and not str(out3).contains("SCRIPT ERROR"), "log: the Chapter 3 play ran and wrote its report")
	ok(html3.contains("SR3 The Pythagorean theorem") and html3.contains("Why the cable is 15 m, for Mags") and html3.contains("Bridgecraft charge: 5 of 5")
		and not html3.contains("PE3") and not html3.contains("RN2"), "log: the Chapter 3 report shows Chapter 3 only")
	var at3 := html3.find("<h2>What I decided</h2>")
	var names3 := []
	for m in rx.search_all(html3.substr(maxi(at3, 0))):
		names3.append(m.get_string(1).xml_unescape())
	known.append("The gorge wall")
	ok(at3 >= 0 and names3.size() >= 12, "log: the Chapter 3 play logged %d lines" % names3.size())
	for nm in names3:
		ok(not nm.begins_with("Part ") and known.has(nm), "log: ch3 row named \"%s\"" % nm)
	DirAccess.remove_absolute(path3)
	# Chapter 4: every step has a name; an auto=right play names every row and shows only Chapter 4
	G._chapter = 4
	for st in G.steps():
		var n := str(st).split(":")[0]
		ok(n.begins_with("gate") or G.STEP_NAME.has(n) or Ch4.QUEST.has(n), "log: ch4 step %s has a name" % n)
	var path4 := ProjectSettings.globalize_path("user://test_realm_ch4_report.html")
	DirAccess.remove_absolute(path4)
	var out4 := []
	OS.execute(OS.get_executable_path(), ["--headless", "--path", ProjectSettings.globalize_path("res://"), "--", "game=realm", "debug=1",
		"chapter=4", "auto=right", "quit=1", "report=" + path4], out4, true)
	var html4 := FileAccess.get_file_as_string(path4)
	ok(html4 != "" and not str(out4).contains("SCRIPT ERROR"), "log: the Chapter 4 play ran and wrote its report")
	ok(html4.contains("LR1 Patterns and the four representations") and html4.contains("LR4 Direct and partial variation")
		and html4.contains("Pathsight charge: 5 of 5") and html4.contains("What the 4 and 10 mean, for Roan")
		and html4.contains("The Ashwater rule") and not html4.contains("SR3") and not html4.contains("PE3") and not html4.contains("RN2"),
		"log: the Chapter 4 report shows Chapter 4 only")
	var at4 := html4.find("<h2>What I decided</h2>")
	var names4 := []
	for m in rx.search_all(html4.substr(maxi(at4, 0))):
		names4.append(m.get_string(1).xml_unescape())
	var known4: Array = G.STEP_NAME.values() + ["Second look", "A gold ring", "Orrin's window"]
	ok(at4 >= 0 and names4.size() >= 8, "log: the Chapter 4 play logged %d lines" % names4.size())
	for nm in names4:
		ok(not nm.begins_with("Part ") and known4.has(nm), "log: ch4 row named \"%s\"" % nm)
	DirAccess.remove_absolute(path4)


## Chapter 4 fixes: Pell stays at Brindle Ford and Roan waits at each quest; the graph grid takes only exact grid intersections;
## every link in every map set goes somewhere that exists there.
func _ch4_fixes() -> void:
	const Pn = preload("res://games/realm/panels.gd")
	const Maps = preload("res://games/realm/maps.gd")
	var G = load("res://games/realm/game.gd").new()
	var ch4_maps := ["riverholm", "threemouths", "scalehall", "cistern", "lockhouse"]
	for SS in G.nav_states4():
		var q := str(SS.flags.get("quest", ""))
		var wp = G.where("pell", SS)
		ok(wp != null and not ch4_maps.has(str(wp.map)), "ch4 %s: Pell stays off the Chapter 4 maps (%s)" % [q, str(wp)])
		var wr = G.where("roan", SS)
		ok(wr != null and ch4_maps.has(str(wr.map)), "ch4 %s: Roan is on a Chapter 4 map (%s)" % [q, str(wr)])
	# the graph grid: market readings lie on a 0.2 grid, the rune's on a 0.1 grid
	var g := {"x0": 44.0, "x1": 500.0, "y0": 210.0, "y1": 16.0, "w": 540.0, "h": 240.0}
	var xs: Array = Frac.parse("1")
	var ys: Array = Frac.parse("0.2")
	var mk := [[0, 1.2], [4, 1.8]]
	for pt in mk:
		ok(Frac.div(Frac.parse(str(pt[1])), ys)[1] == 1, "graph: %s lies on the 0.2 grid" % str(pt[1]))
	var px: Vector2 = Pn.graph_px(0, 6, g, 5.0, 3.0, xs, ys)
	var cell: Vector2i = Pn.graph_snap(px, g, 5.0, 3.0, xs, ys)
	ok(cell == Vector2i(0, 6) and Pn.graph_hit(mk, cell.x, cell.y, xs, ys) == 0, "graph: a click on (0, 1.2) is accepted")
	px = Pn.graph_px(4, 9, g, 5.0, 3.0, xs, ys)
	cell = Pn.graph_snap(px + Vector2(2, -2), g, 5.0, 3.0, xs, ys)
	ok(Pn.graph_hit(mk, cell.x, cell.y, xs, ys) == 1, "graph: a click near (4, 1.8) snaps to it")
	for off in [Vector2i(0, 1), Vector2i(0, -1), Vector2i(1, 0), Vector2i(-1, 0)]:
		var c2: Vector2i = Pn.graph_snap(Pn.graph_px(4 + off.x, 9 + off.y, g, 5.0, 3.0, xs, ys), g, 5.0, 3.0, xs, ys)
		ok(Pn.graph_hit(mk, c2.x, c2.y, xs, ys) < 0, "graph: a click one grid step off (4, 1.8) by %s is rejected" % str(off))
	var rune := [[0, 0.1], [1, 0.5], [2, 0.9]]
	var ys2: Array = Frac.parse("0.1")
	for i in 3:
		var q2: Array = Frac.div(Frac.parse(str(rune[i][1])), ys2)
		var c3: Vector2i = Pn.graph_snap(Pn.graph_px(i, q2[0], g, 3.0, 2.0, xs, ys2), g, 3.0, 2.0, xs, ys2)
		ok(Pn.graph_hit(rune, c3.x, c3.y, xs, ys2) == i, "graph: the rune's reading %d is accepted on its intersection" % i)
		var c4: Vector2i = Pn.graph_snap(Pn.graph_px(i, q2[0] + 1, g, 3.0, 2.0, xs, ys2), g, 3.0, 2.0, xs, ys2)
		ok(Pn.graph_hit(rune, c4.x, c4.y, xs, ys2) < 0, "graph: the rune's reading %d one step up is rejected" % i)
	# every link goes to a map that exists in its set, in Chapters 1 to 4
	var sets := [Maps.build({}), Maps.build({"ch2": true}), Maps.build({"ch2": true, "ch3": true}), Maps.build({"ch2": true, "ch3": true, "ch4": true})]
	for SS in G.nav_states():
		sets.append(G.maps_for(SS))
	for ms in sets:
		for id in ms:
			for l in ms[id].get("links", []):
				ok(ms.has(l.to), "links: %s links to %s, which this map set lacks" % [id, l.to])
	ok(not Maps.build({"ch2": true, "ch3": true}).has("riverholm") and Maps.build({"ch4": true}).highstead.links.size() == 3, "links: Highstead links to Riverholm only in Chapter 4")
	# The test player's arrival tiles (auto_arrive) are walkable.
	var defs4: Dictionary = Maps.build({"ch4": true})
	var nav := {}
	for id in defs4:
		nav[id] = MapData.new(id, defs4[id])
	ok(not nav.riverholm.blocked(10, 23), "ch4 the test player arrives on a walkable tile in Riverholm")
	ok(not nav.threemouths.blocked(28, 42), "ch4 the test player arrives on a walkable tile in The Three Mouths")
	# The Low Market flood (T-055) and its drawn tiles (T-056).
	var dry := MapData.new("riverholm", Maps.build({"ch4": true}).riverholm)
	ok(not dry.blocked(46, 24), "ch4 the Low Market is walkable before the flood")
	var wet := MapData.new("riverholm", Maps.build({"ch4": true, "market_done": true}).riverholm)
	ok(wet.blocked(46, 24), "ch4 the Low Market floods when the market quest ends")
	ok(not wet.blocked(38, 22), "ch4 the high street stays dry when the Low Market floods")
	var under := false
	for d in wet.def.get("draws", []):
		if int(d.get("x", -1)) == 46 and int(d.get("y", -1)) == 24 and str(d.get("pack", "")).ends_with("t_water"):
			under = true
	ok(under, "ch4 the Low Market's drawn tiles go under with the flood")
	var fixed := MapData.new("riverholm", Maps.build({"ch4": true, "market_done": true, "rune4_broken": true}).riverholm)
	ok(not fixed.blocked(46, 24), "ch4 the Low Market drains once the rune is fixed")
	for p in wet.def.get("props", []):
		if str(p.get("pack", "")).ends_with("lantern_post"):
			ok(not (int(p.x) >= 40 and int(p.x) < 54 and int(p.y) >= 22 and int(p.y) < 28), "ch4 no lantern post stands in the flood")
	for id in ["riverholm", "threemouths", "scalehall", "cistern", "lockhouse"]:
		for p in defs4[id].get("props", []):
			var pid := str(p.get("id", ""))
			if pid != "":
				ok(Ch4.SPOTS.has(pid) or Ch4.LOOK_AT.has(pid) or pid in ["warning_plate", "sefa_mark"], "ch4 %s says something when you look at it" % pid)
